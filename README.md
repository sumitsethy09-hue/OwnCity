# OwnCity — browser city builder

A single-page 3D city builder that runs entirely in the browser.
No build step, no server code: GitHub Pages serves it as static files.

## Files

| File | What it is |
|---|---|
| `index.html` | page shell, UI markup, inline PWA + settings scripts |
| `css/style.css` | all styling for the HUD, menus and modals |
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
