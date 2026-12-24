// Writes public/*.js from the readable sources in src/, adding the bulk data that real tools
// ship to every visitor whether it is used or not. Run with `pnpm --filter third-party-sim generate`.
// The output is committed, so the served files never change by themselves (the names of
// languages and countries come from Node's own ICU data and can differ between versions).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
/** @param {string} file */
const read = (file) => readFileSync(join(root, 'src', file), 'utf8');

/**
 * @param {string} file
 * @param {[string, string][]} replacements
 */
function write(file, replacements) {
  let source = read(file);
  for (const [from, to] of replacements) {
    if (!source.includes(from)) throw new Error(`${file} has no ${from}`);
    source = source.replace(from, () => to);
  }
  writeFileSync(join(root, 'public', file), source);
  console.log(`public/${file}: ${(Buffer.byteLength(source) / 1024).toFixed(1)} KB`);
}

// ---- analytics.js: a tag container that nobody has cleaned up.
// Three tags are live. The rest are paused campaign tags, still shipped and still checked.
const pages = [
  ['home', '^/$'],
  ['category', '^/shop/[a-z-]+$'],
  ['product', '^/product/[a-z0-9-]+$'],
  ['about', '^/about$'],
];
const campaigns = ['Spring', 'Summer', 'Autumn', 'Winter', 'Black Friday', 'January sale'];
const years = [2021, 2022, 2023, 2024, 2025];
/** @type {[string, string, string?][]} */
const actions = [
  ['view', 'page_seen'],
  ['click', 'button_pressed', 'button'],
  ['click', 'link_followed', 'main a[href]'],
  ['click', 'menu_used', 'header nav a[href]'],
];
/** @type {{ name: string, on: string, path: string, target?: string, event: string, live: boolean }[]} */
const container = [
  { name: 'Page view', on: 'view', path: '.', event: 'page_view', live: true },
  {
    name: 'Add to basket',
    on: 'click',
    path: '^/product/',
    target: '.buy__bar .btn',
    event: 'add_to_basket',
    live: true,
  },
  {
    name: 'Basket opened',
    on: 'click',
    path: '.',
    target: '.header__basket',
    event: 'basket_open',
    live: true,
  },
];
for (const year of years) {
  for (const campaign of campaigns) {
    for (const [page = '', path = ''] of pages) {
      for (const [on, action, target] of actions) {
        container.push({
          name: `${campaign} ${year}: ${action.replace('_', ' ')} on ${page} page`,
          on,
          path,
          ...(target && { target }),
          event: `${campaign.toLowerCase().replaceAll(' ', '_')}_${year}_${action}`,
          live: false,
        });
      }
    }
  }
}
write('analytics.js', [
  ['/* CONTAINER */ []', JSON.stringify(container.map((tag, i) => ({ id: i + 1, ...tag })))],
]);

// ---- chat.js: the stylesheet for every colour theme the widget offers. The shop uses "pine".
/** @type {Record<string, [string, string]>} */
const themes = { pine: ['#0b5a52', '#08443e'] };
const shades = ['light', 'plain', 'dark'];
const hues = {
  red: 0,
  orange: 25,
  amber: 40,
  lime: 90,
  green: 140,
  teal: 180,
  blue: 215,
  indigo: 245,
  violet: 275,
  pink: 325,
};
for (const [name, hue] of Object.entries(hues)) {
  shades.forEach((shade, i) => {
    const l = 38 - i * 8;
    themes[`${name}-${shade}`] = [`hsl(${hue} 60% ${l}%)`, `hsl(${hue} 60% ${l - 7}%)`];
  });
}
const themeCss = Object.entries(themes)
  .map(([name, [accent, hover]]) => {
    const t = `.rlchat--${name}`;
    return `${t} .rlchat-launcher,
${t} .rlchat-head,
${t} .rlchat-send {
  background-color: ${accent};
  color: #ffffff;
}
${t} .rlchat-launcher:hover,
${t} .rlchat-launcher:active,
${t} .rlchat-send:hover,
${t} .rlchat-send:active {
  background-color: ${hover};
  color: #ffffff;
}
${t} .rlchat-launcher:focus-visible,
${t} .rlchat-field select:focus-visible,
${t} .rlchat-field textarea:focus-visible,
${t} .rlchat-send:focus-visible {
  outline-color: ${accent};
}
${t} .rlchat-close:focus-visible {
  outline-color: #ffffff;
}
${t} .rlchat-mine {
  border: 1px solid ${accent};
}
${t} .rlchat-field select:hover,
${t} .rlchat-field textarea:hover {
  border-color: ${accent};
}
`;
  })
  .join('');
write('chat.js', [["/* CSS */ ''", JSON.stringify(read('chat.css') + themeCss)]]);

// ---- chat-ui.js: menu text for every language the widget offers. The shop's page uses English.
const locales =
  'en ar bg ca cs da de el es et eu fa fi fr gl he hi hr hu id it ja ko lt lv ms nb nl pl pt ro ru sk sl sr sv th tr uk vi zh'.split(
    ' ',
  );
// Every country and territory ICU knows, minus the codes that are not places.
const notPlaces = ['EU', 'EZ', 'UN', 'QO', 'XA', 'XB', 'ZZ'];
const english = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' });
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const countries = letters
  .flatMap((a) => letters.map((b) => a + b))
  .filter((code) => english.of(code) && !notPlaces.includes(code))
  // Withdrawn codes (such as DD) are shown under the name of a current country.
  .filter((code) => new Intl.Locale(`und-${code}`).region === code);
const names = Object.fromEntries(
  locales.map((locale) => {
    /**
     * @param {'language' | 'region'} type
     * @param {string[]} codes
     */
    const list = (type, codes) => {
      const display = new Intl.DisplayNames([locale], { type });
      return Object.fromEntries(codes.map((code) => [code, display.of(code)]));
    };
    return [locale, { languages: list('language', locales), countries: list('region', countries) }];
  }),
);
// Paths from Lucide (ISC licence): message-circle and x.
const icons = {
  messageCircle:
    '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
};
write('chat-ui.js', [
  ['/* NAMES */ {}', JSON.stringify(names)],
  ["/* ICON:message-circle */ ''", `'${icons.messageCircle}'`],
  ["/* ICON:x */ ''", `'${icons.x}'`],
]);
write('ab.js', []);
