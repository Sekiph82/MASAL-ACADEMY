# Devre Mühendisi (G06-02-21)

Çıktılar: FB.6.6.2 (G6-FEN-31), FB.6.6.3 (G6-FEN-32). Durum: tek oynanabilir bölüm (yedi iş). Tasarım: `design/GDD.md`, bölüm listesi: `design/BOLUM_PLANI.md`, kaynak oyun: `design/KAYNAK.md`.

- `game/rules.js`: saf kurallar ve direnç modeli.
- `game/main.js`: oda, lamba, tezgâh, sürükleme, ses, kayıt, MASAL köprüsü.

Doğrulama (kök dizinden):

- `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-02-21.test.ts`
- `node games/grade-06/G06-02-21/qa/bots.mjs`: tahmin botları
- `node games/grade-06/G06-02-21/qa/shots.mjs`: gerçek dokunuşla baştan sona, ekran ve yerleşim denetimi (`qa/shots`)
- `node games/grade-06/G06-02-21/qa/light.mjs`: oda, lamba ve oyuncu ışığının piksel ölçümü (bütün cins, kalınlık, boylar)
- `npm run precheck -- G06-02-21`, `node scripts/verify-games.mjs G06-02-21`
