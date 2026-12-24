'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState, type KeyboardEvent } from 'react';
import { useBasket } from './BasketProvider';
import { Icon } from './Icon';

export type NavLink = { href: string; label: string };

export function Header({ links }: { links: NavLink[] }) {
  const path = usePathname();
  const { count, setOpen } = useBasket();
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  function closeOnEscape(e: KeyboardEvent) {
    if (e.key !== 'Escape' || !menu) return;
    setMenu(false);
    menuButton.current?.focus();
  }

  return (
    <header className="header" onKeyDown={closeOnEscape}>
      <div className="container header__bar">
        <button
          ref={menuButton}
          type="button"
          className="icon-btn icon-btn--plain header__menu"
          aria-expanded={menu}
          aria-controls="site-nav"
          aria-label={menu ? 'Close menu' : 'Open menu'}
          onClick={() => setMenu(!menu)}
        >
          <Icon name={menu ? 'x' : 'menu'} />
        </button>
        <Link href="/" className="logo" onClick={() => setMenu(false)}>
          Rowe &amp; Lind
        </Link>
        <nav id="site-nav" className="nav" aria-label="Shop" data-open={menu}>
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={path === l.href ? 'page' : undefined}
                  onClick={() => setMenu(false)}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="header__basket" onClick={() => setOpen(true)}>
          <Icon name="shopping-bag" />
          <span className="header__basket-word">Basket</span>
          <span className="header__count num" data-empty={count === 0}>
            {count}
            <span className="visually-hidden">{count === 1 ? ' item' : ' items'}</span>
          </span>
        </button>
      </div>
    </header>
  );
}
