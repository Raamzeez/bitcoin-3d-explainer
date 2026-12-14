# Bitcoin Atlas

Open [index.html](index.html) directly in a browser. You can copy that one file anywhere. The page includes the models, the rendering library, the font, and the lesson data. It makes no network requests and uses no real funds.

Select a labeled model or start the guided tour. Drag to orbit, pinch or scroll to zoom, and use the reset button to restore the camera. Left and right arrow keys change chapters. Escape closes a dialog, exits the expanded scene or returns to the overview.

The central coin represents the topic. Bitcoin has no central server. The map connects concepts, and the individual lessons follow one example payment. “Learn more” includes the corresponding pages from both supplied December 2026 texts. The PDFs are not embedded.

## Development

Use Node 22 or newer and npm. The tests and poster generator use a locally installed Google Chrome.

- Run `npm ci` and `npm run build` to rebuild the standalone page.
- Run `npm test` to exercise the tour, experiments, keyboard navigation, glossary, sources and camera controls offline at desktop and mobile viewport sizes.
- After changing models or camera framing, run `node capture.mjs` on a fresh build, then `npm run build` again. This refreshes the bundled still views for browsers without WebGL2.

The lesson copy and page references are in `src/lessons.js`. Three.js models are in `src/models.js`, the camera and network in `src/world.js`, and the individual lesson scenes in `src/diagrams.js`. The mining example computes double SHA-256 on a short message and nonce with a deliberately easy target. Other experiments use illustrative state changes.
