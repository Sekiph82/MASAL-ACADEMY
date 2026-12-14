# Tablet-first standardı (P0)
- Tek öğrenci oyun platformu Android tablet Chrome/PWA; diğer işletim sistemleri ve telefon/masaüstü oyun desteği kapsam dışıdır. Hedef cihaz Samsung Galaxy Tab S9+ (SM-X810). 1920×1200 yalnızca tasarım referansı; CSS piksel ve DPR bağımsız ölçekleme. 4:3, 16:10, 16:9; oyunlarda yatay öncelik, menü ve testlerde iki yön. Yön kilidi veya fullscreen API zorunlu değil; destek yoksa güvenli yerleşim.
- Pointer Events, dokunma/sürükleme, pointercancel, çoklu dokunma gereken mekaniklerde; hover, klavye, sağ tık zorunlu değil. En az 48 CSS px dokunma hedefi, güvenli alanlar, okunabilir metin, sürüklemeye dokun-seç alternatifi. Canvas dışında erişilebilir kontrol ve metin alternatifleri. Testlerde ekran klavyesi ve açık uçlu cevaplar çalışmalı.
- 60 FPS hedef, düşük donanımda 30 FPS hedef; gerçek cihazda ölç, başarısızsa kaliteyi uyarlayarak düzelt. Arka plana geçişte duraklat/kaydet, geri dönüşte devam; ses kullanıcı etkileşimiyle açılır. Oyun paketlerini isteğe bağlı indir, offline test ve depolama tahliyesi sonrası kurtarma. Uygulama mağazası zorunlu değil.
- Playwright tablet viewport ve touch testleri: 768×1024, 820×1180, 800×1280 ve ters yönleri; gerçek Android tablet testi kanıtlanır. Emülasyon gerçek cihaz yerine geçmez. SM-X810 için docs/DEVICE_PROFILE.md profilini uygula. Cihaz yoksa ilgili kabulü blocked tut; bağımsız üretim devam eder.

## Android kapsam kararı (P0)
Öğrenci oyunları yalnızca Android tablet için geliştirilir ve kabul edilir. Windows yalnızca geliştirme ortamıdır; ebeveyn paneli tarayıcıdan erişilebilir. Android Chrome üzerinden kurulabilir PWA önceliklidir; APK/Capacitor yalnızca ihtiyaç doğrulanırsa ve onay alınırsa değerlendirilir. Google Play zorunlu değildir. Diğer platformlar için ayrı build, adaptör veya test görevi oluşturma. Game-Anything bileşenlerini gerçek upstream incelemesiyle mümkün olan en geniş ölçüde yeniden kullan; pedagojik ve lisans koşulları korunur.

## Zorunlu hedef cihaz profili
Samsung Galaxy Tab S9+ (SM-X810): `docs/DEVICE_PROFILE.md` bağlayıcıdır. Mevcut Android sürümü ve gerçek cihaz performansı doğrulanmadan cihaz kabulü tamamlanmış sayılmaz.
