import type { Material } from '@/content/materials';
import type { Product } from '@/content/schema';

export const sorts = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
] as const;

export type Sort = (typeof sorts)[number]['value'];

export function isSort(value: string | null): value is Sort {
  return sorts.some((s) => s.value === value);
}

type Filterable = Pick<Product, 'material' | 'pricePence' | 'addedOn' | 'name'>;

/** The materials in a list of products, in the order they first appear. */
export function materialsIn(products: Pick<Product, 'material'>[]): Material[] {
  return [...new Set(products.map((p) => p.material))];
}

/** Products in any of the chosen materials. No choice means all of them. */
export function filterByMaterial<T extends Filterable>(products: T[], chosen: Material[]): T[] {
  return chosen.length === 0 ? products : products.filter((p) => chosen.includes(p.material));
}

/** A sorted copy. Ties fall back to the name, so the order never depends on the input. */
export function sortProducts<T extends Filterable>(products: T[], sort: Sort): T[] {
  const byName = (a: T, b: T) => a.name.localeCompare(b.name, 'en-GB');
  const compare: Record<Sort, (a: T, b: T) => number> = {
    newest: (a, b) => b.addedOn.localeCompare(a.addedOn) || byName(a, b),
    'price-asc': (a, b) => a.pricePence - b.pricePence || byName(a, b),
    'price-desc': (a, b) => b.pricePence - a.pricePence || byName(a, b),
  };
  return [...products].sort(compare[sort]);
}
