// Copies public/ to dist/ and lists each script with its size, so the README sizes can be
// checked. The Vercel project serves public/ directly; dist/ is for local checks.
import { cpSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'public');
const out = join(root, 'dist');

rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true });

for (const f of readdirSync(out)) {
  const kb = (statSync(join(out, f)).size / 1024).toFixed(1);
  console.log(`${f.padEnd(24)} ${kb.padStart(8)} KB`);
}
