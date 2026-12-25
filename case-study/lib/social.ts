import type { Summary } from '../../measure/schema';
import { formatMetric, type MetricKind } from './format';

/** The numbers on the link preview picture, and the same in words for people who can't see it. */
export function social({ overall }: Summary) {
  const { score, lcpMs } = overall;
  if (!score || !lcpMs) throw new Error('The summary has no LCP or score.');
  const say = (raw: number, kind: MetricKind) => {
    const { value, unit } = formatMetric(raw, kind);
    return `${value} ${unit}`.trim();
  };
  const rows = [
    {
      label: 'Main photo visible',
      before: say(lcpMs.before, 'seconds'),
      after: say(lcpMs.after, 'seconds'),
    },
    {
      label: 'Lighthouse score',
      before: say(score.before, 'score'),
      after: say(score.after, 'score'),
    },
  ];
  const note = 'Demo store, slow on purpose. Simulated phone.';
  const alt = `Speed case study. ${rows
    .map((r) => `${r.label}: before ${r.before}, after ${r.after}.`)
    .join(' ')} ${note}`;
  return { rows, note, alt };
}
