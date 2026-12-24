import Link from 'next/link';
import { Photo } from '@/components/Photo';
import { catalogue } from '@/content/catalogue';
import { notFound } from '@/content/pages';
import { wrap } from '@/lib/wrap';

export function MissingView() {
  return (
    <div className="container missing">
      <Photo image={notFound.image} crop="3x2" width={{ base: '100vw', lg: '740px' }} priority />
      <div>
        <h1>{wrap(notFound.heading)}</h1>
        <p>{notFound.text}</p>
        <ul>
          {catalogue.categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/shop/${c.slug}`}>{c.name}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
