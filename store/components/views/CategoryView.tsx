'use client';

import { ProductBrowser } from '@/components/ProductBrowser';
import { useCatalogue } from '@/components/StoreApp';
import { madeToOrder } from '@/content/pages';
import type { CategorySlug } from '@/content/schema';
import { getCategory, productsIn } from '@/lib/catalogue';
import { wrap } from '@/lib/wrap';

export function CategoryView({ slug }: { slug: CategorySlug }) {
  const catalogue = useCatalogue();
  const category = getCategory(catalogue, slug);
  if (!category) return null;
  return (
    <div className="container category">
      <div className="category__head">
        <h1>{wrap(category.name)}</h1>
        <p>{category.intro}</p>
      </div>
      <ProductBrowser
        products={productsIn(catalogue, slug)}
        photo={category.heroImage}
        madeToOrder={madeToOrder[category.slug]}
      />
    </div>
  );
}
