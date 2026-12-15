# CHECKPOINT

- Aktif GOAL: GOAL.md (çoklu ajan, 2026-12-15)
- Çalışma alanı: Claude `claude/development` @ MASAL-ACADEMY; Codex `codex/games` @ MASAL-ACADEMY-CODEX; entegrasyon `main`
- Aktif görev: MA-T01 çoklu ajan kurulumu (sözleşmeler yayımlanıyor) → sonra MA-T03 oyun iskelesi, M04-T02 Fen pilotu (G06-02-04 Kuvvet Arenası)
- Son başarılı testler (2026-12-15): vitest ortak + G06-01-07; Playwright 56/56 (2026-12-14); ga validate G06-01-07 7 PASS
- Son commit: bkz. `git log -1`
- Kesin nokta: Pizza (G06-01-07) Codex'e ait; birim 1–4 referans uygulama olarak main'de.
- Yeniden başlatma: `git worktree list`; `bash scripts/fetch-upstream.sh`; `npm ci`; `npx playwright install chromium`; `npm run build`; `npx vitest run`; `npx playwright test`; `node scripts/verify-games.mjs`.
- Codex kontrolü: `git fetch origin && git log --oneline main..origin/codex/games`.
