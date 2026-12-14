# Bitcoin Atlas and Bitbound

[Play Bitbound](https://raamzeez.github.io/bitcoin-3d-explainer/game.html) · [Explore the 3D atlas](https://raamzeez.github.io/bitcoin-3d-explainer/)

## Bitbound · The Lost Beacon

Open [game.html](game.html) and guide Pip and Luma through a continuous 3D world. Run onto the bank switch to transfer $30 from Alice to Bob. When the four computers disagree, bring the Beacon back online by learning how Bitcoin detects edits, checks authorization, tracks value and orders valid history.

The 86 encounters follow *Bitcoin and Blockchain* pages 3–29 and the programming labs on pages 30–31. Animated signs show the result of each landing. Land on a labeled branch to make a choice. On wide islands, jump to the side platforms to collect their pieces. Extra gold stars reward optional jumps. The original score starts on the first movement or tap. The music button mutes it.

- WASD or arrow keys move. Space jumps. Press Space again near the top for a boost.
- Drag or hold Q/E to rotate. R resets the camera. On touchscreens use the joystick, swipe to look, and tap the arrow to jump.
- F or tapping Luma toggles the current page’s field notes. M opens the journey map. Escape pauses.
- H assists with a crossing. At a decision it moves Pip to the takeoff ledge. Land on your answer. The pause menu also offers Assist.
- Local storage saves progress and stars. Without WebGL 2 the story runs in lesson-only mode.

The educational simulations use ephemeral Schnorr keys, SHA-256, a sample 80-byte header, an easy proof puzzle and integer satoshi accounting. Toy serialization and example keys are for learning only. No wallet, network connection or real funds are required.

## 3D atlas

Open [index.html](index.html) directly in a browser. Both pages work offline. Keep them together to switch between experiences. The page includes the models, the rendering library, the font, and the lesson data. It makes no network requests and uses no real funds.

Select a labeled model or start the guided tour. Drag to orbit, pinch or scroll to zoom, and use the reset button to restore the camera. Left and right arrow keys change chapters. Escape closes a dialog, exits the expanded scene or returns to the overview.

The central coin represents the topic. Bitcoin has no central server. The map connects concepts, and the individual lessons follow one example payment. “Learn more” includes the corresponding pages from both supplied December 2026 texts. The PDFs are not embedded.

## Development

Use Node 22 or newer and npm. The tests and poster generator use a locally installed Google Chrome.

- Run `npm ci` and `npm run build` to rebuild both standalone pages.
- Run `npm test` to exercise the tour, experiments, keyboard navigation, glossary, sources and camera controls offline at desktop and mobile viewport sizes. Game checks cover jump trajectories, side islands, audio output and muting, page travel, the textbook exercises, wrong turns, progress restoration and the WebGL-free route.
- After changing models or camera framing, run `node capture.mjs` on a fresh build, then `npm run build` again. This refreshes the bundled still views for browsers without WebGL2.

The lesson copy and page references are in `src/lessons.js`. Three.js models are in `src/models.js`, the camera and network in `src/world.js`, and the individual lesson scenes in `src/diagrams.js`. The mining example computes double SHA-256 on a short message and nonce with a deliberately easy target. Other experiments use illustrative state changes.

The game source is in `src/game/`. The public GitHub Pages deployment uses the `gh-pages` branch of this repository with only `index.html`, `game.html` and `.nojekyll`.
