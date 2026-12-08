// Shared by the content script and the popup. Firefox exposes promise-based
// `browser`; Chromium's MV3 `chrome` returns promises too.
const ext = globalThis.browser ?? globalThis.chrome;
const MODES = ['off', 'dark', 'soft'];
const DEFAULT_MODE = 'dark';
const asMode = (value) => (MODES.includes(value) ? value : DEFAULT_MODE);
