# Aynalar Sarayı · G06-02-13 · Fen 6
## 1. Dayanak ve sınır

2026–2027 TYMM, Fen Bilimleri Dersi Öğretim Programı, 4. ünite. Yerel FEN.pdf SHA-256 `a56aab9c648f8293341be3f70c0b49e644ecb1d56be9fcaa200d6419bf1eeb97`. Basılı ve PDF sayfaları 127–129 eşleşti. `curriculum/grade-06/outcomes/FEN.json` kod ve yıl eşlemesi kullanıldı. Belge pakete konmadı. Bu v9 diliminin içerik sürümü `2026-12-24.r2`. Aşağıdaki süreçler özetlenmiştir.

| s. 127 | a | b | c | Sahnede toplanan kanıt |
|---|---|---|---|---|
| FB.6.4.1 · G6-FEN-17 | Farklı yüzeylerin yansıma özelliklerini tanımlar. | Gözlem verisi toplar ve kaydeder. | Düzgün ve dağınık yansımayı ayırt ederek yorumlar. | L04: folyoyu amaca göre hazırlama, görüntü ve ışın tahmini, folyoda kendi görüntüsünü gözleme, açıklama kartı. L09: yeni bağlamda iki seçim. |
| FB.6.4.2 · G6-FEN-18 | Yansımaya ilişkin deney verisini kaydeder. | Veri setleri oluşturur. | Gelen ışın, yansıyan ışın ve normal ilişkisini kanıtla açıklar. | L01, L02 kristali yerleştirme, normali çizme, açıölçerle gelen açıyı ölçüp ışını tahmin etme, sonra lazerle sınayıp deftere yazma, kuralı cümleyle kurma. L03, L05, L06 yol bulmacaları. L09 iki çizim ve sayı. |
| FB.6.4.3 · G6-FEN-19 | Ayna türlerini deneyerek tanımlar. | Özelliklere ilişkin verileri toplar ve kaydeder. | Günlük aynaları özelliklerine göre düz, çukur ve tümsek olarak yorumlar. | L07: Lâl zorunlu olarak yakına ve uzağa yürür, öğrenci boy ve duruşu deftere yazar. L08: kullanım amacına göre tür seçimi ve nitel tahmin. L09: yeni bağlam. |

s. 128 düzgün ve buruşturulmuş folyo deneyini, tahmin–gözlem–açıklamayı destekler. s. 129 yön değiştirerek çizim ve açı tablosu oluşturmayı, üç aynayı yaklaştırıp uzaklaştırmayı önerir. Çukur aynada görüntünün boyu ve yönü uzaklığa bağlıdır. Tek uzak örnek bütün uzaklıklara genellenmez. Düz ayna görüntü boyunu korur, tümsek ayna düz ve küçük görüntü verir. Geniş alan, yakın inceleme ve boy aynası karşılaştırması nitel bir canlandırmadır. Ekran perspektifinden açı okunmaz. Pergel ve pano aynı yatay deney düzlemini kullanır.

**Kapsam dışı** FB.6.4.4–7, soğurma, renkler, beyaz ışık, güneş uygulamaları. Özel ışınlarla görüntü çizimi, odak hesabı ve matematiksel bağıntı öğretimi yok. **Zenginleştirme:** iki ve üç aynalı yollar kazanımın kendisi değildir. Aynı yansıma kuralının art arda uygulanmasıdır ve bulmaca derinliği için eklendi. Öğretmen incelemesinde ayrıca değerlendirilmeli.

## 2. Optik model ve görev akışı

Bütün ışınlar `game/optics.js` içinde vektörle hesaplanır: r = d − 2(d·n)n. Yansıma yalnız d·n < 0 iken, yani ışın camın önünden gelirken olur. Arkadan gelen ışın durur. Işın, yay ve etiket aynı `figure()` listesinden çizilir. Açılar normalden ölçülür. Birim testi her bulmacanın her sekmesinde gelme = yansıma, çizim = sayı ve camın kameraya dönük olması koşullarını denetler.

| Bölüm (SDK) | Eylem | Kabul |
|---|---|---|
| L01 Uyuyan kapı · model ×2 | Kristali rayda ışığın geleceği yere sürükle. İlkinde normal ve gelme açısı verilir, ikincide normali de öğrenci çizer. | Işın kristale çarpar. İz ve normal toleransı bir adım, 5°. |
| L02 Kanıt defteri · guided ×2 | Dönük aynada normal, gelen açıyı açıölçerle ölçme, yansıyan ışını çizme, lazerle sınama, kural cümlesi. | Ölçüm cevaptan önce yapılır, açıölçer cevap verirken açıktır. Yanlış ölçüm deftere yazılmaz. |
| L03 Dönen kanat · partial ×2 | Aynayı çevir. Sonra sütunun kesmediği yuvayı ve fener yönünü de seç. | Hesaplanan ışın kristale ulaşır. Tek belirli yol istenmez. |
| L04 Buruşan ayna · partial ×2 | Amaca göre folyoyu düz bırak ya da buruştur, görüntüyü ve ışınları önceden söyle. | Yüzey, görüntü ve ışın tahmini ayrı ayrı. |
| L05 Lâl’in hatası · diagnostic ×2 | “Işık hep geri döner” iddiasını sına. İki aynalı düzende tek ayna çevirme hakkıyla yanlış aynayı bul. | İsabet. |
| L06 Sütunlu dehliz · independent ×3 | İki ayna. Üç yuvaya iki ayna. Üç ayna. Yöntem cümlesi. | İlk denemede, ipucusuz. |
| L07 Ayna atölyesi · guided ×3 | Lâl’i yürüt, düz, tümsek ve çukur ayna için yakın ve uzak satırlarını doldur. | Boy ve duruş nitel. |
| L08 Şehrin aynaları · transfer ×3 | Amaca uygun aynayı bük, boyu, duruşu ve sığan alanı önceden söyle. | Dört nitel karar. |
| L09 Sessiz çalışma · exam ×4 | İki çizim + sayı, bir yüzey ve bir ayna türü sorusu. Geri bildirim sonda. | Her kritik adım. |

Yüzde şansla geçme: sınavda her çoktan seçmeli soru en az iki satır ve satır başına üç seçenek içerir. Doğru seçeneğin yeri satırdan satıra değişir. Tahmin ve uygulama seçeneklerinde renk veya sıra ipucu yoktur.

Folyo modeli niteldir: dokuz örnek parça, her parçada yansıma kanunu geçerli, parça eğimleri düzensiz ve sabit bir liste. Gerçek folyonun açıları değildir. Küresel aynaların görüntüsü de niteldir. Çukurda yalnız bir yakın, bir uzak konum gösterilir. Metin bunu “bu uzaklıkta küçük” diye sınırlar.

## 3. Hata, onarım ve yönlendirme

| Kod | Ayrım | Öğretim salonu |
|---|---|---|
| E_RETURN | Işığın kendi yolundan döneceği beklentisi | L05 |
| E_SURFACE, E_NORMAL | Ölçü başlangıcı yüzey ya da eğik çizgi | L02 |
| E_PATH, E_ANGLE, E_RULE | Eşit açı kullanılmadı, ölçüm veya kural cümlesi yanlış | L02 |
| E_TARGET, E_BLOCK, E_EMPTY | Kristal kaçtı, yol kesildi, boş yuvaya bakıldı | L03 |
| E_SCATTER, E_NO_REFLECTION, E_IMAGE | Dağılma, “yansıtmaz” sanısı, net görüntü koşulu | L04 |
| E_BEND, E_SIZE, E_FLIP, E_VIEW | Amaç, boy, duruş, görülen alan | L07 |

Öğretici bölümlerde hata aynı yerde yeni düzenle, yol bulmacasında aynı düzende eski izin üstünde düzeltilir. L06 ve L08’de öğrenci istediği an, üç denemeden sonra zorunlu olarak ilgili salona gider, bir görev çözer ve yeni düzene döner. Sınavda sonuç en sonda açıklanır. Eksik varsa önce ilgili salon, sonra bütünüyle yeni sorular gelir. İkinci turda da eksik kalırsa “Şimdilik bitir” açılır, ustalık verilmez. Bitişten 20 saat sonra “Hatırlama turu hazır” bilgisi çıkar. Tur yeni sorularla sınavı açar ve sonucu ayrı saklar.

Ustalık yalnız L06, L08 ve L09’da, ilk denemede ve ipucusuz verilir. Kapının açılması ustalık sayılmaz.

## 4. Çakışma denetimi

| GAME_CATALOG.json | Ayrılan alan | Bu oyunda yasak |
|---|---|---|
| G06-02-12 Işık Dedektifi | Işık kaynakları ve gölge düzeni | Engel ile gölge üretme (buradaki sütun yalnız ışığın yolunu keser), gölge yolu çizme |
| G06-02-14 Renk Laboratuvarı | Filtreler, renk ve soğurma | Işık karıştırma, filtre, renk eşleme, soğurma |
| G06-08-05 Gölge Atölyesi | Görsel sanatlarda ton ve gölge | Nesne gölgesini değiştirme, boyama, tarama |

Renkler yalnız arayüz işaretidir. Kesikli çizgi, elmas ve yaylar ayrıca biçimle ayrılır. v8 aday envanterindeki ışın, normal, açı, yansıma yönü, yüzey, karma görev ve tanı bu dilimde birleştirildi. İki ve üç aynalı rota tur 2’de eklendi. Ayna çeşitleri s. 127 nedeniyle eklendi. 23 aday kayıt, 180 görev bütçesi veya 15 MEB yuvası yazılmış içerik olarak sayılmaz. MEB değerlendirmesi `meb_pending`. Kaynak erişimi ve kullanım hakkı ayrı onaylanmadan gerçek soru gösterilmez. Öğretmen onayı ve gerçek öğrenci kanıtı açıktır.
