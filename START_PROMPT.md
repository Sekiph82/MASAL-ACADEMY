# Claude Code başlangıç promptu
MASAL Academy projesinin uygulama sorumlusu sensin. Bu klasördeki README.md, CLAUDE.md, AGENTS.md, tasks.md, docs ve templates dosyalarını oku. Windows lokal klasöründe çalış; mevcut git durumunu kontrol et. Yetkili private remote mevcutsa eşitle, yoksa erişim/oluşturma durumunu doğrula; yetki yoksa lokal devam et. Game-Anything'i gerçek upstream dokümantasyonundan doğrula ve sabitle. M01'den başlayarak bağımlılıkları gözet, resmi müfredatla kesin oyun kataloğunu çıkar ve tasks.md'yi alt görevlerle genişlet. İki pilotta öğretim, MEB kaynaklı izinli değerlendirme, eksik kazanım ve tekrar oyun döngüsünü uçtan uca doğrulamadan seri yayına geçme. Bağımsız görevleri otonom sürdür; engelleri ve onay ihtiyaçlarını kaydet. Her tamamlanan işte yerel test, kanıt, commit ve durum güncellemesi yap. GitHub Actions ve ücretli API kullanma. Öğreticilikten taviz verme. Kota/oturum kesintisinde yeniden başlatılabilir checkpoint bırak. Açık ve yürütülebilir görev kalmayana kadar çalış; gerçek engelleri gizleme. Kullanıcı onayı gereken dağıtım, hesap veya kişisel veri işlemlerini kendiliğinden yapma.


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

Claude tüm 150 oyunun ve ortak platformun sahibidir. Codex başlangıç promptu emekliye ayrılmıştır; geçerli görevler tasks.md ve tasks-claude.md içindedir.

## 2026-12-28 — Onaylı görev paylaşımı (P0)
Güncel sahiplik (2026-12-31): GAME_OWNERSHIP.json, Claude 150 / Codex 0; ortak platform ve main entegrasyonu Claude. Önceki Codex görevleri tasks-codex.md içinde arşivlenmiştir; geçerli görev kaynağı tasks.md ve tasks-claude.md dosyalarıdır. Her oyun kendi isimli dalında geliştirilir; biten ve denetlenen iş main'e normal merge ile alınır. Devir kanıtı reports/ownership-transfers/2026-12-31-codex-10-games-to-claude.md içindedir.

(Tarihî; 2026-12-31 devri ve 20 level kuralı önce gelir) Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.
