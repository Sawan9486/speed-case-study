import type { IconName } from './icons.generated';

type Props = { name: IconName; label?: string; className?: string };

/** A character from the Lucide icon font, 20 px. Decorative unless `label` is given. */
export function Icon({ name, label, className }: Props) {
  return (
    <i
      className={['icon', `icon-${name}`, className].filter(Boolean).join(' ')}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}

export type { IconName };
