import Link from 'next/link';
import type { Category } from '@/content/schema';
import { Photo } from './Photo';

export function CategoryTile({
  category,
  force,
}: {
  category: Category;
  force?: 'hover' | 'focus';
}) {
  return (
    <Link className="tile" href={`/shop/${category.slug}`} data-force={force}>
      <Photo image={category.heroImage} crop="fill" decorative />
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
        {categories.map((c) => (
          <li key={c.slug}>
            <CategoryTile category={c} />
          </li>
        ))}
      </ul>
    </section>
  );
}
