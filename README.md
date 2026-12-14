# Bitcoin Atlas and Bitbound

[Play Bitbound](https://raamzeez.github.io/bitcoin-3d-explainer/game.html) · [Explore the 3D atlas](https://raamzeez.github.io/bitcoin-3d-explainer/)

## Bitbound

Open [game.html](game.html) to guide Pip through ten sectors inside a computer. Move with the arrow keys or A and D, then jump with Space or W. A second jump in midair boosts Pip. On touchscreens use the on-screen arrows. Open the map with M and pause with Escape. Assist moves Pip to the next objective, and you can select a labeled platform directly. The browser saves completed stations and collectibles locally when storage is available.

Twenty stations and ten platform choices follow an example payment of 6,000 sats. The optional six-part operator trial in the world map applies the lessons to another payment. The game uses local Schnorr signatures over simplified messages and double SHA-256 on sample block headers. It simulates network activity and uses an easy mining target. No wallet or funds are needed.

## 3D atlas

Open [index.html](index.html) directly in a browser. Both pages work offline. Keep them together to switch between experiences. The page includes the models, the rendering library, the font, and the lesson data. It makes no network requests and uses no real funds.

Select a labeled model or start the guided tour. Drag to orbit, pinch or scroll to zoom, and use the reset button to restore the camera. Left and right arrow keys change chapters. Escape closes a dialog, exits the expanded scene or returns to the overview.

The central coin represents the topic. Bitcoin has no central server. The map connects concepts, and the individual lessons follow one example payment. “Learn more” includes the corresponding pages from both supplied December 2026 texts. The PDFs are not embedded.

## Development

Use Node 22 or newer and npm. The tests and poster generator use a locally installed Google Chrome.

- Run `npm ci` and `npm run build` to rebuild both standalone pages.
- Run `npm test` to exercise the tour, experiments, keyboard navigation, glossary, sources and camera controls offline at desktop and mobile viewport sizes. Game checks cover the required jumps, both rendering paths, every station, the ten answer platforms, progress restoration and the operator trial.
- After changing models or camera framing, run `node capture.mjs` on a fresh build, then `npm run build` again. This refreshes the bundled still views for browsers without WebGL2.

The lesson copy and page references are in `src/lessons.js`. Three.js models are in `src/models.js`, the camera and network in `src/world.js`, and the individual lesson scenes in `src/diagrams.js`. The mining example computes double SHA-256 on a short message and nonce with a deliberately easy target. Other experiments use illustrative state changes.

The game source is in `src/game/`. The public GitHub Pages deployment uses the `gh-pages` branch of this repository with only `index.html`, `game.html` and `.nojekyll`.
