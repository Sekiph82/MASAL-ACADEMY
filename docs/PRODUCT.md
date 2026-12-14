# Ürün kapsamı
Öğrenci: 6. sınıf, Türkçe. Dersler aday envanteri: matematik, fen, Türkçe, İngilizce, sosyal bilgiler, din kültürü ve ahlak bilgisi, bilişim, görsel sanatlar, müzik, beden eğitimi. Zorunluluk ve seçmeliler resmi çizelgeyle doğrulanır.
Planlama tahmini sırasıyla 24,24,20,20,16,10,12,8,8,8 = 150 oyun. Konu sayısı doğrulama sonrası değişir. Her konu en az bir öğretici oyunla kapsanır; bir oyun birden fazla çıktıyı ayrı seviyelerde öğretebilir.
Öğrenci akışı: ders > konu > keşfet > anlatım > rehberli uygulama > bağımsız uygulama > transfer görevi > test > eksik analizi > ilgili seviye > yeni test. Serbest oyun erişimi korunur. Ebeveyn: kazanım raporu, süre, yanlışlar, sınav hazırlığı, veri silme.
Pilot adayları: kesir/pizza ve elektrik/devre; güncel müfredat doğrulanmadan kesinleştirme. Örnek diğer mekanikler: Türkçe dedektiflik, İngilizce şehir diyaloğu, sosyal kaynak yönetimi, bilişim robot algoritması, sanat renk atölyesi, müzik ritim, spor kuralları, din kültürü bilgi ve etik senaryoları. İnanç ve fiziksel performans puanlanmaz.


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
