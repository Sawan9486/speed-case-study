import type { Metadata } from 'next';
import { Filmstrip } from '@/components/Filmstrip';
import { FixLog } from '@/components/FixLog';
import { Headline } from '@/components/Headline';
import { Icon } from '@/components/Icon';
import { MetricTable } from '@/components/MetricTable';
import { Page } from '@/components/Page';
import { StepDownChart } from '@/components/StepDownChart';
import { StoreLinks } from '@/components/StoreLinks';
import { TextLink } from '@/components/TextLink';
import { TitleBlock } from '@/components/TitleBlock';
import { approach, honestNote, title, youGet, youSend } from '@/content/site';
import { env } from '@/lib/env';
import { formatMetric } from '@/lib/format';
import { reportRows } from '@/lib/metrics';
import { loadSummary } from '@/lib/results';
import { titleBlock } from '@/lib/title-block';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const wide = 'mx-auto max-w-page px-4 md:px-6';
const heading = 'font-cond text-lg font-medium';

export default function ReportPage() {
  const { summary } = loadSummary();
  const { lcpMs, score } = summary.overall;
  if (!lcpMs || !score) throw new Error('The summary has no LCP or score.');
  const said = (raw: number) => {
    const { value, unit } = formatMetric(raw, 'seconds');
    return `${value} ${unit}`;
  };
  return (
    <Page current="/">
      {/* On a phone the result comes first, the test conditions after it. */}
      <div className={`${wide} grid gap-5 py-5 lg:grid-cols-12 lg:py-6`}>
        <div className="grid content-start gap-4 lg:col-span-7">
          <h1 className="font-cond text-lg font-medium md:text-xl">{title}</h1>
          <p className="max-w-measure text-base md:text-md">
            Eleven fixes took the home page from {said(lcpMs.before)} to {said(lcpMs.after)} LCP
            (when the biggest thing on screen has loaded) on a mid-range phone, without changing how
            the store looks.
          </p>
        </div>
        <div className="lg:col-span-5 lg:row-span-2">
          <Headline
            rows={[
              { label: 'LCP, home page', kind: 'seconds', delta: lcpMs },
              { label: 'Lighthouse score out of 100', kind: 'score', delta: score },
            ]}
          />
        </div>
        <p className="max-w-measure self-end border-l-2 border-improve bg-sheet p-4 italic lg:col-span-7">
          {honestNote}
        </p>
        <div className="lg:col-span-12">
          <TitleBlock fields={titleBlock(summary)} />
        </div>
      </div>

      <section className={`${wide} py-6`} aria-labelledby="results">
        <h2 id="results" className={heading}>
          Before and after
        </h2>
        <MetricTable
          caption="Home page, middle of all runs. Lower is better for every row."
          rows={reportRows}
          changes={summary.overall}
        />
        <p className="mt-3 text-sm">
          “Good”, “needs improvement” and “poor” are Google’s own limits.{' '}
          <TextLink href="/method">How this was measured</TextLink>
        </p>
      </section>

      <section className="border-y border-rule-strong bg-sheet py-6" aria-labelledby="film">
        <div className={`${wide} pb-4`}>
          <h2 id="film" className={heading}>
            What a visitor sees
          </h2>
          <p className="max-w-measure">
            The home page on a phone with a slow connection, one picture for each half second in
            which something changed. This is one recorded load with a real speed limit, so its times
            differ from the calculated ones above.
          </p>
        </div>
        <div className="mx-auto max-w-page">
          <Filmstrip before={summary.before.filmstrip} after={summary.after.filmstrip} />
        </div>
      </section>

      <section className={`${wide} py-7`} aria-labelledby="log">
        <h2 id="log" className={heading}>
          What each fix did
        </h2>
        <div className="mt-5 mb-6 grid gap-6 md:grid-cols-2">
          <StepDownChart
            title="LCP, home page, after each fix"
            steps={summary.steps}
            metric="lcpMs"
            kind="seconds"
          />
          <StepDownChart
            title="TBT, home page, after each fix"
            steps={summary.steps}
            metric="tbtMs"
            kind="millis"
          />
        </div>
        <FixLog steps={summary.steps} />
        <p className="mt-3 max-w-measure text-sm">
          LCP is when the biggest thing on screen has loaded, TBT how long the browser was too busy
          to respond. “Within noise” means the change is smaller than the difference between two
          runs of the same test. The numbers depend on the order of the fixes.
        </p>
      </section>

      <section className={`${wide} py-6`} aria-labelledby="stores">
        <h2 id="stores" className={`${heading} pb-4`}>
          See for yourself
        </h2>
        <StoreLinks />
      </section>

      <section className={`${wide} py-7`} aria-labelledby="your-site">
        <h2 id="your-site" className={heading}>
          How I’d approach your site
        </h2>
        <ol className="mt-4 max-w-measure border-t-2 border-ink">
          {approach.map((a, i) => (
            <li key={a.step} className="rule-b grid grid-cols-[3rem_1fr] py-3">
              <span aria-hidden="true" className="font-num text-lg font-light text-improve">
                {i + 1}
              </span>
              <span>
                <strong className="font-medium">{a.step}</strong> {a.text}
              </span>
            </li>
          ))}
        </ol>
        <dl className="mt-4 grid max-w-measure gap-3">
          <div>
            <dt className="font-medium">What you send</dt>
            <dd>{youSend}</dd>
          </div>
          <div>
            <dt className="font-medium">What you get</dt>
            <dd>{youGet}</dd>
          </div>
        </dl>
        <a
          href={env.contactUrl}
          target="_blank"
          rel="noopener"
          className="mt-5 inline-flex min-h-tap items-center gap-2 rounded-1 bg-improve px-5 py-3 text-md font-medium text-paper hover:bg-ink"
        >
          Ask me about your site
          <Icon name="external-link" size={20} />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </section>
    </Page>
  );
}
