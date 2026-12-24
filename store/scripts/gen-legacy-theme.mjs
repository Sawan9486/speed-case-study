// Writes public/theme/legacy-theme.css: the stylesheet of a theme this shop "used to have".
// Run with `node scripts/gen-legacy-theme.mjs`. SLOW_PATTERNS.md S9.
//
// Old themes are big because they repeat the same few rules for every template, colour scheme,
// column count and screen size. This file is built the same way. Every selector starts with
// .mt19-, a prefix the shop does not use, so it changes nothing on the page (an e2e test checks).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const p = '.mt19-';
const out = ['/* Mill Theme 2019, v3.4. Not used by any page since the redesign. */', ''];
const rule = (selector, body, indent = '') =>
  out.push(
    `${indent}${selector} {`,
    ...Object.entries(body).map(([k, v]) => `${indent}  ${k}: ${v};`),
    `${indent}}`,
    '',
  );

const screens = { sm: 576, md: 768, lg: 992, xl: 1200 };
const steps = [0, 4, 8, 12, 16, 24, 32, 48, 64, 96];
const schemes = {
  classic: ['#2d2a26', '#f7f3ec', '#a4552f', '#d9cfc0'],
  winter: ['#1f2933', '#f0f4f8', '#486581', '#bcccdc'],
  spring: ['#23352b', '#f3f8f4', '#4f8a63', '#c5dccb'],
  sale: ['#2b1717', '#fff5f5', '#b3261e', '#f0c4c1'],
};
const templates = [
  'home-slider', 'home-grid', 'shop-sidebar', 'shop-list', 'shop-masonry', 'product-classic',
  'product-tabs', 'product-sticky', 'quick-view', 'compare', 'wishlist', 'cart-page', 'checkout',
  'order-received', 'account', 'login', 'lookbook', 'blog-list', 'blog-grid', 'blog-single',
  'team', 'testimonials', 'faq', 'contact', 'store-locator', 'gift-card', 'newsletter-popup',
  'mega-menu', 'coming-soon', 'size-guide',
]; // prettier-ignore
const parts = ['header', 'title', 'media', 'text', 'meta', 'button'];

function grid(suffix, indent) {
  for (let n = 1; n <= 12; n++) {
    const width = `${Number(((n / 12) * 100).toFixed(4))}%`;
    rule(`${p}col${suffix}-${n}`, { flex: `0 0 ${width}`, 'max-width': width }, indent);
    if (n < 12) rule(`${p}offset${suffix}-${n}`, { 'margin-left': width }, indent);
  }
}

function spacing(suffix, indent) {
  for (const [short, long] of [
    ['m', 'margin'],
    ['p', 'padding'],
  ]) {
    for (const [side, name] of [
      ['t', 'top'],
      ['r', 'right'],
      ['b', 'bottom'],
      ['l', 'left'],
    ]) {
      steps.forEach((px, i) =>
        rule(
          `${p}${short}${side}${suffix}-${i}`,
          { [`${long}-${name}`]: `${px}px !important` },
          indent,
        ),
      );
    }
  }
}

grid('', '');
spacing('', '');
for (const [name, width] of Object.entries(screens)) {
  out.push(`@media (min-width: ${width}px) {`);
  grid(`-${name}`, '  ');
  spacing(`-${name}`, '  ');
  out.push('}', '');
}

templates.forEach((template, t) => {
  const root = `${p}${template}`;
  rule(root, { position: 'relative', padding: `${24 + (t % 4) * 12}px 0`, overflow: 'hidden' });
  parts.forEach((part, i) =>
    rule(`${root} ${p}${part}`, {
      display: part === 'button' ? 'inline-block' : 'block',
      margin: `0 0 ${8 + i * 4}px`,
      'font-family':
        i < 2 ? "'Playfair Display', Georgia, serif" : "'Open Sans', Arial, sans-serif",
      'font-size': `${[13, 32, 14, 15, 12, 13][i] + (t % 3)}px`,
      'line-height': '1.6',
      '-webkit-transition': 'all 0.3s ease',
      transition: 'all 0.3s ease',
    }),
  );
  for (const [scheme, [dark, light, accent, line]] of Object.entries(schemes)) {
    const on = `${p}scheme-${scheme} ${root}`;
    rule(on, { color: dark, 'background-color': light, border: `1px solid ${line}` });
    rule(`${on} ${p}title`, { color: dark, 'border-bottom': `2px solid ${accent}` });
    rule(`${on} ${p}button`, { color: light, 'background-color': accent, 'border-color': accent });
    rule(`${on} ${p}button:hover,\n${on} ${p}button:focus`, {
      color: accent,
      'background-color': light,
    });
  }
  out.push('@media (max-width: 767px) {');
  rule(root, { padding: '16px 0' }, '  ');
  for (const part of parts.slice(0, 4))
    rule(`${root} ${p}${part}`, { 'text-align': 'center' }, '  ');
  out.push('}', '');
});

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'theme');
mkdirSync(dir, { recursive: true });
const css = out.join('\n');
writeFileSync(join(dir, 'legacy-theme.css'), css);
console.log(`legacy-theme.css: ${Math.round(css.length / 1000)} KB`);
