import type { ReactNode } from 'react';
import { catalogue } from '@/content/catalogue';
import { maxQuantity } from '@/lib/basket';
import { BasketDrawer } from './BasketDrawer';
import { BasketProvider } from './BasketProvider';
import { DemoBar } from './DemoBar';
import { Footer } from './Footer';
import { Header, type NavLink } from './Header';

const links: NavLink[] = [
  ...catalogue.categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
  { href: '/about', label: 'Our story' },
];

const basketProducts = catalogue.products.map((p) => ({
  slug: p.slug,
  name: p.name,
  pricePence: p.pricePence,
  max: maxQuantity(p),
  image: p.images[0]!,
}));

/** Everything around a shop page: demo bar, header, footer and the basket drawer. */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <BasketProvider products={basketProducts}>
      <DemoBar />
      <Header links={links} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer links={links} />
      <BasketDrawer />
    </BasketProvider>
  );
}
