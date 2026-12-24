import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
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

// The usual snippet from an A/B testing tool: hide the page until the tool has run, but show it
// after 1.5 seconds whatever happens. SLOW_PATTERNS.md S3.
const antiFlicker = `(function (h) {
  h.classList.add('ab-hide');
  setTimeout(function () { h.classList.remove('ab-hide'); }, 1500);
})(document.documentElement);`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The snippet changes the class on <html> before React starts.
    <html lang="en-GB" suppressHydrationWarning>
      {/* eslint-disable @next/next/no-sync-scripts, @next/next/no-css-tags -- slow on purpose, see SLOW_PATTERNS.md */}
      <head>
        <link rel="stylesheet" href="/theme/fonts.css" />
        <link rel="stylesheet" href="/theme/legacy-theme.css" />
        <link rel="stylesheet" href="/vendor/animate/animate.min.css" />
        <link rel="stylesheet" href="/vendor/lucide/lucide.css" />
        <link rel="stylesheet" href="/vendor/slick/slick.css" />
        <link rel="stylesheet" href="/vendor/slick/slick-theme.css" />
        <script src="/vendor/jquery/jquery-3.7.1.min.js" />
        <script src="/vendor/slick/slick.min.js" />
        <style>{'.ab-hide { opacity: 0 !important; }'}</style>
        <script dangerouslySetInnerHTML={{ __html: antiFlicker }} />
        <script src={`${env.vendorOrigin}/ab.js`} />
        <script src={`${env.vendorOrigin}/analytics.js`} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <script src={`${env.vendorOrigin}/chat.js`} data-theme="pine" />
      </body>
    </html>
  );
}
