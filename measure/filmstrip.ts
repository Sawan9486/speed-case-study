// What a visitor sees while the home page loads, recorded once with real slow-4G and a processor
// slowed 4 times. Lighthouse's own thumbnails come from an unthrottled load, so they would not fit
// the numbers beside them.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, openPhone } from './lib/browser.ts';

const STEP = 500;
const LONGEST = 300_000;

export type Shot = { atMs: number; data: string };

/** The picture on screen at every half second, leaving out those that show nothing new. */
export function onGrid(shots: Shot[], endMs: number, step = STEP): Shot[] {
  const out: Shot[] = [];
  let next = 0;
  let shot: Shot | undefined;
  for (let at = 0; at <= endMs + step; at += step) {
    for (let s = shots[next]; s && s.atMs <= at; s = shots[next]) {
      shot = s;
      next += 1;
    }
    if (shot && shot.data !== out.at(-1)?.data) out.push({ atMs: at, data: shot.data });
  }
  return out;
}

export async function recordFilmstrip(base: string, dir: string) {
  const browser = await launch();
  try {
    const page = await openPhone(browser);
    const cdp = await page.createCDPSession();
    await cdp.send('Network.enable');
    // The same limits Lighthouse applies when it throttles for real.
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 562.5,
      downloadThroughput: (1474.56 * 1024) / 8,
      uploadThroughput: (675 * 1024) / 8,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.evaluateOnNewDocument(() => {
      const w = window as unknown as { lcp: number };
      w.lcp = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) w.lcp = entry.startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    });

    const shots: Shot[] = [];
    let started = 0;
    cdp.on('Page.screencastFrame', (frame) => {
      void cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId });
      const now = (frame.metadata.timestamp ?? Date.now() / 1000) * 1000;
      if (started) shots.push({ atMs: Math.max(0, now - started), data: frame.data });
    });
    await cdp.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 60,
      maxWidth: 206,
      maxHeight: 412,
    });
    started = Date.now();
    // A page that never gets quiet is recorded up to the limit and says so in stoppedAtMs.
    await page
      .goto(`${base}/`, { waitUntil: 'networkidle0', timeout: LONGEST })
      .catch((error: Error) => {
        if (error.name !== 'TimeoutError') throw error;
      });
    await new Promise((done) => setTimeout(done, 1000));
    await cdp.send('Page.stopScreencast');
    const lcpMs = Math.round(await page.evaluate(() => (window as unknown as { lcp: number }).lcp));
    const stoppedAtMs = Date.now() - started;

    mkdirSync(dir, { recursive: true });
    const frames = onGrid(shots, stoppedAtMs).map(({ atMs, data }) => {
      const file = `${String(atMs).padStart(6, '0')}.jpg`;
      writeFileSync(join(dir, file), Buffer.from(data, 'base64'));
      return { timingMs: atMs, file };
    });
    return { lcpMs, stoppedAtMs, frames };
  } finally {
    await browser.close();
  }
}
