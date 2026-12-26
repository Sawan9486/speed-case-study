/**
 * The words for each fix, from docs/DEMO_DATA.md section 5. Never a measured number: those come
 * from results/ only. Every line of an excerpt is in the commit's diff (a unit test checks it).
 */
export type Fix = {
  id: string;
  pattern: string;
  title: string;
  problem: string;
  seen: string;
  changes: string[];
  /** What the measurement says, in words. scripts/check-numbers.ts holds each one to the results. */
  effect: string;
  excerpt: { file: string; lines: { op: '+' | '-'; text: string }[] };
};

export const fixes: Fix[] = [
  {
    id: 'C1',
    pattern: 'S3',
    title: 'Stop hiding the page for an A/B test',
    problem:
      'An A/B testing snippet kept the whole page invisible until its own script had arrived. Visitors looked at a blank screen even when everything else was ready.',
    seen: 'Sites that test headlines or offers with a tool in the browser and its “anti-flicker” snippet',
    changes: [
      'Removed the snippet and the testing script',
      'Put the winning headline in the page when the site is built',
    ],
    effect:
      'It didn’t move the score or the main photo. In most runs the first text came about half a second earlier, but not in all of them, so it counts as noise. It is here because a slow testing service would keep the page blank for longer.',
    excerpt: {
      file: 'store/app/layout.tsx',
      lines: [
        { op: '-', text: "<style>{'.ab-hide { opacity: 0 !important; }'}</style>" },
        { op: '-', text: '<script dangerouslySetInnerHTML={{ __html: antiFlicker }} />' },
        { op: '-', text: '<script src={`${env.vendorOrigin}/ab.js`} />' },
      ],
    },
  },
  {
    id: 'C2',
    pattern: 'S1',
    title: 'Serve photos at the size they’re shown',
    problem:
      'Every photo was uploaded exactly as the photographer delivered it, 2,400 pixels long, and shrunk by the browser to fit a phone. The main photo was even told to wait until last.',
    seen: 'Almost every small-business site, especially after a photographer hands over a folder of photos',
    changes: [
      'Saved each photo in modern formats (AVIF and WebP) at up to five widths, so each screen gets one that fits',
      'The main photo now loads first',
      'Photos further down load as you scroll',
      'The second photo of a product, shown when the mouse is over it, is skipped on touch screens',
    ],
    effect:
      'The biggest step of all, for the score, the main photo and the amount of data. The page also stopped jumping, because the small photos arrive early enough. Only the Speed Index got slightly worse.',
    excerpt: {
      file: 'store/components/Photo.tsx',
      lines: [
        { op: '-', text: 'src={`/images/originals/${image.file}`}' },
        { op: '+', text: '<source type="image/avif" srcSet={avif} sizes={sizes} />' },
        { op: '+', text: '<source type="image/webp" srcSet={webp} sizes={sizes} />' },
        { op: '+', text: "loading={priority ? undefined : 'lazy'}" },
        { op: '+', text: "fetchPriority={priority ? 'high' : undefined}" },
      ],
    },
  },
  {
    id: 'C3',
    pattern: 'S6',
    title: 'Keep room for every photo',
    problem:
      'Photos had no width or height in the page. The text jumped down each time one of them arrived.',
    seen: 'Older themes and hand-written pages',
    changes: [
      'Every photo states its size, so the browser leaves the right space',
      'Removed the script that cropped each photo after it had loaded',
    ],
    effect:
      'It didn’t move the score here, because the home page had already stopped jumping with the fix before. It was for the other three pages: some of their runs still jumped, and after this fix none did.',
    excerpt: {
      file: 'store/components/Photo.tsx',
      lines: [
        { op: '-', text: 'const [sized, setSized] = useState(false);' },
        { op: '-', text: 'ref={watch}' },
        { op: '+', text: 'width={image.width}' },
        { op: '+', text: 'height={image.height}' },
      ],
    },
  },
  {
    id: 'C4',
    pattern: 'S2',
    title: 'Load three small font files',
    problem:
      'The site came with thirteen complete font files. Pages downloaded the five they use at full size, and hid all text until they arrived.',
    seen: 'Sites that copy a font provider’s “all styles” embed code',
    changes: [
      'Kept only the styles in use, with Latin letters only, in the compact WOFF2 format',
      'The heading font is fetched early',
      'Text shows straight away in a font the visitor already has, scaled to take the same room',
    ],
    effect:
      'Less to download. The main photo and the Speed Index were better in every run, but the runs differ too much to say by how much. The score looks a little better too, but that gain is within noise.',
    excerpt: {
      file: 'store/styles/base.css',
      lines: [
        { op: '+', text: "font-family: 'Zilla Slab';" },
        { op: '+', text: 'font-display: swap;' },
        { op: '+', text: "src: url('/fonts/zilla-slab-600.woff2') format('woff2');" },
        { op: '+', text: "font-family: 'Zilla Slab Fallback';" },
        { op: '+', text: 'size-adjust: 101.94%;' },
      ],
    },
  },
  {
    id: 'C5',
    pattern: 'S8',
    title: 'Replace the icon font with twelve drawings',
    problem:
      'A font with more than two thousand icons was downloaded to show twelve of them. Its stylesheet held up the page as well.',
    seen: 'Themes that include a full icon library',
    changes: [
      'The twelve icons are drawn in the page itself, once',
      'They keep the same line thickness, so they look the same',
    ],
    effect:
      'A clear gain. The main photo no longer waits for the icon font’s stylesheet, and there is much less to download.',
    excerpt: {
      file: 'store/components/Icon.tsx',
      lines: [
        { op: '-', text: '<i' },
        {
          op: '-',
          text: "className={['icon', `icon-${name}`, className].filter(Boolean).join(' ')}",
        },
        { op: '+', text: '<svg' },
        { op: '+', text: '<use href={`#icon-${name}`} />' },
      ],
    },
  },
  {
    id: 'C6',
    pattern: 'S3',
    title: 'Load analytics after the page',
    problem:
      'The analytics script had to arrive and run before the page could show anything. It comes from another company’s server, which the shop has no control over.',
    seen: 'Analytics or tag managers pasted into the page head',
    changes: [
      'It loads once the page is ready and the browser is idle',
      'The trade-off: a click in the very first moments is no longer counted',
    ],
    effect:
      'It didn’t move the score or the main photo. The page fills in slightly sooner. It is here because a slow analytics server could otherwise hold up the whole page.',
    excerpt: {
      file: 'store/app/layout.tsx',
      lines: [
        { op: '-', text: '<script src={`${env.vendorOrigin}/analytics.js`} />' },
        {
          op: '+',
          text: '<Script src={`${env.vendorOrigin}/analytics.js`} strategy="lazyOnload" />',
        },
      ],
    },
  },
  {
    id: 'C7',
    pattern: 'S3',
    title: 'Load the chat only when someone wants it',
    problem:
      'A complete chat widget loaded on every page view, for the few visitors who use it. The phone had to download and run it while people tried to read.',
    seen: 'Live chat, review and booking widgets',
    changes: [
      'A button with the same look stands in its place',
      'The real chat loads and opens when the button is clicked, or reached with the keyboard',
      'The trade-off: the first opening takes a moment longer',
    ],
    effect:
      'It didn’t move the score. The main photo came a little sooner in every run, but by how much is uncertain. There is a little less to download. It is here because visitors who never chat shouldn’t have to load a chat.',
    excerpt: {
      file: 'store/app/layout.tsx',
      lines: [
        { op: '-', text: '<script src={`${env.vendorOrigin}/chat.js`} data-theme="pine" />' },
        { op: '+', text: '<ChatButton />' },
      ],
    },
  },
  {
    id: 'C8',
    pattern: 'S4',
    title: 'Remove a carousel library from every page',
    problem:
      'jQuery and a carousel plugin loaded on every page, for one carousel on the home page. The page waited for both before it showed anything.',
    seen: 'Older themes and page builders',
    changes: [
      'The carousel uses the browser’s own scrolling and snapping, with a few lines of script for its two buttons',
      'Both libraries and their stylesheets are gone from every page',
    ],
    effect:
      'The first text appears sooner, but the score stayed the same. The page downloads more than before: the browser’s own carousel loads its photos with the page, and they weigh more than the scripts that went.',
    excerpt: {
      file: 'store/styles/pages.css',
      lines: [
        { op: '-', text: '.carousel .slick-list {' },
        { op: '+', text: 'overflow-x: auto;' },
        { op: '+', text: 'scroll-snap-type: x mandatory;' },
        { op: '+', text: 'scroll-snap-align: start;' },
      ],
    },
  },
  {
    id: 'C9',
    pattern: 'S5',
    title: 'Send the page as finished HTML',
    problem:
      'The site sent an empty page with a spinner. The browser then downloaded the whole catalogue and put the page together itself.',
    seen: 'Single-page apps built with React or Vue for content that rarely changes',
    changes: [
      'Pages are built once, ahead of time, and arrive ready to read',
      'Search engines and link previews see product names again',
      'Only the parts that react to a tap still need a script',
    ],
    effect:
      'The second big step. The main photo no longer waits for scripts, and the score reaches its maximum.',
    excerpt: {
      file: 'store/components/views/HomeView.tsx',
      lines: [
        { op: '-', text: "'use client';" },
        { op: '-', text: 'const catalogue = useCatalogue();' },
        { op: '+', text: "import { catalogue } from '@/content/catalogue';" },
      ],
    },
  },
  {
    id: 'C10',
    pattern: 'S9',
    title: 'Delete CSS nobody uses',
    problem:
      'The stylesheet of an old theme and a complete animation library held up the first paint. Not one of their rules was in use.',
    seen: 'Sites that changed themes without cleaning up',
    changes: [
      'Deleted the old theme’s stylesheet',
      'Deleted the animation library; what remains is the shop’s own stylesheet',
    ],
    effect:
      'It didn’t move the score or any of the times. There is a little less to download, and less old code to look after.',
    excerpt: {
      file: 'store/app/layout.tsx',
      lines: [
        { op: '-', text: '<link rel="stylesheet" href="/theme/legacy-theme.css" />' },
        { op: '-', text: '<link rel="stylesheet" href="/vendor/animate/animate.min.css" />' },
      ],
    },
  },
  {
    id: 'C11',
    pattern: 'S7',
    title: 'Let browsers keep files',
    problem:
      'Every file was marked “never store”. The browser downloaded everything again on every page and every visit.',
    seen: 'Misconfigured hosting, caching plugins or CDN rules',
    changes: [
      'Files with a version in their name are kept for a year; a changed file gets a new name',
      'Pages are checked for changes on each visit, and shown from the cache meanwhile',
      'This helps the second page and the second visit, not the first',
    ],
    effect:
      'It didn’t move the score, because Lighthouse tests a first visit. It is for people who come back: their second visit downloads almost nothing.',
    excerpt: {
      file: 'store/serve.json',
      lines: [
        { op: '-', text: '"value": "no-store"' },
        { op: '+', text: '"value": "public, max-age=31536000, immutable"' },
      ],
    },
  },
];
