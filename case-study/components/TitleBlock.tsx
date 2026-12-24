type Field = { label: string; value: string; mono?: boolean; href?: string };

/** The test sheet's title block: a ruled grid of label/value cells (DESIGN.md A.6). */
export function TitleBlock({ fields, caption }: { fields: readonly Field[]; caption?: string }) {
  return (
    <div className="border-b-2 border-ink">
      <dl className="grid-paper grid grid-cols-2 border-t border-l border-rule md:grid-cols-4 xl:grid-cols-6">
        {fields.map((f) => (
          <div key={f.label} className="grid content-start gap-1 border-r border-b border-rule p-3">
            <dt className="label-caps text-sm text-ink-muted">{f.label}</dt>
            <dd className={f.mono ? 'font-mono text-sm' : 'text-sm font-medium'}>
              {f.href ? (
                <a
                  href={f.href}
                  className="underline decoration-1 underline-offset-2 hover:decoration-2"
                >
                  {f.value}
                </a>
              ) : (
                f.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      {caption && <p className="py-2 text-xs text-ink-muted">{caption}</p>}
    </div>
  );
}
