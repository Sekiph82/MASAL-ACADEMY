# Harita Kaptanı (G06-05-08) — çalıştırma ve doğrulama

Açmak: `game/index.html` bir yerel sunucudan (dosya olarak açılmaz).
Harita verisini yeniden üretmek: `node art/bake-map.mjs <Natural Earth 5.1.2 geojson klasörü>`.

Doğrulama (depo kökünden, ağır işler sıra ile):
- `npx vitest run tests/unit/games/G06-05-08.test.ts tests/unit/games.test.ts`
- `node scripts/verify-games.mjs G06-05-08`
- `npm run precheck -- G06-05-08`

Deneme yardımcıları yalnız `window.__OLCUM__` içindedir (oyuncuya görünmez).
