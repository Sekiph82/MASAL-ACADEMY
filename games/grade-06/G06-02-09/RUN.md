# Yaşam Bahçesi (G06-02-09)

Fen Bilimleri, FB.6.3.2 ve FB.6.3.3. Liquid Bloom (Linus, MIT) dünyasının üstünde ilk oynanabilir dilim. Tasarım: `design/GDD.md`.

- `game/rules.js`: saf kurallar. `game/main.js`: arayüz. `engine/src/yasam`: bizim sahnemiz. `engine/src` geri kalanı: kaynak motor.
- Motoru yeniden derle: `node games/grade-06/G06-02-09/engine/build.mjs` (depodaki esbuild; yeni paket yok). Çıktı `game/assets/motor`.
- Adres seçenekleri: `?seed=1`, `?view=2d` (3B'siz), `?view=3d` (yazılım çiziminde de 3B), `?q=light|fine`.

Denetim:

- `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-02-09.test.ts`
- `npm run precheck -- G06-02-09`, `node scripts/verify-games.mjs G06-02-09`
- `npx playwright test tests/e2e/games/G06-02-09.spec.ts`
