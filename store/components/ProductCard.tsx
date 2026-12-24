import Link from 'next/link';
import type { Product } from '@/content/schema';
import type { BoxWidth } from '@/lib/photo';
import { formatPrice } from '@/lib/price';
import { wrap } from '@/lib/wrap';
import { Photo } from './Photo';
import { StockBadge } from './StockBadge';

export type CardProduct = Pick<
  Product,
  'slug' | 'name' | 'pricePence' | 'images' | 'stock' | 'stockLeft' | 'leadTimeWeeks'
>;

type Props = {
  product: CardProduct;
  heading?: 'h2' | 'h3';
  /** Defaults to a cell of the product grid. */
  width?: BoxWidth;
  priority?: boolean;
  force?: 'hover' | 'focus';
};

/** A product in a grid or the carousel. The second photo fades in on hover. */
export function ProductCard({
  product,
  heading: Heading = 'h3',
  width = { base: '50vw', lg: '312px' },
  priority,
  force,
}: Props) {
  const [main, second] = product.images;
  return (
    <article className="card" data-force={force}>
      <div className="card__photos">
        {main && <Photo image={main} crop="4x5" width={width} priority={priority} />}
        {second && (
          <Photo
            image={second}
            crop="fill"
            width={width}
            box={4 / 5}
            hoverOnly
            decorative
            className="card__second"
          />
        )}
      </div>
      <Heading className="card__name">
        <Link href={`/product/${product.slug}`}>{wrap(product.name)}</Link>
      </Heading>
      <p className="card__price num">{formatPrice(product.pricePence)}</p>
      {product.stock !== 'in_stock' && (
        <StockBadge
          stock={product.stock}
          left={product.stockLeft}
          leadTimeWeeks={product.leadTimeWeeks}
        />
      )}
    </article>
  );
}
