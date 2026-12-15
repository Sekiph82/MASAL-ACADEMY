# Kalıcı hedef — Kuvvet Arenası (G06-02-04), ERA Academy baştan geliştirme

Kaynak: proje sahibinin 2026-12-15 talimatı (sohbet). Bağlayıcıdır; CLAUDE.md ve docs/ kuralları ile birlikte uygulanır.
Branch: `kuvvet-arenasi`. Lokal: `C:\Users\sekip\Desktop\MASAL-ACADEMY`. Platform markası: ERA Academy. Geliştirici: Claude Code.

## 1. Ana görev
- Önceki (commit edilmemiş) v9 Kuvvet Arenası nihai tasarım değildir. Beş onaylı görsel esas alınarak baştan geliştirilir.
- Eski koddan yalnız yeni tasarıma uygun, doğrulanmış, yeniden kullanılabilir bileşenler alınır.
- Silmeden önce güvenli yerel yedek: `Desktop/MASAL-ACADEMY-backups/2026-12-15-kuvvet-v9-uncommitted/` + `git stash` (claude/development üzerinde).

## 2–3. İçerik
- `content/v9/science/force-arena/tasks.json`: 200 görev, 31 seviye, eksiksiz. Soru, cevap, öğrenme hedefi ve değerlendirme kriterleri korunur.
- Her görev için ayrı tanım: karakterler, nesneler, araçlar, animasyonlar, etkileşimler; araçların kullanım sırası.
- Görevler yalnız çoktan seçmeliye dönüştürülmez. Deney gereken görevde öğrenci gerçekten interaktif deney yapar.

## 4. Onaylı görsel referanslar (bağlayıcı)
1. Master ekranı. 2. Gameplay ekranı. 3. Sheet grup 1–10. 4. Sheet grup 11–20. 5. Sheet grup 21–31.
- Kalite, karakter, renk, perspektif, marka ve arayüz yerleşimi mümkün olduğunca birebir.
- Kaynak dosyalar: `games/grade-06/G06-02-04/art/source/era/` (kopyalar; orijinaller sahibin İndirilenler klasöründe).

## 5. Varlık hazırlama
- Üç sheet'teki her kullanılabilir görsel ayrı varlık olur. Hiçbir uzuv kesilmez; komşu görsel, başlık, çerçeve girmez.
- Beyaz arka plan transparan; beyaz robot gövdesi ve önlükler zarar görmez; kenarda beyaz kalıntı yok.
- Animasyon karelerinde ölçek, perspektif, hizalama tutarlı. Arka planlar bağımsız. Anlamlı dosya adları. Hepsi asset manifestinde.
- Kesim ve transparanlık tek tek görsel olarak kontrol edilir.
- Master veya gameplay ekranı tek statik arka plan olarak kullanılmaz; bağımsız işlevsel bileşenlerle yeniden kurulur.
- Eksik ama gerekli varlıklar aynı stilde tamamlanır.

## 6. 31 görsel grubu
1 Arena bg · 2 Laboratuvar bg · 3 Depo bg · 4–8 Mavi/Yeşil/Turuncu/Pembe/Sarı robot hareket setleri · 9 Kız öğrenci · 10 Erkek öğrenci · 11 Sandıklar · 12 Araçlar · 13 Günlük yaşam nesneleri · 14 Esnek nesneler · 15 Dinamometreler · 16 Ölçüm araçları · 17 Yük kaldırma · 18 Halatlar · 19 Ağırlıklar · 20 Pist parçaları · 21 Arena aksesuarları · 22 Kuvvet okları · 23 Deney efektleri · 24 Üst menü · 25 Soru/cevap panelleri · 26 Deney kontrol paneli · 27 Butonlar · 28 Veri analiz panelleri · 29 Bilimsel araştırma panelleri · 30 Ödüller · 31 Marka görselleri.

## 7. Dinamik metin
- Logolar dışında değişken metin/sayı görsele gömülmez: soru, cevap, bölüm/seviye/görev no, kuvvet ve N değerleri, dinamometre göstergesi,
  ok yön/uzunluğu, hız, sonuç, grafik/tablo, ipucu, açıklama, buton yazısı, profil, puan/yıldız/ödül kodla üretilir.
- Ölçüm araçlarındaki sabit değerler temizlenir; cihazlar oyun durumuna bağlı çalışır.

## 8. Master ekranı
ERA Koleji logosu, ERA Academy logosu, Kuvvet Arenası logosu, formalı öğrenciler (önlük, gözlük), robot, deney düzeneği, öğrenci profili,
sınıf, yıldız ve elmas, ayarlar, Bugünkü Görev paneli, İlerlemem, Rütbem, Oyna, Görevler, Ödüller — hepsi çalışır.
Profil ortak profil sisteminden dinamik gelir.

## 9. Gameplay ekranı
- Üst: logo, bölüm/konu, görev ilerlemesi, yıldız, para ve kalp göstergeleri, ayarlar, duraklatma.
- Orta: tek alanda dinamik soru ve seçenekler, deney verileri paneli, interaktif arena/laboratuvar, robotlar, göreve özel nesneler, dinamometre, oklar.
- Alt: Kuvveti Ayarla, Yönü Seç, Deneyi Başlat, Hız Ölçümü, Sonucu Kaydet. Göreve uymayan kontrol gizlenir ya da göreve özel araçla değiştirilir.

## 10–11. Görev konfigürasyonu, fizik ve deney motoru
- 200 görevin her biri için: arka plan, karakterler, başlangıç konumları, deney nesneleri, ölçüm araçları, öğrenci işlemleri, araç sırası,
  başlangıç koşulları, beklenen fiziksel sonuç, animasyonlar, doğrulama ölçütü, yanlışta öğretim/telafi. Genel tekrarlarla geçiştirilmez.
- Mekanikler: itme/çekme, büyüklük, yön/doğrultu, uygulama noktası, dinamometre, ölçekli ok, aynı/zıt yönlü ve çoklu bileşke, dengeleyici ve
  bilinmeyen kuvvet, dengelenmiş/dengelenmemiş, hızlanma, yavaşlama, frenleme, durma, yön değiştirme, esnek deformasyon, yük kaldırma,
  halat çekme, kontrollü deney, değişkenler, hipotez, veri kaydı, grafik, çıkarım, rapor.
- Hareket uygulanan kuvvete ve başlangıç koşuluna bağlı. Sıfır net kuvvet hareketli cismi durdurmaz; ters kuvvet yönü anında değiştirmez.
- Simülasyon, ölçüm ve grafik değerleri tutarlı. Önceden kaydedilmiş, sonucu değişmeyen animasyonla deney taklit edilmez.
- Fizik bilimsel olarak doğru; sunulan içerik 6. sınıf MEB programına uygun.

## 12. Animasyonlar
Bekleme, yürüme, koşma, itme, çekme, kaldırma, frenleme, sevinme, düşünme, gözlem, sonuç değerlendirme. Nesneler kuvvete göre hareket eder;
itme pozu ile sandık, çekme pozu ile halat senkron. Görseller bağımsız hareket eder.

## 13. Akademik değerlendirme (181–200)
Cevabı gösteren ipucu yok, doğru cevap işaretli değil, otomatik çözüm yok; yanlışlar yanılgıya eşlenir, eksik alan belirlenir,
öğretim görevine yönlendirilir, telafi sonrası farklı soruyla yeniden ölçülür.

## 14. Cihaz
Samsung Galaxy Tab S9+ (SM-X810), yatay, dokunmatik, farklı çözünürlükler, okunur metin, rahat düğmeler, akıcı animasyon, hızlı yükleme,
düşük bellek, Türkçe karakter, premium kalite. Geometrik şekil, emoji veya geçici grafikle kalite düşürülmez.

## 15. Test
200 görev içerik doğrulaması ve çalıştırılması; araç testleri; fizik, matematik, bilim doğruluğu; animasyon; kesim ve transparanlık kontrolü;
master ve gameplay karşılaştırması (yan yana ekran görüntüsü); buton, dokunma, taşma; ilerleme ve kayıt; değerlendirme; adaptif telafi;
platform entegrasyonu. Gerçek cihaz/öğrenci testi yapılmadıysa yapılmış gibi raporlanmaz.

## 16–18. Yönetim, otonom çalışma, teslim
- tasks.md / tasks-claude.md içinde milestone, sprint, task, subtask (KA-M*); her tamamlanan iş için kanıt.
- Otonom: görev arası onay istenmez; hatalar ve görsel eksikler kendiliğinden giderilir; gerçek harici engeller kaydedilip bağımsız işler sürer.
- Ücretli API/servis yok, GitHub Actions yok, testler yerel.
- `kuvvet-arenasi` branch'inde anlamlı, doğrulanmış aşamalarda commit ve push. Diğer oyun dallarına dokunulmaz.
- Nihai rapor: tamamlanan görev sayısı, 200 görevin durumu, varlık sayısı, animasyon sayısı, testler, görsel karşılaştırma, açık engeller, commitler, branch bağlantısı.

## 19. Nihai hedef
Onaylı master ve gameplay görselleriyle uyumlu, premium, 200 özgün görevli, bilimsel olarak doğru, tamamen interaktif bir ERA Academy oyunu.

## Uygulama kararları (Claude, 2026-12-15) — bağlayıcı proje kurallarıyla uzlaştırma
- **Çocuk güvenliği (CLAUDE.md §5):** satın alma ve zorlayıcı ödül yok. Gameplay görselindeki para/kalp göstergelerindeki "+" düğmeleri satın alma açmaz;
  para ve yıldız yalnız öğrenme ile kazanılır, mağaza yok. Kalp **can kaybı değildir** (ux.loss: none; rastgele denemeyi cezalandıran süre/can baskısı yok):
  "özen" göstergesi olarak ipucusuz doğru çözümleri gösterir.
- **Kişisel veri:** master görseldeki öğrenci adı örnektir; oyuna gömülmez. Profil kabuğun takma kimliğinden gelir.
- **Müfredat:** master tahtasındaki `F = m·a` 6. sınıf programında yoktur; tahta dinamik çizilir ve programdaki bileşke ilişkisini (R = F₁ + F₂ / R = F₁ − F₂) gösterir.
- **Marka:** ERA Koleji / ERA Academy logoları sahip tarafından verildi; kullanım yetkisi sahibin sorumluluğundadır (kaydedildi).
