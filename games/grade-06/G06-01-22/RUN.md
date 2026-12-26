# Takım Menajeri (G06-01-22)

Ders: Matematik, MAT.6.5.1 ve MAT.6.5.2. Durum: 10 bölüm, 44 görev (planlanan 22 bölüm, 165 özgün + 15 MEB; MEB 0); L05–L10 için G6/G7 incelemesi yapılmadı. L11 “Eksik seri” zorunlu kapsam dışı (doğrulanacak).

- Çalıştır: `node vendor/game-anything/harness/cli/ga.mjs serve games/grade-06/G06-01-22` (ya da `game/index.html` statik sunucuda). `?seed=1&mute` denemeye yardım eder.
- Testler: `npx vitest run tests/unit/games/G06-01-22.test.ts tests/unit/games.test.ts`, `node scripts/verify-games.mjs G06-01-22`, `npm run precheck -- G06-01-22`.
- Dokunarak oynama: `node games/grade-06/G06-01-22/qa/touch.mjs` (1400×876 ve 1280×560; ekranlar `qa/shots/`).
- L05 dokunarak (yanlış yollar dâhil): `node games/grade-06/G06-01-22/qa/l05.mjs` (ekranlar `qa/shots/l05/`); botlar (yalnız görünenle çözen, yalnız salona bakan, yalnız adı okuyan, hep aynı düğme, yanlışların ortak yanı, yalnız derdi okuyan, rastgele): `node games/grade-06/G06-01-22/qa/l05-recipes.cjs`.
- L05 yerleşimi (su şişesi: her sahip × sargılı komşu; her atış yerinde 3 ve 4 oyuncu; iki boy): `node games/grade-06/G06-01-22/qa/l05-layout.mjs` (ekranlar `qa/shots/l05-layout/`).
- Kör kestirme ölçümü: `BLIND=1 npx vitest run tests/unit/games/G06-01-22.test.ts -t "kör kurallar doğruyu"`.
- Upstream: `upstream/manifest.json` (Mint Hoops, MIT). Görseller: `art/`.
