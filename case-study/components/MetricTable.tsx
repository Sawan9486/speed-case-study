import type { Metric, SummaryMetric } from '../../measure/schema';
import { formatMetric, outcome, type MetricKind } from '@/lib/format';
import { compare, metrics, range, rating, type Changes } from '@/lib/metrics';
import { DeltaBadge } from './DeltaBadge';

const cell = 'rule-b px-3 py-2 align-baseline';
// As narrow as the number allows on a phone, so the explanation gets the room.
const number = `${cell} w-px text-right md:w-auto`;

function Value({
  raw,
  kind,
  limits,
  runs,
}: {
  raw: number;
  kind: MetricKind;
  limits?: [number, number];
  runs?: Metric;
}) {
  const between = range(runs, kind);
  const { value, unit } = formatMetric(raw, kind);
  return (
    <>
      <span className="text-md whitespace-nowrap">
        {value}
        {unit && <span className="unit">{` ${unit}`}</span>}
      </span>
      {limits && <span className="block text-xs text-ink-muted">{rating(raw, limits)}</span>}
      {between && (
        <span className="block text-xs text-ink-muted min-[375px]:whitespace-nowrap">
          {between}
        </span>
      )}
    </>
  );
}

/** Before, after and change. On a phone the explanation moves under the name (DESIGN.md A.7). */
export function MetricTable({
  caption,
  rows,
  changes,
  runs,
}: {
  caption: string;
  rows: SummaryMetric[];
  changes: Changes;
  /** All runs of both versions, to show how far they lie apart. */
  runs?: Record<'before' | 'after', Partial<Record<SummaryMetric, Metric>>>;
}) {
  return (
    <table className="w-full border-collapse bg-paper">
      <caption className="pb-3 text-left text-sm text-ink-muted">{caption}</caption>
      <thead>
        <tr className="label-caps border-b-2 border-ink text-sm">
          <th scope="col" className="px-3 py-2 text-left">
            Metric
          </th>
          <th scope="col" className="px-3 py-2 text-right">
            Before
          </th>
          <th scope="col" className="px-3 py-2 text-right">
            After
          </th>
          <th scope="col" className="hidden px-3 py-2 text-left md:table-cell">
            Change
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((name) => {
          const m = metrics[name];
          const d = changes[name];
          if (!m || !d) return null;
          const c = compare(d);
          const better = outcome(c.before, c.after, c.spread, m.kind, c.apart) === 'improved';
          return (
            <tr key={name} className="hover:bg-sheet">
              <th scope="row" className={`${cell} text-left font-normal`}>
                <span className="font-medium">{m.short}</span>
                <span className="block text-sm text-ink-muted">{m.gloss}</span>
                <span className="mt-1 block md:hidden">
                  <DeltaBadge {...c} kind={m.kind} />
                </span>
              </th>
              <td className={`${number} text-ink-muted`}>
                <Value raw={d.before} kind={m.kind} limits={m.limits} runs={runs?.before[name]} />
              </td>
              <td className={number}>
                <Value raw={d.after} kind={m.kind} limits={m.limits} runs={runs?.after[name]} />
              </td>
              <td
                className={`${cell} hidden whitespace-nowrap md:table-cell ${better ? 'bg-improve-tint' : ''}`}
              >
                <DeltaBadge {...c} kind={m.kind} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
