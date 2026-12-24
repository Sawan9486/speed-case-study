import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fixes } from '@/content/fixes';

const root = join(__dirname, '..', '..');
const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 2 ** 28 });

// Every fix commit says "Fixes S…" in its message.
const commits = git(
  'rev-list',
  '--reverse',
  '--extended-regexp',
  '--grep=^Fixes S[0-9]',
  'before-v1..HEAD',
)
  .trim()
  .split('\n');

const squeeze = (s: string) => s.replace(/\s+/g, ' ').trim();

describe('fix copy', () => {
  it('has one entry for each fix commit, in order', () => {
    expect(fixes.map((f) => f.id)).toEqual(commits.map((_, i) => `C${i + 1}`));
  });

  it.each(fixes.map((f, i) => [f.id, f, i] as const))(
    '%s shows lines that are in its commit',
    (_id, fix, i) => {
      const diff = git('show', '--format=', commits[i]!, '--', `../${fix.excerpt.file}`)
        .split('\n')
        .map((l) => ({ op: l[0], text: squeeze(l.slice(1)) }));
      for (const line of fix.excerpt.lines) {
        expect(
          diff.some((d) => d.op === line.op && d.text.includes(squeeze(line.text))),
          `${line.op} ${line.text}`,
        ).toBe(true);
      }
    },
  );

  it.each(fixes.map((f) => [f.id, f] as const))('%s explains the problem briefly', (_id, fix) => {
    const sentences = fix.problem.split(/[.!?](?:\s|$)/).filter(Boolean).length;
    expect(sentences).toBeGreaterThanOrEqual(2);
    expect(sentences).toBeLessThanOrEqual(3);
  });
});

describe('no measured number is written by hand', () => {
  const files = ['app', 'components', 'content'].flatMap((dir) =>
    readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.tsx?$/.test(f) && !f.startsWith('styleguide') && !f.includes('generated'))
      .map((f) => join(dir, f)),
  );
  it.each(files)('%s', (file) => {
    const text = readFileSync(join(root, file), 'utf8');
    expect(text.match(/\d[\d.,]*\s?(ms|KB|MB|seconds?|s)\b/g) ?? []).toEqual([]);
  });
});
