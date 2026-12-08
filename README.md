# Calm Theme for Codeforces

A Manifest V3 browser extension that re-themes Codeforces. The toolbar popup has one control with three modes:

- **Disabled** shows the original site.
- **Dark** uses a calm dark palette.
- **Soft light** uses a warm paper palette.

The extension stores the mode in `storage.sync`. Every open Codeforces tab switches as soon as you pick a mode, without a reload.

It themes `codeforces.com`, `m1.codeforces.com`, `m2.codeforces.com`, `m3.codeforces.com`, and `mirror.codeforces.com`. It does not touch Polygon or any iframe, because the content script runs only in the top frame.

The extension is plain JavaScript and CSS with no build step. The source is in [`extension/`](extension/).

## How it works

- `extension/theme.css` holds both palettes as CSS variables on `html[data-cf-theme="dark"]` and `html[data-cf-theme="soft"]`. The component rules below the palettes read only those variables. Without the attribute, no rule matches, so Disabled is the original site.
- `extension/content.js` runs at `document_start` and sets the `data-cf-theme` attribute. It reads a copy of the mode from the page's `localStorage` first, so the first paint already has the right colors. Then it reads `storage.sync` and listens to `storage.onChanged` for live switching.
- `extension/api.js` is the `browser`/`chrome` shim.
- The theme never uses `filter: invert()` or `hue-rotate`, and it does not compute colors at run time.
- Dark mode replaces the header logo with the official dark logo from the Codeforces lite mirror, bundled as `extension/img/logo-dark.png`. The content script passes its extension URL to the stylesheet as the `--cf-logo-dark` variable, because the URL differs per browser and install. `scripts/make-logo.mjs` rebuilds that file from the lite mirror's original (`scripts/assets/logo-dark-lite-mirror.png`): it makes the three bars opaque in their original colors and lightens "FORCES" so it reads on the dark header. Run `node scripts/make-logo.mjs` after you change it.

## Load the extension in Chromium, Chrome, or Brave

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension/` folder.
4. Pin the extension and click its icon to pick a mode.

## Load the extension in Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on** and select `extension/manifest.json`.
3. If Firefox shows the extension as needing permissions, open `about:addons`, select the extension, and allow it on the Codeforces sites under **Permissions**.

Firefox 128 or later is required. A temporary add-on stays loaded until Firefox restarts.

## Take the review screenshots

The screenshot script drives a headed Chromium with the extension loaded unpacked. It keeps a persistent profile in `.profile/`, which git ignores.

1. Install the dependency:

	```sh
	npm install
	```

2. Run the script with the iteration number:

	```sh
	node scripts/shoot.mjs 1
	```

3. On the first run, pass the Cloudflare check and log in to Codeforces in the window that opens. The script waits up to 30 minutes and then continues. Later runs reuse the profile.

The script writes `screenshots/iter-01/` with one PNG per page, mode, and state, plus `index.md` and `shots.json`. The page list is in [`PAGES.md`](PAGES.md) and [`scripts/pages.mjs`](scripts/pages.mjs).

To capture only some pages for a quick check, add their ids: `node scripts/shoot.mjs 1 home blog`.

The script uses `/usr/bin/chromium` by default. Set `CHROMIUM_PATH` to use another Chromium build. Branded Google Chrome 137 and later ignores `--load-extension`, so use Chromium.

`mirror.codeforces.com` did not answer from the capture machine. When it does not answer within 20 seconds, the script captures `m1.codeforces.com` instead and says so in `index.md`. See [`PAGES.md`](PAGES.md).

## Check contrast before a review

`scripts/audit.mjs` opens every review page in Dark and Soft light with the same profile. It lists text below WCAG contrast and boxes that stay too light for the palette. It writes JSON files and `summary.txt` to `.cache/audit/`:

```sh
node scripts/audit.mjs            # all pages
node scripts/audit.mjs home blog  # only those page ids
```

## Score a review

Split the scored screenshots into review shards. Each shard keeps a page's Dark and Soft light shots together:

```sh
node scripts/shards.mjs screenshots/iter-01 4
```

The script writes `shards.json`. [`scripts/REVIEW.md`](scripts/REVIEW.md) is the reviewer brief: criteria, score anchors, and the JSON output format.

Reviewers write one JSON file per reviewer and shard into `screenshots/iter-NN/reviews/`. Then run:

```sh
node scripts/score.mjs screenshots/iter-01
```

The script writes `scores.md` and prints `PASS`, `FAIL`, or `INCONCLUSIVE`. A pass needs an average of 9 or more on every criterion and no Readability score below 7 on any screenshot.
