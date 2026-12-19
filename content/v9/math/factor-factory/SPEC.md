# Faktör Fabrikası (G06-01-01) — görev yazım şartnamesi

Durum: **şartname (LEVEL_PLAN_STANDARD §1 adım 2)**. Biçim ve sıkılık, sahip onaylı Radyo Dedektifi örneğini ve Kanıt Avcısı şartnamesini (`../../turkish/evidence-hunter/SPEC.md`) izler; matematiğe özgü farklar bu belgede yazılıdır. **Cevaplar elle değil, `validate.py` içindeki işlevlerle hesaplanır ve denetlenir** (çarpan listesi, çarpan çiftleri, kalan, çevre, varsayımın doğruluk değeri, karşı örnek kümesi). Plan yazılmış içeriktir; oynanabilir oyun, öğretmen incelemesi ya da öğrenci denemesi değildir.

GPT prototipi (`origin/faktor-fabrikasi` e909ed0) bu planın kaynağı değildir; denetimi: `games/grade-06/G06-01-01/design/GPT_PROTOTYPE_AUDIT.md`. Ondan yalnız fikir alındı (fabrika siparişi, palet dikdörtgen düzeni, görünür kalan, arızalı makine → hatalı çözüm).

## 1. Resmî kaynak (doğrulandı)
- Program: Ortaokul Matematik Dersi Öğretim Programı (Türkiye Yüzyılı Maarif Modeli), 2026-2027.
- URL: https://tymm.meb.gov.tr/assets/pdf/ortaokul-matematik-dersi_20260902_111111_630.pdf
- SHA-256: `75f52f93672c8991eabe102adb37ab4d16de63f35fe8488fc29cdedae9155734` (2026-12-19 yeniden indirildi, `curriculum/grade-06/outcomes/MAT.json` ile aynı). `pdftotext -layout` ile okundu.
- Kullanılan sayfalar: **s. 66** (6. sınıf 1. Tema "Sayılar ve Nicelikler (1)", 15 ders saati, MAB1 Matematiksel Muhakeme, KB2.4/KB2.10/KB2.14, E3.9 Şüphe Duyma); **s. 67** (MAT.6.1.1 ve bileşenleri a–f; MAT.6.1.2–6.1.4 sınır için); **s. 68** (içerik çerçevesi, genellemeler, anahtar kavramlar, öğrenme kanıtları: açık uçlu, doğru-yanlış, eşleştirme maddeli izleme testi; temel kabuller); **s. 69** (MAT.6.1.1 öğrenme-öğretme uygulamaları: dikdörtgen bahçe duvarının en küçük/en büyük uzunluğu, varsayım örnekleri, alan modeli, yüzlük tablo, sayı doğrusu, önermeler).
- Alıntılar yalnız kazanım adı ve bileşen cümleleridir. Bütün görevler, bağlamlar ve sayılar **özgündür** (`"source": "original"`). Hiçbir özgün görev "MEB sorusu" diye etiketlenmez. Eski (2018) program kullanılmaz.

## 2. Kapsam

### 2.1 Birincil kod
**MAT.6.1.1** "Karşılaştığı problem durumlarında bir doğal sayının çarpan ve katlarına yönelik muhakeme yapabilme" (s. 67). Bu oyun kodun **çarpan** yönünün birincil sahibidir (`docs/GAME_CATALOG.json`: G06-01-01 Çarpanlar). Kat yönü (katları üretme, sıralama, kat örüntüsü) G06-01-02 Tren İstasyonu'nundur; burada kat yalnız "a, n'nin çarpanıysa n, a'nın katıdır" **ilişkisi** olarak (L9) ve hata kodu `E_FACTOR_MULTIPLE` ile geçer.

| Bileşen | PDF (s. 67, birebir) | Oyundaki karşılığı | Açıldığı seviye |
|---|---|---|---|
| a | "Karşılaştığı durumlarda bir doğal sayının çarpan ve katlarına yönelik varsayımlarda bulunur." | Sipariş durumundan varsayım kartı seçme/kurma | L2 (L6'da ağırlıklı) |
| b | "Varsayımına yönelik örnek durumların içerdiği ilişkileri inceleyerek bir doğal sayının çarpan ve katlarına ilişkin genellemeleri belirler." | Palet/kalan/defter örneklerinden genelleme | L1 |
| c | "Elde ettiği genellemelerin varsayımını karşılayıp karşılamadığını çeşitli modellerle gösterir." | Palet (alan modeli), kalan bandı, çarpan çifti gökkuşağı, yüzlük tablo ile sınama | L1 (L7'de ağırlıklı) |
| ç | "Varsayımı ile ilgili ulaştığı sonuca yönelik doğrulayabileceği matematiksel bir önermeyi sözel ya da sembolik temsil ile sunar." | Önerme Plakası (sözel/sembolik çip dizgisi, yazma) | L4 (L8'de ağırlıklı) |
| d | "Farklı problemlerin pratik yoldan çözümüne yönelik oluşturduğu önermenin gerekçelerini sunar." | Çevre Tezgâhı (alanı bilinen dikdörtgenin en kısa/en uzun çevresi, s. 69), Sipariş Planlayıcı | L10 |
| e | "Önermenin geçerliliğini destekleyen kapsayıcı örnekler verir." | Destekleyen örnek kümesi seçme/üretme | L3 |
| f | "İşe koştuğu doğrulamanın benzer önermelere uygulanıp uygulanamayacağını değerlendirir." | Yöntem Masası | L13 |

Genellemeler ve önermeler (s. 68–69): "Tüm doğal sayılar (sıfır hariç) 1 ve kendisine kalansız bölünür."; "Bir doğal sayının çarpanlarını bulmak ile bölenlerini bulmak aynı anlama gelmektedir."; "Her doğal sayı herhangi iki doğal sayının çarpımı şeklinde yazılabilir."; "Bir doğal sayının en küçük doğal sayı böleni 1'dir."; "Sıfır hariç bir doğal sayının en büyük doğal sayı böleni kendisidir."; varsayım örneği "Çarpanlar sonludur, katlar ise ardışık sıralanır." Bunlar oyunun önerme kütüphanesindedir (§6.4).

**Temel kabul (s. 68):** doğal sayılarla çarpma-bölme ve aralarındaki ilişki bilinir. Bu yüzden hesaplama öğretilmez; **çarpan kavramı ve muhakeme** öğretilir.

### 2.2 Kapsam dışı (kullanma; betik öğrenci metninde reddeder)
- MAT.6.1.2 bölünebilme ölçütleri (rakam toplamı, son rakam kuralı) → G06-01-03 Sayı Kasası.
- MAT.6.1.3 asal sayı, asal çarpan, çarpan ağacı → G06-01-04 Asal Gezegen. ("Yalnız iki çarpanı olan sayı" gözlemi örnek olarak çıkabilir ama adlandırılmaz, sınıflandırılmaz.)
- MAT.6.1.4 ortak bölen/ortak kat, iki sayıyı birlikte eşit paylaştırma → G06-01-05, G06-01-06.
- Katları listeleme/sıralama, kat örüntüsü → G06-01-02.
- Kesir sadeleştirme (s. 69'da önermenin kullanım alanı olarak geçer) → G06-01-07/08; burada yok.
- Üslü gösterim, "kare sayı" terimi. Aynı iki sayının çarpımı yalnız "a × a" ya da "kare palet (satır = sütun)" diye geçer.

## 3. Oyun kurgusu
Oyuncu **Faktör Fabrikası'nın çırak mühendisidir** (adı yok, kişisel veri yok). Fabrikanın ustası **Usta Nehir** (model aşamasında sesli düşünür); iki yardımcı robot **Pırıl** ve **Tork** tanılama görevlerinde birer çözüm getirir, biri hatalıdır. Fabrikaya sipariş gelir: "N sandık". Sandıklar ancak **tam dolu dikdörtgen palet** olarak sevk edilebilir; dikdörtgenin satır ve sütun sayısı **çarpan çiftidir**. Fabrikanın her makinesi bir muhakeme aracıdır. Ödül yalnız öğrenmeyledir: doğru kurulan her palet fabrikanın **Çarpan Duvarı**na bir çift olarak asılır; atölye büyür. Jeton, seri, satın alma, süre yok.

### 3.1 Araçlar (`mechanic`; HTML + dokunmatik + 3D, Android tablet SM-X810)
| mechanic | Araç | Öğrencinin eylemi | Hesaplanan cevap |
|---|---|---|---|
| `palet_presi` | Palet Presi | satır sayısını seçer, pres sütunu doldurur; artan sandık banttan düşer | çarpan çifti(leri) |
| `kalan_bandi` | Kalan Bandı | kutu boyu seçer; bant kalan sandığı gösterir | kalansız bölenler |
| `carpan_defteri` | Çarpan Defteri | 1'den başlayarak çiftleri yazar, durma işaretini koyar; çiftler gökkuşağı yayıyla bağlanır | tam çarpan listesi |
| `ters_siparis` | Ters Sipariş Masası | eksik çarpanı ya da sayıyı bulur | sayı |
| `varsayim_panosu` | Varsayım Panosu | varsayım kartını "her zaman / bazen / hiçbir zaman" rafına koyar, örnek paletlerle sınar | doğruluk değeri |
| `karsi_ornek` | Karşı Örnek Tezgâhı | varsayımı çürüten ya da destekleyen sandık sayılarını seçer | karşı örnek / örnek kümesi |
| `onerme_plakasi` | Önerme Plakası | sözel/sembolik çiplerden önerme dizer, plakaya basar | doğru önerme (kütüphaneden) |
| `kat_koprusu` | Kat Köprüsü | çarpan cümlesini kat cümlesine çevirir (yalnız ilişki) | ilişki doğruluğu |
| `cevre_tezgahi` | Çevre Tezgâhı | alanı bilinen dikdörtgen depo alanına çit seçer | en kısa/en uzun çevre |
| `siparis_planlayici` | Sipariş Planlayıcı | koşullu siparişte uygun kutu boylarını seçer | koşulu sağlayan çarpanlar |
| `tek_raf` | Tek Kalan Raf | çarpan sayısını sayar, eşsiz kalan rafı bulur | çarpan sayısı |
| `yontem_masasi` | Yöntem Masası | bir doğrulama yönteminin başka önermeye uyup uymadığına karar verir | evet/hayır + gerekçe |
| `ariza_masasi` | Arıza Masası | Pırıl ve Tork'un çözümlerinden hatalıyı ve hatanın türünü bulur | hatalı çözüm + hata kodu (betik sınıflar) |
| `sinav_sayfasi` | Sınav Sayfası | sade ekranda yazılı çözüm | — |

### 3.2 Fabrika ipucu (`factoryCue`)
Sınav dışında her görevde zorunlu: 3D fabrikada **cevabın parçası olan** görünür olay (ör. "7 satır seçilince pres 3 sütun doldurur, 3 sandık banttan düşer: 24 = 7 × 3 + 3"). Kâğıt teste çevrilebilen görev oyun görevi sayılmaz; sınavda `factoryCue` yasaktır.

### 3.3 Rastgele denemeyle ustalık yok
- Bağımsız ve sonrası (independent, transfer, case, exam) her görev `adimli`dır ve en az bir **gerekçe** adımı içerir (`"role": "gerekce"` olan `secim`/`coklu_secim` ya da `yazma`). Sonuç ile gerekçe birlikte doğru olmalı.
- `secim` en az 3 seçenek; her yanlış seçeneğin bir `error` kodu vardır. Çeldiriciler gerçek kavram yanılgılarından (hata kodlarından) gelir ve doğru seçenek kadar ayrıntılıdır.
- **Uzunluk ipucu yok:** tek doğrulu `secim`lerde doğru seçenek, bir bölümde ya da bütün planda seçimlerin %45'inden fazlasında "tek başına en uzun seçenek" olamaz (rastlantı ≈ %30; betik hata verir).
- Yanlışta aynı seçenek tekrar seçtirilmez: hata açıklanır → `repair` seviyesinden yeni mini görev.
- Ustalık: bir seviyenin `independent` görevi + farklı sayıyla `transfer` görevi, ikisi de yardımsız.

### 3.4 Aşama düzeni (Kademeli Sorumluluk Devri)
**Tam seviye (6 görev, sıra sabit):** `model` (Usta Nehir gösterir, öğrenci bir kritik adımı yapar) → `guided` (adımlar adlı) → `guided_faded` (ipucu yalnız istenirse) → `diagnostic` (Pırıl ile Tork; biri hatalı) → `independent` (yeni sayı, yardım yok) → `transfer` (fabrika dışı bağlam, yardım yok).
**Birleşik seviye (L9, 6 görev):** aynı sıra; çarpan–kat ilişkisi.
**Vaka (L5, L14; 5 görev):** hepsi `case`, yeni sayı, yardım yok, seviyelerinin bileşenlerini karıştırır.
**Onarım (L15; 6 görev, `repair`):** en sık hatalar; yardım istenirse.
**Sınav (L16; 12 görev, `exam`):** dekorsuz sade ekran, fabrika yok, `context` fabrika olamaz; açık uçlu, doğru-yanlış, eşleştirme (s. 68 izleme testi biçimleri) ve çoktan seçmeli; a–f bileşenlerinin hepsi; ≥2 `yazma`.
**MEB (L17):** 15 boş yuva.

Yardım: `model`, `guided` → `full` (3 ipucu); `guided_faded`, `diagnostic`, `repair` → `on_request` (3 ipucu); `independent`, `transfer`, `case`, `exam` → `none` (ipucu listesi boş).

## 4. Diğer matematik oyunlarıyla çakışma
| Oyun | Birincil alan | Temas | Karar |
|---|---|---|---|
| 01-02 Tren İstasyonu | katlar (MAT.6.1.1 kat yönü) | çarpan↔kat | Burada katlar listelenmez/sıralanmaz; yalnız ilişki cümlesi (L9). |
| 01-03 Sayı Kasası | MAT.6.1.2 bölünebilme | "kalansız bölünür" | Kalan burada **bölme yapılarak/palet kurularak** görülür; rakam toplamı, son rakam kuralı yok. |
| 01-04 Asal Gezegen | MAT.6.1.3 | yalnız 1 ve kendisi | Asal sözcüğü, sınıflama, çarpan ağacı, asal çarpanlara ayırma yok. |
| 01-05 Hazine Paylaşımı | ortak bölen | iki sayıyı eşit paylaştırma | İki sayının ortak bölenleri yok; her görev tek sayının çarpanlarıyla. |
| 01-06 Festival | ortak kat | — | Yok. |
| 01-07/08 Pizza, Pastane | kesir | sadeleştirme | Yok. |

**Yasak mekanikler:** zaman çizelgesi/tren kalkışı (01-02), kasa şifresi rakam kuralı (01-03), gezegen sınıflandırma ve çarpan ağacı (01-04), hazineyi iki sayıya bölüştürme (01-05), eşzamanlı gösteri (01-06), pizza dilimi (01-07). GPT prototipinin `routing`, `code`, `rebalance`, `strategy` (jeton/hız), `mix` görevleri kullanılmaz.

## 5. Seviye listesi (17 seviye, 115 görev: 100 özgün + 15 MEB yuvası)
| L | Seviye | Bileşen (odak) | Tür | Görev | id |
|---:|---|---|---|---:|---|
| 1 | Palet Presi: Çarpan Çifti Bir Dikdörtgendir | b, c | tam | 6 | 001–006 |
| 2 | Kalan Bandı: Çarpan = Kalansız Bölen | a, b, c | tam | 6 | 007–012 |
| 3 | Çarpan Defteri: Hiçbirini Kaçırma | b, c, e | tam | 6 | 013–018 |
| 4 | Ters Sipariş: Eksik Çarpanı Bul | b, ç, e | tam | 6 | 019–024 |
| 5 | VAKA 1 — Açılış Haftası | a, b, c, ç, e | vaka | 5 | 025–029 |
| 6 | Varsayım Panosu: Her Zaman mı, Bazen mi? | a, b | tam | 6 | 030–035 |
| 7 | Karşı Örnek Tezgâhı | a, b, c, e | tam | 6 | 036–041 |
| 8 | Önerme Plakası: Sözle ve Sembolle | ç, e | tam | 6 | 042–047 |
| 9 | Kat Köprüsü: Çarpan ile Kat Aynı İlişkinin İki Yüzü | b, ç, e | birleşik | 6 | 048–053 |
| 10 | Çevre Tezgâhı: En Kısa ve En Uzun Çit | c, d | tam | 6 | 054–059 |
| 11 | Sipariş Planlayıcı: Koşullu Siparişler | d, e | tam | 6 | 060–065 |
| 12 | Tek Kalan Raf: Kaç Çarpan Var? | a, b, c, e | tam | 6 | 066–071 |
| 13 | Yöntem Masası: Bu Doğrulama Başka Yerde İşe Yarar mı? | c, f | tam | 6 | 072–077 |
| 14 | VAKA 2 — Büyük Fabrika Fuarı | a–f | vaka | 5 | 078–082 |
| 15 | Onarım Atölyesi: Pırıl ile Tork'un Arızaları | a–f | onarım | 6 | 083–088 |
| 16 | Bağımsız Akademik Sınav | a–f | sınav | 12 | 089–100 |
| 17 | MEB Değerlendirme Yuvaları | kaynak/hak bekliyor | yuva | 15 | 101–115 |

Toplam 100 özgün görev; 150'ye zorlanmadı (tek kazanımın çarpan yönü, 15 ders saatlik temanın bir parçası; sayı yalnız artırılarak çoğaltma çeşitlilik değildir). Seviye başına odak notları:
- **L1** alan modeli: ≥3 görevde `palet`; döndürülmüş palet aynı çifttir (`E_ROW_COL`).
- **L2** kalan: ≥3 görevde kalan bandı; "çarpan bulmak = bölen bulmak" genellemesi; `E_REMAINDER`, `E_FACTOR_MULTIPLE` açılır.
- **L3** sistematik liste: 1'den başla, çift çift, küçük sayının kendisiyle çarpımı n'yi geçince dur; ≥3 `liste`; `E_MISSING_PAIR`, `E_STOP_EARLY`, `E_ONE_SELF`, `E_NOT_FACTOR`, `E_DOUBLE_ROOT` açılır.
- **L4** ters sipariş: a × ? = n; çarpanları verilen sayıyı bulma; "çarpanın çarpanı da çarpandır"; `E_INVERSE`.
- **L6** varsayım: ≥4 `varsayim`; `E_ONE_EXAMPLE`, `E_SOMETIMES`, `E_BIGGER_MORE`.
- **L7** karşı örnek ve kapsayıcı örnek: ≥3 görevde karşı örnek kümesi; `E_COUNTEREX`.
- **L8** önerme: ≥2 sözel, ≥2 sembolik (`onerme` çipleri), ≥1 `yazma`; `E_PROPOSITION`, `E_SYMBOL`.
- **L9** çarpan–kat ilişkisi: katlar listelenmez.
- **L10** çevre (s. 69 örneği): ≥3 `cevre`; `E_PERIMETER`.
- **L11** koşullu sipariş: ≥3 `plan`; `E_CONSTRAINT`.
- **L12** çarpan sayısı: çiftler argümanı, tek sayıda çarpan ↔ a × a; `E_ODD_COUNT`.
- **L13** yöntem: ≥4 görevde bir yöntemin (alan modeli, çift eşleme, kalan bandı, tek karşı örnek) başka önermeye uygulanabilirliği; `E_METHOD_SCOPE`.

**Taze sayı havuzları** (independent, transfer, case, exam görevlerinin ana sayısı `numbers[0]`; havuzlar ayrılmıştır, başka bölüm bu sayıları ana sayı olarak hiç kullanmaz; havuzdaki bir sayı ana sayı olarak yalnız bir kez kullanılır):
- Bölüm A (L1–L5): 18, 20, 28, 30, 40, 42, 45, 50, 52, 54, 66, 70, 75, 76
- Bölüm B (L6–L10): 26, 32, 44, 56, 63, 64, 78, 80, 81, 88, 98, 99
- Bölüm C (L11–L16): 34, 38, 46, 49, 51, 57, 58, 65, 68, 69, 77, 84, 85, 90, 91, 92, 95, 96, 100, 105, 108, 110, 112, 120, 126, 132, 135, 144
- Ortak (yalnız model/guided/guided_faded/diagnostic/repair): diğer bütün 1–150 sayıları (ör. 6, 8, 9, 10, 12, 15, 16, 24, 36, 48, 60, 72).
- Varsayım görevlerinde `numbers[0]` sınanan ilk örnek sayıdır; aynı kural geçerlidir.

**Bölümler:** A = L1–L5 (001–029) · B = L6–L10 (030–059) · C = L11–L16 (060–100) · L17 yuvaları build yazar (101–115).

## 6. Biçim
Her bölüm dosyası: `part-A.json` = `{ "tasks": [ ... ] }`.

### 6.1 Görev
```json
{ "id": "001", "level": 1, "phase": "model",
  "outcomes": ["MAT.6.1.1"], "components": ["MAT.6.1.1.b", "MAT.6.1.1.c"],
  "skill": "24 sandığı tam dolu dikdörtgen palete dizerek bir çarpan çifti bulma",
  "context": "fabrika",
  "numbers": [24],
  "mechanic": "palet_presi",
  "factoryCue": "Usta Nehir 4 satırı seçer; pres 6 sütun doldurur, boş göz kalmaz; Çarpan Duvarı'na 4 × 6 asılır.",
  "question": "Öğrenciye görünen görev metni",
  "steps": ["öğrencinin sırayla yaptığı oyun içi işlemler"],
  "interaction": { "type": "adimli", "steps": [ ... ] },
  "solution": "Doğru sonuç ve kısa gerekçe (öğretmen görür)",
  "rubric": [],
  "hints": ["1 kural", "2 yöntem", "3 çalışılmış adım"],
  "feedback": { "E_ROW_COL": "Yanlışın nedenini açıklayan cümle" },
  "repair": { "E_ROW_COL": 1 },
  "help": "full",
  "source": "original" }
```
- `components` yalnız `MAT.6.1.1.<a|b|c|ç|d|e|f>`; bileşen açıldığı seviyeden (§2.1) önce kullanılamaz.
- `context`: `fabrika` ya da fabrika dışı bağlam (`okul bahçesi`, `sınıf düzeni`, `fidan dikimi`, `fotoğraf albümü`, `kitaplık`, `karo döşeme`, `takım kurma`, `koro dizilişi`, `otopark`, `kütüphane`, `bahçe`, `spor salonu`, `pazar tezgâhı`, `sergi`, `matematik`). `transfer` ve `exam` görevleri fabrika olamaz; transfer ve sınav metninde fabrika sözcükleri (fabrika, palet, pres, bant, Usta Nehir, Pırıl, Tork) geçmez.
- `numbers`: görevde geçen başlıca sayılar (1–150), ilki ana sayı.
- `steps`: 2–6 madde. `question` ≤ 420 karakter; `solution` ≤ 500.
- Her `error` kodunun `feedback` cümlesi ve `repair` seviyesi olur; `feedback`/`repair`'de görevde kullanılmayan kod olmaz.
- `repair[e]` ≤ görevin seviyesi ve bir öğretim seviyesidir (tam, birleşik, onarım; vaka/sınav/yuva değil); varsayılan onarım (§6.5) dışı değer uyarı verir. Hata kodu varsayılan onarım seviyesinden önce kullanılamaz.
- `rubric`: interaction içinde `yazma` varsa 3–5 madde, yoksa boş. Otomatik puan iddiası yok; yetişkin onayı.
- `yazma` görevinin `question` metni "Yazın yalnız bu cihazda kalır." cümlesini içerir; kişisel bilgi istenmez.
- Yasak sözcükler (öğrenci metni: question, steps, factoryCue, interaction metinleri, hints, feedback): `asal`, `EBOB`, `EKOK`, `ortak bölen`, `ortak kat`, `bölünebilme`, `rakamları toplamı`, `çarpan ağacı`, `kesir`, `sadeleştir`, `üslü`, `kare sayı`, `jeton`, `saniye`, `süre`, `hızlı ol`, `acele`; ayrıca `katlarını yaz/listele/sırala`, `ilk N katı`.
- Aynı seviyede iki görevin ana sayısı ancak model→guided(→guided_faded) zincirinde aynı olabilir. Etkileşim imzası (tür + ana sayı + soru türü) bütün plan boyunca tekrar etmez.
- Her görevde **en az bir hesaplanan öğe** vardır (§6.2'de "H" işaretli türler ya da `expr` taşıyan seçenek).

### 6.2 Etkileşim türleri (kanonik)
Ortak: her etkileşim nesnesinde `type`; `adimli` içindeki her adımda `label` (öğrenciye görünen kısa adım adı) ve isteğe bağlı `role` (`gerekce` | `sonuc` | `model`).

| type | Alanlar | Betik ne hesaplar | H |
|---|---|---|---|
| `palet` | `n`, `mode` (`one` \| `all` \| `rows`), `rows` (mode=rows), `answer` [[a,b],…] (a ≤ b, `rows` modunda [rows, n/rows] sırası korunur), `errors` {`remainder`, `rotated`} | n'nin çarpan çiftleri; `one`: answer geçerli tek çift; `all`: bütün çiftler; `rows`: rows \| n | H |
| `kalan` | `n`, `tries` [k…], `answer` [kalansız k…], `errors` {`remainder`} | n mod k | H |
| `liste` | `n`, `answer` [..], `errors` {`missing`, `extra`, `one_self`, `double`} | divisors(n) | H |
| `sayi` | `answer` (tam sayı), `expr` (§6.3), `traps` [{`value`, `error`, `expr`?}] | eval(expr) = answer; tuzak ≠ answer; tuzak `expr` varsa eşit | H |
| `secim` | `options` [{`text`, `correct`: true} \| {`text`, `error`}], isteğe bağlı her seçenekte `expr` (Python mantık ifadesi) | `expr` varsa: True ⇔ doğru seçenek | `expr` varsa H |
| `coklu_secim` | `options` (yukarıdaki gibi; birden çok `correct`) | aynı | `expr` varsa H |
| `siniflama` | `bins` [{`id`, `label`}], `items` [{`text`, `value`?, `claim`?, `bin`}], `rule` (`x` ile ifade, bin id döndürür) ya da `"rule": "claim"` | her öğenin bin'i | H |
| `eslestirme` | `left` [{`text`, `value`}], `right` [{`text`, `value`}], `answer` [[i, j]…], `rule` (`l`, `r` ile mantık ifadesi) | eşleşme tam ve tek | H |
| `varsayim` | `claim` (§6.4 kimlik), `domain` [lo, hi], `verdict` (`her_zaman` \| `bazen` \| `hicbir_zaman`), isteğe bağlı `pick` {`from` [..], `answer` [..], `want`: `counter` \| `support`} | doğruluk değeri alan içinde; `pick` cevabı = karşı örnek/destek kümesi | H |
| `onerme` | `chips` [{`id`, `text`}], `answer` [chip id…], `claim` (doğru önerme kimliği), `decoys` [{`id`, `text`, `error`}], `sentence` | önerme alan 1–100'de her zaman doğru; dizgi `sentence` ile aynı; tuzak çip cevapta yok | H |
| `cevre` | `n`, `ask` (`min` \| `max`), `answer` {`pair`, `perimeter`}, `errors` {`area`, `wrong_pair`} | 2(a+b) en küçük/en büyük | H |
| `plan` | `n`, `when` (`x` ile koşul), `ask` (`all` \| `count`), `answer` | {x ∈ divisors(n) : koşul} | H |
| `sayim` | `n`, `answer` (çarpan sayısı), `errors` {`odd`} | len(divisors(n)) | H |
| `tanilama` | `n`?, `expr`?, `solutions` [{`by`: "Pırıl"\|"Tork", `list`? \| `pairs`? \| `value`?, `work`}], `wrong` ("Pırıl"\|"Tork"), `error` | tam bir çözüm hatalı; `list`/`pairs` için hata türünü betik sınıflar ve `error` ile karşılaştırır; `value` için eval(expr) | H |
| `siralama` | `items` [..], `answer` [sıra] | — (yöntem sırası) | |
| `yazma` | `prompt`, `example` | — (rubrik) | |
| `adimli` | `steps` [etkileşim…] | iç adımlar | |

### 6.3 İfadeler (`expr`, `rule`, `when`)
Python ifadesi; yalnız şu adlar: `divisors(n)`, `pairs(n)`, `nd(n)` (çarpan sayısı), `is_factor(a, n)`, `per(a, b)` = 2(a+b), `per_min(n)`, `per_max(n)`, `rem(n, k)`, `x`, `l`, `r`, `abs`, `min`, `max`, `len`, `sorted`, `all`, `any`, `range`, `sum`. Örnek: `"expr": "per_min(36)"`, `"rule": "'carpan' if is_factor(x, 48) else 'degil'"`, `"when": "4 <= x <= 12"`.

### 6.4 Varsayım/önerme kütüphanesi (`claim`)
Betikte tanımlı; alan varsayılanı 1–100. `verdict` betikle hesaplanır.
| id | Metin (öğrenciye) | Sonuç (1–100) |
|---|---|---|
| `C_ONE` | 1, her doğal sayının (sıfır hariç) çarpanıdır. | her zaman |
| `C_SELF` | Sıfır hariç her doğal sayı kendisinin çarpanıdır. | her zaman |
| `C_MAX_SELF` | Bir sayının en büyük çarpanı kendisidir. | her zaman |
| `C_MIN_ONE` | Bir sayının en küçük çarpanı 1'dir. | her zaman |
| `C_PAIR` | a × b = n ise a ve b, n'nin çarpanıdır. (çiftler üzerinde) | her zaman |
| `C_DIV_EQ` | Bir sayıyı kalansız bölen her sayı o sayının çarpanıdır. | her zaman |
| `C_PRODUCT2` | Her doğal sayı iki doğal sayının çarpımı olarak yazılabilir. | her zaman |
| `C_FINITE` | Bir sayının çarpanları o sayıdan büyük olamaz; bu yüzden çarpanların sayısı sınırlıdır. | her zaman |
| `C_EVEN_2` | Her çift sayının çarpanları arasında 2 vardır. | her zaman |
| `C_ODD_NO_EVEN` | Tek sayıların çift çarpanı yoktur. | her zaman |
| `C_FACTOR_OF_FACTOR` | a, b'nin çarpanı ve b, n'nin çarpanıysa a da n'nin çarpanıdır. | her zaman |
| `C_MULTIPLE_FACTOR` | n, a'nın katıysa a, n'nin çarpanıdır. | her zaman |
| `C_HALF_GAP` | Bir sayının yarısı ile kendisi arasında başka çarpanı yoktur. | her zaman |
| `C_SMALL_PARTNER` | Her çarpan çiftinde küçük sayının kendisiyle çarpımı n'yi geçmez. | her zaman |
| `C_DOUBLE_MORE` | 2 × n'nin çarpan sayısı n'nin çarpan sayısından fazladır. | her zaman |
| `C_ODD_COUNT_SQUARE` | Çarpan sayısı tek olan her sayı bir sayının kendisiyle çarpımıdır (a × a). | her zaman |
| `C_BIGGER_MORE` | Büyük sayının çarpanı daha çoktur. (m < n çiftleri) | bazen |
| `C_AT_LEAST_2` | Her doğal sayının en az iki çarpanı vardır. | bazen (1) |
| `C_EVEN_COUNT` | Her sayının çarpan sayısı çifttir. | bazen |
| `C_EVEN_MORE` | Bir çift sayının çarpan sayısı, ondan küçük her tek sayının çarpan sayısından fazladır. | bazen |
| `C_HALF_IS_MAX` | Bir sayının kendisi hariç en büyük çarpanı o sayının yarısıdır. | bazen |
| `C_SUM_FACTOR` | a ve b, n'nin çarpanıysa a + b de n'nin çarpanıdır. | bazen |
| `C_PRODUCT_FACTOR` | a ve b, n'nin çarpanıysa a × b de n'nin çarpanıdır. | bazen |
| `C_DOUBLE_DOUBLE` | Bir sayıyı 2 ile çarparsak çarpan sayısı da 2 katına çıkar. | bazen |
| `C_ODD_ODD_COUNT` | Tek sayıların çarpan sayısı tektir. | bazen |
| `C_ZERO_FACTOR` | 0, her doğal sayının (sıfır hariç) çarpanıdır. | hiçbir zaman |
| `C_BIGGER_FACTOR` | Bir sayının kendisinden büyük bir çarpanı olabilir. | hiçbir zaman |
| `C_EVEN_ODD_ONLY` | Bir çift sayının bütün çarpanları çifttir. | hiçbir zaman (1 her zaman çarpan) |

### 6.5 Hata kodları (yalnız bunlar) ve varsayılan onarım
| Kod | Yanlış | Onarım |
|---|---|---|
| `E_ROW_COL` | 4 × 6 ile 6 × 4'ü farklı çift sayar ya da döndürülmüş paleti yeni çarpan sanar | 1 |
| `E_REMAINDER` | kalan bırakan sayıyı çarpan sanır | 2 |
| `E_FACTOR_MULTIPLE` | çarpan ile katı karıştırır (n'den büyük sayıyı çarpan sanır) | 2 |
| `E_NOT_FACTOR` | listeye çarpan olmayan sayı koyar | 2 |
| `E_MISSING_PAIR` | çiftin eşini yazmaz | 3 |
| `E_STOP_EARLY` | aramayı erken bitirir, çiftler eksik kalır | 3 |
| `E_ONE_SELF` | 1'i ya da sayının kendisini unutur | 3 |
| `E_DOUBLE_ROOT` | a × a çiftinde a'yı iki kez yazar/sayar | 3 |
| `E_INVERSE` | eksik çarpanı bölme yerine çıkarma/toplama ile bulur | 4 |
| `E_ONE_EXAMPLE` | bir-iki örnekten "her zaman" sonucuna atlar | 6 |
| `E_SOMETIMES` | "bazen" doğru olanı "her zaman" ya da "hiçbir zaman" sanır (ya da tersi) | 6 |
| `E_BIGGER_MORE` | büyük sayının daha çok çarpanı olduğunu sanır | 6 |
| `E_COUNTEREX` | varsayımı destekleyen örneği karşı örnek sanır (ya da tersi) | 7 |
| `E_PROPOSITION` | doğrulanamaz/eksik koşullu önerme kurar | 8 |
| `E_SYMBOL` | sembolik temsili yanlış kurar (ör. a + b = n) | 8 |
| `E_PERIMETER` | alanla çevreyi karıştırır ya da en kısa/en uzun çevrede yanlış çifti seçer | 10 |
| `E_CONSTRAINT` | siparişteki koşulu atlar | 11 |
| `E_ODD_COUNT` | çarpan sayısını yanlış sayar (a × a'yı iki kez) ya da hep çift sanır | 12 |
| `E_METHOD_SCOPE` | yöntemin başka önermeye uyup uymadığını yanlış değerlendirir | 13 |

`tanilama` görevinde `list`/`pairs` hatasının türünü betik belirler: çarpan olmayan sayı → `E_NOT_FACTOR`; tekrar eden sayı → `E_DOUBLE_ROOT`; 1 ya da n eksik → `E_ONE_SELF`; eksik çiftlerin hepsi belirli bir küçük sayıdan sonraysa → `E_STOP_EARLY`; aksi hâlde eşi eksik → `E_MISSING_PAIR`.

### 6.6 Doğrulama ve birleştirme
`python validate.py part-A.json` (tek bölüm) · `python validate.py part-A.json part-B.json part-C.json` (birlikte; havuz ve imza tekrarı) · `python build.py` → `tasks.json`, `LEVELS.md`, `LEVEL_LISTESI.md`, 15 MEB yuvası (`phase: meb_slot`, `source: meb_pending`). Kabul: 0 hata, 0 uyarı.

## 7. Durum
Yazılmış plan; oyun kodu, seslendirme/görsel, SM-X810 dokunmatik testi, öğretmen incelemesi ve öğrenci denemesi ayrı kanıt ister.

## 8. Açık sorular (sahip kararı bekliyor; varsayılan uygulanır)
1. Matematik ders kazanım defteri (`content/v9/math/OUTCOME_LEDGER.json`) yok; çarpan/kat bölüşümü katalogdan alındı. Varsayılan: bu SPEC §2 ve §4. İstek: `reports/requests/2026-12-19-claude-math-outcome-ledger.md`.
2. 100 özgün görev 180 bütçenin altındadır; varsayılan: kalite için bu sayı; sahip isterse L6–L13 için ikinci bağımsız/transfer varyantları eklenir.
3. "a × a" sayıları (kare palet) yalnız L12'de ve terimsiz kullanılır; sahip "kare sayı" teriminin 6. sınıfta kullanılmasını isterse güncellenir.
