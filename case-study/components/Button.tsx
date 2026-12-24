import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
  /** Styleguide only: show a hover, pressed or focus state without the pointer. */
  force?: 'hover' | 'active' | 'focus';
  children: ReactNode;
};

const base =
  'inline-flex min-h-tap items-center gap-2 rounded-1 border px-4 py-2 text-base font-medium transition-colors force-focus:outline-2 force-focus:outline-offset-2 force-focus:outline-improve disabled:cursor-not-allowed disabled:border-rule disabled:bg-grid disabled:text-ink-muted';

const variants = {
  primary:
    'border-ink bg-ink text-paper force-hover:border-ink-muted force-hover:bg-ink-muted force-active:translate-y-px force-active:bg-ink',
  secondary:
    'border-ink bg-transparent text-ink force-hover:bg-sheet force-hover:underline force-active:translate-y-px force-active:bg-grid',
} as const;

export function Button({
  variant = 'primary',
  force,
  className,
  children,
  type = 'button',
  ...rest
}: Props) {
  return (
    <button
      type={type}
      data-force={force}
      className={`${base} ${variants[variant]} ${className ?? ''}`}
      {...rest}
    >
      {children}
    </button>
  );
}
