# 6. Sınıf Müfredat Çatışmaları ve Belirsizlikler (2026-2027)

Erişim tarihi: 2026-12-14. Kaynak listesi ve SHA-256 değerleri: `curriculum/grade-06/source-manifest.json`. Kazanım dosyaları: `curriculum/grade-06/outcomes/*.json`.

Bu rapor ajan tarafından resmî PDF'lerin okunmasıyla hazırlandı. Öğretmen veya uzman incelemesi yapılmadı. Kazanım açıklamaları özgün parafrazdır, kullanım hakkı (`text_rights`) doğrulanmadı.

## 1. Kaynak durumu özeti

| Ders | Program sürümü | 6. sınıf kazanım (okunan) | Haftalık saat (türetilmiş) | Durum |
|---|---|---|---|---|
| Matematik (MAT) | TYMM 2026 | 24 | 5 (program metninde açık) | partially_verified |
| Fen Bilimleri (FEN) | TYMM 2026 | 36 | 4 | partially_verified |
| Türkçe (TR) | TYMM 2026 | 91 beceri + 18 Ek-1 dil yapısı = 109 | 6 | partially_verified |
| İngilizce (ING) | TYMM 2025 | 184 (8 tema x 23) | 3 | partially_verified |
| Sosyal Bilgiler (SB) | TYMM 2026 (4-7) | 18 | 3 | partially_verified |
| Din Kültürü ve Ahlak Bilgisi (DKAB) | TYMM 2026 (4-8) | 18 | 2 | partially_verified |
| Bilişim Teknolojileri ve Yazılım (BTY) | TYMM 2025 (5-6) | 25 | 2 | partially_verified |
| Görsel Sanatlar (GS) | TYMM 2025 (1-8) | 10 | 1 | partially_verified |
| Müzik (MUZ) | TYMM 2025 (1-8) | 13 | 1 | partially_verified |
| Beden Eğitimi ve Spor (BES) | TYMM 2025 (5-8) | 17 | 2 | partially_verified |
| Rehberlik ve Yönlendirme | okunmadı | – | – | unverified |

"partially_verified" şu anlama gelir: program ve 6. sınıf kazanımları resmî PDF'ten okundu, ama haftalık saat ve zorunlu/seçmeli statüsü resmî haftalık ders çizelgesinden doğrulanamadı.

## 2. Çatışmalar ve belirsizlikler

### 2.1 Haftalık ders çizelgesi doğrulanamadı (P0)
- Resmî kaynak `https://ttkb.meb.gov.tr/www/haftalik-ders-cizelgeleri/kategori/7` açıldı, ama liste AJAX ile yükleniyor. `/www/icerik_listele_ajax.php` doğrudan istekte "Erişim yetkiniz yok!" döndü. Erişim engelini aşma denenmedi.
- MEB 2026/70 sayılı genelgenin (19.08.2026) 33. maddesi, TTK'nın kabul ettiği haftalık çizelge değişikliklerinin **2026-2027'den itibaren** uygulanacağını söylüyor. Değişikliğin içeriği genelgede yok. Bu nedenle 2025 çizelgesine dayanan ikincil site bilgileri (30 zorunlu + 5 seçmeli, Rehberlik 1 saat) 2026-2027 için güncel olmayabilir.
- Manifestteki saatler, her programdaki 6. sınıf yıllık saat toplamının 36 haftaya bölünmesiyle bulundu: TR 6, MAT 5, FEN 4, SB 3, ING 3, DKAB 2, BTY 2, BES 2, GS 1, MUZ 1 (toplam 29). Resmî çizelge okununca bu değerler yeniden kontrol edilmeli.
- **Zorunlu / seçmeli:** 10 dersin hepsi TYMM sitesinde "6. Sınıf" altında (DKAB hariç) listeleniyor. Seçmeli dersler ayrı "Ortaokul Seçmeli Dersler" grubunda. Bu, zorunlu statünün dolaylı göstergesi. Resmî çizelgeyle doğrulanmadı.
- **Rehberlik ve Yönlendirme** yalnız ikincil kaynaklarda geçiyor. Programı ve saati doğrulanmadı.

### 2.2 Eski ve yeni program karışma riski
- `mufredat.meb.gov.tr/Programlar.aspx` sayfasında TYMM programlarının yanında 2018 dönemi programlar da listelenmeye devam ediyor (ör. "FEN BİLİMLERİ", "SOSYAL BİLGİLER (2023-2024 EĞİTİM ÖĞRETİM YILINDAN İTİBAREN)", "DİN KÜLTÜRÜ VE AHLAK BİLGİSİ (4-8)"). Bunlar kullanılmadı.
- **Türkçe:** mufredat sitesinde iki TYMM sürümü var: "(5-8) (2024)" ve "(5-8) (2026)". 2026 sürümü kullanıldı (SHA-256 f9c44b10…, tymm.meb.gov.tr ile aynı). 2024 sürümünde 6. sınıfta 100 farklı beceri kodu var, 2026 sürümünde 91. Eski oyun planları 2024 koduna bağlanmışsa yeniden eşlenmeli.
- **DKAB:** tymm.meb.gov.tr'deki 2024 onaylı PDF (`/upload/program/2024programdin45678Onayli.pdf`) ve TYMM DKAB program sayfası HTTP 500 döndü. 2026 sürümü mufredat.meb.gov.tr'den (PID=2150) okundu. DKAB, TYMM sitesinin 6. sınıf ders listesinde görünmüyor.
- **Program yürürlük ifadesi:** İncelenen PDF'lerde "şu yıldan itibaren uygulanır" türünde açık bir ifade bulunamadı. 2026-2027 geçerliliği; sürüm yılına, MEB sitelerinde güncel program olarak yayımlanmasına ve 2026/70 genelgesine dayanan bir çıkarımdır.
- **Sürüm yılları farklı:** MAT, FEN, TR, SB, DKAB 2026 sürümü; ING, BTY, GS, MUZ, BES 2025 sürümü. Bu bir hata değil, ama oyun içeriği her ders için kendi sürümüne bağlanmalı.

### 2.3 Belge içi tutarsızlıklar
- BTY: 6. sınıf tablosu 25 kazanım diyor. Kodlardan biri resmî metinde `BTY6.6.3.` (nokta eksik) olarak yazılmış. Kayıtta resmî yazımı korundu.
- Müzik: 6. sınıf tablosu 13 kazanım diyor. Bir kod `MÜZ. 6.1.6.` (boşluklu) yazılmış. MÜZ.6.x.2/6.x.4/6.x.6/6.x.7 kazanımları iki temada aynı ifadeyle tekrar ediyor.
- Türkçe Ek-1: Bir kod `S.DO.6.6.` olarak yazılmış (DYS öneki eksik). Türkçe tablosundaki "168" sayısı, 91 kazanımın temalara tekrarlı yerleşiminin toplamıdır (doğrulandı).
- TYMM sitesindeki ders listesi API'sinde BTY 6. sınıfta görünüyor, 5. sınıf listesinde görünmüyor. Oysa program başlığı "5 ve 6. Sınıflar". Bu sitedeki listeleme tutarsızlığıdır, program içeriğini etkilemez.
- Görsel Sanatlar PDF'inin kapağında yıl yok. "2025" bilgisi mufredat.meb.gov.tr başlığından alındı.

### 2.4 Kullanım hakkı ve MEB soruları
- Program metinlerinin kullanım lisansı doğrulanmadı. Bu nedenle resmî kazanım cümleleri kopyalanmadı. Açıklamalar parafrazdır ve `text_rights: "unverified"` olarak işaretlidir.
- MEB soru kaynakları bu çalışmada incelenmedi.

### 2.5 Ölçülebilirlik uyarısı (tablet oyunu)
- BES, Müzik ve GS kazanımlarının çoğu fiziksel performans, şarkı söyleme veya sanatsal üretim gerektirir. Tablet oyunu bunların yalnız kavramsal kısmını destekleyebilir, kazanımın tamamını ölçemez.
- Şarkı söyleme veya konuşma (T.K.*, ENG S*) ölçümü mikrofon ve ses verisi gerektirir. Bu, çocuk güvenliği kuralı nedeniyle ayrı onay ister.
- DKAB'daki sure/dua okuma kazanımları (DKAB.6.1.4, 6.2.4, 6.3.5, 6.4.4) hassas içeriktir. Pedagojik ve aile onayı ayrıca değerlendirilmeli.

## 3. 150 aday oyun ile doğrulanmış 6. sınıf kapsamının eşlemesi

Aday listesi `docs/GAME_CATALOG.json` (150 kayıt). Sınıflandırma:
- **IN**: Konu 6. sınıf kazanımında açıkça var.
- **PARTIAL**: Konu 6. sınıfta yalnız kısmen, araç olarak veya başka bir çerçevede var. Oyun yeniden kapsamlanmalı.
- **OUT**: Konu, okunan 6. sınıf programında yok. Ya başka sınıfta ya da hiç yok. Zorunlu kapsamdan çıkarılmalı veya "zenginleştirme" olarak işaretlenmeli.
- **N/A**: Müfredat konusu değil (genel tekrar, karma, bilimsel süreç becerisi).

### 3.1 Matematik (24 aday)
- **OUT:** G06-01-14 Denge Ustası (Eşitlik): "eşitlik" yalnız 5. sınıf bölümünde geçiyor, 6. sınıf sayfalarında hiç yok; denklem de yok.
- **PARTIAL:** G06-01-07 Kesir kavramı (6. sınıfta kesir-bölme ilişkisi MAT.6.1.6 var; temel kesir kavramı önceki sınıf), G06-01-11 Sayı doğrusu (yalnız temsil aracı, ayrı kazanım değil), G06-01-18 Çevre (çevre uzunluğu ağırlıkla 5. sınıf; 6. sınıfta çember uzunluğu MAT.6.4.4-6.4.5 var), G06-01-21 Grafikler (MAT.6.5.1-6.5.2 veri dağılımları; anahtar kavramda kök-yaprak gösterimi), G06-01-23 Olasılık (yalnız deneysel olasılık MAT.6.6.1; teorik olasılık kapsam dışı).
- **N/A:** G06-01-24 Karma problemler.
- **IN:** G06-01-01…06, 08, 09, 10, 12, 13, 15, 16, 17, 19, 20, 22.
- **Adayı olmayan 6. sınıf kazanımları:** Çemberde merkez açı ile yay uzunluğu (MAT.6.4.6), çember uzunluğu/π oranı (MAT.6.4.4-6.4.5; "Çevre" adayı buna dönüştürülebilir), paralel iki doğru ve kesen açıları (MAT.6.3.1-6.3.2; "Açılar" adayının kapsamı açıkça buna bağlanmalı), başkalarının istatistiksel yorumlarını tartışma (MAT.6.5.2), uzunluk-alan birim dönüşümü (MAT.6.4.1).

### 3.2 Fen Bilimleri (24 aday)
- **OUT:** G06-02-19 Ekolojik Ev (Yalıtım): ısı yalıtımı TYMM 6. sınıf içerik çerçevesinde yok. Yalnız elektrik yalıtımı geçiyor. Bu konu eski 2018 programına ait.
- **PARTIAL:** G06-02-08 Mikro Yolculuk (Vücut sistemleri): 6. sınıfta yalnız üreme ile denetleyici-düzenleyici sistemler (sinir, iç salgı) var. Sindirim, dolaşım, solunum ve boşaltım bu sınıfta yok (TYMM 7. sınıfta "Vücudumuzdaki Sistemler" ünitesi var). G06-02-15 Atom Atölyesi (Madde): 6. sınıf ünitesi maddenin ayırt edici özellikleri (genleşme, hâl değişim noktaları, yoğunluk). Tanecikli yapı yalnız öğrenme yaşantısında geçiyor, "atom" içerik çerçevesinde yok. G06-02-18 Termal Mühendis (Isı): yalnız genleşme-büzülme (FB.6.5.1).
- **N/A:** G06-02-24 Bilimsel yöntem (süreç becerisi; FB.6.3.3 hipotez kurma ile bağlanabilir).
- **IN:** Güneş sistemi ve tutulmalar (01-03), kuvvet ve hareket (04-07), üreme ve sistemler (09-11), ışık ve renk (12-14), hâl değişimi ve yoğunluk (16-17), elektrik (20-22), çevre (23).
- **Adayı olmayan 6. sınıf kazanımları:** Işığın soğurulması (FB.6.4.4), güneş enerjisi uygulamaları (FB.6.4.7), biyoçeşitlilik ve tehditleri (FB.6.7.1-6.7.2; "Yeşil Dünya" kısmen), ısınma yakıtlarının etkileri (FB.6.7.3; "Ekolojik Ev" buna dönüştürülebilir), ergenlik dönemi değişimleri (FB.6.3.8).

### 3.3 Türkçe (20 aday)
- **OUT:** G06-03-13 İsimler, G06-03-14 Sıfatlar, G06-03-15 Zamirler. Ek-1'de isim türleri, niteleyen/belirten yapılar ve ismin yerine geçen sözcükler 5. sınıf maddeleridir (DYS.DO.5.2-5.5). 6. sınıfta yalnız isim çekim ekleri (DYS.DO.6.4) var.
- **PARTIAL:** 01 Sözcükte anlam, 02 Gerçek-mecaz, 03 Eş-zıt anlam (T.O.6.5/T.O.6.20 söz varlığı kapsamında; sınıflar arası tabloda hangi anlam ilişkisinin 6. sınıfa ait olduğu sütun düzeninden kesin okunamadı, s. 42), 06 Cümlede anlam, 07 Neden-sonuç, 08 Amaç-sonuç (ayrı kazanım değil; T.O.6.8 basit çıkarım kapsamında), 09 Paragraf, 10 Ana fikir, 11 Yardımcı fikir (T.O.6.6, T.O.6.8, T.O.6.16 kapsamında), 12 Metin türleri (öyküleyici, bilgilendirici ve şiir; T.O.6.13/6.14/6.17).
- **IN:** 04 Deyimler, 05 Atasözleri (6. sınıf 1. tema s. 94'te deyim/atasözü anlam tahmini açıkça geçiyor), 16 Kök ve ekler (DYS.DO.6.1-6.4), 17 Yazım ve 18 Noktalama (T.Y.6.18), 19 Dinleme (T.D.*), 20 Yazma (T.Y.*).
- **Adayı olmayan 6. sınıf kazanımları:** Konuşma becerilerinin tamamı (T.K.6.1-6.24), ses özellikleri ve ses olayları (DYS.DO.6.5, S.DO.6.6, DYS.KY.6.2), söz sanatları (T.O.6.19, T.D.6.16), şiirin biçim özellikleri (T.O.6.17), görsel okuma (T.O.6.7), işlev temelli yapılar (zıtlık, olumsuzluk, sınıflandırma, eleştiri, değerlendirme; DYS.DO.6.7-6.10, DYS.KY.6.3-6.7), özetleme ve eleştirel okuma (T.O.6.21, T.O.6.23).

### 3.4 İngilizce (20 aday)
Year 6 (A2.2) temaları: School Life, Classroom Life, Personal Life, Family Life, Neighbourhood & City, World & Culture, Nature & Global Problems, Universe & Future.
- **OUT:** G06-04-04 Restaurant Manager, G06-04-10 Holiday Adventure, G06-04-13 Magic Library, G06-04-15 Shopping Challenge. Bunlar Year 6 alt temalarında yok, yalnız etkinlik örneklerinde geçiyor. G06-04-02 Time Traveller (Saatler): alt temada saat yok.
- **PARTIAL:** 03 Yiyecekler (World & Culture içinde "food types"), 06 Yol tarifi (Theme 5'te yer edatları ve yön tarifi etkinliği), 07 Hava durumu (yalnız Theme 8'de aşırı hava olayları kelimeleri), 08 Duygular (Personal Life'ta kişilik/karakter; duygu ifadesi genel beceri), 16 Hayvanlar (yalnız örnek bağlamı), 20 Cümle kurma (G1/W4 genel).
- **IN:** 01 Günlük yaşam (Classroom Life rutinleri), 05 Şehir (Theme 5), 09 Meslekler (Family Life), 11 Geçmiş zaman (Theme 5-7'de Simple Past hedef dil yapısı), 12 Karşılaştırmalar (Theme 3'te comparative/superlative), 14 Çevre (Theme 7), 17 Kelime, 18 Dinleme, 19 Konuşma.
- **Adayı olmayan 6. sınıf temaları:** School Life (okul rolleri, millî gün ve kutlamalar), Personal Life (vücut, dış görünüş, kıyafet), 100-500 sayılar ve 1-50 sıra sayıları, ülkeler/milliyetler/diller, gezegenler ve gelecek (be going to / will), aile evleri, mahalle festivalleri, must/have to.

### 3.5 Sosyal Bilgiler (16 aday)
- **OUT (doğrulanmadı):** G06-05-06 İpek Yolu: 6. sınıf içerik çerçevesinde ve sayfalarında "İpek Yolu" geçmiyor. İslam medeniyetinin ticaret katkısı (SB.6.3.2) dolaylı bağ olabilir.
- **PARTIAL:** 09 İklim, 10 Yeryüzü şekilleri (SB.6.2.2 doğal-beşerî çevre ilişkisi içinde), 16 Uluslararası ilişkiler (yalnız Türk dünyasıyla kültürel iş birliği SB.6.2.3).
- **IN:** 01 Birey ve toplum, 02 Hak ve sorumluluklar, 03 Kültürel değerler, 04 Türk tarihi, 05 Orta Asya (Türkistan), 07 Medeniyetler, 08 Coğrafi konum, 11 Doğal kaynaklar, 12 Ekonomi, 13 Üretim-tüketim, 14 Demokrasi, 15 Bilim ve teknoloji.
- **Adayı olmayan 6. sınıf kazanımları:** Toplumsal sorunlarda müzakere (SB.6.1.3), dijital vatandaşlık (SB.6.4.3), patent ve telif (SB.6.6.2), İslamiyet'in kabulüyle değişim (SB.6.3.3), Anadolu'nun Türkleşmesi (SB.6.3.4), yatırım-pazarlama projesi (SB.6.5.3; "Genç Girişimci" buna bağlanabilir).

### 3.6 Din Kültürü ve Ahlak Bilgisi (10 aday)
- **OUT:** G06-06-04 Namaz: TYMM'de 5. sınıf ünitesi ("Namaz"). G06-06-06 Zararlı alışkanlıklardan korunma: 6. sınıf sayfalarında karşılığı yok.
- **PARTIAL:** 03 İbadet bilgisi (6. sınıfta yalnız oruç; DKAB.6.2.*), 05 Temel dinî kavramlar (vahiy, nübüvvet, risalet; DKAB.6.1.2), 07 Yardımlaşma (açık kazanım yok; merhamet DKAB.6.3.2 ile ilişkilendirilebilir).
- **N/A:** 10 Genel tekrar.
- **IN:** 01 Peygamberler, 02 İlahi kitaplar, 08 Ahlaki değerler, 09 Kültürel miras (DKAB.6.5.1).
- **Adayı olmayan 6. sınıf kazanımları:** Ramazan ve oruç ünitesi (DKAB.6.2.*; şu an yalnız "İbadet bilgisi" kısmen karşılıyor), Peygamberliğinden önce Hz. Muhammed ünitesi (DKAB.6.4.*), vatan sevgisi (DKAB.6.3.4), sure ve dua anlamları (hassas içerik; bkz. 2.5).

### 3.7 Bilişim Teknolojileri ve Yazılım (12 aday)
- **OUT:** G06-07-01 Donanım, G06-07-02 İşletim sistemleri, G06-07-03 Dosya yönetimi. Bunlar programın 5. sınıf bölümünde yoğun (ör. "işletim sistemi" 5. sınıfta 5 kez, 6. sınıfta 0). 6. sınıf içerik çerçevesinde yoklar.
- **PARTIAL:** 06 Dijital vatandaşlık (BTY.6.4.1 bilişim etiği), 07 Şifre güvenliği (BTY.6.4.3 siber güvenlik), 08 Algoritmalar ("algoritma" 6. sınıf sayfalarında geçmiyor; blok programlamada planlama BTY.6.6.2 içinde).
- **IN:** 04 İnternet, 05 Güvenli internet, 09 Döngüler, 10 Koşullar, 11 Hata ayıklama, 12 Blok kodlama (BTY.6.6.*).
- **Adayı olmayan 6. sınıf kazanımları:** Tablolama, veri analizi ve görselleştirme (BTY.6.2.1-6.2.4), ses ve video düzenleme (BTY.6.2.5-6.2.10), yenilikçi teknolojiler (BTY.6.1.*), telif ve lisans türleri (BTY.6.4.2, 6.4.4), yapay zekâ ünitesi (BTY.6.5.*, BTY6.6.3), iletişim teknolojilerini sınıflandırma (BTY.6.3.2-6.3.3). Bunlar 6. sınıf saatinin büyük bölümünü oluşturuyor (yapay zekâ 10, dijital ürün 12 saat).

### 3.8 Görsel Sanatlar (8 aday)
- **OUT:** G06-08-01 Renk teorisi, G06-08-02 Renk uyumu (6. sınıfta "Renk ve Estetik" teması portre ve merkezî kompozisyonla ilgili; renk kuramı içerik çerçevesinde yok), G06-08-03 Perspektif, G06-08-05 Işık ve gölge (6. sınıf içerik çerçevesinde yok).
- **PARTIAL:** 06 Desen (motif ve stilizasyon GS.6.2.2; ebru desenleri öğrenme yaşantısında), 07 Sanat tarihi (çağdaş Türk resminde hat GS.6.3.1; müze GS.6.7.1), 08 Görsel tasarım (modern kaligrafik tasarım GS.6.3.2, biyomimetik GS.6.1.1).
- **IN:** 04 Kompozisyon (GS.6.4.1 simetrik üçgen, GS.6.5.1 merkezî).
- **Adayı olmayan 6. sınıf kazanımları:** Biyomimetik (GS.6.1.1), kültürlerin görsel mesajları (GS.6.2.1), natürmort, portre, Cumhuriyet değerleri temalı üretim (GS.6.6.1), müze türleri ve geri dönüşüm müzesi (GS.6.7.*).

### 3.9 Müzik (8 aday)
- **OUT:** G06-09-06 Melodi, G06-09-08 Beste (6. sınıfta melodi oluşturma veya beste kazanımı yok).
- **PARTIAL:** 02 Ritim (nota/sus değerleri ve 4/4 ölçü, MÜZ.6.1.6), 03 Tempo (yalnız öğrenme yaşantısında "ritmik yapı (tempo)"), 04 Müzik aletleri (Türk müziği çalgı toplulukları MÜZ.6.2.3), 05 Ses özellikleri (yalnız gürlük terimleri), 07 Dünya müziği (6. sınıf Türk müziği türlerine odaklanıyor, MÜZ.6.2.1).
- **IN:** 01 Notalar (MÜZ.6.1.6: birlik/ikilik nota, re-si arası sesler).
- **Adayı olmayan 6. sınıf kazanımları:** İstiklâl Marşı'nı nefes yerleriyle söyleme (MÜZ.6.1.1), şarkı söyleme kazanımları (ses kaydı gerektirir, bkz. 2.5), Atatürk ve Türk müziği (MÜZ.6.2.5), bedensel hareketle eşlik.

### 3.10 Beden Eğitimi ve Spor (8 aday)
- **OUT:** G06-10-03 Voleybol (file ve duvar oyunları 7. sınıf teması), G06-10-05 Atletizm (6. sınıfta ayrı tema yok; para atletizm yalnız engelli sporlarında örnek).
- **PARTIAL:** 01 Spor kuralları, 07 Takım çalışması, 08 Fair play (kesitsel; ayrı kazanım değil), 06 Isınma (fiziksel uygunluk teması içinde, BES.6.1.1).
- **IN:** 02 Basketbol, 04 Futbol (hücum oyunları BES.6.5.*).
- **Adayı olmayan 6. sınıf kazanımları:** Fiziksel uygunluk-zindelik ilişkisi ve temel ilk yardım (BES.6.1.2-6.1.3), destekleyici teknolojiler (BES.6.1.4), hedef oyunları (BES.6.2.*), engelli sporları (BES.6.3.*), Atatürk ve spor, halk oyunları ve geleneksel oyunlar (BES.6.4.*).
- Not: Katalogda iki ayrı aday aynı adı taşıyor: "Takım Menajeri" (G06-01-22 ve G06-10-04).

### 3.11 Sayısal özet (ajan sınıflandırması, öğretmen onayı yok)

| Ders | Aday | IN | PARTIAL | OUT | N/A |
|---|---|---|---|---|---|
| MAT | 24 | 17 | 5 | 1 | 1 (Karma) |
| FEN | 24 | 19 | 3 | 1 | 1 |
| TR | 20 | 7 | 10 | 3 | 0 |
| ING | 20 | 9 | 6 | 5 | 0 |
| SB | 16 | 12 | 3 | 1 | 0 |
| DKAB | 10 | 4 | 3 | 2 | 1 |
| BTY | 12 | 6 | 3 | 3 | 0 |
| GS | 8 | 1 | 3 | 4 | 0 |
| MUZ | 8 | 1 | 5 | 2 | 0 |
| BES | 8 | 2 | 4 | 2 | 0 |
| **Toplam** | **150** | **78** | **45** | **24** | **3** |

Not: G06-01-23 Olasılık PARTIAL sayıldı (yalnız deneysel olasılık 6. sınıfta). 150 sayısı zorunlu hedef değildir.

## 4. Önerilen sonraki adımlar
1. Resmî 2026-2027 ortaokul haftalık ders çizelgesini kullanıcı veya yetkili kişi tarayıcıdan indirip projeye kaynak bilgisiyle versin. Ajan erişim engelini aşmadı.
2. OUT adayları zorunlu kapsamdan çıkarılsın veya "zenginleştirme" etiketiyle ayrılsın. PARTIAL adaylar ilgili 6. sınıf koduna göre yeniden kapsamlansın.
3. Adayı olmayan kazanımlar için yeni oyun veya mevcut adaylara seviye eklensin (özellikle BTY yapay zekâ/tablolama, TR konuşma ve ses bilgisi, ING School/Personal Life, FEN soğurma ve biyoçeşitlilik).
4. Türkçe söz varlığı sütun ataması (s. 42) ve Rehberlik dersi programı ayrıca okunsun.
5. Kazanım eşlemeleri gerçek öğretmen incelemesinden geçirilsin. Bu rapordaki eşleme ajan çıkarımıdır.
