'use client';

import { useState } from 'react';
import type { ImageRef } from '@/content/schema';
import { Photo } from './Photo';

type Props = { images: ImageRef[]; name: string; force?: 'hover' | 'focus' };

/** Product photos: one large, and a strip of thumbnails that swap it. */
export function Gallery({ images, name, force }: Props) {
  const [index, setIndex] = useState(0);
  const main = images[index];
  return (
    <div className="gallery">
      {main && (
        <div data-testid="gallery-main">
          <Photo
            image={main}
            crop="4x5"
            width={{ base: '100vw', md: '55vw', lg: '640px' }}
            priority
          />
        </div>
      )}
      <div className="gallery__thumbs" role="group" aria-label={`Photos of ${name}`}>
        {images.map((image, i) => (
          <button
            key={i}
            type="button"
            className="thumb"
            aria-label={`Show photo ${i + 1}: ${image.alt}`}
            aria-pressed={i === index}
            data-force={i === 1 ? force : undefined}
            onClick={() => setIndex(i)}
          >
            <Photo image={image} crop="1x1" width={{ base: '80px' }} decorative />
          </button>
        ))}
      </div>
    </div>
  );
}
