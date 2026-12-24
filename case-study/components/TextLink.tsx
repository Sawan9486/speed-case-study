import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Icon } from './Icon';

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  external?: boolean;
  force?: 'hover' | 'focus' | 'visited';
  children: ReactNode;
};

/** Body links are always underlined; the underline thickens on hover (DESIGN.md A.10). */
export function TextLink({ external, force, className, children, ...rest }: Props) {
  return (
    <a
      data-force={force}
      className={`text-ink underline decoration-1 underline-offset-[0.2em] transition-[text-decoration-thickness] duration-150 ease-out force-hover:decoration-2 force-visited:text-ink-muted force-focus:outline-2 force-focus:outline-offset-2 force-focus:outline-improve ${className ?? ''}`}
      {...(external ? { target: '_blank', rel: 'noopener' } : {})}
      {...rest}
    >
      {children}
      {external && (
        <>
          <Icon name="external-link" className="ml-1 inline-block align-[-0.125em]" />
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </a>
  );
}
