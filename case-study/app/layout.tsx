import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { fontVariables } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Speed case study: Rowe & Lind demo store', template: '%s · Speed case study' },
  description:
    'A measured before/after website speed case study. Eleven fixes, each in its own commit, each measured with Lighthouse.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={fontVariables}>
      <body className="font-sans">
        <a
          href="#main"
          className="absolute top-2 left-4 z-10 -translate-y-[200%] bg-ink px-4 py-2 text-paper focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
