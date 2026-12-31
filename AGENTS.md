# Bağlayıcı ajan kuralları
1. Önce mevcut dosyaları, git durumunu ve upstream Game-Anything deposunu incele; varsayımla özellik iddia etme. https://github.com/HKUDS/Game-Anything adresini doğrula, lisansını, gerçek kurulumunu, motorlarını ve testlerini kaydet; doğrulanmış commit sabitle. Uygun olmayan şablonu zorla kullanma.
2. Öğreticilik P0: konu hiç bilinmese bile oyun kavramı açıklamalı, örnek göstermeli, rehberli ve bağımsız uygulama yaptırmalı. Öğrenme mekaniğin içinde olmalı; sıradan testin üstüne oyun dekoru koymak yeterli değildir. Yanlışın nedenini açıklamalı. Rastgele deneme ile ustalık verilmemeli.
3. Resmi 2026-2027 6. sınıf müfredatını ders bazında doğrula. Eski programı karıştırma. Her çıktı kaynak, kod, sürüm ve oyun seviyesine bağlanmalı. 150 sayısını zorunlu hedef yapma.
4. Her oyun sonrası izinli MEB değerlendirmesi; soru bazında kazanım analizi; eksik seviyeye yönlendirme; farklı sorularla tekrar ölçüm. Toplam puan tek başına yeterli değildir. Kaynak erişimi ve kullanım hakkı ayrı doğrulanır. Yetkisiz kopyalama, erişim engeli aşma yok. Özgün soruları MEB sorusu diye etiketleme.
5. Çocuk güvenliği: öğrenci listelerini, ad-soyadları, kimlikleri, e-postaları veya hesap eşleştirmelerini repoya, loglara, analitiğe ya da harici AI servislerine koyma. Sahip kararı 2026-12-30: uygulama yalnız sahibin kızının sınıfı içindir; 22 öğrencinin hepsinin adı (iki adı varsa ikisi) oyunlarda ve uygulamada gösterilebilir, ayrıca veli seçimi aranmaz; soyadı asla gösterilmez. Ad, oturum açmış öğrencinin profilinden/sunucudan gelir; depo herkese açık olduğu için ad listesi repoya, loglara, commit edilen görüntülere veya harici AI servislerine yazılmaz. Profil yoksa kurgu takma ad kullanılır. İsimden cinsiyet çıkarma; avatar görünümü açık kullanıcı/veli seçimine dayanır. Reklam, açık sohbet, satın alma, zorlayıcı seri/ödül yok. Ebeveyn erişimi ayrı yetkilendirilir.
6. Mevcut abonelik dışında ücretli servis açma; ücretli API yok. GitHub Actions yok; yerel test. Cloudflare dağıtımı ve hesap işlemleri yetki gerektirir. Gizli anahtarları commit etme.
7. tasks.md tek görev kaynağıdır. Durumlar todo, in_progress, done, blocked, owner approval. Bağımlılıkları kontrol et; bağımsız açık görevleri sürdür. Başarısız testleri düzelt; tekrar eden aynı engeli kaydet ve diğer göreve geç. Kota veya oturum kesintisinde checkpoint bırak. Sürekli arka plan çalışması vaat etme.
8. done için gerçek kanıt: komut, sonuç, commit, ilgili çıktı ve test raporu. Test edilemeyen özellik done değildir. Eğitim doğruluğu ve kullanım hakkı kapıları atlanamaz. Pilot gerçek kullanıcı/öğretmen incelemesi ayrı kaydedilir.
9. Mevcut kullanıcı değişikliklerini koru; destructive git işlemleri yapma. Küçük commitler; yetkili remote varsa push. Her oturumda reports/status.md güncelle. Onay bekleyen işi atlayıp bağımsız işleri sürdür.
10. Oyunlar ortak SDK, erişilebilir dokunmatik kontrol, Türkçe arayüz, ses kapatma, süre baskısı olmadan öğrenme, offline kayıt ve kaynak manifesti içermeli. Üretim hızı uğruna pedagojiyi düşürme.

Claude tüm 150 oyunun geliştiricisidir. 2026-12-31 sahip kararıyla daha önce Codex'e ayrılmış 10 oyun da Claude'a devredilmiştir. CLAUDE.md ile çelişki varsa daha sıkı kuralı uygula ve raporla.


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

## 2026-12-28 — Ortak ERA grafik standardı (P0)
Her yeni veya yenilenen oyunda `docs/ERA_GAME_GRAPHICS.md` ve kanonik `packages/game-sdk/game/era-graphics.js` zorunludur (Claude ve Codex). Lisanslı kaynak oyunu ve mevcut render motorunu mümkün olan en geniş ölçüde koru; uygun teknikleri kit üzerinden uygula, 2D/DOM oyunlarını 3D'ye zorlamadan profil/ölçüm adaptasyonunu kullan. Gerçekçi olmayan veya öğretimi bozan efektleri kapat ve N/A gerekçesini kaydet. Aynı sahnenin önce/sonra kanıtı, cihaz performansı ve regresyon testi zorunlu. Oyun ataması `GAME_OWNERSHIP.json` ile yönetilir. Futurepedia skill'leri yalnız görev yönergesinde istenmişse kullanılır; sahiplik devri eski Codex-only skill şartını otomatik olarak Claude'a taşımaz.

## 2026-12-28 — Onaylı görev paylaşımı (P0)
Güncel sahiplik (2026-12-31): GAME_OWNERSHIP.json, Claude 150 / Codex 0; ortak platform ve main entegrasyonu Claude. Önceki Codex görevleri tasks-codex.md içinde arşivlenmiştir; geçerli görev kaynağı tasks.md ve tasks-claude.md dosyalarıdır. Her oyun kendi isimli dalında geliştirilir; biten ve denetlenen iş main'e normal merge ile alınır. Devir kanıtı reports/ownership-transfers/2026-12-31-codex-10-games-to-claude.md içindedir.

(Tarihî; 2026-12-31 devri ve 20 level kuralı önce gelir) Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.

## 2026-12-31 — Ortak adaptif öğrenme (sahip kararı, P0)
`docs/ADAPTIVE_LEARNING.md` bağlayıcıdır. Wildblocks MIT kaynaklı adaptif seçim yöntemlerini mevcut `packages/learning-engine` üzerinde genelleştir; ikinci öğrenme motoru kurma. Oyunların özgün mekanikleri, müfredat/RS kapsamı, G6/G7, mevcut akademik tekrar takvimi ve çocuk güvenliği korunur. 150 oyun için ortak adaptör hedefi; önce çapraz oyun pilotları, sonra aşamalı yaygınlaştırma. Claude ortak platform sorumlusudur; `tasks-claude.md` ADAPT-01…06 görevlerini ana tasks.md ile eşleştirir. Henüz kod veya test tamamlanmış değildir.
