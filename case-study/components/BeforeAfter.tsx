import { formatMetric, outcome, type MetricKind } from '@/lib/format';
import { Icon } from './Icon';

type Props = { label: string; before: number; after: number; spread: number; kind: MetricKind };

/** Before value muted, an arrow, then the after value in ink or green. */
export function BeforeAfter({ label, before, after, spread, kind }: Props) {
  const b = formatMetric(before, kind);
  const a = formatMetric(after, kind);
  const state = outcome(before, after, spread, kind);
  const afterTone =
    state === 'improved' ? 'text-improve' : state === 'regressed' ? 'text-regress' : 'text-ink';
  return (
    <div className="grid gap-1">
      <span className="label-caps text-sm text-ink-muted">{label}</span>
      <p className="flex flex-wrap items-baseline gap-x-3 font-num font-light">
        <span className="text-lg text-ink-muted">
          <span className="sr-only">Before: </span>
          {b.value}
          {b.unit && <span className="unit">{` ${b.unit}`}</span>}
        </span>
        <Icon name="arrow-down" className="-rotate-90 self-center text-ink-muted" size={20} />
        <span className={`text-num ${afterTone}`}>
          <span className="sr-only">After: </span>
          {a.value}
          {a.unit && <span className="unit">{` ${a.unit}`}</span>}
        </span>
      </p>
    </div>
  );
}
