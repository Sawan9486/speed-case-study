// Which of the nine slow patterns does the running store have?
//   pnpm measure:patterns                              the slow store: all must be present
//   pnpm measure:patterns -- --expect-fixed            the fast store: all must be fixed
//   pnpm measure:patterns -- --fixed S3a,S1            partway: these fixed, the others present
// Checks store/out with its own servers, or a running store with --base <url>.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Page } from 'puppeteer-core';
import { paths, readArgs, text } from './lib/args.ts';
import { launch, load, openPhone, type Loaded } from './lib/browser.ts';
import { root, startServers } from './lib/servers.ts';
import { must } from './lib/must.ts';

export const patternNames = {
  S1: 'Original photos, lazy hero',
  S2: 'Full font files behind @import',
  S3a: 'A/B snippet hides the page',
  S3b: 'Analytics blocks the page',
  S3c: 'Chat loads on every page',
  S4: 'jQuery and Slick on every page',
  S5: 'Content built in the browser',
  S6: 'Photos without dimensions',
  S7: 'Nothing may be cached',
  S8: 'Whole icon font',
  S9: 'Unused CSS',
} as const;
export type PatternId = keyof typeof patternNames;
export type State = 'present' | 'fixed' | 'partly';
export type Finding = { id: PatternId; state: State; detail: string };

export type PageFacts = {
  path: string;
  html: string;
  requests: Loaded[];
  images: { sized: boolean; hero: boolean; lazy: boolean; responsive: boolean; src: string }[];
};

const state = (present: boolean, fixed: boolean): State =>
  present && !fixed ? 'present' : fixed && !present ? 'fixed' : 'partly';
const kb = (n: number) => `${Math.round(n / 1000)} KB`;
const file = (r: Loaded) => new URL(r.url).pathname;

/** Pure, so it can be tested without a browser. */
export function findPatterns(pages: PageFacts[], productNames: string[]): Finding[] {
  const home = must(
    pages.find((p) => p.path === '/'),
    'the home page',
  );
  const all = pages.flatMap((p) => p.requests);
  const every = (test: (p: PageFacts) => boolean) => pages.every(test);
  const some = (test: (p: PageFacts) => boolean) => pages.some(test);
  const asked = (p: PageFacts, name: RegExp) => p.requests.some((r) => name.test(r.url));
  const out: Finding[] = [];
  const add = (id: PatternId, present: boolean, fixed: boolean, detail: string) =>
    out.push({ id, state: state(present, fixed), detail });

  const hero = home.images.find((i) => i.hero);
  const heroBytes = home.requests.find((r) => r.url === hero?.src)?.transfer ?? 0;
  add(
    'S1',
    heroBytes > 400_000 && !!hero?.lazy,
    !!hero &&
      heroBytes < 400_000 &&
      !hero.lazy &&
      every((p) => p.images.every((i) => i.responsive)),
    `hero ${kb(heroBytes)}${hero?.lazy ? ', lazy' : ''}`,
  );

  const text = (p: PageFacts) =>
    p.requests.filter((r) => r.type === 'Font' && !/lucide/.test(r.url));
  const whole = (r: Loaded) => /\.ttf$/.test(file(r));
  add(
    'S2',
    every((p) => text(p).length >= 3 && text(p).every(whole)) && asked(home, /theme\/fonts\.css/),
    every((p) => text(p).length <= 3 && text(p).every((r) => /\.woff2$/.test(file(r)))) &&
      !some((p) => asked(p, /theme\/fonts\.css/)),
    `home: ${text(home).length} files, ${kb(text(home).reduce((n, r) => n + r.transfer, 0))}`,
  );

  const hides = (p: PageFacts) => p.html.includes('ab-hide');
  add(
    'S3a',
    every((p) => hides(p) && asked(p, /\/ab\.js/)),
    !some((p) => hides(p) || asked(p, /\/ab\.js/)),
    'ab.js and the hiding style',
  );

  const blocks = (p: PageFacts) => {
    const tag = p.html.match(/<script[^>]*analytics\.js[^>]*>/)?.[0];
    return !!tag && !/\s(async|defer)\b/.test(tag);
  };
  add('S3b', every(blocks), !some(blocks), 'analytics.js as a plain script tag');
  add(
    'S3c',
    every((p) => asked(p, /\/chat-ui\.js/)),
    !some((p) => asked(p, /\/chat(-ui)?\.js/)),
    'chat.js and chat-ui.js on load',
  );

  const slider = (p: PageFacts) => asked(p, /jquery/) && asked(p, /slick/);
  add('S4', every(slider), !some((p) => asked(p, /jquery|slick/)), 'jquery and slick requests');

  const named = (p: PageFacts) => productNames.some((n) => p.html.includes(n));
  const withProducts = pages.filter((p) => p.path !== '/about');
  add('S5', !withProducts.some(named), withProducts.every(named), 'product names in the HTML');

  const photos = pages.flatMap((p) => p.images);
  const unsized = photos.filter((i) => !i.sized).length;
  add(
    'S6',
    unsized === photos.length && unsized > 0,
    unsized === 0 && photos.length > 0,
    `${unsized} of ${photos.length} photos without a size`,
  );

  const own = all.filter((r) => new URL(r.url).port !== '4001' && r.status === 200);
  const cache = (r: Loaded) => r.headers['cache-control'] ?? '';
  const versioned = own.filter((r) => ['Font', 'Image', 'Script', 'Stylesheet'].includes(r.type));
  const keepable = versioned.filter((r) => /immutable/.test(cache(r))).length;
  add(
    'S7',
    own.every((r) => cache(r) === 'no-store'),
    !own.some((r) => /no-store/.test(cache(r))) && keepable === versioned.length,
    `${keepable} of ${versioned.length} files may be kept`,
  );

  add(
    'S8',
    every((p) => asked(p, /lucide\.woff2/)),
    !some((p) => asked(p, /lucide/)),
    'the lucide font file',
  );

  const css = home.requests.filter((r) => r.type === 'Stylesheet');
  const old = (p: PageFacts) => asked(p, /legacy-theme\.css/) && asked(p, /animate\.min\.css/);
  const cssBytes = css.reduce((n, r) => n + r.transfer, 0);
  add(
    'S9',
    every(old),
    !some((p) => asked(p, /legacy-theme|animate/)) && cssBytes < 20_000,
    `home: ${css.length} stylesheets, ${kb(cssBytes)} compressed`,
  );
  return out;
}

/** Runs in the page. The hero is the photo in the home page's first section. */
async function readImages(page: Page): Promise<PageFacts['images']> {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLImageElement>('main img')].map((img) => ({
      sized: img.hasAttribute('width') && img.hasAttribute('height'),
      hero: !!img.closest('.hero'),
      lazy: img.loading === 'lazy',
      responsive: !!img.srcset || !!img.closest('picture')?.querySelector('source[srcset]'),
      src: img.currentSrc,
    })),
  );
}

async function main() {
  const { values } = readArgs({
    base: { type: 'string' },
    store: { type: 'string' },
    port: { type: 'string' },
    'expect-fixed': { type: 'boolean' },
    fixed: { type: 'string' },
  });
  const ids = Object.keys(patternNames) as PatternId[];
  const fixed = new Set<string>(
    values['expect-fixed'] ? ids : (text(values.fixed)?.split(',') ?? []),
  );
  for (const id of fixed) if (!(id in patternNames)) throw new Error(`Unknown pattern ${id}.`);

  const storeDir = resolve(text(values.store) ?? join(root, 'store'));
  const source = readFileSync(join(storeDir, 'content', 'catalogue.ts'), 'utf8');
  const names = [
    ...must(source.split('const products')[1], 'the products').matchAll(/\n {4}name: '([^']+)'/g),
  ].map((m) => must(m[1], 'a name'));
  const own = text(values.base)
    ? undefined
    : await startServers(storeDir, Number(text(values.port) ?? 4000));
  const base = text(values.base) ?? must(own, 'the server').base;
  const browser = await launch();
  try {
    const pages: PageFacts[] = [];
    for (const path of paths) {
      const page = await openPhone(browser);
      const requests = await load(page, base + path);
      const html = await (await fetch(base + path)).text();
      pages.push({ path, html, requests, images: await readImages(page) });
      await page.close();
    }
    let wrong = 0;
    for (const f of findPatterns(pages, names)) {
      const want: State = fixed.has(f.id) ? 'fixed' : 'present';
      const ok = f.state === want;
      if (!ok) wrong += 1;
      console.log(
        `${ok ? 'ok   ' : 'WRONG'} ${f.id.padEnd(4)}${patternNames[f.id].padEnd(33)}${f.state.padEnd(9)}${ok ? '' : `expected ${want}  `}(${f.detail})`,
      );
    }
    console.log(wrong ? `\n${wrong} of ${ids.length} are not as expected.` : '\nAll as expected.');
    process.exitCode = wrong ? 1 : 0;
  } finally {
    await browser.close();
    own?.stop();
  }
}

if (import.meta.main) await main();
