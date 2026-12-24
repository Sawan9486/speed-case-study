// Copies the complete Lucide icon font from the pinned lucide-static package to public/vendor/lucide,
// the way it is usually uploaded. The 24 MB SVG version is left out: no browser would load it.
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkg = dirname(createRequire(import.meta.url).resolve('lucide-static/package.json'));
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'vendor', 'lucide');
mkdirSync(out, { recursive: true });
for (const type of ['css', 'eot', 'woff2', 'woff', 'ttf']) {
  copyFileSync(join(pkg, 'font', `lucide.${type}`), join(out, `lucide.${type}`));
}
copyFileSync(join(pkg, 'LICENSE'), join(out, 'LICENSE'));
