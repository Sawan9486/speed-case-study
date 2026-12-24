import type { Page } from '@playwright/test';

/** Opens a page and waits until the shop has replaced its spinner. */
export async function visit(page: Page, path: string) {
  const response = await page.goto(path);
  await page.locator('main h1').first().waitFor();
  return response;
}
