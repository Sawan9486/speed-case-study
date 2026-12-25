import type { UrlResult } from '../../measure/schema';
import { formatMetric } from '@/lib/format';
import { metrics, range } from '@/lib/metrics';

type Name = 'score' | 'lcpMs' | 'cls';
type Props = { metric: Name; before: UrlResult[]; after: UrlResult[] };

const names: Record<string, string> = {
  '/': 'Home',
  '/shop/living': 'Living room',
  '/product/ancoats-lounge-chair': 'Product',
  '/about': 'About',
};

/** One metric on every page that was tested: the middle run, and under it how far the runs differ. */
export function PagesTable({ metric, before, after }: Props) {
  const m = metrics[metric];
  if (!m) return null;
  const cell = (page?: UrlResult) => {
    const runs = page?.[metric];
    if (!runs) return null;
    const { value, unit } = formatMetric(runs.median, m.kind);
    const between = range(runs, m.kind);
    return (
      <>
        <span className="text-md whitespace-nowrap">{`${value} ${unit}`.trim()}</span>
        {between && (
          <span className="block text-xs whitespace-nowrap text-ink-muted">{between}</span>
        )}
      </>
    );
  };
  return (
    <table className="w-full border-collapse" data-pages={metric}>
      <caption className="pb-2 text-left font-medium">{m.short}</caption>
      <thead>
        <tr className="label-caps border-b-2 border-ink text-sm">
          <th scope="col" className="py-2 text-left">
            Page
          </th>
          <th scope="col" className="px-2 py-2 text-right">
            Before
          </th>
          <th scope="col" className="py-2 text-right">
            After
          </th>
        </tr>
      </thead>
      <tbody>
        {before.map((b) => (
          <tr key={b.url} className="rule-b align-baseline">
            <th scope="row" className="py-2 text-left font-normal">
              {names[b.url] ?? b.url}
            </th>
            <td className="px-2 py-2 text-right text-ink-muted">{cell(b)}</td>
            <td className="py-2 text-right">{cell(after.find((a) => a.url === b.url))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
