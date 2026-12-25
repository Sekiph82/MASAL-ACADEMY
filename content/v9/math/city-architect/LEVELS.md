# Şehir Mimarı (G06-01-17) — seviyeler ve görevler (tam)

28 seviye · 180 görev (165 özgün + 15 MEB yuvası). Kaynak: [MAT.6.4.1–6.4.3](https://tymm.meb.gov.tr/assets/pdf/ortaokul-matematik-dersi_20260902_111111_630.pdf) s. 95–100 (sha256 `75f52f93672c…`). Şartname: [SPEC.md](SPEC.md). Kısa liste: [LEVEL_LISTESI.md](LEVEL_LISTESI.md). Cevaplar `validate.py` ile hesaplandı. Öğretmen/öğrenci doğrulaması yok.

## L1 · Çim Döşe: Alan = Sıra × Sıradaki Kare

_tam seviye · bileşenler: 2a, 3a, 3c · hata kodları: E_ADD_SIDES, E_CALC, E_PERIMETER, E_ROTATE, E_SETUP_

### 001 · Sekize Beşlik İlk Park · Model (Ayla gösterir) · Döşeme Arabası · kasaba

- Beceri: Dikdörtgen parseli sıra sıra döşeyerek alan = sıra sayısı × sıradaki kare bağıntısını gözden geçirme (bileşen 2a, 3a, 3c)
- Soru: Ayla 8 m × 5 m parselde çim döşemeyi gösteriyor: "Parsel 1 m × 1 m karelere bölündü. Bir sırada 8 kare var; iki sıra döşedim." Kalan sıraları döşe, kuralı parselin ölçüleriyle kur ve çim siparişini yaz.
- Kasabada (`lay_rows`): Ayla ilk iki sırayı döşer; öğrenci kalan sıralara dokundukça 8 karelik çim şeridi zıplayarak iner, sayaç '3 sıra × 8 kare' diye artar; son sırada parsel tamamen yeşerir.
- Parseller: p1: 8 × 5 dikdörtgen
- Adımlar: Döşeme Arabası'yla kalan sıraları ser. → Kuralı kur: parselin kenarlarına dokun, araya işlemi koy. → Çim siparişini yaz.
- Etkileşim (cevap anahtarı):
  - **Sıraları döşe** · `doseme` [lay_rows]: 5 sıra × 8 → **40**
  - **Ayla'nın kuralını işlem olarak kur** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **40** · yanlış kalıplar: w+h `E_ADD_SIDES`; w+h+w+h `E_PERIMETER`; * `E_SETUP`
  - **Çim siparişi (m²)** · `alan` [order]: p1 → **40** · tuzak: 26 `E_PERIMETER`; 13 `E_ADD_SIDES`
- Çözüm: 5 sıra var, her sırada 8 kare: 5 × 8 = 40 birim kare, yani 40 m². 26, parselin çevresidir (çit); 13 yalnız bir sıra ve bir sütundur.
- İpuçları: Parselin içini kaplayan kareleri sayıyoruz. / Her sırada aynı sayıda kare var; sıra sayısıyla çarp. / 5 sıra × 8 kare = 40 kare = 40 m².
- `E_ADD_SIDES` → L1: 13, uzun ve kısa kenarın toplamı: yalnız bir sıra ile bir sütunu sayar. Parselde 5 sıra var, her sırada 8 kare.
- `E_PERIMETER` → L1: 26, parselin kenarlarını dolaşan çit uzunluğudur (çevre). Alan, içi kaplayan 40 karedir.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Bir sıradaki kare sayısı ile sıra sayısını bul; alan bu ikisinin çarpımıdır.
- Yardım: full

### 002 · Dokuza Altılık Bostan · Rehberli · Döşeme Arabası · kasaba

- Beceri: Yeni dikdörtgen parselde sıra döşemesini başlatıp alanı sipariş defterine yazma (bileşen 2a, 3a, 3c)
- Soru: Mahalle bostanı 9 m × 6 m. Adım 1: ilk sırayı döşe ve bir sırada kaç kare olduğunu gör. Adım 2: kaç sıra olduğunu say. Adım 3: Sipariş Defteri'ne çim alanını yaz.
- Kasabada (`lay_rows`): Öğrenci ilk sırayı döşeyince 9 kare yanar; Döşeme Arabası kalan sıraları gölge olarak gösterir. Doğru sipariş gelince gölgeler çime döner; çevre yazılırsa parsel kenarına çit dizilir.
- Parseller: p1: 9 × 6 dikdörtgen
- Adımlar: İlk sırayı döşe. → Sıra sayısını bul. → Alanı m² olarak sipariş et.
- Etkileşim (cevap anahtarı):
  - **Sıra döşe** · `doseme` [lay_rows]: 6 sıra × 9 → **54**
  - **Çim siparişi (m²)** · `alan` [order]: p1 → **54** · tuzak: 30 `E_PERIMETER`; 15 `E_ADD_SIDES`; 45 `E_CALC`
- Çözüm: Bir sırada 9 kare, 6 sıra: 6 × 9 = 54 m².
- İpuçları: Bir sıradaki kare sayısı = uzun kenar = 9. / Sıra sayısı kısa kenar kadardır: 6 sıra. / 6 × 9 = 54; sipariş 54 m².
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_CALC` → L1: 45, 5 × 9 eder; parselde 6 sıra var. 6 × 9'u yeniden hesapla.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- Yardım: full

### 003 · Döndürülen Oyun Parseli · Azalan yardım · Döşeme Arabası · kasaba

- Beceri: Dikdörtgen parsel döndürülünce alanın değişmediğini görme ve alanı hesaplama (bileşen 2a, 3a, 3c)
- Soru: Oyun parseli 12 m × 7 m. Önce çim siparişini yaz. Sonra parseli döndür: artık 12 sıra ve her sırada 7 kare var. Dönen parsel için kaç m² çim gerektiğini yaz.
- Kasabada (`rotate`): Öğrenci parseli çeyrek tur döndürür; sıra şeritleri 12 sıra × 7 kareye dönüşür ama döşenmiş kareler aynı kalır ve sayaç değişmez.
- Parseller: p1: 12 × 7 dikdörtgen
- Adımlar: Alanı sipariş et. → Parseli döndür. → Dönen parselin siparişini yaz ve iki sayıyı karşılaştır.
- Etkileşim (cevap anahtarı):
  - **Çim siparişi (m²)** · `alan` [order]: p1 → **84** · tuzak: 38 `E_PERIMETER`; 19 `E_ADD_SIDES`
  - **Dönen parselin çim siparişi (m²)** · `sayi` [rotate]: **84** (`rect(7,12)`) · tuzak: 144 `E_ROTATE`; 49 `E_ROTATE`; 38 `E_PERIMETER`; 19 `E_ADD_SIDES`
- Çözüm: Alan 7 × 12 = 84 m². Döndürünce 12 × 7 olur; kareler aynı kareler olduğu için alan yine 84 m².
- İpuçları: Döndürmek kare eklemez, kare silmez. / Sıra ve sıradaki kare sayıları yer değiştirir. / 7 × 12 = 12 × 7 = 84.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_ROTATE` → L1: Döndürmek kenarları değiştirmez: biri yine 12, öbürü yine 7. Aynı kenarı iki kez çarparsan parsele yeni kare eklenmiş ya da eksilmiş olur.
- Yardım: on_request

### 004 · İki Kaskın Otopark Hesabı · Denetim Masası · Denetim Masası · kasaba

- Beceri: İki çözümden çevreyi alan sanan hatalı olanı bulma (bileşen 2a, 3a, 3c)
- Soru: Otopark 11 m × 4 m. Sarı Kask ile Mavi Kask asfalt siparişi için alan hesapladı; biri hatalı. Hatalı fişi bul, sonra düzelt: doğru işlemi parselin ölçüleriyle kur.
- Kasabada (`inspect`): Sarı Kask ile Mavi Kask fişlerini Denetim Masası'na koyar; hatalı fiş seçilince otopark kenarına 30 m'lik çit dizilir, parsel içi boş kalır.
- Parseller: p1: 11 × 4 dikdörtgen
- Adımlar: Hatalı fiş. → Fişi düzelt: doğru işlemi kur.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Mavi Kask** `E_PERIMETER` (doğru `rect(11,4)`)
    - Sarı Kask (44): 4 sıra, her sırada 11 kare: 4 × 11 = 44 m².
    - Mavi Kask (30): Kenarları dolaştım: 11 + 4 + 11 + 4 = 30 m².
  - **Fişi düzelt: doğru işlemi kur** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **44** · yanlış kalıplar: w+h `E_ADD_SIDES`; w+h+w+h `E_PERIMETER`; * `E_SETUP`
- Çözüm: Hatalı Mavi Kask: 30, otoparkın çevresidir. Alan 4 × 11 = 44 m².
- İpuçları: Fişlerden hangisi parselin içini sayıyor? / Kenarları dolaşmak çiti verir. / 4 sıra × 11 = 44; Mavi Kask'ınki çevre.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Bir sıradaki kare sayısı ile sıra sayısını bul; alan bu ikisinin çarpımıdır.
- Yardım: on_request

### 005 · Basketbol Sahası Zemini · Bağımsız · Sipariş Defteri · kasaba

- Beceri: Yeni dikdörtgen sahanın alanını yardımsız bulma ve yöntemi gerekçelendirme (bileşen 2a, 3a, 3c)
- Soru: Basketbol sahası 15 m × 8 m. Zemin 1 m² kauçuk karolarla kaplanacak. Önce yöntemini sahanın ölçüleriyle işlem olarak kur, sonra kaç m² karo gerektiğini yaz.
- Kasabada (`order`): Doğru sipariş yazılınca sahaya 8 sıra kauçuk karo birden iner ve potalar dikilir; çevre yazılırsa sahanın kenarına çizgi boyanır ama içi boş kalır.
- Parseller: p1: 15 × 8 dikdörtgen
- Adımlar: Yöntemini kur. → Alanı sipariş et.
- Etkileşim (cevap anahtarı):
  - **Yöntemini kur** · `islem` [stamp] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **120** · yanlış kalıplar: w+h `E_ADD_SIDES`; w+h+w+h `E_PERIMETER`; * `E_SETUP`
  - **Karo siparişi (m²)** · `alan` [order]: p1 → **120** · tuzak: 46 `E_PERIMETER`; 23 `E_ADD_SIDES`; 105 `E_CALC`
- Çözüm: 8 × 15 = 120 m². 46 çevre, 23 bir sıra ile bir sütundur.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_CALC` → L1: 105, 7 × 15 eder; sahada 8 sıra var.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Bir sıradaki kare sayısı ile sıra sayısını bul; alan bu ikisinin çarpımıdır.
- Yardım: none

### 006 · Sınıfın Halı Kareleri · Transfer (Proje Masası) · Döşeme Arabası · sınıf

- Beceri: Okul bağlamında zemin karolarını sıra sıra yerleştirerek alanı bulma (bileşen 2a, 3a, 3c)
- Soru: 9 m × 8 m sınıf zemini 1 m × 1 m halı karolarla kaplanacak. Karoları sıra sıra döşe, işlemini kur ve karo sayısını bul. Arkadaşın "Çevre kadar, 34 karo yeter." diyor; bunu sonucunla sına.
- Kasabada (`lay_rows`): Proje Masası'nda sınıf maketi belirir; öğrenci halı karo şeritlerini sıralara yerleştirir, maket kapı tarafından pencereye doğru dolar.
- Parseller: p1: 9 × 8 dikdörtgen
- Adımlar: Karo sıraları. → Yöntemini kur. → Karo sayısı.
- Etkileşim (cevap anahtarı):
  - **Karo sıraları** · `doseme` [lay_rows]: 8 sıra × 9 → **72**
  - **Yöntemini kur** · `islem` [stamp] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **72** · yanlış kalıplar: w+h `E_ADD_SIDES`; w+h+w+h `E_PERIMETER`; * `E_SETUP`
  - **Karo sayısı** · `alan` [order]: p1 → **72** · tuzak: 34 `E_PERIMETER`; 17 `E_ADD_SIDES`
- Çözüm: 8 sıra × 9 karo = 72 karo (72 m²). Çevre 34 m'dir; kenara dizilen karolar içi örtmez.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Bir sıradaki kare sayısı ile sıra sayısını bul; alan bu ikisinin çarpımıdır.
- Yardım: none


## L2 · Sipariş Defteri: Gereken Bilgi, Doğru Birim

_tam seviye · bileşenler: 2a, 3a, 3b, 3c, 3ç · hata kodları: E_ADD_SIDES, E_EXTRA_DATA, E_PERIMETER, E_SETUP, E_UNIT_NAME_

### 007 · Fırın Bahçesinin Ölçü Etiketleri · Model (Ayla gösterir) · Sipariş Defteri · kasaba

- Beceri: Gerçek yaşam probleminde alanla ilgili bileşenleri (kenarlar, birim) gereksiz verilerden ayırma (bileşen 2a, 3a, 3b, 3c)
- Soru: Fırın bahçesine çim serilecek. Parselde dört etiket var: uzun kenar 10 m, kısa kenar 6 m, eski çit 32 m, ağaç boyu 4 m. Ayla: "Bana yalnız tabanı kaplayan ölçüler lazım." Gerekli etiketleri seç, kamyonu yükle.
- Kasabada (`tag`): Parselin üstünde dört ölçü etiketi asılıdır; Ayla gerekli etiketlere dokununca etiketler yeşil yanar, gereksizler (ağaç boyu, eski çit) soluklaşır.
- Parseller: p1: 10 × 6 dikdörtgen
- Adımlar: Gerekli ölçü etiketlerine dokun. → Kamyona doğru yükü yükle.
- Etkileşim (cevap anahtarı):
  - **Gerekli etiketler** · `coklu_secim` [tag] · nesne `olcu_etiketi`
    - _dünyada: Dokunulan ölçü etiketi parsel kenarında yanar ve Döşeme Arabası'na yüklenir._
    - a) Uzun kenar 10 m — ✔
    - b) Kısa kenar 6 m — ✔
    - c) Eski çit 32 m — ✘ `E_EXTRA_DATA`
    - ç) Ağaç boyu 4 m — ✘ `E_EXTRA_DATA`
  - **Sipariş fişi** · `secim` [load] · nesne `kamyon`
    - _dünyada: Kamyon seçilen yükle yüklenir, parsele gider ve boşaltır; eksik yükte köşe çıplak kalır, fazla yük taşar._
    - a) Çim: 60 m — ✘ `E_UNIT_NAME`
    - b) Çim: 60 m² — ✔
    - c) Çim: 32 m² — ✘ `E_PERIMETER`
  - **Çimi parsele ser (m²)** · `alan` [order]: p1 → **60**
- Çözüm: Alan için yalnız iki kenar gerekir: 10 × 6 = 60 m². Eski çit (32 m) çevre, ağaç boyu (4 m) yüksekliktir; ikisi de alanı değiştirmez. Alan kare birimle yazılır: 60 m².
- İpuçları: Çim zemini kaplar: tabanın iki kenarı yeter. / Çit çevreyi, ağaç boyu yüksekliği gösterir. / 10 × 6 = 60; birim m².
- `E_EXTRA_DATA` → L2: Sorudaki her sayı alana girmez. Yalnız parselin tabanını kaplayan iki kenar gerekir; yükseklik, eski çit ya da adet bilgisi alanı değiştirmez.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_UNIT_NAME` → L2: Alan kare birimle yazılır (m², dm², cm²). 'm' bir uzunluk birimidir; sipariş fişi kare birim ister.
- Yardım: full

### 008 · Pazar Tezgâhları Zemini · Rehberli · Sipariş Defteri · kasaba

- Beceri: Verilenleri seçip pazar yeri zeminini hesaplama ve problemi kendi sözleriyle anlatma (bileşen 2a, 3a, 3b, 3c, 3ç)
- Soru: Pazar yerinin zemini taşla kaplanacak. Etiketler: zemin 14 m × 5 m, tente yüksekliği 3 m, tezgâh sayısı 20. Adım 1: gerekli etiketleri seç. Adım 2: alanı yaz. Adım 3: çözüm yolunu adım adım sırala.
- Kasabada (`tag`): Pazar yeri parselinde etiketler sallanır; öğrenci gerekli olanlara dokunur, Sipariş Defteri açılır ve sesli not düğmesi yanar.
- Parseller: p1: 14 × 5 dikdörtgen
- Adımlar: Gerekli etiketleri seç. → Alanı sipariş et. → Problemi kendi sözlerinle anlat.
- Etkileşim (cevap anahtarı):
  - **Gerekli etiketler** · `coklu_secim` [tag] · nesne `olcu_etiketi`
    - _dünyada: Dokunulan ölçü etiketi parsel kenarında yanar ve Döşeme Arabası'na yüklenir._
    - a) Zemin uzunluğu 14 m — ✔
    - b) Tente yüksekliği 3 m — ✘ `E_EXTRA_DATA`
    - c) Zemin genişliği 5 m — ✔
    - ç) Tezgâh sayısı 20 — ✘ `E_EXTRA_DATA`
  - **Taş siparişi (m²)** · `alan` [order]: p1 → **70** · tuzak: 210 `E_EXTRA_DATA`; 38 `E_PERIMETER`
  - **Yöntemini sırala** · `yazma` [record]: Çözüm yolunu sırayla diz. _(örnek: Zeminin taş alanı isteniyor. Zemin 14 m'ye 5 m. Tente yüksekliği ve tezgâh sayısı zemini kaplamaz, onları kullanmadım. 5 sıra × 14 = 70 m².)_
- Çözüm: Zemin 14 × 5 = 70 m². Tente yüksekliği ve tezgâh sayısı alanı etkilemez.
- Rubrik: İstenen alanı (taş zemini) belirtir. · Kullanılan iki kenarı yazar. · En az bir gereksiz veriyi ve nedenini söyler. · Sonucu m² ile yazar.
- İpuçları: Taş zemini kaplar. / Yalnız zeminin iki kenarını kullan. / 5 × 14 = 70 m²; tente ve tezgâh dışarıda kalır.
- `E_EXTRA_DATA` → L2: Sorudaki her sayı alana girmez. Yalnız parselin tabanını kaplayan iki kenar gerekir; yükseklik, eski çit ya da adet bilgisi alanı değiştirmez.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- Yardım: full

### 009 · Kreş Bahçesinin Sipariş Fişi · Azalan yardım · Sipariş Defteri · kasaba

- Beceri: Bileşenler arasındaki ilişkiyi (alan = uzun kenar × kısa kenar) doğru kuran yükü kamyona yükleyerek seçip hesaplama (bileşen 2a, 3a, 3b, 3c)
- Soru: Kreş bahçesi 13 m × 6 m; bahçenin bir yanında 2 m yüksekliğinde duvar var. Zemin kauçukla kaplanacak. Önce alanı veren işlemi kur, sonra alanı yaz.
- Kasabada (`order`): Depoda üç kamyon farklı yüklerle bekler; öğrenci birini parsele yollar, yük doğruysa kauçuk zemin parsele yayılır, yanlışsa duvarın yüzüne tırmanır.
- Parseller: p1: 13 × 6 dikdörtgen
- Adımlar: Alanı veren işlem. → Kauçuk siparişi.
- Etkileşim (cevap anahtarı):
  - **Alanı veren işlem** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **78** · fazla ölçü duvar 2 `E_EXTRA_DATA` · yanlış kalıplar: w+h `E_ADD_SIDES`; w+h+w+h `E_PERIMETER`; * `E_SETUP`
  - **Kauçuk siparişi (m²)** · `alan` [order]: p1 → **78** · tuzak: 26 `E_EXTRA_DATA`; 38 `E_PERIMETER`
- Çözüm: Alan = 13 × 6 = 78 m². Duvar yüksekliği zemini kaplamaz.
- İpuçları: Zemin hangi iki ölçüyle kaplanır? / Duvar dik durur, zeminde değildir. / 13 × 6 = 78 m².
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_EXTRA_DATA` → L2: Sorudaki her sayı alana girmez. Yalnız parselin tabanını kaplayan iki kenar gerekir; yükseklik, eski çit ya da adet bilgisi alanı değiştirmez.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Bir sıradaki kare sayısı ile sıra sayısını bul; alan bu ikisinin çarpımıdır.
- Yardım: on_request

### 010 · Çiçek Tarhında Yol Payı · Denetim Masası · Denetim Masası · kasaba

- Beceri: Gereksiz veriyi çarpıma katan hatalı çözümü bulma ve birim yazımını denetleme (bileşen 2a, 3a, 3b, 3c)
- Soru: Çiçek tarhı 16 m × 3 m; yanından 2 m genişliğinde yol geçiyor, yol taş kalacak. Tarha toprak serilecek. Sarı Kask ile Mavi Kask hesap yaptı; biri hatalı. Hatalı fişi bul, sonra düzelt: doğru işlemi parselin ölçüleriyle kur.
- Kasabada (`inspect`): İki fiş masaya konur; hatalı fiş seçilince tarhın kenarındaki 2 m'lik yol da toprağa gömülür ve fazladan toprak yığını belirir.
- Parseller: p1: 16 × 3 dikdörtgen
- Adımlar: Hatalı fiş. → Fişi düzelt: doğru işlemi kur.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Mavi Kask** `E_EXTRA_DATA` (doğru `rect(16,3)`)
    - Sarı Kask (48): 3 sıra × 16 kare = 48 m².
    - Mavi Kask (96): 16 × 3 = 48, yol 2 m olduğu için 48 × 2 = 96 m².
  - **Fişi düzelt: doğru işlemi kur** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **48** · fazla ölçü yol 2 `E_EXTRA_DATA` · yanlış kalıplar: w+h `E_ADD_SIDES`; w+h+w+h `E_PERIMETER`; * `E_SETUP`
- Çözüm: Hatalı Mavi Kask: yol tarhın parçası değildir, 2 ile çarpmak gereksiz veriyi kullanmaktır. Tarhın alanı 16 × 3 = 48 m²; birim m².
- İpuçları: Toprak yalnız tarha serilir. / Yol genişliği tarhın alanına girmez. / 16 × 3 = 48 m²; Mavi Kask fazladan 2 ile çarptı.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_EXTRA_DATA` → L2: Sorudaki her sayı alana girmez. Yalnız parselin tabanını kaplayan iki kenar gerekir; yükseklik, eski çit ya da adet bilgisi alanı değiştirmez.
- `E_PERIMETER` → L1: Kenarları dolaşıp topladın: bu çevre, yani çit. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Bir sıradaki kare sayısı ile sıra sayısını bul; alan bu ikisinin çarpımıdır.
- Yardım: on_request

### 011 · Mahalle Oyun Bahçesinin Ölçüleri · Bağımsız · Sipariş Defteri · kasaba

- Beceri: Gereksiz ölçüler arasından gerekli bileşenleri seçip alanı yardımsız bulma (bileşen 2a, 3a, 3b, 3c)
- Soru: Oyun bahçesine yumuşak zemin döşenecek. Etiketler: 17 m, 6 m, eski çit 46 m, kaydırak yüksekliği 3 m. Zemini kaplayan ölçüleri seç, yöntemini bu ölçülerle kur ve alanı yaz.
- Kasabada (`tag`): Oyun bahçesinde dört etiket vardır; seçilen etiketler Sipariş Defteri'ne uçar. Doğru siparişte bahçeye yumuşak zemin döşenir, kaydırak yerine oturur.
- Parseller: p1: 17 × 6 dikdörtgen
- Adımlar: Gerekli etiketleri seç. → Yöntemini kur. → Alanı sipariş et.
- Etkileşim (cevap anahtarı):
  - **Gerekli etiketler** · `coklu_secim` [tag] · nesne `olcu_etiketi`
    - _dünyada: Dokunulan ölçü etiketi parsel kenarında yanar ve Döşeme Arabası'na yüklenir._
    - a) Eski çit 46 m — ✘ `E_EXTRA_DATA`
    - b) 17 m — ✔
    - c) Kaydırak 3 m — ✘ `E_EXTRA_DATA`
    - ç) 6 m — ✔
  - **Yöntemini kur** · `islem` [stamp] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **102** · fazla ölçü eski çit 46 `E_PERIMETER` · fazla ölçü kaydırak 3 `E_EXTRA_DATA` · yanlış kalıplar: w+h `E_ADD_SIDES`; w+h+w+h `E_PERIMETER`; * `E_SETUP`
  - **Zemin siparişi (m²)** · `alan` [order]: p1 → **102** · tuzak: 46 `E_PERIMETER`; 306 `E_EXTRA_DATA`
- Çözüm: 17 × 6 = 102 m². 46 m çevre, 3 m yüksekliktir; zemini kaplamazlar.
- `E_EXTRA_DATA` → L2: Sorudaki her sayı alana girmez. Yalnız parselin tabanını kaplayan iki kenar gerekir; yükseklik, eski çit ya da adet bilgisi alanı değiştirmez.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Bir sıradaki kare sayısı ile sıra sayısını bul; alan bu ikisinin çarpımıdır.
- Yardım: none

### 012 · Çalışma Odasının Parkesi · Transfer (Proje Masası) · Sipariş Defteri · ev

- Beceri: Ev bağlamında parke alanı için gerekli ölçüleri seçme ve problemi kendi sözleriyle açıklama (bileşen 2a, 3a, 3b, 3c, 3ç)
- Soru: Bir çalışma odasının zemini 5 m × 4 m. Tavan yüksekliği 3 m, pencere genişliği 2 m. Zemin parkeyle kaplanacak. Gerekli ölçüleri seç, parke alanını yaz ve çözüm yolunu bir arkadaşın için adım adım sırala.
- Kasabada (`tag`): Proje Masası'nda oda maketi açılır; tavan, pencere ve zemin ölçü etiketleri ayrı renklerde yanar. Öğrenci zemine ait etiketlere dokunur.
- Parseller: p1: 5 × 4 dikdörtgen
- Adımlar: Gerekli ölçüleri seç. → Parke alanını yaz. → Çözümünü kendi sözlerinle anlat.
- Etkileşim (cevap anahtarı):
  - **Gerekli ölçüler** · `coklu_secim` [tag] · nesne `olcu_etiketi`
    - _dünyada: Dokunulan ölçü etiketi parsel kenarında yanar ve Döşeme Arabası'na yüklenir._
    - a) Zemin 5 m — ✔
    - b) Tavan 3 m — ✘ `E_EXTRA_DATA`
    - c) Pencere 2 m — ✘ `E_EXTRA_DATA`
    - ç) Zemin 4 m — ✔
  - **Parke (m²)** · `alan` [order]: p1 → **20** · tuzak: 60 `E_EXTRA_DATA`; 18 `E_PERIMETER`
  - **Yöntemini sırala** · `yazma` [record] _(gerekçe)_: Çözüm yolunu sırayla diz. _(örnek: Parke zemini kaplar; zemin 5 m'ye 4 m, 4 sıra × 5 = 20 m². Tavan yüksekliği ve pencere zeminde değil, kullanmadım.)_
- Çözüm: 5 × 4 = 20 m². Tavan ve pencere zemini kaplamaz.
- Rubrik: İsteneni (zemin alanı) belirtir. · İki zemin kenarını kullanır. · Gereksiz verileri nedeniyle ayırır. · 20 m² sonucunu birimle yazar.
- `E_EXTRA_DATA` → L2: Sorudaki her sayı alana girmez. Yalnız parselin tabanını kaplayan iki kenar gerekir; yükseklik, eski çit ya da adet bilgisi alanı değiştirmez.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- Yardım: none


## L3 · Ters Parsel: Eksik Kenarı Bul

_tam seviye · bileşenler: 2a, 3b, 3c, 3e · hata kodları: E_INVERSE, E_PERIMETER, E_SETUP_

### 013 · Kırk Sekiz Metrekarelik Bahçe · Model (Ayla gösterir) · Ters Parsel · kasaba

- Beceri: Alanı ve bir kenarı bilinen dikdörtgen parselin eksik kenarını bölmeyle bulma (bileşen 2a, 3b, 3c, 3e)
- Soru: Ayla ters bir siparişi gösteriyor: "Kitapçının arka bahçesi 48 m² olacak, bir kenarı 8 m. Diğer kenar kaç metre? 8 × ? = 48 sorusunu bölmeyle çözerim." Köşe kazığını sürükleyerek eksik kenarı bul, sonra alanı kontrol et.
- Kasabada (`resize`): Ayla parselin köşe kazığını sürükler; her yeni sıra 8 kare ekler, sayaç 48'e ulaşınca kazık kilitlenir ve kenar etiketi 6 m'yi gösterir.
- Parseller: p1: 8 × 6 dikdörtgen
- Adımlar: Kazığı sürükleyerek sıra ekle. → Eksik kenarı yaz. → Alanı kontrol et.
- Etkileşim (cevap anahtarı):
  - **Eksik kenar (m)** · `sayi` [resize]: **6** (`48 // 8`) · tuzak: 40 `E_INVERSE`; 24 `E_INVERSE`
  - **Kontrol (m²)** · `alan` [order]: p1 → **48**
- Çözüm: 8 × ? = 48 → 48 ÷ 8 = 6 m. Kontrol: 8 × 6 = 48 m².
- İpuçları: Alan = kenar × kenar. / Eksik kenarı bulmak için alanı bilinen kenara böl. / 48 ÷ 8 = 6; 8 × 6 = 48.
- `E_INVERSE` → L3: Alandan kenarı çıkarmak ya da alanı yarıya bölmek kenarı vermez. 8 × ? = 48 sorusu bölmeyle çözülür: 48 ÷ 8.
- Yardım: full

### 014 · Bisiklet Parkının Eksik Kenarı · Rehberli · Ters Parsel · kasaba

- Beceri: Eksik kenarı bölmeyle bulup neden bölme olduğunu seçme (bileşen 2a, 3b, 3c, 3e)
- Soru: Bisiklet parkı 63 m² olacak; bir kenarı 9 m. Adım 1: eksik kenarı veren işlemi kur. Adım 2: kazığı bulduğun uzunluğa sürükle. Adım 3: alanı kontrol et.
- Kasabada (`resize`): Öğrenci kazığı sürükledikçe 9 karelik sıralar eklenir; sayaç 63'te durur. Yanlış kenar yazılırsa parsel ya kısa kalır ya yola taşar.
- Parseller: p1: 9 × 7 dikdörtgen
- Adımlar: Eksik kenarı veren işlemi kur. → Kazığı bulduğun uzunluğa sürükle. → Alanı kontrol et.
- Etkileşim (cevap anahtarı):
  - **Eksik kenarı veren işlem** · `islem` [stamp]: öğrenci işlemi alan ÷ bilinen kenar ile kurar → **7** · yanlış kalıplar: A-k `E_INVERSE`; A*k `E_INVERSE`; A+k `E_INVERSE`; * `E_SETUP`
  - **Eksik kenar (m)** · `sayi` [resize]: **7** (`63 // 9`) · tuzak: 54 `E_INVERSE`
  - **Kontrol (m²)** · `alan` [order]: p1 → **63**
- Çözüm: 9 × 7 = 63 olduğu için eksik kenar 63 ÷ 9 = 7 m.
- İpuçları: Alan = 9 × eksik kenar. / Çarpmanın tersi bölmedir. / 63 ÷ 9 = 7; 9 × 7 = 63.
- `E_INVERSE` → L3: Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.
- `E_SETUP` → L1: Bu işlem eksik kenarı vermiyor. Bilinen kenar ile eksik kenarın çarpımı alandır; eksik kenarı bulmak için alanı bilinen kenara böl.
- Yardım: full

### 015 · Kare Biçimli Fidan Parseli · Azalan yardım · Ters Parsel · kasaba

- Beceri: Alanı bilinen kare parselin kenarını, eşit kenarlı çarpımı deneyerek bulma (bileşen 2a, 3b, 3c, 3e)
- Soru: Fidan parseli kare biçiminde olacak ve alanı 64 m². Kazıkları birlikte sürükleyerek karenin kenarını bul. İpucu istersen Ayla yardım eder.
- Kasabada (`resize`): Kare parselin iki köşe kazığı birlikte hareket eder; öğrenci sürükledikçe kare büyür, 8 × 8'de sayaç 64'e ulaşır ve kazıklar kilitlenir.
- Parseller: p1: 8 × 8 dikdörtgen
- Adımlar: Kare olduğu için iki kenar eşit. → Kenar × kenar = 64 olan sayıyı bul. → Alanı kontrol et.
- Etkileşim (cevap anahtarı):
  - **Kare kenarı (m)** · `sayi` [resize]: **8** (`64 // 8`) · tuzak: 32 `E_INVERSE`; 16 `E_PERIMETER`
  - **Kontrol (m²)** · `alan` [order]: p1 → **64**
- Çözüm: Karede iki kenar eşit: 8 × 8 = 64, kenar 8 m. 32 (yarısı) ya da 16 (dörtte biri, çevre gibi düşünme) kenar değildir.
- İpuçları: Karenin iki kenarı eşittir. / Kendisiyle çarpınca 64 eden sayıyı ara: 6 × 6, 7 × 7, 8 × 8… / 8 × 8 = 64 → kenar 8 m.
- `E_INVERSE` → L3: Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.
- `E_PERIMETER` → L1: 16, 64'ü dörde bölmektir; bu, çevresi 64 olan karenin kenarıdır. Burada 64 alandır.
- Yardım: on_request

### 016 · Otopark Ekinin Genişliği · Denetim Masası · Denetim Masası · kasaba

- Beceri: Eksik kenarı çıkarmayla bulan hatalı çözümü tanıma (bileşen 2a, 3b, 3c, 3e)
- Soru: Otoparka 72 m²'lik ek yapılacak; ekin bir kenarı 6 m. Sarı Kask ile Mavi Kask diğer kenarı hesapladı; biri hatalı. Hatalı fişi bul, düzelt ve ekin kenarını bulduğun uzunluğa sürükle.
- Kasabada (`inspect`): Hatalı fiş seçilince otopark eki o kenarla kurulur: 66 m'lik şerit yola taşar ve trafik konisi devrilir.
- Parseller: p1: 6 × 12 dikdörtgen
- Adımlar: Hatalı fiş. → Fişi düzelt: eksik kenarı veren işlem. → Eksik kenar.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Sarı Kask** `E_INVERSE` (doğru `72 // 6`)
    - Sarı Kask (66): Alan 72, kenar 6; 72 − 6 = 66 m.
    - Mavi Kask (12): 6 × ? = 72; 72 ÷ 6 = 12 m.
  - **Fişi düzelt: eksik kenarı veren işlem** · `islem` [stamp]: öğrenci işlemi alan ÷ bilinen kenar ile kurar → **12** · yanlış kalıplar: A-k `E_INVERSE`; A*k `E_INVERSE`; A+k `E_INVERSE`; * `E_SETUP`
  - **Eksik kenar (m)** · `sayi` [resize]: **12** (`72 // 6`) · tuzak: 66 `E_INVERSE`
- Çözüm: Hatalı Sarı Kask: 6 × 66 = 396 ≠ 72. Doğrusu 72 ÷ 6 = 12 m; 6 × 12 = 72 m².
- İpuçları: Bulduğun kenarı çarparak kontrol et. / 6 × 66 kaç eder? / 6 × 12 = 72 tutar; Sarı Kask çıkarma yapmış.
- `E_INVERSE` → L3: Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.
- `E_SETUP` → L1: Bu işlem eksik kenarı vermiyor. Bilinen kenar ile eksik kenarın çarpımı alandır; eksik kenarı bulmak için alanı bilinen kenara böl.
- Yardım: on_request

### 017 · Kapalı Pazarın Derinliği · Bağımsız · Ters Parsel · kasaba

- Beceri: Alanı ve bir kenarı verilen parselin eksik kenarını yardımsız bulup kontrol etme (bileşen 2a, 3b, 3c, 3e)
- Soru: Kapalı pazarın zemini 91 m² olacak; ön cephesi 7 m. Pazarın derinliği kaç metre? Derinliği veren işlemi kur, kazığı o uzunluğa sürükle ve alanı kontrol et.
- Kasabada (`resize`): Öğrenci kazığı sürükler; parsel her sırada 7 kare büyür. Doğru kenarda kapalı pazarın çatısı parselin üstüne oturur.
- Parseller: p1: 7 × 13 dikdörtgen
- Adımlar: Derinliği veren işlemi kur. → Kazığı sürükle. → Alanı kontrol et.
- Etkileşim (cevap anahtarı):
  - **Eksik kenarı veren işlem** · `islem` [stamp] _(gerekçe)_: öğrenci işlemi alan ÷ bilinen kenar ile kurar → **13** · yanlış kalıplar: A-k `E_INVERSE`; A*k `E_INVERSE`; A+k `E_INVERSE`; * `E_SETUP`
  - **Derinlik (m)** · `sayi` [resize]: **13** (`91 // 7`) · tuzak: 84 `E_INVERSE`
  - **Kontrol (m²)** · `alan` [order]: p1 → **91**
- Çözüm: 91 ÷ 7 = 13 m; 7 × 13 = 91 m².
- `E_INVERSE` → L3: Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.
- `E_SETUP` → L1: Bu işlem eksik kenarı vermiyor. Bilinen kenar ile eksik kenarın çarpımı alandır; eksik kenarı bulmak için alanı bilinen kenara böl.
- Yardım: none

### 018 · Okulun Spor Zemini · Transfer (Proje Masası) · Ters Parsel · okul

- Beceri: Okul bağlamında alanı bilinen zeminin eksik kenarını bulma (bileşen 2a, 3b, 3c, 3e)
- Soru: Bir okul 96 m²'lik dikdörtgen spor zemini yaptıracak; zeminin bir kenarı 12 m olacak. Diğer kenar kaç metre olmalı? İşlemi kur, kenarı o uzunluğa getir ve alanı kontrol et.
- Kasabada (`resize`): Proje Masası'nda okul avlusu maketi açılır; öğrenci zemin şeridinin kenar tutamacını sürükler, her adımda 12 karelik sıra eklenir.
- Parseller: p1: 12 × 8 dikdörtgen
- Adımlar: Eksik kenarı veren işlemi kur. → Kenarı o uzunluğa getir. → Kontrol et.
- Etkileşim (cevap anahtarı):
  - **Eksik kenarı veren işlem** · `islem` [stamp] _(gerekçe)_: öğrenci işlemi alan ÷ bilinen kenar ile kurar → **8** · yanlış kalıplar: A-k `E_INVERSE`; A*k `E_INVERSE`; A+k `E_INVERSE`; * `E_SETUP`
  - **Eksik kenar (m)** · `sayi` [resize]: **8** (`96 // 12`) · tuzak: 84 `E_INVERSE`; 48 `E_INVERSE`
  - **Kontrol (m²)** · `alan` [order]: p1 → **96**
- Çözüm: 96 ÷ 12 = 8 m; 12 × 8 = 96 m².
- `E_INVERSE` → L3: Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.
- `E_SETUP` → L1: Bu işlem eksik kenarı vermiyor. Bilinen kenar ile eksik kenarın çarpımı alandır; eksik kenarı bulmak için alanı bilinen kenara böl.
- Yardım: none


## L4 · Kesme Bandı: L ve U Parseller

_tam seviye · bileşenler: 3a, 3c, 3d, 3e · hata kodları: E_BAD_CUT, E_BOUNDING_BOX, E_ESTIMATE, E_OVERLAP, E_PIECE_ONLY, E_SETUP_

### 019 · L Parselde İlk Kesim · Model (Ayla gösterir) · Kesme Bandı · kasaba

- Beceri: L biçimli parseli tek kesimle iki dikdörtgene ayırıp alanları toplama (bileşen 3a, 3c, 3d, 3e)
- Soru: Eczane köşesindeki parsel L biçiminde: 8 m × 6 m'lik dikdörtgenin sağ üst köşesinden 3 m × 2 m'lik parça yol olmuş. Ayla: "Parseli iki dikdörtgene ayıran kesimi seçerim, sonra parçaları toplarım." Kesimi seç, sonra toplam alanı yaz.
- Kasabada (`cut`): Parselin üstünde kesik çizgiler parlar; Ayla dikey çizgiye dokununca Kesme Bandı parseli 5 × 6 ve 3 × 4 iki dikdörtgene ayırır, parçalar hafifçe aralanır.
- Parseller: p1: L: 8 × 6, eksik köşe 3 × 2
- Adımlar: Kesim çizgisini seç. → Parçaların alanlarını topla.
- Etkileşim (cevap anahtarı):
  - **Kesim** · `kesim` [cut]
    - Dikey kesim (soldan 5 m) — ✔ parçalar [[5, 6], [3, 4]]
    - Çapraz kesim (köşeden köşeye) — ✘ `E_BAD_CUT`
    - Dikey kesim (soldan 2 m) — ✘ `E_BAD_CUT`
  - **Toplam alan (m²)** · `sayi` [order]: **42** (`rect(5,6) + rect(3,4)`) · tuzak: 48 `E_BOUNDING_BOX`; 30 `E_PIECE_ONLY`
- Çözüm: Dikey kesim: 5 × 6 = 30 ve 3 × 4 = 12; toplam 42 m². 48, yol köşesini de sayar.
- İpuçları: Her parça dikdörtgen olmalı. / Kesim, eksik köşenin kenarından geçmeli. / 30 + 12 = 42 m².
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- Yardım: full

### 020 · Fırın Arkasındaki L Arsa · Rehberli · Kesme Bandı · kasaba

- Beceri: L parselde doğru kesimi seçip örtüşen dikdörtgen hatasından kaçınarak alanı bulma (bileşen 3a, 3c, 3d, 3e)
- Soru: Fırın arkasındaki arsa L biçiminde: 10 m × 7 m'lik dikdörtgenin sağ üst köşesinden 4 m × 3 m'lik parça eksik. Adım 1: iki dikdörtgene ayıran kesimi seç. Adım 2: parçaları topla.
- Kasabada (`cut`): Öğrenci bir çizgiye dokunur; geçerli kesimde iki parça ayrılır. Örtüşen iki dikdörtgen seçilirse ortak bölge iki kat çimle kabarır ve kırmızı yanar.
- Parseller: p1: L: 10 × 7, eksik köşe 4 × 3
- Adımlar: Kesimi seç. → Toplam alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Kesim** · `kesim` [cut]
    - İki tam dikdörtgen: 10 × 4 ve 6 × 7 — ✘ `E_OVERLAP`
    - Dikey kesim (soldan 6 m) — ✔ parçalar [[6, 7], [4, 4]]
    - Yatay kesim (alttan 3 m) — ✘ `E_BAD_CUT`
  - **Toplam alan (m²)** · `sayi` [order]: **58** (`rect(6,7) + rect(4,4)`) · tuzak: 70 `E_BOUNDING_BOX`; 42 `E_PIECE_ONLY`; 82 `E_OVERLAP`
- Çözüm: Soldan 6 m'de dikey kesim: 6 × 7 = 42 ve 4 × 4 = 16; toplam 58 m². 10 × 4 ile 6 × 7 örtüşür (6 × 4 bölge iki kez).
- İpuçları: Parçalar örtüşmemeli, boşluk da kalmamalı. / Eksik köşenin kenarı soldan 6 m'de. / 42 + 16 = 58 m².
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_OVERLAP` → L4: Seçtiğin iki dikdörtgen bir bölgede üst üste biniyor; o bölge iki kez sayıldı. Parçalar örtüşmemeli.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- Yardım: full

### 021 · Okul Önündeki U Meydan · Azalan yardım · Kesme Bandı · kasaba

- Beceri: U biçimli parselde önce tahmin yapıp sonra üç dikdörtgene kesme (bileşen 3a, 3c, 3d, 3e)
- Soru: Okul meydanı U biçiminde: 12 m × 8 m dikdörtgenin üst kenarında, soldan 4 m sonra başlayan 4 m genişliğinde, 5 m derinliğinde bahçe ayrılmış. Tahmin bayrağını dik, bantla kes ve alanı yaz.
- Kasabada (`flag`): Öğrenci tahmin bayrağını sayı şeridine diker; kesimden sonra gerçek alan şeritte yanar ve bayrağın aralığa düşüp düşmediği görünür.
- Parseller: p1: U: 12 × 8, girinti 4 × 5 (soldan 4)
- Adımlar: Tahmin bayrağını dik. → Parseli kes. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Tahmin** · `secim` [flag] · nesne `olcum_seridi`
    - _dünyada: Öğrenci tahmin bayrağını 3D ölçüm şeridinde bir aralığa diker; hesap bitince gerçek değer şeritte yanar._
    - a) 60–80 m² — ✔
    - b) 80–100 m² — ✘ `E_ESTIMATE`
    - c) 10–30 m² — ✘ `E_ESTIMATE`
  - **Kesim** · `kesim` [cut]
    - İki dikey kesim (4 m ve 8 m) — ✔ parçalar [[4, 8], [4, 3], [4, 8]]
    - Tek dikey kesim (6 m) — ✘ `E_BAD_CUT`
    - Kesmeden 12 × 8 — ✘ `E_BOUNDING_BOX`
  - **Alan (m²)** · `sayi` [order]: **76** (`rect(4,8) + rect(4,3) + rect(4,8)`) · tuzak: 96 `E_BOUNDING_BOX`; 32 `E_PIECE_ONLY`
- Çözüm: Tahmin: 12 × 8 = 96'dan biraz az → 60–80. Kesim: 4 × 8 + 4 × 3 + 4 × 8 = 32 + 12 + 32 = 76 m².
- İpuçları: Tahmin için önce büyük dikdörtgeni düşün, sonra çentik kadar azalt. / Çentiğin iki kenarından dikey kes. / 32 + 12 + 32 = 76 m².
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_ESTIMATE` → L4: Tahmin, sonucun nerede olacağını gösteren bir kontroldür. Parseli çevreleyen dikdörtgenin alanından büyük ya da çok küçük bir tahmin işe yaramaz.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- Yardım: on_request

### 022 · Taksi Durağı Parseli · Denetim Masası · Denetim Masası · kasaba

- Beceri: Örtüşen dikdörtgenlerle fazla hesaplayan çözümü tahminle yakalama (bileşen 3a, 3c, 3d, 3e)
- Soru: Taksi durağı parseli L biçiminde: 9 m × 8 m'lik dikdörtgenin sağ üst köşesinden 5 m × 3 m eksik. Sarı Kask ile Mavi Kask alanı hesapladı; biri hatalı. Hatalı fişi bul, sonra tahminle nasıl yakalayacağını seç.
- Kasabada (`inspect`): Hatalı fiş seçilince iki dikdörtgen parselin üstüne yerleşir; örtüşen 4 × 5'lik bölge koyu renkte yanıp söner.
- Parseller: p1: L: 9 × 8, eksik köşe 5 × 3
- Adımlar: Fişleri karşılaştır. → Hatalı fişi seç. → Tahmin kontrolünü seç.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Mavi Kask** `E_OVERLAP` (doğru `A('p1')`)
    - Sarı Kask (57): Yatay kesim: 9 × 5 = 45 ve 4 × 3 = 12; 45 + 12 = 57 m².
    - Mavi Kask (77): Alttaki 9 × 5 = 45 ve soldaki 4 × 8 = 32; 45 + 32 = 77 m².
  - **Tahmin kontrolü** · `secim` [flag] · nesne `olcum_seridi`
    - _dünyada: Öğrenci tahmin bayrağını 3D ölçüm şeridinde bir aralığa diker; hesap bitince gerçek değer şeritte yanar._
    - a) 77 iyi bir sonuç; L parsel büyük olduğu için 9 × 8'den de büyük olabilir. — ✘ `E_ESTIMATE`
    - b) Parsel 9 × 8 = 72'lik dikdörtgenin içinde; 77 ondan büyük olamaz. — ✔
    - c) Tahmine gerek yok; iki fiş farklıysa büyük olan doğrudur. — ✘ `E_ESTIMATE`
- Çözüm: Hatalı Mavi Kask: 9 × 5 ile 4 × 8 dikdörtgenleri 4 × 5'lik bölgede örtüşür. Parsel 9 × 8 = 72'den küçük olmalıdır; 77 bu tahmini aşar. Doğrusu 57 m².
- İpuçları: Parseli çevreleyen dikdörtgenin alanı üst sınırdır. / 9 × 8 = 72; sonuç bundan küçük olmalı. / 77 > 72 → Mavi Kask iki kez saymış.
- `E_ESTIMATE` → L4: Tahmin, sonucun nerede olacağını gösteren bir kontroldür. Parseli çevreleyen dikdörtgenin alanından büyük ya da çok küçük bir tahmin işe yaramaz.
- `E_OVERLAP` → L4: Seçtiğin iki dikdörtgen bir bölgede üst üste biniyor; o bölge iki kez sayıldı. Parçalar örtüşmemeli.
- Yardım: on_request

### 023 · Sağlık Ocağının L Bahçesi · Bağımsız · Kesme Bandı · kasaba

- Beceri: L parselde tahmin, kesim ve toplamı yardımsız yapma (bileşen 3a, 3c, 3d, 3e)
- Soru: Sağlık ocağının bahçesi L biçiminde: 11 m × 9 m'lik dikdörtgenin sağ üst köşesinden 6 m × 4 m eksik. Tahmin bayrağını dik, bandı sürükleyip kes, parçaların işlemini kur ve alanı yaz.
- Kasabada (`cut`): Öğrenci tahmin bayrağını diker, kesim çizgisine dokunur; doğru kesimde iki parçaya sırayla çim yayılır ve bahçeye bank konur.
- Parseller: p1: L: 11 × 9, eksik köşe 6 × 4
- Adımlar: Tahmin et. → Kes. → Parçaların işlemini kur. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Tahmin** · `secim` [flag] · nesne `olcum_seridi`
    - _dünyada: Öğrenci tahmin bayrağını 3D ölçüm şeridinde bir aralığa diker; hesap bitince gerçek değer şeritte yanar._
    - a) 40–60 m² — ✘ `E_ESTIMATE`
    - b) 60–80 m² — ✔
    - c) 80–100 m² — ✘ `E_ESTIMATE`
  - **Kesim** · `kesim` [cut]
    - Yatay kesim (alttan 5 m) — ✔ parçalar [[11, 5], [5, 4]]
    - Dikey kesim (soldan 6 m) — ✘ `E_BAD_CUT`
    - 11 × 5 ile 5 × 9 birlikte — ✘ `E_OVERLAP`
  - **Parçaların işlemini kur** · `islem` [stamp] _(gerekçe)_: öğrenci işlemi parça kenarları ile kurar → **75** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; * `E_SETUP`
  - **Alan (m²)** · `sayi` [order]: **75** (`rect(11,5) + rect(5,4)`) · tuzak: 99 `E_BOUNDING_BOX`; 55 `E_PIECE_ONLY`; 100 `E_OVERLAP`
- Çözüm: Alttan 5 m'de yatay kesim: 11 × 5 = 55 ve 5 × 4 = 20; toplam 75 m². Kontrol: 99 − 24 = 75.
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_ESTIMATE` → L4: Tahmin, sonucun nerede olacağını gösteren bir kontroldür. Parseli çevreleyen dikdörtgenin alanından büyük ya da çok küçük bir tahmin işe yaramaz.
- `E_OVERLAP` → L4: Seçtiğin iki dikdörtgen bir bölgede üst üste biniyor; o bölge iki kez sayıldı. Parçalar örtüşmemeli.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Hangi dikdörtgenlerin parseli oluşturduğuna bak; her biri için kendi iki kenarını çarp.
- Yardım: none

### 024 · Salonun L Biçimli Zemini · Transfer (Proje Masası) · Kesme Bandı · ev

- Beceri: Ev bağlamında L biçimli zeminin halı alanını kesip toplayarak bulma (bileşen 3a, 3c, 3d, 3e)
- Soru: Bir evin oturma salonu L biçiminde: 7 m × 6 m'lik dikdörtgenin bir köşesinden 3 m × 2 m'lik bölüm mutfağa ayrılmış. Salona halı serilecek. Zemini iki dikdörtgene kes, parçaların işlemini kur ve halı alanını yaz.
- Kasabada (`cut`): Proje Masası'nda salon maketi açılır; öğrenci maketin üstündeki kesik çizgiye dokunur, halı iki dikdörtgen parçaya ayrılır.
- Parseller: p1: L: 7 × 6, eksik köşe 3 × 2
- Adımlar: Zemini kes. → Parçaların işlemini kur. → Halı alanını yaz.
- Etkileşim (cevap anahtarı):
  - **Kesim** · `kesim` [cut]
    - Ortadan dikey kesim — ✘ `E_BAD_CUT`
    - Dikey kesim (soldan 4 m) — ✔ parçalar [[4, 6], [3, 4]]
    - Kesmeden 7 × 6 — ✘ `E_BOUNDING_BOX`
  - **Parçaların işlemini kur** · `islem` [stamp] _(gerekçe)_: öğrenci işlemi parça kenarları ile kurar → **36** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; * `E_SETUP`
  - **Halı (m²)** · `sayi` [order]: **36** (`rect(4,6) + rect(3,4)`) · tuzak: 42 `E_BOUNDING_BOX`; 24 `E_PIECE_ONLY`
- Çözüm: Soldan 4 m'de kes: 4 × 6 = 24 ve 3 × 4 = 12; toplam 36 m². Kontrol: 42 − 6 = 36.
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Hangi dikdörtgenlerin parseli oluşturduğuna bak; her biri için kendi iki kenarını çarp.
- Yardım: none


## L5 · Havuzlu Park: Bütünden Çıkar

_tam seviye · bileşenler: 3a, 3c, 3d, 3e, 3f · hata kodları: E_ESTIMATE, E_HOLE_ADDED, E_HOLE_IGNORED, E_PERIMETER, E_SETUP_

### 025 · Havuzlu Park Açılıyor · Model (Ayla gösterir) · Havuz Vinci · kasaba

- Beceri: İçinde havuz olan parkta çim alanını bütün − havuz ile bulma ve sonucu kontrol etme (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Ayla 12 m × 9 m'lik parkın ortasına 4 m × 3 m'lik havuz koyuyor: "Havuzun üstü çim olmaz. Önce bütün parkı, sonra havuzu hesaplar, çıkarırım." Ayla'nın yolunu parkın ve havuzun ölçüleriyle kur, sonra çim siparişini yaz.
- Kasabada (`fly`): Ayla Havuz Vinci'yle 4 × 3'lük havuzu parkın ortasına indirir; havuzun altındaki 12 kare çimden silinir ve sayaç 108'den 96'ya düşer. Ardından kontrol dronu seçilen rotada parselin üstünden uçup kareleri yeniden sayar.
- Parseller: p1: 12 × 9, havuz 4 × 3
- Adımlar: Ayla'nın yolunu kur. → Çim alanını yaz.
- Etkileşim (cevap anahtarı):
  - **Ayla'nın yolunu kur** · `islem` [fly]: öğrenci işlemi parsel ölçüleri ile kurar → **96** · yanlış kalıplar: w*h `E_HOLE_IGNORED`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
  - **Çim (m²)** · `alan` [order]: p1 → **96** · tuzak: 108 `E_HOLE_IGNORED`; 120 `E_HOLE_ADDED`
- Çözüm: Bütün park 12 × 9 = 108, havuz 4 × 3 = 12; çim 108 − 12 = 96 m². Kontrol: 96 + 12 = 108.
- İpuçları: Havuzun altı çim olmaz. / Bütün − havuz. / 108 − 12 = 96; 96 + 12 = 108.
- `E_HOLE_ADDED` → L5: Havuzu ekledin; çıkarman gerekiyordu. Çim, havuzun dışında kalan bölümdür.
- `E_HOLE_IGNORED` → L5: Havuzun üstü çim olmaz. Bütün alandan havuzun (ya da çim olmayan bölümün) alanını çıkar.
- `E_SETUP` → L1: Bu işlem çim alanını vermiyor. Önce bütün dikdörtgeni, sonra ortadaki boşluğu düşün; ikisi de iki kenarın çarpımıdır.
- Yardım: full

### 026 · Süs Havuzlu Meydan Parkı · Rehberli · Havuz Vinci · kasaba

- Beceri: Bütün ve havuz alanını ayrı ayrı bulup çim alanını hesaplama (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Park 14 m × 10 m; ortasına 6 m × 4 m'lik süs havuzu yapılacak. Adım 1: bütün parkın alanı. Adım 2: havuzun alanı. Adım 3: çim alanı.
- Kasabada (`place`): Öğrenci havuzu vinçle parka indirir; adım adım önce bütün park sarı, sonra havuz mavi, en sonda çim yeşil yanar.
- Parseller: p1: 14 × 10, havuz 6 × 4
- Adımlar: Bütün parkı hesapla. → Havuzu hesapla. → Çimi hesapla.
- Etkileşim (cevap anahtarı):
  - **Bütün park (m²)** · `sayi` [order]: **140** (`rect(14,10)`) · tuzak: 48 `E_PERIMETER`
  - **Havuz (m²)** · `sayi` [place]: **24** (`rect(6,4)`) · tuzak: 20 `E_PERIMETER`
  - **Çim (m²)** · `alan` [order]: p1 → **116** · tuzak: 164 `E_HOLE_ADDED`
- Çözüm: 140 − 24 = 116 m² çim.
- İpuçları: Önce bütün dikdörtgen. / Havuz da dikdörtgen: 6 × 4. / 140 − 24 = 116.
- `E_HOLE_ADDED` → L5: Havuzu ekledin; çıkarman gerekiyordu. Çim, havuzun dışında kalan bölümdür.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- Yardım: full

### 027 · Havuzlu ve Büfeli Park · Azalan yardım · Havuz Vinci · kasaba

- Beceri: Çim olmayan iki bölümü (havuz ve büfe) bütün alandan çıkarma (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Park 15 m × 8 m. İçinde 5 m × 2 m havuz ve 3 m × 3 m büfe olacak; ikisinin altı çim olmaz. Çim alanını bul; sonra çim, havuz ve büfeyi toplayıp bütün parkla karşılaştır.
- Kasabada (`fly`): Öğrenci havuzu ve 3 × 3'lük büfeyi parka yerleştirir; ikisinin altındaki çim kareleri tek tek silinir. Ardından kontrol dronu seçilen rotada parselin üstünden uçup kareleri yeniden sayar.
- Parseller: p1: 15 × 8, havuz 5 × 2
- Adımlar: Çim. → Kontrol: çim + havuz + büfe.
- Etkileşim (cevap anahtarı):
  - **Çim (m²)** · `sayi` [order]: **101** (`rect(15,8) - rect(5,2) - rect(3,3)`) · tuzak: 110 `E_HOLE_IGNORED`; 139 `E_HOLE_ADDED`
  - **Kontrol: çim + havuz + büfe (m²)** · `sayi` [fly]: **120** (`rect(15,8)`) · tuzak: 111 `E_HOLE_IGNORED`
- Çözüm: 120 − 10 − 9 = 101 m². Kontrol: 101 + 10 + 9 = 120.
- İpuçları: Çim olmayan her bölüm çıkar. / Havuz 10, büfe 9 m². / 120 − 19 = 101.
- `E_HOLE_ADDED` → L5: Havuzu ekledin; çıkarman gerekiyordu. Çim, havuzun dışında kalan bölümdür.
- `E_HOLE_IGNORED` → L5: Havuzun üstü çim olmaz. Bütün alandan havuzun (ya da çim olmayan bölümün) alanını çıkar.
- Yardım: on_request

### 028 · Gölet Kenarındaki Çimenlik · Denetim Masası · Denetim Masası · kasaba

- Beceri: Havuz alanını ekleyen hatalı çözümü bulup kontrol yöntemini seçme (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Park 13 m × 11 m; ortasında 7 m × 5 m gölet var. Sarı Kask ile Mavi Kask çim alanını hesapladı; biri hatalı. Hatalı fişi bul, sonra düzelt: doğru işlemi parselin ölçüleriyle kur.
- Kasabada (`inspect`): Hatalı fiş seçilince çim parkın dışına, kaldırıma taşar; sayaç parkın kendi alanını aşınca kırmızı yanar.
- Parseller: p1: 13 × 11, havuz 7 × 5
- Adımlar: Hatalı fiş. → Fişi düzelt: doğru işlemi kur.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Sarı Kask** `E_HOLE_ADDED` (doğru `A('p1')`)
    - Sarı Kask (178): 13 × 11 = 143, gölet 7 × 5 = 35; 143 + 35 = 178 m².
    - Mavi Kask (108): 13 × 11 = 143, gölet 35; 143 − 35 = 108 m².
  - **Fişi düzelt: doğru işlemi kur** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **108** · yanlış kalıplar: w*h `E_HOLE_IGNORED`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
- Çözüm: Hatalı Sarı Kask: göleti eklemiş. Çim, bütünden küçük olmalı: 143 − 35 = 108 m².
- İpuçları: Çim parkın içinde kalır. / Parça bütünden büyük olabilir mi? / 178 > 143 → hatalı; doğrusu 108.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_HOLE_IGNORED` → L5: Havuzun üstü çim olmaz. Bütün alandan havuzun (ya da çim olmayan bölümün) alanını çıkar.
- `E_SETUP` → L1: Bu işlem çim alanını vermiyor. Önce bütün dikdörtgeni, sonra ortadaki boşluğu düşün; ikisi de iki kenarın çarpımıdır.
- Yardım: on_request

### 029 · Yüzme Havuzlu Spor Parkı · Bağımsız · Havuz Vinci · kasaba

- Beceri: Havuzlu parkta tahmin, hesap ve kontrolü yardımsız yapma (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Spor parkı 16 m × 12 m; ortasında 8 m × 6 m yüzme havuzu var. Tahmin bayrağını dik, yöntemini kur ve çim alanını yaz.
- Kasabada (`fly`): Öğrenci havuzu parkın ortasına indirir; doğru siparişte çim havuzun çevresine yayılır, havuza su dolar. Ardından kontrol dronu seçilen rotada parselin üstünden uçup kareleri yeniden sayar.
- Parseller: p1: 16 × 12, havuz 8 × 6
- Adımlar: Tahmin et. → Yöntemini kur. → Çim alanını yaz.
- Etkileşim (cevap anahtarı):
  - **Tahmin** · `secim` [flag] · nesne `olcum_seridi`
    - _dünyada: Öğrenci tahmin bayrağını 3D ölçüm şeridinde bir aralığa diker; hesap bitince gerçek değer şeritte yanar._
    - a) 160–200 m² — ✘ `E_ESTIMATE`
    - b) 120–160 m² — ✔
    - c) 200–240 m² — ✘ `E_HOLE_ADDED`
  - **Yöntemini kur** · `islem` [fly] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **144** · yanlış kalıplar: w*h `E_HOLE_IGNORED`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
  - **Çim (m²)** · `alan` [order]: p1 → **144** · tuzak: 192 `E_HOLE_IGNORED`; 240 `E_HOLE_ADDED`
- Çözüm: 192 − 48 = 144 m². Kontrol: 144 + 48 = 192.
- `E_ESTIMATE` → L4: Tahmin, sonucun nerede olacağını gösteren bir kontroldür. Parseli çevreleyen dikdörtgenin alanından büyük ya da çok küçük bir tahmin işe yaramaz.
- `E_HOLE_ADDED` → L5: Havuzu ekledin; çıkarman gerekiyordu. Çim, havuzun dışında kalan bölümdür.
- `E_HOLE_IGNORED` → L5: Havuzun üstü çim olmaz. Bütün alandan havuzun (ya da çim olmayan bölümün) alanını çıkar.
- `E_SETUP` → L1: Bu işlem çim alanını vermiyor. Önce bütün dikdörtgeni, sonra ortadaki boşluğu düşün; ikisi de iki kenarın çarpımıdır.
- Yardım: none

### 030 · Spor Salonunun Minder Alanı · Transfer (Proje Masası) · Havuz Vinci · spor salonu

- Beceri: Spor salonu bağlamında ortadaki minder alanını çıkararak parke alanını bulma (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Bir spor salonunun zemini 20 m × 12 m. Ortadaki 6 m × 4 m'lik bölüm minderle kaplı kalacak, geri kalanına parke döşenecek. Yöntemini işlem olarak kur ve parke alanını yaz.
- Kasabada (`fly`): Proje Masası'nda salon maketi açılır; öğrenci minder parçasını maketin ortasına koyar, altındaki parke çıtaları kalkar. Ardından kontrol dronu seçilen rotada parselin üstünden uçup kareleri yeniden sayar.
- Parseller: p1: 20 × 12, havuz 6 × 4
- Adımlar: Yöntemini kur. → Parke alanını yaz.
- Etkileşim (cevap anahtarı):
  - **Yöntemini kur** · `islem` [fly] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **216** · yanlış kalıplar: w*h `E_HOLE_IGNORED`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
  - **Parke (m²)** · `alan` [order]: p1 → **216** · tuzak: 240 `E_HOLE_IGNORED`; 264 `E_HOLE_ADDED`
- Çözüm: 240 − 24 = 216 m². Kontrol: 216 + 24 = 240.
- `E_HOLE_ADDED` → L5: Minderli bölümü ekledin; o bölüm bütün salondan çıkarılır.
- `E_HOLE_IGNORED` → L5: Minderli bölümü de saydın. Oraya parke döşenmez; bütün salondan o bölümü çıkar.
- `E_SETUP` → L1: Bu işlem çim alanını vermiyor. Önce bütün dikdörtgeni, sonra ortadaki boşluğu düşün; ikisi de iki kenarın çarpımıdır.
- Yardım: none


## L6 · VAKA 1 — Çınar Mahallesi Açılış Günü

_vaka · bileşenler: 2a, 3a, 3b, 3c, 3d, 3e, 3f, 3ç · hata kodları: E_ADD_SIDES, E_BAD_CUT, E_BOUNDING_BOX, E_ESTIMATE, E_EXTRA_DATA, E_HOLE_ADDED, E_HOLE_IGNORED, E_INVERSE, E_OVERLAP, E_PERIMETER, E_PIECE_ONLY, E_SETUP_

### 031 · Belediye Bahçesi Siparişi · Vaka · Sipariş Defteri · kasaba

- Beceri: Gerekli bileşenleri seçip dikdörtgen bahçenin alanını bulma (bileşen 2a, 3a, 3b, 3c)
- Soru: Açılış günü, sabah: belediye bahçesine çim serilecek. Etiketler: 18 m, 7 m, eski çit 50 m, fıskiye boyu 2 m. Gerekli etiketleri seç, yöntemini kur ve çim alanını yaz.
- Kasabada (`tag`): Belediye bahçesinin etiketleri sallanır; seçilenler deftere uçar. Doğru siparişte çim yayılır ve sokağa yeni bir Kenney evi oturur.
- Parseller: p1: 18 × 7 dikdörtgen
- Adımlar: Etiketleri seç. → Yöntemini kur. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Gerekli etiketler** · `coklu_secim` [tag] · nesne `olcu_etiketi`
    - _dünyada: Dokunulan ölçü etiketi parsel kenarında yanar ve Döşeme Arabası'na yüklenir._
    - a) 18 m — ✔
    - b) Fıskiye 2 m — ✘ `E_EXTRA_DATA`
    - c) 7 m — ✔
    - ç) Eski çit 50 m — ✘ `E_EXTRA_DATA`
  - **Yöntemini kur** · `islem` [stamp] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **126** · fazla ölçü eski çit 50 `E_PERIMETER` · fazla ölçü fıskiye 2 `E_EXTRA_DATA` · yanlış kalıplar: w+h `E_ADD_SIDES`; w+h+w+h `E_PERIMETER`; * `E_SETUP`
  - **Çim (m²)** · `alan` [order]: p1 → **126** · tuzak: 50 `E_PERIMETER`; 25 `E_ADD_SIDES`
- Çözüm: 18 × 7 = 126 m².
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_EXTRA_DATA` → L2: Sorudaki her sayı alana girmez. Yalnız parselin tabanını kaplayan iki kenar gerekir; yükseklik, eski çit ya da adet bilgisi alanı değiştirmez.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Bir sıradaki kare sayısı ile sıra sayısını bul; alan bu ikisinin çarpımıdır.
- Yardım: none

### 032 · Fidanlığın Eksik Kenarı · Vaka · Ters Parsel · kasaba

- Beceri: Alanı bilinen fidanlığın eksik kenarını bulup kontrol etme (bileşen 3b, 3c, 3e)
- Soru: Açılış günü, öğle: 84 m²'lik dikdörtgen fidanlığın bir kenarı 14 m. Diğer kenarı veren işlemi kur, kazığı sürükle ve alanı kontrol et.
- Kasabada (`resize`): Fidanlık kazığı sürüklenir; her sırada 14 fidan çukuru açılır, 84'te kazık kilitlenir ve fidanlar dikilir.
- Parseller: p1: 14 × 6 dikdörtgen
- Adımlar: Eksik kenarı veren işlemi kur. → Kazığı sürükle. → Kontrol et.
- Etkileşim (cevap anahtarı):
  - **Eksik kenarı veren işlem** · `islem` [stamp] _(gerekçe)_: öğrenci işlemi alan ÷ bilinen kenar ile kurar → **6** · yanlış kalıplar: A-k `E_INVERSE`; A*k `E_INVERSE`; A+k `E_INVERSE`; * `E_SETUP`
  - **Eksik kenar (m)** · `sayi` [resize]: **6** (`84 // 14`) · tuzak: 70 `E_INVERSE`; 42 `E_INVERSE`
  - **Kontrol (m²)** · `alan` [order]: p1 → **84**
- Çözüm: 84 ÷ 14 = 6 m; 14 × 6 = 84 m².
- `E_INVERSE` → L3: Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.
- `E_SETUP` → L1: Bu işlem eksik kenarı vermiyor. Bilinen kenar ile eksik kenarın çarpımı alandır; eksik kenarı bulmak için alanı bilinen kenara böl.
- Yardım: none

### 033 · Pazar Arkasındaki L Arsa · Vaka · Kesme Bandı · kasaba

- Beceri: L parselde tahmin, kesim ve toplam (bileşen 3a, 3c, 3d, 3e)
- Soru: Açılış günü, ikindi: pazar arkasındaki arsa L biçiminde; 12 m × 10 m'lik dikdörtgenin sağ üst köşesinden 5 m × 6 m eksik. Tahmin et, kes, parçaların işlemini kur ve alanı yaz.
- Kasabada (`cut`): Açılış günü arsa kesilir: doğru kesimde iki parsel ayrı renklerle yanar, üzerine iki küçük dükkân oturur.
- Parseller: p1: L: 12 × 10, eksik köşe 5 × 6
- Adımlar: Tahmin et. → Kes. → Parçaların işlemini kur. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Tahmin** · `secim` [flag] · nesne `olcum_seridi`
    - _dünyada: Öğrenci tahmin bayrağını 3D ölçüm şeridinde bir aralığa diker; hesap bitince gerçek değer şeritte yanar._
    - a) 80–100 m² — ✔
    - b) 100–120 m² — ✘ `E_ESTIMATE`
    - c) 120–130 m² — ✘ `E_BOUNDING_BOX`
  - **Kesim** · `kesim` [cut]
    - Dikey kesim (soldan 7 m) — ✔ parçalar [[7, 10], [5, 4]]
    - Dikey kesim (soldan 5 m) — ✘ `E_BAD_CUT`
    - 12 × 4 ile 7 × 10 birlikte — ✘ `E_OVERLAP`
  - **Parçaların işlemini kur** · `islem` [stamp] _(gerekçe)_: öğrenci işlemi parça kenarları ile kurar → **90** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; * `E_SETUP`
  - **Alan (m²)** · `sayi` [order]: **90** (`rect(7,10) + rect(5,4)`) · tuzak: 120 `E_BOUNDING_BOX`; 70 `E_PIECE_ONLY`
- Çözüm: 7 × 10 = 70 ve 5 × 4 = 20; toplam 90 m². Kontrol: 120 − 30 = 90.
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_ESTIMATE` → L4: Tahmin, sonucun nerede olacağını gösteren bir kontroldür. Parseli çevreleyen dikdörtgenin alanından büyük ya da çok küçük bir tahmin işe yaramaz.
- `E_OVERLAP` → L4: Seçtiğin iki dikdörtgen bir bölgede üst üste biniyor; o bölge iki kez sayıldı. Parçalar örtüşmemeli.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Hangi dikdörtgenlerin parseli oluşturduğuna bak; her biri için kendi iki kenarını çarp.
- Yardım: none

### 034 · Kuğulu Gölet Parkı · Vaka · Havuz Vinci · kasaba

- Beceri: Havuzlu parkta çim alanını bulup kontrol etme (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Açılış günü, akşam: kuğulu park 17 m × 9 m; ortasında 5 m × 3 m gölet var. Yöntemini işlem olarak kur ve çim alanını yaz.
- Kasabada (`fly`): Akşam üstü gölet parka indirilir; doğru siparişte kuğu maketleri göletin üstünde süzülür, çim kenara kadar yayılır. Ardından kontrol dronu seçilen rotada parselin üstünden uçup kareleri yeniden sayar.
- Parseller: p1: 17 × 9, havuz 5 × 3
- Adımlar: Yöntemini kur. → Çim alanını yaz.
- Etkileşim (cevap anahtarı):
  - **Yöntemini kur** · `islem` [fly] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **138** · yanlış kalıplar: w*h `E_HOLE_IGNORED`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
  - **Çim (m²)** · `alan` [order]: p1 → **138** · tuzak: 153 `E_HOLE_IGNORED`; 168 `E_HOLE_ADDED`
- Çözüm: 153 − 15 = 138 m²; 138 + 15 = 153.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_HOLE_IGNORED` → L5: Havuzun üstü çim olmaz. Bütün alandan havuzun (ya da çim olmayan bölümün) alanını çıkar.
- `E_SETUP` → L1: Bu işlem çim alanını vermiyor. Önce bütün dikdörtgeni, sonra ortadaki boşluğu düşün; ikisi de iki kenarın çarpımıdır.
- Yardım: none

### 035 · U Biçimli Çocuk Bahçesi · Vaka · Kesme Bandı · kasaba

- Beceri: U parseli kesip alanını bulma ve yolu kendi sözleriyle anlatma (bileşen 3a, 3c, 3d, 3e, 3ç)
- Soru: Çocuk bahçesi U biçiminde: 14 m × 9 m dikdörtgenin üst kenarında, soldan 5 m sonra başlayan 4 m genişliğinde, 4 m derinliğinde girinti var. Parseli kes, alanı yaz ve çözüm adımlarını sırala.
- Kasabada (`cut`): Gün sonunda U bahçe kesilir; üç parça ayrı ayrı yanar, öğrencinin sesli notu Mimar Defteri'ne kaydedilir.
- Parseller: p1: U: 14 × 9, girinti 4 × 4 (soldan 5)
- Adımlar: Kesimi seç. → Alanı yaz. → Yolunu anlat.
- Etkileşim (cevap anahtarı):
  - **Kesim** · `kesim` [cut]
    - Tek yatay kesim (alttan 4 m) — ✘ `E_BAD_CUT`
    - Yatay kesim (alttan 5 m) — ✔ parçalar [[14, 5], [5, 4], [5, 4]]
    - Kesmeden 14 × 9 — ✘ `E_BOUNDING_BOX`
  - **Alan (m²)** · `sayi` [order]: **110** (`rect(14,5) + rect(5,4) + rect(5,4)`) · tuzak: 126 `E_BOUNDING_BOX`; 70 `E_PIECE_ONLY`
  - **Yöntemini sırala** · `yazma` [record] _(gerekçe)_: Çözüm yolunu sırayla diz. _(örnek: Alttan 5 m'den yatay kestim: 14 × 5 = 70 ve iki kol 5 × 4 = 20'şer. 70 + 20 + 20 = 110. Kontrol: 14 × 9 = 126, girinti 16, 126 − 16 = 110.)_
- Çözüm: Alttan 5 m'de yatay kesim: 70 + 20 + 20 = 110 m². Kontrol: 126 − 16 = 110.
- Rubrik: Kesim yerini ve parçaları söyler. · Parça alanlarını doğru hesaplar. · Toplamı m² ile yazar. · Bir kontrol yolu verir.
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- Yardım: none


## L7 · Karo Atölyesi: 1 m² = 100 dm²

_tam seviye · bileşenler: 1a, 1b · hata kodları: E_UNIT_LENGTH_

### 036 · Bir Metrekarelik Karo Çerçevesi · Model (Ayla gösterir) · Karo Atölyesi · kasaba

- Beceri: 1 m × 1 m çerçeveyi 1 dm × 1 dm karolarla kaplayarak m² ile dm² arasındaki ilişkiyi gözlemleme (bileşen 1a, 1b)
- Soru: Ayla Karo Atölyesi'nde: "Bu çerçevenin bir kenarı 1 m, yani 10 dm. Karoların kenarı 1 dm. Bir kenara kaç karo sığar, çerçeveyi kaç karo doldurur?" Karoları diz, sonra Ayla'nın vardığı ilişkiyi seç.
- Kasabada (`lay_tiles`): Ayla iskelede 1 m × 1 m'lik ahşap çerçeve kurar; öğrenci 1 dm'lik karo şeritlerini çerçeveye dizer, her şerit 10 karo taşır ve sayaç 10, 20, … 100 diye yükselir.
- Adımlar: Bir kenara karoları diz. → Çerçeveyi doldur. → İlişkiyi seç.
- Etkileşim (cevap anahtarı):
  - **Çerçeveyi kapla** · `karo` [lay_tiles]: 1 m kenara 10 × 1 dm, 1 çerçeve → **100** · tuzak: 10 `E_UNIT_LENGTH`
  - **Ayla'nın ilişkisi** · `secim` [lay_tiles] · nesne `birim_karosu`
    - _dünyada: Seçilen ilişkiye göre karolar çerçeveye dizilir; boş ya da taşan bölüm görünür._
    - a) 1 m = 10 dm olduğu için 1 m² = 10 dm². — ✘ `E_UNIT_LENGTH`
    - b) 1 m² = 10 × 10 = 100 dm². — ✔
    - c) 1 m² = 1000 dm²; her yönde 10 kat, bir de derinlik var. — ✘ `E_UNIT_LENGTH`
- Çözüm: Bir kenara 10 karo, 10 sıra: 10 × 10 = 100 karo. 1 m² = 100 dm².
- İpuçları: Bir kenar 1 m = 10 dm. / Her sırada 10 karo, 10 sıra var. / 10 × 10 = 100 → 1 m² = 100 dm².
- `E_UNIT_LENGTH` → L7: 10, yalnız bir sırayı doldurur. Çerçevede 10 sıra var: 10 × 10 = 100 karo.
- Yardım: full

### 037 · Desimetrekarelik Mozaik Kare · Rehberli · Karo Atölyesi · kasaba

- Beceri: 1 dm²lik kareyi 1 cm²lik mozaiklerle kaplayarak dm² ile cm² ilişkisini tespit etme (bileşen 1a, 1b)
- Soru: Tersane duvarına 1 dm × 1 dm'lik bir mozaik kare yapılacak; mozaik taşlarının kenarı 1 cm. Adım 1: bir kenara kaç taş sığar? Adım 2: kareyi doldur. Adım 3: ilişkiyi seç.
- Kasabada (`lay_tiles`): Tersane duvarındaki 1 dm × 1 dm'lik kare büyüteçle yakınlaşır; öğrenci 1 cm'lik mozaik şeritlerini yerleştirir, sayaç onar onar artar.
- Adımlar: Bir kenardaki taş sayısını bul. → Kareyi doldur. → İlişkiyi seç.
- Etkileşim (cevap anahtarı):
  - **Mozaik** · `karo` [lay_tiles]: 1 dm kenara 10 × 1 cm, 1 çerçeve → **100** · tuzak: 10 `E_UNIT_LENGTH`
  - **İlişki** · `secim` [lay_tiles] · nesne `birim_karosu`
    - _dünyada: Seçilen ilişkiye göre karolar çerçeveye dizilir; boş ya da taşan bölüm görünür._
    - a) 1 dm = 10 cm; kareye 10 sıra, her sıraya 10 taş girer: 1 dm² = 100 cm². — ✔
    - b) 1 dm = 10 cm; kareye 1 sıra, o sıraya 10 taş girer: 1 dm² = 10 cm². — ✘ `E_UNIT_LENGTH`
    - c) 1 dm = 10 cm; iki kenara 10'ar taş girer: 1 dm² = 10 + 10 = 20 cm². — ✘ `E_UNIT_LENGTH`
- Çözüm: Bir kenara 10 taş, 10 sıra: 100 taş. 1 dm² = 100 cm².
- İpuçları: Kenar 1 dm = 10 cm. / 10 sıra × 10 taş. / 1 dm² = 100 cm².
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 dm = 10 cm, 1 dm² = 10 × 10 = 100 cm².
- Yardım: full

### 038 · Üç Metrekarelik İskele Ucu · Azalan yardım · Karo Atölyesi · kasaba

- Beceri: Birden fazla m²lik alanı dm² karolarla kaplarken karo sayısını ilişkiden çıkarma (bileşen 1a, 1b)
- Soru: İskele ucunda üç tane 1 m × 1 m'lik bölüm var; hepsi 1 dm × 1 dm karolarla kaplanacak. Kaç karo gerekir? İstersen ipucu al.
- Kasabada (`lay_tiles`): İskelenin ucunda üç ayrı 1 m²'lik çerçeve yan yana durur; ilk çerçeve dolunca öğrenci diğer ikisine 'aynısını kopyala' der ve sayaç üç kez 100 artar.
- Adımlar: Bir çerçeve. → Üç çerçeve.
- Etkileşim (cevap anahtarı):
  - **Bir çerçeve (karo)** · `sayi` [lay_tiles]: **100** (`10 * 10`) · tuzak: 10 `E_UNIT_LENGTH`
  - **Üç çerçeve** · `karo` [lay_tiles]: 1 m kenara 10 × 1 dm, 3 çerçeve → **300** · tuzak: 30 `E_UNIT_LENGTH`; 3000 `E_UNIT_LENGTH`
- Çözüm: 1 m² = 100 dm² → 3 m² = 300 dm² = 300 karo.
- İpuçları: Bir çerçeve 100 karo. / Üç çerçeve var. / 3 × 100 = 300.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 10 dm, 1 m² = 10 × 10 = 100 dm².
- Yardım: on_request

### 039 · Milimetrelik Saat Kadranı · Denetim Masası · Denetim Masası · kasaba

- Beceri: cm² ile mm² ilişkisinde uzunluk ilişkisini kullanan hatalı çözümü bulma (bileşen 1a, 1b)
- Soru: Liman saatinin 1 cm × 1 cm'lik camı 1 mm × 1 mm'lik süs taşlarıyla kaplanacak. Sarı Kask ile Mavi Kask kaç taş gerektiğini hesapladı; biri hatalı. Hatalı fişi bul, sonra camı taşlarla doldurup kontrol et.
- Kasabada (`inspect`): Liman saatinin 1 cm²'lik camı büyütülür; hatalı fiş seçilince camın yalnız bir sırası mm taşlarla dolar, kalan dokuz sıra boş görünür.
- Adımlar: Fişleri karşılaştır. → Hatalı fişi seç. → Camı doldurup kontrol et.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Sarı Kask** `E_UNIT_LENGTH` (doğru `conv(1,'cm2','mm2')`)
    - Sarı Kask (10): 1 cm = 10 mm, demek ki 1 cm² = 10 mm²; 10 taş.
    - Mavi Kask (100): Bir kenara 10 taş, 10 sıra: 10 × 10 = 100 taş.
  - **Camı doldur** · `karo` [lay_tiles]: 1 cm kenara 10 × 1 mm, 1 çerçeve → **100**
- Çözüm: Hatalı Sarı Kask: uzunluk ilişkisini (× 10) alana taşımış. Alan iki yönde ölçülür: 1 cm² = 100 mm².
- İpuçları: Kenar 1 cm = 10 mm. / Kaç sıra var? / 10 × 10 = 100; Sarı Kask yalnız bir sırayı saymış.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 cm = 10 mm, 1 cm² = 10 × 10 = 100 mm².
- Yardım: on_request

### 040 · Beş Metrekarelik Kayıkhane Zemini · Bağımsız · Karo Atölyesi · kasaba

- Beceri: Birkaç m²lik alanın kaç dm² karo istediğini yardımsız bulma ve gerekçelendirme (bileşen 1a, 1b)
- Soru: Kayıkhanenin zemininde beş tane 1 m × 1 m'lik bölüm var ve hepsi 1 dm × 1 dm karolarla kaplanacak. Önce her bölümden birer sıra al: bu sıralarda toplam kaç karo var? Sonra çerçeveyi doldur ve karo sayısını yaz.
- Kasabada (`lay_tiles`): Kayıkhanede beş tane 1 m²'lik zemin çerçevesi yanar; öğrenci karo sayısını yazınca karolar çerçevelere yağar, eksik ya da fazla sayıda karo kenarda yığılır.
- Adımlar: Her bölümden birer sıra: kaç karo? → Karo sayısı.
- Etkileşim (cevap anahtarı):
  - **Her bölümden birer sıra: kaç karo?** · `sayi` [order] _(gerekçe)_: **50** (`5 * 10`)
  - **Karo sayısı** · `karo` [lay_tiles]: 1 m kenara 10 × 1 dm, 5 çerçeve → **500** · tuzak: 50 `E_UNIT_LENGTH`
- Çözüm: 5 m² = 500 dm² → 500 karo.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 10 dm, 1 m² = 10 × 10 = 100 dm².
- Yardım: none

### 041 · Sergi Panosundaki Fotoğraf Kareleri · Transfer (Proje Masası) · Karo Atölyesi · sergi

- Beceri: Sergi panosunda m² ile dm² ilişkisini kullanarak kare fotoğraf sayısını bulma (bileşen 1a, 1b)
- Soru: Sergide iki tane 1 m × 1 m pano, 1 dm × 1 dm kare fotoğraflarla boşluksuz kaplanacak. Önce her panodan birer sıra al: bu sıralarda toplam kaç fotoğraf var? Sonra çerçeveyi doldurup fotoğraf sayısını yaz.
- Kasabada (`lay_tiles`): Proje Masası'nda iki tane 1 m × 1 m'lik pano maketi belirir; öğrenci 1 dm'lik fotoğraf kartlarını sıra sıra dizer.
- Adımlar: Her panodan birer sıra: kaç fotoğraf? → Fotoğraflar.
- Etkileşim (cevap anahtarı):
  - **Her panodan birer sıra: kaç fotoğraf?** · `sayi` [order] _(gerekçe)_: **20** (`2 * 10`)
  - **Fotoğraflar** · `karo` [lay_tiles]: 1 m kenara 10 × 1 dm, 2 çerçeve → **200** · tuzak: 20 `E_UNIT_LENGTH`
- Çözüm: 1 m² = 100 dm²; 2 m² = 200 dm² → 200 fotoğraf.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 10 dm, 1 m² = 10 × 10 = 100 dm².
- Yardım: none


## L8 · Birim Merdiveni: Basamak Basamak

_tam seviye · bileşenler: 1a, 1b, 1c, 3a · hata kodları: E_UNIT_DIRECTION, E_UNIT_LENGTH, E_UNIT_MIX_

### 042 · Merdivende İki Basamak İnmek · Model (Ayla gösterir) · Birim Merdiveni · kasaba

- Beceri: m²den cm²ye geçerken her basamakta 100 ile çarpıldığını çıkarma (bileşen 1a, 1b, 1c, 3a)
- Soru: Rıhtım tabelası 4 m²; boyacı alanı cm² istiyor. Ayla: "Bir basamak inince karenin kenarına 10 küçük birim sığar. Karenin içine kaç küçük kare sığar? Sıraları say." Kartı önce dm², sonra cm² basamağına indir.
- Kasabada (`ladder`): Birim Merdiveni'nde m², dm², cm², mm² basamakları vardır; Ayla 4 m²'lik tabela kartını bir basamak indirince kart 400 dm²'ye, bir daha indirince 40000 cm²'ye dönüşür.
- Adımlar: Kartı dm² basamağına indir. → Kartı cm² basamağına indir.
- Etkileşim (cevap anahtarı):
  - **Bir basamak: dm²** · `donusum` [ladder]: 4 m² → **400** dm² · tuzak: 40 `E_UNIT_LENGTH`
  - **Tabela (cm²)** · `donusum` [ladder]: 4 m² → **40000** cm² · tuzak: 400 `E_UNIT_LENGTH`
- Çözüm: 4 m² = 400 dm² = 40000 cm².
- İpuçları: Basamaklar: m² → dm² → cm². / Her basamak × 100. / 4 × 100 × 100 = 40000.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 10 dm, 1 m² = 10 × 10 = 100 dm²; 1 m = 100 cm, 1 m² = 100 × 100 = 10000 cm².
- Yardım: full

### 043 · Kilometrekarelik Liman Sahası · Rehberli · Birim Merdiveni · kasaba

- Beceri: Uzunlukta 1 km = 1000 m ilişkisinden 1 km² = 1000000 m² sonucuna analojiyle ulaşma (bileşen 1c, 3a)
- Soru: Liman sahası 3 km². Adım 1: 1 km = 1000 m olduğunu kullanarak 1 km²'nin kaç m² olduğunu yaz. Adım 2: 3 km²'yi m²'ye çevir.
- Kasabada (`ladder`): Merdivenin yanına km² basamağı eklenir; öğrenci 1 km'lik kenara 1000 tane 1 m'lik kazık çakar, sonra kazık sıralarını 1000 kez çoğaltır ve sayaç milyona ulaşır.
- Adımlar: 1 km² kaç m²? → Liman sahası.
- Etkileşim (cevap anahtarı):
  - **1 km² kaç m²?** · `donusum` [ladder]: 1 km² → **1000000** m² · tuzak: 1000 `E_UNIT_LENGTH`
  - **Liman sahası (m²)** · `donusum` [ladder]: 3 km² → **3000000** m² · tuzak: 3000 `E_UNIT_LENGTH`; 300 `E_UNIT_LENGTH`
- Çözüm: 1 km² = 1000 m × 1000 m = 1000000 m²; 3 km² = 3000000 m².
- İpuçları: 1 km'lik kenara 1000 tane 1 m sığar. / Kare iki yönde: 1000 sıra × 1000. / 3 × 1000000 = 3000000.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 km = 1000 m, 1 km² = 1000 × 1000 = 1000000 m².
- Yardım: full

### 044 · Santimetrekareden Yukarı Çıkmak · Azalan yardım · Birim Merdiveni · kasaba

- Beceri: Küçük birimden büyük birime geçerken 100e bölme yönünü uygulama (bileşen 1a, 1b, 1c, 3a)
- Soru: Balıkçı tabelası 2500 cm². Tabela dm² ile ölçülecek. Kartı doğru yöne taşı ve sonucu yaz.
- Kasabada (`ladder`): Öğrenci 2500 cm²'lik kartı merdivende yukarı taşır; kart dm² basamağına çıkınca 100 küçük kare tek bir büyük kareye birleşir ve sayı küçülür.
- Adımlar: Yönü seç. → Sonucu yaz.
- Etkileşim (cevap anahtarı):
  - **Yön** · `secim` [ladder] · nesne `birim_karosu`
    - _dünyada: Seçilen ilişkiye göre karolar çerçeveye dizilir; boş ya da taşan bölüm görünür._
    - a) Yukarı: dm² büyük birim, sayı 100'e bölünür. — ✔
    - b) Aşağı: dm²'ye geçerken sayı 100 ile çarpılır. — ✘ `E_UNIT_DIRECTION`
    - c) Yukarı: sayı 10'a bölünür. — ✘ `E_UNIT_LENGTH`
  - **Tabela (dm²)** · `donusum` [ladder]: 2500 cm² → **25** dm² · tuzak: 250000 `E_UNIT_DIRECTION`; 250 `E_UNIT_LENGTH`
- Çözüm: 2500 cm² ÷ 100 = 25 dm².
- İpuçları: dm², cm²'den büyük birimdir. / Büyük birime çıkınca sayı küçülür. / 2500 ÷ 100 = 25.
- `E_UNIT_DIRECTION` → L8: Dönüşümün yönü ters. 1 dm² = 100 cm². Küçük birime inerken çarpılır, büyük birime çıkarken bölünür.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 dm = 10 cm, 1 dm² = 10 × 10 = 100 cm².
- Yardım: on_request

### 045 · Karışık Birimli Teras Siparişi · Denetim Masası · Denetim Masası · kasaba

- Beceri: Farklı birimlerdeki alanları dönüştürmeden toplayan hatalı çözümü bulma (bileşen 1b, 1c, 3a)
- Soru: Rıhtım terası iki bölümden oluşuyor: 3 m² ve 50 dm². İkisi de dm² karolarla kaplanacak. Sarı Kask ile Mavi Kask toplam karo sayısını hesapladı; biri hatalı. Hatalı fişi bul, sonra 3 m²'yi merdivende çevirerek kontrol et.
- Kasabada (`inspect`): Hatalı fiş seçilince terasa yalnız 53 küçük karo yığılır; teras büyük ölçüde çıplak kalır.
- Adımlar: Fişleri karşılaştır. → Hatalı fişi seç. → 3 m²'yi dm²'ye çevir.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Sarı Kask** `E_UNIT_MIX` (doğru `conv(3,'m2','dm2') + 50`)
    - Sarı Kask (53): 3 + 50 = 53 karo.
    - Mavi Kask (350): 3 m² = 300 dm²; 300 + 50 = 350 karo.
  - **3 m² (dm²)** · `donusum` [ladder]: 3 m² → **300** dm² · tuzak: 30 `E_UNIT_LENGTH`
- Çözüm: Hatalı Sarı Kask: m² ile dm²'yi aynı birim saymış. 3 m² = 300 dm²; toplam 350 dm² = 350 karo.
- İpuçları: İki sayının birimi aynı mı? / Önce 3 m²'yi dm²'ye çevir. / 300 + 50 = 350.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 10 dm, 1 m² = 10 × 10 = 100 dm².
- `E_UNIT_MIX` → L8: Farklı birimlerdeki alanlar doğrudan toplanmaz ya da karşılaştırılmaz. Önce hepsini aynı alan birimine çevir.
- Yardım: on_request

### 046 · İki Yelken Bezini Karşılaştırma · Bağımsız · Birim Merdiveni · kasaba

- Beceri: Farklı birimlerdeki iki alanı aynı birime çevirip karşılaştırma (bileşen 1a, 1b, 1c, 3a)
- Soru: Yelkenli kulübünde iki yelken bezi var: biri 70000 mm², öteki 6 dm². Hangisi daha büyük? İkisini de cm²'ye çevir, sonra büyük bezin kaç cm² fazla olduğunu yaz.
- Kasabada (`ladder`): Öğrenci iki yelken kartını merdivende aynı basamağa taşır; aynı basamağa gelen kartlar yan yana tartılır ve büyük olan direğe çekilir.
- Adımlar: Birinci bezi cm²'ye çevir. → İkinci bezi cm²'ye çevir. → Farkı yaz.
- Etkileşim (cevap anahtarı):
  - **70000 mm² (cm²)** · `donusum` [ladder]: 70000 mm² → **700** cm² · tuzak: 7000 `E_UNIT_LENGTH`; 7000000 `E_UNIT_DIRECTION`
  - **6 dm² (cm²)** · `donusum` [ladder]: 6 dm² → **600** cm² · tuzak: 60 `E_UNIT_LENGTH`
  - **Fark (cm²)** · `sayi` [ladder] _(gerekçe)_: **100** (`conv(70000,'mm2','cm2') - conv(6,'dm2','cm2')`)
- Çözüm: 70000 mm² = 700 cm²; 6 dm² = 600 cm². 700 > 600: birinci bez büyük (100 cm² fark).
- `E_UNIT_DIRECTION` → L8: Dönüşümün yönü ters. 1 cm² = 100 mm²; 1 dm² = 100 cm². Küçük birime inerken çarpılır, büyük birime çıkarken bölünür.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 cm = 10 mm, 1 cm² = 10 × 10 = 100 mm²; 1 dm = 10 cm, 1 dm² = 10 × 10 = 100 cm².
- Yardım: none

### 047 · İki Tarlanın Farkı · Transfer (Proje Masası) · Birim Merdiveni · çiftlik

- Beceri: km² ve m² ile verilen iki tarlayı aynı birimde karşılaştırıp farkı bulma (bileşen 1b, 1c, 3a)
- Soru: Bir çiftlikte mısır tarlası 2 km², buğday tarlası 1500000 m². Hangi tarla büyük, fark kaç m²? Önce mısır tarlasını m²'ye çevir, sonra farkı yaz.
- Kasabada (`ladder`): Proje Masası'nda iki tarla maketi açılır; öğrenci km² kartını merdivende m² basamağına indirir ve iki kart yan yana dizilir.
- Adımlar: Mısır tarlası. → Fark.
- Etkileşim (cevap anahtarı):
  - **Mısır tarlası (m²)** · `donusum` [ladder] _(gerekçe)_: 2 km² → **2000000** m² · tuzak: 2000 `E_UNIT_LENGTH`
  - **Fark (m²)** · `sayi` [ladder]: **500000** (`conv(2,'km2','m2') - 1500000`) · tuzak: 1499998 `E_UNIT_MIX`
- Çözüm: 2 km² = 2000000 m². 2000000 − 1500000 = 500000 m²; mısır tarlası büyük.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 km = 1000 m, 1 km² = 1000 × 1000 = 1000000 m².
- `E_UNIT_MIX` → L8: Farklı birimlerdeki alanlar doğrudan toplanmaz ya da karşılaştırılmaz. Önce hepsini aynı alan birimine çevir.
- Yardım: none


## L9 · Eğik Parsel: Paralelkenarı Kaydır

_tam seviye · bileşenler: 2a, 2b, 3c · hata kodları: E_ADD_SIDES, E_PERIMETER, E_SETUP, E_SLANT_SIDE_

### 048 · Eğik Kanal Parseli · Model (Ayla gösterir) · Kaydırma Kızağı · kasaba

- Beceri: Paralelkenarın bir ucunu kesip kaydırarak aynı taban ve yükseklikli dikdörtgen elde etme (bileşen 2a, 2b, 3c)
- Soru: Kanal kıyısındaki parsel paralelkenar: tabanı 8 m, eğik kenarı 5 m, iki kenar arası dik uzaklık (yükseklik) 4 m. Ayla: "Bir ucu kesip öbür uca kaydırırsam dikdörtgen olur; alan değişmez." Kaydırmayı tamamla, sonra alanı yaz.
- Kasabada (`shear`): Ayla Kaydırma Kızağı'yla parselin sol ucundaki üçgeni keser, karşı uca kaydırır; parsel 8 × 4'lük dikdörtgene dönüşür ve kareler yeniden sıralanır.
- Parseller: p1: paralelkenar taban 8, yükseklik 4, eğik kenar 5
- Adımlar: Ucu kesip kaydır. → Oluşan dikdörtgenin ölçülerini oku. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Kaydır** · `kaydir` [shear]: p1 → taban 8, yükseklik 4
  - **Alan (m²)** · `alan` [order]: p1 → **32** · tuzak: 40 `E_SLANT_SIDE`
- Çözüm: Kaydırınca 8 × 4 dikdörtgen olur: alan 32 m². 40, eğik kenarı yükseklik sanmaktır.
- İpuçları: Kesilen parça yalnız yer değiştirir. / Dikdörtgenin kenarları taban ve yükseklik olur. / 8 × 4 = 32.
- `E_SLANT_SIDE` → L9: 5 m eğik kenardır; kaydırınca oluşan dikdörtgenin yüksekliği 4 m'dir. 8 × 5 alanı büyütür.
- Yardım: full

### 049 · Balık Halinin Eğik Avlusu · Rehberli · Kaydırma Kızağı · kasaba

- Beceri: Paralelkenarda tabana ait yüksekliği (dik kazık) seçip kaydırarak alanı bulma (bileşen 2a, 2b, 3c)
- Soru: Balık halinin avlusu paralelkenar: taban 10 m, eğik kenar 10 m, tabana dik uzaklık 6 m. Adım 1: yükseklik kazığını seç. Adım 2: kaydır. Adım 3: alanı yaz.
- Kasabada (`stake`): Öğrenci yükseklik kazığını tabana dik çakar; kazık eğik kenara yaslanırsa sarı uyarı yanar. Sonra kızak ucu kaydırır.
- Parseller: p1: paralelkenar taban 10, yükseklik 6, eğik kenar 10
- Adımlar: Kazığı seç. → Kaydır. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Yükseklik kazığı** · `secim` [stake] · nesne `yukseklik_kazigi`
    - _dünyada: Seçilen kazık parsele çakılır; tabana dikse yeşil, eğikse sarı yanar._
    - a) 10 m'lik eğik kenar — ✘ `E_SLANT_SIDE`
    - b) Tabana dik 6 m'lik kazık — ✔
    - c) Taban ile eğik kenarın toplamı 20 m — ✘ `E_ADD_SIDES`
  - **Kaydır** · `kaydir` [shear]: p1 → taban 10, yükseklik 6
  - **Alan (m²)** · `alan` [order]: p1 → **60** · tuzak: 100 `E_SLANT_SIDE`
- Çözüm: Yükseklik tabana dik 6 m; kaydırınca 10 × 6 = 60 m².
- İpuçları: Yükseklik tabana dik ölçülür. / Eğik kenar 10 m ama dik uzaklık 6 m. / 10 × 6 = 60.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: full

### 050 · Tersane Önündeki Eğik Şerit · Azalan yardım · Kaydırma Kızağı · kasaba

- Beceri: Kaydırmada alanın korunduğunu dikdörtgen alan bağıntısını gözden geçirerek gerekçelendirme (bileşen 2a, 2b, 3c)
- Soru: Tersane önündeki şerit paralelkenar: taban 12 m, eğik kenar 5 m, yükseklik 3 m. Kes ve kaydır; oluşan dikdörtgenin işlemini kur ve alanı yaz.
- Kasabada (`shear`): Öğrenci şeridin ucunu keser ve kaydırır; kesilen üçgen karşı uçtaki boşluğa tam oturur, sayaçtaki kare sayısı değişmez.
- Parseller: p1: paralelkenar taban 12, yükseklik 3, eğik kenar 5
- Adımlar: Kaydır. → Oluşan dikdörtgenin işlemi. → Alan.
- Etkileşim (cevap anahtarı):
  - **Kaydır** · `kaydir` [shear]: p1 → taban 12, yükseklik 3
  - **Oluşan dikdörtgenin işlemi** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **36** · yanlış kalıplar: b*s `E_SLANT_SIDE`; b+s+b+s `E_PERIMETER`; * `E_SETUP`
  - **Alan (m²)** · `alan` [order]: p1 → **36** · tuzak: 60 `E_SLANT_SIDE`
- Çözüm: Kaydırma alanı korur: 12 × 3 = 36 m².
- İpuçları: Parçayı attık mı, ekledik mi? / Dikdörtgen: taban × yükseklik. / 12 × 3 = 36.
- `E_PERIMETER` → L1: Kenarları dolaşıp topladın: bu çevre, yani çit. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Kaydırınca oluşan dikdörtgenin iki kenarına bak: taban ve tabana dik yükseklik.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: on_request

### 051 · Feneri Çevreleyen Eğik Arsa · Denetim Masası · Denetim Masası · kasaba

- Beceri: Eğik kenarı yükseklik sanan hatalı çözümü bulma (bileşen 2a, 2b, 3c)
- Soru: Deniz feneri arsası paralelkenar: taban 9 m, eğik kenar 10 m, yükseklik 8 m. Sarı Kask ile Mavi Kask alanı hesapladı; biri hatalı. Hatalı fişi bul, sonra düzelt: doğru işlemi parselin ölçüleriyle kur.
- Kasabada (`inspect`): Hatalı fiş seçilince kızak parseli 9 × 10'luk dikdörtgene uzatır; dikdörtgen parselin üstünden taşar ve fazlası denize sarkar.
- Parseller: p1: paralelkenar taban 9, yükseklik 8, eğik kenar 10
- Adımlar: Hatalı fiş. → Fişi düzelt: doğru işlemi kur.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Sarı Kask** `E_SLANT_SIDE` (doğru `A('p1')`)
    - Sarı Kask (90): Taban 9, kenar 10: 9 × 10 = 90 m².
    - Mavi Kask (72): Kaydırdım: 9 × 8 = 72 m².
  - **Fişi düzelt: doğru işlemi kur** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **72** · yanlış kalıplar: b*s `E_SLANT_SIDE`; b+s+b+s `E_PERIMETER`; * `E_SETUP`
- Çözüm: Hatalı Sarı Kask: 10 m eğik kenardır. Alan 9 × 8 = 72 m².
- İpuçları: Hangi uzunluk tabana dik? / Kaydırınca hangi dikdörtgen oluşur? / 9 × 8 = 72.
- `E_PERIMETER` → L1: Kenarları dolaşıp topladın: bu çevre, yani çit. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Kaydırınca oluşan dikdörtgenin iki kenarına bak: taban ve tabana dik yükseklik.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: on_request

### 052 · Gümrük Deposunun Eşkenar Avlusu · Bağımsız · Kaydırma Kızağı · kasaba

- Beceri: Eşkenar biçimli eğik parselde yüksekliği ayırt edip alanı yardımsız bulma (bileşen 2a, 2b, 3c)
- Soru: Gümrük deposunun avlusu paralelkenar: dört kenarı da 13 m, karşılıklı kenarlar arası dik uzaklık 12 m. Kes, kaydır; oluşan dikdörtgenin işlemini kur ve alanı yaz.
- Kasabada (`shear`): Öğrenci kazığı çakar ve kızağı çalıştırır; doğru dikdörtgende depo binası avluya oturur, yanlışta bina parsel kenarından taşar.
- Parseller: p1: paralelkenar taban 13, yükseklik 12, eğik kenar 13
- Adımlar: Kes ve kaydır. → Yöntemini kur. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Kaydır** · `kaydir` [shear]: p1 → taban 13, yükseklik 12
  - **Yöntemini kur** · `islem` [stake] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **156** · yanlış kalıplar: b*s `E_SLANT_SIDE`; b+s+b+s `E_PERIMETER`; * `E_SETUP`
  - **Alan (m²)** · `alan` [order]: p1 → **156** · tuzak: 169 `E_SLANT_SIDE`
- Çözüm: 13 × 12 = 156 m². Kenarlar eşit olsa da yükseklik eğik kenar değildir.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Kaydırınca oluşan dikdörtgenin iki kenarına bak: taban ve tabana dik yükseklik.
- Yardım: none

### 053 · Paralelkenar Biçimli Tarla · Transfer (Proje Masası) · Kaydırma Kızağı · tarla

- Beceri: Tarım bağlamında paralelkenar tarlanın alanını kaydırma fikriyle bulma (bileşen 2a, 2b, 3c)
- Soru: Bir ayçiçeği tarlası paralelkenar biçiminde: taban 15 m, eğik kenar 15 m, yükseklik 9 m. Kes, kaydır; işlemi kur ve ekim alanını yaz.
- Kasabada (`shear`): Proje Masası'nda tarla maketi açılır; öğrenci maketin ucundaki üçgeni kaydırır, ekin sıraları dikdörtgende yeniden hizalanır.
- Parseller: p1: paralelkenar taban 15, yükseklik 9, eğik kenar 15
- Adımlar: Kes ve kaydır. → Yöntemini kur. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Kaydır** · `kaydir` [shear]: p1 → taban 15, yükseklik 9
  - **Yöntemini kur** · `islem` [stake] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **135** · yanlış kalıplar: b*s `E_SLANT_SIDE`; b+s+b+s `E_PERIMETER`; * `E_SETUP`
  - **Alan (m²)** · `alan` [order]: p1 → **135** · tuzak: 225 `E_SLANT_SIDE`
- Çözüm: 15 × 9 = 135 m².
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- `E_PERIMETER` → L1: Kenarları dolaşıp topladın: bu çevre, yani çit. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Kaydırınca oluşan dikdörtgenin iki kenarına bak: taban ve tabana dik yükseklik.
- Yardım: none


## L10 · Üçgen Parsel: İkizini Ekle, Yarısını Al

_tam seviye · bileşenler: 2b, 2c, 3c, 3e · hata kodları: E_ADD_SIDES, E_NO_HALF, E_SETUP, E_SLANT_SIDE_

### 054 · İkiz Üçgenli Çay Bahçesi · Model (Ayla gösterir) · İkiz Üçgen Vinci · kasaba

- Beceri: Üçgenin ikizini döndürüp ekleyerek paralelkenar kurma ve üçgen alanını yarı olarak bulma (bileşen 2b, 2c, 3c, 3e)
- Soru: Çay bahçesi üçgen biçiminde: taban 8 m, yükseklik 3 m, eğik kenarlar 5'er m. Ayla: "İkizini çevirip eklersem paralelkenar olur; üçgen onun yarısıdır." İkizi ekle, sonra üçgenin alanını yaz.
- Kasabada (`twin`): Ayla İkiz Üçgen Vinci'yle parselin bir kopyasını çevirip yanına yapıştırır; iki üçgen 8 × 3'lük paralelkenar olur, sonra ikiz kaldırılır ve sayaç yarıya iner.
- Parseller: p1: üçgen taban 8, yükseklik 3, kenarlar [5, 5]
- Adımlar: İkiz üçgeni ekle. → Paralelkenarın ölçülerini oku. → Üçgenin alanını yaz.
- Etkileşim (cevap anahtarı):
  - **İkiz üçgen** · `ikiz` [twin]: p1 → taban 8, yükseklik 3
  - **Üçgen (m²)** · `alan` [order]: p1 → **12** · tuzak: 24 `E_NO_HALF`; 20 `E_SLANT_SIDE`
- Çözüm: İki üçgen 8 × 3 = 24 m²'lik paralelkenar yapar; üçgen yarısı: 12 m².
- İpuçları: İki eş üçgen bir paralelkenar olur. / Paralelkenar: taban × yükseklik. / 24 ÷ 2 = 12.
- `E_NO_HALF` → L10: 24, iki üçgenden oluşan paralelkenarın alanıdır. Bahçe tek üçgen: 24 ÷ 2 = 12 m².
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: full

### 055 · Yelkenli Rıhtımındaki Üçgen · Rehberli · İkiz Üçgen Vinci · kasaba

- Beceri: Üçgende tabana ait yüksekliği seçip ikiz yöntemiyle alanı bulma (bileşen 2b, 2c, 3c, 3e)
- Soru: Rıhtımdaki üçgen parselin tabanı 14 m, kenarları 13 m ve 15 m, tepeden tabana dik uzaklık 12 m. Adım 1: yükseklik kazığını seç. Adım 2: ikizi ekle. Adım 3: alanı yaz.
- Kasabada (`stake`): Öğrenci tepeden tabana dik kazık indirir; eğik kenarlardan birine yaslanan kazık sarı yanar. Sonra vinç ikizi ekler.
- Parseller: p1: üçgen taban 14, yükseklik 12, kenarlar [13, 15]
- Adımlar: Kazığı seç. → İkizi ekle. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Yükseklik** · `secim` [stake] · nesne `yukseklik_kazigi`
    - _dünyada: Seçilen kazık parsele çakılır; tabana dikse yeşil, eğikse sarı yanar._
    - a) 15 m'lik eğik kenar (sağda) — ✘ `E_SLANT_SIDE`
    - b) 13 m'lik kenar — ✘ `E_SLANT_SIDE`
    - c) Tepeden tabana dik 12 m — ✔
  - **İkiz** · `ikiz` [twin]: p1 → taban 14, yükseklik 12
  - **Alan (m²)** · `alan` [order]: p1 → **84** · tuzak: 168 `E_NO_HALF`; 105 `E_SLANT_SIDE`
- Çözüm: Paralelkenar 14 × 12 = 168; üçgen 84 m².
- İpuçları: Yükseklik tabana dik iner. / İkizle paralelkenar: 14 × 12. / 168 ÷ 2 = 84.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: full

### 056 · Dik Köşeli Balıkçı Barınağı · Azalan yardım · İkiz Üçgen Vinci · kasaba

- Beceri: Dik üçgende dik kenarın yükseklik olduğunu başka bir örnekle değerlendirme (bileşen 2b, 2c, 3c, 3e)
- Soru: Barınak parseli dik üçgen: dik kenarlar 12 m ve 5 m, uzun kenar 13 m. İkizi ekle. Taban 12 m ise yükseklik hangi kenar? İşlemi kur ve alanı yaz.
- Kasabada (`twin`): Öğrenci ikizi döndürünce iki dik üçgen 12 × 5'lik dikdörtgen olur; vinç dikdörtgenin köşelerini yeşil yakar.
- Parseller: p1: üçgen taban 12, yükseklik 5, kenarlar [5, 13]
- Adımlar: İkiz. → Üçgenin işlemini kur. → Alan.
- Etkileşim (cevap anahtarı):
  - **İkiz** · `ikiz` [twin]: p1 → taban 12, yükseklik 5
  - **Üçgenin işlemini kur** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **30** · yanlış kalıplar: b*h `E_NO_HALF`; b+h `E_ADD_SIDES`; b*s1/2 `E_SLANT_SIDE`; * `E_SETUP`
  - **Alan (m²)** · `alan` [order]: p1 → **30** · tuzak: 60 `E_NO_HALF`; 78 `E_SLANT_SIDE`
- Çözüm: İki üçgen 12 × 5 = 60 m²'lik dikdörtgen; üçgen 30 m². Dik kenar, öteki dik kenara ait yüksekliktir.
- İpuçları: Dik kenar tabana zaten diktir. / İkizle 12 × 5 dikdörtgen. / 60 ÷ 2 = 30.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SETUP` → L1: Bu işlem üçgenin alanını vermiyor. İkizle oluşan paralelkenarı düşün: taban ile dik yüksekliği çarp, sonra yarısını al.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: on_request

### 057 · Yarıya Bölmeyi Unutan Fiş · Denetim Masası · Denetim Masası · kasaba

- Beceri: Üçgen alanında ikiye bölmeyi unutan hatalı çözümü bulma (bileşen 2b, 2c, 3c, 3e)
- Soru: Kıyı yürüyüş yolundaki üçgen çimlik: taban 16 m, yükseklik 6 m, eğik kenarlar 10'ar m. Sarı Kask ile Mavi Kask alanı hesapladı; biri hatalı. Hatalı fişi bul, sonra düzelt: doğru işlemi parselin ölçüleriyle kur.
- Kasabada (`inspect`): Hatalı fiş seçilince çim üçgenin dışına taşar ve ikiz üçgenin hayaleti de yeşerir; sayaç iki kat gösterir.
- Parseller: p1: üçgen taban 16, yükseklik 6, kenarlar [10, 10]
- Adımlar: Hatalı fiş. → Fişi düzelt: doğru işlemi kur.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Sarı Kask** `E_NO_HALF` (doğru `A('p1')`)
    - Sarı Kask (96): Taban × yükseklik: 16 × 6 = 96 m².
    - Mavi Kask (48): İkizle paralelkenar 16 × 6 = 96; üçgen yarısı, 48 m².
  - **Fişi düzelt: doğru işlemi kur** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **48** · yanlış kalıplar: b*h `E_NO_HALF`; b+h `E_ADD_SIDES`; b*s0/2 `E_SLANT_SIDE`; b*s1/2 `E_SLANT_SIDE`; * `E_SETUP`
- Çözüm: Hatalı Sarı Kask: 96 ikiz üçgenle oluşan paralelkenarın alanıdır. Üçgen 48 m².
- İpuçları: 16 × 6 hangi şeklin alanı? / Üçgen o şeklin kaçta kaçı? / 96 ÷ 2 = 48.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SETUP` → L1: Bu işlem üçgenin alanını vermiyor. İkizle oluşan paralelkenarı düşün: taban ile dik yüksekliği çarp, sonra yarısını al.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: on_request

### 058 · Kanal Ağzındaki Çeşitkenar Üçgen · Bağımsız · İkiz Üçgen Vinci · kasaba

- Beceri: Kenarları farklı üçgende yüksekliği seçip alanı yardımsız bulma ve çıkarımı değerlendirme (bileşen 2b, 2c, 3c, 3e)
- Soru: Kanal ağzındaki üçgen parselin tabanı 21 m, kenarları 13 m ve 20 m, tepeden tabana dik uzaklık 12 m. İkizini ekle, işlemi kur ve üçgenin alanını yaz.
- Kasabada (`twin`): Öğrenci kazığı tepeden indirir, ikizi ekler; doğru siparişte üçgene taş döşenir ve kanal ağzına küçük bir fener konur.
- Parseller: p1: üçgen taban 21, yükseklik 12, kenarlar [13, 20]
- Adımlar: İkizi çevir ve ekle. → Yöntemini kur. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **İkiz** · `ikiz` [twin]: p1 → taban 21, yükseklik 12
  - **Yöntemini kur** · `islem` [stake] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **126** · yanlış kalıplar: b*h `E_NO_HALF`; b*s0/2 `E_SLANT_SIDE`; b*s0 `E_SLANT_SIDE`; b*s1/2 `E_SLANT_SIDE`; b*s1 `E_SLANT_SIDE`; * `E_SETUP`
  - **Alan (m²)** · `alan` [order]: p1 → **126** · tuzak: 252 `E_NO_HALF`; 210 `E_SLANT_SIDE`
- Çözüm: 21 × 12 ÷ 2 = 126 m².
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- `E_SETUP` → L1: Bu işlem üçgenin alanını vermiyor. İkizle oluşan paralelkenarı düşün: taban ile dik yüksekliği çarp, sonra yarısını al.
- Yardım: none

### 059 · Seranın Üçgen Cam Alnı · Transfer (Proje Masası) · İkiz Üçgen Vinci · sera

- Beceri: Sera bağlamında üçgen cam yüzeyin alanını ikiz yöntemiyle bulma (bileşen 2b, 2c, 3c, 3e)
- Soru: Bir seranın ön yüzündeki üçgen cam panelin tabanı 10 m, eğik kenarları 13'er m, tepeden tabana yüksekliği 12 m. Cam, takılmadan önce yere yatırıldı. İkiz paneli ekle, işlemi kur ve kaç m² cam gerektiğini yaz.
- Kasabada (`twin`): Proje Masası'nda sera maketi belirir; öğrenci üçgen cam panelin ikizini çevirip yanına koyar, iki panel paralelkenar olur.
- Parseller: p1: üçgen taban 10, yükseklik 12, kenarlar [13, 13]
- Adımlar: İkizi çevir ve ekle. → Yöntemini kur. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **İkiz panel** · `ikiz` [twin]: p1 → taban 10, yükseklik 12
  - **Yöntemini kur** · `islem` [twin] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **60** · yanlış kalıplar: b*h `E_NO_HALF`; b*s0/2 `E_SLANT_SIDE`; b*s0 `E_SLANT_SIDE`; b*s1/2 `E_SLANT_SIDE`; b*s1 `E_SLANT_SIDE`; * `E_SETUP`
  - **Cam (m²)** · `alan` [order]: p1 → **60** · tuzak: 120 `E_NO_HALF`; 65 `E_SLANT_SIDE`
- Çözüm: 10 × 12 ÷ 2 = 60 m² cam.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- `E_SETUP` → L1: Bu işlem üçgenin alanını vermiyor. İkizle oluşan paralelkenarı düşün: taban ile dik yüksekliği çarp, sonra yarısını al.
- Yardım: none


## L11 · Paralel Yollar: Aynı Yükseklik

_tam seviye · bileşenler: 2b, 2c, 3b, 3e · hata kodları: E_ADD_SIDES, E_HEIGHT_PAIR, E_NO_HALF, E_PERIMETER, E_SETUP, E_SLANT_SIDE_

### 060 · İki Paralel Yol Arasındaki Üç Parsel · Model (Ayla gösterir) · Paralel Yollar · kasaba

- Beceri: İki paralel yol arasındaki dikdörtgen, paralelkenar ve üçgen parsellerin yüksekliklerinin eşit olduğunu görme (bileşen 2b, 2c, 3b, 3e)
- Soru: Paralel iki cadde arasındaki dik uzaklık 8 m. Arada 6 m tabanlı dikdörtgen, 6 m tabanlı paralelkenar (eğik kenar 10 m) ve 12 m tabanlı üçgen parsel var. Yükseklikleri seç, üç parselin toplam alanını yaz.
- Kasabada (`stake`): Ayla Rıhtım Caddesi'nden Kanal Yolu'na tek bir dik kazık çakar; kazık üç parselin üstünden kayar ve her birinde 8 m'yi gösterir.
- Parseller: p1: 6 × 8 dikdörtgen; p2: paralelkenar taban 6, yükseklik 8, eğik kenar 10; p3: üçgen taban 12, yükseklik 8
- Adımlar: Kazığı kaydır. → Yükseklikleri seç. → Toplam alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Yükseklikler** · `secim` [stake] · nesne `yukseklik_kazigi`
    - _dünyada: Seçilen kazık parsele çakılır; tabana dikse yeşil, eğikse sarı yanar._
    - a) Üçünün de yüksekliği 8 m: iki yol arasındaki dik uzaklık. — ✔
    - b) Her parselin yüksekliği kendi en uzun kenarıdır: 8, 10, 12. — ✘ `E_HEIGHT_PAIR`
    - c) Paralelkenarın yüksekliği 10, ötekiler 8 m. — ✘ `E_SLANT_SIDE`
  - **Toplam alan (m²)** · `sayi` [order]: **144** (`A('p1') + A('p2') + A('p3')`) · tuzak: 192 `E_NO_HALF`; 168 `E_SLANT_SIDE`
- Çözüm: Hepsinin yüksekliği 8 m: 6 × 8 = 48, 6 × 8 = 48, 12 × 8 ÷ 2 = 48; toplam 144 m².
- İpuçları: Paralel yollar arası dik uzaklık her yerde aynı. / Üçgende ÷ 2 unutulmaz. / 48 + 48 + 48 = 144.
- `E_HEIGHT_PAIR` → L11: Yükseklik, seçtiğin tabana ait olmalı: o tabana dik inen uzunluk. Başka kenara ait yüksekliği ya da eğik kenarı kullanma.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: full

### 061 · Kayık Parkının İki Yüksekliği · Rehberli · Paralel Yollar · kasaba

- Beceri: Paralelkenarda her tabanın kendi yüksekliğiyle eşleştiğini iki ayrı hesapla doğrulama (bileşen 2b, 2c, 3b, 3e)
- Soru: Paralelkenar kayık parkının kenarları 15 m ve 5 m; bunlara ait yükseklikler sırasıyla 4 m ve 12 m. 15 m taban için kazığı seç, alanı yaz, sonra 5 m kenarı taban alıp yeniden hesapla.
- Kasabada (`stake`): Öğrenci iki kazık çakar: 15 m'lik tabana dik 4 m'lik kazık ve 5 m'lik kenara dik 12 m'lik kazık; yanlış eşleşmede kazık havada kalır.
- Parseller: p1: paralelkenar taban 15, yükseklik 4, eğik kenar 5
- Adımlar: Kazığı seç. → Alanı yaz. → Öbür tabanla kontrol et.
- Etkileşim (cevap anahtarı):
  - **15 m için kazık** · `secim` [stake] · nesne `yukseklik_kazigi`
    - _dünyada: Seçilen kazık parsele çakılır; tabana dikse yeşil, eğikse sarı yanar._
    - a) 12 m'lik kazık — ✘ `E_HEIGHT_PAIR`
    - b) 4 m'lik kazık — ✔
    - c) 5 m'lik eğik kenar — ✘ `E_SLANT_SIDE`
  - **Alan (m²)** · `alan` [order]: p1 → **60** · tuzak: 180 `E_HEIGHT_PAIR`; 75 `E_SLANT_SIDE`
  - **5 m taban ile (m²)** · `sayi` [stake]: **60** (`para(5,12)`) · tuzak: 20 `E_HEIGHT_PAIR`
- Çözüm: 15 × 4 = 60 ve 5 × 12 = 60: her taban kendi yüksekliğiyle aynı alanı verir.
- İpuçları: Yükseklik hangi tabana dik? / 15 m'lik tabana dik olan 4 m. / 15 × 4 = 5 × 12 = 60.
- `E_HEIGHT_PAIR` → L11: Yükseklik, seçtiğin tabana dik olmalı. 15 m'lik tabanın yüksekliği 4 m; 12 m ise 5 m'lik kenara aittir.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: full

### 062 · Aynı Tabanlı Üçgen Parseller · Azalan yardım · Paralel Yollar · kasaba

- Beceri: Aynı tabanlı ve aynı paralel yollar arasındaki üçgenlerin alanlarının eşit olduğunu genelleme kulesinde sınama (bileşen 2b, 2c, 3b, 3e)
- Soru: Liman yolunda iki paralel yol arası 7 m. Tabanı 10 m olan üçgen parselin tepesi karşı yol boyunca kayabiliyor. Alanı yaz ve kuledeki genellemeyi değerlendir.
- Kasabada (`lamp`): Öğrenci üçgenin tepesini Kanal Yolu boyunca sürükler; şekil değişir ama sayaç 35'te sabit kalır ve kule lambası yanar.
- Parseller: p1: üçgen taban 10, yükseklik 7
- Adımlar: Alanı yaz. → Tepeyi kaydır. → Genellemeyi değerlendir.
- Etkileşim (cevap anahtarı):
  - **Alan (m²)** · `alan` [order]: p1 → **35** · tuzak: 70 `E_NO_HALF`
  - **Kule lambası** · `genelleme` [lamp]: “Tabanları eşit ve aynı iki paralel yol arasında kalan üçgenlerin alanları eşittir.” → **her zaman**
  - **Neden?** · `secim` [lamp] · nesne `kule_lambasi`
    - _dünyada: Seçilen gerekçe kulede lambayı yakar; kule örnek parselleri ona göre yeniden kurar._
    - a) Tepe kayınca eğik kenarlar uzar, alan büyür. — ✘ `E_HEIGHT_PAIR`
    - b) Taban 10 m ve yükseklik hep 7 m kalır; alan 10 × 7 ÷ 2 = 35. — ✔
    - c) Tepe ortadayken alan en büyüktür, kenara kayınca küçülür. — ✘ `E_HEIGHT_PAIR`
- Çözüm: Tepe nerede olursa olsun yükseklik yollar arası 7 m'dir; alan 35 m².
- İpuçları: Yükseklik yollar arası dik uzaklık. / Tepe kayınca yükseklik değişir mi? / 10 × 7 ÷ 2 = 35, her konumda.
- `E_HEIGHT_PAIR` → L11: Yükseklik, seçtiğin tabana ait olmalı: o tabana dik inen uzunluk. Başka kenara ait yüksekliği ya da eğik kenarı kullanma.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- Yardım: on_request

### 063 · Yanlış Kazıkla Yapılan Hesap · Denetim Masası · Denetim Masası · kasaba

- Beceri: Bir kenarı başka kenara ait yükseklikle çarpan hatalı çözümü bulma (bileşen 2b, 2c, 3b, 3e)
- Soru: Paralelkenar tekne yerinde kenarlar 20 m ve 5 m; bunlara ait yükseklikler sırasıyla 3 m ve 12 m. Sarı Kask ile Mavi Kask alanı hesapladı; biri hatalı. Hatalı fişi bul, kenarları kendi kazıklarıyla eşleştirip işlemi kur.
- Kasabada (`inspect`): Hatalı fiş seçilince 12 m'lik kazık 20 m'lik tabana çakılır; kazığın ucu karşı yolu aşıp denize iner.
- Parseller: p1: paralelkenar taban 20, yükseklik 3, eğik kenar 5
- Adımlar: Hatalı fiş. → Fişi düzelt: doğru işlemi kur.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Sarı Kask** `E_HEIGHT_PAIR` (doğru `para(20,3)`)
    - Sarı Kask (240): Uzun kenar ile uzun kazık: 20 × 12 = 240 m².
    - Mavi Kask (60): 5 m'lik kenarı taban aldım, ona ait kazık 12: 5 × 12 = 60 m².
  - **Fişi düzelt: doğru işlemi kur** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **60** · fazla ölçü öbür kazık 12 `E_HEIGHT_PAIR` · yanlış kalıplar: b*s `E_SLANT_SIDE`; b+s+b+s `E_PERIMETER`; * `E_SETUP`
- Çözüm: Hatalı Sarı Kask: 20 × 3 = 5 × 12 = 60 m². 20 ile 12 eşleşmez.
- İpuçları: Her kazık hangi kenara dik? / 20 m'lik tabana dik olan 3 m. / 20 × 3 = 60 = 5 × 12.
- `E_HEIGHT_PAIR` → L11: Yükseklik, seçtiğin tabana ait olmalı: o tabana dik inen uzunluk. Başka kenara ait yüksekliği ya da eğik kenarı kullanma.
- `E_PERIMETER` → L1: Kenarları dolaşıp topladın: bu çevre, yani çit. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Kaydırınca oluşan dikdörtgenin iki kenarına bak: taban ve tabana dik yükseklik.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: on_request

### 064 · Köprü Başındaki İki Parsel · Bağımsız · Paralel Yollar · kasaba

- Beceri: Aynı paralel yollar arasında farklı şekilli iki parselin alanlarını karşılaştırma (bileşen 2b, 2c, 3b, 3e)
- Soru: Köprü başındaki iki paralel yol arası 9 m. Aralarında 10 m tabanlı paralelkenar (eğik kenar 15 m) ve 20 m tabanlı üçgen parsel var. Paralelkenarın alanını yaz; üçgenin işlemini kur, alanını yaz ve iki parseli karşılaştır.
- Kasabada (`stake`): Öğrenci tek kazığı iki parselin üstünden kaydırır; doğru siparişlerde iki parsele aynı sayıda bank yerleşir.
- Parseller: p1: paralelkenar taban 10, yükseklik 9, eğik kenar 15; p2: üçgen taban 20, yükseklik 9
- Adımlar: Paralelkenar. → Üçgenin işlemini kur. → Üçgen.
- Etkileşim (cevap anahtarı):
  - **Paralelkenar (m²)** · `alan` [order]: p1 → **90** · tuzak: 150 `E_SLANT_SIDE`
  - **Üçgenin işlemini kur** · `islem` [stake] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **90** · yanlış kalıplar: b*h `E_NO_HALF`; b+h `E_ADD_SIDES`; * `E_SETUP`
  - **Üçgen (m²)** · `alan` [order]: p2 → **90** · tuzak: 180 `E_NO_HALF`
- Çözüm: 10 × 9 = 90; 20 × 9 ÷ 2 = 90. Alanlar eşit.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SETUP` → L1: Bu işlem istenen üçgenin alanını vermiyor. Üçgenin tabanını ve dik yüksekliğini seç, çarpımın yarısını al.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: none

### 065 · Müze Duvarındaki Panolar · Transfer (Proje Masası) · Paralel Yollar · müze

- Beceri: Müze bağlamında iki paralel şerit arasındaki üçgen ve paralelkenar panoların alanını karşılaştırma (bileşen 2b, 2c, 3b, 3e)
- Soru: Müze duvarında iki paralel şerit arası 5 m. Araya 12 m tabanlı üçgen pano ve 6 m tabanlı paralelkenar pano (eğik kenarı 13 m) asılacak. Üçgenin işlemini kur, iki panonun alanını yaz ve karşılaştır.
- Kasabada (`stake`): Proje Masası'nda müze duvarı maketi açılır; öğrenci iki paralel şerit arasına dik kazık yerleştirir ve kazık iki panonun yanından kayar.
- Parseller: p1: üçgen taban 12, yükseklik 5; p2: paralelkenar taban 6, yükseklik 5, eğik kenar 13
- Adımlar: Üçgen panonun işlemini kur. → Üçgen pano. → Paralelkenar pano.
- Etkileşim (cevap anahtarı):
  - **Üçgen panonun işlemini kur** · `islem` [stake] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **30** · yanlış kalıplar: b*h `E_NO_HALF`; b+h `E_ADD_SIDES`; * `E_SETUP`
  - **Üçgen pano (m²)** · `alan` [order]: p1 → **30** · tuzak: 60 `E_NO_HALF`
  - **Paralelkenar pano (m²)** · `alan` [order]: p2 → **30** · tuzak: 78 `E_SLANT_SIDE`
- Çözüm: Üçgen 12 × 5 ÷ 2 = 30, paralelkenar 6 × 5 = 30; eşit.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SETUP` → L1: Bu işlem üçgenin alanını vermiyor. İkizle oluşan paralelkenarı düşün: taban ile dik yüksekliği çarp, sonra yarısını al.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: none


## L12 · VAKA 2 — Rıhtım Günü

_vaka · bileşenler: 1a, 1b, 1c, 2a, 2b, 2c, 3a, 3c, 3e · hata kodları: E_ADD_SIDES, E_NO_HALF, E_PERIMETER, E_SETUP, E_SLANT_SIDE, E_UNIT_LENGTH, E_UNIT_MIX_

### 066 · İskele Kahvesinin Karo Zemini · Vaka · Karo Atölyesi · kasaba

- Beceri: m² ile dm² ilişkisini kullanarak karo sayısını bulma (bileşen 1a, 1b)
- Soru: İskele kahvesinin zemininde dört tane 1 m × 1 m bölüm var; 1 dm × 1 dm karolarla kaplanacak. Önce her bölümden birer sıra al: bu sıralarda toplam kaç karo var? Sonra çerçeveyi doldurup karo sayısını yaz.
- Kasabada (`lay_tiles`): Vaka sabahı: iskele kahvesinin dört çerçevesi yanar; öğrenci karo sayısını yazınca karolar dökülür ve masalar dizilir.
- Adımlar: Her bölümden birer sıra: kaç karo? → Karo sayısı.
- Etkileşim (cevap anahtarı):
  - **Her bölümden birer sıra: kaç karo?** · `sayi` [order] _(gerekçe)_: **40** (`4 * 10`)
  - **Karo sayısı** · `karo` [lay_tiles]: 1 m kenara 10 × 1 dm, 4 çerçeve → **400** · tuzak: 40 `E_UNIT_LENGTH`
- Çözüm: 4 m² = 400 dm² → 400 karo.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 10 dm, 1 m² = 10 × 10 = 100 dm².
- Yardım: none

### 067 · Balıkçı Teknesinin Güverte Boyası · Vaka · Birim Merdiveni · kasaba

- Beceri: Farklı birimlerdeki iki yüzeyi cm²ye çevirip toplama (bileşen 1c, 3a)
- Soru: Rıhtım günü, öğle: teknenin güvertesi 3 m², dümen kabininin tavanı 2500 cm². İkisi aynı boya ile boyanacak; boya cm² ile hesaplanıyor. Önce güverteyi cm²'ye çevir, sonra toplam alanı yaz.
- Kasabada (`ladder`): Vaka öğlesi: güverte kartı merdivende cm² basamağına iner, iki kart aynı basamakta birleşir ve boya kutusu dolar.
- Adımlar: Güverte. → Toplam.
- Etkileşim (cevap anahtarı):
  - **Güverte (cm²)** · `donusum` [ladder] _(gerekçe)_: 3 m² → **30000** cm² · tuzak: 300 `E_UNIT_LENGTH`
  - **Toplam (cm²)** · `sayi` [ladder]: **32500** (`conv(3,'m2','cm2') + 2500`) · tuzak: 2503 `E_UNIT_MIX`; 2800 `E_UNIT_LENGTH`
- Çözüm: 3 m² = 300 dm² = 30000 cm²; 30000 + 2500 = 32500 cm².
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 100 cm, 1 m² = 100 × 100 = 10000 cm².
- `E_UNIT_MIX` → L8: Farklı birimlerdeki alanlar doğrudan toplanmaz ya da karşılaştırılmaz. Önce hepsini aynı alan birimine çevir.
- Yardım: none

### 068 · Liman Ofisinin Eğik Bahçesi · Vaka · Kaydırma Kızağı · kasaba

- Beceri: Paralelkenar bahçeyi kaydırıp alanı bulma (bileşen 2a, 2b, 3c)
- Soru: Rıhtım günü, ikindi: liman ofisinin bahçesi paralelkenar; taban 16 m, eğik kenar 13 m, yükseklik 5 m. Kes, kaydır, işlemi kur ve alanı yaz.
- Kasabada (`shear`): Vaka ikindisi: öğrenci bahçenin ucunu kaydırır; doğru siparişte liman ofisinin önüne çim serilir.
- Parseller: p1: paralelkenar taban 16, yükseklik 5, eğik kenar 13
- Adımlar: Kes ve kaydır. → Yöntemini kur. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Kaydır** · `kaydir` [shear]: p1 → taban 16, yükseklik 5
  - **Yöntemini kur** · `islem` [stake] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **80** · yanlış kalıplar: b*s `E_SLANT_SIDE`; b+s+b+s `E_PERIMETER`; b*h/2 `E_NO_HALF`; * `E_SETUP`
  - **Alan (m²)** · `alan` [order]: p1 → **80** · tuzak: 208 `E_SLANT_SIDE`
- Çözüm: 16 × 5 = 80 m².
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- `E_NO_HALF` → L10: Yarısını aldın. Paralelkenar kesip kaydırınca bütün bir dikdörtgen olur; yarım yalnız üçgende alınır.
- `E_PERIMETER` → L1: Kenarları dolaşıp topladın: bu çevre, yani çit. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Kaydırınca oluşan dikdörtgenin iki kenarına bak: taban ve tabana dik yükseklik.
- Yardım: none

### 069 · Fener Önündeki İkizkenar Üçgen · Vaka · İkiz Üçgen Vinci · kasaba

- Beceri: Üçgen parselin alanını ikiz yöntemiyle bulma (bileşen 2b, 3e)
- Soru: Rıhtım günü, akşam: fener önündeki üçgen parselin tabanı 18 m, eğik kenarları 15'er m, yüksekliği 12 m. İkizini ekle, işlemi kur ve üçgenin alanını yaz.
- Kasabada (`twin`): Vaka akşamı: öğrenci ikizi ekler; doğru siparişte üçgen parsele çiçek dikilir ve fenerin ışığı yanar.
- Parseller: p1: üçgen taban 18, yükseklik 12, kenarlar [15, 15]
- Adımlar: İkizi çevir ve ekle. → Yöntemini kur. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **İkiz** · `ikiz` [twin]: p1 → taban 18, yükseklik 12
  - **Yöntemini kur** · `islem` [twin] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **108** · yanlış kalıplar: b*h `E_NO_HALF`; b*s0/2 `E_SLANT_SIDE`; b*s0 `E_SLANT_SIDE`; b*s1/2 `E_SLANT_SIDE`; b*s1 `E_SLANT_SIDE`; * `E_SETUP`
  - **Alan (m²)** · `alan` [order]: p1 → **108** · tuzak: 216 `E_NO_HALF`; 135 `E_SLANT_SIDE`
- Çözüm: 18 × 12 ÷ 2 = 108 m².
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- `E_SETUP` → L1: Bu işlem üçgenin alanını vermiyor. İkizle oluşan paralelkenarı düşün: taban ile dik yüksekliği çarp, sonra yarısını al.
- Yardım: none

### 070 · Kanal Yolundaki Eş Alanlı Parseller · Vaka · Paralel Yollar · kasaba

- Beceri: Aynı paralel yollar arasında yarı tabanlı paralelkenar ile üçgenin alanlarının eşitliğini değerlendirme (bileşen 2c, 3e)
- Soru: Rıhtım günü, gün sonu: kanal yolundaki iki paralel yol arası 4 m. Aralarında 10 m tabanlı paralelkenar (eğik kenar 5 m) ve 20 m tabanlı üçgen var. Üçgenin işlemini kur, sonra iki parselin toplam alanını yaz.
- Kasabada (`stake`): Gün sonu: öğrenci tek kazığı iki parselin üstünden kaydırır; iki parsele aynı sayıda fener dikilir.
- Parseller: p1: paralelkenar taban 10, yükseklik 4, eğik kenar 5; p2: üçgen taban 20, yükseklik 4
- Adımlar: Üçgenin işlemini kur. → Toplam.
- Etkileşim (cevap anahtarı):
  - **Üçgenin işlemini kur** · `islem` [stake] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **40** · yanlış kalıplar: b*h `E_NO_HALF`; b+h `E_ADD_SIDES`; * `E_SETUP`
  - **Toplam (m²)** · `sayi` [order]: **80** (`A('p1') + A('p2')`) · tuzak: 120 `E_NO_HALF`; 90 `E_SLANT_SIDE`
- Çözüm: 10 × 4 = 40 ve 20 × 4 ÷ 2 = 40; toplam 80 m².
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SETUP` → L1: Bu işlem istenen üçgenin alanını vermiyor. Üçgenin tabanını ve dik yüksekliğini seç, çarpımın yarısını al.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: none


## L13 · İki Yol Masası: Topla mı, Çıkar mı?

_tam seviye · bileşenler: 3c, 3d, 3e, 3f, 3g · hata kodları: E_BAD_CUT, E_BOUNDING_BOX, E_HOLE_ADDED, E_HOLE_IGNORED, E_ONE_WAY, E_OVERLAP, E_PIECE_ONLY, E_SETUP_

### 071 · Kütüphane Avlusunda İki Yol · Model (Ayla gösterir) · İki Yol Masası · kasaba

- Beceri: L parselin alanını iki farklı yolla (parçala-topla, bütünden çıkar) bulup yolları karşılaştırma (bileşen 3c, 3d, 3e, 3f, 3g)
- Soru: L avlu: 10 m × 8 m dikdörtgenin sağ üstünden 4 m × 5 m eksik. Ayla soldan 6 m’de kesti: 48 + 12 = 60 m². Sen bütünden eksik köşeyi çıkar, alanı yaz ve karşılaştır.
- Kasabada (`order`): İki Yol Masası'nda parselin iki kopyası yan yana durur; Ayla soldakini keser (48 + 12), öğrenci sağdakine bütün parseli döşeyip eksik köşeyi geri kaldırır. İki sayaç aynı sayıda durunca masa zili çalar.
- Parseller: p1: L: 10 × 8, eksik köşe 4 × 5
- Adımlar: İkinci yolun işlemi. → İkinci yol.
- Etkileşim (cevap anahtarı):
  - **İkinci yolun işlemi** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **60** · yanlış kalıplar: w*h `E_BOUNDING_BOX`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
  - **İkinci yol (m²)** · `sayi` [order]: **60** (`rect(10,8) - rect(4,5)`) · tuzak: 100 `E_HOLE_ADDED`
- Çözüm: Parçala-topla: 48 + 12 = 60. Bütünden çıkar: 80 − 20 = 60. İki doğru yol aynı sonucu verir; biri ötekinin kontrolüdür.
- İpuçları: İkinci yol: önce bütün dikdörtgen. / Eksik köşe 4 × 5. / 80 − 20 = 60; iki yol aynı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Hangi dikdörtgenlerin parseli oluşturduğuna bak; her biri için kendi iki kenarını çarp.
- Yardım: full

### 072 · Belediye Önündeki U Meydan · Rehberli · İki Yol Masası · kasaba

- Beceri: U parselde parçala-topla ve bütünden çıkar yollarını uygulayıp hangisinin daha kısa olduğunu değerlendirme (bileşen 3c, 3d, 3e, 3f, 3g)
- Soru: U biçimli meydan: 13 m × 7 m dikdörtgenin üst kenarında, soldan 4 m sonra başlayan 5 m genişliğinde, 4 m derinliğinde girinti var. Kes, parçaları topla; bütünden girintiyi çıkaran işlemi kur ve sonucu yaz.
- Kasabada (`cut`): Öğrenci soldaki kopyayı iki dikey çizgiden keser, sağdaki kopyaya girinti bloğunu oturtup kaldırır; masada iki yolun işlem sayıları taş taş dizilir.
- Parseller: p1: U: 13 × 7, girinti 5 × 4 (soldan 4)
- Adımlar: Kesim. → Parçala-topla. → Bütünden çıkarma işlemi. → Bütünden çıkar.
- Etkileşim (cevap anahtarı):
  - **Kesim** · `kesim` [cut]
    - İki dikey kesim (4 m ve 9 m) — ✔ parçalar [[4, 7], [5, 3], [4, 7]]
    - Tek dikey kesim (6 m) — ✘ `E_BAD_CUT`
    - Kollar 4 × 7, taban 13 × 3 — ✘ `E_OVERLAP`
  - **Parçala-topla (m²)** · `sayi` [order]: **71** (`rect(4,7) + rect(5,3) + rect(4,7)`) · tuzak: 95 `E_OVERLAP`
  - **Bütünden çıkarma işlemi** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **71** · yanlış kalıplar: w*h `E_BOUNDING_BOX`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
  - **Bütünden çıkar (m²)** · `sayi` [order]: **71** (`rect(13,7) - rect(5,4)`) · tuzak: 91 `E_HOLE_IGNORED`
- Çözüm: Kesme: 28 + 15 + 28 = 71. Çıkarma: 91 − 20 = 71. Sonuçlar aynı; çıkarma daha az işlem ister.
- İpuçları: Girintinin kenarlarından kes. / Bütün 13 × 7, girinti 5 × 4. / 71 = 71; çıkarma 3 işlem, kesme 5 işlem.
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_HOLE_IGNORED` → L5: Girintiyi de saydın: büyük dikdörtgenin tamamı parsel değildir. Girintinin alanını çıkar.
- `E_OVERLAP` → L4: Seçtiğin iki dikdörtgen bir bölgede üst üste biniyor; o bölge iki kez sayıldı. Parçalar örtüşmemeli.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Hangi dikdörtgenlerin parseli oluşturduğuna bak; her biri için kendi iki kenarını çarp.
- Yardım: full

### 073 · Çeşmeli Meydan Parkı · Azalan yardım · İki Yol Masası · kasaba

- Beceri: Havuzlu parkta çıkarma yolu ile halka biçiminde dört parçaya kesme yolunu karşılaştırma (bileşen 3c, 3d, 3e, 3f, 3g)
- Soru: Meydan parkı 18 m × 10 m; tam ortasında 6 m × 4 m çeşme havuzu var (havuzun üstünde ve altında 3'er m, sağında ve solunda 6'şar m çim kalıyor). Çim alanını iki yolla bul ve hangi yolu seçeceğini seç.
- Kasabada (`order`): Masada iki park kopyası durur: birinde çeşme bloğu bütünden kaldırılır, ötekinde çim dört şeride (üst, alt, sol, sağ) kesilir; iki sayaç aynı sayıda durur.
- Parseller: p1: 18 × 10, havuz 6 × 4
- Adımlar: Bütünden çıkar. → Dört şeride kesip topla. → Yolunu seç.
- Etkileşim (cevap anahtarı):
  - **Bütünden çıkar (m²)** · `sayi` [order]: **156** (`rect(18,10) - rect(6,4)`) · tuzak: 204 `E_HOLE_ADDED`
  - **Dört şerit (m²)** · `sayi` [cut]: **156** (`rect(18,3) + rect(18,3) + rect(6,4) + rect(6,4)`) · tuzak: 108 `E_PIECE_ONLY`
  - **Yol seçimi** · `secim` [walk] · nesne `atolye_kapisi`
    - _dünyada: Ayla seçilen atölyenin kapısına yürür; atölye kendi yöntemini parsel üstünde adım adım uygular._
    - a) İkisi de 156 verir; çıkarma 1 işlemdir, şerit yolu onu kontrol etmeye yarar. — ✔
    - b) Şerit yolu 108 verir; üst ile alt şerit yeter, çıkarmanın 156 sonucu yanlıştır. — ✘ `E_PIECE_ONLY`
    - c) İkisi de 156 verir; sonuçlar şans eseri aynıdır, üçüncü bir yol gerekir. — ✘ `E_ONE_WAY`
- Çözüm: 180 − 24 = 156; 54 + 54 + 24 + 24 = 156. Çıkarma kısa, şerit yolu kontrol.
- İpuçları: Çıkarma: bütün − çeşme. / Şeritler: üst 18 × 3, alt 18 × 3, yanlar 6 × 4. / İki yol 156.
- `E_HOLE_ADDED` → L5: Havuzu ekledin; çıkarman gerekiyordu. Çim, havuzun dışında kalan bölümdür.
- `E_ONE_WAY` → L13: İki doğru yol aynı alanı verir. Sonuçlar farklıysa birini doğru saymadan önce ikisini de kontrol et; hatalı adımı bul.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- Yardım: on_request

### 074 · İki Yolun Çeliştiği Fiş · Denetim Masası · Denetim Masası · kasaba

- Beceri: İki yol farklı sonuç verince hatalı adımı bulup doğru sonucu seçme (bileşen 3c, 3d, 3e, 3f, 3g)
- Soru: L biçimli arsa: 12 m × 9 m dikdörtgenin sağ üst köşesinden 7 m × 4 m eksik. Sarı Kask kesti, Mavi Kask çıkardı; sonuçlar farklı. Hatalı fişi bul, sonra çıkarma yolunun doğru işlemini kur.
- Kasabada (`inspect`): Masada iki sayaç farklı sayılarda durur ve kırmızı yanar; öğrenci hatalı fişe dokununca o kopyada eksik köşe geri kaldırılmak yerine üstüne bir blok daha eklenir.
- Parseller: p1: L: 12 × 9, eksik köşe 7 × 4
- Adımlar: Hatalı fiş. → Çıkarma yolunu düzelt.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Mavi Kask** `E_HOLE_ADDED` (doğru `A('p1')`)
    - Sarı Kask (80): Soldan 5 m'de kestim: 5 × 9 = 45 ve 7 × 5 = 35; 80 m².
    - Mavi Kask (136): Bütün 12 × 9 = 108, köşe 7 × 4 = 28; 108 + 28 = 136 m².
  - **Çıkarma yolunu düzelt** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **80** · yanlış kalıplar: w*h `E_BOUNDING_BOX`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
- Çözüm: Hatalı Mavi Kask: eksik köşeyi eklemiş. 108 − 28 = 80, kesme yoluyla aynı. Farklı sonuçta iki yol da kontrol edilir.
- İpuçları: İki doğru yol aynı sonucu vermeli. / Hangi fişte işlem işareti şüpheli? / 108 − 28 = 80 = 45 + 35.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Hangi dikdörtgenlerin parseli oluşturduğuna bak; her biri için kendi iki kenarını çarp.
- Yardım: on_request

### 075 · Konser Alanının İki Hesabı · Bağımsız · İki Yol Masası · kasaba

- Beceri: L parseli iki yolla yardımsız hesaplayıp yolların tutarlılığını gerekçelendirme (bileşen 3c, 3d, 3e, 3f, 3g)
- Soru: Konser alanı L biçiminde: 14 m × 11 m'lik dikdörtgenin sağ üst köşesinden 6 m × 5 m eksik. Kes ve parçaları topla. Sonra ikinci yolu işlem olarak kur ve iki sonucu karşılaştır.
- Kasabada (`cut`): Öğrenci bir kopyayı keser, ötekinden eksik köşeyi kaldırır; iki sayaç aynı sayıda durursa konser sahnesi kurulur.
- Parseller: p1: L: 14 × 11, eksik köşe 6 × 5
- Adımlar: Kes. → Parçala-topla. → İkinci yolu kur. → İkinci sonucu yaz.
- Etkileşim (cevap anahtarı):
  - **Kesim** · `kesim` [cut]
    - 14 × 6 ile 8 × 11 birlikte — ✘ `E_OVERLAP`
    - Dikey kesim (soldan 8 m) — ✔ parçalar [[8, 11], [6, 6]]
    - Dikey kesim (soldan 6 m) — ✘ `E_BAD_CUT`
  - **Parçala-topla (m²)** · `sayi` [order]: **124** (`rect(8,11) + rect(6,6)`) · tuzak: 88 `E_PIECE_ONLY`
  - **İkinci yolu kur: bütünden çıkar** · `islem` [walk] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **124** · yanlış kalıplar: w*h `E_BOUNDING_BOX`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
  - **Bütünden çıkar (m²)** · `sayi` [order]: **124** (`rect(14,11) - rect(6,5)`) · tuzak: 184 `E_HOLE_ADDED`
- Çözüm: Kesme: 88 + 36 = 124. Çıkarma: 154 − 30 = 124.
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_OVERLAP` → L4: Seçtiğin iki dikdörtgen bir bölgede üst üste biniyor; o bölge iki kez sayıldı. Parçalar örtüşmemeli.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Hangi dikdörtgenlerin parseli oluşturduğuna bak; her biri için kendi iki kenarını çarp.
- Yardım: none

### 076 · Hastane Bahçesinin U Biçimi · Transfer (Proje Masası) · İki Yol Masası · hastane

- Beceri: Hastane bağlamında U biçimli bahçeyi iki yolla hesaplayıp yolları değerlendirme (bileşen 3c, 3d, 3e, 3f, 3g)
- Soru: U biçimli hastane bahçesi: 16 m × 10 m dikdörtgenin üst kenarında, soldan 5 m sonra başlayan 6 m genişliğinde, 7 m derinliğinde taş avlu var. Kes ve parçaları topla; ikinci yolu işlem olarak kurup karşılaştır.
- Kasabada (`cut`): Proje Masası'nda bahçe maketi iki kopya açılır; öğrenci birini yatay keser, ötekinden girinti bloğunu kaldırır.
- Parseller: p1: U: 16 × 10, girinti 6 × 7 (soldan 5)
- Adımlar: Kes. → Topla. → İkinci yolu kur. → İkinci sonucu yaz.
- Etkileşim (cevap anahtarı):
  - **Kesim** · `kesim` [cut]
    - Yatay kesim (alttan 3 m) — ✔ parçalar [[16, 3], [5, 7], [5, 7]]
    - Yatay kesim (alttan 7 m) — ✘ `E_BAD_CUT`
    - Kesmeden 16 × 10 — ✘ `E_BOUNDING_BOX`
  - **Parçala-topla (m²)** · `sayi` [order]: **118** (`rect(16,3) + rect(5,7) + rect(5,7)`) · tuzak: 160 `E_BOUNDING_BOX`
  - **İkinci yolu kur: bütünden çıkar** · `islem` [walk] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **118** · yanlış kalıplar: w*h `E_BOUNDING_BOX`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
  - **Bütünden çıkar (m²)** · `sayi` [order]: **118** (`rect(16,10) - rect(6,7)`) · tuzak: 202 `E_HOLE_ADDED`
- Çözüm: Kesme: 48 + 35 + 35 = 118. Çıkarma: 160 − 42 = 118.
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Hangi dikdörtgenlerin parseli oluşturduğuna bak; her biri için kendi iki kenarını çarp.
- Yardım: none


## L14 · Kaplama Siparişi: Kaç Kutu, Kaç Rulo?

_tam seviye · bileşenler: 1c, 3a, 3c, 3d, 3e, 3f · hata kodları: E_BOUNDING_BOX, E_ESTIMATE, E_HOLE_IGNORED, E_PERIMETER, E_ROUND_DOWN, E_UNIT_LENGTH, E_UNIT_MIX_

### 077 · Festival Çiminde Rulo Hesabı · Model (Ayla gösterir) · Kaplama Deposu · kasaba

- Beceri: Alanı rulo alanına bölüp kalan parça için yukarı yuvarlayarak rulo sayısını bulma (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Festival alanı 6 m × 5 m. Çim 4 m²'lik rulolarla geliyor. Ayla: "Rulolar bölünmeden satılıyor; hiçbir köşe çıplak kalmasın." Alanı ve rulo sayısını yaz.
- Kasabada (`crate`): Ayla Kaplama Deposu'ndan 4 m²'lik çim rulolarını parsele açar; 7. rulodan sonra köşede 2 m² çıplak toprak kalır, 8. rulo açılınca parsel tamamen yeşerir.
- Parseller: p1: 6 × 5 dikdörtgen
- Adımlar: Alanı bul. → Rulo sayısını bul.
- Etkileşim (cevap anahtarı):
  - **Alan (m²)** · `alan` [order]: p1 → **30**
  - **Rulo sayısı** · `sayi` [crate]: **8** (`cdiv(A('p1'), 4)`) · tuzak: 7 `E_ROUND_DOWN`
- Çözüm: 30 m² ÷ 4 = 7 kalan 2 → 8 rulo; 7 rulo 2 m²'yi çıplak bırakır.
- İpuçları: Önce alan. / Alanı rulo alanına böl. / Kalan varsa bir rulo daha: 8.
- `E_ROUND_DOWN` → L14: 7 rulo 28 m² örter; 30 m²'lik alanda 2 m² çıplak kalır. Kalan için bir rulo daha gerekir: 8.
- Yardım: full

### 078 · Kitap Fuarı Avlusunun Taşları · Rehberli · Kaplama Deposu · kasaba

- Beceri: Kutu sayısını önce tahmin edip sonra hesaplama ve aşağı yuvarlama hatasından kaçınma (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Kitap fuarı avlusu 11 m × 7 m. Taş kutularının her biri 2 m² kaplıyor. Adım 1: kutu sayısını tahmin et. Adım 2: alanı yaz. Adım 3: kutu sayısını yaz.
- Kasabada (`flag`): Öğrenci tahmin bayrağını kutu şeridine diker; kutular kamyondan inip avluya serilir, son kutuda bayrağın aralığı yeşil ya da kırmızı yanar.
- Parseller: p1: 11 × 7 dikdörtgen
- Adımlar: Tahmin et. → Alanı yaz. → Kutu sayısını yaz.
- Etkileşim (cevap anahtarı):
  - **Tahmin** · `secim` [flag] · nesne `olcum_seridi`
    - _dünyada: Öğrenci tahmin bayrağını 3D ölçüm şeridinde bir aralığa diker; hesap bitince gerçek değer şeritte yanar._
    - a) 30–35 kutu — ✘ `E_ESTIMATE`
    - b) 35–40 kutu — ✔
    - c) 40–45 kutu — ✘ `E_ESTIMATE`
  - **Alan (m²)** · `alan` [order]: p1 → **77**
  - **Kutu** · `sayi` [crate]: **39** (`cdiv(A('p1'), 2)`) · tuzak: 38 `E_ROUND_DOWN`
- Çözüm: 77 ÷ 2 = 38 kalan 1 → 39 kutu.
- İpuçları: 11 × 7 ≈ 80; 80 ÷ 2 = 40'a yakın. / 77 m² ÷ 2. / 38 kalan 1 → 39.
- `E_ESTIMATE` → L4: Tahmin, sonucun nerede olacağını gösteren bir kontroldür. Parseli çevreleyen dikdörtgenin alanından büyük ya da çok küçük bir tahmin işe yaramaz.
- `E_ROUND_DOWN` → L14: Aşağı yuvarlarsan bir parça çıplak kalır. Kalan küçük bölge için de bir kutu (rulo) daha gerekir; yukarı yuvarla.
- Yardım: full

### 079 · Müze Avlusunun Desimetrekarelik Kutuları · Azalan yardım · Kaplama Deposu · kasaba

- Beceri: m² ile verilen alanı kutunun birimi olan dm²ye çevirip kutu sayısını bulma (bileşen 1c, 3a, 3c, 3d, 3e, 3f)
- Soru: Müze avlusu 12 m × 10 m. Mozaik kutularının her biri 50 dm² kaplıyor. Kaç kutu gerekir? Önce avlunun alanını bulup dm²'ye çevir, sonra kutu sayısını yaz.
- Kasabada (`crate`): Öğrenci m² kartını Birim Merdiveni'nden dm²'ye indirir, sonra kutuları avluya taşır; birim çevrilmezse avluya yalnız birkaç kutu iner.
- Parseller: p1: 12 × 10 dikdörtgen
- Adımlar: Alanı dm² olarak bul. → Kutu sayısını yaz.
- Etkileşim (cevap anahtarı):
  - **Avlunun alanı (dm²)** · `sayi` [ladder]: **12000** (`conv(rect(12,10),'m2','dm2')`) · tuzak: 1200 `E_UNIT_LENGTH`
  - **Kutu** · `sayi` [crate]: **240** (`cdiv(conv(A('p1'),'m2','dm2'), 50)`) · tuzak: 3 `E_UNIT_MIX`; 24 `E_UNIT_LENGTH`
- Çözüm: 120 m² = 12000 dm²; 12000 ÷ 50 = 240 kutu.
- İpuçları: Alan ile kutu aynı birimde olmalı. / 1 m² = 100 dm². / 12000 ÷ 50 = 240.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 10 dm, 1 m² = 10 × 10 = 100 dm².
- `E_UNIT_MIX` → L8: Farklı birimlerdeki alanlar doğrudan toplanmaz ya da karşılaştırılmaz. Önce hepsini aynı alan birimine çevir.
- Yardım: on_request

### 080 · Sahne Zemininde Eksik Boya · Denetim Masası · Denetim Masası · kasaba

- Beceri: Kutu sayısını aşağı yuvarlayan hatalı çözümü bulma (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: L biçimli sahne zemini: 10 m × 6 m dikdörtgenin bir köşesinden 4 m × 2 m eksik. Bir kutu boya 5 m² boyuyor. Sarı Kask ile Mavi Kask’tan biri kutu sayısında yanıldı. Hatalı fişi bul, kamyonu yükle.
- Kasabada (`inspect`): Hatalı fiş seçilince 10 kutu boya sahneye sürülür; sahnenin bir köşesinde 2 m² boyasız kalır ve kırmızı yanıp söner.
- Parseller: p1: L: 10 × 6, eksik köşe 4 × 2
- Adımlar: Hatalı fiş. → Yüklenecek kutu.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Sarı Kask** `E_ROUND_DOWN` (doğru `cdiv(A('p1'), 5)`)
    - Sarı Kask (10): 60 − 8 = 52 m²; 52 ÷ 5 = 10 kalan 2; 10 kutu.
    - Mavi Kask (11): 52 m²; 52 ÷ 5 = 10 kalan 2; kalan için bir kutu daha, 11 kutu.
  - **Yüklenecek kutu** · `sayi` [crate]: **11** (`cdiv(A('p1'), 5)`) · tuzak: 10 `E_ROUND_DOWN`; 12 `E_BOUNDING_BOX`
- Çözüm: Alan 60 − 8 = 52 m². 52 ÷ 5 = 10 kalan 2 → 11 kutu.
- İpuçları: 10 kutu kaç m² boyar? / 52 − 50 = 2 m² kalır. / Kalan için 11. kutu.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_ROUND_DOWN` → L14: Aşağı yuvarlarsan bir parça çıplak kalır. Kalan küçük bölge için de bir kutu (rulo) daha gerekir; yukarı yuvarla.
- Yardım: on_request

### 081 · Çeşme Meydanının Taş Plakaları · Bağımsız · Kaplama Deposu · kasaba

- Beceri: Havuzlu meydanda kaplanacak alanı ve paket sayısını yardımsız bulma (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Çeşme meydanı 15 m × 12 m; ortasında 5 m × 4 m çeşme havuzu var, havuzun üstü taş olmayacak. Taş plaka paketleri 6 m² kaplıyor. Tahmin et, alanı ve paket sayısını yaz. Son açılan paket kaç m²'yi kaplar?
- Kasabada (`crate`): Öğrenci tahmin bayrağını diker, paketleri meydana taşır; doğru sayıda paket açılınca meydan taşla dolar, çeşme fışkırır.
- Parseller: p1: 15 × 12, havuz 5 × 4
- Adımlar: Tahmin. → Alan. → Paket. → Son paketin kapladığı alan.
- Etkileşim (cevap anahtarı):
  - **Tahmin** · `secim` [flag] · nesne `olcum_seridi`
    - _dünyada: Öğrenci tahmin bayrağını 3D ölçüm şeridinde bir aralığa diker; hesap bitince gerçek değer şeritte yanar._
    - a) 25–30 paket — ✔
    - b) 30–35 paket — ✘ `E_HOLE_IGNORED`
    - c) 20–25 paket — ✘ `E_ESTIMATE`
  - **Alan (m²)** · `alan` [order]: p1 → **160** · tuzak: 180 `E_HOLE_IGNORED`
  - **Paket** · `sayi` [crate]: **27** (`cdiv(A('p1'), 6)`) · tuzak: 26 `E_ROUND_DOWN`; 30 `E_HOLE_IGNORED`
  - **Son paketin kapladığı alan (m²)** · `sayi` [load] _(gerekçe)_: **4** (`A('p1') - (cdiv(A('p1'), 6) - 1) * 6`)
- Çözüm: 180 − 20 = 160 m²; 160 ÷ 6 = 26 kalan 4 → 27 paket.
- `E_ESTIMATE` → L4: Tahmin, sonucun nerede olacağını gösteren bir kontroldür. Parseli çevreleyen dikdörtgenin alanından büyük ya da çok küçük bir tahmin işe yaramaz.
- `E_HOLE_IGNORED` → L5: Havuzun üstü çim olmaz. Bütün alandan havuzun (ya da çim olmayan bölümün) alanını çıkar.
- `E_ROUND_DOWN` → L14: Aşağı yuvarlarsan bir parça çıplak kalır. Kalan küçük bölge için de bir kutu (rulo) daha gerekir; yukarı yuvarla.
- Yardım: none

### 082 · Stadyumun Çim Ruloları · Transfer (Proje Masası) · Kaplama Deposu · stadyum

- Beceri: Stadyum bağlamında büyük bir alanın rulo sayısını hesaplayıp yukarı yuvarlamayı gerekçelendirme (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Bir stadyumun oyun alanı 105 m × 68 m. Çim 9 m²'lik rulolarla seriliyor. Alanı ve gereken rulo sayısını yaz. Son açılan rulo kaç m²'yi örter?
- Kasabada (`crate`): Proje Masası'nda stadyum maketi açılır; öğrenci rulo sayısını yazınca rulolar sahaya serilir, eksik sayıda bir kale önü çıplak kalır.
- Parseller: p1: 105 × 68 dikdörtgen
- Adımlar: Alan. → Rulo. → Son rulonun örttüğü alan.
- Etkileşim (cevap anahtarı):
  - **Alan (m²)** · `alan` [order]: p1 → **7140** · tuzak: 346 `E_PERIMETER`
  - **Rulo** · `sayi` [crate]: **794** (`cdiv(A('p1'), 9)`) · tuzak: 793 `E_ROUND_DOWN`
  - **Son rulonun örttüğü alan (m²)** · `sayi` [load] _(gerekçe)_: **3** (`A('p1') - (cdiv(A('p1'), 9) - 1) * 9`)
- Çözüm: 105 × 68 = 7140 m²; 7140 ÷ 9 = 793 kalan 3 → 794 rulo.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_ROUND_DOWN` → L14: Aşağı yuvarlarsan bir parça çıplak kalır. Kalan küçük bölge için de bir kutu (rulo) daha gerekir; yukarı yuvarla.
- Yardım: none


## L15 · Yöntem Atlası: Stratejiyi Taşı

_tam seviye · bileşenler: 3e, 3g, 3ç, 3ğ · hata kodları: E_BOUNDING_BOX, E_HOLE_ADDED, E_INVERSE, E_SETUP, E_STRATEGY_SCOPE_

### 083 · Yöntem Atlasının İlk Sayfaları · Model (Ayla gösterir) · Yöntem Atlası · kasaba

- Beceri: Öğrenilen stratejileri (parçala/çıkar, kaydır, ikiz) parsel türlerine göre sınıflayıp bir parsele uygulama (bileşen 3e, 3g, 3ğ)
- Soru: Ayla yöntemleri topluyor: "Dikdörtgenlere ayrılan parsel: parçala ya da çıkar. Paralelkenar: kaydır. Üçgen: ikizini ekle, yarısını al." Kartları sayfalara yerleştir; 9 m × 7 m dikdörtgenden 3 m × 4 m köşesi eksik L’nin alanını yaz.
- Kasabada (`place`): Ayla Yöntem Atlası'nın sayfalarını açar; öğrenci parsel kartlarını sürükleyip uygun sayfaya koyar, sayfa kartı kabul edince parsel kasabada parlar.
- Parseller: p1: L: 9 × 7, eksik köşe 3 × 4
- Adımlar: Kartları sayfalara yerleştir. → L parseli bütünden çıkararak hesapla.
- Etkileşim (cevap anahtarı):
  - **Atlas sayfaları** · `siniflama` [place]: L biçimli parsel → Parçala / bütünden çıkar; Havuzlu park → Parçala / bütünden çıkar; Eğik kanal parseli → Kaydır; Üçgen bayrak parseli → İkizini ekle, yarısını al; U biçimli meydan → Parçala / bütünden çıkar
  - **L parsel (m²)** · `sayi` [order]: **51** (`rect(9,7) - rect(3,4)`) · tuzak: 75 `E_HOLE_ADDED`
- Çözüm: L, U ve havuzlu parsel dikdörtgen parçalarla; paralelkenar kaydırarak; üçgen ikiziyle. L parsel: 63 − 12 = 51 m².
- İpuçları: Parsel dikdörtgenlere bölünebiliyor mu? / Eğikse kaydır, üçgense ikiz. / 63 − 12 = 51.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_STRATEGY_SCOPE` → L15: Dikdörtgendeki gibi yalnız tabana böldün. Üçgende alan taban × yüksekliğin yarısıdır; önce iki katını düşün.
- Yardım: full

### 084 · Üçgende Ters Problem · Rehberli · Yöntem Atlası · kasaba

- Beceri: Dikdörtgende öğrenilen eksik kenar stratejisini üçgene uyarlayarak yüksekliği bulma (bileşen 3e, 3g, 3ğ)
- Soru: Üçgen çiçekliğin alanı 36 m², tabanı 9 m. Yüksekliği kaç m? Dikdörtgende "alanı kenara böl" stratejisini kullanmıştın. Üçgende önce ikizini ekle. Adım 1: üçgen ile ikizinin oluşturduğu paralelkenarın alanını yaz. Adım 2: yüksekliği bul. Adım 3: alanı kontrol et.
- Kasabada (`resize`): Öğrenci üçgenin tepe kazığını yukarı sürükler; ikiz üçgen hayaleti de onunla büyür ve sayaç 36'ya ulaşınca kazık kilitlenir.
- Parseller: p1: üçgen taban 9, yükseklik 8
- Adımlar: Paralelkenarın alanını yaz. → Yüksekliği bul. → Kontrol et.
- Etkileşim (cevap anahtarı):
  - **Paralelkenarın alanı (m²)** · `sayi` [order]: **72** (`2 * 36`) · tuzak: 18 `E_INVERSE`
  - **Yükseklik (m)** · `sayi` [resize]: **8** (`2 * 36 // 9`) · tuzak: 4 `E_STRATEGY_SCOPE`; 18 `E_INVERSE`
  - **Kontrol (m²)** · `alan` [order]: p1 → **36**
- Çözüm: Üçgen, ikiziyle 72 m²'lik paralelkenar olur: 72 ÷ 9 = 8 m. Kontrol: 9 × 8 ÷ 2 = 36.
- İpuçları: Üçgen ile paralelkenarın ilişkisini hatırla. / İkizli şekil 2 × 36 = 72 m². / 72 ÷ 9 = 8.
- `E_INVERSE` → L3: Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.
- `E_STRATEGY_SCOPE` → L15: Dikdörtgendeki gibi yalnız tabana böldün. Üçgende alan taban × yüksekliğin yarısıdır; önce iki katını düşün.
- Yardım: full

### 085 · Meydan Kahvesinin U Planı · Azalan yardım · Yöntem Atlası · kasaba

- Beceri: Parçala-topla stratejisini yeni bir U parsele taşıyıp yolunu kendi sözleriyle anlatma (bileşen 3e, 3g, 3ç, 3ğ)
- Soru: Meydan kahvesinin planı U biçiminde: 12 m × 8 m'lik dikdörtgenin üst kenarında, soldan 3 m sonra başlayan 5 m genişliğinde, 4 m derinliğinde bir girinti var. Alanı yaz ve L parselde öğrendiğin stratejiyi bu parsele taşıyan adımları sırala.
- Kasabada (`record`): Öğrenci atlastaki 'parçala-topla' sayfasını U parselin üstüne sürükler; kesim çizgileri belirir ve Mimar Defteri'nde sesli not düğmesi yanar.
- Parseller: p1: U: 12 × 8, girinti 5 × 4 (soldan 3)
- Adımlar: Alanı yaz. → Stratejiyi nasıl taşıdığını anlat.
- Etkileşim (cevap anahtarı):
  - **Alan (m²)** · `sayi` [order]: **76** (`rect(3,8) + rect(5,4) + rect(4,8)`) · tuzak: 96 `E_BOUNDING_BOX`; 116 `E_HOLE_ADDED`
  - **Yöntemini sırala** · `yazma` [record]: Çözüm yolunu sırayla diz. _(örnek: L parselde bir kesim yapıp iki dikdörtgeni toplamıştım. U parselde iki kesim gerekti: 3 × 8, 5 × 4 ve 4 × 8. 24 + 20 + 32 = 76. Bütünden çıkararak kontrol ettim: 96 − 20 = 76.)_
- Çözüm: 3 × 8 + 5 × 4 + 4 × 8 = 24 + 20 + 32 = 76 m²; 96 − 20 = 76.
- Rubrik: Taşıdığı stratejiyi adlandırır. · U parsel için yaptığı değişikliği (iki kesim) söyler. · Alanı doğru hesaplar. · Bir kontrol yolu verir.
- İpuçları: L'de bir kesim, U'da kaç kesim? / Girintinin iki kenarından kes. / 24 + 20 + 32 = 76.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- Yardım: on_request

### 086 · Dikdörtgen Kuralını Taşıyan Fiş · Denetim Masası · Denetim Masası · kasaba

- Beceri: Dikdörtgen stratejisini koşulunu kontrol etmeden paralelkenara taşıyan hatalı çözümü bulma (bileşen 3e, 3g, 3ğ)
- Soru: Eğik otopark paralelkenar: taban 14 m, eğik kenar 15 m, yükseklik 9 m. Sarı Kask ile Mavi Kask atlastan strateji taşıyıp alanı hesapladı; biri hatalı. Hatalı fişi bul, sonra düzelt: doğru işlemi parselin ölçüleriyle kur.
- Kasabada (`inspect`): Hatalı fiş seçilince atlastaki 'kenar × kenar' sayfası eğik otoparka yapıştırılır; sayfa parselin kenarından taşar ve kırmızı yanar.
- Parseller: p1: paralelkenar taban 14, yükseklik 9, eğik kenar 15
- Adımlar: Hatalı fiş. → Fişi düzelt: doğru işlemi kur.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Sarı Kask** `E_STRATEGY_SCOPE` (doğru `A('p1')`)
    - Sarı Kask (210): Dikdörtgende kenar × kenar yapıyorduk: 14 × 15 = 210 m².
    - Mavi Kask (126): Kaydır sayfasını kullandım: 14 × 9 = 126 m².
  - **Fişi düzelt: doğru işlemi kur** · `islem` [stamp]: öğrenci işlemi parsel ölçüleri ile kurar → **126** · yanlış kalıplar: b*s `E_STRATEGY_SCOPE`; * `E_SETUP`
- Çözüm: Hatalı Sarı Kask: kenar × kenar kuralı dikdörtgenin koşuluna (dik köşe) bağlıdır. Paralelkenarda 14 × 9 = 126 m².
- İpuçları: Kural hangi şekilde öğrenildi? / Paralelkenarın köşesi dik mi? / Kaydır: 14 × 9 = 126.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Kaydırınca oluşan dikdörtgenin iki kenarına bak: taban ve tabana dik yükseklik.
- `E_STRATEGY_SCOPE` → L15: Bu strateji o probleme uymuyor. Bir stratejiyi taşımadan önce koşullarını kontrol et: parçalar dikdörtgen mi, yükseklik tabana dik mi?
- Yardım: on_request

### 087 · Eksik Köşenin Derinliği · Bağımsız · Yöntem Atlası · kasaba

- Beceri: Ters problem ve bütünden çıkar stratejilerini birleştirerek L parselde eksik ölçüyü bulma (bileşen 3e, 3g, 3ğ)
- Soru: Pastanenin köşe arsası L biçiminde ve alanı 70 m². Arsayı çevreleyen dikdörtgen 10 m × 9 m; eksik köşenin genişliği 4 m. Eksik köşenin derinliği kaç m? Önce eksik köşenin alanını, sonra derinliğini bul; en son arsanın alanını kontrol et.
- Kasabada (`resize`): Öğrenci eksik köşenin kazığını aşağı sürükler; her adımda köşe 4 kare büyür, sayaç 70'e inince kazık kilitlenir.
- Parseller: p1: L: 10 × 9, eksik köşe 4 × 5
- Adımlar: Eksik köşenin alanı. → Derinlik. → Kontrol.
- Etkileşim (cevap anahtarı):
  - **Eksik köşenin alanı (m²)** · `sayi` [fly] _(gerekçe)_: **20** (`rect(10,9) - 70`)
  - **Derinlik (m)** · `sayi` [resize]: **5** (`(rect(10,9) - 70) // 4`) · tuzak: 7 `E_STRATEGY_SCOPE`; 17 `E_INVERSE`
  - **Kontrol (m²)** · `alan` [order]: p1 → **70**
- Çözüm: Eksik köşe 90 − 70 = 20 m²; 20 ÷ 4 = 5 m. Kontrol: 90 − 4 × 5 = 70.
- `E_INVERSE` → L3: Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.
- `E_STRATEGY_SCOPE` → L15: Alanı parselin genişliğine böldün. L parsel dikdörtgen olmadığı için bu, köşenin derinliğini vermez; önce eksik köşenin alanını bul.
- Yardım: none

### 088 · Kamp Alanının Çadır Zemini · Transfer (Proje Masası) · Yöntem Atlası · kamp alanı

- Beceri: Kamp bağlamında uygun stratejiyi seçip yeni bir L zemine uygulama ve gerekçesini yazma (bileşen 3e, 3g, 3ç, 3ğ)
- Soru: L biçimli çadır zemini: 20 m × 15 m dikdörtgenin bir köşesindeki 8 m × 6 m göl kıyısı boş kalacak. Uygun yöntemi ölçülerle işlem olarak kur, alanı yaz ve çözüm adımlarını sırala.
- Kasabada (`record`): Proje Masası'nda kamp alanı maketi açılır; öğrenci atlastan bir sayfa seçip maketin üstüne koyar, sonra sesli notunu kaydeder.
- Parseller: p1: L: 20 × 15, eksik köşe 8 × 6
- Adımlar: Stratejini işlem olarak kur. → Alanı yaz. → Gerekçeni yaz.
- Etkileşim (cevap anahtarı):
  - **Stratejini işlem olarak kur** · `islem` [walk]: öğrenci işlemi parsel ölçüleri ile kurar → **252** · yanlış kalıplar: w*h `E_BOUNDING_BOX`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
  - **Alan (m²)** · `sayi` [order]: **252** (`rect(20,15) - rect(8,6)`) · tuzak: 150 `E_STRATEGY_SCOPE`
  - **Yöntemini sırala** · `yazma` [record] _(gerekçe)_: Çözüm yolunu sırayla diz. _(örnek: Zemin dikdörtgenden dikdörtgen bir köşe çıkınca oluşmuş; bu yüzden bütünden çıkarırım: 300 − 48 = 252. Zemin üçgen ya da eğik olmadığı için yarıya bölmek ve kaydırmak uymaz.)_
- Çözüm: 300 − 48 = 252 m².
- Rubrik: Stratejiyi adlandırır. · Zeminin hangi özelliğinin stratejiye uyduğunu söyler. · En az bir uymayan stratejiyi nedeniyle eler. · 252 m² sonucunu yazar.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Hangi dikdörtgenlerin parseli oluşturduğuna bak; her biri için kendi iki kenarını çarp.
- `E_STRATEGY_SCOPE` → L15: Yarısını aldın. Yarım alma üçgende işler; bu zemin dikdörtgenden bir köşe çıkınca oluşuyor.
- Yardım: none


## L16 · Genelleme Kulesi: Her Zaman mı, Bazen mi?

_tam seviye · bileşenler: 2c, 3h, 3ğ · hata kodları: E_NO_HALF, E_ONE_EXAMPLE_

### 089 · Bir Kenarı İkiye Katlamak · Model (Ayla gösterir) · Genelleme Kulesi · kasaba

- Beceri: Bir kenar iki katına çıkınca alanın iki katına çıktığı genellemesini örneklerle değerlendirme (bileşen 3h, 3ğ)
- Soru: Genelleme Kulesi'nde ilk kart: "Dikdörtgenin yalnız bir kenarı 2 katına çıkarsa alanı da 2 katına çıkar." Ayla: "3 m × 5 m'lik parselin 3 m'lik kenarını 6 m'ye sürükle." Kenarı uzat, yeni alanı yaz, sonra kartı kulede doğru rafa koy.
- Kasabada (`lamp`): Ayla parselin bir kenarını iki katına sürükler; yeni kareler eskilerin tam bir kopyası olarak yanına dizilir. Kule lambası 'her zaman' rafında yanar.
- Parseller: p1: 3 × 5 dikdörtgen
- Adımlar: Kenarı 6 m olana kadar sürükle. → Yeni alanı yaz. → Kartı rafa koy.
- Etkileşim (cevap anahtarı):
  - **3 m'lik kenarı 2 katına uzat** · `uzat` [resize]: p1 kenarı sürüklenir → w = 6, h = 5
  - **Yeni alan (m²)** · `sayi` [order]: **30** (`rect(6,5)`) · tuzak: 15 `E_ONE_EXAMPLE`
  - **Kule rafı** · `genelleme` [lamp]: “Dikdörtgenin yalnız bir kenarı 2 katına çıkarsa alanı da 2 katına çıkar.” → **her zaman**
- Çözüm: 15 m² → 30 m². Bir kenar 2 kat olunca her sıradaki kare sayısı (ya da sıra sayısı) 2 kat olur; alan her zaman 2 kat.
- İpuçları: Yeni parselde eski parselin kaç kopyası var? / 6 × 5 = 2 × (3 × 5). / Her dikdörtgende aynı: her zaman.
- `E_ONE_EXAMPLE` → L16: Bu, eski parselin alanı. Kenar uzayınca yanına yeni kareler eklendi; yeni parselin iki kenarını çarp.
- Yardım: full

### 090 · İki Kenarı Birden Katlamak · Rehberli · Genelleme Kulesi · kasaba

- Beceri: İki kenar birden iki katına çıkınca alanın dört katına çıktığını görüp yanlış genellemeyi çürütme (bileşen 3h, 3ğ)
- Soru: Kulede kart: "Dikdörtgenin iki kenarı da 2 katına çıkarsa alanı da 2 katına çıkar." 2 m × 3 m parselin iki kenarını iki katına çıkar, yeni alanı yaz; kartı rafa koy ve nedenini seç.
- Kasabada (`lamp`): Öğrenci iki kenarı birden iki katına sürükler; eski parselin dört kopyası belirir. Kart 'her zaman' rafına konursa lamba söner.
- Parseller: p1: 2 × 3 dikdörtgen
- Adımlar: İki kenarı da uzat. → Yeni alanı yaz. → Kartı rafa koy. → Nedenini seç.
- Etkileşim (cevap anahtarı):
  - **İki kenarı da 2 katına uzat** · `uzat` [resize]: p1 kenarı sürüklenir → w = 4, h = 6
  - **Yeni alan (m²)** · `sayi` [order]: **24** (`rect(4,6)`) · tuzak: 12 `E_ONE_EXAMPLE`
  - **Kule rafı** · `genelleme` [lamp]: “Dikdörtgenin iki kenarı da 2 katına çıkarsa alanı da 2 katına çıkar.” → **hicbir zaman**
  - **Neden?** · `secim` [lamp] · nesne `kule_lambasi`
    - _dünyada: Seçilen gerekçe kulede lambayı yakar; kule örnek parselleri ona göre yeniden kurar._
    - a) İki kenar 2 kat olunca eski parselin 4 kopyası sığar; alan 4 katına çıkar. — ✔
    - b) İlk kartta 2 kat oluyordu; bu da kenar büyütme, o yüzden yine 2 kat. — ✘ `E_ONE_EXAMPLE`
    - c) Bazen 2 kat, bazen 4 kat olur; hangisi olacağı parselin başlangıçtaki boyutuna bağlıdır. — ✘ `E_ONE_EXAMPLE`
- Çözüm: 6 m² → 24 m² = 4 × 6. İki kenar 2 kat olunca alan her zaman 4 kat olur; kart 'hiçbir zaman' doğru değildir.
- İpuçları: Yeni parsele eskisinden kaç tane sığar? / 4 × 6 = 24 = 4 × (2 × 3). / Kart her dikdörtgende yanlış.
- `E_ONE_EXAMPLE` → L16: Bir-iki örnekte doğru çıkması genellemeyi kanıtlamaz. Farklı örnekler dene; tek bir karşı örnek 'her zaman' iddiasını çürütür.
- Yardım: full

### 091 · Bir Metre Uzatma Kartı · Azalan yardım · Genelleme Kulesi · kasaba

- Beceri: Bazen doğru olan bir genellemeyi karşı örnekler seçerek sınama (bileşen 3h, 3ğ)
- Soru: Kulede kart: "Dikdörtgenin bir kenarı 1 m uzatılırsa alanı 1 m² artar." Parseller (uzatılan × öbür kenar): 4 × 1, 3 × 4, 6 × 1, 2 × 5. Karşı örnekleri seç, kartı rafa koy, gerekçeni seç.
- Kasabada (`lamp`): Öğrenci örnek parsellere dokunur; her birinde bir kenar 1 m uzar ve eklenen şerit yanar. Şerit 1 kareden uzunsa lamba kırmızı yanar.
- Adımlar: Karşı örnekleri seç. → Kartı rafa koy. → Gerekçeni seç.
- Etkileşim (cevap anahtarı):
  - **Karşı örnekler ve raf** · `genelleme` [lamp]: “Dikdörtgenin bir kenarı 1 m uzatılırsa alanı 1 m² artar.” → **bazen** · karşı örnek [[4, 1], [3, 4], [6, 1], [2, 5]] → [[3, 4], [2, 5]]
  - **Gerekçe** · `secim` [lamp] · nesne `kule_lambasi`
    - _dünyada: Seçilen gerekçe kulede lambayı yakar; kule örnek parselleri ona göre yeniden kurar._
    - a) 4 × 1 ve 6 × 1'de artış 1 m² çıktı; demek ki kart her parselde doğrudur. — ✘ `E_ONE_EXAMPLE`
    - b) Eklenen şerit öbür kenar kadar kare taşır; öbür kenar 4 ise artış 4 m² olur. — ✔
    - c) Eklenen şerit alanı hep 2 katına çıkarır; bu yüzden kart hiçbir parselde tutmaz. — ✘ `E_ONE_EXAMPLE`
- Çözüm: Artış öbür kenar kadardır: 4 × 1 ve 6 × 1'de 1 m², 3 × 4'te 4 m², 2 × 5'te 5 m². Kart bazen doğrudur.
- İpuçları: Eklenen şeritte kaç kare var? / Şerit, öbür kenar uzunluğundadır. / 3 × 4 → 4 × 4: 4 m² artar.
- `E_ONE_EXAMPLE` → L16: Bir-iki örnekte doğru çıkması genellemeyi kanıtlamaz. Farklı örnekler dene; tek bir karşı örnek 'her zaman' iddiasını çürütür.
- Yardım: on_request

### 092 · Paralelkenarda Kenar Çarpımı Kartı · Denetim Masası · Denetim Masası · kasaba

- Beceri: Dikdörtgen örneklerinden paralelkenara aşırı genelleme yapan hatalı çözümü bulma (bileşen 2c, 3h, 3ğ)
- Soru: Kart: "Paralelkenarın alanı iki komşu kenarının çarpımıdır." Sarı Kask iki dikdörtgende doğru buldu; 8 m taban, 10 m eğik kenar, 6 m yükseklikli parsele 80 yazdı. Mavi Kask 48 yazdı. Hatalı fişi bul, kartı rafa koy.
- Kasabada (`inspect`): Hatalı fiş seçilince kart 'her zaman' rafına konur; kule bir eğik parselin üstüne ışık tutar ve 80 karelik ışık parselden taşar.
- Parseller: p1: paralelkenar taban 8, yükseklik 6, eğik kenar 10
- Adımlar: Fişleri karşılaştır. → Hatalı fişi seç. → Kartı rafa koy.
- Etkileşim (cevap anahtarı):
  - **Hatalı fiş** · `tanilama` [inspect]: hatalı **Sarı Kask** `E_ONE_EXAMPLE` (doğru `A('p1')`)
    - Sarı Kask (80): İki dikdörtgende kenar × kenar tuttu; bu parselde de 8 × 10 = 80 m².
    - Mavi Kask (48): Kaydırdım; yükseklik 6: 8 × 6 = 48 m².
  - **Kule rafı** · `genelleme` [lamp]: “Bir paralelkenarın alanı, iki komşu kenarının uzunluklarının çarpımıdır.” → **bazen**
- Çözüm: Hatalı Sarı Kask: iki dikdörtgen örneği yetmez. Eğik paralelkenarda 8 × 6 = 48 ≠ 80. Kart yalnız dikdörtgen olan paralelkenarlarda doğrudur: bazen.
- İpuçları: Sarı Kask kaç örnek denedi, hangi tür? / Eğik parselde yükseklik eğik kenara eşit mi? / 48 ≠ 80 → kart bazen doğru.
- `E_ONE_EXAMPLE` → L16: Bir-iki örnekte doğru çıkması genellemeyi kanıtlamaz. Farklı örnekler dene; tek bir karşı örnek 'her zaman' iddiasını çürütür.
- Yardım: on_request

### 093 · Üçgende İki Kenar Kartı · Bağımsız · Genelleme Kulesi · kasaba

- Beceri: Bir genellemenin hangi örneklerde doğru olduğunu yardımsız seçip geçerliliğini değerlendirme (bileşen 2c, 3h, 3ğ)
- Soru: Kart: "Bir üçgenin alanı, iki kenarının uzunluklarının çarpımının yarısıdır." Örnek üçgenler (taban, yükseklik, öbür kenar): 12, 5, 5 · 6, 4, 5 · 8, 6, 6 · 8, 3, 5. Kartın tuttuğu örnekleri seç, kartı rafa koy ve gerekçeni seç.
- Kasabada (`lamp`): Öğrenci dört üçgen kartına dokunur; kule her üçgenin ikizini ekleyip yarısını alır ve kartın sonucuyla karşılaştırır, tutanlarda yeşil yanar.
- Adımlar: Kartın tuttuğu örnekleri seç. → Kartı rafa koy. → Gerekçeni seç.
- Etkileşim (cevap anahtarı):
  - **Tutan örnekler ve raf** · `genelleme` [lamp]: “Bir üçgenin alanı, iki kenarının uzunluklarının çarpımının yarısıdır.” → **bazen** · destek [[12, 5, 5], [6, 4, 5], [8, 6, 6], [8, 3, 5]] → [[12, 5, 5], [8, 6, 6]]
  - **Gerekçe** · `secim` [lamp] _(gerekçe)_ · nesne `kule_lambasi`
    - _dünyada: Seçilen gerekçe kulede lambayı yakar; kule örnek parselleri ona göre yeniden kurar._
    - a) İlk örnekte tuttuğu için kart her üçgende doğrudur. — ✘ `E_ONE_EXAMPLE`
    - b) Dik üçgende öbür kenar yüksekliktir; 6, 4, 5'te ise 12 ≠ 15 olur. — ✔
    - c) Kart hiçbir üçgende tutmaz; üçgenin alanı hep taban × yüksekliktir. — ✘ `E_NO_HALF`
- Çözüm: 12, 5, 5 ve 8, 6, 6 dik üçgenlerde öbür kenar yüksekliktir; kart tutar. 6, 4, 5'te 12 ≠ 15; 8, 3, 5'te 12 ≠ 20. Kart bazen doğru.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_ONE_EXAMPLE` → L16: Bir-iki örnekte doğru çıkması genellemeyi kanıtlamaz. Farklı örnekler dene; tek bir karşı örnek 'her zaman' iddiasını çürütür.
- Yardım: none

### 094 · Alan Kenarlardan Büyük mü? · Transfer (Proje Masası) · Genelleme Kulesi · matematik

- Beceri: Matematik bağlamında bir alan genellemesini kareli kâğıtta karşı örneklerle değerlendirme (bileşen 3h, 3ğ)
- Soru: Arkadaşın diyor ki: "Dikdörtgenin alanının sayı değeri, iki kenarın toplamından her zaman büyüktür." 1 × 7, 3 × 3, 2 × 2, 5 × 4 dikdörtgenlerini dene. Karşı örnekleri seç, genellemeyi değerlendir, gerekçeni seç.
- Kasabada (`lamp`): Proje Masası'nda kareli kâğıt maketi açılır; öğrenci dikdörtgenleri çizer, alan ve kenar toplamı yan yana yazılır, büyük olanın lambası yanar.
- Adımlar: Karşı örnekleri seç. → Genellemeyi değerlendir. → Gerekçeni seç.
- Etkileşim (cevap anahtarı):
  - **Karşı örnekler** · `genelleme` [lamp]: “Bir dikdörtgenin alanının sayı değeri, iki kenar uzunluğunun sayı değerlerinin toplamından büyüktür.” → **bazen** · karşı örnek [[1, 7], [3, 3], [2, 2], [5, 4]] → [[1, 7], [2, 2]]
  - **Gerekçe** · `secim` [lamp] _(gerekçe)_ · nesne `kule_lambasi`
    - _dünyada: Seçilen gerekçe kulede lambayı yakar; kule örnek parselleri ona göre yeniden kurar._
    - a) 5 × 4'te 20 > 9 çıktı; büyük bir örnek genellemeyi kanıtlar. — ✘ `E_ONE_EXAMPLE`
    - b) Alan her dikdörtgende kenar toplamından küçüktür; kart hiçbir örnekte tutmaz. — ✘ `E_ONE_EXAMPLE`
    - c) 1 × 7'de 7 < 8, 2 × 2'de 4 = 4; tek karşı örnek 'her zaman'ı çürütür. — ✔
- Çözüm: 1 × 7: 7 < 8; 2 × 2: 4 = 4 → karşı örnek. 3 × 3: 9 > 6; 5 × 4: 20 > 9. Genelleme bazen doğru.
- `E_ONE_EXAMPLE` → L16: Bir-iki örnekte doğru çıkması genellemeyi kanıtlamaz. Farklı örnekler dene; tek bir karşı örnek 'her zaman' iddiasını çürütür.
- Yardım: none


## L17 · VAKA 3 — Kasaba Festivali Meydanı

_vaka · bileşenler: 1c, 2b, 3a, 3b, 3c, 3d, 3e, 3f, 3g, 3h, 3ç, 3ğ · hata kodları: E_BAD_CUT, E_BOUNDING_BOX, E_ESTIMATE, E_EXTRA_DATA, E_HOLE_ADDED, E_HOLE_IGNORED, E_NO_HALF, E_ONE_EXAMPLE, E_OVERLAP, E_PERIMETER, E_PIECE_ONLY, E_ROUND_DOWN, E_SETUP, E_SLANT_SIDE, E_UNIT_LENGTH, E_UNIT_MIX_

### 095 · Festival Sahnesinin Zemini · Vaka · İki Yol Masası · kasaba

- Beceri: L sahneyi tahmin, kesim ve ikinci yolla kontrol ederek hesaplama (bileşen 3c, 3d, 3e, 3f, 3g)
- Soru: Festival günü, sabah: sahne L biçiminde; 16 m × 12 m'lik dikdörtgenin sağ üst köşesinden 6 m × 7 m eksik. Tahmin et, kes ve topla. Sonra ikinci yolu işlem olarak kur ve sonucu yaz.
- Kasabada (`cut`): Festival sabahı: öğrenci bayrağını diker, sahneyi keser, ikinci kopyadan köşeyi kaldırır; iki sayaç aynı sayıda durunca sahne ışıkları yanar.
- Parseller: p1: L: 16 × 12, eksik köşe 6 × 7
- Adımlar: Tahmin et. → Kes. → Parçaları topla. → İkinci yolu kur. → İkinci sonucu yaz.
- Etkileşim (cevap anahtarı):
  - **Tahmin** · `secim` [flag] · nesne `olcum_seridi`
    - _dünyada: Öğrenci tahmin bayrağını 3D ölçüm şeridinde bir aralığa diker; hesap bitince gerçek değer şeritte yanar._
    - a) 160–180 m² — ✘ `E_ESTIMATE`
    - b) 140–160 m² — ✔
    - c) 180–200 m² — ✘ `E_BOUNDING_BOX`
  - **Kesim** · `kesim` [cut]
    - Dikey kesim (soldan 10 m) — ✔ parçalar [[10, 12], [6, 5]]
    - 16 × 5 ile 10 × 12 birlikte — ✘ `E_OVERLAP`
    - Dikey kesim (soldan 6 m) — ✘ `E_BAD_CUT`
  - **Parçala-topla (m²)** · `sayi` [order]: **150** (`rect(10,12) + rect(6,5)`) · tuzak: 120 `E_PIECE_ONLY`
  - **İkinci yolu kur: bütünden çıkar** · `islem` [walk] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **150** · yanlış kalıplar: w*h `E_BOUNDING_BOX`; w*h+nw*nh `E_HOLE_ADDED`; * `E_SETUP`
  - **Bütünden çıkar (m²)** · `sayi` [order]: **150** (`rect(16,12) - rect(6,7)`) · tuzak: 234 `E_HOLE_ADDED`
- Çözüm: 10 × 12 + 6 × 5 = 150; 192 − 42 = 150.
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_ESTIMATE` → L4: Tahmin, sonucun nerede olacağını gösteren bir kontroldür. Parseli çevreleyen dikdörtgenin alanından büyük ya da çok küçük bir tahmin işe yaramaz.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_OVERLAP` → L4: Seçtiğin iki dikdörtgen bir bölgede üst üste biniyor; o bölge iki kez sayıldı. Parçalar örtüşmemeli.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- `E_SETUP` → L1: Bu işlem parselin alanını vermiyor. Hangi dikdörtgenlerin parseli oluşturduğuna bak; her biri için kendi iki kenarını çarp.
- Yardım: none

### 096 · Festival Çayırının Rulo Siparişi · Vaka · Kaplama Deposu · kasaba

- Beceri: Havuzlu çayırın alanını rulonun birimine çevirip rulo sayısını bulma (bileşen 1c, 3a)
- Soru: Festival günü, öğle: çayır 20 m × 14 m; ortasında 8 m × 6 m gölet var. Çim ruloları 2500 dm² kaplıyor. Çim alanını bul, dm²'ye çevir ve gereken rulo sayısını yaz.
- Kasabada (`crate`): Festival öğlesi: öğrenci alan kartını dm² basamağına indirir, ruloları çayıra taşır; eksik sayıda gölet kenarında toprak görünür.
- Parseller: p1: 20 × 14, havuz 8 × 6
- Adımlar: Çim alanını bul. → dm²'ye çevir. → Rulo sayısını yaz.
- Etkileşim (cevap anahtarı):
  - **Çim alanı (m²)** · `alan` [order]: p1 → **232** · tuzak: 280 `E_HOLE_IGNORED`
  - **Aynı alan (dm²)** · `sayi` [order] _(gerekçe)_: **23200** (`conv(A('p1'),'m2','dm2')`) · tuzak: 2320 `E_UNIT_LENGTH`
  - **Rulo** · `sayi` [crate]: **10** (`cdiv(conv(A('p1'),'m2','dm2'), 2500)`) · tuzak: 9 `E_ROUND_DOWN`; 1 `E_UNIT_MIX`
- Çözüm: 280 − 48 = 232 m² = 23200 dm²; 23200 ÷ 2500 = 9 kalan 700 → 10 rulo.
- `E_HOLE_IGNORED` → L5: Havuzun üstü çim olmaz. Bütün alandan havuzun (ya da çim olmayan bölümün) alanını çıkar.
- `E_ROUND_DOWN` → L14: Aşağı yuvarlarsan bir parça çıplak kalır. Kalan küçük bölge için de bir kutu (rulo) daha gerekir; yukarı yuvarla.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 10 dm, 1 m² = 10 × 10 = 100 dm².
- `E_UNIT_MIX` → L8: Farklı birimlerdeki alanlar doğrudan toplanmaz ya da karşılaştırılmaz. Önce hepsini aynı alan birimine çevir.
- Yardım: none

### 097 · Festival Bayraklarının Üçgen Alanı · Vaka · İkiz Üçgen Vinci · kasaba

- Beceri: Üçgen bayrak alanını ikiz yöntemiyle bulma (bileşen 2b, 3e)
- Soru: Festival günü, ikindi: bayrak direklerinin önündeki üçgen alanın tabanı 24 m, eğik kenarları 13'er m, yüksekliği 5 m. İkizini ekle, işlemi kur ve üçgenin alanını yaz.
- Kasabada (`twin`): Festival ikindisi: öğrenci ikizi ekler; doğru siparişte üçgen alan renkli kumaşla kaplanır, bayraklar dalgalanır.
- Parseller: p1: üçgen taban 24, yükseklik 5, kenarlar [13, 13]
- Adımlar: İkizi çevir ve ekle. → Yöntemini kur. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **İkiz** · `ikiz` [twin]: p1 → taban 24, yükseklik 5
  - **Yöntemini kur** · `islem` [twin] _(gerekçe)_: öğrenci işlemi parsel ölçüleri ile kurar → **60** · yanlış kalıplar: b*h `E_NO_HALF`; b*s0/2 `E_SLANT_SIDE`; b*s0 `E_SLANT_SIDE`; b*s1/2 `E_SLANT_SIDE`; b*s1 `E_SLANT_SIDE`; * `E_SETUP`
  - **Alan (m²)** · `alan` [order]: p1 → **60** · tuzak: 120 `E_NO_HALF`; 156 `E_SLANT_SIDE`
- Çözüm: 24 × 5 ÷ 2 = 60 m².
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- `E_SETUP` → L1: Bu işlem üçgenin alanını vermiyor. İkizle oluşan paralelkenarı düşün: taban ile dik yüksekliği çarp, sonra yarısını al.
- Yardım: none

### 098 · Festival Kulesinde Yarım Yükseklik · Vaka · Genelleme Kulesi · kasaba

- Beceri: Üçgen alanına ilişkin bir genellemeyi örnekle sınayıp geçerliliğini değerlendirme (bileşen 3h, 3ğ)
- Soru: Festival günü, akşam: kulede kart: "Tabanı aynı kalan bir üçgenin yüksekliği yarıya inerse alanı da yarıya iner." 10 m tabanlı, 8 m yüksekliğindeki bayrağın yüksekliğini 4 m'ye indir; yeni alanı yaz, kartı rafa koy ve gerekçeni seç.
- Kasabada (`lamp`): Festival akşamı: öğrenci üçgen bayrağın tepesini yarıya indirir; ikiz hayaleti de yarıya iner, kule lambası rafta yanar.
- Parseller: p1: üçgen taban 10, yükseklik 8
- Adımlar: Yüksekliği indir. → Yeni alanı yaz. → Kartı rafa koy. → Gerekçeni seç.
- Etkileşim (cevap anahtarı):
  - **Yüksekliği yarıya indir** · `uzat` [resize]: p1 kenarı sürüklenir → b = 10, h = 4
  - **Yeni alan (m²)** · `sayi` [order]: **20** (`tri(10,4)`) · tuzak: 40 `E_ONE_EXAMPLE`
  - **Kule rafı** · `genelleme` [lamp]: “Tabanı aynı kalan bir üçgenin yüksekliği yarıya inerse alanı da yarıya iner.” → **her zaman**
  - **Gerekçe** · `secim` [lamp] _(gerekçe)_ · nesne `kule_lambasi`
    - _dünyada: Seçilen gerekçe kulede lambayı yakar; kule örnek parselleri ona göre yeniden kurar._
    - a) Bu örnekte tuttu; başka üçgende tutmayabilir, kart bazen doğrudur. — ✘ `E_ONE_EXAMPLE`
    - b) Taban × yükseklik ÷ 2'de yükseklik yarıya inince çarpım da yarıya iner; her üçgende. — ✔
    - c) Yükseklik yarıya inince taban da kısalır; alan dörtte birine iner. — ✘ `E_ONE_EXAMPLE`
- Çözüm: 40 m² → 20 m². Taban aynıyken alan yükseklikle orantılı: kart her zaman doğru.
- `E_ONE_EXAMPLE` → L16: Bir-iki örnekte doğru çıkması genellemeyi kanıtlamaz. Farklı örnekler dene; tek bir karşı örnek 'her zaman' iddiasını çürütür.
- Yardım: none

### 099 · Festival Otoparkının Planı · Vaka · Sipariş Defteri · kasaba

- Beceri: Otopark problemini bileşenler arası ilişkiyle çözüp kendi sözleriyle anlatma (bileşen 3b, 3ç)
- Soru: Festival günü, gün sonu: otopark 25 m × 16 m; araç başına 2 m'lik kaldırım boşluğu bilgisi de fişte yazıyor. Asfalt alanını yaz ve çözüm yolunu adım adım sırala.
- Kasabada (`record`): Gün sonu: öğrenci otopark planını sipariş defterine yazar, asfalt serilir; sesli notu Mimar Defteri'ne kaydedilir.
- Parseller: p1: 25 × 16 dikdörtgen
- Adımlar: Asfalt alanını yaz. → Problemi kendi sözlerinle anlat.
- Etkileşim (cevap anahtarı):
  - **Asfalt (m²)** · `alan` [order]: p1 → **400** · tuzak: 82 `E_PERIMETER`; 800 `E_EXTRA_DATA`
  - **Yöntemini sırala** · `yazma` [record] _(gerekçe)_: Çözüm yolunu sırayla diz. _(örnek: Asfalt otoparkın zeminini kaplar. Alan = uzun kenar × kısa kenar: 25 × 16 = 400 m². Kaldırım boşluğu zeminin ölçüsünü değiştirmediği için kullanmadım.)_
- Çözüm: 25 × 16 = 400 m².
- Rubrik: Alan ile iki kenar arasındaki ilişkiyi yazar. · Gereksiz bilgiyi nedeniyle ayırır. · 400 m² sonucunu birimle yazar. · Açıklaması bir arkadaşın anlayacağı açıklıktadır.
- `E_EXTRA_DATA` → L2: Sorudaki her sayı alana girmez. Yalnız parselin tabanını kaplayan iki kenar gerekir; yükseklik, eski çit ya da adet bilgisi alanı değiştirmez.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- Yardım: none


## L18 · Onarım Atölyesi

_onarım · bileşenler: 1a, 1b, 1c, 2a, 2b, 2c, 3a, 3b, 3c, 3d, 3e, 3f, 3h, 3ğ · hata kodları: E_ADD_SIDES, E_BAD_CUT, E_BOUNDING_BOX, E_CALC, E_EXTRA_DATA, E_HEIGHT_PAIR, E_HOLE_ADDED, E_HOLE_IGNORED, E_INVERSE, E_NO_HALF, E_ONE_EXAMPLE, E_ONE_WAY, E_PERIMETER, E_PIECE_ONLY, E_ROUND_DOWN, E_SLANT_SIDE, E_STRATEGY_SCOPE, E_UNIT_DIRECTION, E_UNIT_LENGTH, E_UNIT_MIX_

### 100 · Onarım: Çevre mi Alan mı? · Onarım · Döşeme Arabası · kasaba

- Beceri: Alanı çevre ya da kenar toplamıyla karıştırma hatasını sıra döşeyerek onarma (bileşen 2a, 3a, 3c)
- Soru: Onarım: 13 m × 5 m'lik parseli sırayla döşe, sonra alanı yaz. Dikkat: çevre ya da iki kenarın toplamı alan değildir.
- Kasabada (`lay_rows`): Onarım Atölyesi'nde parsel yeniden açılır; öğrenci sıraları döşerken kenara dizilen çit ile içi dolduran çim iki ayrı renkte görünür.
- Parseller: p1: 13 × 5 dikdörtgen
- Adımlar: Sıraları döşe. → Doğru alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Sıraları döşe** · `doseme` [lay_rows]: 5 sıra × 13 → **65**
  - **Alan (m²)** · `alan` [order]: p1 → **65** · tuzak: 36 `E_PERIMETER`; 18 `E_ADD_SIDES`; 52 `E_CALC`
- Çözüm: 5 sıra × 13 = 65 m². 36 çevre, 18 kenar toplamı, 52 eksik sıra.
- İpuçları: Kenara dizilen çit mi, içi dolduran çim mi? / Sıra sayısı × sıradaki kare. / 5 × 13 = 65.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_CALC` → L1: 52, 4 sıra × 13'tür; parselde 5 sıra var.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- Yardım: on_request

### 101 · Onarım: Birim Basamakları · Onarım · Birim Merdiveni · kasaba

- Beceri: Alan birimi dönüşümünde 10 kat, ters yön ve karışık birim hatalarını onarma (bileşen 1a, 1b, 1c, 3a)
- Soru: Onarım: Bir duvar panosu 8 dm², yanına eklenecek parça 300 cm². Önce 8 dm²'yi cm²'ye çevir, sonra toplam alanı cm² olarak yaz.
- Kasabada (`ladder`): Onarım merdiveninde kart her basamakta 10 × 10'luk karo ızgarasıyla gösterilir; yanlış yönde taşınan kart kırmızı yanar.
- Adımlar: 8 dm²'yi cm²'ye çevir. → Toplamı yaz.
- Etkileşim (cevap anahtarı):
  - **8 dm² (cm²)** · `donusum` [ladder]: 8 dm² → **800** cm² · tuzak: 80 `E_UNIT_LENGTH`
  - **Toplam (cm²)** · `sayi` [ladder]: **1100** (`conv(8,'dm2','cm2') + 300`) · tuzak: 308 `E_UNIT_MIX`; 11 `E_UNIT_DIRECTION`
- Çözüm: 8 dm² = 800 cm²; 800 + 300 = 1100 cm².
- İpuçları: 1 dm² = 10 × 10 cm². / dm² → cm²: × 100. / 800 + 300 = 1100.
- `E_UNIT_DIRECTION` → L8: Dönüşümün yönü ters. 1 dm² = 100 cm². Küçük birime inerken çarpılır, büyük birime çıkarken bölünür.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 dm = 10 cm, 1 dm² = 10 × 10 = 100 cm².
- `E_UNIT_MIX` → L8: Farklı birimlerdeki alanlar doğrudan toplanmaz ya da karşılaştırılmaz. Önce hepsini aynı alan birimine çevir.
- Yardım: on_request

### 102 · Onarım: Doğru Kesim · Onarım · Kesme Bandı · kasaba

- Beceri: Dikdörtgen bırakmayan kesim, bütün dikdörtgen ve tek parça hatalarını onarma (bileşen 3a, 3c, 3d, 3e)
- Soru: Onarım: 13 m × 8 m'lik dikdörtgenin sağ üst köşesinden 5 m × 3 m eksik bir parsel. Kesimi seç ve alanı yaz.
- Kasabada (`cut`): Onarım bandında her kesim çizgisine dokununca oluşacak parçalar önizlenir; L kalan parça titrer, dikdörtgenler sabit durur.
- Parseller: p1: L: 13 × 8, eksik köşe 5 × 3
- Adımlar: Kesimi seç. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Kesim** · `kesim` [cut]
    - Dikey kesim (soldan 5 m) — ✘ `E_BAD_CUT`
    - Kesmeden 13 × 8 — ✘ `E_BOUNDING_BOX`
    - Yatay kesim (alttan 5 m) — ✔ parçalar [[13, 5], [8, 3]]
  - **Alan (m²)** · `sayi` [order]: **89** (`rect(13,5) + rect(8,3)`) · tuzak: 104 `E_BOUNDING_BOX`; 65 `E_PIECE_ONLY`
- Çözüm: Alttan 5 m'de yatay kesim: 65 + 24 = 89 m².
- İpuçları: Her parça dikdörtgen olmalı. / Eksik köşenin alt kenarı alttan 5 m'de. / 65 + 24 = 89.
- `E_BAD_CUT` → L4: Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- Yardım: on_request

### 103 · Onarım: Doğru Yükseklik · Onarım · İkiz Üçgen Vinci · kasaba

- Beceri: Eğik kenarı yükseklik sanma, yarıya bölmeyi unutma ve yanlış taban–yükseklik eşleştirme hatalarını onarma (bileşen 2b, 2c, 3c, 3e)
- Soru: Onarım: üçgen parselin tabanı 30 m, eğik kenarları 17'şer m, tepeden tabana yüksekliği 8 m. Doğru kazığı seç, ikizi ekle ve alanı yaz.
- Kasabada (`stake`): Onarım kazığı tepeden tabana iner; kazık eğik kenara yaslanınca sarı, tabana dik olunca yeşil yanar. İkiz ekleyince paralelkenar belirir.
- Parseller: p1: üçgen taban 30, yükseklik 8, kenarlar [17, 17]
- Adımlar: Kazığı seç. → İkizi ekle. → Alanı yaz.
- Etkileşim (cevap anahtarı):
  - **Kazık** · `secim` [stake] · nesne `yukseklik_kazigi`
    - _dünyada: Seçilen kazık parsele çakılır; tabana dikse yeşil, eğikse sarı yanar._
    - a) 17 m'lik eğik kenar — ✘ `E_SLANT_SIDE`
    - b) Tabana dik 8 m — ✔
    - c) Eğik kenara dik kazık, 30 m'lik tabanla — ✘ `E_HEIGHT_PAIR`
  - **İkiz** · `ikiz` [twin]: p1 → taban 30, yükseklik 8
  - **Alan (m²)** · `alan` [order]: p1 → **120** · tuzak: 240 `E_NO_HALF`; 255 `E_SLANT_SIDE`
- Çözüm: 30 × 8 ÷ 2 = 120 m².
- İpuçları: Yükseklik tabana dik. / İkizle paralelkenar 30 × 8. / 240 ÷ 2 = 120.
- `E_HEIGHT_PAIR` → L11: Yükseklik, seçtiğin tabana ait olmalı: o tabana dik inen uzunluk. Başka kenara ait yüksekliği ya da eğik kenarı kullanma.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: on_request

### 104 · Onarım: Havuz ve Son Kutu · Onarım · Kaplama Deposu · kasaba

- Beceri: Havuzu yok sayma/ekleme ve kutu sayısını aşağı yuvarlama hatalarını onarma (bileşen 3a, 3c, 3d, 3e, 3f)
- Soru: Onarım: park 14 m × 9 m; ortasında 4 m × 5 m havuz var. Çim kutuları 4 m² kaplıyor. Çim alanını ve kutu sayısını yaz.
- Kasabada (`crate`): Onarım deposunda havuz bloğu parka iner, çim altında kalan kareler silinir; kutular serilirken son kutu çıplak köşeyi kapatır.
- Parseller: p1: 14 × 9, havuz 4 × 5
- Adımlar: Çim alanını yaz. → Kutu sayısını yaz.
- Etkileşim (cevap anahtarı):
  - **Çim (m²)** · `alan` [order]: p1 → **106** · tuzak: 126 `E_HOLE_IGNORED`; 146 `E_HOLE_ADDED`
  - **Kutu** · `sayi` [crate]: **27** (`cdiv(rect(14,9) - rect(4,5), 4)`) · tuzak: 26 `E_ROUND_DOWN`
- Çözüm: 126 − 20 = 106 m²; 106 ÷ 4 = 26 kalan 2 → 27 kutu.
- İpuçları: Havuzun altı çim olmaz. / 106 ÷ 4 kaç, kalan kaç? / 26 kalan 2 → 27 kutu.
- `E_HOLE_ADDED` → L5: Havuzu ekledin; çıkarman gerekiyordu. Çim, havuzun dışında kalan bölümdür.
- `E_HOLE_IGNORED` → L5: Havuzun üstü çim olmaz. Bütün alandan havuzun (ya da çim olmayan bölümün) alanını çıkar.
- `E_ROUND_DOWN` → L14: Aşağı yuvarlarsan bir parça çıplak kalır. Kalan küçük bölge için de bir kutu (rulo) daha gerekir; yukarı yuvarla.
- Yardım: on_request

### 105 · Onarım: Ters Problem ve Strateji · Onarım · Ters Parsel · kasaba

- Beceri: Eksik kenar, gereksiz veri, birim yazımı, strateji kapsamı, tek örnekten genelleme ve tek yol hatalarını onarma (bileşen 2a, 3a, 3b, 3c, 3e, 3h, 3ğ)
- Soru: Onarım: 99 m² dikdörtgen bahçenin bir kenarı 11 m; fişte duvar yüksekliği (3 m) de var. Eksik kenarı bul, çim siparişini yaz ve notu değerlendir: "9 × 11 = 99 tuttu; demek ki üçgende de eksik kenar alan ÷ kenardır."
- Kasabada (`resize`): Onarım kazığı sürüklenir; her sırada 11 kare eklenir, 99'da kilitlenir. Mimar notları panoda tek tek yanar.
- Parseller: p1: 11 × 9 dikdörtgen
- Adımlar: Eksik kenar. → Çim siparişi. → Notu değerlendir.
- Etkileşim (cevap anahtarı):
  - **Eksik kenar (m)** · `sayi` [resize]: **9** (`99 // 11`) · tuzak: 88 `E_INVERSE`; 33 `E_EXTRA_DATA`
  - **Çim siparişi (m²)** · `alan` [order]: p1 → **99** · tuzak: 297 `E_EXTRA_DATA`
  - **Notu değerlendir** · `secim` [lamp] · nesne `kule_lambasi`
    - _dünyada: Seçilen gerekçe kulede lambayı yakar; kule örnek parselleri ona göre yeniden kurar._
    - a) Not doğru; bir örnekte tutan kural her şekilde tutar. — ✘ `E_ONE_EXAMPLE`
    - b) Dikdörtgende doğru; üçgende önce alanı 2 ile çarpmak gerekir, kural uyarlanır. — ✔
    - c) Not doğru; ikinci bir yolla kontrol etmek gereksizdir, 1 yol yeter. — ✘ `E_ONE_WAY`
    - ç) Üçgende de aynen alan ÷ taban yapılır; yarım alma gerekmez. — ✘ `E_STRATEGY_SCOPE`
- Çözüm: 99 ÷ 11 = 9 m; sipariş 99 m². Kural dikdörtgende işler; üçgende 2 × alan ÷ taban olur.
- İpuçları: Eksik kenar = alan ÷ bilinen kenar. / Duvar yüksekliği zemini değiştirmez. / Üçgende ikizle önce 2 × alan.
- `E_EXTRA_DATA` → L2: Sorudaki her sayı alana girmez. Yalnız parselin tabanını kaplayan iki kenar gerekir; yükseklik, eski çit ya da adet bilgisi alanı değiştirmez.
- `E_INVERSE` → L3: Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.
- `E_ONE_EXAMPLE` → L16: Bir-iki örnekte doğru çıkması genellemeyi kanıtlamaz. Farklı örnekler dene; tek bir karşı örnek 'her zaman' iddiasını çürütür.
- `E_ONE_WAY` → L13: İki doğru yol aynı alanı verir. Sonuçlar farklıysa birini doğru saymadan önce ikisini de kontrol et; hatalı adımı bul.
- `E_STRATEGY_SCOPE` → L15: Bu strateji o probleme uymuyor. Bir stratejiyi taşımadan önce koşullarını kontrol et: parçalar dikdörtgen mi, yükseklik tabana dik mi?
- Yardım: on_request


## L19 · Bağımsız Akademik Sınav

_sınav · bileşenler: 1a, 1b, 1c, 2a, 2b, 2c, 3a, 3b, 3c, 3d, 3e, 3f, 3g, 3h, 3ç, 3ğ · hata kodları: E_ADD_SIDES, E_BOUNDING_BOX, E_HOLE_ADDED, E_HOLE_IGNORED, E_INVERSE, E_NO_HALF, E_ONE_WAY, E_PERIMETER, E_PIECE_ONLY, E_ROUND_DOWN, E_SLANT_SIDE, E_STRATEGY_SCOPE, E_UNIT_DIRECTION, E_UNIT_LENGTH, E_UNIT_MIX_

### 106 · Sınav: Okul Bahçesinin Çimi · Sınav · Sınav Sayfası · okul

- Beceri: Dikdörtgen alanı ile çevreyi ayırarak alanı hesaplama (bileşen 2a, 3a)
- Soru: Bir okul bahçesi 14 m × 9 m boyutlarında dikdörtgendir. Bahçenin çevresi 46 m'dir. Bahçenin tamamına çim ekilecektir. Kaç m² çim gerekir? Sonra çözümünü açıklayan ifadeyi seç.
- Parseller: p1: 14 × 9 dikdörtgen
- Adımlar: Alanı hesapla. → Açıklamayı seç.
- Etkileşim (cevap anahtarı):
  - **Çim (m²)** · `alan`: p1 → **126** · tuzak: 46 `E_PERIMETER`; 23 `E_ADD_SIDES`
  - **Açıklama** · `secim` _(gerekçe)_
    - a) 14 ile 9 toplanıp iki katı alınır; çünkü zemini, kenarını dolaşan çit belirler. — ✘ `E_PERIMETER`
    - b) 14 ile 9 çarpılır; çünkü zemine 14 karelik 9 sıra yan yana dizilir. — ✔
    - c) 14 ile 9 toplanır; çünkü bir uzun, bir kısa kenar zemini verir. — ✘ `E_ADD_SIDES`
- Çözüm: 14 × 9 = 126 m². 46 m çevredir, çim alanı için kullanılmaz.
- `E_ADD_SIDES` → L1: İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- Yardım: none

### 107 · Sınav: Metrekareden Santimetrekareye · Sınav · Sınav Sayfası · okul

- Beceri: m² ile cm² arasındaki ilişkiyi uzunluk ilişkisinden çıkararak dönüştürme (bileşen 1a, 1b)
- Soru: Bir sınıf panosu 5 m²'dir. Pano kumaşı cm² ile satılmaktadır. Pano kaç cm²'dir? Sonra iki birim arasındaki ilişkinin nedenini seç.
- Adımlar: Dönüştür. → Açıklamayı seç.
- Etkileşim (cevap anahtarı):
  - **Pano (cm²)** · `donusum`: 5 m² → **50000** cm² · tuzak: 500 `E_UNIT_LENGTH`; 5000 `E_UNIT_LENGTH`
  - **Açıklama** · `secim` _(gerekçe)_
    - a) Kenara 100 kare dizilir; eni ve boyu için bu sıradan iki tane gerekir. — ✘ `E_UNIT_LENGTH`
    - b) Kenara 100 kare dizilir; çevresini dolanmak için bu sıradan dört tane gerekir. — ✘ `E_PERIMETER`
    - c) Kenara 100 kare dizilir; içini doldurmak için bu sıradan 100 tane gerekir. — ✔
- Çözüm: 1 m² = 100 cm × 100 cm = 10000 cm²; 5 m² = 50000 cm².
- `E_PERIMETER` → L1: 26, parselin kenarlarını dolaşan çit uzunluğudur (çevre). Alan, içi kaplayan 40 karedir.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 100 cm, 1 m² = 100 × 100 = 10000 cm².
- Yardım: none

### 108 · Sınav: İki Arazinin Toplamı · Sınav · Sınav Sayfası · harita

- Beceri: km² ve m² ile verilen alanları aynı birime çevirip toplama (bileşen 1c)
- Soru: Bir köyün ormanlık alanı 4 km², meyve bahçeleri ise 250000 m²'dir. İkisinin toplam alanı kaç m²'dir? Sonra yaptığın işlemi anlatan cümleyi seç.
- Adımlar: Toplamı bul. → Açıklamayı seç.
- Etkileşim (cevap anahtarı):
  - **Toplam (m²)** · `sayi`: **4250000** (`conv(4,'km2','m2') + 250000`) · tuzak: 250004 `E_UNIT_MIX`; 254000 `E_UNIT_LENGTH`
  - **Açıklama** · `secim` _(gerekçe)_
    - a) 4 km² için sayı 1000 × 1000 katına çıkar; karenin eni de boyu da çevrilir. — ✔
    - b) 4 km² için sayı 1000 katına çıkar; km ile m arasındaki katsayı 1000'dir. — ✘ `E_UNIT_LENGTH`
    - c) 4 km² için sayı 1000 × 1000'e bölünür; küçük birimde sayı da küçülür. — ✘ `E_UNIT_DIRECTION`
- Çözüm: 4 km² = 4000000 m²; 4000000 + 250000 = 4250000 m².
- `E_UNIT_DIRECTION` → L8: Dönüşümün yönü ters. 1 km² = 1000000 m². Küçük birime inerken çarpılır, büyük birime çıkarken bölünür.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 km = 1000 m, 1 km² = 1000 × 1000 = 1000000 m².
- `E_UNIT_MIX` → L8: Farklı birimlerdeki alanlar doğrudan toplanmaz ya da karşılaştırılmaz. Önce hepsini aynı alan birimine çevir.
- Yardım: none

### 109 · Sınav: Paralelkenarın Alanı · Sınav · Sınav Sayfası · tarla

- Beceri: Paralelkenarın alanını dikdörtgen alan bağıntısından çıkarıp hesaplama (bileşen 2a, 2b)
- Soru: Paralelkenar biçimindeki bir arsanın tabanı 18 m, eğik kenarı 10 m ve tabana ait yüksekliği 8 m'dir. Arsanın alanı kaç m²'dir? Sonra paralelkenarın alanının neden böyle hesaplandığını açıklayan ifadeyi seç.
- Parseller: p1: paralelkenar taban 18, yükseklik 8, eğik kenar 10
- Adımlar: Alanı hesapla. → Açıklamayı seç.
- Etkileşim (cevap anahtarı):
  - **Alan (m²)** · `alan`: p1 → **144** · tuzak: 180 `E_SLANT_SIDE`; 72 `E_NO_HALF`
  - **Açıklama** · `secim` _(gerekçe)_
    - a) 18 ile 10 çarpılır; çünkü alanı komşu iki kenar verir, 8 içeride kalır. — ✘ `E_SLANT_SIDE`
    - b) 18 ile 8 çarpılır; çünkü yükseklik tabana dik uzanır, 10 ise eğik durur. — ✔
    - c) 18 ile 8 çarpılıp yarılanır; çünkü yan kenarlar 10 m ile eğik durur. — ✘ `E_NO_HALF`
- Çözüm: 18 × 8 = 144 m².
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- Yardım: none

### 110 · Sınav: Üçgenin Alanı ve Yeni Örnek · Sınav · Sınav Sayfası · sergi

- Beceri: Üçgenin alanını bulma ve üçgen–paralelkenar ilişkisini başka örnekte değerlendirme (bileşen 2b, 2c)
- Soru: Bir sergi salonundaki üçgen duvar panosunun tabanı 16 m, eş kenarları 17'şer m, tabana ait yüksekliği 15 m'dir. Panonun alanı kaç m²'dir? Sonra "Üçgenin alanı, aynı taban ve yükseklikli paralelkenarın alanının yarısıdır." kuralını başka bir örnekte deneyen cümleyi seç.
- Parseller: p1: üçgen taban 16, yükseklik 15, kenarlar [17, 17]
- Adımlar: Alanı hesapla. → Çıkarımı değerlendir.
- Etkileşim (cevap anahtarı):
  - **Alan (m²)** · `alan`: p1 → **120** · tuzak: 240 `E_NO_HALF`; 136 `E_SLANT_SIDE`
  - **Değerlendirme** · `secim` _(gerekçe)_
    - a) 10 m × 6 m: paralelkenar 60 m², üçgen 30 m². Yine yarısı; bu örnekte de tuttu. — ✔
    - b) 10 m × 6 m: üçgen de paralelkenar kadar 60 m² olur; 30 m² bunun eksiğidir. — ✘ `E_NO_HALF`
    - c) 10 m × 6 m: dik üçgen 30 m², eğik üçgen 60 m²; yarı olma dik üçgende işler. — ✘ `E_STRATEGY_SCOPE`
- Çözüm: 16 × 15 ÷ 2 = 120 m². 10 × 6 ÷ 2 = 30 = 60 ÷ 2: bu örnekte de tuttu. Her üçgende tutmasının nedeni, iki eş üçgenin bir paralelkenar yapmasıdır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.
- `E_SLANT_SIDE` → L9: Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.
- `E_STRATEGY_SCOPE` → L15: Bu strateji o probleme uymuyor. Bir stratejiyi taşımadan önce koşullarını kontrol et: parçalar dikdörtgen mi, yükseklik tabana dik mi?
- Yardım: none

### 111 · Sınav: Eksik Kenar · Sınav · Sınav Sayfası · okul

- Beceri: Alanı ve bir kenarı verilen dikdörtgenin öbür kenarını bulup ilişkiyi açıklama (bileşen 3b, 3e)
- Soru: Alanı 108 m² olan dikdörtgen bir spor alanının bir kenarı 12 m'dir. Öbür kenarı kaç metredir? Sonra kullandığın ilişkiyi seç.
- Parseller: p1: 12 × 9 dikdörtgen
- Adımlar: Öbür kenarı bul. → İlişkiyi seç.
- Etkileşim (cevap anahtarı):
  - **Kenar (m)** · `sayi`: **9** (`108 // 12`) · tuzak: 96 `E_INVERSE`; 54 `E_INVERSE`
  - **İlişki** · `secim` _(gerekçe)_
    - a) 108 − 12 işlemi yapılır; çünkü 12 ile öbür kenar toplanınca 108 eder. — ✘ `E_INVERSE`
    - b) 108 × 12 işlemi yapılır; çünkü öbür kenar 12 ile 108'in çarpımıdır. — ✘ `E_INVERSE`
    - c) 108 ÷ 12 işlemi yapılır; çünkü 12 ile öbür kenarın çarpımı 108 eder. — ✔
- Çözüm: 108 ÷ 12 = 9 m.
- `E_INVERSE` → L3: Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.
- Yardım: none

### 112 · Sınav: L Biçimli Salonun Planı · Sınav · Sınav Sayfası · otel

- Beceri: L biçimli zemini temsile dönüştürüp strateji seçme ve çözümü kendi ifadeleriyle açıklama (bileşen 3c, 3d, 3ç)
- Soru: Bir otel salonunun zemini L biçimindedir: 15 m × 10 m'lik dikdörtgenin bir köşesinden 6 m × 4 m'lik bölüm çıkarılmıştır. Zeminin alanını bul. Sonra hesabının adımlarını sırala.
- Parseller: p1: L: 15 × 10, eksik köşe 6 × 4
- Adımlar: Alanı bul. → Hesabını sırala.
- Etkileşim (cevap anahtarı):
  - **Alan (m²)** · `sayi`: **126** (`rect(15,10) - rect(6,4)`) · tuzak: 150 `E_BOUNDING_BOX`; 174 `E_HOLE_ADDED`
  - **Yöntemini sırala** · `yazma` _(gerekçe)_: Çözüm yolunu sırayla diz. _(örnek: 15 × 10 = 150 m², boş köşe 6 × 4 = 24 m², zemin 150 − 24 = 126 m². Kesme yoluyla da 90 + 36 = 126.)_
- Çözüm: 150 − 24 = 126 m² (kontrol: 90 + 36 = 126).
- Rubrik: Zemini dikdörtgen parçalarla temsil eder. · Stratejinin adımlarını sonuçlarıyla sıralar. · 126 m² sonucunu birimle yazar.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- Yardım: none

### 113 · Sınav: Havuzlu Bahçe ve Kontrol · Sınav · Sınav Sayfası · otel

- Beceri: Havuzlu bahçede çim alanını bulup çözümü kontrol etme (bileşen 3e, 3f)
- Soru: Bir otelin bahçesi 22 m × 12 m'dir; bahçenin ortasında 7 m × 4 m'lik bir havuz vardır. Havuz dışındaki bölüme çim ekilecektir. Kaç m² çim gerekir? Sonra sonucunu kontrol eden ifadeyi seç.
- Parseller: p1: 22 × 12, havuz 7 × 4
- Adımlar: Çim alanını bul. → Kontrolü seç.
- Etkileşim (cevap anahtarı):
  - **Çim (m²)** · `alan`: p1 → **236** · tuzak: 264 `E_HOLE_IGNORED`; 292 `E_HOLE_ADDED`
  - **Kontrol** · `secim` _(gerekçe)_
    - a) 236 − 28 farkı 264 ediyor mu diye bakılır: havuz da çimin bir parçasıdır. — ✘ `E_HOLE_ADDED`
    - b) 236 + 28 toplamı 264 ediyor mu diye bakılır: çim ile havuz bahçeyi doldurur. — ✔
    - c) 236 sayısı 264'ten küçük mü diye bakılır: küçükse 28 m² hesaba katılmıştır. — ✘ `E_HOLE_IGNORED`
- Çözüm: 264 − 28 = 236 m²; 236 + 28 = 264.
- `E_HOLE_ADDED` → L5: Havuzu ekledin; çıkarman gerekiyordu. Çim, havuzun dışında kalan bölümdür.
- `E_HOLE_IGNORED` → L5: Havuzun üstü çim olmaz. Bütün alandan havuzun (ya da çim olmayan bölümün) alanını çıkar.
- Yardım: none

### 114 · Sınav: İki Çözüm Yolu · Sınav · Sınav Sayfası · okul

- Beceri: U biçimli alan için iki çözüm yolunu değerlendirme (bileşen 3g)
- Soru: U biçimli 18 m × 10 m avlunun üst ortasında 6 m geniş, 5 m derin oyuk var. Alanı bul, iki yolu değerlendir. Ece: 18×10 − 6×5. Can: 6×10 + 6×5 + 6×10.
- Parseller: p1: U: 18 × 10, girinti 6 × 5 (soldan 6)
- Adımlar: Alanı bul. → Değerlendirmeyi seç.
- Etkileşim (cevap anahtarı):
  - **Alan (m²)** · `sayi`: **150** (`rect(18,10) - rect(6,5)`) · tuzak: 180 `E_BOUNDING_BOX`; 120 `E_PIECE_ONLY`
  - **Değerlendirme** · `secim` _(gerekçe)_
    - a) İkisi de 150 m² verir; sayılar bu ölçülerde denk gelmiştir, asıl yol Ece'ninkidir. — ✘ `E_ONE_WAY`
    - b) İkisi de 150 m² verir; aynı zemini iki ayrı yoldan baştan sona ölçmüşlerdir. — ✔
    - c) İkisi de 150 m² verir; Ece çıkardığı bölümü en sonda geri eklemiş olmalıdır. — ✘ `E_HOLE_ADDED`
- Çözüm: 180 − 30 = 150; 60 + 30 + 60 = 150. İki yol da doğru.
- `E_BOUNDING_BOX` → L4: Eksik bölümü de saydın: parseli çevreleyen büyük dikdörtgen, parselin kendisinden büyüktür.
- `E_HOLE_ADDED` → L5: Eksik bölümü ekledin; o bölüm bütünden çıkarılır, kaplama yalnız parselin içine serilir.
- `E_ONE_WAY` → L13: İki doğru yol aynı alanı verir. Sonuçlar farklıysa birini doğru saymadan önce ikisini de kontrol et; hatalı adımı bul.
- `E_PIECE_ONLY` → L4: Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.
- Yardım: none

### 115 · Sınav: Stratejiyi Doğru Probleme Taşı · Sınav · Sınav Sayfası · matematik

- Beceri: Alan stratejilerini farklı problem türlerine genelleme (bileşen 3ğ)
- Soru: Aşağıdaki dört alan problemini, çözümlerinde kullanılabilecek stratejiyle eşleştir: (1) karşılıklı kenarları paralel, açıları dik olmayan dörtgen arsa, (2) bir köşesi eksik dikdörtgen bahçe, (3) üç köşeli bayrak, (4) ortasında havuz olan dikdörtgen park. Sonra eşleştirmeni açıklayan ifadeyi seç.
- Adımlar: Problemleri sınıfla. → Açıklamayı seç.
- Etkileşim (cevap anahtarı):
  - **Strateji** · `siniflama`: Kenarları dik olmayan dörtgen arsa (karşılıklı kenarlar paralel) → Kes, kaydır, dikdörtgen yap; Bir köşesi eksik dikdörtgen bahçe → Dikdörtgenlere ayır ya da bütünden çıkar; Üç köşeli bayrak → Eşini ekle, yarısını al; Ortasında dikdörtgen havuz olan dikdörtgen park → Dikdörtgenlere ayır ya da bütünden çıkar
  - **Açıklama** · `secim` _(gerekçe)_
    - a) Stratejiyi şeklin büyüklüğü belirler: küçük, orta boy ya da çok geniş bir alan. — ✘ `E_STRATEGY_SCOPE`
    - b) Stratejiyi şeklin özelliği belirler: dik köşe, paralel kenar ya da üç kenar. — ✔
    - c) Stratejiyi köşe sayısı belirler: dörtgenler aynı yolla, üçgenler başka yolla. — ✘ `E_STRATEGY_SCOPE`
- Çözüm: Paralelkenar → kaydır; köşesi eksik ve havuzlu → dikdörtgenlere ayır/bütünden çıkar; üçgen → eşini ekle, yarısını al.
- `E_STRATEGY_SCOPE` → L15: Bu strateji o probleme uymuyor. Bir stratejiyi taşımadan önce koşullarını kontrol et: parçalar dikdörtgen mi, yükseklik tabana dik mi?
- Yardım: none

### 116 · Sınav: Birimlerde 10 Kat mı? · Sınav · Sınav Sayfası · okul

- Beceri: Alan birimleri hakkındaki bir genellemenin geçerliliğini örneklerle değerlendirme (bileşen 1b, 3h)
- Soru: Bir öğrenci şöyle diyor: "Uzunlukta olduğu gibi alanda da her birim, bir sonraki küçük birimin 10 katıdır." Bu genellemeyi değerlendir; sonra nedenini adım adım sırala.
- Adımlar: Genellemeyi değerlendir. → Örneklerle açıkla.
- Etkileşim (cevap anahtarı):
  - **Değerlendirme** · `genelleme`: “Uzunlukta olduğu gibi alanda da her birim, bir sonraki küçük birimin 10 katıdır.” → **hicbir zaman**
  - **Yöntemini sırala** · `yazma` _(gerekçe)_: Çözüm yolunu sırayla diz. _(örnek: Yanlış. 1 m² kenarı 10 dm olan karedir: 10 × 10 = 100 dm². 1 cm² de 10 × 10 = 100 mm². Alanda her basamak 100 kattır, 10 değil.)_
  - **Örneğin nedeni** · `secim`
    - a) 3 dm² = 300 cm²: bir dm² karesinde 10 cm'lik en ile 10 cm'lik boy birbirine toplanır. — ✘ `E_UNIT_LENGTH`
    - b) 3 dm² = 300 cm²: bir dm² karesine 10 sıra, bir sıraya 10 küçük kare girer. — ✔
    - c) 3 dm² = 300 cm²: bir dm² karesinin dört yanına 10'ar küçük kare dizilir. — ✘ `E_UNIT_LENGTH`
- Çözüm: Genelleme hiçbir alan birimi çiftinde doğru değildir: 1 m² = 100 dm², 1 dm² = 100 cm², 1 cm² = 100 mm².
- Rubrik: Genellemenin yanlış olduğunu söyler. · En az iki doğru birim örneği verir. · 100 katın nedenini (iki yönde 10) açıklar.
- `E_UNIT_LENGTH` → L7: Uzunluk katsayısı alana yetmez: alanda iki kenar da çevrilir. 1 m = 10 dm, 1 m² = 10 × 10 = 100 dm²; 1 dm = 10 cm, 1 dm² = 10 × 10 = 100 cm²; 1 cm = 10 mm, 1 cm² = 10 × 10 = 100 mm².
- Yardım: none

### 117 · Sınav: Kaç Kutu Seramik? · Sınav · Sınav Sayfası · ev

- Beceri: Alanı bulup kutu sayısını hesaplama ve yukarı yuvarlamayı gerekçelendirme (bileşen 3a, 3d, 3e)
- Soru: 16 m × 7 m'lik bir mutfak ve kiler zemini seramikle kaplanacaktır. Bir kutu seramik 3 m² kaplar. Kaç kutu seramik gerekir? Sonra cevabını açıklayan ifadeyi seç.
- Parseller: p1: 16 × 7 dikdörtgen
- Adımlar: Kutu sayısını bul. → Açıklamayı seç.
- Etkileşim (cevap anahtarı):
  - **Kutu** · `sayi`: **38** (`cdiv(A('p1'), 3)`) · tuzak: 37 `E_ROUND_DOWN`; 46 `E_PERIMETER`
  - **Açıklama** · `secim` _(gerekçe)_
    - a) 112 ÷ 3 = 37, kalan 1; açıkta yer kalmasın diye 38 kutu alınır. — ✔
    - b) 112 ÷ 3 = 37, kalan 1; küçük kalan atılır, 37 kutu alınır, 38 fazla olur. — ✘ `E_ROUND_DOWN`
    - c) 112 ÷ 3 = 37, kalan 1; kalan 1 kutu sayılır, 38 + 1 kutu alınır. — ✘ `E_UNIT_MIX`
- Çözüm: 16 × 7 = 112 m²; 112 ÷ 3 = 37 kalan 1 → 38 kutu.
- `E_PERIMETER` → L1: Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.
- `E_ROUND_DOWN` → L14: Aşağı yuvarlarsan bir parça çıplak kalır. Kalan küçük bölge için de bir kutu (rulo) daha gerekir; yukarı yuvarla.
- `E_UNIT_MIX` → L8: Farklı birimlerdeki alanlar doğrudan toplanmaz ya da karşılaştırılmaz. Önce hepsini aynı alan birimine çevir.
- Yardım: none


## L20 · MEB Değerlendirme Yuvaları

_yuva · bileşenler: — · hata kodları: —_

- **118** MEB yuvası — havuz sorusu MAT-5-02 (görsel sitede, sınıf girişiyle).
- **119** MEB yuvası — havuz sorusu MAT-5-18 (görsel sitede, sınıf girişiyle).
- **120** MEB yuvası — havuz sorusu MAT-5-11 (görsel sitede, sınıf girişiyle).
- **121** MEB yuvası — havuz sorusu bursluluk-2022:MAT:23 (görsel sitede, sınıf girişiyle).
- **122** MEB yuvası — havuz sorusu MAT-5-09 (görsel sitede, sınıf girişiyle).
- **123** MEB yuvası — havuz sorusu MAT-5-04 (görsel sitede, sınıf girişiyle).
- **124** MEB yuvası — havuz sorusu MAT-5-07 (görsel sitede, sınıf girişiyle).
- **125** MEB yuvası — havuz sorusu MAT-5-16 (görsel sitede, sınıf girişiyle).
- **126** MEB yuvası — havuz sorusu MAT-5-19 (görsel sitede, sınıf girişiyle).
- **127** MEB yuvası — havuz sorusu bursluluk-2017:MAT:17 (görsel sitede, sınıf girişiyle).
- **128** MEB yuvası — havuz sorusu MAT-5-12 (görsel sitede, sınıf girişiyle).
- **129** MEB yuvası — havuz sorusu MAT-5-14 (görsel sitede, sınıf girişiyle).
- **130** MEB yuvası — havuz sorusu MAT-5-17 (görsel sitede, sınıf girişiyle).
- **131** MEB yuvası — havuz sorusu bursluluk-2022:MAT:24 (görsel sitede, sınıf girişiyle).
- **132** MEB yuvası — havuz sorusu bursluluk-2017:MAT:20 (görsel sitede, sınıf girişiyle).

## L21 · Atölye 1 — Depo ve Otopark

_Yeni iş atölyesi · bileşenler: 2a, 3a, 3c, 3e · hata kodları: E_ADD_SIDES, E_CALC, E_PERIMETER_

### 133 · Depodaki Çim · Rehberli · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2a, 3a, 3c)
- Soru: Depoda 24 m² çim var. Çimin hepsini kullanan bir dikdörtgen parsel çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 4 × 3 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **24 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: Çarpımı 24 eden her iki kenar doğrudur.
- Yeniden ölçüm 1: Depoda 30 m² çim var. Çimin hepsini kullanan bir dikdörtgen parsel çiz. _(Çarpımı 30 eden her iki kenar doğrudur.)_
- Yeniden ölçüm 2: Depoda 36 m² çim var. Çimin hepsini kullanan bir dikdörtgen parsel çiz. _(Çarpımı 36 eden her iki kenar doğrudur.)_
- Yeniden ölçüm 3: Depoda 28 m² çim var. Çimin hepsini kullanan bir dikdörtgen parsel çiz. _(Çarpımı 28 eden her iki kenar doğrudur.)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: full

### 134 · Havuz Başı Karesi · Rehberli · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2a, 3a, 3c)
- Soru: Havuz başına kare biçiminde 36 m²'lik çim isteniyor. Parseli çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 4 × 3 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **36 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: Kendisiyle çarpımı 36 eden kenarı olan kare.
- Yeniden ölçüm 1: Havuz başına kare biçiminde 25 m²'lik çim isteniyor. Parseli çiz. _(Kendisiyle çarpımı 25 eden kenarı olan kare.)_
- Yeniden ölçüm 2: Havuz başına kare biçiminde 49 m²'lik çim isteniyor. Parseli çiz. _(Kendisiyle çarpımı 49 eden kenarı olan kare.)_
- Yeniden ölçüm 3: Havuz başına kare biçiminde 64 m²'lik çim isteniyor. Parseli çiz. _(Kendisiyle çarpımı 64 eden kenarı olan kare.)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: full

### 145 · Kardeş Payı · Rehberli · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: 10 m × 4 m bostanı iki kardeş eşit paylaşacak. İpi kaydır.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: 10 × 4 dikdörtgen
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Eşit iki parça** · `bol` [cut]
- Çözüm: Toplamın yarısı 20 m²; ip soldan 5 m.
- Yeniden ölçüm 1: 12 m × 5 m bostanı iki kardeş eşit paylaşacak. İpi kaydır. _(Toplamın yarısı 30 m²; ip soldan 6 m.)_
- Yeniden ölçüm 2: 8 m × 7 m bostanı iki kardeş eşit paylaşacak. İpi kaydır. _(Toplamın yarısı 28 m²; ip soldan 4 m.)_
- Yeniden ölçüm 3: 14 m × 3 m bostanı iki kardeş eşit paylaşacak. İpi kaydır. _(Toplamın yarısı 21 m²; ip soldan 7 m.)_
- İpuçları: İpin ayırdığı parçanın alanını kendi ölçüleriyle bul. / Parçanın bir ölçüsü parselle aynıdır; öbürünü ipin yeri belirler. / İstenen alanı bilinen ölçüye bölmek ipin yerini verir.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- Yardım: full

### 146 · Yatay Sınır · Rehberli · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: 6 m × 10 m parseli yatay bir iple iki eşit parçaya ayır.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: 6 × 10 dikdörtgen
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Eşit iki parça** · `bol` [cut]
- Çözüm: Toplamın yarısı 30 m²; ip alttan 5 m.
- Yeniden ölçüm 1: 8 m × 6 m parseli yatay bir iple iki eşit parçaya ayır. _(Toplamın yarısı 24 m²; ip alttan 3 m.)_
- Yeniden ölçüm 2: 5 m × 12 m parseli yatay bir iple iki eşit parçaya ayır. _(Toplamın yarısı 30 m²; ip alttan 6 m.)_
- Yeniden ölçüm 3: 9 m × 4 m parseli yatay bir iple iki eşit parçaya ayır. _(Toplamın yarısı 18 m²; ip alttan 2 m.)_
- İpuçları: İpin ayırdığı parçanın alanını kendi ölçüleriyle bul. / Parçanın bir ölçüsü parselle aynıdır; öbürünü ipin yeri belirler. / İstenen alanı bilinen ölçüye bölmek ipin yerini verir.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- Yardım: full

### 175 · Sarı Kask'ın Kısa Çizimi · Rehberli · Çizim Masası · kasaba

- Beceri: Hatalı çizimde hangi ölçünün nasıl değişeceğini bulma (bileşen 2a, 3a, 3c)
- Soru: Sipariş 72 m². Sarı Kask 8 m × 6 m çizdi. Eni doğru; yalnız boyu düzelt.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 8 × 6 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Çizimi siparişe uydur** · `tasarla` [resize]
- Çözüm: 8 × 9 = 72 m².
- Yeniden ölçüm 1: Sipariş 48 m². Sarı Kask 6 m × 5 m çizdi. Eni doğru; yalnız boyu düzelt. _(6 × 8 = 48 m².)_
- Yeniden ölçüm 2: Sipariş 56 m². Sarı Kask 7 m × 9 m çizdi. Eni doğru; yalnız boyu düzelt. _(7 × 8 = 56 m².)_
- Yeniden ölçüm 3: Sipariş 63 m². Sarı Kask 9 m × 5 m çizdi. Eni doğru; yalnız boyu düzelt. _(9 × 7 = 63 m².)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: full

### 176 · Mavi Kask'ın Dar Çizimi · Rehberli · Çizim Masası · kasaba

- Beceri: Hatalı çizimde hangi ölçünün nasıl değişeceğini bulma (bileşen 2a, 3a, 3c)
- Soru: Sipariş 56 m². Mavi Kask 5 m × 8 m çizdi. Boyu doğru; yalnız eni düzelt.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 5 × 8 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Çizimi siparişe uydur** · `tasarla` [resize]
- Çözüm: 7 × 8 = 56 m².
- Yeniden ölçüm 1: Sipariş 54 m². Mavi Kask 4 m × 6 m çizdi. Boyu doğru; yalnız eni düzelt. _(9 × 6 = 54 m².)_
- Yeniden ölçüm 2: Sipariş 49 m². Mavi Kask 5 m × 7 m çizdi. Boyu doğru; yalnız eni düzelt. _(7 × 7 = 49 m².)_
- Yeniden ölçüm 3: Sipariş 40 m². Mavi Kask 10 m × 5 m çizdi. Boyu doğru; yalnız eni düzelt. _(8 × 5 = 40 m².)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: full


## L22 · Atölye 2 — Bahçe Siparişleri

_Yeni iş atölyesi · bileşenler: 2a, 3a, 3c, 3e · hata kodları: E_ADD_SIDES, E_CALC, E_PERIMETER_

### 135 · Dönüş Payı Olan Otopark · Azalan yardım · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2a, 3a, 3c)
- Soru: 30 m²'lik otopark gerekiyor; arabalar dönebilsin diye her kenar en az 4 m olmalı. Çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 4 × 3 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **30 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: İki kenarı da en az 4 m olan, çarpımı 30 eden parsel.
- Yeniden ölçüm 1: 28 m²'lik otopark gerekiyor; arabalar dönebilsin diye her kenar en az 4 m olmalı. Çiz. _(İki kenarı da en az 4 m olan, çarpımı 28 eden parsel.)_
- Yeniden ölçüm 2: 35 m²'lik otopark gerekiyor; arabalar dönebilsin diye her kenar en az 5 m olmalı. Çiz. _(İki kenarı da en az 5 m olan, çarpımı 35 eden parsel.)_
- Yeniden ölçüm 3: 40 m²'lik otopark gerekiyor; arabalar dönebilsin diye her kenar en az 5 m olmalı. Çiz. _(İki kenarı da en az 5 m olan, çarpımı 40 eden parsel.)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: on_request

### 136 · İki Kat Uzun Saha · Azalan yardım · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2a, 3a, 3c)
- Soru: Voleybol parseli 32 m² olacak; uzun kenar, kısa kenarın 2 katı. Çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 4 × 3 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **32 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: Uzun kenarı kısanın 2 katı olan, 32 m²lik parsel.
- Yeniden ölçüm 1: Voleybol parseli 18 m² olacak; uzun kenar, kısa kenarın 2 katı. Çiz. _(Uzun kenarı kısanın 2 katı olan, 18 m²lik parsel.)_
- Yeniden ölçüm 2: Voleybol parseli 50 m² olacak; uzun kenar, kısa kenarın 2 katı. Çiz. _(Uzun kenarı kısanın 2 katı olan, 50 m²lik parsel.)_
- Yeniden ölçüm 3: Voleybol parseli 72 m² olacak; uzun kenar, kısa kenarın 2 katı. Çiz. _(Uzun kenarı kısanın 2 katı olan, 72 m²lik parsel.)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: on_request

### 137 · Kareye Yakın Bahçe · Azalan yardım · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2a, 3a, 3c)
- Soru: 48 m²'lik bahçe kareye yakın olsun: iki kenarın farkı en çok 2 m. Çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 4 × 3 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **48 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: Kenar farkı en çok 2 m olan, çarpımı 48 eden parsel.
- Yeniden ölçüm 1: 35 m²'lik bahçe kareye yakın olsun: iki kenarın farkı en çok 2 m. Çiz. _(Kenar farkı en çok 2 m olan, çarpımı 35 eden parsel.)_
- Yeniden ölçüm 2: 63 m²'lik bahçe kareye yakın olsun: iki kenarın farkı en çok 2 m. Çiz. _(Kenar farkı en çok 2 m olan, çarpımı 63 eden parsel.)_
- Yeniden ölçüm 3: 80 m²'lik bahçe kareye yakın olsun: iki kenarın farkı en çok 2 m. Çiz. _(Kenar farkı en çok 2 m olan, çarpımı 80 eden parsel.)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: on_request

### 147 · Sebzelik Payı · Azalan yardım · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: 12 m × 5 m bahçenin solunda 35 m²'lik sebzelik ayır.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: 12 × 5 dikdörtgen
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Solda 35 m²** · `bol` [cut]
- Çözüm: İp soldan 7 m: 7 × 5 = 35 m².
- Yeniden ölçüm 1: 11 m × 4 m bahçenin solunda 28 m²'lik sebzelik ayır. _(İp soldan 7 m: 7 × 4 = 28 m².)_
- Yeniden ölçüm 2: 13 m × 3 m bahçenin solunda 27 m²'lik sebzelik ayır. _(İp soldan 9 m: 9 × 3 = 27 m².)_
- Yeniden ölçüm 3: 10 m × 6 m bahçenin solunda 42 m²'lik sebzelik ayır. _(İp soldan 7 m: 7 × 6 = 42 m².)_
- İpuçları: İpin ayırdığı parçanın alanını kendi ölçüleriyle bul. / Parçanın bir ölçüsü parselle aynıdır; öbürünü ipin yeri belirler. / İstenen alanı bilinen ölçüye bölmek ipin yerini verir.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- Yardım: on_request

### 148 · Büyük Kardeşe İki Pay · Azalan yardım · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: 12 m × 4 m parselde sol parça, sağ parçanın 2 katı olsun.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: 12 × 4 dikdörtgen
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Sol, sağın 2 katı** · `bol` [cut]
- Çözüm: 48 m² üç eşit pay: sol 32, sağ 16 m².
- Yeniden ölçüm 1: 9 m × 5 m parselde sol parça, sağ parçanın 2 katı olsun. _(45 m² üç eşit pay: sol 30, sağ 15 m².)_
- Yeniden ölçüm 2: 15 m × 3 m parselde sol parça, sağ parçanın 2 katı olsun. _(45 m² üç eşit pay: sol 30, sağ 15 m².)_
- Yeniden ölçüm 3: 6 m × 7 m parselde sol parça, sağ parçanın 2 katı olsun. _(42 m² üç eşit pay: sol 28, sağ 14 m².)_
- İpuçları: İpin ayırdığı parçanın alanını kendi ölçüleriyle bul. / Parçanın bir ölçüsü parselle aynıdır; öbürünü ipin yeri belirler. / İstenen alanı bilinen ölçüye bölmek ipin yerini verir.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- Yardım: on_request

### 177 · Fazla Çizilen Saha · Azalan yardım · Çizim Masası · kasaba

- Beceri: Hatalı çizimde hangi ölçünün nasıl değişeceğini bulma (bileşen 2a, 3a, 3c)
- Soru: Sipariş 84 m². Çizimde 12 m × 9 m yazıyor; en doğru. Boyu düzelt.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 12 × 9 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Çizimi siparişe uydur** · `tasarla` [resize]
- Çözüm: 12 × 7 = 84 m².
- Yeniden ölçüm 1: Sipariş 88 m². Çizimde 11 m × 10 m yazıyor; en doğru. Boyu düzelt. _(11 × 8 = 88 m².)_
- Yeniden ölçüm 2: Sipariş 54 m². Çizimde 9 m × 9 m yazıyor; en doğru. Boyu düzelt. _(9 × 6 = 54 m².)_
- Yeniden ölçüm 3: Sipariş 50 m². Çizimde 10 m × 8 m yazıyor; en doğru. Boyu düzelt. _(10 × 5 = 50 m².)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: on_request


## L23 · Atölye 3 — Çiçeklik ve Sebze Tarhı

_Yeni iş atölyesi · bileşenler: 2a, 2b, 2c, 3a, 3c, 3e, 3ç · hata kodları: E_ADD_SIDES, E_BAD_CUT, E_BOUNDING_BOX, E_CALC, E_NO_HALF, E_PERIMETER, E_PIECE_ONLY, E_SETUP_

### 140 · Komşunun İki Katı · Azalan yardım · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2a, 3a, 3c)
- Soru: Komşu parsel 3 m × 7 m. Yeni oyun alanı onun 2 katı alanda olacak. Önce hesapla, sonra çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 4 × 3 dikdörtgen; p2: 3 × 7 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Önce siparişi hesapla (m²)** · `sayi` [order] _(gerekçe)_: **42** (`2 * rect(3,7)`) · tuzak: 20 `E_PERIMETER`; 21 `E_CALC`
  - **Siparişe göre çiz** · `tasarla` [resize]
- Çözüm: 3 × 7 = 21; 2 katı 42 m².
- Yeniden ölçüm 1: Komşu parsel 4 m × 5 m. Yeni oyun alanı onun 2 katı alanda olacak. Önce hesapla, sonra çiz. _(4 × 5 = 20; 2 katı 40 m².)_
- Yeniden ölçüm 2: Komşu parsel 4 m × 7 m. Yeni oyun alanı onun 2 katı alanda olacak. Önce hesapla, sonra çiz. _(4 × 7 = 28; 2 katı 56 m².)_
- Yeniden ölçüm 3: Komşu parsel 5 m × 6 m. Yeni oyun alanı onun 2 katı alanda olacak. Önce hesapla, sonra çiz. _(5 × 6 = 30; 2 katı 60 m².)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: on_request

### 150 · Tepeden Tabana · Azalan yardım · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: Tabanı 12 m, yüksekliği 6 m üçgen çiçekliği tepeden inen iple iki eşit parçaya böl.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: üçgen taban 12, yükseklik 6
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Eşit iki üçgen** · `bol` [cut]
- Çözüm: Her parça 6 × 6 ÷ 2 = 18 m².
- Yeniden ölçüm 1: Tabanı 10 m, yüksekliği 8 m üçgen çiçekliği tepeden inen iple iki eşit parçaya böl. _(Her parça 5 × 8 ÷ 2 = 20 m².)_
- Yeniden ölçüm 2: Tabanı 14 m, yüksekliği 4 m üçgen çiçekliği tepeden inen iple iki eşit parçaya böl. _(Her parça 7 × 4 ÷ 2 = 14 m².)_
- Yeniden ölçüm 3: Tabanı 8 m, yüksekliği 10 m üçgen çiçekliği tepeden inen iple iki eşit parçaya böl. _(Her parça 4 × 10 ÷ 2 = 20 m².)_
- İpuçları: İki üçgenin yüksekliği aynıdır. / Her parçanın alanı taban × yükseklik ÷ 2. / İstenen alanın iki katını yüksekliğe bölmek parçanın tabanını verir.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: on_request

### 154 · Köşeli Parselde Büyük Pay · Bağımsız · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: L parsel: 12 m × 8 m, köşeden 5 m × 3 m eksik. Dik iple solda 61 m² ayır.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: L: 12 × 8, eksik köşe 5 × 3
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Önce parselin tamamı (m²)** · `sayi` [order] _(gerekçe)_: **81** (`rect(12,8) - rect(5,3)`) · tuzak: 96 `E_BOUNDING_BOX`
  - **Solda 61 m²** · `bol` [cut]
- Çözüm: İp soldan 8 m: solda 61 m².
- Yeniden ölçüm 1: L parsel: 10 m × 7 m, köşeden 4 m × 3 m eksik. Dik iple solda 50 m² ayır. _(İp soldan 8 m: solda 50 m².)_
- Yeniden ölçüm 2: L parsel: 11 m × 6 m, köşeden 5 m × 2 m eksik. Dik iple solda 44 m² ayır. _(İp soldan 8 m: solda 44 m².)_
- Yeniden ölçüm 3: L parsel: 13 m × 7 m, köşeden 6 m × 4 m eksik. Dik iple solda 55 m² ayır. _(İp soldan 9 m: solda 55 m².)_
- `E_BOUNDING_BOX` → L4: Eksik köşe parsele ait değildir: parçayı büyük dikdörtgen gibi sayma.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- Yardım: none

### 157 · Üçgen Çiçeklik · Rehberli · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: 12 m²'lik üçgen çiçeklik isteniyor. Tabanı ve tepe noktasını sürükleyip çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: üçgen taban 4, yükseklik 3
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **12 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: Taban × yükseklik = 24 olan her üçgen.
- Yeniden ölçüm 1: 15 m²'lik üçgen çiçeklik isteniyor. Tabanı ve tepe noktasını sürükleyip çiz. _(Taban × yükseklik = 30 olan her üçgen.)_
- Yeniden ölçüm 2: 18 m²'lik üçgen çiçeklik isteniyor. Tabanı ve tepe noktasını sürükleyip çiz. _(Taban × yükseklik = 36 olan her üçgen.)_
- Yeniden ölçüm 3: 21 m²'lik üçgen çiçeklik isteniyor. Tabanı ve tepe noktasını sürükleyip çiz. _(Taban × yükseklik = 42 olan her üçgen.)_
- İpuçları: Üçgen, aynı tabanlı ve yükseklikli paralelkenarın yarısıdır. / Taban × yükseklik siparişin iki katı olmalı. / Tabanı seç; siparişin iki katını tabana bölünce yükseklik çıkar.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: full

### 158 · Eğik Sebze Tarhı · Rehberli · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: 20 m²'lik paralelkenar tarh isteniyor. Köşelerini sürükleyip çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: paralelkenar taban 4, yükseklik 3, eğik kenar 5
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **20 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: Taban × yükseklik = 20 olan her paralelkenar.
- Yeniden ölçüm 1: 18 m²'lik paralelkenar tarh isteniyor. Köşelerini sürükleyip çiz. _(Taban × yükseklik = 18 olan her paralelkenar.)_
- Yeniden ölçüm 2: 28 m²'lik paralelkenar tarh isteniyor. Köşelerini sürükleyip çiz. _(Taban × yükseklik = 28 olan her paralelkenar.)_
- Yeniden ölçüm 3: 32 m²'lik paralelkenar tarh isteniyor. Köşelerini sürükleyip çiz. _(Taban × yükseklik = 32 olan her paralelkenar.)_
- İpuçları: Paralelkenarda alan taban × dik yüksekliktir; eğik kenar sayılmaz. / Çarpımı siparişi veren bir taban ve yükseklik düşün. / Tabanı seç; siparişi tabana bölünce yükseklik çıkar.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: full

### 169 · Sarı Usta, Mavi Usta · Rehberli · İki Usta · kasaba

- Beceri: Aynı alanı iki ayrı parçalamayla bulup sonuçları karşılaştırma (bileşen 3a, 3c, 3ç)
- Soru: Sarı Kask dik, Mavi Kask yatay kesecek. L parseli iki yoldan da hesapla: 11 m × 7 m, eksik köşe 4 m × 3 m.
- Kasabada (`cut`): Parsel önce bir ustanın doğrultusunda, sonra öbür ustanın doğrultusunda kesilir; iki toplam yan yana durur.
- Parseller: p1: L: 11 × 7, eksik köşe 4 × 3
- Adımlar: Bir yoldan kes ve topla. → Öbür doğrultuda kes, yine topla.
- Etkileşim (cevap anahtarı):
  - **Birinci yol: kes** · `kesim` [cut]
    - Dikey kesim (soldan 7 m) — ✔ parçalar [[7, 7], [4, 4]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **Birinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **65** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; * `E_SETUP`
  - **İkinci yol: öbür doğrultuda kes** · `kesim` [cut]
    - Yatay kesim (alttan 4 m) — ✔ parçalar [[11, 4], [7, 3]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **İkinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **65** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; * `E_SETUP`
- Çözüm: Her parçalamada toplam 65 m² çıkar.
- Yeniden ölçüm 1: Sarı Kask dik, Mavi Kask yatay kesecek. L parseli iki yoldan da hesapla: 9 m × 8 m, eksik köşe 3 m × 4 m. _(Her parçalamada toplam 60 m² çıkar.)_
- Yeniden ölçüm 2: Sarı Kask dik, Mavi Kask yatay kesecek. L parseli iki yoldan da hesapla: 12 m × 6 m, eksik köşe 5 m × 2 m. _(Her parçalamada toplam 62 m² çıkar.)_
- Yeniden ölçüm 3: Sarı Kask dik, Mavi Kask yatay kesecek. L parseli iki yoldan da hesapla: 10 m × 9 m, eksik köşe 4 m × 5 m. _(Her parçalamada toplam 70 m² çıkar.)_
- İpuçları: Kesim eksik köşenin ya da girintinin bir kenarı boyunca gider. / Her parçanın alanını kendi iki kenarıyla bul, sonra topla. / İki kesim de aynı parseli kaplar; toplamlar aynı çıkmalı.
- `E_BAD_CUT` → L4: Kesim bütün parçaları dikdörtgen yapmalı.
- `E_PIECE_ONLY` → L4: Tek parça parselin tamamı değildir: bütün parçaları topla.
- `E_SETUP` → L1: Her parçanın alanını kendi iki kenarıyla bul, sonra topla.
- Yardım: full


## L24 · Atölye 4 — Çadır ve Köşe Yolu

_Yeni iş atölyesi · bileşenler: 2a, 2b, 2c, 3a, 3c, 3e, 3ç · hata kodları: E_ADD_SIDES, E_BAD_CUT, E_BOUNDING_BOX, E_CALC, E_NO_HALF, E_PERIMETER, E_PIECE_ONLY, E_SETUP_

### 143 · Köşesi Yol Olan Parsel · Bağımsız · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2a, 3a, 3c)
- Soru: 10 m × 6 m parselin 4 m × 3 m'lik köşesi yol oldu. Kalan alan kadar dikdörtgen bir parsel çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 4 × 3 dikdörtgen; p2: L: 10 × 6, eksik köşe 4 × 3
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Önce siparişi hesapla (m²)** · `sayi` [order] _(gerekçe)_: **48** (`rect(10,6) - rect(4,3)`) · tuzak: 60 `E_BOUNDING_BOX`; 36 `E_PIECE_ONLY`
  - **Siparişe göre çiz** · `tasarla` [resize]
- Çözüm: 60 − 12 = 48 m².
- Yeniden ölçüm 1: 9 m × 8 m parselin 3 m × 4 m'lik köşesi yol oldu. Kalan alan kadar dikdörtgen bir parsel çiz. _(72 − 12 = 60 m².)_
- Yeniden ölçüm 2: 11 m × 8 m parselin 4 m × 4 m'lik köşesi yol oldu. Kalan alan kadar dikdörtgen bir parsel çiz. _(88 − 16 = 72 m².)_
- Yeniden ölçüm 3: 8 m × 7 m parselin 4 m × 4 m'lik köşesi yol oldu. Kalan alan kadar dikdörtgen bir parsel çiz. _(56 − 16 = 40 m².)_
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_BOUNDING_BOX` → L4: Eksik köşe parsele ait değildir: parçayı büyük dikdörtgen gibi sayma.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- `E_PIECE_ONLY` → L4: Tek parça parselin tamamı değildir: bütün parçaları topla.
- Yardım: none

### 151 · Küçük Köşe Üçgeni · Azalan yardım · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: Tabanı 15 m, yüksekliği 8 m üçgende soldaki parça sağdakinin yarısı kadar olsun. İpi kaydır.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: üçgen taban 15, yükseklik 8
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Sol, sağın yarısı** · `bol` [cut]
- Çözüm: Sol taban 5 m: 5 × 8 ÷ 2 = 20 m².
- Yeniden ölçüm 1: Tabanı 12 m, yüksekliği 6 m üçgende soldaki parça sağdakinin yarısı kadar olsun. İpi kaydır. _(Sol taban 4 m: 4 × 6 ÷ 2 = 12 m².)_
- Yeniden ölçüm 2: Tabanı 9 m, yüksekliği 10 m üçgende soldaki parça sağdakinin yarısı kadar olsun. İpi kaydır. _(Sol taban 3 m: 3 × 10 ÷ 2 = 15 m².)_
- Yeniden ölçüm 3: Tabanı 18 m, yüksekliği 4 m üçgende soldaki parça sağdakinin yarısı kadar olsun. İpi kaydır. _(Sol taban 6 m: 6 × 4 ÷ 2 = 12 m².)_
- İpuçları: İki üçgenin yüksekliği aynıdır. / Her parçanın alanı taban × yükseklik ÷ 2. / İstenen alanın iki katını yüksekliğe bölmek parçanın tabanını verir.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: on_request

### 159 · Tabanı Sabit Çadır · Azalan yardım · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: Çadır zemininin tabanı 8 m ve değişmiyor. Alan 28 m² olsun: tepe noktasını ayarla.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: üçgen taban 8, yükseklik 2
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **28 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: 8 × 7 ÷ 2 = 28 m².
- Yeniden ölçüm 1: Çadır zemininin tabanı 6 m ve değişmiyor. Alan 27 m² olsun: tepe noktasını ayarla. _(6 × 9 ÷ 2 = 27 m².)_
- Yeniden ölçüm 2: Çadır zemininin tabanı 10 m ve değişmiyor. Alan 35 m² olsun: tepe noktasını ayarla. _(10 × 7 ÷ 2 = 35 m².)_
- Yeniden ölçüm 3: Çadır zemininin tabanı 12 m ve değişmiyor. Alan 30 m² olsun: tepe noktasını ayarla. _(12 × 5 ÷ 2 = 30 m².)_
- İpuçları: Üçgen, aynı tabanlı ve yükseklikli paralelkenarın yarısıdır. / Taban × yükseklik siparişin iki katı olmalı. / Tabanı seç; siparişin iki katını tabana bölünce yükseklik çıkar.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: on_request

### 160 · Yüksekliği Sabit Yelken · Azalan yardım · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: Yelken gölgeliğin yüksekliği 6 m ve değişmiyor. 27 m² olması için tabanı ayarla.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: üçgen taban 3, yükseklik 6
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **27 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: 9 × 6 ÷ 2 = 27 m².
- Yeniden ölçüm 1: Yelken gölgeliğin yüksekliği 4 m ve değişmiyor. 16 m² olması için tabanı ayarla. _(8 × 4 ÷ 2 = 16 m².)_
- Yeniden ölçüm 2: Yelken gölgeliğin yüksekliği 8 m ve değişmiyor. 36 m² olması için tabanı ayarla. _(9 × 8 ÷ 2 = 36 m².)_
- Yeniden ölçüm 3: Yelken gölgeliğin yüksekliği 5 m ve değişmiyor. 20 m² olması için tabanı ayarla. _(8 × 5 ÷ 2 = 20 m².)_
- İpuçları: Üçgen, aynı tabanlı ve yükseklikli paralelkenarın yarısıdır. / Taban × yükseklik siparişin iki katı olmalı. / Tabanı seç; siparişin iki katını tabana bölünce yükseklik çıkar.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: on_request

### 170 · Kesim Yarışması · Azalan yardım · İki Usta · kasaba

- Beceri: Aynı alanı iki ayrı parçalamayla bulup sonuçları karşılaştırma (bileşen 3a, 3c, 3ç)
- Soru: 13 m × 9 m L parselin eksik köşesi 6 m × 4 m. Önce yatay, sonra dik keserek iki kez hesapla.
- Kasabada (`cut`): Parsel önce bir ustanın doğrultusunda, sonra öbür ustanın doğrultusunda kesilir; iki toplam yan yana durur.
- Parseller: p1: L: 13 × 9, eksik köşe 6 × 4
- Adımlar: Bir yoldan kes ve topla. → Öbür doğrultuda kes, yine topla.
- Etkileşim (cevap anahtarı):
  - **Birinci yol: kes** · `kesim` [cut]
    - Yatay kesim (alttan 5 m) — ✔ parçalar [[13, 5], [7, 4]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **Birinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **93** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; * `E_SETUP`
  - **İkinci yol: öbür doğrultuda kes** · `kesim` [cut]
    - Dikey kesim (soldan 7 m) — ✔ parçalar [[7, 9], [6, 5]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **İkinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **93** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; * `E_SETUP`
- Çözüm: Her parçalamada toplam 93 m² çıkar.
- Yeniden ölçüm 1: 14 m × 8 m L parselin eksik köşesi 5 m × 3 m. Önce yatay, sonra dik keserek iki kez hesapla. _(Her parçalamada toplam 97 m² çıkar.)_
- Yeniden ölçüm 2: 11 m × 10 m L parselin eksik köşesi 6 m × 5 m. Önce yatay, sonra dik keserek iki kez hesapla. _(Her parçalamada toplam 80 m² çıkar.)_
- Yeniden ölçüm 3: 15 m × 7 m L parselin eksik köşesi 7 m × 3 m. Önce yatay, sonra dik keserek iki kez hesapla. _(Her parçalamada toplam 84 m² çıkar.)_
- İpuçları: Kesim eksik köşenin ya da girintinin bir kenarı boyunca gider. / Her parçanın alanını kendi iki kenarıyla bul, sonra topla. / İki kesim de aynı parseli kaplar; toplamlar aynı çıkmalı.
- `E_BAD_CUT` → L4: Kesim bütün parçaları dikdörtgen yapmalı.
- `E_PIECE_ONLY` → L4: Tek parça parselin tamamı değildir: bütün parçaları topla.
- `E_SETUP` → L1: Her parçanın alanını kendi iki kenarıyla bul, sonra topla.
- Yardım: on_request

### 180 · Plana Uymayan Kopya · Bağımsız · Çizim Masası · kasaba

- Beceri: Hatalı çizimde hangi ölçünün nasıl değişeceğini bulma (bileşen 2a, 3a, 3c)
- Soru: 10 m × 11 m planın 4 m × 5 m köşesi yoktur. Aynı alanlı kopya 15 m × 8 m çizilmiş; eni doğru. Düzelt.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 15 × 8 dikdörtgen; p2: L: 10 × 11, eksik köşe 4 × 5
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Önce planın alanı (m²)** · `sayi` [order] _(gerekçe)_: **90** (`rect(10,11) - rect(4,5)`) · tuzak: 110 `E_BOUNDING_BOX`
  - **Çizimi siparişe uydur** · `tasarla` [resize]
- Çözüm: 110 − 20 = 90 m²; 15 × 6 = 90.
- Yeniden ölçüm 1: 9 m × 10 m planın 3 m × 5 m köşesi yoktur. Aynı alanlı kopya 15 m × 7 m çizilmiş; eni doğru. Düzelt. _(90 − 15 = 75 m²; 15 × 5 = 75.)_
- Yeniden ölçüm 2: 10 m × 8 m planın 4 m × 4 m köşesi yoktur. Aynı alanlı kopya 8 m × 10 m çizilmiş; eni doğru. Düzelt. _(80 − 16 = 64 m²; 8 × 8 = 64.)_
- Yeniden ölçüm 3: 12 m × 7 m planın 4 m × 3 m köşesi yoktur. Aynı alanlı kopya 12 m × 8 m çizilmiş; eni doğru. Düzelt. _(84 − 12 = 72 m²; 12 × 6 = 72.)_
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_BOUNDING_BOX` → L4: Eksik köşe parsele ait değildir: parçayı büyük dikdörtgen gibi sayma.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: none


## L25 · Atölye 5 — Rampa ve Girinti

_Yeni iş atölyesi · bileşenler: 2a, 2b, 2c, 3a, 3c, 3e, 3ç · hata kodları: E_ADD_SIDES, E_BAD_CUT, E_BOUNDING_BOX, E_CALC, E_NO_HALF, E_PERIMETER, E_PIECE_ONLY, E_SETUP_

### 139 · İki Komşu, İki Biçim · Azalan yardım · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2a, 3a, 3c)
- Soru: İki komşu 18'er m² istiyor ama parselleri aynı biçimde olmasın. İkisini sırayla çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 4 × 3 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Birinci komşunun parseli** · `tasarla` [resize]
  - **İkinci komşuya başka biçim** · `tasarla` [resize]
- Çözüm: Aynı 18 m² için iki farklı çarpan ikilisi.
- Yeniden ölçüm 1: İki komşu 20'şer m² istiyor ama parselleri aynı biçimde olmasın. İkisini sırayla çiz. _(Aynı 20 m² için iki farklı çarpan ikilisi.)_
- Yeniden ölçüm 2: İki komşu 24'er m² istiyor ama parselleri aynı biçimde olmasın. İkisini sırayla çiz. _(Aynı 24 m² için iki farklı çarpan ikilisi.)_
- Yeniden ölçüm 3: İki komşu 30'ar m² istiyor ama parselleri aynı biçimde olmasın. İkisini sırayla çiz. _(Aynı 30 m² için iki farklı çarpan ikilisi.)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: on_request

### 152 · Eğik İp · Bağımsız · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: Tabanı 14 m, yüksekliği 5 m paralelkenarda, eğik kenara paralel iple solda 30 m² ayır.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: paralelkenar taban 14, yükseklik 5, eğik kenar 13
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Önce parselin tamamı (m²)** · `sayi` [order] _(gerekçe)_: **70** (`rect(14,5)`) · tuzak: 35 `E_NO_HALF`
  - **Solda 30 m²** · `bol` [cut]
- Çözüm: Sol parça tabanı 6 m paralelkenar: 6 × 5 = 30 m².
- Yeniden ölçüm 1: Tabanı 12 m, yüksekliği 4 m paralelkenarda, eğik kenara paralel iple solda 28 m² ayır. _(Sol parça tabanı 7 m paralelkenar: 7 × 4 = 28 m².)_
- Yeniden ölçüm 2: Tabanı 11 m, yüksekliği 8 m paralelkenarda, eğik kenara paralel iple solda 32 m² ayır. _(Sol parça tabanı 4 m paralelkenar: 4 × 8 = 32 m².)_
- Yeniden ölçüm 3: Tabanı 13 m, yüksekliği 6 m paralelkenarda, eğik kenara paralel iple solda 48 m² ayır. _(Sol parça tabanı 8 m paralelkenar: 8 × 6 = 48 m².)_
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: none

### 155 · Alttan Pay · Bağımsız · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: L parsel: 10 m × 9 m, köşeden 4 m × 4 m eksik. Yatay iple altta 56 m² ayır.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: L: 10 × 9, eksik köşe 4 × 4
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Önce parselin tamamı (m²)** · `sayi` [order] _(gerekçe)_: **74** (`rect(10,9) - rect(4,4)`) · tuzak: 90 `E_BOUNDING_BOX`
  - **Altta 56 m²** · `bol` [cut]
- Çözüm: İp alttan 6 m: altta 56 m².
- Yeniden ölçüm 1: L parsel: 9 m × 8 m, köşeden 3 m × 3 m eksik. Yatay iple altta 51 m² ayır. _(İp alttan 6 m: altta 51 m².)_
- Yeniden ölçüm 2: L parsel: 12 m × 7 m, köşeden 5 m × 3 m eksik. Yatay iple altta 55 m² ayır. _(İp alttan 5 m: altta 55 m².)_
- Yeniden ölçüm 3: L parsel: 8 m × 10 m, köşeden 4 m × 5 m eksik. Yatay iple altta 48 m² ayır. _(İp alttan 7 m: altta 48 m².)_
- `E_BOUNDING_BOX` → L4: Eksik köşe parsele ait değildir: parçayı büyük dikdörtgen gibi sayma.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- Yardım: none

### 161 · Tabanı Sabit Rampa · Azalan yardım · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: Paralelkenar rampanın tabanı 7 m. 42 m² olsun: yüksekliği ayarla.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: paralelkenar taban 7, yükseklik 2, eğik kenar 5
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **42 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: 7 × 6 = 42 m².
- Yeniden ölçüm 1: Paralelkenar rampanın tabanı 8 m. 40 m² olsun: yüksekliği ayarla. _(8 × 5 = 40 m².)_
- Yeniden ölçüm 2: Paralelkenar rampanın tabanı 6 m. 54 m² olsun: yüksekliği ayarla. _(6 × 9 = 54 m².)_
- Yeniden ölçüm 3: Paralelkenar rampanın tabanı 9 m. 36 m² olsun: yüksekliği ayarla. _(9 × 4 = 36 m².)_
- İpuçları: Paralelkenarda alan taban × dik yüksekliktir; eğik kenar sayılmaz. / Çarpımı siparişi veren bir taban ve yükseklik düşün. / Tabanı seç; siparişi tabana bölünce yükseklik çıkar.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: on_request

### 162 · Yüksekliği Sabit Park Yolu · Azalan yardım · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: Eğik park yerinin yüksekliği 8 m. 72 m² olsun: tabanı ayarla.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: paralelkenar taban 3, yükseklik 8, eğik kenar 15
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **72 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: 9 × 8 = 72 m².
- Yeniden ölçüm 1: Eğik park yerinin yüksekliği 5 m. 55 m² olsun: tabanı ayarla. _(11 × 5 = 55 m².)_
- Yeniden ölçüm 2: Eğik park yerinin yüksekliği 7 m. 63 m² olsun: tabanı ayarla. _(9 × 7 = 63 m².)_
- Yeniden ölçüm 3: Eğik park yerinin yüksekliği 6 m. 48 m² olsun: tabanı ayarla. _(8 × 6 = 48 m².)_
- İpuçları: Paralelkenarda alan taban × dik yüksekliktir; eğik kenar sayılmaz. / Çarpımı siparişi veren bir taban ve yükseklik düşün. / Tabanı seç; siparişi tabana bölünce yükseklik çıkar.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: on_request

### 171 · Üç Yoldan Aynı · Bağımsız · İki Usta · kasaba

- Beceri: Aynı alanı iki ayrı parçalamayla bulup sonuçları karşılaştırma (bileşen 3a, 3c, 3ç)
- Soru: 12 m × 11 m L parselin eksik köşesi 5 m × 6 m. İki kesimle hesapla, sonra çıkararak doğrula.
- Kasabada (`cut`): Parsel önce bir ustanın doğrultusunda, sonra öbür ustanın doğrultusunda kesilir; iki toplam yan yana durur.
- Parseller: p1: L: 12 × 11, eksik köşe 5 × 6
- Adımlar: Bir yoldan kes ve topla. → Öbür doğrultuda kes, yine topla.
- Etkileşim (cevap anahtarı):
  - **Birinci yol: kes** · `kesim` [cut]
    - Dikey kesim (soldan 7 m) — ✔ parçalar [[7, 11], [5, 5]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **Birinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **102** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; * `E_SETUP`
  - **İkinci yol: öbür doğrultuda kes** · `kesim` [cut]
    - Yatay kesim (alttan 5 m) — ✔ parçalar [[12, 5], [7, 6]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **İkinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **102** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; * `E_SETUP`
  - **Üçüncü yol: büyükten eksiği çıkar (m²)** · `sayi` [order] _(gerekçe)_: **102** (`rect(12,11) - rect(5,6)`) · tuzak: 132 `E_BOUNDING_BOX`
- Çözüm: Her parçalamada toplam 102 m² çıkar.
- Yeniden ölçüm 1: 13 m × 8 m L parselin eksik köşesi 4 m × 5 m. İki kesimle hesapla, sonra çıkararak doğrula. _(Her parçalamada toplam 84 m² çıkar.)_
- Yeniden ölçüm 2: 10 m × 12 m L parselin eksik köşesi 6 m × 4 m. İki kesimle hesapla, sonra çıkararak doğrula. _(Her parçalamada toplam 96 m² çıkar.)_
- Yeniden ölçüm 3: 14 m × 9 m L parselin eksik köşesi 8 m × 3 m. İki kesimle hesapla, sonra çıkararak doğrula. _(Her parçalamada toplam 102 m² çıkar.)_
- `E_BAD_CUT` → L4: Kesim bütün parçaları dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik köşe parsele ait değildir: parçayı büyük dikdörtgen gibi sayma.
- `E_PIECE_ONLY` → L4: Tek parça parselin tamamı değildir: bütün parçaları topla.
- `E_SETUP` → L1: Her parçanın alanını kendi iki kenarıyla bul, sonra topla.
- Yardım: none


## L26 · Atölye 6 — Kıyı Siparişleri

_Yeni iş atölyesi · bileşenler: 2a, 2b, 2c, 3a, 3c, 3e, 3ç · hata kodları: E_ADD_SIDES, E_BAD_CUT, E_BOUNDING_BOX, E_CALC, E_NO_HALF, E_PERIMETER, E_PIECE_ONLY, E_SETUP_

### 142 · Havuzdan Kalan Kadar · Bağımsız · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2a, 3a, 3c)
- Soru: 9 m × 7 m parkın ortasında 3 m × 3 m havuz var. Çim alanı kadar yeni bir parsel çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 4 × 3 dikdörtgen; p2: 9 × 7, havuz 3 × 3
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Önce siparişi hesapla (m²)** · `sayi` [order] _(gerekçe)_: **54** (`rect(9,7) - rect(3,3)`) · tuzak: 63 `E_CALC`; 72 `E_CALC`
  - **Siparişe göre çiz** · `tasarla` [resize]
- Çözüm: 63 − 9 = 54 m².
- Yeniden ölçüm 1: 10 m × 8 m parkın ortasında 4 m × 4 m havuz var. Çim alanı kadar yeni bir parsel çiz. _(80 − 16 = 64 m².)_
- Yeniden ölçüm 2: 9 m × 6 m parkın ortasında 3 m × 2 m havuz var. Çim alanı kadar yeni bir parsel çiz. _(54 − 6 = 48 m².)_
- Yeniden ölçüm 3: 8 m × 8 m parkın ortasında 2 m × 4 m havuz var. Çim alanı kadar yeni bir parsel çiz. _(64 − 8 = 56 m².)_
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: none

### 156 · Girintili Parselin Ortası · Bağımsız · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: U parsel: 12 m × 7 m, üstte soldan 4 m sonra 4 m × 3 m girinti. Dik iple iki eşit parçaya böl.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: U: 12 × 7, girinti 4 × 3 (soldan 4)
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Önce parselin tamamı (m²)** · `sayi` [order] _(gerekçe)_: **72** (`rect(12,7) - rect(4,3)`) · tuzak: 84 `E_BOUNDING_BOX`
  - **Eşit iki parça** · `bol` [cut]
- Çözüm: Toplam 72; ip soldan 6 m.
- Yeniden ölçüm 1: U parsel: 10 m × 6 m, üstte soldan 3 m sonra 4 m × 2 m girinti. Dik iple iki eşit parçaya böl. _(Toplam 52; ip soldan 5 m.)_
- Yeniden ölçüm 2: U parsel: 14 m × 8 m, üstte soldan 4 m sonra 6 m × 3 m girinti. Dik iple iki eşit parçaya böl. _(Toplam 94; ip soldan 7 m.)_
- Yeniden ölçüm 3: U parsel: 16 m × 6 m, üstte soldan 5 m sonra 6 m × 2 m girinti. Dik iple iki eşit parçaya böl. _(Toplam 84; ip soldan 8 m.)_
- `E_BOUNDING_BOX` → L4: Eksik köşe parsele ait değildir: parçayı büyük dikdörtgen gibi sayma.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- Yardım: none

### 163 · Dikdörtgenden Üçgene · Azalan yardım · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: 4 m × 7 m parselle aynı alanda üçgen bir havuz kenarı çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: üçgen taban 4, yükseklik 3; p2: 4 × 7 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Önce siparişi hesapla (m²)** · `sayi` [order] _(gerekçe)_: **28** (`rect(4,7)`) · tuzak: 22 `E_PERIMETER`
  - **Siparişe göre çiz** · `tasarla` [resize]
- Çözüm: Taban × yükseklik = 56 olan üçgen 28 m² olur.
- Yeniden ölçüm 1: 5 m × 6 m parselle aynı alanda üçgen bir havuz kenarı çiz. _(Taban × yükseklik = 60 olan üçgen 30 m² olur.)_
- Yeniden ölçüm 2: 6 m × 6 m parselle aynı alanda üçgen bir havuz kenarı çiz. _(Taban × yükseklik = 72 olan üçgen 36 m² olur.)_
- Yeniden ölçüm 3: 3 m × 8 m parselle aynı alanda üçgen bir havuz kenarı çiz. _(Taban × yükseklik = 48 olan üçgen 24 m² olur.)_
- İpuçları: Üçgen, aynı tabanlı ve yükseklikli paralelkenarın yarısıdır. / Taban × yükseklik siparişin iki katı olmalı. / Tabanı seç; siparişin iki katını tabana bölünce yükseklik çıkar.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: on_request

### 164 · Eğik Ama Eşit · Azalan yardım · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: 5 m × 8 m parselle aynı alanda, ölçüleri farklı ve yana yatık bir paralelkenar çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: paralelkenar taban 4, yükseklik 3, eğik kenar 5; p2: 5 × 8 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Önce siparişi hesapla (m²)** · `sayi` [order] _(gerekçe)_: **40** (`rect(5,8)`) · tuzak: 26 `E_PERIMETER`
  - **Siparişe göre çiz** · `tasarla` [resize]
- Çözüm: Taban × yükseklik = 40; ölçüler 5 ve 8 değil.
- Yeniden ölçüm 1: 4 m × 9 m parselle aynı alanda, ölçüleri farklı ve yana yatık bir paralelkenar çiz. _(Taban × yükseklik = 36; ölçüler 4 ve 9 değil.)_
- Yeniden ölçüm 2: 6 m × 8 m parselle aynı alanda, ölçüleri farklı ve yana yatık bir paralelkenar çiz. _(Taban × yükseklik = 48; ölçüler 6 ve 8 değil.)_
- Yeniden ölçüm 3: 4 m × 6 m parselle aynı alanda, ölçüleri farklı ve yana yatık bir paralelkenar çiz. _(Taban × yükseklik = 24; ölçüler 4 ve 6 değil.)_
- İpuçları: Paralelkenarda alan taban × dik yüksekliktir; eğik kenar sayılmaz. / Çarpımı siparişi veren bir taban ve yükseklik düşün. / Tabanı seç; siparişi tabana bölünce yükseklik çıkar.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: on_request

### 172 · Girintili Avlu · Azalan yardım · İki Usta · kasaba

- Beceri: Aynı alanı iki ayrı parçalamayla bulup sonuçları karşılaştırma (bileşen 3a, 3c, 3ç)
- Soru: U biçimli avlu: 12 m × 8 m, soldan 4 m sonra 4 m × 3 m girinti. Önce tek yatay kesim, sonra iki dik kesimle hesapla.
- Kasabada (`cut`): Parsel önce bir ustanın doğrultusunda, sonra öbür ustanın doğrultusunda kesilir; iki toplam yan yana durur.
- Parseller: p1: U: 12 × 8, girinti 4 × 3 (soldan 4)
- Adımlar: Bir yoldan kes ve topla. → Öbür doğrultuda kes, yine topla.
- Etkileşim (cevap anahtarı):
  - **Birinci yol: kes** · `kesim` [cut]
    - Yatay kesim (alttan 5 m) — ✔ parçalar [[12, 5], [4, 3], [4, 3]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **Birinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **84** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; p2w*p2h `E_PIECE_ONLY`; * `E_SETUP`
  - **İkinci yol: öbür doğrultuda kes** · `kesim` [cut]
    - Dikey kesim (soldan 4 m) — ✔ parçalar [[4, 8], [4, 5], [4, 8]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **İkinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **84** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; p2w*p2h `E_PIECE_ONLY`; * `E_SETUP`
- Çözüm: Her parçalamada toplam 84 m² çıkar.
- Yeniden ölçüm 1: U biçimli avlu: 10 m × 7 m, soldan 3 m sonra 4 m × 3 m girinti. Önce tek yatay kesim, sonra iki dik kesimle hesapla. _(Her parçalamada toplam 58 m² çıkar.)_
- Yeniden ölçüm 2: U biçimli avlu: 14 m × 9 m, soldan 5 m sonra 4 m × 4 m girinti. Önce tek yatay kesim, sonra iki dik kesimle hesapla. _(Her parçalamada toplam 110 m² çıkar.)_
- Yeniden ölçüm 3: U biçimli avlu: 11 m × 8 m, soldan 4 m sonra 3 m × 5 m girinti. Önce tek yatay kesim, sonra iki dik kesimle hesapla. _(Her parçalamada toplam 73 m² çıkar.)_
- İpuçları: Kesim eksik köşenin ya da girintinin bir kenarı boyunca gider. / Her parçanın alanını kendi iki kenarıyla bul, sonra topla. / İki kesim de aynı parseli kaplar; toplamlar aynı çıkmalı.
- `E_BAD_CUT` → L4: Kesim bütün parçaları dikdörtgen yapmalı.
- `E_PIECE_ONLY` → L4: Tek parça parselin tamamı değildir: bütün parçaları topla.
- `E_SETUP` → L1: Her parçanın alanını kendi iki kenarıyla bul, sonra topla.
- Yardım: on_request

### 178 · Üçgende Yanlış Yükseklik · Azalan yardım · Çizim Masası · kasaba

- Beceri: Hatalı çizimde hangi ölçünün nasıl değişeceğini bulma (bileşen 2a, 3a, 3c)
- Soru: Sipariş 35 m²'lik üçgen. Çizimde taban 10 m doğru, yükseklik 5 m yanlış. Yüksekliği düzelt.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: üçgen taban 10, yükseklik 5
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Çizimi siparişe uydur** · `tasarla` [resize]
- Çözüm: 10 × 7 ÷ 2 = 35 m².
- Yeniden ölçüm 1: Sipariş 24 m²'lik üçgen. Çizimde taban 8 m doğru, yükseklik 4 m yanlış. Yüksekliği düzelt. _(8 × 6 ÷ 2 = 24 m².)_
- Yeniden ölçüm 2: Sipariş 48 m²'lik üçgen. Çizimde taban 12 m doğru, yükseklik 5 m yanlış. Yüksekliği düzelt. _(12 × 8 ÷ 2 = 48 m².)_
- Yeniden ölçüm 3: Sipariş 27 m²'lik üçgen. Çizimde taban 6 m doğru, yükseklik 4 m yanlış. Yüksekliği düzelt. _(6 × 9 ÷ 2 = 27 m².)_
- İpuçları: Üçgen, aynı tabanlı ve yükseklikli paralelkenarın yarısıdır. / Taban × yükseklik siparişin iki katı olmalı. / Tabanı seç; siparişin iki katını tabana bölünce yükseklik çıkar.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: on_request


## L27 · Atölye 7 — Teras ve Kale

_Yeni iş atölyesi · bileşenler: 2a, 2b, 2c, 3a, 3c, 3e, 3ç · hata kodları: E_BAD_CUT, E_CALC, E_NO_HALF, E_PERIMETER, E_PIECE_ONLY, E_SETUP_

### 144 · Yana Yatık Tarh · Bağımsız · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2b, 2c, 3c)
- Soru: 30 m²'lik tarh yana yatık olsun: dik köşesi olmayan bir paralelkenar çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: paralelkenar taban 4, yükseklik 3, eğik kenar 5
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Aynı taban ve yükseklikli dikdörtgen kaç m² olmalı?** · `sayi` [order] _(gerekçe)_: **30** (`30`)
  - **30 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: Üst kenarı yana kaymış, taban × yükseklik = 30.
- Yeniden ölçüm 1: 24 m²'lik tarh yana yatık olsun: dik köşesi olmayan bir paralelkenar çiz. _(Üst kenarı yana kaymış, taban × yükseklik = 24.)_
- Yeniden ölçüm 2: 35 m²'lik tarh yana yatık olsun: dik köşesi olmayan bir paralelkenar çiz. _(Üst kenarı yana kaymış, taban × yükseklik = 35.)_
- Yeniden ölçüm 3: 45 m²'lik tarh yana yatık olsun: dik köşesi olmayan bir paralelkenar çiz. _(Üst kenarı yana kaymış, taban × yükseklik = 45.)_
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: none

### 153 · Yarı Yarıya Tarh · Bağımsız · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: Tabanı 12 m, yüksekliği 7 m paralelkenar tarhı eğik iple iki eşit parçaya böl.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: paralelkenar taban 12, yükseklik 7, eğik kenar 25
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Önce parselin tamamı (m²)** · `sayi` [order] _(gerekçe)_: **84** (`rect(12,7)`) · tuzak: 42 `E_NO_HALF`; 74 `E_PERIMETER`
  - **Eşit iki parça** · `bol` [cut]
- Çözüm: 6 × 7 = 42 m²: ip tabanın ortasından geçer.
- Yeniden ölçüm 1: Tabanı 10 m, yüksekliği 4 m paralelkenar tarhı eğik iple iki eşit parçaya böl. _(5 × 4 = 20 m²: ip tabanın ortasından geçer.)_
- Yeniden ölçüm 2: Tabanı 8 m, yüksekliği 8 m paralelkenar tarhı eğik iple iki eşit parçaya böl. _(4 × 8 = 32 m²: ip tabanın ortasından geçer.)_
- Yeniden ölçüm 3: Tabanı 14 m, yüksekliği 6 m paralelkenar tarhı eğik iple iki eşit parçaya böl. _(7 × 6 = 42 m²: ip tabanın ortasından geçer.)_
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: none

### 165 · Paralelkenardan Üçgene · Bağımsız · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: Tabanı 8 m, yüksekliği 5 m paralelkenarla aynı alanda bir üçgen çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: üçgen taban 4, yükseklik 3; p2: paralelkenar taban 8, yükseklik 5, eğik kenar 13
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Önce siparişi hesapla (m²)** · `sayi` [order] _(gerekçe)_: **40** (`para(8,5)`) · tuzak: 20 `E_NO_HALF`
  - **Siparişe göre çiz** · `tasarla` [resize]
- Çözüm: Taban × yükseklik = 80 olan üçgen.
- Yeniden ölçüm 1: Tabanı 6 m, yüksekliği 4 m paralelkenarla aynı alanda bir üçgen çiz. _(Taban × yükseklik = 48 olan üçgen.)_
- Yeniden ölçüm 2: Tabanı 7 m, yüksekliği 6 m paralelkenarla aynı alanda bir üçgen çiz. _(Taban × yükseklik = 84 olan üçgen.)_
- Yeniden ölçüm 3: Tabanı 9 m, yüksekliği 4 m paralelkenarla aynı alanda bir üçgen çiz. _(Taban × yükseklik = 72 olan üçgen.)_
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: none

### 166 · Üçgenden Paralelkenara · Bağımsız · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: Tabanı 12 m, yüksekliği 7 m üçgenle aynı alanda bir paralelkenar çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: paralelkenar taban 4, yükseklik 3, eğik kenar 5; p2: üçgen taban 12, yükseklik 7
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Önce siparişi hesapla (m²)** · `sayi` [order] _(gerekçe)_: **42** (`tri(12,7)`) · tuzak: 84 `E_NO_HALF`
  - **Siparişe göre çiz** · `tasarla` [resize]
- Çözüm: Taban × yükseklik = 42 olan paralelkenar.
- Yeniden ölçüm 1: Tabanı 10 m, yüksekliği 6 m üçgenle aynı alanda bir paralelkenar çiz. _(Taban × yükseklik = 30 olan paralelkenar.)_
- Yeniden ölçüm 2: Tabanı 8 m, yüksekliği 9 m üçgenle aynı alanda bir paralelkenar çiz. _(Taban × yükseklik = 36 olan paralelkenar.)_
- Yeniden ölçüm 3: Tabanı 11 m, yüksekliği 6 m üçgenle aynı alanda bir paralelkenar çiz. _(Taban × yükseklik = 33 olan paralelkenar.)_
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: none

### 173 · İki Kuleli Kale · Azalan yardım · İki Usta · kasaba

- Beceri: Aynı alanı iki ayrı parçalamayla bulup sonuçları karşılaştırma (bileşen 3a, 3c, 3ç)
- Soru: U biçimli kale bahçesi 13 m × 9 m; girinti 5 m × 4 m, soldan 4 m sonra. Dik ve yatay kesip karşılaştır.
- Kasabada (`cut`): Parsel önce bir ustanın doğrultusunda, sonra öbür ustanın doğrultusunda kesilir; iki toplam yan yana durur.
- Parseller: p1: U: 13 × 9, girinti 5 × 4 (soldan 4)
- Adımlar: Bir yoldan kes ve topla. → Öbür doğrultuda kes, yine topla.
- Etkileşim (cevap anahtarı):
  - **Birinci yol: kes** · `kesim` [cut]
    - Dikey kesim (soldan 4 m) — ✔ parçalar [[4, 9], [5, 5], [4, 9]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **Birinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **97** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; p2w*p2h `E_PIECE_ONLY`; * `E_SETUP`
  - **İkinci yol: öbür doğrultuda kes** · `kesim` [cut]
    - Yatay kesim (alttan 5 m) — ✔ parçalar [[13, 5], [4, 4], [4, 4]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **İkinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **97** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; p2w*p2h `E_PIECE_ONLY`; * `E_SETUP`
- Çözüm: Her parçalamada toplam 97 m² çıkar.
- Yeniden ölçüm 1: U biçimli kale bahçesi 12 m × 10 m; girinti 5 m × 4 m, soldan 3 m sonra. Dik ve yatay kesip karşılaştır. _(Her parçalamada toplam 100 m² çıkar.)_
- Yeniden ölçüm 2: U biçimli kale bahçesi 15 m × 8 m; girinti 4 m × 3 m, soldan 6 m sonra. Dik ve yatay kesip karşılaştır. _(Her parçalamada toplam 108 m² çıkar.)_
- Yeniden ölçüm 3: U biçimli kale bahçesi 11 m × 9 m; girinti 4 m × 5 m, soldan 3 m sonra. Dik ve yatay kesip karşılaştır. _(Her parçalamada toplam 79 m² çıkar.)_
- İpuçları: Kesim eksik köşenin ya da girintinin bir kenarı boyunca gider. / Her parçanın alanını kendi iki kenarıyla bul, sonra topla. / İki kesim de aynı parseli kaplar; toplamlar aynı çıkmalı.
- `E_BAD_CUT` → L4: Kesim bütün parçaları dikdörtgen yapmalı.
- `E_PIECE_ONLY` → L4: Tek parça parselin tamamı değildir: bütün parçaları topla.
- `E_SETUP` → L1: Her parçanın alanını kendi iki kenarıyla bul, sonra topla.
- Yardım: on_request

### 179 · Paralelkenarda Yanlış Taban · Azalan yardım · Çizim Masası · kasaba

- Beceri: Hatalı çizimde hangi ölçünün nasıl değişeceğini bulma (bileşen 2a, 3a, 3c)
- Soru: Sipariş 54 m²'lik paralelkenar. Yükseklik 6 m doğru, taban 5 m yanlış çizilmiş. Düzelt.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: paralelkenar taban 5, yükseklik 6, eğik kenar 10
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Çizimi siparişe uydur** · `tasarla` [resize]
- Çözüm: 9 × 6 = 54 m².
- Yeniden ölçüm 1: Sipariş 45 m²'lik paralelkenar. Yükseklik 5 m doğru, taban 7 m yanlış çizilmiş. Düzelt. _(9 × 5 = 45 m².)_
- Yeniden ölçüm 2: Sipariş 64 m²'lik paralelkenar. Yükseklik 8 m doğru, taban 4 m yanlış çizilmiş. Düzelt. _(8 × 8 = 64 m².)_
- Yeniden ölçüm 3: Sipariş 44 m²'lik paralelkenar. Yükseklik 4 m doğru, taban 6 m yanlış çizilmiş. Düzelt. _(11 × 4 = 44 m².)_
- İpuçları: Paralelkenarda alan taban × dik yüksekliktir; eğik kenar sayılmaz. / Çarpımı siparişi veren bir taban ve yükseklik düşün. / Tabanı seç; siparişi tabana bölünce yükseklik çıkar.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: on_request


## L28 · Atölye 8 — Flama ve Son Hazırlık

_Yeni iş atölyesi · bileşenler: 2a, 2b, 2c, 3a, 3c, 3e, 3ç · hata kodları: E_ADD_SIDES, E_BAD_CUT, E_BOUNDING_BOX, E_CALC, E_NO_HALF, E_PERIMETER, E_PIECE_ONLY, E_SETUP_

### 138 · Duvarlar Arasındaki Sera · Azalan yardım · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2a, 3a, 3c)
- Soru: Sera iki duvarın arasına yapılacak: hiçbir kenar 8 m'yi geçmesin. 40 m²'lik parseli çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: 4 × 3 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **40 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: Kenarları 8 m sınırını aşmayan, 40 m²lik parsel.
- Yeniden ölçüm 1: Sera iki duvarın arasına yapılacak: hiçbir kenar 7 m'yi geçmesin. 42 m²'lik parseli çiz. _(Kenarları 7 m sınırını aşmayan, 42 m²lik parsel.)_
- Yeniden ölçüm 2: Sera iki duvarın arasına yapılacak: hiçbir kenar 9 m'yi geçmesin. 45 m²'lik parseli çiz. _(Kenarları 9 m sınırını aşmayan, 45 m²lik parsel.)_
- Yeniden ölçüm 3: Sera iki duvarın arasına yapılacak: hiçbir kenar 9 m'yi geçmesin. 54 m²'lik parseli çiz. _(Kenarları 9 m sınırını aşmayan, 54 m²lik parsel.)_
- İpuçları: Alan, bir sıradaki kare sayısı ile sıra sayısının çarpımıdır. / Siparişi veren iki çarpan düşün; koşulu da oku. / Bir kenarı seç; siparişi o kenara bölünce öbür kenar çıkar.
- `E_ADD_SIDES` → L1: İki kenarı toplamak alanı vermez. Her sırada kaç kare olduğunu sıra sayısıyla çarp.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_PERIMETER` → L1: Kenarların toplamı çevredir. Alan, parselin içini kaplayan karelerdir: bir sıradaki kare × sıra sayısı.
- Yardım: on_request

### 141 · Dik Köşeli Tarh · Bağımsız · Çizim Masası · kasaba

- Beceri: Verilen alana ve koşula uyan parsel çizme (bileşen 2b, 2c, 3c)
- Soru: 24 m²'lik üçgen tarhın bir köşesi dik olacak. Tepe noktasını ve tabanı sürükleyip çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: üçgen taban 4, yükseklik 3
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Çizmeden önce: taban × yükseklik kaç olmalı?** · `sayi` [order] _(gerekçe)_: **48** (`24 * 2`) · tuzak: 24 `E_NO_HALF`
  - **24 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: Tepesi taban ucunun tam üstünde, taban × yükseklik = 48.
- Yeniden ölçüm 1: 15 m²'lik üçgen tarhın bir köşesi dik olacak. Tepe noktasını ve tabanı sürükleyip çiz. _(Tepesi taban ucunun tam üstünde, taban × yükseklik = 30.)_
- Yeniden ölçüm 2: 20 m²'lik üçgen tarhın bir köşesi dik olacak. Tepe noktasını ve tabanı sürükleyip çiz. _(Tepesi taban ucunun tam üstünde, taban × yükseklik = 40.)_
- Yeniden ölçüm 3: 30 m²'lik üçgen tarhın bir köşesi dik olacak. Tepe noktasını ve tabanı sürükleyip çiz. _(Tepesi taban ucunun tam üstünde, taban × yükseklik = 60.)_
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: none

### 149 · Fazlası Solda · Azalan yardım · Sınır İpi · kasaba

- Beceri: Sınır çizgisinin yerini parçanın alanından bulma (bileşen 3a, 3c, 3e)
- Soru: 11 m × 6 m parselde sol parça sağdakinden 18 m² büyük olsun.
- Kasabada (`cut`): İp parselin üstünde 1 metrelik adımlarla kayar; istenen parça oluşunca kazıklar çakılır ve iki komşu yerleşir.
- Parseller: p1: 11 × 6 dikdörtgen
- Adımlar: Koşulu oku. → İpi kaydır.
- Etkileşim (cevap anahtarı):
  - **Sol, sağdan 18 m² büyük** · `bol` [cut]
- Çözüm: Sol 42, sağ 24 m².
- Yeniden ölçüm 1: 13 m × 4 m parselde sol parça sağdakinden 12 m² büyük olsun. _(Sol 32, sağ 20 m².)_
- Yeniden ölçüm 2: 9 m × 8 m parselde sol parça sağdakinden 24 m² büyük olsun. _(Sol 48, sağ 24 m².)_
- Yeniden ölçüm 3: 12 m × 5 m parselde sol parça sağdakinden 20 m² büyük olsun. _(Sol 40, sağ 20 m².)_
- İpuçları: İpin ayırdığı parçanın alanını kendi ölçüleriyle bul. / Parçanın bir ölçüsü parselle aynıdır; öbürünü ipin yeri belirler. / İstenen alanı bilinen ölçüye bölmek ipin yerini verir.
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- Yardım: on_request

### 167 · Yarısı Kadar Flama · Bağımsız · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: 11 m × 8 m zeminin yarısı kadar alanda üçgen bir flama alanı çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: üçgen taban 4, yükseklik 3; p2: 11 × 8 dikdörtgen
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Önce siparişi hesapla (m²)** · `sayi` [order] _(gerekçe)_: **44** (`tri(11,8)`) · tuzak: 88 `E_NO_HALF`
  - **Siparişe göre çiz** · `tasarla` [resize]
- Çözüm: Zeminin yarısı 44 m²; taban × yükseklik = 88.
- Yeniden ölçüm 1: 9 m × 8 m zeminin yarısı kadar alanda üçgen bir flama alanı çiz. _(Zeminin yarısı 36 m²; taban × yükseklik = 72.)_
- Yeniden ölçüm 2: 10 m × 7 m zeminin yarısı kadar alanda üçgen bir flama alanı çiz. _(Zeminin yarısı 35 m²; taban × yükseklik = 70.)_
- Yeniden ölçüm 3: 12 m × 5 m zeminin yarısı kadar alanda üçgen bir flama alanı çiz. _(Zeminin yarısı 30 m²; taban × yükseklik = 60.)_
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: none

### 168 · Dışarı Taşan Tepe · Bağımsız · Çizim Masası · kasaba

- Beceri: Alan bağıntısını kullanarak üçgen ve paralelkenar çizme (bileşen 2b, 2c, 3c)
- Soru: 20 m²'lik üçgen kıyıya uzanacak: tepe noktası tabanın dışına taşsın. Üçgeni çiz.
- Kasabada (`resize`): Çizdiğin parsel köşelerinden sürüklenir; çizim siparişe uyunca kasabaya eklenir.
- Parseller: p1: üçgen taban 4, yükseklik 3
- Adımlar: Siparişi oku. → Parseli köşelerinden sürükle.
- Etkileşim (cevap anahtarı):
  - **Çizmeden önce: taban × yükseklik kaç olmalı?** · `sayi` [order] _(gerekçe)_: **40** (`20 * 2`) · tuzak: 20 `E_NO_HALF`
  - **20 m²'lik parseli çiz** · `tasarla` [resize]
- Çözüm: Tepe dışarıda olsa da taban × yükseklik = 40.
- Yeniden ölçüm 1: 18 m²'lik üçgen kıyıya uzanacak: tepe noktası tabanın dışına taşsın. Üçgeni çiz. _(Tepe dışarıda olsa da taban × yükseklik = 36.)_
- Yeniden ölçüm 2: 24 m²'lik üçgen kıyıya uzanacak: tepe noktası tabanın dışına taşsın. Üçgeni çiz. _(Tepe dışarıda olsa da taban × yükseklik = 48.)_
- Yeniden ölçüm 3: 28 m²'lik üçgen kıyıya uzanacak: tepe noktası tabanın dışına taşsın. Üçgeni çiz. _(Tepe dışarıda olsa da taban × yükseklik = 56.)_
- `E_CALC` → L1: Çizdiğin ölçülerin alanını yeniden hesapla ve siparişle karşılaştır.
- `E_NO_HALF` → L10: Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır; paralelkenar ise yarıya bölünmez.
- Yardım: none

### 174 · Geniş Kıyı Teras · Bağımsız · İki Usta · kasaba

- Beceri: Aynı alanı iki ayrı parçalamayla bulup sonuçları karşılaştırma (bileşen 3a, 3c, 3ç)
- Soru: U biçimli teras 14 m × 7 m; girinti 4 m × 2 m, soldan 5 m sonra. İki kesimle hesapla, çıkararak doğrula.
- Kasabada (`cut`): Parsel önce bir ustanın doğrultusunda, sonra öbür ustanın doğrultusunda kesilir; iki toplam yan yana durur.
- Parseller: p1: U: 14 × 7, girinti 4 × 2 (soldan 5)
- Adımlar: Bir yoldan kes ve topla. → Öbür doğrultuda kes, yine topla.
- Etkileşim (cevap anahtarı):
  - **Birinci yol: kes** · `kesim` [cut]
    - Yatay kesim (alttan 5 m) — ✔ parçalar [[14, 5], [5, 2], [5, 2]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **Birinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **90** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; p2w*p2h `E_PIECE_ONLY`; * `E_SETUP`
  - **İkinci yol: öbür doğrultuda kes** · `kesim` [cut]
    - Dikey kesim (soldan 5 m) — ✔ parçalar [[5, 7], [4, 5], [5, 7]]
    - Ortadan kesim — ✘ `E_BAD_CUT`
    - Köşeden köşeye kesim — ✘ `E_BAD_CUT`
  - **İkinci yolun toplamı** · `islem` [stamp]: öğrenci işlemi parça kenarları ile kurar → **90** · yanlış kalıplar: p0w*p0h `E_PIECE_ONLY`; p1w*p1h `E_PIECE_ONLY`; p2w*p2h `E_PIECE_ONLY`; * `E_SETUP`
  - **Üçüncü yol: büyükten eksiği çıkar (m²)** · `sayi` [order] _(gerekçe)_: **90** (`rect(14,7) - rect(4,2)`) · tuzak: 98 `E_BOUNDING_BOX`
- Çözüm: Her parçalamada toplam 90 m² çıkar.
- Yeniden ölçüm 1: U biçimli teras 13 m × 8 m; girinti 6 m × 3 m, soldan 4 m sonra. İki kesimle hesapla, çıkararak doğrula. _(Her parçalamada toplam 86 m² çıkar.)_
- Yeniden ölçüm 2: U biçimli teras 16 m × 6 m; girinti 5 m × 2 m, soldan 5 m sonra. İki kesimle hesapla, çıkararak doğrula. _(Her parçalamada toplam 86 m² çıkar.)_
- Yeniden ölçüm 3: U biçimli teras 12 m × 9 m; girinti 5 m × 4 m, soldan 3 m sonra. İki kesimle hesapla, çıkararak doğrula. _(Her parçalamada toplam 88 m² çıkar.)_
- `E_BAD_CUT` → L4: Kesim bütün parçaları dikdörtgen yapmalı.
- `E_BOUNDING_BOX` → L4: Eksik köşe parsele ait değildir: parçayı büyük dikdörtgen gibi sayma.
- `E_PIECE_ONLY` → L4: Tek parça parselin tamamı değildir: bütün parçaları topla.
- `E_SETUP` → L1: Her parçanın alanını kendi iki kenarıyla bul, sonra topla.
- Yardım: none


