// Makes the photos the shop serves from the photographers' originals: AVIF and WebP at up to five widths,
// and one JPEG for browsers that know neither. Colours are converted to sRGB. The results are
// committed, so every build and every measurement uses the same bytes.
//   pnpm --filter store images            only what is missing
//   pnpm --filter store images -- --all   everything again
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { fallbackWidth, photoFile, widthsOf } from '../lib/photo.ts';

const from = join(import.meta.dirname, '..', 'public', 'images', 'originals');
const to = join(import.meta.dirname, '..', 'public');
const all = process.argv.includes('--all');
// A new photo or a new quality gives a new version, and with it a new file name.
const quality = { avif: 55, webp: 75, jpg: 75 };
const versions: Record<string, string> = {};
mkdirSync(join(to, 'images', 'r'), { recursive: true });

for (const file of readdirSync(from).filter((f) => f.endsWith('.jpg'))) {
  const version = createHash('sha256')
    .update(JSON.stringify(quality))
    .update(readFileSync(join(from, file)))
    .digest('hex')
    .slice(0, 8);
  versions[file] = version;
  const { width } = await sharp(join(from, file)).metadata();
  const widths = widthsOf(width);
  const jobs = [
    ...widths.map((w) => ({ w, type: 'avif' as const })),
    ...widths.map((w) => ({ w, type: 'webp' as const })),
    { w: fallbackWidth, type: 'jpg' as const },
  ];
  for (const { w, type } of jobs) {
    const out = join(to, photoFile(file, w, type, version));
    if (!all && existsSync(out)) continue;
    const small = sharp(join(from, file)).resize({ width: w, withoutEnlargement: true });
    if (type === 'avif') await small.avif({ quality: quality.avif }).toFile(out);
    if (type === 'webp') await small.webp({ quality: quality.webp }).toFile(out);
    if (type === 'jpg') await small.jpeg({ quality: quality.jpg, mozjpeg: true }).toFile(out);
  }
  console.log(file);
}

writeFileSync(
  join(import.meta.dirname, '..', 'content', 'photo-versions.generated.json'),
  `${JSON.stringify(versions, null, 2)}\n`,
);
