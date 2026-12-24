import { test } from '@playwright/test';

// Saves the styleguide screenshots for review. Run on demand:
//   pnpm --filter case-study test:e2e screens.spec.ts
test.describe('screens', () => {
  for (const width of [375, 1440]) {
    test(`styleguide at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/styleguide');
      await page.evaluate(() => document.fonts.ready);
      const name =
        width === 1440 ? 'case-study-styleguide.png' : `case-study-styleguide-${width}.png`;
      await page.screenshot({ path: `../docs/screens/${name}`, fullPage: true });
    });
  }
});
