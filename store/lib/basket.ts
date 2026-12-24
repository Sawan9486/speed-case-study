import type { ImageRef, Product } from '@/content/schema';

/** What the basket needs to know about a product; kept small because it ships to the browser. */
export type BasketProduct = {
  slug: string;
  name: string;
  pricePence: number;
  max: number;
  image: ImageRef;
};

export type BasketItem = { slug: string; quantity: number };
export type BasketLine = { product: BasketProduct; quantity: number; totalPence: number };

/** The most of one product a basket can hold when stock is not the limit. */
export const MAX_PER_LINE = 10;

/** Sold out: 0. Low stock: what is left. Otherwise the per-line limit. */
export function maxQuantity(product: Pick<Product, 'stock' | 'stockLeft'>): number {
  if (product.stock === 'sold_out') return 0;
  if (product.stock === 'low') return Math.min(product.stockLeft ?? 0, MAX_PER_LINE);
  return MAX_PER_LINE;
}

const clamp = (n: number, max: number) => Math.max(0, Math.min(Math.trunc(n), max));

export function setQuantity(
  items: BasketItem[],
  slug: string,
  quantity: number,
  max: number,
): BasketItem[] {
  const next = clamp(quantity, max);
  if (next === 0) return items.filter((i) => i.slug !== slug);
  if (!items.some((i) => i.slug === slug)) return [...items, { slug, quantity: next }];
  return items.map((i) => (i.slug === slug ? { slug, quantity: next } : i));
}

export function addItem(
  items: BasketItem[],
  slug: string,
  quantity: number,
  max: number,
): BasketItem[] {
  const have = items.find((i) => i.slug === slug)?.quantity ?? 0;
  return setQuantity(items, slug, have + quantity, max);
}

/** Joins items to products, dropping any that no longer exist or are sold out. */
export function toLines(items: BasketItem[], products: BasketProduct[]): BasketLine[] {
  return items.flatMap(({ slug, quantity }) => {
    const product = products.find((p) => p.slug === slug);
    const allowed = product ? clamp(quantity, product.max) : 0;
    return product && allowed > 0
      ? [{ product, quantity: allowed, totalPence: allowed * product.pricePence }]
      : [];
  });
}

export function subtotalPence(lines: BasketLine[]): number {
  return lines.reduce((sum, l) => sum + l.totalPence, 0);
}

export function itemCount(lines: BasketLine[]): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}

/** Reads a saved basket. Anything malformed is dropped rather than trusted. */
export function parseBasket(raw: string | null): BasketItem[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const seen = new Set<string>();
    return data.flatMap((d: unknown) => {
      if (typeof d !== 'object' || d === null) return [];
      const { slug, quantity } = d as Record<string, unknown>;
      if (typeof slug !== 'string' || seen.has(slug)) return [];
      if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) return [];
      seen.add(slug);
      return [{ slug, quantity }];
    });
  } catch {
    return [];
  }
}
