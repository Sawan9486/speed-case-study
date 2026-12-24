import type { Metadata } from 'next';
import { Page } from '@/components/Page';
import { TextLink } from '@/components/TextLink';
import { TitleBlock } from '@/components/TitleBlock';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <Page>
      <div className="mx-auto grid max-w-page gap-5 px-4 py-7 md:px-6">
        <h1 className="font-cond text-lg font-medium md:text-xl">Test RL-404: page not found</h1>
        <TitleBlock
          fields={[
            { label: 'Test ID', value: 'RL-404' },
            { label: 'Result', value: 'Not found' },
            { label: 'Repeatable', value: 'Yes' },
            { label: 'Next step', value: 'One of the links below' },
          ]}
        />
        <p className="flex flex-wrap gap-5">
          <TextLink href="/">The report</TextLink>
          <TextLink href="/fixes">The fixes</TextLink>
        </p>
      </div>
    </Page>
  );
}
