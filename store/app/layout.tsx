import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { ChatButton } from '@/components/ChatButton';
import { IconSprite } from '@/components/Icon';
import { env } from '@/lib/env';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/components.css';
import '../styles/pages.css';

export const metadata: Metadata = {
  title: { default: 'Rowe & Lind', template: '%s · Rowe & Lind' },
  description:
    'Furniture, lighting, wool and tableware from a mill in Ancoats, Manchester. A fictional demo store for a website speed case study.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      {/* eslint-disable @next/next/no-sync-scripts, @next/next/no-css-tags -- slow on purpose, see SLOW_PATTERNS.md */}
      <head>
        <link
          rel="preload"
          href="/fonts/zilla-slab-600.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href="/theme/legacy-theme.css" />
        <link rel="stylesheet" href="/vendor/animate/animate.min.css" />
        <link rel="stylesheet" href="/vendor/slick/slick.css" />
        <link rel="stylesheet" href="/vendor/slick/slick-theme.css" />
        <script src="/vendor/jquery/jquery-3.7.1.min.js" />
        <script src="/vendor/slick/slick.min.js" />
      </head>
      <body>
        <IconSprite />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <ChatButton />
        {/* After the page has loaded and the browser has nothing better to do. */}
        <Script src={`${env.vendorOrigin}/analytics.js`} strategy="lazyOnload" />
      </body>
    </html>
  );
}
