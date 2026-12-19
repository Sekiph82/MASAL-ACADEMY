---
name: masal-fun-design
description: MASAL Academy oyunu için eğlenceli VE öğretici 3D oyun tasarımı (GDD) yazar. Bir kazanımdan/SPEC'ten oyun döngüsü, dünya, etkileşim türleri, ödül ve geri bildirim, aşama akışı ve eğlence kontrol listesi çıkarırken kullan. Çıktı games/grade-06/<ID>/design/GDD.md ve FUN_CHECKLIST.md. Görev içeriği yazmaz (o içerik hattının işi), kod yazmaz.
---

# masal-fun-design (TASLAK v0.2 — ScrubBots v0.1'den, MASAL oturumunda gözden geçirildi 2026-12-19)

Bağlayıcı: `docs/GAME_QUALITY.md` (G6), `docs/ACADEMIC_TRANSFER.md` (G7), `docs/DEEP_LEARNING.md`, `docs/GAME_CONTENT_PLAN.md`, `docs/LEVEL_PLAN_STANDARD.md`, `GAME_CONTRACT.md` §4, örnek `docs/PIZZA_GDD.md`.

## Girdi
`docs/GAME_CATALOG.json` kaydı, ders kazanım defteri (Türkçe: `content/v9/turkish/OUTCOME_LEDGER.json`), **onaylı seviye planı** `content/v9/<ders>/<oyun>/SPEC.md` + `tasks.json` + `LEVELS.md`. `docs/level-plans/GAME_LEVELS.json` yalnız eski aday listesidir; seviye planı varsa o geçerlidir.

## Seviye planı varsa (Türkçe 01, 02, 06, 07, 09, 10, 11, 12, 19 ve Fen 04)
SPEC'in çekirdek döngüsü, araç tablosu (`mechanic`), oyuna özgü etkileşim alanı (ör. `stageCue/stage`, `bottleCue/bottle`, `digCue/dig`), hata kodları ve onarım seviyeleri **sabittir**. GDD bunları yeniden tasarlamaz; dünyayı, sahneleri, 3D/2D karşılıkları, juice'u ve sesi bunların üstüne kurar. SPEC §4 çakışma tablosundaki yasak mekanikler GDD'de de yasaktır (başka oyunun aracı kullanılmaz).

## Temel ilke: öğrenme = oyun hareketi
Cevap, dünyadaki eylemin kendisidir. "Soru sor → doğruysa dekor oynat" reddedilir (GAME_QUALITY: test dekoru doğrudan ret).

## GDD.md bölümleri
1. **Fantezi ve rol:** "Sen ___ olarak ___ yapıyorsun, çünkü ___." (SPEC'teki karakterler ve mekân kullanılır.)
2. **Çekirdek döngü (30 sn):** gözle → karar → eylem → görünür sonuç → anlamlı geri bildirim (SPEC döngüsüne eşlenir).
3. **Orta döngü (5–15 dk):** kısa oturum; seviye/vaka hedefi; ustalık/ön test ile atlama (DEEP_LEARNING).
4. **Uzun döngü:** koleksiyon/atölye büyür; ödül yalnız öğrenmeyle; seri baskısı, rastgele ödül, satın alma yok.
5. **Etkileşim türleri:** SPEC'in kanonik türleri (secim, coklu_secim, pin/mark, siniflama, eslestirme, siralama, tablo, yazma, kayit, adimli) ve her birinin dokunmatik/3D karşılığı.
6. **Aşama eşlemesi:** içerik aşamaları (model, guided, guided_faded, diagnostic, independent, transfer, case, repair, exam, meb_slot) → GAME_CONTRACT §4 `PHASES` (discover, model, guided, partial, diagnostic, independent, advanced, transfer, exam, assessment) tablosu; her aşamada `hintLevel` ve hangi araç açık. Bağımsız ve sonrası: yardım ≤1, çözüm gösterilmez.
7. **Hata → dünya geri bildirimi:** her `E_…` için dünyada ne olur + neden açıklaması + onarım seviyesi. Cezalandırmaz, öğretir.
8. **Sürpriz/keşif anları** — öğretimi bölmeden.
9. **Juice listesi:** doğru kritik adımda `juice.js` efekti + ses; reduced-motion'da sade.
10. **Ses ve sanat ihtiyacı** (masal-art-bible ART_BRIEF girdisi). Ses kapatma zorunlu.
11. **Transfer ve sınav:** SPEC'teki bağımsız sınav düz ekran (oyun alanı yok) kalır.
12. **Yasaklar:** süre baskısı, kayıp durumu (`ux.loss: none`), açık sohbet, satın alma, reklam, kişisel veri; kayıt yalnız cihazda.

## FUN_CHECKLIST.md (G6 eğlence %20 + etkileşim %15 ön kontrol)
- İlk 60 sn oynanabilir mi, metin duvarı yok mu?
- Her 30 sn'de en az bir anlamlı karar var mı?
- Doğru eylemin görünür, tatmin edici sonucu var mı?
- Yanlış eylem merak uyandırıyor mu?
- Tekrar oynamada yeni durum var mı (SPEC'teki özgün varyantlar)?
- 12 yaşındaki biri "çocukça" bulur mu?
- Rastgele dokunarak ilerlenebiliyor mu? (SPEC anti-tahmin kuralları korunuyor mu?)
- 3D öğrenmeye katkı veriyor mu? Vermiyorsa o adım 2D panelde kalır (metin ağırlıklı Türkçe adımlarda okunabilirlik önce gelir).

## Kabul
Her bölüm dolu; her seviye `tasks.json` ile eşli; her hata kodu görsel geri bildirime ve seviyeye bağlı; checklist'te gerekçesiz "hayır" yok. Sahip/öğretmen incelemesi ayrı kaydedilir.
