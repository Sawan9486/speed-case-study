import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { BeforeAfter } from '@/components/BeforeAfter';
import { Button } from '@/components/Button';
import { CodeExcerpt } from '@/components/CodeExcerpt';
import { DeltaBadge } from '@/components/DeltaBadge';
import { Filmstrip } from '@/components/Filmstrip';
import { FixLog } from '@/components/FixLog';
import { FixSection } from '@/components/FixSection';
import { Headline } from '@/components/Headline';
import { Icon } from '@/components/Icon';
import { iconBodies, type IconName } from '@/components/icons.generated';
import { MeasuredValue } from '@/components/MeasuredValue';
import { MetricTable } from '@/components/MetricTable';
import { StepDownChart } from '@/components/StepDownChart';
import { TextLink } from '@/components/TextLink';
import { TitleBlock } from '@/components/TitleBlock';
import {
  sampleColumn,
  sampleExcerpt,
  sampleNote,
  sampleTitleBlock,
  sampleValues as s,
} from '@/fixtures/styleguide';
import { fixes } from '@/content/fixes';
import sampleResults from '@/fixtures/results/summary.json';
import { summarySchema } from '../../../measure/schema';
import { contrastRatio } from '@/lib/contrast';
import { formatMetric } from '@/lib/format';
import { palette, textPairs } from '@/lib/palette';
import { withRuns } from '@/lib/results';
import { colourTokens } from '@/lib/tokens';

const sampleSummary = withRuns(summarySchema.parse(sampleResults));
const delta = (before: number, after: number, withinNoise = false) => ({
  before,
  after,
  delta: after - before,
  withinNoise,
  apart: false,
});

export const metadata: Metadata = {
  title: 'Styleguide',
  description: 'Tokens and components of the speed case-study report.',
  robots: { index: false, follow: false },
};

// Tailwind only compiles class names it can see written out in full.
const swatchBg: Record<string, string> = {
  paper: 'bg-paper',
  sheet: 'bg-sheet',
  ink: 'bg-ink',
  'ink-muted': 'bg-ink-muted',
  rule: 'bg-rule',
  'rule-strong': 'bg-rule-strong',
  grid: 'bg-grid',
  improve: 'bg-improve',
  'improve-tint': 'bg-improve-tint',
  regress: 'bg-regress',
  warn: 'bg-warn',
  'before-frame': 'bg-before-frame',
};
const pairBorder: Record<string, string> = {
  'rule-strong': 'border-rule-strong',
  improve: 'border-improve',
};
const pairText: Record<string, string> = {
  ink: 'text-ink',
  'ink-muted': 'text-ink-muted',
  improve: 'text-improve',
  regress: 'text-regress',
  warn: 'text-warn',
  paper: 'text-paper',
  'rule-strong': 'text-rule-strong',
};

const typeSteps = [
  {
    cls: 'text-num-xl font-num font-light',
    token: 'text-num-xl',
    px: '112 / 104',
    role: 'One number per page at most, desktop only',
    sample: '1.7',
  },
  {
    cls: 'text-num font-num font-light',
    token: 'text-num',
    px: '72 / 72',
    role: 'Headline measured values, Extra Condensed 300',
    sample: '9.6',
  },
  {
    cls: 'text-xl font-cond font-medium',
    token: 'text-xl',
    px: '44 / 48',
    role: 'Page title, Extra Condensed 500',
    sample: 'Speed case study: Rowe\u00a0&\u00a0Lind demo store',
  },
  {
    cls: 'text-lg font-medium',
    token: 'text-lg',
    px: '28 / 32',
    role: 'Page section headings',
    sample: 'What each fix did',
  },
  {
    cls: 'text-md font-medium',
    token: 'text-md',
    px: '20 / 28',
    role: 'Fix section headings, lead paragraph',
    sample: 'Load three font files instead of thirteen',
  },
  {
    cls: 'text-base',
    token: 'text-base',
    px: '17 / 26',
    role: 'Body',
    sample:
      'An A/B testing snippet hid the whole page until its script arrived. Visitors saw a blank screen even when everything else was ready.',
  },
  {
    cls: 'text-base italic',
    token: 'text-base italic',
    px: '17 / 26',
    role: 'Honest note',
    sample:
      'The ‘before’ store was built slow on purpose to show common problems. It is not a client site.',
  },
  {
    cls: 'text-sm',
    token: 'text-sm',
    px: '14 / 20',
    role: 'Labels, captions, table body on mobile',
    sample: 'When the biggest thing on screen, usually the main photo, finishes loading',
  },
  {
    cls: 'text-xs',
    token: 'text-xs',
    px: '12 / 16',
    role: 'Frame numbers, footnotes',
    sample: 'Frame 04 · 2.0 s',
  },
  {
    cls: 'text-sm font-mono',
    token: 'font-mono',
    px: '14 / 20',
    role: 'Code and SHAs, Fira Mono 400',
    sample: 'perf(fonts): keep the three files the pages use',
  },
] as const;

const spaces = [
  ['1', 4, 'w-1'],
  ['2', 8, 'w-2'],
  ['3', 12, 'w-3'],
  ['4', 16, 'w-4'],
  ['5', 24, 'w-5'],
  ['6', 32, 'w-6'],
  ['7', 48, 'w-7'],
  ['8', 64, 'w-8'],
  ['9', 96, 'w-9'],
] as const;

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="grid gap-5 border-t border-rule-strong py-7">
      <div className="grid gap-1">
        <h2 id={id} className="text-lg font-medium">
          {title}
        </h2>
        {intro && <p className="max-w-measure text-ink-muted">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid content-start justify-items-start gap-2">
      {children}
      <span className="text-xs text-ink-muted">{label}</span>
    </div>
  );
}

export default function StyleguidePage() {
  const hex = colourTokens();
  return (
    <main id="main" className="mx-auto max-w-page px-4 py-7 md:px-6">
      <header className="grid gap-3 border-b-2 border-ink pb-5">
        <h1 className="font-cond text-xl font-medium">Styleguide for the speed case study</h1>
        <p className="max-w-measure text-ink-muted">
          Tokens and components of the report, set like a materials lab test sheet. {sampleNote}
        </p>
      </header>

      <Section
        id="palette"
        title="Palette"
        intro="Paper, ink and one green for improvements. Red means a number got worse, nothing else."
      >
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {palette.map((p) => (
            <li key={p.token} className="grid grid-cols-[64px_1fr] items-start gap-3">
              <span className={`aspect-square border border-rule ${swatchBg[p.token]}`} />
              <span className="grid text-sm">
                <code className="font-mono">--color-{p.token}</code>
                <code className="font-mono text-ink-muted">{hex[p.token]}</code>
                <span className="text-xs text-ink-muted">{p.use}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <caption className="pb-2 text-left font-medium">
              Contrast of every text pair the report uses
            </caption>
            <thead>
              <tr className="border-b border-rule-strong text-left">
                <th scope="col" className="label-caps py-2 pr-3">
                  Sample
                </th>
                <th scope="col" className="label-caps py-2 pr-3">
                  Text on background
                </th>
                <th scope="col" className="label-caps py-2 pr-3">
                  Where
                </th>
                <th scope="col" className="label-caps py-2 pr-3 text-right">
                  Ratio
                </th>
                <th scope="col" className="label-caps py-2 text-right">
                  Needs
                </th>
              </tr>
            </thead>
            <tbody>
              {textPairs.map((p) => (
                <tr key={`${p.fg}-${p.bg}-${p.min}`} className="rule-b">
                  <td className="py-2 pr-3">
                    {p.min < 4.5 ? (
                      <span className={`inline-block px-2 ${swatchBg[p.bg]}`}>
                        <span
                          className={`inline-block h-4 w-6 border-2 align-middle ${pairBorder[p.fg]}`}
                        />
                      </span>
                    ) : (
                      <span className={`px-2 ${pairText[p.fg]} ${swatchBg[p.bg]}`}>1.7 s</span>
                    )}
                  </td>
                  <td className="py-2 pr-3 font-mono">
                    {p.fg} on {p.bg}
                  </td>
                  <td className="py-2 pr-3">{p.where}</td>
                  <td className="py-2 pr-3 text-right">
                    {contrastRatio(hex[p.fg] ?? '', hex[p.bg] ?? '').toFixed(1)}:1
                  </td>
                  <td className="py-2 text-right">{p.min}:1</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        id="type"
        title="Type"
        intro="One superfamily: Fira Sans for text, Extra Condensed for titles and measured values, Fira Mono for code and commit hashes."
      >
        <div className="grid">
          {typeSteps.map((t) => (
            <div
              key={t.token + t.role}
              className="rule-b grid gap-1 py-4 md:grid-cols-[14rem_1fr] md:items-baseline md:gap-5"
            >
              <span className="text-xs text-ink-muted">
                <code className="font-mono">{t.token}</code> · {t.px} px
                <br />
                {t.role}
              </span>
              <span className={`${t.cls} [text-wrap:balance]`}>{t.sample}</span>
            </div>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="grid content-start gap-3">
            <h3 className="text-md font-medium">Small-caps labels</h3>
            <p className="text-sm text-ink-muted">
              Mozilla’s Fira Sans Medium, subset and renamed Label Sans RL as its licence asks, with
              true small caps. Title-block and table-header labels only. Synthesis is switched off,
              so a font without small caps would show plain lowercase here.
            </p>
            <div
              className="grid gap-2 border border-rule bg-sheet p-4"
              data-testid="smallcaps-test"
            >
              <span className="label-caps w-fit text-lg" data-testid="smallcaps-real">
                Test date · Runs · Chrome
              </span>
              <span
                className="w-fit text-lg font-medium tracking-label"
                data-testid="smallcaps-plain"
              >
                Test date · Runs · Chrome
              </span>
              <span className="text-xs text-ink-muted">
                Top: all-small-caps. Bottom: the same text without.
              </span>
            </div>
          </div>
          <div className="grid content-start gap-3">
            <h3 className="text-md font-medium">Tabular numerals</h3>
            <p className="text-sm text-ink-muted">
              Every digit has the same width, so a column of values lines up at the decimal point.
            </p>
            <table
              className="w-full max-w-measure border-collapse text-base"
              data-testid="tabular-test"
            >
              <thead>
                <tr className="border-b border-rule-strong">
                  <th scope="col" className="label-caps py-2 text-left text-sm">
                    Metric
                  </th>
                  <th scope="col" className="label-caps py-2 text-right text-sm">
                    Before
                  </th>
                </tr>
              </thead>
              <tbody>
                {sampleColumn.map((c) => {
                  const f = formatMetric(c.raw, c.kind);
                  return (
                    <tr key={c.label} className="rule-b">
                      <th scope="row" className="py-2 text-left font-normal">
                        {c.label}
                      </th>
                      <td className="py-2 text-right" data-testid="tabular-value">
                        {f.value}
                        <span className="unit inline-block w-6 text-left">
                          {f.unit && ` ${f.unit}`}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="text-sm">
              <span data-testid="digits-1">1111111</span> and{' '}
              <span data-testid="digits-8">8888888</span> have the same width.
            </p>
          </div>
        </div>
      </Section>

      <Section
        id="space"
        title="Spacing, radius and rules"
        intro="A 4 px scale. Square corners except buttons and inputs at 2 px. Depth comes from rules, not shadows."
      >
        <div className="grid gap-2">
          {spaces.map(([n, px, w]) => (
            <div key={n} className="grid grid-cols-[5rem_3rem_1fr] items-center gap-3 text-sm">
              <code className="font-mono">spacing-{n}</code>
              <span className="text-ink-muted">{px} px</span>
              <span className={`h-3 bg-ink ${w}`} />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-5 text-sm">
          <div className="grid min-h-8 place-items-center px-5 rounded-0 border border-rule bg-sheet">
            radius-0 · 0
          </div>
          <div className="grid min-h-8 place-items-center px-5 rounded-1 border border-rule-strong bg-sheet">
            radius-1 · 2 px
          </div>
          <div className="grid min-h-8 place-items-center px-5 border-b-2 border-ink bg-sheet">
            2 px ink rule
          </div>
          <div className="grid min-h-8 place-items-center px-5 bg-sheet shadow-pop">
            shadow-pop · menu only
          </div>
        </div>
      </Section>

      <Section
        id="title-block"
        title="Title block"
        intro="The top of the report: test ID, date, tester, tool versions, conditions and the two commit hashes."
      >
        <TitleBlock fields={sampleTitleBlock} caption={sampleNote} />
      </Section>

      <Section
        id="measured"
        title="Measured value"
        intro="A big condensed number with its unit and label. Four states."
      >
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <State label="Default: no comparison">
            <MeasuredValue label={s.plain.label} value={s.plain.value} kind={s.plain.kind} />
          </State>
          <State label="Improved">
            <MeasuredValue
              label={s.improved.label}
              value={s.improved.after}
              kind={s.improved.kind}
              compare={{ before: s.improved.before, spread: s.improved.spread }}
            />
          </State>
          <State label="Regressed">
            <MeasuredValue
              label={s.regressed.label}
              value={s.regressed.after}
              kind={s.regressed.kind}
              compare={{ before: s.regressed.before, spread: s.regressed.spread }}
            />
          </State>
          <State label="Within noise">
            <MeasuredValue
              label={s.noise.label}
              value={s.noise.after}
              kind={s.noise.kind}
              compare={{ before: s.noise.before, spread: s.noise.spread }}
            />
          </State>
        </div>
        <h3 className="text-md font-medium">Before and after pair</h3>
        <div className="grid gap-6 md:grid-cols-2">
          <BeforeAfter {...s.improved} />
          <BeforeAfter {...s.score} />
        </div>
      </Section>

      <Section
        id="delta"
        title="Delta badge"
        intro="Sign, arrow and word. Colour repeats the meaning but never carries it alone."
      >
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <State label="Improved, time">
            <DeltaBadge {...s.improved} />
          </State>
          <State label="Improved, bytes">
            <DeltaBadge {...s.bytes} />
          </State>
          <State label="Improved, score">
            <DeltaBadge {...s.score} />
          </State>
          <State label="Regressed">
            <DeltaBadge {...s.regressed} />
          </State>
          <State label="Within noise">
            <DeltaBadge {...s.noise} />
          </State>
          <State label="No run overlaps, size uncertain">
            <DeltaBadge {...s.noise} apart />
          </State>
        </div>
      </Section>

      <Section id="buttons" title="Buttons and links">
        <div className="grid gap-5">
          <div className="flex flex-wrap gap-5">
            <State label="Primary">
              <Button>Download raw data</Button>
            </State>
            <State label="Hover">
              <Button force="hover">Download raw data</Button>
            </State>
            <State label="Pressed">
              <Button force="active">Download raw data</Button>
            </State>
            <State label="Focus">
              <Button force="focus">Download raw data</Button>
            </State>
            <State label="Disabled">
              <Button disabled>Download raw data</Button>
            </State>
          </div>
          <div className="flex flex-wrap gap-5">
            <State label="Secondary">
              <Button variant="secondary">
                <Icon name="play" size={20} />
                Play the comparison
              </Button>
            </State>
            <State label="Hover">
              <Button variant="secondary" force="hover">
                <Icon name="play" size={20} />
                Play the comparison
              </Button>
            </State>
            <State label="Pressed">
              <Button variant="secondary" force="active">
                <Icon name="play" size={20} />
                Play the comparison
              </Button>
            </State>
            <State label="Focus">
              <Button variant="secondary" force="focus">
                <Icon name="play" size={20} />
                Play the comparison
              </Button>
            </State>
            <State label="Disabled">
              <Button variant="secondary" disabled>
                <Icon name="play" size={20} />
                Play the comparison
              </Button>
            </State>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <State label="Link">
              <TextLink href="#method">Read the method</TextLink>
            </State>
            <State label="Hover: thicker underline">
              <TextLink href="#method" force="hover">
                Read the method
              </TextLink>
            </State>
            <State label="Visited">
              <TextLink href="#method" force="visited">
                Read the method
              </TextLink>
            </State>
            <State label="Focus">
              <TextLink href="#method" force="focus">
                Read the method
              </TextLink>
            </State>
            <State label="External">
              <TextLink href="#store" external>
                Open the fast version
              </TextLink>
            </State>
          </div>
        </div>
      </Section>

      <Section
        id="code"
        title="Code excerpt"
        intro="Under 15 lines from the diff. Added lines carry a plus and the tint; removed lines a minus and red."
      >
        <div className="max-w-measure min-w-0">
          <CodeExcerpt file={sampleExcerpt.file} lines={sampleExcerpt.lines} />
        </div>
      </Section>

      <Section
        id="headline"
        title="Headline numbers"
        intro="Green only when both numbers got better. Otherwise plain, with the change spelled out."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <Headline
            rows={[
              { label: 'LCP', kind: 'seconds', delta: delta(9600, 1700) },
              { label: 'Score', kind: 'score', delta: delta(0.21, 0.97) },
            ]}
          />
          <Headline
            rows={[
              { label: 'LCP', kind: 'seconds', delta: delta(1700, 2600) },
              { label: 'Score', kind: 'score', delta: delta(0.96, 0.97, true) },
            ]}
          />
        </div>
      </Section>

      <Section id="tables" title="Metric table and fix log" intro={sampleNote}>
        <div className="grid grid-cols-1 gap-6">
          <MetricTable
            caption="An improved, a regressed and a within-noise row"
            rows={['lcpMs', 'cls', 'fcpMs']}
            changes={{
              ...sampleSummary.overall,
              lcpMs: delta(9600, 1700),
              cls: delta(0.01, 0.04),
              fcpMs: delta(1100, 1050, true),
            }}
          />
          <FixLog steps={sampleSummary.steps.slice(0, 2)} />
        </div>
      </Section>

      <Section id="chart" title="Step-down chart" intro={sampleNote}>
        <div className="max-w-measure">
          <StepDownChart
            title="LCP after each fix"
            steps={sampleSummary.steps}
            metric="lcpMs"
            kind="seconds"
          />
        </div>
      </Section>

      <Section
        id="film"
        title="Filmstrip"
        intro="The report shows it with its pictures. Without them it says so."
      >
        <Filmstrip />
      </Section>

      <Section id="fix" title="Fix section" intro={sampleNote}>
        <FixSection fix={fixes[1]!} step={sampleSummary.steps[1]!} />
      </Section>

      <Section
        id="icons"
        title="Icons"
        intro="The whole Lucide set the report uses, 16 px in text, 1.5 px stroke."
      >
        <ul className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
          {(Object.keys(iconBodies) as IconName[]).map((name) => (
            <li key={name} className="flex items-center gap-2">
              <Icon name={name} />
              <code className="font-mono">{name}</code>
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
