// Lighthouse CI limits for the case-study site itself:
// mobile defaults, simulated throttling, performance >= 0.98, accessibility = 1.
// Run after `pnpm --filter case-study build`. Set CHROME_PATH if Chrome is not on the PATH.
module.exports = {
  ci: {
    collect: {
      staticDistDir: './out',
      url: ['/index.html', '/fixes.html', '/method.html', '/styleguide.html'],
      numberOfRuns: 3,
      settings: { chromeFlags: '--headless=new' },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.98 }],
        'categories:accessibility': ['error', { minScore: 1 }],
      },
    },
    upload: { target: 'filesystem', outputDir: './.lighthouseci' },
  },
};
