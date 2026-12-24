import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { headingWidths, orphanedHeadings } from './headings';

test.describe('store styleguide', () => {
  for (const width of [375, 1440]) {
    test(`renders at ${width} px without horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/styleguide');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Rowe\u00a0&\u00a0Lind: the styleguide',
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }

  test('is noindex', async ({ page }) => {
    await page.goto('/styleguide');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test("loads the shop's five text fonts and the icon font", async ({ page }) => {
    await page.goto('/styleguide');
    await page.evaluate(() => document.fonts.ready);
    const loaded = await page.evaluate(() =>
      [...document.fonts]
        .filter((f) => f.status === 'loaded')
        .map((f) => `${f.family.replaceAll('"', '')} ${f.weight} ${f.style}`),
    );
    expect(loaded).toEqual(
      expect.arrayContaining([
        'Zilla Slab 600 normal',
        'Zilla Slab 600 italic',
        'Albert Sans 400 normal',
        'Albert Sans 500 normal',
        'Albert Sans 600 normal',
        'lucide normal normal',
      ]),
    );
  });

  test('shows the 12 icons', async ({ page }) => {
    await page.goto('/styleguide');
    await expect(page.locator('section[aria-labelledby="icons"] i.icon')).toHaveCount(12);
    expect(await page.evaluate(() => document.fonts.check('20px lucide'))).toBe(true);
    // Every name must exist in the font: a missing one would leave an empty box.
    const drawn = await page
      .locator('section[aria-labelledby="icons"] i.icon')
      .evaluateAll((all) => all.map((el) => getComputedStyle(el, '::before').content));
    expect(new Set(drawn).size).toBe(12);
    expect(drawn).not.toContain('none');
  });

  test('has no axe violations', async ({ page }) => {
    await page.goto('/styleguide');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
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
