import { defineConfig, devices } from '@playwright/test';

// Serves the static export (pnpm build first). Set another port if 4311
// is taken.
const port = Number(process.env.CASE_STUDY_E2E_PORT ?? 4311);

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm exec serve out -l tcp://127.0.0.1:${port} --no-clipboard`,
    url: `http://127.0.0.1:${port}/styleguide`,
    reuseExistingServer: !process.env.CI,
  },
});
