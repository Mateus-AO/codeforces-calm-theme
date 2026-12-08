// Runs at document_start in the top frame only, so Polygon and embedded
// standings iframes keep their own look.
(() => {
  const CACHE_KEY = 'calmTheme.mode';
  const root = document.documentElement;

  // Extension URLs differ per browser and install, so theme.css reads the
  // bundled dark logo through a variable.
  root.style.setProperty('--cf-logo-dark', `url("${ext.runtime.getURL('img/logo-dark.png')}")`);

  const apply = (value) => {
    const mode = asMode(value);
    if (mode === 'off') root.removeAttribute('data-cf-theme');
    else root.setAttribute('data-cf-theme', mode);
    try {
      localStorage.setItem(CACHE_KEY, mode);
    } catch {}
  };

  // storage.sync is async. A per-origin localStorage copy lets the first paint
  // already carry the right palette, so the page never flashes white.
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) apply(cached);
  } catch {}

  ext.storage.sync.get({ mode: DEFAULT_MODE }).then(({ mode }) => apply(mode));
  ext.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.mode) apply(changes.mode.newValue);
  });
})();
