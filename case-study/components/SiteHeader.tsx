import Link from 'next/link';

const links = [
  { href: '/', label: 'Report' },
  { href: '/fixes', label: 'The fixes' },
  { href: '/method', label: 'Method' },
];

export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className="border-b-2 border-ink">
      <nav
        aria-label="Pages"
        className="mx-auto flex max-w-page flex-wrap items-center gap-x-5 px-4 md:px-6"
      >
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            prefetch={false}
            aria-current={current === l.href ? 'page' : undefined}
            className="inline-flex min-h-tap items-center underline-offset-[0.3em] hover:underline aria-[current]:font-medium aria-[current]:text-improve aria-[current]:underline aria-[current]:decoration-2"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
