'use client';

import Link from 'next/link';
import { Carousel } from '@/components/Carousel';
import { CategoryTiles } from '@/components/CategoryTiles';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { ProductCard } from '@/components/ProductCard';
import { useCatalogue } from '@/components/StoreApp';
import { YardMap } from '@/components/YardMap';
import { home, shop } from '@/content/pages';
import { newest } from '@/lib/catalogue';
import { heroWidth } from '@/lib/photo';
import { wrap } from '@/lib/wrap';

export function HomeView() {
  const catalogue = useCatalogue();
  const { founders, quote, visit } = home;
  return (
    <>
      <section className="hero">
        <Photo
          image={home.heroImage}
          crop="fill"
          width={heroWidth}
          priority
          className="hero__photo"
        />
        <div className="container hero__place">
          <div className="hero__sign">
            <h1>
              {home.headline.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </h1>
            <p>{home.subline}</p>
            <Link className="btn" href="/shop/living">
              {home.button}
            </Link>
          </div>
        </div>
      </section>

      <Carousel heading={home.carousel}>
        {newest(catalogue, 8).map((p) => (
          <div key={p.slug} role="listitem" className="carousel__item">
            <ProductCard product={p} width={{ base: '70vw', md: '38vw', lg: '312px' }} />
          </div>
        ))}
      </Carousel>

      <section className="founders" aria-labelledby="founders-heading">
        <div className="container founders__grid">
          <Photo image={founders.image} crop="4x5" width={{ base: '100vw', md: '42vw' }} />
          <div className="founders__text">
            <h2 id="founders-heading">{wrap(founders.heading)}</h2>
            {founders.text.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <Link href="/about">{founders.link}</Link>
          </div>
        </div>
      </section>

      <CategoryTiles categories={catalogue.categories} heading={wrap(home.categories)} />

      <section className="quote band-pine" aria-label="From the workshop">
        <figure className="container">
          <blockquote>
            <p>“{wrap(quote.text)}”</p>
          </blockquote>
          <figcaption>{quote.by}</figcaption>
        </figure>
      </section>

      <section className="container visit" aria-labelledby="visit-heading">
        <div className="visit__text">
          <h2 id="visit-heading">{wrap(visit.heading)}</h2>
          <p className="visit__address">
            <Icon name="map-pin" />
            {visit.text}
          </p>
          <table className="hours">
            <caption>Opening hours</caption>
            <tbody>
              {shop.hours.map((h) => (
                <tr key={h.days}>
                  <th scope="row">{h.days}</th>
                  <td className="num">{h.times}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <YardMap />
      </section>
    </>
  );
}
