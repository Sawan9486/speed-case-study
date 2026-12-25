import { z } from 'zod';

// NEXT_PUBLIC_* values are inlined at build, so each must be read by its literal name.
export const env = z
  .object({
    beforeUrl: z.url().default('http://localhost:3000'),
    afterUrl: z.url().default('http://localhost:3002'),
    repoUrl: z.url().default('https://github.com/Sawan9486/speed-case-study'),
    contactUrl: z.url().default('https://github.com/Sawan9486'),
  })
  .parse({
    beforeUrl: process.env.NEXT_PUBLIC_BEFORE_URL || undefined,
    afterUrl: process.env.NEXT_PUBLIC_AFTER_URL || undefined,
    repoUrl: process.env.NEXT_PUBLIC_REPO_URL || undefined,
    contactUrl: process.env.NEXT_PUBLIC_CONTACT_URL || undefined,
  });

/** Where this site lives, for link previews. Vercel fills in its own address. */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || (host ? `https://${host}` : 'http://localhost:3001');

// A published report whose links lead to localhost is worse than a build that stops.
if (process.env.VERCEL && [env.beforeUrl, env.afterUrl].some((u) => u.includes('localhost'))) {
  throw new Error('Set NEXT_PUBLIC_BEFORE_URL and NEXT_PUBLIC_AFTER_URL to the two live stores.');
}
