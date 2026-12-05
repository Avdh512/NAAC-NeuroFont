/* NeuroFont popup — stores per-site preferences and messages the content script. */
const DEFAULTS = { font: 'atkinson', size: 18, line: 1.7, spacing: 0.02, sites: {} };
const $ = (id) => document.getElementById(id);

let tab = null;
let settings = { ...DEFAULTS };
let host = '';
let saveTimer = 0;

function isWebPage(url) {
  return typeof url === 'string' && /^https?:/i.test(url);
}

async function readSettings() {
  try {
    const stored = await chrome.storage.sync.get('settings');
    const value = stored.settings || {};
    return { ...DEFAULTS, ...value, sites: value.sites || {} };
  } catch {
    return { ...DEFAULTS };
  }
}

function persist() {
  chrome.storage.sync.set({ settings }).catch(() => {});
}

function send(message) {
  return new Promise((resolve) => {
    if (!tab?.id || !isWebPage(tab.url)) {
      resolve(null);
      return;
    }
    chrome.tabs.sendMessage(tab.id, message, (response) => {
      if (chrome.runtime.lastError) {
        resolve(null);
        return;
      }
      resolve(response ?? null);
    });
  });
}

function setStatus(text) {
  $('status').textContent = text;
}

function updateBadge(on) {
  const badge = $('siteBadge');
  badge.textContent = on ? 'on' : 'off';
  badge.classList.toggle('on', on);
}

function syncControls() {
  $('font').value = settings.font;
  $('size').value = String(settings.size);
  $('line').value = String(settings.line);
  $('spacing').value = String(settings.spacing);
  $('sizeOut').textContent = `${settings.size}px`;
  $('lineOut').textContent = Number(settings.line).toFixed(2);
  $('spacingOut').textContent = `${Number(settings.spacing).toFixed(3)}em`;
}

async function applyCurrent() {
  const enabled = host ? settings.sites[host] === true : false;
  updateBadge(enabled);
  if (!host) {
    setStatus('This is not a web page, so there is nothing to restyle.');
    return;
  }
  if (!enabled) {
    await send({ type: 'neurofont:clear' });
    setStatus('Off on this site. Your other settings are saved.');
    return;
  }
  const result = await send({ type: 'neurofont:apply', settings });
  if (result) {
    setStatus(
      `Applied to ${result.count} text element${result.count === 1 ? '' : 's'} on this page.`,
    );
  } else {
    setStatus(
      'Reload this page once, then toggle again — the content script was not available yet.',
    );
  }
}

function queueApply() {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    persist();
    if (host && settings.sites[host]) void applyCurrent();
  }, 120);
}

async function init() {
  const [active] = await chrome.tabs.query({ active: true, currentWindow: true });
  tab = active ?? null;
  host = isWebPage(tab?.url) ? new URL(tab.url).hostname : '';
  $('host').textContent = host || 'Not a web page';
  settings = await readSettings();

  const toggle = $('enabled');
  toggle.disabled = !host;
  toggle.checked = host ? settings.sites[host] === true : false;
  syncControls();

  const status = await send({ type: 'neurofont:status' });
  if (status?.on) {
    toggle.checked = true;
    settings.sites[host] = true;
    updateBadge(true);
    setStatus(`Active on this page · ${status.count} text elements.`);
  } else {
    updateBadge(toggle.checked);
    if (host && toggle.checked)
      setStatus('On for this site — reload if the page has not changed yet.');
    else
      setStatus(
        host ? 'Off on this site. Toggle to apply the reading preset.' : 'This is not a web page.',
      );
  }

  toggle.addEventListener('change', () => {
    if (!host) return;
    settings.sites[host] = toggle.checked;
    persist();
    void applyCurrent();
  });

  $('font').addEventListener('change', (event) => {
    settings.font = event.target.value;
    queueApply();
  });

  for (const [id, key] of [
    ['size', 'size'],
    ['line', 'line'],
    ['spacing', 'spacing'],
  ]) {
    $(id).addEventListener('input', (event) => {
      const value = Number(event.target.value);
      settings[key] = value;
      syncControls();
      queueApply();
    });
  }

  $('reset').addEventListener('click', () => {
    settings = { ...DEFAULTS, sites: settings.sites };
    persist();
    syncControls();
    void applyCurrent();
    setStatus('Defaults restored for size, spacing, line height and typeface.');
  });
}

void init();
