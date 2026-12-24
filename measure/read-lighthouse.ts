import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { z } from 'zod';
import { metric } from './stats.ts';
import type { Metric, UrlResult } from './schema.ts';

/** The parts of a Lighthouse report we use. */
const auditNumber = z.object({ numericValue: z.number() });
export const reportSchema = z.object({
  lighthouseVersion: z.string(),
  finalDisplayedUrl: z.string(),
  runtimeError: z.object({ code: z.string(), message: z.string() }).optional(),
  environment: z.object({ benchmarkIndex: z.number(), hostUserAgent: z.string() }),
  configSettings: z.object({
    formFactor: z.string(),
    throttlingMethod: z.string(),
    throttling: z.object({
      rttMs: z.number(),
      throughputKbps: z.number(),
      cpuSlowdownMultiplier: z.number(),
    }),
  }),
  categories: z.object({ performance: z.object({ score: z.number() }) }),
  audits: z.object({
    'first-contentful-paint': auditNumber,
    'largest-contentful-paint': auditNumber,
    'cumulative-layout-shift': auditNumber,
    'total-blocking-time': auditNumber,
    'speed-index': auditNumber,
    'network-requests': z.object({
      details: z.object({
        items: z.array(
          z.object({
            url: z.string(),
            transferSize: z.number().default(0),
            resourceType: z.string().optional(),
          }),
        ),
      }),
    }),
    'lcp-breakdown-insight': z
      .object({
        details: z.object({ items: z.array(z.looseObject({ selector: z.string().optional() })) }),
      })
      .partial()
      .optional(),
  }),
});
export type Report = z.infer<typeof reportSchema>;

const manifestSchema = z.array(
  z.object({ url: z.string(), isRepresentativeRun: z.boolean(), jsonPath: z.string() }),
);

const typeOf: Record<string, 'js' | 'css' | 'img' | 'font' | 'doc'> = {
  Script: 'js',
  Stylesheet: 'css',
  Image: 'img',
  Font: 'font',
  Document: 'doc',
};

function weigh(report: Report) {
  const own = new URL(report.finalDisplayedUrl).origin;
  const bytes = { total: 0, js: 0, css: 0, img: 0, font: 0, doc: 0, thirdParty: 0 };
  let requests = 0;
  for (const item of report.audits['network-requests'].details.items) {
    if (!/^https?:/.test(item.url)) continue;
    requests += 1;
    bytes.total += item.transferSize;
    const type = typeOf[item.resourceType ?? ''];
    if (type) bytes[type] += item.transferSize;
    if (new URL(item.url).origin !== own) bytes.thirdParty += item.transferSize;
  }
  return { bytes, requests };
}

/** Turns all runs of one page into one result. `medianRun` is Lighthouse CI's representative run. */
export function toUrlResult(
  path: string,
  runs: Report[],
  medianRun: Report,
  file: string,
): UrlResult {
  const of = (pick: (r: Report) => number): Metric => metric(runs.map(pick));
  const weights = runs.map(weigh);
  const bytes = (n: keyof (typeof weights)[number]['bytes']) =>
    metric(weights.map((w) => w.bytes[n]));
  const items = medianRun.audits['lcp-breakdown-insight']?.details?.items ?? [];
  return {
    url: path,
    score: of((r) => r.categories.performance.score),
    fcpMs: of((r) => r.audits['first-contentful-paint'].numericValue),
    lcpMs: of((r) => r.audits['largest-contentful-paint'].numericValue),
    cls: of((r) => r.audits['cumulative-layout-shift'].numericValue),
    tbtMs: of((r) => r.audits['total-blocking-time'].numericValue),
    siMs: of((r) => r.audits['speed-index'].numericValue),
    bytes: {
      total: bytes('total'),
      js: bytes('js'),
      css: bytes('css'),
      img: bytes('img'),
      font: bytes('font'),
      doc: bytes('doc'),
      thirdParty: bytes('thirdParty'),
    },
    requests: metric(weights.map((w) => w.requests)),
    lcpElement: items.find((i) => i.selector)?.selector ?? 'unknown',
    medianRunReport: file,
  };
}

/** Reads what `lhci upload --target=filesystem` left behind. Stops at a run that failed. */
export function readLighthouse(dir: string) {
  const manifest = manifestSchema.parse(
    JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')),
  );
  const byPath = new Map<string, { report: Report; file: string; median: boolean }[]>();
  for (const entry of manifest) {
    const file = basename(entry.jsonPath);
    const report = reportSchema.parse(JSON.parse(readFileSync(join(dir, file), 'utf8')));
    if (report.runtimeError) throw new Error(`${file}: ${report.runtimeError.message}`);
    const path = new URL(entry.url).pathname;
    byPath.set(path, [
      ...(byPath.get(path) ?? []),
      { report, file, median: entry.isRepresentativeRun },
    ]);
  }
  return byPath;
}
