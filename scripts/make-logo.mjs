// Builds extension/img/logo-dark.png from the Codeforces lite mirror's own
// dark logo (scripts/assets/logo-dark-lite-mirror.png, from
// https://m1.codeforces.com/assets/img/logo-dark.png).
//
// That logo draws the three bars and "FORCES" semi-transparent, so on a dark
// header the yellow bar turns olive and "FORCES" sinks to dark navy. This
// script makes the bars opaque again (their RGB already matches the main
// site's logo) and lifts "FORCES" to a lighter tint of the same brand blue.
//
//   node scripts/make-logo.mjs
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './browser.mjs';

const SRC = join(ROOT, 'scripts', 'assets', 'logo-dark-lite-mirror.png');
const OUT = join(ROOT, 'extension', 'img', 'logo-dark.png');
const BARS_END_X = 90; // the three bars sit left of this column
const FORCES = { from: [66, 94, 157], to: [111, 142, 206], alpha: 189 };

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium' });
const page = await browser.newPage();
const png = await page.evaluate(
  async ({ src, BARS_END_X, FORCES }) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + src;
    await img.decode();
    const canvas = new OffscreenCanvas(img.width, img.height);
    const g = canvas.getContext('2d');
    g.drawImage(img, 0, 0);
    const data = g.getImageData(0, 0, img.width, img.height);
    const d = data.data;
    const at = (x, y) => (y * img.width + x) * 4;

    // Bars: per row, each run of non-transparent pixels is one bar. Scale its
    // alpha so the bar's most opaque pixel becomes fully opaque; anti-aliased
    // edges keep their share of coverage.
    for (let y = 0; y < img.height; y++) {
      let x = 0;
      while (x < BARS_END_X) {
        if (d[at(x, y) + 3] === 0) { x++; continue; }
        let end = x, max = 0;
        while (end < BARS_END_X && d[at(end, y) + 3] > 0) { max = Math.max(max, d[at(end, y) + 3]); end++; }
        for (let i = x; i < end; i++) d[at(i, y) + 3] = Math.min(255, Math.round((d[at(i, y) + 3] * 255) / max));
        x = end;
      }
    }

    // "FORCES": recolor brand-blue pixels and make them opaque in proportion.
    for (let y = 0; y < img.height; y++) {
      for (let x = BARS_END_X; x < img.width; x++) {
        const i = at(x, y);
        if (d[i + 3] === 0 || !(d[i + 2] > d[i] + 40)) continue; // blue-dominant pixels only
        d[i] = FORCES.to[0];
        d[i + 1] = FORCES.to[1];
        d[i + 2] = FORCES.to[2];
        d[i + 3] = Math.min(255, Math.round((d[i + 3] * 255) / FORCES.alpha));
      }
    }

    g.putImageData(data, 0, 0);
    const blob = await canvas.convertToBlob({ type: 'image/png' });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (const b of bytes) s += String.fromCharCode(b);
    return btoa(s);
  },
  { src: readFileSync(SRC).toString('base64'), BARS_END_X, FORCES },
);
writeFileSync(OUT, Buffer.from(png, 'base64'));
await browser.close();
console.log('wrote', OUT);
