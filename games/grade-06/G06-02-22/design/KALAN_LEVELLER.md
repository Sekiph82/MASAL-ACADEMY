# Elektrik Dedektifi: kalan leveller (yalnız plan)

Sahip kuralı: `docs/GOREV_HEDEFI.md`, "Önce bütün oyunlar". Bu oyun 20 farklı görevi geçti; yeni level şimdi yapılmaz.
Bu belge `YIRMI_BIR_BOLUM_PLANI.md` taslağının ayrıntılı hâlidir.

## Sayı

| Var (10 bölüm, tasarım sayımı) | Yeni farklı görev | Tekrar görevi | Toplam | MEB (ayrı) |
|---|---|---|---|---|
| yaklaşık 72 | 70 | 38 | 180 | 20 hedef, 15 bağlı, 5 eksik |

Kazanım dar: dürüst farklı görev tavanı yaklaşık 142. Kalan 38 görev tekrar kuralıyla aynı bölümün içinde art arda gelir; öğrenci bölümü yardımsız çözene kadar sürer. Atlama yoktur.

## Her level için ortak

- Öğrenme çıktısı: **FB.6.6.1 (`G6-FEN-30`)**; aşağıdaki bütün satırlar bu koddadır.
- Yanlışta önce neden söylenir, sonra benzeri gelir; yardım her benzerinde azalır. Cevabın yeri değişir.
- Yalnız küçük pil ve hassas lamba. Priz, ev aleti, musluk suyu, meyve, canlı yok. Su sonuçları öğretmen onayı bekler.
- Parlaklık, direnç, devre sembolü, seri/paralel adı yok.
- Görsel: mevcut stil (codex-imagegen), manifeste yazılır. Ses: kodla üretilen kısa tonlar, kapatılabilir.
- MEB: resmî soru yalnız bağlantıyla (`docs/MEB_ESLEME.md`), bölüm sonu istasyonunda, sınıf girişiyle; özgün görev MEB diye gösterilmez.

## L11 Bozuk test lambası (6 görev + 4 tekrar) · G6-FEN-30

- Eylem: Lambayı bilinen iletkene değdir; yanmıyorsa arızalı yeri bul, değiştir, yeniden sına.
- Hata: `E_TOOL` = araç sınanmadan "iletmez" denemez.
- Tekrarda değişen: bilinen iletken (bakır, kaşık, anahtar, folyo) ve arızalı yer yer değiştirir.
- Görsel/ses: bitmiş pil, kopuk uç, sönük lamba çizimi; "tık" ve onarım sesi.
- MEB yeri: bölüm sonu 2 soru: deney düzeneği.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 73 | Bakıra değdir: lamba yanmıyor. Ne denir? | Önce araç sınanır; bakır için karar verilmez | `E_TOOL` |
| 74 | Pil bitmiş: arızayı bul ve değiştir | Pil değişir, bakırla yeniden yanar | `E_TOOL` |
| 75 | Kırmızı uç kopuk: arızayı bul | Uç takılır, sınama yanar | `E_TOOL` |
| 76 | Lamba gevşek: arızayı bul | Lamba takılır, sınama yanar | `E_TOOL` |
| 77 | Araç sağlam, cetvel yakmıyor: karar ver | İletmez (sınanmış araçla) | `E_TOOL` |
| 78 | İki arkadaştan hangisi haklı: sınayan mı, sınamayan mı? | Aracı önce sınayan | `E_TOOL` |

## L12 Test lambasını kur (5 görev + 3 tekrar) · G6-FEN-30

- Eylem: Pili, lambayı ve iki ucu dokunarak bağla; sonra bir eşyayla dene.
- Hata: `E_LOOP` = halkada boş uç varken hiçbir eşya lambayı yakmaz.
- Tekrarda değişen: parçaların başlangıç yeri ve deneme eşyası değişir.
- Görsel/ses: pil, lamba, iki kablo ayrı parça; takılma sesi.
- MEB yeri: bölüm sonu 1 soru: düzenekte eksik parça.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 79 | Parçaları bağla, anahtarla dene | Kapalı halka; lamba yanar | `E_LOOP` |
| 80 | Bir uç boşta kalmış düzeneği tamamla | Boş uç pile bağlanır | `E_LOOP` |
| 81 | Pilsiz düzeneğe eksik parçayı seç | Pil | `E_LOOP` |
| 82 | Lambasız düzeneğe eksik parçayı seç | Lamba | `E_LOOP` |
| 83 | İki düzenekten hangisi deney yapar? | Boş ucu olmayan | `E_LOOP` |

## L13 Karasis’in sahte defteri (8 görev + 5 tekrar) · G6-FEN-30

- Eylem: Defterdeki kayıtlı sonucu yeniden ölçerek doğrula ya da düzelt.
- Hata: `E_LOG` = kayıt, ölçmeden doğru sayılmaz; `E_READ` = lamba ters okundu.
- Tekrarda değişen: yanlış satırın yeri ve eşyası her turda başka.
- Görsel/ses: defter sayfası, düzeltme damgası; kalem sesi.
- MEB yeri: bölüm sonu 2 soru: sonuç tablosu okuma.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 84 | "Cam: lamba yandı" satırını sına | Yanlış; cam yakmaz | `E_LOG` |
| 85 | "Grafit: yanmadı" satırını sına | Yanlış; grafit yakar | `E_LOG` |
| 86 | "Tuzlu su: yandı" satırını sına | Doğru; onayla | `E_READ` |
| 87 | "Saf suyla şekerli su: yandı" satırını sına | Yanlış; yakmaz | `E_LOG` |
| 88 | "Kauçuk: yanmadı" satırını sına | Doğru; onayla | `E_READ` |
| 89 | Üç satırdan yanlış olanı bul: folyo, ip, yağ | Ölçüme uymayan satır düzeltilir | `E_LOG` |
| 90 | Sonuç sütunu boş tabloyu ölçerek doldur | Her satır kendi ölçümüyle | `E_READ` |
| 91 | Aynı eşyaya iki farklı kayıt: hangisi doğru? | Yeniden ölçümün gösterdiği | `E_LOG` |

## L14 Uzun zincir (7 görev + 4 tekrar) · G6-FEN-30

- Eylem: Art arda dizili eşyalarda önce "yanar/yanmaz" de, sonra en az ölçümle engeli bul.
- Hata: `E_CHAIN` = yoldaki tek yalıtkan bütün yolu açar; `E_PART` = engel olmayan yeri suçlamak.
- Tekrarda değişen: zincir uzunluğu, engelin yeri ve maddesi değişir.
- Görsel/ses: sıralı yuva şeridi; her ölçümde kısa ton.
- MEB yeri: bölüm sonu 2 soru: devrede hangi madde lambayı yakmaz.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 92 | Üç metal dizili: yanar mı? | Yanar | `E_CHAIN` |
| 93 | Bakır, kauçuk, folyo: yanar mı? | Yanmaz; engel kauçuk | `E_CHAIN` |
| 94 | Beş eşya, biri cam: engeli en az ölçümle bul | Yarıdan bölerek cam bulunur | `E_PART` |
| 95 | İki engelli zincir: hepsini bul | İkisi de çıkarılmadan yanmaz | `E_PART` |
| 96 | Grafitli zincir: yanar mı? | Diğerleri iletkense yanar | `E_CHAIN` |
| 97 | Tuzlu su kabı zincirde: yanar mı? | Yanar | `E_CHAIN` |
| 98 | Saf su kabı zincirde: yanar mı? | Yanmaz | `E_CHAIN` |

## L15 Deneyini anlat (6 görev + 3 tekrar) · G6-FEN-30

- Eylem: Resimli adımları sıraya koy, deneyi yap, sonuç cümlesini kanıttan seç.
- Hata: `E_ORDER` = sonuç, gözlemden önce yazılamaz; `E_READ` = gözlemle uyuşmayan sonuç.
- Tekrarda değişen: eşya ve adım kartlarının sırası değişir.
- Görsel/ses: üç adım kartı; kart yerleşme sesi.
- MEB yeri: bölüm sonu 2 soru: deneyin adımı ve sonucu.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 99 | Kart sırala: kur, değdir, gözle | Kur → değdir → gözle | `E_ORDER` |
| 100 | Silgiyle deneyi yap, sonucu seç | "Lamba yanmadı; bu yerde iletmedi" | `E_READ` |
| 101 | Anahtarla deneyi yap, sonucu seç | "Lamba yandı; iletti" | `E_READ` |
| 102 | Eksik adımı bul: aracı sınama | Önce bilinen iletkenle sınanır | `E_ORDER` |
| 103 | Yanlış cümleyi ayıkla: "parlak, o hâlde iletir" | Görünüş kanıt değildir | `E_ORDER` |
| 104 | Gözlemi verilen deneyde eşyayı seç | Yanmadıysa listedeki yalıtkan | `E_READ` |

## L16 Çözelti hazırla (6 görev + 4 tekrar) · G6-FEN-30

- Eylem: Saf suya madde ekle, karıştır, her adımda yeniden ölç.
- Hata: `E_WET` = eklemeden önceki sonuç, yeni karışım için geçmez; `E_READ` = lamba ters okundu.
- Tekrarda değişen: eklenen madde ve sıra değişir; öğretmen onayı gerektiren karışım eklenmez.
- Görsel/ses: kap, tuz, şeker, kaşık; dökme ve karıştırma sesi.
- MEB yeri: bölüm sonu 2 soru: sıvıların iletkenliği.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 105 | Saf suyu ölç | İletmez (bu düzenekte) | `E_READ` |
| 106 | Tuz ekle, yeniden ölç | İletir | `E_WET` |
| 107 | Saf suya şeker ekle, ölç | İletmez | `E_WET` |
| 108 | Hangisini eklersen lamba yanar: tuz, şeker? | Tuz | `E_WET` |
| 109 | Şekerli suya tuz ekle, ölç | İletir | `E_WET` |
| 110 | Kuru tuzu ve tuzlu suyu karşılaştır | Kuru tuz yakmaz, tuzlu su yakar | `E_READ` |

## L17 Kaplamalı metal (5 görev + 3 tekrar) · G6-FEN-30

- Eylem: Kaplı ve çıplak yeri ayrı ölç, yola hangi yerin değeceğini seç.
- Hata: `E_PART` = ölçülen yer, yola değecek yer değil.
- Tekrarda değişen: kaplama rengi ve açık yerin konumu değişir.
- Görsel/ses: kaplı tel, kaplı kaşık, kaplı ataş (var), kaplı makas sapı; dokunma sesi.
- MEB yeri: bölüm sonu 1 soru: kablonun kılıfı.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 111 | Kaplı telin ucunda yolu tamamla | Çıplak uçlar değdirilir | `E_PART` |
| 112 | Aynı teli kaplamasından ölç | Kaplama iletmez | `E_PART` |
| 113 | Plastik saplı makas: ağız mı sap mı iletir? | Ağız iletir, sap iletmez | `E_PART` |
| 114 | Kaplı ataşı yola koy | Çelik yerinden | `E_PART` |
| 115 | Saplı kaşığı ayırıcıya koy | Plastik sapından | `E_PART` |

## L18 Şalter yap (5 görev + 4 tekrar) · G6-FEN-30

- Eylem: Basınca değen parçayı ve sapını seç; bas-bırak ile dene.
- Hata: `E_OPEN` = değen parça yalıtkansa basınca yol kapanmaz; `E_GRIP` = parmağın bastığı yer iletken olmamalı.
- Tekrarda değişen: köprü ve düğme maddeleri değişir.
- Görsel/ses: basmalı şalter çizimi; bas sesi.
- MEB yeri: bölüm sonu 1 soru: anahtar açık/kapalı devre.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 116 | Köprü parçasını seç: folyo, karton | Folyo | `E_OPEN` |
| 117 | Düğme kapağını seç: plastik, çelik | Plastik | `E_GRIP` |
| 118 | Basmadan lamba yanar mı? | Yanmaz; yol açık | `E_OPEN` |
| 119 | Basınca yanmıyor: nedenini bul | Köprü yalıtkan | `E_OPEN` |
| 120 | Hep yanıyor: nedenini bul | Köprü hiç kalkmıyor | `E_OPEN` |

## L19 Sıralama bandı (10 görev + 4 tekrar) · G6-FEN-30

- Eylem: Pazar eşyasını dedektörde ölç, iki sandıktan birine sürükle.
- Hata: `E_NOTEST` = ölçmeden sandığa konmaz; `E_READ` = lamba ters okundu.
- Tekrarda değişen: eşya sırası ve sandıkların yeri değişir.
- Görsel/ses: demir çivi (var), tel toka, metal para, tebeşir, mum, lastik bant, cam bilye, plastik kaşık, kuru yaprak, grafit uç; sandık sesi.
- MEB yeri: bölüm sonu 2 soru: iletken–yalıtkan sınıflama.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 121 | Tel toka | İletir | `E_NOTEST / E_READ` |
| 122 | Metal para | İletir | `E_NOTEST / E_READ` |
| 123 | Tebeşir | İletmez | `E_NOTEST / E_READ` |
| 124 | Mum | İletmez | `E_NOTEST / E_READ` |
| 125 | Lastik bant | İletmez | `E_NOTEST / E_READ` |
| 126 | Cam bilye | İletmez | `E_NOTEST / E_READ` |
| 127 | Plastik kaşık | İletmez | `E_NOTEST / E_READ` |
| 128 | Kuru yaprak | İletmez | `E_NOTEST / E_READ` |
| 129 | Kalem ucu (grafit) | İletir | `E_NOTEST / E_READ` |
| 130 | Demir makas ağzı | İletir | `E_NOTEST / E_READ` |

## L20 Tanık sözleri (7 görev + 3 tekrar) · G6-FEN-30

- Eylem: Köylünün sözünü sınayacak eşyayı seç, ölç, sözü onayla ya da çürüt.
- Hata: `E_CLAIM` = söze uyan örnek sözü kanıtlamaz; uymayan örnek çürütür.
- Tekrarda değişen: söz ve eşya listesi değişir.
- Görsel/ses: üç köylü portresi; konuşma balonu sesi.
- MEB yeri: bölüm sonu 2 soru: genelleme ve kanıt.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 131 | "Ağır olan iletir" | Cam parça ile çürür | `E_CLAIM` |
| 132 | "İnce olan iletmez" | Bakır tel ile çürür | `E_CLAIM` |
| 133 | "Yumuşak olan iletmez" | Alüminyum folyo ile çürür | `E_CLAIM` |
| 134 | "Renkli olan iletmez" | Sarı pirinç anahtar ile çürür | `E_CLAIM` |
| 135 | "Islak bez hep iletir" | Saf suyla ıslanan bez ile çürür | `E_CLAIM` |
| 136 | "Bütün sular aynıdır" | Saf su ve tuzlu su ile çürür | `E_CLAIM` |
| 137 | "Kalem hiç iletmez" | Grafit ucu ile çürür | `E_CLAIM` |

## L21 Köyün sorunu (5 görev + 1 tekrar) · G6-FEN-30

- Eylem: Evdeki beş eşyadan bir aletin parçasını seç, kanıtını göster.
- Hata: `E_GRIP` = tutulan yer yalıtkan olmalı; `E_OPEN` = elektriğin geçeceği yer iletken olmalı.
- Tekrarda değişen: istenen alet ve eşya takımı değişir.
- Görsel/ses: kepçe, fener gövdesi, zil, tamir çantası; tamamlanma ezgisi.
- MEB yeri: bölüm sonu 2 soru: günlük yaşamda iletken–yalıtkan seçimi.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 138 | Güvenli kepçe sapı seç (küçük pilli oyuncak) | Plastik ya da kuru tahta, ölçümle | `E_GRIP` |
| 139 | Fener yayı için parça seç | Ölçülmüş metal | `E_OPEN` |
| 140 | Zil düğmesinin kapağını seç | Ölçülmüş yalıtkan | `E_GRIP` |
| 141 | Kopan yolu evdeki eşyayla yamala | İletken parça (folyo) | `E_OPEN` |
| 142 | Arkadaşın seçimini denetle ve düzelt | Kanıtsız parça ölçülür | `E_OPEN` |

## Yapım sırası (bütün oyunlar bittikten sonra)

1. A ve C (en farklı iki iş), erken inceleme. 2. B, D, E. 3. F–K; bunlar eski işlere yakındır, incelemede dolgu çıkarsa tekrar sayılır.
- Kimlikler L11–L21; eski kayıtlar açık kalır. Her bölümde eski kayıt testi ve iki boyutta dokunarak oynama.
