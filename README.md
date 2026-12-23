# OwnCity — browser city builder

A single-page 3D city builder that runs entirely in the browser.
No build step, no server code: GitHub Pages serves it as static files.

## Files

| File | What it is |
|---|---|
| `index.html` | page shell, UI markup, inline PWA + settings scripts |
| `css/style.css` | the interface: light floating panels, hairline borders, soft shadows, one emerald accent. Every HUD element, menu, modal and panel lives here. |
| `js/three.min.js` | three.js r128 (vendored, so the game works offline) |
| `js/game.js` | world generation, traffic, economy, camera, UI logic |
| `js/buildings.js` | detailed building set (windows, cornices, balconies, roofs, pergolas, planted balconies, glass crowns) — includes the four newer types: Penthouse, Grand Hotel, Bazaar Market, Shopping Arcade |
| `js/visuals.js` | sky environment map, light balance, shadow tuning, softer outlines |

`js/game.js` exposes a small `window.OC` object (scene, renderer, materials,
building registry) so the two visual modules can extend it without touching
the simulation code.

## Run it

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
```

## Deploy on GitHub Pages

1. Push to `main`.
2. Repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`.
3. The game is live at `https://<user>.github.io/OwnCity/`.

`.nojekyll` is included so the `js/` and `css/` folders are served as-is.

## City styles, sound and the one-look grade (v19)

| File | What it is |
|---|---|
| `js/styles.js` | **10** country style packs — Classic Europe, India, Britain, Japan, Brazil, Metropolis, Nordic, **Marigold Bazaar**, **Sahara Grand**, **Neon Noir**. Each pack swaps the wall/roof palette, flat vs pitched roofs, glass, window frames and an **accent colour** (doors, plinths, awnings, cornice bands, pergolas), and adds the regional detail (jali parapets, chajja, timber frames, azulejo bands, rooftop tanks, awnings). Picked from the three-dot menu → **City Style**; the whole city rebuilds around the camera. |
| `tools/build-single.py` | Rebuilds `OwnCity-single.html` by inlining the CSS and every script. Run `python3 tools/build-single.py` after any change to `index.html`, `css/` or `js/`. |
| `js/sound.js` | All sound is synthesised with the Web Audio API — UI ticks, build thud, cash chime, error buzz, distant horns and birds. No audio files, so it still works offline and inside the single file. Toggle in the menu → **Sound**. |
| `js/filters.js` | One fixed cinematic grade (deeper shadows, cool haze, vignette, light grain) instead of the old preset picker. |
| `OwnCity-single.html` | The whole game inlined into one file — open it straight from disk, no server, no network. |

Weather is locked to a single summer (clear to lightly cloudy): no seasons, no rain or snow.

## Interface (v20)

The chrome is deliberately quiet so the city carries the colour:

- **Full-screen canvas** — the renderer fills the viewport; every panel floats above it.
- **Light surfaces** — white at ~90% with an 18px backdrop blur, 1px `rgba(17,24,39,.10)` borders,
  two-layer soft shadows and 12–18px radii.
- **One accent** — emerald `#0f9d76` for the selected tool, the selected city style and the live dot.
  Everything else is ink `#111827` on white.
- **No clutter** — labels are 9.5px uppercase in `#9ca3af`; the build panel groups search, category,
  facing, tools and the cost line in one column; the three-dot menu scrolls instead of spilling.
- Injected panels (`styles.js` pickers, `budget.js`, `polish.js`) were repainted to the same tokens,
  so nothing falls back to the old dark theme.
- All element ids, classes and handlers are unchanged: every game feature, building, road, vehicle
  and control works exactly as before.

## Colour and type (v21)

One palette, one accent, one typeface — defined once in `css/style.css` as `:root` tokens.

| Token | Value | Used for |
|---|---|---|
| `--bg` | `#F7F8F7` | page background behind the canvas |
| `--surface` | `#FFFFFF` | every floating panel, menu, card and modal |
| `--ink` | `#111827` | main text, headings, icons |
| `--muted` | `#6B7280` | secondary text, hints, labels |
| `--line` | `#E5E7EB` | all borders and dividers |
| `--accent` | `#10B981` | selected tabs, selected tools, primary buttons, focus rings |

- **Type**: Inter (400/500/600/700) from Google Fonts with a system fallback stack, so the
  single-file build still works offline. Headings are 700 with tight tracking; body copy is
  12–12.5px; micro-labels are 9.5px uppercase in `#9CA3AF`.
- **No gradients** — the only `linear-gradient` left is the mask that fades the category
  tabs; nothing in the UI is painted with a colour ramp.
- **Shadows are hairlines**: `0 1px 2px`, `0 1px 3px`, `0 6px 20px` at 4–7% ink.
- **Icons are one colour** — every tool and menu glyph is drawn with `currentColor`, so it is
  ink at rest and emerald when selected. The 3D city keeps its own natural palette.
