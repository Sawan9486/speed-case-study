// Lighthouse CI for the store: four pages, five runs, Lighthouse's own mobile defaults with
// simulated throttling. Used by run.ts, or alone with the servers already running:
//   pnpm --filter measure exec lhci autorun
//   MEASURE_ASSERT=warn pnpm --filter measure exec lhci autorun     (the slow store)
const base = process.env.MEASURE_BASE || 'http://localhost:4000';
const level = process.env.MEASURE_ASSERT === 'warn' ? 'warn' : 'error';

module.exports = {
  ci: {
    collect: {
      url: ['/', '/shop/living', '/product/ancoats-lounge-chair', '/about'].map((p) => base + p),
      numberOfRuns: Number(process.env.MEASURE_RUNS || 5),
      settings: {
        onlyCategories: ['performance'],
        // A picture of the whole page would make every saved report several times bigger.
        disableFullPageScreenshot: true,
        chromeFlags: ['--headless=new', process.env.CHROME_FLAGS || ''].join(' ').trim(),
      },
    },
    assert: {
      assertions: {
        'categories:performance': [level, { minScore: 0.9 }],
        'largest-contentful-paint': [level, { maxNumericValue: 2500 }],
        'cumulative-layout-shift': [level, { maxNumericValue: 0.1 }],
        'total-blocking-time': [level, { maxNumericValue: 200 }],
      },
    },
    upload: { target: 'filesystem', outputDir: process.env.MEASURE_OUT || './.work/lighthouse' },
  },
};
