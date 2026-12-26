import { directionWord, outcome, signed, type MetricKind, formatMetric } from '@/lib/format';
import { Icon } from './Icon';

type Props = { before: number; after: number; spread: number; apart?: boolean; kind: MetricKind };

const tone = {
  improved: 'text-improve',
  regressed: 'text-regress',
  better: 'text-ink',
  worse: 'text-regress',
  noise: 'text-warn',
  slight: 'text-ink-muted',
  none: 'text-ink-muted',
} as const;

/** A change written as sign, arrow and word, never colour alone (DESIGN.md A.11). */
export function DeltaBadge({ before, after, spread, apart, kind }: Props) {
  const delta = after - before;
  const result = outcome(before, after, spread, kind, apart);
  const { unit } = formatMetric(delta, kind);
  let text: string;
  let icon: 'arrow-down' | 'arrow-up' | 'minus';
  if (result === 'noise') {
    text = 'within noise';
    icon = 'minus';
  } else if (result === 'better' || result === 'worse') {
    text = `${result} in every run, size uncertain`;
    icon = delta < 0 ? 'arrow-down' : 'arrow-up';
  } else if (result === 'slight') {
    text = 'hardly changed';
    icon = 'minus';
  } else if (result === 'none') {
    text = 'no change';
    icon = 'minus';
  } else {
    text = `${signed(delta, kind)}${unit ? ` ${unit}` : ''} ${directionWord(delta, kind)}`;
    icon = delta < 0 ? 'arrow-down' : 'arrow-up';
  }
  return (
    <span className={`inline-flex items-center gap-1 text-sm font-medium ${tone[result]}`}>
      <Icon name={icon} className="shrink-0" />
      {text}
    </span>
  );
}
