// Simulated analytics tag with its tag container. Written for a speed case study; no real
// vendor is involved. It sets no cookies, creates no identifiers and stores nothing. Each
// beacon holds an event name and the page path, and goes only to the origin this file came from.
(function () {
  /** @typedef {{ id: number, name: string, on: 'view' | 'click', path: string, target?: string, event: string, live: boolean }} Tag */
  /** @type {Tag[]} */
  const container = /* CONTAINER */ [];

  const script = /** @type {HTMLScriptElement} */ (document.currentScript);
  const origin = new URL(script.src).origin;

  // Compile every tag's trigger once, live or not, as tag managers do.
  const tags = container.map((tag) => ({ ...tag, path: new RegExp(tag.path) }));

  /** @param {string} event */
  function send(event) {
    const query = new URLSearchParams({ e: event, p: window.location.pathname });
    fetch(`${origin}/collect?${query}`, {
      mode: 'no-cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
    }).catch(() => {});
  }

  /**
   * @param {'view' | 'click'} type
   * @param {Element} [element]
   */
  function run(type, element) {
    const path = window.location.pathname;
    const events = new Set();
    for (const tag of tags) {
      if (tag.on !== type || !tag.path.test(path)) continue;
      if (tag.target && !element?.closest(tag.target)) continue;
      if (tag.live) events.add(tag.event);
    }
    events.forEach(send);
  }

  run('view');
  document.addEventListener('click', (e) => {
    if (e.target instanceof Element) run('click', e.target);
  });
})();
