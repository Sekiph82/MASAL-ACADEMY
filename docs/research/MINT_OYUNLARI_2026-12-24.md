# Mint oyunları: hangisi bizde ne olur? — 2026-12-24

Bu rapor 20 Mint oyununu ve iki kısa filmden oluşan Two Colony Stories'i inceliyor. Yöntem aynı: oynanış kalır; karakter, rakip ve arka plan bizim olur; bilgi oyunun ana hareketidir, soru kutusu değildir.

## Kısa sonuç

- **18 kaynak** bir oyunumuzla eşleşti. **3 kaynak** (Mossbound, Vanguard Protocol, Knightfall) tam oyun olarak işimize yaramıyor.
- **Senin Kirby Smash fikrin** en iyi **İndirim Avcısı**'na (yüzdeler) oturuyor. Ayrıntısı 2. bölümde.
- **İlk yapılacak önerim Takım Menajeri** (matematik), kaynağı Mint Hoops: en hafif ve kodu en temiz olan bu. Hemen ardından İndirim Avcısı.
- Hiçbir oyunun 3D modelini almıyoruz. Kod izni olanlardan yalnız küçük parçalar alınır.
- Eşleşen 18 oyunumuzun durumu bugün "Başlanmadı" ya da "Fikri seçildi". Hiçbirinin oyun klasörü yok.

## 1. Bütün oyunlar

**İş:** S = küçük, M = orta, L = büyük. Bunlar tahmindir. Kodlar çıktı dosyalarıyla ve eşleştirme listesiyle karşılaştırıldı; uyuyor. Eşleştirme listesi bir hedeftir: bir oyunun o çıktıyı gerçekten öğrettiğini göstermez.

**Kaynaklar:** oyunlar `https://play.mint.gg/<klasör>`, kod [mint-playground](https://github.com/mintdotgg/mint-playground/tree/6d6f979d908d71fec9ea270b8b3899b844bd458a) içindeki `experiences/<klasör>`. Klasör adı çoğunda oyunun adıdır; farklı olanlar: Just Keep Swimming `nemo`, Putt-Putt `mint-putt`, Robot Store `robot-store`, Forgotten Experiment `forgotten-experiment`, Jimothy `jimothys-backyard-dash`. Filmler: [Two Colony Stories](https://github.com/gokayfem/two-colony-stories).

### Matematik

| Kaynak | Ne | Bizdeki oyun | Öğrenme hareketi | Ne alınır | İş | Risk |
|---|---|---|---|---|---|---|
| **Mint Hoops** | Tek parmakla basket atma | **Takım Menajeri** (01-22, MAT.6.5.1, 6.5.2) | Dört oyuncunun atışlarını kaydeder, eşit atışa çevirip karşılaştırır, son atışı yapacak oyuncuyu bu tabloyla seçer | Kod (MIT): atış, sayı, dokunma | S–M | Doğru seçilen oyuncu da kaçırabilir; oyun bunu açıklamalı |
| **Kirby Smash** | Platformda itişme dövüşü | **İndirim Avcısı** (01-10, MAT.6.1.7) | İndirim tutarını hesaplayıp keseye koyar; vuruşun gücü o tutardır | **Yalnız fikir** | L | Nintendo'ya benzememeli |
| **Genesis Grove Putt-Putt** | Mini golf | **Lazer Labirenti** (01-15, MAT.6.3.1, 6.3.2, 6.3.4) | Topun yolu iki paralel duvarı keser; karşı kapıyı topun geleceği açıya önceden çevirir. Sonra ikinci topun iziyle oluşan üçgenin açısını bulur | Kod (MIT): top yuvarlanması | M | Yansıma konusuna kayarsa Aynalar Sarayı'na yaklaşır |
| **Perfect Ice** | Buz düzeltme makinesi | **Bahçe Tasarımcısı** (01-18, MAT.6.4.4–6.4.6) | Yuvarlak havuzun çevresini hesaplar, o kadar taş yükler ve makineyle döşer | Yalnız fikir; lisansı belirsiz | M | Sürmek düşünmenin önüne geçebilir |
| **Pogo Man** | Tek tuşla zıplama | **Festival Planlayıcısı** (01-06, MAT.6.1.4) | 6'şar ve 8'er metre zıplayan iki göstericinin ilk buluşacağı yere (24) sahneyi kurar | Fikir ve küçük hesap dosyası (MIT) | S–M | Trafikte zıplama teması tamamen çıkar |
| **Reef Rivals** | Denizde sırayla atış düellosu | **Matematik Adası** (01-24, genel tekrar) | Atışın açısını paralel halatlardan, uzaklığını birim çevirerek bulur; atış tam o hesaba göre gider. Sonraki rakipte konu değişir | Fikir ve sıra düzeni (MIT); kodun tamamı tek dosyada, ayırmak zor | M–L | Deneme yanılmayla kazanılabilir: atıştan önce yol çizgisi gösterilmemeli, her atışta sayılar değişmeli |

### Fen

| Kaynak | Ne | Bizdeki oyun | Öğrenme hareketi | Ne alınır | İş | Risk |
|---|---|---|---|---|---|---|
| **The Forgotten Experiment** | Laboratuvarda kaçış odası | **Genç Bilim İnsanı** (02-24, genel fen) | Düzeneği çalıştırmak için tahmin yazar, tek şeyi değiştirir; bulduğu kanıtla sonraki düzeneği kurar | Kod (MIT): oda motoru | M | Karanlık hikâye tamamen değişmeli |
| **Compound Visualization** | 3D molekül inceleme aracı | **Atom Atölyesi** (02-15, FB.6.5.1, 6.5.6) | Sıkışan kapağı ya da gevşek halkayı kurtarmak için neyi ısıtıp neyi soğutacağına karar verir; sonra taneciklerin arasında ne olduğunu görür | Kod (MIT): parçacık çizimi, dokunarak seçme. İnternetten molekül arama çıkar | M | Tanecik büyümez, araları açılır; çizim bunu yanlış göstermemeli. Yoğunluk hesabı Batıyor mu?'da kalır. Termal Mühendis ile aynı konu: orada yapı tasarlanır |
| **Tama 3D** | Sanal evcil hayvan | **Vücut Kontrolü** (02-11, FB.6.3.7–6.3.9) | Hayalî canlının günlüğünü okur, bir ölçüm daha ister ve hangi salgı bezini destekleyeceğine karar verir. Büyüme ve uyku düzeni de işin içindedir | **Yalnız fikir** | M | Oyuncak markasına (Bandai) benzememeli; bezler insandakiyle aynı olmalı; ölüm ve "geri dön" baskısı olmaz |
| **Breakline** | Kar kayağı yarışı | **Yarış Mühendisi** (02-06, FB.6.2.3) | Virajlı yolun uzunluğundan ve süreden gereken **sürati** bulur, kızağı ona göre ayarlar; kapıya zamanında varıp varmadığını görür | Kod (MIT): yamaç, kamera | L | En ağırlardan biri; kovalayan canavarlar çıkar |
| **Perfect Parking 3D** | Araba park etme | **Trafik Kontrolü** (02-07, FB.6.2.3) | Araçlara **hız oku** verir: büyüklük ve yön. Aynı süratli iki araç yön farklıysa ayrı duraklara gider; çocuk her birini doğru durağa yollar | Yalnız fikir; lisansı belirsiz | M–L | Yarış Mühendisi'nin tekrarı olmamalı: orada sürat, burada yön öğretilir. Kaynakta çarpınca araç takılıyordu |

### Diğer dersler

| Kaynak | Ne | Bizdeki oyun | Öğrenme hareketi | Ne alınır | İş | Risk |
|---|---|---|---|---|---|---|
| **Jimothy's Backyard Dash** | Üç şeritli koşu | **Noktalama Polisi** (03-18, T.Y.6.18) | Sözcük taşlarının üstünde yürür; doğru aralıkta durup işareti bırakır. Çoğu aralığa işaret gerekmez; yanlış yerde cümle orada bölünür ve anlamı bozulur | Kod (MIT): kural düzeni, kaydırma hareketi | M | Hız artışı çıkmalı; yoksa okumaya vakit kalmaz |
| **Four Fields** | Dört tarlada hasat | **Robot Fabrikası** (07-09, BTY.6.6.1) | İlk sırayı elle toplar, sonra aynı işi robota döngü ve fonksiyonla yaptırır | Tarla düzeni ve kamera (MIT); kodun tamamı tek dosyada | M | Komut ekranı oyunun önüne geçmemeli |
| **Two Colony Stories** | Arı ve karınca filmi | **Karar Robotu** (07-10, BTY.6.5.1–6.5.3, 6.6.1) | İz kayıtlarını "yiyeceğe çıktı / çıkmadı" diye ayırıp robota örnek verir, robotu yeni yolda dener. Örnekler az ya da tek yönlüyse robot şaşar; çocuk eksik örneği bulur | **Yalnız fikir**; filmin lisansı yok | M | "Karıncalar yapay zekâdır" anlamı çıkmamalı. 6.5.2 (araç kullanma) için ayrı bir bölüm gerekir |
| **Just Keep Swimming** | Kendiliğinden ilerleyen, bitmeyen yüzme | **Harita Kaptanı** (05-08, SB.6.2.1) | Türkiye kıyısından çıkan küçük denizaltıyı "Afrika'nın batısı, Güney Amerika'nın doğusu" gibi tariflerle, işaret olmadan hedefe götürür | Kod (MIT): yön çubuğu, hızlanma. Serbest dönüş ve dünya haritası bizden | M–L | Film balığı, ad ve görünüm kullanılmaz; MIT izni bunları kapsamıyor |
| **Boulder Cove** | Adada komşulara yardım | **İyilik Şehri** (06-07, DKAB.6.3.2, 6.3.4) | Komşunun hâlinden ihtiyacını anlar ve ona uygun davranır. Yalnız acımak ile merhamet edip yardım etmek farklı sonuç verir. Ortak çeşmeyi ve fidanlığı onarır (vatan sevgisi) | Taşıma ve verme düzeni (MIT); kod tek büyük dosyada | M–L | İyilik karşılığı para ödülü çıkmalı |
| **Final Whistle** | 3D futbol | **Takım Menajeri** (10-04, BES.6.5.2–6.5.4) | Oyun durur; boş alanı ve pas yolunu okuyup dizilişi değiştirir, sonra pasın sonucunu izler | Kod (MIT): pas, takım hareketi | L | Çok ağır; ülke takımları çıkar. Pas becerisi (6.5.3) sahada yapılır; tablet yalnız taktiği öğretir |
| **Future Form: Robot Store** | Döndürülen 3D ürün vitrini | **Enstrüman Adası** (09-04, MÜZ.6.2.3) | Açık alandaki tören ve küçük salondaki fasıl için topluluk kurar; çaldırıp dinler, uymayan çalgıyı sesinden bulup değiştirir | Döner sahne fikri; oyun baştan | M | Çalgı modeli ve sesi için ayrı izin gerekir; gerçek marka robotlar alınmaz |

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
| Harita Kaptanı | Jungle Jetboat | Just Keep Swimming | Nehir yerine okyanus. Ama kaynak yalnız ileri gider; serbest gezme yeniden yazılır |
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
| 12–25 sn | **Vuruşu hazırlar.** Önce hangi rakibi iteceğini seçer: kenardaki rakibi düşürmek için yeterli indirim gerekir. 240'lık kumaş şeridi kaç eşit parçaya katlayacağına karar verir: 4. Bir parçanın değerini bulur ve keseye 60 liralık para koyar |
| 25–30 sn | Keseyi kuyruğuna takar, geri çekip bırakır. Ağırlık vuruşun gücüdür |

Doğru vuruşta etiket 240'tan 180'e iner ve rakip 60 birim geriye uçar. Eksik tutar az iter, fazla tutar Kırpık'ın dengesini bozar. Boşluk 75 birimse 320 TL'de %25 (80) rakibi düşürür, 350 TL'de %20 (70) düşürmez. Böylece hesap yalnız vuruşu açan bir soru değil, **kime vuracağını seçtiren** bilgidir. Parmağın ne kadar hızlı ya da güçlü çektiği sonucu değiştirmez; yalnız hesap değiştirir.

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

- Seçenek yoktur; tutar parayla kurulur. 1, 5, 10, 50 ve 100 liralıklarla 240 liraya kadar 240 farklı tutar vardır.
- Boşluk ve etiket görünür, ama indirim tutarı hiçbir yerde yazmaz.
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
- **İş: büyük.** Oyun sıfırdan yazılır. Önce tek sahne, iki rakip ve üç görevlik küçük bir bölüm yapılmalı.
- **Ana risk:** hazırlık bölümü "ara ver, hesap yap" gibi hissettirebilir. Çare: kese, şerit ve rakip hep aynı sahnede kalır; ayrı pencere açılmaz.
- **İkinci risk:** kaynak oyuna benzerlik. Yuvarlak pembe kahraman, yutma hareketi, tanıdık sahne ve adlar kullanılmaz.

---

## 3. En güçlü beş eşleşme

Kirby fikri yukarıda ayrı anlatıldı. Resimler kendi ekran görüntülerimizdir; içlerindeki çizimler Mint'indir ve oyunlarımızda kullanılmaz.

### 1. Mint Hoops → Takım Menajeri (matematik)

![Mint Hoops atış ekranı](img/mint-hoops.webp)

**Oyun:** topa bas, sürükle, bırak. Dokunmayla beş atış denendi: hesaplanarak yapılan dördü girdi, bilerek zayıf atılan biri kaçtı. İncelenenler içinde en az üçgen çizenlerden biri ve 1,5 MB.

- **Bizde:** küçük bir kasaba takımı. Her oyuncunun kendine özgü bir atış düzeni var. Atışların bir kısmını çocuk yapar, kalanını izler; hepsini sayı tahtasına kendisi işler.
- **Karar:** dört oyuncu vardır; tabloyu çocuk kurar. İkisi arasında tahminle seçmek yetmez, seçimini tablodaki kanıtla gösterir. Örneğin Kirpi 10 atışta 7, Leylek 8 atışta 6 isabet yaptı. Çok sayı atan Kirpi, ama Leylek'in oranı daha yüksek (%75'e karşı %70). Son atış kimin?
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
- **İlerleme:** ikinci top da duvarları keser; iki iz ile duvarın oluşturduğu üçgenin eksik açısı bulunur (MAT.6.3.2, 6.3.4).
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
- **Örnek:** kapıyı ışığa duyarlı bir göz açar. Ampulün devresindeki telin boyu, kalınlığı ve cinsi değişebilir (FB.6.6.2). Çocuk tahminini yazar, **tek** şeyi değiştirir, parlaklığı ölçer ve kanıt panosuna koyar. Konuyu Karanlık Şehir öğretir; burada deney kurma sınanır.
- **Yanlış karar:** ikisini birden değiştirirse ampul parlayabilir, ama hangisinin parlattığı bilinmez. Sonraki kapıda tek deneme hakkı ve başka teller vardır; kanıtı eksik olan doğru teli seçemez, geri dönüp deneyini tamamlar.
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

- **Kod:** deponun genel lisansı MIT; içinde telif sahibinin adı yazmıyor. Breakline, Compound Visualization, Final Whistle, Forgotten Experiment, Four Fields ve Reef Rivals'ın kendi MIT dosyası var; her birinde ayrı bir ad yazılı. Kod alınırsa o oyunun kendi yazısı bizde de kalır.
- **Yazılı ek izin:** Pogo Man, Just Keep Swimming, Compound Visualization ve Forgotten Experiment'in ilk hâlinin lisansı yoktu. Mint'in notuna göre MIT izni **yalnız bu depodaki uyarlamaya** verildi; kod ilk depolardan alınmaz.
- **Kod alınmayacaklar:** Kirby Smash, Knightfall, Tama 3D, Perfect Ice, Perfect Parking ve Two Colony Stories. İlk beşinde kaynak projenin lisansı yok ve MIT izni ayrıca yazılmamış; sonuncusunda filmler ve site için lisans yok (içindeki üç yardımcı kod parçası MIT). Tama'nın ilk projesi ayrıca "Bandai izni olmadan yayımlamayın" diyordu. Perfect Ice ve Perfect Parking, Mint'in kendi projeleri; istenirse izin sorulabilir.
- **Model, müzik ve sesler:** oyunlar bunları Mint'in sunucusundan (`cdn.mint.gg`) yükler. Dosya listelerinde izin yazısı yok; depo da bunları dağıtmadığını söylüyor. Almıyoruz. Yalnız kodla üretilen sesler ve şekiller MIT kodun parçasıdır.
- **Bakmaya değer:** Mint'in ayrı depolarında serbest kullanımlı (CC0) modeller var; lisans dosyalarını açtım, üçü de CC0: [model kitaplığı](https://github.com/mintdotgg/free-3d-models), [hareketli 5 karakter](https://github.com/mintdotgg/free-animated-3d-characters), [kapı ve çekmece gibi 33 eşya](https://github.com/mintdotgg/mint-simulator-objects). Modeller tek tek incelenmedi; tanıdık bir karaktere benzeyen alınmaz.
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
