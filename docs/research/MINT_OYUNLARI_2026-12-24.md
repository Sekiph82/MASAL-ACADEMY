# Mint oyunları: hangisi bizde ne olur? — 2026-12-24

Bu rapor 20 Mint oyununu ve iki kısa filmden oluşan Two Colony Stories'i inceliyor. Yöntem aynı: oynanış kalır; karakter, rakip ve arka plan bizim olur; bilgi oyunun ana hareketidir, soru kutusu değildir.

## Kısa sonuç

- **18 kaynak** bir oyunumuzla eşleşti. **3 kaynak** (Mossbound, Vanguard Protocol, Knightfall) tam oyun olarak işimize yaramıyor.
- **Senin Kirby Smash fikrin** en iyi **İndirim Avcısı**'na (yüzdeler) oturuyor. Ayrıntısı 2. bölümde.
- **İlk yapılacak önerim Takım Menajeri** (matematik), kaynağı Mint Hoops: en hafif ve kodu en temiz olan bu. Hemen ardından İndirim Avcısı.
- Hiçbir oyunun 3D modelini almıyoruz. Kod izni olanlardan yalnız küçük parçalar alınır.
- Eşleşen 18 oyunumuzun durumu bugün "Başlanmadı" ya da "Fikri seçildi". Hiçbirinin oyun klasörü yok.

## 1. Bütün oyunlar

**İş:** S = küçük, M = orta, L = büyük. Bunlar tahmindir. Konu kodları projedeki resmî çıktı dosyalarından ve eşleştirme listesinden alındı; o dosyalar "doğrulanmadı" işaretli, yapımdan önce programdan bir kez daha bakılmalı.

### Matematik

| Kaynak | Ne | Bizdeki oyun | Öğrenme hareketi | Ne alınır | İş | Risk |
|---|---|---|---|---|---|---|
| **Mint Hoops** | Tek parmakla basket atma | **Takım Menajeri** (01-22, MAT.6.5.1, 6.5.2) | Oyuncuların atışlarını kaydeder, isabet oranını karşılaştırır ve son atışı yapacak oyuncuyu seçer | Kod (MIT): atış, sayı, dokunma | S–M | Doğru seçilen oyuncu da kaçırabilir; oyun bunu açıklamalı |
| **Kirby Smash** | Platformda itişme dövüşü | **İndirim Avcısı** (01-10, MAT.6.1.7) | İndirim tutarını hesaplayıp keseye koyar; vuruşun gücü o tutardır | **Yalnız fikir** | L | Nintendo'ya benzememeli |
| **Genesis Grove Putt-Putt** | Mini golf | **Lazer Labirenti** (01-15, MAT.6.3.1, 6.3.2, 6.3.4) | Topun yolu iki paralel duvarı keser; karşı kapıyı topun geleceği açıya önceden çevirir | Kod (MIT): top yuvarlanması | M | Yansıma konusuna kayarsa Aynalar Sarayı'na yaklaşır |
| **Perfect Ice** | Buz düzeltme makinesi | **Bahçe Tasarımcısı** (01-18, MAT.6.4.4–6.4.6) | Yuvarlak havuzun çevresini hesaplar, o kadar taş yükler ve makineyle döşer | Yalnız fikir; lisansı belirsiz | M | Sürmek düşünmenin önüne geçebilir |
| **Pogo Man** | Tek tuşla zıplama | **Festival Planlayıcısı** (01-06, MAT.6.1.4) | 6'şar ve 8'er metre zıplayan iki göstericinin ilk buluşacağı yere (24) sahneyi kurar | Fikir ve küçük hesap dosyası (MIT) | S–M | Trafikte zıplama teması tamamen çıkar |
| **Reef Rivals** | Denizde sırayla atış düellosu | **Matematik Adası** (01-24, genel tekrar) | Açıyı iletkiyle, uzaklığı ölçekle bulur; atış tam o hesaba göre gider | Kod (MIT): sıra düzeni, atış | M–L | Deneme yanılmayla kazanılabilir; rakibin rastgele isabeti çıkarılmalı |

### Fen

| Kaynak | Ne | Bizdeki oyun | Öğrenme hareketi | Ne alınır | İş | Risk |
|---|---|---|---|---|---|---|
| **The Forgotten Experiment** | Laboratuvarda kaçış odası | **Genç Bilim İnsanı** (02-24, genel fen) | Düzeneği çalıştırmak için tahmin yazar, tek şeyi değiştirir ve sonucu kanıt olarak kullanır | Kod (MIT): oda motoru | M | Karanlık hikâye tamamen değişmeli |
| **Compound Visualization** | 3D molekül inceleme aracı | **Atom Atölyesi** (02-15, FB.6.5.1) | Isıtıp soğutarak taneciklerin arasını açar ya da kapatır; çubuk uzar, kısalır | Kod (MIT): parçacık çizimi, dokunarak seçme | M | Molekül ve bağ açısı seviye üstü. Yoğunluk Batıyor mu?'ya bırakılmalı |
| **Tama 3D** | Sanal evcil hayvan | **Vücut Kontrolü** (02-11, FB.6.3.7–6.3.9) | Hayalî canlının belirtilerini okur, hangi salgı bezinin görevinin aksadığını bulur ve onu destekler | **Yalnız fikir** | M | Oyuncak markasına benzememeli; ölüm ve "geri dön" baskısı olmaz |
| **Breakline** | Kar kayağı yarışı | **Yarış Mühendisi** (02-06, FB.6.2.3) | Yol ve süreden gereken sürati bulur, kızağı ona göre ayarlar; kapıya zamanında varıp varmadığını görür | Kod (MIT): yamaç, kamera | L | En ağırlardan biri; kovalayan canavar çıkar |
| **Perfect Parking 3D** | Araba park etme | **Trafik Kontrolü** (02-07, FB.6.2.3) | Minibüsün süratini ve kuş uçuşu giden dronun yönlü hızını ayarlar; ikisi aynı anda durağa varmalıdır | Yalnız fikir; lisansı belirsiz | M–L | Araç sürüşü sıfırdan yazılır. Kaynakta çarpınca araç takılıyordu |

### Diğer dersler

| Kaynak | Ne | Bizdeki oyun | Öğrenme hareketi | Ne alınır | İş | Risk |
|---|---|---|---|---|---|---|
| **Jimothy's Backyard Dash** | Üç şeritli koşu | **Noktalama Polisi** (03-18, T.Y.6.18) | Sözcük taşlarının üstünde yürür; doğru aralıkta durup doğru işareti bırakır. Çoğu aralığa işaret gerekmez | Kod (MIT): kural düzeni, kaydırma hareketi | M | Hız artışı çıkmalı; yoksa okumaya vakit kalmaz |
| **Four Fields** | Dört tarlada hasat | **Robot Fabrikası** (07-09, BTY.6.6.1) | İlk sırayı elle toplar, sonra aynı işi robota döngü ve fonksiyonla yaptırır | Kod (MIT): tarla sırası, kamera | M | Komut ekranı oyunun önüne geçmemeli |
| **Two Colony Stories** | Arı ve karınca filmi | **Karar Robotu** (07-10, BTY.6.5.1–6.5.3, 6.6.1) | Karıncalara kural verir, bıraktıkları iz verisini okur ve yanlış yola sapınca kuralı düzeltir | **Yalnız fikir**; lisans yok | M | "Karıncalar yapay zekâdır" gibi yanlış bir anlam çıkmamalı |
| **Just Keep Swimming** | Denizde serbest yüzme | **Harita Kaptanı** (05-08, SB.6.2.1) | Göç eden deniz kaplumbağasını, işaret olmadan, kıta ve okyanusların konumuna bakarak hedefe götürür | Kod (MIT): yüzme, iki parmakla kontrol | M | Film balığı, ad ve görünüm kullanılmaz |
| **Boulder Cove** | Adada komşulara yardım | **İyilik Şehri** (06-07, DKAB.6.3.2, 6.3.4) | Kimin neye ihtiyacı olduğunu davranışından anlar ve onu incitmeden yardım eder | Kod (MIT): tek düğmeyle taşıma ve verme | M–L | İyilik karşılığı para ödülü çıkmalı |
| **Final Whistle** | 3D futbol | **Takım Menajeri** (10-04, BES.6.5.2, 6.5.4) | Oyun durur; boş alanı ve pas yolunu okuyup dizilişi değiştirir, sonra pasın sonucunu izler | Kod (MIT): pas, takım hareketi | L | Çok ağır; ülke takımları çıkar. Tablet, gerçek pas becerisini öğretmez |
| **Future Form: Robot Store** | Döndürülen 3D ürün vitrini | **Enstrüman Adası** (09-04, MÜZ.6.2.3) | Çalgıyı döndürüp dinler, mehter ya da fasıl topluluğunda doğru yere koyar ve topluluğu çaldırır | Döner sahne fikri; oyun baştan | M | Çalgı modeli ve sesi için ayrı izin gerekir; gerçek marka robotlar alınmaz |

### Tam oyun olarak kullanmadıklarımız

| Kaynak | Ne | Neye yarar | Neden oyun değil |
|---|---|---|---|
| **Mossbound** | Kılıçlı orman dövüşü | Vuruş hissi: kısa donma, hafif sarsıntı, parçacık (MIT). İndirim Avcısı'nda işe yarar | Üzgün bakan canlılara kılıçla vurmak uygun değil. Canlıyı iyileştirme fikri Yeşil Dünya'ya çok yakın |
| **Vanguard Protocol** | 5 savaşçılı karakter vitrini | Karakter seçme ekranında renk ve sahne geçişi (MIT) | Hedefi ve kuralı yok; teması karanlık |
| **Knightfall** | Gece şehrinde süzülme | Yalnız kamera fikri | Kahramanı açıkça Batman, dokunmayla uçulmuyor, lisansı temiz değil. Uçuşu Coğrafya Kâşifi zaten yapıyor |

### Değişen eski seçimler

| Oyunumuz | Eski fikir | Yeni fikir | Neden daha iyi |
|---|---|---|---|
| İndirim Avcısı | Bubble Shooter | Kirby Smash türü | Balonda yalnız eş değerler eşleşiyordu; burada indirim gerçekten hesaplanıyor |
| Matematik Adası | K.O.F. bilgi düellosu | Reef Rivals | Soru–cevap yerine atışın kendisi hesap oluyor |
| Harita Kaptanı | Jungle Jetboat | Just Keep Swimming | Nehir yerine okyanus; dokunmayla çalıştığı görüldü |
| İyilik Şehri | Animal Crossing | Boulder Cove | Aynı tür, ama incelenebilir ve izinli kodu var |
| Yarış Mühendisi | Araba yarışı (Night Run) | Breakline | Yamaç ve kapılar yol–süre ilişkisini daha iyi gösterir. Fark büyük değil; ağırlığı çözülemezse eski fikir kalır |
| Trafik Kontrolü | Cabsolutely (ertelenmişti) | Perfect Parking 3D | 186 MB yerine 7 MB; dokunmatik sürüş örneği var |
| Atom Atölyesi | Little Alchemy | Compound Visualization | Konu madde karıştırmak değil, taneciklerin arasıdır |
| Vücut Kontrolü | Theme Hospital | Tama 3D | Koca hastane yerine tek canlı: daha küçük iş, belirtiler daha görünür |

---

## 2. Senin fikrin: bilen saldırır (Kirby Smash → İndirim Avcısı)

**Karar:** kod, çizim, ses, ad ve sayıların hiçbiri alınmaz. Kaynak projenin lisansı yok, karakterleri Nintendo'nun. Bu yüzden buraya resmini de koymadım. Yalnız oyun türü kalır: havadaki platformda rakibi itip dışarı düşürmek.

### Neden yüzde?

O oyunda ekrandaki yüzde büyüdükçe vuruş rakibi daha uzağa atar. Yani yüzde zaten oyunun içindedir. Resmî çıktı da kesir, ondalık ve yüzde içeren gerçek yaşam problemlerini dört işlemle çözmeyi istiyor (MAT.6.1.7).

| Başka seçenek | Neden ikinci sırada |
|---|---|
| Kuvvet ve bileşke | En doğal bağ, ama Kuvvet Arenası zaten yapılıyor |
| Kesirler | Pizza İmparatorluğu ile çakışır |
| İngilizce cümle kurma | Olabilir; ama sözcük dizmek ile vuruş arasındaki bağ daha yapay |

### Dünya ve karakterler

Pazar yerinin üstünde, tenteler ve ipler arasında asılı tahta sahneler.

- **Kırpık:** kuyruğu terzi mezurası gibi çizgili, çevik bir sincap. Oyuncu budur.
- **Zamgiller:** fiyat etiketini şişirdikçe kendileri de şişen pazar eşyaları. **Balya** bir çuval, **Kabarık** bir yastık, **Kule** üst üste kutular.
- Kan, silah ve ölüm yok. Doğru indirimde rakibin havası "pof" diye iner, aşağıdaki tenteye düşüp seker, sonra tezgâhta yardımcı olur.

### Bir tur nasıl geçer?

Aradaki yaklaşık 30 saniye bir **hız tahminidir, sayaç değildir**. Rakip bekler; çocuk istediği kadar düşünür.

| Yaklaşık an | Çocuk ne yapar |
|---|---|
| 0–6 sn | Rakip zıplar, kutular kayar. Çocuk bir sahneye dokunup atlar. Durduğu yer vuruşun yönünü belirler |
| 6–12 sn | Rakip nefeslenir. Etiketi okunur: "240 TL, %25 indirim" |
| 12–25 sn | **Vuruşu hazırlar.** 240'lık kumaş şeridi kaç eşit parçaya katlayacağına karar verir: 4. Bir parçanın değerini bulur ve keseye 60 liralık para koyar |
| 25–30 sn | Keseyi kuyruğuna takar, geri çekip bırakır. Ağırlık vuruşun gücüdür |

Doğru vuruşta etiket 240'tan 180'e iner; rakip bir sahne geriye uçar. Üç doğru vuruş onu kenardan düşürür. Parmağın ne kadar hızlı ya da güçlü çektiği sonucu değiştirmez; yalnız hesap değiştirir.

### Yanlış cevap ne yapar, ne öğretir?

Soru işareti ya da "yanlış" yazısı çıkmaz. Vuruş, konan tutar kadar etki eder.

| Çocuğun yaptığı | Ekranda ne olur | Ne öğretilir |
|---|---|---|
| Keseye 25 koyar | Etiket 215'e iner, rakip yalnız sallanır | %25, 25 lira değildir. Her 100 liradan 25 liradır: 25 + 25 + 10 = 60 |
| Keseye 180 koyar | Kese çok ağırdır, Kırpık yalpalar | 180 ödenecek paradır; indirim 60'tır |
| Şeridi 5'e katlar | Parça 48 lira olur, vuruş kısa kalır | %25 dörtte birdir, beşte bir %20'dir |
| İki kez %10'u, tek %20 sanır | 200 → 180 → **162**; beklediği 160 tutmaz | İkinci indirim yeni fiyattan hesaplanır |

Ardından rakip Kırpık'ı bir sahne geri iter. Çocuk şeritte yanlış parçayı kendi düzeltir; sonraki turda **sayılar değişir**. Kenardan düşerse tente onu geri zıplatır. Can yok, maç kaybı ekranı yok.

### Rastgele dokunmak neden işe yaramaz?

- Seçenek yoktur; tutar parayla kurulur. 5 liralık adımlarla 240 liraya kadar 48 farklı tutar vardır.
- Kese doğru olunca parlamaz, ses çıkarmaz. Sonuç ancak vuruştan sonra görülür.
- Her yanlıştan sonra yeni sayı gelir; aynı soruda deneyerek bulunmaz.
- Ustalık için üst üste değil, farklı türden görevlerde **ilk denemede** doğru gerekir.

### Üç aşama

| Aşama | Yardım | Örnek |
|---|---|---|
| **Öğretilen** | Kırpık şeridi katlayarak gösterir, çocuk aynısını yapar | 100 TL'nin %50'si, %10'u, %25'i |
| **Rehberli** | Şerit var ama kaça katlanacağını çocuk seçer; takılırsa adım adım ipucu | 240 TL, %25 → 60 TL |
| **Bağımsız** | Şerit ve ipucu yok; yalnız etiket ve kese | 300 TL, %15 → 30 + 15 = 45 TL |

Sonra **yeni durum** gelir: hangi tezgâh daha çok indirir, 320 TL'de %25 mi (80 TL), 350 TL'de %20 mi (70 TL)? En sonda dövüşsüz, düz sınav sorusu vardır.

### Dokunma, iş ve risk

- **Dokunma:** sahneye dokun, atla. Parayı sürükle ya da dokunarak ekle. Kuyruğu çek, bırak. Aynı anda iki parmak gerekmez.
- **İş: büyük.** Oyun sıfırdan yazılır. Önce tek sahne, tek rakip ve üç görevlik küçük bir bölüm yapılmalı.
- **Ana risk:** hazırlık bölümü "ara ver, hesap yap" gibi hissettirebilir. Çare: kese, şerit ve rakip hep aynı sahnede kalır; ayrı pencere açılmaz.
- **İkinci risk:** kaynak oyuna benzerlik. Yuvarlak pembe kahraman, yutma hareketi, tanıdık sahne ve adlar kullanılmaz.

---

## 3. En güçlü beş eşleşme

Kirby fikri yukarıda ayrı anlatıldı. Resimler kendi ekran görüntülerimizdir; içlerindeki çizimler Mint'indir ve oyunlarımızda kullanılmaz.

### 1. Mint Hoops → Takım Menajeri (matematik)

![Mint Hoops atış ekranı](img/mint-hoops.webp)

**Oyun:** topa bas, sürükle, bırak. Dokunmayla beş atış denendi: hesaplanarak yapılan dördü girdi, bilerek zayıf atılan biri kaçtı. İncelenenler içinde en az üçgen çizenlerden biri ve 1,5 MB.

- **Bizde:** küçük bir kasaba takımı. Her oyuncunun kendine özgü bir atış düzeni var. Atışların bir kısmını çocuk yapar, kalanını izler; hepsini sayı tahtasına kendisi işler.
- **Karar:** Kirpi 10 atışta 7, Leylek 8 atışta 6 isabet yaptı. Çok sayı atan Kirpi, ama Leylek'in oranı daha yüksek (%75'e karşı %70). Son atış kimin?
- **Yanlış karar:** yalnız "7, 6'dan büyük" diye seçerse iki kayıt 40 atışa göre yan yana kurulur: 28 ve 30 isabet.
- **Şans payı:** iyi seçilen oyuncu da kaçırabilir. Oyun kararı, tek atışa göre değil verinin desteğine göre değerlendirir.
- **Son bölüm:** spiker "En iyisi Kirpi, çünkü en çok o attı" der. Çocuk veriyle karşı çıkar (MAT.6.5.2).
- **Alınacak:** `Physics.js`, `Scoring.js`, `InputController.js`. **Alınmayacak:** Mint logolu pota, 60 saniyelik süre, seri puanı.

### 2. Putt-Putt → Lazer Labirenti

![Putt-Putt atış ekranı](img/mint-putt.webp)

**Oyun:** sakin bir mini golf. Süre yok, şiddet yok. Resimde görüldüğü gibi zemini bulanık; o manzaraları almıyoruz.

- **Bizde:** iki yanı paralel taş duvarlı bir bahçe labirenti. Işık saçan top bir duvardan öbürüne giderken arkasında çizgi bırakır. Duvarlar paralel doğru, topun izi kesendir.
- **Hareket:** ilk duvardaki açı 50° ise karşı kapının kolları topa göre çevrilir. İç ters açı 50°, aynı yandaki iç açı 130°'dir. Çocuk hangisi olduğunu şekilden anlar.
- **Yanlış karar:** top kapıya çarpar; yolu ile kapı arasındaki açı farkı boyanır.
- **Alınacak:** `putt-physics.ts` içindeki yuvarlanma. Labirent sade ve hafif modellerle bizden.
- **Sınır:** ayna ve yansıma öğretilmez; o konular Aynalar Sarayı ve Işık Dedektifi'nin.

### 3. Four Fields → Robot Fabrikası

![Four Fields tarlası](img/mint-four-fields.webp)

**Oyun:** çiftçi bitkileri tek tek biçer. Aynı hareket 48 kez yapılır ve sıkar. **Döngüyü öğretmek için tam da bu gerekir.**

- **Bizde:** çocuk 4 bitkilik ilk sırayı elle toplar. Sonra fabrikada kurduğu robota öğretir: "4 kez tekrarla: topla, ilerle." 3 sıra için bunun dışına bir döngü daha kurar.
- **Fonksiyon:** ikinci tarlada komutları yeniden yazmaz; "tarlayı topla" adını verdiği işi çağırır.
- **Yanlış karar:** dönüş komutu unutulursa robot çite dayanır; 4 yerine 3 yazılırsa her sıranın son bitkisi kalır. Hata tarlada görünür.
- **Alınacak:** tarla sırası ve kamera açısı. **Çıkacak:** süre, başa dönme cezası, tırpan.

### 4. The Forgotten Experiment → Genç Bilim İnsanı

![Forgotten Experiment ikinci oda](img/mint-forgotten-experiment.webp)

**Oyun:** odada dolaş, eşyaları incele, kilitleri aç. En değerli yanı motoru: her oda ayrı bir veri dosyası, yani aynı motorla çok bölüm yapılabilir.

- **Bizde:** aydınlık, meraklı bir gözlemevi. Kapıların kodu yoktur; düzenekleri vardır.
- **Örnek:** kapıyı, ısınınca uzayan bir çubuk açar. Çubuğun cinsi ve sıcaklık değişebilir. Çocuk tahminini seçer, **tek** şeyi değiştirir, uzamayı ölçer ve kanıt panosuna koyar.
- **Yanlış karar:** ikisini birden değiştirirse çubuk uzayabilir, ama pano "Hangisi uzattı?" sorusunu cevaplayamaz ve sonraki kapının planı eksik kalır.
- **Alınacak:** oda motoru, ipucu basamakları, eşya kullanma. **Çıkacak:** ölüm geçen hikâye, kırmızı alarm, ekrandaki saat, simge tahmin ettiren bulmacalar.
- **Eklenmesi gereken:** kayıt. Kaynakta görülmedi.

### 5. Perfect Ice → Bahçe Tasarımcısı

![Perfect Ice buz pisti](img/mint-perfect-ice.webp)

**Oyun:** makineyle geçtiğin yer parlar. Eksik kalan yer hemen görünür; bu his çok güzel.

- **Bizde:** yuvarlak havuz ve çiçeklikler. Bordür makinesi kenar boyunca taş döşer.
- **Hareket:** çapı 10 m olan havuz için 3,14 × 10 = 31,4 m taş yüklenir, sonra parmakla çember boyunca sürülür.
- **Yanlış karar:** çap yerine yarıçapla hesaplarsa 15,7 m yükler ve taş **tam yarıda** biter. Bordürün yarım kalması hatayı kendisi anlatır.
- **İlerleme:** önce çapın çembere üç kereden biraz fazla sığdığını ip sararak bulur. Sonra çevreyi hesaplar. En son 90°'lik yayın çevrenin dörtte biri olduğunu görür: 7,85 m.
- **Alınacak:** yalnız fikir. Kaynağın lisansı belirsiz olduğu için kod yeniden yazılır.

---

## 4. Önerilen sıra

1. **Takım Menajeri, matematik** (Mint Hoops): en az teknik risk, hızlı ilk sonuç.
2. **İndirim Avcısı** (Kirby fikri): en heyecanlı olan. Önce küçük bölüm.
3. **Robot Fabrikası** (Four Fields)
4. **Lazer Labirenti** (Putt-Putt)
5. **Genç Bilim İnsanı** (Forgotten Experiment)
6. **Bahçe Tasarımcısı** (Perfect Ice)

Sonra: Festival Planlayıcısı, Noktalama Polisi, Harita Kaptanı, Trafik Kontrolü. Yarış Mühendisi ile futbollu Takım Menajeri en sona kalmalı; ikisi de çok ağır.

**Çalışma düzeni:** her oyun GitHub'daki kendi dalında yapılır, bitince main'e alınır. İlk altının dalları hazır: `takim-menajeri-matematik`, `indirim-avcisi`, `robot-fabrikasi`, `lazer-labirenti`, `genc-bilim-insani`, `bahce-tasarimcisi`. Hiçbirinde main'de olmayan iş yok; başlamadan önce main ile güncellenmeleri gerekir. Şu an yapılan oyunlar bitmeden yenisini açmamak daha iyi. Her oyunda önce küçük bölüm, sonra bağımsız inceleme (en az 70), ardından içerik gelir.

## 5. İzinler

- **Kod:** deponun genel lisansı MIT. Kod alınırsa telif ve lisans yazısı bizde de kalır.
- **Kod alınmayacaklar:** Kirby Smash, Knightfall, Tama 3D, Perfect Ice, Perfect Parking ve Two Colony Stories. İlk beşinde kaynak projenin lisansı yok ve MIT izni ayrıca yazılmamış; sonuncusunda hiç lisans yok. Perfect Ice ve Perfect Parking, Mint'in kendi projeleri; istenirse izin sorulabilir.
- **Model, müzik ve sesler:** oyunların kullandığı dosyalar için ayrı izin yazısı bulunmadı; almıyoruz. Yalnız kodla üretilen sesler ve şekiller MIT kodun parçasıdır.
- **Bakmaya değer:** Mint'in açıklama dosyası, ayrıca 9.251 adet serbest kullanımlı (CC0) 3D model sunduğunu söylüyor. Denetlemedim; model seçerken tek tek lisansına bakılmalı.
- Bu bir teknik okumadır, hukuki görüş değildir.

## 6. Hız: ne ölçüldü?

Aynı anda başka işler yapan bir bilgisayarda ölçüldü. **Bunlar tablet sonucu değildir.**

| Grup | Oyunlar | Not |
|---|---|---|
| Hafif (10 MB altı) | Compound Visualization 0,7 · Mint Hoops 1,5 · Tama 3,5 · Just Keep Swimming 4 · Kirby Smash 5 · Perfect Parking 7 · Pogo Man 7 · Forgotten Experiment 8 · Perfect Ice 9 | Just Keep Swimming az yer tutuyor ama çizimi ağır; Perfect Ice'ın kareleri yavaştı |
| Orta (20–70 MB) | Jimothy 22 · Robot Store 24 · Knightfall 24 · Four Fields 33 · Putt-Putt 36 (tek delik) · Mossbound 50 · Vanguard 54 · Boulder Cove 67 | Modeller yenilenirse küçülür |
| Çok ağır | Reef Rivals 118 · Breakline 118 · Final Whistle 206 | Olduğu gibi tablete uymaz |

Two Colony filmleri 7'şer MB, ama her karede yaklaşık 7 milyon üçgen çiziyor; o görüntü tablet için basitleştirilmeli.

## 7. Denenmeyenler

- **Tablet, öğrenci ve öğretmen denemesi yok.** SM-X810'da hiçbiri açılmadı.
- **Hiçbir oyun baştan sona bitirilmedi.** Çoğunda birkaç dakikalık ya da daha kısa oynanış görüldü. Kazanma ekranları ve ileri bölümler genelde koddan okundu.
- Perfect Parking'de hiç park tamamlanamadı. Forgotten Experiment'te hiç bulmaca çözülmedi. Final Whistle'da yalnız birkaç saniyelik maç oynandı.
- Knightfall ve Kirby Smash dokunmayla oynanamadı. Just Keep Swimming'in site bağlantısı bozuktu; oyun dosyası doğrudan açıldı.
- Sesler dinlenmedi.
- Bizim oyun fikirlerimizin hiçbiri henüz denenmedi; bunlar tasarım önerisidir. Eğlenceli olup olmadıklarını ancak küçük bölümler gösterir.
- Mint deposunda bu raporda olmayan başka oyunlar da var (örneğin çim biçme, drone ile teslimat, boya rulosu). Onlara bakılmadı.
