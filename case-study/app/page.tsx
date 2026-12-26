import type { Metadata } from 'next';
import { Filmstrip } from '@/components/Filmstrip';
import { FixLog } from '@/components/FixLog';
import { Headline } from '@/components/Headline';
import { MetricTable } from '@/components/MetricTable';
import { Page } from '@/components/Page';
import { PagesTable } from '@/components/PagesTable';
import { StepDownChart } from '@/components/StepDownChart';
import { StoreLinks } from '@/components/StoreLinks';
import { TextLink } from '@/components/TextLink';
import { TitleBlock } from '@/components/TitleBlock';
import { honestNote, title } from '@/content/site';
import { env } from '@/lib/env';
import { formatMetric } from '@/lib/format';
import { range, reportRows } from '@/lib/metrics';
import { homeMetrics } from '../../measure/stats';
import { loadSummary } from '@/lib/results';
import { titleBlock } from '@/lib/title-block';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const wide = 'mx-auto max-w-page px-4 md:px-6';
const heading = 'font-cond text-lg font-medium';

export default function ReportPage() {
  const { summary } = loadSummary();
  const { lcpMs, score } = summary.overall;
  if (!lcpMs || !score) throw new Error('The summary has no LCP or score.');
  const { before, after } = summary;
  const slowPage = (url: string) => {
    const page = before.urls.find((u) => u.url === url);
    if (!page) throw new Error(`The summary has no result for ${url}.`);
    return page;
  };
  const about = slowPage('/about').cls;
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
            (when the biggest thing on screen has loaded) on a simulated phone with a slow
            connection, without changing how the store looks.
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
          caption="Home page, middle of all runs, with the lowest and highest run in small print. Lower is better for every row."
          rows={reportRows}
          changes={summary.overall}
          runs={{ before: homeMetrics(before), after: homeMetrics(after) }}
        />
        <div className="mt-4 grid max-w-measure gap-3">
          <p>
            Taps and blocking time hardly changed. Both were already good in the slow store on this
            fast computer, so this study does not show faster taps.
          </p>
          <p>
            The slow home page jumped in every run and the fast one in none. By how much it got
            better is uncertain, because one slow run jumped much further than the others.
          </p>
        </div>
        <p className="mt-3 text-sm">
          “Good”, “needs improvement” and “poor” are Google’s own limits.{' '}
          <TextLink href="/method">How this was measured</TextLink>
        </p>
      </section>

      <section className={`${wide} pb-7`} aria-labelledby="pages">
        <h2 id="pages" className={heading}>
          All four pages
        </h2>
        <p className="mt-2 max-w-measure">
          Each page was tested {before.settings.runs} times per version. The large number is the
          middle run; the small print shows the lowest and the highest.
        </p>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          <PagesTable metric="score" before={before.urls} after={after.urls} />
          <PagesTable metric="lcpMs" before={before.urls} after={after.urls} />
          <PagesTable metric="cls" before={before.urls} after={after.urls} />
        </div>
        <p className="mt-4 max-w-measure">
          The slow store is not equally slow each time. Its product page scored anywhere from{' '}
          {range(slowPage('/product/ancoats-lounge-chair').score, 'score')}. The jumps make the
          difference: on the About page the same photo moved the text by{' '}
          {formatMetric(about.min, 'cls').value} in some runs and by{' '}
          {formatMetric(about.max, 'cls').value} in others, with the same code.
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
            differ from the calculated ones above. Black means that nothing had been drawn yet.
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
            title="Score, home page, after each fix"
            steps={summary.steps}
            metric="score"
            kind="score"
          />
        </div>
        <FixLog steps={summary.steps} />
        <p className="mt-3 max-w-measure text-sm">
          LCP is when the biggest thing on screen has loaded. “Within noise” means the change is
          smaller than the difference between two runs of the same test. “Better in every run, size
          uncertain” means that too, but every run after the fix beat every run before it. Several
          fixes did not move the score. <TextLink href="/fixes">What each of them was for</TextLink>
        </p>
      </section>

      <section className={`${wide} py-6`} aria-labelledby="stores">
        <h2 id="stores" className={`${heading} pb-4`}>
          See for yourself
        </h2>
        <StoreLinks />
        <p className="mt-5 text-md">
          <TextLink href={env.repoUrl} external>
            Code on GitHub
          </TextLink>
        </p>
      </section>
    </Page>
  );
}
