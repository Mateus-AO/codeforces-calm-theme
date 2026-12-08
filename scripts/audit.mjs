// Automated pre-review audit: for every review page in Dark and Soft light,
// lists low-contrast text and leftover light (Dark) or pure-white (Soft) boxes.
//
//   node scripts/audit.mjs            -> all pages
//   node scripts/audit.mjs home blog  -> only those page ids
//
// It reads computed styles only. It does not change the page.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, launch, ensureLogin, gotoReal, openModeSwitcher, asGuest, reachable, log } from './browser.mjs';
import { PAGES } from './pages.mjs';

const only = new Set(process.argv.slice(2));
const OUT = join(ROOT, '.cache', 'audit');
mkdirSync(OUT, { recursive: true });

function analyze(mode) {
  const parse = (c) => {
    let m = c.match(/^rgba?\(([^)]+)\)/);
    if (m) {
      const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      return { r, g, b, a };
    }
    m = c.match(/^color\(srgb ([^)]+)\)/);
    if (m) {
      const [r, g, b, a = 1] = m[1].split(/[\s/]+/).filter(Boolean).map(Number);
      return { r: r * 255, g: g * 255, b: b * 255, a };
    }
    return null;
  };
  const over = (top, base) => ({
    r: top.r * top.a + base.r * (1 - top.a),
    g: top.g * top.a + base.g * (1 - top.a),
    b: top.b * top.a + base.b * (1 - top.a),
    a: 1,
  });
  const lum = ({ r, g, b }) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const contrast = (x, y) => {
    const [hi, lo] = [lum(x), lum(y)].sort((p, q) => q - p);
    return (hi + 0.05) / (lo + 0.05);
  };
  const hex = ({ r, g, b }) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const sig = (el) => {
    const part = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + [...e.classList].slice(0, 2).map((c) => '.' + c).join('');
    const parts = [];
    for (let e = el; e && e !== document.body && parts.length < 4; e = e.parentElement) parts.unshift(part(e));
    return parts.join(' > ');
  };
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0) {
        layers.push(c);
        if (c.a >= 1) break;
      }
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (const layer of layers.reverse()) base = over(layer, base);
    return base;
  };
  // Opacity on any ancestor fades the text too.
  const opacityOf = (el) => {
    let o = 1;
    for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
    return o;
  };
  const HANDLE = '.rated-user, .user-legendary, .user-4000, .user-red, .user-orange, .user-violet, .user-blue, .user-cyan, .user-green, .user-gray, .user-black, .user-admin';
  const visible = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getClientRects().length > 0;

  const text = new Map();
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('script, style, noscript, .MJX_Assistive_MathML, svg')) continue;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(' ');
    if (!own || !visible(el)) continue;
    const cs = getComputedStyle(el);
    // Rating colors are kept exactly by design; Dark adds an outline to them.
    if (el.closest(HANDLE)) continue;
    // -webkit-text-fill-color paints over color (the theme uses it to beat inline !important).
    const fg0 = parse(cs.webkitTextFillColor) ?? parse(cs.color);
    if (!fg0) continue;
    const bg = bgOf(el);
    const fg = over({ ...fg0, a: fg0.a * opacityOf(el) }, bg);
    const ratio = contrast(fg, bg);
    const size = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight) >= 600;
    // Text under 12px antialiases lighter than its color; reviewers call 4.4:1 there faint.
    const need = size >= 24 || (bold && size >= 18.66) ? 3 : size < 12 ? 5.5 : 4.5;
    if (ratio >= need) continue;
    const key = sig(el);
    const prev = text.get(key);
    if (!prev || ratio < prev.ratio) text.set(key, { key, sample: own.slice(0, 40), fg: hex(fg), bg: hex(bg), ratio: +ratio.toFixed(2), count: (prev?.count ?? 0) + 1 });
    else prev.count++;
  }

  const boxes = new Map();
  for (const el of document.body.querySelectorAll('*')) {
    if (/^(IMG|CANVAS|SVG|VIDEO|IFRAME|PATH|RECT|G)$/i.test(el.tagName) || el.closest('svg')) continue;
    const cs = getComputedStyle(el);
    const c = parse(cs.backgroundColor);
    const img = cs.backgroundImage !== 'none' ? cs.backgroundImage.slice(0, 90) : '';
    const light = c && c.a > 0.5 && (mode === 'dark' ? lum(c) > 0.3 : lum(c) > 0.93);
    if (!light && !(mode === 'dark' && img.includes('url('))) continue;
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width * r.height < 120) continue;
    const key = sig(el);
    const prev = boxes.get(key);
    if (prev) prev.count++;
    else boxes.set(key, { key, bg: c ? hex(c) : '', image: img, size: `${Math.round(r.width)}x${Math.round(r.height)}`, count: 1 });
  }
  return { text: [...text.values()].sort((a, b) => a.ratio - b.ratio), boxes: [...boxes.values()] };
}

const { context, popupUrl } = await launch();
const page = context.pages()[0] ?? (await context.newPage());
await ensureLogin(page);
const { setMode } = await openModeSwitcher(context, popupUrl);

const lines = [];
for (let pageDef of PAGES) {
  if (only.size && !only.has(pageDef.id)) continue;
  if (pageDef.fallback && !(await reachable(pageDef.url))) pageDef = { ...pageDef, url: pageDef.fallback };
  const run = async () => {
    await setMode(page, 'dark');
    await gotoReal(page, pageDef.url);
    await page.waitForTimeout(1500);
    for (const mode of ['dark', 'soft']) {
      await setMode(page, mode);
      await page.waitForTimeout(300);
      const result = await page.evaluate(analyze, mode);
      writeFileSync(join(OUT, `${pageDef.id}-${mode}.json`), JSON.stringify(result, null, 2));
      lines.push(`## ${pageDef.id} ${mode}: ${result.text.length} low-contrast groups, ${result.boxes.length} box groups`);
      for (const t of result.text.slice(0, 15)) lines.push(`  text ${t.ratio} ${t.fg} on ${t.bg} x${t.count} "${t.sample}" ${t.key}`);
      for (const b of result.boxes.slice(0, 15)) lines.push(`  box ${b.bg} ${b.image} ${b.size} x${b.count} ${b.key}`);
      log(pageDef.id, mode, result.text.length, result.boxes.length);
      writeFileSync(join(OUT, 'summary.txt'), lines.join('\n') + '\n');
    }
  };
  await (pageDef.auth === 'guest' ? asGuest(context, run) : run());
}
await context.close();
writeFileSync(join(OUT, 'summary.txt'), lines.join('\n') + '\n');
console.log(lines.join('\n'));
