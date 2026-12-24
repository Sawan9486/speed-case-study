import { parseArgs } from 'node:util';

/** `--name value` and `--flag`, with a plain error for anything unknown. */
export function readArgs<T extends Record<string, { type: 'string' | 'boolean' }>>(options: T) {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2).filter((a) => a !== '--'),
    options,
    allowPositionals: true,
  });
  return { values: values as Record<string, string | boolean | undefined>, positionals };
}

export const text = (v: string | boolean | undefined) => (typeof v === 'string' ? v : undefined);

/** Values shared by every script. The four pages are one of each kind. */
export const paths = ['/', '/shop/living', '/product/ancoats-lounge-chair', '/about'] as const;

/** Lighthouse's own mobile defaults, written out because every result states them. */
export const settings = {
  formFactor: 'mobile',
  throttling: 'simulate',
  rttMs: 150,
  throughputKbps: 1638.4,
  cpuSlowdown: 4,
} as const;

export const screen = { width: 412, height: 823, deviceScaleFactor: 1.75 } as const;
