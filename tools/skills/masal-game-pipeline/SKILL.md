---
name: masal-game-pipeline
description: MASAL Academy'de bir oyunu baştan sona üreten ana komut - /masal-game <GAME_ID> veya /masal-game next. İçerik hattı (seviye planı), tasarım (masal-fun-design), görseller (masal-art-bible + Codex ImageGen), 3D yapım (masal-game-builder + masal-3d-kit), otomatik test (masal-playtest) ve bağımsız inceleme (masal-fun-review) adımlarını sırayla yürütür, tasks.md ve reports/status.md'yi günceller, commit atar.
---

# masal-game-pipeline (TASLAK v0.2 — ScrubBots v0.1'den, MASAL oturumunda gözden geçirildi 2026-12-19)

Bu oturum orkestratördür: işi alt skill'lere ve taze ajanlara dağıtır, kanıtı toplar, durumu tutar. Tek görev kaynağı `tasks.md` (`todo, in_progress, done, blocked, owner approval`). Kota/oturum kesintisinde checkpoint `reports/status.md`'ye yazılır.

## Komutlar
- `/masal-game <GAME_ID>` · `/masal-game next` · `/masal-game resume <GAME_ID>`

## Akış (v0.3 — sahip onayı 2026-12-19: "çözüm önerilerinin hepsini okeyliyorum… gerçekten güzel oyunlar çıksın")
Sıra değişti: **önce oyun, sonra içerik; erken inceleme; ortak 3D şablon; tek seferde bir oyun.** Görünüm türü oyuna göre: `docs/GAME_VIEW_MODES.md` (3D / 2.5D / 2D; karar 2026-12-19). 3D oyunlar gerçek 3D (masal-3d-kit §8); 2.5D sabit eğik/izometrik; 2D cilalı ve animasyonlu. Hepsinde dünya eylemi ve aynı kalite çıtası. Düz şık yalnız bağımsız sınavda.

| # | Adım | Skill / ajan | Kapı |
|---|---|---|---|
| 0 | Hazırlık: sahiplik, git durumu (dal değiştirme yok), kapsam (resmî PDF, sayfa no), başka oyunla çakışma | — | kazanım doğrulandı |
| 1 | GDD + FUN_CHECKLIST: dünya, karakter, her etkileşimin 3D eylemi, hata→dünya tepkisi | masal-fun-design | gerekçesiz "hayır" yok |
| 2 | **3D dilim:** ortak şablondan (`templates/masal-3d-game`, Şehir Mimarı'ndan çıkarılır) tek seviye, 5–6 özgün görev, CC0 modeller, görseller | masal-game-builder + masal-3d-kit + masal-art-bible | ön kontrol (`scripts/precheck-game.mjs`) temiz |
| 3 | **Erken inceleme** (taze ajan, dilim üzerinde) | masal-fun-review | **≥70 ve eğlence/sanat ≥3** → yoksa 1–2'ye dön; içerik yazılmaz |
| 4 | İçerik hattı, **dünya eylemi biçiminde**: SPEC + validate.py (act/obj/does zorunlu, kâğıt kart yasak) + build; parçalar sırayla ya da tek ajan; content-qa kapısı (validate-all, ledger, exam-scan ≤%45 iki yön, check-new = 0) → LEVEL_LISTESI sahibe | `docs/LEVEL_PLAN_STANDARD.md`, masal-content-qa | validate 0/0 |
| 5 | Tam yapım: bütün etkileşimler 3D; aşamalı commit (kota kesintisine karşı) | masal-game-builder + masal-3d-kit | vitest + verify-games + **ön kontrol temiz** |
| 6 | Test: geliştirmede yalnız 2 profil (sm-x810-landscape, 1280×560); 9 profil yalnız sonda, tek iş parçacığı | masal-playtest | E2E yeşil, kanıt dosyası, ekran görüntüsü + zoom elle bakıldı |
| 7 | Son inceleme | masal-fun-review | G6 ≥80 ve her ölçüt ≥3, kritik hata (yanlış bilgi, cevap sızıntısı) yok → yoksa 5'e dön (sahip 2026-12-20) |
| 8 | Kapanış | — | `status: testing`; tasks.md + status.md; commit + push; dağıtım (`npm run sync:games; npm run build && node scripts/deploy-cloudflare.mjs`; yarım kod varsa son çalışan commit dağıtılır) → canlı öğrenci sayfası kontrolü |

**Ön kontrol** (`scripts/precheck-game.mjs <ID>`), incelemelerde tekrar eden ret nedenlerini incelemeden önce yakalar: hatalı çözülen seviye ✓ sayılmaz; ustalık = hatasız bağımsız + farklı ikinci görev; tekrar ölçüm farklı görevle; kilitlenen yanlış ara cevap yok; eşdeğer cevaplar kabul (8/8 = 1/1); uzunluk ipucu; dokunma hedefi ≥48 px; 1280×560 ve SM-X810'da taşma/örtüşme yok; can/kayıp/zorlayıcı ödül yok; ses kapatma; 3D gerçekten eğik kamera + glTF model (ilkel şekil sahnenin ana nesnesi olamaz).

**Ortak şablon:** düzeltme şablonda yapılır, oyunlara yayılır; oyun kodu şablondan ayrışmaz.

## Paralellik
Bağımsız oyunlar ayrı ajanlarla paralel; her ajan yalnız kendi `games/grade-06/<ID>/**`, `content/v9/<ders>/<oyun>/**` ve test dosyalarını yazar. Ortak dosya (`OUTCOME_LEDGER`, docs, templates, scripts) değişikliği orkestratörde veya `reports/requests/` ile. Yeni işler mevcut görev sürerken alt ajana verilir.

## Asla
- `released` vermez (yalnız G6+G7, gerçek SM-X810, gerçek kullanıcı kayıtlarıyla).
- Ajan testini öğrenci öğrenmesi, emülasyonu cihaz kabulü, CLAUDE_PEER_REVIEW'u insan incelemesi diye sunmaz.
- Özgün soruyu MEB sorusu diye etiketlemez; MEB yuvaları izinli kaynak olmadan doldurulmaz.
- Ücretli servis, GitHub Actions, kişisel veri, ağ isteği yapan oyun yok. Destructive git, force push yok.

## Pilot sırası (2026-12-19 güncel)
1. Şehir Mimarı (G06-01-17) — gerçek 3D yöntemin ilk oyunu; ortak şablon bundan çıkarılır.
2. Deyimler Ülkesi (G06-03-04) — GDD hazır, içerik dünya eylemine çevriliyor.
Kuvvet Arenası sahip kararıyla olduğu gibi kalır (3D'si 2D taklidi; gerçek 3D değil). Tek seferde bir oyun.
İki pilot G6'yı geçmeden seri üretim yok (GAME_QUALITY).
