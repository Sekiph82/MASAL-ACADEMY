# Kelime Fabrikası (G06-03-16)
Kazanım: DYS.DO.6.1, 6.3, 6.5 (bu dilim: bir bölümü). Tasarım: `design/GDD.md`, `design/LEVEL_PLAN.md`.

- `game/content.js` kelimeler · `game/rules.js` saf kurallar · `game/sim.js` ip benzetimi · `game/main.js` çizim ve dokunuş.
- Kelime tablosu: `content/v9/turkish/word-factory/WORDS.md`.

Doğrulama (kök dizinden): `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-03-16.test.ts`, `npm run precheck -- G06-03-16`, `node scripts/verify-games.mjs G06-03-16`,
`node games/grade-06/G06-03-16/qa/smoke.mjs <1400x876|1280x560>` (tarayıcı sırasıyla).

Bilinen eksikler: yalnız vardiya 1 oynanır; tablette elle deneme ve öğrenci/öğretmen denemesi yapılmadı; sesler dinlenmedi.
