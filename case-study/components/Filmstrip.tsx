import type { CommitResult } from '../../measure/schema';
import { formatMetric } from '@/lib/format';

type Strip = NonNullable<CommitResult['filmstrip']>;

const seconds = (ms: number) => {
  const { value, unit } = formatMetric(ms, 'seconds');
  return `${value} ${unit}`;
};

function Row({ name, strip }: { name: 'Before' | 'After'; strip: Strip }) {
  // The first picture that has the largest element on it.
  const done = strip.frames.find((f) => f.timingMs >= strip.lcpMs) ?? strip.frames.at(-1);
  return (
    <div className="grid gap-2">
      <h3 className="px-4 text-md font-medium md:px-6">{name}</h3>
      <div
        className="overflow-x-auto pb-3"
        tabIndex={0}
        role="group"
        aria-label={`${name}: pictures of the page while it loads`}
      >
        <ol className="flex w-max gap-3 px-4 md:px-6">
          {strip.frames.map((f) => {
            const marked = f === done;
            return (
              <li key={f.timingMs} className="w-[7.5rem]">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, small JPEGs */}
                <img
                  src={`/evidence/${f.file}`}
                  alt={`${name} store after ${seconds(f.timingMs)}`}
                  width={206}
                  height={412}
                  loading="lazy"
                  className={`h-auto w-full border ${marked ? 'border-improve outline-2 outline-improve' : name === 'Before' ? 'border-before-frame' : 'border-rule'}`}
                />
                <p className="mt-2 text-xs">
                  {seconds(f.timingMs)}
                  {marked && (
                    <span className="block font-medium text-improve">main photo is there</span>
                  )}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/** Contact sheet of both loads, with a frame for each half second in which something changed. */
export function Filmstrip({ before, after }: { before?: Strip; after?: Strip }) {
  if (!before || !after) {
    return (
      <p className="mx-4 border border-rule bg-sheet p-4 md:mx-6">
        Frames could not load. The raw report is in the results folder.
      </p>
    );
  }
  return (
    <div className="grid gap-5">
      <Row name="Before" strip={before} />
      <Row name="After" strip={after} />
    </div>
  );
}
