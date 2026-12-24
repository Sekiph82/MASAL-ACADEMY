# Kelime Eşleştirme (G06-03-03)

- Aç: `npm run preview` → oyun kartı ya da `game/index.html` bir HTTP sunucusundan. `?seed=4&mute` sabit tohum ve sessiz; `&low` hafif görüntü; `&fast` hareketsiz test kipi.
- Görselleri kes ve manifesti yaz: `python art/cut.py` (`game/labirent.js` değişince de çalıştır: sha256 manifesttedir).
- Test: `npx vitest run tests/unit/games/G06-03-03.test.ts`, `npm run precheck -- G06-03-03`, `node games/grade-06/G06-03-03/qa/oyna.mjs <klasör>` (gerçek dokunuşla oynar, ekran görüntüsü alır, kare süresini ölçer).
- Motor: Phaser 4.3.0 (MIT), `game/assets/engine/`, yerel. Kurallar `rules.js`, yürüyüş `labirent.js`; ikisi de Phaser'sız çalışır.
