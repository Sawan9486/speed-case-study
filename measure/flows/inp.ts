// Lab INP: three scripted taps, each measured by a Lighthouse user flow in timespan mode with the
// processor slowed 4 times. Real INP is a field metric; this only shows how quickly the
// page answers when someone taps.
import { startFlow } from 'lighthouse';
import type { Page } from 'puppeteer-core';
import { screen } from '../lib/args.ts';
import { launch, openPhone } from '../lib/browser.ts';
import { interactions } from '../schema.ts';
import { metric } from '../stats.ts';

type Interaction = (typeof interactions)[number];

const steps: Record<Interaction, { path: string; button: string; done: string }> = {
  'basket-open': {
    path: '/',
    button: '.header__basket',
    // Not [role="dialog"]: that is the chat window of the slow version.
    done: 'dialog.basket[open]',
  },
  'filter-change': {
    path: '/shop/living',
    button: '.browser__chips button',
    done: '.browser__chips [aria-pressed="true"]',
  },
  'gallery-thumb': {
    path: '/product/ancoats-lounge-chair',
    button: '.gallery__thumbs button:nth-child(2)',
    done: '.gallery__thumbs button:nth-child(2)[aria-pressed="true"]',
  },
};

async function once(page: Page, base: string, name: Interaction): Promise<number> {
  const { path, button, done } = steps[name];
  await page.goto(base + path, { waitUntil: 'networkidle0', timeout: 120_000 });
  await page.waitForSelector(button, { visible: true });
  const flow = await startFlow(page as never, {
    config: {
      extends: 'lighthouse:default',
      settings: {
        onlyAudits: ['interaction-to-next-paint'],
        formFactor: 'mobile',
        screenEmulation: { mobile: true, ...screen },
        // A timespan measures the real thing, so the slow-down has to be real too. No network
        // limit: the page has loaded, and the taps fetch nothing.
        throttlingMethod: 'devtools',
        throttling: {
          cpuSlowdownMultiplier: 4,
          requestLatencyMs: 0,
          downloadThroughputKbps: 0,
          uploadThroughputKbps: 0,
        },
      },
    },
  });
  await flow.startTimespan();
  await page.tap(button);
  await page.waitForSelector(done);
  await new Promise((r) => setTimeout(r, 500));
  await flow.endTimespan();
  const result = await flow.createFlowResult();
  const value = result.steps[0]?.lhr.audits['interaction-to-next-paint']?.numericValue;
  if (value === undefined) throw new Error(`Lighthouse saw no interaction for ${name}.`);
  return value;
}

export async function measureInp(base: string, runs: number) {
  const browser = await launch();
  try {
    const out = [];
    for (const interaction of interactions) {
      const values: number[] = [];
      for (let i = 0; i < runs; i++) {
        const page = await openPhone(browser);
        values.push(await once(page, base, interaction));
        await page.browserContext().close();
      }
      out.push({ interaction, ...metric(values) });
    }
    return out;
  } finally {
    await browser.close();
  }
}
