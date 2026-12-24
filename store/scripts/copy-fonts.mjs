// Copies the self-hosted store fonts from their official @fontsource npm packages
// into public/fonts, with their licences. Run with `pnpm --filter store fonts`.
// Sources: Zilla Slab (Mozilla, SIL OFL 1.1), Albert Sans (SIL OFL 1.1), both via Google Fonts.
import { copyFileSync, mkdirSync } from 'node:fs';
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
  copyFileSync(join(pkgDir(pkg), from), join(out, to));
  console.log(`${pkg}/${from} -> public/fonts/${to}`);
}

copyFileSync(
  join(pkgDir('@fontsource/zilla-slab'), 'LICENSE'),
  join(out, 'licences', 'zilla-slab-OFL.txt'),
);
copyFileSync(
  join(pkgDir('@fontsource-variable/albert-sans'), 'LICENSE'),
  join(out, 'licences', 'albert-sans-OFL.txt'),
);
