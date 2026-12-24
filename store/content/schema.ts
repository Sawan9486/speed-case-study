import { z } from 'zod';
import { materials } from './materials';

export const categorySlugs = ['living', 'lighting', 'textiles', 'kitchen'] as const;
export const makers = ['Lancashire', 'Småland', 'Manchester workshop'] as const;
export const stockStates = ['in_stock', 'low', 'made_to_order', 'sold_out'] as const;

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

/** A photo. `width` and `height` are the original's pixels (a unit test checks them). */
export const imageRefSchema = z.object({
  file: z.string().regex(/^[a-z0-9-]+\.jpg$/),
  alt: z.string().min(10),
  width: z.int().positive(),
  height: z.int().positive(),
  /** object-position, e.g. "50% 40%". */
  focal: z
    .string()
    .regex(/^\d{1,3}% \d{1,3}%$/)
    .optional(),
  /** A close-up taken from the same original: how far to zoom in on the focal point. */
  zoom: z.number().min(1).max(4).optional(),
});

export const categorySchema = z.object({
  slug: z.enum(categorySlugs),
  name: z.string().min(1),
  intro: z.string().min(20),
  heroImage: imageRefSchema,
});

export const productSchema = z
  .object({
    slug,
    name: z.string().min(1),
    category: z.enum(categorySlugs),
    pricePence: z.int().positive(),
    material: z.enum(materials),
    maker: z.enum(makers),
    /** Written exactly as on the label, e.g. "Ø 38 × 24". */
    sizeLabel: z.string().min(1),
    /** For the dimension drawing. Null where a drawing would not help (sets, textiles). */
    dimensionsCm: z
      .object({ w: z.number().positive(), d: z.number().positive(), h: z.number().positive() })
      .nullable(),
    round: z.boolean().optional(),
    weightKg: z.number().positive().nullable(),
    stock: z.enum(stockStates),
    stockLeft: z.int().positive().optional(),
    leadTimeWeeks: z.int().positive().optional(),
    short: z.string().min(10),
    description: z.string().min(20),
    care: z.string().min(5),
    images: z.array(imageRefSchema).min(2).max(4),
    related: z.array(slug).length(4),
    addedOn: z.iso.date(),
  })
  .refine((p) => (p.stock === 'low') === (p.stockLeft !== undefined), {
    message: 'stockLeft goes with stock "low", and only with it',
  })
  .refine((p) => (p.stock === 'made_to_order') === (p.leadTimeWeeks !== undefined), {
    message: 'leadTimeWeeks goes with stock "made_to_order", and only with it',
  })
  .refine((p) => !p.related.includes(p.slug), { message: 'A product cannot relate to itself' });

export const catalogueSchema = z
  .object({ categories: z.array(categorySchema).length(4), products: z.array(productSchema) })
  .superRefine((c, ctx) => {
    const slugs = new Set(c.products.map((p) => p.slug));
    if (slugs.size !== c.products.length) {
      ctx.addIssue({ code: 'custom', message: 'Product slugs must be unique' });
    }
    for (const p of c.products) {
      for (const r of p.related) {
        if (!slugs.has(r)) {
          ctx.addIssue({ code: 'custom', message: `${p.slug}: related product "${r}" is missing` });
        }
      }
    }
  });

export type ImageRef = z.infer<typeof imageRefSchema>;
export type Category = z.infer<typeof categorySchema>;
export type CategorySlug = Category['slug'];
export type Product = z.infer<typeof productSchema>;
export type Catalogue = z.infer<typeof catalogueSchema>;
