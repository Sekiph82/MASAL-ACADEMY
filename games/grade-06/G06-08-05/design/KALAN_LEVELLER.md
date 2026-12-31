# Gölge Atölyesi: kalan leveller (21–180)

Sahip kuralı (20 level, sonra sıradaki oyun): L01–L20 oynanır; aşağıdakiler yapılmadı ve incelenmedi.

## Sayım

| | Farklı görev | MEB yeri |
|---|---|---|
| Yapıldı (L01–L20) | 20 seviye | 0 |
| Plan (L21–L180) | 160 | 18 |
| Toplam | 180 | 18 |

Dürüst not: planın bir bölümü var olan iki düzenekle (asılı parça gölgesi, lamba) yeni koşullar kurar; hiçbir levelde masaya nesne dizilmez; İki duvar, Ton atölyesi ve Büyük perde yeni düzenek ister. Fizik ve ölçütler yapılırken rules.js ile doğrulanır.

Tekrar kuralı: benzer görevler aynı levelde art arda; atlama yok; yanlış ya da yardımlı çözülen hemen yinelenir. Parmak kayması hata sayılmaz.

MEB: 18 yer. GS için izinli kaynak ve kullanım hakkı doğrulanmadı (BLOCKED); yerler boş kalır, özgün soru "MEB sorusu" diye etiketlenmez.

## L21–L30 Yeni asılı nesneler

- Çıktı: GS.6.4.1. Eylem: Havadaki parçayı tek ya da iki eksende çevirip nesneyi çıkarır.
- Tekrar: Başlangıç duruşu ve parça kesimi değişir.
- Görsel/ses: Yeni siluet ve model; canlanma sesi. MEB: yok.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 21 | Tel bobinlerden sürahi gölgesi (iki eksen). | Örtüşme eşiği, bırak-bekle. | E_BICIM: ağız ve kulp ayrı yöne bakıyor. |
| 22 | Ahşap takozlardan sepet gölgesi. | Sap yayı kapanır. | E_BICIM: sap kopuk görünüyor. |
| 23 | Porselen kırıklarından kase gölgesi. | Ağız çizgisi düz. | E_EKSEN: kase yana yatık. |
| 24 | Bakır borulardan gaz lambası gölgesi. | Cam fanus ve taban hizalı. | E_EKSEN: fanus eğik. |
| 25 | Kaşık ve çatallardan üzüm salkımı. | Daireler salkım biçimine toplanır. | E_BICIM: salkım dağınık. |
| 26 | Anahtarlardan saat gölgesi. | İki zil tepede simetrik. | E_EKSEN: ziller eşit yükseklikte değil. |
| 27 | Makaralardan kitap yığını. | Üç kitap üst üste düz. | E_EKSEN: yığın devrik. |
| 28 | Kıvrık tellerden kuru dal vazosu. | Vazo boynu dik. | E_BICIM: boyun kırık. |
| 29 | Dişlilerden kabak gölgesi. | Dilim çizgileri ortada buluşur. | E_BICIM: sap yanda kaldı. |
| 30 | Cam bilyelerden balık tabağı. | Tabak elips, balık içinde. | E_BICIM: tabak kapanmadı. |

## L31–L40 Temel biçim dedektifi

- Çıktı: GS.6.4.1. Eylem: Gölgedeki nesneyi oluşturan temel biçimi seçer ve parçaları o biçime göre takar.
- Tekrar: Nesne ve çeldirici biçim değişir.
- Görsel/ses: Küre, silindir, koni, küp modelleri; tık sesi. MEB: bölüm sonu 1 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 31 | Elma için küre mi silindir mi: parçayı takıp iki duvarda sına. | İki gölge de tutar. | E_BICIM: yandan bakınca daire değil. |
| 32 | Şişe için iki silindiri boy sırasıyla tak. | Dar silindir üstte. | E_BICIM: geniş parça üstte kaldı. |
| 33 | Huni için koni ve silindir birleştir. | Koni ağzı yukarıda. | E_BICIM: koni ters. |
| 34 | Kutu için küpü açılı çevirip kare gölge ver. | Yüz duvara paralel. | E_BICIM: altıgen görünüyor. |
| 35 | Armut için büyük ve küçük küreyi üst üste koy. | Küçük üstte, ortalı. | E_EKSEN: küreler kaçık. |
| 36 | Mumluk için disk, silindir, damla sırala. | Parçalar sıra doğru dizilip gölge kapanır. | E_BICIM: alev gövdenin içinde. |
| 37 | Fincan için yarım küreyi ve halkayı yerleştir. | Kulp gölgede yanda, gövdeye değer. | E_BICIM: kulp önde, gölgede yok. |
| 38 | Kova için kesik koniyi yönlendir. | Geniş ağız üstte. | E_BICIM: dar uç üstte. |
| 39 | Karpuz dilimi için kürenin çeyreğini seç. | Üçgen dilim gölgesi. | E_BICIM: tam daire kaldı. |
| 40 | Aynı duvar gölgesini veren iki farklı cismi bul (küre, silindir ucu). | İkisi de sergilenir, fark ikinci duvarda açıklanır. | E_BICIM: tek yönden karar verildi. |

## L41–L50 İki duvar

- Çıktı: GS.6.4.1 (biçim). Eylem: Tek parçayı, iki lambanın iki duvara düşürdüğü iki gölge birden tutacak biçimde çevirir.
- Tekrar: Duvar çifti ve parça değişir.
- Görsel/ses: İkinci lamba ve köşe duvarı; çift çın sesi. MEB: bölüm sonu 1 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 41 | Önde testi, yanda elma veren parça. | İki duvarda da örtüşme eşiği tutar. | E_BICIM: yalnız bir duvar tuttu. |
| 42 | Önde şişe, yanda daire (üstten biçim). | İki duvarda da örtüşme eşiği tutar. | E_BICIM: taban daire değil. |
| 43 | Önde vazo, yanda aynı vazo (dönel biçim). | İki duvarda da örtüşme eşiği tutar. | E_EKSEN: bir duvarda eğik. |
| 44 | Önde koni üçgeni, yanda daire. | İki duvarda da örtüşme eşiği tutar. | E_BICIM: koni yatık. |
| 45 | Önde kare, yanda daire (silindir). | İki duvarda da örtüşme eşiği tutar. | E_BICIM: silindir çapraz. |
| 46 | Önde fincan kulplu, yanda kulpsuz. | Kulp yönü doğru. | E_BICIM: kulp yanlış yanda. |
| 47 | Önde armut, yanda elma. | İki duvarda da örtüşme eşiği tutar. | E_BICIM: sap yönü ters. |
| 48 | İki parça, iki duvar: meyve çifti. | Dört gölge parçası. | E_CAKISMA: gölgeler üst üste. |
| 49 | Bir duvarda hazır gölge, ötekinde tahmin et-kur. | Tahmin sonrası çevirme. | E_BICIM: yanlış tahmin, ikinci duvar gösterir. |
| 50 | İki duvarlı mini natürmort. | İki örtüşme ve eksen. | E_EKSEN: tepe kayık. |

## L51–L60 Karışan parçalar

- Çıktı: GS.6.4.1. Eylem: Aynı anda iki üç parçanın gölgesini birbirine karıştırmadan ayırıp yerleştirir.
- Tekrar: Parça sayısı ve yerleşim değişir.
- Görsel/ses: Renk kodsuz farklı malzemeler; bırakma sesi. MEB: bölüm sonu 1 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 51 | İki gölge üst üste başlar, ayır ve çevir. | İki gölge arasında görünür boşluk kalır. | E_CAKISMA: biri ötekini kapatıyor. |
| 52 | Bilerek örtüştür: elma testinin önünde dursun. | Kısmi örtme, alt çizgi hizalı. | E_CAKISMA: elma tamamen kayboldu. |
| 53 | Üç meyveyi küçükten büyüğe diz. | Gölgeler soldan sağa küçükten büyüğe. | E_ORAN: sıra karışık. |
| 54 | İki parça tek nesne: gövde ve kapak. | Gövde ve kapak gölgesi boşluksuz birleşir. | E_BICIM: kapak boşlukta. |
| 55 | Sap ve yaprak ayrı parça: elmaya tak. | Sap elma gölgesinin tam tepesinde. | E_BICIM: sap yanda. |
| 56 | Kulp ayrı parça: fincana tak. | Kulp gölgesi fincan gövdesine değer. | E_BICIM: boşluk kaldı. |
| 57 | Üç parça bir çaydanlık. | Emzik ve kulp karşılıklı. | E_DENGE: ikisi aynı yanda. |
| 58 | Fazla parça var: kullanılmayanı kenara al. | Yalnız gereken parçalar duvarda gölge verir. | E_SAYI: fazla parça duvarda. |
| 59 | Parçaların biri yalnız burulur, biri yalnız taşınır. | Biri burulup biri taşınınca ikisi tanınır. | E_BICIM: kilitli hareket denenmedi. |
| 60 | Dört parçadan iki ayrı nesne. | İki nesnenin gölgesi ayrı ayrı örtüşür. | E_BICIM: parçalar yanlış eşleşti. |

## L61–L70 Odak avı

- Çıktı: GS.6.4.1. Eylem: Üçgen düzende istenen nesneyi odak (tepe) yapar; yükselti, büyüklük ve ışıkla dener.
- Tekrar: Sipariş edilen nesne değişir.
- Görsel/ses: Sipariş kartı, kaide çeşitleri; zil sesi. MEB: bölüm sonu 2 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 61 | En küçük nesne (fincan) odak olsun: asılı gölgesini yükselt. | Fincan gölgesinin tepesi ötekilerden yüksek. | E_TEPE: yükselti yetmedi. |
| 62 | Odak solda bekleyen testi: ortaya al, yanları eşle. | Testi ortada, iki yan eşit uzaklıkta. | E_ARALIK: eksen eğik. |
| 63 | İki yüksek nesne var: biri geriye itilip küçültülür. | Yalnız bir gölge tepede kalır. | E_TEPE: iki tepe. |
| 64 | Odak ışıkla: lambayı tepedeki nesneye yönelt. | Işık tepedeki gölgenin ortasına gelir. | E_ISIK: yan nesne daha aydınlık. (zenginleştirme) |
| 65 | Odak renk karşıtlığı: kırmızı gölge resmini maviler arasında tepeye koy. | Kırmızı gölge resmi tepede durur. | E_ODAK: başka nesne tepede. |
| 66 | Sipariş iki koşullu: tepede şişe, sağda armut. | Şişe tepede ve armut sağ yanda. | E_ODAK: sağ nesne yanlış. |
| 67 | Kaide yok: büyüklükle odak kur. | Ortadaki en iri. | E_ORAN: yan daha iri. |
| 68 | Odak arkada, yanlar önde: derinlikle üçgen. | Önden bakışta üçgen. | E_TEPE: öndeki nesne tepeyi geçti. |
| 69 | Ressamın tablosundaki odağı bulup aynı düzeni kur. | Tablo ile aynı tepe. | E_ODAK: tablo odağı okunmadı. |
| 70 | İki farklı odaklı iki resim art arda. | İki ayrı tepe. | E_AYNI: aynı tepe yinelendi. |

## L71–L80 Boşluk, ritim ve ayna

- Çıktı: GS.6.4.1. Eylem: L09, L12, L15, L17 ve L18 fikirlerini yeni biçimlerle kurar: aradaki boşluk, tekrar, derinlik, ayna, yarım.
- Tekrar: Biçim, yön ve aralık değişir.
- Görsel/ses: Yeni profil ve yarım parçalar; iki parmak sesi. MEB: bölüm sonu 1 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 71 | İki profil arasında fincan biçimli boşluk bırak. | Aradaki ışık fincan çizgisiyle örtüşür. | E_BOSLUK: aralık dar. |
| 72 | İki dal arasında kuş biçimli boşluk. | Boşluk kuş siluetiyle örtüşür. | E_BOSLUK: biri yüksekte. |
| 73 | Büyük-küçük-büyük dönüşümlü ritim (beş gölge). | Boylar sırayla değişir, aralıklar eşit. | E_RITIM: sıra bozuldu. |
| 74 | Aralığı giderek açılan ritim. | Her aralık öncekinden büyük. | E_ARALIK: iki aralık eşit. |
| 75 | Üç sıra derinlik: ön, orta, arka. | Boy ve taban yüksekliği sırayla değişir. | E_DERINLIK: orta öne geçti. |
| 76 | Örtme zinciri: elma fincanın, fincan testinin önünde. | İki kısmi örtme, hiçbiri kaybolmaz. | E_ORTME: biri tamamen kapandı. |
| 77 | Yatay ayna: nesne ve sudaki yansıması. | Alt parça üsttekinin ters görüntüsü. | E_AYNA: yansıma düz. |
| 78 | Sağ yarı hazır, sol yarıyı üç adaydan seç. | Doğru yarı, çizgiler buluşur. | E_YARIM: başka yarı. |
| 79 | Dört parçalı simetrik desen (iki eksen). | Her parça iki eksene göre eşini bulur. | E_AYNA: bir çeyrek ters. |
| 80 | Aynı parçadan iki gölge: biri dik, biri yan okunan iki resim art arda. | İki okuma da tanınır. | E_BICIM: ikinci okuma yok. |

## L81–L90 Oran ölçeri

- Çıktı: GS.6.4.1. Eylem: Uzattığı füzen kalemle yükseklik-genişlik ölçer, tuvale aktarır.
- Tekrar: Model nesne ve tuval boyu değişir.
- Görsel/ses: Füzen kalem, ölçü çentiği; kalem sesi. MEB: bölüm sonu 2 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 81 | Şişenin boyu eninin kaç katı: çentikle ölç, tuvalde uzat. | Boy en oranı modelden en çok %10 sapar. | E_ORAN: en fazla geniş. |
| 82 | Testinin karnı ile boyu eşit mi: ölç. | Karın ve boy oranı en çok %10 sapar. | E_ORAN: boy kısa. |
| 83 | Elmayı birim al, armudu çiz. | Armut boyu elma biriminin doğru katıdır. | E_ORAN: birim yanlış. |
| 84 | Küçük tuvale aynı oranla aktar. | Tüm oranlar korunur. | E_ORAN: yalnız boy küçüldü. |
| 85 | Büyük tuvale aktar. | Büyük tuvalde de tüm oranlar korunur. | E_ORAN: yalnız en büyüdü. |
| 86 | Kaidenin yüksekliğini nesneyle ölç. | Kaide boyu oranı en çok %10 sapar. | E_ORAN: kaide yüksek. |
| 87 | İki nesne arası boşluğu ölç. | Boşluk nesne enine göre doğru orandadır. | E_ARALIK: boşluk farklı. |
| 88 | Eksenden yanlara uzaklığı ölç. | İki yanın eksene uzaklığı eşit çıkar. | E_ARALIK: biri uzun. |
| 89 | Üçgenin boyu-tabanı oranını tablodan al. | Üçgen boy taban oranı ±%10 içinde. | E_ORAN: üçgen basık. |
| 90 | Yanlış çizilmiş taslaktaki hatayı ölçerek bul ve düzelt. | Hatalı ölçü bulunur. | E_ORAN: doğru ölçü değiştirildi. |

## L91–L100 Taslaktan tuvale

- Çıktı: GS.6.4.1. Eylem: Temel biçimlerle taslak kurar, simetri eksenini ve üçgeni çizer.
- Tekrar: Nesne takımı değişir.
- Görsel/ses: Eskiz kâğıdı, biçim damgaları, silgi sesi. MEB: bölüm sonu 1 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 91 | Üç daireyle üç elma taslağı. | Üç daire üçgen köşelerine yerleşir. | E_ARALIK: eşit değil. |
| 92 | Silindir damgasıyla şişe taslağı. | Silindir ekseni dik. | E_EKSEN: eğik damga. |
| 93 | Önce ekseni çiz, sonra yerleştir. | Eksen ortada, gölgeler iki yanında simetrik. | E_EKSEN: eksen yanda. |
| 94 | Üçgen çizgisini parmakla üç köşeden geçir. | Çizgi her köşede bir gölgeden geçer. | E_TEPE: köşe boşlukta. |
| 95 | Taslaktaki yerleşimi asılı parçaların gölgeleriyle duvarda kur. | Masa taslakla aynı. | E_ARALIK: aktarma kaydı. |
| 96 | Duvardaki taslağı asılı parçaların gölgeleriyle yeniden kur. | Taslaktaki konumlar duvarda aynen tekrarlanır. | E_ARALIK: ayna ters çizildi. |
| 97 | Fazla ayrıntılı taslağı temel biçime indir. | En çok iki biçim. | E_BICIM: biçim yanlış. |
| 98 | Boş alanı dengele: kâğıtta yukarı-aşağı yerleştir. | Alt-üst boşluk dengeli. | E_DENGE: kompozisyon dibe yığıldı. |
| 99 | Yatay ve dikey kâğıt seç. | Üçgen kırpılmadan kâğıda bütün sığar. | E_ORAN: üçgen kırpıldı. |
| 100 | Üç taslaktan kurala uyanı seç ve diğerini onar. | Onarım kurala uyar. | E_TEPE: yanlış taslak seçildi. |

## L101–L110 Ton atölyesi (zenginleştirme)

- Çıktı: zenginleştirme (s.151 füzenle tonlama). Eylem: Lambaya göre biçimin açık, orta, koyu yüzlerini parmakla boyar.
- Tekrar: Işık yönü ve biçim değişir.
- Görsel/ses: Ton fırçaları; fırça sesi. MEB: yok.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 101 | Kürede açık bölgeyi ışık yönüne koy. | Açık lamba yanında. | E_TON: açık ters yanda. |
| 102 | Kürede koyu yarımayı boya. | Koyu yarım ışığın karşı yanında kalır. | E_TON: koyu ışık tarafında. |
| 103 | Silindirde dikey ton şeritleri. | Açıktan koyuya sıra. | E_TON: şeritler yatay. |
| 104 | Konide ton geçişi. | Tepeye daralan şeritler. | E_TON: sıra karışık. |
| 105 | Küpün üç yüzü üç ton. | En açık ışığa bakan. | E_TON: iki yüz aynı. |
| 106 | Düşen gölgeyi yere çiz. | Düşen gölge ışığın karşı yönüne uzanır. | E_ISIK: gölge ışığa doğru. |
| 107 | Üç nesnede aynı ışık. | Hepsi aynı yön. | E_ISIK: biri farklı. |
| 108 | Lamba taşınınca tonları güncelle. | Tonlar lambanın yeni yönüne göre değişir. | E_TON: eski ton kaldı. |
| 109 | Tablodaki yanlış tonlanmış nesneyi bul. | Doğru nesne düzeltilir. | E_TON: başka nesne seçildi. |
| 110 | Füzenle beş ton basamağı kur. | Beş basamak açıktan koyuya sırayla dizilir. | E_TON: iki basamak aynı. |

## L111–L120 Işık sahnesi (zenginleştirme)

- Çıktı: zenginleştirme. Eylem: Lambanın yeri, yüksekliği ve sayısıyla istenen gölgeyi kurar.
- Tekrar: Hedef gölge resmi değişir.
- Görsel/ses: İkinci lamba, fener, pencere ışığı. MEB: yok.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 111 | Öğle gölgesi: kısa gölge. | Lamba yükselince gölge hedef kadar kısalır. | E_ISIK: gölge uzun. |
| 112 | Akşam gölgesi: uzun ve yana. | Lamba alçak ve yanda, gölge hedefte. | E_ISIK: yön ters. |
| 113 | İki lambayla çift gölge. | İki gölge de kendi hedefine oturur. | E_ISIK: lambalar üst üste. |
| 114 | Gölgeyi nesnenin arkasına sakla. | Gölge parçanın arkasında görünmeden kalır. | E_ISIK: gölge yanda. |
| 115 | Bir gölgeyi büyüt, ötekini sabit tut. | Lamba uzaklığı ve nesne yeri. | E_ORAN: ikisi birlikte büyüdü. |
| 116 | Gölge üçgeni: üç nesnenin gölgesi simetrik. | Üç gölge eksene göre simetrik düşer. | E_DENGE: gölgeler tek yana. |
| 117 | Pencereden gelen ışığı taklit et. | Gölgeler sağdan gelen ışığa uyup sola düşer. | E_ISIK: soldan. |
| 118 | Yanlış ışıklı tabloyu onar. | Tüm gölgeler aynı. | E_ISIK: biri kaldı. |
| 119 | Perdeyle ışığı kıs, odağı aydınlık bırak. | Yalnız odak gölgenin çevresi aydınlık kalır. | E_ODAK: yan aydınlık. |
| 120 | Gölge oyunu: parça ve lamba birlikte ayarlanır. | Parça duruşu ve lamba yeri birlikte tutar. | E_ISIK: parça doğru, ışık yanlış. |

## L121–L130 Usta işi düzenler

- Çıktı: GS.6.4.1. Eylem: Tablodaki natürmortu inceleyip kurallarını bulur ve kendi nesneleriyle kurar.
- Tekrar: Tablo değişir (özgün çizim).
- Görsel/ses: Altı özgün tablo; sayfa sesi. MEB: bölüm sonu 2 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 121 | Tablodaki üçgeni üç noktayla işaretle. | Tepe ve iki köşe. | E_TEPE: köşe yanlış. |
| 122 | Tablodaki ekseni çiz. | Çizilen eksen tepenin ortasından geçer. | E_EKSEN: kayık. |
| 123 | Tablodaki odak nesneyi seç. | Seçilen nesne ortadaki en yüksek nesnedir. | E_ODAK: yan seçildi. |
| 124 | Aynı düzeni başka nesnelerle kur. | Yeni nesnelerle tepe ve aralık korunur. | E_ARALIK: eşitlik bozuldu. |
| 125 | İki tablodan simetrik olmayanı bul ve onar. | Onarılan kurala uyar. | E_DENGE: simetrik tablo değiştirildi. |
| 126 | Tablonun ayna kopyasını kur. | Sağ-sol yer değişir. | E_ARALIK: ayna uygulanmadı. |
| 127 | Tabloda eksik nesneyi tamamla. | Eş nesne karşı yana. | E_ESIT: farklı biçim. |
| 128 | Tablodaki oranı duvardaki gölgelere taşı. | Duvardaki boy oranı tablodan ±%10 sapar. | E_ORAN: boy farklı. |
| 129 | Tablodaki ışığı lambayla ver. | Lamba yönü tablodakinden ±8° sapar. | E_ISIK: ters. (zenginleştirme) |
| 130 | Tabloyu bellekten kur, sonra karşılaştır. | Bellekten kurulan düzende kural tutar. | E_TEPE: tepe unutuldu. |

## L131–L140 Müşteri siparişleri

- Çıktı: GS.6.4.1. Eylem: Yazılı sipariş koşullarını okuyup natürmortu tek başına kurar.
- Tekrar: Koşul birleşimi değişir.
- Görsel/ses: Sipariş zarfları; mühür sesi. MEB: bölüm sonu 2 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 131 | "Meyveli ve sakin": iki meyve yanlarda. | Meyve gölgeleri yanlarda, üçgen simetrik olur. | E_ESIT: yanlar meyve değil. |
| 132 | "Mutfak köşesi": testi tepede, fincan ve elma. | Testi tepede, fincan ve elma yanlarda. | E_ODAK: tepe başka. |
| 133 | "Kitaplı düzen": kitap gölgesini taban yap. | Kitap gölgesi ortada taban olarak kalır. | E_TEPE: kitap yanda. |
| 134 | "Dört nesne": ortadaki ikili, yanlar tek. | Eksenin iki yanında ikişer gölge dengelenir. | E_DENGE: bir yan kalabalık. |
| 135 | "Beş nesne": iki çift ve tepe. | Çiftler eş uzaklıkta. | E_ARALIK: çift kaydı. |
| 136 | "Geniş tuval": aralıkları aç. | Eşit ve geniş. | E_ARALIK: biri dar. |
| 137 | "Dar tuval": sıkı ama kapatmadan. | Gölgeler sığar, hiçbiri ötekini kapatmaz. | E_CAKISMA: nesne kayboldu. |
| 138 | "Aynı odak, başka yanlar". | Tepe aynı kalır, iki yan değişir. | E_AYNI: yanlar yinelendi. |
| 139 | "Müşteri fikrini değiştirdi": tek hamleyle odağı değiştir. | İki nesne yer değişir. | E_ODAK: eski odak. |
| 140 | "Hatalı sipariş": kurala uymayan isteği bulup düzelt. | Simetriyi bozan istek seçilir. | E_DENGE: istek aynen uygulandı. |

## L141–L150 Galeri küratörü

- Çıktı: GS.6.4.1. Eylem: Başkalarının düzenlerini adlı kurallarla değerlendirir ve onarır. Beğeni yanlış sayılmaz.
- Tekrar: Sergilenen resimler değişir.
- Görsel/ses: Galeri duvarı, etiketler; ayak sesi. MEB: bölüm sonu 1 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 141 | Üç resimden simetrik üçgen olanları as. | Simetrik üç resmin hepsi asılır. | E_DENGE: simetrik olmayan asıldı. |
| 142 | Resme doğru kural etiketini yapıştır (tepe, eksen, aralık). | Seçilen etiket resimdeki kuralı anlatır. | E_EKSEN: etiket yanlış. |
| 143 | Hatalı resmi tek hamlede onar. | Tek hamleden sonra bütün kural tutar. | E_ARALIK: yanlış nesne oynatıldı. |
| 144 | İki doğru resim arasındaki farkı kartla belirt. | Seçilen kart odak farkını söyler. | E_ODAK: fark yanlış. |
| 145 | Kendi resmine kontrol listesi doldur, ölçümle karşılaştır. | Liste ölçümle uyuşur. | E_SAYI: liste gerçeği yansıtmıyor. |
| 146 | Sergi sırasını odak yüksekliğine göre diz. | Resimler odak yüksekliğine göre sıralanır. | E_ORAN: sıra karışık. |
| 147 | Arkadaş sorusu: "neden eğri duruyor" için neden kartı. | Kart ölçülen eğiklik nedenini gösterir. | E_EKSEN: başka neden. |
| 148 | Eksik etiketli resmin kuralını kur. | Eksik kural uygulanınca düzen tutar. | E_TEPE: kural uygulanmadı. |
| 149 | Işık yönü tutarsız resmi ayır (zenginleştirme). | Işık yönü tutarsız resim ayrılır. | E_ISIK: tutarlı resim ayrıldı. |
| 150 | Ziyaretçi için üçgen çizgisini gösteren son sergi. | Üç resimde çizgi doğru. | E_TEPE: köşe kayık. |

## L151–L160 Büyük perde

- Çıktı: GS.6.4.1. Eylem: Sahne boyunda, büyük parçalarla takım düzeni kurar; önden ve yandan bakar.
- Tekrar: Sahne dekoru ve bakış yönü değişir.
- Görsel/ses: Dev parçalar, spot ışık, alkış. MEB: yok.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 151 | Önden üçgen, yandan derinlikli dizi. | Önden üçgen, yandan ayrı derinlik görünür. | E_CAKISMA: yandan üst üste. |
| 152 | Seyirci yanda: ekseni yeni bakışa göre kur. | Eksen yeni bakışta tepeden geçer. | E_EKSEN: eski bakış. |
| 153 | Perde kapanmadan sırayla yerleştir. | Gölgeler istenen sırayla yerine oturur. | E_SAYI: eksik nesne. |
| 154 | Döner sahne: her çeyrekte kurala uy. | Her çeyrek dönüşte kural tutar. | E_DENGE: bir yönden ağır. |
| 155 | Gölge perdesinde dev testi. | Dev parçanın gölgesi hedefle örtüşür. | E_BICIM: parça dışarıda. |
| 156 | Gölge perdesinde üçlü. | Üç dev gölge hedefleriyle örtüşür. | E_TEPE: tepe alçak. |
| 157 | Spotu odak nesneye taşı. | Spot tepedeki gölgenin ortasında durur. | E_ODAK: yan aydınlandı. |
| 158 | Dekor küçüldü: oranla yeniden kur. | Küçülen dekora göre oranlar korunur. | E_ORAN: biri eski boy. |
| 159 | Bir nesne kırıldı: yerine eş biçim seç. | Yerine seçilen parça eşiyle aynı biçimde. | E_ESIT: farklı biçim. |
| 160 | Final sahnesi: üç perde, üç kural. | Üçü de tutar. | E_ARALIK: ikinci perde. |

## L161–L170 Ressam mektupları

- Çıktı: GS.6.4.1. Eylem: Kısa yazılı ipucundan (şekil göstermeden) düzeni kurar.
- Tekrar: Mektup ve takım değişir.
- Görsel/ses: Eski mektuplar; kâğıt sesi. MEB: bölüm sonu 2 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 161 | "Yüksek olan ortada durur." | Yüksek gölge iki yanın ortasında. | E_TEPE: yanda. |
| 162 | "İki kardeş eşit uzakta." | İki yan tepeye eşit uzaklıkta. | E_ARALIK: farklı. |
| 163 | "Çizgim tepeden iner." | Eksen çizgisi tepenin ortasından iner. | E_EKSEN: kayık. |
| 164 | "Küçük olan bugün başrolde." | Yükselti ile odak. | E_ODAK: iri tepede. |
| 165 | "Aynalarım aynı olsun." | İki yanda aynı biçimden gölge durur. | E_ESIT: farklı. |
| 166 | "Kimse kimseyi saklamasın." | Hiçbir gölge ötekinin üstüne binmez. | E_CAKISMA: kapandı. |
| 167 | "Arkadaki küçük görünsün." | Uzak parça daha küçük gölge verir. | E_ORAN: aynı boy. |
| 168 | "Dün yaptığını yineleme." | Tepe öncekinden farklı bir nesnedir. | E_AYNI: aynı. |
| 169 | "Üç yeter." | Duvarda tam üç gölge bulunur. | E_SAYI: fazla. |
| 170 | Kendi mektubunu yaz (kart seç) ve ona göre kur. | Seçilen kurallar tutar. | E_TEPE: kendi kuralına uymadı. |

## L171–L180 Kişisel sergi

- Çıktı: GS.6.4.1. Eylem: Kendi natürmort serisini tasarlar, kurar, ışıklandırır ve adlandırır (hazır ad kartları).
- Tekrar: Tema ve takım değişir.
- Görsel/ses: Çerçeveler, sergi ışığı; kutlama ezgisi. MEB: bölüm sonu 2 yer.

| No | Örnek görev | Doğru cevap / ölçüt | Yanlış → kod: neden |
|---|---|---|---|
| 171 | Meyve teması. | Tepe, eksen ve aralık birlikte tutar. | E_TEPE: tepe yok. |
| 172 | Mutfak teması. | Tepe, eksen ve aralık birlikte tutar. | E_ARALIK: eşit değil. |
| 173 | Atölye teması (fırça, boya kabı). | Tepe, eksen ve aralık birlikte tutar. | E_DENGE: ağır yan. |
| 174 | Bahar teması (vazo, meyve). | Tepe, eksen ve aralık birlikte tutar. | E_ODAK: odak belirsiz. |
| 175 | Gece teması (mum). | Kural, ışık seçimi. | E_ISIK: mum ışığı ile gölge uyuşmuyor. |
| 176 | Tek renk ailesi. | Üçgen tutar, yan biçimler uyumlu olur. | E_ESIT: yanlar uyumsuz biçim. |
| 177 | Karşıt renk odağı. | Karşıt renkli gölge tepede, üçgen tutar. | E_ODAK: odak soluk. |
| 178 | Büyük-küçük karşıtlığı. | Tepe iri, yanlar küçük, üçgen tutar. | E_ORAN: karşıtlık yok. |
| 179 | Üçlü seri: aynı kural, üç farklı tepe. | Üç resimde üç ayrı tepe nesnesi. | E_AYNI: yinelendi. |
| 180 | Son: en sevdiğini seç, hangi kuralları kullandığını işaretle. | İşaretler ölçümle uyuşur. | E_SAYI: işaret yanlış. |
