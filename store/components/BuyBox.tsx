'use client';

import { useEffect, useState } from 'react';
import { formatPrice } from '@/lib/price';
import { useBasket } from './BasketProvider';
import { Button } from './Button';
import { Icon } from './Icon';
import { Stepper } from './Stepper';

type Props = { slug: string; name: string; pricePence: number; max: number };

/** Quantity and "Add to basket". On a phone the button sits in a bar at the bottom. */
export function BuyBox({ slug, name, pricePence, max }: Props) {
  const { add, lines } = useBasket();
  const [quantity, setQuantity] = useState(1);
  const [addedAt, setAddedAt] = useState(0);
  const inBasket = lines.find((l) => l.product.slug === slug)?.quantity ?? 0;
  const soldOut = max === 0;
  const allTaken = !soldOut && inBasket >= max;
  const added = addedAt > 0;

  // "Added" shows for two seconds, counted from the last press.
  useEffect(() => {
    if (!addedAt) return;
    const timer = setTimeout(() => setAddedAt(0), 2000);
    return () => clearTimeout(timer);
  }, [addedAt]);

  function buy() {
    if (allTaken) return;
    add(slug, quantity);
    setQuantity(1);
    setAddedAt(Date.now());
  }

  return (
    <div className="buy">
      {!soldOut && (
        <Stepper
          value={quantity}
          max={Math.max(1, max - inBasket)}
          name={name}
          onChange={setQuantity}
        />
      )}
      <div className="buy__bar">
        <span className="buy__price num" aria-hidden="true">
          {formatPrice(pricePence)}
        </span>
        {soldOut ? (
          <Button block disabled>
            Sold out
          </Button>
        ) : (
          <Button
            block
            status={added ? 'added' : 'idle'}
            aria-disabled={allTaken && !added}
            onClick={buy}
          >
            {!added && <Icon name="shopping-bag" />}
            {added
              ? 'Added to basket'
              : allTaken
                ? `All ${max} are in your basket`
                : 'Add to basket'}
          </Button>
        )}
      </div>
      <span className="visually-hidden" role="status">
        {added ? `${name} added to basket` : ''}
      </span>
    </div>
  );
}
