import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { catalogue } from '@/content/catalogue';
import { about, home, notFound } from '@/content/pages';
import credits from '@/content/photo-credits.json';
import { catalogueSchema } from '@/content/schema';
import { wrap } from '@/lib/wrap';

const root = join(__dirname, '..', '..');
const demoData = readFileSync(join(root, '..', 'docs', 'DEMO_DATA.md'), 'utf8');
const straight = (s: string) => s.replaceAll('’', "'");

describe('catalogue', () => {
  it('has 4 categories of 5 products', () => {
    expect(catalogue.products).toHaveLength(20);
    for (const c of catalogue.categories) {
      expect(catalogue.products.filter((p) => p.category === c.slug)).toHaveLength(5);
    }
  });

  it.each(catalogue.products)('$slug: whole pence, 2–4 images, 4 real related products', (p) => {
    expect(Number.isInteger(p.pricePence)).toBe(true);
    expect(p.images.length).toBeGreaterThanOrEqual(2);
    expect(p.images.length).toBeLessThanOrEqual(4);
    expect(new Set(p.related).size).toBe(4);
    for (const r of p.related) expect(catalogue.products.some((q) => q.slug === r)).toBe(true);
  });

  it.each(catalogue.products)('$slug: copy matches DEMO_DATA.md', (p) => {
    for (const text of [p.short, p.description, p.care]) {
      expect(demoData).toContain(`"${straight(text)}"`);
    }
  });

  it('rejects a related product that does not exist', () => {
    const [first, ...rest] = catalogue.products;
    const broken = {
      ...catalogue,
      products: [{ ...first!, related: ['nope', ...first!.related.slice(1)] }, ...rest],
    };
    expect(catalogueSchema.safeParse(broken).success).toBe(false);
  });
});

describe('content', () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });

  it('has no lorem ipsum', () => {
    for (const dir of ['app', 'components', 'content', 'lib']) {
      for (const f of walk(join(root, dir))) {
        expect(readFileSync(f, 'utf8').toLowerCase(), f).not.toContain('lorem');
      }
    }
  });

  it('credits every photo, and only photos that exist', () => {
    const dir = join(root, 'public', 'images', 'originals');
    const files = existsSync(dir) ? readdirSync(dir).filter((f) => !f.startsWith('.')) : [];
    expect(credits.map((c) => c.file).sort()).toEqual(files.sort());
    for (const c of credits) {
      expect(c.photographer, c.file).not.toBe('');
      expect(c.source, c.file).toMatch(/^https:\/\/unsplash\.com\/photos\//);
    }
  });

  it('draws every product at the size on its label', () => {
    for (const p of catalogue.products) {
      if (!p.dimensionsCm) continue;
      const { w, d, h } = p.dimensionsCm;
      const label = p.round ? `Ø ${w} × ${h}` : `${w} × ${d} × ${h}`;
      expect(p.sizeLabel, p.slug).toMatch(new RegExp(`^${label}`));
    }
  });

  it('states the real size of every photo', () => {
    // The size sits in the first "start of frame" block of a JPEG.
    const sizeOf = (file: string) => {
      const b = readFileSync(join(root, 'public', 'images', 'originals', file));
      let i = 2;
      while (i < b.length) {
        const marker = b[i + 1]!;
        if (marker >= 0xc0 && marker <= 0xc3) {
          return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5), bytes: b.length };
        }
        i += 2 + b.readUInt16BE(i + 2);
      }
      throw new Error(`${file} is not a JPEG`);
    };
    const real = new Map(credits.map((c) => [c.file, sizeOf(c.file)]));
    for (const c of credits) expect(c, c.file).toMatchObject(real.get(c.file)!);
    const used = [
      ...catalogue.products.flatMap((p) => p.images),
      ...catalogue.categories.map((c) => c.heroImage),
      home.heroImage,
      home.founders.image,
      about.image,
      ...about.pair,
      notFound.image,
    ];
    for (const image of used) {
      const { width, height } = real.get(image.file)!;
      expect({ width: image.width, height: image.height }, image.file).toEqual({ width, height });
    }
    expect(new Set(used.map((image) => image.file)).size).toBe(credits.length);
  });
});

describe('wrap', () => {
  it('keeps the last two words together, and the shop name in one piece', () => {
    expect(wrap('Two makers, one mill')).toBe('Two makers, one mill');
    expect(wrap('Rowe & Lind opens here')).toBe('Rowe & Lind opens here');
    expect(wrap('Lighting')).toBe('Lighting');
  });
});
