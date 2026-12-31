# Spor Hakemi (G06-10-01)
Durum: 20 farklı oynanabilir görev (T01–T20), yedi seviye. Tasarım: design/GDD.md; plan: design/LEVEL_PLAN.md ve design/KALAN_LEVELLER.md (T021–T180, yapılmadı; 20 MEB yeri boş).
- `game/rules.js` kurallar (T1–T4 ve ortak adım motoru) · `game/tasks.js` T05–T20 verisi (`masal.json` rulesDeps) · `game/scenes.js` T05–T20 sahneleri · `game/world.js` 3D saha, T1–T4 · `game/main.js` arayüz, ses, kayıt, köprü.
- Test: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-10-01.test.ts`
- Oynatıp kare alma: `bash <sira.sh> browser node games/grade-06/G06-10-01/qa/shots.mjs 1400x876` (ve 1280x560)
- `bash <sira.sh> browser node games/grade-06/G06-10-01/qa/memory.mjs` (üç maç boyunca geometri sayısı düz mü)
- `npm run precheck -- G06-10-01`, `node scripts/verify-games.mjs G06-10-01`

## ERA grafik standardı
- Kullanılan: `era-graphics.js` configureRenderer ve configureDirectionalShadow (HIGH profili); su birikintisinde clearcoat.
- N/A: bloom, planar yansıma, hacimsel ışık, hareket bulanıklığı (gündüz okul sahası; pozisyonu okumayı zorlaştırır).
- Ölçüm yalnız başsız tarayıcıda (ortalama 17–22 ms, p95 33 ms; yaklaşık 310 çizim, 208 bin üçgen). Tablet cihazında ölçülmedi.
- Önce/sonra karşılaştırması yok: yeni oyun.
