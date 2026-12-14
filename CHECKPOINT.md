# CHECKPOINT

- Aktif GOAL: GOAL.md
- Aktif milestone: M01 (paralel: M02 platform)
- Aktif sprint: M01-S01
- Aktif görev: M01-T03 resmi ders çizelgesi ve programlar (araştırma) + M02-T01 PWA/monorepo
- Son başarılı testler: `ga validate games/circuits` 8/8 PASS; plain starter 8/8 PASS (2026-12-14)
- Son commit: bkz. `git log -1`
- Kesin nokta: upstream incelendi ve sabitlendi; mimari karar: oyunlar GA plain paketi + PWA kabuğu iframe köprüsü.
- Sıradaki yürütülebilir görev: M01-T03 (MEB TYMM 6. sınıf program kaynak manifesti), M02-T01 (monorepo + PWA build).
- Yeniden başlatma: `bash scripts/fetch-upstream.sh` → `vendor/game-anything`; `npx playwright install chromium` gerekirse.
