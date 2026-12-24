import { describe, expect, it } from 'vitest';
import { newest, productsIn } from '@/content/catalogue';
import { filterByMaterial, materialsIn, sortProducts } from '@/lib/filters';

const slugs = (list: { slug: string }[]) => list.map((p) => p.slug);

describe('filters', () => {
  it('living room in ash or pine: the bench and the stool', () => {
    const found = filterByMaterial(productsIn('living'), ['ash', 'pine']);
    expect(slugs(found).sort()).toEqual(['fika-stool', 'lind-bench']);
  });

  it('shows everything when no material is chosen, and either when two are', () => {
    expect(filterByMaterial(productsIn('living'), [])).toHaveLength(5);
    expect(filterByMaterial(productsIn('living'), ['ash', 'oak', 'pine'])).toHaveLength(5);
  });

  it('offers only the materials in the category', () => {
    expect(materialsIn(productsIn('living')).sort()).toEqual(['ash', 'oak', 'pine']);
  });
});

describe('sorting', () => {
  const kitchen = productsIn('kitchen');
  const cheapFirst = [
    'glass-carafe',
    'oak-serving-board',
    'enamel-coffee-pot',
    'fika-mug-set',
    'oat-bowl-set',
  ];

  it('kitchen by price, both ways', () => {
    expect(slugs(sortProducts(kitchen, 'price-asc'))).toEqual(cheapFirst);
    expect(slugs(sortProducts(kitchen, 'price-desc'))).toEqual([...cheapFirst].reverse());
  });

  it('leaves the original list alone', () => {
    const before = slugs(kitchen);
    sortProducts(kitchen, 'price-desc');
    expect(slugs(kitchen)).toEqual(before);
  });

  it('puts the eight newest from DEMO_DATA.md in "New in the mill"', () => {
    expect(slugs(newest(8))).toEqual([
      'moorland-rug',
      'weavers-desk-lamp',
      'glass-carafe',
      'fika-stool',
      'dyehouse-pendant',
      'weft-cushion',
      'oak-serving-board',
      'canal-side-table',
    ]);
  });
});
