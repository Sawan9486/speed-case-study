'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { BuyBox } from '@/components/BuyBox';
import { DetailsTable } from '@/components/DetailsTable';
import { Gallery } from '@/components/Gallery';
import { Icon } from '@/components/Icon';
import { MakerStamp } from '@/components/MakerStamp';
import { ProductCard } from '@/components/ProductCard';
import { StockBadge } from '@/components/StockBadge';
import { useCatalogue } from '@/components/StoreApp';
import { productPage } from '@/content/pages';
import { maxQuantity } from '@/lib/basket';
import { getCategory, getProduct, relatedTo } from '@/lib/catalogue';
import { formatPrice } from '@/lib/price';
import { wrap } from '@/lib/wrap';

export function ProductView({ slug }: { slug: string }) {
  const catalogue = useCatalogue();
  const product = getProduct(catalogue, slug);

  // The HTML has only the shop's name as its title, so the browser has to fill it in.
  // Next.js puts that generic title back shortly after a move between pages, hence the observer.
  useEffect(() => {
    if (!product) return;
    const title = `${product.name} · Rowe & Lind`;
    const fill = () => {
      const here = window.location.pathname.endsWith(`/${product.slug}`);
      if (here && document.title !== title) document.title = title;
    };
    fill();
    const watcher = new MutationObserver(fill);
    watcher.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watcher.disconnect();
  }, [product]);

  if (!product) return null;
  const category = getCategory(catalogue, product.category);
  return (
    <div className="container product">
      {category && (
        <p className="product__back">
          <Link href={`/shop/${category.slug}`}>
            <Icon name="chevron-left" />
            {category.name}
          </Link>
        </p>
      )}
      <div className="product__top">
        <Gallery images={product.images} name={product.name} />
        <div className="product__info">
          <h1>{wrap(product.name)}</h1>
          <p className="product__price num">{formatPrice(product.pricePence)}</p>
          <p className="product__short">{product.short}</p>
          <div className="product__marks">
            <StockBadge
              stock={product.stock}
              left={product.stockLeft}
              leadTimeWeeks={product.leadTimeWeeks}
            />
            <MakerStamp
              place={product.maker === 'Manchester workshop' ? 'Manchester' : product.maker}
            />
          </div>
          <BuyBox
            slug={product.slug}
            name={product.name}
            pricePence={product.pricePence}
            max={maxQuantity(product)}
          />
          <p className="product__delivery">
            <Icon name="truck" />
            <span>
              {productPage.delivery} {productPage.returns}
            </span>
          </p>
        </div>
      </div>

      <section className="product__more" aria-label="Details">
        <DetailsTable product={product} />
        <p className="product__description">{product.description}</p>
      </section>

      <section className="related" aria-labelledby="related-heading">
        <h2 id="related-heading">{wrap(productPage.related)}</h2>
        <ul className="grid">
          {relatedTo(catalogue, product).map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
