type Line = { op: '+' | '-' | ' '; text: string };

const tone = {
  '+': 'bg-improve-tint text-improve',
  '-': 'text-regress',
  ' ': 'text-ink',
} as const;

const symbol = { '+': '+', '-': '−', ' ': ' ' } as const;
const spoken = { '+': 'added', '-': 'removed', ' ': '' } as const;

/** A short diff excerpt: Fira Mono on sheet, + and − marked by symbol and colour. */
export function CodeExcerpt({ file, lines }: { file: string; lines: readonly Line[] }) {
  return (
    <figure className="border border-rule bg-sheet">
      <figcaption className="rule-b px-3 py-2 font-mono text-xs text-ink-muted">{file}</figcaption>
      <pre className="overflow-x-auto py-2 font-mono text-sm" tabIndex={0}>
        <code>
          {lines.map((l, i) => (
            <span key={i} className={`block px-3 ${tone[l.op]}`}>
              <span aria-hidden="true" className="inline-block w-4 select-none">
                {symbol[l.op]}
              </span>
              {spoken[l.op] && <span className="sr-only">{spoken[l.op]}: </span>}
              {l.text}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
