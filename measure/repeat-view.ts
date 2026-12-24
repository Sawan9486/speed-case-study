// The home page again in the same browser: how much has to be downloaded a second time?
import { launch, load, openPhone } from './lib/browser.ts';
import { metric } from './stats.ts';

const total = (items: { transfer: number }[]) => items.reduce((n, r) => n + r.transfer, 0);

export async function measureRepeatView(base: string, runs: number) {
  const browser = await launch();
  try {
    const first: number[] = [];
    const repeat: number[] = [];
    for (let i = 0; i < runs; i++) {
      const page = await openPhone(browser);
      first.push(total(await load(page, `${base}/`)));
      await page.goto('about:blank');
      repeat.push(total(await load(page, `${base}/`)));
      await page.browserContext().close();
    }
    return { first: metric(first), repeat: metric(repeat) };
  } finally {
    await browser.close();
  }
}
