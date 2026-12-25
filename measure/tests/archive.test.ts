import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { searchFile } from '../check-public.ts';
import { pack, unpack } from '../lib/archive.ts';

const entries = [
  { path: 'raw/a.json', data: Buffer.from('{"one":1}') },
  { path: `raw/${'b'.repeat(40)}/${'c'.repeat(90)}.json`, data: Buffer.alloc(1500, 'x') },
  { path: 'raw/empty.json', data: Buffer.alloc(0) },
];

describe('the archive of raw reports', () => {
  it('gives back exactly what went in', () => {
    const back = unpack(pack(entries));
    expect(back.map((e) => [e.path, e.data.toString()])).toEqual(
      [...entries]
        .sort((a, b) => (a.path < b.path ? -1 : 1))
        .map((e) => [e.path, e.data.toString()]),
    );
  });

  it('is searched for words that must not be published', () => {
    const words = [{ name: 'line 1 of the list', test: /planted/i }];
    const packed = pack([...entries, { path: 'raw/z.json', data: Buffer.from('a planted word') }]);
    expect(searchFile(packed, words)).toEqual(['raw/z.json, line 1: line 1 of the list']);
    expect(searchFile(pack(entries), words)).toEqual([]);
  });

  it('is a tar that other programs can read', async () => {
    const { zstdDecompressSync } = await import('node:zlib');
    const list = execFileSync('tar', ['-tf', '-'], { input: zstdDecompressSync(pack(entries)) });
    expect(list.toString().trim().split('\n')).toHaveLength(entries.length);
  });
});
