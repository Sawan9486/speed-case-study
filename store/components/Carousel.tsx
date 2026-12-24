'use client';

import { useCallback, useEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import { Icon } from './Icon';

type Props = { heading: string; children: ReactNode };

/** A scroll-snap row with previous and next buttons. Swipe and keyboard work natively. */
export function Carousel({ heading, children }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = list.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft + el.clientWidth > el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const watcher = new ResizeObserver(update);
    watcher.observe(el);
    return () => watcher.disconnect();
  }, [update]);

  // Moves by the number of whole cards on screen, so nothing is skipped.
  function move(direction: 1 | -1) {
    const el = list.current;
    const card = el?.firstElementChild;
    if (!el || !card) return;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap);
    const whole = Math.max(1, Math.floor((el.clientWidth + 1) / step));
    el.scrollBy({ left: direction * whole * step });
  }

  // The browser only makes sure that the link itself can be seen, not its whole card.
  function reveal(event: FocusEvent<HTMLUListElement>) {
    const card = event.target.closest('li');
    if (!card) return;
    const { left, right } = card.getBoundingClientRect();
    if (left < 0 || right > document.documentElement.clientWidth) {
      card.scrollIntoView({ block: 'nearest', inline: 'start' });
    }
  }

  return (
    <section className="carousel" aria-labelledby="carousel-heading">
      <div className="container carousel__head">
        <h2 id="carousel-heading">{heading}</h2>
        <div className="carousel__buttons">
          <button
            type="button"
            className="icon-btn"
            aria-label="Previous products"
            aria-disabled={atStart}
            onClick={() => move(-1)}
          >
            <Icon name="chevron-left" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Next products"
            aria-disabled={atEnd}
            onClick={() => move(1)}
          >
            <Icon name="chevron-right" />
          </button>
        </div>
      </div>
      <ul ref={list} className="carousel__list" onScroll={update} onFocus={reveal}>
        {children}
      </ul>
    </section>
  );
}
