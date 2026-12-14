# Bitcoin Atlas and Bitbound

[Play Bitbound](https://raamzeez.github.io/bitcoin-3d-explainer/game.html) · [Explore the 3D atlas](https://raamzeez.github.io/bitcoin-3d-explainer/)

## Bitbound · Beacon Isle

Open [game.html](game.html) in a WebGL 2 browser. Walk into the golden envelope to send $30 from Alice to Bob. Watch the coin stacks change and the bridge rise. Cross it to change a letter at Fingerprint Falls, or turn off the trail and explore the coast. Four lamps on the lighthouse correspond to edits, authorization, value and ordering. They light up at Fingerprint Falls, Key Observatory, Coin Orchard and Fork Ridge.

The island has fourteen landmarks, five sky trails and a timed water course. The chapter numbers follow *Bitcoin and Blockchain*. The game illustrates selected examples through motion and changes in the scenery. The optional field guide includes notes on pages 3–31 and 86 worked examples. No dialogue or quizzes interrupt play. Music begins on the first keypress or tap.

- Use WASD or the arrow keys to run. Tap Space to jump, hold it to hover and release it to glide down. Shift dashes and spins gears. Touching land or water recharges the jets.
- Run onto water to unfold a board. Enter a rising column of turquoise rings for a lift. At the top, ride the sky trail and steer sideways to catch stars. Dash to leave the trail or hold hover during ascent to fly freely.
- Drag or hold Q/E to turn the camera. R faces north. On a touchscreen use the joystick, swipe to look, hold ↑ for flight and tap » to dash.
- The compass shows orange points for nearby interactions and turquoise ones for updrafts. Press M or select the compass for fast travel. F opens the field guide. Escape pauses and offers a replay of the current area.
- The browser saves completed landmarks, stars and audio preferences locally. With WebGL 2 unavailable, the field guide remains readable.

The demonstrations use ephemeral Schnorr keys, SHA-256, a sample 80-byte header, an easy proof puzzle and integer satoshi accounting. The 64 tiles at the falls encode the 64 hexadecimal digits of a SHA-256 digest. The proof puzzle uses a short text input and a prefix target for teaching. No wallet, network connection or real funds are required.

## 3D atlas

Open [index.html](index.html) directly in a browser. Both pages work offline. Keep them together to switch between experiences. The page includes the models, the rendering library, the font, and the lesson data. It makes no network requests and uses no real funds.

Select a labeled model or start the guided tour. Drag to orbit, pinch or scroll to zoom, and use the reset button to restore the camera. Left and right arrow keys change chapters. Escape closes a dialog, exits the expanded scene or returns to the overview.

The central coin represents the topic. Bitcoin has no central server. The map connects concepts, and the individual lessons follow one example payment. “Learn more” includes the corresponding pages from both supplied December 2026 texts. The PDFs are not embedded.

## Development

Use Node 22 or newer and npm. The tests and poster generator use a locally installed Google Chrome.

- Run `npm ci` and `npm run build` to rebuild both standalone pages.
- Run `npm test` to exercise the tour, experiments, keyboard navigation, glossary, sources and camera controls offline at desktop and mobile viewport sizes. Game checks cover hover physics, sky trails, the water race, all fourteen milestones, offline touch and keyboard controls, music, worked examples, saved progress and the WebGL-free guide.
- After changing models or camera framing, run `node capture.mjs` on a fresh build, then `npm run build` again. This refreshes the bundled still views for browsers without WebGL2.

The lesson copy and page references are in `src/lessons.js`. Three.js models are in `src/models.js`, the camera and network in `src/world.js`, and the individual lesson scenes in `src/diagrams.js`. The mining example computes double SHA-256 on a short message and nonce with a deliberately easy target. Other experiments use illustrative state changes.

The game source is in `src/game/`. The public GitHub Pages deployment uses the `gh-pages` branch of this repository with only `index.html`, `game.html` and `.nojekyll`.
