import { loadSummary } from '@/lib/results';
import { Icon } from './Icon';

/** On every page of a build without official results. Impossible to miss, by design. */
export function SampleNotice() {
  if (!loadSummary().isSample) return null;
  return (
    <aside aria-label="Notice" className="bg-regress p-4 text-paper" data-testid="sample-notice">
      <p className="mx-auto flex max-w-page items-center gap-3 text-md font-medium">
        <Icon name="circle-alert" size={20} className="shrink-0" />
        Sample numbers, not measurements. This build must not be published.
      </p>
    </aside>
  );
}
