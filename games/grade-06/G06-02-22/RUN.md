# Elektrik Dedektifi (G06-02-22)

Kazanım: FB.6.6.1 (G6-FEN-30). Durum: ilk oynanabilir dilim (4 bölüm). Tasarım: `design/GDD.md`, sahip kararı: `design/SAHIP_KARARI.md`.

- `game/rules.js`: saf kurallar (ölç, ayır, tak, şalter, dalga izni).
- `game/dunya.js`: WebGL2 sahne ve gerçek zamanlı dövüş; Hanamori'den uyarlandı (`game/LICENSE-hanamori-MIT.txt`).
- `game/main.js`: ekranlar, dokunma, ses, kayıt, MASAL köprüsü.

Doğrulama (kök dizinden):

- `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-02-22.test.ts`
- `node games/grade-06/G06-02-22/qa/dovus.cjs` — dövüş motorunu sahte WebGL ile çalıştırır; denge ve karanlık dalga ölçümü
- `node games/grade-06/G06-02-22/qa/shots.mjs 1400x876 gpu` — gerçek düğmelerle baştan sona oynar, ekran alır (`qa/shots`)
- `npm run precheck -- G06-02-22`, `node scripts/verify-games.mjs G06-02-22`
- `npx playwright test tests/e2e/games/G06-02-22.spec.ts`
