# Changelog

Each entry links a fix to the reviewer comment it addresses. Reviewer comments live in `screenshots/iter-NN/scores.md`. Reviewer ids such as `A-3` name the reviewer (A or B) and the shard.

## Iteration 2

Iteration 1 failed every criterion. Readability was lowest (8.13), and ten shots scored below 7 on it, nine of them Dark. The fixes below start with those.

### Readability

| Fix | Comment it addresses |
|---|---|
| The Dark handle outline is now `2px rgb(255 255 255 / 0.6)` instead of solid white. It still leaves a 1px rim outside each glyph, but gray, blue, and black handles now read in their own color. | A-3 `standings-dark-top.png`: "Black (unrated) handles ... hollow outline lettering whose counters fill in." A-1 `home-dark-scrolled.png`: "gray and black handles ... render as hollow or blurred white text." B-1: "renders as a thick blobby halo on small text." |
| The autocomplete's selected row uses the selection tint with a 3px accent bar instead of a solid accent fill. Handle colors stay readable on it. Matched text is underlined in both modes. | A-1 `home-dark-dropdown.png` and `home-soft-dropdown.png`: "red #FF0000 on a light blue #6EA0E0 highlight (fill contrast about 1.4:1)." A-1: "Dark shows no underline." |
| Soft light muted text is darker (`#514a40`, was `#5f584d`), and so is the pending verdict color. Small 10-11px gray text no longer renders near `#817a70`. | A-3 `groups-soft-top.png` and `register-soft-top.png`: "about 10px #817a70 ... faint." A-4 `standings-busy-soft-top.png`: "Submission times ... small and faint." A-4 `status-soft-top.png`: "'Running on test N' ... faint." |
| Soft light table stripes are lighter (2.5% text mix, was 4%), so gray and cyan handles on striped rows lose less contrast. | A-4 `standings-busy-soft-top.png`: "lower than on the white baseline ... because the darker striped rows reduce contrast." |
| Dark muted text is lighter (`#aeb6c1`), and the Dark wrong-answer blue is lighter (`#9cb8ff`). | B-2 `gyms-dark-scrolled.png`: "the small gray 'Enter »' links are dim." |
| Code blocks, inputs, and the Ace editor turn off font ligatures, so `!=` and `<=` show as typed. | A-3 `submission-dark-top.png`: "The code font renders programming ligatures. ... '<=' shows as a single '⩽' glyph." |
| Soft light punctuation in highlighted code is darker (`#4d4419`). | A-3 `submission-soft-scrolled.png`: "Parentheses and punctuation are a thin olive/khaki on the #ded6c6 stripe." |
| Disabled form fields keep full opacity, so their muted text is not faded twice. | A-1 `ratings-soft-top.png`: "Disabled 'City: any city' select text ... is faint." |

### Cohesion and comfort

| Fix | Comment it addresses |
|---|---|
| Dark mode shows the official dark Codeforces logo (white lettering, from the lite mirror) instead of the white logo on a light card. Soft light blends the white logo background into the paper with `multiply` and no dimming filter, which removes the gray box. | A-1 `home-dark-top.png`: "Header logo sits on a light #E5E5E5 card ... a Dark-only layout shift and a bright patch." A-3 `imgproblem-soft-top.png`: "Header logo sits on a visible darker rounded box." |
| The notification bell in Dark is the site's own FontAwesome bell glyph in the muted color. Soft light multiplies the bell PNG into the paper. | A-1 `home-dark-top.png`: "Notification bell icon at top right sits on a flat gray #6E7072 square." |
| Dark glyph icons (solved-count person, table sort arrows, paperclip, magnifier) get a thin light rim with `drop-shadow`, so they show on dark rows without inverting. Other site icons are dimmed slightly in Dark. | A-2 `problemset-dark-top.png`: "Solved-count person icons ... dark navy (#192163) on the #2a2e35 row" and "the sort arrows ... are dark gray on #23272e and effectively invisible." |
| In Soft light, every site UI image (`/images/...`) multiplies into the paper. This removes the white squares behind the Telegram logo, favourite stars, paper-plane submit icons, and resource close icons. | A-3 `imgproblem-soft-scrolled.png`: "Footer Telegram logo keeps pure #ffffff square corners." A-2 `problemset-soft-top.png`: "paper-plane submit icons still have pure #ffffff fills." A-3: "Sidebar material icons ... are cool light-gray boxes." |
| The footer Telegram logo is clipped to its circle in both modes and dimmed in Dark. | A-4 `enter-dark-top.png`: "Footer Telegram logo sits on an undimmed pure #FFFFFF square ... the most eye-catching element." |
| The gray "no photo" placeholders fade to 30% opacity in Dark and multiply into the paper in Soft light. | A-4 `settings-dark-top.png`: "The 128px avatar placeholder card (#E5E5E5) is a large bright block." A-3 `groups-soft-top.png`: "Sidebar default avatar sits on a cool near-white #f0f4f7 tile." |
| The back-to-top arrow uses the muted text color in both modes. | B-2 `problemset-dark-scrolled.png`: "Back-to-top arrow ... is a bright white blob." A-4 `problem-soft-scrolled.png`: "Back-to-top button ... #DCE1E5 on #F3EFE6 (1.15:1)." |
| Checkboxes and radio buttons are drawn from the palette: input background, input border, accent fill, and a check mark in the background color. | A-4 `settings-dark-top.png`: "Unchecked checkboxes ... are neutral #3B3B3B." A-4 `settings-soft-top.png`: "Unchecked checkboxes ... are pure #FFFFFF." |
| The gym difficulty star pickers are a dimmed light card with rounded corners in Dark (`brightness(0.78)`) and multiply into the card in Soft light. | A-2 `gyms-dark-top.png`: "both star-rating pickers are pure #ffffff boxes ... two glaring white rectangles." |
| Soft light hover and selection colors are warm tan tints instead of accent-blue mixes. This covers hovered rows, highlighted rows, the active pagination page, and the selected autocomplete row. | A-2 `problemset-soft-hover-row.png`: "uses a neutral cool gray (#d5d5d4)." A-4 `status-soft-scrolled.png`: "Active pagination page '1' sits on a cool blue-gray #C2C7CC box." A-3 `groups-soft-top.png`: "highlighted own-group row ... uses a cool blue-gray #c2c7cc." |
| Dark hover is stronger (18% accent, was 13%) and Dark selection is 28% (was 24%). | A-1 and B-1 `home-dark-hover-link.png`: hover not visible. |
| The rating graph is calmer: Dark `brightness(0.72) saturate(0.7)`, Soft light `saturate(0.7) brightness(0.98)`. The graph legend background is opaque. | B-1 `profile-dark-top.png`: "Rating chart bands are saturated light colors against dark card." A-1 `profile-soft-top.png`: "Rating graph keeps near-original saturated bands" and "Graph legend box behind 'tourist' is a pinkish #C2B3AB patch." |
| Empty heatmap days are visible: Dark `#353b45`, Soft light `#dcd4c3`. | A-1 `profile-dark-scrolled.png`: "Empty heatmap cells (#2C313A) are barely distinguishable from the card." B-1 `profile-soft-scrolled.png`: "Heatmap empty cells very close to card color." |
| Inputs, selects, and text areas use a stronger border token (Dark `#566070`, Soft light `#b3a891`). | A-3 `register-dark-top.png`: "Input borders are #383d48 on the #23272e card (1.4:1)." A-3 `register-soft-top.png`: "Input borders are #d7cebc on #ede8dd (1.3:1)." |
| The lite mirror's own light/dark switch is hidden while a theme is on, since it cannot override the theme. | A-2 `mirror-dark-top.png`: "The mirror's own theme toggle ... still shows the sun/light state while the page is Dark." B-2: "the moon is nearly invisible." |
| The popup's selected segment is lighter in Dark (`#4a5465`) with a 2px accent underline and bold label. Soft light unselected labels are darker (`#514a40`). | A-1 `popup-dark-top.png`: "The selected 'Dark' segment (#3A424D) is only slightly lighter than the track." B-1 `popup-dark-top.png`: "Inactive options ... are somewhat dim." A-1 `popup-soft-top.png`: "Unselected labels ... are about 4.4:1, just under AA." |

### Coverage

| Fix | Comment it addresses |
|---|---|
| Hovering a blog title link turns it to the link color and underlines it. | A-1 `home-dark-hover-link.png` and `home-soft-hover-link.png`: "No hovered link is visible." |

## Iteration 3

Iteration 2 failed. Only reviewer B (Sonnet) scored it, because every reviewer A (Opus) run stopped at the account usage limit. B averaged readability 8.07, and six Dark shots scored 6. Dark readability averaged 7.5 against 8.7 for Soft light, and nearly every Dark comment named the handle outline. The fixes below start there.

### Readability

| Fix | Comment it addresses |
|---|---|
| The Dark handle outline is now a 1px stroke, so only a hairline shows outside each glyph (it was a 2px stroke, a 1px rim). Its strength depends on the rating color. Red, orange, yellow, cyan, green, and gray handles, which already read on the dark card, get a faint 50% white rim. Black, blue, and violet handles and the legendary first letter, all below 2.5:1 on the card, get a 90% white rim. | B-4 `standings-busy-dark-top.png`, `status-dark-top.png`: "the 1px white outline on rated handles ... smears the letters, and gray handles are the worst." B-2 `blog-dark-top.png`: "renders as a blurry thick stroke." B-4 `standings-busy-dark-top.png`: "Handle letterforms look distorted/bold compared with the original." |
| Dark comment and preprocessor colors in code are lighter (`#a4adb9`). Soft light comments are darker (`#5e4029`). | B-3 `submission-dark-top.png`: "Preprocessor lines (#include, #define) are dim gray on dark." B-3 `submission-soft-scrolled.png`: "Comment lines (// ====) are light gray on tan." |
| Disabled selects keep full opacity. Chromium's own stylesheet fades them, which overrode the iteration 2 fix. | B-1 `ratings-dark-top.png`: "Grayed 'any city' select is low contrast." B-1 `ratings-soft-top.png`: "Disabled 'any city' select text is light gray on beige." |
| Dark hover is stronger (24% accent, was 18%). Dark selection drops to 24% (was 28%), so links on highlighted rows stay above 4.5:1. | B-2 `problemset-dark-hover-row.png`: "the hover is subtle, barely distinguishable from the zebra stripe." The audit measured the link on the highlighted "Goats of Rio" groups row at 4.33:1. |

### Cohesion and comfort

| Fix | Comment it addresses |
|---|---|
| The solved-count person icon in Dark is brightened (`brightness(1.8)`) and keeps a light rim. | B-2 `problemset-dark-top.png`: "Blue person icons in the solved-count column ... are saturated mid-blue on dark gray, noticeably low contrast." |
| The Dark logo is brightened (`brightness(1.35)`), so its navy "FORCES" stands off the header. | B-2 `mirror-dark-top.png`: "Logo 'FORCES' wordmark is dark navy on dark gray, low contrast." |
| The gym star pickers in Dark are dimmed further (`brightness(0.62)`). | B-2 `gyms-dark-top.png`: "Difficulty star selector boxes are bright light-gray patches on the dark sidebar." |
| Gym table cells that the site's script tints light blue (`#ddeeff`) on hover now use the theme's hover color. | The audit found `td.state` cells at `#ddeeff` in Dark with muted text on them at 1.73:1. |
| In Soft light, the white paper-plane submit icons and the gray favourite stars are darker. | B-2 `problemset-soft-top.png`: "Send-arrow icons in the action column are pale gray-white on pale paper ... nearly invisible" and "Star icons are muted and faint." |
| Soft light code stripes are lighter (2.5% text mix, was 4%). | A-3 iteration 1 `submission-soft-scrolled.png`: "Parentheses and punctuation are a thin olive/khaki on the #ded6c6 stripe." |

### Tooling

- `scripts/audit.mjs` reads `-webkit-text-fill-color`, which the theme uses to beat inline `color: black !important`. Before this, it reported the blog header link as black on dark even though it shows in the text color. It also skips `.user-4000` handles like the other rating colors.

## Iteration 4

Iteration 3 failed on readability (8.24) and fidelity (8.99). Cohesion, comfort, and coverage passed. All 16 shots below 7 on readability were Dark, and the comments on them name black handles first: with a white rim, black text reads as hollow white letters. A brighter or wider rim cannot fix that, because the rim is what the eye reads. So black text now gets a light backing instead.

### Readability

| Fix | Comment it addresses |
|---|---|
| In Dark, black handles (unrated, admin, 4000+) and the legendary first letter sit on a dim light chip (`#aab2be`, about 9:1 for black). The text stays black. Soft light has no chip. | A-1 `home-dark-top.png`: "the handle is #000000 fill on the #1B1E23 page and can be read only through its gray-white halo ... it looks like hollow outlined letters." |
| The Dark outline has three strengths. Red, orange, yellow, and cyan get a faint rim (20% white), so they stop looking fuzzy. Green and gray get 45%. Blue and violet get a solid 1.5px rim. | A-1 `home-dark-top.png`: "the halo around the red #FF0000 handles ... makes them fuzzy at 1x." |
| Sample test data uses the code color (the site's dark red, `#f2a58f` in Dark and `#7a2618` in Soft light) instead of the plain text color. | A-4 `problem-dark-top.png` and `problem-soft-top.png`: "Sample test data ... loses the original dark red (#880000 on #EFEFEF)." |
| Dark code comments and preprocessor lines are terracotta (`#cf9c7e`), so they stand apart from plain code. | A-3 `submission-dark-top.png`: "the '#include' and '#define' lines use #9ba4af, barely distinct from plain code text #bdc1c7." |
| The Soft light even sample line is lighter (4.5% text mix, was 9%). | A-3 `imgproblem-soft-scrolled.png`: "the last visible line '100 100' sits on a darker tan band (#d4cdbd)." |
| Input borders are stronger in both palettes (`#6c7789` in Dark, `#9e927a` in Soft light), about 3:1 against the card. | B-4 `enter-dark-top.png`: "Form fields are near-black with thin borders; slightly low edge contrast." B-3 `register-soft-top.png`: "Input borders are faint against the card." |
| The floating new-comments navigator on blogs is drawn on the raised color at 85% opacity. The site draws it white on gray at 20% opacity. | B-2 `blog-dark-scrolled.png`: "The faint 1/2/down nav box at the right edge is nearly invisible." |

### Fidelity

| Fix | Comment it addresses |
|---|---|
| The Dark logo is rebuilt from the lite mirror's own dark logo by `scripts/make-logo.mjs`. The bars keep their original colors at full opacity, and "FORCES" is a lighter brand blue. The brightness filter is gone. | A-4 `problem-dark-top.png`: "the yellow bar turns muddy olive (#FAD263 becomes #A6A85F at 131,40)." A-3 `imgproblem-dark-top.png`: "the 'FORCES' word is #4a649f on the #1b1e23 page, about 2.9:1." |
| Blog title hover uses a clearly different color (`#e3edff` in Dark, `#1a3f7a` in Soft light), plus the underline. | A-1 `home-dark-hover-link.png`: "only shifts from #9DBCF0 to #85B5F2 plus an underline. The color change is barely perceptible." |
| The solved-count person icon in Dark is a calmer gray-blue (`brightness(1.45) saturate(0.6)`, no rim). | A-2 `problemset-dark-top.png`: "the person icons are recolored to electric blue with cyan highlights instead of the original navy." |
| The Dark table sort arrows are lifted to light gray instead of getting a light rim. | A-2 `problemset-dark-top.png`: "the sort toggles ... render as hollow gray diamonds with a bar." |

### Cohesion and coverage

| Fix | Comment it addresses |
|---|---|
| The gym difficulty star pickers draw their own SVG stars in both palettes: an outline for empty, gold for the current value, and orange on hover. The white-backed sprite is gone. | A-2 `gyms-dark-top.png`: "the star pickers sit on two #9E9E9E gray tiles." B-2 `gyms-soft-top.png`: "The star difficulty selector is pale and nearly invisible against the card." |
| The resource close icons (`close-10x10`) are a drawn cross in the muted color, in both palettes. | A-4 `problem-dark-scrolled.png`: "renders as a bright light-gray tile (#999999 to #D0D0D0)." A-4 `problem-soft-scrolled.png`: "nearly disappears (#DCD7CD on #EDE8DD, about 1.2:1)." |
| The hourglass in recent actions is a drawn line icon in Dark. | A-1 `home-dark-scrolled.png`: "Small hourglass icons ... sit on tiny light-blue tiles that read as stray light squares." |
| Placeholder avatars in Dark are dimmed like other photos (`brightness(0.62)`), not faded to 30% opacity. | A-1 `home-dark-top.png`: "avatar placeholder is dimmed to a muddy #545862 square ... a different image treatment from the light card." A-2 `blog-dark-scrolled.png`: "a mid-gray #65686D tile." |
| The lite mirror's menu bar and Enter box use the surface color, like cards on the main site. | A-2 `mirror-dark-top.png`: "The 'CONTESTS' bar and the 'Enter' login panel have no card fill." A-2 `mirror-soft-top.png`: "use the page color #F3EFE6 instead of a slightly darker card tone." |
| Soft light favourite stars are a warm gray (`brightness(0.84) saturate(0.3)`), not slate violet. | A-3 `groups-soft-top.png`: "Favourite stars ... are dark slate-violet on the beige rows, heavier than the light silver stars of the original." |
| Soft light heatmap empty cells are a step darker (`#d5ccb8`). | B-1 `profile-soft-scrolled.png`: "Heatmap empty cells are close to card color so grid is faint." |

### Tooling

- `scripts/shoot.mjs` hovers until the element matches `:hover`, up to five tries. In iteration 3 the Dark hovered-row shot had no hover.
- `scripts/make-logo.mjs` rebuilds `extension/img/logo-dark.png` from `scripts/assets/logo-dark-lite-mirror.png`.
- `scripts/REVIEW.md` describes the outline tiers, the black-handle chip, and the source of the Dark logo.

### After the iteration 4 capture

Not captured or reviewed. The run stopped here at the user's request.

| Fix | Comment it addresses |
|---|---|
| The drawn hourglass and close icons have an explicit size (12x13 and 10x10 px), in the SVG and in CSS. The site's `<img>` tags have no width or height, so the SVG rendered at the default 300x150 size. | B-1 `home-dark-scrolled.png`: "a huge light-blue hourglass icon appears in the sidebar." B-3 `groups-dark-scrolled.png`: "Giant bright light-blue hourglass icon is a large glaring patch off-palette." |
