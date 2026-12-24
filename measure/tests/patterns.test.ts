import { describe, expect, it } from 'vitest';
import { findPatterns, type PageFacts } from '../check-patterns.ts';
import type { Loaded } from '../lib/browser.ts';

const base = 'http://localhost:4000';
const got = (path: string, type: string, transfer: number, cache: string): Loaded => ({
  url: path.startsWith('/') ? base + path : path,
  type,
  status: 200,
  headers: { 'cache-control': cache },
  transfer,
});
const paths = ['/', '/shop/living', '/product/x', '/about'];
const names = ['Lind bench'];

const slow = (path: string): PageFacts => {
  const f = (p: string, type: string, size = 1000) => got(p, type, size, 'no-store');
  return {
    path,
    html: '<style>.ab-hide{}</style><script src="http://localhost:4001/analytics.js"></script>',
    requests: [
      f(path, 'Document'),
      f('/theme/fonts.css', 'Stylesheet'),
      f('/theme/legacy-theme.css', 'Stylesheet'),
      f('/vendor/animate/animate.min.css', 'Stylesheet'),
      f('/fonts/A.ttf', 'Font'),
      f('/fonts/B.ttf', 'Font'),
      f('/fonts/C.ttf', 'Font'),
      f('/vendor/lucide/lucide.woff2', 'Font'),
      f('/vendor/jquery/jquery.js', 'Script'),
      f('/vendor/slick/slick.min.js', 'Script'),
      f('/images/hero.jpg', 'Image', 2_500_000),
      got('http://localhost:4001/ab.js', 'Script', 1, ''),
      got('http://localhost:4001/chat.js', 'Script', 1, ''),
      got('http://localhost:4001/chat-ui.js', 'Script', 1, ''),
    ],
    images: [
      {
        sized: false,
        hero: path === '/',
        lazy: true,
        responsive: false,
        src: `${base}/images/hero.jpg`,
      },
    ],
  };
};

const fast = (path: string): PageFacts => {
  const f = (p: string, type: string, size = 1000) =>
    got(p, type, size, 'public, max-age=31536000, immutable');
  return {
    path,
    html: '<h3>Lind bench</h3>',
    requests: [
      got(path, 'Document', 1000, 'public, max-age=0'),
      f('/a.css', 'Stylesheet'),
      f('/fonts/a.woff2', 'Font'),
      f('/images/r/hero.avif', 'Image', 60_000),
    ],
    images: [
      {
        sized: true,
        hero: path === '/',
        lazy: false,
        responsive: true,
        src: `${base}/images/r/hero.avif`,
      },
    ],
  };
};

const states = (pages: PageFacts[]) =>
  Object.fromEntries(findPatterns(pages, names).map((f) => [f.id, f.state]));

describe('pattern check', () => {
  it('finds all nine in a slow store', () => {
    expect(new Set(Object.values(states(paths.map(slow))))).toEqual(new Set(['present']));
  });

  it('finds none in a fast store', () => {
    expect(new Set(Object.values(states(paths.map(fast))))).toEqual(new Set(['fixed']));
  });

  it('says "partly" when only some pages are fixed', () => {
    const mixed = states([slow('/'), fast('/shop/living'), fast('/product/x'), fast('/about')]);
    for (const id of ['S3a', 'S3b', 'S3c', 'S4', 'S6', 'S8', 'S9'])
      expect(mixed[id], id).toBe('partly');
  });
});
