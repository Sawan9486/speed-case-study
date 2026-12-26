// Lighthouse CI limits for the case-study site itself:
// mobile defaults, simulated throttling, performance >= 0.95, accessibility = 1.
// Performance: the middle of five runs counts, and the limit is 95. A shared computer that is busy
// loses a few points by chance (85 to 98 for the same page was seen), and a check that turns red by
// chance is worse than none. Without 'median', Lighthouse CI would take the best run.
// Run after `pnpm --filter case-study build`. Set CHROME_PATH if Chrome is not on the PATH.
module.exports = {
  ci: {
    collect: {
      staticDistDir: './out',
      url: ['/index.html', '/fixes.html', '/method.html', '/styleguide.html'],
      numberOfRuns: 5,
      settings: { chromeFlags: '--headless=new' },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.95, aggregationMethod: 'median' }],
        'categories:accessibility': ['error', { minScore: 1 }],
      },
    },
    upload: { target: 'filesystem', outputDir: './.lighthouseci' },
  },
};
