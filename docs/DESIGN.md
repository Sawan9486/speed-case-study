# Design

Two products, two art directions:

1. **The case-study site**: a lab report or engineering test sheet.
2. **The demo store (Rowe & Lind)**: warm Scandinavian-meets-mill-town homeware.

The store has a third rule on top of its art direction: **the `before` and `after` versions must look the same.** Only speed may differ. Section B.10 explains how.

---

# Part A: The case-study site

## A.1 Mood in words

A test certificate from a materials lab. Measured, dry, exact. White, ink-black, hairline rules, numbers set large, one strong green. It should feel like it was produced by someone who expects to be checked. One colour, green ink, marks improvements, the way a tester circles a pass. Nothing decorative that does not carry information.

Words: measured, plain, ruled, legible, checkable, unhurried.

## A.2 References (described, not copied)

- **Lab test certificates and calibration sheets**: a title block with test ID, date, tester, conditions; results in a ruled table; units always stated.
- **Car magazine road-test data panels**: 0–60 times and braking distances in large condensed numerals with small labels underneath.
- **Engineering change notices**: "was / is" columns, a change number, a reason line. This is the model for each fix section.
- **Swiss railway timetables**: dense tabular figures, strong hierarchy through weight and rules rather than colour.
- **Film contact sheets**: frames in a row with frame numbers. This is the model for the filmstrip.

## A.3 Palette

White page, near-black green ink and one strong green.

| Token | Hex | Use |
| --- | --- | --- |
| `--paper` | `#FFFFFF` | Page background |
| `--sheet` | `#F1FAF5` | Title block, filmstrip band, code excerpts, footer |
| `--ink` | `#10211A` | Body text, headings, numbers (16.7:1 on paper) |
| `--ink-muted` | `#46584F` | Labels, captions, "before" values (7.6:1) |
| `--rule` | `#C9DAD1` | Hairline table rules and grid lines (decorative) |
| `--rule-strong` | `#74877D` | Section rules, input borders (3.8:1, non-text) |
| `--grid` | `#DFF0E7` | Faint background measurement grid on the title block only |
| `--improve` | `#007A43` | The one highlight: the headline panel, improved numbers, the call to action, focus ring (5.4:1 on paper, and white on it the same) |
| `--improve-tint` | `#CFF7DF` | Background of an improved table cell (improve text on it: 4.7:1) |
| `--regress` | `#B3261E` | A number that got worse, and the sample-numbers notice (6.5:1) |
| `--warn` | `#8A5200` | "Within noise" and caveats (6.4:1) |
| `--before-frame` | `#C9D2CD` | Filmstrip frame border for the before row |

Rules: no gradients, no tints other than `--improve-tint`, no second accent. The headline panel is solid `--improve` only when both numbers got better. The "before" store is never shown in red; red means "got worse". If a metric regresses, it shows red honestly.

## A.4 Typography

One superfamily, used deliberately: **Fira Sans** (Mozilla, SIL Open Font License; from Google Fonts or the official `mozilla/Fira` release). It has true small caps, tabular lining figures and condensed widths, which a test sheet needs.

| Role | Font | Weights | Notes |
| --- | --- | --- | --- |
| Display and big numbers | Fira Sans Extra Condensed | 300, 500 | 300 for measured values at 64–96 px; 500 for page titles |
| Text | Fira Sans | 400, 400 italic, 500 | Body, tables, captions |
| Labels | Fira Sans with `font-variant-caps: all-small-caps` | 500 | Field labels in the title block and table headers only, `letter-spacing: 0.04em` |
| Code and SHAs | Fira Mono | 400 | Diff excerpts, commit hashes |

Self-host WOFF2, Latin subset, 5 files at most. Practise what the case study preaches: preload the families seen at the top of every page (Fira Sans, Extra Condensed 300 and 500), `font-display: swap`, and a `size-adjust` fallback measured over the site's own text. With only the 300 preloaded and next/font's own guess for the fallback, the page jumped when the fonts arrived. Check on the styleguide that small caps render as true small caps; if the served file lacks the `smcp`/`c2sc` features, self-host the full Fira release instead.

Numbers: `font-variant-numeric: tabular-nums lining-nums` everywhere a number appears. Units set at 60% size, `--ink-muted`, with a thin space: `1.7 s`, `742 KB`.

Type scale (px, rem at 16): 

| Step | Size / line height | Use |
| --- | --- | --- |
| `--t-xs` | 12 / 16 | Frame numbers, footnotes |
| `--t-sm` | 14 / 20 | Labels, captions, table body on mobile |
| `--t-base` | 17 / 26 | Body (Fira Sans runs small; 17 reads like 16) |
| `--t-md` | 20 / 28 | Fix section headings, lead paragraph |
| `--t-lg` | 28 / 32 | Page section headings |
| `--t-xl` | 44 / 48 | Page title (Extra Condensed 500) |
| `--t-num` | 72 / 72 | Headline measured values (Extra Condensed 300) |
| `--t-num-xl` | 112 / 104 | One number per page at most, desktop only |

Section headings are sentence case. Small caps only for labels, never for section headings.

## A.5 Spacing, radius, shadow

- Spacing scale (4 px base): `4, 8, 12, 16, 24, 32, 48, 64, 96`. Tokens `--s-1` to `--s-9`.
- Grid: 12 columns, 24 px gutters, max width 1200 px, 16 px page margin on mobile, 32 px from 768 px.
- Radius: `--r-0: 0` for tables, title block, filmstrip frames; `--r-1: 2px` for buttons and inputs. Nothing rounder. A test sheet has square corners.
- Shadow: none. Depth comes from rules.
- Rules: `1px solid var(--rule)` hairline; `2px solid var(--ink)` under the title block and above the footer.

## A.6 Component inventory

| Component | States | Notes |
| --- | --- | --- |
| Title block | default | Ruled grid of label/value cells: test ID `RL-01`, date, tester, Lighthouse/Chrome versions, device, network, runs, SHAs (linked) |
| Measured value | default, improved, regressed, within-noise | Big number + unit + small-caps label; improved shows green value and "−7.9 s" delta with a down arrow |
| Before/after pair | default | Before value muted with a thin strike-free rule, arrow, after value in ink or green |
| Metric table | default, row hover, sorted column | Columns: metric, gloss, before, after, change; improved change cell uses `--improve-tint` |
| Delta badge | improved, regressed, noise | Text plus arrow icon, never colour alone |
| Filmstrip | loading (frame-shaped skeletons), loaded, error ("Frames could not load. The raw report is here.") | Two rows, ruler in seconds, LCP marker as a vertical ink line with label |
| Step-down chart | default | Horizontal bars in inline SVG, one per commit, name and value written beside each bar. Slow store ink, last fix green, the rest grey. No hover or focus state, because every value is already visible |
| Fix section | default, deep-linked (`:target` gets a 2px left rule in green) | Layout of an engineering change notice: change number, "was / is", reason, diff excerpt, commit link, measured change |
| Code excerpt | default | Fira Mono on `--sheet`, `+`/`−` lines marked with text symbols and colour, horizontal scroll on mobile |
| Button | default, hover, pressed, focus, disabled | Ink border 1px, square-ish, text in Fira Sans 500; primary is ink fill with paper text |
| Link | default, hover (underline thickens), visited, focus | Underlined always in body |
| Store link card | default, hover, focus | "Open the slow version" / "Open the fast version", the address shown in mono, external icon |
| Footnote | default | Numbered, linked back |
| 404 | default | "Test RL-404: page not found" in a title block, links home |

Focus ring everywhere: `outline: 2px solid var(--improve); outline-offset: 2px`.

## A.7 Page-by-page layout

**`/` Report.** Not a centred hero. Top: the title block runs full width as a ruled grid (two rows of cells). Below it, an asymmetric split: left 7 columns hold the page title and the one-sentence summary; right 5 columns hold two measured values stacked (LCP, score) as before → after. Then the honest note in a ruled box, set in italic text. Then the metric table, full container width, dense (row height 40 px). Then the filmstrip breaks the grid and runs full bleed with horizontal scroll on mobile. Then the fix log: a numbered list as a two-column table (fix name, score change, LCP change). Then the two store link cards side by side. Then "How I'd approach your site" as a numbered procedure in a narrow 7-column measure.

**`/fixes`.** One section per fix, with its own link. Engineering change notice layout: a narrow left column (3 cols) with the change number `C04`, the commit SHA and the pattern ID `S2`; the main column (8 cols) with problem, where you see it, change, code excerpt, and a small "was / is" table of the metrics that moved.

**`/method`.** Dense reference page: definition list for test conditions, a table of tool versions, a numbered "limits of this method" list, and download links to raw data. Two-column on desktop (labels left in small caps, values right), one column on mobile.

**"How I'd approach your site"**, the last section of `/`. A procedure sheet: five steps as a numbered table with "what I do" and "what you get" columns. One call-to-action button at the end. No illustrations.

**`/styleguide`.** Every token as a swatch row with hex and contrast ratio, the type scale as a specimen, every component in every state.

**404.** A title block reading test RL-404, result "not found", and two links.

Mobile (375): title block collapses to a 2-column grid of cells; measured values go full width; metric table drops the gloss column into a second line under each metric name; filmstrip scrolls sideways with frame numbers kept visible.

## A.8 Imagery and diagrams

- No photos on the case study except the store screenshots and filmstrip frames, which are evidence.
- Filmstrip frames come from one recorded load of the home page with real slow 4G and a 4x slower processor (`measure/filmstrip.ts`), at 0.5 s steps. Shown at real aspect ratio with a 1 px frame and a frame number below.
- Two store screenshots (before and after, fully loaded, 390 px) side by side to show they look the same.
- The step-down chart is hand-written inline SVG generated at build time. No chart library.
- One small diagram on `/method`: the measurement pipeline (build → serve → Lighthouse × 5 → median → JSON → site), drawn as a ruled flow in SVG using only ink and rules.

## A.9 Icons

Lucide, 1.5 px stroke, 16 px in text and 20 px in buttons, inlined as SVG (no icon font, no runtime icon library). Used: `arrow-down`, `arrow-up`, `minus`, `external-link`, `git-commit-horizontal`, `download`, `play`, `circle-alert`. That is the whole list.

## A.10 Motion

Almost none. Allowed: a 150 ms ease-out underline thickening on link hover; the filmstrip's selected frame border on keyboard focus. No count-up animations on the numbers: a lab report states values; it does not perform them.

## A.11 Accessibility

- All text contrast checked (table in A.3). Large numbers use ink or `--improve`, never muted.
- Delta direction shown by sign, arrow and word ("faster", "smaller"), not by colour alone.
- Metric table is a real `<table>` with `<caption>`, `scope` on headers, units in header cells.
- Filmstrip frames have alt text such as "Before, 3.0 s: blank white page" written from what the frame shows.
- Skip link, visible focus.

## A.12 Clichés to avoid

| Risk | Why it is likely here | How to avoid |
| --- | --- | --- |
| Big gradient hero with "10x faster" | Speed case studies love this | No hero. The title block and measured values are the top of the page. Numbers come from data only. |
| Gauge or speedometer dials | The default "performance" visual | Banned. Use numbers and the filmstrip. |
| Count-up number animations | Feels exciting, adds nothing | Banned. Static values. |
| Neon green on black "terminal" look | "Dev" aesthetic | Light paper, green as ink only. |
| Traffic-light colours everywhere (Lighthouse red/orange/green) | Copying Lighthouse's UI | One highlight colour. Lighthouse thresholds as text labels ("good", "needs improvement", "poor"). |
| Three feature cards "Images / Fonts / Scripts" with icons | Easy summary layout | The fix log is a table; fixes are change notices. |
| Small caps everywhere | The art direction asks for small-caps labels | Only on title block and table header labels. |
| Inflated or cherry-picked numbers | Temptation to show the best run | Median only, raw data linked, noise threshold, regressions shown in red |

## A.13 Styleguide contents (`case-study/app/styleguide`)

1. Palette swatches with token name, hex, use, and contrast against `--paper`.
2. Type specimen of every step, including small-caps labels and tabular numerals in a column of mixed values.
3. Spacing scale as ruled bars.
4. Title block, measured value (all four states), before/after pair.
5. Metric table with an improved, a regressed and a within-noise row.
6. Filmstrip with sample frames, its skeleton and its error state.
7. Fix section sample, code excerpt, delta badges, buttons in all states, links, store link cards, footnote.

---

# Part B: The demo store (Rowe & Lind)

## B.1 Mood in words

A bright, confident independent furniture and homeware shop in a converted cotton mill in Ancoats, Manchester. Founded by a Lancashire textile designer and a Swedish furniture maker. Lots of clean white space, with strong colour in a few places: tomato red on the things you press, a pine-green band, a flash of yellow. It has the calm of a Scandinavian showroom and the cheek of a hand-painted shop sign. Prices are clear. Copy is warm, dry, a bit northern.

Words: bright, confident, plain-spoken, crafted, light, cheerful.

## B.2 References (described, not copied)

- **Painted signs on Manchester mill walls**: large slab-serif lettering in flat colour. Source of the display type and the "sign" treatment of the hero text.
- **Scandinavian furniture catalogues from the 1960s**: lots of white space around one object, one or two flat bright colours per page, plain sans text, dimension lines next to products.
- **Textile mill pattern books**: swatches pinned in rows with handwritten-style numbers (we use the text face, not a script font) as labels for material filters.
- **Museum object labels**: name, material, maker, dimensions in a tidy block. Model for the product details table.
- **Printed workshop stamps**: a deep pine green used sparingly for one stamp-like badge.

## B.3 Palette

| Token | Hex | Use |
| --- | --- | --- |
| `--page` | `#FFFFFF` | Page background, cards, product info panel, inputs. White leads. |
| `--blush` | `#FFE9E2` | Alternate section background (one per page at most), photo placeholders |
| `--butter` | `#FFF1C2` | Filter chips, basket drawer header, the "made to order" row |
| `--ink` | `#1C2B2A` | Text and headings (14.7:1 on page), selected chip |
| `--ink-muted` | `#4D5F5D` | Secondary text, captions, dimensions, input borders (6.8:1) |
| `--rule` | `#D3DCDA` | Dividers, card borders, disabled fills (decorative) |
| `--primary` | `#C8321A` | Tomato. Primary: buttons, links, price on sale (5.3:1 on page, and page on primary the same) |
| `--primary-dark` | `#9F2411` | Button and link hover, pressed (7.7:1) |
| `--pine` | `#0B5A52` | Accent, sparingly: the maker stamp, focus ring, the one dark band (8.1:1) |
| `--sun` | `#FFC531` | Small highlights: the logo's underline, dimension lines, details on pine (5.1:1 on pine). Never text on a light background (1.6:1 on page) |
| `--success` | `#1C7A3C` | "In stock", "Added to basket" (5.4:1) |
| `--warning` | `#8A5200` | "Only 2 left", "Made to order: 6 weeks" (6.4:1) |
| `--error` | `#A3123A` | Form errors, "Sold out" (7.8:1). Error and primary are both red, so errors and "Sold out" always carry an icon or text |

White should lead: most sections sit on `--page`, and no page tints every section.

Dark sections: one per page at most, `--pine` background with `--page` text (8.1:1) and `--sun` for small details (5.1:1). On pine the focus ring is `--sun`, because the pine ring would not show.

## B.4 Typography

| Role | Font | Weights | Source |
| --- | --- | --- | --- |
| Display | **Zilla Slab** | 600 (plus 600 italic for one pull quote) | Google Fonts, SIL OFL |
| Text | **Albert Sans** | 400, 500, 600 (variable file) | Google Fonts, SIL OFL. Designed with Scandinavian modernism in mind |

Why: the slab serif carries the painted mill-sign feeling; Albert Sans is plain and Nordic. Together they are the shop's two founders.

Type scale (px):

| Step | Size / line height | Use |
| --- | --- | --- |
| `--t-xs` | 12 / 16 | Dimensions, photo credits |
| `--t-sm` | 14 / 20 | Captions, filter chips, demo bar |
| `--t-base` | 16 / 24 | Body |
| `--t-md` | 20 / 28 | Product names in grids, lead text |
| `--t-lg` | 28 / 34 | Section headings (Zilla Slab 600) |
| `--t-xl` | 40 / 44 (36 / 40 below 360 px) | Page titles |
| `--t-2xl` | 64 / 64 | Home hero sign text, desktop only (40 on mobile) |

Prices: Albert Sans 500, tabular numerals, `£695`, no decimals unless pence exist (`£38.50`).

## B.5 Spacing, radius, shadow

- Spacing: same 4 px base scale as the case study: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128`.
- Grid: 12 columns, 24 px gutter, max width 1320 px; product grid 4 columns desktop, 2 tablet, 2 mobile (dense).
- Radius: `--r-sm: 4px` (buttons, inputs, chips), `--r-md: 8px` (cards, drawer). Photos square-cornered.
- Shadow: `--shadow-1: 0 1px 2px rgb(28 43 42 / 0.08)` on cards on hover; `--shadow-2: 0 8px 24px rgb(28 43 42 / 0.16)` for the basket drawer only. Two levels in total.

## B.6 Component inventory

| Component | States |
| --- | --- |
| Demo bar | default (text differs by branch only) |
| Header (logo, nav, basket button with count) | default, scrolled (no shrink animation), mobile menu open |
| Hero sign | default (photo + slab text block placed off-centre like a painted sign) |
| Carousel ("New in the mill") | default, prev/next hover, focus, at-start, at-end |
| Product card | default, hover (second photo), focus, sold out, made to order |
| Category tile | default, hover, focus |
| Filter chips | default, hover, selected, focus, disabled (no products) |
| Sort select | native select styled |
| Product gallery | main image, thumbnail default/hover/selected/focus |
| Add to basket button | default, hover, pressed, loading, added (2 s confirmation), sold out (disabled) |
| Quantity stepper | default, min reached, max reached |
| Basket drawer | closed, open, empty ("Your basket is empty. The throws are a good place to start."), with items |
| Details table | default (museum label style) |
| Maker stamp badge | Lancashire, Småland, Manchester |
| Chat launcher | default, hover, focus, open (widget panel) |
| Toast | none: the button's "Added to basket" state and a screen-reader message do this job |
| Skeletons | product card, product page (shaped like the content) |
| Footer | default; newsletter field shows "Sign-up is switched off in this demo" |
| 404 | "This one's not on the shop floor." with links to the 4 categories |

## B.7 Page-by-page layout

**Home.** Full-bleed hero photo (mill interior with furniture); the shop's line set in Zilla Slab on a white (`--page`) block that sits bottom-left over the photo, overlapping the photo edge by 48 px, like a sign on a wall. Below: "New in the mill" carousel of 8 products in a 4-up row with arrow buttons. Then a split section: left a tall photo of a workbench, right the two-founder story in three short paragraphs and a link to About. Then category tiles in an uneven grid (one large tile spanning 2 rows, three smaller). Then a dark `--pine` band with one line from Henrik, the furniture maker, set large in Zilla Slab italic (from DEMO_DATA). No customer reviews, no stars, no headshots. Then "Visit the shop" as a ruled two-column block: address, opening hours table, a simple hand-drawn SVG map of the mill yard in palette colours. Footer.

**Category (`/shop/living`).** Page title left, category intro paragraph right (asymmetric 5/7 split). Filter chips row and sort select. Dense 4-column product grid, 24 products max, no pagination. A full-width "Made to order" note after the first row breaks the grid once (each category has 5 products, so there are only two rows). The category photo fills the rest of the last row.

**Product.** Gallery left (7 cols: large image + thumbnail strip, standing beside the image from 1024 px), info right (5 cols, sticky on desktop): name, price, maker stamp, short description, material select (if any), quantity, add to basket, delivery line. Below, a museum-label details table (material, dimensions with a `--sun` dimension-line drawing, weight, care, maker) next to a long description. Then "You might also like" in 4 cards.

**About.** Long-form editorial: a wide photo of the mill, then a single readable column (65 characters) with the story, interrupted by a 2-photo pair and a short timeline (1898 mill built, 2019 the shop opens, 2024 the workshop moves upstairs), set as a ruled list, not a fancy vertical timeline.

**Basket drawer.** Slides from the right, 400 px wide on desktop, full screen on mobile. Line items with thumbnail, name, price, stepper, remove. Subtotal. A disabled checkout button with the text "Checkout is switched off in this demo store."

**404.** Photo of an empty corner of the shop floor, the line from B.6, and the 4 category links.

Mobile (375): hero text block goes below the photo, not over it; carousel becomes a swipeable scroll-snap row showing 1.3 cards; product page stacks gallery, then info, with a sticky "Add to basket" bar at the bottom; filter chips scroll sideways.

## B.8 Imagery

- Real photos from Unsplash (29): furniture, lighting, wool textiles, stoneware, mill interiors, brick. Bright natural light, white or light walls where possible, no heavy filters. Search terms: "oak lounge chair", "wool throw", "brick loft interior", "stoneware mugs", "pendant lamp", "mill building Manchester". No people's faces needed; hands at a workbench are fine.
- Every photo recorded in `store/content/photo-credits.json`: file, photographer, source URL, licence, real pixel size and bytes, any edit, and which product or page uses it. The case-study page lists the photographers.
- The shop's source photos are 2400 px on the long side, JPEG quality 88, all made by that one rule: what a shop gets when it uploads a photographer's web export as it is. `before` serves these files; `after` makes its AVIF and WebP sizes from the same ones. This is what keeps the two visually identical.
- Product photo crops: 4:5 for cards, 1:1 for thumbnails, 3:2 for wide shots. Set with `object-fit: cover` and a defined focal point. The second photo of each product is a closer crop of the same file.
- Product copy follows the photo: if a photo shows a four-legged pine stool, that is what the shop sells. Parts out of view are not described as shown in the alt text.
- One custom SVG: the mill-yard map, drawn in `--ink`, `--rule`, `--pine`, with `--primary` for the shop marker.

## B.9 Icons

Lucide, 1.5 px stroke, 20 px. Icons used (12): `shopping-bag`, `menu`, `x`, `chevron-left`, `chevron-right`, `plus`, `minus`, `trash-2`, `message-circle`, `map-pin`, `truck`, `ruler`.

- `before`: shown through the full Lucide icon font (`lucide-static`), as slow sites do.
- `after`: the same 12 icons as an inline SVG sprite. Same glyph shapes and size, so they look the same.

## B.10 Making `before` and `after` look identical

| Area | Before | After | Why they match |
| --- | --- | --- | --- |
| Photos | Source JPEG scaled by CSS | AVIF/WebP at the right width from the same file | Same source, same crop via the same `object-fit`/`object-position` |
| Fonts | 13 files, all weights | 3 files, only the used weights | Pages only ever use the 4 weights kept; `font-display` changes only how text appears during load |
| Icons | Lucide icon font | Lucide SVG sprite | Same glyph outlines; size both at 20 px and check alignment on the styleguide |
| Carousel | Slick with custom CSS | CSS scroll-snap | Both styled to the same card width, gap and arrow buttons; no autoplay in either |
| Chat | Real simulated widget launcher | Facade button | Facade copies the launcher's size, colour, position and icon exactly |
| CSS | Legacy theme + animate.css + own CSS | Own CSS only | Legacy rules target classes the store does not use; own CSS loads last in `before` so it wins |
| Rendering | Client-side after fetch | Static HTML | Same components render the same markup |
| A/B test | Anti-flicker snippet swaps the hero headline | Variant chosen at build time | Both show variant B's headline once loaded |

The visual parity test enforces this.

## B.11 Motion

- Basket drawer: slide in 200 ms ease-out, backdrop fade 150 ms.
- "Added" confirmation on the button: label swap with 150 ms fade.
- Product card hover: second photo cross-fades in 200 ms.
- Carousel: native smooth scroll on button press.
- Nothing on scroll. `prefers-reduced-motion`: drawer appears without slide, no cross-fade, instant scroll.

## B.12 Accessibility

- Contrast table in B.3. Price text and buttons ≥ 4.5:1.
- Product images have descriptive alt text ("Oiled oak lounge chair with a grey wool seat pad"); decorative textures have empty alt.
- Carousel: a list with buttons labelled "Previous products" and "Next products", no autoplay, works with keyboard and swipe.
- Filter chips are toggle buttons with `aria-pressed`. Result count announced politely.
- Basket drawer is a dialog with focus trap and Escape to close.
- Tap targets 44 px minimum on mobile.
- Both branches must pass the accessibility checks. The `before` branch is slow, not inaccessible.

## B.13 Clichés to avoid

| Risk | Why it is likely here | How to avoid |
| --- | --- | --- |
| Generic "minimal Scandi" store that could be any shop | Beige + sans is the default for homeware | White with tomato, pine and sun instead of beige; the slab-serif mill-sign hero, maker stamps, museum-label details, Manchester address and opening hours |
| Fake reviews with stars and stock headshots | Stores usually have them | No customer reviews at all. The only quote is from a founder, attributed by name |
| "Elevate your space" copy | Homeware cliché | Voice from DEMO_DATA: plain, specific, a bit dry ("It's heavy. Two people to carry it upstairs.") |
| Pill buttons and rounded everything | Default shop UI | 4 px buttons, square photos |
| Before version accidentally ugly | Developer cuts corners on the slow branch | Build the design first, then add slow patterns; parity test |
| Three-up "Free delivery / Easy returns / Secure checkout" icon row | Every theme has it | Delivery and returns as one plain line under the add-to-basket button |
| Instagram grid of lifestyle photos in the footer | Theme habit, also a speed trap | Not included |

## B.14 Styleguide contents (`store/app/styleguide`)

1. Palette with hex, use and contrast.
2. Type specimen: Zilla Slab and Albert Sans at every step, price formatting, tabular numerals.
3. Spacing, radius and the two shadows.
4. Every component in B.6 in every state, including skeletons and the empty basket.
5. Icon row: all 12 icons at 20 px. In `before` they come from the icon font; in `after` from the sprite. Screenshot both to check they match.
6. Photo crops: one product shown at 4:5, 1:1 and 3:2.

The store styleguide is excluded from Lighthouse runs and from the parity test.
