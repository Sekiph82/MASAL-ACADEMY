# Mesaj Dedektifi (G06-03-06) — görev yazım şartnamesi

Durum: **şartname (LEVEL_PLAN_STANDARD §1 adım 2)**. Görevler henüz yazılmadı. Biçim ve sıkılık, sahip onaylı örnek Radyo Dedektifi'ni (`content/v9/turkish/radio-detective/SPEC.md`) izler; farklar bu belgede açıkça yazılıdır. Sahiplik `content/v9/turkish/OUTCOME_LEDGER.json` (öneri, sahip onayı bekliyor) ile bağlıdır. Plan yazılmış içerik değildir, oynanabilir oyun değildir; gerçek öğrenci/öğretmen doğrulaması yoktur.

## 1. Resmî kaynak (doğrulandı)
- Program: Ortaokul Türkçe Dersi Öğretim Programı (Türkiye Yüzyılı Maarif Modeli), 2026-2027 uygulaması.
- URL: https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf
- SHA-256: f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a (defter ve Radyo SPEC ile aynı dosya). Sayfa numarası = PDF sırası = basılı numara.
- Kullanılan sayfalar: DYS ilkeleri s. 8; 9. Tablo Okuma s. 39 (T.O.6.6, T.O.6.8), Konuşma s. 51 (T.K.6.22), Yazma s. 55 (T.Y.6.17); 6. sınıf temaları s. 90–125 (1. tema s. 90, 2. s. 96, 3. s. 102, 4. s. 108, 5. s. 114, 6. s. 120); Ek 1 dil yapıları s. 199 (5. sınıf s. 198, 7. sınıf s. 200–201).
- Alıntılar yalnız kazanım adı ve resmî örnek sözcük listeleridir. Bütün mesaj metinleri ve görevler **özgündür** (`"source": "original"`). Hiçbir özgün görev "MEB sorusu" diye etiketlenmez.
- Eski (2019) program kullanılmaz.

## 2. Kapsam — yalnız 6. sınıf

### 2.1 Birincil (ölçülen) kodlar
| Kod | Resmî ad (s.) | Bileşen | 6. sınıf notu / tema notu (PDF) | Temalar |
|---|---|---|---|---|
| T.O.6.6 | "Metnin yüzey anlamını belirleyebilme" (s. 39) | a "Metin ve varsa ona eşlik eden görsellerden hareketle bağlama dair ipuçlarını bulur." · b "Metinde doğrudan verilen bilgileri (tanımı verilen kavram, düşünce, yönerge, iletilmek istenen mesaj, açıkça ifade edilen ana fikir vb.) belirler." | Bileşen 6. sınıfa özgü ayrı not yok (bileşenler tüm sınıflarda ortak). Tema notu: yüzey anlamı belirleme çalışmaları (s. 93, 99, 105). | 1, 2, 3 |
| T.K.6.22 | "Uygun bağlantı ifadelerini kullanabilme" (s. 51) | `*` (harfli bileşen yok) | Açıklama (s. 51): bağlantı ifadelerini "işlevlerine uygun biçimde kullanarak tutarlı içerikler oluşturur"; "Bağlantı ifadeleri ezberletilmez, ifadelerin cümleye kattığı anlam üzerinde durulur." 6. sınıf sütunu: **Sınırlandırma, Varsayım, Vurgulama (önem), Kesinlik, Şart, Zıtlık, Olasılık (İhtimal)** ifade etme. | 2, 3, 5 |
| T.Y.6.17 | "Uygun bağlantı ifadelerini kullanabilme" (s. 55) | `*` | Aynı açıklama ve aynı 6. sınıf sütunu (s. 55). | 2, 3, 6 |

**Tema notlarındaki işlev dağılımı ve resmî örnek sözcükler** (oyundaki giriş sırası bundan türetildi):
| İşlev | Tema · sayfa | Resmî örnekler (PDF, "vb." ile açık liste) | Beceri |
|---|---|---|---|
| vurgulama (önem) | 2 · s. 99 | aslında, bile, bir, dA, hatta, ki, öncelikle, özellikle, sadece, tek, yalnız, yine de | T.K.6.22, T.Y.6.17 |
| kesinlik | 2 · s. 99 | asla, elbette, kesinlikle, mutlaka, tabii | T.K.6.22, T.Y.6.17 |
| sınırlandırma | 3 · s. 106 | sadece, tek, yalnız, yalnızca, artık, ancak, bir, bir tek | T.K.6.22, T.Y.6.17 |
| şart | 3 · s. 106 | eğer, şayet, aksi takdirde, ama, ise, mI, sonra, yeter ki, yoksa | T.K.6.22, T.Y.6.17 |
| varsayım | 5 · s. 117 | diyelim, farz et ki, tut ki, varsayalım | T.K.6.22 (tema notu yalnız konuşma) |
| zıtlık | 5 · s. 117 (+ DYS s. 118) | ama, fakat, lakin, aksine, ancak, yoksa, aslında, hâlbuki, tam tersine, oysaki, meğer | T.K.6.22 (tema notu yalnız konuşma) |
| olasılık (ihtimal) | 6 · s. 123 | belki, herhâlde, galiba, sanki, neredeyse, olsa olsa | T.Y.6.17 (tema notu yalnız yazma) |

Aynı sözcük birden çok listede geçer: *yalnız, sadece, tek, bir* (vurgulama ve sınırlandırma), *ancak* (sınırlandırma ve zıtlık), *aslında* (vurgulama ve zıtlık), *ama* (şart, zıtlık, olumsuzluk), *yoksa* (şart ve zıtlık). Bu yüzden oyun işlevi **listeden değil cümleden** buldurur (s. 51/55: "ezberletilmez"); hata kodu `E_FUNCTION` bunu yakalar.

### 2.2 İşlev temelli dil yapıları (DYS) — sahip, **ölçülmez**
Program: DYS "ölçme ve değerlendirme süreçlerine dâhil edilmeyecektir" (s. 8). Bu kodlar görevde yalnız `dys` alanında durur, `outcomes` alanına girmez, sınav (L24) görevinde yoktur; metin içinde işlevsel olarak öğretilir.
| Kod (s. 199) | Madde | Tema notu | Oyundaki yeri |
|---|---|---|---|
| DYS.DO.6.7 / DYS.KY.6.3 | zıtlık ifade etme işlevli söz varlığını belirler / işlevine uygun kullanır (ama, fakat, lakin, aksine, ancak, yoksa, aslında, hâlbuki, tam tersine vb.) | 5. tema, s. 118 | L16 Ters Ayna |
| DYS.DO.6.8 / DYS.KY.6.4 | olumsuzluk ifade etme işlevli dil yapıları ve söz varlığı (-sIz, -mA, -mAz; maalesef, ne yazık ki … vb.) | 6. tema, s. 124 (ek örnekler: güya, ne fayda ki, ne acı ki, ama, ne … ne …) | L20 Olumsuz Ayna |
| DYS.KY.6.8 | "Cümleleri kendi ifadeleriyle yeniden kurar." | 5. tema, s. 118 | L17 Cümle Tezgâhı |

### 2.3 İkincil (sınırlı) kodlar
| Kod | Birincil sahip | Bu oyunda sınır |
|---|---|---|
| T.O.6.8 basit çıkarım (s. 39; tema 4 s. 111, tema 5 s. 117) | G06-03-07 Olay Zinciri | **Yalnız bağlantı ifadesinin mantıksal sonucundan** çıkarım: "Yalnızca yedinci sınıflar katılabilir" → altıncı sınıflar katılamaz; şart sağlanmadı → sonuç garanti değil; "belki" → kesin değil. Görevde `functions` dolu olmak zorunda. Neden-sonuç zinciri, karakterin amacı/duygusu, yardımcı düşünce çıkarımı **yok** (07'nin döngüsü). Yalnız L13, L14, L18, L22, L23, L24. |
| T.O.6.11 sınıflandırma (s. 40; tema 3 s. 105) | G06-03-15 Kim Kimdir? | **Kullanılmaz.** Defterin kendi kararları (öznel-nesnel ayırma → 15'e taşındı; "ölçüte göre gruplama" bu oyunda yasak) ile çelişir; sahibe defterden çıkarılması önerilir (bkz. rapor). Hiçbir görev bu kodu taşımaz; `validate.py` reddeder. |

### 2.4 Kapsam dışı (kullanma)
| Kalem | Neden | Kaynak | Eylem |
|---|---|---|---|
| Sebep-sonuç ifade etme (çünkü, bu yüzden, bu nedenle, dolayısıyla…) | T.K.7.23/T.Y.7.18 7. sınıf sütunu; DYS.DO.7.12 | s. 51, 55, 201 | kaldır |
| Ayrıntılandırma-genişletme, çıkarım, sonuca geldiğini (sonuç olarak, kısacası), seçenek-seçim (ya da, veya), yeniden ifade etme (yani, başka bir deyişle) | 7. sınıf sütunu | s. 51, 55 | kaldır |
| Ekleme, örnek, zaman, duygu ifade etme (ayrıca, üstelik, örneğin, mesela…) | 5. sınıf sütunu | s. 51, 55 | yalnız önceki sınıf tekrarı; çip/işlev olarak öğretilmez |
| Amaç-sonuç cümlesi (-mAk için, amacıyla), karşılaştırma cümlesi dil yapıları | DYS.DO.5.7, DYS.DO.5.6 (5. sınıf) | s. 198 | önceki sınıf tekrarı; çip olarak yok |
| Öznel-nesnel yargı ayırma | T.O.6.11 ölçütü, G06-03-15 | defter | başka oyuna taşı |
| Değerlendirme ifade eden yapılar (-Abilir, oldukça, kısmen) | DYS.KY.6.7 → G06-03-11 | s. 199 | olasılık çipi olarak kullanılmaz |
| dA/ki/mI **yazımı**, ek-kök ayırma, ses olayları | T.Y.6.18 (17), DYS.DO.6.1–6.6 (16) | s. 56, 199 | yalnız işlev (anlam) sorulur; yazım/ek türü sorulmaz |
| Örtük (doğrudan verilmeyen) ana fikir/konu | T.O.6.9 → G06-03-10 | s. 39 | yalnız **açıkça ifade edilen** ana fikir; kanıt cümlesi zorunlu |

## 3. Oyun kurgusu
**ERA Posta Kulesi.** Öğrenci kulenin genç Mesaj Dedektifi'dir. Şehirde herkes birbirine not, davetiye, duyuru, kartpostal, yönerge kartı, pano ilanı ve mektupla haber verir. Kulenin tepesindeki **Ters Rüzgâr** her gece mesajların içindeki küçük **anlam çiplerini** (bağlantı ifadelerini) savurur ve yerlerini değiştirir: "kesinlikle" "belki" olur, "yalnız" yerinden kayar, "eğer" düşer. Ertesi gün kimi yanlış saatte gelir, kimi davet edilmediği yere gider. Dedektif, mesajın **gönderenin niyetini** gösteren **canlı sahneyle** (minyatür şehir dioraması) metni karşılaştırır, metinde **açıkça yazanı** merceğe alır, çipi geri takar ya da doğrusunu seçer, farkı açıklar ve gerekiyorsa mesajı kendi sözleriyle yeniden kurar.

Rehber karakter: **Mühür** (konuşan, çekmece gözlü posta pulu robotu). Çırak dedektifler: **Kâğıt** ve **Zarf** (tanı görevlerinde iki çözüm getirirler). Kurmaca kişi adları Türkçe ve çeşitli; gerçek kişi, marka, reklam, satın alma, süre baskısı, korku/şiddet yok. Açık sohbet yok: bütün mesajlar oyun içinde hazır yazılmış metinlerdir; öğrencinin yazdığı/kaydettiği mesaj cihazda kalır, kimseye gönderilmez, harici servise yüklenmez.

**Neden Radyo Dedektifi'nin kopyası değil:** Radyo'da ipucu **sesle** gelir ve döküm gizlidir; burada metin **her zaman görünür** ve ipucu **dil biçiminin değişmesiyle** gelir. Radyo'nun `radyo`, `pin`, `frekans`, `muhabir_mikrofonu` araçları burada yoktur. Çekirdek döngü **değiştir-gör**dür: tek bir bağlantı ifadesi değişince sahne ve Anlam Ölçeri değişir; öğrenci bu değişimi metinden kanıtlar.

### Oyun araçları (HTML, dokunmatik, Android tablet SM-X810)
Bütün hedefler ≥48 CSS px; her sürüklemeye dokun-seç alternatifi; metin yazma ekran klavyesi ya da S Pen ile (el yazısı tanıma zorunlu değil); yatay öncelik.

| Araç (`mechanic`) | Ne yapar |
|---|---|
| `mercek` | **Anlam Merceği.** Mesaj metni cümle cümle numaralıdır ve hep görünür. Öğrenci merceği cümleye sürükler/dokunur; cümle kanıt olarak işaretlenir (`interaction.mark`). Görsel eşlik ediyorsa (`visual`) görsel ipucu kartı da merceğe alınabilir (T.O.6.6.a). Kanıt gerektiren her görevde zorunlu. |
| `degistir_gor` | **Değiştir-Gör yuvası (çekirdek).** Cümledeki çip yuvasından çipi çıkarır, çip rafından başka çip takar; canlı sahne ve Anlam Ölçeri **anında** değişir (ör. "Yarın **kesinlikle** gelirim" → kurye kapıda bekler; "**belki**" → kurye takvime soru işareti koyar). Öğrenci sonra "fark kartı"nı seçer/yazar. Değişim kaydı `interaction.swap`. |
| `anlam_olcer` | **Anlam Ölçeri.** Kesin ← olası ← varsayım / olumsuz göstergeli ibre; cümle sürümlerini ölçerde doğru konuma sürükleme (`siralama`, `eslestirme`). Kesinlik/olasılık derecesi ve olumsuzluk için. |
| `sart_kapisi` | **Şart Kapısı.** Sahnedeki koşul anahtarlarını aç/kapa; kapı yalnız mesajdaki şart sağlanınca açılır. "Olur / olmaz / mesaj söylemiyor" tablosu (`tablo`). |
| `sinir_cizgisi` | **Sınır Çizgisi.** Sahnedeki kişi/nesnelerin etrafına parmakla sınır çizer: sınırlandırma ifadesinin **kapsamına giren / girmeyen** (yalnız tek bir ifadenin kapsamı; ölçüt seçme ve grup adlandırma yok — G06-03-15 ile ayrım). |
| `vurgu_isigi` | **Vurgu Işığı.** Spot ışığını cümlenin ögesine çevirir; vurgu ifadesinin hangi ögeyi öne çıkardığını ve anlamın nasıl değiştiğini gösterir. |
| `ters_ayna` | **Ters Ayna.** Cümleyi zıtlık ya da olumsuzluk ifadesinden katlar; iki yan karşılıklı görünür; neyin neye zıt olduğunu ya da neyin olumsuzlandığını eşleştirir. |
| `cumle_tezgahi` | **Cümle Tezgâhı.** Cümleyi kendi sözleriyle yeniden kurar (parça kartları ya da yazma); **Anlam Terazisi** kontrol listesi: aynı bilgi, aynı işlev, kopya değil. Otomatik anlam puanı yok; rubrik + öğretmen/ebeveyn onayı. |
| `mesaj_masasi` | **Mesaj Masası.** Kısa yazılı mesaj (not, davetiye, duyuru, mektup) üretir; görev kartı hangi işlevin gerektiğini söyler ("bir şart koy", "kesinlik ver"); yazdıktan sonra kendi mesajını Değiştir-Gör'de dener. Rubrik + öğretmen onayı. |
| `sesli_not` | **Sesli Not.** Cihazda yerel ses kaydı (yüklenmez, silinebilir); öğrenci kaydını dinleyip öz-değerlendirme rubriğini işaretler; mikrofon yoksa kartlarla sözlü plan + sesli okuma. Otomatik puan yok. T.K.6.22 görevlerinin aracıdır. |

### Duyusal/etkileşim özelliği: değiştir-gör (`swapCue` + `interaction.swap`)
Radyo'daki `audioCue`'nun karşılığı:
- Her görevde `swapCue` (dolu metin) zorunludur: cevabın neden **kâğıt testinde değil, çip değiştirip sahne/ölçer değişimini görerek** bulunduğunu söyler (hangi çip, sahnede ne değişir, ölçer nereye gider, kapı açılır mı).
- Görevlerin **en az yarısında** etkileşim bir `swap` bloğu taşır (değişim cevabın parçasıdır). `model` aşamasındaki ve işlev öğreten seviyelerdeki görevlerde `swap` zorunludur.
- T.Y.6.17 kodlu her görevde öğrenci bir bağlantı ifadesini **yazılı mesaja yerleştirir ya da yazar** (`swap` veya `yazma`); T.K.6.22 kodlu her görevde **sözlü üretim** vardır (`kayit`). Yalnız tanıma görevi bu kodları alamaz (s. 51/55: "kullanabilme").

### Rastgele denemeyle ustalık yok
- Seçmeli her görevde cevap **ve** kanıt (mercek işareti) birlikte doğru olmalı.
- Çip denemesi serbesttir ama denemeler kaydedilir; ustalık, sahne görülmeden önce verilen **tahmin kartı** ve sonra seçilen **fark açıklaması** ile ölçülür (`swap` sonrası açıklama adımı zorunlu: `adimli` içinde `secim`/`yazma`).
- Yanlışta aynı seçenek tekrar seçtirilmez; önce hatanın nedeni (feedback) gösterilir, sonra aynı işlevden **farklı** mesajla mini görev gelir.
- Seviye ustalığı: bağımsız görev + farklı mesajda ikinci görev, yardımsız ve kanıtlı doğru.
- Bağımsız/transfer/vaka/sınav görevlerinde sahne sonucu **cevaptan sonra** gösterilir (geri bildirim), cevaptan önce değil.

### Aşama düzeni (Kademeli Sorumluluk Devri)
**Tam seviye (6 görev, sıra sabit):** `model` (Mühür çözer, öğrenci bir kritik adımı yapar: çipi takar ya da kanıtı merceğe alır) → `guided` (her adımda ipucu açık) → `guided_faded` (ipucu yalnız istenirse) → `diagnostic` (Kâğıt ve Zarf iki çözüm getirir, biri hatalı; öğrenci hatalı adımı ve nedenini bulur) → `independent` (daha önce kullanılmamış mesaj, yardım yok; cevap ve gerekçe ayrı değerlendirilir) → `transfer` (başka tür metin ya da sözlü/yazılı ürün; yardım yok).

**Birleşik seviye (6–8 görev, yalnız L13):** başka oyunun birincil sahibi olduğu T.O.6.8'i yalnız bu oyuna özgü yönüyle (bağlantı ifadesinden çıkarım) işler; her kod için ≥1 `model`/`guided` ve ≥1 `independent`/`transfer`; ilk görev Olay Zinciri'ne atıf yapar ("Olay Zinciri'nde gizli nedeni buldun; burada çıkarımın dayanağı tek bir bağlantı ifadesidir").

**VAKA seviyeleri (5 görev):** hepsi `case`, hepsi yeni mesaj, yardım yok, temanın bütün işlevlerini ve farklı kodları karıştırır.

**Onarım (L23, 6 görev, `repair`):** en sık hatalara hedefli; yardım yalnız istenirse (Radyo'dan bilinçli fark: onarım yeniden öğretimdir). **Sınav (L24, 10 görev, `exam`):** oyun dekorundan arınmış sade ekran; yardım yok; DYS yok.

## 4. Diğer Türkçe oyunlarıyla çakışma kontrolü
Defterdeki birincil sahiplik bağlayıcıdır. Mesaj Dedektifi T.O.6.6, T.K.6.22, T.Y.6.17 ve DYS.DO.6.7/6.8, DYS.KY.6.3/6.4/6.8'in **tek** sahibidir.

| Oyun | Onun birincil alanı | Bu oyunla temas | Karar |
|---|---|---|---|
| 01 Kelime Dedektifi | T.O.6.5 bilinmeyen sözcük + sözlük | metinde bilinmeyen sözcük | Bilinmeyen sözcük anlamı sorulmaz; mesajlar 6. sınıf sözcüklerle yazılır. Sözlük aracı yok. |
| 02 İki Anlamlı Dünya | T.O.6.19, 6.20 gerçek/mecaz, söz sanatı | — | Mecaz/söz sanatı sorulmaz; mesajlar gerçek anlamlı. |
| 03 Kelime Eşleştirme | T.Y.6.15 yazıda sözcük seç-değiştir (eş/yakın/zıt) | "değiştirme" eylemi | Yalnız **bağlantı ifadesi** çipleri (işlev etiketli) değişir; eş/zıt anlamlı **içerik sözcüğü** değiştirme yok. Zıtlık ifadesi ≠ zıt anlamlı kelime (E_CONTRAST geri bildirimi bunu öğretir). |
| 04 Deyimler Ülkesi | T.K.6.21, T.Y.6.16 açık↔örtük ifade | "açık mesaj" | Yalnız **açık** (doğrudan yazılı) mesaj; deyim/örtük ifade yok. |
| 05 Bilgelik Hazinesi | T.K.6.1/6.7/6.20 atasözü, doğaçlama | sözlü üretim | Sesli not yalnız bağlantı ifadesi işlevi için; atasözü yok, doğaçlama konuşma süreci ölçülmez. |
| 07 Olay Zinciri | T.O.6.8, T.O.6.13 | T.O.6.8 ikincil | Yalnız bağlantı ifadesinin mantıksal sonucundan çıkarım (L13); neden-sonuç zinciri, hikâye unsuru yok. 07'nin yasak listesi "bağlantı ifadesi değiştirme (G06-03-06)" ile simetrik. |
| 08 Görev Planlayıcısı | T.O.6.24, sunum | yönerge okuma (L2) | Yönergede **doğrudan yazanı** belirleme; plan kurma, alternatif çözüm, sunum yok. |
| 09 Gizli Mesaj | T.O.6.15/16/21, T.Y.6.10 | T.O.6.6 ikincili 09'da; "kendi sözleriyle" | Anahtar kelime, bölüm sıralama, özet yok. DYS.KY.6.8 burada **tek cümlenin aynı anlamla** yeniden kurulmasıdır (kısaltma/önemli-önemsiz ayırma yok). |
| 10 Hikâye Dedektifi | T.O.6.9 örtük ana fikir, okuma stratejisi | ana fikir | Yalnız açıkça yazılmış ana fikir/mesaj; her T.O.6.6.b mesaj/ana fikir görevinde kanıt cümlesi zorunlu. Strateji/materyal seçimi yok. |
| 11 Kanıt Avcısı | T.O.6.22/6.23, DYS.KY.6.7 | — | Değerlendirme/eleştiri yargısı yok; -Abilir/oldukça/kısmen çip değil. |
| 12 Yazarlar Kulübü | T.O.6.14/6.18, T.Y.6.3 | — | Metin yapısı, paragraf türü, düşünceyi geliştirme yolu yok. |
| 13 Sözcük Şehri | T.O.6.7 görsel anlam, çekim ekleri | görsel ipucu | Görsel yalnız metinle birlikte ipucu (T.O.6.6.a); cevap metinde yazılı olmalı. Çekim eki yok. |
| 14 Karakter Tasarımcısı | T.O.6.10/6.12 karşılaştırma, yorum | — | Karakter/metin karşılaştırma tablosu ve bakış açısı yorumu yok. |
| 15 Kim Kimdir? | T.O.6.11 sınıflandırma, DYS.DO.6.9 | `sinir_cizgisi` | Tek ifadenin kapsamı (içinde/dışında); ölçüt seçme, gruplama, grup adlandırma, öznel-nesnel yok. T.O.6.11 kullanılmaz. |
| 16 Kelime Fabrikası | DYS kök-ek, ses olayları | -sIz/-mA/-mAz | Yalnız olumsuz anlamın fark edilmesi; ek ayırma/ek türü adlandırma yok. |
| 17 Editör Masal | T.Y.6.18 yazım (dA, ki, mI) | dA, ki, mI çipleri | Yalnız işlev (vurgu/şart); yazım sorulmaz; metinler yazım bakımından kusursuz. |
| 18 Noktalama Polisi | noktalama, akıcı okuma | — | Noktalama ve sesli okuma akıcılığı ölçülmez. |
| 19 Radyo Dedektifi | T.D.6.5 dinlemede yüzey anlam, bütün T.D | yüzey anlam ikizi | Dinleme yok: ses/radyo/pin/frekans aracı yok; metin görünür. Radyo L4 görev 020 okumadaki yönergeyi bu oyuna bağlar — tutarlı. |
| 20 Hikâye Stüdyosu | T.Y.6.1/6.5 yaratıcı yazma; T.Y.6.17 ikincil | yazılı üretim | Üretim yalnız işlevsel kısa metin (not, davetiye, duyuru, mektup); hikâye yazma yok. 20 kendi hikâyesinde bağlantı ifadesini ikincil kullanır. |

**Yasak mekanikler (bu oyunda kullanılmaz):** neden-sonuç zinciri kurma (07); ölçüte göre gruplama ve grup adlandırma (15); doğrudan verilmeyen ana fikir/konu çıkarımı (10); radyo/pin/frekans/ses kanıtı (19); deyim/atasözü anlam eşleştirme (04, 05); eş-zıt anlamlı sözcük eşleştirme/değiştirme (03); gerçek-mecaz sahnesi (02); bilinmeyen sözcük + sözlük doğrulama (01); paragraf/bölüm sıralama ve özet (09); metin yapısı söküp kurma (12); yazım-noktalama düzeltme (17, 18); karakter betimleme/karşılaştırma (14); yaratıcı hikâye yazma (20); plan/alternatif çözüm sunumu (08).

## 5. Seviye listesi (25 seviye, 159 görev: 144 özgün + 15 MEB yuvası)
Tema sırası programın 6. sınıf tema sırasıdır (s. 90–125). İşlevler, tema notlarının (s. 99, 106, 117, 123, 124) verdiği sırayla açılır; bir görevin `functions` alanı yalnız açılmış işlevleri içerir (çip rafında karşıtlık için sonraki işlevin çipi görünebilir, ama öğretilmez/ölçülmez).

| L | Seviye | Kodlar (+ DYS, ölçülmez) | İşlev | Tür | Görev | Tema |
|---:|---|---|---|---|---:|---|
| 1 | Anlam Merceği: İpucu ve Tanım | T.O.6.6 (a, b: tanımı verilen kavram, düşünce) | — | tam | 6 | 1 Dilimizin Zenginliği |
| 2 | Yönerge Postası | T.O.6.6 (b: yönerge; a: görsel ipucu) | — | tam | 6 | 1 |
| 3 | Açık Mesaj: Ne Demek İstiyor? | T.O.6.6 (b: iletilmek istenen mesaj, açık ana fikir) | — | tam | 6 | 1 |
| 4 | VAKA 1 — Karışan Kartpostallar | T.O.6.6 (a + b birlikte) | — | vaka | 5 | 1 |
| 5 | Kesinlik Ölçeri | T.Y.6.17, T.K.6.22, T.O.6.6 | kesinlik | tam | 6 | 2 Bağımsızlık Yolu |
| 6 | Vurgu Işığı | T.Y.6.17, T.K.6.22, T.O.6.6 | vurgulama | tam | 6 | 2 |
| 7 | VAKA 2 — Bayram Hazırlığı Notları | T.O.6.6, T.Y.6.17, T.K.6.22 | kesinlik, vurgulama | vaka | 5 | 2 |
| 8 | Sınır Çizgisi | T.Y.6.17, T.K.6.22, T.O.6.6 | sınırlandırma | tam | 6 | 3 Farklı Dünyalar |
| 9 | Şart Kapısı | T.Y.6.17, T.K.6.22, T.O.6.6 | şart | tam | 6 | 3 |
| 10 | Aynı Söz, Farklı İş | T.Y.6.17, T.O.6.6 | vurgulama/sınırlandırma/şart (yalnız, sadece, tek, bir, ama, sonra, mI) | tam | 6 | 3 |
| 11 | Sesli Not Stüdyosu | T.K.6.22 | kesinlik, vurgulama, sınırlandırma, şart | tam | 6 | 3 |
| 12 | VAKA 3 — Dünya Mutfağı Panosu | T.O.6.6, T.Y.6.17, T.K.6.22 | 4 işlev | vaka | 5 | 3 |
| 13 | Satır Arası: Bağlantı İfadesinden Çıkarım | T.O.6.8 (ikincil, sınırlı), T.O.6.6 | açılmış işlevler | birleşik | 8 | 4 İletişim ve Sosyal İlişkiler |
| 14 | VAKA 4 — Kayıp Davetiye | T.O.6.6, T.O.6.8, T.Y.6.17, T.K.6.22 | 4 işlev | vaka | 5 | 4 |
| 15 | Varsayım Laboratuvarı | T.K.6.22, T.O.6.6 | varsayım | tam | 6 | 5 Bilim ve Teknoloji |
| 16 | Ters Ayna: Zıtlık | T.K.6.22, T.O.6.6 (+ DYS.DO.6.7, DYS.KY.6.3) | zıtlık | tam | 6 | 5 |
| 17 | Cümle Tezgâhı: Kendi Sözlerinle | T.O.6.6, T.Y.6.17 (+ DYS.KY.6.8) | açılmış işlevler (anlamı koruma) | tam | 6 | 5 |
| 18 | VAKA 5 — Robot Atölyesi Mesajları | T.O.6.6, T.O.6.8, T.Y.6.17, T.K.6.22 | varsayım, zıtlık (+ önceki) | vaka | 5 | 5 |
| 19 | Olasılık Pusulası | T.Y.6.17, T.O.6.6 | olasılık (kesinlikle karşıt) | tam | 6 | 6 Lider Ruhlar |
| 20 | Olumsuz Ayna | T.O.6.6 (+ DYS.DO.6.8, DYS.KY.6.4) | — (olumsuzluk DYS) | tam | 6 | 6 |
| 21 | Lider Mektubu: Mesaj Masası | T.Y.6.17 | 7 işlevin hepsi (tutarlı metin) | tam | 6 | 6 |
| 22 | VAKA 6 — Kulübün Yeni Başkanı | T.O.6.6, T.O.6.8, T.Y.6.17, T.K.6.22 | olasılık (+ önceki) | vaka | 5 | 6 |
| 23 | Onarım Laboratuvarı: Yazılan mı, Sandığım mı? | T.O.6.6, T.Y.6.17, T.O.6.8 | karma | onarım | 6 | tekrar |
| 24 | Bağımsız Akademik Sınav | T.O.6.6, T.Y.6.17, T.K.6.22, T.O.6.8 | karma | sınav | 10 | sınav |
| 25 | MEB Değerlendirme Yuvaları | kaynak/hak bekliyor | — | yuva | 15 | değerlendirme |

Notlar:
- T.O.6.6 tema tablolarında 1–3. temalardadır; 4–6. temalarda mesajın **doğrudan söylediğini** kanıtlayan okuma adımı olarak sarmal tekrar edilir (Radyo'nun T.D.6.7'yi 3. temada ön çalışma olarak kullanması gibi). T.K.6.22 tema notları 2, 3, 5; T.Y.6.17 2, 3, 6'dır; L17 ve L19 bu dağılıma göre seçildi (L17'de T.Y.6.17 9. Tablo sütununa dayanır).
- Olumsuzluk T.K.6.22/T.Y.6.17 listesinde **yoktur**; yalnız DYS'dir (ölçülmez). L20'nin ölçülen kodu T.O.6.6.b'dir (olumsuz anlamlı cümlenin doğrudan söylediği).
- Toplam 144 özgün görev; 150'ye zorlanmadı.

**Görev kimlikleri** (bölümler paralel yazılır):
| Bölüm | Seviyeler | Görev | Mesaj (materyal) kimlikleri |
|---|---|---|---|
| A | L1–L8 | 001–046 (46) | M001–M039 |
| B | L9–L16 | 047–094 (48) | M040–M079 |
| C | L17–L24 | 095–144 (50) | M080–M129 |
| — | L25 | 145–159 (yazılmaz, yuva) | — |

Seviye → görev aralığı: L1 001–006 · L2 007–012 · L3 013–018 · L4 019–023 · L5 024–029 · L6 030–035 · L7 036–040 · L8 041–046 · L9 047–052 · L10 053–058 · L11 059–064 · L12 065–069 · L13 070–077 · L14 078–082 · L15 083–088 · L16 089–094 · L17 095–100 · L18 101–105 · L19 106–111 · L20 112–117 · L21 118–123 · L22 124–128 · L23 129–134 · L24 135–144.

## 6. Biçim
Her bölüm dosyası (`part-A.json` vb.):
```json
{ "materials": [ ... ], "tasks": [ ... ] }
```

### Mesaj (materyal)
```json
{ "id": "M001", "kind": "not|mektup|davetiye|duyuru|pano ilanı|afiş|tabela|yönerge kartı|kartpostal|günlük|bilgi kartı|haber kupürü|tarif|kurallar|etiket|mesaj kartı|broşür",
  "title": "…", "theme": 1, "from": "kurmaca gönderen", "to": "kurmaca alıcı (isteğe bağlı)",
  "sentences": [ { "n": 1, "text": "…" } ],
  "visual": [ { "n": 2, "desc": "metne eşlik eden görsel; T.O.6.6.a ipucu (isteğe bağlı)" } ],
  "scene": "değiştir-gör sahnesinin başlangıç durumu (isteğe bağlı)" }
```
- 2–10 cümle, 20–160 kelime (15–170 dışı hata değil, uyarı). 6. sınıfa uygun doğal Türkçe; yazım ve noktalama kusursuz (özellikle dA, ki, mI).
- Konu temaya uygun; kurmaca Türkçe adlar; marka, reklam, gerçek kişi alıntısı, korku, şiddet yok. Gerçek olgu ancak kesin ve yaygın biliniyorsa.
- `visual.n`, görselin eşlik ettiği cümle numarasıdır.

### Görev
```json
{ "id": "024", "level": 5, "phase": "model|guided|guided_faded|diagnostic|independent|transfer|case|repair|exam",
  "outcomes": ["T.Y.6.17", "T.O.6.6"], "components": ["T.Y.6.17.*", "T.O.6.6.b"],
  "functions": ["kesinlik"],
  "dys": ["DYS.KY.6.3"],            // isteğe bağlı; bu kod L16'dan itibaren
  "skill": "Kesinlik ifadesinin cümleye kattığı anlam",
  "material": "M012", "material2": "M013",
  "swapCue": "'kesinlikle' çipi 'belki' ile değişince kurye kapıdan ayrılıp takvime soru işareti koyuyor; cevap bu değişime dayanıyor",
  "question": "Öğrenciye görünen görev metni",
  "mechanic": "mercek|degistir_gor|anlam_olcer|sart_kapisi|sinir_cizgisi|vurgu_isigi|ters_ayna|cumle_tezgahi|mesaj_masasi|sesli_not",
  "steps": ["öğrencinin sırayla yaptığı oyun içi işlemler"],
  "interaction": { "type": "adimli", "steps": [ … ], "mark": { "targets": [3] }, "swap": { … } },
  "solution": "Doğru sonuç ve kısa gerekçe (öğretmen görür)",
  "evidence": { "sentences": [3], "quote": "mesajdan birebir kısa parça" },
  "rubric": ["yalnız yazma/kayıt görevlerinde 3–5 ölçüt"],
  "hints": ["1 kural", "2 yöntem", "3 hayalet çözüm"],
  "feedback": { "E_CERTAINTY": "Bu yanlışın nedenini öğrenciye açıklayan cümle" },
  "repair": { "E_CERTAINTY": 5 },
  "help": "full|on_request|none",
  "source": "original" }
```
- `functions`: görevin öğrettiği/ölçtüğü bağlantı işlevleri ∈ {kesinlik, vurgulama, sınırlandırma, şart, varsayım, zıtlık, olasılık}; yalnız o seviyede açılmış olanlar (L5 kesinlik, L6 vurgulama, L8 sınırlandırma, L9 şart, L15 varsayım, L16 zıtlık, L19 olasılık). T.Y.6.17, T.K.6.22 ya da T.O.6.8 taşıyan görevde zorunlu ve boş olamaz.
- `dys` (isteğe bağlı): yalnız sahip olunan DYS kodları (DYS.DO.6.7, DYS.KY.6.3 L16'dan; DYS.KY.6.8 L17'den; DYS.DO.6.8, DYS.KY.6.4 L20'den itibaren); `outcomes`'a yazılmaz; L24 sınavda yok.
- `components`: T.O.6.6.a/.b, T.O.6.8.a/.b, T.K.6.22.*, T.Y.6.17.* ve yalnız görevin `outcomes` kodlarından.
- `evidence.quote`, ilgili cümle metninin **birebir** alt dizgesidir (ikinci mesaj `material2` cümleleri `100 + n`). T.O.6.6 ya da T.O.6.8 taşıyan her görevde `evidence` zorunludur.
- `material2` (isteğe bağlı): tek kimlik ya da liste.
- Her yanlış seçeneğin/tuzağın bir `error` kodu, her kodun `feedback` cümlesi ve `repair` seviyesi vardır.
- Yardım: `model`, `guided` → `full`; `guided_faded`, `diagnostic`, `repair` → `on_request`; `independent`, `transfer`, `case`, `exam` → `none`.
- `diagnostic`: Kâğıt ve Zarf'ın iki çözümü `interaction.shown.solutions` (`[{by, steps}]`) ya da `shown.items` içinde; "hatalı adım + neden" seçimi `options` ile.
- Yazma/kayıt içeren her görevde 3–5 maddelik `rubric`; `solution` örnek doğru cevaptır; otomatik puan iddiası yok.
- `independent`, `transfer`, `case`, `exam` görevlerinin mesajı (ve `material2`) daha önce hiçbir görevde kullanılmamıştır. Tam/birleşik seviyede en az 3 farklı mesaj.
- Yalnız ad/sayı değiştirilmiş kopya görev yok.

### Etkileşim (kanonik biçim)
Radyo Dedektifi §6 kanonik biçiminin aynısıdır; yalnız iki ortak blok farklıdır: Radyo'nun `pin` bloğu yerine **`mark`** (mercek işareti, hedefler **cümle** numarası), ek olarak **`swap`** (değiştir-gör). Saf işaretleme türü `pin` yerine **`isaret`**.

**Ortak alanlar (her türde, iç içe adımlarda da)**
- `type` ∈ `secim | coklu_secim | isaret | siniflama | eslestirme | siralama | tablo | yazma | kayit | adimli`.
- `mark` (isteğe bağlı): `{ "targets": [cümle no], "traps": [ { "sentence": n, "error", "why" } ], "prompts": ["…"] }`. Hedefler mesajın cümle numaraları (ikinci mesaj `100 + n`); tuzak cümlesi hedef olamaz. Saf işaret görevi: `{ "type": "isaret", "mark": {…} }`.
- `swap` (isteğe bağlı): `{ "sentence": n, "original": "cümlede birebir geçen çip", "chips": [ { "id": "c1", "text": "belki", "function": "olasılık", "scene": "sahnede ne değişir" } ], "prompts": ["…"] }`. `original` ilgili cümlenin birebir alt dizgesidir; en az 2 çip; çip `function` ∈ 7 işlev ∪ {`olumsuzluk`, `yok`} (`yok` = çip çıkarılır, ifade yok). Çip metni kapsam dışı bağlaç olamaz (çünkü, bu yüzden, dolayısıyla, sonuç olarak, kısacası, yani, ya da, veya, ayrıca, örneğin, için… — bkz. `validate.py`). Doğru cevap `swap`'ta değil, yanındaki `secim`/`eslestirme`/`yazma` adımındadır; `swap` sahne geri bildirimini tanımlar.
- `shown` (isteğe bağlı): öğrenciye gösterilen malzeme: `solutions` (`[{by, steps}]`), `items`, `versions` (aynı mesajın sürümleri).
- `label` (isteğe bağlı): adımın kısa adı.
- Her `error` aşağıdaki tablodandır, görevin `feedback` ve `repair` alanında bulunur ve yanında `why` vardır.

**Türler** (Radyo ile aynı kurallar)
| Tür | Alanlar | Kural |
|---|---|---|
| `secim` / `coklu_secim` | `options: [ {id, text, correct:true} \| {id, text, error, why} ]` | `secim` tam 1, `coklu_secim` en az 2 doğru |
| `isaret` | `mark` | saf kanıt işaretleme |
| `siniflama` / `eslestirme` | `items`, `slots`, `key: {itemId: slotId \| null}`, `traps` | `key` her kartı tam bir kez kapsar |
| `siralama` | `items`, `key: {order, discard}`, `traps` | `order + discard` her kartı tam bir kez |
| `tablo` | `rows`, `cols`, `key: {row: {col: bool}}`, `traps: [{row, col, value, error, why}]` | her hücre dolu; tuzak değeri doğrudan farklı |
| `yazma` / `kayit` | `slots`, `answer`, `traps: [{pattern, error, why}]` | görevde `rubric` 3–5 |
| `adimli` | `steps: [ {type, label?, …} ]` | en az 2 adım; iç içe `adimli` yok |

Tuzak biçimleri Radyo §6 ile aynıdır (`{item, slot}`, `{slot, empty:true}`, `{text}`; sıralamada `{order}`, `{item, slot:"order"|"discard"}`).

**Örnek (`adimli` + `swap` + `mark`)**
```json
{ "type": "adimli",
  "swap": { "sentence": 2, "original": "kesinlikle",
            "chips": [ {"id":"c1","text":"kesinlikle","function":"kesinlik","scene":"Kurye kapıda bekliyor, takvimde yeşil tik."},
                       {"id":"c2","text":"belki","function":"olasılık","scene":"Kurye takvime soru işareti koyup gidiyor."} ] },
  "steps": [ { "type": "secim", "label": "Tahmin", "options": [ {"id":"a","text":"Gelmesi kesin; bekleyebiliriz.","correct":true},
                                                               {"id":"b","text":"Gelip gelmeyeceği belli değil.","error":"E_CERTAINTY","why":"…"} ] },
             { "type": "yazma", "label": "Fark", "slots": ["'kesinlikle' yerine 'belki' olunca mesaj ne söyler?"],
               "traps": [ {"pattern":"iki sürümün aynı anlama geldiğini yazar","error":"E_CERTAINTY","why":"…"} ] } ],
  "mark": { "targets": [2] } }
```

### Hata kodları (yalnız bunlar)
| Kod | Anlam | Varsayılan onarım |
|---|---|---|
| E_DETAIL | doğrudan verilen ayrıntıyı (kim, ne, nerede, ne zaman, kaç) kaçırma/karıştırma | 1 |
| E_VISUAL | görsel ipucunu metinle ilişkilendirmeme ya da görselden metinde yazmayan bilgi çıkarma | 1 |
| E_EVIDENCE | doğru cevap ama yanlış/eksik kanıt cümlesi | 1 |
| E_INSTRUCTION | yönergenin adımını, sırasını ya da kapsamını kaçırma | 2 |
| E_MAIN | ayrıntıyı iletilmek istenen mesaj/açık ana fikir sanma | 3 |
| E_ASSUME | metinde yazmayanı yazıyor sanma (kişisel yorum/varsayım) | 23 |
| E_CERTAINTY | kesinlik bildireni olası ya da olası olanı kesin sanma | 5 |
| E_EMPHASIS | vurgulanan ögeyi yanlış belirleme | 6 |
| E_LIMIT | sınırlandırmanın kapsamını yanlış belirleme (yalnız X → X ve başkaları) | 8 |
| E_CONDITION | şartı gerçekleşmiş sanma; şart ile sonucu karıştırma | 9 |
| E_FUNCTION | aynı sözcüğün işlevini cümleden değil ezber listeden belirleme | 10 |
| E_SPOKEN | sözlü mesajda bağlantı ifadesini işlevine uygun kullanmama / anlamı tutarsız kurma | 11 |
| E_LITERAL | bağlantı ifadesinin gerektirdiği çıkarımı yapmama (yüzeyde kalma) | 13 |
| E_OVERREACH | bağlantı ifadesinin izin verdiğinden fazlasını çıkarma | 13 |
| E_HYPOTHESIS | varsayımı gerçekleşmiş olay sanma | 15 |
| E_CONTRAST | zıtlığın iki tarafını yanlış belirleme; zıtlığı ekleme sanma; zıt anlamlı kelimeyle karıştırma | 16 |
| E_PARAPHRASE | yeniden kurarken bilgiyi/işlevi değiştirme ya da cümleyi kopyalama | 17 |
| E_POSSIBILITY | olasılık derecesini yanlış okuma (neredeyse, galiba, olsa olsa) | 19 |
| E_NEGATION | olumsuzluğu kaçırma ya da anlamı ters çevirme | 20 |
| E_USE | yazılı mesajda işleve uymayan bağlantı ifadesi / tutarsız içerik | 21 |

Görev, varsayılandan farklı bir onarım seviyesi verebilir (1–24 arası geçerli seviye).

### Doğrulama ve birleştirme
- `python validate.py part-A.json [part-B.json …]` → 0 hata olmadan bölüm kabul edilmez. Yazım sırasında `--partial` seviye toplam denetimlerini (görev sayısı, aşama sırası, vaka kapsamı) atlar; kabul `--partial` olmadan yapılır.
- Betiğin ek kuralları: işlev öğreten `model` görevinde `swap` zorunlu; T.K.6.22 kodlu görevde `kayit`, T.Y.6.17 kodlu görevde `swap` ya da `yazma` zorunlu (bu yüzden L5, L6, L8, L9'da en az bir görev — genellikle `transfer` — `sesli_not` ile sözlü üretimdir); `yazma`/`kayit` içeren görevde 3–5 rubrik; `functions` açılış sırası; DYS yalnız `dys` alanında; T.O.6.8 yalnız L13, L14, L18, L22–24; T.O.6.11 ve her T.D/diğer kod reddedilir; kapsam dışı çip metinleri (5./7. sınıf bağlaçları, -Abilir/oldukça/kısmen) reddedilir; resmî örnek listesi dışındaki çip yalnız uyarıdır; vaka, temada açılan işlevlerin hepsini kapsar; sınav T.O.6.6, T.Y.6.17 ve T.K.6.22'yi birlikte ölçer; mesaj kimliği ve görev kimliği bölüm aralığında.
- `python build.py` → `tasks.json` + `LEVELS.md` + `LEVEL_LISTESI.md` + 15 `meb_slot` (L25, 145–159; `source: meb_pending`).
