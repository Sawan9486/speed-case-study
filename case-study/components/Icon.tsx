import { iconBodies, type IconName } from './icons.generated';

type Props = { name: IconName; label?: string; className?: string; size?: 16 | 20 };

/** A Lucide icon as inline SVG, 16 px in text or 20 px in buttons, 1.5 px stroke. Decorative unless `label` is given. */
export function Icon({ name, label, className, size = 16 }: Props) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      dangerouslySetInnerHTML={{ __html: iconBodies[name] }}
    />
  );
}

export type { IconName };
