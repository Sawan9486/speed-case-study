import localFont from 'next/font/local';

// Self-hosted Fira (Mozilla, SIL OFL 1.1), Latin subset, WOFF2, from @fontsource
// (scripts/copy-fonts.mjs). next/font adds a size-adjusted Arial fallback for each family,
// so swapping in the web font does not shift the layout.
// Only Extra Condensed 300, used by the headline numbers, is preloaded (DESIGN.md A.4).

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
  preload: false,
  adjustFontFallback: 'Arial',
});

export const firaCond300 = localFont({
  src: './fonts/fira-sans-extra-condensed-300-normal.woff2',
  weight: '300',
  variable: '--font-fira-cond-300',
  display: 'swap',
  preload: true,
  adjustFontFallback: 'Arial',
});

export const firaCond500 = localFont({
  src: './fonts/fira-sans-extra-condensed-500-normal.woff2',
  weight: '500',
  variable: '--font-fira-cond-500',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Arial',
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
