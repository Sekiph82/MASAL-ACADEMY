# Mini Oyun Stüdyosu (G06-07-12)

Kazanım: BTY.6.2.5-6.2.10, 6.6.2, 6.6.3 (bu dilim yalnız bir bölümü). Tasarım: `design/GDD.md`, `design/SEVIYE_PLANI.md`.

- `game/rules.js`: görevler, mini oyun benzetimi, yargı.
- `game/view.js`: mini oyun ekranı. `game/main.js`: Blockly, ses makası, film şeridi.
- `game/vendor/`: Blockly (Apache-2.0), bkz. `game/vendor/NOTICE.txt`.

Doğrulama (kök dizinden):

- `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-07-12.test.ts`
- `node games/grade-06/G06-07-12/qa/smoke.mjs <1400x876|1280x560> <1..8>` (parça = oynanış sırasındaki bölüm; her parça ayrı sıra hakkı) ve `node games/grade-06/G06-07-12/qa/tap-race.mjs` (tarayıcı sırasıyla)
- `npm run precheck -- G06-07-12`, `node scripts/verify-games.mjs G06-07-12`

Bilinen eksikler: tablette elle deneme ve öğrenci/öğretmen denemesi yapılmadı. Ön kontrolün 1–4, 9 ve 11. maddeleri uyarı verir (sayısal girdi/pay-payda denetimi bu oyuna uymaz; sınav bölümü yok).
