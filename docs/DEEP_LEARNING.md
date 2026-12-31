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
Güncel sahiplik (2026-12-31): GAME_OWNERSHIP.json kaydına göre Claude 150 / Codex 0. Önceki Codex görev listesi emekli arşivdir; etkin görev kaynağı tasks.md ve tasks-claude.md. Aktarılmış oyunların kendi branch commitleri ve açık kalite/akademik kapıları raporlarda korunur.

## 2026-12-31 — Ortak adaptif öğrenme (sahip kararı, P0)
`docs/ADAPTIVE_LEARNING.md` bağlayıcıdır. Wildblocks MIT kaynaklı adaptif seçim yöntemlerini mevcut `packages/learning-engine` üzerinde genelleştir; ikinci öğrenme motoru kurma. Oyunların özgün mekanikleri, müfredat/RS kapsamı, G6/G7, mevcut akademik tekrar takvimi ve çocuk güvenliği korunur. 150 oyun için ortak adaptör hedefi; önce çapraz oyun pilotları, sonra aşamalı yaygınlaştırma. Claude ortak platform sorumlusudur; `tasks-claude.md` ADAPT-01…06 görevlerini ana tasks.md ile eşleştirir. Henüz kod veya test tamamlanmış değildir.
