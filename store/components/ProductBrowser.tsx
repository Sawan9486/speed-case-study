'use client';

import { useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { materials, type Material } from '@/content/materials';
import type { ImageRef, Product } from '@/content/schema';
import { filterByMaterial, isSort, materialsIn, sortProducts, sorts } from '@/lib/filters';
import { Button } from './Button';
import { Chip } from './Chip';
import { SelectField } from './Field';
import { Photo } from './Photo';
import { ProductCard, type CardProduct } from './ProductCard';

export type BrowserProduct = CardProduct & Pick<Product, 'material' | 'addedOn'>;

type Props = {
  products: BrowserProduct[];
  photo: ImageRef;
  madeToOrder?: { heading: string; text: string };
};

// The choice lives in the address bar, so a filtered page can be shared and reloaded.
const CHANGED = 'shop-filter-changed';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

const label = (m: string) => m.charAt(0).toUpperCase() + m.slice(1);

export function ProductBrowser({ products, photo, madeToOrder }: Props) {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  );
  const { chosen, sort } = useMemo(() => {
    const params = new URLSearchParams(search);
    const wanted = params.get('material')?.split(',') ?? [];
    const by = params.get('sort');
    return {
      chosen: materials.filter((m) => wanted.includes(m)),
      sort: isSort(by) ? by : 'newest',
    };
  }, [search]);

  const shown = sortProducts(filterByMaterial(products, chosen), sort);
  // A shared link can carry a material this category lacks; show its chip so it can be undone.
  const chips = [...new Set<Material>([...materialsIn(products), ...chosen])];

  function set(key: 'material' | 'sort', value: string) {
    const params = new URLSearchParams(window.location.search);
    if (value) params.set(key, value);
    else params.delete(key);
    const query = params.toString().replaceAll('%2C', ',');
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
    window.dispatchEvent(new Event(CHANGED));
  }

  function toggle(m: Material) {
    const next = chosen.includes(m) ? chosen.filter((c) => c !== m) : [...chosen, m];
    set('material', next.join(','));
  }

  const cells: ReactNode[] = shown.map((p, i) => (
    <li key={p.slug}>
      <ProductCard product={p} heading="h2" priority={i < 2} />
    </li>
  ));
  // One full-width row breaks the grid, after the first four products.
  if (madeToOrder && shown.length > 4) {
    cells.splice(
      4,
      0,
      <li key="made-to-order" className="grid__break">
        <strong>{madeToOrder.heading}</strong>
        <span>{madeToOrder.text}</span>
      </li>,
    );
  }
  // The category photo fills the rest of a last row that holds one product.
  if (shown.length % 4 === 1 && shown.length > 4) {
    cells.push(
      <li key="photo" className="grid__photo">
        <Photo image={photo} crop="fill" width={{ base: '100vw', lg: '984px' }} />
      </li>,
    );
  }

  return (
    <div className="browser">
      <div className="browser__controls">
        <div className="browser__chips" role="group" aria-label="Filter by material">
          {chips.map((m) => (
            <Chip key={m} label={label(m)} pressed={chosen.includes(m)} onClick={() => toggle(m)} />
          ))}
        </div>
        <SelectField label="Sort by" value={sort} onChange={(e) => set('sort', e.target.value)}>
          {sorts.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </SelectField>
      </div>
      <p className="browser__count num" role="status">
        {shown.length} {shown.length === 1 ? 'product' : 'products'}
      </p>
      {shown.length > 0 ? (
        <ul className="grid">{cells}</ul>
      ) : (
        <div className="empty">
          <p>Nothing here in {chosen.join(' or ')}.</p>
          <Button variant="secondary" onClick={() => set('material', '')}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
