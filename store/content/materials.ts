// Kept apart from schema.ts so that pages can use it without sending Zod to the browser.
export const materials = [
  'oak',
  'ash',
  'pine',
  'steel',
  'wool',
  'linen',
  'stoneware',
  'enamel',
  'glass',
] as const;

export type Material = (typeof materials)[number];
