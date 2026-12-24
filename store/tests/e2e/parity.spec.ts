import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { pages } from './pages';

// Slow and fast versions must look the same once loaded. Run with
// `pnpm --filter store test:parity [git ref]`, which builds the other version and sets PARITY_OUT.
const reference = 'http://127.0.0.1:4312';
const sizes = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

// Two things are allowed to differ: the demo bar says which version it is, and the simulated chat
// button exists only where the vendor scripts are loaded.
const ignore = '.demo-bar p, .rlchat-launcher { visibility: hidden !important; }';

async function open(page: Page, base: string, path: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.locator('main h1').first().waitFor();
  await page.addStyleTag({ content: ignore });
}

/**
 * Loads every photo, also the lazy ones, and waits until nothing has moved for half a second, so
 * that only the finished page is compared. The slow version still crops photos after they arrive.
 */
async function settle(page: Page) {
  await page.evaluate(async () => {
    for (const img of document.images) img.loading = 'eager';
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined)));
    const layout = () =>
      [...document.querySelectorAll('img, main *')]
        .map((el) => el.getBoundingClientRect())
        .map((r) => `${r.x},${r.y + scrollY},${r.width},${r.height}`)
        .join();
    for (let same = 0, last = layout(); same < 5;) {
      await new Promise((done) => setTimeout(done, 100));
      const now = layout();
      same = now === last ? same + 1 : 0;
      last = now;
    }
  });
}

const buy = (page: Page) =>
  page.getByRole('button', { name: 'Add to basket' }).and(page.locator(':visible')).first();

type State = { path: string; act: (page: Page) => Promise<void>; part?: string };

const states: Record<string, State> = {
  'basket open': {
    path: '/product/fika-mug-set',
    act: async (page) => {
      await buy(page).click();
      await page.getByRole('button', { name: /^Basket/ }).click();
      await page.getByRole('dialog').waitFor();
    },
  },
  'filter chosen': {
    path: '/shop/living?material=ash',
    act: async (page) => void (await page.getByText('1 product', { exact: true }).waitFor()),
  },
  'no matches': {
    path: '/shop/living?material=steel',
    act: async (page) => void (await page.getByRole('button', { name: 'Clear filters' }).waitFor()),
  },
  'second photo': {
    path: '/product/ancoats-lounge-chair',
    act: async (page) => void (await page.getByRole('button', { name: /^Show photo 2/ }).click()),
  },
  'carousel moved on': {
    path: '/',
    act: async (page) => {
      await page.getByRole('button', { name: 'Next products' }).click();
      await page.mouse.move(0, 0);
      await page.waitForTimeout(700);
    },
    part: '.carousel',
  },
  'focus ring': {
    path: '/',
    act: async (page) => {
      await page.getByRole('link', { name: 'Shop the living room' }).focus();
      await page.keyboard.press('Tab');
    },
  },
};

test.describe('parity', () => {
  test.skip(!process.env.PARITY_OUT, 'Needs PARITY_OUT, see scripts/parity.sh');
  test.setTimeout(120_000);

  for (const size of sizes) {
    const compare = async (
      page: Page,
      name: string,
      path: string,
      act?: State['act'],
      part?: string,
    ) => {
      const shots: Buffer[] = [];
      for (const base of [reference, '']) {
        await page.setViewportSize(size);
        await open(page, base, path);
        await act?.(page);
        await settle(page);
        if (!part) {
          // Photos that arrive above the view can leave the slow version scrolled.
          await page.evaluate(() => scrollTo(0, 0));
        }
        if (!act) {
          // A window as tall as the page. Playwright's fullPage makes the window one pixel wide for
          // a moment, and Slick then sometimes measures its cards at that width.
          const height = await page.evaluate(() => document.documentElement.scrollHeight);
          await page.setViewportSize({ width: size.width, height });
          await settle(page);
        }
        shots.push(
          part
            ? await page.locator(part).screenshot({ animations: 'disabled' })
            : await page.screenshot({ animations: 'disabled' }),
        );
      }
      const file = `${name}-${size.width}.png`.replaceAll(' ', '-');
      const saved = test.info().snapshotPath(file);
      mkdirSync(dirname(saved), { recursive: true });
      writeFileSync(saved, shots[0]!);
      expect(shots[1]).toMatchSnapshot(file, {
        maxDiffPixelRatio: Number(process.env.PARITY_RATIO ?? 0.01),
      });
    };

    for (const [name, path] of Object.entries(pages)) {
      test(`${name} at ${size.width}`, async ({ page }) => compare(page, name, path));
    }
    for (const [name, { path, act, part }] of Object.entries(states)) {
      test(`${name} at ${size.width}`, async ({ page }) => compare(page, name, path, act, part));
    }
    if (size.width === 390) {
      test('menu open at 390', async ({ page }) =>
        compare(page, 'menu open', '/', async (p) => {
          await p.getByRole('button', { name: 'Open menu' }).click();
          await p.getByRole('button', { name: 'Close menu' }).waitFor();
        }));
    }
  }
});
