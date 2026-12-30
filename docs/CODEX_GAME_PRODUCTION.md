# Codex üretim sözleşmesi — 10 oyun

Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.

## Açılış markası
Codex'in geliştirdiği her öğrenci oyununda ilk oynanabilir ekrandan önce kısa bir açılış/yükleme görünümü resmi ERA Academy logosunu gösterir. Logoyu mevcut `apps/academy/public/brand/logo-era.webp` kaynağından aynen kullan; oyunun paketlenmesinde erişilebilir ve yerel asset olarak sun, alternatif logo çizme. Ekran gereksiz bekleme veya uzun süreli blok oluşturmaz, yükleme tamamlanınca açılışa geçer ve logo için erişilebilir ad sağlar. Her oyunda açılış geçişi ayrıca test edilir.

Her oyun: (1) güncel main, kendi branch, lisanslı kaynak sabit commit ve baseline gerçek build. Çalışan motoru, mekanikleri, kodu ve izinli varlıkları mümkün olan en geniş ölçüde koru; LICENSE/CREDITS ve bağımlılık/varlık haklarını denetle. Game-Anything uygun bileşenleri ve ERA SDK/bridge; gereksiz yeniden yazım yok. (2) $game-design ile müfredat doğrulaması, gerçek öğrenme döngüsü, 150–180 level planı. Starter ilk oynanabilir dikey dilim; ilk build sonrası $game-design, $game-art-direction, $game-playtest üçünü gerçek build üzerinde çalıştır ve kanıt sakla. (3) Her oyunun 3 revizyonunu sırayla yap; aynı kamera/çözünürlük önce-sonra ve test. ERA Game Graphics Kit zorunlu, 2D ise 2D kalır. (4) 150–180 ayrı ID'li gerçekten farklı özgün oynanabilir level, öğretim/model/rehberli/azalan yardım/bağımsız/transfer, doğru rubrik, hata ve telafi. Başarı koşulu cevabı söylemez. (5) 20 gerçek MEB: izinli yerel arşiv/resmî kaynak, soru ID, anahtar/çözüm, güncel kazanım ve hak; docs/MEB_ESLEME.md mevcut değerlendirme ve MEB durağı ile eşleştir. Ortak değişiklik gerektirirse Claude'a kanıtlı istek. İzinsiz soru metni/görsel public repoya konmaz. Eksik sayı BLOCKED. (6) G0–G7, G6 ≥75/100 ve her kategori ≥3/5, kritik hata yok; gerçek SM-X810/insan testi ayrı, 60 FPS hedefi, Android Chrome yatay dokunma, erişilebilirlik, kayıt, offline, ses. Ücretli API/Actions/yetkisiz dağıtım yok. (7) Kendi oyun dosyaları, RUN.md, özel testler, kaynak ve lisans, level envanteri, MEB adedi, grafik/skill/performans kanıtı, test raporu, normal commit/push ve Claude'a entegrasyon teslimi. Bir oyun bittiğinde durma. Gerçek engelde yapılabilenleri bitir ve sonraki oyuna geç; son turda blokları denetle. Genel done yalnız 10/10 gerçek kabul.

## 1. My Daily Adventure (G06-04-01)
Branch: my-daily-adventure; kaynak https://github.com/kiuckhuang/cozy-room; Futurepedia Hollowmere; hedef ENG.6.1–2.
- Starter: Oda, kamera, nesne etkileşimi ve prosedürel dokuyu koru; okul ve günlük rutinleri İngilizce öğret.
- Revision 1: Nesne/dokunma ve görev sırası.
- Revision 2: Oda okunurluğu ve yönlendirme.
- Revision 3: Yeni rutin, kayıt ve bağımsız dil transferi.
- After First Build: üç skill'i kullan, gerçek test ve önce/sonra kaydet.

## 2. Görev Planlayıcısı (G06-03-08)
Branch: gorev-planlayicisi; kaynak https://github.com/zernonia/hivebound; Futurepedia Atlantis; hedef T.O.6.8, T.Y.6.1.
- Starter: Nuxt/TresJS arı adası, uçuş, harita, kaynak, ses ve kaydı koru; amaç-sonuç ilişkisini gerçek seçimlerle öğret.
- Revision 1: Hedef-eylem-sonuç ve alternatif rota.
- Revision 2: Ada işaretleri ve dokunma.
- Revision 3: Plan gerekçesi, yeni durum, kayıt.
- After First Build: üç skill'i kullan, gerçek test ve önce/sonra kaydet.

## 3. Shopping Challenge (G06-04-15)
Branch: shopping-challenge; kaynak https://github.com/brepre109/brick-mart; Futurepedia Atlantis; hedef ENG.6.5.
- Starter: Canvas alışveriş ve montaj döngüsünü koru; mahalle alışverişi, fiyat, konum ve İngilizce iletişim. Eski OUT kaydını güncel hedefe göre doğrula.
- Revision 1: Ürün seçimi ve iletişim.
- Revision 2: Canvas profil ve mağaza yönlendirmesi.
- Revision 3: Yeni mağaza, dil transferi ve kayıt.
- After First Build: üç skill'i kullan, gerçek test ve önce/sonra kaydet.

## 4. Gölge Avcısı (G06-02-02)
Branch: golge-avcisi; kaynak https://github.com/DophinL/solar-eclipse-2026-simulator; Futurepedia STRATA; hedef FB.6.1.3, 6.1.4.
- Starter: Tutulma geometrisi, kamera, zaman ve gölge simülasyonunu koru; Güneş/Ay/Dünya konumlandırma ve tahmin-deney ekle.
- Revision 1: Hizalama ve gölge doğruluğu.
- Revision 2: Kamera ve bilimsel görsel doğruluk.
- Revision 3: Farklı geometriler, tahmin ve kavram yanılgısı.
- After First Build: üç skill'i kullan, gerçek test ve önce/sonra kaydet.

## 5. Time Machine (G06-04-11)
Branch: time-machine; kaynak https://github.com/Haseeb35/Shadow-Game; Futurepedia The Fifteenth Bell; hedef ENG.6.8.
- Starter: Platform ve gecikmeli gölge mekaniklerini koru; güncel gelecek yaşamı ve gezegenler konusuna uyarla, eski geçmiş zaman planını kullanma.
- Revision 1: Deterministik gölge ve dokunma.
- Revision 2: Gezegen/gelecek dünyası okunurluğu.
- Revision 3: Yeni gelecek senaryoları, kayıt ve transfer.
- After First Build: üç skill'i kullan, gerçek test ve önce/sonra kaydet.

## 6. Hikâye Stüdyosu (G06-03-20)
Branch: hikaye-studyosu; kaynak https://github.com/Kirilllive/tuesday-js; Futurepedia Briarwake / Hollowmere; hedef T.Y.6.1–6.5, T.K.6.6, 6.18.
- Starter: HTML/JS editör, sahne, diyalog, JSON ve dallanmayı koru; yaratıcı yazma, anlatım ve açık metin rubriği.
- Revision 1: Karakter-olay-mekân örgüsü.
- Revision 2: Sahne ve editör okunurluğu.
- Revision 3: Dallanma, özgün anlatı rubriği, kayıt.
- After First Build: üç skill'i kullan, gerçek test ve önce/sonra kaydet.

## 7. English Traveller (G06-04-19)
Branch: english-traveller; kaynak https://github.com/kreezii/jsgam; Futurepedia Hollowmere; hedef ENG.6.1–8.S.
- Starter: Point-and-click/touch motoru koru; İngilizce iletişim ve günlük, ücretli konuşma API'si yok; gerçek sözlü üretime rubrik.
- Revision 1: Diyalog ve anlamlı sonuç.
- Revision 2: Mekân, altyazı, okunurluk.
- Revision 3: Farklı tema, açık uçlu iletişim ve kayıt.
- After First Build: üç skill'i kullan, gerçek test ve önce/sonra kaydet.

## 8. Career Town (G06-04-09)
Branch: career-town; kaynak https://github.com/nazariitaran/tiny-town-threejs-game; Futurepedia Brightwater II; hedef ENG.6.4.
- Starter: Kasaba, kamera, yerleştirme ve simülasyonu koru; ağır içeriği ayıkla, meslekler, aile ve iş yerleri.
- Revision 1: Meslek-iş yeri-ihtiyaç.
- Revision 2: Kasaba okunurluğu ve performans.
- Revision 3: Yeni görev zincirleri ve dil transferi.
- After First Build: üç skill'i kullan, gerçek test ve önce/sonra kaydet.

## 9. Beyin Komuta Merkezi (G06-02-10)
Branch: beyin-komuta-merkezi; kaynak https://github.com/rsamwilson2323-cloud/open-world-tower-defense; Futurepedia Tabletop Defense; hedef FB.6.3.6.
- Starter: Altıgen harita, rota, yerleştirme ve dalgayı koru; savaşı çıkar, sinir sistemi ve uyarı-tepki modelini bilimsel kur.
- Revision 1: Uyarı-iletim-tepki.
- Revision 2: Sinir yolu ve yön okunurluğu.
- Revision 3: Refleks ve bilinçli tepki, transfer.
- After First Build: üç skill'i kullan, gerçek test ve önce/sonra kaydet.

## 10. Basketbol Koçu (G06-10-02)
Branch: basketbol-kocu; kaynak https://github.com/mike007jd/vibebasketball; Futurepedia Drive 28 · Pocket; hedef BES.6.5.2–6.5.4.
- Starter: 1v1 saha, rig, top, şut, sürme, AI ve kamerayı koru; pas, hücum taktiği ve antrenman ekle. 5v5 zorunlu değil; tablet fiziksel beceri kanıtı değildir.
- Revision 1: Top sahipliği, pas ve dokunma.
- Revision 2: El-top teması, adım ve kamera.
- Revision 3: Taktik karar, tekrar, bağımsız değerlendirme.
- After First Build: üç skill'i kullan, gerçek test ve önce/sonra kaydet.
