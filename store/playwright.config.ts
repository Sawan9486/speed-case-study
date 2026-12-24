import { defineConfig, devices } from '@playwright/test';

// Serves the static export (pnpm build first). Set another port if 4310
// is taken.
const port = Number(process.env.STORE_E2E_PORT ?? 4310);

export default defineConfig({
  testDir: 'tests/e2e',
  // Written by the parity test from the reference build on every run, so not committed.
  snapshotPathTemplate: 'test-results/parity-reference/{arg}{ext}',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: `pnpm exec serve out -c ../serve.json -l tcp://127.0.0.1:${port} --no-clipboard`,
      url: `http://127.0.0.1:${port}/styleguide`,
      reuseExistingServer: !process.env.CI,
    },
    {
      // The simulated vendor scripts, at the address the build points to.
      command: 'pnpm --filter third-party-sim dev',
      url: 'http://localhost:4001/ab.js',
      reuseExistingServer: !process.env.CI,
    },
    // The version to compare with, only for the parity test (scripts/parity.sh).
    ...(process.env.PARITY_OUT
      ? [
          {
            command: `pnpm exec serve ${process.env.PARITY_OUT} -l tcp://127.0.0.1:4312 --no-clipboard`,
            url: 'http://127.0.0.1:4312/styleguide',
          },
        ]
      : []),
  ],
});
