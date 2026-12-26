// Is every number and every result on the built site and in the README what results/ says?
//   pnpm --filter case-study build && pnpm check:numbers
// On purpose this shares no code with the site: values are looked up and written out again here.
// Tables, charts and pictures are compared cell by cell. What is left is running text: every
// sentence with a number or a word about results in it must be in the list below, with a test
// against the data. A new or changed sentence fails until somebody has added its test.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

type Runs = { median: number; min: number; max: number; runs: number[] };
type Kind = 's' | 'ms' | 'cls' | 'bytes' | 'score' | 'count';
type Change = { before: number; after: number; withinNoise: boolean; apart?: boolean };
type Page = Record<'score' | 'fcpMs' | 'lcpMs' | 'cls' | 'tbtMs' | 'siMs' | 'requests', Runs> & {
  url: string;
  bytes: Record<string, Runs>;
};
type Result = {
  sha: string;
  fixId: string;
  measuredAt: string;
  machine: { name: string; os: string; cpu: string; benchmarkIndex: Runs };
  tools: Record<'lighthouse' | 'chrome' | 'node' | 'lhci', string>;
  settings: { rttMs: number; throughputKbps: number; cpuSlowdown: number; runs: number };
  urls: Page[];
  inp: Runs[];
  repeatViewBytes: Runs;
  filmstrip: { lcpMs: number; frames: { timingMs: number; file: string }[] };
};
type Summary = {
  before: Result;
  after: Result;
  overall: Record<string, Change>;
  steps: { fixId: string; sha: string; changes: Record<string, Change> }[];
};

const root = join(import.meta.dirname, '..', '..');
const read = (...path: string[]) => readFileSync(join(root, ...path), 'utf8');
const summary = JSON.parse(read('results', 'summary.json')) as Summary;
const commits = readdirSync(join(root, 'results', 'commits')).map(
  (f) => JSON.parse(read('results', 'commits', f)) as Result,
);

function must<T>(value: T | undefined | null, what: string): T {
  if (value === undefined || value === null) throw new Error(`Missing: ${what}`);
  return value;
}
const version = (id: string) =>
  must(
    commits.find((c) => c.fixId === id),
    id,
  );
const page = (id: string, url = '/') =>
  must(
    version(id).urls.find((u) => u.url === url),
    `${id} ${url}`,
  );
const step = (id: string, metric: string) =>
  must(summary.steps.find((s) => s.fixId === id)?.changes[metric], `${id} ${metric}`);
const ids = summary.steps.map((s) => s.fixId);
const others = ['/shop/living', '/product/ancoats-lounge-chair', '/about'];

let checked = 0;
const problems: string[] = [];
function same(where: string, got: unknown, want: unknown) {
  checked += 1;
  if (JSON.stringify(got) !== JSON.stringify(want)) {
    problems.push(
      `${where}\n    shown: ${JSON.stringify(got)}\n    data:  ${JSON.stringify(want)}`,
    );
  }
}

// --- How a value must be written ---------------------------------------------------------------

const commas = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
function write(raw: number, kind: Kind): string {
  const n = Math.abs(raw);
  if (kind === 's') return `${(Math.round(n / 100) / 10).toFixed(1)} s`;
  if (kind === 'ms') return `${commas(Math.round(n))} ms`;
  if (kind === 'cls') return (Math.round(n * 100) / 100).toFixed(2);
  if (kind === 'score') return String(Math.round(n * 100));
  if (kind === 'count') return commas(Math.round(n));
  return n >= 2 ** 20
    ? `${(Math.round((n / 2 ** 20) * 10) / 10).toFixed(1)} MB`
    : `${commas(Math.round(n / 1024))} KB`;
}
function between(m: Runs, kind: Kind): string {
  const [low, high] = [write(m.min, kind), write(m.max, kind)];
  if (low === high) return '';
  const unit = high.split(' ')[1];
  return `${low.split(' ')[1] === unit ? low.split(' ')[0] : low} to ${high}`;
}
const words: Record<Kind, [down: string, up: string]> = {
  s: ['faster', 'slower'],
  ms: ['faster', 'slower'],
  cls: ['less shift', 'more shift'],
  bytes: ['smaller', 'larger'],
  score: ['lower', 'higher'],
  count: ['fewer', 'more'],
};
function change(c: Change, kind: Kind): string {
  const d = c.after - c.before;
  if (d === 0) return 'no change';
  if (c.withinNoise && !c.apart) return 'within noise';
  if (kind === 'ms' && Math.abs(d) < 50) return 'hardly changed';
  const size = write(d, kind);
  if (parseFloat(size) === 0) return 'hardly changed';
  if (c.withinNoise) {
    return `${d > 0 === (kind === 'score') ? 'better' : 'worse'} in every run, size uncertain`;
  }
  const sign = d < 0 ? '−' : '+';
  return `${sign}${size} ${words[kind][d < 0 ? 0 : 1]}`;
}
const google: Record<string, [number, number]> = {
  lcpMs: [2500, 4000],
  cls: [0.1, 0.25],
  inpMs: [200, 500],
  tbtMs: [200, 600],
  fcpMs: [1800, 3000],
  siMs: [3400, 5800],
};
function verdict(metric: string, raw: number): string {
  const limits = google[metric];
  if (!limits) return '';
  return raw <= limits[0] ? 'good' : raw <= limits[1] ? 'needs improvement' : 'poor';
}
const home: Record<string, { label: string; kind: Kind; of: (r: Result) => Runs }> = {
  score: { label: 'Score', kind: 'score', of: (r) => at(r).score },
  lcpMs: { label: 'LCP', kind: 's', of: (r) => at(r).lcpMs },
  cls: { label: 'CLS', kind: 'cls', of: (r) => at(r).cls },
  inpMs: {
    label: 'INP (lab)',
    kind: 'ms',
    of: (r) => must([...r.inp].sort((a, b) => b.median - a.median)[0], 'taps'),
  },
  tbtMs: { label: 'TBT', kind: 'ms', of: (r) => at(r).tbtMs },
  fcpMs: { label: 'FCP', kind: 's', of: (r) => at(r).fcpMs },
  siMs: { label: 'Speed Index', kind: 's', of: (r) => at(r).siMs },
  totalBytes: { label: 'Total bytes', kind: 'bytes', of: (r) => must(at(r).bytes.total, 'bytes') },
  requests: { label: 'Requests', kind: 'count', of: (r) => at(r).requests },
  repeatViewBytes: { label: 'Second visit', kind: 'bytes', of: (r) => r.repeatViewBytes },
};
const at = (r: Result) =>
  must(
    r.urls.find((u) => u.url === '/'),
    'home page',
  );

/** Whether all runs of one version lie on one side of all runs of the other. */
function mark(changes: Record<string, Change>, from: Result, to: Result) {
  for (const [name, { of }] of Object.entries(home)) {
    const [a, b] = [of(from).runs, of(to).runs];
    must(changes[name], name).apart =
      a.every((x) => b.every((y) => x > y)) || a.every((x) => b.every((y) => x < y));
  }
}
mark(summary.overall, version('S0'), version('C11'));
summary.steps.forEach((s, i) => mark(s.changes, version(ids[i - 1] ?? 'S0'), version(s.fixId)));

// --- Reading the pages -------------------------------------------------------------------------

const entities: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#x27;': "'",
  '&nbsp;': ' ',
};
const inline = /<\/?(a|strong|em|span|code|b|i|sup|sub)\b[^>]*>/g;
/** The visible text: comments, icons and words for screen readers only are left out. */
function text(html: string): string {
  return html
    .replace(/<!--.*?-->/gs, '')
    .replace(/<svg\b.*?<\/svg>/gs, ' ')
    .replace(/<span class="sr-only">.*?<\/span>/gs, ' ')
    .replace(/<span class="[^"]*\bblock\b[^"]*">/g, ' ')
    .replace(inline, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[#\w]+;/g, (e) => entities[e] ?? e)
    .replace(/\s+/g, ' ')
    .trim();
}
const all = (html: string, tag: string) =>
  [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>(.*?)</${tag}>`, 'gs'))].map((m) => m[1] ?? '');
const rows = (table: string) =>
  all(table, 'tr')
    .slice(1)
    .map((r) => [...r.matchAll(/<(th|td)\b[^>]*>(.*?)<\/\1>/gs)].map((c) => c[2] ?? ''));

function open(file: string) {
  const html = readFileSync(join(root, 'case-study', 'out', file), 'utf8');
  return { html, main: must(html.match(/<main\b.*<\/main>/s)?.[0], `main in ${file}`) };
}

// --- The report --------------------------------------------------------------------------------

/** Where a phone and a wide screen each have their own copy of a change, both are looked at. */
function report() {
  const { html, main } = open('index.html');
  let rest = main;
  const take = (pattern: RegExp, what: string) => {
    const [found] = must(rest.match(pattern), what);
    rest = rest.replace(found, '');
    return found;
  };

  const tables = [...main.matchAll(/<table\b.*?<\/table>/gs)].map((m) => m[0]);
  for (const t of tables) rest = rest.replace(t, '');
  same('report: number of tables', tables.length, 5);
  const [big, ...others4] = tables;
  const metricRows = rows(must(big, 'metric table'));
  const order = [
    'lcpMs',
    'cls',
    'inpMs',
    'tbtMs',
    'fcpMs',
    'siMs',
    'totalBytes',
    'requests',
    'repeatViewBytes',
  ];
  same('report: metrics in the table', metricRows.length, order.length);
  order.forEach((name, i) => {
    const m = must(home[name], name);
    const c = must(summary.overall[name], name);
    const cells = metricRows[i] ?? [];
    const says = change(c, m.kind);
    const label = text(cells[0] ?? '');
    same(
      `report: ${m.label}, name and change`,
      [label.startsWith(m.label), label.endsWith(says)],
      [true, true],
    );
    for (const [k, side] of [summary.before, summary.after].entries()) {
      const runs = m.of(side);
      same(
        `report: ${m.label}, ${k ? 'after' : 'before'}`,
        text(cells[k + 1] ?? ''),
        [write(runs.median, m.kind), verdict(name, runs.median), between(runs, m.kind)]
          .filter(Boolean)
          .join(' '),
      );
    }
    same(`report: ${m.label}, change`, text(cells[3] ?? ''), says);
  });
  const pageTables = [
    ['score', 'score'],
    ['lcpMs', 's'],
    ['cls', 'cls'],
  ] as const;
  pageTables.forEach(([name, kind], i) => {
    same(
      `report: all pages, ${name}`,
      rows(others4[i] ?? '').map((r) => r.map(text)),
      ['Home', 'Living room', 'Product', 'About'].map((label, n) => [
        label,
        ...[summary.before, summary.after].map((side) => {
          const u = must(side.urls[n], label);
          same(`report: page ${label}`, u.url, ['/', ...others][n]);
          return `${write(u[name].median, kind)} ${between(u[name], kind)}`.trim();
        }),
      ]),
    );
  });
  same(
    'report: what each fix did',
    rows(others4[3] ?? '').map((r) => [
      text(r[0] ?? '').match(/^C(1[01]|\d)/)?.[0],
      ...r.slice(1).map(text),
    ]),
    ids.map((id) => [id, change(step(id, 'score'), 'score'), change(step(id, 'lcpMs'), 's')]),
  );

  for (const [metric, kind, title] of [
    ['lcpMs', 's', 'LCP'],
    ['score', 'score', 'Score'],
  ] as const) {
    const figure = take(
      new RegExp(`<figure\\b[^>]*><figcaption[^>]*>${title}.*?</figure>`, 's'),
      title,
    );
    const values = ['S0', ...ids].map((id) => page(id)[metric].median);
    same(
      `report: chart ${title}, labels`,
      all(figure, 'li').map(text),
      values.map((v, i) => `${i ? ids[i - 1] : 'Slow store'} ${write(v, kind)}`),
    );
    same(
      `report: chart ${title}, bars`,
      [...figure.matchAll(/<rect width="([\d.]+)"/g)].map((m) => Math.round(Number(m[1]) * 100)),
      values.map((v) => Math.round((v / Math.max(...values)) * 10_000)),
    );
  }

  const { before, after } = summary;
  const headline = [
    ...main.matchAll(/<p class="font-num text-num[^>]*>(.*?)<\/p><p[^>]*>(.*?)<\/p>/gs),
  ];
  same(
    'report: headline',
    headline.map((m) => [text(m[1] ?? ''), text(m[2] ?? '')]),
    [
      [write(page('C11').lcpMs.median, 's'), `before: ${write(page('S0').lcpMs.median, 's')}`],
      [
        write(page('C11').score.median, 'score'),
        `before: ${write(page('S0').score.median, 'score')}`,
      ],
    ],
  );
  for (const m of headline) rest = rest.replace(m[0], '');

  const dl = take(/<dl class="grid-paper.*?<\/dl>/s, 'title block');
  const day = new Date(before.measuredAt);
  const month = 'Jan Feb Mar Apr May Jun Jul Aug Sept Oct Nov Dec'.split(' ')[day.getUTCMonth()];
  same(
    'report: title block',
    all(dl, 'dt').map((k, i) => [text(k), text(all(dl, 'dd')[i] ?? '')]),
    [
      ['Test ID', 'RL-01'],
      ['Test date', `${day.getUTCDate()} ${month} ${day.getUTCFullYear()}`],
      ['Tester', 'Sawan'],
      ['Lighthouse', before.tools.lighthouse],
      ['Chrome', before.tools.chrome],
      ['Device', `Mid-range phone, simulated, processor ${before.settings.cpuSlowdown}× slower`],
      ['Network', 'Slow 4G, simulated'],
      ['Runs', `${before.settings.runs}, median`],
      ['Computer', before.machine.name],
      ['Pages', `${before.urls.length} per version`],
      ['Before', before.sha.slice(0, 7)],
      ['After', after.sha.slice(0, 7)],
    ],
  );

  for (const [name, side] of [
    ['Before', before],
    ['After', after],
  ] as const) {
    const strip = take(
      new RegExp(`<div class="grid gap-2"><h3[^>]*>${name}</h3>.*?</ol></div></div>`, 's'),
      `${name} filmstrip`,
    );
    const { frames, lcpMs } = side.filmstrip;
    const done = frames.find((f) => f.timingMs >= lcpMs) ?? frames.at(-1);
    same(
      `report: filmstrip ${name}`,
      all(strip, 'li').map((li) => [li.match(/src="\/evidence\/([^"]+)"/)?.[1], text(li)]),
      frames.map((f) => [
        f.file,
        `${write(f.timingMs, 's')}${f === done ? ' main photo is there' : ''}`,
      ]),
    );
    for (const f of frames) {
      same(
        `report: picture ${f.file}`,
        readFileSync(join(root, 'case-study', 'out', 'evidence', f.file)).equals(
          readFileSync(join(root, 'results', f.file)),
        ),
        true,
      );
    }
  }
  sentences('report', rest);

  // The link preview: the picture is drawn from the same words as its description.
  const alt = must(html.match(/<meta property="og:image:alt" content="([^"]*)"/)?.[1], 'preview');
  const [slow, fast] = [page('S0'), page('C11')];
  same(
    'link preview',
    alt,
    `Speed case study. Main photo visible: before ${write(slow.lcpMs.median, 's')}, after ${write(fast.lcpMs.median, 's')}. ` +
      `Lighthouse score: before ${write(slow.score.median, 'score')}, after ${write(fast.score.median, 'score')}. ` +
      'Demo store, slow on purpose. Simulated phone.',
  );
  same('link preview picture', existsSync(join(root, 'case-study', 'out', 'social.png')), true);
}

// --- The fixes ---------------------------------------------------------------------------------

function fixes() {
  const { main } = open('fixes.html');
  let rest = main;
  const order = [
    'score',
    'lcpMs',
    'fcpMs',
    'siMs',
    'tbtMs',
    'cls',
    'totalBytes',
    'repeatViewBytes',
  ];
  for (const s of summary.steps) {
    const section = must(
      main.match(new RegExp(`<section id="${s.fixId}".*?</section>`, 's'))?.[0],
      s.fixId,
    );
    same(`${s.fixId}: commit`, section.includes(`/commit/${s.sha}"`), true);
    const told = order.map((name) => {
      const m = must(home[name], name);
      const c = step(s.fixId, name);
      return { m, c, says: change(c, m.kind) };
    });
    const still = /^(no change|within noise|hardly changed)$/;
    const table = section.match(/<table\b.*?<\/table>/s)?.[0] ?? '';
    same(
      `${s.fixId}: table`,
      rows(table).map((r) => r.map(text)),
      told
        .filter((t) => !still.test(t.says))
        .map(({ m, c, says }) => [
          `${m.label} ${says}`,
          write(c.before, m.kind),
          write(c.after, m.kind),
          says,
        ]),
    );
    const quiet = told.filter((t) => still.test(t.says)).map((t) => t.m.label);
    const line = `No change, within noise, or too small to notice: ${quiet.join(', ')}.`;
    same(`${s.fixId}: what did not change`, text(section).includes(line), quiet.length > 0);
    // The code excerpt is compared with the commit by a unit test.
    const plain = section
      .replace(table, '')
      .replace(/<figure\b.*?<\/figure>|<pre\b.*?<\/pre>/gs, '');
    rest = rest.replace(section, plain.replace(/<p[^>]*>No change, within.*?<\/p>/s, ''));
  }
  sentences('fixes', rest);
}

// --- The method --------------------------------------------------------------------------------

function method() {
  const { main } = open('method.html');
  const { tools, settings, machine, urls } = summary.before;
  const speed = machine.benchmarkIndex;
  const list = new Map(
    [...main.matchAll(/<dt\b[^>]*>(.*?)<\/dt><dd\b[^>]*>(.*?)<\/dd>/gs)].map((m) => [
      text(m[1] ?? ''),
      text(m[2] ?? ''),
    ]),
  );
  const mbit = (settings.throughputKbps / 1024).toFixed(1);
  for (const [key, value] of Object.entries({
    Pages: urls.map((u) => u.url).join(', '),
    Device: `Lighthouse’s mid-range phone, simulated, processor ${settings.cpuSlowdown} times slower than the computer`,
    Network: `Slow 4G, simulated: ${settings.rttMs} ms round trip, ${mbit} Mbit/s down`,
    Runs: `${settings.runs} for each page and version`,
    'Hardly changed':
      'Taps and blocking time that differ by less than 50 ms. Nobody notices that, so it is not called faster. The same goes for any change that rounds to zero. This comes before the label above.',
    'Better in every run, size uncertain':
      'The change is within noise by the rule above, but the worst run after is still better than the best run before. The direction is clear, the size is not. The same rule holds for every metric, and for worse. This label was added after the results were in. The rule for calling something faster or smaller did not change.',
    Lighthouse: tools.lighthouse,
    'Lighthouse CI': tools.lhci,
    Chrome: tools.chrome,
    Node: tools.node,
    Computer: `${machine.name}, ${machine.cpu}`,
    System: machine.os,
    'Speed during the test': `${speed.median} on Lighthouse’s own scale, from ${speed.min} to ${speed.max}`,
  })) {
    same(`method: ${key}`, list.get(key), value);
  }
  same('method: runs in the diagram', text(main).includes(`Lighthouse × ${settings.runs} `), true);

  const goals: Record<string, number> = {
    score: 0.95,
    lcpMs: 2000,
    cls: 0.02,
    inpMs: 150,
    tbtMs: 150,
    fcpMs: 1200,
    siMs: 2000,
    totalBytes: 800 * 1024,
    requests: 25,
    repeatViewBytes: 30 * 1024,
  };
  const table = must(main.match(/<table\b.*?<\/table>/s)?.[0], 'goals');
  same(
    'method: goals',
    rows(table).map((r) => r.map(text)),
    Object.entries(goals).map(([name, goal]) => {
      const m = must(home[name], name);
      const result = m.of(summary.after).median;
      const reached = name === 'score' ? result >= goal : result <= goal;
      return [
        m.label,
        `${name === 'score' ? 'min.' : 'max.'} ${write(goal, m.kind)}`,
        write(result, m.kind),
        reached ? 'yes' : 'no',
      ];
    }),
  );
  sentences('method', main.replace(table, '').replace(/<dl\b.*?<\/dl>/gs, ''));
}

// --- Running text ------------------------------------------------------------------------------

const S0 = page('S0');
const C11 = page('C11');
const still = (id: string, ...metrics: string[]) =>
  metrics.every((m) => {
    const c = step(id, m);
    return c.withinNoise || c.after === c.before;
  });
const gained = (id: string, m: string) => {
  const c = step(id, m);
  return !c.withinNoise && (m === 'score' ? c.after > c.before : c.after < c.before);
};
/** The fixes, the one that moved this metric most first. */
const biggest = (m: string) =>
  [...ids].sort(
    (a, b) =>
      Math.abs(step(b, m).after - step(b, m).before) -
      Math.abs(step(a, m).after - step(a, m).before),
  );
const slowProduct = page('S0', others[1]).score;
const about = (id: string) => page(id, '/about').cls;
/** Two values and nothing between them. */
const twoValues = (m: Runs) => new Set(m.runs.map((v) => write(v, 'cls'))).size === 2;
const kb = (id: string, type: string) => must(page(id).bytes[type], type).median;
const times = ['lcpMs', 'fcpMs', 'siMs', 'tbtMs'];
/** Not about a result: how the shop, the test or the page works. */
const describes = () => true;

/** The two links to the shops say where they lead. */
const shops = [
  process.env.NEXT_PUBLIC_BEFORE_URL || 'http://localhost:3000',
  process.env.NEXT_PUBLIC_AFTER_URL || 'http://localhost:3002',
].map((url) => new URL(url).host);

const claims: [sentence: string, holds: () => boolean][] = [
  ['Black means that nothing had been drawn yet.', describes],
  // Report
  ['Lighthouse score out of 100', describes],
  [
    `Eleven fixes took the home page from ${write(S0.lcpMs.median, 's')} to ${write(C11.lcpMs.median, 's')} LCP (when the biggest thing on screen has loaded) on a simulated phone with a slow connection, without changing how the store looks.`,
    () => ids.length === 11, // the look: store/tests/e2e/parity.spec.ts
  ],
  ['The ‘before’ store was built slow on purpose to show common problems.', describes],
  [
    'The phone and its slow network are simulated on a Mac.',
    () => /^darwin/.test(summary.before.machine.os) && /^darwin/.test(summary.after.machine.os),
  ],
  [
    'The fixes and measurements are real, and the raw data is linked below.',
    () => existsSync(join(root, 'results', 'raw-reports.tar.zst')),
  ],
  ['“Good”, “needs improvement” and “poor” are Google’s own limits.', describes],
  [
    'Taps and blocking time hardly changed.',
    () =>
      change(must(summary.overall.inpMs, 'inp'), 'ms') !== '' &&
      Math.abs(
        must(summary.overall.inpMs, 'inp').after - must(summary.overall.inpMs, 'inp').before,
      ) < 50 &&
      Math.abs(S0.tbtMs.median - C11.tbtMs.median) < 50,
  ],
  [
    'Both were already good in the slow store on this fast computer, so this study does not show faster taps.',
    () =>
      verdict('inpMs', must(home.inpMs, 'inp').of(summary.before).max) === 'good' &&
      verdict('tbtMs', S0.tbtMs.max) === 'good',
  ],
  [
    'The slow home page jumped in every run and the fast one in none.',
    () => S0.cls.min > 0.1 && C11.cls.max === 0,
  ],
  [
    'By how much it got better is uncertain, because one slow run jumped much further than the others.',
    () =>
      change(must(summary.overall.cls, 'cls'), 'cls').startsWith('better in every run') &&
      S0.cls.runs.filter((v) => v > 2 * S0.cls.median).length === 1,
  ],
  [
    `Each page was tested ${summary.before.settings.runs} times per version.`,
    () =>
      commits.every((c) =>
        c.urls.every((u) => u.score.runs.length === summary.before.settings.runs),
      ),
  ],
  [
    'The large number is the middle run; the small print shows the lowest and the highest.',
    describes,
  ],
  ['The slow store is not equally slow each time.', () => slowProduct.max > slowProduct.min],
  [
    `Its product page scored anywhere from ${between(slowProduct, 'score')}.`,
    () => slowProduct.max > slowProduct.min,
  ],
  [
    `The jumps make the difference: on the About page the same photo moved the text by ${write(about('S0').min, 'cls')} in some runs and by ${write(about('S0').max, 'cls')} in others, with the same code.`,
    () => twoValues(about('S0')) && twoValues(about('C1')) && lowScoresJump('S0'),
  ],
  ['What a visitor sees', describes],
  [
    'The home page on a phone with a slow connection, one picture for each half second in which something changed.',
    () => summary.before.filmstrip.frames.every((f) => f.timingMs % 500 === 0),
  ],
  [
    'This is one recorded load with a real speed limit, so its times differ from the calculated ones above.',
    () => summary.before.filmstrip.lcpMs !== S0.lcpMs.median,
  ],
  ['LCP is when the biggest thing on screen has loaded.', describes],
  [
    '“Within noise” means the change is smaller than the difference between two runs of the same test.',
    describes,
  ],
  [
    '“Better in every run, size uncertain” means that too, but every run after the fix beat every run before it.',
    describes,
  ],
  [
    'Several fixes did not move the score.',
    () => ids.filter((id) => still(id, 'score')).length >= 3,
  ],
  [`Open the slow version ${shops[0]}`, describes],
  [`Open the fast version ${shops[1]}`, describes],
  [
    'Real ones can be heavier or lighter, and add the distance to another company’s server.',
    describes,
  ],
  ['An earlier draft used the downloads from Unsplash at full size.', describes],

  // Fixes
  ['Each fix is one commit, measured against the commit before it.', describes],
  [
    'A change smaller than the difference between two runs of the same test is called noise, unless every run after the fix beat every run before it.',
    describes,
  ],
  ['Then the direction is clear and only the size is uncertain.', describes],
  [
    'The numbers depend on the order: a fix can look small because an earlier one did most of the work.',
    describes,
  ],
  [
    'Some fixes did not move the score at all.',
    () => ids.filter((id) => step(id, 'score').after === step(id, 'score').before).length >= 3,
  ],
  // C1
  [
    'It didn’t move the score or the main photo.',
    () => ['C1', 'C6'].every((id) => still(id, 'score', 'lcpMs')),
  ],
  [
    'In most runs the first text came about half a second earlier, but not in all of them, so it counts as noise.',
    () =>
      still('C1', 'fcpMs') &&
      page('C1').fcpMs.runs.filter((v) => Math.abs(S0.fcpMs.median - v - 500) < 50).length >= 3 &&
      page('C1').fcpMs.max > S0.fcpMs.min,
  ],
  ['It is here because a slow testing service would keep the page blank for longer.', describes],
  // C2
  [
    'Every photo was uploaded exactly as the photographer delivered it, 2,400 pixels long, and shrunk by the browser to fit a phone.',
    describes,
  ],
  [
    'The biggest step of all, for the score, the main photo and the amount of data.',
    () => ['score', 'lcpMs', 'totalBytes'].every((m) => biggest(m)[0] === 'C2' && gained('C2', m)),
  ],
  [
    'The page also stopped jumping, because the small photos arrive early enough.',
    () => page('C2').cls.max < 0.001 && page('C1').cls.min > 0.1,
  ],
  [
    'Only the Speed Index got slightly worse.',
    () => {
      const c = step('C2', 'siMs');
      return (
        !c.withinNoise &&
        c.after > c.before &&
        c.after / c.before < 1.1 &&
        ['fcpMs', 'tbtMs', 'cls', 'repeatViewBytes', 'requests'].every(
          (m) => step('C2', m).withinNoise || step('C2', m).after < step('C2', m).before,
        )
      );
    },
  ],
  // C3
  ['The text jumped down each time one of them arrived.', describes],
  [
    'It didn’t move the score here, because the home page had already stopped jumping with the fix before.',
    () => still('C3', 'score') && page('C2').cls.max < 0.001,
  ],
  [
    'It was for the other three pages: some of their runs still jumped, and after this fix none did.',
    () => others.every((u) => page('C2', u).cls.max > 0.1 && page('C3', u).cls.max < 0.01),
  ],
  // C4
  ['The site came with thirteen complete font files.', describes],
  ['Less to download.', () => gained('C4', 'totalBytes')],
  [
    'The main photo and the Speed Index were better in every run, but the runs differ too much to say by how much.',
    () => ['lcpMs', 'siMs'].every((m) => change(step('C4', m), 's').startsWith('better in every')),
  ],
  [
    'The score looks a little better too, but that gain is within noise.',
    () =>
      change(step('C4', 'score'), 'score') === 'within noise' &&
      step('C4', 'score').after > step('C4', 'score').before &&
      times.every((m) => step('C4', m).after < step('C4', m).before),
  ],
  // C5
  ['A font with more than two thousand icons was downloaded to show twelve of them.', describes],
  ['A clear gain.', () => gained('C5', 'score') && gained('C5', 'lcpMs')],
  [
    'The main photo no longer waits for the icon font’s stylesheet, and there is much less to download.',
    () =>
      gained('C5', 'lcpMs') &&
      step('C5', 'totalBytes').after < 0.7 * step('C5', 'totalBytes').before,
  ],
  // C6
  ['The page fills in slightly sooner.', () => gained('C6', 'siMs')],
  ['It is here because a slow analytics server could otherwise hold up the whole page.', describes],
  // C7
  ['It didn’t move the score.', () => still('C7', 'score')],
  [
    'The main photo came a little sooner in every run, but by how much is uncertain.',
    () => change(step('C7', 'lcpMs'), 's').startsWith('better in every'),
  ],
  ['There is a little less to download.', () => gained('C7', 'totalBytes')],
  // C8
  [
    'The first text appears sooner, but the score stayed the same.',
    () => gained('C8', 'fcpMs') && step('C8', 'score').after === step('C8', 'score').before,
  ],
  [
    'The page downloads more than before: the browser’s own carousel loads its photos with the page, and they weigh more than the scripts that went.',
    () =>
      step('C8', 'totalBytes').after > step('C8', 'totalBytes').before &&
      kb('C8', 'img') - kb('C7', 'img') > kb('C7', 'js') - kb('C8', 'js') &&
      kb('C7', 'js') > kb('C8', 'js'),
  ],
  // C9
  ['The second big step.', () => biggest('score')[1] === 'C9' && biggest('lcpMs')[1] === 'C9'],
  [
    'The main photo no longer waits for scripts, and the score reaches its maximum.',
    () => gained('C9', 'lcpMs') && page('C9').score.min === 1,
  ],
  // C10
  ['It didn’t move the score or any of the times.', () => still('C10', 'score', ...times)],
  [
    'There is a little less to download, and less old code to look after.',
    () => gained('C10', 'totalBytes'),
  ],
  // C11
  [
    'It didn’t move the score, because Lighthouse tests a first visit.',
    () => still('C11', 'score'),
  ],
  [
    'It is for people who come back: their second visit downloads almost nothing.',
    () =>
      summary.after.repeatViewBytes.median < 2048 &&
      page('C10') &&
      version('C10').repeatViewBytes.median > 100 * 1024,
  ],
  ['This helps the second page and the second visit, not the first.', describes],

  // Method
  [
    'Every version of the shop was built and tested in the same way, on the same computer, one after the other.',
    () =>
      new Set(
        commits.map((c) => JSON.stringify([c.machine.name, c.machine.os, c.tools, c.settings])),
      ).size === 1,
  ],
  ['The numbers on this site are read from the result files when the site is built.', describes],
  [
    'The slow store was made slow on purpose, and the phone and its network are simulated on a Mac.',
    () => /^darwin/.test(summary.before.machine.os),
  ],
  ['Every photo is 2,400 pixels on its long side, saved as a JPEG at quality 88.', describes],
  [
    'The rule was chosen once, is the same for every photo, and was not adjusted to get a certain result.',
    describes,
  ],
  [
    'That made the home page heavier than almost any real shop, so the photos were made smaller before the official measurement.',
    describes,
  ],
  ['The fast shop makes its photos from the same files.', describes],
  [
    'These are lab tests on one computer, not data from real visitors.',
    () => new Set(commits.map((c) => c.machine.name)).size === 1,
  ],
  ['It has nine common problems at once, which is heavier than most small shops.', describes],
  [
    'The photos especially: each is far larger than a phone needs, and nobody made smaller versions.',
    describes,
  ],
  ['Scripts and taps can take longer on a real phone, in both stores.', describes],
  [
    'The computer is fast, and even slowed down its processor is quicker than that of many phones.',
    () => summary.before.machine.benchmarkIndex.min / summary.before.settings.cpuSlowdown > 800,
  ], // Lighthouse puts mid-range phones at 125 to 800
  [
    'Lighthouse loads the page at full speed and then calculates how long a phone on a slow connection would have taken.',
    describes,
  ],
  [
    'That is an estimate, and it can miss a page jumping about, which mostly happens on slow connections.',
    describes,
  ],
  ['The numbers of one fix depend on the order.', describes],
  [
    'A later fix can look small because an earlier one already did most of the work, or because it only helps once something else is out of the way.',
    describes,
  ],
];

/** In the slow version, the runs with the low score are the ones where the text jumped. */
function lowScoresJump(id: string) {
  return others.slice(1).every((url) => {
    const { score, cls } = page(id, url);
    return score.runs.every((s, i) => s < 0.6 === (cls.runs[i] ?? 0) > 0.25);
  });
}

const used = new Set<string>();
const telling =
  /\d|\b(faster|slower|sooner|earlier|later|quicker|bigger|biggest|smaller|larger|heavier|better|worse|gain|score|noise|jump\w*|move[sd]?|hardly|download(s|ed)? (more|less)|less to|thousand|thirteen|main photo|most|median|average|second big|every run)\b/i;

/** Every telling sentence of what is left of a page must be a claim that holds. */
function sentences(where: string, html: string) {
  const blocks = html
    .replace(
      /<\/?(p|li|h\d|dt|dd|div|section|ul|ol|dl|figure|figcaption|nav|article|aside)\b[^>]*>/g,
      '\n',
    )
    .replace(/<span aria-hidden="true"[^>]*>[^<]*<\/span>/g, '')
    .split('\n')
    .map(text)
    .filter(Boolean);
  for (const block of blocks) {
    for (const sentence of block.split(/(?<=[.!?”)])\s+(?=[A-Z“‘\d])/)) {
      if (sentence) claim(where, sentence.trim());
    }
  }
}

function claim(where: string, sentence: string) {
  const known = claims.find(([s]) => s === sentence);
  if (known) {
    checked += 1;
    used.add(known[0]);
    if (!known[1]()) problems.push(`${where}: the data says otherwise\n    “${sentence}”`);
  } else if (
    telling.test(sentence) &&
    !aboutTheCode.has(sentence) &&
    // Fix numbers, commit names, file names and the steps of the diagram.
    !/^(C?\d+|[0-9a-f]{7}|Fixes pattern S\d|(store|case-study)\/\S+)$/.test(sentence) &&
    !/^[1-6] (Build|Serve locally|Lighthouse × \d|Median|Result file|This site)$/.test(sentence)
  ) {
    problems.push(`${where}: nobody has tested this sentence against the data\n    “${sentence}”`);
  }
}

/** Titles, problems and changes of the fixes describe the code; unit tests compare it with git. */
const source = read('case-study', 'content', 'fixes.ts').replace(
  /effect:\s*(?:'[^']*'|"[^"]*"),/g,
  '',
);
const aboutTheCode = new Set(
  [
    ...source.matchAll(/(problem|seen|title):\s*(?:'([^']*)'|"([^"]*)")|^\s{6}'([^']*)',$/gm),
  ].flatMap((m) => {
    const t = m[2] ?? m[3] ?? m[4] ?? '';
    return m[1] === 'seen' ? [`Where you see this: ${t}.`] : [t, `${t}.`, ...t.split(/(?<=\.)\s+/)];
  }),
);

// --- The README --------------------------------------------------------------------------------

function readme() {
  const part = must(
    read('README.md').match(/## Results\n(.*?)\n## /s)?.[1],
    'Results in the README',
  );
  const table = part.split('\n').filter((l) => /^\| `/.test(l));
  const cell = (m: Runs, kind: Kind) =>
    `${write(m.median, kind)}${between(m, kind) && ` (${between(m, kind).replace(/ s$/, '')})`}`;
  same(
    'README: table',
    table.map((l) =>
      l
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim()),
    ),
    ['/', ...others].map((u) => [
      `\`${u}\``,
      cell(page('S0', u).score, 'score'),
      cell(page('C11', u).score, 'score'),
      cell(page('S0', u).lcpMs, 's'),
      cell(page('C11', u).lcpMs, 's'),
    ]),
  );
  const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(summary.before.measuredAt),
  );
  const one = (id: string) => Math.abs(step(id, 'score').after - step(id, 'score').before) < 0.0101;
  const facts: [string, () => boolean][] = [
    [
      `Measured on ${day} on a ${summary.before.machine.name}, with a simulated phone and a simulated slow 4G connection.`,
      describes,
    ],
    [
      'Each number is the middle of five runs; the lowest and highest run are in brackets where they differ.',
      () => summary.before.settings.runs === 5,
    ],
    ['LCP is when the biggest thing on screen, usually the main photo, has loaded.', describes],
    [
      '**Taps and blocking time hardly changed.** They were already good in the slow store on this fast computer.',
      () =>
        verdict('tbtMs', S0.tbtMs.max) === 'good' &&
        verdict('inpMs', must(home.inpMs, 'inp').of(summary.before).max) === 'good' &&
        Math.abs(S0.tbtMs.median - C11.tbtMs.median) < 50 &&
        Math.abs(
          must(summary.overall.inpMs, 'inp').after - must(summary.overall.inpMs, 'inp').before,
        ) < 50,
    ],
    ['This study does not show faster taps.', describes],
    [
      '**Five fixes did not move the home page score:** C1, C6, C7, C10 and C11 changed it by one point at most.',
      () => ['C1', 'C6', 'C7', 'C10', 'C11'].every((id) => still(id, 'score') && one(id)),
    ],
    [
      'C3 and C8 did not change it either, but C3 stopped the other pages jumping and C8 made the first text appear sooner.',
      () =>
        still('C3', 'score') &&
        still('C8', 'score') &&
        others.every((u) => page('C2', u).cls.max > 0.1 && page('C3', u).cls.max < 0.01) &&
        gained('C8', 'fcpMs'),
    ],
    [
      '**The slow store varies from run to run.** How far a page jumps depends on when its photo arrives.',
      () => slowProduct.max > slowProduct.min,
    ],
    [
      `The About page shifts by ${write(about('S0').min, 'cls')} or by ${write(about('S0').max, 'cls')} with the same code.`,
      () => twoValues(about('S0')) && twoValues(about('C1')),
    ],
    [
      `**One goal was missed:** the finished home page makes ${C11.requests.median} requests, and the goal was 25.`,
      () => C11.requests.median > 25,
    ],
    [
      `All ${commits.reduce((n, c) => n + c.urls.reduce((k, u) => k + u.score.runs.length, 0), 0)} raw Lighthouse reports are in \`results/raw-reports.tar.zst\`.`,
      describes,
    ],
  ];
  let rest = part.replace(/^\|.*$/gm, '').replace(/\s+/g, ' ');
  for (const [s, holds] of facts) {
    same(`README: “${s}”`, [rest.includes(s), holds()], [true, true]);
    rest = rest.replace(s, '');
  }
  const left = rest.replace(/`[^`]*`|\]\([^)]*\)/g, '').match(/[^.]*\d[^.]*\./g) ?? [];
  same('README: sentences with a number that nobody has tested', left, []);

  const jumps = S0.cls.runs.map((v) => write(v, 'cls')).sort();
  same(
    'SLOW_PATTERNS.md: jumps in the slow store',
    [
      read('store', 'SLOW_PATTERNS.md').includes(
        `a layout shift of ${jumps[0]} in four of five runs and ${jumps[4]} in the fifth`,
      ),
      jumps.filter((j) => j === jumps[0]).length,
    ],
    [true, 4],
  );
}

report();
fixes();
method();
readme();
for (const [s] of claims)
  if (!used.has(s)) problems.push(`On no page any more, so take it off the list\n    “${s}”`);
for (const p of problems) console.log(`WRONG  ${p}`);
console.log(
  problems.length > 0
    ? `${problems.length} of ${checked} checks failed.`
    : `${checked} checks: everything matches results/.`,
);
if (problems.length > 0) process.exitCode = 1;
