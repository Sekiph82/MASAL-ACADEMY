# Deyimler Ülkesi (G06-03-04)

İlk oynanabilir dilim: 5 durak, 9 sahne, 15 deyim. Düz HTML/JS, kurulum yok; `game/index.html` bir web sunucusundan açılır.
Kural: `game/rules.js`. Görünüm: `game/main.js`, `view.js`, `style.css`. Sahne verisi: `tools/scenes.mjs`.

- Veriyi yeniden üret: `node tools/build-content.mjs`, `node tools/meta.mjs`
- Resimleri kes ve manifesti yaz: `python art/cut.py`
- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-03-04.test.ts`
- Ön denetim: `npm run precheck -- G06-03-04`; Game-Anything: `node scripts/verify-games.mjs G06-03-04`
- Dokunarak sürükleme denetimi: `node games/grade-06/G06-03-04/qa/drag.mjs`
- Müzik: `python audio/make_recipes.py`, `python audio/make_music.py <geçici klasör>`
- Oynayarak ekran al: `node games/grade-06/G06-03-04/qa/shots.mjs <klasör> [tohum] [w|h|p]`

Açık: öğretmen onayı, öğrenci denemesi, gerçek SM-X810 denemesi, sesleri insan kulağıyla dinleme.
