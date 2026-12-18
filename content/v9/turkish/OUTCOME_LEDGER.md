# 6. Sınıf Türkçe — Öğrenme Çıktısı Sahiplik Defteri (OUTCOME_LEDGER)

> Durum: **öneri — sahip onayı bekliyor.** Radyo Dedektifi (G06-03-19) sahipliği SABİT. Makine okunur sürüm: `OUTCOME_LEDGER.json`. Gerçek öğrenci/öğretmen doğrulaması yoktur.

## 1. Kaynak
- Ortaokul Türkçe Dersi Öğretim Programı (Türkiye Yüzyılı Maarif Modeli), 2026-2027
- URL: https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf
- SHA-256: `f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a`
- Sayfalar (PDF sırası = basılı numara): 9. Tablo s.32–56 (Dinleme 32–37, Okuma 38–44, Konuşma 45–51, Yazma 52–56); 6. sınıf temaları s.90–125; Ek 1 dil yapıları s.198–202 (6. sınıf s.199); DYS ilkeleri s.8–9; Ek 4 büyük harf s.244.
- Yöntem: pypdf koordinatlı çıkarım. Süreç bileşenleri (a, b, c, ç, d) tüm sınıflar için ortaktır; sınıfa özgü olan 6. sınıf sütunundaki açıklamadır. Çok sütunlu satırlar elle doğrulandı.

## 2. Sayılar
| Beceri | Çıktı | Bileşen |
|---|---:|---:|
| Dinleme/İzleme | 23 | 59 |
| Okuma | 25 | 62 |
| Konuşma | 24 | 64 |
| Yazma | 19 | 49 |
| **Toplam** | **91** | **234** |
| İşlev temelli dil yapıları (DYS, Ek 1; ölçmeye dâhil değil) | 18 | — |

Her bileşenin tam olarak bir birincil sahibi var (doğrulandı). Öksüz bileşen: **0** (öneriler uygulanırsa). Harfli bileşeni olmayan çıktılar `*` ile; T.Y.6.18, 6. sınıf notuna göre **yazım / noktalama** olarak iki türetilmiş alt kaleme bölündü.

## 3. Dil bilgisi konuları 6. sınıf programında nerede?
Programda dil bilgisi ayrı öğrenme çıktısı **değildir**; "işlev temelli dil yapıları ve söz varlığı" (DYS) ilgili temada metinden belirleme + anlatmada kullanma olarak işlenir ve **ölçme-değerlendirmeye dâhil edilmez** (s.8).

| Konu | 6. sınıfta yeri | Durum |
|---|---|---|
| İsim (türleri) | Yok. İsim türleri DYS.DO.5.2, isim-fiil DYS.DO.5.1 (5. sınıf). 6. sınıfta yalnız isim çekim ekleri DYS.DO.6.4/KY.6.1 (4. tema) | G06-03-13 kapsam dışı → yeniden kapsamlandırma |
| Sıfat | Yok. Niteleyen/belirten yapılar DYS.DO.5.3 (5. sınıf) | G06-03-14 kapsam dışı |
| Zamir | Yok. İsmin yerine geçen söz varlığı DYS.DO.5.5 (5. sınıf); gönderim DYS.DO.8.1 (8. sınıf) | G06-03-15 kapsam dışı |
| Kök-ek, yapım-çekim | DYS.DO.6.1, 6.2 (2. tema), 6.3 (3. tema); ekler ezberletilmez | kapsamda (G06-03-16) |
| Ses bilgisi, ses olayları | DYS.DO.6.5 (1. tema), DYS.DO.6.6/KY.6.2 (4–6. tema) | kapsamda (G06-03-16) |
| Fiil çekimi (kip, kişi) | Yok; DYS.DO.7.1 (7. sınıf) | kapsam dışı |
| Yazım | T.Y.6.18 6. sınıf notu: büyük harf (Ek 4 C.13–18, C.20–26), dA/-DA, ki/-ki, mI, kısaltmalar ve ekleri | kapsamda (G06-03-17) |
| Noktalama | T.Y.6.18 6. sınıf notu: virgül, noktalı virgül, iki nokta, kısa çizgi, eğik çizgi, yay ayraç, kesme işareti | kapsamda (G06-03-18) |
| Söz sanatları | T.O.6.19/T.D.6.16 (tanıma) ve T.K.6.21/T.Y.6.16 (kullanma): karşıtlık, abartma, kişileştirme, konuşturma, benzetme | kapsamda (02, 04, 19) |
| Söz varlığı (gerçek-mecaz-terim) | T.O.6.20 6. sınıf notu | kapsamda (02) |
| Eş/zıt anlam, deyim, atasözü (tanıma) | T.O.5.20 (5. sınıf) odağı; 6. sınıfta kullanım: T.K.6.20/T.Y.6.15 notu (yanlış anlamda kullanmama), T.K.6.21/T.Y.6.16 bileşen a (örtük ileti) | üretim olarak kapsamda (03, 04, 05) |
| Bağlantı ifadeleri (cümlede anlam) | T.K.6.22/T.Y.6.17 6. sınıf: sınırlandırma, varsayım, vurgulama, kesinlik, şart, zıtlık, olasılık; DYS zıtlık/olumsuzluk | kapsamda (06) |
| Neden-sonuç / amaç-sonuç dil yapıları | Sebep-sonuç DYS.DO.7.12 (7. sınıf), amaç DYS.DO.5.7 (5. sınıf); 6. sınıfta yalnız T.O.6.8 çıkarım notu | dil yapısı olarak kapsam dışı |

## 4. Oyun sahiplik özeti
| Oyun | Mevcut konu (bayrak) | Birincil | İkincil (sınırlı) | Çekirdek mekanik | Onay |
|---|---|---|---|---|---|
| 01 Kelime Dedektifi | Sözcükte anlam (PARTIAL) | T.O.6.5 | T.O.6.20 | Bilinmeyen sözcüğün çevresinden ipucu kartı topla → anlam tahmini + gerekçe → oyun içi özgün sözlükte doğrula/düzelt (T.O.6.5 a-b-c). | — |
| 02 İki Anlamlı Dünya | Gerçek ve mecaz (PARTIAL) | T.O.6.19, T.O.6.20 | T.O.6.8, T.O.6.5 | Aynı ifadeyi 'gerçek' ve 'mecaz' sahnelerinde canlandır, bağlama uyan anlamı (gerçek/mecaz/terim) kanıtla; metindeki söz sanatını bul ve anlatıma katkısını açıkla. | — |
| 03 Kelime Eşleştirme | Eş ve zıt anlam (PARTIAL) | T.Y.6.15 | T.O.6.20, T.K.6.20 | Kendi/editlenen kısa yazıda sözcük seç-değiştir: anlamı koruyan ya da güçlendiren sözcüğü (eş/yakın/zıt, yaygınlaşmamış yabancı sözcüğün Türkçesi) yerleştir, yanlış anlamda kullanılanı düzelt (T.Y.6.15). | **gerekli** |
| 04 Deyimler Ülkesi | Deyimler (IN) | T.K.6.21, T.Y.6.16 | T.O.6.20, T.K.6.20, T.Y.6.15, T.O.6.19 | Karakterin açık mesajını örtük ifadeye (deyim, mecaz, 6. sınıf söz sanatı) ya da örtük ifadeyi açık mesaja çevir; konuşma balonunda ve kısa yazıda bağlama uygun yerleştir (T.K.6.21, T.Y.6.16). | — |
| 05 Bilgelik Hazinesi | Atasözleri (IN) | T.K.6.1, T.K.6.7, T.K.6.20 | T.O.6.20, T.K.6.21 | Durum kartı çek → uygun atasözünü seç ve neden uyduğunu söyle → kısa doğaçlama sözlü mesajda (açılış-söz sırası-kapanış kalıplarıyla) doğru kullan; yanlış anlamda kullanılmış atasözünü düzelt (yerel ses kaydı, rubrik). | — |
| 06 Mesaj Dedektifi | Cümlede anlam (PARTIAL) | T.O.6.6, T.K.6.22, T.Y.6.17, DYS.DO.6.7, DYS.DO.6.8, DYS.KY.6.3, DYS.KY.6.4, DYS.KY.6.8 | T.O.6.8 | Bağlantı ifadesini değiştir-gör: aynı mesajın kesin/olası/şartlı/sınırlı/vurgulu/varsayımlı/zıt/olumsuz sürümlerinin anlam farkını açıkla; açıkça söyleneni metinden kanıtla; cümleyi kendi sözleriyle yeniden kur. | — |
| 07 Olay Zinciri | Neden-sonuç (PARTIAL) | T.O.6.8, T.O.6.13 | T.O.6.16, T.O.6.9 | Olay kartlarını zincire diz; her halkada metinde açıkça yazmayan nedeni/sonucu/amacı/koşulu/ihtimali sınırlı bölümden kanıt cümlesiyle çıkar; şahıs-mekân-zaman-olay örgüsü ilişkilerini haritala. | — |
| 08 Görev Planlayıcısı | Amaç-sonuç (PARTIAL) | T.O.6.24, T.K.6.2, T.K.6.3, T.K.6.5, T.K.6.9, T.K.6.23 | T.O.6.8 | Metinde çözümüyle verilen görevi incele → alternatif plan üret → en uygununu gerekçelendir → planı görsel destekli sözlü sunum olarak (plan-hazırlık-prova-sunum, beden dili) yerel kayıtla sun. | **gerekli** |
| 09 Gizli Mesaj | Paragraf (PARTIAL) | T.O.6.15, T.O.6.16, T.O.6.21, T.Y.6.10 | T.O.6.6, T.O.6.9, T.Y.6.3 | Karışık metin parçalarını giriş-gelişme-sonuç / serim-düğüm-çözüm akışına yerleştir, kopuk geçişi bul, anahtar kelimeleri çıkar, önemli-önemsiz ayırıp kendi cümleleriyle yazılı özet çıkar. | — |
| 10 Hikâye Dedektifi | Ana fikir (PARTIAL) | T.O.6.1, T.O.6.3, T.O.6.4, T.O.6.9, T.O.6.25, T.K.6.10, T.Y.6.6 | T.O.6.6, T.O.6.23 | Vaka dosyası: başlık/görselden gerekçeli hipotez kur → okuma materyali ve stratejisi seç → metnin bütününden kanıt toplayıp doğrudan söylenmeyen konu/ana fikir/ana duygu/karakter özelliğini çıkar → tahminini raporda yaz/söyle → … | — |
| 11 Kanıt Avcısı | Yardımcı fikir (PARTIAL) | T.O.6.22, T.O.6.23, T.K.6.16, T.Y.6.11, T.Y.6.12, T.Y.6.13, DYS.DO.6.10, DYS.KY.6.6, DYS.KY.6.7 | T.O.6.18, T.O.6.8 | Ölçüt seç → metinden kanıt kartı topla → başlığı/iddiayı/örneği tart: olumlu-olumsuz yargı + gerekçe/alternatif; tartışmada tutarsız görüşü tespit edip çürüt; yargını yazılı/sözlü ifade et. | — |
| 12 Yazarlar Kulübü | Metin türleri (PARTIAL) | T.O.6.14, T.O.6.17, T.O.6.18, T.K.6.19, T.Y.6.3, T.Y.6.14 | T.O.6.13, T.O.6.16 | Yazar atölyesi: örnek metnin iskeletini (tanıtıcı / karşılaştırma-zıtlık yapı, paragraf türü, düşünceyi geliştirme yolu, şiirin mısra-dörtlük-hece düzeni) sök; aynı yapıyı amaca göre seçip kendi paragrafında/konuşmasında kur. | — |
| 13 Sözcük Şehri | İsimler (OUT) | T.O.6.7, T.Y.6.4, DYS.DO.6.4, DYS.KY.6.1 | DYS.DO.6.1, T.Y.6.18 | Şehir haritası, kroki, tabela ve grafik simgeleri okuyup (görsel anlam) yol tarifini isim çekim ekleriyle (-e/-de/-den, iyelik, ilgi, çoğul, soru) yaz; tarifini görsel-yazı-ses öğeleriyle destekleyen şehir rehberi sayfası kur. | **gerekli** |
| 14 Karakter Tasarımcısı | Sıfatlar (OUT) | T.O.6.10, T.O.6.12, T.K.6.11, T.Y.6.7, T.Y.6.9 | T.O.6.13, T.O.6.9 | İki karakteri/metni özellik tablosunda karşılaştır (benzerlik-farklılık; metinler arası dil: kelime seçimi, cümle uzunluğu) ve bir olayı seçilen karakterin bakış açısıyla genişletip daraltarak yeniden yaz/anlat. | **gerekli** |
| 15 Kim Kimdir? | Zamirler (OUT) | T.O.6.11, T.K.6.12, T.Y.6.8, DYS.DO.6.9, DYS.KY.6.5 | — | Ölçüt kartı seç (tür, nitelik, gerçek-hayal, öznel-nesnel, öncelik-sonralık) → metindeki kişi/varlık/bilgi kartlarını grupla → grupları adlandır → '-A göre / -A bakımından' yapılarıyla sınıflamayı konuşarak/yazarak sun. | **gerekli** |
| 16 Kelime Fabrikası | Kök ve ekler (IN) | DYS.DO.6.1, DYS.DO.6.2, DYS.DO.6.3, DYS.DO.6.5, DYS.DO.6.6, DYS.KY.6.2 | DYS.DO.6.4 | Kök + ek parçalarını fabrika bandında birleştir; her ekin anlamı nasıl değiştirdiğini metindeki örnekten keşfet; ünlü uyumu ve ses olaylarını (yumuşama, benzeşme, düşme, türeme, yardımcı ünsüz) makinenin uyarısıyla düzelt; … | — |
| 17 Editör Masal | Yazım (IN) | T.Y.6.18[Y18-yazım] | T.Y.6.2, T.Y.6.15 | Gazete sayfasında hatalı yazımı bul → hangi kural (Ek 4 büyük harf maddesi, dA/ki/mI, kısaltma eki) olduğunu seç → düzelt ve kuralı kendi cümlesiyle açıkla; ek mi bağlaç mı testini uygula. | — |
| 18 Noktalama Polisi | Noktalama (IN) | T.O.6.2, T.K.6.8, T.Y.6.18[Y18-noktalama] | — | Yanlış/eksik noktalanmış metni işaretle → her işaretin anlama ve okuyuşa etkisini (durak, vurgu, tonlama) sesli okuyarak dene → kendi okuyuşunu dinleyip akıcılık kontrol listesiyle değerlendir (yerel kayıt). | — |
| 19 Radyo Dedektifi | Dinleme (IN) | T.D.6.1, T.D.6.2, T.D.6.3, T.D.6.4, T.D.6.5, T.D.6.6, T.D.6.7, T.D.6.8, T.D.6.9, T.D.6.10, T.D.6.11, T.D.6.12, T.D.6.13, T.D.6.14, T.D.6.15, T.D.6.16, T.D.6.17, T.D.6.18, T.D.6.19, T.D.6.20, T.D.6.21, T.D.6.22, T.D.6.23, T.K.6.4, T.K.6.13, T.K.6.14, T.K.6.15, T.K.6.17, T.K.6.24 | — | Sesli ipuçlarından vakayı çöz: radyo, pin, kartlar, ip panosu, sözlük, frekans, iki kanal, özet makinesi, jüri masası, çözüm ofisi, muhabir mikrofonu, ekran (SABİT, SPEC.md). | — |
| 20 Hikâye Stüdyosu | Yazma (IN) | T.K.6.6, T.K.6.18, T.Y.6.1, T.Y.6.2, T.Y.6.5, T.Y.6.19 | T.Y.6.3, T.O.6.13, T.Y.6.18, T.Y.6.17 | Stüdyoda hikâye üret: hedef kitle/ortam planı → taslak → gözden geçirme → paylaşma; alışılmışın dışında unsurları kurgulayıp (geriye dönüş, beklenmedik son) yaz ve hazırlıklı sesli anlatım yap; seçki dosyasında süreci değerlendir. | — |

## 5. Çıktı → sahip tablosu
| Kod | Resmî kısa ad | Bileşenler | 6. sınıf notu | Birincil | İkincil | s. |
|---|---|---|---|---|---|---:|
| T.D.6.1 | Dinlemede/izlemede materyal seçimini yönetebilme | a, b | — | 19 Radyo Dedektifi | — | 32 |
| T.D.6.2 | Dinlemede/izlemede strateji, yöntem ve teknik seçimlerini yönetebilme | a, b | Bilişsel stratejiler: çıkarım yapma, soru sorma, metin yapılarının analizi ve bilgileri organize etme (tanıtıcı, karşılaştırma-zıtlık). … | 19 Radyo Dedektifi | — | 32 |
| T.D.6.3 | Dinleyeceğinin/izleyeceğinin içeriğine yönelik tahminde bulunabilme | a, b, c | — | 19 Radyo Dedektifi | — | 32 |
| T.D.6.4 | Dinlediğinde/izlediğinde geçen anlamını bilmediği söz varlığı unsurlarının anlamını tahmin edebilme | a, b, c | — | 19 Radyo Dedektifi | — | 33 |
| T.D.6.5 | Dinlediğinin/izlediğinin yüzey anlamını belirleyebilme | a, b | — | 19 Radyo Dedektifi | — | 33 |
| T.D.6.6 | Basit çıkarımlar yoluyla dinlediğinin/izlediğinin derin anlamını belirleyebilme | a, b | — | 19 Radyo Dedektifi | — | 33 |
| T.D.6.7 | Üst düzey çıkarımlar yoluyla dinlediğinin/izlediğinin derin anlamını belirleyebilme | a, b | — | 19 Radyo Dedektifi | — | 33 |
| T.D.6.8 | Dinlediklerini/izlediklerini karşılaştırabilme | a, b, c | Metinler arası karşılaştırmada dinledikleri/ izledikleri ile diğer metinler kullanılan dil (kelime seçimleri, cümle uzunlukları vb.) … | 19 Radyo Dedektifi | — | 33 |
| T.D.6.9 | Dinlediğindeki/izlediğindeki unsurları sınıflandırabilme | a, b, c, ç | — | 19 Radyo Dedektifi | — | 34 |
| T.D.6.10 | Dinlediğini/izlediğini yorumlayabilme | a, b, c | — | 19 Radyo Dedektifi | — | 34 |
| T.D.6.11 | Öyküleyici metinde hikâye unsurlarını belirlemeye yönelik çözümleme yapabilme | a, b | — | 19 Radyo Dedektifi | — | 34 |
| T.D.6.12 | Bilgilendirici metinde metin yapılarından hareketle önemli bilgileri belirlemeye yönelik çözümleme yapabilme | a, b | Tanıtıcı, karşılaştırma-zıtlık metin yapıları. (5. sınıf: sıralı-kronolojik; 7. sınıf: sebep-sonuç ve problem-çözüm) | 19 Radyo Dedektifi | — | 34 |
| T.D.6.13 | Dinlediğinin/izlediğinin anahtar kelimelerini belirlemeye yönelik çözümleme yapabilme | a, b | — | 19 Radyo Dedektifi | — | 34 |
| T.D.6.14 | Dinlediğinin/izlediğinin bölümlerini belirlemeye yönelik çözümleme yapabilme | a, b | — | 19 Radyo Dedektifi | — | 35 |
| T.D.6.15 | Bilgilendirici metinde düşünceyi geliştirme yollarını belirlemeye yönelik çözümleme yapabilme | a, b | Tanık gösterme, sayısal verilerden yararlanma, tanımlama, karşılaştırma, benzetme ve örneklendirme. | 19 Radyo Dedektifi | — | 35 |
| T.D.6.16 | Dinlediğindeki/izlediğindeki söz sanatlarını belirlemeye yönelik çözümleme yapabilme | a, b | Karşıtlık, abartma, kişileştirme, konuşturma ve benzetme. (5. sınıf: kişileştirme, konuşturma, benzetme) | 19 Radyo Dedektifi | — | 35 |
| T.D.6.17 | Dinlediğinden/izlediğinden hareketle söz varlığını geliştirmeye yönelik çözümleme yapabilme | a, b | 6. sınıf sütununda ayrı not bulunamadı (belirsiz); ortak açıklama: eş, yakın, zıt, terim, gerçek, mecaz, eş sesli, çağrıştırdığı kelimeler, … | 19 Radyo Dedektifi | — | 35 |
| T.D.6.18 | Çoklu ortam ögelerine yönelik çözümleme yapabilme | a, b | — | 19 Radyo Dedektifi | — | 36 |
| T.D.6.19 | Dinlediğini/izlediğini özetleyebilme | a, b, c | — | 19 Radyo Dedektifi | — | 36 |
| T.D.6.20 | Dinlediğini/izlediğini değerlendirebilme | a, b, c, ç | Dinlediğinin/izlediğinin içeriğini (şahıs ve/ veya varlıklar ile bunların davranışları, karakter özellikleri, olay vb.; ileri sürülen … | 19 Radyo Dedektifi | — | 36 |
| T.D.6.21 | Dinlediğini/izlediğini eleştirebilme | a, b, c | Dinlediğinin/izlediğinin başlığını, içeriğini (şahıs ve/veya varlıklar ile bunların davranışları, karakter özellikleri, olay vb.; ileri … | 19 Radyo Dedektifi | — | 37 |
| T.D.6.22 | Dinlediğindeki/izlediğindeki probleme çözüm üretebilme | a, b, c, ç, d | Dinlediğinde/izlediğinde çözümüyle birlikte verilen bir probleme alternatif çözüm üretir. | 19 Radyo Dedektifi | — | 37 |
| T.D.6.23 | Dinleme/izleme sürecini değerlendirebilme | a, b | — | 19 Radyo Dedektifi | — | 37 |
| T.O.6.1 | Okumada materyal seçimini yönetebilme | a, b | — | 10 Hikâye Dedektifi | — | 38 |
| T.O.6.2 | Akıcı okuyabilme | * | Harfli bileşen yok. Açıklama: doğru okuma, okuma hızı, sesli okumada vurgu-tonlama-duraklamayı metin türü ve noktalamaya göre düzenleme; 5 … | 18 Noktalama Polisi | — | 38 |
| T.O.6.3 | Okumada strateji, yöntem ve teknik seçimlerini yönetebilme | a, b | Bilişsel stratejiler: çıkarım yapma, soru sorma, metin yapılarının analizi ve bilgileri organize etme (tanıtıcı, karşılaştırma-zıtlık). … | 10 Hikâye Dedektifi | — | 38 |
| T.O.6.4 | Okuyacağı metnin içeriğine yönelik tahminde bulunabilme | a, b, c | — | 10 Hikâye Dedektifi | — | 39 |
| T.O.6.5 | Metinde geçen anlamını bilmediği söz varlığı unsurlarının anlamını tahmin edebilme | a, b, c | — | 01 Kelime Dedektifi | 02 | 39 |
| T.O.6.6 | Metnin yüzey anlamını belirleyebilme | a, b | — | 06 Mesaj Dedektifi | 09, 10 | 39 |
| T.O.6.7 | Görselle iletilen anlamı belirleyebilme | a, b | — | 13 Sözcük Şehri | — | 39 |
| T.O.6.8 | Basit çıkarımlar yoluyla metnin derin anlamını belirleyebilme | a, b | — | 07 Olay Zinciri | 02, 06, 08, 11 | 39 |
| T.O.6.9 | Üst düzey çıkarımlar yoluyla metnin derin anlamını belirleyebilme | a, b | — | 10 Hikâye Dedektifi | 07, 09, 14 | 39 |
| T.O.6.10 | Okuduklarını karşılaştırabilme | a, b, c | Metinler arası karşılaştırmada, okunan metinler ile diğer metinler kullanılan dil (kelime seçimleri, cümle uzunlukları vb.) açısından … | 14 Karakter Tasarımcısı | — | 40 |
| T.O.6.11 | Metindeki unsurları sınıflandırabilme | a, b, c, ç | — | 15 Kim Kimdir? | — | 40 |
| T.O.6.12 | Metni yorumlayabilme | a, b, c | — | 14 Karakter Tasarımcısı | — | 40 |
| T.O.6.13 | Öyküleyici metinde hikâye unsurlarını belirlemeye yönelik çözümleme yapabilme | a, b | — | 07 Olay Zinciri | 12, 14, 20 | 40 |
| T.O.6.14 | Bilgilendirici metinde metin yapılarından hareketle önemli bilgileri belirlemeye yönelik çözümleme yapabilme | a, b | Tanıtıcı, karşılaştırma-zıtlık metin yapıları. (5. sınıf: sıralı-kronolojik; 7. sınıf: sebep-sonuç ve problem-çözüm). Çalışmalar paragraf … | 12 Yazarlar Kulübü | — | 41 |
| T.O.6.15 | Metnin anahtar kelimelerini belirlemeye yönelik çözümleme yapabilme | a, b | — | 09 Gizli Mesaj | — | 41 |
| T.O.6.16 | Metnin bölümlerini belirlemeye yönelik çözümleme yapabilme | a, b | — | 09 Gizli Mesaj | 07, 12 | 41 |
| T.O.6.17 | Şiirin biçim özelliklerini belirlemeye yönelik çözümleme yapabilme | a, b | Mısra, dörtlük gibi dış yapı özellikleri ve ahenk unsurlarından ölçü (hece ölçüsü); ayrıntıya girilmez. (7. sınıf: ses tekrarları) | 12 Yazarlar Kulübü | — | 41 |
| T.O.6.18 | Bilgilendirici metinde düşünceyi geliştirme yollarını belirlemeye yönelik çözümleme yapabilme | a, b | Tanık gösterme, sayısal verilerden yararlanma, tanımlama, karşılaştırma, benzetme ve örneklendirme. | 12 Yazarlar Kulübü | 11 | 41 |
| T.O.6.19 | Metindeki söz sanatlarını belirlemeye yönelik çözümleme yapabilme | a, b | Karşıtlık, abartma, kişileştirme, konuşturma ve benzetme. (5. sınıf: kişileştirme, konuşturma, benzetme) | 02 İki Anlamlı Dünya | 04 | 42 |
| T.O.6.20 | Metinden hareketle söz varlığını geliştirmeye yönelik çözümleme yapabilme | a, b | Gerçek, mecaz, terim anlamlı kelimeler. (5. sınıf odağı: eş, yakın, zıt anlamlı ve eş sesli kelimeler; çağrıştırdığı kelimeler, atasözü, … | 02 İki Anlamlı Dünya | 01, 03, 04, 05 | 42 |
| T.O.6.21 | Okuduğunu özetleyebilme | a, b, c | — | 09 Gizli Mesaj | — | 42 |
| T.O.6.22 | Okuduğunu değerlendirebilme | a, b, c, ç | Metnin içeriğini (şahıs ve/veya varlıklar ile bunların davranışları, karakter özellikleri, olay vb.; ileri sürülen görüşler, ana düşünce ve … | 11 Kanıt Avcısı | — | 43 |
| T.O.6.23 | Metni eleştirebilme | a, b, c | Metnin başlığını, içeriğini (şahıs ve/veya varlıklar ile bunların davranışları, karakter özellikleri, olay vb.; ileri sürülen görüşler, ana … | 11 Kanıt Avcısı | 10 | 43 |
| T.O.6.24 | Metindeki probleme çözüm üretebilme | a, b, c, ç, d | Metinde çözümüyle birlikte verilen bir probleme alternatif çözüm üretir. | 08 Görev Planlayıcısı | — | 44 |
| T.O.6.25 | Okuma sürecini değerlendirebilme | a, b | — | 10 Hikâye Dedektifi | — | 44 |
| T.K.6.1 | Konuşma sürecini yönetebilme | a, b | — | 05 Bilgelik Hazinesi | — | 45 |
| T.K.6.2 | Konuşmada yöntem ve teknik seçimlerini yönetebilme | a, b | — | 08 Görev Planlayıcısı | — | 45 |
| T.K.6.3 | Konuşmasında amaç ve içeriğe yönelik seçimlerini yönetebilme | a, b | Konuşma amacını (bilgilendirme, olaya dayalı anlatım, mizahi) göz önüne alarak içeriğe yönelik seçim yapar. Olaya dayalı, betimleyici, … | 08 Görev Planlayıcısı | — | 45 |
| T.K.6.4 | İletişimi sürdürmek amacıyla soru sorabilme | a, b | Sözde soru [cevap alma amacı gütmeyen; anlamı güçlendirmek, duygu (şaşma, kınama, özlem, rica vb.) aktarmak, bir düşünceyi onaylatmak vb. … | 19 Radyo Dedektifi | — | 46 |
| T.K.6.5 | Konuşmasında çoklu ortam ögeleriyle içerik oluşturabilme | a, b, c | — | 08 Görev Planlayıcısı | — | 46 |
| T.K.6.6 | Yaratıcı konuşma yapabilme | a, b, c | — | 20 Hikâye Stüdyosu | — | 46 |
| T.K.6.7 | Hazırlıksız konuşma yapabilme | a, b | — | 05 Bilgelik Hazinesi | — | 46 |
| T.K.6.8 | Konuşmasında sesini uygun şekilde kullanabilme | * | Nefes kontrolünü diyafram aracılığıyla sağlar. Sesleri doğru boğumlayarak anlaşılır konuşma çalışmaları yapar. Kelimeleri doğru telaffuz … | 18 Noktalama Polisi | — | 47 |
| T.K.6.9 | Sözlü sunum yapabilme | a, b, c, d | — | 08 Görev Planlayıcısı | — | 47 |
| T.K.6.10 | Konuşmasında tahminlerinden yararlanabilme | a, b, c | — | 10 Hikâye Dedektifi | — | 47 |
| T.K.6.11 | Konuşmasında karşılaştırma yapabilme | a, b, c | — | 14 Karakter Tasarımcısı | — | 47 |
| T.K.6.12 | Konuşmasında sınıflandırma yapabilme | a, b, c, ç | — | 15 Kim Kimdir? | — | 48 |
| T.K.6.13 | Yorumunu sözlü olarak ifade edebilme | a, b, c | — | 19 Radyo Dedektifi | — | 48 |
| T.K.6.14 | Sözlü olarak özetleyebilme | a, b, c | — | 19 Radyo Dedektifi | — | 48 |
| T.K.6.15 | Değerlendirmesini sözlü olarak ifade edebilme | a, b, c, ç | — | 19 Radyo Dedektifi | — | 48 |
| T.K.6.16 | Sözlü olarak tartışabilme | a, b, c | — | 11 Kanıt Avcısı | — | 49 |
| T.K.6.17 | Eleştirisini sözlü olarak ifade edebilme | a, b, c | — | 19 Radyo Dedektifi | — | 49 |
| T.K.6.18 | Hazırlıklı konuşmasını yapılandırabilme | a, b, c, ç, d | — | 20 Hikâye Stüdyosu | — | 49 |
| T.K.6.19 | Düşünceyi geliştirme yollarını kullanarak konuşmasını yapılandırabilme | a, b | Düşünceyi geliştirme yollarından tanık gösterme ve sayısal verilerden yararlanmayı kullanır. Gerek görülmesi hâlinde önceki sınıf … | 12 Yazarlar Kulübü | — | 50 |
| T.K.6.20 | Konuşmasını zenginleştirecek biçimde söz varlığını kullanabilme | a, b | Türkçeyi doğru, güzel ve etkili kullandığı cümleler kurar: Sözcüğün yanlış anlamda kullanılmaması. Atasözü ve deyimlerin yanlış anlamda … | 05 Bilgelik Hazinesi | 03, 04 | 50 |
| T.K.6.21 | Konuşmasında açık ve örtük ifadeleri kullanabilme | a, b | Söz sanatlarından karşıtlık, abartma, kişileştirme, konuşturma, benzetmenin yanı sıra diğer örtük ileti unsurlarını kullanma ve iletileri … | 04 Deyimler Ülkesi | 05 | 50 |
| T.K.6.22 | Uygun bağlantı ifadelerini kullanabilme | * | Sınırlandırma ifade etme; Varsayım ifade etme; Vurgulama (önem) ifade etme; Kesinlik ifade etme; Şart ifade etme; Zıtlık ifade etme; … | 06 Mesaj Dedektifi | — | 51 |
| T.K.6.23 | Konuşmasında beden dilini kullanabilme | a, b, c | — | 08 Görev Planlayıcısı | — | 51 |
| T.K.6.24 | Konuşma sürecini değerlendirebilme | a, b | — | 19 Radyo Dedektifi | — | 51 |
| T.Y.6.1 | Yazma sürecini yönetebilme | a, b | — | 20 Hikâye Stüdyosu | — | 52 |
| T.Y.6.2 | Yazmada strateji, yöntem ve teknik seçimlerini yönetebilme | a, b | — | 20 Hikâye Stüdyosu | 17 | 52 |
| T.Y.6.3 | Yazısında içerik ve yapıya yönelik seçimlerini yönetebilme | a, b | Betimleme, tanıtma, öyküleme ve açıklama paragraf türlerinden; öyküleyici ve bilgilendirici (sıralı-kronolojik, tanıtıcı, … | 12 Yazarlar Kulübü | 09, 20 | 52 |
| T.Y.6.4 | Yazısında çoklu ortam ögeleriyle içerik oluşturabilme | a, b, c | — | 13 Sözcük Şehri | — | 52 |
| T.Y.6.5 | Yaratıcı yazı yazabilme | a, b, c | — | 20 Hikâye Stüdyosu | — | 53 |
| T.Y.6.6 | Yazılı üretim ve yazılı etkileşiminde tahminlerinden yararlanabilme | a, b, c | — | 10 Hikâye Dedektifi | — | 53 |
| T.Y.6.7 | Yazısında karşılaştırma yapabilme | a, b, c | — | 14 Karakter Tasarımcısı | — | 53 |
| T.Y.6.8 | Yazısında sınıflandırma yapabilme | a, b, c, ç | — | 15 Kim Kimdir? | — | 53 |
| T.Y.6.9 | Yorumunu yazılı olarak ifade edebilme | a, b, c | — | 14 Karakter Tasarımcısı | — | 53 |
| T.Y.6.10 | Yazılı olarak özetleyebilme | a, b, c | — | 09 Gizli Mesaj | — | 53 |
| T.Y.6.11 | Değerlendirmesini yazılı olarak ifade edebilme | a, b, c, ç | — | 11 Kanıt Avcısı | — | 54 |
| T.Y.6.12 | Yazılı üretiminde ve yazılı etkileşiminde tartışabilme | a, b, c | — | 11 Kanıt Avcısı | — | 54 |
| T.Y.6.13 | Eleştirisini yazılı olarak ifade edebilme | a, b, c | — | 11 Kanıt Avcısı | — | 54 |
| T.Y.6.14 | Düşünceyi geliştirme yollarını kullanarak metni yapılandırabilme | a, b | Düşünceyi geliştirme yollarından tanık gösterme ve sayısal verilerden yararlanmayı kullanır. Gerek görülmesi hâlinde önceki sınıf … | 12 Yazarlar Kulübü | — | 54 |
| T.Y.6.15 | Yazısını zenginleştirecek biçimde söz varlığını kullanabilme | a, b | Türkçeyi doğru, güzel ve etkili kullandığı cümleler kurar: Sözcüğün yanlış anlamda kullanılmaması. Atasözü ve deyimlerin yanlış anlamda … | 03 Kelime Eşleştirme | 04, 17 | 55 |
| T.Y.6.16 | Yazısında açık ve örtük ifadeleri kullanabilme | a, b | Söz sanatlarından karşıtlık, abartma, kişileştirme, konuşturma, benzetmenin yanı sıra diğer örtük ileti unsurlarını kullanma ve iletileri … | 04 Deyimler Ülkesi | — | 55 |
| T.Y.6.17 | Uygun bağlantı ifadelerini kullanabilme | * | Sınırlandırma ifade etme; Varsayım ifade etme; Vurgulama (önem) ifade etme; Kesinlik ifade etme; Şart ifade etme; Zıtlık ifade etme; … | 06 Mesaj Dedektifi | 20 | 55 |
| T.Y.6.18 | Yazım ve noktalama işaretleriyle ilgili kuralları uygulayabilme | Y18-yazım, Y18-noktalama | Virgül, noktalı virgül, iki nokta, kısa çizgi, eğik çizgi, yay ayraç ve kesme işareti. Büyük harflerin kullanımı, bitişik ve ayrı yazılan … | 17 Editör Masal / 18 Noktalama Polisi | 13, 20 | 56 |
| T.Y.6.19 | Yazma sürecini değerlendirebilme | a, b | — | 20 Hikâye Stüdyosu | — | 56 |

## 6. İşlev temelli dil yapıları (Ek 1, s.199) → sahip
| Kod | Madde (kısa) | Tema | Birincil | İkincil |
|---|---|---|---|---|
| DYS.DO.6.1 | Kelimelerin kökünü ve ekini ayırt eder. | 2 | 16 Kelime Fabrikası | 13 |
| DYS.DO.6.2 | Yapım ve çekim ekini ayırt eder. | 2 | 16 Kelime Fabrikası | — |
| DYS.DO.6.3 | Yapım eklerinin işlevlerini ayırt eder. Yapım ekleri ezberletilmez, kelime türetmenin mantığı kavratılır. | 3 | 16 Kelime Fabrikası | — |
| DYS.DO.6.4 | Çekim eklerinin işlevlerini ayırt eder. [İsim çekim ekleri (çoğul eki, hâl ekleri, ilgi (tamlayan) eki, … | 4 | 13 Sözcük Şehri | 16 |
| DYS.DO.6.5 | Seslerin özelliklerini ayırt eder. Ünlü ve ünsüzlerin nitelikleri, büyük ünlü uyumu üzerinde durulur. | 1 | 16 Kelime Fabrikası | — |
| DYS.DO.6.6 | Söz varlığı ve dil yapılarının birleşmesinde karşılaşılan yardımcı ünsüzleri (y, ş, s, n), pekiştirme … | 4,5,6 | 16 Kelime Fabrikası | — |
| DYS.DO.6.7 | Zıtlık ifade etme işlevli söz varlığını (ama, fakat, lakin, aksine, ancak, yoksa, aslında, hâlbuki, tam … | 5 | 06 Mesaj Dedektifi | — |
| DYS.DO.6.8 | Olumsuzluk ifade etme işlevli dil yapıları ve söz varlığını (-sIz, -mA, -mAz; maalesef, ne yazık ki ... vb.) … | 6 | 06 Mesaj Dedektifi | — |
| DYS.DO.6.9 | Sınıflandırma ifade etme işlevli dil yapıları ve söz varlığını (-A göre, -A bakımından; tür, çeşit, sınıf ... … | 3 | 15 Kim Kimdir? | — |
| DYS.DO.6.10 | Eleştiri ifade etme işlevli dil yapıları ve söz varlığını (-A göre, -Abilmek; bakımından, açısından ... … | 4,5 | 11 Kanıt Avcısı | — |
| DYS.KY.6.1 | Çekim eklerini işlevlerine uygun kullanır. | 4 | 13 Sözcük Şehri | — |
| DYS.KY.6.2 | Yardımcı ünsüzleri, pekiştirme ünsüzlerini ve ses olaylarını kullanır. | 4,5,6 | 16 Kelime Fabrikası | — |
| DYS.KY.6.3 | Zıtlık ifade etme işlevli söz varlığını işlevine uygun kullanır. | 5 | 06 Mesaj Dedektifi | — |
| DYS.KY.6.4 | Olumsuzluk ifade etme işlevli dil yapıları ve söz varlığını işlevine uygun kullanır. | 6 | 06 Mesaj Dedektifi | — |
| DYS.KY.6.5 | Sınıflandırma ifade etme işlevli dil yapıları ve söz varlığını işlevine uygun kullanır. | 3 | 15 Kim Kimdir? | — |
| DYS.KY.6.6 | Eleştiri ifade etme işlevli dil yapıları ve söz varlığını işlevine uygun kullanır. | 4,5 | 11 Kanıt Avcısı | — |
| DYS.KY.6.7 | Değerlendirme ifade etme işlevli dil yapıları ve söz varlığını (-DIr, -Abilir, -DIğI için; oldukça, kısmen … | 2 | 11 Kanıt Avcısı | — |
| DYS.KY.6.8 | Cümleleri kendi ifadeleriyle yeniden kurar. | 5 | 06 Mesaj Dedektifi | — |

## 7. Oyun konularında kapsam dışı kalemler
Eylem: **kaldır** (6. sınıf dışı, 7–8. sınıf) · **önceki sınıf tekrarı** (yalnız ön test/tekrar, ustalık hedefi değil) · **zenginleştirme** (isteğe bağlı, zorunlu kapsam dışı) · **başka oyuna taşı**.

**01 Kelime Dedektifi** — Sözcükte anlam
- Çok anlamlılık / gerçek-mecaz-terim ayrımı (v7 L1 'yüz') — T.O.6.20 6. sınıf odağı; İki Anlamlı Dünya'nın birincil alanı → *başka oyuna taşı (G06-03-02)* (PDF s.42)
- Eş sesli kelime alıştırması — T.O.5.20 (5. sınıf) odağı → *önceki sınıf tekrarı / zenginleştirme* (PDF s.42)

**02 İki Anlamlı Dünya** — Gerçek ve mecaz
- Eş/yakın/zıt, eş sesli, deyim-atasözü tanıma — T.O.5.20 (5. sınıf) odağı; 6. sınıf odağı gerçek-mecaz-terim → *önceki sınıf tekrarı* (PDF s.42)
- Söz sanatlarını konuşma/yazıda kullanma — T.K.6.21/T.Y.6.16 (G06-03-04) → *başka oyuna taşı*

**03 Kelime Eşleştirme** — Eş ve zıt anlam
- Eş-zıt anlam tanıma/eşleştirme alıştırması (ana döngü olarak) — T.O.5.20 (5. sınıf) odağı; 6. sınıfta yalnız yazıda kullanım (T.Y.6.15) olarak kapsamda → *önceki sınıf tekrarı (ön test) / ana döngüden çıkar* (PDF s.42, s.55)
- Sözcüğün yanlış yerde kullanılması, anlam belirsizliği, mantık hatası — T.Y.7.16 (7. sınıf) notu → *kaldır* (PDF s.55)

**04 Deyimler Ülkesi** — Deyimler
- Deyim-anlam eşleştirme / deyim sözlüğü ezberi (ana döngü olarak) — Deyim tanıma T.O.5.20 (5. sınıf) odağı; 6. sınıfta deyim, örtük ileti unsuru olarak kullanımda → *önceki sınıf tekrarı / ön test* (PDF s.42, s.50, s.55)

**05 Bilgelik Hazinesi** — Atasözleri
- Atasözü-anlam eşleştirme / ezber (ana döngü olarak) — T.O.5.20 (5. sınıf) odağı → *önceki sınıf tekrarı* (PDF s.42)
- Deyim-atasözü ayrımı tanım ezberi — çıktı değil; ayrım yalnız kullanım hatasını önlemek için → *ana döngüden çıkar*

**06 Mesaj Dedektifi** — Cümlede anlam
- Neden-sonuç cümlesi / sebep-sonuç dil yapıları — DYS.DO.7.12 (7. sınıf) → *kaldır* (PDF s.201)
- Amaç-sonuç cümlesi dil yapıları — DYS.DO.5.7 (5. sınıf) → *önceki sınıf tekrarı* (PDF s.198)
- Karşılaştırma cümlesi dil yapıları — DYS.DO.5.6 (5. sınıf) → *önceki sınıf tekrarı* (PDF s.198)
- Ayrıntılandırma, çıkarım, sonuca geldiğini, seçenek, sebep-sonuç, yeniden ifade bağlantı ifadeleri — T.K.7.23/T.Y.7.18 (7. sınıf) listesi → *kaldır* (PDF s.51, s.55)
- Öznel-nesnel yargı ayırma (ana döngü olarak) — T.O.6.11 sınıflandırma ölçütü; G06-03-15 birincil → *başka oyuna taşı*

**07 Olay Zinciri** — Neden-sonuç
- Sebep-sonuç metin yapısı — T.O.7.13 (7. sınıf) → *kaldır* (PDF s.41)
- 'çünkü, bu yüzden' gibi sebep-sonuç bağlayıcılarını dil yapısı olarak öğretme (v7 L2) — DYS.DO.7.12 (7. sınıf) → *kaldır / zenginleştirme* (PDF s.201)

**08 Görev Planlayıcısı** — Amaç-sonuç
- Amaç-sonuç dil yapıları (-mAk için, amacıyla) — DYS.DO.5.7 (5. sınıf) → *önceki sınıf tekrarı* (PDF s.198)
- Problem-çözüm metin yapısı — T.O.7.13 (7. sınıf) → *kaldır* (PDF s.41)
- Metindeki durumu kendisi problem olarak yapılandırma — T.O.7.25 notu (7. sınıf); 6. sınıf: çözümüyle verilen probleme alternatif → *kaldır* (PDF s.44)
- Problem çözümüne yönelik konuşma/yazma — T.K.7.18, T.Y.7.14 (7. sınıf, 6. sınıf kodu yok) → *kaldır* (PDF s.49, s.54)

**09 Gizli Mesaj** — Paragraf
- Konu/ana düşünce bulma (ana döngü olarak) — T.O.6.9 (G06-03-10) / T.O.6.6 (G06-03-06) → *başka oyuna taşı*
- Paragraf türü yazma — T.Y.6.3 (G06-03-12) → *başka oyuna taşı*
- Bilgilendirici metin yapısı çalışmasını paragraf düzeyinde yapma — T.O.6.14 notu: metin düzeyinde → *kaldır* (PDF s.41)

**10 Hikâye Dedektifi** — Ana fikir
- 'Başlık = ana fikir' yaklaşımı — kavram yanılgısı; başlık eleştirisi T.O.6.23 (G06-03-11) → *onarım görevi olarak kalır*

**11 Kanıt Avcısı** — Yardımcı fikir
- Yardımcı fikri bulma (tek başına) — T.O.6.8 notunda (G06-03-07); burada yardımcı düşünce/örneklerin değerlendirilmesi (T.O.6.22) → *başka oyuna taşı*
- İkna tekniklerini belirleme — T.O.7.19 (7. sınıf; 6. sınıf kodu yok) → *kaldır* (PDF s.42)
- Basılı/dijital medya metnini sorgulama — T.O.7.23 (7. sınıf) → *kaldır* (PDF s.43)
- Metnin dilini/organizasyonunu değerlendirme veya eleştirme — T.O.7.22/7.24 notu (7. sınıf); 6. sınıf: içerik (+ eleştiride başlık) → *kaldır* (PDF s.43)

**12 Yazarlar Kulübü** — Metin türleri
- Metin türlerini tanımlama/sınıflandırma (masal, fabl, anı…) — Öğrenme çıktısı değil; türler 3. Tablo'da araç → *ana döngüden çıkar* (PDF s.23)
- Sebep-sonuç, problem-çözüm metin yapıları; sebep-sonuç, ikna, tartışma paragrafı — T.O.7.13, T.Y.7.3 (7. sınıf) → *kaldır* (PDF s.41, s.52)
- Şiirde ses tekrarları (uyak/redif) — T.O.7.16 notu (7. sınıf); 6. sınıf yalnız hece ölçüsü, ayrıntısız → *kaldır* (PDF s.41)

**13 Sözcük Şehri** — İsimler
- İsim türleri (özel/cins, tekil/çoğul/topluluk, somut/soyut) — DYS.DO.5.2 (5. sınıf) → *kaldır (gerekirse ön test)* (PDF s.198)
- İsim-fiil ayrımı — DYS.DO.5.1 (5. sınıf) → *kaldır* (PDF s.198)
- Özel isimlerin büyük harfle yazımı — T.Y.6.18 yazım (G06-03-17) → *başka oyuna taşı*

**14 Karakter Tasarımcısı** — Sıfatlar
- Sıfat türleri (niteleme/belirtme), sıfat-isim ayrımı — DYS.DO.5.3 (5. sınıf) → *kaldır* (PDF s.198)
- Metinler arası içerik karşılaştırması (ana odak olarak) — T.O.5.10 notu (5. sınıf); 6. sınıf odağı dil → *önceki sınıf tekrarı* (PDF s.40)

**15 Kim Kimdir?** — Zamirler
- Zamir türleri / ismin yerine geçen sözcükler — DYS.DO.5.5 (5. sınıf) → *kaldır* (PDF s.198)
- Art/ön gönderim — DYS.DO.8.1 (8. sınıf) → *kaldır* (PDF s.202)

**16 Kelime Fabrikası** — Kök ve ekler
- Fiil çekim ekleri (kip, kişi) — DYS.DO.7.1 (7. sınıf) → *kaldır* (PDF s.200)
- Ek listesi ezberi / yapım eki terim sınıflaması ezberi — Program: ekler ezberletilmez → *kaldır* (PDF s.199)

**17 Editör Masal** — Yazım
- Birleşik kelimeler, pekiştirmeli kelimeler, ikilemeler, düzeltme işareti — T.Y.7.19 / 8. sınıf notu → *kaldır* (PDF s.56)
- Hece yapısı, satır sonunda bölme, sayıların yazımı — T.Y.5.16 (5. sınıf) → *önceki sınıf tekrarı* (PDF s.56)

**18 Noktalama Polisi** — Noktalama
- Nokta, soru işareti, ünlem, üç nokta, tırnak, uzun çizgi (v7 L2) — T.Y.5.16 (5. sınıf) listesi → *önceki sınıf tekrarı* (PDF s.56)
- Denden işareti; köşeli ayraç, tek tırnak — 7. / 8. sınıf listesi → *kaldır* (PDF s.56)

**19 Radyo Dedektifi** — Dinleme
- İkna teknikleri, medya sorgulama — 7-8. sınıf → *kaldır (SPEC §2)*
- Sebep-sonuç / problem-çözüm metin yapısı; dil/organizasyon değerlendirme-eleştirisi — 7. sınıf → *kaldır (SPEC §2)*

**20 Hikâye Stüdyosu** — Yazma
- İkna edici yazı — T.Y.8.18 (8. sınıf) → *kaldır* (PDF s.55)
- Problem çözümüne yönelik yazma — T.Y.7.14 (7. sınıf) → *kaldır* (PDF s.54)

## 8. Çakışmalar ve önerilen çözüm
| # | Kalem | Adaylar | Çözüm | Gerekçe |
|---:|---|---|---|---|
| 1 | T.O.6.8 (basit çıkarım: neden, koşul, amaç, sonuç, ihtimal, yardımcı düşünce) | 06, 07, 08, 11 | G06-03-07 birincil; 06/08/11 yalnız ikincil | PDF s.39 notu neden/sonuç/amaç/koşul/ihtimal/yardımcı düşünceyi tek çıktıda toplar; bileşenler (a ipucu, b anlam) bölünemez. Olay Zinciri'nin nedensel zincir döngüsü bu çıktının en doğal taşıyıcısı. |
| 2 | T.O.6.20 (söz varlığı; 6. sınıf: gerçek, mecaz, terim) | 02, 03, 04, 05 | G06-03-02 birincil; 03→T.Y.6.15, 04→T.K.6.21+T.Y.6.16, 05→T.K.6.20 | 6. sınıf sütunu yalnız gerçek-mecaz-terim der (s.42); eş/zıt, deyim, atasözü 5. sınıf odağıdır. Diğer üç oyun 6. sınıfta üretim çıktılarına taşındı. |
| 3 | T.K.6.20 / T.Y.6.15 (6. sınıf notu: sözcük ve atasözü-deyimin yanlış anlamda kullanılmaması) | 03, 04, 05, 14 (Radyo SPEC §4 notu) | T.Y.6.15→G06-03-03; T.K.6.20→G06-03-05 | Aynı not iki beceride (yazma/konuşma) var; beceri bazında bölündü. Radyo SPEC §4'teki 'Karakter Tasarımcısı T.K.6.20' notu konuyla uyumsuz (karakter karşılaştırma ≠ söz varlığı); SPEC metninde not güncellemesi sahibe önerilir, Radyo sahipliği etkilenmez. |
| 4 | T.Y.6.18 (yazım ve noktalama) | 17, 18 | 6. sınıf notuna göre türetilmiş iki alt kalem: Y18-yazım→17, Y18-noktalama→18 | Çıktının harfli bileşeni yok; 6. sınıf sütunu (s.56) ve tema sayfaları yazım ile noktalamayı ayrı listeler. |
| 5 | Ana fikir (T.O.6.6 açık ana fikir / T.O.6.9 örtük konu-ana fikir) | 06, 09, 10 | T.O.6.6→06, T.O.6.9→10; 09 ikincil | Program açık ve örtük ana fikri farklı çıktılara koyar (s.39). |
| 6 | T.O.6.13 (hikâye unsurları) | 07, 10, 12, 20 | G06-03-07 birincil | Bileşen b 'unsurlar arasındaki ilişki' olay örgüsü zinciriyle örtüşür; Radyo §4 ikiz listesinin ilk adayı. |
| 7 | T.O.6.14 ve T.O.6.18 (bilgilendirici metin yapısı; düşünceyi geliştirme yolları) | 11, 12 | G06-03-12 birincil (yazma/konuşma ikizleri T.Y.6.14, T.K.6.19 ile) | Yazarın yapı tercihlerini söküp kurma tek döngüde; Kanıt Avcısı değerlendirme/eleştiri/tartışma kümesini aldı. |
| 8 | T.O.6.23 (eleştiri; 6. sınıf: başlık ve içerik) | 10, 11, 17 | G06-03-11 birincil | Radyo §4 ikiz notu ile uyumlu; ölçüt-kanıt-yargı döngüsü değerlendirme (T.O.6.22) ile aynı oyunda. |
| 9 | T.O.6.16 (metnin bölümleri) | 09, 20 | G06-03-09 birincil | Okuma çözümlemesi; Hikâye Stüdyosu yalnız kendi taslağında kullanır. |
| 10 | T.Y.6.3 (paragraf türleri, metin yapıları) | 09, 12, 20 | G06-03-12 birincil | Okuma ikizi T.O.6.14 ile tek oyunda; 09 ve 20 ikincil. |
| 11 | T.O.6.11 (sınıflandırma; ölçüt öznel-nesnel dahil) | 06, 15 | G06-03-15 birincil | Radyo §4 ikiz notu ile uyumlu; öznel-nesnel ayırma s.40 notunda sınıflama ölçütüdür. |
| 12 | T.K.6.18 (hazırlıklı konuşma) | 08, 20 | G06-03-20 birincil | Radyo SPEC §4 notu korunur; 08 sözlü sunum (T.K.6.9) alır. |

## 9. Öksüzler (mevcut konuların hiçbiri kapsamıyordu) → önerilen sahip
| Bileşenler | Önerilen sahip | Gerekçe |
|---|---|---|
| T.O.6.1, T.O.6.3, T.O.6.25 (okuma materyali/strateji/süreç) | 10 Hikâye Dedektifi | Radyo'nun dinlemede yaptığı gibi okuma süreci tek okuma-ana oyununda. |
| T.O.6.2 akıcı okuma, T.K.6.8 ses kullanımı | 18 Noktalama Polisi | Program noktalamayı vurgu-tonlama-duraklamaya bağlar (s.8, s.38). |
| T.O.6.7 görsel anlam, T.Y.6.4 çoklu ortam (yazı) | 13 Sözcük Şehri | Yeniden kapsamlandırılmış Sözcük Şehri: harita/kroki/tabela + rehber sayfası. |
| T.O.6.10, T.K.6.11, T.Y.6.7 karşılaştırma; T.O.6.12, T.Y.6.9 yorum | 14 Karakter Tasarımcısı | Sıfatlar kapsam dışı; Radyo §4 notu T.K.6.11'i zaten buraya verir. |
| T.K.6.12, T.Y.6.8 sınıflandırma | 15 Kim Kimdir? | Zamirler kapsam dışı; T.O.6.11 ile tek sınıflama oyunu. |
| T.K.6.1, T.K.6.7 (konuşma süreci, hazırlıksız konuşma) | 05 Bilgelik Hazinesi | Atasözü kartı doğaçlama için çıkış noktası olur. |
| T.K.6.2, 6.3, 6.5, 6.9, 6.23; T.O.6.24 | 08 Görev Planlayıcısı | Görev planla-sun kümesi; sahip onayı gerekir. |
| T.O.6.17 şiirin biçim özellikleri | 12 Yazarlar Kulübü | Hiçbir oyun konusu şiir içermiyor. |
| T.Y.6.6, T.K.6.10 tahminlerden yararlanma | 10 Hikâye Dedektifi | Tahmin kümesi (T.O.6.4) ile birlikte. |
| T.Y.6.11-6.13, T.K.6.16, T.O.6.22 değerlendirme/tartışma/eleştiri | 11 Kanıt Avcısı | Kanıta dayalı yargı kümesi. |
| T.Y.6.1, 6.2, 6.19 yazma süreci | 20 Hikâye Stüdyosu | Yazma ana oyunu. |
| DYS.DO.6.4/KY.6.1, 6.7/KY.6.3, 6.8/KY.6.4, 6.9/KY.6.5, 6.10/KY.6.6, KY.6.7, KY.6.8 | 13/06/15/11 | İşlevine göre ilgili beceri oyununa bağlandı. |

Öneriler uygulandıktan sonra öksüz bileşen: **yok**.

## 10. `curriculum/grade-06/outcomes/TR.json` ile uyuşmazlıklar
Kod kümesi (91 + 18 DYS = 109), tema listeleri ve tema sayfaları PDF ile **uyumlu**. `page` alanı 9. Tablo sayfasını değil ilk tema sayfasını gösteriyor (bilgi). Açıklama (resmî olmayan özet) farkları:
- **T.K.6.1** — TR.json "Konuşmasını planlayıp süreci yönetir" → Bileşenler: başlatma/sürdürme/sonlandırma kalıp ifadeleri (a), söz sırası (b). Planlama T.K.6.9/6.18'dedir.
- **T.Y.6.1** — TR.json "planlama, taslak ve düzeltme adımlarıyla" → Bileşenler: yazma şekli/amaç/bağlama göre içerik, hedef kitle, ortam, araç (a); yazılı etkileşimde kalıp ifadeler (b). Plan-taslak-gözden geçirme T.Y.6.2 stratejileridir.
- **T.O.6.17** — TR.json "(dize, kıta, uyak vb.)" → 6. sınıf: mısra, dörtlük ve hece ölçüsü (ayrıntısız). Uyak/ses tekrarları 7. sınıf.
- **T.O.6.20** — TR.json "(deyim, atasözü, anlam ilişkileri)" → 6. sınıf odağı: gerçek, mecaz, terim anlamlı kelimeler; deyim/atasözü/eş-zıt 5. sınıf odağı.
- **T.O.6.6, T.D.6.5** — TR.json "(konu, ana fikir vb.)" → Yüzey anlam: doğrudan verilen kavram, düşünce, yönerge, mesaj, açıkça ifade edilen ana fikir. 'Konu' T.O.6.9'da (örtük) geçer.
- **T.K.6.8** — TR.json "(vurgu, tonlama, hız)" → 6. sınıf notu: diyaframla nefes, boğumlama, telaffuz, ses düzeyi, duraklama/duygulu ton; 'hız' adı geçmez.
- **T.K.6.4** — TR.json "uygun sorular sorar" → 6. sınıf odağı 'sözde soru' eksik.
- **T.O.6.24, T.D.6.22** — TR.json "çözüm önerir" → 6. sınıf sınırı eksik: çözümüyle birlikte verilen probleme alternatif çözüm.
- **T.O.6.23, T.D.6.21** — TR.json "eleştirel bakışla değerlendirir" → Değerlendirme (6.22/6.20) ile karışıyor; 6. sınıf: başlık ve içerik eleştirisi (sorgula, yargı, gerekçe/alternatif).
- **S.DO.6.6** — TR.json kod basılı haliyle → Ek 1'de 'S.DO.6.6.' basım hatası; tema sayfaları DYS.DO.6.6. kullanır. Kanonik kod DYS.DO.6.6 + takma ad önerilir.

## 11. Kalan 19 oyunun önerilen planlama sırası (bağımlılık önce)
1. **06 Mesaj Dedektifi** — yüzey anlam + bağlantı ifadeleri; okuma çıkarım merdiveninin ilk basamağı
2. **07 Olay Zinciri** — T.O.6.8 dört oyunun, T.O.6.13 üç oyunun ikincil dayanağı
3. **10 Hikâye Dedektifi** — üst düzey çıkarım + okuma süreci/stratejisi (Radyo'nun okuma karşılığı); 07/09/14 buna atıf yapar
4. **02 İki Anlamlı Dünya** — T.O.6.20/6.19; 01/03/04/05 sınırlarını belirler
5. **01 Kelime Dedektifi** — bağlamdan sözcük; 02 ile sınır netleşince
6. **12 Yazarlar Kulübü** — metin yapısı stratejisinin doğrudan öğretimi; 09 ve 20 T.Y.6.3'e dayanır
7. **09 Gizli Mesaj** — bölümler/anahtar kelime/özet; 12'den sonra
8. **11 Kanıt Avcısı** — değerlendirme/eleştiri/tartışma; 07, 10, 12'ye dayanır
9. **04 Deyimler Ülkesi** — örtük↔açık ifade üretimi; 02'den sonra
10. **05 Bilgelik Hazinesi** — konuşmada söz varlığı + doğaçlama
11. **03 Kelime Eşleştirme** — yazıda söz varlığı (odak daraltma onayı)
12. **17 Editör Masal** — yazım (20'nin gözden geçirme adımı buna dayanır)
13. **18 Noktalama Polisi** — noktalama + akıcı okuma
14. **20 Hikâye Stüdyosu** — yazma süreci; 12, 17, 18, 06 ikincil
15. **16 Kelime Fabrikası** — kök-ek ve ses olayları (DYS; ölçülmez)
16. **15 Kim Kimdir?** — sınıflandırma — yeniden kapsamlandırma onayı sonrası
17. **14 Karakter Tasarımcısı** — karşılaştırma + yorum — onay sonrası
18. **13 Sözcük Şehri** — isim çekim ekleri + görsel/çoklu ortam — onay ve 16 sonrası
19. **08 Görev Planlayıcısı** — görev planla-sun (en büyük kapsam değişikliği) — onay sonrası

## 12. Belirsizlikler ve notlar
- Süreç bileşenleri (a, b, c, ç, d) 9. Tablo'da tüm sınıflar için ortaktır; sınıfa özgü olan sütundaki açıklamadır (grade6Note).
- Kod numaraları sınıflar arasında kayar (ör. T.D.6.23 = T.D.5.20 = T.D.7.25); 6. sınıf kodu olmayan satırlar (ikna teknikleri, medya sorgulama, problem çözümüne yönelik konuşma/yazma, ikna edici konuşma/yazı) 6. sınıf kapsamı dışındadır.
- Dil bilgisi programda ayrı öğrenme çıktısı değildir: 'İşlev temelli dil yapıları ve söz varlığı' (DYS, Ek 1) ilgili temada etkinlikle işlenir ve ölçme-değerlendirmeye dâhil edilmez (PDF s.8). languageStructures[].assessed=false.
- Harfli bileşeni olmayan çıktılar (T.O.6.2, T.K.6.8, T.K.6.22, T.Y.6.17, T.Y.6.18) tek '*' bileşeniyle; T.Y.6.18 6. sınıf notuna göre yazım/noktalama olarak iki türetilmiş alt kaleme bölündü (derived=true).
- Belirsizlik: T.D.6.17 satırında 6. sınıf sütununa ait ayrı not ayrıştırılamadı (s.35); Ek 1'de DYS.DO.6.6 'S.DO.6.6.' olarak basılmış (s.199), tema sayfası s.112/118/123'te DYS.DO.6.6.
- Bu defter sahiplik önerisidir; gerçek öğrenci/öğretmen doğrulaması yoktur.
- Radyo Dedektifi SPEC §4'te diğer oyunlara ilişkin parantez notu ('Karakter Tasarımcısı T.K.6.11/6.20') bu defterde T.K.6.20 için G06-03-05 lehine değişti; Radyo'nun kendi kodları ve seviyeleri etkilenmez. SPEC metni bu defterde değiştirilmedi.
- Konuşma ve sesli okuma görevleri (05, 08, 18, 20) yerel ses kaydı kullanır; kayıt yüklenmez, otomatik puanlanmaz (rubrik + öğretmen).

## Sahip kararları (2026-12-18)
- 13 Sözcük Şehri, 14 Karakter Tasarımcısı, 15 Kim Kimdir?: yeni 6. sınıf kapsamı (yukarıdaki önerilen kazanımlar); oyun adı ve kurgusu korunur.
- 08 Görev Planlayıcısı: konuşma ve çözüm oyunu (T.O.6.24 + konuşma planlama/yürütme).
- 01 Kelime Dedektifi: ayrı kalır; görev sayısı zorlanmaz (60–90 derin görev).
- 06 Mesaj Dedektifi: T.O.6.11 ikincil listeden çıkarıldı (sınıflama 15'in). Olumsuzluk yalnız DYS (ölçülmez).
