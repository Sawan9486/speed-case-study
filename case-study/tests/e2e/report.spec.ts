import { existsSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { headingWidths, orphanedHeadings } from './headings';

const pages = ['/', '/fixes', '/method', '/no-such-page'];

for (const path of pages) {
  test.describe(path, () => {
    test('has no axe violations', async ({ page }) => {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
    });

    test('fits every width, and no heading ends with one word alone', async ({ page }) => {
      for (const width of [...headingWidths, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        expect(await orphanedHeadings(page), `headings at ${width}`).toEqual([]);
        const extra = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(extra, `sideways scroll at ${width}`).toBe(0);
      }
    });

    test('carries the notice exactly as long as the numbers are samples', async ({ page }) => {
      await page.goto(path);
      const isSample = !existsSync(join(import.meta.dirname, '../../../results/summary.json'));
      await expect(page.getByTestId('sample-notice')).toHaveCount(isSample ? 1 : 0);
    });
  });
}

test('a phone shows title, result and both numbers without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(page.getByText('LCP, home page', { exact: true })).toBeInViewport();
  await expect(page.getByText('Lighthouse score out of 100')).toBeInViewport();
  await expect(page.getByText(/was built slow on purpose/)).toBeInViewport({ ratio: 0.5 });
});

test('a line of the fix log leads to its fix', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Load analytics after the page/ }).click();
  await expect(page).toHaveURL(/\/fixes#C6$/);
  await expect(page.locator('#C6')).toBeInViewport();
});

test('the site has an icon', async ({ page, request }) => {
  await page.goto('/');
  const icons = page.locator('link[rel="icon"]');
  expect(await icons.count()).toBeGreaterThan(0);
  for (const href of ['/favicon.ico', await icons.last().getAttribute('href')]) {
    expect((await request.get(href ?? '')).status()).toBe(200);
  }
});

test('both shops and the code are linked', async ({ page }) => {
  await page.goto('/');
  for (const name of [/Open the slow version/, /Open the fast version/, /^Code on GitHub/]) {
    await expect(page.getByRole('link', { name })).toHaveAttribute('href', /^https?:/);
  }
});

for (const path of ['/', '/fixes', '/method']) {
  test(`${path} does not jump when the fonts arrive late`, async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 823 });
    await page.route('**/*.woff2', async (route) => {
      await new Promise((done) => setTimeout(done, 600));
      await route.continue();
    });
    await page.addInitScript(() => {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          const shift = (e as unknown as { value: number }).value;
          document.documentElement.dataset.cls = String(
            Number(document.documentElement.dataset.cls ?? 0) + shift,
          );
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const cls = Number((await page.locator('html').getAttribute('data-cls')) ?? 0);
    expect(cls).toBeLessThan(0.05);
  });
}
