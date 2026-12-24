# Third-party simulator

Static files on their own origin (`localhost:4001` locally and in CI, a free `*.vercel.app` address live). They stand in for the chat, analytics and A/B testing scripts that real shops load. **They are simulated. No real vendor is involved.**

## Privacy

- No cookies, no storage, no identifiers, no device or screen details.
- A beacon is `GET /collect?e=<event name>&p=<page path>`, sent without credentials or a referrer, and only to the origin the script came from. `/collect` is an empty file; nothing is stored.
- Chat messages stay in the page and are never sent.

## The scripts

Sizes are uncompressed.

| File           | Size   | Stands in for                       | What it does                                                                                         |
| -------------- | ------ | ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `ab.js`        | 1 KB   | A client-side A/B testing tool      | Waits for the home page headline, swaps it for the winning variant, then shows the page              |
| `analytics.js` | 79 KB  | A tag manager nobody has cleaned up | Compiles 483 tags (3 live, the rest paused campaigns), then checks them on every page view and click |
| `chat.js`      | 32 KB  | A chat widget's loader              | Adds the stylesheet for all 31 colour themes; fetches `chat-ui.js` when the page has loaded          |
| `chat-ui.js`   | 256 KB | A chat widget's interface           | Holds two menus in 41 languages, sorts them all, builds the button and the panel                     |

## Is this fair?

- Nothing here waits, sleeps or loops to waste time. A test fails if a timer appears in any of these files. The only timer involved is the 1.5 second safety limit in the store's own anti-flicker snippet, which is part of how such tools work.
- The extra weight is data that real tools ship to everybody: old tags, unused themes, unused languages.
- The work is lighter than many real tools do. `ab.js` in particular is much smaller than a real testing tool.

## Commands

```bash
pnpm --filter third-party-sim generate  # writes public/*.js from src/ plus the bulk data
pnpm --filter third-party-sim dev       # serves public/ on http://localhost:4001
```

Edit `src/`, never `public/*.js`. The country and language names come from Node's ICU data, so generating with another Node version can change them a little.
