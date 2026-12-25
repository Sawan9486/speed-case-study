import type { Summary } from '../../measure/schema';
import { formatMetric, lowerIsBetter, type MetricKind } from '@/lib/format';

type Props = {
  steps: Summary['steps'];
  metric: 'lcpMs' | 'score';
  kind: MetricKind;
  title: string;
};

/**
 * One bar for the slow store and one for each fix, drawn when the site is built (DESIGN.md A.8).
 * Plain HTML bars, so labels wrap and stay readable on a phone.
 */
export function StepDownChart({ steps, metric, kind, title }: Props) {
  const first = steps[0]?.changes[metric];
  if (!first) return null;
  const bars = [
    { id: 'Slow store', value: first.before },
    ...steps.flatMap((s) => {
      const change = s.changes[metric];
      return change ? [{ id: s.fixId, value: change.after }] : [];
    }),
  ];
  const max = Math.max(...bars.map((b) => b.value), 1);
  const gain = (v: number) => (lowerIsBetter(kind) ? v < first.before : v > first.before);
  const say = (v: number) => {
    const { value, unit } = formatMetric(v, kind);
    return `${value} ${unit}`.trim();
  };
  return (
    <figure>
      <figcaption className="pb-3 font-medium">{title}</figcaption>
      <ol className="grid gap-1">
        {bars.map((b, i) => (
          <li key={b.id} className="grid grid-cols-[5rem_1fr_4rem] items-center gap-3 text-sm">
            <span>{b.id}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 100 10"
              preserveAspectRatio="none"
              className="h-5 w-full"
            >
              <rect
                width={(b.value / max) * 100}
                height="10"
                className={
                  i === 0
                    ? 'fill-ink'
                    : i === bars.length - 1 && gain(b.value)
                      ? 'fill-improve'
                      : 'fill-rule-strong'
                }
              />
            </svg>
            <span className="text-right whitespace-nowrap">{say(b.value)}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
