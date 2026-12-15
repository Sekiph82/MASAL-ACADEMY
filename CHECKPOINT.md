# CHECKPOINT

- Aktif GOAL: GOAL.md (tek geliştirici)
- Çalışma alanı: MASAL-ACADEMY; oyun adına göre branch, entegrasyon main.
- Aktif görev: KA-M1..M6 Kuvvet Arenası ERA Academy yeniden geliştirme (branch `kuvvet-arenasi`; hedef docs/goals/KUVVET_ARENASI_ERA.md). Önceki v9 taslağı yedek: Desktop/MASAL-ACADEMY-backups/2026-12-15-kuvvet-v9-uncommitted + git stash.
- Son başarılı testler (2026-12-15): vitest ortak + G06-01-07; Playwright 56/56 (2026-12-14); ga validate G06-01-07 7 PASS
- Son commit: bkz. `git log -1`
- Pizza (G06-01-07) Claude'a devredildi; önceki uygulama ve yeni 200 görev korunmalı.
- Yeniden başlatma: `git worktree list`; `bash scripts/fetch-upstream.sh`; `npm ci`; `npx playwright install chromium`; `npm run build`; `npx vitest run`; `npx playwright test`; `node scripts/verify-games.mjs`.
