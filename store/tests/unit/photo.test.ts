import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import credits from '@/content/photo-credits.json';
import { fallbackWidth, photoFile, sources, widthsOf } from '@/lib/photo';

const pub = join(__dirname, '..', '..', 'public');
const image = { file: 'a-b.jpg', alt: 'A photo for the test', width: 3000, height: 2000 };

describe('photo sizes', () => {
  it('exist for every original', () => {
    for (const { file, width } of credits) {
      const wanted = [
        ...widthsOf(width).flatMap((w) => [photoFile(file, w, 'avif'), photoFile(file, w, 'webp')]),
        photoFile(file, fallbackWidth, 'jpg'),
      ];
      expect(wanted.filter((f) => !existsSync(join(pub, f)))).toEqual([]);
    }
  });

  it('are never wider than the photo itself', () => {
    expect(widthsOf(2400)).toEqual([400, 800, 1200, 1600, 2000]);
    expect(widthsOf(1600)).toEqual([400, 800, 1200, 1600]);
    expect(widthsOf(1602)).toEqual([400, 800, 1200, 1602]);
    expect(widthsOf(1351)).toEqual([400, 800, 1200, 1351]);
  });

  it('count the part of the photo that the crop hides', () => {
    expect(sources(image, { base: '100vw' }).sizes).toBe('100vw');
    expect(sources(image, { base: '50vw', lg: '312px' }, 4 / 5).sizes).toBe(
      '(min-width: 1024px) calc(312px * 1.88), calc(50vw * 1.88)',
    );
    expect(sources({ ...image, zoom: 2 }, { base: '100vw' }).sizes).toBe('calc(100vw * 2)');
  });

  it('leave a photo that is taller than its crop alone', () => {
    const tall = { ...image, width: 1000, height: 2000 };
    expect(sources(tall, { base: '80px' }, 1).sizes).toBe('80px');
  });
});
