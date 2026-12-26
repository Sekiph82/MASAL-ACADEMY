# Batıyor mu? büyütme planı: 22 bölüm + MEB masası

25.12.2026. Neden: 7 bölüm ve 19 görev vardı, bir oyunda 13'ü görülüyordu. Hedef: 21 ve üstü bölüm, yaklaşık 165 gerçekten farklı özgün görev ve eşlenmiş 20 MEB sorusu.

## Dürüst sayım

Bu konu **21 farklı iş taşımıyor.** Saydığım farklı iş 20. L04 (bağımsız) ve L06 (sınav) L01'deki ölçme döngüsünü yardımsız yineler; bunlar ölçme bölümüdür, yeni iş sayılmaz. 21'in üstü bölüm sayısı onlarla birlikte tamamlanır. L19 ve L22 en zayıf iki adaydır: L19 göl buzuna yakın, L22 kart eşleştirmeye kayabilir. İlk inceleme zayıf bulursa birleştirilmeli, yerine sayısı değiştirilmiş kopya konmamalıdır.

## Dayanak (yerel programda doğrulandı)

`yerel/MEB-kaynak/20268149031570-Fen Bilimleri (3-8) DÖP.pdf`, SHA-256 `a56aab9c…1eeb97`, basılı s.131 (çıktı bileşenleri) ve s.134–136 (uygulamalar).

| Kod | Kısaca | Kayıt kimliği |
|---|---|---|
| FB.6.5.3 a–ç | Veriye dayalı önerme, hesap, tahmin, geçerlik sorgulama | G6-FEN-26 |
| FB.6.5.4 a–b | Hipotez kurup sınama, yeni duruma uygulama; sıvı–sıvı ve sıvı–katı kıyas | G6-FEN-27 |
| FB.6.5.5 a–c | Su ve buzun yoğunluğu, canlılar için önemi | G6-FEN-28 |
| FB.6.5.6 a–b | Model önerme ve yeni kanıtla yenileme; taka | G6-FEN-29 |

**Zorunlu kapsama girmeyenler:** kaldırma kuvveti ve hesabı (s.135 açıkça dışarıda tutar), kg/m³ dönüşümü, tuzlu suyla yoğunluk değiştirme, sıcaklığın yoğunluğa etkisi (FB.6.5.1 ayrı çıktıdır), yüzen cismin batan oranını hesaplatma (sahnede doğru çizilir, sorulmaz). Kütle–hacim grafiği programda adıyla geçmez; yapılırsa **isteğe bağlı zenginleştirme** olur ve sayıma girmez. Tablo okuma s.134–135'te vardır, zorunlu kapsamdadır.

## Değişmezler

- Cevap dünyada bir iştir: ölç, kes, taşı, dök, seç, doldur. Sahne sonucu gösterir.
- Yeri **yoğunluk** belirler. Birim hep g, cm³, g/cm³. Yüzen cismin batan payı yoğunluk oranıdır.
- Eski kimlikler L01–L07 anlamını korur; yeniler sona yazılır. Oyun sırası ayrı bir listedir, kayıt kimlikle tutulur, 2. sürüm kaydı taşınır.
- Görülmeyen görev önce gelir. Harita her bölümde yıldız durumunu ve kalan yeni görevi gösterir.
- Yeni bölümlerde yıldız ve "devam" için 4 görevin en az 3'ü ilk seferde ve ipucusuz doğru olmalı. Olmazsa yeni görevlerle yinelenir.
- Oyun kil taka ve fenerin yanmasıyla biter; bitiş ekranı yıldızsız bölümleri ve görülmemiş görev sayısını söyler.
- Bilen çocuk haritadan istediği bölümü açar.

## Bölümler

"Sıra" hedef oyun sırasıdır. İpucu iki kademelidir: önce yöntem, sonra bu görevin sayılarıyla kurulan işlem.

### Yapılanlar (eski 7)

| Sıra | Kimlik | Bölüm ve iş | Öğrenme | Hata kodları | İpucu | Görev şimdi → hedef | Özgün yanı |
|---|---|---|---|---|---|---|---|
| 1 | L01 | Kıyı deneyleri: iddia, tart, hacim ölç, hesapla, sına | 6.5.3 a–ç | E_READ, E_DIVIDE_ORDER, E_UNIT, E_CALC, E_MASS_ONLY, E_SIZE_ONLY, E_COMPARE, E_PREDICT | yöntem adımı | 3 → 6 | Ölçmeden önce bayrak |
| 2 | L02 | Kapsül ve silgi: kum koyarak askıda tut | 6.5.4 | E_TUNE ve ölçme kodları | 1 cm³'e 1 g | 2 → 6 | Kütleyi ayarlayarak sonuca varma |
| 6 | L03 | Göl buzu: dondur, hacmi gör, gölü incele | 6.5.5 a–c | E_DIVIDE_ORDER, E_CALC, E_COMPARE | kütle aynı, hacim büyür | 1 → 4 | Kütle aynı kalır |
| 9 | L04 | Tek başına (ölçme bölümü) | 6.5.3, 6.5.4 | ölçme kodları | tek ipucu, ustalık saymaz | 4 → 10 | Yardımsız |
| 10 | L05 | Başka sular: çizimden oku | 6.5.3, 6.5.4 | ölçme kodları | tek ipucu | 4 → 8 | Yeni bağlam, yöntem cümlesi |
| 11 | L06 | Liman izni (sınav) | 6.5.3, 6.5.4 | ölçme kodları | yok, çözüm sonda | 4 → 10 | Kendi okumasıyla sürer |
| 22 | L07 | Kil taka: gövdeyi oy, lambayı taşı | 6.5.6 a–b | E_SHAPE | toplam kütle ÷ hacim | 1 → 6 | Deneyip yeniden tasarlama |

### Bu dilimde yapılan dört yeni bölüm

| Sıra | Kimlik | Bölüm ve iş | Öğrenme | Hata kodları | İpucu | Görev şimdi → hedef | Özgün yanı |
|---|---|---|---|---|---|---|---|
| 3 | L08 | Marangoz tezgâhı: testereyi çizgiye sürükle, istenen gramlık parçayı kes, parçanın yerini söyle | 6.5.3 c, 6.5.4 | E_CUT_GRAM, E_CUT_PART, E_CUT, E_PIECE | 1 cm³ kaç gram → gereken cm³ | 8 → 10 | Kesilince yoğunluk değişmez; ters problem |
| 4 | L09 | Boyalı paketler: üç paketi ölç, maddesinin kasasına koy | 6.5.3, 6.5.4 (ayırt edici özellik) | E_SORT_READ, E_SORT_MASS, E_SORT | farkı al, böl, tabloda ara | 8 → 10 | Görünüş aldatır, tablo tanıtır |
| 7 | L10 | Sıvı kulesi: karışmayan üç sıvıyı diz, boncuğun duracağı yeri seç | 6.5.4 a–b | E_LAYER_MASS, E_LAYER_FLIP, E_LAYER, E_BEAD_WATER, E_BEAD | yoğunlukları küçükten büyüğe | 8 → 10 | Yanlış sıra sahnede kendini düzeltir |
| 8 | L11 | İddia avı: Reis'in genellemesini çürüten parçayı bul ve yerini söyle | 6.5.3 a–b, 6.5.4 a | E_PROOF_AGREES, E_PROOF_OUT, E_PROOF_PLACE | önce sınıra uyanlar | 8 → 10 | Karşı örnekle hipotez sınama |

K, M, N, P sıvıları kurgusal deney sıvılarıdır; yalnız su ve zeytinyağı gerçektir. L09'daki yoğunluklar yaklaşık ders değerleridir; öğretmen doğrulamalıdır. L11 parçaları kurgusaldır.

### İkinci dilimde yapılanlar (L12–L17, 8'er görev)

Her gelişte 4 görev; yıldız için en az 3'ü ilk seferde ve ipucusuz doğru. Yardım azalır: ilk iki görevde iki kademe ipucu, üçüncüde tek, dördüncüde yok; üçüncüden itibaren yöntem cümlesi yerine yalnız istek yazılır.

L01–L03 ve L07 iki takımlıdır: ikinci gelişte aynı işin yeni cisim ve sayıları gelir.

| Sıra | Kimlik | Bölüm ve iş | Hata kodları |
|---|---|---|---|
| 5 | L12 Ölçüm düzeneği | Silindiri ve suyu seç, cismi iple indir, yüzüyorsa çubukla batır, yeni seviyeyi ölçek çizgilerinden oku | E_TOOL_FIT, E_TOOL_SMALL, E_TOOL_COVER, E_TOOL_OVER, E_TOOL_DIP, E_TOOL_ROD, E_TOOL_READ |
| 12 | L13 Defterdeki hata | Dört satırdan yanlışını, sonra ilk yanlış kutuyu bul ve düzelt | E_AUDIT_ROW, E_AUDIT_CELL, E_AUDIT_FIX |
| 13 | L14 Vinç etiketi | Tablodan yoğunluğu al, eksik yükü tekneye kur; yanlış yük tekneyi yatırır, indirip yeniden kur | E_INVERSE, E_TABLE_ROW, E_LOAD |
| 14 | L15 Eşit hacim | Üç silindiri eşit doldur, tart, sırala; miktarı iki katına çıkar | E_EQUAL_VOL, E_LINE, E_EQ_FLIP, E_EQ_ORDER, E_AMOUNT |
| 15 | L16 Banyo seç | İki cismin istenen yerde duracağı sıvıyı dök; yanlış sıvıda cisimler gerçek yerine gider, boşaltıp yeniden seç | E_BATH_FIRST, E_BATH_SECOND, E_BATH_THIRD |
| 16 | L17 Kavanoza bırak | Halkanın gösterdiği yerde kalacak boncuğu kütle ve hacimden bulup kavanoza bırak (iki halka) | E_DROP_UP, E_DROP_DOWN |
| 17 | L24 Yeni kıyı | Yardımsız yeni durum: başka sıvı, iki silindir okuması, üç cisim; yanlışlar sonuçta görülür (4 görev, gelişte 2) | E_SITE_WATER, E_SITE_LAST, E_SITE |
| 18 | L23 MEB masası | Resmî sorudan 5'er tane; görsel sitede sınıf girişiyle açılır, açılmazsa soru sayılmadan geçilir | E_MEB |

Oynama sırası kimlik sırasından ayrıdır: L01, L02, L08, L09, L12, L03, L10, L11, L04, L05, L06, L13, L14, L15, L16, L17, L24, L23, L07.

### Sonraki dilimler

| Sıra | Kimlik | Bölüm ve iş | Öğrenme | Hata kodları | İpucu | Hedef | Özgün yanı |
|---|---|---|---|---|---|---|---|
| 17 | L18 | Donan şişe: suyu, buz olunca taşmayacak çizgiye kadar doldur | 6.5.5 a–b | E_ICE_SAME, E_ICE_SHRINK | buz daha çok yer kaplar | 6 | Günlük olay (s.135 patlayan şişe) |
| 18 | L19 | Kış gölü kurucusu: buzu, suyu ve canlıları göl kesitine yerleştir | 6.5.5 c | E_LAKE_BOTTOM, E_LAKE_LIFE | hangisi az yoğun | 5 | Sonucu canlılar üzerinden kurma |
| 19 | L20 | Yük güvertesi: gövdeye en çok kaç sandık sığar, batırmadan yükle | 6.5.6 | E_LOAD_EQUAL, E_LOAD_SUM | toplam kütle ÷ gövde hacmi < 1 | 7 | Güvenlik sınırı planlama |
| 20 | L21 | Dolu mu boş mu: küreyi ölç, tabloyla kıyasla, boşluklu olanı ayır | 6.5.6, 6.5.4 b | E_HOLLOW_MATERIAL, E_HOLLOW_MASS | ortalama yoğunluk maddeninkinden küçükse | 7 | Ortalama yoğunluk |
| 21 | L22 | Modeli yenile: 1 cm³ küpüne nokta yerleştirip model kur, yeni ölçümle düzelt | 6.5.6 a–b | E_MODEL_SIZE, E_MODEL_STALE | nokta sayısı gramı gösterir | 6 | Kanıtla model değiştirme |

**L23 MEB masası:** `docs/MEB_ESLEME.md` içinde bu oyuna eşlenmiş 20 resmî soru (7 sınıf sorusu, 13 bağlantılı). Soru metni kopyalanmaz, MEB'in sayfasında açılır; konu sonucu ilgili bölüme döndürür. Özgün sayıma girmez. Uygulama tarafı (`apps/academy`) bu işin dışındadır.

## Görev sayısı

| | Özgün görev |
|---|---:|
| Şimdi (L01–L19, L24) | 132 |
| L20–L22 (33, inceleme bekliyor) | 165 |
| **Toplam hedef** | **165** |
| MEB sorusu (ayrı) | 20 |

Sayısı değiştirilmiş aynı görev yeni görev sayılmaz: her görevde en az cisim/bağlam, istenen şey ya da çeldirici yapı farklı olmalıdır. L08'in sekiz görevi üç ayrı istekten (kesilen parça, kalan parça, küçük örnekten) gelir; L09 görevleri paket ve tablo bileşimiyle ayrılır ama aynı iş kalıbıdır. Bu ikisi 10'a çıkarken yeni istek türü eklenmelidir.

## Komşu oyunlarla sınır

G06-02-15 (tanecik, FB.6.5.1) ve G06-02-16 (hâl değişimi grafiği, FB.6.5.2) konularına girilmez. G06-02-22'deki "deneyip iletken/yalıtkan ayır" döngüsü kopyalanmaz: L09'da ayırma ölçüm ve hesapla yapılır, deneme–yanılma yıldız vermez.

## Sıradaki adım

L12–L17 ve MEB masası bağımsız incelemeye verilir. Sonra L18–L22 ve L01–L11 havuzlarının tamamlanması.

## Dördüncü tur (25.12.2026, ikinci inceleme)

Özgün görev 106 → 110 (L24). L01–L06’da oku-yaz-böl zinciri yalnız sonucun istediği görevlerde kaldı: yarım kütük (yalnız iddia), silgi/elma/kapsül (aynı hacimde su koyup kıyaslama), zeytinyağı (doğrudan gerekçe ve yöntem cümlesi), duba (ağırlık ekleme), L ve N cismi (okuma ve karar). L13’te yazılan değer silindirde/tankta denenir. L15’te çocuk ikinci ölçüyü döker ve kabı rafa koyar. L12, L15 ve L17’de yanlış denemeden sonra yeni veri gelir.

## Beşinci tur (26.12.2026, üçüncü inceleme: 80/100)

Özgün görev 110 → 114 (L24 dört → sekiz durum).

- L13 “yer” kutusunda tutmayan deneme cismin gerçek yerini göstermez; 1 cm³’ü yazdırılır.
- L24’te cisim kavanozda duracağı yere dokunularak ya da sürüklenerek konur ve bırakılır; her bırakıştan sonra sonuç ve neden görülür.
- Seçmeli işlerde (kes, kasaya koy, kuleye dök, parça seç, sıvı seç, boncuk bırak, kavanoza koy, tekne denemesi) yanılınca yeniden seçmeden önce ilgili sayı yazılır. Yanlış sayı cezasızdır.
- L06’da ustalık çıkmazsa devamdan önce takılınan adım bir kez birlikte yapılır.
- L12 her görevde dört cisim, L17 her kavanozda dört boncuk takımı arasında döner.
- L02/L04 gerekçe adımında cisim ve aynı hacimdeki su terazinin kefelerinde durur.
- WebGL yoksa tezgâh bölümleri `draw2d.js` ile çizilir.

Açık kalan: L23 MEB soruları dört seçeneklidir; rastgele seçimle ve yeterince tekrar gelişle yıldız hâlâ mümkündür.

## L18–L22 planı (L18–L19 yapıldı; L20–L22 inceleme bekliyor): 114 → 165 (şu an 132)

| Seviye | Kazanılan | Çocuğun işi | Var olanlardan farkı | Görev |
|---|---|---|---|---:|
| L18 Sızdırmaz kutu | Ortalama yoğunluk = toplam kütle ÷ dış hacim | Kutuya ağırlık ve boş hazne takıp çıkarır; kutu istenen yerde (yüzey, orta, dip) dursun | L02’de yalnız kütle eklenir; burada kütle ve hacim birlikte değişir | 11 |
| L19 Karışık kova | Karışım yoğunluk farkıyla ayrılır | Sıvıların döküm sırasını kurar, her sıvıda yüzenleri kepçeyle alır; kova boşalınca her kapta tek tür kalmalı | L16’da tek sıvı ve iki cisim; burada çok adımlı ayırma planı | 10 |
| L20 Ölçü iskelesi | Aynı maddede kütle hacimle orantılı; su çizgisi 1 g = 1 cm³ | Ölçtüğü parçaları kütle–hacim tahtasına iğneler, ipi gerer, yeni parçanın yerini ipten bulur | Tahtada nokta koyma ve doğru çizme başka bölümde yok | 10 |
| L21 Kes, ez, birleştir | Şekil ve parça boyu yoğunluğu değiştirmez; oyuk açmak ortalamayı değiştirir | İşlemden önce terazide ve silindirde ne okunacağını ayarlar, sonra işlem yapılır | L08 kütleyi buldurur; burada iki okuma birden önceden kurulur | 10 |
| L22 Adil deney | Tek değişkenli karşılaştırma | Raftan iki cismi deney tezgâhına sürükler (yalnız bir özellik farklı olmalı), bırakır, sonucu deftere bağlar | L11’de iddiayı çürüten tek parça seçilir; burada deney kurulur | 10 |

**L20 kaynak denetimi (26.12.2026).** `yerel/MEB-kaynak/20268149031570-Fen Bilimleri (3-8) DÖP.pdf` s.132–136: FB.6.5.3–FB.6.5.6 bileşenlerinde ve öğretim yaşantılarında grafik çizme/okuma yok. Geçen ifadeler: “Saf bir maddenin kütlesi arttıkça hacminin de aynı oranda artacağı belirtilerek yoğunluk kavramı açıklanır” (s.134) ve “kütle-hacim-yoğunluk tabloları oluşturarak analiz etmeleri” (s.135, OB7). Bu yüzden grafik çıkarıldı.

**L20 yeni öneri (yapılmadı): Aynı tahtadan parçalar** (FB.6.5.3 a, c, ç). Çocuk tek maddeden bir parça keser, silindirde hacmini ölçer, terazide kütlesini ölçüp tabloya yazar; ikinci ve üçüncü parçada teraziye indirmeden önce beklediği gramı kefeye koyacağı ağırlıklarla kurar, sonra parçayı indirir: kefeler dengelenirse tahmin geçerli. Karşı yön de var: istenen gramlık parça için testere çizgisi seçilir. Bir görevde parça başka maddeden çıkar ve tahmin tutmaz (“aynı madde” koşulu).

### L18 ve L19 yapıldı (13 özgün karar, 114 → 127)

Önceki turdaki 21 görev içinde aynı kararı farklı sayıyla soranlar vardı; atıldı. Kalanların her biri başka bir karar ister.

| L18 görev | Karar |
|---|---|
| KT-01 | Yüzen bir kutu kur. |
| KT-02 | Batan en hafif kutuyu kur. |
| KT-03 | Dolu modüllerden asılı kalan kutuyu kur. |
| KT-08 | Kutu inmeden nerede duracağını söyle. |
| KT-09 | Başkasının kutusunu tek değişiklikle düzelt. |
| KT-10 | Aynı kutu suda yüzsün, yağda batsın. |

| L19 görev | Karar |
|---|---|
| KV-02 | Üç tür: döküm sırasını bul. |
| KV-03 | İki döküm hakkı: hangi iki sıvı. |
| KV-04 | Eksik sıvıyı tuzla yap. |
| KV-05 | Bir tür kovada kalsın, ötekiler tek kepçede gelsin. |
| KV-06 | Bu sıvılarla ayrılamayan çifti fark et. |
| KV-07 | Dökmeden yüzecekleri söyle. |
| KV-08 | Arkadaşın döküm planının bozulduğu yeri bul. |

Birbirine yakın görevler çıkarıldı (KT-04, KT-05, KT-06, KT-07, KV-01): yerlerine yenisi yazılmadı. L19’da sürahi ya da kaşık yalnız seçer; dökmeden önce yüzecek türler parçalara dokunarak işaretlenir, yanlış işaret görevi temiz saymaz. Görülmemiş görev varken görülen geri gelmez: havuzun sonunda tur kısalır (en az iki görev), yıldız o turun dörtte üçüyle kazanılır.

**Program kapsamı (TYMM Fen, s.132–136):** FB.6.5.3–4 maddelerin yoğunluğunu kütle ÷ hacim ile ister; çok parçalı bir kutunun ortalama yoğunluğunu hesaplamak hiçbir çıktıda adıyla geçmez. FB.6.5.6 (s.136) teknenin taşıdığı yük ile şekli ve hacmi arasında bağ kurdurur. L18 bu yüzden **zenginleştirme** sayılır (FB.6.5.6 üzerine uygulama); öğretmen onayı bekliyor.

**L20 “Aynı tahtadan parçalar” (onaylandı, yalnız plan; yapılmadı).** Kazanım FB.6.5.3. Tek maddeden parça kesilir, hacmi silindirde, kütlesi terazide ölçülür, tabloya yazılır; ikinci ve üçüncü parça aynı tabloya eklenir. Karar türleri: sıradaki parçanın kütlesini tablodan bul; istenen kütle için parçayı nereden keseceğine karar ver; tabloda yanlış ölçülen satırı bul; başka maddeden gelen yabancı parçayı ayır. Görev sayısı ancak farklı kararlar kadar olacak; grafik çizme yok (program s.132–136 istemiyor).

## 26.12.2026: 127 → 165 için güncel plan

Şu an: **135** özgün görev (L21 dahil) + 20 MEB (ayrı). Kaynak: TYMM Fen DÖP s.132, 134–136.

| Bölüm | Görev | Kazanım / sayfa | Görevin istediği yeni karar | Durum |
|---|---:|---|---|---|
| L21 Donma tezgâhı | 8 | FB.6.5.5 s.135–136; ağ görevi FB.6.5.4 s.135 | taşmadan en çok suyu koy; buzun çizgisini işaretle; eriyen suyun çizgisini işaretle; donan şişeyi dengeleyecek kütleyi kur; en küçük ek hazneyi seç; taşacak kavanozlardan kaşık al; ağı yüzen/batan katıya göre as; buzun ve balığın yerini seç | yapıldı, inceleme bekliyor |
| L20 Aynı tahtadan parçalar | 5 | FB.6.5.3 s.134–135 | tablodan sıradaki kütleyi kur; istenen kütle için kesme yerini seç; istenen hacim için kütle kur; yanlış ölçülen satırı yeniden ölç; yabancı parçayı ayır | plan (onaylı) |
| L22 Taka yükleme | 7 | FB.6.5.6 s.136 | sığacak sandıkları seç; yük için en küçük gövdeyi seç; su alan takadan yük indir; güvenlik çizgisine kadar yükle; iki takaya yükü paylaştır; gövdeyi genişlet ya da yük azalt; arkadaşın tasarımını tek değişiklikle düzelt | plan |
| L25 Eşit hacim denemesi | 5 | FB.6.5.4 s.135 | hipotezi sınayacak iki kabı seç; kalan değişkeni eşitle; sonucu çürüten örneği bul ve tart; bilinmeyen sıvıyı tart ve rafına koy; tahmin edilen katman sırasını dökerek sına | plan |

Toplam 135 + 5 + 7 + 5 = **152**. 165 için kalan 13 göreve şu an dürüst bir karar türü bulunmuyor: yalnız sayıları değiştiren kopya yapılmayacak. Gerçek hedef **yaklaşık 150–155**; yeni bir karar türü bulunursa (ör. öğretmen incelemesinden) eklenir. L20 ve L25 görevleri L08, L14, L15 ile karışmaya yakın; yazılırken benzer çıkan görev düşürülür.

L21 neden L20’den önce: FB.6.5.5 yalnız 3 görevle (L03) temsil ediliyordu; en büyük boşluk buydu.

### Bölüm başına farklı ve tekrar görevleri (tekrar kuralı, 26.12.2026; tekrarlar henüz yazılmadı)

Kural: docs/GOREV_HEDEFI.md “Tekrar kuralı”. Tekrar yalnız aynı bölümde arka arkaya, ustalığa kadar; yeni sayı ya da nesne, doğru cevabın yeri değişir, yardım azalır; atlama yok.

| Bölüm | Farklı | Tekrar | Toplam |
|---|---:|---:|---:|
| L01–L07 (ilk bölümler) | 26 | 8 | 34 |
| L08–L17 (8’er görev; on bölüm) | 80 | 0 | 80 |
| L18, L19 | 13 | 3 | 16 |
| L24 | 8 | 0 | 8 |
| L21 | 8 | 4 | 12 |
| L20 (plan) | 5 | 3 | 8 |
| L22 (plan) | 7 | 5 | 12 |
| L25 (plan) | 5 | 5 | 10 |
| Toplam | **152** | **28** | **180** |

Farklı görev: bugün yazılı 135 (+17 planlı = 152). Tekrar görevi: bugün 0, planlı 28.
