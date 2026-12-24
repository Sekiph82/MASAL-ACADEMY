# CHECKPOINT

- Aktif GOAL: GOAL.md (tek geliştirici)
- Çalışma alanı: MASAL-ACADEMY; oyun adına göre branch, entegrasyon main.
- Aktif görev: KA-M1..M6 Kuvvet Arenası ERA Academy yeniden geliştirme (branch `kuvvet-arenasi`; hedef docs/goals/KUVVET_ARENASI_ERA.md). Önceki v9 taslağı yedek: yerel/yedekler/2026-12-15-kuvvet-v9-uncommitted + git stash.
- Son başarılı testler (2026-12-15): vitest ortak + G06-01-07; Playwright 56/56 (2026-12-14); ga validate G06-01-07 7 PASS
- Son commit: bkz. `git log -1`
- Pizza (G06-01-07) Claude'a devredildi; önceki uygulama ve yeni 200 görev korunmalı.
- Yeniden başlatma: `git worktree list`; `bash scripts/fetch-upstream.sh`; `npm ci`; `npx playwright install chromium`; `npm run build`; `npx vitest run`; `npx playwright test`; `node scripts/verify-games.mjs`.

## 2026-12-24 kota kesintisi: kalınan yer
- G06-04-12: canavar yeri, yok oluş, son dalgada yolcu değişimi, tabela sızıntısı düzeltildi; birim 21/21. Son dalga yazısı kısaltıldı, ekranı yeniden bakılacak. Yok oluş animasyonu yük altında yalnız ilk karede görüldü.
- G06-02-13: açıölçer cevaptan önce açık; birim 19/19, ekranlar bakıldı; `qa/smoke.mjs` sonucu bekleniyor.
- G06-02-01: metinler ve akış sadeleşti (seç, ölç, cevapla; "Kanıt bağla" kalktı), ışık saati gerçek süreye göre; birim 11/11, yalnız ilk ekran bakıldı; `qa/smoke.mjs` ve öteki ekranlar bekliyor.
- `apps/academy/vite.config.ts`: oyun listesi önce ağdan gelir. Derleme ve yayın yapılmadı.
- Yayın: `node yerel/yedekler/yayin.mjs`, `npm run build -w @masal/academy`, `node scripts/deploy-cloudflare.mjs`, `git push origin main`.
- codex worktree kaldırıldı; farklı dosyalar `origin/codex/games` dalında. `../MASAL-OYUNLAR` iş akışı bitince ele alınacak.
- GAMES klasörü: yalnız lisans taraması yapıldı (`yerel/yedekler/games-klasoru-lisans.txt`); hiçbir şey alınmadı.
