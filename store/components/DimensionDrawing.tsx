type Props = { w: number; d: number; h: number; round?: boolean };

/**
 * The outside size of a piece as a plain box with dimension lines, drawn to scale.
 * It shows the space a piece takes up, not what it looks like.
 */
export function DimensionDrawing({ w, d, h, round = false }: Props) {
  const deep = round ? 0 : d * 0.35; // the side, seen at an angle
  const scale = Math.min(170 / (w + deep), 130 / (h + deep));
  const [W, H, D] = [w * scale, h * scale, deep * scale];
  const x = (240 - W - D) / 2 + 10;
  const y = 24 + D;
  const base = y + H + 16;
  const left = x - 16;
  return (
    <svg
      className="dims"
      viewBox={`0 0 260 ${Math.ceil(base + 28)}`}
      role="img"
      aria-label={
        round ? `${w} cm across and ${h} cm high` : `${w} cm wide, ${d} cm deep and ${h} cm high`
      }
    >
      <g className="dims__box">
        {!round && (
          <path d={`M${x} ${y} l${D} ${-D} h${W} v${H} l${-D} ${D} M${x + W} ${y} l${D} ${-D}`} />
        )}
        <rect x={x} y={y} width={W} height={H} />
      </g>
      <g className="dims__lines">
        <path d={`M${x} ${base - 5} v10 M${x + W} ${base - 5} v10 M${x} ${base} h${W}`} />
        <path d={`M${left - 5} ${y} h10 M${left - 5} ${y + H} h10 M${left} ${y} v${H}`} />
      </g>
      <text x={x + W / 2} y={base + 18} textAnchor="middle">
        {round ? `Ø ${w}` : w}
      </text>
      <text x={left - 8} y={y + H / 2 + 4} textAnchor="end">
        {h}
      </text>
      {!round && (
        <text x={x + W + D / 2 + 8} y={y + H - D / 2 + 14}>
          {d}
        </text>
      )}
    </svg>
  );
}
