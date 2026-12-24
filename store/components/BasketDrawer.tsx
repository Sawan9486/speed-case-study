'use client';

import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { basketCopy } from '@/content/pages';
import { useBasket } from './BasketProvider';
import { BasketPanel } from './BasketPanel';
import { Icon } from './Icon';

const focusable = 'a[href], button:not(:disabled), input:not(:disabled)';

/** The basket drawer: a modal dialog. Escape, the close button and the backdrop all close it. */
export function BasketDrawer() {
  const { lines, subtotal, open, setOpen, setLine } = useBasket();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal(); // also makes the page behind inert
    if (!open && d.open) d.close(); // also gives focus back to the opener
  }, [open]);

  function keepFocusInside(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key !== 'Tab') return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>(focusable)];
    const first = items[0];
    const last = items[items.length - 1];
    const at = document.activeElement;
    if (e.shiftKey && (at === first || at === title.current)) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && at === last) {
      e.preventDefault();
      first?.focus();
    }
  }

  function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) setOpen(false);
  }

  function changeQuantity(slug: string, quantity: number) {
    setLine(slug, quantity);
    // The removed line's button had focus; without this, focus would fall out of the drawer.
    if (quantity === 0) title.current?.focus();
  }

  return (
    <dialog
      ref={dialog}
      className="basket"
      aria-labelledby="basket-title"
      onClose={() => setOpen(false)}
      onKeyDown={keepFocusInside}
      onClick={closeOnBackdrop}
    >
      <div className="basket__inner">
        <div className="basket__head">
          <h2 id="basket-title" ref={title} tabIndex={-1}>
            {basketCopy.title}
          </h2>
          <button
            type="button"
            className="icon-btn icon-btn--plain"
            aria-label="Close basket"
            onClick={() => setOpen(false)}
          >
            <Icon name="x" />
          </button>
        </div>
        <BasketPanel
          lines={lines}
          subtotal={subtotal}
          onQuantity={changeQuantity}
          onFollowLink={() => setOpen(false)}
        />
      </div>
    </dialog>
  );
}
