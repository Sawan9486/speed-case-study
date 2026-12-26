import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Page } from '@/components/Page';
import { PipelineDiagram } from '@/components/PipelineDiagram';
import { Targets } from '@/components/Targets';
import { TextLink } from '@/components/TextLink';
import { limits } from '@/content/site';
import { env } from '@/lib/env';
import { formatMetric, NOTICEABLE_MS } from '@/lib/format';
import { loadSummary } from '@/lib/results';

export const metadata: Metadata = {
  title: 'Method',
  description:
    'How the numbers were made, with which tools and settings, and what they can’t tell you.',
  alternates: { canonical: '/method' },
};

const heading = 'font-cond text-lg font-medium';

function List({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="mt-3 border-t-2 border-ink">
      {rows.map(([label, value]) => (
        <div key={label} className="rule-b grid gap-x-5 py-2 md:grid-cols-[14rem_1fr]">
          <dt className="font-medium">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function MethodPage() {
  const { summary } = loadSummary();
  const { tools, settings, machine, urls } = summary.before;
  const speed = machine.benchmarkIndex;
  const noticeable = formatMetric(NOTICEABLE_MS, 'millis');
  return (
    <Page current="/method">
      <div className="mx-auto grid max-w-page gap-7 px-4 py-6 md:px-6">
        <div>
          <h1 className="font-cond text-lg font-medium md:text-xl">How this was measured</h1>
          <p className="mt-3 max-w-measure">
            Every version of the shop was built and tested in the same way, on the same computer,
            one after the other. The numbers on this site are read from the result files when the
            site is built. None is typed in by hand. The slow store was made slow on purpose, and
            the phone and its network are simulated on a Mac.
          </p>
        </div>
        <PipelineDiagram runs={settings.runs} />
        <section aria-labelledby="conditions">
          <h2 id="conditions" className={heading}>
            Test conditions
          </h2>
          <List
            rows={[
              ['Pages', urls.map((u) => u.url).join(', ')],
              [
                'Device',
                `Lighthouse’s mid-range phone, simulated, processor ${settings.cpuSlowdown} times slower than the computer`,
              ],
              [
                'Network',
                `Slow 4G, simulated: ${settings.rttMs} ms round trip, ${(settings.throughputKbps / 1024).toFixed(1)} Mbit/s down`,
              ],
              ['Runs', `${settings.runs} for each page and version`],
              [
                'The number shown',
                'The median: the middle one when all runs are sorted. The report shows the lowest and highest next to it.',
              ],
              [
                'Within noise',
                'A change smaller than the gap between the fastest and the slowest run, before or after, whichever gap is larger',
              ],
              [
                'Better in every run, size uncertain',
                'The change is within noise by the rule above, but the worst run after is still better than the best run before. The direction is clear, the size is not. The same rule holds for every metric, and for worse. This label was added after the results were in. The rule for calling something faster or smaller did not change.',
              ],
              [
                'Hardly changed',
                `Taps and blocking time that differ by less than ${noticeable.value} ${noticeable.unit}. Nobody notices that, so it is not called faster. The same goes for any change that rounds to zero. This comes before the label above.`,
              ],
              [
                'Scripted taps',
                'Open the basket, change a filter, change a product photo. The slowest of the three is shown.',
              ],
              [
                'Second visit',
                'The home page once more in the same browser, counting what it downloads',
              ],
            ]}
          />
        </section>
        <section aria-labelledby="photos">
          <h2 id="photos" className={heading}>
            The photos in the slow shop
          </h2>
          <div className="mt-3 grid max-w-measure gap-3">
            <p>
              Every photo is 2,400 pixels on its long side, saved as a JPEG at quality 88. That is
              an ordinary export for the web, and what a small shop puts online when it uploads a
              photographer’s files as they are. It suits a large screen and is far too big for a
              phone.
            </p>
            <p>
              The rule was chosen once, is the same for every photo, and was not adjusted to get a
              certain result. An earlier draft used the downloads from Unsplash at full size. That
              made the home page heavier than almost any real shop, so the photos were made smaller
              before the official measurement.
            </p>
            <p>The fast shop makes its photos from the same files.</p>
          </div>
        </section>
        <section aria-labelledby="tools">
          <h2 id="tools" className={heading}>
            Tools and computer
          </h2>
          <List
            rows={[
              ['Lighthouse', tools.lighthouse],
              ['Lighthouse CI', tools.lhci],
              ['Chrome', tools.chrome],
              ['Node', tools.node],
              ['Computer', `${machine.name}, ${machine.cpu}`],
              ['System', machine.os],
              [
                'Speed during the test',
                `${speed.median} on Lighthouse’s own scale, from ${speed.min} to ${speed.max}`,
              ],
              ['PageSpeed Insights', 'Not used yet. It needs the live shops.'],
              ['WebPageTest', 'Not used yet. It needs the live shops and a free plan.'],
            ]}
          />
        </section>
        <section aria-labelledby="goals">
          <h2 id="goals" className={heading}>
            Goals and results
          </h2>
          <p className="mt-3 max-w-measure">
            Set before the work began, for the home page of the finished store. A missed goal stays
            in the table.
          </p>
          <Targets results={summary.overall} />
        </section>
        <section aria-labelledby="limits">
          <h2 id="limits" className={heading}>
            What these numbers can’t tell you
          </h2>
          <ol className="mt-3 max-w-measure list-decimal space-y-3 pl-5">
            {limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="raw">
          <h2 id="raw" className={heading}>
            Check it yourself
          </h2>
          <ul className="mt-3 grid gap-2">
            <li>
              <TextLink href={`${env.repoUrl}/tree/main/results`} external>
                All results, with the raw Lighthouse reports in one archive
              </TextLink>
            </li>
            <li>
              <TextLink href={`${env.repoUrl}/tree/main/measure`} external>
                The measuring scripts
              </TextLink>
            </li>
            <li>
              <TextLink href={`${env.repoUrl}/blob/main/store/SLOW_PATTERNS.md`} external>
                What was made slow, and why real sites have it
              </TextLink>
            </li>
          </ul>
        </section>
      </div>
    </Page>
  );
}
