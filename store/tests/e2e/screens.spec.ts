import { test, type Page } from '@playwright/test';
import { pages } from './pages';
import { visit } from './visit';

// Saves screenshots for review. Run on demand:
//   SCREENS_DIR=/some/folder pnpm --filter store test:e2e screens.spec.ts
// Without SCREENS_DIR only the styleguide is saved, to docs/screens.
const dir = process.env.SCREENS_DIR;

async function open(page: Page, path: string, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await visit(page, path);
  await page.evaluate(() => document.fonts.ready);
}

test.describe('screens', () => {
  for (const width of [1440, 1280, 375]) {
    test(`styleguide at ${width}`, async ({ page }) => {
      await open(page, '/styleguide', width);
      const name = width === 1440 ? 'store-styleguide.png' : `store-styleguide-${width}.png`;
      await page.screenshot({ path: `${dir ?? '../docs/screens'}/${name}`, fullPage: true });
    });

    if (!dir) continue;

    for (const [name, path] of Object.entries(pages)) {
      test(`${name} at ${width}`, async ({ page }) => {
        await open(page, path, width);
        await page.screenshot({ path: `${dir}/${name}-${width}.png`, fullPage: true });
      });
    }

    test(`basket at ${width}`, async ({ page }) => {
      await open(page, '/product/ancoats-lounge-chair', width);
      const basket = page.getByRole('button', { name: /^Basket/ });
      await basket.click();
      await page.screenshot({ path: `${dir}/basket-empty-${width}.png` });
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Add to basket' }).click();
      await visit(page, '/product/fika-mug-set');
      await page.getByRole('button', { name: /^One more/ }).click();
      await page.getByRole('button', { name: 'Add to basket' }).click();
      await page.screenshot({ path: `${dir}/product-added-${width}.png` });
      await basket.click();
      await page.screenshot({ path: `${dir}/basket-open-${width}.png` });
    });

    test(`empty filter at ${width}`, async ({ page }) => {
      await open(page, '/shop/living?material=steel', width);
      await page.getByRole('button', { name: 'Clear filters' }).waitFor();
      await page.screenshot({ path: `${dir}/filter-empty-${width}.png` });
    });

    test(`filter chosen at ${width}`, async ({ page }) => {
      await open(page, '/shop/living?material=ash,pine', width);
      await page.getByText('2 products').waitFor();
      await page.screenshot({ path: `${dir}/filter-ash-${width}.png` });
    });
  }

  if (dir) {
    test('mobile menu', async ({ page }) => {
      await open(page, '/', 375);
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.screenshot({ path: `${dir}/menu-open-375.png` });
    });
  }
});
