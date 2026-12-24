import type { ReactNode } from 'react';
import { DemoBar } from './DemoBar';
import { StoreApp } from './StoreApp';

/** Everything around a shop page. Only the demo bar is in the HTML; the rest is built in the browser. */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <DemoBar />
      <StoreApp>{children}</StoreApp>
    </>
  );
}
