import { directionWord, outcome, signed, type MetricKind, formatMetric } from '@/lib/format';
import { Icon } from './Icon';

type Props = { before: number; after: number; spread: number; kind: MetricKind };

const tone = {
  improved: 'text-improve',
  regressed: 'text-regress',
  noise: 'text-warn',
  slight: 'text-ink-muted',
  none: 'text-ink-muted',
} as const;

/** A change written as sign, arrow and word, never colour alone (DESIGN.md A.11). */
export function DeltaBadge({ before, after, spread, kind }: Props) {
  const delta = after - before;
  const result = outcome(before, after, spread, kind);
  const { unit } = formatMetric(delta, kind);
  let text: string;
  let icon: 'arrow-down' | 'arrow-up' | 'minus';
  if (result === 'noise') {
    text = 'within noise';
    icon = 'minus';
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
      <Icon name={icon} />
      {text}
    </span>
  );
}
