// Makes the photos the shop serves from the photographers' originals: AVIF and WebP at up to five widths,
// and one JPEG for browsers that know neither. Colours are converted to sRGB. The results are
// committed, so every build and every measurement uses the same bytes.
//   pnpm --filter store images            only what is missing
//   pnpm --filter store images -- --all   everything again
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { fallbackWidth, photoFile, widthsOf } from '../lib/photo.ts';

const from = join(import.meta.dirname, '..', 'public', 'images', 'originals');
const to = join(import.meta.dirname, '..', 'public');
const all = process.argv.includes('--all');
mkdirSync(join(to, 'images', 'r'), { recursive: true });

for (const file of readdirSync(from).filter((f) => f.endsWith('.jpg'))) {
  const { width } = await sharp(join(from, file)).metadata();
  const widths = widthsOf(width);
  const jobs = [
    ...widths.map((w) => ({ w, type: 'avif' as const })),
    ...widths.map((w) => ({ w, type: 'webp' as const })),
    { w: fallbackWidth, type: 'jpg' as const },
  ];
  for (const { w, type } of jobs) {
    const out = join(to, photoFile(file, w, type));
    if (!all && existsSync(out)) continue;
    const small = sharp(join(from, file)).resize({ width: w, withoutEnlargement: true });
    if (type === 'avif') await small.avif({ quality: 55 }).toFile(out);
    if (type === 'webp') await small.webp({ quality: 75 }).toFile(out);
    if (type === 'jpg') await small.jpeg({ quality: 75, mozjpeg: true }).toFile(out);
  }
  console.log(file);
}
