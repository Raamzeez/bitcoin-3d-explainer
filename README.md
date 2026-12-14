# Bitcoin Atlas and Bitbound

[Play Bitbound](https://raamzeez.github.io/bitcoin-3d-explainer/game.html) · [Explore the 3D atlas](https://raamzeez.github.io/bitcoin-3d-explainer/)

## Bitbound

Open [game.html](game.html) to explore 13 islands in a third-person 3D platformer. Walk to the bank and send $30 from Alice to Bob. Follow the chapter order in *Bitcoin and Blockchain* from ledgers and conflicting records to hashing, signatures, transactions, proof of work, consensus, issuance, Merkle proofs, networking, scripts, Lightning and security.

Move with WASD or the arrow keys. Drag or hold Q/E to turn the camera. R faces forward. Jump with Space and press it again in the air to boost. On touchscreens, use the joystick, swipe to look and tap the jump button. M opens the map and Escape pauses. Assist (H) takes you directly to the objective. You can jump onto an answer or select its label. Progress and collectibles are saved locally when browser storage is available.

The 26 lessons and 13 platform choices lead to an optional six-part operator trial. Signatures are real Schnorr signatures on simplified practice messages. Mining uses double SHA-256 on sample headers and an intentionally easy target. Nodes and payments are simulated. No wallet or funds are needed. The world requires WebGL 2. A lesson-only mode is available when it is disabled.

## 3D atlas

Open [index.html](index.html) directly in a browser. Both pages work offline. Keep them together to switch between experiences. The page includes the models, the rendering library, the font, and the lesson data. It makes no network requests and uses no real funds.

Select a labeled model or start the guided tour. Drag to orbit, pinch or scroll to zoom, and use the reset button to restore the camera. Left and right arrow keys change chapters. Escape closes a dialog, exits the expanded scene or returns to the overview.

The central coin represents the topic. Bitcoin has no central server. The map connects concepts, and the individual lessons follow one example payment. “Learn more” includes the corresponding pages from both supplied December 2026 texts. The PDFs are not embedded.

## Development

Use Node 22 or newer and npm. The tests and poster generator use a locally installed Google Chrome.

- Run `npm ci` and `npm run build` to rebuild both standalone pages.
- Run `npm test` to exercise the tour, experiments, keyboard navigation, glossary, sources and camera controls offline at desktop and mobile viewport sizes. Game checks cover the required jumps, both play modes, every station, both routes at all 13 junctions, progress restoration and the operator trial.
- After changing models or camera framing, run `node capture.mjs` on a fresh build, then `npm run build` again. This refreshes the bundled still views for browsers without WebGL2.

The lesson copy and page references are in `src/lessons.js`. Three.js models are in `src/models.js`, the camera and network in `src/world.js`, and the individual lesson scenes in `src/diagrams.js`. The mining example computes double SHA-256 on a short message and nonce with a deliberately easy target. Other experiments use illustrative state changes.

The game source is in `src/game/`. The public GitHub Pages deployment uses the `gh-pages` branch of this repository with only `index.html`, `game.html` and `.nojekyll`.
