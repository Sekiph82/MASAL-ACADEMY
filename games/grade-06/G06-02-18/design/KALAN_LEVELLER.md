# KALAN LEVELLER — G06-02-18 (21–180)

Oynanan: 1–20 (LEVEL_PLAN.md). Aşağıdaki 160 level **yalnız plandır**, yapılmadı. Sahip kuralı: bütün oyunlar 20 level olunca geliştirilir.

Ortak kurallar: öğrenme çıktısı her satırda G6-FEN-24 (FB.6.5.1). (Z) = zenginleştirme, ustalığa sayılmaz. Yanlışta: sonuç nesnede gösterilir, neden tek cümleyle yazılır, yeni koşullu tur gelir; ilk tur ipuçlu, sonra yardımsız; tahmin olasılığı tur başına %5 altına getirilecek (gerekirse iki karar birden). Görsel ve ses dünya başlığında; iniş her iki levelde bir yeni tehlike kazanır.

MEB yeri: her onluk dünyanın sonunda bir izinli MEB sorusu durağı. Kaynak ve kullanım hakkı doğrulanmadı: **BLOCKED**, uydurma soru yok. MEB soruları level sayısına girmez.

Hata kodları yapımda E_ önekiyle ve level numarasıyla tekil yazılacak.


## Demirci köyü (21–30)

Görsel/ses: örs, ocak, su teknesi; çekiç, cızırtı, buhar. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 21 | Nal için deliği ısıtarak büyütür | Soğuk nal deliğine kalın çivi girmiyor | Nalı ısıt | Çiviyi ısıtır = E_ICI | Çivi/delik ölçüsü |
| 22 | Sıcak demiri kalıba göre erken keser | Soğuyunca 20 cm olacak çubuk, kalıpta sıcakken kesilecek | Biraz uzun kes | Soğuma payı unutulur = E_PAY | Hedef boy, sıcaklık |
| 23 | Fıçı çemberini takar | Çember tahtadan biraz dar | Çemberi ısıtıp geçir, soğut | Fıçıyı ısıtır = E_ICI | Çember/fıçı çapı |
| 24 | Soğuyan çemberin nereyi sıkacağını okla çizer | Takılan çember soğuyor | Çember küçülür, tahtaları sıkar | Genişler sanır = E_YON | Parça türü |
| 25 | Kızgın parçayı maşayla doğru kovaya koyar | Küçülmesi gereken pim | Buz kovası | Ocağa koyar = E_YON | İstenen değişim |
| 26 | Gevşek balta sapını sıkılaştırır | Metal balta başı sapta oynuyor | Sıcak başı tak, soğusun | Sapı ısıtır = E_MADDE | Alet türü |
| 27 | Üç menteşeyi ısı işlemine göre sıraya dizer | Kalın, dar, tam ölçülü pim | Soğut, ısıt, dokunma | Hepsine aynı işlem = E_TEK | Parça üçlüsü |
| 28 | Termal çubuğun ucundaki zili çaldırır | Çubuk ısınınca zile değmeli | Mesafe kadar ocak | Az/çok ocak = E_MIKTAR | Zil uzaklığı |
| 29 | Soğuyan zincirin gerginliğini ayarlar | Akşam gergin kalacak zincire gündüz pay | Gevşek bırak | Gergin kurar = E_PAY | Soğuma miktarı |
| 30 | Ustanın kartını onarır (yanlışı bulur) | “Demir ısınınca küçülür” yazıyor | Uzar diye düzeltir | Kartı onaylar = E_YON | Kart cümlesi |

## Sıcak hava balonları (31–40)

Görsel/ses: balon sepetleri, brülör, ip; alev uğultusu, rüzgâr. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 31 | Brülörü basılı tutarak balonu şişirir | Balon kapıdan yüksekte geçmeli | Isıt: hava genleşir | Soğutur = E_YON | Kapı yüksekliği |
| 32 | Balonu alçaltmak için kapağı açıp soğutur | Köprü altından geçiş | Hava soğur, büzülür | Isıtır = E_YON | Geçit yüksekliği |
| 33 | Gece için ip boyu bırakır | Gece balon söner mi | Hacim azalır | Aynı kalır = E_GAZ_AYNI | Saat, sıcaklık |
| 34 | Şişirme miktarını güneşe göre seçer | Öğlen güneşte kalacak top | Tam şişirme | Ağzına kadar = E_PAY | Güneş/gölge |
| 35 | Ezik pinpon topunu kurtarır | Ezik top, sıcak ve soğuk su | Sıcak su | Buz = E_YON | Nesne |
| 36 | Şişe ağzındaki balonu tahmin eder | Şişe buza konacak | Balon içeri çekilir | Şişer = E_YON | Kap sıcaklığı |
| 37 | Taneciklerin yerini balona çizer | Isınan hava | Tanecik aynı sayıda, aralık artar | Tanecik büyür = E_TANECIK | Isınma/soğuma |
| 38 | Üç balonu büyükten küçüğe dizer | Buzda, odada, güneşte | Güneş>oda>buz | Ters sıra = E_SIRA | Yerler |
| 39 | Lastik basıncı için yaz ayarı yapar | Uzun yol, sıcak asfalt | Biraz boşluk | Kışa göre = E_PAY | Mevsim |
| 40 | Sepet pilotuna neden kartı iliştirir | Balon yükseldi | Isınan hava genleşti | Hava ağırlaştı = E_KANIT | Olay |

## Buz limanı (41–50)

Görsel/ses: donmuş iskele, kar, fenerler; buz çatırtısı. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 41 | Donmuş kapağı açacak yeri ılık suyla ıslatır | Metal kapak sıkışmış | Dıştaki kapak | Cama döker = E_ICI | Kap türü |
| 42 | Kışlık telin sarkıklığını sürükler | Yazın asılan tel | Gerilir, kısalır | Daha sarkar = E_YON | Mevsim |
| 43 | Köprü ek yerine mevsim etiketi koyar | Geniş derz fotoğrafı | Soğuk gün | Sıcak gün = E_CIKARIM | Derz genişliği |
| 44 | Derz genişliğinden sıcaklığı tahmin edip termometreyi ayarlar | 1, 2, 3 cm derz | Dar=sıcak | Ters = E_CIKARIM | Ölçüm |
| 45 | Ray ustasının üç günlük defterini eşler | Sabah, öğle, gece boyları | Öğle en uzun | Sıra yanlış = E_SIRA | Saatler |
| 46 | Buz tutmuş vanayı güvenle gevşetir | Vana mili sıkışık | Dış halkayı ısıt | Mili ısıtır = E_ICI | Parça |
| 47 | Soğukta çatlayan boruya pay bırakır | Boru iki duvara sabit | Bir uç serbest | İki uç sabit = E_SABIT | Boru boyu |
| 48 | Soğuyan sıvılı düdüğün seviyesini işaretler | Gece ölçüm tüpü | Seviye iner | Çıkar = E_YON | Sıcaklık |
| 49 | Kızak rayına kış parçası seçer | Kısa, tam, uzun parça | Yazın uzayacağı için kısa | Tam = E_PAY | Takılma mevsimi |
| 50 | Limanda yanlış uyarı levhasını söker | “Soğukta metaller uzar” | Levha yanlış | Bırakır = E_YON | Levha |

## Termometre atölyesi (Z ölçek) (51–60)

Görsel/ses: cam tüpler, renkli sıvı; cam tınlaması. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 51 | Sıvı miktarını doldurur | Kaynar suda taşmayacak | Pay bırak | Tam doldurur = E_PAY | Tüp boyu |
| 52 | İnce/kalın boruyu seçer | Küçük değişim görünmeli | İnce boru | Kalın = E_KESIT | İstek |
| 53 | Hazneyi seçer | Daha duyarlı ölçer | Büyük hazne | Küçük = E_HAZNE | İstek |
| 54 | 0 ve 100 çizgilerini işaretler | Buzlu ve kaynar su | İki gözlem noktası | Tek nokta = E_OLCEK | Sıvı boyu |
| 55 | Arayı eşit böler | 0 ile 50 arası 5 parça | Eşit aralık | Rastgele = E_OLCEK | Parça sayısı |
| 56 | Okumayı göz hizasında yapar | Kameranın yüksekliğini ayarlar | Göz hizası | Yukarıdan = E_OKUMA | Seviye |
| 57 | Bozuk termometreyi bulur | Üç ölçer aynı suda | Farklı göstereni ayır | Yanlışı seçer = E_KARSILASTIR | Bozukluk |
| 58 | Sıvı seviyesinden sıcak kabı bulur | Dört kap, bir ölçer | En yüksek=en sıcak | Ters = E_CIKARIM | Kaplar |
| 59 | Metal şeritli ölçeri ayarlar | İki metal bitişik şerit ısınıyor | Az uzayana doğru bükülür | Ters = E_BUKUL | Metal çifti |
| 60 | Termostat dilini yerleştirir | Isınınca devre açılacak | Bükülme yönü | Kapanır = E_BUKUL | İstenen durum |

## Fırın sokağı (61–70)

Görsel/ses: fırın, cam kavanoz, reçel; ateş çıtırtısı. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 61 | Kavanoz kapağını açar | Reçel kavanozu sıkışmış | Kapağı sıcak suya | Camı ısıtır = E_ICI | Kapak/kap |
| 62 | Şişeye içecek payı bırakır | Güneşte kalacak şişe | Pay | Ağzına kadar = E_PAY | Yer |
| 63 | Fırına girecek tepsiye boşluk bırakır | Metal tepsi dar rafta | Genleşme payı | Sıfır boşluk = E_PAY | Raf |
| 64 | Soğuyan ekmek kalıbından çıkışı açıklar | Kalıp ve hava | Soğuyan büzülür | Genişler = E_YON | Kap |
| 65 | Yağ seviyesini ısıtmadan önce ayarlar | Dolu tava | Az doldur | Tam = E_PAY | Kap boyu |
| 66 | Kapalı kabı ocaktan uzaklaştırır | Ağzı kapalı teneke | Gaz genleşir, açılmalı | Güvenli sanır = E_GAZ | Kap |
| 67 | Buzdolabındaki şişenin ezilmesini tahmin eder | Yarı boş pet şişe | İçe çöker | Şişer = E_YON | Yer |
| 68 | Cam bardağı sıcak suya hazırlar | Kalın/ince cam (Z) | Yavaş ve her yanı eşit | Tek yandan = E_ESIT | Cam |
| 69 | İç içe sıkışan iki bardağı ayırır | Biri diğerinde | İçe buz, dışa ılık su | Tersi = E_ICI | Araç |
| 70 | Fırıncıya neden kartı verir | Balon hamur kabardı mı gaz mı | Isınan gaz genleşti | Gaz ağırlaştı = E_KANIT | Olay |

## Demiryolu ovası (71–80)

Görsel/ses: raylar, vagon, makas; tekerlek sesi. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 71 | Vagonu sürüp derz sesini dinler | Kış ve yaz sesi | Geniş derz=soğuk | Ters = E_CIKARIM | Gün |
| 72 | Ray döşeme saatini seçer | Sabah serin, öğle sıcak | Boşluk saate göre | Saat önemsiz = E_PAY | Saat |
| 73 | Bükülen rayın nedenini gösterir | Derzsiz bölüm | Yer kalmamış | Ağır tren = E_NEDEN | Bölüm |
| 74 | Yedek boşluk parçasını yerleştirir | İki sıkışık nokta | İkisine de | Birine = E_EKSIK | Sayı |
| 75 | Makas dilinin yazın takılmasını önler | Dar makas | Pay | Yağlar = E_NEDEN | Açıklık |
| 76 | Uzun ve kısa ray boşluğunu eşler | 40/80/160 m (Z) | Uzun ray geniş derz | Eşit = E_BOY | Boylar |
| 77 | Köprü ayağına kayar mesnet koyar | Sabit/kayar | Bir uç kayar | İkisi sabit = E_SABIT | Köprü |
| 78 | Genleşme tarağını takar | Yol köprüsü dişleri | Dişler arasında boşluk | Dolu = E_PAY | Sıcaklık |
| 79 | Gece-gündüz defterinden boyu çizer | Üç ölçüm | Sıcaklıkla artan çizgi | Ters eğri = E_YON | Ölçümler |
| 80 | Makiniste uyarı seçer | +40 °C gün | Ray uzar, yavaşla | Kısalır = E_YON | Hava |

## Tel ve direk tepeleri (81–90)

Görsel/ses: direkler, teller, kuşlar; rüzgâr. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 81 | Yazın teli sarkık gerer | Yaz montajı | Sarkık | Gergin = E_PAY | Mevsim |
| 82 | Kışın sarkıklığı tahmin eder | Aynı tel kışın | Azalır | Artar = E_YON | Mevsim |
| 83 | Kopan telin kurulum gününü bulur | Gergin yaz teli | Yazın gergin çekilmiş | Kuş = E_NEDEN | Durum |
| 84 | Altından geçecek araca göre tel seçer | Yazın en alçak | Sarkık hâli hesapla | Kışa göre = E_MEVSIM | Araç boyu |
| 85 | Bakır ve çelik teli karşılaştırır (Z) | Eşit boy | Bakır daha çok | Eşit = E_MADDE | Madde |
| 86 | Ağırlıklı gergiyi yerleştirir | Boy değişince ağırlık iner | Isınınca iner | Çıkar = E_YON | Sıcaklık |
| 87 | Teleferik halatını ayarlar | Öğle bakımı | Gece gerilir: pay | Payı yok = E_PAY | Saat |
| 88 | Çamaşır teli fotoğraflarını mevsime eşler | Dört fotoğraf | Sarkık=sıcak | Ters = E_CIKARIM | Fotoğraf |
| 89 | Rüzgâr ile ısı etkisini ayırır | Sallanan/sarkan tel | Boy değişimi ısıdan | Rüzgâr = E_NEDEN | Olay |
| 90 | Bekçiye tahmin raporu dizer | Gözlem→neden→sonuç | Doğru sıra | Karışık = E_SIRA | Olay |

## Lav tüneli boruları (91–100)

Görsel/ses: boru hattı, vanalar, buhar; tıslama. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 91 | Genleşme halkasının yerini seçer | Uzun sıcak boru | Ortaya | Uç sabit = E_SABIT | Boru |
| 92 | Soğuk ve sıcak hatta dirsek dağıtır | İki hat | Sıcağa çok | Eşit = E_MIKTAR | Sıcaklık |
| 93 | Kelepçeyi kayar/sabit seçer | Üç askı | Orta sabit, uçlar kayar | Hepsi sabit = E_SABIT | Askı |
| 94 | Boru kapanırken ne olacağını gösterir | Buhar kesildi | Boru kısalır | Aynı = E_YON | Durum |
| 95 | Depo taşma kabını yerleştirir | Isınan su deposu | Genleşen suya yer | Kapat = E_PAY | Depo |
| 96 | Radyatör genleşme tankını doldurur | Kışın ilk yakış | Yarım bırak | Dolu = E_PAY | Su miktarı |
| 97 | Contayı sızıntıya göre sıkar | Soğuyunca damlayan ek | Büzülme boşluk açtı | Su çoğaldı = E_NEDEN | Ek yeri |
| 98 | Vana sırasını güvenli açar | Sıcak hatta önce hava | Sıra | Rastgele = E_SIRA | Hat |
| 99 | Basınç saatinin nedenini seçer | Kapalı hat ısınıyor | Gaz genleşmek istiyor | Gaz arttı = E_KANIT | Durum |
| 100 | Hattı kendi çizer | Serbest tasarım, iki engel | Her uzun bölümde pay | Pay yok = E_PAY | Harita |

## Gözlem istasyonu (101–110)

Görsel/ses: masa deneyleri, kayıt defteri; kalem sesi. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 101 | Deneyde tek değişkeni ayarlar | Madde etkisi için | Boy ve ısınma aynı | İkisi değişir = E_DEGISKEN | Araştırılan |
| 102 | Ölçüm aracını seçer | Küçük uzama | İbreli düzenek | Göz = E_OLCUM | Madde |
| 103 | Tahmini deneyden önce işaretler | Top halka | Tahmin sonra dene | Sonuca göre = E_TAHMIN | Nesne |
| 104 | Sonuç tablosunu doldurur | Üç ısınma | Artan uzama | Yanlış satır = E_KAYIT | Veriler |
| 105 | Tablodan yeni değeri kestirir | 10,20→30 | Örüntü | Toplar yanlış = E_ORUNTU | Aralık |
| 106 | Hatalı kaydı işaretler | Dört ölçümden biri ters | Uymayanı bul | Doğruyu siler = E_KAYIT | Kayıt |
| 107 | Sonuç cümlesi kurar | Kelime kartları | Isınan genleşir | Nedensiz = E_ACIKLAMA | Madde |
| 108 | Katı-sıvı-gaz deneylerini eşler | Üç düzenek | Üçü de genleşir | Sıvı hariç = E_SIVI | Düzenek |
| 109 | Aynı miktarda hangisi çok değişir (Z) | Katı/sıvı/gaz | Gaz en çok | Katı = E_HAL | Maddeler |
| 110 | Deneyi kendisi planlar | Soru kartı | Araç+sıra+ölçüm | Ölçüm yok = E_PLAN | Soru |

## Tanecik mağarası (111–120)

Görsel/ses: parlayan tanecik modelleri; çan sesi. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 111 | Taneciklerin aralığını sürükler | Isınan katı | Aralık artar | Tanecik büyür = E_TANECIK | Hâl |
| 112 | Sayıyı korur | Soğuyan sıvı | Sayı aynı | Azalır = E_SAYI | Hâl |
| 113 | Titreşim hızını ayarlar | Isınma | Hızlanır | Durur = E_HAREKET | Yön |
| 114 | Yanlış modeli ayıklar | Büyüyen tanecik resmi | Yanlış model | Onaylar = E_TANECIK | Model |
| 115 | Modeli olaya eşler | Dört olay | Doğru eş | Ters = E_YON | Olaylar |
| 116 | Kütle terazisini tahmin eder | Isınan top tartılıyor | Kütle aynı | Artar = E_KUTLE | Nesne |
| 117 | Hâl değiştirmeden genleşmeyi ayırır | Eriyen/genleşen | Genleşmede hâl aynı | Erime = E_HAL | Olay |
| 118 | Modelden makro sonucu seçer | Sıklaşan tanecik | Büzülme | Genleşme = E_YON | Model |
| 119 | Arkadaşın açıklamasını düzeltir | “Tanecikler şişti” | Aralık arttı | Bırakır = E_TANECIK | Cümle |
| 120 | Kendi modelini çizip anlatır | Serbest olay | Sayı+aralık+hız | Eksik = E_ACIKLAMA | Olay |

## Çöl kampı (121–130)

Görsel/ses: kum, çadır, depolar; kum rüzgârı. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 121 | Depoyu gündüz ısısına göre doldurur | Sabah dolum | Pay | Tam = E_PAY | Sıcaklık |
| 122 | Çadır direği ekini ayarlar | Metal geçme | Öğlen sıkışmasın | Sıfır pay = E_PAY | Saat |
| 123 | Gece gerilen ipi ayarlar (Z) | Metal gergi | Gece kısalır | Uzar = E_YON | Saat |
| 124 | Güneşte bırakılan topu önceden indirir | Dolu top | Az indir | Daha şişir = E_YON | Yer |
| 125 | Yakıt tankerine yol payı verir | Serin sabah, sıcak öğle | Boşluk | Yok = E_PAY | Yol süresi |
| 126 | Gölgelik levhalarına derz bırakır | Yan yana sac | Aralık | Bitişik = E_PAY | Sac boyu |
| 127 | Gözlük camı-çerçeve takar | Dar çerçeve | Çerçeveyi ısıt | Camı ısıt = E_ICI | Parça |
| 128 | Sıkışan pusula kapağını açar | Gece sıkıştı | Neden: büzülme | Kum = E_NEDEN | Durum |
| 129 | Gün boyu seviye grafiği kurar | Depo seviyesi | Öğle tepe | Ters = E_YON | Gün |
| 130 | Kamp şefine önlem planı dizer | Üç risk | Her riske doğru önlem | Yanlış eş = E_TEK | Riskler |

## Saat kulesi (131–140)

Görsel/ses: dişliler, sarkaç; tik tak. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 131 | Sarkaç çubuğunun yazdaki boyunu çizer | Metal sarkaç | Uzar | Kısalır = E_YON | Mevsim |
| 132 | Ayar somununu çevirir (Z) | Uzayan sarkaç | Ağırlığı yukarı al | Aşağı = E_TELAFI | Mevsim |
| 133 | Sıkışan dişliyi mile takar | Dar delik | Dişliyi ısıt | Mili ısıt = E_ICI | Ölçü |
| 134 | Çan halkasını söker | Sıkışmış halka | Halkayı ısıt | Soğut = E_YON | Araç |
| 135 | Akrep boşluğunu ayarlar | Öğle güneşi | Pay | Yok = E_PAY | Kadran |
| 136 | İki metalli şeridi takar | Isınınca zil | Bükülme yönü | Ters = E_BUKUL | Metal |
| 137 | Soğukta gevşeyen perçini bulur | Altı perçin | Gevşek olan | Sağlamı söker = E_SAGLAM | Yer |
| 138 | Kule cam pencere payı | Metal çerçevede cam | Boşluk | Sıkı = E_PAY | Boyut |
| 139 | Merdiven korkuluğu ekini kurar | Uzun boru | Kayar ek | Kaynak = E_SABIT | Boy |
| 140 | Saatçiye arıza raporu verir | Yazın geri kalıyor | Sarkaç uzadı | Pil = E_NEDEN | Arıza |

## Gemi güvertesi (141–150)

Görsel/ses: yelken, kazan, güverte; martı, dalga. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 141 | Güverte tahtası-metal ek yerine pay koyar | Sıcak güverte | Metal çok uzar (Z) | Eşit = E_MADDE | Madde |
| 142 | Kazan perçinlerini sıcak çakar | Soğuyunca sıkmalı | Sıcak çak | Soğuk = E_YON | Sıra |
| 143 | Pervane milini yatağa takar | Sıkı geçme | Mili soğut | Mili ısıt = E_YON | Parça |
| 144 | Can yeleği şişirme ayarı | Soğuk deniz | Hacim azalır | Artar = E_YON | Su |
| 145 | Su deposunu limanda doldurur | Sıcak limana gidiş | Pay | Dolu = E_PAY | Rota |
| 146 | Rota boyunca tel ayarı yapar | Kutuptan tropiğe | Sarkar | Gerilir = E_YON | Rota |
| 147 | Lumboz camını söker | Metal çerçeve sıkışık | Çerçeveyi ısıt | Camı = E_ICI | Araç |
| 148 | Buzda kalan halatlı metal kancayı kontrol eder | Kanca deliği | Delik küçülür | Büyür = E_DELIK | Parça |
| 149 | Seyir defterine tahmin yazar | Yarın sıcak | Üç tahmin | Yön hatası = E_YON | Hava |
| 150 | Kaptana kanıt zinciri kurar | Tahmin, gözlem, neden | Üç halka uyumlu | Alakasız = E_KANIT | İddia |

## Yanardağ araştırma üssü (151–160)

Görsel/ses: kaya, sensör, robot kol; derin gürültü. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 151 | Robot kola ısı kalkanı payı verir | Eklem lava yakın | Pay | Sıkı = E_PAY | Uzaklık |
| 152 | Sensör kablosunu döşer | Isınıp soğuyan hat | Gevşek döşe | Gergin = E_PAY | Hat |
| 153 | Metal köprüyü iki sıcaklıkta dener | Patlama öncesi/sonrası | İki durum | Tek = E_TEK | Uçlar |
| 154 | Erimeyen ama uzayan parçayı seçer (Z) | Üç madde | Az genleşen | Çok genleşen = E_MADDE | İstek |
| 155 | Soğuma çatlağını açıklar | Lav taşı soğudu | Büzülür, çatlar | Genişler = E_YON | Kaya |
| 156 | Gaz tüpünü güvenli yere taşır | Isınan tüp | Serine | Yakına = E_GAZ | Yer |
| 157 | Numune kabı kapağı seçer | Sıcak numune | Soğuyunca açılır payı | Sıkı = E_PAY | Numune |
| 158 | Uyarı sisteminin şeridini kurar | Isınınca lamba | Doğru temas | Ters = E_BUKUL | Eşik |
| 159 | Arızalı istasyonda üç hatayı bulur | Derz, depo, tel | Üçü | Eksik = E_BULAMADI | Yerler |
| 160 | Tahliye köprüsünü baştan kurar | Dört parça birlikte | Hepsi pay ve yön | Tek hata = E_TEK | Koşullar |

## Buz ve ateş geçidi (161–170)

Görsel/ses: yarısı kar yarısı lav; iki ses katmanı. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 161 | Parkurda giderken doğru kapıyı seçerek uzayanı geçer | İki kapı: uzar/kısalır | Isı durumuna göre | Ters = E_YON | Bölge |
| 162 | Sıcak bölgede kısa, soğukta uzun rampa takar | Yarık genişliği | Boyu hesapla | Sabit = E_PAY | Yarık |
| 163 | Balon köprüyü sıcaklıkla taşır | Gaz iskele | Soğuk yanda ısıt | Soğut = E_YON | Geçiş |
| 164 | Sıvı kaldıraçlı kapıyı açar | Isınınca sıvı yükselir | Alev tut | Buz = E_YON | Yükseklik |
| 165 | Halka-top kilidini sırayla çözer | Üç kilit | Her birine uygun araç | Aynı araç = E_TEK | Kilit |
| 166 | Gece-gündüz döngüsünde yol açar | Döner güneş | Doğru anda geç | Yanlış an = E_MEVSIM | Hız |
| 167 | Arkadaş robotu yönlendirir | Komut kartları | Neden sonuca uygun sıra | Karışık = E_SIRA | Görev |
| 168 | Yardımsız karma kontrol noktası | Beş farklı nesne | Hepsinde yön | Yön = E_YON | Nesneler |
| 169 | Kendi tuzaklı sorusunu kurar (ustalık) | Madde+sıcaklık seçer, sonucu işaretler | Tutarlı çift | Çelişik = E_ACIKLAMA | Seçim |
| 170 | Dünya sonu inişi: tüm kurulumlar | Beş sığınak ardışık | Yardımsız | Herhangi = E_TEK | Koşullar |

## Kaplıca vadisi (171–180)

Görsel/ses: sıcak su havuzları, buhar, ahşap köprü; su şırıltısı. Sonunda MEB durağı (BLOCKED).

| Level | Eylem | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni = kod | Tekrarda değişen |
|--|--|--|--|--|--|
| 171 | Havuz borusunu ilk kez sıcak suya açmadan önce pay bırakır | İki sabit duvar arası boru | Dirsek ekle | Düz boru = E_PAY | Boru boyu |
| 172 | Havuz doluluğunu işaretler | Su ısıtılacak | Taşma payı | Ağzına kadar = E_PAY | Havuz |
| 173 | Ahşap köprünün metal bağlantısını seçer | Yazın sıkışan bağ | Oval delik | Tam delik = E_PAY | Bağlantı |
| 174 | Buhar odasının kapısını açar | Metal kapı sıkıştı | Neden: ısınıp genleşti | Paslandı = E_NEDEN | Durum |
| 175 | Şamandıralı vanayı ayarlar | Su soğuyunca seviye | Seviye iner | Çıkar = E_YON | Sıcaklık |
| 176 | Kapalı topu havuzdan toplar | Sıcak suda yüzen top | Şişer | Küçülür = E_YON | Su |
| 177 | Soğuk su musluğu milini söker | Sıkışan mil | Yuvayı ısıt | Mili ısıt = E_ICI | Parça |
| 178 | Termal haritada riskli yeri işaretler | Beş nokta | Isıya yer olmayan iki nokta | Sağlamı seçer = E_SAGLAM | Harita |
| 179 | Ziyaretçi tabelasını düzeltir | “Sıvılar genleşmez” | Yanlış cümleyi değiştir | Onaylar = E_SIVI | Cümle |
| 180 | Vadi köprüsünü kendisi boyutlandırır | İki sıcaklık ucu | Tek aralık ve kapak | Tek uca bakar = E_TEK | Uçlar |
