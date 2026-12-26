# Architecture

One repository, three small apps, one measuring toolkit. The results are committed as JSON, and the report site reads its numbers only from there. There is no database and no server code.

## 1. Versions and commits

```mermaid
gitGraph
  commit id: "slow store, tools" tag: "before-v1"
  commit id: "C1 A/B snippet"
  commit id: "C2 photos"
  commit id: "C3 dimensions"
  commit id: "C4 fonts"
  commit id: "C5 icons"
  commit id: "C6 analytics"
  commit id: "C7 chat"
  commit id: "C8 carousel"
  commit id: "C9 static pages"
  commit id: "C10 unused CSS"
  commit id: "C11 caching"
  commit id: "report site"
```

- `before` is the slow store, frozen at the tag `before-v1`.
- `after` is `before-v1` plus eleven commits, one for each fix. Every one of them builds and can be measured on its own.
- `main` goes on from `after` with the report site and the results.
- A commit that has been measured is never rewritten, so the links from the report to each change stay valid.
- The public history starts with the finished slow store. The steps that led there are not part of it.

## 2. Stack

| Layer | Choice | Reason |
| --- | --- | --- |
| Language | TypeScript, strict | |
| Store | Next.js, static export | It can build the page in the browser (slow version) and ahead of time (fast version), so that fix is a single commit |
| Store styling | Plain CSS with custom properties | The "unused CSS" fix needs CSS files a reader can see and compare |
| Store photos, fast | A `sharp` script: AVIF and WebP at up to five widths, one JPEG | A static export can't use the Next.js image optimiser, and a script makes the fix easy to read |
| Store carousel | jQuery and Slick (slow), CSS scroll snapping and a few lines of script (fast) | A common pattern on small shops, and what replaces it |
| Icons | `lucide-static` icon font (slow), SVG sprite (fast) | Same drawings, delivered differently |
| Fonts | Self-hosted Zilla Slab and Albert Sans | Controlled files make a fair comparison |
| Third-party simulator | Plain JavaScript files on their own origin | Realistic size and work, no real vendor |
| Report site | Next.js static export, Tailwind CSS with its own theme | It must be fast itself |
| Charts | SVG drawn when the site is built | No chart library |
| Measuring | Lighthouse CI, Lighthouse user flows, Puppeteer | Standard and repeatable |
| Checks | Zod, Vitest, Playwright, axe | |

## 3. Folders

```
store/                      Rowe & Lind, the shop
  app/, components/         pages and components
  content/                  catalogue, page copy, photo credits
  styles/                   tokens, base, components, pages
  public/images/originals/  the shop's source photos, the same in every version
  public/images/r/          the sizes made from them (from fix C2 on)
  scripts/                  photo sizes, icons, look-alike check
  SLOW_PATTERNS.md          what was made slow, and why real sites have it
  serve.json, vercel.json   cache headers, local and live (a test keeps them the same)
third-party-sim/            simulated chat, analytics and A/B testing scripts
measure/                    Lighthouse, taps, second visit, filmstrip, pattern check, summary,
                            and a search for words that must not be published
results/                    measured data, written only by measure/
case-study/                 the report site
```

## 4. Data

### 4.1 Catalogue

`store/content/schema.ts` describes categories, products and photos with Zod. Prices are whole pence. The slow version also writes the catalogue to `public/data/catalogue.json` and fetches it in the browser. Fix C9 removes that.

### 4.2 Results

`measure/schema.ts` describes the result files:

- `results/commits/<sha>.json`: one version. Every metric has its median, smallest and largest value and all runs. The file also names the computer, its speed during the test, the versions of Lighthouse, Chrome and Node, and the settings.
- `results/summary.json`: before, after, and the change made by each fix, with a mark for changes that are smaller than the difference between runs.
- `results/raw-reports.tar.zst`: every raw Lighthouse report, in one archive. One by one they would take 40 MB; together they take under 2 MB, with nothing left out. `pnpm measure:raw` calculates every Lighthouse number again from them and compares. To read them: `tar -xf results/raw-reports.tar.zst`. Where a result file names a report as `raw/….json.gz`, the archive has it without `.gz`.
- `results/filmstrips/`: pictures of one recorded load.

A result is `official`, `rough` or `fixture`. Only official ones may be in `results/`. The report site can be built with sample numbers for development. It then shows a large notice, and a normal build stops with an error.

## 5. Measuring

```mermaid
flowchart LR
  B[build one version] --> S[serve it with the live cache headers]
  S --> L[Lighthouse, 4 pages, 5 runs]
  S --> F[three scripted taps, 5 runs]
  S --> R[second visit, 5 runs]
  S --> M[filmstrip, one slow load]
  L & F & R & M --> J[results/*.json]
  J --> C[report site]
```

- `pnpm measure:refs -- --machine "<computer>" all` measures `before-v1` and every fix, one after the other on one computer. Numbers from different computers are never compared.
- Lighthouse uses its mobile defaults: simulated slow 4G and a processor four times slower.
- `pnpm measure:pack` puts the raw reports of a new measurement into the archive.
- `pnpm check:numbers` checks every number and every result named in the built report site and the README against `results/`.
- `pnpm measure:patterns` checks which of the nine slow patterns a build has. After each fix, exactly the expected ones must be gone.
- `pnpm --filter store test:parity before-v1` compares screenshots with the slow version. Less than 1% of the pixels may differ.

## 6. Checks on GitHub

- `ci.yml`, on every pull request and push: formatting, types, lint, unit tests, result files, builds and browser tests.
- `measure.yml`, started by hand: measures the chosen versions in one job and offers the results as a pull request.

## 7. Hosting, caching and safety

- Four static sites: slow store, fast store, report, and the simulator on its own origin.
- The fast store lets browsers keep photos, fonts, scripts and styles for a year, because their names change with their content. Pages are checked on each visit. The slow store sends `no-store` with everything, but on Vercel the files in `/_next/static/immutable/` are kept for a year all the same: Vercel sets that header itself.
- No accounts, no payments, no forms that send anything. The basket lives in the visitor's browser.
- The simulator stores nothing: `/collect` is an empty file.
- The slow store contains jQuery and Slick on purpose. The report site and the fast store don't use them.

## 8. Environment variables

Every app has a `.env.example` with comments.

| Name | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_VENDOR_ORIGIN` | store | Address of the third-party simulator |
| `NEXT_PUBLIC_STORE_VARIANT` | store | `before` or `after`: the text of the demo bar only |
| `NEXT_PUBLIC_CASE_STUDY_URL` | store | Link in the demo bar |
| `NEXT_PUBLIC_BEFORE_URL`, `NEXT_PUBLIC_AFTER_URL` | case-study | Links to the two stores |
| `NEXT_PUBLIC_REPO_URL` | case-study | Links to commits and data |
| `PSI_API_KEY` | measure | Reserved for PageSpeed Insights. Not used yet, and the only secret |

## 9. Tests

| What | With |
| --- | --- |
| Prices, basket, filters, catalogue, photo sizes, headers | Vitest |
| Medians, noise, result files, pattern check | Vitest |
| Shop: basket, filter, sort, gallery, menu, keyboard use, 404 | Playwright |
| Accessibility on every page of both apps | Playwright and axe |
| Same look in the slow and the fast store, at 1440 and 390 px | Playwright screenshots |
| Report: numbers, links, notice, no jump when fonts arrive | Playwright |
| Speed and accessibility of the report site: the middle of five runs, at least 95 and 100 | Lighthouse CI |
