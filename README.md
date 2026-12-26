# Speed case study: Rowe & Lind demo store

One small online shop, built slow in the ways real shops are slow, then fixed one commit at a time and measured after every fix.

> **Honest note.** The slow store was built slow on purpose to show common problems. It is not a client site, and Rowe & Lind is a fictional shop. There are no artificial delays anywhere.

**Live**

- Report: <https://rowe-lind-report.vercel.app>
- Slow store: <https://rowe-lind-before.vercel.app>
- Fast store: <https://rowe-lind-after.vercel.app>
- Simulated scripts: <https://rowe-lind-scripts.vercel.app>

The live stores won't give exactly the numbers below, which come from a test on one computer. One known difference: Vercel lets browsers keep the scripts and the stylesheet that Next.js builds for the slow store, and in the test the slow store let them keep nothing.

For comparison, one Lighthouse run each against the live sites on 26 December 2026. These are single runs and not part of the study: slow store 48 (LCP 26.9 s), fast store 98 (LCP 2.4 s), report 100.

## The problem

Many small shops are slow for the same few reasons: photos far larger than the screen, too many font files, other companies' scripts that hold up the page, a library loaded everywhere for one feature, pages put together in the browser, no room kept for photos, no caching. A red score doesn't tell the owner which of them matters.

This repository shows each problem, its fix, and how to measure what the fix did. The two versions look the same. A test compares their screenshots.

## The fixes

Each fix is one commit on top of the tag `before-v1`. To list them: `git log --oneline before-v1..after`

|     | Fix                                                  |
| --- | ---------------------------------------------------- |
| C1  | Remove the A/B testing snippet that hid the page     |
| C2  | Serve photos in the size the screen needs            |
| C3  | Keep room for every photo before it arrives          |
| C4  | Three small font files instead of thirteen full ones |
| C5  | Twelve inline icons instead of a whole icon font     |
| C6  | Load analytics after the page                        |
| C7  | Load the chat only when somebody opens it            |
| C8  | Remove jQuery and the carousel library               |
| C9  | Build every page ahead of time                       |
| C10 | Delete the CSS nobody uses                           |
| C11 | Let browsers keep what does not change               |

What was made slow, how, and why real sites have it: [`store/SLOW_PATTERNS.md`](store/SLOW_PATTERNS.md).

## Results

Measured on 25 December 2026 on a MacBook Pro M5 Pro, with a simulated phone and a simulated slow 4G connection. Each number is the middle of five runs; the lowest and highest run are in brackets where they differ.

| Page                            | Score before  | Score after | LCP before            | LCP after |
| ------------------------------- | ------------- | ----------- | --------------------- | --------- |
| `/`                             | 57 (49 to 57) | 100         | 28.5 s (28.4 to 28.7) | 1.8 s     |
| `/shop/living`                  | 76 (72 to 76) | 100         | 7.5 s (7.5 to 11.2)   | 0.9 s     |
| `/product/ancoats-lounge-chair` | 53 (53 to 75) | 100         | 10.2 s (8.3 to 10.2)  | 1.4 s     |
| `/about`                        | 75 (53 to 75) | 100         | 11.2 s (7.8 to 11.2)  | 1.5 s     |

LCP is when the biggest thing on screen, usually the main photo, has loaded.

What the numbers also say:

- **Taps and blocking time hardly changed.** They were already good in the slow store on this fast computer. This study does not show faster taps.
- **Five fixes did not move the home page score:** C1, C6, C7, C10 and C11 changed it by one point at most. C3 and C8 did not change it either, but C3 stopped the other pages jumping and C8 made the first text appear sooner. The [fix list](case-study/content/fixes.ts) says what each one was for.
- **The slow store varies from run to run.** How far a page jumps depends on when its photo arrives. The About page shifts by 0.02 or by 0.54 with the same code.
- **One goal was missed:** the finished home page makes 39 requests, and the goal was 25.

The numbers live in `results/`, and the report site in `case-study/` reads them from there. All 240 raw Lighthouse reports are in `results/raw-reports.tar.zst`. `pnpm measure:raw` calculates the results from them again, and `pnpm check:numbers` compares the report site and this page with the results.

## How it is measured

- **Lighthouse:** four pages, mobile defaults (simulated slow 4G, processor four times slower), five runs, the median counts.
- **Taps:** opening the basket, changing a filter and changing a photo, with a slowed-down processor.
- **Second visit:** what the home page downloads when you come back.
- **One computer:** all versions are measured one after the other on the same machine.

These are lab tests. A demo shop has no real visitors, so there is no field data. The chat, analytics and A/B testing scripts are [simulated](third-party-sim/README.md).

## Folders

```
store/            the shop, slow at before-v1 and fast at after
third-party-sim/  simulated chat, analytics and A/B testing scripts
measure/          the measuring tools
case-study/       the report site
docs/             architecture, design, shop content
```

## Run it

You need Node 24 or newer, pnpm and Chrome.

```bash
pnpm install
pnpm --filter third-party-sim dev     # http://localhost:4001
pnpm --filter store dev               # http://localhost:3000
pnpm --filter case-study dev          # http://localhost:3001

pnpm --filter store build
pnpm measure:local                    # a rough measurement of this version
pnpm measure:patterns                 # which slow patterns are there? Add -- --expect-fixed on after
```

More in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/DESIGN.md`](docs/DESIGN.md) and [`docs/DEMO_DATA.md`](docs/DEMO_DATA.md).

## Credits and licence

The code is under the [MIT licence](LICENSE). Photos, fonts, icons and libraries keep their own: see [`CREDITS.md`](CREDITS.md).
