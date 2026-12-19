---
name: masal-game-pipeline
description: MASAL Academy'de bir oyunu baştan sona üreten ana komut - /masal-game <GAME_ID> veya /masal-game next. İçerik hattı (seviye planı), tasarım (masal-fun-design), görseller (masal-art-bible + Codex ImageGen), 3D yapım (masal-game-builder + masal-3d-kit), otomatik test (masal-playtest) ve bağımsız inceleme (masal-fun-review) adımlarını sırayla yürütür, tasks.md ve reports/status.md'yi günceller, commit atar.
---

# masal-game-pipeline (TASLAK v0.2 — ScrubBots v0.1'den, MASAL oturumunda gözden geçirildi 2026-12-19)

Bu oturum orkestratördür: işi alt skill'lere ve taze ajanlara dağıtır, kanıtı toplar, durumu tutar. Tek görev kaynağı `tasks.md` (`todo, in_progress, done, blocked, owner approval`). Kota/oturum kesintisinde checkpoint `reports/status.md`'ye yazılır.

## Komutlar
- `/masal-game <GAME_ID>` · `/masal-game next` · `/masal-game resume <GAME_ID>`

## Akış
| # | Adım | Skill / ajan | Kapı |
|---|---|---|---|
| 0 | Hazırlık: sahiplik, git durumu (dal değiştirme yok, değişiklikleri koru), belgeler | — | `GAME_OWNERSHIP.json` sahibi bu ajan |
| 1 | İçerik hattı: kazanım defteri → SPEC + validate.py + build.py (şartname ajanı) → 3 paralel parça ajanı (A/B/C) → tüm parçalar birlikte validate → elle örnek/olgu/tekrar konu kontrolü → build (tasks.json, LEVELS.md, LEVEL_LISTESI.md, 15 meb_slot) → commit/push → LEVEL_LISTESI sahibe | `docs/LEVEL_PLAN_STANDARD.md`; örnekler `content/v9/turkish/*` | validate 0 hata/0 uyarı; sınavda tek savunulabilir cevap; parçalar arası konu tekrarı yok; **content-qa kapısı** (masal-content-qa): `validate-all` + `ledger` + `exam-scan` (uzunluk ipucu ≤ %45) + yeni parçalar için `check-new` = 0 engel; `teacher` listesi sahibe |
| 2 | GDD + FUN_CHECKLIST | masal-fun-design | gerekçesiz "hayır" yok |
| 3 | ART_BRIEF + görsel üretim | masal-art-bible → codex-imagegen (yalnız sahibin bilgisayarında) | QC + sha256 + PROVENANCE + ekran görüntüsü/zoom |
| 4 | Yapım: rules → 2D oynanabilir → 3D | masal-game-builder + masal-3d-kit (Three.js, upstream starter) | vitest + ga validate |
| 5 | Otomatik test ve kanıt | masal-playtest | E2E tablet profilleri yeşil, kanıt dosyası |
| 6 | Bağımsız inceleme | masal-fun-review (taze ajan) | G6 ≥90 ve her ölçüt ≥4 → yoksa 4'e dön (en fazla 3 tur) |
| 7 | Kapanış | — | `status: testing`; tasks.md + reports/status.md; küçük commit + push (`kuvvet-arenasi` veya yetkili dal); dağıtım `npm run sync:games; npm run build && node scripts/deploy-cloudflare.mjs` yalnız doğrulanmış aşamada; ardından canlı öğrenci oyun sayfası (giris/ogrenci-oyunlar.html, catalog.json) kontrol edilir — yeni kart görünür, bitmemiş oyun oynanabilir listelenmez (sahip isteği 2026-12-19) |

1. adım içerik hattını değiştirmez, çağırır. İçerik bitmeden 2. adımın kapısı geçilmez; GDD taslağı içerikle paralel başlayabilir.

Görsel üretim bulutta yapılamaz: 3. adım `blocked (yerel üretim bekliyor)`; yapım kodla çizilen low-poly + onaylı varlıklarla sürer, placeholder yayınlanmaz.

## Paralellik
Bağımsız oyunlar ayrı ajanlarla paralel; her ajan yalnız kendi `games/grade-06/<ID>/**`, `content/v9/<ders>/<oyun>/**` ve test dosyalarını yazar. Ortak dosya (`OUTCOME_LEDGER`, docs, templates, scripts) değişikliği orkestratörde veya `reports/requests/` ile. Yeni işler mevcut görev sürerken alt ajana verilir.

## Asla
- `released` vermez (yalnız G6+G7, gerçek SM-X810, gerçek kullanıcı kayıtlarıyla).
- Ajan testini öğrenci öğrenmesi, emülasyonu cihaz kabulü, CLAUDE_PEER_REVIEW'u insan incelemesi diye sunmaz.
- Özgün soruyu MEB sorusu diye etiketlemez; MEB yuvaları izinli kaynak olmadan doldurulmaz.
- Ücretli servis, GitHub Actions, kişisel veri, ağ isteği yapan oyun yok. Destructive git, force push yok.

## Pilot sırası
1. Kuvvet Arenası (G06-02-04) — mevcut içerik ve rules üzerinde 3D görünüm; sahip onaylı 3D pilot (2026-12-19); 2D eski görünüm, yalnız teknik yedek.
2. Kanıt Avcısı (G06-03-11) — seviye planı hazır (`content/v9/turkish/evidence-hunter/`), `dig-evidence` şablonu.
İki pilot G6'yı geçmeden seri üretim yok (GAME_QUALITY).
