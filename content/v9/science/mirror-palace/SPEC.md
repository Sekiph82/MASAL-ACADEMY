# Aynalar Sarayı · G06-02-13 · Fen 6
## 1. Dayanak ve sınır

2026–2027 TYMM, Fen Bilimleri Dersi Öğretim Programı, 4. ünite. Yerel FEN.pdf SHA-256 `a56aab9c648f8293341be3f70c0b49e644ecb1d56be9fcaa200d6419bf1eeb97`. Basılı ve PDF sayfaları 127–129 eşleşti. `curriculum/grade-06/outcomes/FEN.json` kod ve yıl eşlemesi kullanıldı. Belge pakete konmadı. Bu v9 diliminin içerik sürümü `2026-12-20.slice1`. Aşağıdaki süreçler özetlenmiştir.

| s. 127 | a | b | c | Sahnede toplanan kanıt |
|---|---|---|---|---|
| FB.6.4.1 · G6-FEN-17 | Farklı yüzeylerin yansıma özelliklerini tanımlar. | Gözlem verisi toplar ve kaydeder. | Düzgün ve dağınık yansımayı ayırt ederek yorumlar. | L03'te folyonun biçimi, öngörülen ve gözlenen demet açıklığı. |
| FB.6.4.2 · G6-FEN-18 | Yansımaya ilişkin deney verisini kaydeder. | Veri setleri oluşturur. | Gelen ışın, yansıyan ışın ve normal ilişkisini kanıtla açıklar. | L01, L02, L04 ve L05'te yön, gerekçe ekseni, ayna konumu, panodaki açı çiftleri. L07'de sayı ve referans. |
| FB.6.4.3 · G6-FEN-19 | Ayna türlerini deneyerek tanımlar. | Özelliklere ilişkin verileri toplar ve kaydeder. | Günlük aynaları özelliklerine göre düz, çukur ve tümsek olarak yorumlar. | L06'da kullanım amacı, eğrilik, görüntü boyu tahmini ve yakın gözlem. Uzak görünüm ayrıca incelenebilir. |

s. 128 düzgün ve buruşturulmuş folyo deneyini, tahmin–gözlem–açıklamayı destekler. s. 129 yön değiştirerek çizim ve açı tablosu oluşturmayı, üç aynayı yaklaştırıp uzaklaştırmayı önerir. Çukur aynada görüntünün boyu ve yönü uzaklığa bağlıdır. Tek uzak örnek bütün uzaklıklara genellenmez. Düz ayna görüntü boyunu korur, tümsek ayna düz ve küçük görüntü verir. Geniş alan, yakın inceleme ve boy aynası karşılaştırması nitel bir canlandırmadır. Ekran perspektifinden açı okunmaz. Pergel ve pano aynı yatay deney düzlemini kullanır.

**Kapsam dışı** FB.6.4.4–7, soğurma, renkler, beyaz ışık, güneş uygulamaları. Özel ışınlarla görüntü çizimi, odak hesabı ve matematiksel bağıntı öğretimi yok. Motorun açı hesabı, simetrik örnek saçılma yönleri ve beş boy kademesi iç temsil. Gerçek folyoya sabit saçılma açısı atfedilmez. **Zenginleştirme** olarak değerlendirilebilecek iki aynalı güzergâh, odak konumu incelemesi ve fener reflektörü tasarımı bu dilime alınmadı.

## 2. Tek salon, ayrı faz kimlikleri

Kök `G06-02-13-L01`. L01–L07 aynı dünyanın SDK faz kayıtları. Kısa kodların başına `G06-02-13-` gelir. Altı özgün oyun görevi ve bir sade sınav şablonu var. İlk tohumda L05 iki, L06 üç, L07 iki uygulama içerir. Bunlar yeni oyun sayısına eklenmez. Tüm sorular özgün. `tasks.json` → `tools/sync.mjs` → `game/content-v9.js`. Otomatik test ikisini karşılaştırır.

| Görev ve faz | Etkileşim ve dayanak | Örnek çözüm veya kabul | Yeni durum |
|---|---|---|---|
| AS-01 · L01 model | Kurulu düz aynada yolu çiz, dik ekseni kur, ışığı yak. | İlk ölçüm normalin iki yanında 50°. Gözlemde yüzey ve normal ayrılır. | Fener ve kilit karşı tarafa geçer. |
| AS-02 · L02 guided | Dönen kanadı ayarla, ışını ve gerekçeni çiz. Panodaki iki farklı deneyi pergel ile karşılaştır. | Fener −55°, kilit +35° dünya yönlerinde. Normal −10°, iki açı 45°. | Düzen yansıtılır. |
| AS-03 · L03 guided_faded | Üç sensöre erişecek folyoyu biçimlendir. Demetin dış yollarını aç. | Çok kıvrım ve üç kilide uyan yelpaze. Düz folyoda paralel yollar korunur. | Kilitler diğer kanada taşınır. |
| AS-04 · L04 diagnostic | Pembe geri dönüş iddiasını diğer kanattaki kilitle karşılaştır. | +45° ve −35° için normal +5°, ölçüm 40°. Yalnız dik gelişte yol tersine izlenir. | İddia öteki yönden sınanır. |
| AS-05 · L05 independent | İki farklı ters yerleşimde aynayı ve kanıt eksenini kur. | İlk tohumda −35° → +65° ile +65° → −45°. Her iki düzende de isabet, iz ve gerekçe aranır. | Altı kaynak–hedef çiftinden diğer çift. |
| AS-06 · L06 transfer | Kavşak, diş hekimi, boy aynası için yüzeyi bük ve görüntü boyunu çerçevele. | Dışa eğri ve küçük, içe eğri ve yakında büyük, düz ve eş boy. Aynı yöndeki iki eğrilik de tutarlı tahminle kabul edilir. | Araç çevresi, ince desen ve dansçı. |
| AS-07 · L07 exam | İpucusuz sayı girişi ve referans belirtme. | İlkinde normalle 40° ise 40°. İkincide yüzeyle 25° ise normalle 65°. İkisinde de referans normal. | Normal ve yüzey soruları için yeni çiftler. |

Dünya yönleri kuzeyden saat yönünde ölçülen motor koordinatlarıdır. Gelen yön, merkezden kaynağa bakıştır. Ayna adımı 5°, isabet tam hedef yönü, parmakla iz ve normal için tolerans bir adımdır. Yüzey dalında üç paralel örnek ışın izlenir. Gerekçe, normal veya görüntü boyunu üretmekle kaydedilir. Serbest sözlü açıklama otomatik değerlendirilmez. L05–07'de ilk denemede ipucusuz ve tüm alt adımları doğru farklı örnekler gerekli. Bir hata veya ipucu tüm fazın yeni ustalık kaydını engeller. Açılan geçit ile ustalık ayrı tutulur. (S.history) en fazla 30 deney, pano son üç açı çiftini gösterir. Kişisel veri yok.

## 3. Hata ve onarım

| Kod | Gözlenebilir ayrım ve düzeltme | Öğretim kökü |
|---|---|---|
| E_RETURN | Mor iz kaynağa gitti. Gerçek ışını ve dik geliş istisnasını karşılaştır. | L04 |
| E_SURFACE | Ölçü başlangıcı yüzey. Diklik ve normal yayı gösterilir. | L01 |
| E_NORMAL | Kilit doğru olsa da çizilen eksen dik olmayabilir. Turkuaz eksenle karşılaştır. | L01 |
| E_PATH | Mor ve gerçek yollar ayrılır. İki yayı pergel ile çakıştır. | L02 |
| E_TARGET | Doğru tahmin edilmiş gerçek ışın da kilidi ıskalayabilir. Aynanın yönünü değiştir. | L02 |
| E_NO_REFLECTION | İz yokken ışınlar farklı yönlerde görünür. | L03 |
| E_SCATTER | Düz veya az kıvrımlı yüzey dış kilitlere erişmez. | L03 |
| E_FAN | Yüzey ve öngörülen yayılma farklıdır. Dış yolları yeniden aç. | L03 |
| E_CONVEX | Tümsek yüzeyde büyüme beklentisini küçük görüntü ve iki yan fenerle karşılaştır. | L06 |
| E_BEND | Kavis kullanım amacıyla uyuşmaz. Uzaklığı değiştirip yeniden biçimlendir. | L06 |
| E_SIZE | Tahmin çerçevesini gerçek gösterimle karşılaştır. | L06 |
| E_ANGLE | Yeni ölçümde yüzey ve normal ayrımına dön. | L02 |

Her kritik adım ayrı `attempt`. Birden çok yanlışta ilk açıklama gösterilir. `lastError.levelId` öğretim adresidir. Dilimde onarım aynı sahnede açıklama ve ardından farklı yerleşimle yapılır. Tam seviye kataloğuna otomatik geri dönüş henüz yok. Sürekli yanlışta kısa ara ve öğretmen desteği, sonraki içerik aşamasının gereksinimidir.

## 4. Çakışma denetimi

| GAME_CATALOG.json | Ayrılan alan | Bu oyunda yasak |
|---|---|---|
| G06-02-12 Işık Dedektifi | Işık kaynakları ve gölge düzeni | Engel ile gölge üretme, gölge yolu çizme |
| G06-02-14 Renk Laboratuvarı | Filtreler, renk ve soğurma | Işık karıştırma, filtre, renk eşleme, soğurma |
| G06-08-05 Gölge Atölyesi | Görsel sanatlarda ton ve gölge | Nesne gölgesini değiştirme, boyama, tarama |

Renkler yalnız arayüz işaretidir. Kesikli çizgi, elmas ve yaylar ayrıca biçimle ayrılır. v8 aday envanterindeki ışın, normal, açı, yansıma yönü, yüzey, karma görev ve tanı bu dilimde birleştirildi. İki aynalı rota ertelendi. Ayna çeşitleri s. 127 nedeniyle eklendi. 23 aday kayıt, 180 görev bütçesi veya 15 MEB yuvası yazılmış içerik olarak sayılmaz. MEB değerlendirmesi `meb_pending`. Kaynak erişimi ve kullanım hakkı ayrı onaylanmadan gerçek soru gösterilmez. Öğretmen onayı, gecikmeli yeniden ölçüm ve gerçek öğrenci kanıtı açıktır.