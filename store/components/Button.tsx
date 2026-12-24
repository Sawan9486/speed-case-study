import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Force = 'hover' | 'active' | 'focus';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
  block?: boolean;
  /** Add-to-basket states (DESIGN.md B.6). */
  status?: 'idle' | 'loading' | 'added';
  /** Styleguide only: show a hover, pressed or focus state without the pointer. */
  force?: Force;
  children: ReactNode;
};

export function Button({
  variant = 'primary',
  block = false,
  status = 'idle',
  force,
  className,
  children,
  type = 'button',
  ...rest
}: Props) {
  const classes = [
    'btn',
    variant === 'secondary' && 'btn--secondary',
    block && 'btn--block',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button
      type={type}
      className={classes}
      data-status={status === 'idle' ? undefined : status}
      data-force={force}
      aria-busy={status === 'loading' || undefined}
      {...rest}
    >
      {status === 'loading' && <span className="btn__spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
