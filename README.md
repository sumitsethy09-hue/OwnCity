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
| `js/buildings.js` | detailed building set (windows, cornices, balconies, roofs) |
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
