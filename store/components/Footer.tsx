import Link from 'next/link';
import { footer, shop } from '@/content/pages';
import { TextField } from './Field';
import type { NavLink } from './Header';

export function Footer({ links }: { links: NavLink[] }) {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <address>
          <span className="logo">Rowe &amp; Lind</span>
          <span>{shop.address}</span>
          <span className="num">{shop.phone}</span>
          <span>{shop.email}</span>
        </address>
        <nav aria-label="Footer">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <TextField
          label={footer.newsletter}
          type="email"
          placeholder="name@example.com"
          hint={footer.newsletterNote}
          disabled
        />
        <p className="footer__small">{footer.smallPrint}</p>
      </div>
    </footer>
  );
}
