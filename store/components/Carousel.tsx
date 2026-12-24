'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';

// Slick comes from public/vendor through script tags in the layout, as in many older themes.
type Slider = {
  slick: (options: string | Record<string, unknown>, ...rest: unknown[]) => unknown;
  on: (
    events: string,
    handler: (event: Event, slick: SlickState, ...rest: number[]) => void,
  ) => Slider;
  off: () => Slider;
};
type SlickState = {
  slideCount: number;
  currentSlide: number;
  options: { slidesToShow: number };
};
declare global {
  interface Window {
    jQuery?: (target: Element | null) => Slider;
  }
}

type Props = { heading: string; children: ReactNode };

/** The products slider, driven by jQuery and Slick. SLOW_PATTERNS.md S4. */
export function Carousel({ heading, children }: Props) {
  const list = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const el = list.current;
    const $ = window.jQuery;
    if (!el || !$) return;
    const slider = $(el);

    const markEnd = (slick: SlickState, index: number) =>
      el.toggleAttribute('data-end', index + slick.options.slidesToShow >= slick.slideCount);

    // Slick marks every card outside the view aria-hidden, although its link can still be reached
    // with Tab. Undo that, so a screen reader hears the same list as in the fast version.
    const watcher = new MutationObserver((changes) => {
      for (const { target } of changes) (target as Element).removeAttribute('aria-hidden');
    });
    watcher.observe(el, { attributes: true, attributeFilter: ['aria-hidden'], subtree: true });

    slider
      .on('init reInit', (_event, slick) => markEnd(slick, slick.currentSlide))
      .on('beforeChange', (_event, slick, _from, to) => markEnd(slick, to!))
      .slick({
        rows: 0,
        infinite: false,
        dots: false,
        draggable: false,
        accessibility: false,
        speed: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
        prevArrow: $(previous.current),
        nextArrow: $(next.current),
        // Whole cards only: with 2.5 here Slick can never reach the last card. The half card at the
        // edge comes from the CSS.
        slidesToShow: 4,
        slidesToScroll: 4,
        responsive: [
          { breakpoint: 1024, settings: { slidesToShow: 2, slidesToScroll: 2 } },
          { breakpoint: 768, settings: { slidesToShow: 1, slidesToScroll: 1 } },
        ],
      });

    // Tabbing to a card outside the view brings it in.
    const follow = (event: FocusEvent) => {
      const card = (event.target as Element).closest('[data-slick-index]');
      const index = Number(card?.getAttribute('data-slick-index'));
      const shown = Number(slider.slick('slickGetOption', 'slidesToShow'));
      const current = Number(slider.slick('slickCurrentSlide'));
      if (card && (index < current || index >= current + shown)) slider.slick('slickGoTo', index);
    };
    el.addEventListener('focusin', follow);

    return () => {
      el.removeEventListener('focusin', follow);
      watcher.disconnect();
      slider.off().slick('unslick');
    };
  }, []);

  return (
    <section className="carousel" aria-labelledby="carousel-heading">
      <div className="container carousel__head">
        <h2 id="carousel-heading">{heading}</h2>
        <div className="carousel__buttons">
          <button
            ref={previous}
            type="button"
            className="icon-btn"
            aria-label="Previous products"
            aria-disabled="true"
          >
            <Icon name="chevron-left" />
          </button>
          <button
            ref={next}
            type="button"
            className="icon-btn"
            aria-label="Next products"
            aria-disabled="false"
          >
            <Icon name="chevron-right" />
          </button>
        </div>
      </div>
      <div ref={list} className="carousel__list" role="list">
        {children}
      </div>
    </section>
  );
}
