# Oyun görünüm türleri: 3D / 2.5D / 2D

Karar: 2026-12-19, Claude; sahip yetkisi: "tüm oyunlar 3D olmak zorunda değil. 2D ve 2.5D de olabilir. bunlara da karar ver ve kaydet". Makine okunur sürüm: `docs/GAME_VIEW_MODES.json`. Görünüm, oyun tasarımında (GDD) gerekçesiyle değiştirilebilir; değişiklik bu dosyaya işlenir.

## Tanımlar
- **3D:** gerçek 3D sahne; eğik yörünge kamerası, dokunmatik döndür/yakınlaştır + "Kamerayı ortala"; CC0 glTF modeller (masal-3d-kit §8); fiziksel, animasyonlu eylemler.
- **2.5D:** sabit eğik ya da izometrik kamera (serbest döndürme yok); 3D model ya da önceden işlenmiş görseller, derinlik sıralı sahne; karakterli mekânlar, haritalar, dükkânlar.
- **2D:** düz ama cilalı: resimli, animasyonlu, ses ve "juice" efektli; kesin sembol, metin, nota, grafik ya da sayı doğrusu gereken oyunlar.

## Seçim ölçütleri
1. **3D** — konu uzaysal ya da fiziksel: kuvvet ve hareket, gök cisimleri, ışık ve ayna, yoğunluk, ısı, katı cisimler, binalar, harita/yeryüzü, top oyunları. 3D öğrenmeye katkı vermiyorsa 3D seçilmez.
2. **2.5D** — bir dünya, mekân ve karakter gerekir ama serbest kamera gerekmez: dükkân, mutfak, kasaba, macera haritası, hikâye mekânları. Okunabilirlik için sabit açı.
3. **2D** — doğruluk kesin çizime ya da yoğun metne bağlı: okuma ve yazma, noktalama, nota, grafik, sayı doğrusu, kod blokları, tablolar.
4. Hangi türde olursa olsun kalite çıtası aynıdır: oyun döngüsü, dünya içi eylem, hatanın görünür sonucu, cilalı görsel ve ses (GAME_QUALITY G6 ≥90). "2D" = düz test ekranı **değildir**.
5. DKAB: peygamberler ve kutsal şahsiyetler görsel olarak tasvir edilmez; ayet ve dua metinleri yalnız doğrulanmış kaynaktan.

## Sayım
| Tür | Oyun |
|---|---:|
| 3D | 43 |
| 2.5D | 67 |
| 2D | 40 |

## Oyunlar
| ID | Oyun | Konu | Görünüm |
|---|---|---|---|
| G06-01-01 | Faktör Fabrikası | Çarpanlar | 3D |
| G06-01-02 | Tren İstasyonu | Katlar | 2.5D |
| G06-01-03 | Sayı Kasası | Bölünebilme | 2.5D |
| G06-01-04 | Asal Gezegen | Asal sayılar | 3D |
| G06-01-05 | Hazine Paylaşımı | Ortak bölenler | 2.5D |
| G06-01-06 | Festival Planlayıcısı | Ortak katlar | 2D |
| G06-01-07 | Pizza İmparatorluğu | Kesir kavramı | 3D |
| G06-01-08 | Pastane Ustası | Kesir işlemleri | 2.5D |
| G06-01-09 | Süpermarket | Ondalık sayılar | 2.5D |
| G06-01-10 | İndirim Avcısı | Yüzde | 2.5D |
| G06-01-11 | Sayı Gezgini | Sayı doğrusu | 2D |
| G06-01-12 | Robot Kodları | Cebirsel ifadeler | 2.5D |
| G06-01-13 | Kristal Madeni | Örüntüler | 3D |
| G06-01-14 | Denge Ustası | Eşitlik | 3D |
| G06-01-15 | Lazer Labirenti | Açılar | 2.5D |
| G06-01-16 | Şekil Atölyesi | Geometrik şekiller | 2D |
| G06-01-17 | Şehir Mimarı | Alan | 3D |
| G06-01-18 | Bahçe Tasarımcısı | Çevre | 2.5D |
| G06-01-19 | Köprü Mühendisi | Uzunluk | 3D |
| G06-01-20 | Araştırma Dedektifi | Veri toplama | 2.5D |
| G06-01-21 | Haber Merkezi | Grafikler | 2D |
| G06-01-22 | Takım Menajeri | Aritmetik ortalama | 2D |
| G06-01-23 | Şans Laboratuvarı | Olasılık | 3D |
| G06-01-24 | Matematik Adası | Karma problemler | 3D |
| G06-02-01 | Uzay Kaptanı | Güneş sistemi | 3D |
| G06-02-02 | Gölge Avcısı | Güneş tutulması | 3D |
| G06-02-03 | Ay Görevi | Ay tutulması | 3D |
| G06-02-04 | Kuvvet Arenası | Kuvvet | 3D |
| G06-02-05 | Roket Mühendisi | Bileşke kuvvet | 3D |
| G06-02-06 | Yarış Mühendisi | Sürat | 3D |
| G06-02-07 | Trafik Kontrolü | Hareket | 2.5D |
| G06-02-08 | Mikro Yolculuk | Vücut sistemleri | 3D |
| G06-02-09 | Yaşam Bahçesi | Üreme ve gelişme | 3D |
| G06-02-10 | Beyin Komuta Merkezi | Sinir sistemi | 3D |
| G06-02-11 | Vücut Kontrolü | Denetleyici sistemler | 2.5D |
| G06-02-12 | Işık Dedektifi | Işık | 3D |
| G06-02-13 | Aynalar Sarayı | Yansıma | 3D |
| G06-02-14 | Renk Laboratuvarı | Renkler | 3D |
| G06-02-15 | Atom Atölyesi | Madde | 3D |
| G06-02-16 | Buz Krallığı | Hâl değişimi | 3D |
| G06-02-17 | Batıyor mu? | Yoğunluk | 3D |
| G06-02-18 | Termal Mühendis | Isı | 3D |
| G06-02-19 | Ekolojik Ev | Yalıtım | 3D |
| G06-02-20 | Güneş Kasabası | Güneş enerjisinin yenilikçi kullanımı | 2.5D |
| G06-02-21 | Devre Mühendisi | Elektriksel direnç | 2.5D |
| G06-02-22 | Elektrik Dedektifi | İletken ve yalıtkan | 2.5D |
| G06-02-23 | Yeşil Dünya | Çevre | 3D |
| G06-02-24 | Genç Bilim İnsanı | Bilimsel yöntem | 2.5D |
| G06-03-01 | Kelime Dedektifi | Sözcükte anlam | 2.5D |
| G06-03-02 | İki Anlamlı Dünya | Gerçek ve mecaz | 2.5D |
| G06-03-03 | Kelime Eşleştirme | Eş ve zıt anlam | 2D |
| G06-03-04 | Deyimler Ülkesi | Deyimler | 2.5D |
| G06-03-05 | Bilgelik Hazinesi | Atasözleri | 2.5D |
| G06-03-06 | Mesaj Dedektifi | Cümlede anlam | 2D |
| G06-03-07 | Olay Zinciri | Neden-sonuç | 2.5D |
| G06-03-08 | Görev Planlayıcısı | Amaç-sonuç | 2.5D |
| G06-03-09 | Gizli Mesaj | Paragraf | 2.5D |
| G06-03-10 | Hikâye Dedektifi | Ana fikir | 2.5D |
| G06-03-11 | Kanıt Avcısı | Yardımcı fikir | 2.5D |
| G06-03-12 | Yazarlar Kulübü | Metin türleri | 2D |
| G06-03-13 | Sözcük Şehri | İsimler | 2.5D |
| G06-03-14 | Karakter Tasarımcısı | Sıfatlar | 2.5D |
| G06-03-15 | Kim Kimdir? | Zamirler | 2D |
| G06-03-16 | Kelime Fabrikası | Kök ve ekler | 2.5D |
| G06-03-17 | Baş Editör | Yazım | 2D |
| G06-03-18 | Noktalama Polisi | Noktalama | 2D |
| G06-03-19 | Radyo Dedektifi | Dinleme | 2D |
| G06-03-20 | Hikâye Stüdyosu | Yazma | 2D |
| G06-04-01 | My Daily Adventure | Günlük yaşam | 2.5D |
| G06-04-02 | Time Traveller | Saatler | 2D |
| G06-04-03 | Breakfast Café | Yiyecekler | 2.5D |
| G06-04-04 | Restaurant Manager | Restoran | 2.5D |
| G06-04-05 | City Explorer | Şehir | 3D |
| G06-04-06 | Find Your Way | Yol tarifi | 3D |
| G06-04-07 | Weather Reporter | Hava durumu | 2D |
| G06-04-08 | Emotion Island | Duygular | 2.5D |
| G06-04-09 | Career Town | Meslekler | 2.5D |
| G06-04-10 | Holiday Adventure | Tatil | 2.5D |
| G06-04-11 | Time Machine | Geçmiş zaman | 2.5D |
| G06-04-12 | Monster Challenge | Karşılaştırmalar | 2.5D |
| G06-04-13 | Magic Library | Kitaplar | 2D |
| G06-04-14 | Save the Planet | Çevre | 2.5D |
| G06-04-15 | Shopping Challenge | Alışveriş | 2.5D |
| G06-04-16 | Wildlife Explorer | Hayvanlar | 3D |
| G06-04-17 | Word Factory | Kelime bilgisi | 2D |
| G06-04-18 | Secret Agent | Dinleme | 2D |
| G06-04-19 | English Traveller | Konuşma | 2.5D |
| G06-04-20 | Sentence Builder | Cümle kurma | 2D |
| G06-05-01 | Toplum Mimarı | Birey ve toplum | 2.5D |
| G06-05-02 | Adalet Merkezi | Hak ve sorumluluklar | 2D |
| G06-05-03 | Kültür Yolculuğu | Kültürel değerler | 2.5D |
| G06-05-04 | Zaman Makinesi | Türk tarihi | 2.5D |
| G06-05-05 | Bozkır Macerası | Orta Asya | 2.5D |
| G06-05-06 | İpek Yolu | Ticaret yolları | 2.5D |
| G06-05-07 | Medeniyet Kurucusu | Medeniyetler | 3D |
| G06-05-08 | Harita Kaptanı | Coğrafi konum | 3D |
| G06-05-09 | İklim Dedektifi | İklim | 2.5D |
| G06-05-10 | Coğrafya Kâşifi | Yeryüzü şekilleri | 3D |
| G06-05-11 | Kaynak Yöneticisi | Doğal kaynaklar | 2.5D |
| G06-05-12 | Genç Girişimci | Ekonomi | 2D |
| G06-05-13 | Ticaret Kasabası | Üretim ve tüketim | 2.5D |
| G06-05-14 | Şehir Meclisi | Demokrasi | 2.5D |
| G06-05-15 | Gelecek Laboratuvarı | Bilim ve teknoloji | 2.5D |
| G06-05-16 | Dünya Elçisi | Uluslararası ilişkiler | 2.5D |
| G06-06-01 | Tarih Yolculuğu | Peygamberler | 2D |
| G06-06-02 | Bilgi Kütüphanesi | İlahi kitaplar | 2D |
| G06-06-03 | Bilgi Haritası | İbadet bilgisi | 2D |
| G06-06-04 | Zaman ve Bilgi | Namaz | 2D |
| G06-06-05 | Kavram Adası | Temel dinî kavramlar | 2.5D |
| G06-06-06 | Sağlıklı Seçimler | Zararlı alışkanlıklardan korunma | 2.5D |
| G06-06-07 | İyilik Şehri | Yardımlaşma | 2.5D |
| G06-06-08 | Karar Yolculuğu | Ahlaki değerler | 2.5D |
| G06-06-09 | Kültür Müzesi | Kültürel miras | 3D |
| G06-06-10 | Bilgi Hazinesi | Genel tekrar | 2D |
| G06-07-01 | Bilgisayar Toplama | Donanım | 3D |
| G06-07-02 | Sistem Ustası | İşletim sistemleri | 2.5D |
| G06-07-03 | Dijital Arşiv | Dosya yönetimi | 2D |
| G06-07-04 | Ağ Mühendisi | İnternet | 2.5D |
| G06-07-05 | Siber Dedektif | Güvenli internet | 2.5D |
| G06-07-06 | Dijital Dünya | Dijital vatandaşlık | 2D |
| G06-07-07 | Şifre Kalesi | Şifre güvenliği | 2.5D |
| G06-07-08 | Robot Labirenti | Algoritmalar | 3D |
| G06-07-09 | Robot Fabrikası | Döngüler | 3D |
| G06-07-10 | Karar Robotu | Koşullar | 2.5D |
| G06-07-11 | Bug Hunter | Hata ayıklama | 2D |
| G06-07-12 | Mini Oyun Stüdyosu | Blok kodlama | 2D |
| G06-08-01 | Renk Sihirbazı | Renk teorisi | 2D |
| G06-08-02 | Tasarım Stüdyosu | Renk uyumu | 2D |
| G06-08-03 | 3D Sokak | Perspektif | 3D |
| G06-08-04 | Sanat Yönetmeni | Kompozisyon | 2D |
| G06-08-05 | Gölge Atölyesi | Işık ve gölge | 3D |
| G06-08-06 | Desen Fabrikası | Desen | 2D |
| G06-08-07 | Sanat Müzesi | Sanat tarihi | 3D |
| G06-08-08 | Genç Tasarımcı | Görsel tasarım | 2.5D |
| G06-09-01 | Nota Avcısı | Notalar | 2D |
| G06-09-02 | Ritim Ustası | Ritim | 2D |
| G06-09-03 | Orkestra Şefi | Tempo | 2.5D |
| G06-09-04 | Enstrüman Adası | Müzik aletleri | 2.5D |
| G06-09-05 | Ses Laboratuvarı | Ses özellikleri | 2D |
| G06-09-06 | Melodi Fabrikası | Melodi | 2D |
| G06-09-07 | Dünya Müziği | Müzik kültürü | 2D |
| G06-09-08 | Müzik Stüdyosu | Beste | 2D |
| G06-10-01 | Spor Hakemi | Spor kuralları | 2.5D |
| G06-10-02 | Basketbol Koçu | Basketbol | 3D |
| G06-10-03 | Voleybol Takımı | Voleybol | 3D |
| G06-10-04 | Takım Menajeri | Futbol | 2.5D |
| G06-10-05 | Olimpiyat Adası | Atletizm | 3D |
| G06-10-06 | Hareket Hazırlığı | Isınma | 2.5D |
| G06-10-07 | Takım Kaptanı | Takım çalışması | 2.5D |
| G06-10-08 | Spor Elçisi | Fair play | 2.5D |

## Notlar
- Yapılmış oyunlar: Faktör Fabrikası, Pizza İmparatorluğu, Şehir Mimarı, Kuvvet Arenası (yeniden yapım), Batıyor mu? (Codex) = 3D.
- Deyimler Ülkesi: GDD harita + canlanan sahne der; görünüm **2.5D** (sabit eğik kamera, 3D karakter ve mekân, metin panelleri 2D). GDD buna göre güncellenir.
