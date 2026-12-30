# Third-party notices

This project is built with the following open-source software:

## three.js
- https://threejs.org · https://github.com/mrdoob/three.js
- License: MIT
- Copyright © 2010–2026 three.js authors

Three.js is bundled (minified) into `docs/bundle.js` by esbuild.

## Quicksand
- https://github.com/andrew-paglinawan/QuicksandFamily
- License: SIL Open Font License, Version 1.1
- Copyright 2011 The Quicksand Project Authors, with Reserved Font Name “Quicksand”.

The font files are vendored at `src/ui/fonts/` and `docs/fonts/`; the full licence text is at
`docs/fonts/OFL.txt`.

## Game-Anything kernel
- https://github.com/HKUDS/Game-Anything
- License: MIT, per `vendor/game-anything.lock.json` at commit `6f511d44e692e95e66f89361a54db726387dbc5b`.
- Upstream source: `vendor/game-anything/modes/guided/starters/browser/game/ga-kernel.js` at commit `6f511d44e692e95e66f89361a54db726387dbc5b` (MIT), SHA-256 `C9B9F990E11503585DCFC1EA2CCA52692A5373CFA6D66EB1D59A67744BFB6A45`. This game carries a small adapted copy at `source/src/ga-kernel.js`, SHA-256 `A799C103A2C4AF6C043D2703A32F1555812EF7D82B0A873943896C48EB86C090`; its only tracked delta adds a guard for keyboard events originating in text inputs so the game-flow gate does not swallow them.

## Original school-announcement voice clip
- `game/assets/audio/school-assembly-announcement.wav` is original fictional speech generated for L004/L005; the source transcript and technical metadata are recorded in `game/assets/audio/ASSET_SOURCE.md` and the paired `.dat` file.
- The generated clip has not received human audio review. It is not an MEB question or recording of a learner; release acceptance still requires human review.
