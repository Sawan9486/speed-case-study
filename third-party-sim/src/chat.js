// Simulated chat widget: the loader. Written for a speed case study; no real vendor is involved.
// It adds the widget's stylesheet, then fetches the interface once the page has loaded.
(function () {
  const css = /* CSS */ '';

  const script = /** @type {HTMLScriptElement} */ (document.currentScript);
  const origin = new URL(script.src).origin;
  const theme = script.dataset.theme ?? 'pine';

  function start() {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
    const ui = document.createElement('script');
    ui.src = `${origin}/chat-ui.js`;
    ui.dataset.theme = theme;
    document.body.append(ui);
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
