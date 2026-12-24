import Link from 'next/link';
import credits from '../../store/content/photo-credits.json';

// Placeholder until the report is built.
export default function ReportPage() {
  return (
    <main id="main" className="mx-auto grid max-w-page gap-5 px-4 py-7 md:px-6">
      <h1 className="font-cond text-xl font-medium">
        Speed case study: Rowe &amp; Lind demo store
      </h1>
      <p className="max-w-measure border border-rule bg-sheet p-4 italic">
        The ‘before’ store was built slow on purpose to show common problems. It is not a client
        site. The fixes and measurements are real, and the raw data is linked below.
      </p>
      <p>
        <Link
          href="/styleguide"
          className="underline decoration-1 underline-offset-[0.2em] hover:decoration-2"
        >
          Styleguide
        </Link>
      </p>
      <footer className="border-t border-rule pt-4">
        <h2 className="font-cond text-lg font-medium">Photo credits</h2>
        <p className="mt-2 max-w-measure">
          The shop’s photos are by these photographers, on Unsplash, used under the Unsplash
          License.
        </p>
        <ul className="mt-3 gap-x-5 sm:columns-2 lg:columns-3">
          {credits.map((c) => (
            <li key={c.file} className="mb-2 break-inside-avoid">
              <a
                href={c.source}
                className="underline decoration-1 underline-offset-[0.2em] hover:decoration-2"
              >
                {c.photographer}
              </a>
              : {c.usedFor}
            </li>
          ))}
        </ul>
      </footer>
    </main>
  );
}
