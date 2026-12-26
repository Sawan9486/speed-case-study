import { formatMetric, outcome, type MetricKind } from '@/lib/format';
import { DeltaBadge } from './DeltaBadge';

type Compare = { before: number; spread: number };

type Props = {
  label: string;
  value: number;
  kind: MetricKind;
  /** With a before value the number shows its outcome: improved, regressed or within noise. */
  compare?: Compare;
  size?: 'num' | 'num-xl';
};

const valueTone = {
  default: 'text-ink',
  improved: 'text-improve',
  regressed: 'text-regress',
  better: 'text-ink',
  worse: 'text-ink',
  noise: 'text-ink',
  slight: 'text-ink',
  none: 'text-ink',
} as const;

/** A measured value: small-caps label, a big condensed number, its unit and the change. */
export function MeasuredValue({ label, value, kind, compare, size = 'num' }: Props) {
  const { value: shown, unit } = formatMetric(value, kind);
  const state = compare ? outcome(compare.before, value, compare.spread, kind) : 'default';
  return (
    <div className="grid justify-items-start gap-1" data-state={state}>
      <span className="label-caps text-sm text-ink-muted">{label}</span>
      <span
        className={`font-num font-light ${size === 'num-xl' ? 'text-num lg:text-num-xl' : 'text-num'} ${valueTone[state]}`}
      >
        {shown}
        {unit && <span className="unit">{` ${unit}`}</span>}
      </span>
      {compare && (
        <DeltaBadge before={compare.before} after={value} spread={compare.spread} kind={kind} />
      )}
    </div>
  );
}
