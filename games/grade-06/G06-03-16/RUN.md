# Kelime Fabrikası (G06-03-16)
Kazanım: DYS.DO.6.1, 6.2, 6.3, 6.5, 6.6, KY.6.2. 5 vardiya, 20 ayrı iş. Tasarım: `design/GDD.md`, `design/LEVEL_PLAN.md`, kalanlar `design/KALAN_LEVELLER.md`, kaynak `design/KAYNAK.md`.

- `game/content.js` kelimeler · `game/rules.js` saf kurallar · `game/sim.js` ip benzetimi · `game/main.js` çizim ve dokunuş.
- Kaynak betiği: `art/kaynak.py`.

Doğrulama (kök dizinden): `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-03-16.test.ts`, `npm run precheck -- G06-03-16`, `node scripts/verify-games.mjs G06-03-16`,
`node games/grade-06/G06-03-16/qa/smoke.mjs <boyut> a <kayıt>` sonra `... b <kayıt>`, `... c <kayıt>` (tarayıcı sırasıyla).

Bilinen eksikler: MEB soruları yok; tablette elle deneme ve öğrenci/öğretmen denemesi yapılmadı; sesler dinlenmedi.
