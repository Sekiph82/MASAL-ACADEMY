# Kristal Madeni (G06-01-13)

Sahip: claude. Ders: Matematik. Konu: Örüntüler (MAT.6.2.2). Durum: ilk oynanabilir dilim, `in_development`.
Motor: Phaser 4.3.0 (MIT, `game/assets/engine/`). Kurallar `game/rules.js` içinde saf; Phaser yalnız çizer (`game/view.js`).

- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-01-13.test.ts`
- Ön kontrol: `npm run precheck -- G06-01-13`
- Game-Anything: `node scripts/verify-games.mjs G06-01-13`
- Baştan sona dokunuş + ekran görüntüsü: `node games/grade-06/G06-01-13/qa/shots.mjs <çıktı klasörü>`
- Görselleri yeniden kes: `python art/cut.py` (oyun klasöründe). Sesler: `audio/recipes.json` + masal-sfx.

Adres seçenekleri: `?seed=4` (kayıtsız, belirli oyun), `?mute`, `?fast` (canlandırmasız), `?kalite=light|high`.
