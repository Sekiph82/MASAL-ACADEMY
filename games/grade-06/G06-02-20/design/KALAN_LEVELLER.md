# Güneş Kasabası: kalan leveller (180 hedefi)

Sahip kuralı (docs/GOREV_HEDEFI.md, "Önce bütün oyunlar"): oyun 20 farklı oynanır görevde durur; kalanı burada bekler. Hiçbiri yapılmadı, hiçbiri incelenmedi.

## Sayım

| | Farklı | Tekrar | MEB yeri | Toplam |
|---|---|---|---|---|
| Yapıldı (L01–L03; T1 yalnız izleme) | 30 (29 oynanır) | 7 | 0 | 37 |
| Plan (L04–L13) | 78 | 50 | 15 | 143 |
| Toplam | 108 | 57 | 15 | 180 |

Dürüst not: tek çıktı (FB.6.4.7) için L10–L12 var olan eylemleri yeni durumlarla yineler; çeşitlilikleri L04–L07 ve L13 kadar güçlü değil. L08–L09 (10 görev) çıktı sınırında. Fizik ve sayılar yapılırken rules.js ile doğrulanır (her görevde tek ya da açıkça sayılmış doğru çözüm).

Tekrar kuralı: benzer görevler aynı levelde art arda; atlama yok; yanlış ya da yardımlı çözülen hemen yinelenir.

MEB: 15 yer (L04: 2, L05: 3, L06: 2, L07: 2, L09: 2, L13: 4). Kaynak ve kullanım hakkı doğrulanmadan boş kalır; özgün soru "MEB sorusu" diye etiketlenmez.

## L04 Sokak bütçesi

- Çıktı: FB.6.4.7. Eylem: Sabit altınla parça al (panel 3, akü 2, lamba 1, fırça 1), sokağa yerleştir, akşamı yürüt.
- Tekrar (6): Sokak uzunluğu, altın, gölgeli yer, ihtiyaç saati değişir.
- Görsel: sokak, hat direği, lamba, altın kesesi, fırça. Ses: altın şıngırtısı, lamba tık, akşam ezgisi. MEB: L04 sonu: 2.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 31 | Kısa sokak, 2 lamba, 10 altın. | 1 panel, 1 akü, 2 lamba güneşli yere; iki lamba yanar. | E_BUTCE: parça fazlalığı parayı tüketti, gerekli parça kaldı. |
| 32 | Uzun sokak, 4 lamba, 14 altın. | 2 panel, 2 akü; hepsi gece yanar. | E_GECE: aküsüz panel gece ışık vermez. |
| 33 | Hattı olan sokak, altın az. | Hatlı uçta şebeke kalır, hatsız uca güneş kurulur. | E_BOSA: hattı olan yere akülü sistem almak bütçeyi yer. |
| 34 | Hatsız bağ evi ve çeşme lambası. | İkisine ayrı küçük sistem. | E_ULASIM: uzaktaki yere hat çekilemez. |
| 35 | Tozlu yol kenarı, 1 yıl bakılacak. | Fırça payı ayrılır; lamba sonda da yanar. | E_BAKIM: toz birikti, bakım parası yok. |
| 36 | İki ihtiyaç: akşam ışık ve banyo suyu. | Panel+akü ve tüplü kolektör; ikisi de karşılanır. | E_PANEL_SU: panel depodaki suyu ısıtmaz. |
| 37 | Bulutlu hafta beklenen sokak. | Fazladan 1 akü; ikinci gece de yanar. | E_BULUT: bulutta üretim azalır, pay ayrılmadı. |
| 38 | Yedek akü mü, dördüncü lamba mı? 1 altın fazla yok. | İstenen lamba sayısı karşılanır, sonra yedek. | E_BUTCE: istek karşılanmadan yedek alındı. |

## L05 İlan denetçisi

- Çıktı: FB.6.4.7. Eylem: İlanı sınayacak durumu kur (saat, bulut, toz, gölge, yön), yürüt, cümleyi sonuca göre değiştir.
- Tekrar (16): Ürün, satıcı ve sınanacak koşul değişir; aynı yanılgı art arda, ustalaşınca geçer.
- Görsel: satıcı tezgâhı, ilan levhası, koşul düğmeleri. Ses: levha çevirme, mühür, satıcı mırıltısı. MEB: L05 sonu: 3.
- Not: L01 olur/şartla/olmaz damgasından ayrı eylem.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 39 | "Bu panel gece de elektrik üretir." | Saat gece; akü yokken lamba sönük. Cümle: "gündüz üretir, gece aküden". | E_ILAN_SINA: gündüz denemek gece iddiasını sınamaz. |
| 40 | "Lambamız hiç bakım istemez." | Toz koy, ışık süresi düşer. "Silinirse". | E_BAKIM: temiz hâlde deneme. |
| 41 | "Tüpümüz her evi ısıtır." | Gölgeli ev seç; su ılık. "Güneş alan evi". | E_ILAN_SINA: yalnız güneşli evde denedi. |
| 42 | "Fenerimiz asla sönmez." | Uzun gece; akü biter. "Depoladığı kadar yanar". | E_KANIT: kısa süre denemesi "asla"yı göstermez. |
| 43 | "Panel her yöne baksa aynı." | Güneye ve kuzeye çevir, ölç. "Güneye dönük daha çok". | E_YON: tek yön denendi. |
| 44 | "Bulutta da aynı elektrik." | Kapalı gök; üretim 1. "Azalır". | E_BULUT: açık havada denendi. |
| 45 | "Gölge paneli etkilemez." | Ambar gölgesi; üretim düşer. | E_GOLGE: güneşli yerde denendi. |
| 46 | "Bir kez al, ömür boyu." | Eski akü koy; lamba erken söner. "Akü yenilenir". | E_AKU_ESKI: yalnız yeni akü denendi. |
| 47 | "Hatsız yerde her şeyi çalıştırır." | Fırın+pompa birlikte; akü boşalır. "Gücü kadar". | E_KANIT: tek küçük cihazla denendi. |
| 48 | "Güneş gören çanak ocak öğlen çorba pişirir." | Öğle açık havada dene; pişer. Cümle doğru, eksik: "açık havada". | E_GEREKCE: doğru ilanı bütünüyle reddetmek. |

## L06 Güneş tarlası nereye

- Çıktı: FB.6.4.7. Eylem: Kasaba haritasında panelleri tarlaya, çatıya ya da otoparka koy; akşam ve mevsim sonunda etkilenenlerin sözünü tart.
- Tekrar (3): Alan büyüklüğü, ihtiyaç ve etkilenen kişi değişir.
- Görsel: harita, buğday tarlası, otopark sundurması, koyunlar. Ses: harita açılışı, koyun, rüzgâr. MEB: L06 sonu: 2.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 49 | Verimli tarla mı okul çatısı mı? | Çatı; elektrik yeter, ekin kalır. | E_ETKI: tarımı yok saydı. |
| 50 | Çatılar yetmiyor, taşlık yamaç boş. | Çatı + taşlık yamaç. | E_ETKI: yetmeyen çözümü seçti. |
| 51 | Otopark güneşte, arabalar kızıyor. | Sundurma üstü panel: gölge ve elektrik. | E_GOLGE: ağaç altı otopark seçildi. |
| 52 | Kuş yuvalı koruluk kesilsin mi? | Koruluk kalır; açık çatı kullanılır. | E_ETKI: doğal alan kaybını görmedi. |
| 53 | Koyun otlağı. | Yüksek ayaklı panel, altında otlak; şartlı kabul. | E_GEREKCE: "ya hep ya hiç" dendi. |
| 54 | Uzak arazi, hat pahalı. | Köye yakın küçük alan. | E_ULASIM: iletim yolunu hesaba katmadı. |

## L07 Kendi fikrini kur ve savun

- Çıktı: FB.6.4.7. Eylem: Parçalardan sistem kur; meclisin iki itirazını kurduğun sistemde göstererek yanıtla.
- Tekrar (2): Mekân ve itiraz çifti değişir.
- Görsel: meclis masası, parça rafı. Ses: tokmak, alkış. MEB: L07 sonu: 2.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 55 | Muhtar: "Sağlık odası gece ışıksız kalmasın." | Panel+akü; itiraz "gece?" → aküyü göster. | E_ITIRAZ: itiraza ilgisiz parça gösterdi. |
| 56 | Çoban: "Yaylada süt soğusun." | Güney panel+akü+dolap; itiraz "bulut?" → pay göster. | E_BULUT: yedek göstermedi. |
| 57 | Fırıncı: "Ekmek sabah 5'te pişecek." | Güneş tek başına yetmez; hat/yakıt yedeği + gündüz güneş. | E_FIKIR: "güneş her işi çözer" dedi. |
| 58 | Okul: "Yazın boş, kışın dolu." | Kış güneşine göre boyut; itiraz "toz/kar?" → bakım. | E_BAKIM: bakım yanıtsız. |

## L08 Adil deneme (sınırda)

- Çıktı: FB.6.4.7. Eylem: İki aynı düzenek kur, yalnız bir şeyi değiştir, sayacı/termometreyi oku.
- Tekrar (3): Değişen koşul değişir; renk ve soğurma kullanılmaz (FB.6.4.4).
- Görsel: iki deney tezgâhı, sayaç, termometre. Ses: sayaç tık, not alma. MEB: yok.
- Not: Çıktı sınırında; istenmezse çıkar, yerine L13 tekrarı konur.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 59 | Toz etkisini sına. | Biri tozlu; yer, yön, saat aynı. | E_ADIL: iki şey birden değişti. |
| 60 | Gölge etkisini sına. | Biri gölgede; diğerleri aynı. | E_ADIL: yön de değişti. |
| 61 | Yön etkisini sına. | Güney ve kuzey; aynı saat aralığı. | E_ADIL: saatler farklı. |
| 62 | Bulut etkisini sına. | Aynı düzenek iki gün; yalnız gök farklı. | E_ADIL: düzenek de değişti. |
| 63 | Akü yaşını sına. | Eski/yeni akü, aynı dolum, aynı lamba. | E_ADIL: lamba farklı. |
| 64 | Hazır hatalı deneyi düzelt. | Fazla değişeni eski hâline getir. | E_ADIL: yanlış değişkeni geri aldı. |

## L09 İki köy, küçük grafik (sınırda)

- Çıktı: FB.6.4.7. Eylem: Ay ay güneşli saat çubuklarını oku, iki köye ayrı sistem kararı ver.
- Tekrar (2): Köy, ihtiyaç ayı ve çubuk değerleri değişir.
- Görsel: iki köy tabelası, çubuk grafik. Ses: sayfa çevirme. MEB: L09 sonu: 2.
- Not: Grafik okuma; sınırda.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 65 | Yaz sulaması, iki köy. | Yaz çubuğu yüksek köyde pompa tek başına yeter. | E_GRAFIK: yıl toplamına baktı. |
| 66 | Kış ışığı, sisli köy. | Sisli köye büyük akü + yedek. | E_BULUT: yaz değerine göre seçti. |
| 67 | Aynı panel iki köyde. | Çok güneşli köy daha çok üretir; iddia buna göre. | E_GRAFIK: panel aynıysa üretim aynı sandı. |
| 68 | Bütçe tek köye: hangisi önce? | İhtiyaç ayında güneşi yeten ve hattı olmayan. | E_GEREKCE: tek ölçüte baktı. |

## L10 Yeni yerler

- Çıktı: FB.6.4.7. Eylem: L01 eylemi: düzenek, yer, akü, yön seç; yeni engel düzeni ve yeni ihtiyaç saati.
- Tekrar (6): Engellerin yeri ve doğru nokta her seferinde yeniden dağıtılır.
- Görsel: yeni avlular: iskele, sera, muhtarlık, çeşme. Ses: mevcut kurulum sesleri. MEB: yok.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 69 | İskele feneri: akşam yanacak; batıda ambar. | Panel+akü, batı gölgesiz nokta. | E_SAAT/E_GOLGE: seçilen yer gölgede. |
| 70 | Sera fanı yalnız öğlen. | Panel, aküsüz. | E_BOSA: gereksiz akü. |
| 71 | Muhtarlık telsizi gece. | Panel+akü. | E_GECE: aküsüz. |
| 72 | Sabah 8 süt ısıtma suyu. | Tüplü, doğuya açık, depo. | E_SAAT: doğu gölgeli yer. |
| 73 | Öğle reçel kazanı. | Çanak ocak, 10–13 güneşli nokta. | E_SAAT: öğlen gölge. |
| 74 | Akşam bulaşık suyu. | Tüplü kolektör. | E_PANEL_SU: panel su ısıtmaz. |
| 75 | Dağ kulübesi radyosu, hat yok. | Panel+akü, güneye. | E_YON: kuzeye/yanlış yöne. |
| 76 | Onarımdaki çatı, tek iyi yer köşe. | Köşe. | E_ONARIM: onarımdaki çatı. |
| 77 | Yol kenarındaki güneşli nokta. | Diğer güneşli köşe. | E_YOL: yol kapanır. |
| 78 | Sabah ve ikindi iki ayrı iş. | Her iş için doğru nokta. | E_SAAT: tek saate baktı. |
| 79 | Akülü lamba, yakında uzun duvar. | Gün boyu payı yeten nokta. | E_GOLGE: yalnız bir saate baktı. |
| 80 | Ağaçlı ama güneşli köşe. | Arkasında ağaç olan güney nokta. | E_GOLGE: "ağaç varsa gölge" sandı. |

## L11 Yeni arızalar

- Çıktı: FB.6.4.7. Eylem: L02 eylemi: yürüt, fişi oku, nedeni damgala, gerekeni yap.
- Tekrar (6): Düzenek, müşteri ve avlu değişir; aynı arıza çifti art arda.
- Görsel: mevcut onarım sanatı + kopuk kablo yok (devre konusu). Ses: mevcut onarım sesleri. MEB: yok.
- Not: Son iki görev yeni neden düğmesi ister ("arıza yok").

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 81 | Ocak gölgede (yeni duvar). | Yerini değiştir. | E_GOLGE/E_TANI: tozu silmek gölgeyi kaldırmaz. |
| 82 | Kolektör batıya dönmüş, sabah suyu soğuk. | Güneye çevir. | E_YON: akü eklemek suyu ısıtmaz. |
| 83 | Sera paneli tozlu. | Sil. | E_TOZ: yeni parça almak boşa. |
| 84 | Telsiz aküsü eski. | Yeni akü. | E_AKU_ESKI: paneli değiştirmek çare değil. |
| 85 | Fener paneli doğru, akü sökülmüş. | Akü tak. | E_GECE: güneşi beklemek gece işe yaramaz. |
| 86 | Banyo için panel takılmış. | Tüplü kolektöre değiştir. | E_PANEL_SU: yer değiştirmek çare değil. |
| 87 | Toz + eski akü. | Sil ve yenile. | E_TANI: tek neden sanıldı. |
| 88 | Gölge + yön. | Taşı ve çevir. | E_TANI: tek neden sanıldı. |
| 89 | Yanlış düzenek + gölge. | Değiştir ve taşı. | E_TANI: eksik onarım. |
| 90 | Gereksiz akülü pompa çalışmıyor: toz. | Sil; aküye dokunma. | E_BOSA: sağlam parçayı değiştirdi. |
| 91 | Her şey sağlam, gök kapalı. | Hiçbir parça değiştirme; "bulut" de. | E_BULUT: hava etkisini arıza sandı. |
| 92 | Akşam bakıldı: güneş battı, pompa durdu. | Arıza yok; akü ya da gündüz çalıştır. | E_GECE: geceyi arıza sandı. |

## L12 Yeni günler

- Çıktı: FB.6.4.7. Eylem: L03 eylemi: işleri saat parçasına diz, aküyü izle.
- Tekrar (4): Her günün iki sayı düzeni; gök ve iş listesi değişir.
- Görsel: mevcut gün planı + pazar tezgâhı. Ses: mevcut gün sesleri. MEB: yok.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 93 | Sabah açık, sonra kapalı; 3 iş. | Büyük iş sabaha. | E_BULUT: büyük iş kapalı saate. |
| 94 | Akü küçük (4), öğle açık. | Öğlede çalıştır, taşma olmasın. | E_ERTELE: sığan işi yarına attı. |
| 95 | İki beklemeyen iş (süt, ilaç dolabı). | İkisi de sabah. | E_BEKLEMEZ: ertelendi. |
| 96 | Akşam ışığı 6 birim isteyen düğün. | Gündüz işi azalt, akü dolu gir. | E_LAMBA: akşama pay kalmadı. |
| 97 | İkindi açık, sabah sisli. | Ağır iş ikindiye. | E_GEC/E_BULUT: saat ve gök okunmadı. |
| 98 | Akşam yapılmak istenen çamaşır. | Gündüze al. | E_AKSAM: akşam güneş yok. |
| 99 | Bütün gün kapalı, 4 iş. | Sığanı yap, ertelenebileni ertele. | E_ERTELE/E_BULUT. |
| 100 | Açık gün, akü dolu başlıyor. | İşleri yay; güneş boşa gitmesin. | E_LAMBA/E_BOSA: fazla güneş boşa. |

## L13 Kasaba meclisi

- Çıktı: FB.6.4.7. Eylem: Bir iddiayı dinle, kasabada onu gösteren kanıtı seç (kurulu düzeneğe dokun), kararı ve nedeni damgala.
- Tekrar (2): Konuşan, iddia ve kanıt yeri değişir.
- Görsel: meclis meydanı, konuşan kasabalılar. Ses: tokmak, mırıltı. MEB: L13 sonu: 4.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 101 | "Güneş enerjisi duman çıkarmaz." | Kanıt: çalışırken bacasız düzen; kabul. | E_KANIT: ilgisiz kanıt. |
| 102 | "Güneş bedava, hiç masraf yok." | Kanıt: parça ve bakım altını; şartla. | E_BAKIM: maliyeti yok saydı. |
| 103 | "Bulutta hiç işe yaramaz." | Kanıt: kapalı günde 1 birim; yanlış. | E_BULUT: "az" ile "hiç" karıştı. |
| 104 | "Yalnız yazın çalışır." | Kanıt: açık kış günü ölçümü; yanlış. | E_FIKIR: sıcaklık ile ışık karıştı. |
| 105 | "Uzak köyde hat beklemekten iyi olabilir." | Kanıt: hatsız ev; şartla kabul. | E_GEREKCE: koşulsuz genelledi. |
| 106 | "Her çatıya aynı sistem olsun." | Kanıt: gölgeli ve kuzey çatılar; yanlış. | E_GOLGE: yer koşulu yok sayıldı. |
| 107 | "Akü varsa panel gerekmez." | Kanıt: boş akü; yanlış. | E_GECE: akü üretmez, saklar. |
| 108 | "Güneşli su için de kışın yedek gerekebilir." | Kanıt: bulutlu gün ılık depo; doğru, şartla. | E_GEREKCE: doğru temkini reddetti. |
