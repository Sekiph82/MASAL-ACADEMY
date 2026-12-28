# MASAL Academy
6. sınıf için oyunla öğretim, MEB değerlendirmesi ve eksik kazanım giderme platformu.
## Başlangıç
Bu paket plan ve ajan talimatlarıdır; çalışan uygulama değildir. Windows çalışma dizini önerisi: `C:\Users\sekip\Desktop\MASAL-Academy`. Önerilen özel repo: `Sekiph82/MASAL-Academy`. Repo henüz oluşturulmamıştır.
Claude Code'u bu dizinde açın ve START_PROMPT.md içeriğini verin. Önce CLAUDE.md, AGENTS.md ve tasks.md okunmalıdır.
## Kapsam
2026-2027 MEB 6. sınıf zorunlu dersleri; seçmeli dersler okul bilgisiyle kesinleşir. 150 oyun yalnızca planlama tahminidir. Gerçek kapsam resmi öğrenme çıktılarından türetilir. 7–8. sınıfa genişleyebilir. Türkçe, reklamsız, mobil PWA, çevrimdışı kullanım; ücretli çalışma zamanı API'si yok.
## Dosyalar
- CLAUDE.md / AGENTS.md: bağlayıcı çalışma kuralları
- tasks.md: bağımlılıklı yürütme planı
- docs/: ürün, müfredat, öğreticilik, değerlendirme, mimari, QA ve üretim standartları
- templates/: oyun ve soru kayıt şablonları
- START_PROMPT.md: ajan başlatma talimatı


## Bağlayıcı güncelleme v3
Android tablet-only ve Game-Anything maksimum yeniden kullanım P0 gereksinimleridir. `docs/TABLET_FIRST.md` ve `docs/GAME_ANYTHING.md` dosyalarını oku ve uygula. Önceki motor/ekran önerileri bu standartlara tabidir. Her oyun Android tablet dokunmatik kabulü ve upstream yeniden kullanım kanıtı içermeli; öğreticilik ve MEB değerlendirme kuralları aynen korunur.

## Android kapsam kararı (P0)
Öğrenci oyunları yalnızca Android tablet için geliştirilir ve kabul edilir. Windows yalnızca geliştirme ortamıdır; ebeveyn paneli tarayıcıdan erişilebilir. Android Chrome üzerinden kurulabilir PWA önceliklidir; APK/Capacitor yalnızca ihtiyaç doğrulanırsa ve onay alınırsa değerlendirilir. Google Play zorunlu değildir. Diğer platformlar için ayrı build, adaptör veya test görevi oluşturma. Game-Anything bileşenlerini gerçek upstream incelemesiyle mümkün olan en geniş ölçüde yeniden kullan; pedagojik ve lisans koşulları korunur.

## Zorunlu hedef cihaz profili
Samsung Galaxy Tab S9+ (SM-X810): `docs/DEVICE_PROFILE.md` bağlayıcıdır. Mevcut Android sürümü ve gerçek cihaz performansı doğrulanmadan cihaz kabulü tamamlanmış sayılmaz.

## v5 — Premium oyun kalitesi (P0)
`docs/GAME_QUALITY.md` ve `docs/GAME_CONTENT_PLAN.md` bağlayıcıdır. Her oyun öğretici, eğlenceli, anlamlı etkileşimli ve görsel/işitsel olarak tamamlanmış olmalı. G6 kapısı her oyun için zorunlu; iki pilot G6 doğrulanmadan seri yayına geçme. Game-Anything maksimum doğrulanmış yeniden kullanım, MEB test ve eksik kazanım döngüsü, Android SM-X810 hedefi korunur. Kaliteyi üretim hızına veya oyun sayısına feda etme.


## v6 — Akademik transfer zorunluluğu (P0)
`docs/ACADEMIC_TRANSFER.md`, `docs/GAME_CONTENT_PLAN.md`, `docs/game-plans/` ve pilot `docs/PIZZA_GDD.md` bağlayıcıdır. Öğrenci yalnız oyun hareketiyle değil, yöntemi açıklayarak ve yeni sınav görevinde bağımsız çözerek öğrenmeyi gösterir. Yardımlar aşamalı azalır; gerçek MEB soruları ayrı kaynak/hak doğrulamasına tabidir. 150 aday kesin müfredat değildir. Her oyunda özgün oyun döngüsü, kritik işlem adımları, yeni bağlam transferi, hata→seviye eşlemesi ve ayrı bağımsız değerlendirme kanıtı zorunlu. G7 akademik transfer kapısı geçilmeden done/yayın yok. Gerçek öğrenci doğrulaması yoksa bunu raporla; ajan testini öğrenci öğrenmesi diye sunma.


## v7 Ayrıntılı seviye sözleşmesi
`docs/level-plans/GAME_LEVELS.json` ve ders dosyaları 150 aday oyunun ayrı seviye envanteridir. Her doğrulanmış seviyeyi ayrı alt göreve dönüştür; konuya özgü mekanik, öğretim, bağımsız çözüm, hata eşlemesi, özgün varyantlar ve kaynaklı değerlendirme kanıtı olmadan done yapma. Müfredat dışı aday seviyeleri zorunlu kapsamdan ayır. Önceki premium kalite, SM-X810 ve upstream tekrar kullanım şartları aynen geçerlidir.

## v8 — Derin öğretim ve görev envanteri (P0)
`docs/level-plans/GAME_LEVELS.json` v7 seviyelerinin yerine geçer; v7 örnekleri JSON içinde korunmuştur. `docs/DEEP_LEARNING.md` bağlayıcıdır. Her aday oyun 150–200 gerçekten farklı görev hedefler; başlangıç bütçesi 180 (165 özgün + 15 izinli MEB). Bu sayı yazılmış içerik değil planlama hedefidir. Resmi öğrenme çıktısı, görev şablonu, somut örnek, doğrulanmış cevap/rubrik, hata kodu, tekrar eşlemesi ve Android dokunmatik kanıtı olmadan tamamlandı işaretleme. Aynı sorunun yalnız sayıları değiştirilerek çoğaltılması tek başına çeşitlilik değildir. MEB kapsamına aykırı içeriği ayrı zenginleştirme olarak işaretle; kapsam doğrulanınca seviyeleri ekle/birleştir ve gerekçeyi kaydet. Öğrenciye tüm görevleri zorunlu kılma; ustalık/ön test ile atlama ve kısa oturumlar sağla. Game-Anything maksimum doğrulanmış yeniden kullanım ve premium kalite korunur.
Codex başlangıç promptu: `START_CODEX_PROMPT.md`; görevleri `tasks-codex.md`.

## 2026-12-28 — Onaylı Codex üretim kapsamı
Güncel sahiplik `GAME_OWNERSHIP.json`: 140 Claude, 10 Codex; eski 75/75 tarihîdir. Codex yalnız `tasks-codex.md` sırasındaki oyunları geliştirir; Claude ortak platform ve kendi 140 oyununu yürütür. Codex'in her oyunu 150–180 gerçekten farklı özgün oynanabilir level/görev + ayrı 20 gerçek MEB sorusu hedefler. Eski 165+15 hedefi bu on oyun için geçersiz; soru kaynağı, uygunluk ve kullanım hakkı şart, eksik soru sayısı BLOCKED. `docs/CODEX_GAME_PRODUCTION.md`, `START_CODEX_PROMPT.md` ve `docs/ERA_GAME_GRAPHICS.md` bağlayıcıdır. Ortak grafik kit her iki ajan için; üç Futurepedia skill'i yalnız Codex oyunları için zorunludur.
