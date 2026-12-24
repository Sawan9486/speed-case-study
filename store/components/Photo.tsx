'use client';

import { useCallback, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import type { ImageRef } from '@/content/schema';

type Props = {
  image: ImageRef;
  /** The crop: 4:5 cards, 1:1 thumbnails, 3:2 wide shots, or fill the parent. */
  crop: '4x5' | '1x1' | '3x2' | 'fill';
  loading?: 'lazy';
  /** Set when the text next to the photo already says the same thing. */
  decorative?: boolean;
  className?: string;
};

/**
 * The photographer's original, shrunk by the browser. Its size is not in the HTML, so the page
 * makes room only when the first bytes of the photo arrive. SLOW_PATTERNS.md S1 and S6.
 */
export function Photo({ image, crop, loading, decorative = false, className }: Props) {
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

  const style: CSSProperties = {
    objectPosition: image.focal,
    transformOrigin: image.focal,
    transform: image.zoom ? `scale(${image.zoom})` : undefined,
  };
  return (
    <span className={['photo', sized && `photo--${crop}`, className].filter(Boolean).join(' ')}>
      {/* eslint-disable-next-line @next/next/no-img-element -- slow on purpose */}
      <img
        ref={watch}
        src={`/images/originals/${image.file}`}
        alt={decorative ? '' : image.alt}
        loading={loading}
        style={style}
      />
    </span>
  );
}
