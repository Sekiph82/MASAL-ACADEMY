# M01-T01 / M01-T02 kanıt raporu — 2026-12-14

## M01-T01 Git ve dizin denetimi
- Başlangıç: `C:\Users\sekip\Desktop\MASAL-ACADEMY` git deposu değildi (`fatal: not a git repository`). 49 dosya: v8 paket belgeleri + zip.
- Remote: `gh repo view Sekiph82/MASAL-ACADEMY` → boş depo (defaultBranch yok, diskUsage 0), **public**. `gh auth status` → Sekiph82 oturumu açık, https.
- İşlem: `git init -b main`, `.gitignore` (node_modules, .env, öğrenci verisi kalıpları, vendor/game-anything), ilk commit `2c299cc`, `git push -u origin main` → `* [new branch] main -> main`.
- Risk notu: depo public. Öğrenci verisi, gizli anahtar, izinsiz MEB PDF/görseli asla commit edilmez (CLAUDE.md §5, CURRICULUM.md). Public durum sahibin kararıdır; değiştirilmedi.
- Araçlar: Node v24.22.3, npm 11.19.1, Python 3.12.10, gh CLI.

## M01-T02 Game-Anything upstream incelemesi
- `git clone https://github.com/HKUDS/Game-Anything vendor/game-anything` → HEAD `6f511d44e692e95e66f89361a54db726387dbc5b` (2026-12-14 21:39 +0800).
- Lisans: MIT, "Copyright (c) 2026 Game-Anything contributors"; THIRD_PARTY_NOTICES.md mevcut.
- Kurulum: `npm ci` → 28 paket (esbuild postinstall npm allowScripts ile beklemede; şimdilik gerekmedi). `npx playwright install chromium` → headless shell v1255.
- `node harness/cli/ga.mjs doctor` → Headless runtime PASS, Browser PASS. (Skill/host girdileri FAIL: workspace installer çalıştırılmadı; gerekmiyor.)
- Smoke 1: `ga validate games/circuits` → launch, render, input (touch), determinism (5 oyun/88 aksiyon), restart, readability, onboarding, world: 8/8 PASS.
- Smoke 2: `ga init <scratch>/ga-smoke --engine plain` → iskelet üretildi; `ga validate` → 8/8 PASS.
- Gerçek özellikler ve kararlar: `reports/upstream-reuse.md`.

## Mimari sonuç (ARCHITECTURE.md önerisinin pilotla doğrulanacak revizyonu)
- Öğrenci oyunları Game-Anything "plain" paket biçiminde (`ga.json` + `game/index.html` + `rules.js` + `ga-kernel.js`) yazılır; `ga validate` her oyunda yerel G2 katmanı olarak çalışır.
- Academy kabuğu (PWA) oyunları iframe ile yükler; oyun ↔ kabuk köprüsü postMessage öğrenme olayları (level_started, attempt, hint_used, level_completed …) taşır; oyun öğrenci kimliğine erişmez.
- Ajan testi öğrenci öğrenmesi değildir; G5/G6 insan ve gerçek cihaz kanıtı ayrıca gerekir.
