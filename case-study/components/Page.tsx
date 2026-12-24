import type { ReactNode } from 'react';
import { SampleNotice } from './SampleNotice';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function Page({ current, children }: { current?: string; children: ReactNode }) {
  return (
    <>
      <SampleNotice />
      <SiteHeader current={current} />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
