# Kuvvet Arenası (G06-02-04)

Sahip: claude. Ders: Fen Bilimleri. Konu: Kuvvet. Kapsam: IN.
İskele: `node scripts/new-game.mjs G06-02-04 --owner claude` (templates/masal-plain, Game-Anything ga init plain).

Durum: İSKELE. rules.js içindeki örnek içerik (eşit gruplar × çarpma) yer tutucudur; konuya özgü seviye, görev, hata kodu,
ipucu ve dünya çizimi yazılmadan oyun yayımlanmaz (GAME_CONTRACT.md §8).

Doğrulama:

- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-02-04.test.ts`
- Game-Anything: `node scripts/verify-games.mjs G06-02-04`
- Tablet E2E: `npx playwright test tests/e2e/games/G06-02-04.spec.ts`
