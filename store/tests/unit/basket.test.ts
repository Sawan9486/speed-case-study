import { describe, expect, it } from 'vitest';
import { catalogue } from '@/content/catalogue';
import {
  addItem,
  itemCount,
  maxQuantity,
  parseBasket,
  setQuantity,
  subtotalPence,
  toLines,
  type BasketItem,
} from '@/lib/basket';
import { formatPrice } from '@/lib/price';

const products = catalogue.products.map((p) => ({
  slug: p.slug,
  name: p.name,
  pricePence: p.pricePence,
  max: maxQuantity(p),
  image: p.images[0]!,
}));
const max = (slug: string) => products.find((p) => p.slug === slug)!.max;
const add = (items: BasketItem[], slug: string, n: number) => addItem(items, slug, n, max(slug));
const subtotal = (items: BasketItem[]) =>
  formatPrice(subtotalPence(toLines(items, products)), 'always');

describe('basket maths', () => {
  it('scenario 1: one lounge chair and two mug sets come to £771.00', () => {
    const items = add(add([], 'ancoats-lounge-chair', 1), 'fika-mug-set', 2);
    expect(subtotal(items)).toBe('£771.00');
    expect(itemCount(toLines(items, products))).toBe(3);
  });

  it('scenario 2: three oak serving boards come to £103.50', () => {
    expect(subtotal(add([], 'oak-serving-board', 3))).toBe('£103.50');
  });

  it('scenario 3: a sold-out product cannot be added', () => {
    expect(add([], 'hearth-candle-holders', 1)).toEqual([]);
  });

  it('adding the same product again raises its quantity', () => {
    const items = add(add([], 'pennine-throw', 1), 'pennine-throw', 2);
    expect(items).toEqual([{ slug: 'pennine-throw', quantity: 3 }]);
  });

  it('never holds more than the stock that is left, or ten', () => {
    expect(add([], 'fika-stool', 5)).toEqual([{ slug: 'fika-stool', quantity: 2 }]);
    expect(add([], 'pennine-throw', 99)).toEqual([{ slug: 'pennine-throw', quantity: 10 }]);
  });

  it('changes a quantity, and removes the line at zero', () => {
    const items = add([], 'pennine-throw', 3);
    expect(setQuantity(items, 'pennine-throw', 1, 10)).toEqual([
      { slug: 'pennine-throw', quantity: 1 },
    ]);
    expect(setQuantity(items, 'pennine-throw', 0, 10)).toEqual([]);
  });

  it('drops products that no longer exist', () => {
    expect(toLines([{ slug: 'old-thing', quantity: 1 }], products)).toEqual([]);
  });
});

describe('parseBasket', () => {
  it('reads a saved basket', () => {
    const items = [{ slug: 'pennine-throw', quantity: 2 }];
    expect(parseBasket(JSON.stringify(items))).toEqual(items);
  });

  it.each([null, '', 'not json', '{}', '[1,null]', '[{"slug":"a","quantity":-1}]'])(
    'treats %s as an empty basket',
    (raw) => expect(parseBasket(raw)).toEqual([]),
  );
});
