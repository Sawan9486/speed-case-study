# Speed case study: Rowe & Lind demo store

One small online shop, built slow in the ways real shops are slow, then fixed one commit at a time and measured after every fix.

> **Honest note.** The slow store was built slow on purpose to show common problems. It is not a client site, and Rowe & Lind is a fictional shop. There are no artificial delays anywhere.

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

Measured numbers live in `results/`, next to the raw Lighthouse reports. The report site in `case-study/` reads them from there. None is typed in by hand. If there is no `results/` folder yet, the official measurement has not been made.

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
