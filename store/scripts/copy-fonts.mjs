// Copies the self-hosted store fonts from their official @fontsource npm packages
// into public/fonts, with their licences. Run with `pnpm --filter store fonts`.
// Each name holds a hash of the file, because browsers may keep the files for a year: a new font
// gets a new name. After a font update, change the names in styles/base.css and app/layout.tsx.
// Sources: Zilla Slab (Mozilla, SIL OFL 1.1), Albert Sans (SIL OFL 1.1), both via Google Fonts.
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'public', 'fonts');
mkdirSync(join(out, 'licences'), { recursive: true });

const pkgDir = (name) => dirname(require.resolve(`${name}/package.json`));

const files = [
  ['@fontsource/zilla-slab', 'files/zilla-slab-latin-600-normal.woff2', 'zilla-slab-600.woff2'],
  [
    '@fontsource/zilla-slab',
    'files/zilla-slab-latin-600-italic.woff2',
    'zilla-slab-600-italic.woff2',
  ],
  [
    '@fontsource-variable/albert-sans',
    'files/albert-sans-latin-wght-normal.woff2',
    'albert-sans-variable.woff2',
  ],
];

for (const [pkg, from, to] of files) {
  const source = join(pkgDir(pkg), from);
  const hash = createHash('sha256').update(readFileSync(source)).digest('hex').slice(0, 8);
  const name = to.replace('.woff2', `.${hash}.woff2`);
  copyFileSync(source, join(out, name));
  console.log(`${pkg}/${from} -> public/fonts/${name}`);
}

copyFileSync(
  join(pkgDir('@fontsource/zilla-slab'), 'LICENSE'),
  join(out, 'licences', 'zilla-slab-OFL.txt'),
);
copyFileSync(
  join(pkgDir('@fontsource-variable/albert-sans'), 'LICENSE'),
  join(out, 'licences', 'albert-sans-OFL.txt'),
);
