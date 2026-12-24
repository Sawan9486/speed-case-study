'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Catalogue } from '@/content/schema';
import { maxQuantity } from '@/lib/basket';
import { BasketDrawer } from './BasketDrawer';
import { BasketProvider } from './BasketProvider';
import { Footer } from './Footer';
import { Header, type NavLink } from './Header';

const CatalogueContext = createContext<Catalogue | null>(null);

export function useCatalogue(): Catalogue {
  const catalogue = useContext(CatalogueContext);
  if (!catalogue) throw new Error('useCatalogue needs a StoreApp above it');
  return catalogue;
}

/**
 * The shop as a browser-only app: a spinner, then the whole catalogue, then the page.
 * SLOW_PATTERNS.md S5.
 */
export function StoreApp({ children }: { children: ReactNode }) {
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const stop = new AbortController();
    fetch('/data/catalogue.json', { signal: stop.signal })
      .then((r) =>
        r.ok ? (r.json() as Promise<Catalogue>) : Promise.reject(new Error(r.statusText)),
      )
      .then(setCatalogue)
      .catch(() => {
        if (!stop.signal.aborted) setFailed(true);
      });
    return () => stop.abort();
  }, []);

  const basketProducts = useMemo(
    () =>
      (catalogue?.products ?? []).map((p) => ({
        slug: p.slug,
        name: p.name,
        pricePence: p.pricePence,
        max: maxQuantity(p),
        image: p.images[0]!,
      })),
    [catalogue],
  );

  if (!catalogue) {
    return (
      <main id="main" tabIndex={-1} className="loading">
        <p role="status">
          {failed ? (
            'The shop did not load. Please try the page again.'
          ) : (
            <>
              <span className="loading__spinner" aria-hidden="true" />
              <span className="visually-hidden">Loading the shop</span>
            </>
          )}
        </p>
      </main>
    );
  }

  const links: NavLink[] = [
    ...catalogue.categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
    { href: '/about', label: 'Our story' },
  ];
  return (
    <CatalogueContext value={catalogue}>
      <BasketProvider products={basketProducts}>
        <Header links={links} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer links={links} />
        <BasketDrawer />
      </BasketProvider>
    </CatalogueContext>
  );
}
