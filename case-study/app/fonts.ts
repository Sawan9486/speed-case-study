import localFont from 'next/font/local';

// Self-hosted Fira (Mozilla, SIL OFL 1.1), Latin subset, WOFF2, from @fontsource
// (scripts/copy-fonts.mjs). The fallback faces in globals.css are Arial at the width of each
// font, measured over this site's own text, so the page does not jump when a font arrives.
// (next/font guesses that width, and is far off for the condensed fonts.)
// The three fonts at the top of every page are preloaded (DESIGN.md A.4).

export const firaSans = localFont({
  src: [
    { path: './fonts/fira-sans-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/fira-sans-400-italic.woff2', weight: '400', style: 'italic' },
    // 500 is the Mozilla Fira 4.202 build, subset and renamed by scripts/subset-label-font.py,
    // because the Fontsource build has no small caps for the labels.
    { path: './fonts/label-sans-rl-500.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-fira-sans',
  display: 'swap',
  preload: true,
  adjustFontFallback: false,
  fallback: ['Fira Sans Fallback'],
});

export const firaCond300 = localFont({
  src: './fonts/fira-sans-extra-condensed-300-normal.woff2',
  weight: '300',
  variable: '--font-fira-cond-300',
  display: 'swap',
  preload: true,
  adjustFontFallback: false,
  fallback: ['Fira Numbers Fallback'],
});

export const firaCond500 = localFont({
  src: './fonts/fira-sans-extra-condensed-500-normal.woff2',
  weight: '500',
  variable: '--font-fira-cond-500',
  display: 'swap',
  preload: true,
  adjustFontFallback: false,
  fallback: ['Fira Headings Fallback'],
});

export const firaMono = localFont({
  src: './fonts/fira-mono-400-normal.woff2',
  weight: '400',
  variable: '--font-fira-mono',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
});

export const fontVariables = [firaSans, firaCond300, firaCond500, firaMono]
  .map((f) => f.variable)
  .join(' ');
