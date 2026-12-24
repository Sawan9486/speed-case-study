import { iconBodies, type IconName } from './icons.generated';

type Props = { name: IconName; label?: string; className?: string };

/** One of the 12 Lucide icons, 20 px. Decorative unless `label` is given. */
export function Icon({ name, label, className }: Props) {
  return (
    <svg
      className={['icon', className].filter(Boolean).join(' ')}
      viewBox="0 0 24 24"
      width="20"
      height="20"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <use href={`#icon-${name}`} />
    </svg>
  );
}

/** The drawings of all 12, once per page. Every <Icon> points to one of them. */
export function IconSprite() {
  return (
    <svg className="icon-sprite" aria-hidden="true">
      {Object.entries(iconBodies).map(([name, body]) => (
        <symbol
          key={name}
          id={`icon-${name}`}
          viewBox="0 0 24 24"
          dangerouslySetInnerHTML={{ __html: body }}
        />
      ))}
    </svg>
  );
}

export type { IconName };
