import type { Delta, Metric as Runs, SummaryMetric } from '../../measure/schema.ts';
import { formatMetric, type MetricKind } from './format.ts';

type Metric = {
  name: string;
  short: string;
  kind: MetricKind;
  gloss: string;
  /** Google's published limits: up to the first is good, above the second is poor. */
  limits?: [good: number, poor: number];
};

/** Names and glosses from docs/DEMO_DATA.md section 5. */
export const metrics: Partial<Record<SummaryMetric, Metric>> = {
  score: {
    name: 'Lighthouse performance score',
    short: 'Score',
    kind: 'score',
    gloss: 'Lighthouse’s own mark out of 100',
  },
  lcpMs: {
    name: 'Largest Contentful Paint',
    short: 'LCP',
    kind: 'seconds',
    gloss: 'When the biggest thing on screen, usually the main photo, finishes loading',
    limits: [2500, 4000],
  },
  cls: {
    name: 'Cumulative Layout Shift',
    short: 'CLS',
    kind: 'cls',
    gloss: 'How much the page jumps around while it loads',
    limits: [0.1, 0.25],
  },
  inpMs: {
    name: 'Interaction to Next Paint, scripted taps',
    short: 'INP (lab)',
    kind: 'millis',
    gloss: 'How long the page takes to respond when you tap something',
    limits: [200, 500],
  },
  tbtMs: {
    name: 'Total Blocking Time',
    short: 'TBT',
    kind: 'millis',
    gloss: 'How long the browser was too busy running scripts to respond',
    limits: [200, 600],
  },
  fcpMs: {
    name: 'First Contentful Paint',
    short: 'FCP',
    kind: 'seconds',
    gloss: 'When the first text or image appears',
    limits: [1800, 3000],
  },
  siMs: {
    name: 'Speed Index',
    short: 'Speed Index',
    kind: 'seconds',
    gloss: 'How quickly the visible page fills in, overall',
    limits: [3400, 5800],
  },
  totalBytes: {
    name: 'Total bytes',
    short: 'Total bytes',
    kind: 'bytes',
    gloss: 'How much data the page downloads',
  },
  requests: {
    name: 'Requests',
    short: 'Requests',
    kind: 'count',
    gloss: 'How many separate files the page asks for',
  },
  repeatViewBytes: {
    name: 'Second visit',
    short: 'Second visit',
    kind: 'bytes',
    gloss: 'How much data the same page downloads when you come back',
  },
};

export const reportRows: SummaryMetric[] = [
  'lcpMs',
  'cls',
  'inpMs',
  'tbtMs',
  'fcpMs',
  'siMs',
  'totalBytes',
  'requests',
  'repeatViewBytes',
];

/** What a fix section looks at. */
export const fixRows: SummaryMetric[] = [
  'score',
  'lcpMs',
  'fcpMs',
  'siMs',
  'tbtMs',
  'cls',
  'totalBytes',
  'repeatViewBytes',
];

export function rating(value: number, limits?: [number, number]): string {
  if (!limits) return '';
  return value <= limits[0] ? 'good' : value <= limits[1] ? 'needs improvement' : 'poor';
}

/** The fastest and the slowest run, as "8.3 to 10.2 s". Nothing when they read the same. */
export function range(runs: Runs | undefined, kind: MetricKind): string {
  if (!runs) return '';
  const low = formatMetric(runs.min, kind);
  const high = formatMetric(runs.max, kind);
  if (low.value === high.value && low.unit === high.unit) return '';
  const first = low.unit === high.unit ? low.value : `${low.value} ${low.unit}`;
  return `${first} to ${high.value} ${high.unit}`.trim();
}

/** A change, and whether the runs before and after lie apart: not one of them overlaps. */
export type Change = Delta & { apart: boolean };
export type Changes = Partial<Record<SummaryMetric, Change>>;

export const apart = (before: Runs, after: Runs) =>
  before.min > after.max || before.max < after.min;

/** The components call a change noise when it is smaller than the spread between the runs. */
export const compare = (d: Change) => ({
  before: d.before,
  after: d.after,
  spread: d.withinNoise ? Infinity : 0,
  apart: d.apart,
});

/** What the finished shop was meant to reach. Missed ones are shown too. */
export const targets: Partial<Record<SummaryMetric, number>> = {
  score: 0.95,
  lcpMs: 2000,
  cls: 0.02,
  inpMs: 150,
  tbtMs: 150,
  fcpMs: 1200,
  siMs: 2000,
  totalBytes: 800 * 1024,
  requests: 25,
  repeatViewBytes: 30 * 1024,
};
