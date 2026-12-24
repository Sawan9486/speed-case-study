/**
 * SAMPLE VALUES for the styleguide only. They are not measurements and never appear on
 * the report: real numbers come from results/summary.json.
 */
export const sampleNote = 'Sample values to show the layout. Not measurements.';

export const sampleTitleBlock = [
  { label: 'Test ID', value: 'RL-01' },
  { label: 'Test date', value: '23 Dec 2026' },
  { label: 'Tester', value: 'Sawan' },
  { label: 'Lighthouse', value: '13.9.1' },
  { label: 'Chrome', value: '160.0.8195.19' },
  { label: 'Node', value: '26.14.0' },
  { label: 'Device', value: 'Moto G Power, emulated' },
  { label: 'Network', value: 'Slow 4G, simulated' },
  { label: 'Runs', value: '5, median' },
  { label: 'Before', value: 'a1b2c3d', mono: true, href: '#before-sha' },
  { label: 'After', value: 'e4f5a6b', mono: true, href: '#after-sha' },
] as const;

// before / after / spread are in the metric's raw unit (ms, bytes, unitless).
export const sampleValues = {
  improved: { label: 'LCP', kind: 'seconds', before: 9600, after: 1700, spread: 300 },
  regressed: { label: 'CLS', kind: 'cls', before: 0.01, after: 0.04, spread: 0.01 },
  noise: { label: 'FCP', kind: 'seconds', before: 1100, after: 1050, spread: 120 },
  plain: { label: 'Requests', kind: 'count', value: 23 },
  score: { label: 'Performance score', kind: 'score', before: 0.21, after: 0.97, spread: 0.02 },
  tbt: { label: 'TBT', kind: 'millis', before: 2140, after: 90, spread: 60 },
  bytes: { label: 'Total bytes', kind: 'bytes', before: 15_400_000, after: 760_000, spread: 4000 },
} as const;

/** A column of mixed values to show tabular numerals lining up. */
export const sampleColumn = [
  { label: 'LCP', raw: 11400, kind: 'seconds' },
  { label: 'TBT', raw: 2140, kind: 'millis' },
  { label: 'Speed Index', raw: 8800, kind: 'seconds' },
  { label: 'Total bytes', raw: 15_400_000, kind: 'bytes' },
  { label: 'Requests', raw: 71, kind: 'count' },
  { label: 'CLS', raw: 0.31, kind: 'cls' },
] as const;

export const sampleExcerpt = {
  file: 'store/app/layout.tsx',
  lines: [
    { op: ' ', text: '<head>' },
    { op: '-', text: '  <style id="ab-hide">body { opacity: 0 }</style>' },
    { op: '-', text: '  <script src={`${vendor}/ab.js`} />' },
    { op: ' ', text: '  <link rel="stylesheet" href="/styles/site.css" />' },
    { op: '+', text: '  {/* Variant B is chosen at build time; nothing hides the page. */}' },
    { op: ' ', text: '</head>' },
  ],
} as const;
