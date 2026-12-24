import { env } from '@/lib/env';
import { Icon } from './Icon';

const stores = [
  { label: 'Open the slow version', url: env.beforeUrl, picture: '/stores/slow.webp' },
  { label: 'Open the fast version', url: env.afterUrl, picture: '/stores/fast.webp' },
];

/** Both shops, fully loaded, to show that they look the same. */
export function StoreLinks() {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {stores.map((s) => (
        <li key={s.url}>
          <a
            href={s.url}
            target="_blank"
            rel="noopener"
            className="grid border border-ink hover:bg-improve-tint"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
            <img
              src={s.picture}
              alt=""
              width={780}
              height={1000}
              loading="lazy"
              className="h-auto w-full border-b border-ink"
            />
            <span className="flex min-h-tap items-center justify-between gap-3 p-4 text-md font-medium underline decoration-1 underline-offset-[0.2em]">
              {s.label}
              <Icon name="external-link" size={20} className="shrink-0" />
            </span>
            <span className="px-4 pb-4 font-mono text-sm break-all">{new URL(s.url).host}</span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
