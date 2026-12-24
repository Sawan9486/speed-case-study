import type { Delta } from '../../measure/schema';
import { compare } from '@/lib/metrics';
import { formatMetric, outcome, type MetricKind } from '@/lib/format';
import { DeltaBadge } from './DeltaBadge';

type Row = { label: string; kind: MetricKind; delta: Delta };

/** The two numbers that matter most. The panel is green only if both got better. */
export function Headline({ rows }: { rows: Row[] }) {
  const better = rows.every(
    ({ delta, kind }) =>
      outcome(delta.before, delta.after, compare(delta).spread, kind) === 'improved',
  );
  return (
    <div
      className={`grid grid-cols-2 gap-4 p-4 md:p-5 lg:grid-cols-1 ${better ? 'bg-improve text-paper' : 'bg-sheet text-ink'}`}
    >
      {rows.map(({ label, kind, delta }) => {
        const b = formatMetric(delta.before, kind);
        const a = formatMetric(delta.after, kind);
        return (
          <div key={label} className="grid content-start gap-1">
            <p className="text-sm font-medium">{label}</p>
            <p className="font-num text-num font-light">
              <span className="sr-only">After: </span>
              {a.value}
              {a.unit && <span className="text-[0.6em]">{` ${a.unit}`}</span>}
            </p>
            <p className="text-sm">
              {`before: ${b.value}${b.unit && ` ${b.unit}`}`}
              {!better && (
                <>
                  <br />
                  <DeltaBadge {...compare(delta)} kind={kind} />
                </>
              )}
            </p>
          </div>
        );
      })}
    </div>
  );
}
