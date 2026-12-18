# Olay Zinciri (G06-03-07) — görev yazım şartnamesi

Durum: **şartname (LEVEL_PLAN_STANDARD §1 adım 2)**. Görevler henüz yazılmadı. Biçim ve sıkılık, sahip onaylı örnek Radyo Dedektifi'ni (`../radio-detective/SPEC.md`) ve Mesaj Dedektifi'ni (`../message-detective/SPEC.md`) izler; farklar bu belgede açıkça yazılıdır. Sahiplik `../OUTCOME_LEDGER.json` (öneri, sahip onayı bekliyor) ile bağlıdır. Plan yazılmış içerik değildir, oynanabilir oyun değildir; gerçek öğrenci/öğretmen doğrulaması yoktur.

## 1. Resmî kaynak (doğrulandı)
- Program: Ortaokul Türkçe Dersi Öğretim Programı (Türkiye Yüzyılı Maarif Modeli), 2026-2027 uygulaması.
- URL: https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf
- SHA-256: f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a (defter, Radyo ve Mesaj SPEC ile aynı dosya; 247 sayfa; yeniden hesaplandı 2026-12-19). Sayfa numarası = PDF sırası = basılı numara.
- Kullanılan sayfalar: 9. Tablo Okuma s. 39 (T.O.6.8, T.O.6.9), s. 40 (T.O.6.13), s. 41 (T.O.6.14 metin yapıları, T.O.6.16); 6. sınıf temaları s. 90–125 (3. tema s. 102–107, 4. tema s. 108–113, 5. tema s. 114–119, 6. tema s. 120–125); Ek 1 dil yapıları s. 199 (6. sınıf), s. 201 (7. sınıf); bağlantı ifadeleri sütunu s. 51, 55.
- Alıntılar yalnız kazanım adı, süreç bileşeni ve kısa açıklama parçalarıdır. Bütün metinler ve görevler **özgündür** (`"source": "original"`). Hiçbir özgün görev "MEB sorusu" diye etiketlenmez.
- Eski (2019) program kullanılmaz.

## 2. Kapsam — yalnız 6. sınıf

### 2.1 Birincil (ölçülen) kodlar
| Kod | Resmî ad (s.) | Bileşen (PDF birebir) | Açıklama / 6. sınıf notu | Tema tablosu |
|---|---|---|---|---|
| T.O.6.13 | "Öyküleyici metinde hikâye unsurlarını belirlemeye yönelik çözümleme yapabilme" (s. 40) | a "Şahıs ve/veya varlık kadrosunu, mekânı, zamanı ve olay örgüsünü belirler." · b "Hikâye unsurları arasındaki ilişkiyi belirler." | Ortak açıklama **yok**, 6. sınıf sütun notu **yok** (s. 40). Tema notu s. 105: "öyküleyici metinde hikâye unsurlarını ve metnin bölümlerini belirlemelerine yönelik çalışmalar yapılır (T.O.6.13., T.O.6.16.)". Ölçme s. 104: "kavram haritası çalışması yapılabilir". Destekleme s. 107 (ayrıca s. 113, 119): "öyküleyici metinlerdeki kişi, yer, zaman vb. yapılara ilişkin unsurların yer aldığı kavram ya da hikâye haritası gibi şemalar". | yalnız 3. tema (s. 103) |
| T.O.6.8 | "Basit çıkarımlar yoluyla metnin derin anlamını belirleyebilme" (s. 39) | a "Metnin sınırlı bir bölümünden ve varsa görselden yararlanarak bağlama dair ipuçlarını bulur." · b "Ön bilgileri ve ipuçlarından hareketle anlamı belirler." | **Ortak açıklama** (T.O.5.8–T.O.8.7 için aynı; 6. sınıfa özgü sütun notu yok, s. 39): kanıt "metnin sınırlı bir bölümünden [bir veya birkaç cümle, bir paragraf, vurgulama şekilleri (italik, koyu, renkli, altı çizili vb.)] veya o sınırlı bölüme eşlik eden bir görselden" toplanır; "metinden kanıt göstermesi ve ön bilgilerinden yola çıkarak uygun gerekçe sunması beklenir"; içerik: "metnin yardımcı düşüncelerini, metnin sınırlı bölümünde geçen bir düşünce veya olaydan hareketle doğrudan verilmeyen nedeni, koşulu, amacı, sonucu, ihtimali; kahramanın amacını, belirli bir davranışının sebebini, anlık duygu ve düşüncelerini, belirli özelliklerini vb." Tema notları s. 111 (T.D.6.6 ile), s. 117. Ölçme s. 110: "boşluk doldurma, açık uçlu soru, çoktan seçmeli soru vb." | 4. tema (s. 109), 5. tema (s. 115) |

**T.O.6.8 içeriğinin tam kapsamı** (PDF listesi → oyundaki `relation`):
| PDF öğesi (s. 39) | `relation` | Seviye |
|---|---|---|
| doğrudan verilmeyen neden | `neden` | L6 (giriş), L7 |
| doğrudan verilmeyen sonuç | `sonuc` | L6 (giriş), L9 |
| doğrudan verilmeyen amaç (olay/eylemin amacı) | `amac` | L13 |
| doğrudan verilmeyen koşul | `kosul` | L14 |
| doğrudan verilmeyen ihtimal | `ihtimal` | L15 |
| kahramanın amacı | `kahraman_amaci` | L10 |
| belirli bir davranışının sebebi | `davranis_sebebi` | L10 |
| anlık duygu ve düşünceleri | `duygu`, `dusunce` | L11 |
| belirli özellikleri | `ozellik` | L11 (sınırlı: tek davranış → tek özellik) |
| yardımcı düşünceler | `yardimci_dusunce` | L16 (bilgilendirici metin) |
| vurgulama şekilleri, görsel | kanıt kaynağı (`style`, `visual`) | her T.O.6.8 seviyesi |

Yalnız zaman sırasını gösteren `sonra` ilişkisi (olay örgüsü, L2) bir çıkarım türü değildir; "önce olan neden değildir" ayrımı (L8) için karşıt ilişki olarak kullanılır.

### 2.2 İkincil (sınırlı) kodlar
| Kod | Birincil sahip | Bu oyunda sınır |
|---|---|---|
| T.O.6.9 üst düzey çıkarım (s. 39; tema 4 s. 109, 5 s. 115, 6 s. 121) | G06-03-10 Hikâye Dedektifi | **Yalnız** zincirin bütününden (≥2 paragrafa yayılan kanıt) doğrudan verilmeyen **sonuç**, **kahramanın amacı**, **bir davranışın sebebi** (`sonuc`, `kahraman_amaci`, `davranis_sebebi`, `amac`). Konu, ana fikir, ana duygu, karakter özellikleri (bütünden) **yok** — Hikâye Dedektifi'nin döngüsü. Yalnız L18 (birleşik), L19 (vaka), L20 (onarım), L21 (sınav). Amaç: öğrenci "sınırlı bölüm mü, bütün mü?" ayrımını yapar (`E_PARTIAL`). |
| T.O.6.16 metnin bölümleri (s. 41; tema 3) | G06-03-09 Gizli Mesaj | **Kullanılmaz.** Bileşen a (serim-düğüm-çözüm / giriş-gelişme-sonuç) ve b (bölümlerin bağlantısı) 09'un çekirdek döngüsüdür; defterin bu oyun için yasak mekaniği "metin bölümlerini sıralama (G06-03-09)" ile çelişir. Sahibe defterden çıkarılması önerilir (Mesaj Dedektifi'nin T.O.6.11 kararıyla aynı gerekçe). `validate.py` reddeder. |

### 2.3 Kapsam dışı (kullanma)
| Kalem | Neden | Kaynak | Eylem |
|---|---|---|---|
| Sebep-sonuç metin yapısı (ve problem-çözüm) | T.O.7.13, 7. sınıf sütunu; 6. sınıf: tanıtıcı, karşılaştırma-zıtlık (T.O.6.14 → G06-03-12) | s. 41 | kaldır |
| "çünkü, bu yüzden, bu nedenle, bundan dolayı, dolayısıyla, böylece, mademki…" sebep-sonuç bağlantı ifadelerini öğretme/ölçme | Sebep-sonuç ifade etme: T.K.7.23/T.Y.7.18 sütunu (s. 51, 55), DYS.DO.7.12/DYS.KY.7.12 (s. 201). Not: "çünkü, bu nedenle, dolayısıyla" 6. sınıf Ek 1'de **DYS.KY.6.7 değerlendirme ifade etme** maddesinde de geçer (s. 199; sahibi G06-03-11, ölçülmez) | s. 51, 55, 199, 201 | kaldır; ilişki bağlaçla değil **vagon bağlantısıyla** (`link.relation`) gösterilir |
| Neden-sonuç / amaç-sonuç **cümlesi yazma** (v7 L4 "İki olayla kendi neden-sonuç cümleni yaz") | Yazma kodu bu oyunun değil; amaç-sonuç dil yapısı DYS.DO.5.7 (5. sınıf) | s. 198 | kaldır; gerekçe defteri "Kanıt / Ön bilgi / Çıkarım" çerçevesiyle |
| Bağlantı ifadesinin mantıksal sonucundan çıkarım (eğer, yalnız, belki, galiba…) | T.O.6.8 ikincil kullanımı G06-03-06 Mesaj Dedektifi L13 | Mesaj SPEC §2.3 | başka oyunda |
| Metin bölümleri (serim-düğüm-çözüm, giriş-gelişme-sonuç), bölüm sıralama | T.O.6.16 → G06-03-09 | s. 41 | başka oyunda |
| Doğrudan verilmeyen konu, ana fikir, ana duygu; bütünden karakter özellikleri | T.O.6.9 → G06-03-10 | s. 39 | başka oyunda |
| Doğrudan **yazılı** bilgi (tanım, yönerge, açık mesaj) | T.O.6.6 → G06-03-06 | s. 39 | yalnız "yazıyor mu / çıkarıyor muyum" karşıtlığında |
| Yardımcı düşünce/örneklerin **değerlendirilmesi**, düşünceyi geliştirme yolları | T.O.6.22 → G06-03-11; T.O.6.18 → G06-03-12 | s. 41, 43 | yalnız yardımcı düşünceyi **bulma** (çıkarım) |
| Kişi/karakter karşılaştırma, bakış açısıyla yeniden yazma | T.O.6.10, T.O.6.12 → G06-03-14 | s. 40 | başka oyunda |
| Ölçüte göre gruplama, grup adlandırma | T.O.6.11 → G06-03-15 | s. 40 | başka oyunda |
| Hikâye üretme, geriye dönüş/beklenmedik son **kurgulama** | T.Y.6.5, T.K.6.6 → G06-03-20 | — | yalnız okunan metindeki sırayı **belirleme** (L3) |
| Metinde verilen probleme alternatif çözüm | T.O.6.24 → G06-03-08 | s. 44 | başka oyunda |
| 1. ve 2. tema | T.O.6.8 ve T.O.6.13 bu temaların tablolarında yok (s. 91, 97) | s. 91, 97 | bu temalara seviye konmaz |

## 3. Oyun kurgusu
**Zincir Ekspresi.** Masal Kavşağı'nda her metin bir demiryolu hattıdır. Metindeki her olay bir **vagon**dur (olay kartı); vagonlar **kancalarla** birbirine bağlanır ve her kancanın üstünde bağın türü yazılıdır: *neden, sonuç, amaç, koşul, ihtimal, kahramanın amacı, davranış sebebi, duygu, düşünce, özellik, yardımcı düşünce*; hikâye haritasında ayrıca *sonra, zaman, mekân, şahıs*. Bazı vagonlar **hayalet vagondur**: metin onları söylemez, ama hat onlarsız yürümez. Öğrenci, hayalet vagonun içini metnin **sınırlı bir bölümündeki ipucu** ile **ön bilgisini** birleştirerek doldurur, kancanın türünü ve yönünü seçer, kanıtı **Kanıt Kancası**yla metne bağlar ve **"Kalkış!"** düğmesine basar. Tren hattı boydan boya gezer ve hikâyeyi canlandırır; bağ yanlışsa tren yumuşakça **Tutarsızlık Sinyali**nde durur ve sinyal lambası **neyin** tutmadığını gösterir (ör. "Bu vagon önce geliyor ama sonrakini doğurmuyor"). Kaza, can kaybı, korku yoktur.

Rehber karakter: **Makas** (konuşan makasçı robot; model görevlerinde sesli düşünür). Çırak makasçılar: **Ray** ve **Düdük** (tanı görevlerinde iki çözüm getirir, biri hatalı). Kurmaca kişi adları Türkçe ve çeşitlidir; gerçek kişi, marka, reklam, satın alma, süre baskısı, can kaybı yoktur. Açık sohbet yok; öğrencinin yazdığı gerekçe cihazda kalır, yüklenmez.

**Neden diğer iki dedektif oyununun kopyası değil:** Radyo'da ipucu **ses**le gelir, döküm gizlidir; Mesaj'da metin görünür ve çıkarım **tek bir bağlantı ifadesi çipinin** değişmesine dayanır. Burada metin görünür, bağlaç değiştirilmez; çıkarımın dayanağı **içerik ipucu + ön bilgi**dir ve cevap bir **ilişki ağı** (hangi vagon, hangi kanca türü, hangi yön) olarak kurulur. `radyo`, `pin`, `frekans`, `degistir_gor`, `mercek` araçları burada yoktur.

### Oyun araçları (HTML, dokunmatik, Android tablet SM-X810)
Bütün hedefler ≥48 CSS px; her sürüklemeye dokun-seç alternatifi; yatay öncelik; metin paneli solda hep görünür, hat sağda; ses kapatılabilir; "Kalkış!" animasyonu atlanabilir (≤4 sn) ve hareket azaltma tercihine uyar; yazma ekran klavyesi ya da S Pen ile (el yazısı tanıma zorunlu değil).

| Araç (`mechanic`) | Ne yapar |
|---|---|
| `zincir` | **Hat Tezgâhı (çekirdek).** Metindeki olay vagonları rayda; boş vagon yuvası (hayalet vagon) ve boş kanca. Öğrenci vagonun içeriğini seçer/yazar, kancanın türünü (ilişki rafı) ve yönünü (ok) ayarlar, "Kalkış!" ile dener. Cevap `interaction.link` + "Vagon" adımıdır. |
| `kanca` | **Kanıt Kancası.** Kanca ipinin boyu **sınırlıdır**: T.O.6.8 görevlerinde yalnız bir paragraf ya da en çok 3 ardışık cümleye, metindeki vurgulu (italik/koyu/renkli/altı çizili) sözcüğe ya da o bölüme eşlik eden görsele uzanır (s. 39 "sınırlı bölüm"). Kanca atılmadan "Kalkış!" açılmaz. `interaction.hook`. |
| `kopru` | **Çıkarım Köprüsü.** İki taş: **ipucu taşı** (metinden, kancayla) + **ön bilgi taşı** (kart rafından ya da yazılı); ikisi doğruysa köprü kurulur ve hayalet vagon karşıya geçer. Yanlış ön bilgi taşında köprü sallanır ve hangi taşın tutmadığını söyler (T.O.6.8.a + b'nin açık adımı). |
| `harita` | **Hikâye Haritası (kavram haritası, s. 104/107).** Şahıs/varlık kadrosu, mekân, zaman, olay örgüsü istasyonları; kartları doğru istasyona taşır (T.O.6.13.a). |
| `geri_sar` | **Zaman Makarası.** İki ray: *anlatım sırası* (metindeki sıra) ve *olay sırası* (gerçekleşme sırası). Geriye dönüş ya da sonradan anlatılan vagonu doğru yere taşır (T.O.6.13.a olay örgüsü + b zaman-olay ilişkisi). Paragraf değil **olay kartı** sıralanır. |
| `kopma_testi` | **Kopma Testi.** Bir hikâye unsurunu (mekân, zaman, şahıs) başka bir kartla değiştirir; hattaki hangi kancaların **koptuğunu** işaretler ve nedenini seçer (T.O.6.13.b). Yalnız analiz: yeni hikâye yazılmaz. |
| `kahraman_penceresi` | **Kahraman Penceresi.** Kahramanın vagonuna amaç bayrağı, düşünce balonu ya da duygu yüzü takılır; *o andaki* duygu/düşünce ile *kalıcı* özellik ayrı raflardadır (T.O.6.8 kahraman öğeleri). |
| `ihtimal_dallari` | **İhtimal Dalları.** Hattın ucunda dallanan olası devamlar; öğrenci her dalı "metne göre olası / metne aykırı / metinde zaten yazılı" diye budar ve kanıt kancasıyla gerekçelendirir. İhtimal **içerik ipucundan** gelir, bağlaçtan değil. |
| `destek_iskelesi` | **Destek İskelesi.** Bilgilendirici metinde bir paragrafın örnek/ayrıntı kartları iskeleyi taşır; tepedeki **yazılmamış** yardımcı düşünce levhası öğrencinin çıkarımıdır (T.O.6.8 yardımcı düşünce). Ana fikir sorulmaz. |
| `gerekce_defteri` | **Makasçı Defteri.** Üç satırlı açık uçlu gerekçe: *Kanıt (metinden) · Ön bilgim · Çıkarımım*. Transfer/sınav ürünü; 3–5 ölçütlü rubrik, otomatik puan yok, öğretmen/ebeveyn onayı. |

### Etkileşim özelliği: bağ kurma (`chainCue` + `interaction.link`)
Radyo'daki `audioCue`'nun ve Mesaj'daki `swapCue`'nun karşılığı:
- Her görevde `chainCue` (dolu metin) zorunludur: cevabın neden **kâğıt testinde değil, hattı kurup çalıştırarak** bulunduğunu söyler (hangi vagon hayalet, hangi kanca türü ve yönü, "Kalkış!"ta tren ne yapar, yanlış bağda sinyal neyi gösterir).
- Görevlerin **en az yarısında** etkileşim bir `link` bloğu taşır ve bu blok **cevabın parçasıdır** (ilişki türü + yön; `validate.py` kabulde zorunlu tutar). T.O.6.8 seviyelerinin `model` görevleri ve L2–L4 `model` görevleri `link` taşır.
- Bağlantının türü **bağlaçla değil kanca etiketiyle** gösterilir: vagon kartları ve seçenekler "çünkü/bu yüzden" içermez; ilişki `relation` alanındadır. Böylece 7. sınıf sebep-sonuç bağlantı ifadeleri öğretilmeden ilişki öğretilir.

### Rastgele denemeyle ustalık yok
- Cevap = **vagon içeriği + kanca türü/yönü + kanıt kancası**; üçü birlikte doğru olmadan halka "tamam" sayılmaz.
- "Kalkış!" yalnız üç parça yerleştikten sonra açılır; deneme sayısı kaydedilir. Bağımsız, transfer, vaka ve sınav görevlerinde tren **cevaptan sonra** çalışır (geri bildirim), cevaptan önce değil.
- Yanlışta aynı seçenek tekrar seçtirilmez; önce sinyal (hatanın nedeni, `feedback`) gösterilir, sonra aynı ilişkiden **farklı metinle** mini görev gelir.
- Seviye ustalığı: bağımsız görev + farklı metindeki ikinci görev (transfer ya da vaka), yardımsız ve kanıtlı doğru. Doğru vagon + yanlış kanıt (`E_EVIDENCE`) ustalık vermez.
- Doğru çıkarımın eşdeğerleri kabul edilir: `neden(A→B)` ile `sonuc(B→A)` aynı bağdır (doğrulayıcı tuzakta bu eşdeğeri reddeder).

### Aşama düzeni (Kademeli Sorumluluk Devri)
**Tam seviye (6 görev, sıra sabit):** `model` (Makas çözer, öğrenci bir kritik adımı yapar: kancayı atar ya da kanca türünü seçer) → `guided` (her adımda ipucu açık) → `guided_faded` (ipucu yalnız istenirse) → `diagnostic` (Ray ve Düdük iki çözüm getirir, biri hatalı; öğrenci hatalı adımı ve nedenini bulur) → `independent` (daha önce kullanılmamış metin, yardım yok; cevap ve gerekçe ayrı değerlendirilir) → `transfer` (başka tür metin — ör. hikâye → haber, fabl → bilgi metni — ya da gerekçe defteri ürünü; yardım yok).

**Birleşik seviye (L18, 8 görev):** başka oyunun birincil sahibi olduğu T.O.6.9'u yalnız bu oyuna özgü yönüyle (zincirin bütününden sonuç/amaç/davranış sebebi) işler; her kod için ≥1 `model`/`guided` ve ≥1 `independent`/`transfer`; ilk görev Hikâye Dedektifi'ne atıf yapar ("Hikâye Dedektifi'nde metnin bütününden derin anlamı buldun; burada yalnız hattın bütününden doğrudan yazılmayan sonucu çıkarıyorsun"; konu/ana fikir sözcükleri görev metninde geçmez, betik reddeder).

**VAKA seviyeleri (5 görev):** hepsi `case`, hepsi yeni metin, yardım yok, temanın bütün ilişki gruplarını ve kodlarını karıştırır.

**Onarım (L20, 6 görev, `repair`):** en sık hatalara hedefli (yazılanı çıkarım sanma, kanıtsız aşırı çıkarım, önce olanı neden sanma, yönü ters kurma, varsayım); yardım yalnız istenirse. **Sınav (L21, 10 görev, `exam`):** oyun dekorundan arınmış sade ekran (tren yok, ilişki etiketi yine seçilir); yardım yok; s. 110'daki ölçme biçimleri (boşluk doldurma, açık uçlu, çoktan seçmeli) ve s. 104'teki kavram haritası birlikte.

## 4. Diğer Türkçe oyunlarıyla çakışma kontrolü
Defterdeki birincil sahiplik bağlayıcıdır. Olay Zinciri T.O.6.8 ve T.O.6.13'ün **tek** birincil sahibidir.

| Oyun | Onun birincil alanı | Bu oyunla temas | Karar |
|---|---|---|---|
| 01 Kelime Dedektifi | T.O.6.5 bilinmeyen sözcük + sözlük | metinde bilinmeyen sözcük | Sözcük anlamı sorulmaz; metinler 6. sınıf söz varlığıyla; sözlük aracı yok. |
| 02 İki Anlamlı Dünya | T.O.6.19/6.20; T.O.6.8 ikincil | mecazdan çıkarım | Metinler gerçek anlamlı; mecaz/söz sanatı ipucu olarak kullanılmaz. |
| 03 Kelime Eşleştirme | T.Y.6.15 sözcük seç-değiştir | — | Sözcük değiştirme yok. |
| 04 Deyimler Ülkesi | T.K.6.21/T.Y.6.16 açık↔örtük ifade | "örtük anlam" | Örtük ifade **üretimi**/deyim çevirisi yok; burada örtük olan **olaylar arası ilişki**dir. |
| 05 Bilgelik Hazinesi | atasözü, doğaçlama konuşma | — | Atasözü/konuşma yok. |
| 06 Mesaj Dedektifi | T.O.6.6, T.K.6.22, T.Y.6.17; T.O.6.8 ikincil | T.O.6.8, "yazılı mı?" | Bağlantı ifadesinden çıkarım yok: `kosul`/`ihtimal` görevlerinde kanıt cümlesinde şart/olasılık/sınırlandırma ifadesi (eğer, yeter ki, belki, galiba, yalnızca…) **olamaz** (betik reddeder). Doğrudan yazılı bilgi yalnız karşıt olarak (`E_LITERAL`). Mesaj'ın yasak listesi "neden-sonuç zinciri (07)" ile simetrik. |
| 08 Görev Planlayıcısı | T.O.6.24 alternatif çözüm, sunum; T.O.6.8 ikincil | amaç | Amaç **çıkarımı** burada; plan kurma, alternatif çözüm, sunum yok. |
| 09 Gizli Mesaj | T.O.6.15/6.16/6.21 | sıralama | Bölüm (paragraf) sıralama, serim-düğüm-çözüm, özet, anahtar kelime yok. `geri_sar` yalnız **olay kartı** sıralar. T.O.6.16 kullanılmaz. |
| 10 Hikâye Dedektifi | T.O.6.9 üst düzey çıkarım, okuma stratejisi | T.O.6.9 ikincil | Yalnız L18–L21'de, yalnız bütünden sonuç/amaç/davranış sebebi; konu, ana fikir, ana duygu, karakter özellikleri yok. 10'un yasak listesi "sınırlı bölümden basit çıkarım zinciri (07)" ile simetrik. |
| 11 Kanıt Avcısı | T.O.6.22/6.23, DYS.KY.6.7; T.O.6.8 ikincil | yardımcı düşünce, kanıt | Yardımcı düşünceyi **bulma** burada (defter 11'in kapsam dışı notu); değerlendirme/eleştiri, olumlu-olumsuz yargı yok. "çünkü" (DYS.KY.6.7) öğretilmez. |
| 12 Yazarlar Kulübü | T.O.6.14/6.18, T.Y.6.3; T.O.6.13 ikincil | hikâye unsurları | Metin yapısı, paragraf türü, düşünceyi geliştirme yolu yok. 12 hikâye unsurunu yalnız yazı iskeleti için ikincil kullanır. |
| 13 Sözcük Şehri | T.O.6.7 görsel anlam | görsel | Görsel yalnız sınırlı bölüme eşlik eden kanıt (s. 39); görseli tek başına okuma yok. |
| 14 Karakter Tasarımcısı | T.O.6.10/6.12; T.O.6.13 ve T.O.6.9 ikincil | kahraman | Karakter karşılaştırma tablosu, bakış açısıyla yeniden yazma, karakter profili yok. `ozellik` yalnız tek davranıştan tek özellik (sınırlı bölüm, kanıtlı). |
| 15 Kim Kimdir? | T.O.6.11 sınıflandırma | `harita` istasyonları | Harita istasyonları **sabit** (kadro/mekân/zaman/olay örgüsü — T.O.6.13.a); ölçüt seçme, grup adlandırma yok. |
| 16 Kelime Fabrikası | DYS kök-ek | — | Ek/kök yok. |
| 17 Editör Masal | yazım | — | Yazım sorulmaz; metinler kusursuz. |
| 18 Noktalama Polisi | noktalama, akıcı okuma | — | Noktalama/sesli okuma ölçülmez. |
| 19 Radyo Dedektifi | bütün T.D; T.D.6.6 sesli ipucu, T.D.6.11 radyo tiyatrosu | okuma ikizleri T.O.6.8/6.13 | Ses, döküm gizleme, pin, frekans yok; metin görünür. Radyo §4 tablosu T.D.6.6 ve T.D.6.11 ikizi olarak bu oyunu gösterir — tutarlı. |
| 20 Hikâye Stüdyosu | T.Y.6.1/6.5, T.K.6.6; T.O.6.13 ikincil | hikâye unsurları, geriye dönüş | Hikâye yazma ve geriye dönüş **kurgulama** yok; yalnız okunan metinde belirleme. |

**Yasak mekanikler (bu oyunda kullanılmaz):** bağlantı ifadesi değiştirme / çip değiştir-gör (06); bağlantı ifadesinin mantıksal sonucundan çıkarım (06); görev planı, alternatif çözüm, sunum (08); metin bölümlerini sıralama, serim-düğüm-çözüm, özet, anahtar kelime (09); konu/ana fikir/ana duygu çıkarımı, okuma stratejisi seçimi (10); değerlendirme/eleştiri jürisi (11); metin yapısı söküp kurma (12); görseli tek başına okuma (13); karakter karşılaştırma, bakış açısıyla yeniden yazma (14); ölçüte göre gruplama (15); radyo/pin/frekans/ses kanıtı (19); deyim/atasözü, eş-zıt anlam, mecaz sahnesi (02–05); yaratıcı hikâye yazma (20); yazım-noktalama düzeltme (17, 18); sebep-sonuç bağlaçlı cümle kurma (7. sınıf).

## 5. Seviye listesi (22 seviye, 143 görev: 128 özgün + 15 MEB yuvası)
Tema sırası programın 6. sınıf tema sırasıdır (s. 90–125). T.O.6.13 yalnız 3. tema, T.O.6.8 4. ve 5. tema tablosundadır; 1–2. temaya seviye konmaz. 6. temada T.O.6.8/6.13 tabloda yoktur: L18 T.O.6.9 (6. tema tablosunda, s. 121) ile birleşik, L19 sarmal tekrar vakasıdır (Mesaj'ın T.O.6.6'yı 4–6. temada sarmal kullanması gibi). İlişkiler aşağıdaki sırayla açılır; bir görevin `relations` alanı ve `link.relation` yalnız açılmış ilişkileri içerir.

| L | Seviye | Kodlar (bileşen odağı) | İlişkiler (açılan) | Tür | Görev | Tema |
|---:|---|---|---|---|---:|---|
| 1 | Kadro ve Sahne İstasyonu | T.O.6.13 (a: kadro, mekân, zaman) | — | tam | 6 | 3 Farklı Dünyalar |
| 2 | Olay Örgüsü Rayı | T.O.6.13 (a: olay örgüsü) | `sonra` | tam | 6 | 3 |
| 3 | Zaman Makarası: Geri Saran Anlatıcı | T.O.6.13 (a olay örgüsü; b zaman-olay) | `zaman` | tam | 6 | 3 |
| 4 | Kopma Testi: Unsurlar Arası Bağ | T.O.6.13 (b) | `mekan`, `sahis` | tam | 6 | 3 |
| 5 | VAKA 1 — Saat Kulesi Durağı | T.O.6.13 (a + b) | önceki | vaka | 5 | 3 |
| 6 | Çıkarım Köprüsü: Yazıyor mu, Çıkarıyor muyum? | T.O.6.8 (a, b) | `neden`, `sonuc` | tam | 6 | 4 İletişim ve Sosyal İlişkiler |
| 7 | Gizli Neden | T.O.6.8 | (neden derinleşir) | tam | 6 | 4 |
| 8 | Önce Oldu Diye Neden Olmaz | T.O.6.8, T.O.6.13 (b) | `neden` ↔ `sonra` | tam | 6 | 4 |
| 9 | Görünmeyen Sonuç | T.O.6.8 | (sonuç derinleşir) | tam | 6 | 4 |
| 10 | Kahramanın Amacı ve Davranış Sebebi | T.O.6.8, T.O.6.13 (b: şahıs-olay) | `kahraman_amaci`, `davranis_sebebi` | tam | 6 | 4 |
| 11 | Kahraman Penceresi: Anlık Duygu ve Düşünce | T.O.6.8 | `duygu`, `dusunce`, `ozellik` | tam | 6 | 4 |
| 12 | VAKA 2 — Kayıp Mektup Hattı | T.O.6.8, T.O.6.13 | 4. tema grupları | vaka | 5 | 4 |
| 13 | Amaç İzi | T.O.6.8 | `amac` | tam | 6 | 5 Bilim ve Teknoloji |
| 14 | Gizli Koşul | T.O.6.8 | `kosul` | tam | 6 | 5 |
| 15 | İhtimal Dalları | T.O.6.8 | `ihtimal` | tam | 6 | 5 |
| 16 | Destek İskelesi: Yardımcı Düşünce | T.O.6.8 | `yardimci_dusunce` | tam | 6 | 5 |
| 17 | VAKA 3 — Bilim Fuarı Hattı | T.O.6.8 (+ T.O.6.13 sarmal) | 5. tema grupları | vaka | 5 | 5 |
| 18 | Parçadan Bütüne | T.O.6.8, T.O.6.9 (ikincil, sınırlı) | açılmış | birleşik | 8 | 6 Lider Ruhlar |
| 19 | VAKA 4 — Liderin Uzun Yolu | T.O.6.8, T.O.6.13, T.O.6.9 | karma (≥3) | vaka | 5 | 6 |
| 20 | Onarım Atölyesi: Yazılan mı, Çıkardığım mı? | T.O.6.8, T.O.6.13, T.O.6.9 | karma | onarım | 6 | tekrar |
| 21 | Bağımsız Akademik Sınav | T.O.6.8, T.O.6.13 (+ T.O.6.9 isteğe bağlı) | karma | sınav | 10 | sınav |
| 22 | MEB Değerlendirme Yuvaları | kaynak/hak bekliyor | — | yuva | 15 | değerlendirme |

Notlar:
- L1–L4 T.O.6.13'ü bileşen bileşen açar (kavram haritası s. 104, hikâye haritası s. 107); L5 a ve b'yi birlikte ister.
- L6 çıkarımın kendisini öğretir: aynı metinde *yazılı* bağ (gri vagon, çıkarım gerekmez) ile *hayalet* bağ ayrılır; "ipucu + ön bilgi = çıkarım" köprüsü burada kurulur. L7 ve L9 neden/sonucu çok ipuçlu, çeldiricili metinlerde derinleştirir.
- L8 programın katalog yanılgısıdır ("Zaman sırası tek başına nedensellik değildir"): `sonra` ile `neden` kancaları yan yana sınanır.
- `ozellik` (L11) yalnız tek bir davranıştan tek özellik, kanıt ≤3 cümle; karakter profili/karşılaştırma yok (14 ve 10 ile sınır).
- L16 bilgilendirici metinlerle (5. tema: bilim ve teknoloji) yardımcı düşünce; diğer 5. tema seviyelerinde öyküleyici + bilgilendirici karışık.
- Toplam 128 özgün görev; 150'ye zorlanmadı.

**Görev kimlikleri** (bölümler paralel yazılır):
| Bölüm | Seviyeler | Görev | Metin (materyal) kimlikleri |
|---|---|---|---|
| A | L1–L7 | 001–041 (41) | Z001–Z039 |
| B | L8–L15 | 042–088 (47) | Z040–Z079 |
| C | L16–L21 | 089–128 (40) | Z080–Z119 |
| — | L22 | 129–143 (yazılmaz, yuva) | — |

Seviye → görev aralığı: L1 001–006 · L2 007–012 · L3 013–018 · L4 019–024 · L5 025–029 · L6 030–035 · L7 036–041 · L8 042–047 · L9 048–053 · L10 054–059 · L11 060–065 · L12 066–070 · L13 071–076 · L14 077–082 · L15 083–088 · L16 089–094 · L17 095–099 · L18 100–107 · L19 108–112 · L20 113–118 · L21 119–128.

## 6. Biçim
Her bölüm dosyası (`part-A.json` vb.):
```json
{ "materials": [ ... ], "tasks": [ ... ] }
```

### Metin (materyal)
```json
{ "id": "Z001", "kind": "hikâye|masal|fabl|anı|günlük|mektup|haber|bilgi metni|biyografi|gezi yazısı|deney günlüğü|tiyatro metni|çizgi roman|efsane|söyleşi",
  "mode": "öyküleyici|bilgilendirici", "title": "…", "theme": 3, "author": "kurmaca yazar adı",
  "sentences": [ { "n": 1, "p": 1, "text": "…", "style": [ { "text": "cümlede birebir geçen parça", "kind": "italik|koyu|renkli|altı çizili" } ] } ],
  "visual": [ { "n": 2, "desc": "o cümleye/bölüme eşlik eden görsel (isteğe bağlı)" } ],
  "events": [ { "id": "e1", "text": "kısa olay kartı (öğrenci dili, bağlaçsız)", "sentences": [1, 2] } ] }
```
- 3–14 cümle, 40–220 kelime (30–240 dışı hata değil, uyarı); `p` paragraf numarası (1'den, artan); T.O.6.9 görevinin metni en az 2 paragraftır. 6. sınıfa uygun doğal Türkçe; yazım ve noktalama kusursuz.
- `events`: metinde **yazılı** olayların kartları (hayalet vagon buraya yazılmaz; o, görevdeki "Vagon" adımının cevabıdır). Kart metni bağlaç içermez.
- Konu temaya uygun; kurmaca Türkçe adlar; marka, reklam, gerçek kişi alıntısı, korku, şiddet yok. Gerçek olgu ancak kesin ve yaygın biliniyorsa.
- Metin hikâyenin doğal akışında "çünkü" vb. içerebilir; ama bir T.O.6.8/6.9 görevinin **kanıt cümlesinde** hedef ilişki sebep-sonuç/amaç ifadesiyle açıkça kurulmuşsa o görev çıkarım değildir (betik reddeder).

### Görev
```json
{ "id": "036", "level": 7, "phase": "model|guided|guided_faded|diagnostic|independent|transfer|case|repair|exam",
  "outcomes": ["T.O.6.8"], "components": ["T.O.6.8.a", "T.O.6.8.b"],
  "relations": ["neden"],
  "skill": "Sınırlı bölümden doğrudan verilmeyen nedeni çıkarma",
  "material": "Z021", "material2": "Z022",
  "chainCue": "Islak ayakkabı vagonu ile ertelenen maç vagonu arasında hayalet vagon var; doğru vagon ve 'neden' kancası takılınca tren sahaya varıp tribünde açılan şemsiyeleri gösteriyor; 'sonra' kancasında sinyal 'önce olmak yetmez' diye yanıyor",
  "question": "Öğrenciye görünen görev metni",
  "mechanic": "zincir|kanca|kopru|harita|geri_sar|kopma_testi|kahraman_penceresi|ihtimal_dallari|destek_iskelesi|gerekce_defteri",
  "steps": ["öğrencinin sırayla yaptığı oyun içi işlemler"],
  "interaction": { "type": "adimli", "steps": [ … ], "hook": { "targets": [3] }, "link": { … } },
  "solution": "Doğru sonuç ve kısa gerekçe (öğretmen görür)",
  "evidence": { "sentences": [3], "quote": "metinden birebir kısa parça" },
  "rubric": ["yalnız yazma görevlerinde 3–5 ölçüt"],
  "hints": ["1 kural", "2 yöntem", "3 hayalet çözüm"],
  "feedback": { "E_SEQUENCE": "Bu yanlışın nedenini öğrenciye açıklayan cümle" },
  "repair": { "E_SEQUENCE": 8 },
  "help": "full|on_request|none",
  "source": "original" }
```
- `relations`: görevin öğrettiği/ölçtüğü ilişkiler ∈ {sonra, zaman, mekan, sahis, neden, sonuc, kahraman_amaci, davranis_sebebi, duygu, dusunce, ozellik, amac, kosul, ihtimal, yardimci_dusunce}; yalnız o seviyede açılmış olanlar (açılış: sonra L2, zaman L3, mekan/sahis L4, neden/sonuc L6, kahraman_amaci/davranis_sebebi L10, duygu/dusunce/ozellik L11, amac L13, kosul L14, ihtimal L15, yardimci_dusunce L16). T.O.6.8/T.O.6.9 taşıyan ya da `link` içeren görevde zorunlu ve boş olamaz; `link.relation` bu listede olmalı.
- `components`: T.O.6.8.a/.b, T.O.6.9.a/.b, T.O.6.13.a/.b ve yalnız görevin `outcomes` kodlarından.
- `evidence` her görevde zorunlu; `quote` ilgili cümle metninin **birebir** alt dizgesidir (ikinci metin `material2` cümleleri `100 + n`). Görsel kanıt için ek alan `"visual": n` (o cümlenin görseli).
- **Sınırlı bölüm kuralı (T.O.6.8, T.O.6.9'suz):** kanıt cümleleri aynı paragrafta **ya da** en çok 3 ardışık cümle içindedir. **Bütün kuralı (T.O.6.9):** kanıt en az 2 paragrafa yayılır.
- **Çıkarım kuralı:** T.O.6.8/6.9 görevinde `label: "Vagon"` taşıyan bir adım (seçim ya da yazma) zorunludur; doğru vagon metni metinde birebir geçemez (geçiyorsa yüzey anlamdır — G06-03-06). Kanıt cümlesi hedef ilişkiyi sebep-sonuç/amaç ifadesiyle (çünkü, bu yüzden, bu nedenle, bundan dolayı, dolayısıyla, bu sebeple, sebebiyle, nedeniyle, yüzünden, sonucunda, amacıyla) açıkça kuramaz.
- `material2` (isteğe bağlı): tek kimlik ya da liste.
- Her yanlış seçeneğin/tuzağın bir `error` kodu, her kodun `feedback` cümlesi ve `repair` seviyesi vardır.
- Yardım: `model`, `guided` → `full`; `guided_faded`, `diagnostic`, `repair` → `on_request`; `independent`, `transfer`, `case`, `exam` → `none`.
- `diagnostic`: Ray ve Düdük'ün iki çözümü `interaction.shown.solutions` (`[{by, steps}]`) ya da `shown.items` içinde; "hatalı adım + neden" seçimi `options` ile.
- Yazma içeren her görevde 3–5 maddelik `rubric`; `solution` örnek doğru cevaptır; otomatik puan iddiası yok. Rubrik "çünkü" kullanımını ödüllendirmez/cezalandırmaz; Kanıt · Ön bilgi · Çıkarım üçlüsünü ölçer.
- `independent`, `transfer`, `case`, `exam` görevlerinin metni (ve `material2`) daha önce hiçbir görevde kullanılmamıştır. Tam/birleşik seviyede en az 3 farklı metin.
- Yalnız ad/sayı değiştirilmiş kopya görev yok; aynı metindeki görevler farklı ilişkiyi ya da farklı bağı sorar.

### Etkileşim (kanonik biçim)
Radyo Dedektifi §6 kanonik biçiminin aynısıdır; ortak bloklar farklıdır: Radyo'nun `pin`'i yerine **`hook`** (kanıt kancası, hedefler **cümle** numarası), ek olarak **`link`** (vagon bağı — cevabın parçası). Saf kanca türü `pin` yerine **`kanca`**. Sözlü kayıt (`kayit`) bu oyunda yoktur (T.K kodu yok).

**Ortak alanlar (her türde, iç içe adımlarda da)**
- `type` ∈ `secim | coklu_secim | kanca | siniflama | eslestirme | siralama | tablo | yazma | adimli`.
- `hook` (isteğe bağlı): `{ "targets": [cümle no], "traps": [ { "sentence": n, "error", "why" } ], "prompts": ["…"] }`. Hedefler metnin cümle numaraları (ikinci metin `100 + n`); tuzak cümlesi hedef olamaz. Saf kanca görevi: `{ "type": "kanca", "hook": {…} }`.
- `link` (isteğe bağlı; tek nesne ya da liste): `{ "from": "e2", "to": "x", "relation": "neden", "run": "Kalkış!'ta tren ne yapar", "traps": [ { "relation": "sonra", "error": "E_SEQUENCE", "why": "…", "run": "sinyal ne gösterir (isteğe bağlı)" }, { "from": "x", "to": "e2", "error": "E_DIRECTION", "why": "…" } ] }`.
  - Düğümler: metnin `events` kimlikleri (`material2` olayları da) ya da hayalet vagon `x`, `x1`, `x2`, `x3`. `x` kullanan bağda `label: "Vagon"` adımı zorunludur (hayalet vagonun içeriği orada seçilir/yazılır).
  - Anlam: `relation`, **from'un to'ya göre** rolüdür (`neden`: from, to'nun nedenidir; `sonuc`: from, to'nun sonucudur; `amac`: from, to'nun amacıdır; `kosul`: from, to'nun koşuludur; `ihtimal`: from, to'dan sonra olası bir devamdır; `kahraman_amaci`/`davranis_sebebi`/`duygu`/`dusunce`/`ozellik`: from, to vagonundaki kahramanın amacı/davranış sebebi/anlık duygusu/düşüncesi/özelliğidir; `yardimci_dusunce`: from, to paragrafının/örneğinin taşıdığı yardımcı düşüncedir; `sonra`: from'dan sonra to olur; `zaman`/`mekan`/`sahis`: from unsuru, to olayını mümkün kılar/biçimlendirir).
  - Eşdeğerlik: `neden(A→B)` ≡ `sonuc(B→A)`. Tuzak, doğru bağın kendisi ya da eşdeğeri olamaz.
  - Tuzak en az bir alanı (`from`, `to`, `relation`) değiştirir; değişmeyen alanlar doğru bağdan alınır.
- `shown` (isteğe bağlı): öğrenciye gösterilen malzeme: `solutions` (`[{by, steps}]`), `items`, `swapped` (kopma testinde değiştirilen unsur kartı: `{ "element": "mekan|zaman|sahis", "from": "…", "to": "…" }`).
- `label` (isteğe bağlı): adımın kısa adı (zorunlu adlar: "Vagon" hayalet vagon içeriği; "Ön bilgi" köprünün ön bilgi taşı).
- Her `error` aşağıdaki tablodandır, görevin `feedback` ve `repair` alanında bulunur ve yanında `why` vardır.

**Türler** (Radyo/Mesaj ile aynı kurallar)
| Tür | Alanlar | Kural |
|---|---|---|
| `secim` / `coklu_secim` | `options: [ {id, text, correct:true} \| {id, text, error, why} ]` | `secim` tam 1, `coklu_secim` en az 2 doğru |
| `kanca` | `hook` | saf kanıt kancası |
| `siniflama` / `eslestirme` | `items`, `slots`, `key: {itemId: slotId \| null}`, `traps` | `key` her kartı tam bir kez kapsar (`harita` istasyonları, `ihtimal_dallari` dalları) |
| `siralama` | `items`, `key: {order, discard}`, `traps` | `order + discard` her kartı tam bir kez (`geri_sar`, olay örgüsü) |
| `tablo` | `rows`, `cols`, `key: {row: {col: bool}}`, `traps: [{row, col, value, error, why}]` | her hücre dolu; tuzak değeri doğrudan farklı (`kopma_testi`: kopar/kopmaz) |
| `yazma` | `slots`, `answer`, `traps: [{pattern, error, why}]` | görevde `rubric` 3–5 (`gerekce_defteri`) |
| `adimli` | `steps: [ {type, label?, …} ]` | en az 2 adım; iç içe `adimli` yok |

Tuzak biçimleri Radyo §6 ile aynıdır (`{item, slot}`, `{slot, empty:true}`, `{text}`; sıralamada `{order}`, `{item, slot:"order"|"discard"}`).

**Örnek (`adimli` + `link` + `hook`)**
```json
{ "type": "adimli",
  "steps": [ { "type": "secim", "label": "Vagon", "options": [
                 {"id":"a","text":"Gece boyunca yağmur yağmış.","correct":true},
                 {"id":"b","text":"Ece maça geç kalmış.","error":"E_OVERREACH","why":"Metinde Ece'nin geç kaldığına dair ipucu yok."} ] },
             { "type": "secim", "label": "Ön bilgi", "options": [
                 {"id":"a","text":"Çok ıslak çim sahada top yuvarlanmaz, oyuncular kayar.","correct":true},
                 {"id":"b","text":"Maçlar her zaman öğleden sonra oynanır.","error":"E_KNOWLEDGE","why":"Bu bilgi ipucuyla (çamurlu saha) bağlantılı değil."} ] } ],
  "hook": { "targets": [2, 3], "traps": [ {"sentence": 1, "error": "E_EVIDENCE", "why": "1. cümle yalnız maçın saatini söylüyor."} ] },
  "link": { "from": "x", "to": "e3", "relation": "neden", "run": "Tren çamurlu sahaya varır, hakem düdüğünü cebine koyar.",
            "traps": [ {"relation": "sonra", "error": "E_SEQUENCE", "why": "Yağmur önce yağdı; ama soru, maçın ertelenmesine neyin yol açtığı."},
                       {"from": "e3", "to": "x", "error": "E_DIRECTION", "why": "Maçın ertelenmesi yağmuru doğurmaz; ok ters."} ] } }
```

### Hata kodları (yalnız bunlar)
| Kod | Anlam | Varsayılan onarım |
|---|---|---|
| E_ELEMENT | şahıs/varlık kadrosu, mekân ya da zamanı karıştırma (ör. anılan ama olayda yer almayan kişiyi kadroya alma) | 1 |
| E_PLOT | betimleme/düşünceyi olay sanma ya da olay örgüsünden olay atlama | 2 |
| E_ORDER | anlatım sırasını olay sırası sanma; geriye dönüşü kaçırma | 3 |
| E_RELATION | unsur ile olay arasındaki bağı kuramama (mekân/zaman/şahıs değişince olayın değişmeyeceğini sanma) | 4 |
| E_LITERAL | metinde yazılı olanı tekrar etme; çıkarım yapmama | 6 |
| E_OVERREACH | ipucunun izin verdiğinden fazlasını ya da ipucusuz çıkarım | 6 |
| E_KNOWLEDGE | ön bilgiyi kullanmama ya da ipucuyla ilgisiz ön bilgi | 6 |
| E_EVIDENCE | doğru çıkarım ama yanlış/eksik kanıt ya da sınırlı bölüm dışına kanca | 6 |
| E_CAUSE | doğrudan verilmeyen nedeni yanlış belirleme | 7 |
| E_SEQUENCE | önce olanı neden sanma (zaman sırası ≠ nedensellik) | 8 |
| E_DIRECTION | bağın yönünü ters kurma (sonucu neden sanma) | 8 |
| E_RESULT | doğrudan verilmeyen sonucu yanlış belirleme | 9 |
| E_CHAR_AIM | kahramanın amacı ile davranış sebebini karıştırma ya da yanlış belirleme | 10 |
| E_FEELING | anlık duygu/düşünceyi yanlış belirleme ya da kalıcı özellik sanma | 11 |
| E_AIM | amacı nedenle karıştırma; gerçekleşen sonucu amaç sanma | 13 |
| E_CONDITION | gerekli koşulu yanlış belirleme ya da koşulu neden sanma | 14 |
| E_POSSIBILITY | olası olanı kesin, metne aykırı olanı olası sanma | 15 |
| E_SUPPORT | yardımcı düşünceyi örnek/ayrıntıyla ya da başka paragrafın düşüncesiyle karıştırma | 16 |
| E_PARTIAL | bütünü gerektiren sonucu tek bölümden çıkarma ya da tersi | 18 |
| E_ASSUME | metinde dayanağı olmayan kişisel varsayımı kanıt sanma | 20 |

Görev, varsayılandan farklı bir onarım seviyesi verebilir (1–21 arası geçerli seviye).

### Doğrulama ve birleştirme
- `python validate.py part-A.json [part-B.json …]` → 0 hata olmadan bölüm kabul edilmez. Yazım sırasında `--partial` seviye toplam denetimlerini (görev sayısı, aşama sırası, vaka kapsamı, seviye başına köprü, `link` oranı) atlar; kabul `--partial` olmadan yapılır.
- Betiğin ek kuralları: `chainCue` her görevde; `link` taşıyan görev ≥ %50 (kabulde hata); T.O.6.8 seviyelerinin ve L2–L4'ün `model` görevinde `link` zorunlu; `relations` açılış sırası; T.O.6.9 yalnız L18–L21 ve yalnız `sonuc/amac/kahraman_amaci/davranis_sebebi`; T.O.6.16, T.O.6.6 ve diğer her kod reddedilir; sınırlı bölüm / bütün kanıt kuralı; "Vagon" adımı ve yüzey-anlam (birebir) denetimi; kanıt cümlesinde açık sebep-sonuç/amaç ifadesi reddedilir; `kosul`/`ihtimal` görevinde kanıt cümlesinde Mesaj Dedektifi'nin şart/olasılık/sınırlandırma ifadeleri reddedilir; soru, adım, seçenek, yuva ve etiketlerde bağlaç öğretimi (çünkü, bu yüzden, bağlantı ifadesi, bağlaç…) reddedilir; kapsam dışı konu sözcükleri (ana fikir, serim/düğüm, metin yapısı, özet, bakış açısı, söz sanatı…) reddedilir; her tam T.O.6.8 seviyesinde ≥1 köprü (`kopru` ya da "Ön bilgi" adımı); vaka, temada açılan ilişki gruplarını kapsar; sınav T.O.6.8 ve T.O.6.13'ü, ≥1 yazma ve ≥1 harita görevini içerir; metin kimliği ve görev kimliği bölüm aralığında.
- `python build.py` → `tasks.json` + `LEVELS.md` + `LEVEL_LISTESI.md` + 15 `meb_slot` (L22, 129–143; `source: meb_pending`).
