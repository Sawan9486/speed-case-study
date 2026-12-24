import credits from '../../store/content/photo-credits.json';
import { env } from '@/lib/env';
import { TextLink } from './TextLink';

const people = [...new Map(credits.map((c) => [c.photographer, c.source])).entries()];

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t-2 border-ink bg-sheet">
      <div className="mx-auto grid max-w-page gap-5 px-4 py-6 text-sm md:grid-cols-2 md:px-6">
        <div className="grid content-start gap-3">
          <p>
            By Sawan. Rowe&nbsp;&amp;&nbsp;Lind is a fictional shop made for this study. The chat,
            analytics and testing scripts are simulated; no real company is involved.
          </p>
          <p>
            <TextLink href={env.repoUrl} external>
              Code and raw data on GitHub
            </TextLink>
          </p>
        </div>
        <details>
          <summary className="min-h-tap cursor-pointer py-2">Photo credits</summary>
          <p className="mt-2">
            The shop’s photos are on Unsplash, used under the Unsplash License, by{' '}
            {people.map(([name, source], i) => (
              <span key={name}>
                <a href={source} className="underline decoration-1 hover:decoration-2">
                  {name}
                </a>
                {i < people.length - 2 ? ', ' : i === people.length - 2 ? ' and ' : '.'}
              </span>
            ))}
          </p>
        </details>
      </div>
    </footer>
  );
}
