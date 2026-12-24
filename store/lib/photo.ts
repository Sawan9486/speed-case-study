import versions from '../content/photo-versions.generated.json' with { type: 'json' };
import type { ImageRef } from '../content/schema';

/**
 * The widths made by scripts/build-images.ts: up to 2000 px, never wider than the photo is,
 * and no step that is nearly the same as the widest.
 */
export const widthsOf = (photoWidth: number) => {
  const widest = Math.min(photoWidth, 2000);
  return [...[400, 800, 1200, 1600].filter((w) => w < widest * 0.9), widest];
};
export const fallbackWidth = 1200;

/** The name holds the photo's version, so browsers may keep the file for a year. */
export const photoFile = (
  file: string,
  width: number,
  type: 'avif' | 'webp' | 'jpg',
  version = (versions as Record<string, string>)[file],
) => `/images/r/${file.replace(/\.jpg$/, '')}.${version}-${width}.${type}`;

/** How wide the photo's box is: on a phone, from 768 px and from 1024 px. */
export type BoxWidth = { base: string; md?: string; lg?: string };

/** Everything <picture> needs. `box` is the shape of the crop (width / height), if there is one. */
export function sources(image: ImageRef, width: BoxWidth, box?: number) {
  // A crop shows only part of the photo, so the photo itself is wider than its box.
  const cover = box ? Math.max(1, image.width / image.height / box) : 1;
  const factor = Math.round(cover * (image.zoom ?? 1) * 100) / 100;
  const wide = (w: string) => (factor === 1 ? w : `calc(${w} * ${factor})`);
  const set = (type: 'avif' | 'webp') =>
    widthsOf(image.width)
      .map((w) => `${photoFile(image.file, w, type)} ${w}w`)
      .join(', ');
  return {
    avif: set('avif'),
    webp: set('webp'),
    src: photoFile(image.file, fallbackWidth, 'jpg'),
    sizes: [
      width.lg && `(min-width: 1024px) ${wide(width.lg)}`,
      width.md && `(min-width: 768px) ${wide(width.md)}`,
      wide(width.base),
    ]
      .filter(Boolean)
      .join(', '),
  };
}

export const heroWidth: BoxWidth = { base: '100vw' };
