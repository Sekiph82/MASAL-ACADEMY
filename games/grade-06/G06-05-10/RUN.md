# Coğrafya Kâşifi (G06-05-10)

Ders: Sosyal Bilgiler. Konu: yeryüzü şekilleri ve yaşam (SB.6.2.2). Durum: ilk oynanabilir dilim (4 bölüm, 11 istek).

- Aç: `ga serve` veya herhangi bir yerel sunucu, `game/index.html`. `?seed=1` sabit istekler, `?q=light` hafif görüntü.
- Arazi: `game/land.js` (saf yükselti işlevi). Değişirse `node tools/bake-land.mjs`.
- Motor parçaları: `node tools/extract-aerie.mjs <aerie index.html>`.
- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-05-10.test.ts`
- Ön denetim: `npm run precheck -- G06-05-10`
- Game-Anything: `node scripts/verify-games.mjs G06-05-10`
- Tablet E2E: `npx playwright test tests/e2e/games/G06-05-10.spec.ts` (derleme ister); derlemesiz: `npx playwright test -c games/grade-06/G06-05-10/tools/e2e.config.mjs`
- Görüntü: `node tools/shots.mjs <klasör> 1400 876 "shot:1;good;wait:3;shot:2"`

İş bölümlerinin (5–12) tarayıcı denemesi ve sızıntı ölçümü:
`node tools/jobs-smoke.mjs <klasör> 1280 560 [ilk] [son]` · `node tools/jobs-smoke.mjs <klasör> 1280 560 leak`
