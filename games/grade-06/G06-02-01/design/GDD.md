# Uzay Kaptanı • Yankı istasyonu

**Rol.** Bir manyetik fırtına keşif gemisi Kıvılcım'ın dönüş haritasını karıştırdı. Kaptan sensin. Seyir subayı Ada ile röleleri yeniden bağla. Her yeni başarılı hat istasyona kalıcı bir sonda ekler. Sonda veri toplar, iniş yapmaz.

**İlk dakika.** Mars'a uç. Ada'nın kayaç yüzey iddiası ve gerekçesi önce görünür. Geminin yay çizerek sonda bırakışını, Mars ve Jüpiter ölçümlerini karşılaştır. Bir sonraki sektörde görev değişir. Bu kez görünür halka ya da büyüklük seni yanıltabilir.

**30 saniyelik döngü (sürüm 2, 24 Aralık 2026).** Gezegenleri rotaya al ya da maketleri birbirinin üstüne sürükleyerek sırala. Raftan bir ölçüm aracını gemiye yükle ve uçuşu başlat. Kıvılcım üç gezegenin yanından geçer, sonuçlar birer saniye arayla gezegenin üstünde görülür. Turuncu kesik iz ilk tahminini gösterir ve yalnız haritayı değiştirdiğinde belirir. Sonra kanıt kablosunu iki karşıt gezegen arasında gerip ağı bağla. Bağlanan her uçuş, keşif günlüğüne bir gezegen ve kısa bir bilgi ekler.

**Beş araç, beş ayrı deney.**
| Araç | Uzayda ne olur | Kanıt |
|---|---|---|
| İniş sondası | Karasal gezegende ayakları üstüne konar, toz kalkar. Gazsal gezegende bulutlara gömülür. | Karasal / Gazsal |
| Uydu radarı | Halka dalgalar yayılır. Uydu varsa yörüngesiyle ortaya çıkar. | Uydulu / Uydusuz |
| Halka tarayıcı | Taramadan önce Jüpiter, Uranüs ve Neptün'ün ince halkaları görünmez. Tarama onları açar. | Halkalı / Halkasız |
| Işık saati | Güneş'ten çıkan dalga gezegenlere sırayla ulaşır. | Yaklaşık dakika |
| Çap ölçer | Müzede eşit boyda duran maketler gerçek boy oranına geçer. | Yaklaşık km |

Sıra numarası kanıt olarak verilmez. Öğrenci dakika ve çap değerlerini kendisi karşılaştırır. Yanlış araç da çalışır ve kendi sonucunu gösterir, oyun bunun neden yanıt olmadığını söyler.

**Ölçek dürüstlüğü.** Sektör ekranında boyut ve uzaklıkların gerçek oranda olmadığı yazar. Müze ölçümden sonra gerçek boy oranını gösterir. Final haritasındaki "Gerçek uzaklıklar" düğmesi yörüngeleri gerçek orana geçirir ve gezegenlerle Güneş'in büyütüldüğünü belirtir.

**Oturum ve ilerleme.** 5–15 dakika hedefi, süre sınırı yok. Yerel kayıt ve kabuktan faz girişi var. Otomatik ön test ve tam atlama sistemi sonraki aşamada. Uzun döngüde ağın parçaları görünür kalır. Finalde sekiz gezegenli harita çalışır. Yeni tohumla başka üçlüler gelir. Ustalık ile dünya ilerlemesi ayrı.

**Araçlar.** İşaretleme / sınıflama = gezegenin yanına rota feneri, sıralama = üç yörünge arasında farklı maketleri takas, karşılaştırma = raftan araç seçimi + iki noktalı kablo. Eylem, tahmin ve kayıt olayları GAME_CONTRACT v1. Düz sınavda yapılandırılmış ürün. Güneş, Dünya ve Ay hizalama, gölge veya tutulma yok.

**Fazlar.** SPEC L01–07 sırası. Modelde Ada örnek kurar (3), rehberlide adım açık (2), kısmi yardımda istenirse ipucu (1), tanıda bozuk düzen (0/1). Bağımsız, transfer ve sınavda yardım 0. Uygulamanın iki temiz bağımsız çözümü öğretmen ölçümünün yerine geçmez.

**Hatalar ve keşif.** SPEC hata tablosundaki yedi kod yerinde onarım ve faz bağlantısını tanımlar. Yanıltıcı çiftler Dünya–Mars ve Jüpiter–Satürn. Halka taramasının ince çizgileri ve ters hacim sıraları keşif anları. Grup hatasında ilk rota izinin altında veri kalır. Ölçüt hatasında kanalı düzelt, kanıtı yeniden bağla.

**Sanat ve ses.** Sıcak Güneş, koyu indigo boşluk, turkuaz bağlantılar, mercan rengi parazit. Silüet, hat ve yazı birlikte anlam taşır. Ada yüzer platformda, Kıvılcım çift motorlu. Seçme, itki, tarama, tutarsızlık, kilitlenme, final için yerel masal-sfx katmanları. Ortam ve müzik ayrı. Hareket azaltmada konum doğrudan güncellenir. Ses kapatıldığında görsel kanıt korunur.

**Transfer.** Müze düzeninde uzaklık yerine hacmi savun. Gözlemevinde farklı ortak özelliğe ağ kur. Ardından süssüz sınav sayfası. Harici değerlendirme için hak beklenir. Kişisel veri, dış hizmet, süre, kayıp, reklam, sohbet, satın alma, puan veya seri yok.

## Dilim 2 (25 Aralık 2026): dört yeni bölüm

Oyun sırası: L01, L02, L03, **L08**, L04, **L09**, **L10**, L05, **L11**, L06, L07. Kimlikler değişmedi; yeni bölümler sona eklendi ve sıra ayrı listede. Üst çubuktaki "Bölümler" haritası açılan bölümlere döndürür. Plan ve dürüst görev sayımı: [BUYUTME_PLANI.md](BUYUTME_PLANI.md).

| Bölüm | Dünyadaki iş | Geçiş |
|---|---|---|
| L08 Kural avı | Telsizden gelen kuralı bozan gezegeni vur, sonra bozan bilgiyi seç. Kural sağlamsa söz ettiği gezegenlerin tümünü denetle. | 4 görevde en az 3 ilk denemede |
| L09 Model atölyesi | Bozuk modelde arızayı bul; yer, halka, boy ya da çıkarma işlemiyle onar. Hatasız model de gelir. | aynı |
| L10 İki alan | Gezegenleri kesişen iki alana yerleştir ya da silinmiş alan adlarını tak. | aynı |
| L11 Kayıp sonda | En çok dört ölçüm, gezegenleri ele, tek şüpheli kalınca sondayı çağır. Kanıtsız tahmin kabul edilmez. | aynı |

Yeni sahneler aynı gezegen dokularıyla 3B çizilir (`game/board.js`, `view3d.js` düz bakışlı sahne); kurallar `game/missions.js` içindedir. 1. görevde yol gösterme açık, 2. görevde isteğe bağlı ipucu, 3.–4. görevde yardım yok.

## İnceleme sonrası düzeltmeler (25 Aralık 2026)

- Sahne olayları: gemi ile Ada her yeni bölümde sahnede; atışta ışın ve kalkan (çatlar ya da tutar), bulunan sonda gemiye döner, onarılan modelde yörüngeler akar. Hareket azaltmada yalnız son hâl görünür.
- Kayıt defteri (L08, L10): 1. ve 2. görevde açılabilir, açmak ipucu olarak kaydedilir (görev “ilk denemede doğru” sayılmaz); 3.–4. görevde yok. Yanlışta yer söylenmez, önce iki özellik gösterilir.
- Model atölyesi: aynı doğru modele götüren her onarım kabul edilir; gezegen çıkarılamaz. Ortadaki Güneş belirgin büyüktür; “gerçek oranda değil” yazılır.
- Kayıp sonda: karşılaştırma yalnız “daha … / daha … değil” der; “aynı” kaydı yoktur.
- L02–L04: bölümdeki hiçbir görev yanlışsız çözülmezse bölüm yinelenir.

## İkinci inceleme sonrası (25 Aralık 2026)

- **L09’da defter yok (bilinçli):** ölçülen şey Güneş sistemi modelinin kendisidir (merkez, sıra, kuşak, Ay, halka, boy). Defter sıra ve boy sütunlarıyla cevabı doğrudan verir; bu bilgiler L01–L04 ile L08’de kanıtla çalışılır. 1. görevde yönerge açık, 2. görevde isteğe bağlı ipucu vardır.
- **L11’de defter her görevde açık ve ipucu sayılmaz:** ölçülen şey ölçüm seçip uymayanları elemektir, gezegen özelliklerini ezberlemek değil. Gerekli veri görevin parçasıdır.
- **Yineleme:** bölümü yineleten “yanlış”, ölçümden sonraki yanlıştır; ölçümden önceki tutmayan tahmin sayılmaz (yanlış alet sayılır). Her bölüm en çok bir kez yinelenir; yine olmazsa “tekrar bakılacak” diye işaretlenir, geçilmiş ve usta sayılmaz, haritadan yeniden oynanabilir.
- **Sahne:** onarılan modelde Güneş ortaya gelir, gezegenler yörüngede döner; iki alan kilitlenince halkalarda ışık döner, yıldızlar saçılır, damga basılır, Ada sıçrar. Hareket azaltmada yalnız son durağan hâl görünür.

## Üçüncü tur (25 Aralık 2026)

- Yineleme turu az önce çözülen görevle başlamaz (her yuvada üç varyant).
- L05–L07: hiçbir görev temiz çözülmezse bir kez yinelenir, yine olmazsa “tekrar bakılacak” işareti alır.
- L08/L10: ilk iki görevde defter açılsa bile 3. ve 4. görev ipucusuz doğruysa yineletilmez. Ustalık kuralı değişmedi (yalnız L05, iki bağımsız temiz çözüm).
- L02–L04 temiz çözüm olmadan geçilirse haritada “Geçildi · düzelterek” yazar.
- **L11 ustalık kanıtı değildir:** defter açık olduğu için ölçülen tablo okuma ve elemedir, hatırlanan bilgi değil. Denemeler yardımlı (hintLevel ≥ 1) olarak kaydedilir, `tasksIndependentCorrect` 0’dır.
