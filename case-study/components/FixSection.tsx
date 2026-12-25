import type { Summary } from '../../measure/schema';
import type { Fix } from '@/content/fixes';
import { env } from '@/lib/env';
import { formatMetric, outcome } from '@/lib/format';
import { compare, fixRows, metrics } from '@/lib/metrics';
import { CodeExcerpt } from './CodeExcerpt';
import { DeltaBadge } from './DeltaBadge';
import { Icon } from './Icon';
import { TextLink } from './TextLink';

type Step = Summary['steps'][number];

/** Splits the metrics into those that moved more than the runs differ, and the rest. */
export function moved(changes: Step['changes']) {
  const all = fixRows.flatMap((name) => {
    const metric = metrics[name];
    const change = changes[name];
    if (!metric || !change) return [];
    const c = compare(change);
    return [{ metric, c, result: outcome(c.before, c.after, c.spread, metric.kind) }];
  });
  return {
    clear: all.filter((m) => m.result === 'improved' || m.result === 'regressed'),
    rest: all.filter((m) => m.result === 'noise' || m.result === 'none'),
  };
}

/** One fix as an engineering change notice (DESIGN.md A.7). */
export function FixSection({ fix, step }: { fix: Fix; step: Step }) {
  const { clear, rest } = moved(step.changes);
  return (
    <section
      id={fix.id}
      aria-labelledby={`${fix.id}-title`}
      className="grid grid-cols-1 scroll-mt-4 gap-4 border-t border-rule-strong py-6 target:border-l-2 target:border-l-improve target:pl-4 lg:grid-cols-12 lg:gap-x-5"
    >
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 lg:col-span-3 lg:block">
        <p className="font-num text-num font-light text-improve">{fix.id}</p>
        <p className="text-sm">Fixes pattern {fix.pattern}</p>
        <p className="text-sm">
          <Icon name="git-commit-horizontal" className="mr-1 inline-block align-[-0.125em]" />
          <TextLink href={`${env.repoUrl}/commit/${step.sha}`} external className="font-mono">
            {step.sha.slice(0, 7)}
          </TextLink>
        </p>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:col-span-9">
        <h2 id={`${fix.id}-title`} className="font-cond text-lg font-medium">
          {fix.title}
        </h2>
        <p className="max-w-measure">{fix.problem}</p>
        <p className="max-w-measure text-sm">
          <strong className="font-medium">Where you see this:</strong> {fix.seen}.
        </p>
        <div>
          <h3 className="font-medium">What changed</h3>
          <ul className="max-w-measure list-disc pl-5">
            {fix.changes.map((c) => (
              <li key={c}>{c}.</li>
            ))}
          </ul>
        </div>
        <CodeExcerpt file={fix.excerpt.file} lines={fix.excerpt.lines} />
        <div>
          <h3 className="font-medium">What it did to the home page</h3>
          {clear.length > 0 ? (
            <table className="mt-2 w-full max-w-measure border-collapse">
              <thead>
                <tr className="label-caps border-b-2 border-ink text-sm">
                  <th scope="col" className="py-2 text-left">
                    Metric
                  </th>
                  <th scope="col" className="px-3 py-2 text-right">
                    Was
                  </th>
                  <th scope="col" className="px-3 py-2 text-right">
                    Is
                  </th>
                  <th scope="col" className="hidden py-2 text-right md:table-cell">
                    Change
                  </th>
                </tr>
              </thead>
              <tbody>
                {clear.map(({ metric, c }) => {
                  const was = formatMetric(c.before, metric.kind);
                  const is = formatMetric(c.after, metric.kind);
                  return (
                    <tr key={metric.short} className="rule-b">
                      <th scope="row" className="py-2 text-left font-normal">
                        {metric.short}
                        {/* On a phone the change stands under the name. No width of its own: it may run on
                            under the numbers, where the row is empty. */}
                        <span className="block w-0 whitespace-nowrap md:hidden">
                          <DeltaBadge {...c} kind={metric.kind} />
                        </span>
                      </th>
                      <td className="px-3 py-2 text-right align-top whitespace-nowrap text-ink-muted">
                        {`${was.value} ${was.unit}`}
                      </td>
                      <td className="px-3 py-2 text-right align-top whitespace-nowrap">{`${is.value} ${is.unit}`}</td>
                      <td className="hidden py-2 text-right md:table-cell">
                        <DeltaBadge {...c} kind={metric.kind} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p className="mt-2 max-w-measure">
              Nothing that stands out from the difference between two runs of the same test.
            </p>
          )}
          {rest.length > 0 && (
            <p className="mt-2 max-w-measure text-sm text-ink-muted">
              No change, or within noise: {rest.map((m) => m.metric.short).join(', ')}.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
