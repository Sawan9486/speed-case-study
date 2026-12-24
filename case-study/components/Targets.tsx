import type { Summary, SummaryMetric } from '../../measure/schema';
import { formatMetric, lowerIsBetter } from '@/lib/format';
import { metrics, reportRows, targets } from '@/lib/metrics';

const cell = 'rule-b py-2 align-baseline';

/** The goals set before the work began, next to what came out. Missed goals stay in. */
export function Targets({ results }: { results: Summary['overall'] }) {
  const rows: SummaryMetric[] = ['score', ...reportRows];
  return (
    <table className="mt-3 w-full max-w-measure border-collapse text-sm md:text-base">
      <caption className="sr-only">Goals for the home page and what came out</caption>
      <thead>
        <tr className="label-caps border-b-2 border-ink text-sm">
          <th scope="col" className="py-2 text-left">
            Metric
          </th>
          <th scope="col" className="px-2 py-2 text-right">
            Goal
          </th>
          <th scope="col" className="px-2 py-2 text-right">
            Result
          </th>
          <th scope="col" className="py-2 text-right">
            Reached
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((name) => {
          const m = metrics[name];
          const goal = targets[name];
          const result = results[name]?.after;
          if (!m || goal === undefined || result === undefined) return null;
          const lower = lowerIsBetter(m.kind);
          const reached = lower ? result <= goal : result >= goal;
          const g = formatMetric(goal, m.kind);
          const r = formatMetric(result, m.kind);
          return (
            <tr key={name}>
              <th scope="row" className={`${cell} text-left font-normal`}>
                {m.short}
              </th>
              <td className={`${cell} px-2 text-right whitespace-nowrap text-ink-muted`}>
                {`${lower ? 'max.' : 'min.'} ${g.value} ${g.unit}`}
              </td>
              <td className={`${cell} px-2 text-right whitespace-nowrap`}>
                {`${r.value} ${r.unit}`}
              </td>
              <td
                className={`${cell} text-right font-medium ${reached ? 'text-improve' : 'text-regress'}`}
              >
                {reached ? 'yes' : 'no'}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
