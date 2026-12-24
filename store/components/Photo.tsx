'use client';

import { useCallback, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import type { ImageRef } from '@/content/schema';
import { sources, type BoxWidth } from '@/lib/photo';

type Props = {
  image: ImageRef;
  /** The crop: 4:5 cards, 1:1 thumbnails, 3:2 wide shots, or fill the parent. */
  crop: '4x5' | '1x1' | '3x2' | 'fill';
  /** How wide the crop is on screen, so the browser can pick a file that fits. */
  width: BoxWidth;
  /** With "fill": the shape of the parent (width / height), when the photo is cropped to it. */
  box?: number;
  /** For the photo that matters most on the page: load it first. All others wait until needed. */
  priority?: boolean;
  /** Only seen on hover, so not downloaded where there is no mouse. */
  hoverOnly?: boolean;
  /** Set when the text next to the photo already says the same thing. */
  decorative?: boolean;
  className?: string;
};

const shape = { '4x5': 4 / 5, '1x1': 1, '3x2': 3 / 2, fill: undefined };
const nothing = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

/**
 * A photo in the size the screen needs. Its dimensions are not in the HTML, so the page makes room
 * only when the first bytes arrive. SLOW_PATTERNS.md S6.
 */
export function Photo({
  image,
  crop,
  width,
  box,
  priority = false,
  hoverOnly = false,
  decorative = false,
  className,
}: Props) {
  const [sized, setSized] = useState(false);

  // The crop goes on in the same frame as the browser learns the photo's size, so the page
  // jumps once per photo, as with any <img> without dimensions, and never twice.
  const watch = useCallback((img: HTMLImageElement | null) => {
    if (!img) return;
    const watcher = new ResizeObserver(() => {
      if (!img.naturalWidth) return;
      watcher.disconnect();
      flushSync(() => setSized(true));
    });
    watcher.observe(img);
    return () => watcher.disconnect();
  }, []);

  const { avif, webp, src, sizes } = sources(image, width, box ?? shape[crop]);
  const style: CSSProperties = {
    objectPosition: image.focal,
    transformOrigin: image.focal,
    transform: image.zoom ? `scale(${image.zoom})` : undefined,
  };
  return (
    <span className={['photo', sized && `photo--${crop}`, className].filter(Boolean).join(' ')}>
      <picture>
        {hoverOnly && <source media="(hover: none)" srcSet={nothing} />}
        <source type="image/avif" srcSet={avif} sizes={sizes} />
        <source type="image/webp" srcSet={webp} sizes={sizes} />
        <img
          ref={watch}
          loading={priority ? undefined : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          src={src}
          alt={decorative ? '' : image.alt}
          style={style}
        />
      </picture>
    </span>
  );
}
