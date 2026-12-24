'use client';

import { useRef, useState } from 'react';
import { env } from '@/lib/env';
import { Icon } from './Icon';

/**
 * Looks like the chat widget's own button, without the widget. The real one is fetched when
 * somebody clicks, or reaches the button with the keyboard, and then takes its place.
 */
export function ChatButton() {
  const [state, setState] = useState<'idle' | 'loading' | 'replaced'>('idle');
  const button = useRef<HTMLButtonElement>(null);
  const clicked = useRef(false);

  function load() {
    if (state !== 'idle') return;
    setState('loading');
    const watcher = new MutationObserver(() => {
      const real = document.querySelector<HTMLButtonElement>('.rlchat-launcher');
      if (!real) return;
      watcher.disconnect();
      if (clicked.current) real.click();
      else if (document.activeElement === button.current) real.focus();
      setState('replaced');
    });
    watcher.observe(document.body, { childList: true });

    const script = document.createElement('script');
    script.src = `${env.vendorOrigin}/chat.js`;
    script.dataset.theme = 'pine';
    // The next click tries again.
    script.onerror = () => {
      watcher.disconnect();
      script.remove();
      setState('idle');
    };
    document.body.append(script);
  }

  if (state === 'replaced') return null;
  return (
    <aside aria-label="Chat">
      <button
        ref={button}
        type="button"
        className="chat-button"
        aria-expanded="false"
        aria-busy={state === 'loading'}
        onFocus={load}
        onClick={() => {
          clicked.current = true;
          load();
        }}
      >
        <Icon name="message-circle" />
        <span className="chat-button__text">Questions? Ask us</span>
      </button>
    </aside>
  );
}
