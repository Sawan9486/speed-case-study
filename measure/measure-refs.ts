// The official runs: checks out each version, builds it and measures it, one after the other on the
// same machine. Run on a quiet computer, plugged in, with nothing else open.
//   pnpm measure:refs -- --machine "MacBook Air M2" ends     before-v1 and the last fix
//   pnpm measure:refs -- --machine "MacBook Air M2" all      before-v1 and every fix
//   pnpm measure:refs -- --machine "MacBook Air M2" S0,C1    only these; measure:summary adds them up
// Add --rough to try it out; those results stay out of results/.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { summarise } from './stats.ts';
import { readArgs, text } from './lib/args.ts';
import { root } from './lib/servers.ts';
import { markdown, measure, print } from './run.ts';
import { writeSummary } from './aggregate.ts';
import type { CommitResult } from './schema.ts';
import { must } from './lib/must.ts';

const git = (...args: string[]) =>
  execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trim();

export type Version = { sha: string; ref: string; fixId: string };

/** before-v1 is S0; the commits after it on `after` are C1, C2 and so on, oldest first. */
export function versions(before: string, commits: string[]): Version[] {
  return [
    { sha: before, ref: 'before-v1', fixId: 'S0' },
    ...commits.map((sha, i) => ({ sha, ref: 'after', fixId: `C${i + 1}` })),
  ];
}

if (import.meta.main) {
  const { values, positionals } = readArgs({
    machine: { type: 'string' },
    runs: { type: 'string' },
    rough: { type: 'boolean' },
    after: { type: 'string' },
  });
  const machine = text(values.machine);
  if (!machine && !values.rough) throw new Error('Say which computer this is: --machine "..."');
  const branch = text(values.after) ?? 'after';
  const every = versions(
    git('rev-parse', 'before-v1^{commit}'),
    git('rev-list', '--reverse', `before-v1..${branch}`).split('\n').filter(Boolean),
  );
  const what = positionals[0] ?? 'ends';
  if (['ends', 'all'].includes(what) && every.length < 2) {
    throw new Error(`${branch} has no fixes yet.`);
  }
  const named = (id: string) =>
    must(
      every.find((v) => v.fixId === id),
      `a version called ${id}`,
    );
  const last = must(every.at(-1), 'before-v1');
  const chosen =
    what === 'all' ? every : what === 'ends' ? [named('S0'), last] : what.split(',').map(named);

  const results: CommitResult[] = [];
  let failed = false;
  for (const v of chosen) {
    console.log(`\n=== ${v.fixId} ${git('log', '-1', '--format=%h %s', v.sha)}`);
    const tree = join(root, 'tmp', 'measure', v.sha);
    if (!existsSync(tree)) {
      mkdirSync(dirname(tree), { recursive: true });
      git('worktree', 'add', '--detach', tree, v.sha);
    }
    const run = (...args: string[]) =>
      execFileSync('pnpm', args, {
        cwd: tree,
        stdio: ['ignore', 'ignore', 'inherit'],
        env: { ...process.env, NEXT_PUBLIC_STORE_VARIANT: v.fixId === 'S0' ? 'before' : 'after' },
      });
    run('install', '--frozen-lockfile', '--prefer-offline');
    run('--filter', 'store', 'build');
    const mustPass = every.length > 1 && v === every.at(-1);
    const { result, passed } = await measure({
      storeDir: join(tree, 'store'),
      ...v,
      status: values.rough ? 'rough' : 'official',
      machine: machine ?? 'this machine',
      runs: Number(text(values.runs) ?? 5),
      port: 4000,
      mustPass,
    });
    failed ||= mustPass && !passed;
    print(result);
    results.push(result);
  }
  if (chosen === every || what === 'ends') {
    if (values.rough)
      summarise(results); // only to prove that it can be done
    else console.log(`\nWritten: ${writeSummary()}`);
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown(results));
  }
  if (failed) {
    console.error('\nThe last fix misses a target. The results are saved.');
    process.exitCode = 1;
  }
}
