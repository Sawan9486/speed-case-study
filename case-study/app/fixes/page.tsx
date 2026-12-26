import type { Metadata } from 'next';
import { FixSection } from '@/components/FixSection';
import { Page } from '@/components/Page';
import { fixes } from '@/content/fixes';
import { loadSummary } from '@/lib/results';

export const metadata: Metadata = {
  title: 'The eleven fixes',
  description:
    'What was slow, where you see it on real sites, what changed in the code and what it did to the numbers. One commit per fix.',
  alternates: { canonical: '/fixes' },
};

export default function FixesPage() {
  const { summary } = loadSummary();
  return (
    <Page current="/fixes">
      <div className="mx-auto max-w-page px-4 py-6 md:px-6">
        <h1 className="font-cond text-lg font-medium md:text-xl">Eleven fixes, one at a time</h1>
        <p className="mt-3 mb-6 max-w-measure">
          Each fix is one commit, measured against the commit before it. A change smaller than the
          difference between two runs of the same test is called noise, unless every run after the
          fix beat every run before it. Then the direction is clear and only the size is uncertain.
          The numbers depend on the order: a fix can look small because an earlier one did most of
          the work. Some fixes did not move the score at all. They stay in, with what they were for.
        </p>
        {fixes.map((fix) => {
          const step = summary.steps.find((s) => s.fixId === fix.id);
          return step ? (
            <FixSection key={fix.id} fix={fix} step={step} />
          ) : (
            <p key={fix.id} id={fix.id} className="border-t border-rule-strong py-6">
              {fix.id}: {fix.title}. Not measured yet.
            </p>
          );
        })}
      </div>
    </Page>
  );
}
