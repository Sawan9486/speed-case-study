'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  addItem,
  itemCount,
  parseBasket,
  setQuantity,
  subtotalPence,
  toLines,
  type BasketItem,
  type BasketLine,
  type BasketProduct,
} from '@/lib/basket';

const KEY = 'rowe-lind-basket';
const CHANGED = 'rowe-lind-basket-changed';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange); // other tabs
  window.addEventListener(CHANGED, onChange); // this tab
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

// If storage is blocked (some private modes), the basket still works until the page closes.
let memory: string | null = null;

function read(): string | null {
  try {
    return window.localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function write(items: BasketItem[]) {
  memory = JSON.stringify(items);
  try {
    window.localStorage.setItem(KEY, memory);
  } catch {
    // Kept in memory only.
  }
  window.dispatchEvent(new Event(CHANGED));
}

type Basket = {
  lines: BasketLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (slug: string, quantity: number) => void;
  setLine: (slug: string, quantity: number) => void;
};

const BasketContext = createContext<Basket | null>(null);

export function useBasket(): Basket {
  const basket = useContext(BasketContext);
  if (!basket) throw new Error('useBasket needs a BasketProvider above it');
  return basket;
}

export function BasketProvider({
  products,
  children,
}: {
  products: BasketProduct[];
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const lines = useMemo(() => toLines(parseBasket(raw), products), [raw, products]);

  const change = useCallback(
    (slug: string, update: (items: BasketItem[], max: number) => BasketItem[]) => {
      const product = products.find((p) => p.slug === slug);
      if (product) write(update(parseBasket(read()), product.max));
    },
    [products],
  );

  const basket = useMemo<Basket>(
    () => ({
      lines,
      count: itemCount(lines),
      subtotal: subtotalPence(lines),
      open,
      setOpen,
      add: (slug, quantity) => change(slug, (items, max) => addItem(items, slug, quantity, max)),
      setLine: (slug, quantity) =>
        change(slug, (items, max) => setQuantity(items, slug, quantity, max)),
    }),
    [lines, open, change],
  );

  return <BasketContext value={basket}>{children}</BasketContext>;
}
