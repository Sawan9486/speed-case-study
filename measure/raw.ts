// The raw Lighthouse reports in results/raw-reports.tar.zst.
//   pnpm measure:pack   puts the reports of a fresh measurement (results/raw/) into the archive
//   pnpm measure:raw    calculates the results again from the reports and compares every number
// To read the reports yourself: tar -xf results/raw-reports.tar.zst   (or first: zstd -d)
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { gunzipSync } from 'node:zlib';
import { readCommits } from './aggregate.ts';
import { pack, unpack, type Entry } from './lib/archive.ts';
import { root } from './lib/servers.ts';
import { reportSchema, toUrlResult } from './read-lighthouse.ts';
import { summarySchema, type CommitResult, type Summary } from './schema.ts';
import { metric, summarise } from './stats.ts';

const dir = join(root, 'results');
const archive = join(dir, 'raw-reports.tar.zst');

/** Every difference between the results and what the raw reports say. Empty when all is well. */
export function differences(results: CommitResult[], entries: Entry[]): string[] {
  const wrong: string[] = [];
  let used = 0;
  for (const result of results) {
    const reports = entries
      .filter((e) => e.path.startsWith(`raw/${result.sha}/`))
      .map((e) => ({
        name: basename(e.path),
        report: reportSchema.parse(JSON.parse(e.data.toString())),
        at: String(JSON.parse(e.data.toString()).fetchTime),
      }))
      .sort((a, b) => (a.at < b.at ? -1 : 1));
    used += reports.length;
    const speeds = metric(reports.map((r) => r.report.environment.benchmarkIndex));
    if (!same(speeds, result.machine.benchmarkIndex)) wrong.push(`${result.fixId}: machine speed`);
    for (const url of result.urls) {
      const runs = reports.filter((r) => new URL(r.report.finalDisplayedUrl).pathname === url.url);
      const middle = runs.find((r) => `${r.name}.gz` === basename(url.medianRunReport));
      if (runs.length !== result.settings.runs || !middle) {
        wrong.push(`${result.fixId} ${url.url}: reports are missing`);
        continue;
      }
      const again = toUrlResult(
        url.url,
        runs.map((r) => r.report),
        middle.report,
        url.medianRunReport,
      );
      for (const key of Object.keys(again) as (keyof typeof again)[]) {
        if (!same(again[key], url[key])) wrong.push(`${result.fixId} ${url.url}: ${key}`);
      }
    }
  }
  if (used !== entries.length) wrong.push(`${entries.length - used} reports belong to no result`);
  return wrong;
}

/** The order of the runs does not matter, their values do. */
function same(a: unknown, b: unknown): boolean {
  const sorted = (x: unknown): unknown =>
    Array.isArray(x)
      ? [...(x as number[])].sort((p, q) => p - q)
      : x && typeof x === 'object'
        ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, sorted(v)]))
        : x;
  return isDeepStrictEqual(sorted(a), sorted(b));
}

const undated = (s: Summary) => ({ ...s, generatedAt: '' });

if (import.meta.main) {
  if (process.argv[2] === 'pack') {
    const raw = join(dir, 'raw');
    const entries = readdirSync(raw, { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.json.gz'))
      .map((f) => ({
        path: `raw/${f.replace(/\.gz$/, '')}`,
        data: gunzipSync(readFileSync(join(raw, f))),
      }));
    const packed = pack(entries);
    const back = unpack(packed);
    const byPath = new Map(entries.map((e) => [e.path, e.data]));
    if (back.length !== entries.length || !back.every((e) => byPath.get(e.path)?.equals(e.data))) {
      throw new Error('The archive does not hold what went in. Nothing was changed.');
    }
    writeFileSync(archive, packed);
    rmSync(raw, { recursive: true });
    console.log(`${entries.length} reports are in ${archive}.`);
  } else {
    const results = readCommits();
    const entries = unpack(readFileSync(archive));
    const wrong = differences(results, entries);
    const summary = summarySchema.parse(
      JSON.parse(readFileSync(join(dir, 'summary.json'), 'utf8')),
    );
    if (!isDeepStrictEqual(undated(summary), undated(summarySchema.parse(summarise(results))))) {
      wrong.push('summary.json is not what the result files add up to');
    }
    for (const w of wrong) console.log(w);
    console.log(
      wrong.length > 0
        ? `${wrong.length} differences.`
        : `${entries.length} reports, ${results.length} results: every Lighthouse number is the same.`,
    );
    if (wrong.length > 0) process.exitCode = 1;
  }
}
