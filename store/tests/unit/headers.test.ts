import { describe, expect, it } from 'vitest';
import local from '../../serve.json';
import live from '../../vercel.json';

type Config = { headers: { source: string; headers: { key: string; value: string }[] }[] };

describe('response headers', () => {
  it('are the same on this machine and on Vercel', () => {
    const plain = (config: Config) =>
      config.headers.map((h) => ({ ...h, source: h.source.replace('/(.*)', '**') }));
    expect(plain(live)).toEqual(plain(local));
  });
});
