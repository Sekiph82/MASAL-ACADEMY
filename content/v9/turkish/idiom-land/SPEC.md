# Deyimler Ülkesi (G06-03-04) — görev yazım şartnamesi

Durum: **şartname (LEVEL_PLAN_STANDARD §1 adım 2)**. Görevler henüz yazılmadı. Biçim ve sıkılık, sahip onaylı örnek Radyo Dedektifi'ni (`../radio-detective/SPEC.md`) ve Mesaj Dedektifi, Olay Zinciri, Hikâye Dedektifi, İki Anlamlı Dünya, Kelime Dedektifi, Yazarlar Kulübü, Gizli Mesaj, Kanıt Avcısı şartnamelerini (`../message-detective/`, `../event-chain/`, `../story-detective/`, `../two-meanings/`, `../word-detective/`, `../writers-club/`, `../hidden-message/`, `../evidence-hunter/`) izler; farklar bu belgede açıkça yazılıdır. Sahiplik `../OUTCOME_LEDGER.json` ile bağlıdır (defterden ayrıldığım noktalar §2.2 ve §8'de). **Kapsam dar olduğu için görev sayısı küçük tutuldu (86 özgün; §5); doldurma yapılmadı.** Plan yazılmış içerik değildir, oynanabilir oyun değildir; gerçek öğrenci/öğretmen doğrulaması yoktur.

## 1. Resmî kaynak (doğrulandı)
- Program: Ortaokul Türkçe Dersi Öğretim Programı (Türkiye Yüzyılı Maarif Modeli), 2026-2027 uygulaması.
- URL: https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf
- SHA-256: f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a (defter ve dokuz örnek SPEC ile aynı dosya; yeniden hesaplandı 2026-12-19). Sayfa numarası = PDF sırası = basılı numara.
- Kullanılan sayfalar: **s. 8** (1.2.2.5 madde 3: DYS "ölçme ve değerlendirme süreçlerine dâhil edilmeyecektir"; madde 8: yazılı ürün dosyası "atasözü ve deyim vb."); s. 16 (1. Tablo, 5. tema konuları); 9. Tablo Okuma **s. 42** (T.O.6.19, T.O.6.20 — 6. sınıf notları), Konuşma **s. 50** (T.K.6.20, T.K.6.21), Yazma **s. 55** (T.Y.6.15, T.Y.6.16); 1. tema zenginleştirme **s. 94**; 3. tema notu s. 105; **5. tema s. 114–119** (amaç s. 114, tablo **s. 115**, ölçme **s. 116**, not **s. 117**, zenginleştirme s. 118–119).
- Alıntılar yalnız kazanım adı, süreç bileşeni ve kısa açıklama parçalarıdır. Bütün metinler (fuar diyalogları, buluş defterleri, afiş taslakları, yönergeler, haberler) ve görevler **özgündür** (`"source": "original"`). **Deyim anlamları** (§3 Deyim Kesesi) özgün sözlerle yazıldı; TDK ya da başka sözlükten madde kopyalanmaz. Hiçbir edebî eser, bilinen halk metni ya da atasözü kopyalanmaz; kişiler, kurumlar, fuarlar kurmacadır (gerçek marka, uygulama, yapay zekâ servisi yok). Hiçbir özgün görev "MEB sorusu" diye etiketlenmez.
- Eski (2019) program kullanılmaz. Dil yapıları (DYS) ölçülmez (s. 8); 5., 7., 8. sınıf kalemleri (T.K.5.18, T.Y.5.14, T.K.7.22, T.Y.7.17…) kullanılmaz.

## 2. Kapsam — yalnız 6. sınıf

### 2.0 Kapsam bulgusu (özet)
Oyunun adı "Deyimler", konusu "Deyimler" (katalog) olsa da **6. sınıfta deyim tanıma/anlam bilme ayrı bir öğrenme çıktısı değildir**: T.O.6.20'nin 6. sınıf sütunu "Gerçek, mecaz, terim anlamlı kelimeler." der; deyim ve atasözü parantez içinde **5. sınıf odağı** olarak geçer (s. 42). 6. sınıfta deyim yalnız iki yerde vardır: (1) T.K.6.21/T.Y.6.16 bileşen a'da **örtük ileti unsurlarından biri** olarak ("söz sanatları, mecaz, deyim, atasözü ve diğer söz varlığı unsurları", s. 50, 55); (2) T.K.6.20/T.Y.6.15 6. sınıf notunda "Atasözü ve deyimlerin yanlış anlamda kullanılmaması" (s. 50, 55; sahipleri 05 ve 03). Bu yüzden oyunun **meşru 6. sınıf alanı "açık ve örtük ifade kullanımıdır"** (T.K.6.21, T.Y.6.16; dört bileşen, yalnız 5. tema). Deyim bu alanın yedi unsurundan biridir; oyun adı ve kurgusu korunur (§8.1). Kapsam dar ama gerçektir; plan buna göre küçük tutuldu.

### 2.1 Birincil (ölçülen) kodlar
İki kodun da 6. sınıf sütun notu **vardır** (s. 50, 55; defterdeki `grade6Note` doğru). Kodlar **yalnız 5. tema tablosunda** geçer (s. 115); 1–4. ve 6. tema tablolarında yoktur.

| Kod | Resmî ad (s.) | Bileşenler (PDF birebir) | 6. sınıf notu (birebir) | Tema · ölçme önerisi |
|---|---|---|---|---|
| T.Y.6.16 | "Yazısında açık ve örtük ifadeleri kullanabilme" (s. 55) | a "Kullanacağı örtük ileti unsurlarını (söz sanatları, mecaz, deyim, atasözü ve diğer söz varlığı unsurları) belirler." · b "Yazısında açık ve örtük iletilere bağlama uygun şekilde yer verir." | "Söz sanatlarından karşıtlık, abartma, kişileştirme, konuşturma, benzetmenin yanı sıra diğer örtük ileti unsurlarını kullanma ve iletileri açık ifade etmeye yönelik çalışmalar yapılır. Gerek görülmesi hâlinde önceki sınıf düzeyinde işlenilen söz sanatlarının kullanımına yönelik çalışmalara yer verilir." | yalnız **5** (tablo s. 115 · not s. 117: "yazısında açık ve örtük ifadeleri kullanabilme (T.Y.6.16.) çalışmaları yapılır" · ölçme s. 116: "yazısında açık ve örtük ifadeleri kullanabilmesi için **cümle, paragraf yazma** gibi çalışmalar yapılabilir.") |
| T.K.6.21 | "Konuşmasında açık ve örtük ifadeleri kullanabilme" (s. 50) | a aynı (s. 50) · b "Konuşmasında açık ve örtük iletilere bağlama uygun şekilde yer verir." | T.Y.6.16 ile aynı not (s. 50) | yalnız **5** (tablo s. 115 · not s. 117: "Konuşmalarında açık ve örtük ifadeleri kullanabilmeleri (T.K.6.21.) … çalışmaları gerçekleştirilir." · s. 116'da bu koda özgü ölçme önerisi yok) |

**Sınıflar arası fark (s. 50, 55; neden 6. sınıf hedefi böyle):** 5. sınıf sütunu (T.K.5.18) "kişileştirme, konuşturma ve benzetme"; T.Y.5.14 ve 7.–8. sınıf sütunları ayrıca "Aynı anlamı farklı söz varlığı unsurlarıyla (söz sanatları, mecaz, eş, yakın ve zıt anlamlı kelimeler, atasözü, deyim, kalıp sözler, ikileme, pekiştirme vb.) ifade etme çalışmaları" der. **6. sınıf sütununda bu cümle yoktur**: 6. sınıf hedefi beş söz sanatı (karşıtlık ve abartma yeni) + "diğer örtük ileti unsurları" (bileşen a'daki mecaz, deyim, atasözü) + **iletileri açık ifade etme**dir. Eş/yakın/zıt anlam, ikileme, pekiştirme, kalıp söz "aynı anlamı farklı söyleme" alıştırmaları burada yapılmaz (§2.4).

**Bileşenlerin oyundaki karşılığı (betik denetler; sınav dışında hem devre kanıtı hem adlı adım zorunlu; açılış = bileşenin gerektirdiği özelliğin açıldığı seviye):**
| Bileşen | Devrede zorunlu kanıt (`circuit`) | Adım adı (sınavda da) | Ürün türü (taze aşamada) | Açılış |
|---|---|---|---|---:|
| T.Y.6.16.b | `context` (kitle, ortam, amaç, ihtiyaç, gerekçe) + `output` (kip ihtiyaca uyar) + `keep` (ileti korunur) | "Açık İfade" / "Örtük İfade" / "Paragraf" (+ L6'dan "Bağlam") | `yazma` | L1 (önce örtük → açık) |
| T.Y.6.16.a | `devices` (seçilen unsur + bütün parçaları üründe) | "Unsur" | `yazma` ya da ≥4 seçenekli `secim` | L2 |
| T.K.6.21.b | `context` + `output` + `keep` | "Açık İfade" / "Örtük İfade" (+ "Bağlam", L10'dan) | `kayit` (yerel) | L9 |
| T.K.6.21.a | `devices` | "Unsur" | `kayit`, `yazma` ya da ≥4 seçenekli `secim` | L10 |

**İki yön (6. sınıf notu "örtük ileti unsurlarını kullanma ve iletileri açık ifade etme"):** *çözme* (örtük → açık: bir karakterin örtük sözünü, her şeyi harfiyen anlayan robot Harfi'ye açıkça söylemek; `source` + açık `output`) ve *kodlama* (açık → örtük: bir ekibin açık iletisini bağlama uygun bir unsurla örtük söylemek; `devices` + örtük `output`). L8'den itibaren ikisi bir paragrafta birleşir (`karma`: açık kalması gereken bilgi + örtük ifade).

**Örtük ileti unsuru envanteri** (oyundaki `devices[].kind`; yalnız bunlar). Tanımlar İki Anlamlı Dünya'nın (02, 1. tema) tanıma tanımlarıyla aynıdır; burada **kullanılır**, tanınmaz:
| Değer | PDF | Parçalar (üründe birebir olanlar **kalın**) | Kodlamada açılış | Kural |
|---|---|---|---:|---|
| `benzetme` | 6. sınıf listesi (5'te de var) | **benzetilen**, **benzeyen**, `yon` (ortak yön), `edat?` (gibi, kadar, sanki, misali, -ce/-ca) | L2 | benzetilen ve benzeyen ikisi de üründe; benzetilen ≠ benzeyen |
| `kisilestirme` | aynı | **varlik** (insan dışı), **insani** (insana özgü davranış/özellik) | L3 | insanı "kişileştirme" `E_HUMAN` |
| `konusturma` | aynı | **varlik**, **soz** (tırnak içinde) | L3 | konuşturma kişileştirmeyi de içerir; tek seçimde biri diğerinin çeldiricisi olmaz (02 ile aynı kural) |
| `abartma` | 6. sınıf (**yeni**) | **abarti**, `gercekte` (gerçekte olan) | L4 | abartı sayı/ölçü birimi içermez; ölçüm ve bilimsel bilgi abartılmaz (`E_FACTBEND`) |
| `karsitlik` | 6. sınıf (**yeni**) | **kutup1**, **kutup2** | L4 | kutuplar iki karşıt kavram/görüntü; bağlantı ifadesi (ama, fakat…) kutup olamaz (`E_OPPOSE`) |
| `deyim` | bileşen a "deyim" | `idiom` (yalnız Deyim Kesesi'nden), `meaning` (Kesedeki anlamın aynısı) | L5 | kalıp bozulmaz (`E_FORM`); anlamı iletiye uymayan deyim `E_MISUSE` |
| `mecaz` | bileşen a "mecaz" | **word** (bir sözcük ya da iki sözcüklük öbek), `gercek`, `mecaz` | L5 | sözcük metinde mecaz anlamıyla kullanılır; gerçek ve mecaz anlam ≥2 sözcükle yazılır |

**Atasözü** bileşen a listesinde vardır ama varsayılan olarak **kullanılmaz** (§2.2, §8.2): atasözünü konuşmada seçip kullanmak 05 Bilgelik Hazinesi'nin çekirdek döngüsüdür ve defter bu oyuna yasaklar ("atasözü seçip sözlü kullanma (G06-03-05)").

**Açık ifade kartı (oyun içi kısa bilgi kartının tek kaynağı; özgün sözlerle, s. 50, 55, 117):** Bir ileti iki biçimde verilebilir: **açık** söylediğinde iletiyi doğrudan, harfi harfine söylersin ("Robot çok hızlı."); **örtük** söylediğinde iletiyi bir benzetme, kişileştirme, konuşturma, abartma, karşıtlık, deyim ya da mecazla verirsin ("Robot rüzgâr gibi."). Örtük söz okura bir resim, bir duygu, bir vurgu katar; ama iletinin **kendisi değişmemelidir**. Hangisini seçeceğine **bağlam** karar verir: kim okuyacak/dinleyecek, nerede, ne amaçla? Yönerge, ölçüm, rapor ve güvenlik bilgisi her zaman açık yazılır; afiş, tanıtım ve duygu anlatımı örtük ifadeye uygundur; bir paragraf ikisini birden taşıyabilir. Örtük bir sözü açık söylerken onun yerine iletinin kendisini yazarsın; deyimi ya da benzetmeyi tekrar etmezsin.

### 2.2 İkincil (sınırlı) kodlar — dördü de kullanılmaz
| Kod | Birincil sahip | Bu oyunda karar |
|---|---|---|
| T.O.6.19 söz sanatlarını okuyup belirleme (s. 42; yalnız 1. tema) | G06-03-02 İki Anlamlı Dünya | **Kullanılmaz.** Metindeki sanatı bulma ve anlatıma katkısını açıklama 02'nin çekirdek döngüsüdür; defter bu oyuna "söz sanatı tanıma okuma döngüsü (G06-03-02)" mekaniğini yasaklar. Burada öğrenci kullanacağı unsuru **seçer** (bileşen a) ve **üretir**; "Bu cümledeki söz sanatı hangisi?" sorusu yoktur (betik reddeder). Kaynak örtük ifadenin türü öğretmen için `source.device` alanında durur, öğrenciye sorulmaz. 1. temada 02'de tanınan sanatlar 5. temada burada kullanılır (L2 atfı). |
| T.O.6.20 söz varlığı çözümlemesi (s. 42; 6. sınıf: gerçek, mecaz, terim) | G06-03-02 | **Kullanılmaz.** Sözcüğün gerçek/mecaz/terim anlamını ayırma 02'nindir. `mecaz` unsuru burada bileşen a'daki "mecaz"dır: öğrenci kendi iletisinde bir sözcüğü mecaz anlamıyla **kullanır**; "hangi sözcük mecaz anlamlı?" sorulmaz. |
| T.K.6.20 konuşmada söz varlığı (s. 50; not: "Atasözü ve deyimlerin yanlış anlamda kullanılmaması") | G06-03-05 Bilgelik Hazinesi | **Kodlanmaz.** Burada deyim her zaman Deyim Kesesi kartındaki anlamıyla **iletiye göre seçilir**; anlamı iletiye uymayan deyim `E_MISUSE`'dur ve T.K.6.21.a/T.Y.6.16.a'nın ("kullanacağı unsuru belirler") ve b'nin ("bağlama uygun") hatasıdır. "Yanlış anlamda kullanılmış deyimi bul, düzelt" döngüsü yoktur (05/03'ün). |
| T.Y.6.15 yazıda söz varlığı (s. 55; aynı not) | G06-03-03 Kelime Eşleştirme | **Kodlanmaz**; gerekçe T.K.6.20 ile aynı. Yazıda sözcük seç-değiştir, eş/yakın/zıt anlamlı sözcük yok. |
Sahibe dört ikincil kaydın defterden çıkarılması önerilir (Kanıt Avcısı'nın T.O.6.8/6.18, Hikâye'nin T.O.6.23 kararıyla aynı gerekçe: o oyunların döngüsüne kayar, ölçülen beceriye bir şey katmaz).

İşlev temelli dil yapıları: 5. temanın DYS kalemleri (DYS.DO.6.6/KY.6.2 ses olayları, DYS.DO.6.7/KY.6.3 zıtlık, DYS.DO.6.10/KY.6.6 eleştiri, DYS.KY.6.8 cümleyi kendi ifadesiyle yeniden kurma; s. 117–118) başka oyunlarındır ve ölçülmez (s. 8). Bu oyunda `dys` etiketi **yoktur** (betik reddeder).

### 2.3 Zenginleştirme (isteğe bağlı; zorunlu kapsam dışı, görev sayısına girmez)
| Kalem | Kaynak | Karar |
|---|---|---|
| "Görsellerden hareketle bilmediği deyim ve atasözlerinin anlamlarını tahmin etmelerini sağlayacak web tabanlı oyunlar geliştirmeleri" | 1. tema **zenginleştirme**, s. 94 | Zorunlu değil; 1. temaya ait ve tahmin (T.O.6.5 ruhu) 01'in alanına yakın. İstenirse ileride ayrı "Deyim Galerisi" yan modu (puansız, ölçülmez); bu planda yok. |
| Öğrencinin yazılı ürün dosyası (" atasözü ve deyim vb." seçkisi) | s. 8 madde 8 | Oyun içi **Söz Defteri**: öğrencinin kendi ürettiği örtük ifadeler cihazda saklanır (yüklenmez, istenince silinir). Ölçülmez. |
| 5. sınıf deyim tanıma ön testi | T.O.5.20 (5. sınıf), defter `outOfScope` "önceki sınıf tekrarı / ön test" | İsteğe bağlı, puansız **ön yoklama** (Kesedeki 8 deyimden kartla eşleştirme); ustalık hedefi değildir, görev sayısına girmez, sonuç yalnız hangi Kese kartlarının ilk açılışta "anlamı göster" ile açılacağını belirler. |
| Atasözünü **yazıda** örtük ileti olarak kullanma | T.Y.6.16.a listesi (s. 55) | Varsayılan yok (§8.2). |

### 2.4 Kapsam dışı (kullanma)
| Kalem | Neden | Kaynak | Eylem |
|---|---|---|---|
| Deyim-anlam eşleştirme, deyim sözlüğü ezberi, "deyimin anlamı nedir?" (katalog/v7 "Deyimi bağlamda açıklayıp cümle kur", "Yeni deyimin anlamını metinden çıkar") | T.O.5.20 (5. sınıf) odağı; defter `outOfScope` | s. 42 | yok; anlam her zaman Kese kartında **verilir**, öğrenci iletiye göre **kullanır** |
| Deyim ile atasözünü ayırma tanım ezberi (katalog "Deyim ile atasözünü ayır") | çıktı değil; defter `outOfScope` | — | yok |
| "Aynı anlamı farklı söz varlığı unsurlarıyla ifade etme": eş/yakın/zıt anlamlı sözcük, ikileme, pekiştirme, kalıp söz | 5. (T.Y.5.14) ve 7.–8. sınıf sütunu; 6. sınıfta yok; eş/zıt kullanımı T.Y.6.15 → 03 | s. 42, 50, 55 | yok |
| Söz sanatını okuduğu metinde bulma, adlandırma, katkısını açıklama | T.O.6.19 → 02; dinlemede T.D.6.16 → 19 | s. 35, 42 | yok (§2.2) |
| Gerçek/mecaz/terim anlam ayırma; yan anlam; çok anlamlılık | T.O.6.20 → 02 | s. 42 | yok |
| Bilinmeyen sözcüğün/deyimin anlamını bağlamdan tahmin | T.O.6.5 → 01 | s. 39 | yok; bilinmeyen ifade çıkmaz, Kese kartı anlamı verir |
| Cümleyi aynı anlamla kendi sözleriyle yeniden kurma (açık → açık) | DYS.KY.6.8 → 06 (ölçülmez) | s. 118, 199 | yok; çözme görevinin kaynağı **her zaman örtük** bir ifadedir |
| Atasözü seçme, doğaçlama konuşma, konuşma kalıpları | T.K.6.1/6.7/6.20 → 05 | s. 45–50 | yok |
| İstiare, teşbih, tezat, mübalağa, teşhis, intak gibi adlar; 6. sınıf listesi dışındaki sanatlar | programda yok | s. 42, 50, 55 | yok |
| Yanlış anlamda kullanılmış sözcük/deyimi metinde bulup düzeltme | T.Y.6.15 → 03, T.K.6.20 → 05 | s. 50, 55 | yok |
| Hikâye/şiir yazma, taslak-gözden geçirme | T.Y.6.5, T.Y.6.1/6.2/6.19 → 20 | s. 52, 56 | ürün tek cümle ya da kısa paragraftır |
| Sunum, görsel destek, beden dili; konuşma planı | T.K.6.9 → 08, T.K.6.18 → 20 | s. 46–49 | Fuar Standı sözü kısa bir iletidir; plan/sunum puanlanmaz |
| Yazım, noktalama, ses, tonlama, akıcılık | 17, 18 | s. 38, 47, 56 | rubrikte yok |
| Bilimsel bilgiyi, ölçümü, sağlık/güvenlik bilgisini örtük yazma; gerçek kişiye örtük ifade | olgu kalkanı, çocuk güvenliği | — | yasak (betik denetler) |
| Gerçek yapay zekâ servisi, açık sohbet, dosya yükleme, kişisel bilgi | çocuk güvenliği (CLAUDE.md kural 5) | — | yok; Harfi kurmacadır, ürünler cihazda kalır |

## 3. Oyun kurgusu
**Deyimler Ülkesi'nin Bilim Fuarı.** Deyimler Ülkesi'nde insanlar sözü renkli kullanır: sevinince "etekleri zil çalar", hızlı olan "rüzgâr gibi"dir, saatler sabah "uyanır". Ülkenin okul bilim fuarına komşu ülkeden misafir bir robot gelir: **Harfi** (yapay zekâlı yardımcı robot; 5. tema "robot teknolojileri, yapay zekâ ve insan", s. 16). Harfi her sözü **harfiyen** anlar: "etekleri zil çaldı" duyunca ekranında eteklerde çalan ziller belirir, "rüzgâr gibi" duyunca robotun yanına bir rüzgâr gülü çizer. Öğrenci fuarın genç **söz mühendisi**dir: Harfi'nin **Söz Devresi**'ni kurar. Bazen bir karakterin örtük sözünü Harfi'ye **açık** anlatır (çözme), bazen bir ekibin düz iletisini fuar afişi, tanıtım kartı ya da stant konuşması için **örtük** ifadeye çevirir (kodlama), bazen de bağlama bakıp açık mı örtük mü yazılacağına karar verir. Rehber: fuar mühendisi **Ilgın Hanım** (model görevlerinde sesli düşünür). **Fuar Hocası** yetişkin danışmandır (öğretmen/ebeveyn rolü; yazıları ve kayıtları o onaylar — gerçekte ebeveyn paneli). Çıraklar: **Harfi** (her şeyi harfiyen okur, açıklarken deyimi tekrar eder, afişe bile düz cümle yazar: `E_LITERAL`, `E_STILLFIG`, `E_FLAT`) ve gösterişçi küçük dron **Kıvılcım** (her cümleye süs serper: yönergeyi bile benzetmeyle yazar, iletiyi kaydırır, anlamı uymayan deyimi seçer, kalıbı bozar, ölçümü abartır: `E_CONTEXT`, `E_DRIFT`, `E_MISUSE`, `E_FORM`, `E_FACTBEND`, `E_OVERLOAD`). Tanı görevlerinde ikisi iki devre getirir, biri hatalıdır; ikisi de kendini düzelten, sevimli karakterlerdir. Kurmaca kişi adları Türkçe ve çeşitlidir; gerçek kişi alıntısı, marka, reklam, satın alma, süre baskısı, zorlayıcı seri, sıralama tablosu, açık sohbet yoktur. Ürünler yalnız cihazda kalır, yüklenmez, harici AI servisine gönderilmez, istenince silinir; takma ad kullanılır.

Döngü (bir devre 4–10 dk):
1. **Fuar kartı gelir** — kısa bir metin açılır (diyalog, buluş defteri sayfası, afiş taslağı, yönerge, haber); kart çekirdek iletiyi ya da bir karakterin örtük sözünü gösterir.
2. **Bağlam Kadranı** (b; L6'dan) — kim okuyacak/dinleyecek, nerede, ne amaçla? Kadran "açık", "örtük" ya da (L8'den) "hem açık hem örtük" konumuna çevrilir ve **gerekçesi** seçilir/yazılır. Yanlış konumda devre ısınır ve Harfi ya da ziyaretçi şaşırır (`E_CONTEXT`).
3. **Harfi'nin Ekranı** (b, çözme) — örtük söz Harfi'nin ekranına harfiyen resim olarak düşer; öğrenci asıl iletiyi açık yazar/söyler. Ekran ancak bütün **korunacak öğeler** (kim, ne, nasıl) cümlede olunca ve örtük parça kalmayınca doğru resme döner.
4. **Modül Rafı** (a, kodlama) — yedi unsur modülünden (benzetme, kişileştirme, konuşturma, abartma, karşıtlık, deyim, mecaz) iletiye ve amaca uyanı seçilir; açılmamış modüller rafta kilitlidir.
5. **Devre Tezgâhı** (a, b) — modülün yuvaları doldurulur (benzetmede benzetilen–benzeyen–ortak yön; kişileştirmede varlık–insana özgü davranış; konuşturmada varlık–söz; abartmada abartı–gerçekte olan; karşıtlıkta iki kutup; deyimde Kese kartı; mecazda sözcük–gerçek anlam–mecaz anlam); yuva boşsa devre kıvılcım çıkarmaz (`E_PARTS`). Sonra ürün cümlesi yazılır.
6. **Deyim Kesesi** (a; L5'ten) — Kesede yalnız doğrulanmış 40 deyim vardır; her kartın arkasında **anlamı yazılıdır** (ezber yok). Öğrenci iletisinin anlamına uyan kartı seçer; anlamı uymayan kart devreye takılınca Harfi'nin ekranı yanlış resmi gösterir (`E_MISUSE`); kalıbı bozulan kart (ör. "etekleri davul çaldı") yuvaya oturmaz (`E_FORM`).
7. **Test Lambası** — ürün devreye takılınca lamba **yalnız öğrenci karar verdikten sonra** yanar: ileti korunmuş mu (korunacak öğeler ürünlerde), unsurun parçaları üründe mi, kip bağlama uyuyor mu.
8. **Buluş Defteri** (L8'den) — kısa paragraf: açık kalması gereken bilgi (ölçüm, adım, kural) açık; dikkat çekecek, duygu verecek yer örtük.
9. **Fuar Standı** (L9'dan; T.K.6.21) — öğrenci iletisini Harfi'ye ya da ziyaretçilere **sesli** söyler; yerel kayıt isteğe bağlıdır (yalnız cihazda; mikrofon yoksa "sesli söyle, yetişkin dinlesin").
10. **Söz Defteri** — rubrikle işaretlenen ve Fuar Hocası'nın onayladığı ürün deftere girer (yalnız görsel ödül; puan tablosu yok).

**Neden dokuz bitmiş oyunun kopyası değil:** Radyo'da ipucu **ses**le gelir, kanıt **pin**dir; Mesaj'da bağlantı ifadesi **çipi değiştirilip** anlam farkı gözlenir; Olay Zinciri'nde cevap **vagonlar arası** nedensel bağdır; Hikâye'de cevap **fenerle konak odaları arasında rota**dır; İki Anlamlı Dünya'da **okunan** metindeki sanat bulunur, **kuklalar** oynar, katkı **terazide** betimlenir, sanatsız "Sade Perde"yi oyun yazar; Kelime Dedektifi'nde cevap bilinmeyen sözcüğün **eşkâli**dir; Yazarlar Kulübü'nde cevap metnin **kalıbı**dır; Gizli Mesaj'da cevap **şişe**dir; Kanıt Avcısı'nda cevap **kazı**dır (ölçüt, buluntu, yargı). Burada cevabın parçası **devredir**: hangi bağlamda hangi kipin seçildiği, hangi unsur modülünün hangi yuvalarla kurulduğu, hangi öğelerin iletide korunduğu ve öğrencinin **kendi ürettiği** açık ya da örtük cümle. Öğrenci okuduğu metindeki sanatı bulmaz, katkı kartı seçmez, sözcüğün anlam türünü ayırmaz, bilinmeyen sözcük tahmin etmez, yargıya varmaz, ses dinleyerek karar vermez. `radyo`, `pin`, `frekans`, `çip`, `mercek`, `vagon`, `kanca`, `fener`, `konak`, `kukla`, `yaka`, `terazi`, `perde`, `eşkâl`, `söküm`, `dizgi`, `mühür`, `şişe`, `şamandıra`, `elek`, `kazı`, `cetvel`, `tepsi`, `levha` araçları burada yoktur.

### Oyun araçları (HTML, dokunmatik, Android tablet SM-X810)
Bütün hedefler ≥48 CSS px; her sürüklemeye dokun-seç alternatifi (önce modüle/parçaya, sonra yuvaya dokun); yatay öncelik (2800×1752 doğal çözünürlük; 120 Hz zorunlu değil); metin solda (her zaman görünür, kaydırılabilir), devre tezgâhı sağda; yazma ekran klavyesi ya da S Pen ile (el yazısı tanıma zorunlu değil); ses kaydı yalnız cihazda, isteğe bağlı; ses ve müzik ayrı kapatılır, altyazı her zaman açık; animasyonlar atlanabilir (≤4 sn), hareket azaltma tercihine uyar; süre sayacı yok; çevrimdışı.

| Araç (`mechanic`) | Ne yapar | Ana bileşen | Açılış |
|---|---|---|---:|
| `harfi_ekrani` | **Harfi'nin Ekranı.** Örtük söz harfiyen resme düşer; öğrenci iletiyi açık yazar/söyler. Cevap `source` + açık `output` + `keep`. | Y16.b, K21.b | L1 |
| `modul_rafi` | **Modül Rafı.** İletiye ve amaca uyan unsuru seç; "Unsur" adımı. Cevap `devices`. | Y16.a, K21.a | L2 |
| `devre_tezgahi` | **Devre Tezgâhı.** Unsurun yuvalarını doldur, örtük cümleyi kur. Cevap `devices` + örtük `output`. | Y16.a–b | L2 |
| `deyim_kesesi` | **Deyim Kesesi.** Anlamı kartın arkasında yazılı 40 deyimden iletiye uyanı seç ve kalıbını bozmadan kullan. | Y16.a | L5 |
| `baglam_kadrani` | **Bağlam Kadranı.** Kitle/ortam/amaçtan açık-örtük kararı + gerekçe; "Bağlam" adımı. | Y16.b, K21.b | L6 |
| `bulus_defteri` | **Buluş Defteri.** Açık bilgi + örtük ifade içeren kısa paragraf (s. 116 "paragraf yazma"); rubrik + yetişkin onayı. | Y16.a–b | L8 |
| `fuar_standi` | **Fuar Standı.** Sözlü ürün: Harfi'ye açık anlatma ya da ziyaretçiye örtük söyleme; yerel kayıt; rubrik + yetişkin onayı. | K21.a–b | L9 |
| `sinav_sayfasi` | **Sınav sayfası** (yalnız L14): oyun dekoru, devre, çırak yok. | hepsi | L14 |

### Etkileşim özelliği: devre (`circuitCue` + `interaction.circuit`)
Radyo'daki `audioCue`, Mesaj'daki `swapCue`, Olay Zinciri'ndeki `chainCue`, Hikâye'deki `routeCue`, İki Anlamlı Dünya'daki `stageCue`, Kelime Dedektifi'ndeki `sketchCue`, Yazarlar Kulübü'ndeki `frameCue`, Gizli Mesaj'daki `bottleCue`, Kanıt Avcısı'ndaki `digCue` karşılığı:
- Her görevde `circuitCue` (dolu metin) zorunludur: cevabın neden kâğıt testinde değil **devrede** bulunduğunu söyler (Harfi'nin ekranında hangi harfiyen resim belirir, hangi yuva boş kalınca devre kıvılcım çıkarmaz, kadran yanlış konumda neden ısınır, lamba neden yanar; yanlışta ne olur).
- **Sınav dışındaki her görevde** etkileşim bir `circuit` bloğu taşır ve bu blok **cevabın parçasıdır** (`validate.py` zorunlu tutar; görevde tek blok). Sınav (L14) sade ekrandır: `circuit` yasaktır.
- Devredeki her özellik bir bileşeni ölçer: `context` + `output` + `keep` → .b; `devices` → .a; `source` → .b (çözme).

### Rastgele denemeyle ustalık yok
- Cevap = **karar + unsur + ürün**; hepsi doğru olmadan görev "tamam" sayılmaz. Doğru unsur seçip parçasını eksik bırakmak (`E_PARTS`), doğru açık kip + iletiyi kaybetmek (`E_KERNEL`), doğru bağlam kararı + düz ürün (`E_FLAT`) ustalık vermez.
- **İleti korunur ve denetlenir:** her devrede `keep` (çekirdek iletinin korunacak öğeleri: kim/ne/hangi özellik) vardır; ürün hepsini içermek zorundadır (betik denetler). Açık üründe örtük parça kalamaz (benzeyen, insana özgü davranış, söz, abartı, mecaz sözcük, Kesedeki herhangi bir deyim; `E_STILLFIG`). Örtük üründe unsurun bütün metin parçaları birebir bulunur ve çekirdek ileti aynen tekrarlanmaz.
- **"Hep örtük" ya da "hep açık" stratejisi işe yaramaz:** bağlam seçen öğretim seviyelerinde (L6, L11) ve her vakada en az bir açık-gerekli ve bir örtük-uygun bağlam bulunur (betik denetler); yönerge, rapor, ölçüm kaydı, güvenlik notu ve Harfi'ye yazılan her şey **her zaman açık**tır.
- **Bağlam kararı gerekçeyle verilir:** "Bağlam" seçenekleri bir kararla ("Açık…", "Örtük…", "Hem açık hem örtük…") başlar ve gerekçe taşır; doğru karar + yanlış gerekçe ayrı bir çeldiricidir.
- **Deyim anlamı tahmin edilmez, kullanılır:** Kese kartı anlamı verir; doğru kart + bozuk kalıp (`E_FORM`) ya da düzgün kalıp + iletiye uymayan anlam (`E_MISUSE`) ustalık vermez.
- Seçim adımlarında en az 3 seçenek ("Bağlam", "Unsur"); taze aşamalarda "Unsur" adımı `yazma`, `kayit` ya da ≥4 seçenekli `secim`tir. Her yanlış seçeneğin kendi `error` kodu ve kendine özgü `why` açıklaması vardır; iki seçeneğin `why`'ı aynı olamaz; "hepsi/hiçbiri/her ikisi" seçeneği yoktur; normalleştirilmiş metni aynı iki seçenek olamaz.
- Bağımsız, transfer ve vakada en az bir adım **açık uçludur** (`yazma` ya da `kayit`).
- Yardım azalır: cümle başlangıçları (`starters`) yalnız `model`, `guided`, `guided_faded`, `diagnostic`, `repair` görevlerinde; Kese kartlarının anlamı ve açık ifade kartı bilgi kaynağıdır (yardım değildir), her aşamada açılabilir.
- **Tekrar yok:** bağımsız, transfer, vaka ve sınav görevlerinin metni ve metin **konusu** (`topic`) başka hiçbir görevde kullanılmaz; taze metnin başlığı başka bir metninkine **sözcük kökü örtüşmesiyle ≥0,6** benzeyemez ve başka metinle ≥2 ortak beşli sözcük dizisi paylaşamaz. **Bölümler arası** (A/B/C) metin parçası (ortak beşli sözcük dizisi), aynı ya da benzer konu (köklerde ≥0,6) ve neredeyse aynı başlık (köklerde ≥0,6) **her aşamada** reddedilir; yalnız aynı bölüm içinde öğretim aşamaları (`model`, `guided`, `guided_faded`, `diagnostic`, `repair`) bilerek aynı metni/konuyu paylaşabilir. Aynı metin başka kimlikle kopyalanamaz (parmak izi, ilk cümle); aynı soru metni iki görevde olamaz.
- Yanlışta aynı seçenek tekrar seçtirilmez; önce hatanın nedeni (`feedback`) gösterilir, sonra aynı beceriden **farklı metinle** mini görev gelir. Ön yoklama/ustalık ile seviye atlanabilir; bütün görevler zorunlu değildir; oturum 5–15 dk.
- Seviye ustalığı: bağımsız görev + farklı metindeki ikinci görev (transfer ya da vaka), yardımsız ve doğru.
- **Ürünler otomatik puanlanmaz:** öğrenci rubriği işaretler, **yetişkin (öğretmen/ebeveyn) onaylar**; eşdeğer doğru cevaplar kabul edilir; `answer` ve `output` örnek doğru cevaptır.

### Olgu kalkanı ve doğru anlam kuralı
- **Gerçek bilgi = açık ifade:** `fiction: false` metinde (gerçek bilim bilgisi, gerçek buluş) ürün her zaman açıktır; ölçüm, sayı, bilimsel süreç, sağlık/güvenlik bilgisi hiçbir zaman örtük yazılmaz ya da abartılmaz (betik: örtük üründe rakam/ölçü birimi, sağlık/güvenlik sözcüğü, gerçek kişi adı reddedilir). Bu kural aynı zamanda öğretilen 6. sınıf ilkesidir ("bağlama uygun", s. 50, 55).
- `fiction: false` metinde `facts` boş olamaz; 3+ basamaklı her sayı/yıl bir `facts.claim` içinde doğrulanır; gerçek olgu ancak kesin ve yaygın biliniyorsa yazılır. Gerçek kişiye tırnaklı söz yakıştırılamaz; gerçek kişi örtük ifadenin (abartma, benzetme…) konusu olamaz. 5. temada Türk bilim insanları/teknolojinin gelişimi yalnız açık bilgi parçalarında, doğrulanmış olarak geçer.
- **Benzetme bilimsel yanılgı üretmez:** bilimsel bir kavram (atom, elektrik, ışık…) benzetmenin benzetileni olmaz; benzetmeler kurmaca robotlar, buluşlar, duygular ve fuar olayları üzerinedir (yazar denetimi; öğretmen kontrolü).
- **Deyim anlamları doğrudur:** yalnız §3 Deyim Kesesi'ndeki 40 deyim kullanılır; anlam alanı Kesedekinin aynısı olmak zorundadır (betik denetler); Kese anlamları yaygın kullanımla karşılaştırılarak özgün sözlerle yazıldı, sözlük maddesi kopyalanmadı; **öğretmen incelemesi zorunludur** (§8.4). Kesede olmayan deyim kullanılamaz; yeni deyim ancak SPEC + `validate.py` birlikte güncellenerek eklenir.
- Mecaz unsurunun gerçek ve mecaz anlamı yaygın kullanıma uygun olmalıdır (yazar denetimi; öğretmen kontrolü).

**Deyim Kesesi** (40 deyim; anlamlar özgün; `validate.py` `IDIOMS` ile birebir). Her kartın **canlanma tarifi** `kese.json` → `animate[deyim] = {literal, real}`: `literal` Harfi Gözlüğü açıkken sözün harfiyen canlanışı (komik, güvenli, şiddet yok), `real` gözlük kapanınca görünen gerçek durum (deyimi tekrar etmez); tek satır, 6–25 sözcük. `validate.py` 40 deyimin hepsini, fazlasız denetler; `build.py` tarifleri anlamla birlikte `tasks.json` → `kese` alanına yazar.
| Deyim | Kesedeki anlam |
|---|---|
| ağzı kulaklarına varmak | çok sevinip geniş geniş gülümsemek |
| etekleri zil çalmak | çok sevindiği için yerinde duramamak (eski ve seyrek kullanımda: çok telaşlanmak) |
| dört gözle beklemek | bir şeyi büyük bir istekle beklemek |
| içi içine sığmamak | heyecandan ya da sabırsızlıktan rahat duramamak |
| dili tutulmak | şaşkınlıktan ya da heyecandan konuşamaz olmak |
| ağzı açık kalmak | çok şaşırıp hayran kalmak |
| kulak vermek | söylenene dikkatini vermek |
| kulak kesilmek | bütün dikkatini toplayıp söyleneni izlemek |
| kulak asmamak | söyleneni önemsememek, dikkate almamak |
| göz atmak | bir şeye kısaca, hızlıca bakmak |
| göz kulak olmak | birini ya da bir şeyi gözetip korumak |
| gözünü dört açmak | çok dikkatli olmak, her şeyi gözden geçirmek |
| el ele vermek | bir işi birlikte, yardımlaşarak yapmak |
| baş başa vermek | bir konuyu birlikte düşünüp konuşmak |
| kolları sıvamak | bir işe başlamak için hazırlanıp işe girişmek |
| ter dökmek | bir iş için çok emek harcamak |
| kafa yormak | bir konu üzerinde uzun uzun düşünmek |
| ipe un sermek | istemediği bir işi yapmamak için bahaneler bulmak |
| yerinde saymak | hiç ilerleme gösterememek |
| eli kulağında olmak | olmasına çok az kalmış olmak |
| gözden düşmek | eskiden gördüğü ilgiyi ve değeri yitirmek |
| göze girmek | birinin beğenisini ve güvenini kazanmak |
| pabucu dama atılmak | yeni çıkan bir şey yüzünden eski önemini yitirmek |
| kılı kırk yarmak | en küçük ayrıntıya kadar titiz davranmak |
| burnu havada olmak | kendini başkalarından üstün görmek |
| diken üstünde olmak | kaygıyla bekleyip rahat edememek |
| sabrı taşmak | artık dayanamaz duruma gelmek |
| kafası çalışmak | akıllı olmak, bir şeyi çabuk kavramak |
| gözünde büyütmek | bir şeyi olduğundan daha zor ya da önemli sanmak |
| ayak uydurmak | bir duruma ya da topluluğa uyum sağlamak |
| işin içinden çıkmak | zor bir işi sonuçlandırmak, sorunu çözmek |
| kendini dev aynasında görmek | kendini olduğundan çok daha büyük ve önemli sanmak |
| dut yemiş bülbüle dönmek | üzüntü, korku, şaşkınlık ya da utanç yüzünden birden susup hiç konuşmaz olmak |
| ağzından kaçırmak | söylememesi gereken bir şeyi istemeden söylemek |
| hevesi kırılmak | bir işe olan isteği azalmak |
| bir çırpıda | hiç duraksamadan, çabucak |
| çığır açmak | bir alanda yeni bir yol, yeni bir dönem başlatmak |
| iz bırakmak | unutulmayacak bir etki yapmak |
| ayakları yere basmak | gerçekçi düşünmek, hayallere kapılmamak |
| havadan sudan konuşmak | önemsiz, gelişigüzel konulardan söz etmek |

Seçim ölçütü: 6. sınıf okurunun karşılaşabileceği, korku/şiddet/ateş/kesici alet/sağlık imgesi taşımayan, anlamı tartışmasız ve tek, yaygın deyimler. Bilerek dışarıda bırakılanlar: anlamı ikiye ayrılan ("göz yummak", "el atmak", "gözüne kestirmek"), sağlık/ateş/kesici imgeli ("hapı yutmak", "ağzını bıçak açmamak", "pire için yorgan yakmak", "ateş pahası") ve kaba ya da alaycı deyimler.

### Yazmaya ve konuşmaya özgülük (Radyo Dedektifi'nin ve İki Anlamlı Dünya'nın ikizlerinden fark)
| Kod | İkiz | Burada üretime özgü olan |
|---|---|---|
| T.Y.6.16, T.K.6.21 | T.O.6.19 (02, okuyup belirleme, 1. tema), T.D.6.16 (19, dinleyip belirleme, 2. tema) | öğrenci sanatı **bulmaz**, kullanacağı unsuru **seçer** ve **kendi cümlesini** kurar; katkı kartı yok; ses kanıtı (tonlama, duraklama) yok; sözlü ürün yalnız T.K.6.21'de |
`validate.py`, öğrenciye görünen metinde dinleme araçlarını (radyo, frekans, spiker, anons, pin, geri sar, podcast) reddeder ("kulak vermek", "kulak kesilmek" deyimleri ve "Harfi dinliyor" serbesttir); "ses kaydı/kaydet/mikrofon" yalnız T.K.6.21 görevlerinde serbesttir.

### Aşama düzeni (Kademeli Sorumluluk Devri)
**Tam seviye (6 görev, sıra sabit):** `model` (Ilgın Hanım devreyi kurar, sesli düşünür; öğrenci bir kritik adımı yapar: kadranı çevirir, bir yuvayı doldurur ya da açık cümleyi seçer) → `guided` (adımlar adlı, başlangıçlar açık) → `guided_faded` (ipucu yalnız istenirse; ürün yazılır) → `diagnostic` (Harfi ve Kıvılcım iki devre getirir, biri hatalı; öğrenci hatalı kararı/modülü/yuvayı/ürünü ve nedenini bulur, düzeltir) → `independent` (daha önce kullanılmamış metin ve konu, yardım yok; ürün yazılır/söylenir) → `transfer` (başka bağlam ve ortam: diyalog → afiş, buluş defteri → davetiye, afiş → stant konuşması; yardım yok). Tam seviye, kodunun **açılmış** bütün bileşenlerini kapsar; seviyenin **odağı** farklıdır (§5).

**Birleşik seviye (L11; 6 görev):** bu oyunun iki kodunu birleştirir (başka oyunun kodu yok): aynı ileti için yazılı ürün ve sözlü ürün, farklı bağlamlarda; her kod için ≥1 `model`/`guided` ve ≥1 `independent`/`transfer`.

**Oyunlar arası atıf (yalnız defterde o becerinin sahibi olan oyuna, sabit cümleyle; seviyenin ilk görevinde; betik birebir arar):** L2 → İki Anlamlı Dünya: "Söz sanatlarını okuduğun metinde bulmayı İki Anlamlı Dünya'da çalışırsın; burada onları kendi yazında kullanırsın." · L5 → Bilgelik Hazinesi: "Atasözlerini konuşmanda kullanmayı Bilgelik Hazinesi'nde çalışırsın; burada deyimleri kendi yazında kullanırsın." Başka oyun adı öğrenci metninde geçemez; bu iki cümle dışındaki "atasözü" sözcüğü kapsam dışıdır (betik reddeder).

**VAKA seviyeleri (5 görev):** hepsi `case`, hepsi yeni metin ve yeni konu, yardım yok; seviyenin vaka kodlarını karıştırır; ≥1 `yazma`, L12'de ≥1 `kayit`; her vakada en az bir açık-gerekli ve bir örtük-uygun bağlam.

**Onarım (L13, 6 görev, `repair`):** en sık hatalara hedefli (harfiyen okuma, açıklarken deyimi tekrar, iletiyi kaybetme, eksik yuva, düz ürün, insanı kişileştirme, konuşturmasız konuşturma, ölçümü abartma, bağlaçtan karşıtlık, anlamı uymayan deyim, bozuk kalıp, yönergede süs, paragrafta açık bilgiyi örtüğe gömme); iki kodun ikisi; yardım yalnız istenirse.

**Sınav (L14, 10 görev, `exam`):** oyun dekorundan arınmış sade ekran (devre, robot, çırak yok; metin numaralı cümlelerle); yardım yok; biçimler: cümle yazma ve paragraf yazma (s. 116), çoktan seçmeli (tek savunulabilir cevap; aşağıda), eşleştirme/sıralama, sözlü kayıt; dört bileşen; ≥1 yazılı "Açık İfade", ≥1 yazılı "Örtük İfade", ≥1 "Paragraf", ≥1 sözlü kayıt; ≥4 farklı etkileşim türü.

**Sınavda tek savunulabilir cevap (yapısal denetim):** sınavdaki her "Açık İfade", "Örtük İfade" ve "Bağlam" seçimi bir `answerCheck` taşır ve betik şunları denetler: (1) "Açık İfade": doğru seçenek bütün `keep` öğelerini içerir ve hiçbir örtük parça (`figurative`) ya da Kese deyimi içermez; **her çeldirici** ya bir `keep` öğesini kaybeder ya da örtük parça taşır — aksi hâlde "ikinci savunulabilir cevap" hatası; (2) "Örtük İfade": doğru seçenek `answerCheck.device` unsurunu bütün parçalarıyla kurar; hiçbir çeldirici aynı unsuru (ölçü bükmeden) kuramaz; yapısal olarak ayırt edilemeyen `E_DRIFT` çeldiricisi sınavda yasaktır; (3) "Bağlam": seçeneklerin kararları birbirinden farklıdır ve doğru karar `answerCheck.need`'dir. Ayrıca her seçim tam 1 doğru, ≥3 seçenek, aynı/yakın-aynı seçenek yok, "hepsi/hiçbiri" yok, olumsuz soru kökü uyarı verir, sınav soruları birbirine köklerde ≥0,8 benzeyemez.

## 4. Diğer Türkçe oyunlarıyla çakışma kontrolü
Defterdeki birincil sahiplik bağlayıcıdır. Deyimler Ülkesi T.K.6.21 ve T.Y.6.16'nın **tek** birincil sahibidir (05 defterde T.K.6.21'i ikincil tutar). Dokuz bitmiş şartnamenin hepsi "örtük↔açık dönüştürme"yi bu oyuna bırakmıştır (Mesaj §4, Olay Zinciri §4, Hikâye §4, İki Anlamlı Dünya §2.3/§4, Kelime Dedektifi §4, Yazarlar Kulübü §4, Gizli Mesaj §4, Kanıt Avcısı §4 yasak listeleri; Radyo §4 "deyim/atasözü/eş-zıt alıştırması yapılmaz").

| Oyun | Onun birincil alanı | Bu oyunla temas | Karar |
|---|---|---|---|
| 01 Kelime Dedektifi | T.O.6.5 bağlamdan bilinmeyen sözcük | "bilinmeyen deyim" | 01 §4: "Deyim hedef olamaz; s. 94'teki deyim/atasözü tahmin oyunu 04/05'in." — burada da tahmin yok: Kese kartı anlamı **verir**; s. 94 tahmin oyunu yalnız zenginleştirme (§2.3). Eşkâl, tanık turu, sözlük arşivi yok. |
| 02 İki Anlamlı Dünya | T.O.6.19, T.O.6.20 | söz sanatları, mecaz | 02 §4: "Burada yalnız okuyup çözümleme … öğrenci açık mesajı örtüğe ya da örtüğü açığa çevirmez … 04 sanatları kullanmadan önce burada (1. tema) tanınır; 04 buna atıf yapabilir." — simetrik: burada yalnız **kullanma** ve **açık ifade etme**; sanat bulma, katkı kartı, gerçek/mecaz/terim ayırma, kukla, sahne, terazi, Sade/Çift Perde yok; tanımlar 02 ile aynı; T.O.6.19/6.20 kodlanmaz (§2.2). L2 ilk görevi 02'ye atıf yapar. |
| 03 Kelime Eşleştirme | T.Y.6.15 yazıda söz varlığı | sözcük seçimi, "yanlış anlamda" | Yazıda sözcük seç-değiştir, eş/yakın/zıt anlamlı sözcük, Türkçe karşılık, yanlış kullanılmış sözcüğü düzeltme yok; `mecaz` unsuru yalnız iletiyi örtük vermek için, gerçek-mecaz anlamıyla birlikte. Rubrik "sözcük seçimi" ölçmez. |
| 05 Bilgelik Hazinesi | T.K.6.1, T.K.6.7, T.K.6.20 (ikincil T.K.6.21) | sözlü örtük ileti, atasözü | Atasözü kartı, atasözü seçme, doğaçlama, açılış-kapanış kalıpları yok; Fuar Standı sözü kısa ve hazırlıklı, rubrik söz sırası/kalıp ölçmez. 05 T.K.6.21'i ikincil olarak yalnız atasözüyle kullanmalı (05 şartnamesine not). L5 ilk görevi 05'e atıf yapar. |
| 06 Mesaj Dedektifi | T.O.6.6, T.K.6.22, T.Y.6.17, DYS.KY.6.3/6.4/6.8 | "açık mesaj", "kendi sözleriyle yeniden kur" | 06 §4: "Yalnız açık (doğrudan yazılı) mesaj; deyim/örtük ifade yok." — simetrik: burada çözme görevinin kaynağı **her zaman örtük** bir ifadedir; açık → açık yeniden kurma (DYS.KY.6.8), bağlantı ifadesi çipi, kesin/olası sürüm yok. |
| 07 Olay Zinciri | T.O.6.8, T.O.6.13 | "örtük anlam" | 07 §4: "Örtük ifade üretimi/deyim çevirisi yok; burada örtük olan olaylar arası ilişkidir." — simetrik: burada örtük olan **ifadedir**, olaylar arası neden-sonuç sorulmaz; vagon/kanca yok. |
| 08 Görev Planlayıcısı | T.O.6.24, T.K.6.2/6.3/6.5/6.9/6.23 | fuar standında konuşma | Görev planı, alternatif çözüm, görsel destekli sunum, beden dili, prova yok; stant sözü 1–3 cümlelik iletidir. |
| 09 Gizli Mesaj | T.O.6.15/6.16/6.21, T.Y.6.10 | "gizli mesaj" adı | 09 §4: "Öz cümlesi açık ve sadedir; örtük ifade, deyim yok." — burada özet, anahtar kelime, bölüm, şişe/şamandıra/elek yok; açık ifade bir **örtük sözün** açılmasıdır, metnin özü değil. |
| 10 Hikâye Dedektifi | T.O.6.1/6.3/6.4/6.9/6.25, T.K.6.10, T.Y.6.6 | "örtük anlam" | 10 §4: "Örtük ifade üretimi/deyim yok; örtük olan metnin bütününün anlamıdır." — burada metnin ana fikri/ana duygusu/konusu çıkarılmaz; fener, konak, tahmin kapısı, strateji seçimi yok. |
| 11 Kanıt Avcısı | T.O.6.22/6.23, T.K.6.16, T.Y.6.11/6.12/6.13 | eleştiri dili | 11 §4: "Örtük ifade, deyim yok; eleştiri açık ve yapıcıdır." — burada değerlendirme ölçütü, olumlu/olumsuz yargı, çürütme, kazı yok. |
| 12 Yazarlar Kulübü | T.O.6.14/6.17/6.18, T.K.6.19, T.Y.6.3/6.14 | benzetme | 12 §2.3: benzetme orada yalnız **düşünceyi geliştirme yolu** (bilgilendirici metinde kavramı açıklama); burada **söz sanatı** olarak örtük ileti; yol adlandırma, metin kalıbı, söküm/dizgi yok; "düşünceyi geliştirme" adı geçmez (betik reddeder). 12'nin 3. teması ile bu oyunun 5. teması ayrıdır. |
| 13 Sözcük Şehri | T.O.6.7, T.Y.6.4 | afiş | Afişin görsel/simge çözümlemesi, çoklu ortam ögesi yok; afiş yalnız bir yazı ortamıdır (`medium`). Harita/kroki yok. |
| 14 Karakter Tasarımcısı | T.O.6.10/6.12, T.K.6.11, T.Y.6.7/6.9 | karakter, kişileştirme | Karakter karşılaştırma tablosu, bakış açısıyla yeniden yazma yok; kişileştirme bir **insan dışı varlığa** insana özgü özellik vermektir, karakter betimleme değildir. |
| 15 Kim Kimdir? | T.O.6.11, T.K.6.12, T.Y.6.8 | modül türleri | Unsur modülleri seçilir ama **gruplanmaz/adlandırılmaz**; ölçüte göre sınıflama yok. |
| 16 Kelime Fabrikası | DYS kök-ek, ses olayları | deyim kalıbının çekimi | Ek çözümlemesi yok; deyimin çekimli biçimi yalnız kalıbın korunup korunmadığıyla (`E_FORM`) denetlenir. |
| 17 Editör Masal | T.Y.6.18 yazım | yazılı ürün | Rubrik yazım ölçmez. |
| 18 Noktalama Polisi | T.Y.6.18 noktalama, T.O.6.2, T.K.6.8 | konuşturmada tırnak; sözlü ürün | Tırnak yalnız konuşturmanın sözünü gösterir (betik varlığını arar, kuralını puanlamaz); rubrik noktalama, ses, tonlama, akıcılık ölçmez. |
| 19 Radyo Dedektifi | bütün T.D (T.D.6.16 dinlemede söz sanatı), T.K.6.4/6.13/6.14/6.15/6.17/6.24 | söz sanatları, konuşma | Defter 19 yasakları: "deyim/atasözü anlam eşleştirme" — burada da yok. Ses kanıtı, pin, frekans yok; dinleyip sanat belirleme yok; sözlü ürün yalnız T.K.6.21. |
| 20 Hikâye Stüdyosu | T.Y.6.1/6.2/6.5/6.19, T.K.6.6/6.18 | yazma, örtük ifadeli hikâye | Hikâye/şiir yazma, taslak-gözden geçirme, yaratıcı yazma yok; ürün tek cümle ya da kısa paragraftır. |

**Yasak mekanikler (bu oyunda kullanılmaz):** söz sanatını okuduğu/dinlediği metinde bulma ve adlandırma, katkı kartı, gerçek/mecaz/terim anlam ayırma, yaka/ada gönderme, kukla, sahne, etki terazisi, Sade/Çift Perde (02, defter "söz sanatı tanıma okuma döngüsü"); atasözü kartı, atasözü seçip sözlü kullanma, doğaçlama (05, defter); yazıda sözcük seç-değiştir, eş/yakın/zıt anlam eşleştirme, yanlış kullanılmış sözcüğü düzeltme (03, defter "eş-zıt değiştirme"); deyim-anlam eşleştirme/ezber, "deyimin anlamı nedir?" (5. sınıf; defter `outOfScope`); bilinmeyen sözcük/deyim tahmini, eşkâl, tanık turu, sözlük arşivi (01); açık cümleyi kendi sözleriyle yeniden kurma, bağlantı ifadesi çipi değiştir-gör (06); vagon/kanca nedensellik zinciri (07); görev planı, alternatif çözüm, sunum (08); şişe/bayrak/şamandıra/elek, özet, bölüm (09); fener rotası, konak, tahmin kapısı, konu/ana fikir çıkarımı (10); ölçüt cetveli, kazı, kıyas tepsisi, yargı levhası, çürütme (11); düşünceyi geliştirme yolu, kalıp/söküm/dizgi/katkı mührü (12); harita/kroki/simge okuma (13); karakter karşılaştırma tablosu, bakış açısıyla yeniden yazma (14); ölçüte göre gruplama ve adlandırma (15); kök-ek bandı (16); yazım/noktalama düzeltme, akıcılık ölçümü (17, 18); radyo/pin/frekans/ses kanıtı (19); hikâye stüdyosu, yazma süreci (20).

## 5. Seviye listesi (15 seviye, 101 görev: 86 özgün + 15 MEB yuvası)
Bütün seviyeler **5. tema "Bilim ve Teknoloji"**dedir (s. 114–119; konular s. 16: merak, bilim insanları, teknolojinin insan hayatındaki yeri, **robot teknolojileri**, bilimin ve teknolojinin tarihî gelişimi, bilim ve gelecek, **yapay zekâ ve insan**, bilimin diğer disiplinlerle ilişkisi); kodlar başka tema tablosunda yoktur (betik: her metin `theme: 5`). Sıra: önce yazı (s. 116 ölçme önerisi yazmadır), sonra konuşma; önce çözme (örtük → açık, 02'de tanınan sanatlar ve 5. sınıftan bilinen deyimler), sonra kodlama (önce 5. sınıftan tanıdık benzetme/kişileştirme/konuşturma — not: "gerek görülmesi hâlinde önceki sınıf düzeyinde işlenilen söz sanatları"; sonra 6. sınıfta yeni abartma/karşıtlık; sonra deyim/mecaz), sonra bağlam kararı, sonra paragraf.

**Açılışlar** (betik denetler; özellikler, unsur türleri, bileşenler, araçlar, hata kodları ve tuzaklar dahil): çözme (`source`), T.Y.6.16.b, `harfi_ekrani` L1; benzetme kodlaması, T.Y.6.16.a, `modul_rafi`, `devre_tezgahi` L2; kişileştirme, konuşturma L3; abartma, karşıtlık L4; deyim, mecaz, `deyim_kesesi` L5; "Bağlam" adımı, `baglam_kadrani` L6; "hem açık hem örtük" (`ikisi`), karma ürün, "Paragraf", `bulus_defteri` L8; sözlü kayıt, T.K.6.21.b, `fuar_standi` L9; T.K.6.21.a L10. **Bileşen kapsama kuralı:** bir tam seviye, kodunun yalnız o seviyede ya da önce **açılmış** bileşenlerini kapsamak zorundadır (L1 yalnız T.Y.6.16.b; L9 yalnız T.K.6.21.b).

| L | Seviye | Kodlar (bileşen; odak) | Tür | Görev |
|---:|---|---|---|---:|
| 1 | Harfi'nin Ekranı: Örtük İletiyi Açık Söyle | T.Y.6.16 (b; örtük → açık, yazılı) | tam | 6 |
| 2 | Benzetme Modülü: İki Şeyi Ortak Yönle Bağla | T.Y.6.16 (a, b; benzetme) | tam | 6 |
| 3 | Canlanan Makineler: Kişileştirme ve Konuşturma | T.Y.6.16 (a, b) | tam | 6 |
| 4 | Abartma ve Karşıtlık Modülleri | T.Y.6.16 (a, b; 6. sınıfta yeni sanatlar) | tam | 6 |
| 5 | Deyim Kesesi ve Mecaz Modülü | T.Y.6.16 (a, b; diğer örtük ileti unsurları) | tam | 6 |
| 6 | Bağlam Kadranı: Açık mı, Örtük mü? | T.Y.6.16 (a, b; bağlam kararı) | tam | 6 |
| 7 | VAKA 1 — Robot Fuarı Afişleri | T.Y.6.16 | vaka | 5 |
| 8 | Buluş Defteri: Paragrafta Açık ve Örtük | T.Y.6.16 (a, b; paragraf, s. 116) | tam | 6 |
| 9 | Fuar Standı: Harfi'ye Sesli Açıkla | T.K.6.21 (b; örtük → açık, sözlü) | tam | 6 |
| 10 | Fuar Standı: Konuşmanda Örtük İleti | T.K.6.21 (a, b) | tam | 6 |
| 11 | Söz Mühendisliği: Yaz ve Söyle | T.K.6.21, T.Y.6.16 | birleşik | 6 |
| 12 | VAKA 2 — Yapay Zekâ Günü Sunumu | T.K.6.21, T.Y.6.16 | vaka | 5 |
| 13 | Onarım Atölyesi: Harfi ile Kıvılcım'ın Devreleri | iki kod | onarım | 6 |
| 14 | Bağımsız Akademik Sınav | iki kod (4 bileşen) | sınav | 10 |
| 15 | MEB Değerlendirme Yuvaları | kaynak/hak bekliyor | yuva | 15 |

Seviye odakları (betik denetler):
- **L1** ≥5 çözme görevi; ≥3 görevde `E_LITERAL`; kaynak unsurlar ≥3 farklı tür, ≥1 deyim (Kese). Harfi'ye yazılan her şey açıktır.
- **L2** ≥4 benzetme kodlaması, ≥2 görevde `E_PARTS`; ilk görev 02 atfı.
- **L3** ≥2 kişileştirme, ≥2 konuşturma, ≥2 görevde `E_HUMAN`/`E_SPEAK`.
- **L4** ≥2 abartma, ≥2 karşıtlık, ≥1 `E_FACTBEND` (ölçümü abartma), ≥1 `E_OPPOSE`.
- **L5** ≥3 deyim, ≥2 mecaz, ≥2 görevde `E_MISUSE`; ilk görev 05 atfı.
- **L6** ≥2 açık-gerekli ve ≥2 örtük-uygun bağlam; ≥5 "Bağlam" adımı; ≥3 görevde `E_CONTEXT` (yönergeyi süsleme ya da afişi düzleştirme).
- **L8** ≥4 "Paragraf" yazması, ≥4 karma bağlam, ≥2 görevde `E_OVERLOAD`.
- **L9** ≥4 sözlü "Açık İfade" (kayıt); **L10** ≥4 sözlü "Örtük İfade" (kayıt).
- Vakalar: L7 T.Y.6.16; L12 T.K.6.21 + T.Y.6.16, ≥1 kayıt; ikisinde de açık ve örtük bağlam.

Notlar:
- Metin konuları (5. tema): okul bilim fuarı, kendi kendine yürüyen/temizleyen/sulayan kurmaca robotlar, kurmaca buluşlar (yağmur sayacı, güneşli lamba, kitap çeviren kol), robot ile insanın iş birliği, gelecekteki şehir hayali, eski ve yeni teknoloji (eski saatin "pabucu dama atılır"), bilimsel merak, sabırla deneme. Gerçek bilim insanları ve gerçek buluşlar yalnız `fiction: false` bilgi parçalarında, açık ve doğrulanmış olarak geçer; örtük ifadenin konusu olmaz.
- Ortamlar (`medium`): konuşma balonu, afiş, slogan, yönerge, rapor, ölçüm kaydı, güvenlik notu, tanıtım yazısı, buluş defteri, mektup, fuar konuşması, duyuru, sunum notu, haber, günlük, davetiye. Yönerge/rapor/ölçüm kaydı/güvenlik notu → her zaman açık.
- Metin türleri (yalnız etiket): diyalog, hikâye, günlük, mektup, afiş taslağı, buluş defteri, yönerge, bilgi metni, haber, röportaj, duyuru, tanıtım yazısı, blog yazısı, fuar kartı, bilgi kartı (hepsi özgün).
- Toplam **86 özgün görev**; 150'ye zorlanmadı. Kapsam iki çıktı, dört bileşen ve tek temadır; seviyeleri unsur türü, yön (çözme/kodlama), bağlam kararı, ürün büyüklüğü (cümle/paragraf) ve kanal (yazı/konuşma) ayırır. Daha ince sürüm: §8.6.

**Görev kimlikleri** (bölümler paralel yazılır):
| Bölüm | Seviyeler | Görev | Metin (materyal) kimlikleri |
|---|---|---|---|
| A | L1–L5 | 001–030 (30) | D001–D099 |
| B | L6–L10 | 031–059 (29) | D100–D199 |
| C | L11–L14 | 060–086 (27) | D200–D299 |
| — | L15 | 087–101 (yazılmaz, yuva) | — |

Seviye → görev aralığı (betik denetler): L1 001–006 · L2 007–012 · L3 013–018 · L4 019–024 · L5 025–030 · L6 031–036 · L7 037–041 · L8 042–047 · L9 048–053 · L10 054–059 · L11 060–065 · L12 066–070 · L13 071–076 · L14 077–086.

## 6. Biçim
Her bölüm dosyası (`part-A.json` vb.):
```json
{ "materials": [ ... ], "tasks": [ ... ] }
```

### Metin (materyal)
```json
{ "id": "D001", "kind": "diyalog|hikâye|günlük|mektup|afiş taslağı|buluş defteri|yönerge|bilgi metni|haber|röportaj|duyuru|tanıtım yazısı|blog yazısı|fuar kartı|bilgi kartı",
  "title": "başlık (cümle 0)", "theme": 5, "author": "kurmaca yazar/kaynak adı",
  "topic": "kendi kendine yürüyen robot", "fiction": true,
  "facts": [ { "claim": "…", "basis": "6. sınıf fen bilimleri düzeyinde yaygın bilgi; yazar denetimi" } ],
  "sentences": [ { "n": 1, "p": 1, "text": "Ece: …" } ] }
```
- 3–16 cümle, 25–240 kelime (hedef 40–200); **afiş taslağı, fuar kartı, bilgi kartı** 2–8 cümle, 8–90 kelime; bilgi kartı yalnız ikinci metin (`material2`). `p` paragraf (1'den, artan).
- **Diyalog/röportaj**: ≥2 konuşma satırı; ilk cümle konuşanı söyler ("Ece: …", "Harfi: …").
- `theme` her zaman 5; `topic` (küçük harf) zorunlu; taze görevlerde konu başka hiçbir görevde yoktur; konu, başlık ve metin parçası iki bölümde birden geçemez (§3).
- **Olgu kalkanı:** §3. Gerçek uygulama, marka, URL, yapay zekâ servisi adı, fiyat/satın alma yok; bilinen edebî/halk metni dizesi ve atasözü reddedilir.
- 6. sınıfa uygun doğal Türkçe; yazım ve noktalama kusursuz; kurmaca Türkçe adlar; korku, şiddet yok.

### Görev
```json
{ "id": "007", "level": 2, "phase": "model|guided|guided_faded|diagnostic|independent|transfer|case|repair|exam",
  "outcomes": ["T.Y.6.16"], "components": ["T.Y.6.16.a", "T.Y.6.16.b"],
  "skill": "Açık bir iletiyi benzetmeyle örtük ifadeye çevirip afişe yazma",
  "material": "D002", "material2": [],
  "circuitCue": "Benzetme modülü tezgâha konur; benzeyen yuvası boş kalırsa devre kıvılcım çıkarmaz…",
  "question": "Öğrenciye görünen görev metni",
  "mechanic": "harfi_ekrani|modul_rafi|devre_tezgahi|deyim_kesesi|baglam_kadrani|bulus_defteri|fuar_standi|sinav_sayfasi",
  "steps": ["öğrencinin sırayla yaptığı oyun içi işlemler"],
  "interaction": { "type": "adimli", "steps": [ … ], "circuit": { … } },
  "solution": "Doğru sonuç ve kısa gerekçe (öğretmen görür; üründe örnek doğru cevap)",
  "evidence": { "sentences": [2], "quote": "metinden birebir kısa parça" },
  "rubric": ["yalnız yazma/kayıt görevlerinde 3–5 ölçüt"],
  "hints": ["1 kural", "2 yöntem", "3 hayalet çözüm"],
  "feedback": { "E_PARTS": "Bu yanlışın nedenini öğrenciye açıklayan cümle" },
  "repair": { "E_PARTS": 2 },
  "help": "full|on_request|none",
  "source": "original" }
```
- `components`: yalnız görevin `outcomes` kodlarının harfleri; bileşen, açılış seviyesinden (§2.1) önce kullanılamaz.
- **Bileşen → zorunlu kanıt ve ürün:** §2.1 tablosu. Ürün adımı devrenin kipine uyar (açık → "Açık İfade", örtük → "Örtük İfade", karma → "Paragraf"); `guided_faded`, `independent`, `transfer`, `case` aşamalarında ürün adımı T.Y.6.16'da `yazma`, T.K.6.21'de `kayit`tır. L6'dan itibaren .b içeren öğretim görevlerinde (model, vaka, onarım, L9 hariç) "Bağlam" adımı zorunludur. Adım sırası: "Bağlam" → "Unsur" → ürün.
- **Rubrik:** `yazma`/`kayit` içeren her görevde 3–5 madde. "Açık İfade" rubriği "ileti", "açık", "bağlam"; "Örtük İfade" rubriği "unsur", "ileti", "bağlam"; "Paragraf" rubriği "açık", "örtük", "ileti", "bağlam" ölçütlerini adıyla içerir. Hiçbir rubrik yazım, noktalama, bağlantı ifadesi, dil yapısı, ses/tonlama, beden dili, yaratıcılık, "süslülük" ölçmez. Otomatik puan iddiası yok; **yetişkin onayı** (ebeveyn paneli) zorunludur.
- **Gizlilik:** `yazma`/`kayit` görevinin `question` metni ürünün "cihazda" kaldığını söyler ("Yazın/kaydın yalnız bu cihazda kalır; istersen silebilirsin."). Kişisel bilgi (ad, okul, adres, kendi anısı, aile) istenmez.
- `evidence` her görevde zorunlu: `sentences` (0 = başlık; `material2` listesinin ilk metni için `100 + n`), `quote` ilgili cümlenin **birebir** alt dizgesi. Çözme görevinde kaynak örtük ifadenin cümlesi `evidence.sentences` içindedir.
- Her yanlış seçeneğin/tuzağın bir `error` kodu, her kodun `feedback` cümlesi ve `repair` seviyesi vardır; `why` ≥4 sözcük.
- **Onarım hiçbir zaman ileri seviyeyi göstermez:** `repair[e]` ≤ görevin seviyesi ve hedef bir **öğretim seviyesidir** (tam, birleşik ya da onarım; vaka/sınav/yuva değil); hatanın öğretildiği seviyeden (varsayılan, aşağıdaki tablo) önceki bir seviye de olamaz. Hata kodu, açıldığı seviyeden önce kullanılamaz; bu yüzden varsayılan onarım her zaman görevin seviyesinde ya da öncesindedir. Varsayılandan farklı onarım seviyesi uyarı verir.
- Yardım: `model`, `guided` → `full`; `guided_faded`, `diagnostic`, `repair` → `on_request`; `independent`, `transfer`, `case`, `exam` → `none`.
- `diagnostic`: Harfi ve Kıvılcım'ın iki devresi `interaction.shown.solutions` (`[{by, steps}]`) içinde; "hatalı karar/modül/yuva/ürün + neden" seçimi `options` ile.
- `dys` alanı yoktur (§2.2).
- Tam/birleşik seviyede en az 3 farklı metin. Yalnız ad/sayı/konu değiştirilmiş kopya görev yok; aynı metindeki görevler farklı iletiyi ya da farklı unsuru sorar.
- Başka oyunların alanları (`audioCue`, `broadcast`, `swapCue`, `functions`, `chainCue`, `relations`, `routeCue`, `meanings`, `strategies`, `ownLog`, `stageCue`, `senses`, `figures`, `sketchCue`, `clueKinds`, `frameCue`, `patterns`, `bottleCue`, `digCue`) ve blokları (`pin`, `mark`, `swap`, `hook`, `link`, `route`, `stage`, `sketch`, `frame`, `bottle`, `dig`) reddedilir.

### Etkileşim (kanonik biçim)
Radyo Dedektifi §6 kanonik biçiminin aynısıdır; ortak blok farklıdır: Radyo'nun `pin`'i … Kanıt Avcısı'nın `dig`'i yerine **`circuit`** (devre — cevabın parçası). Saf devre türü **`devre`**. Sözlü ürün **`kayit`** (yerel; yalnız T.K.6.21, L9'dan). Sınavda seçim düğümleri `answerCheck` taşır.

**Ortak alanlar (her türde, iç içe adımlarda da)**
- `type` ∈ `secim | coklu_secim | devre | siniflama | eslestirme | siralama | yazma | kayit | adimli`.
- `circuit` (sınav dışında zorunlu, sınavda yasak; görevde tek kez — üst düzeyde ya da bir adımda):
  ```json
  { "context": { "audience": "fuar ziyaretçileri", "medium": "afiş", "purpose": "robotun hızını akılda kalıcı anlatmak",
                 "need": "ortuk", "why": "Afiş ziyaretçinin dikkatini çekmeli; ölçüm bilgisi yanında ayrıca açık yazılır." },
    "kernel": "Temizlik robotu koridoru çok hızlı dolaştı.",
    "keep": ["Temizlik robotu", "koridor"],
    "devices": [ { "kind": "benzetme", "benzetilen": "Temizlik robotu", "benzeyen": "rüzgâr", "yon": "çok hızlı hareket etmesi", "edat": "gibi" } ],
    "output": { "text": "Temizlik robotu rüzgâr gibi koridoru dolaştı.", "mode": "ortuk" },
    "starters": ["… gibi …"],
    "play": "Üç yuva dolunca lamba yanar; afişte robotun arkasında rüzgâr çizgileri belirir.",
    "traps": [ { "drop": { "kind": "benzetme", "field": "benzeyen" }, "error": "E_PARTS", "why": "Benzeyen yuvası boş kalırsa benzetme kurulmaz." },
               { "output": "Temizlik robotu koridoru hızlıca dolaştı.", "error": "E_FLAT", "why": "Bu cümle hâlâ düz; afişte örtük ifade istenmişti." } ] }
  ```
  Çözme (örtük → açık) örneği: `"source": { "sentence": 2, "text": "etekleri zil çaldı", "device": { "kind": "deyim", "idiom": "etekleri zil çalmak", "meaning": "çok sevindiği için yerinde duramamak (eski ve seyrek kullanımda: çok telaşlanmak)" } }`, `"output": { "text": "Ece, robot kendi kendine yürüyünce çok sevindi.", "mode": "acik" }`, `"keep": ["Ece", "çok sevin"]`, `devices` yok.
  - `context` `{audience, medium, purpose, need, why}` zorunlu: `medium` listeden (§5 notları); `need` ∈ `acik | ortuk | ikisi` (`ikisi` L8'den); yönerge/rapor/ölçüm kaydı/güvenlik notu ve kitlesi Harfi olan bağlam → `acik`; `purpose` ≥3, `why` ≥5 sözcük.
  - `kernel`: çekirdek ileti, açık, ≥4 sözcük, Kese deyimi içermez. `keep`: ≥1 öğe; her biri `kernel` ve `output.text` içinde (büyük-küçük harf duyarsız alt dizge; ekli biçim kabul: "Ece" ⊂ "Ece'nin").
  - `source` `{sentence, text, device}` (yalnız çözme): `text` metnin bir cümlesinin birebir alt dizgesi; `device` geçerli unsur ve parçaları `text` içinde; her tür L1'den (02'de ve 5. sınıfta tanınmış).
  - `devices` (yalnız örtük/karma ürün; açıkta yasak): ≥1 geçerli unsur; tür açılış seviyesinden önce kullanılamaz; metin parçaları (§2.1 kalın) `output.text` içinde birebir; deyim Kese kalıbıyla eşleşir.
  - `output` `{text (≥4 sözcük), mode ∈ acik | ortuk | karma}`: kip `need` ile eşleşir (`acik`→`acik`, `ortuk`→`ortuk`, `ikisi`→`karma`). Açık ürün örtük parça ya da Kese deyimi içermez. Örtük ürün çekirdek iletiyi aynen içermez, rakam/ölçü birimi, sağlık/güvenlik sözcüğü, gerçek kişi adı içermez; konuşturmada söz tırnak içindedir; abartmada "gerçekte olan" tekrar edilmez. `fiction: false` metinde ürün açıktır.
  - `plain` (yalnız karma): açık kalması gereken ≥1 parça; her biri üründe birebir ve örtük parça içermez; karma ürün ≥2 cümledir.
  - `starters`: yalnız yardım alan aşamalarda.
  - Tuzak türleri (tek alternatif + `error` + `why`): `need` (yanlış bağlam kararı), `device` (yanlış unsur; `E_MISUSE` ise Keseden başka bir deyim), `part` `{kind, field, text}` (yanlış parça), `drop` `{kind, field}` (eksik zorunlu parça), `output` (yanlış ürün). Yapısal denetim: `E_STILLFIG` tuzağında örtük parça/deyim gerçekten kalır; `E_LITERAL`/`E_KERNEL` tuzağı bir `keep` öğesini gerçekten kaybeder; `E_DRIFT` tuzağı bir `keep` öğesini kaybeder ya da başka anlamlı bir Kese deyimi taşır; `E_FLAT` tuzağı örtük parça içermez; `E_FORM` tuzağı deyim kalıbına uymaz ama onunla sözcük paylaşır; `E_FACTBEND` tuzağı ölçü/sayı ya da sağlık/güvenlik bilgisi büker; `E_OVERLOAD` tuzağı bir `plain` parçasını kaybeder; konuşturma varken kişileştirme çeldirici olamaz; tuzak doğru cevapla aynı olamaz. `model` dışındaki aşamalarda en az bir devre tuzağı.
- `shown` (isteğe bağlı): `solutions` (`[{by, steps}]`), `items`, `cards` (fuar kartı, Kese kartı, açık ifade kartı, Harfi'nin ekranı…).
- `label` (isteğe bağlı): adımın kısa adı; yalnız "Bağlam", "Unsur", "Açık İfade", "Örtük İfade", "Paragraf".
- **3D dünya bağı `act` / `obj` / `does`** (sahip yönü 2026-12-19, GDD §5/§7/§13; sınav dışında **her yaprak adımda zorunlu**, `adimli` kabında ve L14 sınavında yasak): `obj` 3D Deyimler Ülkesi'ndeki nesnedir, `act` ona yapılan eylem, `does` dünyada görünen sonuç ve yanlışta GDD §7 tepkisi ("Yanlışta: …", her hata kodunun dünya tepkisi birebir). Seçenek listesi yalnız nesne seçiminin içeriğidir (hangi söz balonu, hangi Kese kartı, kadranın hangi konumu), metin düğmesi değildir; metin kartı/düğme nesnesi (`secenek_karti`, `kart`, `sik`…) hata. Sınav dışı `question`/`steps` "seç/işaretle" demez, dünya eylemini söyler. Nesne → eylem → tür (`validate.py` `OBJ3D`):

  | `obj` | `act` | tür | Ne olur |
  |---|---|---|---|
  | `harfi_ekrani` | `send`, `type` | secim (Açık İfade, kitle Harfi), yazma | söz balonu/cümle Harfi'nin ekranına; harfiyen resim gerçeğe çözülür |
  | `harfi_gozlugu` | `tap` | coklu_secim | gözlük açıkken sahnedeki örtük parçalara dokunulur |
  | `meydan_panosu` | `hang`, `type` | secim (Örtük/Açık İfade, kitle ziyaretçi), yazma (Örtük İfade) | cümle meydan panosunda canlanır; düzse ziyaretçiler geçer |
  | `baglam_kadrani` | `turn` | secim (Bağlam) | kadran açık/örtük/ikisi konumuna, gerekçe çarkı göbeğe |
  | `modul_rafi` | `mount` | secim (Unsur) | raftan modül alınıp tezgâha takılır |
  | `devre_tezgahi` | `plug`, `type` | secim/eslestirme/yazma (Unsur) | yuvalar dolar, devre kıvılcım çıkarır |
  | `kopru_ayagi` | `connect` | eslestirme (benzetme parçaları) | benzetilen ↔ benzeyen ayaklar, ortak yön tahtası |
  | `sokak_ucu` | `place` | eslestirme (karşıtlık kutupları) | gece/gündüz uçları |
  | `tabela` | `carry` | siniflama | söz ilgili tabelaya taşınır |
  | `kese_karti` | `give` | secim (Unsur, Kese kartları) | kart karaktere verilir, deyim canlanır (`kese.json`) |
  | `kalip_kilidi` | `lock` | secim (Örtük İfade, `E_FORM` çeldiricili) | söz taşları kilide; kalıp bozuksa taş düşer |
  | `test_lambasi` | `test` | secim/coklu_secim (hatalı devre/tanılama) | lamba hatalı devrede kırmızı, bozuk yuvayı gösterir |
  | `bulus_defteri` | `pin`, `write` | secim/yazma (Paragraf) | paragraf sayfası Buluş Defteri'ne |
  | `fuar_mikrofonu` | `speak` | kayit | Fuar Standı mikrofonu, kayıt yalnız cihazda |
- `answerCheck` (yalnız sınavda, seçim düğümünde; sınavdaki "Açık İfade", "Örtük İfade", "Bağlam" seçimlerinde zorunlu): `{keep, figurative}` | `{device}` | `{need}` (§3 "Sınavda tek savunulabilir cevap").
- Her `error` aşağıdaki tablodandır, görevin `feedback` ve `repair` alanında bulunur ve yanında `why` vardır.

**Türler** (Radyo/…/Kanıt Avcısı ile aynı kurallar)
| Tür | Alanlar | Kural |
|---|---|---|
| `secim` / `coklu_secim` | `options: [ {id, text, correct:true} \| {id, text, error, why} ]`, `answerCheck?` | `secim` tam 1, `coklu_secim` en az 2 doğru; "Bağlam", "Unsur" adımında ≥3 seçenek (taze aşamada "Unsur" ≥4; sınavda her seçim ≥3); aynı/yakın-aynı seçenek, "hepsi/hiçbiri" yok; `why`'lar farklı |
| `devre` | `circuit` | saf devre görevi |
| `siniflama` / `eslestirme` | `items`, `slots`, `key: {itemId: slotId \| null}`, `traps` | `key` her kartı tam bir kez kapsar (ör. ifadeleri "açık kalmalı / örtük olabilir" gözüne koyma; unsur yuvalarına parça koyma) |
| `siralama` | `items`, `key: {order, discard}`, `traps` | yalnız paragraf parçalarını dizme ya da devre adımlarını sıralama |
| `yazma` / `kayit` | `slots`, `answer`, `traps: [{pattern, error, why}]` | görevde `rubric` 3–5; `kayit` yerel, yalnız T.K.6.21, L9'dan |
| `adimli` | `steps: [ {type, label?, …} ]` | en az 2 adım; iç içe `adimli` yok; "Bağlam" → "Unsur" → ürün |

### Hata kodları (yalnız bunlar)
| Kod | Anlam | Varsayılan onarım (= açılış) |
|---|---|---|
| E_LITERAL | örtük sözü harfiyen (gerçek anlamıyla) okuyup iletiyi kaçırma (Harfi) | 1 |
| E_KERNEL | açık ifadede iletiyi değiştirme ya da bir öğesini eksiltme | 1 |
| E_STILLFIG | açıklarken örtük parçayı/deyimi tekrar etme (Harfi) | 1 |
| E_PARTS | unsurun zorunlu parçasını eksik bırakma (benzeyen, ortak yön, insana özgü davranış…) | 2 |
| E_DEVICE | iletiye/amaca uymayan unsur seçme | 2 |
| E_DRIFT | örtük ifadenin iletiyi kaydırması (Kıvılcım) | 2 |
| E_FLAT | örtük ifade istenirken düz cümle yazma (Harfi) | 2 |
| E_HUMAN | kişileştirmede zaten insana ait olanı "kişileştirme" ya da insan dışı varlık seçmeme | 3 |
| E_SPEAK | konuşturmada varlığa söz vermeme (yalnız davranış) | 3 |
| E_FACTBEND | ölçümü, sayıyı, bilimsel ya da güvenlik bilgisini abartma/örtükleştirme (Kıvılcım) | 4 |
| E_OPPOSE | karşıtlıkta karşıt olmayan kavramlar ya da yalnız bağlaç | 4 |
| E_MISUSE | anlamı iletiye uymayan deyim seçme (Kıvılcım) | 5 |
| E_FORM | deyimin kalıbını bozma ("etekleri davul çaldı") (Kıvılcım) | 5 |
| E_CONTEXT | bağlama uymayan kip: yönergede/raporda örtük ya da afişte gereksiz düz ifade; yanlış gerekçe | 6 |
| E_OVERLOAD | paragrafta açık kalması gereken bilgiyi örtüğe gömme (Kıvılcım) | 8 |

### Doğrulama ve birleştirme
- `python validate.py part-A.json [part-B.json …]` → 0 hata olmadan bölüm kabul edilmez; bölümler arası tekrar denetimi için bütün bölümler birlikte de çalıştırılır. Yazım sırasında `--partial` seviye toplam denetimlerini (görev sayısı, aşama sırası, bileşen kapsamı, açılış seviyesinde tanıtım, seviye odakları, bağlam dengesi, birleşik, vaka, onarım ve sınav kapsamı, atıf cümlesi) atlar; kabul `--partial` olmadan yapılır.
- Betiğin ek kuralları: `circuitCue` her görevde; `circuit` sınav dışı her görevde zorunlu (tek), sınavda yasak; devre geçerliliği (bağlam alanları ve ortam→kip kuralları, çekirdek iletinin açıklığı, `keep` öğelerinin çekirdekte ve üründe bulunması, kaynağın birebirliği ve unsur parçalarını içermesi, unsur parçalarının tamlığı ve üründe birebirliği, Kese deyimi ve anlamı, kip–ihtiyaç uyumu, açık üründe örtük parça yasağı, örtük üründe çekirdeği aynen tekrar/rakam/ölçü/sağlık-güvenlik/gerçek kişi yasağı, konuşturmada tırnak, abartmada ölçü yasağı, karşıtlıkta bağlaç yasağı, karma üründe `plain`, tuzakların yapısal doğruluğu ve doğru cevaptan farkı); açılış sırası (unsur türleri, `ikisi`, karma, araçlar, bileşenler, hata kodları, tuzaklar, "Bağlam"/"Paragraf" adımları, `kayit`); bileşen → zorunlu devre kanıtı, adlı adım ve ürün türü; ürün adı ↔ kip; T.O.6.19, T.O.6.20, T.K.6.20, T.Y.6.15 ve başka her kod reddedilir; `dys` reddedilir; seçenek kuralları (tek doğru, aynı/yakın-aynı seçenek, "hepsi/hiçbiri", aynı `why`, Bağlam kararı); sınavda `answerCheck` ile tek savunulabilir cevap; yazma/kayıt/rubrik/gizlilik kuralları; `kayit` yalnız T.K.6.21 ve L9'dan; `starters` yalnız yardım alan aşamalarda; onarım seviyesi ≤ görev seviyesi, öğretim seviyesi ve hatanın açılışından önce değil (varsayılandan farkı uyarı); görev kimliği seviye aralığında, metin kimliği bölüm aralığında; metin teması 5; öğrenci metninde dinleme aracı, başka oyunun aracı, izinsiz oyun adı (iki sabit atıf cümlesi dışında), yazma süreci, gerçek ağ/sohbet/AI servisi, satın alma, süre baskısı, kişisel bilgi reddedilir; görev metninde kapsam dışı terim (sanatı bulma/adlandırma, katkı, gerçek/mecaz/terim anlamlı sözcük sorusu, eş/yakın/zıt/eş sesli, atasözü, ikileme, pekiştirme, kalıp söz, deyimin anlamı/kökeni, deyim-atasözü ayrımı, eski sanat adları, neden-sonuç, bağlantı ifadesi, özet, metin türü, ikna, düşünceyi geliştirme, ana fikir/düşünce, olay örgüsü, yazım/noktalama, sözlük, yan anlam, doğaçlama, yanlış kullanılan sözcük) reddedilir; olgu kalkanı; taze aşamalarda metin ve konu tekeli, benzer başlık ve metin parçası tekrarı; bölümler arası metin parçası, konu ve başlık tekrarı her aşamada reddedilir; aynı metnin başka kimlikle kopyası, aynı soru metni ve neredeyse aynı sınav soruları reddedilir; birleşik, vaka, onarım ve sınav kapsamı.
- `python build.py` → `tasks.json` + `LEVELS.md` + `LEVEL_LISTESI.md` + 15 `meb_slot` (L15, 087–101; `source: meb_pending`). Deneme için `--allow-missing`; depo dışı deneme için `--dir KLASÖR`.

## 7. Durum
Plan = şartname. Görev metinleri, oyun kodu, görsel/ses (Harfi'nin ekranı animasyonları, seslendirme), SM-X810 dokunmatik ve mikrofon testi, öğretmen incelemesi (özellikle Deyim Kesesi anlamları) ve öğrenci denemesi ayrı kanıt ister; yapılmadan "tamamlandı" denmez. Gerçek öğrenci doğrulaması yoktur. `validate.py` ve `build.py` yalnız depo dışında 2 görevlik örnekle (0 hata) ve 12 bozma denemesiyle (her biri beklenen hatayı verdi) sınandı; Kese kalıplarının çekimli biçim yakalaması 40 örnek cümleyle denendi.

## 8. Açık sorular (sahip kararı bekliyor; varsayılan uygulanır)
1. **Oyun adı ve konu etiketi.** 6. sınıf alanı "açık ve örtük ifade"dir; deyim yedi unsurdan biridir (§2.0). Varsayılan: ad "Deyimler Ülkesi" korunur (kurgu: deyimlerle konuşan ülke), katalog konusu "Deyimler" → "Açık ve örtük ifade (deyim, mecaz, söz sanatları)" olarak güncellenir. Alternatif: konu adını olduğu gibi bırakmak (yanıltıcı: deyim ezberi beklentisi doğurur).
2. **Atasözü** (T.Y.6.16.a / T.K.6.21.a listesinde var, s. 50, 55). Varsayılan: kullanılmaz; 05'in alanı ve defter yasağı. Alternatif: yalnız **yazılı** üründe, L5'e iki görevlik "atasözü kartı" (05'in sözlü döngüsüne değmez ama sınır bulanıklaşır; doğrulanmış atasözü listesi gerekir).
3. **Dört ikincil kayıt** (T.O.6.19, T.O.6.20, T.K.6.20, T.Y.6.15). Varsayılan: kullanılmaz, betik reddeder; defterden çıkarılması önerilir. Alternatif: T.Y.6.15'i yalnız L5'te `E_MISUSE` görevleri için ikincil kod olarak işaretlemek (ölçülen beceri değişmez; 03 ile çifte sahiplik izlenimi).
4. **Deyim Kesesi anlamları.** 40 deyimin anlamı özgün sözlerle yazıldı ve yaygın kullanıma göre denetlendi; sözlük kopyalanmadı. Varsayılan: görev yazımından önce bir Türkçe öğretmeni listeyi onaylar; onaylanmayan deyim Keseden ve `validate.py`'den birlikte çıkarılır.
5. **Sözlü ürün** (T.K.6.21). Varsayılan: yerel kayıt isteğe bağlı, yalnız cihazda, yetişkin dinleyip rubriği onaylar; mikrofon izni yoksa "sesli söyle, yetişkin dinlesin". Rubrikte sayısal derece zorunlu değil (5. temada bu koda özgü ölçme önerisi yok, s. 116).
6. **Görev sayısı** 86 özgün (+15 yuva). Varsayılan: kabul. Daha ince sürüm (74): L3 ile L4 birleştirilip (dört sanat tek seviye) ve L12 vakası L11'e katılıp; ama abartma/karşıtlık 6. sınıfta yeni olduğu için ayrı seviye önerilir.
7. **Harfi ve "yapay zekâ ve insan" konusu** (s. 16). Varsayılan: Harfi kurmaca bir robottur; oyun gerçek yapay zekâ servisi kullanmaz, öğrenciyi gerçek bir sohbet robotuna yönlendirmez; "harfiyen anlayan makine" yalnız açık ifadenin gerekçesidir, gerçek yapay zekâ sistemleri hakkında genelleme yapılmaz.
8. **Önceki sınıf deyim ön yoklaması** (§2.3). Varsayılan: isteğe bağlı, puansız, görev sayısına girmez; sonuç yalnız Kese kartlarının ilk açılışını etkiler.
9. **Taze aşamada "Unsur".** Varsayılan: bağımsız/transfer/vaka/sınavda unsur yazılır, söylenir ya da ≥4 karttan seçilir; yazılan eşdeğer unsuru yetişkin kabul eder.

**Sahip kararı 2026-12-19:** 9 açık sorunun tamamı varsayılanlarla onaylandı; görev birleştirme yok (86 görev korunur). 40 Kese anlamı onaylandı; iki ekleme: *etekleri zil çalmak* (eski ve seyrek kullanımda: çok telaşlanmak), *dut yemiş bülbüle dönmek* (üzüntü, korku, şaşkınlık ya da utanç yüzünden). Öğretmen incelemesi ayrıca kaydedilir.
