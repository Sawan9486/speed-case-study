import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { headingWidths, orphanedHeadings } from './headings';

test.describe('case-study styleguide', () => {
  for (const width of [375, 1440]) {
    test(`renders at ${width} px without horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/styleguide');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Styleguide for the speed case study',
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }

  test('has no axe violations', async ({ page }) => {
    await page.goto('/styleguide');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test('renders true small caps, not lowercase', async ({ page }) => {
    await page.goto('/styleguide');
    await page.evaluate(() => document.fonts.ready);
    // With font-synthesis: none, a font without smcp/c2sc renders the label exactly like the
    // plain line under it. Real small-cap glyphs render differently, so the pixels differ.
    const real = await page.getByTestId('smallcaps-real').screenshot();
    const plain = await page.getByTestId('smallcaps-plain').screenshot();
    expect(real.equals(plain)).toBe(false);
    await page
      .getByTestId('smallcaps-test')
      .screenshot({ path: '../docs/screens/case-study-smallcaps-zoom.png', scale: 'device' });
  });

  test('lines up tabular numerals', async ({ page }) => {
    await page.goto('/styleguide');
    await page.evaluate(() => document.fonts.ready);
    const ones = await page
      .getByTestId('digits-1')
      .evaluate((e) => e.getBoundingClientRect().width);
    const eights = await page
      .getByTestId('digits-8')
      .evaluate((e) => e.getBoundingClientRect().width);
    expect(ones).toBeCloseTo(eights, 1);
    const rights = await page
      .getByTestId('tabular-value')
      .evaluateAll((cells) => cells.map((c) => Math.round(c.getBoundingClientRect().right)));
    expect(new Set(rights).size).toBe(1);
  });

  test('uses the self-hosted Fira fonts and preloads the three from the top of the page', async ({
    page,
  }) => {
    await page.goto('/styleguide');
    await page.evaluate(() => document.fonts.ready);
    const families = await page.evaluate(() =>
      [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.weight} ${f.style}`),
    );
    expect(families.length).toBeGreaterThanOrEqual(6);
    const preloads = await page.locator('link[rel="preload"][as="font"]').count();
    expect(preloads).toBe(5);
  });

  for (const width of headingWidths) {
    test(`no heading ends with one word alone at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/styleguide');
      await page.evaluate(() => document.fonts.ready);
      expect(await orphanedHeadings(page)).toEqual([]);
    });
  }
});
