import type { Summary } from '../../measure/schema';
import { fixes } from '@/content/fixes';
import { compare } from '@/lib/metrics';
import { DeltaBadge } from './DeltaBadge';

/** Every commit in order, with what it did to the two metrics people feel most. */
export function FixLog({ steps }: { steps: Summary['steps'] }) {
  return (
    <table className="w-full border-collapse">
      <caption className="pb-3 text-left text-sm text-ink-muted">
        In the order the fixes were made, each against the one before
      </caption>
      <thead>
        <tr className="label-caps border-b-2 border-ink text-sm">
          <th scope="col" className="py-2 pr-3 text-left">
            Fix
          </th>
          <th scope="col" className="px-3 py-2 text-left">
            LCP
          </th>
          <th scope="col" className="py-2 pl-3 text-left">
            TBT
          </th>
        </tr>
      </thead>
      <tbody>
        {steps.map((s) => {
          const fix = fixes.find((f) => f.id === s.fixId);
          return (
            <tr key={s.fixId} className="rule-b hover:bg-sheet">
              <th scope="row" className="py-1 pr-3 text-left font-normal">
                <a
                  href={`/fixes#${s.fixId}`}
                  className="flex min-h-tap items-center gap-3 underline decoration-1 underline-offset-[0.2em] hover:decoration-2"
                >
                  <span className="hidden w-6 shrink-0 font-medium md:inline">{s.fixId}</span>
                  {fix?.title}
                </a>
              </th>
              <td className="px-3 py-2">
                {s.changes.lcpMs && <DeltaBadge {...compare(s.changes.lcpMs)} kind="seconds" />}
              </td>
              <td className="py-2 pl-3">
                {s.changes.tbtMs && <DeltaBadge {...compare(s.changes.tbtMs)} kind="millis" />}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
