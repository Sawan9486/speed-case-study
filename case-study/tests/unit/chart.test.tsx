import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StepDownChart } from '@/components/StepDownChart';
import sample from '@/fixtures/results/summary.json';
import { summarySchema } from '../../../measure/schema';

const { steps } = summarySchema.parse(sample);

describe('StepDownChart', () => {
  const html = renderToStaticMarkup(
    <StepDownChart steps={steps} metric="lcpMs" kind="seconds" title="LCP" />,
  );
  const widths = [...html.matchAll(/<rect width="([\d.]+)"/g)].map((m) => Number(m[1]));

  it('has one bar for the slow store and one for each fix', () => {
    expect(widths).toHaveLength(steps.length + 1);
  });

  it('draws bars in proportion, the longest one full width', () => {
    const values = [steps[0]!.changes.lcpMs!.before, ...steps.map((s) => s.changes.lcpMs!.after)];
    const max = Math.max(...values);
    expect(Math.max(...widths)).toBe(100);
    widths.forEach((w, i) => expect(w).toBeCloseTo((values[i]! / max) * 100, 5));
  });

  it('writes nothing when the metric was not measured', () => {
    expect(
      renderToStaticMarkup(<StepDownChart steps={[]} metric="score" kind="score" title="Score" />),
    ).toBe('');
  });
});
