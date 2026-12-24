import type { CommitResult, Delta, Metric, Summary, SummaryMetric } from './schema.ts';

export function median(values: number[]): number {
  if (values.length === 0) throw new Error('No values to take a median of.');
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const at = (i: number) => sorted[i] ?? NaN;
  return sorted.length % 2 ? at(middle) : (at(middle - 1) + at(middle)) / 2;
}

const tidy = (n: number) => Math.round(n * 10_000) / 10_000;

export function metric(values: number[]): Metric {
  const runs = values.map(tidy);
  return { median: median(runs), min: Math.min(...runs), max: Math.max(...runs), runs };
}

const spread = (m: Metric) => m.max - m.min;

/** after minus before. Within noise when it is smaller than the larger spread of the two. */
export function compare(before: Metric, after: Metric): Delta {
  const delta = tidy(after.median - before.median);
  const noise = Math.max(spread(before), spread(after));
  return {
    before: before.median,
    after: after.median,
    delta,
    withinNoise: delta === 0 || Math.abs(delta) < noise,
  };
}

/** Every summary metric of the home page. INP is the slowest of the scripted interactions. */
export function homeMetrics(result: CommitResult): Partial<Record<SummaryMetric, Metric>> {
  const home = result.urls.find((u) => u.url === '/');
  if (!home) throw new Error(`${result.sha} has no result for the home page.`);
  const worst = [...result.inp].sort((a, b) => b.median - a.median)[0];
  return {
    score: home.score,
    fcpMs: home.fcpMs,
    lcpMs: home.lcpMs,
    cls: home.cls,
    tbtMs: home.tbtMs,
    siMs: home.siMs,
    totalBytes: home.bytes.total,
    jsBytes: home.bytes.js,
    cssBytes: home.bytes.css,
    imgBytes: home.bytes.img,
    fontBytes: home.bytes.font,
    requests: home.requests,
    ...(worst && { inpMs: worst }),
    ...(result.repeatViewBytes && { repeatViewBytes: result.repeatViewBytes }),
  };
}

export function changes(from: CommitResult, to: CommitResult): Summary['overall'] {
  const a = homeMetrics(from);
  const b = homeMetrics(to);
  const out: Summary['overall'] = {};
  for (const name of Object.keys(a) as SummaryMetric[]) {
    if (a[name] && b[name]) out[name] = compare(a[name], b[name]);
  }
  return out;
}

const order = (fixId: string) => Number(fixId.slice(1));

/** Builds the summary, and refuses results that must not be compared with each other. */
export function summarise(results: CommitResult[], now = new Date()): Summary {
  const sorted = [...results].sort((a, b) => order(a.fixId) - order(b.fixId));
  const before = sorted[0];
  const after = sorted.at(-1);
  if (!before || !after || before === after) throw new Error('A summary needs before and after.');
  if (before.fixId !== 'S0') throw new Error('The result for before-v1 (S0) is missing.');
  if (new Set(sorted.map((r) => r.fixId)).size !== sorted.length) {
    throw new Error('Two results claim the same fix.');
  }
  for (const r of sorted) {
    const same = (what: string, a: unknown, b: unknown) => {
      if (JSON.stringify(a) !== JSON.stringify(b)) {
        throw new Error(`${r.fixId} was measured with a different ${what} than S0.`);
      }
    };
    same('status', before.status, r.status);
    same('environment', before.environment, r.environment);
    same('machine', [before.machine.name, before.machine.cpu], [r.machine.name, r.machine.cpu]);
    same('set of tools', before.tools, r.tools);
    same('set of settings', before.settings, r.settings);
  }
  return {
    status: before.status,
    generatedAt: now.toISOString(),
    before,
    after,
    overall: changes(before, after),
    steps: sorted.flatMap((r, i) => {
      const previous = sorted[i - 1];
      return previous ? [{ fixId: r.fixId, sha: r.sha, changes: changes(previous, r) }] : [];
    }),
  };
}
