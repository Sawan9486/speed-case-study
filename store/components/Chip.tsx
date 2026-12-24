import type { ButtonHTMLAttributes } from 'react';

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  label: string;
  count?: number;
  pressed: boolean;
  force?: 'hover' | 'focus';
};

/** A filter chip: a toggle button with aria-pressed (DESIGN.md B.12). */
export function Chip({ label, count, pressed, force, ...rest }: Props) {
  return (
    <button type="button" className="chip" aria-pressed={pressed} data-force={force} {...rest}>
      {label}
      {count !== undefined && <span className="chip__count">{count}</span>}
    </button>
  );
}
