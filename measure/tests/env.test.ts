import { describe, expect, it } from 'vitest';
import { readEnv, stripKey } from '../env';

describe('measure env', () => {
  it('treats the PSI key as optional', () => {
    expect(readEnv({})).toEqual({ PSI_API_KEY: undefined });
  });

  it('strips the key from saved URLs', () => {
    const url =
      'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https%3A%2F%2Fexample.com&key=SECRET&strategy=mobile';
    expect(stripKey(url)).not.toContain('SECRET');
    expect(stripKey(url)).toContain('strategy=mobile');
  });
});
