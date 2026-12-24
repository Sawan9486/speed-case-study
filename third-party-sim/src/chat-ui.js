// Simulated chat widget: the interface. Written for a speed case study; no real vendor is
// involved. Messages stay in the page: nothing typed here is sent or stored anywhere.
(function () {
  /** Names of languages and countries, for the two menus, in every language the widget offers. */
  /** @type {Record<string, { languages: Record<string, string>, countries: Record<string, string> }>} */
  const names = /* NAMES */ {};

  const text = {
    launcher: 'Questions? Ask us',
    title: 'Ask Rowe & Lind',
    greeting:
      'Hello. Kath or Henrik will reply during opening hours. (This chat is a simulation for the speed demo; messages go nowhere.)',
    close: 'Close chat',
    language: 'Reply in',
    country: 'Deliver to',
    message: 'Your message',
    send: 'Send',
  };

  const script = /** @type {HTMLScriptElement} */ (document.currentScript);
  const theme = script.dataset.theme ?? 'pine';
  const locale = (document.documentElement.lang || 'en').split('-')[0] ?? 'en';

  /**
   * @param {string} tag
   * @param {Record<string, string>} [attributes]
   * @param {(Node | string)[]} [children]
   */
  function el(tag, attributes = {}, children = []) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    node.append(...children);
    return node;
  }

  /** @param {string} paths */
  function icon(paths) {
    const holder = el('span', { class: 'rlchat-icon', 'aria-hidden': 'true' });
    holder.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20">${paths}</svg>`;
    return holder;
  }

  // Sort each menu for each language up front, so that switching language is instant.
  const menus = Object.fromEntries(
    Object.entries(names).map(([code, { languages, countries }]) => {
      const { compare } = new Intl.Collator(code);
      /** @param {Record<string, string>} list */
      const sorted = (list) => Object.entries(list).sort((a, b) => compare(a[1], b[1]));
      return [code, { languages: sorted(languages), countries: sorted(countries) }];
    }),
  );
  const menu = menus[locale] ?? menus.en ?? { languages: [], countries: [] };

  /**
   * @param {string} label
   * @param {[string, string][]} options
   * @param {string} chosen
   */
  function select(label, options, chosen) {
    const list = el(
      'select',
      {},
      options.map(([value, name]) => el('option', { value }, [name])),
    );
    /** @type {HTMLSelectElement} */ (list).value = chosen;
    return el('label', { class: 'rlchat-field' }, [label, list]);
  }

  const launcher = el(
    'button',
    {
      type: 'button',
      class: 'rlchat-launcher',
      'aria-expanded': 'false',
      'aria-controls': 'rlchat',
    },
    [
      icon(/* ICON:message-circle */ ''),
      el('span', { class: 'rlchat-launcher-text' }, [text.launcher]),
    ],
  );
  const close = el('button', { type: 'button', class: 'rlchat-close', 'aria-label': text.close }, [
    icon(/* ICON:x */ ''),
  ]);
  const log = el('div', { class: 'rlchat-log', role: 'log' }, [el('p', {}, [text.greeting])]);
  const message = /** @type {HTMLTextAreaElement} */ (el('textarea', { rows: '2' }));
  const form = el('form', { class: 'rlchat-form' }, [
    select(text.language, menu.languages, locale),
    select(text.country, menu.countries, 'GB'),
    el('label', { class: 'rlchat-field' }, [text.message, message]),
    el('button', { type: 'submit', class: 'rlchat-send' }, [text.send]),
  ]);
  const panel = el(
    'div',
    { id: 'rlchat', class: 'rlchat-panel', role: 'dialog', 'aria-labelledby': 'rlchat-title' },
    [
      el('div', { class: 'rlchat-head' }, [
        el('p', { id: 'rlchat-title', class: 'rlchat-title' }, [text.title]),
        close,
      ]),
      log,
      form,
    ],
  );
  panel.hidden = true;

  /** @param {boolean} open */
  function toggle(open) {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    (open ? message : launcher).focus();
  }
  launcher.addEventListener('click', () => toggle(Boolean(panel.hidden)));
  close.addEventListener('click', () => toggle(false));
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggle(false);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!message.value.trim()) return;
    log.append(el('p', { class: 'rlchat-mine' }, [message.value.trim()]));
    log.scrollTop = log.scrollHeight;
    message.value = '';
  });

  document.body.append(
    el('aside', { class: `rlchat rlchat--${theme}`, 'aria-label': 'Chat' }, [panel, launcher]),
  );
})();
