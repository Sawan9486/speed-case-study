import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { catalogue } from '../../content/catalogue';
import { headingWidths, orphanedHeadings } from './headings';
import { pages } from './pages';
import { visit } from './visit';

const drawer = (page: Page) => page.getByRole('dialog', { name: 'Your basket' });
const openBasket = (page: Page) => page.getByRole('button', { name: /^Basket/ }).click();
const add = (page: Page) => page.getByRole('button', { name: 'Add to basket' }).click();

test.describe('every page', () => {
  for (const [name, path] of Object.entries(pages)) {
    // One window per size: a second load comes from the cache, and Playwright then waits forever.
    for (const width of [375, 1440]) {
      test(`${name}: no axe violations at ${width}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.setViewportSize({ width, height: 900 });
        await visit(page, path);
        // The finished page counts. While the slow version loads, axe can catch it half built.
        await page.waitForLoadState('networkidle');
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
      });
    }
  }

  const all = [...Object.values(pages), ...catalogue.products.map((p) => `/product/${p.slug}`)];
  for (const width of headingWidths) {
    test(`at ${width} px: headings wrap well and nothing scrolls sideways`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: 900 });
      for (const path of new Set(all)) {
        await visit(page, path);
        await page.evaluate(() => document.fonts.ready);
        expect(await orphanedHeadings(page), path).toEqual([]);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, path).toBe(0);
      }
    });
  }
});

test.describe('basket', () => {
  test('add two products, change a quantity, remove one', async ({ page }) => {
    await visit(page, '/product/ancoats-lounge-chair');
    await add(page);
    await visit(page, '/product/fika-mug-set');
    await page.getByRole('button', { name: 'One more Fika mugs, set of 4' }).click();
    await add(page);
    await openBasket(page);
    await expect(page.getByTestId('subtotal')).toHaveText('£771.00');

    await drawer(page).getByRole('button', { name: 'One fewer Fika mugs, set of 4' }).click();
    await expect(page.getByTestId('subtotal')).toHaveText('£733.00');

    await drawer(page).getByRole('button', { name: 'Remove Ancoats lounge chair' }).click();
    await expect(page.getByTestId('subtotal')).toHaveText('£38.00');
    await expect(drawer(page).getByRole('heading', { name: 'Your basket' })).toBeFocused();
    await expect(
      drawer(page).getByRole('button', { name: 'Checkout is switched off in this demo store.' }),
    ).toBeDisabled();

    await page.reload();
    await expect(page.getByRole('button', { name: 'Basket 1 item' })).toBeVisible();
  });

  test('keeps focus inside, closes on Escape and gives focus back', async ({ page }) => {
    await visit(page, '/product/pennine-throw');
    await add(page);
    const opener = page.getByRole('button', { name: /^Basket/ });
    await opener.focus();
    await page.keyboard.press('Enter');
    await expect(drawer(page)).toBeVisible();
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 9; i++) {
        await page.keyboard.press(key);
        const inside = await page.evaluate(
          () => document.activeElement?.closest('dialog') !== null,
        );
        expect(inside, `${key} ${i + 1}`).toBe(true);
      }
    }
    await page.keyboard.press('Escape');
    await expect(drawer(page)).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('the basket button keeps its name on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await visit(page, '/');
    await expect(page.getByRole('button', { name: 'Basket 0 items' })).toBeVisible();
  });

  test('is empty at first, and says so', async ({ page }) => {
    await visit(page, '/');
    await openBasket(page);
    await expect(drawer(page)).toContainText(
      'Your basket is empty. The throws are a good place to start.',
    );
    await drawer(page).getByRole('link', { name: 'Textiles' }).click();
    await expect(page).toHaveURL(/\/shop\/textiles$/);
    await expect(drawer(page)).toBeHidden();
  });

  test('never holds more than the stock that is left', async ({ page }) => {
    await visit(page, '/product/fika-stool'); // 2 left
    await add(page);
    await page.waitForTimeout(2100);
    await add(page);
    const all = page.getByRole('button', { name: 'All 2 are in your basket' });
    await expect(all).toHaveAttribute('aria-disabled', 'true', { timeout: 4000 });
    await expect(page.getByRole('button', { name: 'Basket 2 items' })).toBeVisible();
  });
});

test.describe('product page', () => {
  test('a thumbnail swaps the main photo', async ({ page }) => {
    await visit(page, '/product/ancoats-lounge-chair');
    const main = page.getByTestId('gallery-main').getByRole('img');
    await expect(main).toHaveAccessibleName(/^Armchair with a high back/);
    const second = page.getByRole('button', { name: /^Show photo 2/ });
    await second.click();
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    await expect(main).toHaveAccessibleName(/^Close-up of the oak armrest/);
  });

  test('"Added to basket" shows for two seconds', async ({ page }) => {
    await visit(page, '/product/pennine-throw');
    await add(page);
    const added = page.getByRole('button', { name: 'Added to basket' });
    await expect(added).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(added).toBeVisible();
    await expect(added).toBeHidden({ timeout: 1500 });
    await expect(page.getByRole('button', { name: 'Add to basket' })).toBeVisible();
  });

  test('a sold-out product has a disabled button that says so', async ({ page }) => {
    await visit(page, '/product/hearth-candle-holders');
    await expect(page.getByRole('button', { name: 'Sold out' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Add to basket' })).toHaveCount(0);
  });

  test('on a phone the button stays on screen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await visit(page, '/product/pennine-throw');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.getByRole('button', { name: 'Add to basket' })).toBeInViewport();
  });
});

test.describe('category page', () => {
  const names = (page: Page) => page.locator('.grid .card__name').allInnerTexts();
  const plain = (list: string[]) => list.map((n) => n.replaceAll(' ', ' '));

  test('filters by material and announces the count', async ({ page }) => {
    await visit(page, '/shop/living');
    const count = page.getByRole('status');
    await expect(count).toHaveText('5 products');
    const ash = page.getByRole('button', { name: 'Ash' });
    await ash.click();
    await expect(ash).toHaveAttribute('aria-pressed', 'true');
    await expect(count).toHaveText('1 product');
    const pine = page.getByRole('button', { name: 'Pine' });
    await pine.click();
    await expect(count).toHaveText('2 products');
    expect(plain(await names(page)).sort()).toEqual(['Fika stool', 'Lind bench']);
    await page.reload(); // the choice is in the address
    await expect(count).toHaveText('2 products');
    await ash.click();
    await pine.click();
    await expect(count).toHaveText('5 products');
  });

  test('sorts by price', async ({ page }) => {
    await visit(page, '/shop/kitchen');
    await page.getByLabel('Sort by').selectOption('price-asc');
    await expect(page).toHaveURL(/sort=price-asc/);
    expect(plain(await names(page))).toEqual([
      'Glass carafe, 1 L',
      'Oak serving board',
      'Enamel coffee pot, 1.2 L',
      'Fika mugs, set of 4',
      'Oat bowls, set of 4',
    ]);
  });

  test('an empty result offers a way back', async ({ page }) => {
    await visit(page, '/shop/living?material=steel');
    await expect(page.getByRole('status')).toHaveText('0 products');
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.getByRole('status')).toHaveText('5 products');
  });
});

test.describe('header and other pages', () => {
  test('the mobile menu works from the keyboard and closes on Escape', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await visit(page, '/');
    const button = page.getByRole('button', { name: 'Open menu' });
    await button.focus();
    await page.keyboard.press('Enter');
    const nav = page.getByRole('navigation', { name: 'Shop' });
    await expect(nav.getByRole('link')).toHaveCount(5);
    await page.keyboard.press('Tab'); // logo
    await page.keyboard.press('Tab');
    await expect(nav.getByRole('link', { name: 'Living room' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(nav).toBeHidden();
    await expect(button).toBeFocused();
    await button.click();
    await nav.getByRole('link', { name: 'Lighting' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lighting');
    await expect(nav).toBeHidden();
  });

  test('the carousel moves by its buttons and stops at each end', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await visit(page, '/');
    const previous = page.getByRole('button', { name: 'Previous products' });
    const next = page.getByRole('button', { name: 'Next products' });
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    await next.click();
    await expect(previous).toHaveAttribute('aria-disabled', 'false');
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await previous.click();
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
  });

  for (const width of [1440, 768, 390]) {
    test(`the carousel reaches every card at ${width}, by button and by Tab`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await visit(page, '/');
      const cards = page.locator('.carousel').getByRole('listitem');
      const next = page.getByRole('button', { name: 'Next products' });
      await expect(cards).toHaveCount(8);
      // By key: a click would wait for a button that has just been switched off.
      while ((await next.getAttribute('aria-disabled')) !== 'true') await next.press('Enter');
      // The last card ends where the arrow buttons end.
      const right = async (l: Locator) => {
        const box = (await l.boundingBox())!;
        return box.x + box.width;
      };
      await expect
        .poll(async () => Math.abs((await right(cards.last())) - (await right(next))))
        .toBeLessThan(3);

      await cards.first().getByRole('link').focus();
      for (let i = 0; i < 8; i++) {
        await expect(cards.nth(i).getByRole('link')).toBeFocused();
        await expect(cards.nth(i)).toBeInViewport({ ratio: 0.5 });
        await page.keyboard.press('Tab');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
  }

  test('the carousel can be swiped, and no library is loaded for it', async ({ browser }) => {
    const phone = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await phone.newPage();
    const scripts: string[] = [];
    page.on('request', (r) => {
      if (r.resourceType() === 'script') scripts.push(r.url());
    });
    await visit(page, '/');
    const list = page.locator('.carousel').getByRole('list');
    await list.scrollIntoViewIfNeeded();
    const box = (await list.boundingBox())!;
    const cdp = await phone.newCDPSession(page);
    await cdp.send('Input.synthesizeScrollGesture', {
      x: box.x + box.width - 60,
      y: box.y + 100,
      xDistance: -250,
      yDistance: 0,
    });
    await expect.poll(() => list.evaluate((el) => el.scrollLeft)).toBeGreaterThan(200);
    // It comes to rest with a card at the left margin.
    await expect
      .poll(async () => {
        const lefts = await list
          .getByRole('listitem')
          .evaluateAll((all) => all.map((li) => Math.abs(li.getBoundingClientRect().left - 16)));
        return Math.min(...lefts);
      })
      .toBeLessThan(2);
    expect(scripts.filter((s) => /jquery|slick/.test(s))).toEqual([]);
    await phone.close();
  });

  test('nothing in the carousel is hidden from screen readers', async ({ page }) => {
    await visit(page, '/');
    await page.getByRole('button', { name: 'Next products' }).click();
    await expect(page.locator('.carousel .card').first()).toBeVisible();
    await expect(page.locator('.carousel [aria-hidden="true"]:not(svg)')).toHaveCount(0);
  });

  test('the 404 page answers 404 and links to all four categories', async ({ page }) => {
    const response = await visit(page, pages['404']);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'This one’s not on the shop floor.',
    );
    await expect(page.getByRole('main').getByRole('link')).toHaveCount(4);
  });

  test('About text runs 60 to 75 characters a line', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await visit(page, '/about');
    await page.evaluate(() => document.fonts.ready);
    // Full lines only: the last line of a paragraph is whatever is left.
    const average = await page.locator('.about__text p').evaluateAll((paragraphs) => {
      const lengths = paragraphs.flatMap((p) => {
        const node = p.firstChild!;
        const lines = new Map<number, number>();
        for (let i = 0; i < node.textContent!.length; i++) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const top = Math.round(range.getBoundingClientRect().top);
          lines.set(top, (lines.get(top) ?? 0) + 1);
        }
        return [...lines.values()].slice(0, -1);
      });
      return lengths.reduce((a, b) => a + b, 0) / lengths.length;
    });
    expect(average).toBeGreaterThanOrEqual(60);
    expect(average).toBeLessThanOrEqual(75);
  });

  test('the demo bar is the same height with either text', async ({ page }) => {
    const longer =
      'Demo store. This is the slow ‘before’ version of a speed case study, built slow on purpose. ';
    for (const width of headingWidths) {
      await page.setViewportSize({ width, height: 900 });
      await visit(page, '/');
      const text = page.locator('.demo-bar p > span');
      const height = async () => (await page.locator('.demo-bar').boundingBox())!.height;
      const after = await height();
      await text.evaluate((p, t) => (p.firstChild!.textContent = t), longer);
      expect(await height(), `${width} px`).toBe(after);
    }
  });
});

test.describe('stylesheets and caching', () => {
  test('the only CSS is the shop’s own, under 20 KB', async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    const sheets = new Set<string>();
    let bytes = 0;
    cdp.on('Network.responseReceived', (e) => {
      if (e.type === 'Stylesheet') sheets.add(e.requestId);
    });
    cdp.on('Network.loadingFinished', (e) => {
      if (sheets.has(e.requestId)) bytes += e.encodedDataLength;
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(bytes).toBeGreaterThan(0);
    expect(bytes).toBeLessThan(20_000);
    await expect(page.locator('link[rel="stylesheet"]:not([href^="/_next/static/"])')).toHaveCount(
      0,
    );
  });

  test('files with a version in their name are kept for a year, pages are asked for again', async ({
    page,
    request,
  }) => {
    const cache = async (path: string) => {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      return response.headers()['cache-control'];
    };
    for (const path of ['/', '/about', '/product/fika-stool']) {
      expect(await cache(path), path).toBe(
        'public, max-age=0, s-maxage=600, stale-while-revalidate=86400',
      );
    }
    const files = new Set<string>();
    page.on('request', (r) => {
      const { pathname, port } = new URL(r.url());
      const kind = ['image', 'font', 'script', 'stylesheet'].includes(r.resourceType());
      if (kind && port !== '4001') files.add(pathname);
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(files.size).toBeGreaterThan(8);
    for (const path of files) {
      expect(await cache(path), path).toBe('public, max-age=31536000, immutable');
    }
  });
});

test.describe('built before anybody asks for it', () => {
  test('the HTML has the products and the right titles', async ({ page, request }) => {
    const html = async (path: string) => (await request.get(path)).text();
    expect(await html('/')).toContain('Moorland rug');
    expect(await html('/shop/living')).toContain('Lind bench');
    const chair = await html('/product/ancoats-lounge-chair');
    expect(chair).toContain('<title>Ancoats lounge chair · Rowe &amp; Lind</title>');
    await visit(page, '/product/ancoats-lounge-chair');
    await expect(page).toHaveTitle('Ancoats lounge chair · Rowe & Lind');
    await page.getByRole('link', { name: 'Canal side table' }).click();
    await expect(page).toHaveTitle('Canal side table · Rowe & Lind');
    await page.goBack();
    await expect(page).toHaveTitle('Ancoats lounge chair · Rowe & Lind');
    await page.getByRole('contentinfo').getByRole('link', { name: 'Our story' }).click();
    await expect(page).toHaveTitle('Our story · Rowe & Lind');
    await page.goBack();
    await expect(page).toHaveTitle('Ancoats lounge chair · Rowe & Lind');
    await page.getByRole('banner').getByRole('link', { name: 'Rowe & Lind' }).click();
    await expect(page).toHaveURL('/');
    await page.waitForTimeout(500);
    await expect(page).toHaveTitle('Rowe & Lind');
  });

  test('everything can be read without JavaScript', async ({ browser }) => {
    const plain = await browser.newContext({ javaScriptEnabled: false });
    const page = await plain.newPage();
    await visit(page, '/shop/kitchen');
    await expect(page.locator('.grid .card')).toHaveCount(5);
    await expect(page.getByRole('navigation', { name: 'Shop' }).getByRole('link')).toHaveCount(5);
    await plain.close();
  });
});

test.describe('photos', () => {
  test('come in a size that fits, the hero first and the rest when needed', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const photos: string[] = [];
    page.on('request', (r) => {
      if (r.resourceType() === 'image') photos.push(new URL(r.url()).pathname);
    });
    await visit(page, '/');
    const hero = page.locator('.hero img');
    await expect(hero).toHaveAttribute('fetchpriority', 'high');
    await expect(hero).not.toHaveAttribute('loading', 'lazy');
    await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(1);
    expect(await hero.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(
      /\.[0-9a-f]{8}-400\.avif$/,
    );
    expect(photos[0]).toMatch(/hero-mill-interior\.[0-9a-f]{8}-400\.avif$/);
    expect(photos.filter((p) => p.includes('originals'))).toEqual([]);
    await expect(page.locator('main img:not([loading="lazy"])')).toHaveCount(1);
  });

  test('have their room kept, so nothing moves while the page loads', async ({ page }) => {
    // Shifts without any tap or key press, added up as the browser reports them.
    await page.addInitScript(() => {
      const w = window as unknown as { shift: number };
      w.shift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries())
          w.shift += (entry as unknown as { value: number }).value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/', '/shop/living', '/product/ancoats-lounge-chair', '/about']) {
      await visit(page, path);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('main img:not([width][height])')).toHaveCount(0);
      const shift = await page.evaluate(() => (window as unknown as { shift: number }).shift);
      expect(shift, path).toBeLessThanOrEqual(0.02);
    }
  });
});

test.describe('fonts', () => {
  test('are three small files, and the page waits for none of them', async ({ page }) => {
    let bytes = 0;
    const files = new Set<string>();
    page.on('response', async (r) => {
      const { pathname } = new URL(r.url());
      if (!pathname.startsWith('/fonts/')) return;
      files.add(pathname);
      bytes += Number(r.headers()['content-length']);
    });
    await visit(page, '/');
    await page.evaluate(() => document.fonts.ready);
    expect(files.size).toBe(3);
    expect(bytes).toBeLessThan(90_000);
    const styles = await page.evaluate(() => [...document.fonts].map((f) => f.display));
    expect(styles).not.toContain('block');
  });

  test('the stand-in fonts take the same room, so no heading or paragraph moves', async ({
    page,
  }) => {
    await page.route('**/fonts/*.woff2', (route) => route.abort());
    const height = async () => {
      await visit(page, '/about');
      return page.locator('.about__body').evaluate((el) => el.getBoundingClientRect().height);
    };
    await page.setViewportSize({ width: 390, height: 844 });
    const before = await height();
    await page.unroute('**/fonts/*.woff2');
    await page.goto('about:blank');
    const after = await height();
    // One line of text more or less over the whole story is as close as a stand-in gets.
    expect(Math.abs(after - before)).toBeLessThanOrEqual(56);
  });
});
