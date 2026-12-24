/** Build, serve, test, take the middle, save, show: a ruled flow (DESIGN.md A.8). */
export function PipelineDiagram({ runs }: { runs: number }) {
  const steps = [
    'Build',
    'Serve locally',
    `Lighthouse × ${runs}`,
    'Median',
    'Result file',
    'This site',
  ];
  return (
    <ol
      aria-label="From the code to this page"
      className="grid gap-px border border-ink bg-ink md:grid-cols-6"
    >
      {steps.map((s, i) => (
        <li key={s} className="flex min-h-tap items-center gap-3 bg-paper p-3 md:block">
          <span className="font-num text-lg font-light text-improve">{i + 1}</span>
          <span className="md:mt-1 md:block">{s}</span>
        </li>
      ))}
    </ol>
  );
}
