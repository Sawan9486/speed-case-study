import type { Catalogue, Category, CategorySlug, Product } from '@/content/schema';

export const getCategory = (all: Catalogue, slug: string): Category | undefined =>
  all.categories.find((c) => c.slug === slug);

export const getProduct = (all: Catalogue, slug: string): Product | undefined =>
  all.products.find((p) => p.slug === slug);

export const productsIn = (all: Catalogue, category: CategorySlug): Product[] =>
  all.products.filter((p) => p.category === category);

export const relatedTo = (all: Catalogue, product: Product): Product[] =>
  product.related.flatMap((slug) => getProduct(all, slug) ?? []);

/** The newest products first, for "New in the mill". */
export const newest = (all: Catalogue, count: number): Product[] =>
  [...all.products].sort((a, b) => b.addedOn.localeCompare(a.addedOn)).slice(0, count);
