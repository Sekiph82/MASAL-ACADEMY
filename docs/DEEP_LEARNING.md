# Derin öğretim sözleşmesi

## v8 — Derin öğretim ve görev envanteri (P0)
`docs/level-plans/GAME_LEVELS.json` v7 seviyelerinin yerine geçer; v7 örnekleri JSON içinde korunmuştur. `docs/DEEP_LEARNING.md` bağlayıcıdır. Her aday oyun 150–200 gerçekten farklı görev hedefler; başlangıç bütçesi 180 (165 özgün + 15 izinli MEB). Bu sayı yazılmış içerik değil planlama hedefidir. Resmi öğrenme çıktısı, görev şablonu, somut örnek, doğrulanmış cevap/rubrik, hata kodu, tekrar eşlemesi ve Android dokunmatik kanıtı olmadan tamamlandı işaretleme. Aynı sorunun yalnız sayıları değiştirilerek çoğaltılması tek başına çeşitlilik değildir. MEB kapsamına aykırı içeriği ayrı zenginleştirme olarak işaretle; kapsam doğrulanınca seviyeleri ekle/birleştir ve gerekçeyi kaydet. Öğrenciye tüm görevleri zorunlu kılma; ustalık/ön test ile atlama ve kısa oturumlar sağla. Game-Anything maksimum doğrulanmış yeniden kullanım ve premium kalite korunur.

## Aşama kabul ölçütleri
- **model:** Somut örneği değiştir; sonuç değişimini gözle; kavramı kendi sözleriyle tanımla.
- **guided:** Adımları öğrencinin yapmasını sağla; bir sonraki adımı ancak denemeden sonra göster.
- **diagnostic:** Doğru/yanlış iki çözüm karşılaştır; hatalı adımı düzelt ve gerekçelendir.
- **independent:** Yeni eşdeğer örnek, çözüm adımları görünmez; sonuç ve gerekçe ayrı değerlendirilir.
- **transfer:** Oyun dışındaki yeni bağlam, açık uçlu çözüm veya uygulama ürünü.
- **assessment:** Doğrulanmış izinli MEB kaynağı; cevap ve kazanım eşlemesi; yeni soruyla tekrar.
## Görev envanteri
Her görev için benzersiz ID, öğrenme çıktısı, seviye, somut başlangıç durumu, öğrenci eylemi, beklenen sonuç, işlem adımları/rubrik, yanlış stratejiler, ipucu basamakları, yeni bağlam ve kaynak/hak durumu kaydet. Özgün görevler farklı temsil, ters problem, hata teşhisi, açık uçlu gerekçe, koşullu problem, gerçek yaşam ve transfer türlerini kapsar. Sayısal üreticiler sınır değer, çözüm doğruluğu ve tekrar etmeme testlerinden geçer; dil ve sanat görevleri uzman rubriği gerektirir. Resmî soru yoksa açıkça beklemede bırak; özgün soruyu MEB diye sunma. 15 resmî soru hedefi dersin niteliğine göre performans değerlendirmesi ile uyarlanabilir; izin yoksa kapsamı raporla. G7: bağımsız görülmemiş örnek ve gecikmeli ölçüm; gerçek öğrenci kanıtı olmadan öğrenme doğrulandı deme.

## 2026-12-28 — Onaylı Codex üretim kapsamı
Güncel sahiplik `GAME_OWNERSHIP.json`: 140 Claude, 10 Codex; eski 75/75 tarihîdir. Codex yalnız `tasks-codex.md` sırasındaki oyunları geliştirir; Claude ortak platform ve kendi 140 oyununu yürütür. Codex'in her oyunu 150–180 gerçekten farklı özgün oynanabilir level/görev + ayrı 20 gerçek MEB sorusu hedefler. Eski 165+15 hedefi bu on oyun için geçersiz; soru kaynağı, uygunluk ve kullanım hakkı şart, eksik soru sayısı BLOCKED. `docs/CODEX_GAME_PRODUCTION.md`, `START_CODEX_PROMPT.md` ve `docs/ERA_GAME_GRAPHICS.md` bağlayıcıdır. Ortak grafik kit her iki ajan için; üç Futurepedia skill'i yalnız Codex oyunları için zorunludur.
