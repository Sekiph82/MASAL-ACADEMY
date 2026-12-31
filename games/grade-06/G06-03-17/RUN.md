# Baş Editör (G06-03-17)
Kazanım: T.Y.6.18 (yazım), destek T.Y.6.15. 20 iş; plan `design/LEVEL_PLAN.md`, kalan 160 iş `design/KALAN_LEVELLER.md`, tasarım `design/GDD.md`, kaynak `design/KAYNAK.md`.

- `game/content.js` işler ve cümleler · `game/rules.js` saf kurallar · `game/views.js` sahneler · `game/main.js` çerçeve, ses, köprü, dokunuş.

Doğrulama (kök dizinden): `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-03-17.test.ts`, `npm run precheck -- G06-03-17`, `node scripts/verify-games.mjs G06-03-17`, `node games/grade-06/G06-03-17/qa/smoke.mjs <1400x876|1280x560>` (tarayıcı sırasıyla; tümü birkaç dakika).

Bilinen eksikler: MEB soruları yok; tablette elle deneme, öğrenci/öğretmen denemesi yapılmadı; sesler dinlenmedi.
