# Kelime Dedektifi (G06-03-01) — görev yazım şartnamesi

Durum: **şartname (LEVEL_PLAN_STANDARD §1 adım 2)**. Görevler henüz yazılmadı. Biçim ve sıkılık, sahip onaylı örnek Radyo Dedektifi'ni (`../radio-detective/SPEC.md`) ve Mesaj Dedektifi, Olay Zinciri, Hikâye Dedektifi, İki Anlamlı Dünya şartnamelerini (`../message-detective/`, `../event-chain/`, `../story-detective/`, `../two-meanings/`) izler; farklar bu belgede açıkça yazılıdır. Sahiplik `../OUTCOME_LEDGER.json` ile bağlıdır. **Sahip kararı (2026-12-18):** oyun ayrı kalır; görev sayısı zorlanmaz, **daha az ama derin görev (60–90)**. Plan yazılmış içerik değildir, oynanabilir oyun değildir; gerçek öğrenci/öğretmen doğrulaması yoktur.

## 1. Resmî kaynak (doğrulandı)
- Program: Ortaokul Türkçe Dersi Öğretim Programı (Türkiye Yüzyılı Maarif Modeli), 2026-2027 uygulaması.
- URL: https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf
- SHA-256: f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a (defter ve beş örnek SPEC ile aynı dosya; yeniden hesaplandı 2026-12-19). Sayfa numarası = PDF sırası = basılı numara.
- Kullanılan sayfalar: 9. Tablo Okuma s. 39 (T.O.6.5), s. 42 (T.O.6.20 ortak açıklama); 9. Tablo Dinleme s. 35 (T.D.6.17 ikiz açıklama); 6. sınıf temaları s. 90–125 (tablolar s. 91, 97, 103, 109, 115, 121; tema notları s. 93, 99, 105, 111, 117, 123; ölçme s. 92, 98, 104, 110, 116, 122; zenginleştirme s. 94); Ek 1 dil yapıları 6. sınıf s. 199 (+ tema notları s. 100, 106).
- Alıntılar yalnız kazanım adı, süreç bileşeni ve kısa açıklama parçalarıdır. Bütün metinler, oyun içi sözlük maddeleri, başvuru kartları, güvenli sayfa ve danışma notları ve görevler **özgündür** (`"source": "original"`); TDK ya da başka sözlükten **tanım kopyalanmaz** (sözlük yalnız "bu sözcük Türkçede var mı, anlamı doğru mu" denetimi için yazarın elinde kullanılır, `facts.basis`'e yazılır). Hiçbir özgün görev "MEB sorusu" diye etiketlenmez.
- Eski (2019) program kullanılmaz.

## 2. Kapsam — yalnız 6. sınıf

### 2.1 Birincil (ölçülen) kod
| Kod | Resmî ad (s.) | Bileşen (PDF birebir) | Açıklama / 6. sınıf notu | Tema tablosu · tema notu |
|---|---|---|---|---|
| T.O.6.5 | "Metinde geçen anlamını bilmediği söz varlığı unsurlarının anlamını tahmin edebilme" (s. 39) | a "Metnin bağlamından söz varlığı unsurlarının anlamıyla ilgili ipuçlarını belirleyip ön bilgileriyle ilişkilendirir." · b "Söz varlığı unsurlarının anlamına ilişkin mantıklı tahminde bulunur." · c "Tahminin doğruluğunu kaynaklardan (sözlük, başvuru kitapları, genel ağ vb.), ebeveyn veya öğretmenden yardım alarak kontrol edip yargıya ulaşır." | Ortak açıklama (5–8. sınıf sütunlarının üstünde, hepsine ortak): "Okuma sürecinde gerekirse söz varlığı unsurunun geçtiği cümlenin öncesinin ve/veya sonrasının tekrar okunması önerilerek öğrenciye rehberlik edilir." **6. sınıf sütununda ayrı not yok** (yalnız kod; 5. sınıf T.O.5.5, 7. T.O.7.4, 8. T.O.8.4 aynı bileşenler). Okuma ölçme sayfalarında T.O.6.5'e özgü öneri **yok**; dinleme ikizi T.D.6.4 için s. 98: "boşluk doldurma, açık uçlu soru, cümle tamamlama vb." örnek alındı. | **1–6 hepsi** (s. 91, 97, 103, 109, 115, 121 · notlar s. 93, 99, 105, 111, 117, 123: "…okudukları metinde geçen anlamını bilmediği söz varlığı unsurlarının anlamlarını tahmin edebilmelerine yönelik çalışmalar yapılır (T.D.6.4., T.O.6.5.)") |

**Bileşenlerin oyundaki karşılığı (betik denetler):**
| Bileşen | Oyundaki zorunlu kanıt |
|---|---|
| a — bağlamdan ipucu + ön bilgi | Eşkâl'de en az bir **tanık** (metinden birebir ipucu, türüyle); her eşkâl özelliği bir tanığa dayanır; "ön bilgi" kartı bir tanığa bağlanır (her tam seviyede ≥1). Okuma penceresi: tanık hedef cümlede, öncesinde ya da sonrasında (en çok ±2 cümle; s. 39 ortak açıklama). |
| b — mantıklı tahmin | `guess`: Sözlük açılmadan **önce** kilitlenir; bütün tanıklarla uyumlu olmalıdır (uyum tablosu). Doğru tahmin tanıksızsa ustalık değildir (`E_NOEVIDENCE`). |
| c — kaynakla kontrol + yargı | `check`: kaynak (sözlük / başvuru kartı / güvenli sayfa / danışma notu), seçilen numaralı anlam, karar (`dogrulandi` · `kismen` · `yanlis`) ve **yargı** (`final`): doğrulanan ya da düzeltilen anlam, öğrencinin sözleriyle. |

**Hedef (bilinmeyen söz varlığı unsuru):** 6. sınıf okurunun büyük olasılıkla bilmediği, **gerçek ve güncel Türkçede kullanılan** sözcük ya da deyimleşmemiş sözcük grubu (en çok iki sözcük; ör. "kuluçka makinesi"). Kaynaklar: kültür ve sanat sözcükleri (hattat, ebru, mahya), eski ve edebî sözcükler (mahzun, vakur, metanet), yöre ve meslek sözcükleri, bilim ve teknoloji sözcükleri (anemometre, higrometre, süblimleşme), yabancı kökenli yaygınlaşmamış sözcükler (L10). **Uydurma sözcük kullanılmaz** (yanlış söz varlığı öğretir). Deyim, atasözü, kalıp söz hedef olamaz (betik sık deyim kalıplarını yakalar; öğretmen kontrolü sürer).

### 2.2 İkincil (sınırlı) kodlar
| Kod | Birincil sahip | Bu oyunda sınır |
|---|---|---|
| T.O.6.20 söz varlığı (s. 42; tema 1–6) | G06-03-02 İki Anlamlı Dünya | **Yalnız bileşen b** ve yalnız ortak açıklamanın şu cümlesi: "Yabancı dillerden alınan ve dilimizde henüz yaygınlaşmamış kelimelerin Türkçelerini belirlemesi sağlanır." Öğrenci metinde bilmediği yabancı kökenli sözcüğün anlamını T.O.6.5 döngüsüyle bulur, sonra **Türkçe karşılığını kaynaktan belirler** (oluşturmaz, yazısında kullanmaz). Yalnız L10 (birleşik), L11 (vaka, isteğe bağlı) ve L14 (onarım); her zaman T.O.6.5 ile birlikte. Gerçek/mecaz/terim ayrımı (6. sınıf sütunu, s. 42) **burada hiç sorulmaz** — 02'nin. Açık soru §8.1. |

**Sınır kapısı ("Bilinmeyen mi?", L9'dan):** Sözcük tanıdık ama metinde yeni bir anlamda kullanılmışsa (ör. "fare", "pencere", "bulut" bilişimde) öğrenci onu **İki Anlamlı Dünya'ya iade eder**; anlam türü burada sorulmaz, sınıflanmaz (`unknown: false`). Bu, 02'nin L17/L21'deki "Kelime Dedektifi'ne gönder" kutusunun simetriğidir: 02'nin posta kutusuna attığı anemometre, higrometre, spektrometre, süblimleşme, kriptografi, osiloskop, stetoskop türü sözcükler **burada** (L9–L11) çözülür.

### 2.3 Kapsam dışı (kullanma)
| Kalem | Neden | Kaynak | Eylem |
|---|---|---|---|
| Çok anlamlılık; gerçek/mecaz/terim ayrımı (v7 L1–L4 "yüz") | T.O.6.20 6. sınıf odağı → G06-03-02; "yüz" (sayı) eş seslidir | s. 42; defter §7 | kaldır. Tanıdık sözcüğün yeni anlamı yalnız iade edilir (§2.2). Sözlük maddelerinde anlam türü etiketi (mec., terim, gerçek) **yok**. |
| Eş/yakın/zıt anlamlı, eş sesli kelime alıştırması; çağrıştırdığı kelimeler; ikileme, pekiştirme | T.O.5.20 5. sınıf sütunu; 6. sınıfta yazıda kullanım T.Y.6.15 → G06-03-03 | s. 42, 55 | yok (önceki sınıf tekrarı da burada değil). "Ters Tanık" bir **durumdur** ("ne olmadığını gösteren tanık"), sözcük çifti avı değildir; öğrenci metninde "eş/zıt anlam" adı geçmez. |
| Deyim, atasözü, kalıp söz anlamı (s. 94 zenginleştirmesindeki "görsellerden hareketle bilmediği deyim ve atasözlerinin anlamlarını tahmin" oyunu dahil) | 5. sınıf odağı; 6. sınıfta kullanım T.K.6.21/T.Y.6.16 (04), T.K.6.20 (05); zenginleştirme ayrıca öğrencinin oyun **geliştirmesidir** | s. 42, 94 | yok; hedef deyim kalıbı içinde olamaz |
| Kök-ek ayırma, yapım ekinin işlevi, "kelime türetmenin mantığı"; ses olayları | DYS.DO.6.1–6.3, 6.5, 6.6 → G06-03-16 Kelime Fabrikası (s. 199; tema notları s. 100, 106: "ekler ezberletilmeden kelime türetmenin mantığını kavramaları sağlanır") | s. 199 | **sınır:** sözcüğün parçalarından anlam çıkarma bu oyunda **tanık türü değildir** ve öğretilmez; öğrenci metninde "kök, ek, yapım eki" adı geçmez. Parçası tanıdık görünen hedeflerde (ör. "-metre") tahmin yine **bağlam tanığına** dayanmak zorundadır. Açık soru §8.3. |
| Bağlantı ifadeleri (ama, oysa, yani…) öğretimi; zıtlık ifadesi | T.K.6.22/T.Y.6.17, DYS.DO.6.7 → G06-03-06 | s. 51, 55, 199 | tanık metni bağlantı ifadesinin kendisi olamaz; "açıklama/ters tanık"ın adı bağlaçla öğretilmez |
| Okumada materyal seçimi (amaç, ilgi, süre, erişim analizi; yardımcı materyal seçimi) | T.O.6.1 → G06-03-10 (s. 38) | s. 38 | kaynak seçimi yalnız **c bileşeninin kontrol adımıdır** ("sözlükte yoksa başvuru kartı / güvenli sayfa / yetişkine danış"); materyal analizi puanlanmaz |
| Okuyacağı metnin içeriğine yönelik tahmin (başlık/görselden) | T.O.6.4 → G06-03-10 | s. 39 | tahmin yalnız **sözcüğün anlamına** yöneliktir |
| Basit/üst düzey çıkarım (neden, sonuç, amaç; ana fikir) | T.O.6.8 → 07; T.O.6.9 → 10 | s. 39 | "Durum Tanığı" sözcüğün anlamına dairdir; olayın nedeni, kahramanın duygusu sorulmaz |
| Yabancı sözcüğe Türkçe karşılık **oluşturma**; yazıda Türkçesini kullanma | s. 94 zenginleştirme (oluşturma); T.Y.6.15 → G06-03-03 (kullanma) | s. 55, 94 | yok; Türkçesi yalnız kaynaktan **belirlenir** (L10) |
| Dinlerken bilinmeyen sözcük (duyulan sözcük, geri sarma) | T.D.6.4 → G06-03-19 | s. 31, 35 | yok; metin hep görünür |
| Görselle iletilen anlam | T.O.6.7 → G06-03-13 | s. 39 | görsel yalnız süs; tanık değildir |
| Anahtar kelime, özet | T.O.6.15, T.O.6.21 → 09 | s. 41–42 | yok |
| Sözcükle cümle kurma / yeni sözcüğü kendi yazısında kullanma | üretim T.Y.6.15 (03) | s. 55 | yok; yazılı ürün yalnız **Kimlik Kartı** (çözümleme notu) |
| Gerçek ağ araması, sohbet, mesaj gönderme | çocuk güvenliği (CLAUDE.md kural 5) | — | "Güvenli sayfa" çevrimdışı, oyun içi özgün sayfadır; "yetişkine danış" kartı cihazda kalır, gönderilmez |

## 3. Oyun kurgusu
**Eşkâl Bürosu, Sözcükliman.** Liman kentine her gün **kimliksiz sözcükler** gelir: mektupların, gezi defterlerinin, haber bültenlerinin, afişlerin içinde kimsenin tanımadığı sözcükler. Büro, her yabancı sözcüğün **eşkâlini** (tanık ifadelerinden çizilen kimlik resmi) çıkarır, kimliğini tahmin eder, **Sözlük Arşivi**'nde doğrular ve sözcüğe **Kimlik Kartı** verir. Rehber: **Dedektif Selvi** (model görevlerinde sesli düşünür). Arşivi **Nuri Usta** tutar (özgün sözlük maddeleri, başvuru kartları); büro müdürü **Hacer Hanım** yetişkin danışmandır (öğretmen/ebeveyn rolü; danışma kartına yazılı, kısa ve özgün cevap verir). Çıraklar: **Atak** (tanık toplamadan tahmine atlar: `E_NOEVIDENCE`, `E_ASSUME`, `E_OVERCLAIM`) ve **Ezber** (tahmin etmeden arşive koşar, ilk anlamı kopyalar: `E_SKIPGUESS`, `E_FIRSTSENSE`, `E_VERDICT`). Tanı görevlerinde ikisi iki dosya getirir, biri hatalıdır; ikisi de kendini düzelten, sevimli karakterlerdir. Kurmaca kişi adları Türkçe ve çeşitlidir; gerçek kişi alıntısı, marka, reklam, satın alma, süre baskısı, zorlayıcı seri, korku yoktur. Açık sohbet yoktur. Yazılı ürün yalnız cihazda kalır, yüklenmez, harici AI servisine gönderilmez, istenince silinir. Takma ad kullanılır.

Döngü (bir dosya 4–10 dk):
1. **Kimliksiz sözcük** — metinde parlayan ya da öğrencinin bulduğu sözcüğe dokunur; Eşkâl Panosu'nda gri bir silüet belirir. (L9'dan: önce **Posta Ayrımı** — "Bu sözcüğü hiç bilmiyor muyum, yoksa bildiğim bir sözcük mü yeni bir anlamda?" Tanıdıksa İki Anlamlı Dünya'ya iade.)
2. **Okuma Penceresi** — pencere hedef cümleyle açılır; öğrenci gerekirse öncesini/sonrasını açar (s. 39: "cümlenin öncesinin ve/veya sonrasının tekrar okunması"). Açılan cümleler kaydedilir.
3. **Tanık Turu** — penceredeki ifadelere dokunup **tanık** seçer ve türünü takar: Tanım · Açıklama · Örnek · Durum · Ters. Sözcük hakkında bilgi vermeyen ifade tanık olamaz (`E_CLUE`).
4. **Ön Bilgi Rafı** — bir tanığı kendi bildiği bir şeye bağlar ("Termometre sıcaklığı ölçer; burada da bir şey ölçülüyor") (a: "ön bilgileriyle ilişkilendirir").
5. **Eşkâl** — silüetin özellik yuvaları tanıklarla dolar: **Ne?** (nesne, canlı, kişi, yer, eylem, nitelik, duygu, olay, kavram) · **Ne işe yarar / ne yapar?** · **Nasıl bir şey?** · **Nerede / kimde?** Her özellik bir tanığa iple bağlıdır; tanıksız özellik yuvaya oturmaz.
6. **Tahmin Kalıbı** — eşkâlden anlam tahmini kurar (kart ya da kendi sözleriyle) ve **kilitler**; uyum tablosunda tahmin her tanıkla karşılaştırılır (b). Kilitlenmeden arşiv kapısı açılmaz.
7. **Sözlük Arşivi / Başvuru Masası** — Nuri Usta özgün maddeyi getirir; öğrenci metne uyan numaralı anlamı seçer ve kararını basar: **DOĞRULANDI** · **KISMEN** (çok genel/çok dar) · **YANLIŞ**. Sözlükte yoksa (L8'den) başvuru kartı, güvenli sayfa ya da danışma kartı (c).
8. **Kimlik Kartı** — yargı: sözcük, geçtiği cümle, tanıklar, tahmin, kaynak, karar, kesin anlam (kendi sözleriyle); L10'da Türkçe karşılığı. Kart büro duvarındaki **Sözcükliman Albümü**'ne asılır; silüet renklenir.

**Neden beş bitmiş oyunun kopyası değil:** Radyo'da ipucu **ses**le gelir, kanıt **pin**dir (ve bilinmeyen sözcük *duyulur*); Mesaj'da bağlantı ifadesi **çipi değiştirilip** anlam farkı gözlenir; Olay Zinciri'nde cevap **vagonlar arası ilişki**dir; Hikâye'de cevap **okurun odalar arası rotası**dır; İki Anlamlı Dünya'da **tanıdık** sözcük Çift Perde'de **yaka/adaya** gönderilir ve kuklalar sanatı oynar. Burada cevabın parçası **bilinmeyen sözcüğün eşkâlidir**: hangi tanıkların (türüyle, pencerenin neresinden) hangi özellikleri taşıdığı, tahminin kaynaktan **önce** kilitlenmesi ve kaynakla karşılaştırma kararı. Öğrenci sözcük değiştirmez, sahne kurmaz, anlam türü seçmez, rota çizmez, zincir kurmaz, ses dinlemez. `radyo`, `pin`, `frekans`, `cip`, `degistir_gor`, `mercek`, `zincir`, `vagon`, `kanca`, `fener`, `konak`, `rota`, `cift_perde`, `kukla`, `yaka`, `baglam_ipi`, `sozluk_rafi` araçları burada yoktur.

### Oyun araçları (HTML, dokunmatik, Android tablet SM-X810)
Bütün hedefler ≥48 CSS px; her sürüklemeye dokun-seç alternatifi (özellik bağlama: önce yuvaya sonra tanığa dokun); yatay öncelik (2800×1752 doğal çözünürlük, 120 Hz zorunlu değil); metin paneli solda (her zaman görünür; sözcükler ≥48 px dokunma alanı), Eşkâl Panosu sağda; ses ve müzik ayrı kapatılır, altyazı var; animasyonlar atlanabilir (≤4 sn) ve hareket azaltma tercihine uyar; yazma ekran klavyesi ya da S Pen ile (el yazısı tanıma zorunlu değil); süre sayacı yok; çevrimdışı.

| Araç (`mechanic`) | Ne yapar | Ana bileşen |
|---|---|---|
| `eskal_panosu` | **Eşkâl Panosu (çekirdek).** Silüet + özellik yuvaları; tanıklar, ön bilgi, tahmin, kaynak kararı ve yargı tek blokta. Cevap `interaction.sketch`'tir. | a, b, c |
| `okuma_penceresi` | **Okuma Penceresi.** Hedef cümle + istenirse öncesi/sonrası (±2); açılan cümleler `window`'a yazılır. Tanığı pencere dışında arayan ya da komşu cümleyi açmadan pes eden `E_WINDOW`. | a |
| `tanik_turu` | **Tanık Turu.** Penceredeki ifadeye dokun → tanık; türünü tak (tanim, aciklama, ornek, durum, ters). | a |
| `on_bilgi_rafi` | **Ön Bilgi Rafı.** Bir tanığı ön bilgi kartına bağla; bağlamla çelişen kişisel çağrışım `E_ASSUME`. | a |
| `tahmin_kalibi` | **Tahmin Kalıbı.** "[Ne?] + [ne işe yarar / nasıl]" kalıbı ya da serbest yazma; uyum tablosu (tahmin × tanık). | b |
| `sozluk_arsivi` | **Sözlük Arşivi.** Özgün sözlük maddesi (numaralı anlamlar, anlam türü etiketi yok); tahmin kilitlenince açılır; anlam seçimi + karar. | c |
| `basvuru_masasi` | **Başvuru Masası.** Sözlükte yoksa: başvuru kartı (ansiklopedi/bilim sözlüğü maddesi), çevrimdışı güvenli sayfa, danışma kartı (Hacer Hanım'a yazılı soru → danışma notu; cihazda kalır). | c |
| `posta_ayrimi` | **Posta Ayrımı** (L9'dan). Bilinmeyen sözcük → büro; tanıdık sözcüğün yeni anlamı → İki Anlamlı Dünya'ya iade (sınıflama yok). | a (ön bilgi) |
| `karsilik_rafi` | **Karşılık Rafı** (L10). Yabancı kökenli sözcüğün kaynakta verilen Türkçe karşılığını belirler. | T.O.6.20.b (sınırlı) |
| `kimlik_karti` | **Kimlik Kartı.** Yazma: sözcük, cümle, tanıklar, tahmin, kaynak, karar, kesin anlam (+ Türkçesi). 3–5 ölçütlü rubrik, otomatik puan yok. | a, b, c |

### Etkileşim özelliği: eşkâl (`sketchCue` + `interaction.sketch`)
Radyo'daki `audioCue`, Mesaj'daki `swapCue`, Olay Zinciri'ndeki `chainCue`, Hikâye'deki `routeCue`, İki Anlamlı Dünya'daki `stageCue` karşılığı:
- Her görevde `sketchCue` (dolu metin) zorunludur: cevabın neden kâğıt testinde değil **Eşkâl Panosu'nda** bulunduğunu söyler (silüetin hangi yuvası hangi tanıkla dolar, pencere nereye açılır, arşiv kapısı neden kilitli, yanlış tahminde silüette ne olur: tanığa uymayan parça kırmızı yanıp söner, KISMEN damgası…).
- **Sınav dışındaki her görevde** etkileşim bir `sketch` bloğu taşır ve bu blok **cevabın parçasıdır** (`validate.py` zorunlu tutar). Sınav (L15) sade ekrandır: `sketch` yasaktır.
- Bilinmeyen sözcük (`unknown: true`) için `window`, ≥1 tanık, ≥2 özellik (biri `tur`), `guess`, `check`, `final` zorunlu.
- Her sözcük hedefi `evidence.sentences` içindedir.

### Rastgele denemeyle ustalık yok
- Cevap = **tanık(lar) + eşkâl özellikleri + kilitli tahmin + kaynak kararı + yargı**; hepsi doğru olmadan görev "tamam" sayılmaz. Doğru tahmin + yanlış/eksik tanık (`E_NOEVIDENCE`, `E_CLUE`) ustalık vermez; doğru tahmin + yanlış karar (`E_VERDICT`) ustalık vermez.
- **Tahmin kaynaktan önce:** arşiv/başvuru kapısı tahmin kilitlenmeden açılmaz; adımlı görevde "Tahmin" adımı "Kontrol" adımından önce gelir (betik denetler). Ezber'in yolu (`E_SKIPGUESS`) hiçbir aşamada geçmez.
- Tahmin kartla seçiliyorsa en az 3 seçenek vardır ve her yanlış seçenek **belirli bir tanığa** uymaz (`why` o tanığı adlandırır). Bağımsız, transfer ve vakada "Tahmin" ya da "Yargı" adımlarından biri **açık uçlu yazmadır**.
- Karar dengesi: her tam/birleşik seviyede en az bir sözcüğün kararı `kismen` ya da `yanlis`tır (düzeltme yapılır) ve hiçbir seviyede `dogrulandi` kararların %70'inden fazlası olamaz ("hep doğrulandı" örüntüsü yok). `kismen`/`yanlis` kararda `final` tahminden farklıdır.
- Tanık türü dengesi: her tam seviyede en az iki tanık türü; her tam/birleşik seviyede en az bir ön bilgi bağı.
- **Sözcük tekrarı yok:** her hedef sözcük (madde başı) bütün oyunda en çok iki görevde hedef olur; bağımsız, transfer, vaka ve sınav görevlerinin hedefi ve metni daha önce hiçbir görevde kullanılmamıştır.
- Eşkâl, model ve rehberli görevlerde adım adım açılır; azalan yardım ve tanıda yalnız istenirse ipucu; bağımsız, transfer, vaka ve sınavda geri bildirim (silüetin renklenmesi) **cevaptan sonra**. Deneme sayısı kaydedilir.
- Yanlışta aynı seçenek tekrar seçtirilmez; önce hatanın nedeni (`feedback`) gösterilir, sonra aynı beceriden **farklı sözcük ve metinle** mini görev gelir. Ön test/ustalık ile seviye atlanabilir; bütün görevler zorunlu değildir; oturum 5–15 dk.
- Seviye ustalığı: bağımsız görev + farklı metindeki ikinci görev (transfer ya da vaka), yardımsız ve kanıtlı doğru.
- Yazma ürünleri otomatik puanlanmaz; öğrenci rubriği işaretler, öğretmen/ebeveyn onaylar; eşdeğer doğru cevaplar kabul edilir.

### Okumaya özgülük (Radyo Dedektifi'nin T.D.6.4 ikizinden fark)
| Kod | Radyo'daki ikiz (G06-03-19, L4 "Kulak Avı" birleşik; `sozluk` aracı) | Burada okumaya özgü olan |
|---|---|---|
| T.O.6.5 | T.D.6.4: **duyulan** sözcük, yazılışı görülmez, cümlenin öncesini/sonrasını **geri sarıp dinleme**, pin | metin hep görünür; **okuma penceresi** (öncesini/sonrasını yeniden okuma, s. 39), tanık türleri, eşkâl özellikleri, tahminin kilitlenmesi, kaynak türleri (sözlük, başvuru, güvenli sayfa, yetişkin), karar ve kimlik kartı. Radyo L4'ün ilk görevi "Okurken bilmediğin kelimeyi Kelime Dedektifi'nde çözdün" der: bu oyunun L1–L3'ü (1. tema) Radyo L4'ten önce oynanır. |
`validate.py`, öğrenciye görünen metinde dinleme araçlarını (dinle-, yayın, radyo, frekans, spiker, anons, pin) reddeder.

### Aşama düzeni (Kademeli Sorumluluk Devri)
**Tam seviye (6 görev, sıra sabit):** `model` (Selvi çözer, öğrenci bir kritik adımı yapar: bir tanık seçer, bir yuvayı doldurur ya da kararı basar) → `guided` (her adımda ipucu açık) → `guided_faded` (ipucu yalnız istenirse) → `diagnostic` (Atak ve Ezber iki dosya getirir, biri hatalı; öğrenci hatalı adımı ve nedenini bulur) → `independent` (daha önce kullanılmamış metin ve sözcük, yardım yok; tahmin ve yargı ayrı değerlendirilir) → `transfer` (başka tür metin — mektup → haber, gezi defteri → afiş — ya da Kimlik Kartı; yardım yok). Tam seviye T.O.6.5'in **a, b, c** bileşenlerinin üçünü de kapsar; seviyenin **odağı** farklıdır (§5).

**Birleşik seviye (L10, 6 görev):** T.O.6.20'yi yalnız §2.2'deki sınırlı yönüyle işler; her kod için ≥1 `model`/`guided` ve ≥1 `independent`/`transfer`; ilk görev Kelime Eşleştirme'ye atıf yapar ("Burada yabancı sözcüğün Türkçesini kaynaktan buluyorsun; Kelime Eşleştirme'de bu karşılıkları kendi yazında kullanacaksın").

**VAKA seviyeleri (5 görev):** hepsi `case`, hepsi yeni metin ve yeni sözcük, yardım yok; her vakada ≥2 tanık türü, ≥1 `kismen`/`yanlis` karar ve ≥1 yazma (Kimlik Kartı). L4'te ≥3 tanık türü; L7'de ters tanık ve geçici tahmin; L11'de sözlük dışı kaynak; L13'te ≥2 görevde birden çok bilinmeyen.

**Onarım (L14, 6 görev, `repair`):** en sık hatalara hedefli (Atak'ın tanıksız tahmini, Ezber'in arşive koşması ve ilk anlamı kopyalaması, yanlış tanık, komşu cümleyi okumama, çok genel/dar tahmin, yanlış karar, ters tanığı ters okuma, yetersiz bağlamda kesin iddia, tanıdık sözcüğü bilinmeyen sanma, Türkçe karşılık); yardım yalnız istenirse. **Sınav (L15, 10 görev, `exam`):** oyun dekorundan arınmış sade ekran (silüet, büro, çırak yok; metin numaralı cümlelerle, sözlük maddesi basılı alıntı olarak); yardım yok; biçimler: boşluk doldurma, açık uçlu soru, cümle tamamlama (s. 98, dinleme ikizinin önerisi), çoktan seçmeli, eşleştirme, iki bileşenli madde (doğru-yanlış); T.O.6.5 a/b/c'nin üçü ("İpucu", "Tahmin", "Kontrol" adımları); ≥3 tanık türü; ≥1 yazma; ≥3 farklı etkileşim türü; her görevde "Tahmin" "Kontrol"den önce.

## 4. Diğer Türkçe oyunlarıyla çakışma kontrolü
Defterdeki birincil sahiplik bağlayıcıdır. Kelime Dedektifi T.O.6.5'in **tek** birincil sahibidir (02 yalnız a bileşenini L17/L21 karşıtlığı olarak; 19 dinleme ikizi T.D.6.4'ü kendi kodu olarak kullanır).

| Oyun | Onun birincil alanı | Bu oyunla temas | Karar |
|---|---|---|---|
| 02 İki Anlamlı Dünya | T.O.6.19 söz sanatları, T.O.6.20 gerçek/mecaz/terim; T.O.6.5.a ikincil | bağlam ipucu, sözlük maddesi, tanıdık sözcüğün yeni anlamı | Burada sözcük **bilinmez**; soru "bu bağlamda hangi anlam türü?" değil "bu sözcük ne demek?"tir. Anlam türü etiketi, yaka/ada, köprü, kukla yok. Tanıdık sözcüğün yeni anlamı yalnız **iade** edilir (L9). 02'nin Sözlük Rafı tanıdık sözcüğün numaralı anlamını anlam türüyle seçer; Arşiv burada **kilitli tahmini doğrular** (karar + yargı). 02'nin gönderdiği bilim sözcükleri L9–L11'de çözülür. |
| 03 Kelime Eşleştirme | T.Y.6.15 yazıda sözcük seç-değiştir (eş/yakın/zıt, yabancı sözcüğün Türkçesi), yanlış anlamda kullanılanı düzeltme | yabancı sözcüğün Türkçesi | Burada Türkçesi yalnız kaynaktan **belirlenir** (okuma); öğrenci yazısına sözcük yerleştirmez, değiştirmez, eş/zıt eşleştirmez. L10'un ilk görevi 03'e atıf yapar. |
| 04 Deyimler Ülkesi | T.K.6.21/T.Y.6.16 örtük↔açık ifade üretimi | bilinmeyen deyim | Deyim hedef olamaz; s. 94'teki deyim/atasözü tahmin oyunu 04/05'in. |
| 05 Bilgelik Hazinesi | T.K.6.1/6.7/6.20 doğaçlama, atasözü | söz varlığı | Atasözü, kalıp söz, sözlü üretim yok. |
| 06 Mesaj Dedektifi | T.O.6.6, T.K.6.22, T.Y.6.17; DYS zıtlık/olumsuzluk | "yani", "ama/oysa" yakınında tanık | Tanık bir bağlantı ifadesi olamaz; bağlantı ifadesi/zıtlık ifadesi öğretilmez; çip değiştir-gör yok. 06'nın "bilinmeyen sözcük sorulmaz" kararıyla simetrik. |
| 07 Olay Zinciri | T.O.6.8, T.O.6.13; T.O.6.9 ikincil | Durum Tanığı | Durum tanığı yalnız sözcüğün anlamını taşır; neden/sonuç/amaç çıkarımı, hikâye unsurları sorulmaz. 07'nin "sözcük anlamı sorulmaz" kararıyla simetrik. |
| 08 Görev Planlayıcısı | T.O.6.24, konuşma planı/sunum | — | Plan, çözüm, sunum yok. |
| 09 Gizli Mesaj | T.O.6.15/6.16/6.21, T.Y.6.10 | önemli sözcük | Hedef "bilinmeyen" sözcüktür, "anahtar kelime" değildir; özet, bölüm yok. |
| 10 Hikâye Dedektifi | T.O.6.1/6.3/6.4/6.9/6.25, T.K.6.10, T.Y.6.6 | sözlük (yardımcı materyal), tahmin | 10'da sözlük **seçilen yardımcı materyaldir** (T.O.6.1.b) ve sözcük anlamı sorulmaz; burada kaynak yalnız **kontrol adımıdır**, materyal analizi puanlanmaz. İçerik tahmini (T.O.6.4), strateji seçimi, ana fikir yok. |
| 11 Kanıt Avcısı | T.O.6.22/6.23, T.K.6.16, T.Y.6.11–6.13 | "kaynak güvenilir mi?" | Kaynağın güvenilirliği yalnız `E_SOURCE` geri bildiriminde kısa kuraldır (oyun içi güvenli sayfa vs. imzasız not); değerlendirme ölçütü, jüri, yargı yok. |
| 12 Yazarlar Kulübü | T.O.6.14/6.17/6.18, T.Y.6.3 | "Tanım Tanığı" ↔ tanımlama (düşünceyi geliştirme yolu) | Tanım tanığı sözcüğün anlamını taşıyan ifadedir; "düşünceyi geliştirme yolu" adı ve metin yapısı sorulmaz. |
| 13 Sözcük Şehri | T.O.6.7 görsel anlam, T.Y.6.4 | görsel | Görsel tanık değildir; görsel okuma yok. |
| 14 Karakter Tasarımcısı | T.O.6.10/6.12, T.K.6.11, T.Y.6.7/6.9 | — | Karşılaştırma tablosu, bakış açısıyla yeniden yazma yok. |
| 15 Kim Kimdir? | T.O.6.11, T.K.6.12, T.Y.6.8 | "Ne?" yuvası (nesne, canlı…) | Eşkâl'in "Ne?" değerleri sabittir; ölçüt seçme, gruplama, grup adlandırma yok. |
| 16 Kelime Fabrikası | DYS kök-ek, yapım eki işlevi, ses olayları | parçası tanıdık sözcük | Parçadan anlam çıkarma tanık türü değildir; kök/ek adı geçmez (§2.3). |
| 17 Editör Masal | T.Y.6.18 yazım | Kimlik Kartı | Rubrik yazım ölçmez; metinler kusursuz. |
| 18 Noktalama Polisi | T.Y.6.18 noktalama, T.O.6.2 akıcı okuma | parantez/virgüllü açıklama tanığı | Noktalama, akıcılık ölçülmez; açıklama tanığının işareti öğretilmez. |
| 19 Radyo Dedektifi | bütün T.D (T.D.6.4 dinlerken bilinmeyen sözcük, `sozluk` aracı) | tahmin → sözlükte kontrol | Ses, pin, frekans, geri sarma yok; metin görünür; §3 "Okumaya özgülük". |
| 20 Hikâye Stüdyosu | T.Y.6.1/6.2/6.5/6.19, T.K.6.6/6.18 | yazılı ürün | Yaratıcı yazma yok; Kimlik Kartı çözümleme ürünüdür. |

**Yasak mekanikler (bu oyunda kullanılmaz):** gerçek/mecaz/terim sahnesi, yaka/ada gönderme, anlam köprüsü, söz sanatı kuklası, tanıdık sözcüğün numaralı anlamını anlam türüyle seçme (02); yazıda sözcük seç-değiştir, eş/yakın/zıt anlam eşleştirme, Türkçe karşılığı yazıda kullanma (03); örtük↔açık ifade dönüştürme, deyim anlamı (04); atasözü seçme, doğaçlama konuşma (05); bağlantı ifadesi çipi değiştir-gör, zıtlık/olasılık ifadesi öğretimi (06); vagon bağı, neden-sonuç zinciri, basit çıkarım (07); görev planı, sunum (08); anahtar kelime, özet, bölüm sıralama (09); fener rotası, içerik tahmini, okuma stratejisi/materyal seçimi analizi, konu/ana fikir (10); değerlendirme/eleştiri jürisi (11); metin yapısı söküp kurma, düşünceyi geliştirme yolu (12); görseli tek başına okuma (13); karakter/metin karşılaştırma tablosu (14); ölçüte göre gruplama ve adlandırma (15); kök-ek ayırma, ekten anlam çıkarma, ses olayları (16); yazım, noktalama, akıcılık ölçümü (17, 18); radyo/pin/frekans/ses kanıtı, geri sarma (19); yaratıcı yazma (20).

## 5. Seviye listesi (16 seviye, 99 görev: 84 özgün + 15 MEB yuvası)
Tema sırası programın 6. sınıf tema sırasıdır (s. 90–125). T.O.6.5 **her temanın** tablosundadır (s. 91, 97, 103, 109, 115, 121); bu yüzden her temada en az bir tam seviye vardır ve her tam seviye a-b-c döngüsünün tamamını **farklı bir odakla** işler (yeni sözcüklerle aynı alıştırmanın kopyası değildir). Açılışlar: tanık türü `tanim`, `aciklama` L1; `ornek`, `durum` L2; `ters` L5. Kaynak `sozluk` L1; `basvuru`, `ag`, `yetiskin` L8. Kesinlik `gecici` L6. Posta ayrımı (`unknown: false`) L9. Türkçe karşılık (`counterpart`) L10. Görevin eşkâlinde yalnız açılmış olanlar kullanılır.

| L | Seviye | Kodlar (bileşen; odak) | Tür | Görev | Tema |
|---:|---|---|---|---:|---|
| 1 | Eşkâl Bürosu: Tanık Aynı Cümlede | T.O.6.5 (a, b, c; tanım ve açıklama tanığı, yalnız hedef cümle) | tam | 6 | 1 Dilimizin Zenginliği |
| 2 | Önce ve Sonra: Komşu Cümleyi Yeniden Oku | T.O.6.5 (a, b, c; okuma penceresi; örnek ve durum tanığı) | tam | 6 | 1 |
| 3 | Arşiv Kapısı: Tahmini Doğrula, Gerekirse Düzelt | T.O.6.5 (a, b, c; c ağırlıklı: doğrulandı/kısmen/yanlış; birden çok numaralı anlamdan metne uyanı) | tam | 6 | 1 |
| 4 | VAKA 1 — Hattatın Kayıp Defteri | T.O.6.5 (≥3 tanık türü) | vaka | 5 | 1 |
| 5 | Ters Tanık ve Ön Bilgi: Eski Mektupların Sözcükleri | T.O.6.5 (a ağırlıklı; ters tanık, ön bilgi bağı) | tam | 6 | 2 Bağımsızlık Yolu |
| 6 | Bağlam Yetmezse: Geçici Tahmin | T.O.6.5 (a, b, c; yanıltıcı tanık, kesinlik derecesi, kaynak zorunluluğu) | tam | 6 | 3 Farklı Dünyalar |
| 7 | VAKA 2 — Uzak Diyar Gezi Defteri | T.O.6.5 (ters tanık + geçici tahmin) | vaka | 5 | 3 (+2) |
| 8 | Sözlükte Yoksa: Başvuru Kartı, Güvenli Sayfa, Yetişkine Danış | T.O.6.5 (c ağırlıklı; sözlük dışı kaynaklar) | tam | 6 | 4 İletişim ve Sosyal İlişkiler |
| 9 | Bilim Postası: Bilinmeyen mi, Tanıdık mı? | T.O.6.5 (a: posta ayrımı; b, c; İki Anlamlı Dünya'dan gelen sözcükler) | tam | 6 | 5 Bilim ve Teknoloji |
| 10 | Yabancı Sözcük, Türkçe Karşılık | T.O.6.5 (a, b, c); T.O.6.20 (b, sınırlı) | birleşik | 6 | 5 |
| 11 | VAKA 3 — Bilim Şenliği Bülteni | T.O.6.5 (sözlük dışı kaynak); T.O.6.20.b isteğe bağlı | vaka | 5 | 5 (+4) |
| 12 | Bir Metin, Üç Bilinmeyen: Çözülen Sözcük Tanık Olur | T.O.6.5 (a, b, c; birden çok bilinmeyen, çözüm sırası) | tam | 6 | 6 Lider Ruhlar |
| 13 | VAKA 4 — Gönüllüler Kampının Lideri | T.O.6.5 (≥2 görevde birden çok bilinmeyen) | vaka | 5 | 6 |
| 14 | Onarım Atölyesi: Atak ile Ezber'in Dosyaları | karma (T.O.6.5; T.O.6.20.b) | onarım | 6 | tekrar |
| 15 | Bağımsız Akademik Sınav | T.O.6.5 (a, b, c) | sınav | 10 | sınav |
| 16 | MEB Değerlendirme Yuvaları | kaynak/hak bekliyor | yuva | 15 | değerlendirme |

Notlar:
- 1. tema (s. 91): döngünün temeli üç tam seviyede kurulur (tanık → pencere → arşiv); Radyo L4 (dinleme ikizi) bunlara dayanır. Sözcükler temanın kavram alanından (dil, yazı, el sanatı, halk edebiyatı: hattat, ebru, mahya, âşık, cönk…).
- 2. tema (s. 97): eski mektup, anı, gazete küpürü; yumuşak tutulur (korku, şiddet betimi, can kaybı yok). Ters tanık burada açılır (ör. "Herkes telaşlıydı; o ise vakur, sessiz bekliyordu").
- 3. tema (s. 103): başka kültürlerden sözcükler; bağlamın **yetmediği** ve **yanıltıcı** tanıkların bulunduğu metinler. Vaka 2. ve 3. tema metinlerini birleştirir (iki ayrı vaka aynı kodu yalnız yeni sözcüklerle tekrar ederdi).
- 4. tema (s. 109): iletişim — mektup, ilan, duyuru, sohbet notu; "yetişkine danış" bu temada doğal (Hacer Hanım'a yazılı soru).
- 5. tema (s. 115): bilim ve teknoloji sözcükleri; 02'nin L17/L21 posta kutusu sözcükleri; yabancı kökenli yaygınlaşmamış sözcükler (L10). Vaka 4. tema iletişim metinlerini de kullanabilir.
- 6. tema (s. 121): liderlik metinleri (konuşma metni, biyografi, kamp günlüğü); birden çok bilinmeyen, çözülen sözcüğün ötekine tanık olması.
- Metin türleri: mektup, günlük, anı, gezi yazısı, hikâye, masal, fabl, haber, bilgi metni, deney günlüğü, biyografi, konuşma metni, afiş, ilan, duyuru, diyalog, şiir, cümle kartları; kaynak türleri: sözlük maddesi, başvuru kartı, güvenli sayfa, danışma notu (hepsi özgün).
- Toplam **84 özgün görev** (sahip aralığı 60–90); 150'ye zorlanmadı. Kapsam tek çıktı (üç bileşen) + sınırlı T.O.6.20; seviye sayısı tema dağılımından gelir.

**Görev kimlikleri** (bölümler paralel yazılır):
| Bölüm | Seviyeler | Görev | Metin (materyal) kimlikleri |
|---|---|---|---|
| A | L1–L5 | 001–029 (29) | K001–K079 |
| B | L6–L10 | 030–058 (29) | K080–K159 |
| C | L11–L15 | 059–090 (32) | K160–K239 |
| — | L16 | 091–105 (yazılmaz, yuva) | — |

Seviye → görev aralığı (betik denetler): L1 001–006 · L2 007–012 · L3 013–018 · L4 019–023 · L5 024–029 · L6 030–035 · L7 036–040 · L8 041–046 · L9 047–052 · L10 053–058 · L11 059–063 · L12 064–069 · L13 070–074 · L14 075–080 · L15 081–090.

## 6. Biçim
Her bölüm dosyası (`part-A.json` vb.):
```json
{ "materials": [ ... ], "tasks": [ ... ] }
```

### Metin (materyal)
```json
{ "id": "K001", "kind": "mektup|günlük|anı|gezi yazısı|hikâye|masal|fabl|haber|bilgi metni|deney günlüğü|biyografi|konuşma metni|afiş|ilan|duyuru|diyalog|şiir|cümle kartları|sözlük maddesi|başvuru kartı|güvenli sayfa|danışma notu",
  "mode": "öyküleyici|bilgilendirici|şiir|işlevsel|kaynak", "title": "başlık (cümle 0)", "theme": 1, "author": "kurmaca yazar/kaynak adı",
  "fiction": true,
  "facts": [ { "claim": "'anemometre' Türkçede kullanılan bir sözcüktür; rüzgârın hızını ölçen alettir.", "basis": "Güncel Türkçe Sözlük'te madde başı ve anlam denetimi (tanım kopyalanmadı); 6. sınıf fen düzeyi" } ],
  "sentences": [ { "n": 1, "p": 1, "text": "…" } ],
  "entry": { "word": "anemometre", "counterpart": "rüzgârölçer" } }
```
- 2–16 cümle, 10–240 kelime (15–220 hedef; dışı uyarı). `p` paragraf (1'den, artan). `cümle kartları`: birbirinden bağımsız kısa bağlamlar, her kart ayrı paragraf.
- **Kaynak metinleri** (`sözlük maddesi`, `başvuru kartı`, `güvenli sayfa`, `danışma notu`): `mode: "kaynak"`, `fiction: false`, `entry.word` (madde başı) zorunlu, `author` "özgün" sözcüğünü içerir. `sözlük maddesi`nde her numaralı anlam bir cümledir (n = anlam numarası). Anlam türü etiketi (mec., terim, gerçek) **konmaz**. `entry.counterpart` yalnız Türkçe karşılığı olan yabancı kökenli sözcükte (L10+). Danışma notu Hacer Hanım'ın kısa, özgün yazılı cevabıdır.
- **Olgu koruması (gerçek-bilgi kalkanı):** her kaynak metninin `facts`'ı boş olamaz ve bir `claim` madde başını (`entry.word`) içerir: sözcüğün gerçek Türkçede var olduğu ve verilen anlamın doğru olduğu, yazar tarafından güncel bir sözlükte **denetlenmiştir** (tanım kopyalanmaz, `basis`'e yazılır). `fiction: false` her metinde `facts` boş olamaz; 3+ basamaklı her sayı/yıl bir `facts.claim` içinde yer alır. Gerçek olgu ancak kesin ve yaygın biliniyorsa yazılır; bilim anlamları 6. sınıf ders kitapları düzeyinde doğrudur. Ünlü gerçek kişi adı geçerse betik uyarır (alıntı yok; öğretmen kontrolü).
- 6. sınıfa uygun doğal Türkçe; yazım ve noktalama kusursuz. Konu temaya uygun; kurmaca Türkçe adlar; marka, reklam, gerçek kişi alıntısı, gerçek URL, korku, şiddet yok.

### Görev
```json
{ "id": "001", "level": 1, "phase": "model|guided|guided_faded|diagnostic|independent|transfer|case|repair|exam",
  "outcomes": ["T.O.6.5"], "components": ["T.O.6.5.a", "T.O.6.5.b", "T.O.6.5.c"],
  "clueKinds": ["tanim"],
  "skill": "Hedef cümledeki tanım tanığından bilinmeyen sözcüğün anlamını tahmin edip sözlükte doğrulama",
  "material": "K001", "material2": ["K002"],
  "sketchCue": "Silüetin 'Ne işe yarar?' yuvası yalnız 'rüzgârın hızını ölçen' tanığıyla dolar; tahmin kilitlenince arşiv kapısı açılır…",
  "question": "Öğrenciye görünen görev metni",
  "mechanic": "eskal_panosu|okuma_penceresi|tanik_turu|on_bilgi_rafi|tahmin_kalibi|sozluk_arsivi|basvuru_masasi|posta_ayrimi|karsilik_rafi|kimlik_karti",
  "steps": ["öğrencinin sırayla yaptığı oyun içi işlemler"],
  "interaction": { "type": "adimli", "steps": [ … ], "sketch": { … } },
  "solution": "Doğru sonuç ve kısa gerekçe (öğretmen görür)",
  "evidence": { "sentences": [2], "quote": "metinden birebir kısa parça" },
  "rubric": ["yalnız yazma görevlerinde 3–5 ölçüt"],
  "hints": ["1 kural", "2 yöntem", "3 hayalet çözüm"],
  "feedback": { "E_NOEVIDENCE": "Bu yanlışın nedenini öğrenciye açıklayan cümle" },
  "repair": { "E_NOEVIDENCE": 1 },
  "help": "full|on_request|none",
  "source": "original" }
```
- `clueKinds`: sınav dışında zorunlu, eşkâldeki tanık türleri kümesine **eşit**; ∈ {tanim, aciklama, ornek, durum, ters}; yalnız açılmış olanlar. Sınavda görevin ölçtüğü tanık türleri.
- `components`: yalnız görevin `outcomes` kodlarının harfleri (T.O.6.5 a/b/c; T.O.6.20 yalnız b).
- **Bileşen → zorunlu kanıt** (betik denetler): T.O.6.5.a → eşkâlde ≥1 tanık (sınavda "İpucu" adımı); T.O.6.5.b → eşkâlde `guess` (sınavda "Tahmin" adımı); T.O.6.5.c → eşkâlde `check` + `final` (sınavda "Kontrol" adımı); T.O.6.20.b → eşkâlde `counterpart` + "Türkçesi" adımı. Tam/birleşik/vaka/onarım görevleri her zaman üç T.O.6.5 bileşenini taşır (döngü bölünmez); yalnız `model` görevi tek kritik adımı öğrenciye bırakabilir ama bileşenleri yine üçtür.
- **Rubrik:** `yazma` içeren her görevde 3–5 madde ve "tanık" ölçütü adıyla; Kimlik Kartı/yargı rubriği ayrıca "kaynak" ölçütünü içerir; T.O.6.20 rubriği "Türkçe karşılık" ölçütünü içerir. Hiçbir rubrik yeni sözcükle cümle kurmayı, yazım/noktalamayı ölçmez. Otomatik puan iddiası yok; `solution` örnek doğru cevaptır.
- **Gizlilik:** `yazma` görevinin `question` metni "cihazda" kaldığını söyler ("Kartın yalnız bu cihazda kalır; istersen silebilirsin.").
- `evidence` her görevde zorunlu: `sentences` (0 = başlık; `material2` listesinin ilk metni için `100 + n`, başlığı 100), `quote` ilgili cümlenin/başlığın **birebir** alt dizgesi. Sınav dışında her sözcük hedefinin cümlesi `evidence.sentences` içindedir.
- `material2`: kaynak metin(ler)inin listesi; eşkâldeki her `check.material` bu listede olmalıdır. Sınavda basılı sözlük alıntısı da `material2`'dir.
- Her yanlış seçeneğin/tuzağın bir `error` kodu, her kodun `feedback` cümlesi ve `repair` seviyesi vardır.
- **Onarım hiçbir zaman ileri seviyeyi göstermez:** `repair[e]` ≤ görevin seviyesi ve hedef bir **öğretim seviyesidir** (tam, birleşik ya da onarım; vaka/sınav/yuva değil). Varsayılan onarım seviyesi görevin seviyesinden büyükse görev daha önceki, en yakın öğretim seviyesini yazar.
- Yardım: `model`, `guided` → `full`; `guided_faded`, `diagnostic`, `repair` → `on_request`; `independent`, `transfer`, `case`, `exam` → `none`.
- `diagnostic`: Atak ve Ezber'in iki dosyası `interaction.shown.solutions` (`[{by, steps}]`) içinde; "hatalı adım + neden" seçimi `options` ile.
- `independent`, `transfer`, `case`, `exam` görevlerinin metni, kaynak metinleri ve hedef sözcükleri daha önce hiçbir görevde kullanılmamıştır. Tam/birleşik seviyede en az 3 farklı metin.
- Yalnız ad/sayı/sözcük değiştirilmiş kopya görev yok; aynı metindeki görevler farklı hedef sözcüğü ya da farklı tanık türünü sorar.
- Başka oyunların alanları (`audioCue`, `broadcast`, `swapCue`, `functions`, `dys`, `chainCue`, `relations`, `routeCue`, `meanings`, `strategies`, `ownLog`, `stageCue`, `senses`, `figures`) ve blokları (`pin`, `mark`, `swap`, `hook`, `link`, `route`, `stage`) reddedilir.

### Etkileşim (kanonik biçim)
Radyo Dedektifi §6 kanonik biçiminin aynısıdır; ortak blok farklıdır: Radyo'nun `pin`'i, Mesaj'ın `mark`/`swap`'ı, Olay Zinciri'nin `hook`/`link`'i, Hikâye'nin `route`'u, İki Anlamlı Dünya'nın `stage`'i yerine **`sketch`** (Eşkâl Panosu — cevabın parçası). Saf eşkâl türü **`eskal`**. Sözlü kayıt (`kayit`) yoktur.

**Ortak alanlar (her türde, iç içe adımlarda da)**
- `type` ∈ `secim | coklu_secim | eskal | siniflama | eslestirme | siralama | tablo | yazma | adimli`.
- `sketch` (sınav dışında zorunlu, sınavda yasak; görevde tek kez — üst düzeyde ya da bir adımda):
  ```json
  { "words": [
      { "target": { "sentence": 2, "text": "anemometre" },
        "unknown": true,
        "window": [1, 2, 3],
        "witnesses": [ { "sentence": 2, "text": "rüzgârın hızını ölçen", "kind": "tanim" },
                       { "sentence": 3, "text": "çatıdaki küçük çanaklar", "kind": "ornek" } ],
        "prior": { "text": "Termometre de bir şeyi ölçer: sıcaklığı.", "witness": 0 },
        "features": { "tur": { "value": "nesne", "witness": 1 }, "islev": { "value": "rüzgârın hızını ölçmek", "witness": 0 } },
        "guess": "Rüzgârın hızını ölçen bir alet",
        "certainty": "guclu|gecici",
        "check": { "source": "sozluk|basvuru|ag|yetiskin", "material": "K002", "sense": 1, "verdict": "dogrulandi|kismen|yanlis" },
        "final": "Rüzgârın hızını ölçmeye yarayan alet",
        "counterpart": "rüzgârölçer" },
      { "target": { "sentence": 5, "text": "fare" }, "unknown": false, "send": "İki Anlamlı Dünya" } ],
    "play": "Kararlar bitince silüet ne olur (geri bildirim)",
    "traps": [ { "word": 0, "witness": { "sentence": 1, "text": "sabah erkenden" }, "error": "E_CLUE", "why": "…" },
               { "word": 0, "kind": { "witness": 0, "value": "ornek" }, "error": "E_CLUEKIND", "why": "…" },
               { "word": 0, "feature": { "name": "tur", "value": "canli" }, "error": "E_FEATURE", "why": "…" },
               { "word": 0, "guess": "Rüzgârda dönen oyuncak", "error": "E_ILLOGICAL", "why": "…" },
               { "word": 0, "sense": 2, "error": "E_FIRSTSENSE", "why": "…" },
               { "word": 0, "verdict": "yanlis", "error": "E_VERDICT", "why": "…" },
               { "word": 0, "source": "ag", "error": "E_SOURCE", "why": "…" },
               { "word": 0, "window": [2], "error": "E_WINDOW", "why": "…" },
               { "word": 0, "certainty": "guclu", "error": "E_OVERCLAIM", "why": "…" },
               { "word": 0, "unknown": true, "error": "E_NEWSENSE", "why": "…" },
               { "word": 0, "counterpart": "hava ölçer", "error": "E_COUNTERPART", "why": "…" },
               { "target": { "sentence": 2, "text": "çatıdaki" }, "error": "E_TARGET", "why": "…" } ],
    "prompts": ["yuva etiketleri (isteğe bağlı)"] }
  ```
  - `target` o cümlenin birebir alt dizgesidir; en çok iki sözcük; deyim kalıbı içinde olamaz.
  - `unknown: true` → `window` (hedef cümleyi içeren ardışık cümleler; hedeften en çok 2 uzak; başlık 0 girebilir), `witnesses` ≥1 (her biri `{sentence, text, kind}`, pencerede, birebir alt dizge, hedeften farklı, bağlantı ifadesinin kendisi değil), `features` ≥2 (`tur` zorunlu; ad ∈ {tur, islev, ozellik, yer}; her biri `{value, witness}`, `tur` değeri ∈ {nesne, canli, kisi, yer, eylem, nitelik, duygu, olay, kavram}), `guess`, `check`, `final` zorunlu; `prior` isteğe bağlı (`{text, witness}`); `certainty` isteğe bağlı (yalnız L6'dan `gecici`); `counterpart` yalnız T.O.6.20 görevinde ve kaynak `entry.counterpart` ile aynı.
  - `check.material` görevin `material2` listesindedir ve türü kaynağa uyar (`sozluk` → sözlük maddesi, `basvuru` → başvuru kartı, `ag` → güvenli sayfa, `yetiskin` → danışma notu); `entry.word` hedefle aynı sözcüktür (çekim ekli olabilir); `sense` o kaynak metninde bir cümle numarasıdır. `verdict` ≠ `dogrulandi` ise `final` ≠ `guess`.
  - `unknown: false` (L9'dan) → yalnız `target`, `unknown`, `send: "İki Anlamlı Dünya"`; tanık, tahmin, kaynak yok. Her görevde en az bir `unknown: true` sözcük bulunur.
  - Tuzak: tek bir alanı doğru cevaptan **farklı** bir alternatifle verir (`witness`, `kind`, `feature`, `guess`, `sense`, `verdict`, `source`, `window`, `certainty`, `unknown`, `counterpart`) ya da yanlış hedef (`target`; o cümlede, doğru hedeflerden farklı). `model` dışındaki aşamalarda en az bir tuzak.
- `shown` (isteğe bağlı): `solutions` (`[{by, steps}]`), `items`, `cards` (gösterilen sözlük satırı, danışma notu vb.).
- `label` (isteğe bağlı): adımın kısa adı (zorunlu adlar: "İpucu", "Tahmin", "Kontrol", "Yargı", "Türkçesi").
- Her `error` aşağıdaki tablodandır, görevin `feedback` ve `repair` alanında bulunur ve yanında `why` vardır.

**Türler** (Radyo/Mesaj/Olay Zinciri/Hikâye/İki Anlamlı Dünya ile aynı kurallar)
| Tür | Alanlar | Kural |
|---|---|---|
| `secim` / `coklu_secim` | `options: [ {id, text, correct:true} \| {id, text, error, why} ]` | `secim` tam 1, `coklu_secim` en az 2 doğru; "Tahmin" adımında ≥3 seçenek |
| `eskal` | `sketch` | saf eşkâl görevi |
| `siniflama` / `eslestirme` | `items`, `slots`, `key: {itemId: slotId \| null}`, `traps` | `key` her kartı tam bir kez kapsar (tanık türü rozetleri, posta ayrımı, uyum) |
| `siralama` | `items`, `key: {order, discard}`, `traps` | `order + discard` her kartı tam bir kez (çözüm sırası, L12) |
| `tablo` | `rows`, `cols`, `key: {row: {col: bool}}`, `traps: [{row, col, value, error, why}]` | her hücre dolu; uyum tablosu (tahmin × tanık), iki bileşenli maddeler |
| `yazma` | `slots`, `answer`, `traps: [{pattern, error, why}]` | görevde `rubric` 3–5 |
| `adimli` | `steps: [ {type, label?, …} ]` | en az 2 adım; iç içe `adimli` yok; "Tahmin" "Kontrol"den önce |

**Örnek (`adimli` + `sketch`, L1 rehberli)**
```json
{ "type": "adimli",
  "steps": [ { "type": "secim", "label": "Tahmin", "options": [
                 {"id":"a","text":"Yazıyı güzel yazma sanatıyla uğraşan usta","correct":true},
                 {"id":"b","text":"Kitapları rafa dizen görevli","error":"E_ILLOGICAL","why":"Tanık 'kamış kalemiyle harfleri süsleyen' diyor; rafa dizmek bu tanığa uymaz."},
                 {"id":"c","text":"Kâğıt satan esnaf","error":"E_ILLOGICAL","why":"Tanık bir şey satmaktan değil, harfleri süslemekten söz ediyor."} ] },
             { "type": "secim", "label": "Kontrol", "options": [
                 {"id":"a","text":"Doğrulandı: arşivdeki 1. anlam tahminimle aynı","correct":true},
                 {"id":"b","text":"Yanlış: tahminim arşivle uyuşmuyor","error":"E_VERDICT","why":"Arşivdeki anlam da güzel yazı sanatının ustasından söz ediyor; tahminin doğrulandı."} ] } ],
  "sketch": { "words": [ { "target": {"sentence": 2, "text": "hattat"}, "unknown": true, "window": [2],
                           "witnesses": [ {"sentence": 2, "text": "kamış kalemiyle harfleri süsleyen", "kind": "aciklama"} ],
                           "features": { "tur": {"value": "kisi", "witness": 0}, "islev": {"value": "harfleri süsleyerek yazmak", "witness": 0} },
                           "guess": "Yazıyı güzel yazma sanatıyla uğraşan usta",
                           "check": {"source": "sozluk", "material": "K002", "sense": 1, "verdict": "dogrulandi"},
                           "final": "Güzel yazı sanatının ustası" } ],
              "play": "Silüete kamış kalem ve mürekkep hokkası çizilir; arşiv damgası DOĞRULANDI basar.",
              "traps": [ {"word": 0, "witness": {"sentence": 2, "text": "Dedem"}, "error": "E_CLUE", "why": "'Dedem' kimden söz edildiğini söyler; 'hattat'ın ne demek olduğunu söylemez."} ] } }
```

### Hata kodları (yalnız bunlar)
| Kod | Anlam | Varsayılan onarım |
|---|---|---|
| E_TARGET | bilinmeyen sözcük yerine yanındaki/bilinen sözcüğü hedef alma | 1 |
| E_NOEVIDENCE | tanık göstermeden tahmin (Atak); doğru tahmin bile ustalık sayılmaz | 1 |
| E_CLUE | sözcük hakkında bilgi vermeyen ifadeyi tanık sayma ya da asıl tanığı kaçırma | 1 |
| E_CLUEKIND | tanığın türünü yanlış adlandırma (tanım/açıklama/örnek/durum/ters) | 1 |
| E_FEATURE | eşkâl özelliğini tanığa dayanmadan ya da yanlış doldurma ("Ne?" yuvası dahil) | 1 |
| E_ASSUME | bağlamla çelişen kişisel çağrışımı/ön bilgiyi anlam sanma | 1 |
| E_ILLOGICAL | tanıklardan birine uymayan tahmin | 1 |
| E_SKIPGUESS | tahmin etmeden kaynağa koşma, kaynaktan kopyalama (Ezber) | 1 |
| E_WINDOW | yalnız hedef cümleye bakıp öncesini/sonrasını okumama ya da tanığı pencere dışında arama | 2 |
| E_FIRSTSENSE | kaynakta metne bakmadan ilk anlamı seçme | 3 |
| E_VERDICT | tahmin ile kaynak anlamını yanlış karşılaştırma (yanlışı "doğrulandı" sayma ya da tersi) | 3 |
| E_NOCORRECT | kaynakla çelişen tahmini düzeltmeden bırakma, ilk tahmine inat | 3 |
| E_SCOPE | çok genel ("bir şey", "bir alet") ya da çok dar (tek örneğe bağlı) tahmin | 3 |
| E_COUNTER | ters tanığı benzerlik gibi okuma (anlamı tersine kurma) | 5 |
| E_OVERCLAIM | bağlam yetmezken kesin anlam iddia etme; yanıltıcı tanığa güvenme | 6 |
| E_SOURCE | kontrole uymayan kaynak (imzasız not, ilgisiz sayfa) ya da sözlükte yoksa kontrolden vazgeçme | 8 |
| E_NEWSENSE | tanıdık sözcüğün yeni anlamını bilinmeyen sözcük sanma ya da tersi (sınır: 02) | 9 |
| E_COUNTERPART | Türkçe karşılığı kaynaktan yanlış belirleme ya da yabancı sözcüğün anlamıyla karıştırma | 10 |
| E_CHAIN | çözülen sözcüğü öteki bilinmeyene tanık yapmama, çözüm sırasını yanlış kurma | 12 |

### Doğrulama ve birleştirme
- `python validate.py part-A.json [part-B.json …]` → 0 hata olmadan bölüm kabul edilmez. Yazım sırasında `--partial` seviye toplam denetimlerini (görev sayısı, aşama sırası, bileşen kapsamı, vaka kapsamı, tanık/karar dengesi, açılış seviyesinde tanıtım, sözcük tekrarı) atlar; kabul `--partial` olmadan yapılır.
- Betiğin ek kuralları: `sketchCue` her görevde; `sketch` sınav dışı her görevde zorunlu, sınavda yasak; eşkâl geçerliliği (birebir hedef/tanık, pencere, özellik→tanık, tahmin, kaynak türü ve madde başı, anlam numarası, karar→yargı, tuzak farklılığı); `clueKinds` = eşkâl kümesi; açılış sırası (tanık türü, kaynak, kesinlik, posta ayrımı, karşılık); Tahmin→Kontrol sırası; bileşen → zorunlu kanıt; T.O.6.20 yalnız b, L10/L11/L14 ve T.O.6.5 ile; başka her kod reddedilir; yazma/rubrik/gizlilik kuralları; onarım seviyesi ≤ görev seviyesi ve öğretim seviyesi; görev kimliği seviye aralığında, metin kimliği bölüm aralığında; öğrenci metninde dinleme aracı, başka oyunun aracı, bağlantı ifadesi öğretimi, üretim talimatı, gerçek ağ/sohbet ve kapsam dışı terim (anlam türü sınıflama, 5. sınıf söz varlığı, kök-ek, söz sanatları, başka oyunların konuları) reddedilir; deyim hedef olamaz; tanık bağlantı ifadesi olamaz; kaynak metinlerinde olgu kalkanı ve "özgün"; taze aşamalarda yeni metin ve yeni sözcük; sözcük en çok iki görevde; vaka ve sınav kapsamı.
- `python build.py` → `tasks.json` + `LEVELS.md` + `LEVEL_LISTESI.md` + 15 `meb_slot` (L16, 091–105; `source: meb_pending`). Deneme için `--allow-missing`.

## 7. Durum
Plan = şartname. Görev metinleri, oyun kodu, görsel/ses, SM-X810 dokunmatik testi, öğretmen incelemesi ve öğrenci denemesi ayrı kanıt ister; yapılmadan "tamamlandı" denmez. Gerçek öğrenci doğrulaması yoktur. `validate.py` ve `build.py` yalnız depo dışında 2 görevlik örnekle sınandı.

## 8. Açık sorular (sahip kararı bekliyor; varsayılan uygulanır)
1. **T.O.6.20 ikincil** — defterde bileşen belirtilmemiş. Varsayılan: yalnız b, yalnız "yabancı kökenli yaygınlaşmamış sözcüğün Türkçesini **kaynaktan belirleme**" (s. 42 ortak açıklama), L10 birleşik + L11/L14; gerçek/mecaz/terim hiç yok. (02 §8.3 bu kalemi 02'nin zorunlu kapsamı dışında bırakmıştı; 03 yazıda kullanımı alır.) Alternatif: defterden çıkar, L10'u T.O.6.5 tam seviyesine çevir.
2. **Hedef birimi** — Varsayılan: tek sözcük ya da deyimleşmemiş en çok iki sözcüklü grup (kuluçka makinesi); deyim, atasözü, kalıp söz yok.
3. **Sözcük parçasından anlam** (DYS.DO.6.1–6.3, s. 199 → 16) — Varsayılan: tanık türü değil, öğretilmez; parçası tanıdık hedeflerde tahmin bağlam tanığına dayanmak zorunda. Alternatif: 16 yazıldıktan sonra L14'e "parça + bağlam" onarım kartı.
4. **Ters Tanık** — 06'nın zıtlık ifadeleriyle ve 5. sınıf zıt anlamla karışma riski. Varsayılan: tanık bir **durum**dur, bağlaç değil; "zıt anlam" adı öğrenciye gösterilmez.
5. **Uydurma sözcük** (bağlam ipucu öğretiminde yaygın) — Varsayılan: kullanılmaz (yanlış söz varlığı); hepsi gerçek, sözlükte denetlenmiş sözcük.
6. **Yetişkine danışma** (c: "ebeveyn veya öğretmenden yardım") — Varsayılan: oyun içi Hacer Hanım'ın özgün danışma notu + öğrencinin yazdığı soru kartı cihazda kalır; gerçek yetişkine gösterme isteğe bağlı ebeveyn panelinden. Gerçek mesajlaşma yok.
7. **Görev sayısı** 84 özgün (+15 yuva) — Varsayılan: kabul (60–90 aralığı). Daha ince sürüm istenirse L7 ve L13 vakaları kaldırılıp 74'e inilebilir.
8. **Eş sesli kelime** (defter: önceki sınıf tekrarı/zenginleştirme) — Varsayılan: bu oyunda yok (Radyo duyulan eş sesliyi, 5. sınıf ön testini 03 alır).
