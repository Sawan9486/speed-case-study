// results/commits/*.json -> results/summary.json, the only file the case-study site reads.
//   pnpm measure:summary     writes it
//   pnpm measure:validate    checks every file in results/ and that each commit exists
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './lib/servers.ts';
import { commitResultSchema, summarySchema, type CommitResult } from './schema.ts';
import { summarise } from './stats.ts';

const dir = join(root, 'results');

export function readCommits(from = dir): CommitResult[] {
  const commits = join(from, 'commits');
  if (!existsSync(commits)) return [];
  return readdirSync(commits)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const result = commitResultSchema.parse(JSON.parse(readFileSync(join(commits, f), 'utf8')));
      if (f !== `${result.sha}.json`) throw new Error(`${f} holds the result of ${result.sha}.`);
      return result;
    });
}

export function writeSummary(from = dir): string {
  const summary = summarySchema.parse(summarise(readCommits(from)));
  if (summary.status !== 'official') {
    throw new Error(`Only official results may go into results/, not ${summary.status} ones.`);
  }
  const file = join(from, 'summary.json');
  writeFileSync(file, `${JSON.stringify(summary, null, 2)}\n`);
  return file;
}

function onBranch(sha: string): boolean {
  try {
    const names = execFileSync('git', ['-C', root, 'branch', '-a', '--contains', sha], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return /(^|\/|\s)(before|after)$/m.test(names);
  } catch {
    return false;
  }
}

if (import.meta.main) {
  const command = process.argv[2];
  if (command === 'summary') console.log(`Written: ${writeSummary()}`);
  else if (command === 'validate') {
    const results = readCommits();
    for (const r of results) {
      if (r.status !== 'official') throw new Error(`${r.sha} is ${r.status}, not official.`);
      if (!onBranch(r.sha)) throw new Error(`${r.sha} is not on the before or after branch.`);
    }
    const file = join(dir, 'summary.json');
    if (existsSync(file)) summarySchema.parse(JSON.parse(readFileSync(file, 'utf8')));
    console.log(`${results.length} results are valid.`);
  } else {
    console.error('Say "summary" or "validate".');
    process.exitCode = 2;
  }
}
