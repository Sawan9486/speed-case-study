import { describe, expect, it } from 'vitest';
import { onGrid } from '../filmstrip.ts';
import { versions } from '../measure-refs.ts';
import { reportSchema, toUrlResult, type Report } from '../read-lighthouse.ts';
import { commitResultSchema, summarySchema, type CommitResult } from '../schema.ts';
import { compare, median, metric, summarise } from '../stats.ts';

const report = (lcp: number, over: { score?: number; cls?: number } = {}): Report =>
  reportSchema.parse({
    lighthouseVersion: '13.9.0',
    finalDisplayedUrl: 'http://localhost:4000/',
    environment: { benchmarkIndex: 4000, hostUserAgent: 'Chrome/160.0.0.0' },
    configSettings: {
      formFactor: 'mobile',
      throttlingMethod: 'simulate',
      throttling: { rttMs: 150, throughputKbps: 1638.4, cpuSlowdownMultiplier: 4 },
    },
    categories: { performance: { score: over.score ?? 0.5 } },
    audits: {
      'first-contentful-paint': { numericValue: 1000 },
      'largest-contentful-paint': { numericValue: lcp },
      'cumulative-layout-shift': { numericValue: over.cls ?? 0 },
      'total-blocking-time': { numericValue: 200 },
      'speed-index': { numericValue: 2000 },
      'network-requests': {
        details: {
          items: [
            { url: 'http://localhost:4000/', transferSize: 3000, resourceType: 'Document' },
            { url: 'http://localhost:4000/a.js', transferSize: 500, resourceType: 'Script' },
            { url: 'http://localhost:4001/chat.js', transferSize: 700, resourceType: 'Script' },
            { url: 'http://localhost:4000/a.jpg', transferSize: 9000, resourceType: 'Image' },
            { url: 'data:image/png;base64,x', transferSize: 50, resourceType: 'Image' },
          ],
        },
      },
      'lcp-breakdown-insight': {
        details: { items: [{ type: 'table' }, { selector: 'img.hero' }] },
      },
    },
  });

function result(fixId: string, lcps: number[], over: Partial<CommitResult> = {}): CommitResult {
  const runs = lcps.map((v) => report(v));
  const sha = Number(fixId.slice(1)).toString(16).padStart(40, 'a');
  return commitResultSchema.parse({
    sha,
    ref: fixId === 'S0' ? 'before-v1' : 'after',
    fixId,
    status: 'official',
    measuredAt: '2026-12-24T10:00:00.000Z',
    environment: 'local',
    machine: { name: 'Test', os: 'test', cpu: 'test', benchmarkIndex: metric([4000]) },
    tools: { lighthouse: '13.9.0', chrome: '160', node: 'v26', lhci: '0.18.0' },
    settings: {
      formFactor: 'mobile',
      throttling: 'simulate',
      rttMs: 150,
      throughputKbps: 1638.4,
      cpuSlowdown: 4,
      runs: lcps.length,
    },
    urls: [toUrlResult('/', runs, runs[0] ?? report(0), 'raw/x.json.gz')],
    inp: [
      { interaction: 'basket-open', ...metric([50]) },
      { interaction: 'filter-change', ...metric([90]) },
    ],
    ...over,
  });
}

describe('median and spread', () => {
  it('takes the middle value, or the mean of the middle two', () => {
    expect(median([5, 1, 3])).toBe(3);
    expect(median([4, 1, 2, 3])).toBe(2.5);
    expect(() => median([])).toThrow();
  });

  it('keeps the runs in the order they were made', () => {
    expect(metric([3, 1, 2])).toEqual({ median: 2, min: 1, max: 3, runs: [3, 1, 2] });
  });
});

describe('changes', () => {
  it('are after minus before, so faster is negative', () => {
    expect(compare(metric([5000, 5100, 5200]), metric([2000, 2100, 2200]))).toEqual({
      before: 5100,
      after: 2100,
      delta: -3000,
      withinNoise: false,
    });
  });

  it('are noise when smaller than the larger of the two spreads', () => {
    expect(compare(metric([1000, 1400]), metric([1100, 1110])).withinNoise).toBe(true);
    expect(compare(metric([1000, 1010]), metric([900, 1300])).withinNoise).toBe(true);
    expect(compare(metric([1000, 1010]), metric([1100, 1110])).withinNoise).toBe(false);
    expect(compare(metric([5]), metric([5])).withinNoise).toBe(true);
  });

  it('show a regression as a regression', () => {
    const worse = compare(metric([100, 101]), metric([200, 201]));
    expect(worse.delta).toBe(100);
    expect(worse.withinNoise).toBe(false);
  });
});

describe('a Lighthouse report', () => {
  const runs = [report(3000, { cls: 0.3 }), report(1000), report(2000)];
  const url = toUrlResult('/', runs, runs[2] ?? report(0), 'raw/x.json.gz');

  it('gives medians, weights by type and the largest element', () => {
    expect(url.lcpMs).toEqual({ median: 2000, min: 1000, max: 3000, runs: [3000, 1000, 2000] });
    expect(url.cls.median).toBe(0);
    expect(url.bytes.total.median).toBe(13_200);
    expect(url.bytes.js.median).toBe(1200);
    expect(url.bytes.thirdParty.median).toBe(700);
    expect(url.requests.median).toBe(4);
    expect(url.lcpElement).toBe('img.hero');
  });
});

describe('the summary', () => {
  const s0 = result('S0', [9000, 9100, 9200]);
  const c1 = result('C1', [8900, 9050, 9300]);
  const c2 = result('C2', [2000, 2050, 2100]);

  it('puts the fixes in order and compares each with the one before', () => {
    const summary = summarySchema.parse(summarise([c2, s0, c1]));
    expect(summary.steps.map((s) => s.fixId)).toEqual(['C1', 'C2']);
    expect(summary.steps[0]?.changes.lcpMs?.withinNoise).toBe(true);
    expect(summary.steps[1]?.changes.lcpMs?.delta).toBe(-7000);
    expect(summary.overall.lcpMs?.delta).toBe(-7050);
    expect(summary.overall.inpMs?.before).toBe(90);
  });

  it('refuses results that cannot be compared', () => {
    const other = (over: Partial<CommitResult>) => () =>
      summarise([s0, result('C1', [1, 2], { settings: s0.settings, ...over })]);
    expect(other({})).not.toThrow();
    expect(other({ tools: { ...s0.tools, chrome: '161' } })).toThrow(/tools/);
    expect(other({ machine: { ...s0.machine, name: 'Another' } })).toThrow(/machine/);
    expect(other({ status: 'rough' })).toThrow(/status/);
    expect(() => summarise([c1, c2])).toThrow(/S0/);
    expect(() => summarise([s0])).toThrow(/before and after/);
  });

  it('rejects a result with a made-up shape', () => {
    expect(commitResultSchema.safeParse({ ...s0, sha: 'abc' }).success).toBe(false);
    expect(commitResultSchema.safeParse({ ...s0, fixId: 'C12' }).success).toBe(false);
    expect(
      commitResultSchema.safeParse({ ...s0, settings: { ...s0.settings, cpuSlowdown: 6 } }).success,
    ).toBe(false);
  });
});

describe('the filmstrip', () => {
  it('shows what was on screen at each half second, without repeats', () => {
    const shots = [
      { atMs: 100, data: 'white' },
      { atMs: 700, data: 'text' },
      { atMs: 800, data: 'text and logo' },
      { atMs: 2600, data: 'all' },
    ];
    expect(onGrid(shots, 3000)).toEqual([
      { atMs: 500, data: 'white' },
      { atMs: 1000, data: 'text and logo' },
      { atMs: 3000, data: 'all' },
    ]);
  });
});

describe('versions', () => {
  it('numbers the fixes in commit order', () => {
    expect(versions('a', ['b', 'c']).map((v) => `${v.fixId}:${v.sha}`)).toEqual([
      'S0:a',
      'C1:b',
      'C2:c',
    ]);
  });
});
