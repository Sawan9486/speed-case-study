import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { summarySchema, type Summary } from '../../measure/schema.ts';

/** The site is always built from the case-study folder. */
const site = process.cwd();
const official = join(site, '..', 'results');
const sample = join(site, 'fixtures', 'results');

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
  return { summary, dir, isSample: summary.status !== 'official' };
}
