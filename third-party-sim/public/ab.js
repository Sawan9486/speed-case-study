// Simulated A/B testing tool. Written for a speed case study; no real vendor is involved.
// It swaps the home page headline for the winning variant, the way client-side testing tools
// do, then removes the anti-flicker class that the snippet in the page's <head> put on <html>.
(function () {
  const experiment = {
    path: '/',
    selector: '[data-ab="hero-headline"]',
    lines: ['Made upstairs.', 'Sold downstairs.'],
  };

  function show() {
    document.documentElement.classList.remove('ab-hide');
  }

  function apply() {
    const target = document.querySelector(experiment.selector);
    if (!target) return;
    if (!target.hasAttribute('data-ab-done')) {
      target.setAttribute('data-ab-done', '');
      target.replaceChildren(
        ...experiment.lines.flatMap((line) => {
          const span = document.createElement('span');
          span.textContent = line;
          return [span, ' '];
        }),
      );
    }
    show();
  }

  // The headline is drawn by the shop's own script later on, so wait for it to appear.
  // Watching also covers visitors who come back to the home page without a full page load.
  new MutationObserver(apply).observe(document, { childList: true, subtree: true });
  if (window.location.pathname !== experiment.path) show();
})();
