// Is there anything in this repository that must not be published? Searches every file of every
// version, all file names, commit messages, authors, branch and tag names.
//   pnpm check:public ../words.txt                 the current branch and all commits before it
//   pnpm check:public ../words.txt main before     these branches
//   pnpm check:public ../words.txt --all           every branch and tag of this copy
// The list has one regular expression per line, any case; # starts a comment. It stays outside the
// repository. A hit is reported by its line in the list, never by the word itself.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, relative, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { isArchive, unpack } from './lib/archive.ts';

export type Rule = { name: string; test: RegExp };

/** Things that are never fine, whatever the list says. */
const always: Rule[] = [
  { name: 'private key', test: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  {
    name: 'API key',
    test: /\b(sk-[\w-]{20,}|gh[pousr]_\w{20,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16})/,
  },
  { name: 'API key', test: /\b(AIza[\w-]{30,}|xox[abprs]-[\w-]{10,}|shp(at|ss|ca|pa)_\w{20,})/ },
  { name: 'key in an address', test: /[?&](api_?)?key=[\w-]{16,}/i },
  { name: 'home folder', test: /\/(home|Users)\/[a-z][\w.-]*\//i },
];
const address = /[\w.+-]*[\w\]]@([a-z0-9-]+\.)+[a-z]{2,}\b/gi;
const allowed = /@(([a-z0-9-]+\.)*example\.com|users\.noreply\.github\.com)$/i;

export function readWords(list: string): Rule[] {
  const rules = list.split('\n').flatMap((line, i) => {
    const word = line.trim();
    if (!word || word.startsWith('#')) return [];
    return [{ name: `line ${i + 1} of the list`, test: new RegExp(word, 'i') }];
  });
  if (rules.length === 0) throw new Error('The word list is empty.');
  return rules;
}

/** What is wrong with this text: the line in it, and the rule. */
export function search(text: string, words: Rule[]): string[] {
  return text.split('\n').flatMap((line, i) => {
    const hits = [...always, ...words].filter((r) => r.test.test(line)).map((r) => r.name);
    if ([...line.matchAll(address)].some(([a]) => !allowed.test(a))) hits.push('email address');
    return hits.map((name) => `line ${i + 1}: ${name}`);
  });
}

/** Any file: compressed reports are opened first. */
export function searchFile(data: Buffer, words: Rule[]): string[] {
  if (isArchive(data)) {
    return unpack(data).flatMap((e) =>
      [...search(e.path, words), ...searchFile(e.data, words)].map((hit) => `${e.path}, ${hit}`),
    );
  }
  const open = data[0] === 0x1f && data[1] === 0x8b ? gunzipSync(data) : data;
  return open.includes(0) ? searchBinary(open, words) : search(open.toString(), words);
}

/** Photos and fonts can carry text as well, such as a name or a program. */
export function searchBinary(data: Buffer, words: Rule[]): string[] {
  const text = data.toString('latin1').match(/[\x20-\x7e]{8,}/g) ?? [];
  return [...always, ...words]
    .filter((r) => text.some((t) => r.test.test(t)))
    .map((r) => `text inside: ${r.name}`);
}

const git = (input: string | undefined, ...args: string[]) =>
  execFileSync('git', args, { input, maxBuffer: 2 ** 30 });
const lines = (...args: string[]) =>
  git(undefined, ...args)
    .toString()
    .split('\n')
    .filter(Boolean);

function run() {
  const [listPath, ...rest] = process.argv.slice(2).filter((a) => a !== '--');
  if (!listPath || listPath.startsWith('-')) throw new Error('Give the path of the word list.');
  // pnpm starts scripts in the project folder; a relative path counts from where you are.
  const file = resolve(process.env.INIT_CWD ?? '.', listPath);
  if (!existsSync(file)) throw new Error(`There is no list at ${listPath}.`);
  if (!relative(lines('rev-parse', '--show-toplevel')[0] ?? '.', file).startsWith('..')) {
    throw new Error('Keep the word list outside the repository.');
  }
  const words = readWords(readFileSync(file, 'utf8'));
  const everything = rest.includes('--all');
  const names = everything
    ? lines('for-each-ref', '--format=%(refname:short)', 'refs/heads', 'refs/tags')
    : rest;
  const refs = names.length > 0 ? names : ['HEAD'];
  const problems = new Set<string>();
  const add = (where: string, found: string[]) => {
    for (const f of found) problems.add(`${where}, ${f}`);
  };

  names.forEach((n, i) => add(`name of branch or tag ${i + 1}`, search(n, words)));
  for (const tag of lines('for-each-ref', '--format=%(objecttype) %(objectname)', 'refs/tags')) {
    const [type, sha = ''] = tag.split(' ');
    if (type === 'tag' && everything) {
      add(
        `tag ${sha.slice(0, 7)}`,
        search(git(undefined, 'cat-file', 'tag', sha).toString(), words),
      );
    }
  }
  const commits = lines('rev-list', ...refs, '--');
  const blobs = new Map<string, string>();
  const paths = new Set<string>();
  for (const sha of commits) {
    add(
      `commit ${sha.slice(0, 7)}`,
      search(git(undefined, 'cat-file', 'commit', sha).toString(), words),
    );
    for (const entry of git(undefined, 'ls-tree', '-r', '-z', sha).toString().split('\0')) {
      const [, blob, path] = entry.match(/^\d+ blob (\w+)\t(.*)$/s) ?? [];
      if (!blob || !path) continue;
      paths.add(path);
      if (!blobs.has(blob)) blobs.set(blob, `${path} (${sha.slice(0, 7)})`);
    }
  }
  for (const path of paths) add(`file name ${basename(path)}`, search(path, words));

  const all = git([...blobs.keys()].join('\n'), 'cat-file', '--batch');
  let at = 0;
  while (at < all.length) {
    const end = all.indexOf(10, at);
    const [sha = '', , size] = all.toString('latin1', at, end).split(' ');
    const data = all.subarray(end + 1, end + 1 + Number(size));
    const where = blobs.get(sha) ?? sha;
    add(where, searchFile(data, words));
    at = end + 2 + Number(size);
  }

  for (const p of problems) console.log(p);
  console.log(
    `${commits.length} commits, ${blobs.size} files, ${words.length} words: ` +
      (problems.size > 0 ? `${problems.size} problems. Do not publish.` : 'nothing found.'),
  );
  if (problems.size > 0) process.exitCode = 1;
}

if (import.meta.main) run();
