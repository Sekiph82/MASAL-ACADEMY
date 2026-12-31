# Kalan seviyeler (21-180)

Oynanabilir 20 iz bitti; aşağıdaki 160 seviye **yazılmış plandır, yapılmamıştır**. Sıra oyunlar arası tur bittikten sonra gelir (20 level kuralı).
Her satır ayrı görevdir. Her aile: 1. seviye yardımlı, sonrakiler yardım azalarak; yanlışta aynı seviyede yeni düzen, yardımsız çözülene kadar. Atlama yok, süre yok.
MEB sorusu yeri: her ailenin sonundaki ara durak (★). Yalnız kaynağı ve kullanım hakkı doğrulanmış soru konur; şu an doğrulanmış soru yok (BLOCKED). Özgün soruya MEB denmez.

## 1. Açıyı sayıyla söyle
- Çıktı: FB.6.4.2
- Eylem: Işını çizdikten sonra açıölçeri normale oturtur, gelme ve yansıma açısını kadrandan ayarlar.
- Hata: `E_ANGLE` — Açıölçerin sıfırı normale değil yüzeye konmuş.
- Tekrarda değişen: Ayna eğimi, ışının geldiği yan
- Görsel ve ses: Pirinç açıölçer; çentik sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 21 | Yatay aynaya normalle 25° gelen ışının iki açısını kur. | 25° ve 25° | FB.6.4.2 | E_ANGLE |
| 22 | Ayna yüzeyiyle 25° yapan ışının iki açısını kur. | 65° ve 65° | FB.6.4.2 | E_ANGLE |
| 23 | Gelen ile yansıyan arasında 80° var; gelme açısını kur. | 40° | FB.6.4.2 | E_ANGLE |
| 24 | Yansıyan ışın yüzeyle 50° yapıyor; gelme açısını kur. | 40° | FB.6.4.2 | E_ANGLE |
| 25 | Işın aynaya dik geliyor; iki açıyı kur ve yansıyanı çiz. | 0°, ışın aynı yoldan döner | FB.6.4.2 | E_ANGLE |

★ MEB ara durağı 1 (soru doğrulanana kadar kapalı).

## 2. Aynayı açıölçerle çevir
- Çıktı: FB.6.4.2
- Eylem: Gelen ve gidecek yol verilir; önce normali iki yolun ortasına çizer, sonra aynayı normale dik koyar.
- Hata: `E_NORMAL` — Ayna yollardan birine dik konmuş.
- Tekrarda değişen: Yolların açısı ve yeri
- Görsel ve ses: Raylı ayna; kilit sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 26 | Sağdan gelen ışın yukarı dönsün. | Normal iki yolun ortasında, ayna 45° | FB.6.4.2 | E_NORMAL |
| 27 | Işın geldiği yola geri dönsün. | Normal gelen yolun üstünde, ayna ışına dik | FB.6.4.2 | E_NORMAL |
| 28 | Yollar arasında 60° var. | Normal her yola 30° | FB.6.4.2 | E_NORMAL |
| 29 | Yollar arasında 140° var. | Normal her yola 70° | FB.6.4.2 | E_NORMAL |
| 30 | Yukarıdan inen ışın sağa gitsin. | Ayna 45°, normal köşegen | FB.6.4.2 | E_NORMAL |

★ MEB ara durağı 2 (soru doğrulanana kadar kapalı).

## 3. Işık saati
- Çıktı: FB.6.4.2
- Eylem: Güneş ışığı yerine geçen fenerin yeri değiştikçe aynanın duvara attığı lekeyi önceden işaretler.
- Hata: `E_ANGLE` — Fener yer değiştirince normal de döner sanılmış.
- Tekrarda değişen: Fener durakları
- Görsel ve ses: Saat kadranı; tik sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 31 | Fener 20°’den 30°’ye geçince leke nereye kayar? | Yansıyan ışın normalden 10° daha uzaklaşır | FB.6.4.2 | E_ANGLE |
| 32 | Lekeyi 4 numaraya düşürecek fener durağını seç. | Gelme açısı o numaraya giden yansıma açısına eşit olan durak | FB.6.4.2 | E_ANGLE |
| 33 | Ayna sabit, fener normalin üstüne gelirse leke nerede? | Fenerin hemen arkasında/aynı yolda | FB.6.4.2 | E_ANGLE |
| 34 | Fener normalin öbür yanına geçerse? | Leke de öbür yana geçer | FB.6.4.2 | E_ANGLE |
| 35 | Lekeyi hiç oynatmadan iki fener konumu kurulabilir mi? Dene. | Hayır: her gelme açısının tek yansıma yolu var | FB.6.4.2 | E_ANGLE |

★ MEB ara durağı 3 (soru doğrulanana kadar kapalı).

## 4. Ayna dönerse ışın ne kadar döner
- Çıktı: FB.6.4.2
- Eylem: Aynayı bir çentik çevirmeden önce yeni yansıyan ışını çizer.
- Hata: `E_ANGLE` — Işın da ayna kadar döner sanılmış.
- Tekrarda değişen: Başlangıç açısı, dönüş yönü
- Görsel ve ses: Dişli ses, iz çizgisi kalır

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 36 | Ayna 15° dönerse yansıyan ışını çiz. | 30° döner | FB.6.4.2 | E_ANGLE |
| 37 | Yansıyan ışını 60° döndürmek için aynayı ne kadar çevirirsin? | 30° | FB.6.4.2 | E_ANGLE |
| 38 | Ayna geri yönde 15° dönerse. | Işın 30° geri döner | FB.6.4.2 | E_ANGLE |
| 39 | Aynayı çevirince gelme açısı 0° olsun. | Normal gelen ışının üstüne gelir | FB.6.4.2 | E_ANGLE |
| 40 | İki ölçümden kuralı kendi tahmin et, üçüncüyü önceden işaretle. | Işın dönüşü ayna dönüşünün iki katı | FB.6.4.2 | E_ANGLE |

★ MEB ara durağı 4 (soru doğrulanana kadar kapalı).

## 5. Karanlık koridor
- Çıktı: FB.6.4.2
- Eylem: Üç aynalı yolu sondan başa doğru kurar.
- Hata: `E_MIRROR` — Aynalar sırayla değil rastgele kurulmuş; ilk sapan ayna bulunmamış.
- Tekrarda değişen: Hedef yeri, sandıklar
- Görsel ve ses: Uzun koridor; her sekmede ayrı nota

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 41 | Üç aynayla ışığı L biçimli koridorun sonuna götür. | Üç sekmede de eşit açı, hedef yanar | FB.6.4.2 | E_MIRROR |
| 42 | Ortadaki ayna çakılı; iki uçtakini kur. | Işık çakılı aynadan geçerek hedefe varır | FB.6.4.2 | E_MIRROR |
| 43 | İki hedefli koridor: yalnız uzaktakini yak. | Yakın hedefin yanından geçen yol | FB.6.4.2 | E_MIRROR |
| 44 | Bir aynayı hiç kullanmadan ulaş. | İki sekmeli yol | FB.6.4.2 | E_MIRROR |
| 45 | En az sayıda çevirişle onar. | Yalnız ilk sapan aynayı düzeltmek | FB.6.4.2 | E_MIRROR |

★ MEB ara durağı 5 (soru doğrulanana kadar kapalı).

## 6. İki fener, iki iş
- Çıktı: FB.6.4.2
- Eylem: Aynı ayna düzeniyle iki ışının ayrı ayrı nereye gideceğini işaretler.
- Hata: `E_ANGLE` — İkinci ışın için birincinin açısı kopyalanmış.
- Tekrarda değişen: Fener yerleri
- Görsel ve ses: Sıcak ve soğuk beyaz ışık; iki tını

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 46 | Aynaya 20° ve 50° ile gelen iki ışının duvardaki lekelerini koy. | 20° ve 50° ile dönerler | FB.6.4.2 | E_ANGLE |
| 47 | İki ışın aynı noktaya gelsin, lekeler ayrı mı? | Evet, her biri kendi açısıyla | FB.6.4.2 | E_ANGLE |
| 48 | Paralel iki ışın düz aynadan sonra nasıl gider? | Yine paralel | FB.6.4.2 | E_ANGLE |
| 49 | Kesişen iki ışının aynadan sonraki yollarını çiz. | Her biri yasaya uyar | FB.6.4.2 | E_ANGLE |
| 50 | Fenerlerden birini kapatmadan hangi lekenin kime ait olduğunu göster. | Yolu geriye izlemek | FB.6.4.2 | E_ANGLE |

★ MEB ara durağı 6 (soru doğrulanana kadar kapalı).

## 7. Ayna mı başka şey mi
- Çıktı: FB.6.4.2
- Eylem: Leke yerlerinden gizli aynanın yerini ve eğimini çıkarır.
- Hata: `E_NORMAL` — Normal, gelen ve çıkan yolun ortasına konmamış.
- Tekrarda değişen: Gizli ayna yeri
- Görsel ve ses: Perdeli kutu; açılış sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 51 | Kutuya giren ve çıkan yol belli; aynayı çiz. | Aynanın normali iki yolun açıortayı | FB.6.4.2 | E_NORMAL |
| 52 | Giriş ve çıkış aynı delik. | Ayna ışına dik | FB.6.4.2 | E_NORMAL |
| 53 | Çıkış girişe paralel ve ters: kaç ayna? | İki ayna, aralarında 90° | FB.6.4.2 | E_NORMAL |
| 54 | Çıkış girişin devamı yönünde: iki aynayı yerleştir. | Paralel iki ayna (periskop) | FB.6.4.2 | E_NORMAL |
| 55 | Üç giriş-çıkış çiftinden tek aynaya uymayanı bul. | Açıortayı farklı olan çift | FB.6.4.2 | E_NORMAL |

★ MEB ara durağı 7 (soru doğrulanana kadar kapalı).

## 8. Köşe geri yollar
- Çıktı: FB.6.4.2
- Eylem: Dik iki aynaya ışın yollar, dönen yolu önceden çizer.
- Hata: `E_ANGLE` — İkinci aynada birinci aynanın normali kullanılmış.
- Tekrarda değişen: Geliş açısı ve giriş noktası
- Görsel ve ses: Liman köşe aynası; çift tını

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 56 | 30° ile giren ışının çıkışını çiz. | Gelen yola paralel, ters yönde | FB.6.4.2 | E_ANGLE |
| 57 | 60° ile giren ışın. | Yine ters ve paralel | FB.6.4.2 | E_ANGLE |
| 58 | Aynalar 120° açık olsaydı ikinci sekmeyi çiz. | Her aynada eşit açı; dönüş paralel olmaz | FB.6.4.2 | E_ANGLE |
| 59 | Fenerin yanındaki hedefi yalnız köşeyle yak. | Dik köşe, hedef fenere yakın | FB.6.4.2 | E_ANGLE |
| 60 | Giriş noktasını kaydırınca çıkış ne olur? | Kayar ama yönü aynı kalır | FB.6.4.2 | E_ANGLE |

★ MEB ara durağı 8 (soru doğrulanana kadar kapalı).

## 9. Periskop atölyesi
- Çıktı: FB.6.4.2
- Eylem: Parçaları verilen periskobu kendi boyutlarında kurar.
- Hata: `E_MIRROR` — İki ayna birbirine paralel konmamış.
- Tekrarda değişen: Boru boyu, göz yeri
- Görsel ve ses: Karton boru; kapak sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 61 | Kalabalığın üstünden sahneyi gören periskop. | İki paralel ayna 45° | FB.6.4.2 | E_MIRROR |
| 62 | Köşeyi dönüp bakan düz boru. | Tek ayna 45° | FB.6.4.2 | E_MIRROR |
| 63 | Aşağıya bakan periskop. | Aynalar ters yönde 45° | FB.6.4.2 | E_MIRROR |
| 64 | Uzun boruda ışık yine gelsin. | Açılar değişmez, yalnız yol uzar | FB.6.4.2 | E_MIRROR |
| 65 | Aynalardan biri ters takılmış; bul. | Paralel olmayan ayna | FB.6.4.2 | E_MIRROR |

★ MEB ara durağı 9 (soru doğrulanana kadar kapalı).

## 10. Kimin görüntüsü
- Çıktı: FB.6.4.2
- Eylem: Aynada kimin kimi görebileceğini göz ile cisim arasındaki yolu çizerek seçer.
- Hata: `E_ANGLE` — Aynanın tam önündekinin görüleceği sanılmış.
- Tekrarda değişen: Kişi yerleri
- Görsel ve ses: Dans salonu aynası; fısıltı

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 66 | Lodos aynada kediyi görsün: aynadaki noktayı işaretle. | İki yolun normalle eşit açı yaptığı nokta | FB.6.4.2 | E_ANGLE |
| 67 | Aynı noktadan kedi Lodos’u görür mü? | Evet, yol tersine de izlenir | FB.6.4.2 | E_ANGLE |
| 68 | Perde aynanın yarısını örtüyor; görür mü? | Yansıma noktası açıktaysa | FB.6.4.2 | E_ANGLE |
| 69 | En kısa aynayla boydan boya kendini görme noktalarını işaretle. | Baş ve ayak için iki ayrı yansıma noktası | FB.6.4.2 | E_ANGLE |
| 70 | Üç kişiden hangisi görünmez? | Yansıma noktası ayna dışında kalan | FB.6.4.2 | E_ANGLE |

★ MEB ara durağı 10 (soru doğrulanana kadar kapalı).

## 11. Yüzey eşleştir
- Çıktı: FB.6.4.1
- Eylem: Işın demetinin dönüş resmine bakıp yüzeyi seçer.
- Hata: `E_SORT` — Parlak renk düzgün yüzey sanılmış.
- Tekrarda değişen: Yüzey çiftleri
- Görsel ve ses: Büyüteçli kesit; kâğıt/metal sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 71 | Üç paralel ışın paralel döndü: hangisi, ayna mı kâğıt mı? | Ayna | FB.6.4.1 | E_SORT |
| 72 | Işınlar her yana gitti: cilalı taş mı ham taş mı? | Ham taş | FB.6.4.1 | E_SORT |
| 73 | Aynı kâğıt laminelenince ne olur? | Daha düzgün yansıtır | FB.6.4.1 | E_SORT |
| 74 | Alüminyum folyo açılıp ütülenince? | Dağınıktan düzgüne yaklaşır | FB.6.4.1 | E_SORT |
| 75 | Sakin göl ve rüzgârlı göl resimlerini eşle. | Sakin düzgün, rüzgârlı dağınık | FB.6.4.1 | E_SORT |

★ MEB ara durağı 11 (soru doğrulanana kadar kapalı).

## 12. Yüzeyi değiştir
- Çıktı: FB.6.4.1
- Eylem: Verilen amaca uygun yüzeyi seçip yerine taşır ve ışın demetiyle sınar.
- Hata: `E_SCATTER` — Dağıtma gereken yere toplayan yüzey konmuş ya da tersi.
- Tekrarda değişen: Amaç ve oda
- Görsel ve ses: Atölye rafı; yerine oturma sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 76 | Sinema perdesi: herkes görsün. | Mat beyaz, dağınık | FB.6.4.1 | E_SCATTER |
| 77 | Deniz feneri arkalığı: ışık tek yöne. | Parlak düzgün yüzey | FB.6.4.1 | E_SCATTER |
| 78 | Okul tahtası parlıyor, düzelt. | Mat yüzey | FB.6.4.1 | E_SCATTER |
| 79 | Bisiklet uyarı levhası uzaktan görünsün. | Işığı geldiği yöne yollayan köşe yapılı yüzey | FB.6.4.1 | E_SCATTER |
| 80 | Vitrinde ürün yansımasız görünsün. | Camı eğmek ya da mat cam | FB.6.4.1 | E_SCATTER |

★ MEB ara durağı 12 (soru doğrulanana kadar kapalı).

## 13. Pürüzlü yüzeyde tek nokta
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Büyütülmüş yüzeyde seçilen noktanın normalini ve yansıyan ışını çizer.
- Hata: `E_NORMAL` — Normal genel yüzeye dik çizilmiş, noktanın eğimine değil.
- Tekrarda değişen: Kesit biçimi
- Görsel ve ses: Büyüteç dairesi; tık

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 81 | Testere biçimli kesitte sol yamaca düşen ışın. | O yamaca dik normal | FB.6.4.1 + FB.6.4.2 | E_NORMAL |
| 82 | Aynı kesitte sağ yamaç. | Başka yöne döner | FB.6.4.1 + FB.6.4.2 | E_NORMAL |
| 83 | Dalga tepesine düşen ışın. | Normal dik yukarı, geldiği kadar döner | FB.6.4.1 + FB.6.4.2 | E_NORMAL |
| 84 | Dalga çukurunun yamacı. | Normal içe eğik | FB.6.4.1 + FB.6.4.2 | E_NORMAL |
| 85 | İki noktadan dönen ışınlar kesişir mi? | Normallere göre çizip karar verir | FB.6.4.1 + FB.6.4.2 | E_NORMAL |

★ MEB ara durağı 13 (soru doğrulanana kadar kapalı).

## 14. Ne kadar pürüz
- Çıktı: FB.6.4.1
- Eylem: Zımpara çentiğini artırmadan önce dönen demetin yayılmasını tahmin eder.
- Hata: `E_SCATTER` — Pürüzde yansıma yasası bozulur sanılmış.
- Tekrarda değişen: Başlangıç yüzeyi
- Görsel ve ses: Zımpara sesi; ışın sayısı artar

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 86 | Parlak levhayı bir kademe zımparala: demet? | Biraz yayılır | FB.6.4.1 | E_SCATTER |
| 87 | Üç kademe: hangi resim? | Her yana dağılır | FB.6.4.1 | E_SCATTER |
| 88 | Dağılmış ışınlardan biri yasaya uyuyor mu? O noktanın normalini çiz. | Uyuyor | FB.6.4.1 | E_SCATTER |
| 89 | Cila sürünce? | Yeniden toplanır | FB.6.4.1 | E_SCATTER |
| 90 | Işınlar hangi durumda paralel kalır? | Normaller paralelse | FB.6.4.1 | E_SCATTER |

★ MEB ara durağı 14 (soru doğrulanana kadar kapalı).

## 15. Işık az mı kayıp mı
- Çıktı: FB.6.4.1
- Eylem: Dağınık ve düzgün yüzeyde bir noktadan bakan gözün aldığı ışın sayısını işaretler.
- Hata: `E_WHO` — Dağınık yansımada ışık yok olur sanılmış.
- Tekrarda değişen: Göz yerleri
- Görsel ve ses: Göz simgeleri; yumuşak çan

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 91 | Aynada 1 göz görür; kâğıtta kaç göz görür? | Hepsi (daha az ışın alarak) | FB.6.4.1 | E_WHO |
| 92 | Parlak masada lambanın görüntüsünü gören yer. | Yalnız yansıma yolu üstü | FB.6.4.1 | E_WHO |
| 93 | Mat masada yazıyı gören yerler. | Her yer | FB.6.4.1 | E_WHO |
| 94 | Gözü oynatınca parıltı neden kaybolur? | Yol artık göze gelmez | FB.6.4.1 | E_WHO |
| 95 | İki gözden biri parıltı görüyor; yüzey ne? | Düzgün | FB.6.4.1 | E_WHO |

★ MEB ara durağı 15 (soru doğrulanana kadar kapalı).

## 16. Gece yolu güvenliği
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Yol sahnesinde ışığın sürücüye dönüp dönmediğini çizer ve düzenler.
- Hata: `E_SCATTER` — Parlak her yüzeyin sürücüye ışık yollayacağı sanılmış.
- Tekrarda değişen: Far yüksekliği, yol durumu
- Görsel ve ses: Gece yolu; uzak motor sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 96 | Kuru asfaltta far ışığı sürücüye döner mi? | Dağılır, bir kısmı döner | FB.6.4.1 + FB.6.4.2 | E_SCATTER |
| 97 | Islak asfaltta? | Öne gider, yol karanlık görünür | FB.6.4.1 + FB.6.4.2 | E_SCATTER |
| 98 | Karşıdan gelenin gözünü alan durum. | Islak yolda düzgün yansıma | FB.6.4.1 + FB.6.4.2 | E_SCATTER |
| 99 | Yaya görünür olsun: yelek yüzeyi. | Geri yollayan yüzey | FB.6.4.1 + FB.6.4.2 | E_SCATTER |
| 100 | Tabela eğimi ne olmalı? | Normali sürücüye yakın | FB.6.4.1 + FB.6.4.2 | E_SCATTER |

★ MEB ara durağı 16 (soru doğrulanana kadar kapalı).

## 17. Fotoğraf stüdyosu
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Parıltısız çekim için lambayı ve yüzeyi yerleştirir.
- Hata: `E_ANGLE` — Lamba yansıma yolu kameraya gelecek yere konmuş.
- Tekrarda değişen: Kamera ve eşya
- Görsel ve ses: Deklanşör sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 101 | Cam çerçeveli resmi parlamadan çek. | Yansıyan yol kameraya gelmesin | FB.6.4.1 + FB.6.4.2 | E_ANGLE |
| 102 | Metal kaşığın arkasına yumuşak ışık. | Mat yansıtıcı pano | FB.6.4.1 + FB.6.4.2 | E_ANGLE |
| 103 | Yüzde dolgu ışığı: pano nereye? | Işık yüze dönecek normal | FB.6.4.1 + FB.6.4.2 | E_ANGLE |
| 104 | İki lambadan hangisi parıltı yapıyor? | Yolu kameraya gelen | FB.6.4.1 + FB.6.4.2 | E_ANGLE |
| 105 | Lambayı oynatmadan düzelt. | Camı eğmek | FB.6.4.1 + FB.6.4.2 | E_ANGLE |

★ MEB ara durağı 17 (soru doğrulanana kadar kapalı).

## 18. Güneş ocağı
- Çıktı: FB.6.4.2
- Eylem: Küçük düz aynaları tek tek aynı tencereye yöneltir.
- Hata: `E_NORMAL` — Bütün aynalar aynı açıya getirilmiş.
- Tekrarda değişen: Güneş yönü, ayna sayısı
- Görsel ve ses: Köy meydanı; fokurtu

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 106 | İki aynayı tencereye çevir. | Her aynanın kendi normali | FB.6.4.2 | E_NORMAL |
| 107 | Ortadaki ayna zaten doğru; kenarları kur. | Kenarlar içe eğik | FB.6.4.2 | E_NORMAL |
| 108 | Güneş kaydı: yeniden ayarla. | Her normal gelen yönün yarısı kadar döner | FB.6.4.2 | E_NORMAL |
| 109 | Üç aynadan hangisi boşa yolluyor? | Normali ortada olmayan | FB.6.4.2 | E_NORMAL |
| 110 | Tencere yükseldi. | Bütün eğimler değişir | FB.6.4.2 | E_NORMAL |

★ MEB ara durağı 18 (soru doğrulanana kadar kapalı).

## 19. Deney tasarla
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Bir soruyu seçip ne değişecek, ne sabit kalacak kutularına gerçek nesneleri koyar.
- Hata: `E_FAIR` — Birden çok şey değiştirilmiş.
- Tekrarda değişen: Sorular ve araçlar
- Görsel ve ses: Deney masası; kalem sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 111 | “Açı büyürse yansıma büyür mü?” | Yalnız gelme açısı değişir | FB.6.4.1 + FB.6.4.2 | E_FAIR |
| 112 | “Yüzey pürüzü dağılmayı etkiler mi?” | Yalnız yüzey değişir | FB.6.4.1 + FB.6.4.2 | E_FAIR |
| 113 | “Işık rengi açıyı değiştirir mi?” (yalnız beyaz ve sıcak beyaz) | Yalnız lamba tonu, açı aynı | FB.6.4.1 + FB.6.4.2 | E_FAIR |
| 114 | “Ayna boyu açıyı etkiler mi?” | Yalnız ayna boyu | FB.6.4.1 + FB.6.4.2 | E_FAIR |
| 115 | Arkadaşın planındaki iki hatayı bul. | İki şeyi birden değiştirmiş | FB.6.4.1 + FB.6.4.2 | E_FAIR |

★ MEB ara durağı 19 (soru doğrulanana kadar kapalı).

## 20. Deftere bak, karar ver
- Çıktı: FB.6.4.2
- Eylem: Hazır ölçüm tablosunda uyumsuz satırı yeniden ölçer.
- Hata: `E_DATA` — Tablodaki yanlış satır düzen sanılmış.
- Tekrarda değişen: Hata yeri
- Görsel ve ses: Defter sayfası; silgi sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 116 | 5 satırda biri 40/50. | Yeniden ölç: 40/40 | FB.6.4.2 | E_DATA |
| 117 | Biri yüzeyden ölçülmüş. | 90 − değer | FB.6.4.2 | E_DATA |
| 118 | Gelme sütunu eksik; tamamla. | Yansıma ile aynı | FB.6.4.2 | E_DATA |
| 119 | İki satır yer değiştirmiş. | Çiftleri eşle | FB.6.4.2 | E_DATA |
| 120 | Tablo yalnız 30° içeriyor; yeter mi? | Farklı açılarla yeni ölçüm gerekir | FB.6.4.2 | E_DATA |

★ MEB ara durağı 20 (soru doğrulanana kadar kapalı).

## 21. İddia çürüt
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Kasabalının iddiasını sahnede tek deneyle sınar.
- Hata: `E_CHECK` — Deney yapmadan iddia kabul edilmiş.
- Tekrarda değişen: İddia
- Görsel ve ses: Kömür’ün tezgâhı; miyav

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 121 | “Büyük aynada açı büyür.” | Çürür | FB.6.4.1 + FB.6.4.2 | E_CHECK |
| 122 | “Kâğıt ışığı yansıtmaz.” | Çürür: dağınık yansıtır | FB.6.4.1 + FB.6.4.2 | E_CHECK |
| 123 | “Dik gelen ışık geçip gider.” | Çürür: geri döner | FB.6.4.1 + FB.6.4.2 | E_CHECK |
| 124 | “Pürüzlü yüzeyde yasa yoktur.” | Çürür: her noktada eşit açı | FB.6.4.1 + FB.6.4.2 | E_CHECK |
| 125 | “Parlak olan hep düzgün yansıtır.” | Buruşuk folyo karşı örnek | FB.6.4.1 + FB.6.4.2 | E_CHECK |

★ MEB ara durağı 21 (soru doğrulanana kadar kapalı).

## 22. Yolu anlat
- Çıktı: FB.6.4.2
- Eylem: Kapalı perde arkasındaki arkadaşa ışın yolunu parça parça kurdurur (kartlar resimlidir).
- Hata: `E_PATH` — Sıra karışmış: yansıma gelmeden önce kurulmuş.
- Tekrarda değişen: Yol biçimi
- Görsel ve ses: Perde; kart sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 126 | Tek aynalı yol: gelen, normal, yansıyan sırası. | Gelen→nokta→normal→yansıyan | FB.6.4.2 | E_PATH |
| 127 | İki aynalı yol. | İkinci normal ikinci noktada | FB.6.4.2 | E_PATH |
| 128 | Geriye doğru anlat. | Hedeften fenere | FB.6.4.2 | E_PATH |
| 129 | Eksik adımı bul. | Normal | FB.6.4.2 | E_PATH |
| 130 | Yanlış sıralı planı düzelt. | Önce nokta sonra açı | FB.6.4.2 | E_PATH |

★ MEB ara durağı 22 (soru doğrulanana kadar kapalı).

## 23. Koy haritası
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Haritada üç sönük yeri hangi araçla yakacağını seçip kurar.
- Hata: `E_WHICH` — Her yere ayna konmuş, dağıtma gereken yer unutulmuş.
- Tekrarda değişen: Yerler
- Görsel ve ses: Büyük koy haritası; çanlar

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 131 | İskele tek nokta aydınlansın. | Ayna | FB.6.4.1 + FB.6.4.2 | E_WHICH |
| 132 | Meydan her yanı. | Mat tente | FB.6.4.1 + FB.6.4.2 | E_WHICH |
| 133 | Kule penceresi. | İki ayna | FB.6.4.1 + FB.6.4.2 | E_WHICH |
| 134 | Kütüphane masası parlamadan. | Mat örtü + yan ışık | FB.6.4.1 + FB.6.4.2 | E_WHICH |
| 135 | Hepsini tek fenerle. | Sıralı yol | FB.6.4.1 + FB.6.4.2 | E_WHICH |

★ MEB ara durağı 23 (soru doğrulanana kadar kapalı).

## 24. Sınır durum avı
- Çıktı: FB.6.4.2
- Eylem: Özel açıları sahnede kurar ve sonucu önceden işaretler.
- Hata: `E_ANGLE` — 0° ile 90° karıştırılmış.
- Tekrarda değişen: Ayna konumu
- Görsel ve ses: İnce ışın; cam tınısı

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 136 | Işın normal üstünden gelsin. | 0°, geri döner | FB.6.4.2 | E_ANGLE |
| 137 | Işın yüzeye çok yakın sıyırsın. | Açı 90°’ye yakın, az sapar | FB.6.4.2 | E_ANGLE |
| 138 | Gelme 45°: yollar arası? | 90° | FB.6.4.2 | E_ANGLE |
| 139 | Yollar arası 120°: gelme? | 60° | FB.6.4.2 | E_ANGLE |
| 140 | Yollar arası 0° olabilir mi? | Evet, dik gelişte | FB.6.4.2 | E_ANGLE |

★ MEB ara durağı 24 (soru doğrulanana kadar kapalı).

## 25. Yansıma bilardosu
- Çıktı: FB.6.4.2
- Eylem: Işık topunu kenar aynalarından sektirip hedefe nişan alır (tek atış).
- Hata: `E_ANGLE` — Kenarın normali düşünülmemiş.
- Tekrarda değişen: Masa düzeni
- Görsel ve ses: Keçe masa görünümü; tok ses

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 141 | Tek kenarla hedef. | Hedefin ayna görüntüsüne nişan | FB.6.4.2 | E_ANGLE |
| 142 | İki kenar. | Sırayla eşit açı | FB.6.4.2 | E_ANGLE |
| 143 | Engelin arkasındaki hedef. | Üst kenardan | FB.6.4.2 | E_ANGLE |
| 144 | Köşeye atış. | Geri döner | FB.6.4.2 | E_ANGLE |
| 145 | Aynı hedefe iki farklı yol bul. | Alt ve üst kenar | FB.6.4.2 | E_ANGLE |

★ MEB ara durağı 25 (soru doğrulanana kadar kapalı).

## 26. Gölge ve ışık bekçisi
- Çıktı: FB.6.4.2
- Eylem: Işık yolunu kesen engeli ayna ile dolaşır.
- Hata: `E_PATH` — Işık engelin içinden geçer sanılmış.
- Tekrarda değişen: Engel yerleri
- Görsel ve ses: Sandıklar; boğuk vuruş

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 146 | Tek sandık, tek ayna çifti. | Üstten dolaş | FB.6.4.2 | E_PATH |
| 147 | İki sandık koridoru. | Aradan 45° yol | FB.6.4.2 | E_PATH |
| 148 | Hareketli kapak açıkken/kapalıyken iki plan. | Kapalıda ayna yolu | FB.6.4.2 | E_PATH |
| 149 | Engeli nereye koyarsan yol kesilir? | Işın üstündeki herhangi bir kare | FB.6.4.2 | E_PATH |
| 150 | Kesilmeyen kareyi işaretle. | Yol dışında kalan | FB.6.4.2 | E_PATH |

★ MEB ara durağı 26 (soru doğrulanana kadar kapalı).

## 27. Ayna tamircisi
- Çıktı: FB.6.4.2
- Eylem: Kırık ağda birden çok bozukluğu sırayla onarır.
- Hata: `E_MIRROR` — Sondaki aynadan başlanmış.
- Tekrarda değişen: Bozuk parça sayısı
- Görsel ve ses: Makine dairesi; anahtar sesi

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 151 | İki ayna bozuk. | Fenere yakın olandan başla | FB.6.4.2 | E_MIRROR |
| 152 | Ayna yerinden kaymış. | Rayda doğru yer | FB.6.4.2 | E_MIRROR |
| 153 | Ters takılmış ayna. | Parlak yüz gelen ışına | FB.6.4.2 | E_MIRROR |
| 154 | Fazladan ayna yolu kesiyor. | Kaldır | FB.6.4.2 | E_MIRROR |
| 155 | Bozukluk yok, hedef kaymış. | Son aynayı yeni hedefe | FB.6.4.2 | E_MIRROR |

★ MEB ara durağı 27 (soru doğrulanana kadar kapalı).

## 28. Gösteri sahnesi
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Sahne ışıklarını istenen oyuncuya ayna ve mat pano ile yollar.
- Hata: `E_WHO` — Dağıtan pano tek oyuncuya yollar sanılmış.
- Tekrarda değişen: Sahne düzeni
- Görsel ve ses: Perde, alkış

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 156 | Yalnız şarkıcı aydınlansın. | Düzgün ayna | FB.6.4.1 + FB.6.4.2 | E_WHO |
| 157 | Bütün koro. | Mat pano | FB.6.4.1 + FB.6.4.2 | E_WHO |
| 158 | Seyircinin gözü alınmasın. | Yansıma yolu yukarı | FB.6.4.1 + FB.6.4.2 | E_WHO |
| 159 | İki solist sırayla. | Ayna iki açı | FB.6.4.1 + FB.6.4.2 | E_WHO |
| 160 | Arka perde yumuşak. | Dağınık yansıma | FB.6.4.1 + FB.6.4.2 | E_WHO |

★ MEB ara durağı 28 (soru doğrulanana kadar kapalı).

## 29. Bilgiyle tahmin et, sonra anlat
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Sonucu işaretler, ardından sahnedeki parçaları sürükleyip nedenini gösterir (normal, ışınlar).
- Hata: `E_NORMAL` — Sonuç doğru, gösterim yasaya uymuyor.
- Tekrarda değişen: Durum
- Görsel ve ses: Kanıt panosu

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 161 | Sisli camda görüntü neden bulanık? | Noktaların normalleri farklı | FB.6.4.1 + FB.6.4.2 | E_NORMAL |
| 162 | Kar neden her yerden parlak? | Dağınık yansıma | FB.6.4.1 + FB.6.4.2 | E_NORMAL |
| 163 | Kaşığın sırtı bu derste ölçülmez; düz parçasını seç. | Düz parçada eşit açı | FB.6.4.1 + FB.6.4.2 | E_NORMAL |
| 164 | Gece pencere neden ayna gibi? | Düzgün cam, dışarısı karanlık | FB.6.4.1 + FB.6.4.2 | E_NORMAL |
| 165 | Mat boya neden parlamaz? | Dağınık yansıma | FB.6.4.1 + FB.6.4.2 | E_NORMAL |

★ MEB ara durağı 29 (soru doğrulanana kadar kapalı).

## 30. Zincir vaka
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Üç küçük ipucunu sırayla çözüp olay yerini kurar.
- Hata: `E_WHICH` — Bir ipucu atlanmış.
- Tekrarda değişen: Vaka sırası
- Görsel ve ses: Dosya kapağı; mühür sesi (simge yok)

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 166 | Parıltı → yüzey → fener yeri. | Üçü de tutarlı tek çözüm | FB.6.4.1 + FB.6.4.2 | E_WHICH |
| 167 | Leke dağınık → yüzey pürüzlü → hangi pano? | Pürüzlü pano | FB.6.4.1 + FB.6.4.2 | E_WHICH |
| 168 | Tanık gördü → tek yön → hangi ayna? | Yolu tanığa giden | FB.6.4.1 + FB.6.4.2 | E_WHICH |
| 169 | İki tanık gördü → dağıtan yüzey. | Pürüzlü | FB.6.4.1 + FB.6.4.2 | E_WHICH |
| 170 | Hiç kimse görmedi → yol yukarı. | Eğik ayna | FB.6.4.1 + FB.6.4.2 | E_WHICH |

★ MEB ara durağı 30 (soru doğrulanana kadar kapalı).

## 31. Kendi levelin
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Parça kutusundan kurup bir kez çözer; cihazda kalır.
- Hata: `E_PATH` — Kurulan bulmaca çözümsüz bırakılmış.
- Tekrarda değişen: Parça kutusu
- Görsel ve ses: Atölye; davul

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 171 | Yalnız mat panolu bulmaca. | Kimin göreceği sorulur | FB.6.4.1 + FB.6.4.2 | E_PATH |
| 172 | Üç aynalı. | Üç sekme | FB.6.4.1 + FB.6.4.2 | E_PATH |
| 173 | Hedefi gizli. | Işın önceden çizilir | FB.6.4.1 + FB.6.4.2 | E_PATH |
| 174 | Onarım bulmacası. | Bir ayna bozuk | FB.6.4.1 + FB.6.4.2 | E_PATH |
| 175 | Yüzey sıralama bulmacası. | Sepetler | FB.6.4.1 + FB.6.4.2 | E_PATH |

★ MEB ara durağı 31 (soru doğrulanana kadar kapalı).

## 32. Uzak transfer: başka alan
- Çıktı: FB.6.4.1 + FB.6.4.2
- Eylem: Bilgiyi yeni bir bağlamda kullanır.
- Hata: `E_ANGLE` — Yeni bağlamda normal kurulmamış.
- Tekrarda değişen: Bağlam
- Görsel ve ses: Her biri ayrı sahne

| Seviye | Somut görev | Doğru cevap / ölçüt | Kod | Hata |
|---|---|---|---|---|
| 176 | Uzay istasyonunda dış ayna ile odaya ışık. | Normal iki yolun ortasında | FB.6.4.1 + FB.6.4.2 | E_ANGLE |
| 177 | Dar mutfakta aynayla pencere ışığını tezgâha. | Aynı | FB.6.4.1 + FB.6.4.2 | E_ANGLE |
| 178 | Araç yan aynasının düz modelinde arkadaki bisikleti gör. | Yansıma noktası | FB.6.4.1 + FB.6.4.2 | E_ANGLE |
| 179 | Sınıfta tahta parlamasını önle. | Lamba/perde açısı | FB.6.4.1 + FB.6.4.2 | E_ANGLE |
| 180 | Müze vitrininde yansımasız ışık. | Yol ziyaretçiye gelmesin | FB.6.4.1 + FB.6.4.2 | E_ANGLE |

★ MEB ara durağı 32 (soru doğrulanana kadar kapalı).
