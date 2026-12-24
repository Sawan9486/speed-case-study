'use client';

import { Photo } from '@/components/Photo';
import { about } from '@/content/pages';
import { wrap } from '@/lib/wrap';

export function AboutView() {
  const story = (from: number, to: number) => (
    <div className="about__text">
      {about.story.slice(from, to).map((t) => (
        <p key={t}>{t}</p>
      ))}
    </div>
  );
  return (
    <article className="about">
      <Photo
        image={about.image}
        crop="fill"
        width={{ base: '100vw' }}
        priority
        className="about__wide"
      />
      <div className="container about__body">
        <h1>{wrap(about.heading)}</h1>
        {story(0, 3)}
        <div className="about__pair">
          {about.pair.map((image) => (
            <Photo
              key={image.file}
              image={image}
              crop="4x5"
              width={{ base: '50vw', md: '560px' }}
            />
          ))}
        </div>
        {story(3, 5)}
        <h2>{wrap(about.timelineHeading)}</h2>
        <dl className="timeline">
          {about.timeline.map((t) => (
            <div key={t.year}>
              <dt className="num">{t.year}</dt>
              <dd>{t.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
