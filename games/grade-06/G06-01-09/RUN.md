# Süpermarket (G06-01-09)

- Aç: `game/index.html` bir HTTP sunucusundan. `?seed=4&mute` sabit tohum ve sessiz; `&low` hafif görüntü; `&fast` hareketsiz.
- Görselleri kes ve manifesti yaz: `python art/cut.py` (`game/sahne.js` değişince de çalıştır: sha256 manifesttedir).
- Test: `npx vitest run tests/unit/games/G06-01-09.test.ts`, `npm run precheck -- G06-01-09`, `node scripts/verify-games.mjs G06-01-09`, `node games/grade-06/G06-01-09/qa/oyna.mjs <klasör>`.
- Motor: Phaser 4.3.0 (MIT), `game/assets/engine/`, yerel. Kurallar `rules.js` (Phaser’sız), görünüm `sahne.js`.
