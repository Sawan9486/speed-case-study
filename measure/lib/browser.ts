import puppeteer, { type Browser, type Page } from 'puppeteer-core';
import { screen } from './args.ts';

/** Installed Chrome, or the one in CHROME_PATH. Nothing is downloaded. */
export async function chromePath(): Promise<string> {
  return process.env.CHROME_PATH || (await puppeteer.executablePath('chrome'));
}

export async function launch(): Promise<Browser> {
  return puppeteer.launch({
    executablePath: await chromePath(),
    args: process.env.CHROME_FLAGS?.split(' ') ?? [],
  });
}

export async function openPhone(browser: Browser): Promise<Page> {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ ...screen, isMobile: true, hasTouch: true });
  return page;
}

export type Loaded = {
  url: string;
  type: string;
  status: number;
  headers: Record<string, string>;
  /** Bytes over the network, headers included. 0 when it came from the browser's cache. */
  transfer: number;
};

/** Loads a page until the network is quiet and lists everything it fetched. */
export async function load(page: Page, url: string): Promise<Loaded[]> {
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  const seen = new Map<string, Loaded>();
  const cached = new Set<string>();
  cdp.on('Network.requestServedFromCache', (e) => cached.add(e.requestId));
  cdp.on('Network.responseReceived', (e) => {
    if (!/^https?:/.test(e.response.url)) return;
    seen.set(e.requestId, {
      url: e.response.url,
      type: e.type,
      status: e.response.status,
      headers: Object.fromEntries(
        Object.entries(e.response.headers).map(([k, v]) => [k.toLowerCase(), String(v)]),
      ),
      transfer: 0,
    });
  });
  cdp.on('Network.loadingFinished', (e) => {
    const item = seen.get(e.requestId);
    if (item && !cached.has(e.requestId)) item.transfer = e.encodedDataLength;
  });
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 120_000 });
  await cdp.detach();
  return [...seen.values()];
}
