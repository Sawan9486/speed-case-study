import Link from 'next/link';
import type { Category } from '@/content/schema';
import type { BoxWidth } from '@/lib/photo';
import { Photo } from './Photo';

export function CategoryTile({
  category,
  width = { base: '50vw', md: '26vw' },
  box,
  force,
}: {
  category: Category;
  width?: BoxWidth;
  /** Its shape (width / height) at its narrowest. */
  box?: number;
  force?: 'hover' | 'focus';
}) {
  return (
    <Link className="tile" href={`/shop/${category.slug}`} data-force={force}>
      <Photo image={category.heroImage} crop="fill" width={width} box={box} decorative />
      <span className="tile__name">{category.name}</span>
    </Link>
  );
}

/** One large tile beside three smaller ones. */
export function CategoryTiles({
  categories,
  heading,
}: {
  categories: Category[];
  heading: string;
}) {
  return (
    <section className="container tiles" aria-labelledby="tiles-heading">
      <h2 id="tiles-heading">{heading}</h2>
      <ul className="tiles__grid">
        {categories.map((c, i) => (
          <li key={c.slug}>
            {i === 0 || i === categories.length - 1 ? (
              <CategoryTile
                category={c}
                width={{ base: '100vw', md: '50vw' }}
                box={i === 0 ? 1.1 : undefined}
              />
            ) : (
              <CategoryTile category={c} box={1} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
