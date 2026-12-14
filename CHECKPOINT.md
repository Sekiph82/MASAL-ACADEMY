# CHECKPOINT

- Aktif GOAL: GOAL.md
- Aktif milestone: M04 (pilot), paralel M01-T04
- Aktif görev: M04-T01 Pizza pilotu — birim 1–4 tamam ve testli; sıradaki birim 5 (karışık sayı / 1'i aşan toplam) ve çıkarma
- Son başarılı testler (2026-12-14): vitest 53/53; Playwright 56/56; ga validate 7 PASS; typecheck 0 hata; build OK
- Son commit: bkz. `git log -1`
- Kesin nokta: oyun GA plain paketi + PWA kabuğu iframe köprüsü; GA akış katmanı kapalı (`data-ga-flow="off"`), başlat/duraklat kabukta.
- Sıradaki yürütülebilir görevler: M04-T01 birim 5+; M03-T01 özgün soru bankası (pizza kazanımları); M03-T05 ebeveyn raporu; M04-T02 fen pilotu.
- Yeniden başlatma: `bash scripts/fetch-upstream.sh`; `npx playwright install chromium`; `npm ci`; `npm run build`; `npx vitest run`; `npx playwright test`; `node scripts/verify-games.mjs`.
