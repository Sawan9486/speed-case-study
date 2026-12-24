import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import versions from '@/content/photo-versions.generated.json';
import local from '../../serve.json';
import live from '../../vercel.json';

type Config = { headers: { source: string; headers: { key: string; value: string }[] }[] };

const root = join(__dirname, '..', '..');
const hash = (file: string, salt = '') =>
  createHash('sha256').update(salt).update(readFileSync(file)).digest('hex').slice(0, 8);

describe('response headers', () => {
  it('are the same on this machine and on Vercel', () => {
    // Vercel writes "/fonts/(.*).woff2" where the local server has "fonts/*.woff2".
    const plain = (config: Config) =>
      config.headers.map((h) => ({
        ...h,
        source: h.source.replace(/^\//, '').replace('(.*)', '*').replace('**', '*'),
      }));
    expect(plain(live)).toEqual(plain(local));
  });
});

// These files may be kept for a year, so a changed file must get a new name.
describe('names of files that are kept for a year', () => {
  it('hold the hash of the font', () => {
    const fonts = readdirSync(join(root, 'public/fonts')).filter((f) => f.endsWith('.woff2'));
    expect(fonts).toHaveLength(3);
    const css = readFileSync(join(root, 'styles/base.css'), 'utf8');
    for (const f of fonts) {
      expect(f).toContain(`.${hash(join(root, 'public/fonts', f))}.`);
      expect(css).toContain(`/fonts/${f}`);
    }
    const layout = readFileSync(join(root, 'app/layout.tsx'), 'utf8');
    const preloaded = layout.match(/\/fonts\/[^"]+/)?.[0] ?? 'nothing';
    expect(existsSync(join(root, 'public', preloaded))).toBe(true);
  });

  it('hold the hash of the photo and its quality settings', () => {
    const originals = join(root, 'public/images/originals');
    const settings = JSON.stringify({ avif: 55, webp: 75, jpg: 75 });
    const wanted = readdirSync(originals).map((f) => [f, hash(join(originals, f), settings)]);
    expect(versions).toEqual(Object.fromEntries(wanted));
  });
});
