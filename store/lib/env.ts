import { z } from 'zod';

// NEXT_PUBLIC_* values are inlined at build, so each must be read by its literal name.
const schema = z.object({
  vendorOrigin: z.url().default('http://localhost:4001'),
  variant: z.enum(['before', 'after']).default('after'),
  caseStudyUrl: z.url().default('http://localhost:3001'),
});

export const env = schema.parse({
  vendorOrigin: process.env.NEXT_PUBLIC_VENDOR_ORIGIN || undefined,
  variant: process.env.NEXT_PUBLIC_STORE_VARIANT || undefined,
  caseStudyUrl: process.env.NEXT_PUBLIC_CASE_STUDY_URL || undefined,
});
