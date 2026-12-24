// Writes fixtures/results: MADE-UP numbers in the exact shape of results/, so the site can be built
// before the official measurement. Everything in it has the status "fixture", and the site refuses
// to be published with it (lib/results.ts).   pnpm --filter case-study sample
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { commitResultSchema, summarySchema, type CommitResult } from '../../measure/schema.ts';
import { metric, summarise } from '../../measure/stats.ts';

const dir = join(import.meta.dirname, '..', 'fixtures', 'results');
rmSync(dir, { recursive: true, force: true });

/** Five runs around a value: always the same ones, so the file does not change by itself. */
const runs = (middle: number, spread: number) =>
  metric([0, -0.5, 0.5, -0.2, 0.3].map((f) => Math.max(0, middle + f * spread)));

// Invented, deliberately round, in the order of the fixes.
const steps: [string, Record<string, number>][] = [
  [
    'S0',
    {
      score: 0.2,
      fcp: 5000,
      lcp: 12000,
      cls: 0.4,
      tbt: 2000,
      si: 10000,
      kb: 20000,
      js: 900,
      css: 60,
      img: 18000,
      font: 900,
      req: 60,
      inp: 500,
      again: 20000,
    },
  ],
  ['C1', { fcp: 4000, si: 9000, score: 0.22, req: 59 }],
  ['C2', { lcp: 8000, kb: 2600, img: 600, again: 2600, score: 0.3 }],
  ['C3', { cls: 0.05, score: 0.42 }],
  [
    'C4',
    { fcp: 3400, lcp: 7000, kb: 2000, font: 400, again: 2000, cls: 0.02, score: 0.46, req: 54 },
  ],
  ['C5', { fcp: 3000, lcp: 6500, kb: 1600, font: 90, css: 45, again: 1600, req: 52 }],
  ['C6', { fcp: 2600, tbt: 1500, score: 0.55 }],
  ['C7', { tbt: 900, kb: 1300, js: 550, again: 1300, inp: 350, req: 49, score: 0.65 }],
  [
    'C8',
    {
      fcp: 1900,
      lcp: 4500,
      tbt: 600,
      kb: 1200,
      js: 420,
      again: 1200,
      inp: 250,
      req: 45,
      score: 0.78,
    },
  ],
  ['C9', { fcp: 1300, lcp: 2000, si: 1900, tbt: 150, inp: 120, js: 400, score: 0.96, req: 43 }],
  ['C10', { fcp: 1200, css: 10, kb: 1165, again: 1165, req: 41, score: 0.97 }],
  ['C11', { again: 30, score: 0.97 }],
];

const paths = ['/', '/shop/living', '/product/ancoats-lounge-chair', '/about'];
const now: Record<string, number> = {};
const results: CommitResult[] = steps.map(([fixId, change], i) => {
  Object.assign(now, change);
  const v = (name: string) => now[name] ?? 0;
  const kb = (name: string) => runs(v(name) * 1024, 0);
  const sha = i.toString(16).padStart(2, '0').repeat(20);
  return commitResultSchema.parse({
    sha,
    ref: fixId === 'S0' ? 'before-v1' : 'after',
    fixId,
    status: 'fixture',
    measuredAt: '2026-01-01T12:00:00.000Z',
    environment: 'local',
    machine: { name: 'Sample', os: 'sample', cpu: 'sample', benchmarkIndex: runs(1000, 10) },
    tools: { lighthouse: '0.0.0', chrome: '0.0.0', node: 'v0.0.0', lhci: '0.0.0' },
    settings: {
      formFactor: 'mobile',
      throttling: 'simulate',
      rttMs: 150,
      throughputKbps: 1638.4,
      cpuSlowdown: 4,
      runs: 5,
    },
    urls: paths.map((url) => ({
      url,
      score: runs(v('score'), 0.02),
      fcpMs: runs(v('fcp'), 150),
      lcpMs: runs(v('lcp'), 300),
      cls: runs(v('cls'), 0.01),
      tbtMs: runs(v('tbt'), 80),
      siMs: runs(v('si'), 300),
      bytes: {
        total: kb('kb'),
        js: kb('js'),
        css: kb('css'),
        img: kb('img'),
        font: kb('font'),
        doc: runs(5000, 0),
        thirdParty: runs(0, 0),
      },
      requests: runs(v('req'), 0),
      lcpElement: 'sample',
      medianRunReport: 'raw/sample.json.gz',
    })),
    inp: (['basket-open', 'filter-change', 'gallery-thumb'] as const).map((interaction) => ({
      interaction,
      ...runs(v('inp'), 40),
    })),
    repeatViewBytes: kb('again'),
    filmstrip:
      i === 0 || i === steps.length - 1
        ? {
            lcpMs: v('lcp'),
            stoppedAtMs: v('lcp') + 1000,
            frames: (i === 0 ? [500, 4000, 6000, 9000, 12000] : [500, 1500, 2000]).map((t) => ({
              timingMs: t,
              file: `filmstrips/${sha}/${String(t).padStart(6, '0')}.svg`,
            })),
          }
        : undefined,
  });
});

for (const r of results) {
  for (const { timingMs, file } of r.filmstrip?.frames ?? []) {
    mkdirSync(join(dir, file, '..'), { recursive: true });
    const part = Math.min(1, timingMs / (r.filmstrip?.lcpMs ?? 1));
    writeFileSync(
      join(dir, file),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 206 412"><rect width="206" height="412" fill="#fff"/><rect width="206" height="${Math.round(412 * part)}" fill="#dfe8e3"/><text x="103" y="206" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#46584f">SAMPLE</text></svg>\n`,
    );
  }
}
const summary = summarySchema.parse(summarise(results, new Date('2026-01-01T12:00:00.000Z')));
writeFileSync(join(dir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
console.log(`Wrote ${results.length} sample results.`);
