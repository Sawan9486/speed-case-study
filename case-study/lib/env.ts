import { z } from 'zod';

// NEXT_PUBLIC_* values are inlined at build, so each must be read by its literal name.
export const env = z
  .object({
    beforeUrl: z.url().default('http://localhost:3000'),
    afterUrl: z.url().default('http://localhost:3002'),
    repoUrl: z.url().default('https://github.com/OWNER/speed-case-study'),
    contactUrl: z.url().default('https://github.com/Sawan9486'),
  })
  .parse({
    beforeUrl: process.env.NEXT_PUBLIC_BEFORE_URL || undefined,
    afterUrl: process.env.NEXT_PUBLIC_AFTER_URL || undefined,
    repoUrl: process.env.NEXT_PUBLIC_REPO_URL || undefined,
    contactUrl: process.env.NEXT_PUBLIC_CONTACT_URL || undefined,
  });
