import { demoBar } from '@/content/pages';
import { env } from '@/lib/env';
import { Icon } from './Icon';

type Variant = 'before' | 'after';

export function DemoBarText({ variant }: { variant: Variant }) {
  return (
    <p className="container">
      <span>
        {demoBar[variant]}{' '}
        <a href={env.caseStudyUrl}>
          {demoBar.link}
          <Icon name="chevron-right" />
        </a>
      </span>
    </p>
  );
}

/** Same size and place on both branches; only the words change with NEXT_PUBLIC_STORE_VARIANT. */
export function DemoBar() {
  return (
    <aside className="demo-bar" aria-label="About this demo">
      <DemoBarText variant={env.variant} />
    </aside>
  );
}
