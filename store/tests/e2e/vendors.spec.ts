import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { visit } from './visit';

const vendor = 'http://localhost:4001';

test.describe('simulated vendor scripts', () => {
  test('the winning headline is in the page itself, no testing script needed', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await visit(page, '/');
    const headline = page.getByRole('heading', { level: 1 });
    await expect(headline).toHaveText('Made upstairs. Sold downstairs.');
    const nav = page.getByRole('navigation', { name: 'Shop' });
    await nav.getByRole('link', { name: 'Our story' }).click();
    await expect(headline).toHaveText('Our story');
    await page.getByRole('banner').getByRole('link', { name: 'Rowe & Lind' }).click();
    await expect(headline).toHaveText('Made upstairs. Sold downstairs.');
    expect(errors).toEqual([]);
    expect(requests.filter((url) => url.includes('/ab.js'))).toEqual([]);
  });

  test('the shop still works when the vendor is down', async ({ page }) => {
    await page.route(`${vendor}/**`, (route) => route.abort());
    await visit(page, '/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('analytics waits until the page has loaded', async ({ page, request }) => {
    expect(await (await request.get('/')).text()).not.toMatch(/<script[^>]*analytics\.js/);
    const order: string[] = [];
    page.on('load', () => order.push('load'));
    page.on('request', (r) => {
      if (r.url().endsWith('/analytics.js')) order.push('analytics');
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(order).toEqual(['load', 'analytics']);
  });

  test('beacons carry an event name and a path, and nothing else', async ({ page, context }) => {
    const beacons: string[] = [];
    page.on('request', async (r) => {
      if (!r.url().includes('/collect')) return;
      expect(r.method()).toBe('GET');
      const headers = await r.allHeaders();
      expect(headers.cookie).toBeUndefined();
      expect(headers.referer).toBeUndefined();
      beacons.push(r.url());
    });
    await page.goto('/product/pennine-throw', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Add to basket' }).click();
    const path = '&p=%2Fproduct%2Fpennine-throw';
    await expect
      .poll(() => beacons)
      .toEqual([
        `${vendor}/collect?e=page_view${path}`,
        `${vendor}/collect?e=add_to_basket${path}`,
      ]);
    expect(await context.cookies()).toEqual([]);
  });

  test('the chat is fetched only when somebody wants it', async ({ page }) => {
    const chat: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('/chat')) chat.push(r.url());
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(chat).toEqual([]);
    await page.getByRole('button', { name: 'Questions? Ask us' }).click();
    await expect(page.getByRole('dialog', { name: 'Ask Rowe & Lind' })).toBeVisible({
      timeout: 1000,
    });
    expect(chat).toHaveLength(2);
    // The real button has taken the place of the stand-in.
    await expect(page.locator('.chat-button')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Questions? Ask us' })).toHaveCount(1);
  });

  test('the chat button can be tried again when the vendor was down', async ({ page }) => {
    await page.route('**/chat.js', (route) => route.abort());
    await page.goto('/', { waitUntil: 'networkidle' });
    const button = page.getByRole('button', { name: 'Questions? Ask us' });
    await button.click();
    await expect(button).toHaveAttribute('aria-busy', 'false');
    await page.unroute('**/chat.js');
    await button.click();
    await expect(page.getByRole('dialog', { name: 'Ask Rowe & Lind' })).toBeVisible();
  });

  test('the chat opens, answers to the keyboard and sends nothing', async ({ page }) => {
    await page.goto('/shop/living', { waitUntil: 'networkidle' });
    const launcher = page.getByRole('button', { name: 'Questions? Ask us' });
    await launcher.focus();
    await page.keyboard.press('Enter');
    const panel = page.getByRole('dialog', { name: 'Ask Rowe & Lind' });
    await expect(panel).toContainText('This chat is a simulation for the speed demo');
    const message = panel.getByLabel('Your message');
    await expect(message).toBeFocused();

    // The shop may still be prefetching its own pages; only the chat's own traffic counts.
    const sent: string[] = [];
    page.on('request', (r) => {
      const all = decodeURIComponent(r.url()) + (r.postData() ?? '');
      if (r.url().startsWith(vendor) || r.postData() || /oak local/i.test(all)) sent.push(all);
    });
    await message.fill('Is the oak local?');
    await panel.getByRole('button', { name: 'Send' }).click();
    await expect(panel.getByRole('log')).toContainText('Is the oak local?');
    expect(sent).toEqual([]);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(launcher).toBeFocused();
  });
});
