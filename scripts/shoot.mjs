// Captures the review screenshot set for one iteration.
//
//   node scripts/shoot.mjs 3          -> screenshots/iter-03/
//   node scripts/shoot.mjs 3 home blog -> only those page ids (for quick checks)
//
// Headed Chromium, extension loaded unpacked, persistent profile in .profile/.
// If the profile is not logged in yet, the script waits for you to pass
// Cloudflare and log in inside the window, then continues.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, VIEWPORT, launch, ensureLogin, gotoReal, isLoggedIn, openModeSwitcher, asGuest, reachable, log } from './browser.mjs';
import { PAGES } from './pages.mjs';

// `dev` instead of a number writes to .cache/dev/ for quick local checks.
const dev = process.argv[2] === 'dev';
const iter = Number(process.argv[2]);
if (!dev && !(Number.isInteger(iter) && iter >= 1)) throw new Error('usage: node scripts/shoot.mjs <iteration|dev> [page ids...]');
const only = new Set(process.argv.slice(3));
const OUT = dev ? join(ROOT, '.cache', 'dev') : join(ROOT, 'screenshots', `iter-${String(iter).padStart(2, '0')}`);
if (!only.size) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const THEMED = ['dark', 'soft'];
const MODE_LABEL = { off: 'Disabled', dark: 'Dark', soft: 'Soft light' };

// Interaction states, captured in both themed modes on the page they name.
// `run` puts the page into the state and returns nothing; `reset` undoes it.
const STATES = [
  {
    id: 'hover-link',
    page: 'home',
    run: async (page) => {
      const link = page.locator('#pageContent .topic .title a').first();
      await center(link);
      await hover(link, link);
    },
  },
  {
    id: 'hover-row',
    page: 'problemset',
    run: async (page) => {
      const row = page.locator('table.problems tr').nth(4);
      await center(row);
      await hover(row.locator('td').nth(1), row);
    },
  },
  {
    id: 'focus-input',
    page: 'problemset',
    run: async (page) => {
      const input = page.locator('#sidebar input[name="minDifficulty"]');
      await center(input);
      await input.click();
      await input.pressSequentially('1500', { delay: 30 });
    },
    reset: (page) => page.locator('#sidebar input[name="minDifficulty"]').fill(''),
  },
  {
    id: 'dropdown',
    page: 'home',
    run: async (page) => {
      const input = page.locator('#sidebar input[name="handle"], #sidebar input.handleBox').first();
      await center(input);
      await input.click();
      await input.pressSequentially('touri', { delay: 80 });
      await page.locator('.ac_results li:visible').first().waitFor({ timeout: 10_000 });
      await page.locator('.ac_results li:visible').nth(1).hover();
    },
    // Clear with real key presses: the autocomplete plugin only notices
    // keyboard edits, and would not reopen for the same text otherwise.
    reset: async (page) => {
      await page.keyboard.press('Escape');
      await page.locator('#sidebar input[name="handle"], #sidebar input.handleBox').first().click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.press('Backspace');
      await page.waitForTimeout(800);
    },
  },
];

const shots = [];
const { context, popupUrl } = await launch();
const page = context.pages()[0] ?? (await context.newPage());
await ensureLogin(page);

const { popup, setMode: switchMode } = await openModeSwitcher(context, popupUrl);
const setMode = async (mode) => {
  await switchMode(page, mode);
  await page.waitForTimeout(300);
};

async function center(locator) {
  await locator.waitFor({ timeout: 15_000 });
  await locator.evaluate((el) => el.scrollIntoView({ block: 'center' }));
}

// Hovers `target` until `check` matches :hover. A hover sent while the page
// is still reflowing can land on the wrong spot and leave no hover state.
async function hover(target, check) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    await target.hover();
    await page.waitForTimeout(150);
    if (await check.evaluate((el) => el.matches(':hover'))) return;
    await page.mouse.move(1, 1);
  }
  throw new Error('hover state did not stick');
}

async function settle() {
  await page.evaluate(
    () =>
      new Promise((done) => {
        setTimeout(done, 15_000);
        const hub = window.MathJax?.Hub;
        if (hub?.Queue) hub.Queue(() => done());
        else done();
      }),
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

async function neutral() {
  await page.mouse.move(VIEWPORT.width - 2, VIEWPORT.height - 2);
  await page.evaluate(() => document.activeElement?.blur?.());
}

async function shoot(pageDef, mode, state) {
  const file = `${pageDef.id}-${mode}-${state}.png`;
  await page.screenshot({ path: join(OUT, file), animations: 'disabled', caret: 'initial' });
  shots.push({ file, page: pageDef.title, pageId: pageDef.id, mode: MODE_LABEL[mode], state, url: pageDef.url, scored: mode !== 'off' });
  log('shot', file);
}

async function capturePage(pageDef) {
  await setMode('dark');
  await gotoReal(page, pageDef.url);
  if (pageDef.auth === 'user' && !(await isLoggedIn(page))) throw new Error(`${pageDef.id} needs a logged-in profile`);
  if (pageDef.auth === 'guest' && (await isLoggedIn(page))) throw new Error(`${pageDef.id} must be captured logged out`);
  const modes = pageDef.baseline ? ['off', ...THEMED] : THEMED;
  for (const mode of modes) {
    await setMode(mode);
    await neutral();
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle();
    await shoot(pageDef, mode, 'top');
    if (mode === 'off') continue;
    const tall = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight * 1.3);
    if (pageDef.scroll && tall) {
      await page.evaluate((target) => {
        if (typeof target === 'number') return window.scrollTo(0, target);
        const el = document.querySelector(target);
        if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 60);
        else window.scrollTo(0, window.innerHeight * 1.5);
      }, pageDef.scroll);
      await page.waitForTimeout(500);
      await shoot(pageDef, mode, 'scrolled');
    }
    for (const state of STATES.filter((s) => s.page === pageDef.id)) {
      await neutral();
      await state.run(page);
      await page.waitForTimeout(400);
      await shoot(pageDef, mode, state.id);
      await state.reset?.(page);
      await neutral();
    }
  }
}

for (let pageDef of PAGES) {
  if (only.size && !only.has(pageDef.id)) continue;
  if (pageDef.fallback && !(await reachable(pageDef.url))) {
    log(`UNREACHABLE ${pageDef.url}; capturing ${pageDef.fallback} instead`);
    pageDef = { ...pageDef, url: pageDef.fallback, title: `${pageDef.title} (fallback: ${new URL(pageDef.fallback).host})` };
  }
  const run = () => capturePage(pageDef);
  await (pageDef.auth === 'guest' ? asGuest(context, run) : run());
}

// The toolbar popup itself, in each mode.
if (!only.size || only.has('popup')) {
  await popup.bringToFront();
  for (const mode of ['off', ...THEMED]) {
    await popup.click(`label:has(input[value="${mode}"])`);
    await popup.mouse.move(1, 1);
    await popup.waitForTimeout(200);
    const file = `popup-${mode}-top.png`;
    await popup.screenshot({ path: join(OUT, file) });
    shots.push({ file, page: 'Extension popup', pageId: 'popup', mode: MODE_LABEL[mode], state: 'top', url: 'popup.html', scored: mode !== 'off' });
  }
}
await popup.click('label:has(input[value="dark"])');
await context.close();

if (!only.size) {
  writeFileSync(join(OUT, 'shots.json'), JSON.stringify(shots, null, 2));
  const rows = shots.map((s) => `| [${s.file}](${s.file}) | ${s.page} | ${s.mode} | ${s.state} | ${s.url} |`);
  writeFileSync(
    join(OUT, 'index.md'),
    [
      `# Iteration ${iter} screenshots`,
      '',
      `Viewport ${VIEWPORT.width}x${VIEWPORT.height}. Disabled shots are the unthemed baseline (reference only, not scored).`,
      '',
      '| File | Page | Mode | State | URL |',
      '|---|---|---|---|---|',
      ...rows,
      '',
    ].join('\n'),
  );
}
log(`DONE ${shots.length} shots in ${OUT}`);
