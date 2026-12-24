'use client';

import Link from 'next/link';
import { basketCopy } from '@/content/pages';
import type { BasketLine } from '@/lib/basket';
import { formatPrice } from '@/lib/price';
import { Button } from './Button';
import { Icon } from './Icon';
import { Photo } from './Photo';
import { Stepper } from './Stepper';

type Props = {
  lines: BasketLine[];
  subtotal: number;
  onQuantity?: (slug: string, quantity: number) => void;
  onFollowLink?: () => void;
};

/** What is inside the basket drawer: the lines, the subtotal and the switched-off checkout. */
export function BasketPanel({ lines, subtotal, onQuantity, onFollowLink }: Props) {
  if (lines.length === 0) {
    return (
      <div className="basket__empty">
        <p>{basketCopy.empty}</p>
        <Link className="btn btn--secondary" href="/shop/textiles" onClick={onFollowLink}>
          Textiles
        </Link>
      </div>
    );
  }
  return (
    <>
      <ul className="basket__lines">
        {lines.map(({ product, quantity, totalPence }) => (
          <li key={product.slug} className="basket__line">
            <Photo image={product.image} crop="1x1" width={{ base: '80px' }} decorative />
            <div className="basket__item">
              <Link href={`/product/${product.slug}`} onClick={onFollowLink}>
                {product.name}
              </Link>
              <span className="basket__price num">{formatPrice(totalPence)}</span>
              <Stepper
                value={quantity}
                max={product.max}
                name={product.name}
                onChange={(n) => onQuantity?.(product.slug, n)}
              />
              <button
                type="button"
                className="icon-btn icon-btn--plain"
                aria-label={`Remove ${product.name}`}
                onClick={() => onQuantity?.(product.slug, 0)}
              >
                <Icon name="trash-2" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="basket__foot">
        <p className="basket__subtotal">
          <span>Subtotal</span>
          <span className="num" data-testid="subtotal">
            {formatPrice(subtotal, 'always')}
          </span>
        </p>
        <Button block disabled>
          {basketCopy.checkout}
        </Button>
      </div>
    </>
  );
}
