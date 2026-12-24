import { z } from 'zod';

/**
 * Environment for the measurement scripts. PSI_API_KEY is a GitHub secret only:
 * never print it, and strip `key=` from any URL before saving it.
 */
export const measureEnv = z.object({
  PSI_API_KEY: z.string().min(1).optional(),
});

export function readEnv(source: NodeJS.ProcessEnv = process.env) {
  return measureEnv.parse({ PSI_API_KEY: source.PSI_API_KEY || undefined });
}

/** Removes the API key from a URL so it can be logged or saved. */
export function stripKey(url: string): string {
  const u = new URL(url);
  u.searchParams.delete('key');
  return u.toString();
}
