// Copies the case-study fonts from their official @fontsource npm packages into app/fonts,
// with their licences. Latin subset, WOFF2. Fira Sans 500 comes from scripts/subset-label-font.py. Run with `pnpm --filter case-study fonts`.
// Fira Sans, Fira Sans Extra Condensed and Fira Mono: Mozilla, SIL OFL 1.1 (via Google Fonts).
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'app', 'fonts');
mkdirSync(join(out, 'licences'), { recursive: true });

const pkgDir = (name) => dirname(require.resolve(`${name}/package.json`));

const files = [
  ['@fontsource/fira-sans', 'fira-sans-latin-400-normal.woff2'],
  ['@fontsource/fira-sans', 'fira-sans-latin-400-italic.woff2'],
  ['@fontsource/fira-sans-extra-condensed', 'fira-sans-extra-condensed-latin-300-normal.woff2'],
  ['@fontsource/fira-sans-extra-condensed', 'fira-sans-extra-condensed-latin-500-normal.woff2'],
  ['@fontsource/fira-mono', 'fira-mono-latin-400-normal.woff2'],
];

for (const [pkg, file] of files) {
  copyFileSync(join(pkgDir(pkg), 'files', file), join(out, file.replace('-latin', '')));
  console.log(`${pkg}/files/${file}`);
}

for (const pkg of [
  '@fontsource/fira-sans',
  '@fontsource/fira-sans-extra-condensed',
  '@fontsource/fira-mono',
]) {
  copyFileSync(join(pkgDir(pkg), 'LICENSE'), join(out, 'licences', `${pkg.split('/')[1]}-OFL.txt`));
}
