// Shared launcher: headed Chromium with the unpacked extension and the
// persistent .profile/ that holds the Cloudflare clearance and the login.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

export const ROOT = resolve(import.meta.dirname, '..');
export const EXTENSION = resolve(ROOT, 'extension');
export const PROFILE = resolve(ROOT, '.profile');
export const VIEWPORT = { width: 1440, height: 900 };

const CANDIDATES = [process.env.CHROMIUM_PATH, '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/brave'];

// Chromium derives an unpacked extension's ID from its absolute path:
// SHA-256 of the path, first 32 hex digits mapped 0-f to a-p.
const extensionId = (path) =>
  [...createHash('sha256').update(path).digest('hex').slice(0, 32)]
    .map((d) => String.fromCharCode(97 + parseInt(d, 16)))
    .join('');

export async function launch() {
  const executablePath = CANDIDATES.find((p) => p && existsSync(p));
  const context = await chromium.launchPersistentContext(PROFILE, {
    executablePath,
    channel: executablePath ? undefined : 'chromium',
    headless: false,
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    ignoreDefaultArgs: ['--enable-automation'],
    args: [
      `--disable-extensions-except=${EXTENSION}`,
      `--load-extension=${EXTENSION}`,
      '--disable-blink-features=AutomationControlled',
      `--window-size=${VIEWPORT.width},${VIEWPORT.height + 120}`,
    ],
  });
  const popupUrl = `chrome-extension://${extensionId(EXTENSION)}/popup.html`;
  return { context, popupUrl };
}

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// A Codeforces page is "real" once its own header and body exist. Anything
// else (Cloudflare interstitial, Codeforces' own browser check) is a challenge.
const pageState = (page) =>
  page.evaluate(() => {
    if (location.protocol === 'chrome-extension:') return 'real';
    const challenge =
      /just a moment|attention required|verify you are human|checking your browser/i.test(
        document.title + ' ' + (document.body?.innerText ?? '').slice(0, 400),
      ) || !!document.querySelector('#challenge-form, #challenge-stage, .cf-turnstile, iframe[src*="challenges.cloudflare"]');
    if (challenge) return 'challenge';
    // Full site: #header + #body. Lite mirrors (m1/m2/m3): header .logo-link + .middle.
    const full = document.querySelector('#header') && document.querySelector('#body');
    const lite = document.querySelector('header .logo-link') && document.querySelector('.middle');
    return full || lite ? 'real' : 'loading';
  }).catch(() => 'loading');

export async function waitReal(page, { timeoutMs = 15 * 60_000 } = {}) {
  const start = Date.now();
  let warned = false;
  while (Date.now() - start < timeoutMs) {
    const state = await pageState(page);
    if (state === 'real') return;
    if (state === 'challenge' && !warned) {
      log(`CHALLENGE on ${page.url()} - solve it in the browser window`);
      warned = true;
    }
    await page.waitForTimeout(1000);
  }
  throw new Error(`Timed out waiting for a real Codeforces page at ${page.url()}`);
}

export async function gotoReal(page, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90_000 }).catch((e) => log('goto:', e.message));
  await waitReal(page);
  await page.waitForLoadState('load', { timeout: 60_000 }).catch(() => {});
}

export const isLoggedIn = (page) => page.evaluate(() => !!document.querySelector('#header a[href$="/logout"]'));

// Blocks until the user has passed Cloudflare and logged in inside the window.
export async function ensureLogin(page) {
  await gotoReal(page, 'https://codeforces.com/');
  if (await isLoggedIn(page)) return;
  await gotoReal(page, 'https://codeforces.com/enter');
  log('LOGIN NEEDED - log in to Codeforces in the browser window; waiting up to 30 minutes');
  const start = Date.now();
  while (Date.now() - start < 30 * 60_000) {
    for (const p of page.context().pages()) {
      if ((await pageState(p)) === 'real' && (await isLoggedIn(p).catch(() => false))) {
        log('LOGIN OK');
        return;
      }
    }
    await page.waitForTimeout(2000);
  }
  throw new Error('Timed out waiting for login');
}

// Switches the mode through the real popup; open tabs must follow live.
export async function openModeSwitcher(context, popupUrl) {
  const popup = await context.newPage();
  await popup.setViewportSize({ width: 330, height: 130 });
  await popup.goto(popupUrl);
  const setMode = async (page, mode) => {
    await popup.click(`label:has(input[value="${mode}"])`);
    await page.waitForFunction((m) => (document.documentElement.getAttribute('data-cf-theme') ?? 'off') === m, mode, { timeout: 10_000 });
    await page.bringToFront();
  };
  return { popup, setMode };
}

// Logged-out pages: park the session cookies, keep the Cloudflare clearance.
export async function asGuest(context, fn) {
  const saved = await context.cookies();
  const session = (c) => c.domain.includes('codeforces.com') && /^(JSESSIONID|39ce7|X-User|X-User-Sha1|70a7c28f3de)$/.test(c.name);
  await context.clearCookies();
  await context.addCookies(saved.filter((c) => !session(c)));
  try {
    return await fn();
  } finally {
    await context.clearCookies();
    await context.addCookies(saved);
  }
}

export const reachable = (url) =>
  fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(20_000) }).then(
    () => true,
    () => false,
  );

export { log };
