/* NeuroFont reading comfort — content script.
   Reads only the stored settings; never the page. */
(() => {
  const FONTS = {
    atkinson: '"Atkinson Hyperlegible", Verdana, Tahoma, sans-serif',
    verdana: 'Verdana, Tahoma, sans-serif',
    system: 'system-ui, -apple-system, "Segoe UI", sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
  };
  const DEFAULTS = { font: 'atkinson', size: 18, line: 1.7, spacing: 0.02, sites: {} };
  const SELECTOR = 'p, li, blockquote, dd, td';

  const host = () => location.hostname;

  function apply(settings) {
    const root = document.documentElement;
    root.style.setProperty('--nfx-font', FONTS[settings.font] || FONTS.atkinson);
    root.style.setProperty('--nfx-size', `${settings.size}px`);
    root.style.setProperty('--nfx-line', String(settings.line));
    root.style.setProperty('--nfx-letter', `${settings.spacing}em`);
    root.dataset.neurofont = 'on';
    return document.querySelectorAll(SELECTOR).length;
  }

  function clear() {
    const root = document.documentElement;
    delete root.dataset.neurofont;
    for (const property of ['--nfx-font', '--nfx-size', '--nfx-line', '--nfx-letter']) {
      root.style.removeProperty(property);
    }
  }

  async function loadSettings() {
    try {
      const stored = await chrome.storage.sync.get('settings');
      return { ...DEFAULTS, ...(stored.settings || {}), sites: stored.settings?.sites || {} };
    } catch {
      return DEFAULTS;
    }
  }

  chrome.runtime.onMessage.addListener((message, _sender, reply) => {
    if (message?.type === 'neurofont:apply') {
      reply({ count: apply(message.settings || DEFAULTS) });
      return true;
    }
    if (message?.type === 'neurofont:clear') {
      clear();
      reply({ count: 0 });
      return true;
    }
    if (message?.type === 'neurofont:status') {
      reply({
        on: document.documentElement.dataset.neurofont === 'on',
        count: document.querySelectorAll(SELECTOR).length,
      });
      return true;
    }
    return false;
  });

  loadSettings().then((settings) => {
    if (settings.sites && settings.sites[host()] === true) apply(settings);
  });
})();
