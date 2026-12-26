import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  commitResultSchema,
  summarySchema,
  type CommitResult,
  type Summary,
  type SummaryMetric,
} from '../../measure/schema.ts';
import { homeMetrics } from '../../measure/stats.ts';
import { apart, type Changes } from './metrics.ts';

/** The site is always built from the case-study folder. */
const site = process.cwd();
const official = join(site, '..', 'results');
const sample = join(site, 'fixtures', 'results');

export type Step = Omit<Summary['steps'][number], 'changes'> & { changes: Changes };
export type Report = Omit<Summary, 'overall' | 'steps'> & { overall: Changes; steps: Step[] };

/**
 * Adds to each change whether its runs lie apart. The summary holds only the middle values, so
 * the runs come from the result of each commit. The sample has none, and is not looked at.
 */
export function withRuns(summary: Summary, dir = ''): Report {
  const official = summary.status === 'official';
  const version = (sha: string): CommitResult =>
    commitResultSchema.parse(
      JSON.parse(readFileSync(join(dir, 'commits', `${sha}.json`), 'utf8')) as unknown,
    );
  const look = (deltas: Summary['overall'], from?: CommitResult, to?: CommitResult): Changes => {
    const [a, b] = [from && homeMetrics(from), to && homeMetrics(to)];
    return Object.fromEntries(
      (Object.keys(deltas) as SummaryMetric[]).map((name) => {
        const d = deltas[name];
        const [before, after] = [a?.[name], b?.[name]];
        if (official && (before?.median !== d?.before || after?.median !== d?.after)) {
          throw new Error(`The summary and the runs of ${to?.fixId} disagree about ${name}.`);
        }
        return [name, { ...d, apart: !!before && !!after && apart(before, after) }];
      }),
    ) as Changes;
  };
  let previous: CommitResult | undefined = official ? summary.before : undefined;
  const steps = summary.steps.map((s) => {
    const current = official ? version(s.sha) : undefined;
    const changes = look(s.changes, previous, current);
    previous = current;
    return { ...s, changes };
  });
  return { ...summary, steps, overall: look(summary.overall, summary.before, summary.after) };
}

type Env = Record<string, string | undefined>;

/**
 * Reads the only source of numbers on this site. Without official results the build stops, so
 * made-up numbers can't be published by accident. ALLOW_SAMPLE_RESULTS=1 builds a sample for
 * working on the site, with a large notice on every page. On Vercel even that is refused.
 */
export function loadSummary(from = { official, sample }, env: Env = process.env) {
  const real = existsSync(join(from.official, 'summary.json'));
  const dir = real ? from.official : from.sample;
  const summary: Summary = summarySchema.parse(
    JSON.parse(readFileSync(join(dir, 'summary.json'), 'utf8')),
  );
  if (summary.status !== 'official') {
    if (real) throw new Error(`results/summary.json is ${summary.status}, not official.`);
    if (env.VERCEL) {
      throw new Error('There are no official results yet, so this site must not be published.');
    }
    if (env.ALLOW_SAMPLE_RESULTS !== '1') {
      throw new Error(
        'There are no official results in results/summary.json. ' +
          'To work on the site with sample numbers: pnpm --filter case-study build:sample',
      );
    }
  }
  for (const side of [summary.before, summary.after]) {
    for (const { file } of side.filmstrip?.frames ?? []) {
      if (!existsSync(join(dir, file))) throw new Error(`The filmstrip frame ${file} is missing.`);
    }
  }
  return { summary: withRuns(summary, dir), dir, isSample: summary.status !== 'official' };
}
