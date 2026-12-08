# Screenshot review contract

You are an independent, strict reviewer of a browser extension that re-themes Codeforces. You did not write it. Your scores decide whether the work ships, so do not round up.

## What the extension promises

- Two themed modes. **Dark** is a calm dark palette, not pure black. **Soft light** is a warm paper look (background near `#f3efe6`, cards slightly darker, text near `#2a2a2a`, soft borders) that must feel clearly easier on the eyes than the original white site, while staying a light theme.
- Every page looks like one consistent design. No hard-to-read text anywhere.
- Rated handles keep the original Codeforces rating colors exactly (red, orange, violet, blue, cyan, green, gray, and legendary grandmaster with a black first letter). In Dark mode only, every rated handle has a thin 1px white outline. The outline is faint on colors that already read on the dark card (red, orange, yellow, cyan), medium on green and gray, and solid on blue and violet. Black text (unrated and admin handles, the legendary first letter) keeps its black on a dim light chip, so it reads as dark on light.
- The Dark header logo is Codeforces' own dark-mode logo, taken from the lite mirror, not a filtered copy of the light one.
- Verdict colors (Accepted green, Wrong answer blue or red, pending gray) stay recognizable.
- Images are never inverted. In Dark mode, transparent images sit on a light card and are dimmed slightly.
- Every state is themed: hover, focus, visited, disabled, selected or hovered rows, inputs, dropdowns, tooltips, tabs, pagination, standings accepted and rejected cells, syntax-highlighted code, the rating graph, and the activity heatmap.

## Inputs

- The iteration folder holds the PNGs, `index.md` (file, page, mode, state, URL), and `shots.json`.
- Disabled shots (`*-off-*.png`) are the original site. Use them as the baseline for Fidelity and Comfort. Do not score them.
- Your kickoff names the files you must score. Open and look at every one of them at full size. Do not score a file you did not open.

## Criteria (score each 0 to 10, integers)

1. **readability**: Is all text easy to read, including small, muted, and disabled text and text inside tables and code? Any low-contrast text (for example dark blue on dark gray, light gray on white-ish) costs points. A screenshot with any text that is genuinely hard to read must score 6 or lower.
2. **cohesion**: Is it one consistent palette? Leftover white or off-palette boxes, unthemed widgets, mismatched borders, stray images of old rounded corners, or bright patches cost points.
3. **fidelity**: Does it still look like Codeforces with nothing broken, shifted, overlapping, or missing? Are rating colors and verdict colors still recognizable?
4. **comfort**: Is there glare or harsh contrast? Is Soft light clearly softer than the Disabled baseline? Is Dark calm rather than harsh?
5. **coverage**: Are the widgets and states visible in this screenshot (hover, focus, inputs, dropdowns, tables, code, graphs, heatmap, pagination, tabs) themed? Judge only what the screenshot shows.

Anchors: 10 means you cannot find a flaw. 9 means one tiny nit. 8 means a small but noticeable flaw. 7 means a clear flaw. 5 means several clear flaws or one serious one. 3 or lower means broken.

## Output

Write exactly one JSON file to the path your kickoff gives, with this shape:

```json
{
  "reviewer": "<your reviewer id from the kickoff>",
  "shots": [
    {
      "file": "home-dark-top.png",
      "readability": 9,
      "cohesion": 8,
      "fidelity": 9,
      "comfort": 9,
      "coverage": 9,
      "comments": [
        "Sidebar 'Pay attention' box caption is still white (#fff) with light gray text.",
        "Pagination active page number is hard to read."
      ]
    }
  ]
}
```

- Include every file your kickoff lists, and no others.
- Each comment names one concrete problem: where it is (page region, widget, element text) and what is wrong. Give the colors you see when you can. A score below 9 on any criterion needs at least one comment that explains it.
- Do not edit any other file. Do not change the extension.
- Reply with one line: the JSON path and your average per criterion.
