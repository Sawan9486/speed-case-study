# Slow patterns

This store was built well first, then made slow with nine patterns that real small-business sites have. The two versions look and work the same once loaded.

**Rules we kept.** No artificial waits, no throttling, no loops that only burn time, no file made bigger than it was. Sizes below are the real files, uncompressed unless it says otherwise. Where a pattern turned out milder than planned, the milder version stays.

## S1. Photos straight from the photographer

- **What it is:** every photo is served as the photographer delivered it, far larger than any phone needs, and shrunk by the browser to fit. The hero also has `loading="lazy"` by mistake, so the most important photo waits instead of coming first. All other photos load at once, also those far down the page.
- **Why sites end up with it:** the photographer hands over a folder and somebody uploads it. The lazy hero comes from a plugin or a template that adds `lazy` to every image.
- **Real size:** 29 files, 16 MB. The hero is 885 KB (2400 × 1802 px), the category photos about 500 to 580 KB. The home page loads 15 photos, 8.5 MB in all.
- **The rule:** every photo is 2400 px on the long side, JPEG quality 88. That is an ordinary export for the web: right for a big screen, much too large for a phone. The rule was chosen once and is the same for all photos. No photo was enlarged.
- **Not the downloads themselves:** the files from Unsplash are up to 7600 px wide. With those, the home page came to 37 MB, which few real shops reach, so they were made smaller before the official measurement.
- **Fix:** C2.

## S2. Every font style, in full

- **What it is:** 13 font files are declared: all ten styles of Zilla Slab and three weights of Albert Sans, as complete TTF files. `font-display: block` hides text until its font arrives. The files are found late: page, then `theme/fonts.css`, then one stylesheet per family through `@import`, then the fonts.
- **Why sites end up with it:** somebody ticks "all styles" in a font kit or uploads the whole folder, and the theme's CSS imports it. Nobody notices, because it looks right.
- **Real size:** 13 files, 2.9 MB. A browser only downloads the ones a page uses. The home page uses five: two of Zilla Slab (270 and 278 KB) and three of Albert Sans (47 KB each), 689 KB in all. Category and product pages use three. We do not preload the other eight just to make the number worse.
- **Fix:** C4.

## S3. Third-party scripts that block the page

- **What it is:** three simulated scripts from another origin. A tiny A/B testing script with an anti-flicker snippet that hides the page until it has run (or 1.5 seconds have passed), an analytics script that runs before the page can show, and a chat widget on every page.
- **Why sites end up with it:** each tool's setup guide says "paste this in the head". Tools are added over years and rarely taken out.
- **Real size:** 1 KB, 79 KB, and 32 + 256 KB for the chat. The extra weight is old tags, unused themes and unused languages, listed in `third-party-sim/README.md`. No real vendor is involved.
- **Milder than real life:** many real testing and chat tools are larger. The chat button floats over the page, so it causes no layout shift.
- **Fixes:** C1 (A/B), C6 (analytics), C7 (chat).

## S4. A carousel library on every page

- **What it is:** jQuery 3.7.1 and Slick 1.8.1, unmodified, loaded in the head of every page. Only the home page has a carousel.
- **Why sites end up with it:** the theme loads its scripts everywhere, because that is one line of code. Slick has had no release since 2017 and is still in many themes.
- **Real size:** jQuery 88 KB, Slick 43 KB, its two stylesheets 5 KB.
- **Security:** the OSV database (checked 24 Dec 2026) lists nothing for these versions. jQuery's last advisories were fixed in 3.5.0. The risk with Slick is that nobody maintains it.
- **Kept working:** Slick hides cards outside the view from screen readers while their links can still be reached with Tab. The store undoes that, and brings a card into view when it gets focus. It never moves by itself.
- **Fix:** C8.

## S5. An empty page that builds itself in the browser

- **What it is:** the HTML has the demo bar and a spinner, nothing else. The browser downloads the scripts, then `data/catalogue.json` with the whole shop, and only then draws the page.
- **Why sites end up with it:** the shop was started as a single-page app, where this is the default, and the content turned out to be the same for everyone.
- **Real size:** the catalogue is 19 KB. The plan guessed 300 KB, but 20 products don't need more, and we did not fill it up. The cost here is the extra round trip after the scripts, not the size.
- **Also lost:** product pages arrive without their name in the title, so search engines and link previews see only "Rowe & Lind". The browser fills it in.
- **Fix:** C9.

## S6. No room kept for photos

- **What it is:** no photo has a width or height, so the page makes room only when a photo starts to arrive, and everything below jumps down.
- **Why sites end up with it:** older themes and hand-written pages leave the sizes out, and it looks fine on a fast office connection.
- **Real size:** the hero pushes the headline and all that follows down by the height of the photo. In 4 of 12 rough local runs that was a layout shift of 0.31 to 0.32 (0.1 is the limit for "good"). In the other 8 the photo was there before the page showed, and the shift was 0. A slow connection makes the jump far more likely than this test does.
- **One jump, not two:** the crop goes on in the same frame as the photo's size is known.
- **Fix:** C3.

## S7. Nothing may be cached

- **What it is:** `Cache-Control: no-store` on every response, so each visit and each page downloads the fonts, photos and scripts again.
- **Why sites end up with it:** a "disable cache" setting used while building the site and never switched back, or a host's default for one path applied to all.
- **Real size:** a header. It only costs time from the second page on.
- **Where:** `serve.json` on this machine, `vercel.json` live. A test checks that they say the same.
- **Fix:** C11.

## S8. A whole icon font for 12 icons

- **What it is:** the complete Lucide icon font and its stylesheet, unmodified from `lucide-static` 1.94.0, loaded to draw 12 icons.
- **Why sites end up with it:** themes include a full icon library so that any icon can be picked in the editor.
- **Real size:** stylesheet 125 KB, font 338 KB (WOFF2), 2,225 icons.
- **Look:** the font draws lines a little thicker than our own SVGs did (1.67 px against 1.25 px at 20 px). The SVG icons in the fast version must match the font.
- **Fix:** C5.

## S9. CSS nobody uses

- **What it is:** the stylesheet of an older theme and animate.css 4.1.1, both in the head of every page, both blocking the first paint, neither used. A test checks that no rule matches anything on any page.
- **Why sites end up with it:** a redesign adds the new styles and leaves the old ones, because nobody is sure what still needs them.
- **Real size:** `legacy-theme.css` 144 KB (8 KB when compressed, because old themes repeat themselves), `animate.min.css` 72 KB. The plan said 180 KB for the old theme; 30 templates in four colour schemes came to 144, and we did not pad it. With the icon font's 125 KB and Slick's 5 KB, about 346 KB of CSS is not the shop's own.
- **Order:** Next.js always puts the shop's own stylesheet first, so these load after it, not before as planned. All of them block the first paint either way.
- **Made up:** the old theme is ours, written by `scripts/gen-legacy-theme.mjs`. It copies the shape of a real one, not the code of any product.
- **Fix:** C10.
