# Faktör Fabrikası (G06-01-01) — seviyeler ve görevler (tam)

17 seviye · 115 görev (100 özgün + 15 MEB yuvası). Kaynak: [MAT.6.1.1](https://tymm.meb.gov.tr/assets/pdf/ortaokul-matematik-dersi_20260902_111111_630.pdf) s. 67–69 (sha256 `75f52f93672c…`). Şartname: [SPEC.md](SPEC.md). Kısa liste: [LEVEL_LISTESI.md](LEVEL_LISTESI.md). Cevaplar `validate.py` ile hesaplandı. Öğretmen/öğrenci doğrulaması yok.

## L1 · Palet Presi: Çarpan Çifti Bir Dikdörtgendir

_tam seviye · bileşenler: b, c · hata kodları: E_ROW_COL_

### 001 · Model (Usta Nehir gösterir) · Palet Presi · fabrika

- Beceri: 24 sandığı tam dolu dikdörtgen palete dizerek çarpan çifti bulma; döndürülmüş paletin aynı çift olduğunu görme (bileşen b, c)
- Soru: Usta Nehir 24 sandıklık siparişi sesli düşünerek paletliyor: "Sandıkları 4 satıra dizersem her satırda 6 sandık olur, boş göz kalmaz. Demek ki 4 × 6 = 24; 4 ile 6, 24'ün çarpanıdır." Şimdi sıra sende: 3 satırlık bir palet kur. Sonra Usta'nın paleti 90° çevrildiğinde Duvar'a yeni bir çift asılıp asılmayacağına karar ver.
- Fabrikada: Usta Nehir 4 satır seçer; pres 6 sütun doldurur, boş göz kalmaz. Çırak 3 satır seçince pres 8 sütun doldurur. Usta paleti 90° çevirir; Duvar'daki 4 × 6 çivisi yeniden yanar, yeni çivi açılmaz.
- Adımlar: Usta Nehir'in 4 × 6 paletini izle; satırları ve sütunları say. → Pres ekranında 3 satır seç; presin doldurduğu sütun sayısını oku. → Usta'nın paletini 90° çevir ve yeni bir çarpan çifti oluşup oluşmadığına karar ver.
- Etkileşim (cevap anahtarı):
  - **Usta Nehir'in paleti: 4 satır** · `palet`: n = 24, mod rows → [[4, 6]]
  - **Senin paletin: 3 satır** · `palet`: n = 24, mod rows → [[3, 8]]
  - **Çevrilen palet** · `secim`
    - a) Çevrilince palet dikleşir ve sandık sayısı değişir; bu yüzden 6 × 4 artık 24'ün çarpan çifti sayılmaz. — ✘ `E_ROW_COL`
    - b) 6 satır × 4 sütun yine 24 sandıktır; iki sayı hâlâ 4 ile 6 olduğu için Duvar'a yeni çift asılmaz. — ✔
    - c) 6 satır × 4 sütun yeni bir çifttir; satır ile sütun yer değiştirince çarpan çifti de değişmiş olur. — ✘ `E_ROW_COL`
- Çözüm: 3 satır seçilince pres 8 sütun doldurur: 24 = 3 × 8. 4 × 6 paleti çevrilince 6 × 4 olur; sandık sayısı da kullanılan iki sayı da aynıdır, yeni çift değildir. Bu iki paletten 24'ün çarpanları olarak 3, 4, 6 ve 8 bulunur.
- İpuçları: Bir palet ancak bütün gözleri doluysa sevk edilir; satır sayısı × sütun sayısı sandık sayısını verir. / 24 sandığı 3 eşit satıra paylaştır: her satırda kaç sandık olur? / 24 = 3 × 8. Çevrilen palet 6 × 4'tür; 4 × 6 ile aynı iki sayıdan oluşur.
- `E_ROW_COL` → L1: Paleti çevirmek satır ile sütunun yerini değiştirir ama sandık sayısını ve kullanılan iki sayıyı değiştirmez; 4 × 6 ile 6 × 4 aynı çarpan çiftidir.
- Yardım: full

### 002 · Rehberli · Palet Presi · fabrika

- Beceri: 24'ün bütün farklı paletlerini satır sayısını 1'den artırarak kurma ve farklı çarpan çiftlerini sayma (bileşen b, c)
- Soru: 24 sandıklık sipariş için kurulabilecek bütün farklı paletleri bul. Usta Nehir yol gösteriyor: satır sayısını 1'den başlat, birer birer artır, her denemede palette boş göz kalıp kalmadığına bak. Satır sayısı sütun sayısını geçince ne olduğunu gözle. Sonra Duvar'a kaç farklı çift asıldığını say.
- Fabrikada: Çırak satır düğmesine 1'den 6'ya kadar basar; 5 satırda son satır dolmaz ve palet geri döner. 6 satırda pres 4 sütunluk paleti 4 × 6'nın üstüne kapatır; Duvar'da 4 çivi yanar.
- Adımlar: 1. adım: 1 satırdan başla; pres 24 sütun doldurur. → 2. adım: satırı 2, 3, 4, 5, 6 diye artır; boş göz kalan denemeyi ele. → 3. adım: çevrilmiş paletleri ayıkla ve farklı çiftleri say.
- Etkileşim (cevap anahtarı):
  - **1. ve 2. adım: bütün paletler** · `palet`: n = 24, mod all → [[1, 24], [2, 12], [3, 8], [4, 6]]
  - **3. adım: kaç farklı çift?** · `sayi`: cevap **4** (`len(pairs(24))`) · tuzak: 8 `E_ROW_COL`
- Çözüm: 24'ün paletleri: 1 × 24, 2 × 12, 3 × 8, 4 × 6. 5 satırda boş göz kalır. 6 satır 6 × 4 verir; bu, 4 × 6'nın çevrilmişidir. Satır sayısı sütun sayısını geçtikten sonra her palet öncekilerden birinin çevrilmişidir. Farklı çift sayısı 4'tür.
- İpuçları: Satır × sütun = 24 olmalı ve palette boş göz kalmamalı. / Satır sayısını 1, 2, 3 … diye artır; satır sayısı sütun sayısını geçince çevrilmiş paletler gelmeye başlar. / 1 × 24, 2 × 12, 3 × 8, 4 × 6; 6 × 4 yeni değildir. Toplam 4 farklı çift.
- `E_ROW_COL` → L1: 8 sayarsan her paleti bir de çevrilmiş hâliyle saymış olursun; 3 × 8 ile 8 × 3 aynı iki çarpandır, Duvar'a bir kez asılır.
- Yardım: full

### 003 · Azalan yardım · Palet Presi · fabrika

- Beceri: Farklı yönde çizilmiş palet planlarını sandık sayısıyla eşleştirme ve 48'in farklı çarpan çiftlerini sayma (bileşen b, c)
- Soru: Pres ekranında dört palet planı var: 6 × 8, 8 × 6, 4 × 9 ve 3 × 16. Her plan tam dolduğunda kaç sandık taşır? Planları sandık sayılarıyla eşleştir. Sonra 48 sandıklık sipariş için Duvar'a kaç farklı çift asılacağını bul.
- Fabrikada: Çırak bir planı sipariş kutusuna sürükleyince pres onu doldurur ve sandık sayacı durur: 6 × 8 ile 8 × 6 aynı 48 sayacına düşer, 4 × 9 ise 36'da kalır.
- Adımlar: Her planda satır sayısını sütun sayısıyla çarp ve sayaçla eşleştir. → Aynı sayaca düşen planların aynı çift olup olmadığına bak. → 48'in bütün farklı çiftlerini say.
- Etkileşim (cevap anahtarı):
  - **Planları eşleştir** · `eslestirme`: 6 satır × 8 sütun ↔ 48 sandık; 8 satır × 6 sütun ↔ 48 sandık; 4 satır × 9 sütun ↔ 36 sandık; 3 satır × 16 sütun ↔ 48 sandık
  - **48 için kaç farklı çift?** · `sayi`: cevap **5** (`len(pairs(48))`) · tuzak: 10 `E_ROW_COL`
- Çözüm: 6 × 8, 8 × 6 ve 3 × 16 planları 48, 4 × 9 planı 36 sandık taşır; 27 sandığa uyan plan yok. 6 × 8 ile 8 × 6 aynı çifttir. 48'in farklı çiftleri 1 × 48, 2 × 24, 3 × 16, 4 × 12, 6 × 8; toplam 5.
- İpuçları: Plan tam dolduğunda sandık sayısı satır × sütundur. / 6 × 8 ile 8 × 6 aynı iki sayıyı kullanır; Duvar'a bir kez asılır. / 48 için satırı 1'den 6'ya kadar dene: 1, 2, 3, 4, 6 satırda boş göz kalmaz; 5 farklı çift.
- `E_ROW_COL` → L1: 10 bulduysan her çifti bir de çevrilmiş hâliyle saydın; 6 × 8 ile 8 × 6 aynı sandık sayısını ve aynı iki çarpanı verir.
- Yardım: on_request

### 004 · Arıza Masası · Arıza Masası · fabrika

- Beceri: İki robotun 12 için kurduğu palet listelerinden çevrilmiş paletleri yeni çift sayan hatalı çözümü bulma (bileşen b, c)
- Soru: 12 sandıklık sipariş için Pırıl ile Tork kurulabilecek farklı paletleri listeledi. Biri hatalı. Hatalı çözümü bul ve hatanın nedenini seç.
- Fabrikada: Pırıl ile Tork paletlerini Duvar'a asar; Tork'un 6 paletinden üçü Duvar'daki çivilerin tam üstüne oturur ve o üç çivide sarı uyarı ışığı yanar.
- Adımlar: İki robotun çalışmasını oku. → Her paletin satır × sütun çarpımını kontrol et. → Hatalı robotu ve hatanın nedenini seç.
- Etkileşim (cevap anahtarı):
  - **Hatalı robotu seç** · `tanilama`: hatalı **Tork** `E_ROW_COL`
    - Pırıl: 1 × 12, 2 × 6, 3 × 4. 4 satır seçince 3 sütun çıktı; o da 3 × 4'ün çevrilmişi, orada durdum.
    - Tork: Her paleti bir de yan çevirdim: 1 × 12 ve 12 × 1, 2 × 6 ve 6 × 2, 3 × 4 ve 4 × 3. Toplam 6 palet.
  - **Hatanın nedeni** · `secim`
    - a) Pırıl eksik bırakmış; 4 × 3 ile 6 × 2 paletleri depoda ayrı yerlere konabildiği için 12'nin 6 farklı çifti vardır. — ✘ `E_ROW_COL`
    - b) İki robot da doğru; satırı çok olan palet ile sütunu çok olan palet farklı göründüğü için ayrı çarpan çiftleridir. — ✘ `E_ROW_COL`
    - c) Tork çevrilmiş paletleri yeni çift saymış; 12 × 1 ile 1 × 12 aynı iki çarpanı kullanır, farklı çift sayısı 3'tür. — ✔
- Çözüm: Hatalı olan Tork. 12 × 1, 6 × 2 ve 4 × 3 paletleri 1 × 12, 2 × 6 ve 3 × 4'ün çevrilmişidir; aynı iki çarpanı kullanır. 12'nin farklı çarpan çiftleri 3 tanedir: 1 × 12, 2 × 6, 3 × 4.
- İpuçları: Çevrilmiş palet aynı iki sayıyı kullanır. / Tork'un listesindeki her paletin çevrilmiş eşini bul; listede ikisi de var mı? / 1 × 12 / 12 × 1, 2 × 6 / 6 × 2, 3 × 4 / 4 × 3: her çift iki kez yazılmış. Farklı çift 3.
- `E_ROW_COL` → L1: Satırı ve sütunu yer değiştirmiş palet aynı iki çarpanı kullanır; 4 × 3 ile 3 × 4'ü ayrı saymak aynı çifti iki kez saymaktır.
- Yardım: on_request

### 005 · Bağımsız · Palet Presi · fabrika

- Beceri: 40'ın bütün farklı paletlerini yardımsız kurma ve çevrilmiş paletin neden yeni çift olmadığını gerekçelendirme (bileşen b, c)
- Soru: 40 sandıklık sipariş geldi. Kurulabilecek bütün farklı paletleri bul. Sonra Duvar'a neden "8 × 5" diye ayrı bir çift asılmadığını gerekçesiyle seç.
- Fabrikada: Çırak satır düğmesine bastıkça pres yalnız boş göz kalmayan paletleri Duvar'a gönderir; 8 satır seçilince pres 5 sütunluk paleti 5 × 8 çivisinin üstüne kapatır, yeni çivi açılmaz.
- Adımlar: 40 için satır sayısını 1'den başlatarak bütün paletleri kur. → Çevrilmiş paletleri ayıkla. → 8 × 5 paletinin neden yeni çift olmadığını gerekçesiyle seç.
- Etkileşim (cevap anahtarı):
  - **40'ın bütün paletleri** · `palet`: n = 40, mod all → [[1, 40], [2, 20], [4, 10], [5, 8]]
  - **Gerekçe: 8 × 5** · `secim` _(gerekçe)_
    - a) 8 × 5 yeni bir çifttir; 8 satırlık palet 5 satırlıktan daha uzun olduğu için Duvar'da ayrı bir çivi ister. — ✘ `E_ROW_COL`
    - b) 8 × 5 hiç çarpan çifti olamaz; bir çiftte önce büyük sayı yazılırsa satır sayısı fazla gelir ve palet taşar. — ✘ `E_ROW_COL`
    - c) 8 × 5 de 40 eder ama 5 × 8 ile aynı iki çarpanı kullanır; paleti çevirmek çarpanları değiştirmez. — ✔
- Çözüm: 40'ın farklı paletleri: 1 × 40, 2 × 20, 4 × 10, 5 × 8 (3 ve 6 satırda boş göz kalır; 7 × 7 = 49 > 40). 8 × 5, 5 × 8'in çevrilmişidir; aynı iki çarpanı kullandığı için yeni çift değildir.
- `E_ROW_COL` → L1: 8 × 5 ile 5 × 8 aynı 40 sandığı ve aynı iki çarpanı gösterir; paletin yönü değişince çarpan çifti değişmez.
- Yardım: none

### 006 · Transfer · Palet Presi · koro dizilişi

- Beceri: 42 kişilik koronun eşit sıralı dizilişlerini çarpan çiftiyle açıklama; yön değişince çiftin aynı kaldığını görme (bileşen b, c)
- Soru: Okul korosunda 42 öğrenci var. Öğretmen öğrencileri her sırada eşit sayıda kişi olacak ve kimse açıkta kalmayacak biçimde dizmek istiyor. Önce 6 sıralı dizilişi kur. Sonra 42 için kaç farklı çarpan çifti olduğunu bul ve 6 sıra × 7 kişi ile 7 sıra × 6 kişi dizilişlerini karşılaştır.
- Fabrikada: Fabrikanın ekranında koro maketi belirir: 6 sıra seçilince her sıraya 7 öğrenci yerleşir, boş yer kalmaz; maket 90° dönünce 7 sıra × 6 kişi görünür ve aynı iki sayı yanar.
- Adımlar: 6 sıralı dizilişte her sırada kaç kişi olduğunu bul. → 42'nin kaç farklı çarpan çifti olduğunu say. → 6 sıra × 7 kişi ile 7 sıra × 6 kişiyi karşılaştırıp gerekçeni seç.
- Etkileşim (cevap anahtarı):
  - **6 sıralı diziliş** · `palet`: n = 42, mod rows → [[6, 7]]
  - **Kaç farklı çarpan çifti?** · `sayi`: cevap **4** (`len(pairs(42))`) · tuzak: 8 `E_ROW_COL`
  - **Gerekçe: iki diziliş** · `secim` _(gerekçe)_
    - a) Sahnede iki diziliş farklı görünür ama ikisi de 6 ile 7'yi kullanır; 42'nin çarpan çifti olarak tek bir çifttir. — ✔
    - b) Sahnede farklı göründükleri için iki ayrı çarpan çifti sayılır; bu yüzden 42'nin farklı çarpan çifti sayısı 8 olur. — ✘ `E_ROW_COL`
    - c) 7 sıra × 6 kişi dizilişinde öğrenci sayısı artar; sıra sayısı büyüdüğü için 42'den fazla öğrenci gerekir. — ✘ `E_ROW_COL`
- Çözüm: 6 sırada her sıraya 7 kişi düşer: 42 = 6 × 7. 42'nin farklı çarpan çiftleri 1 × 42, 2 × 21, 3 × 14, 6 × 7; toplam 4. 7 sıra × 6 kişi aynı 42 kişidir ve aynı iki çarpanı kullanır; sahnede farklı diziliş olsa da yeni çarpan çifti değildir.
- `E_ROW_COL` → L1: Dizilişi çevirmek sıra ile kişi sayısının yerini değiştirir; öğrenci sayısı ve kullanılan iki sayı aynı kaldığı için çarpan çifti aynıdır.
- Yardım: none


## L2 · Kalan Bandı: Çarpan = Kalansız Bölen

_tam seviye · bileşenler: a, b, c · hata kodları: E_FACTOR_MULTIPLE, E_NOT_FACTOR, E_REMAINDER_

### 007 · Model (Usta Nehir gösterir) · Kalan Bandı · fabrika

- Beceri: Kalan bandında kalansız bölen kutu boylarını bulma; 'kalansız bölen = çarpan' varsayımını sınama (bileşen a, b, c)
- Soru: Usta Nehir Kalan Bandı'nı anlatıyor: "Bir kutu boyu seçerim; bant 36 sandığı o boyda kutulara doldurur. Kalan kovası boşsa o boy 36'yı kalansız böler; benim varsayımım, böyle her boyun 36'nın çarpanı olduğu." Usta 5, 6, 7 ve 9 boylarını denedi. Kovaları oku ve Usta'nın varsayımı hakkındaki doğru yorumu seç.
- Fabrikada: Usta Nehir kutu boyu kolunu 5'e çeker; bant 7 kutu doldurur, 1 sandık kırmızı kalan kovasına düşer. Kol 9'a gelince 4 kutu dolar, kova boş kalır ve Duvar'a 4 × 9 asılır.
- Adımlar: Usta'nın her denemesinde kovaya düşen sandıkları oku. → Kovası boş kalan boyları işaretle. → Usta'nın varsayımı için doğru yorumu seç.
- Etkileşim (cevap anahtarı):
  - **Usta'nın denemeleri** · `kalan`: n = 36, denenen [5, 6, 7, 9] → kalansız [6, 9]
  - **Usta'nın varsayımı** · `secim`
    - a) 5 de çarpan sayılmalı: 5'lik kutularla 7 kutu dolar, kovaya yalnız 1 sandık düşer; bu kadar az kalan önemsizdir. — ✘ `E_REMAINDER`
    - b) Varsayım eksik: 72'lik bir kutu da 36'nın çarpanıdır, çünkü 72 = 36 × 2 ve 36 sandığın hepsi o kutuya sığar. — ✘ `E_FACTOR_MULTIPLE`
    - c) Varsayım uyuyor: 9'luk kutularla 4 kutu dolar, kova boş kalır; 36 = 9 × 4 olduğu için 9 hem bölen hem çarpandır. — ✔
- Çözüm: 5'lik kutularda 1, 7'lik kutularda 1 sandık kalır; 6'lık ve 9'luk kutularda kova boştur. 36 = 6 × 6 = 9 × 4 olduğu için 6 ve 9, 36'nın çarpanıdır. Kalansız bölmek ile çarpan olmak aynı şeydir; 36'dan büyük bir boy 36'yı dolduramaz.
- İpuçları: Kova boşsa kutu boyu 36'yı kalansız böler. / 36 = 9 × 4 gibi bir çarpma bulabiliyorsan 9 çarpandır. / 6 ve 9'da kova boş; 5 ve 7'de 1'er sandık kalır. Varsayım uyuyor.
- `E_REMAINDER` → L2: Kalan ne kadar az olursa olsun kovaya sandık düşüyorsa kutular tam dolmamıştır; kalan bırakan boy çarpan değildir.
- `E_FACTOR_MULTIPLE` → L2: 72, 36'dan büyüktür; 36 sandık 72'lik bir kutuyu dolduramaz. 72, 36'nın katıdır, çarpanı değildir.
- Yardım: full

### 008 · Rehberli · Kalan Bandı · fabrika

- Beceri: 36 için kalanlı ve kalansız kutu boylarını ayırma; 'çarpan bulmak = kalansız bölen bulmak' genellemesini kurma (bileşen b, c)
- Soru: 36 sandık için 4, 8, 12 ve 16 boylarını dene. Adım 1: kovası boş kalan boyları seç. Adım 2: 16'lık kutularda kovaya kaç sandık düştüğünü yaz. Adım 3: gördüklerinden çıkan genellemeyi seç.
- Fabrikada: Kol 16'ya çekilince bant 2 kutu doldurur ve 4 sandık kalan kovasına düşer; kol 12'ye gelince 3 kutu dolar, kova boş kalır ve kutular Duvar'a 3 × 12 olarak asılır.
- Adımlar: Adım 1: her boyu bantta dene, kovası boş kalanları işaretle. → Adım 2: 16'lık kutuda kovaya düşen sandıkları say. → Adım 3: genellemeyi seç.
- Etkileşim (cevap anahtarı):
  - **Adım 1: kalansız boylar** · `kalan`: n = 36, denenen [4, 8, 12, 16] → kalansız [4, 12]
  - **Adım 2: 16'lık kutuda kalan** · `sayi`: cevap **4** (`rem(36, 16)`) · tuzak: 0 `E_REMAINDER`
  - **Adım 3: genelleme** · `secim`
    - a) Kovada 4 ya da daha az sandık kalıyorsa boy yine çarpan sayılabilir; önemli olan kalanın az olmasıdır. — ✘ `E_REMAINDER`
    - b) Kovası boş kalan her boy 36'nın çarpanıdır; çarpan bulmak ile kalansız bölen bulmak aynı iştir. — ✔
    - c) Kova boşsa boy çarpandır; ayrıca 36'dan büyük her boy da çarpandır, çünkü bütün sandıklar tek kutuya girer. — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: 4'lük ve 12'lik kutularda kova boştur (36 = 4 × 9 = 12 × 3); 8'lik kutularda 4, 16'lık kutularda 4 sandık kalır (36 = 16 × 2 + 4). Genelleme: bir sayıyı kalansız bölen her sayı onun çarpanıdır; çarpan bulmak bölen bulmaktır.
- İpuçları: Kova boş = kalansız bölme. / 36'yı 16'ya böl: kaç kutu dolar, kaç sandık artar? / 16 × 2 = 32, 36 − 32 = 4 sandık kovada. Boş kova her zaman çarpan demektir.
- `E_REMAINDER` → L2: Kovaya bir sandık bile düşüyorsa 36 o boya kalansız bölünmemiştir; 16'lık kutuda 4 sandık açıkta kalır, 16 çarpan değildir.
- `E_FACTOR_MULTIPLE` → L2: 36'dan büyük bir kutu 36 sandıkla dolmaz; böyle sayılar 36'nın katı olabilir ama çarpanı olamaz.
- Yardım: full

### 009 · Azalan yardım · Kalan Bandı · fabrika

- Beceri: 60 için kalan bandı sonuçlarından ve tahminden çarpan olan kutu boylarını seçme; katı çarpandan ayırma (bileşen b, c)
- Soru: 60 sandıklık sipariş için önce 7, 8, 12 ve 15 boylarını bantta dene. Sonra bantı çalıştırmadan, şu boyların hangilerinde kovanın boş kalacağını seç: 5, 8, 20, 25, 30, 120. İstersen ipucu alabilirsin.
- Fabrikada: Bant 7 ve 8 boylarında kovaya sırayla 4 sandık düşürür; 12 ve 15 boylarında kova boş kalır. 120 boyu seçilince bant hiçbir kutuyu dolduramaz ve 60 sandığın hepsi kovaya akar.
- Adımlar: 7, 8, 12 ve 15 boylarını bantta dene. → Listedeki boyların hangilerinin 60'ı kalansız böldüğüne karar ver.
- Etkileşim (cevap anahtarı):
  - **Bantta dene** · `kalan`: n = 60, denenen [7, 8, 12, 15] → kalansız [12, 15]
  - **Kovası boş kalacak boylar** · `coklu_secim`
    - a) 5'lik kutu — ✔
    - b) 8'lik kutu — ✘ `E_REMAINDER`
    - c) 20'lik kutu — ✔
    - ç) 25'lik kutu — ✘ `E_REMAINDER`
    - d) 30'luk kutu — ✔
    - e) 120'lik kutu — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: 60 = 12 × 5 = 15 × 4; 7'de ve 8'de 4 sandık kalır. Kovası boş kalacak boylar 5, 20 ve 30'dur (60 = 5 × 12 = 20 × 3 = 30 × 2). 25'te 10 sandık kalır; 120, 60'ın katıdır, çarpanı değildir.
- İpuçları: Kova boş kalacaksa 60 = boy × (kutu sayısı) yazılabilmelidir. / Her boy için 60'ı o boya böl; kalan var mı? / 5 × 12, 20 × 3, 30 × 2 tam 60 eder; 8 × 7 = 56, 25 × 2 = 50 eksik kalır; 120 ise 60'tan büyüktür.
- `E_REMAINDER` → L2: 8'lik kutularda 4, 25'lik kutularda 10 sandık kovada kalır; kalan bırakan boy 60'ın çarpanı değildir.
- `E_FACTOR_MULTIPLE` → L2: 120, 60'tan büyüktür; 60 sandık 120'lik kutuyu dolduramaz. 120 = 60 × 2 olduğu için 120, 60'ın katıdır.
- Yardım: on_request

### 010 · Arıza Masası · Arıza Masası · fabrika

- Beceri: 27'nin çarpan listesinde kalan bırakan sayıyı çarpan sanan hatalı robot çözümünü bulma (bileşen b, c)
- Soru: Pırıl ile Tork 27 sandıklık siparişin çarpanlarını listeledi. Biri hatalı. Hatalı robotu bul, sonra hatanın nedenini seç.
- Fabrikada: Tork 6'lık kutuyu banta koyunca bant 4 kutu doldurur ve 3 sandık kırmızı kovaya düşer; Tork'un listesindeki 6 kartı yanıp söner.
- Adımlar: İki robotun listesini ve çalışmasını oku. → Listelerdeki her sayıyı bantta denediğini düşün; kova boş kalıyor mu? → Hatalı robotu ve hatanın nedenini seç.
- Etkileşim (cevap anahtarı):
  - **Hatalı robotu seç** · `tanilama`: hatalı **Tork** `E_NOT_FACTOR`
    - Pırıl: 1 × 27, 3 × 9. 2, 4, 5 kalan bıraktı; 6 × 6 = 36 > 27 olduğu için durdum.
    - Tork: 1 × 27, 3 × 9. 6 × 4 = 24, 27'ye çok yakın; 6'yı da listeye ekledim.
  - **Hatanın nedeni** · `secim`
    - a) Tork haklı: 6 × 4 = 24 sonuca çok yakın olduğu için 6, 27'nin çarpanı sayılabilir; aradaki 3 sandıklık fark önemsizdir. — ✘ `E_REMAINDER`
    - b) Tork'un 6'sı yanlış: 27 = 6 × 4 + 3, 6'lık kutularda 3 sandık kovada kalır; kalan bırakan sayı çarpan değildir. — ✔
    - c) Pırıl eksik: 54 de 27'nin çarpanıdır, çünkü 27 × 2 = 54 eder ve büyük sayılar da listeye yazılmalıdır. — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: Hatalı olan Tork: 6, 27'nin çarpanı değildir; 27 = 6 × 4 + 3, 3 sandık açıkta kalır. Doğru liste Pırıl'ınkidir: 1, 3, 9, 27. 54, 27'nin katıdır, çarpanı değildir.
- İpuçları: Çarpan, sayıyı kalansız bölen sayıdır. / 27'yi 6'ya böl: kaç kutu dolar, kaç sandık kalır? / 6 × 4 = 24, 27 − 24 = 3; kova boş değil, 6 çarpan değil. Hatalı olan Tork.
- `E_NOT_FACTOR` → L2: Tork'un listesinde 27'yi kalansız bölmeyen bir sayı var; çarpan listesine yalnız kovayı boş bırakan sayılar girer.
- `E_REMAINDER` → L2: "Yakın" bir çarpım yetmez; 6 × 4 = 24 olduğundan 3 sandık kovada kalır, bu yüzden 6, 27'nin çarpanı değildir.
- `E_FACTOR_MULTIPLE` → L2: 54, 27'den büyüktür; 27 sandık 54'lük kutuyu dolduramaz. 54, 27'nin katıdır, çarpanı değildir.
- Yardım: on_request

### 011 · Bağımsız · Kalan Bandı · fabrika

- Beceri: 45 için kalansız kutu boylarını yardımsız bulma ve tek sayılarla ilgili bir varsayımı bant sonuçlarıyla sınama (bileşen a, c)
- Soru: 45 sandıklık sipariş için 4, 5, 6, 9 ve 15 boylarını dene ve kovası boş kalanları seç. Vardiya şefinin varsayımı: "45 tek sayı olduğu için çift boylu hiçbir kutu onu kalansız dolduramaz." Bant sonuçlarının bu varsayımla uyumunu gerekçesiyle değerlendir.
- Fabrikada: Bant 4'lük kutularda kovaya 1, 6'lık kutularda 3 sandık düşürür; 5, 9 ve 15 boylarında kova boş kalır ve Duvar'a 5 × 9 ile 3 × 15 çiftleri asılır.
- Adımlar: Beş boyu bantta dene ve kovası boş kalanları işaretle. → Çift boylu denemelerde kovaya ne düştüğüne bak. → Şefin varsayımı hakkındaki yorumu gerekçesiyle seç.
- Etkileşim (cevap anahtarı):
  - **Kalansız boylar** · `kalan`: n = 45, denenen [4, 5, 6, 9, 15] → kalansız [5, 9, 15]
  - **Gerekçe: şefin varsayımı** · `secim` _(gerekçe)_
    - a) Uyumsuz: 6'lık kutularla 7 kutu dolup kovada yalnız 3 sandık kalıyor; kalan bu kadar küçükken 6 da çarpan sayılmalıdır. — ✘ `E_REMAINDER`
    - b) Uyumsuz: 90'lık çift boylu kutu 45'in çarpanıdır, çünkü 45 × 2 = 90 olur ve bütün sandıklar o kutuya sığar. — ✘ `E_FACTOR_MULTIPLE`
    - c) Uyumlu: 4'lük kutuda 1, 6'lık kutuda 3 sandık kalıyor; 45'in kalansız bölenleri 1, 3, 5, 9, 15, 45 hep tek sayıdır. — ✔
- Çözüm: Kovası boş kalan boylar 5, 9 ve 15'tir (45 = 5 × 9 = 15 × 3). 4'lük kutularda 1, 6'lık kutularda 3 sandık kalır. 45'in bütün çarpanları 1, 3, 5, 9, 15, 45'tir ve hepsi tektir; bant sonuçları şefin varsayımıyla uyumludur.
- `E_REMAINDER` → L2: Kovaya 3 sandık düşüyorsa 45, 6'ya kalansız bölünmemiştir; kalan küçük de olsa 6 çarpan değildir.
- `E_FACTOR_MULTIPLE` → L2: 90, 45'ten büyüktür ve 45 sandıkla dolmaz; 90, 45'in katıdır, çarpanı değildir.
- Yardım: none

### 012 · Transfer · Kalan Bandı · fidan dikimi

- Beceri: 50 fidanın eşit sıralara dikilebileceği sıra boylarını kalansız bölmeyle bulma; katı çarpan sanan öneriyi reddetme (bileşen a, c)
- Soru: Okul bahçesine 50 fidan dikilecek. Her sırada eşit sayıda fidan olacak ve hiç fidan artmayacak. Sıra başına 4, 5, 6, 10 ve 25 fidan denemelerinden hangilerinin uygun olduğunu bul. Sonra bir arkadaşının "100 fidanlık tek bir sıra da olur" önerisini gerekçesiyle değerlendir.
- Fabrikada: Fabrikanın maket masasında fidan sıraları belirir: 6'lık sıralar kurulunca 2 fidan kenarda kalır, 10'luk sıralarda hiç fidan artmaz; 100'lük sıra yarısı boş görünür.
- Adımlar: Her sıra boyu için 50 fidanın tam bölünüp bölünmediğine bak. → Hiç fidan artmayan boyları seç. → 100 fidanlık sıra önerisini gerekçesiyle değerlendir.
- Etkileşim (cevap anahtarı):
  - **Uygun sıra boyları** · `kalan`: n = 50, denenen [4, 5, 6, 10, 25] → kalansız [5, 10, 25]
  - **Gerekçe: 100 fidanlık sıra** · `secim` _(gerekçe)_
    - a) Olur: 100 = 50 × 2 olduğu için 100 de 50'nin çarpanıdır; uzun bir sıra bütün fidanları alabilir. — ✘ `E_FACTOR_MULTIPLE`
    - b) Olmaz: 100 fidanlık bir sırayı doldurmaya 50 fidan yetmez; 100, 50'nin katıdır, çarpanı değildir. — ✔
    - c) Olur: 6'lık sıralarda olduğu gibi birkaç fidan artsa da sıra kurulur; 100'lük sıra da eksik kalsa olur. — ✘ `E_REMAINDER`
- Çözüm: Uygun boylar 5, 10 ve 25'tir (50 = 5 × 10 = 25 × 2). 4'lük sıralarda 2, 6'lık sıralarda 2 fidan artar. 100 fidanlık sıra olmaz: 50 fidan onu dolduramaz; 100, 50'nin katıdır, çarpanı değildir.
- `E_REMAINDER` → L2: Fidan artıyorsa sıralar eşit dolmamıştır; 50'yi kalansız bölmeyen sıra boyu 50'nin çarpanı değildir.
- `E_FACTOR_MULTIPLE` → L2: Bir sayının çarpanı o sayıdan büyük olamaz; 100, 50'den büyüktür, 50'nin katıdır, çarpanı değildir.
- Yardım: none


## L3 · Çarpan Defteri: Hiçbirini Kaçırma

_tam seviye · bileşenler: b, c, e · hata kodları: E_DOUBLE_ROOT, E_MISSING_PAIR, E_NOT_FACTOR, E_ONE_SELF, E_STOP_EARLY_

### 013 · Model (Usta Nehir gösterir) · Çarpan Defteri · fabrika

- Beceri: 36'nın çarpanlarını 1'den başlayarak çift çift yazma ve aramayı doğru yerde bitirme (bileşen b, c)
- Soru: Usta Nehir 36'nın çarpanlarını Çarpan Defteri'ne yazıyor: "1 × 36, 2 × 18, 3 × 12, 4 × 9; 5'te kalan var; 6 × 6. Sırada 7 var..." Usta'nın bu noktada ne yapması gerektiğine karar ver. Sonra defterdeki çarpan listesini tamamla.
- Fabrikada: Usta Nehir defterde her çifti yazınca iki sayı gökkuşağı yayıyla bağlanır; 6 × 6'da yay tek sayının üstünde kapanır. 7'ye gelince '7 × 7 = 49 > 36' ışığı yanar ve defter kapanır.
- Adımlar: Usta'nın yazdığı çiftleri oku; her çiftin iki sayısını listeye taşı. → 7'de ne yapılacağına karar ver. → 36'nın çarpan listesini tamamla.
- Etkileşim (cevap anahtarı):
  - **Sırada 7 var** · `secim`
    - a) Durmalı, ama 6 × 6'yı iki çarpan sayıp 6'yı listeye iki kez yazmalı; her çiftin iki ayrı sayısı vardır. — ✘ `E_DOUBLE_ROOT`
    - b) Durmalı: 7 × 7 = 49, 36'yı geçer; 7 ve sonrası ancak daha önce yazılmış küçük eşlerle çift kurabilir. — ✔
    - c) Aslında 4 × 9'dan sonra durmalıydı: 5 kalan bıraktı; bir sayı kalan bırakınca sonrasında yeni çift çıkmaz. — ✘ `E_STOP_EARLY`
  - **36'nın çarpan listesi** · `liste`: 36 → [1, 2, 3, 4, 6, 9, 12, 18, 36]
- Çözüm: 7 × 7 = 49 > 36 olduğu için 7'de durulur; daha büyük her çarpanın eşi zaten yazılmış küçük bir sayıdır. 36'nın çarpanları: 1, 2, 3, 4, 6, 9, 12, 18, 36. 6 × 6 çiftinde 6 listeye bir kez yazılır.
- İpuçları: Çarpanlar çift çift gelir; küçük sayıyı bulunca eşini hemen yaz. / Küçük sayının kendisiyle çarpımı 36'yı geçerse yeni küçük eş kalmamıştır. / 7 × 7 = 49 > 36: dur. Liste: 1, 2, 3, 4, 6, 9, 12, 18, 36 (6 bir kez).
- `E_STOP_EARLY` → L3: 5'in kalan bırakması aramayı bitirmez; 6 × 6 = 36 çiftini bulmak için 6'ya da bakmak gerekir.
- `E_DOUBLE_ROOT` → L3: 6 × 6 çiftinde iki sayı aynıdır; 6, 36'nın tek bir çarpanıdır ve listeye bir kez yazılır.
- `E_MISSING_PAIR` → L3: Bir küçük çarpanı yazıp eşini unutmuşsun; 36'yı o sayıya bölerek eşini bul ve listeye ekle.
- `E_NOT_FACTOR` → L2: Listede 36'yı kalansız bölmeyen bir sayı var; çarpan listesine yalnız 36'yı tam bölen sayılar girer.
- `E_ONE_SELF` → L3: 1 × 36 çiftini unutma: 1 ve 36'nın kendisi de 36'nın çarpanıdır.
- Yardım: full

### 014 · Rehberli · Çarpan Defteri · fabrika

- Beceri: 60'ın çarpanlarını adlı adımlarla sistematik listeleme ve durma noktasını belirleme (bileşen b, c)
- Soru: 60 sandıklık sipariş için Çarpan Defteri'ni doldur. 1. adım: 1'den başla. 2. adım: her bulduğun küçük çarpanın eşini hemen yanına yaz. 3. adım: küçük sayının kendisiyle çarpımı 60'ı geçince dur ve durma yerini seç.
- Fabrikada: Çırak her küçük çarpanı yazınca defter eşini sağ sütunda açar ve gökkuşağı yayı ikisini bağlar; 7 kalan kovasına 4 sandık düşürür, 8'de '8 × 8 = 64 > 60' ışığı yanar.
- Adımlar: 1. adım: 1 × 60 ile başla. → 2. adım: 2, 3, 4, 5, 6 … dene; her kalansız sayının eşini yanına yaz. → 3. adım: nerede durulacağını seç.
- Etkileşim (cevap anahtarı):
  - **1. ve 2. adım: çiftleri yaz** · `liste`: 60 → [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60]
  - **3. adım: nerede durulur?** · `secim`
    - a) 5 × 12 yazılınca durulur; 5 kalansız böldüğü için arama tamamlanmış sayılır, 6'ya bakmaya gerek kalmaz. — ✘ `E_STOP_EARLY`
    - b) 30'a kadar her sayı denenince durulur; ama 2'nin eşi 30 ayrıca yazılmaz, çünkü 2 zaten listededir. — ✘ `E_MISSING_PAIR`
    - c) 8'e gelince durulur: 8 × 8 = 64, 60'ı geçer; 7 ise denenir, çünkü 7 × 7 = 49 hâlâ 60'tan küçüktür. — ✔
- Çözüm: 60'ın çarpanları: 1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60 (1 × 60, 2 × 30, 3 × 20, 4 × 15, 5 × 12, 6 × 10). 7 denenir ve kalan bırakır; 8 × 8 = 64 > 60 olduğu için 8'de durulur.
- İpuçları: Her küçük çarpanın bir eşi vardır; ikisini birlikte yaz. / Durma kuralı: denenecek sayının kendisiyle çarpımı 60'ı geçince dur. / 7 × 7 = 49 ≤ 60 (dene, kalan 4), 8 × 8 = 64 > 60 (dur).
- `E_MISSING_PAIR` → L3: Bir küçük çarpanın eşini yazmamışsın; 2 × 30 = 60 olduğu için 30 da listede olmalı.
- `E_STOP_EARLY` → L3: Aramayı erken bitirdin; 6 × 10 = 60 çifti 5'ten sonra gelir. Küçük sayının kendisiyle çarpımı 60'ı geçmeden durma.
- `E_NOT_FACTOR` → L2: Listede 60'ı kalansız bölmeyen bir sayı var; o sayıyı bantta denesen kovaya sandık düşerdi.
- `E_ONE_SELF` → L3: 1 × 60 çifti listenin başıdır; 1 ve 60 da 60'ın çarpanıdır.
- Yardım: full

### 015 · Azalan yardım · Çarpan Defteri · fabrika

- Beceri: 16'nın çarpanlarını listelerken a × a çiftini bir kez yazma, çarpan sayısını bulma ve 'her çarpanın eşi de listededir' önermesini örneklerle destekleme (bileşen b, c, e)
- Soru: 16 sandıkla kurulabilen paletlerden biri, satır ve sütun sayısı eşit olan kare biçimli bir palettir. Çarpan Defteri'ni doldur ve bu paletin sayısını kaç kez yazacağına dikkat et. 16'nın kaç çarpanı olduğunu bul. Sonra "Defterdeki her çarpanın eşi de listededir" önermesini destekleyen örnekleri seç.
- Fabrikada: Defterde 4 × 4 yazılınca gökkuşağı yayı aynı 4 kartının üstünde kapanır ve kart bir kez yanar; ikinci 4 kartı eklenirse kart titreyip geri düşer.
- Adımlar: 16'nın çarpan listesini çift çift yaz. → Listede kaç sayı olduğunu say. → Önermeyi destekleyen örnekleri seç.
- Etkileşim (cevap anahtarı):
  - **16'nın çarpan listesi** · `liste`: 16 → [1, 2, 4, 8, 16]
  - **Kaç çarpan?** · `sayi`: cevap **5** (`len(divisors(16))`) · tuzak: 6 `E_DOUBLE_ROOT`; 3 `E_ONE_SELF`
  - **Destekleyen örnekler** · `coklu_secim`
    - a) 16'da 2'nin eşi 8'dir ve 8 de listededir. — ✔
    - b) 16'da 4'ün iki ayrı eşi vardır, 4 ve yine 4; bu yüzden liste 4'ü iki kez taşır. — ✘ `E_DOUBLE_ROOT`
    - c) 16'da 4'ün eşi yine 4'tür; liste onu bir kez taşır. — ✔
    - ç) 16'da 3'ün eşi 5'tir, çünkü 3 + 5 + 8 = 16 eder. — ✘ `E_NOT_FACTOR`
    - d) 16'da 1'in eşi 16'dır; ikisi de listededir. — ✔
- Çözüm: 16'nın çarpanları 1, 2, 4, 8, 16'dır; 4 × 4 çiftinde 4 bir kez yazılır, bu yüzden çarpan sayısı 5'tir. 1–16, 2–8, 4–4 eşleri önermeyi destekler. 3, 16'nın çarpanı değildir.
- İpuçları: Kare biçimli palette satır ve sütun aynı sayıdır: 4 × 4. / Aynı sayı listeye iki kez yazılmaz; listedeki sayıları say. / 1, 2, 4, 8, 16 → 5 çarpan. Eşler: 1–16, 2–8, 4–4.
- `E_DOUBLE_ROOT` → L3: 4 × 4 çiftinde iki sayı aynıdır; 4, 16'nın tek bir çarpanıdır. Onu iki kez yazmak ya da saymak listeyi yanlış uzatır.
- `E_MISSING_PAIR` → L3: Bir küçük çarpanın eşini unuttun; 16'yı o sayıya bölerek eşini bul.
- `E_ONE_SELF` → L3: 1 × 16 çiftini unutma: 1 ve 16 da 16'nın çarpanıdır; onlarsız sayı 3 çıkar.
- `E_NOT_FACTOR` → L2: 3, 16'yı kalansız bölmez (16 = 3 × 5 + 1); toplama ile çift kurulmaz, çift çarpmayla kurulur.
- Yardım: on_request

### 016 · Arıza Masası · Arıza Masası · fabrika

- Beceri: 48'in çarpan listesinde kalan görünce aramayı erken bitiren hatalı robot çözümünü bulma (bileşen b, c)
- Soru: Pırıl ile Tork 48'in çarpanlarını Çarpan Defteri'ne yazdı. Biri hatalı. Hatalı robotu bul, sonra ona hatırlatacağın kuralı seç.
- Fabrikada: Tork'un defteri 4 × 12'den sonra kapanır; Duvar'da 6 × 8 çivisi boş kalır ve gökkuşağı yayı yarım kalmış gibi kırmızı yanıp söner.
- Adımlar: İki defteri ve çalışmaları oku. → Hangi çiftlerin yazıldığını, hangisinin eksik olduğunu kontrol et. → Hatalı robotu ve doğru kuralı seç.
- Etkileşim (cevap anahtarı):
  - **Hatalı robotu seç** · `tanilama`: hatalı **Tork** `E_STOP_EARLY`
    - Tork: 1 × 48, 2 × 24, 3 × 16, 4 × 12. 5 kalan bıraktı; kalan çıkınca aramayı bitirdim.
    - Pırıl: 1 × 48, 2 × 24, 3 × 16, 4 × 12, 5 kalanlı, 6 × 8; 7 × 7 = 49 > 48 olduğu için 7'de durdum.
  - **Tork'a hatırlatılacak kural** · `secim`
    - a) Tork 6'yı bulmuş ama eşini yazmamış; listesine yalnız 8'i eklemesi yeterlidir. — ✘ `E_MISSING_PAIR`
    - b) Kalan çıkması durma işareti değildir; denenen sayının kendisiyle çarpımı 48'i geçene kadar, yani 7'ye kadar devam et. — ✔
    - c) Tork doğru durmuş; bir sayı kalan bıraktıktan sonra ondan büyük sayılar 48'i hiçbir zaman kalansız bölemez, aramak boşunadır. — ✘ `E_STOP_EARLY`
- Çözüm: Hatalı olan Tork: 5'in kalan bırakmasını durma işareti sanmış, 6 × 8 çiftini kaçırmış. 6 × 6 = 36 ≤ 48 olduğu için 6 denenmeliydi; 7 × 7 = 49 > 48 olduğu için 7'de durulur. Doğru liste: 1, 2, 3, 4, 6, 8, 12, 16, 24, 48.
- İpuçları: Durma kuralı kalana değil, sayının kendisiyle çarpımına bakar. / Tork'un listesinde 6 ve 8 var mı? 6 × 8 kaç eder? / 6 × 8 = 48; Tork 5'te durduğu için bu çifti kaçırdı. Hatalı: Tork.
- `E_STOP_EARLY` → L3: Tork 5'te kalan görünce durmuş; 6 × 6 = 36 hâlâ 48'den küçük olduğu için arama sürmeliydi, 6 × 8 çifti böyle kaçtı.
- `E_MISSING_PAIR` → L3: Tork'un listesinde 6 da 8 de yok; sorun yalnız eşi yazmamak değil, 6'ya hiç bakmadan aramayı bitirmek.
- Yardım: on_request

### 017 · Bağımsız · Çarpan Defteri · fabrika

- Beceri: 54'ün çarpan listesini yardımsız çıkarma ve aramanın nerede bittiğini gerekçelendirme (bileşen b, c)
- Soru: 54 sandıklık sipariş için Çarpan Defteri'ni yardımsız doldur. Sonra aramayı nerede bitirdiğini gerekçesiyle seç.
- Fabrikada: Defter 7'yi denediğinde kalan kovasına 5 sandık düşer; 8'e gelince '8 × 8 = 64 > 54' ışığı yanar, Duvar'da 4 gökkuşağı yayı tamamlanır.
- Adımlar: 54'ün çarpanlarını 1'den başlayarak çift çift yaz. → Aramanın bittiği yeri belirle. → Durma gerekçeni seç.
- Etkileşim (cevap anahtarı):
  - **54'ün çarpan listesi** · `liste`: 54 → [1, 2, 3, 6, 9, 18, 27, 54]
  - **Gerekçe: nerede durdun?** · `secim` _(gerekçe)_
    - a) 8'de durdum: 7 kalan bıraktı ve 8 × 8 = 64, 54'ü geçer; sonraki her çarpan yazdığım küçük bir çarpanın eşidir. — ✔
    - b) 3 × 18'den sonra durdum; 4 ve 5 kalan bıraktığı için daha büyük sayılarda yeni bir çarpan çifti aramak artık gereksizdir. — ✘ `E_STOP_EARLY`
    - c) 6'yı bulunca durdum; 6'nın eşi 9 olduğu için 9'u ayrıca denemem gerekmedi, onu listeye de yazmadım. — ✘ `E_MISSING_PAIR`
- Çözüm: 54'ün çarpanları: 1, 2, 3, 6, 9, 18, 27, 54 (1 × 54, 2 × 27, 3 × 18, 6 × 9). 4, 5 ve 7 kalan bırakır. 8 × 8 = 64 > 54 olduğu için 8'de durulur.
- `E_MISSING_PAIR` → L3: Bir küçük çarpanın eşini listeye yazmadın; 6 × 9 = 54 olduğu için 9 da listede olmalı.
- `E_STOP_EARLY` → L3: 4 ve 5'in kalan bırakması aramayı bitirmez; 6 × 9 çifti daha sonra gelir. 7 × 7 = 49 ≤ 54 olduğu için 7'ye kadar denemelisin.
- `E_NOT_FACTOR` → L2: Listende 54'ü kalansız bölmeyen bir sayı var; o sayı 54'ün çarpanı değildir.
- `E_ONE_SELF` → L3: 1 × 54 çiftini unutma: 1 ve 54 de 54'ün çarpanıdır.
- Yardım: none

### 018 · Transfer · Çarpan Defteri · fotoğraf albümü

- Beceri: 70 fotoğrafın sayfalara eşit dağılımlarını çarpan listesiyle bulma ve eşi eksik bir listeyi düzeltme (bileşen b, c)
- Soru: Sınıfın 70 fotoğrafı bir albüme yerleştirilecek. Her sayfada eşit sayıda fotoğraf olacak ve hiçbir sayfada boş yer kalmayacak. Bir sayfadaki fotoğraf sayısı için bütün seçenekleri bul. Bir arkadaşın 1, 2, 5, 7, 14, 35, 70 listesini yazdı. Listenin neden eksik olduğunu gerekçesiyle seç.
- Fabrikada: Fabrikanın ekranındaki albüm maketinde sayfa başına 7 fotoğraf seçilince 10 sayfa dolar; arkadaşın listesinde 10 kartı yerine boş bir çerçeve yanıp söner.
- Adımlar: 70'in bütün çarpanlarını çift çift yaz. → Arkadaşının listesini kendi listenle karşılaştır. → Eksikliğin gerekçesini seç.
- Etkileşim (cevap anahtarı):
  - **Sayfa başına fotoğraf seçenekleri** · `liste`: 70 → [1, 2, 5, 7, 10, 14, 35, 70]
  - **Gerekçe: eksik liste** · `secim` _(gerekçe)_
    - a) Liste eksik değil fazla: 1 ve 70 çıkarılmalı, çünkü bir sayfaya 1 fotoğraf ya da 70 fotoğraf koymak sayılmaz. — ✘ `E_ONE_SELF`
    - b) Liste tamam: 8 ve 9 kalan bıraktığı için 7'den sonra başka bir fotoğraf sayısı aramaya hiç gerek yoktur. — ✘ `E_STOP_EARLY`
    - c) 7 fotoğraflık sayfalar 7 × 10 = 70 demektir; arkadaşın 7'yi yazmış ama eşi 10'u yazmamış, eşler birlikte yazılır. — ✔
- Çözüm: 70'in çarpanları: 1, 2, 5, 7, 10, 14, 35, 70 (1 × 70, 2 × 35, 5 × 14, 7 × 10). Arkadaşın 7'yi yazıp eşi 10'u unutmuş; sayfa başına 10 fotoğraf koyarsak 7 sayfa dolar.
- `E_MISSING_PAIR` → L3: Bir sayıyı yazıp eşini yazmamak listeyi eksik bırakır; 7 × 10 = 70 olduğu için 10 da seçeneklerden biridir.
- `E_STOP_EARLY` → L3: 8 ve 9'un kalan bırakması aramayı bitirmez; 7'nin eşi 10 çoktan bulunmuş olmalıydı.
- `E_NOT_FACTOR` → L2: Listede 70'i kalansız bölmeyen bir sayı var; o sayıda fotoğraf koyunca son sayfa boş kalır.
- `E_ONE_SELF` → L3: Tek sayfaya 70 fotoğraf ya da her sayfaya 1 fotoğraf da eşit dağılımdır; 1 ve 70, 70'in çarpanıdır.
- Yardım: none


## L4 · Ters Sipariş: Eksik Çarpanı Bul

_tam seviye · bileşenler: b, e, ç · hata kodları: E_FACTOR_MULTIPLE, E_INVERSE, E_MISSING_PAIR, E_NOT_FACTOR, E_ONE_SELF, E_REMAINDER, E_ROW_COL_

### 019 · Model (Usta Nehir gösterir) · Ters Sipariş · fabrika

- Beceri: a × ? = n biçimindeki ters siparişte eksik çarpanı bölmeyle bulma ve yöntemi önerme olarak ifade etme (bileşen b, ç)
- Soru: Usta Nehir ters bir siparişi sesli çözüyor: "72 sandık 8 satıra dizilecek; her satırda kaç sandık olmalı? Bu 8 × ? = 72 sorusudur ve bölmeyle çözülür: 72 ÷ 8 = 9. Kontrol: 8 × 9 = 72." Usta'nın yöntemiyle eksik sütun sayısını gir. Sonra yöntemi doğru anlatan önermeyi seç.
- Fabrikada: Usta Nehir pres kolunu 8 satıra çeker; pres 9 sütun doldurup durur ve sayaç 72'de kilitlenir. 64 sütun girilince pres taşan sandıklarla kırmızı yanar.
- Adımlar: Usta'nın çözümünü izle: 8 × ? = 72. → Eksik sütun sayısını bölmeyle bul ve çarparak kontrol et. → Yöntemi anlatan önermeyi seç.
- Etkileşim (cevap anahtarı):
  - **8 × ? = 72** · `sayi`: cevap **9** (`72 // 8`) · tuzak: 64 `E_INVERSE`; 80 `E_INVERSE`
  - **Yöntemin önermesi** · `secim`
    - a) a × ? = n ise eksik çarpan n ÷ a'dır; bulunan sayı a ile çarpılınca yeniden n'yi vermelidir. — ✔
    - b) a × ? = n ise eksik çarpan n − a'dır; çünkü büyük sayıdan küçük sayı çıkarılınca geriye eşi kalır. — ✘ `E_INVERSE`
    - c) a × ? = n ise eksik çarpan n + a'dır; satır eklendikçe sütun da o kadar büyür ve toplam korunur. — ✘ `E_INVERSE`
- Çözüm: 8 × ? = 72 için 72 ÷ 8 = 9; kontrol 8 × 9 = 72. Önerme: a × ? = n ise eksik çarpan n ÷ a'dır ve a × (n ÷ a) = n olmalıdır. 72 − 8 = 64 ya da 72 + 8 = 80 çarpanı vermez: 8 × 64 = 512.
- İpuçları: Çarpmanın tersi bölmedir. / 8 × ? = 72 sorusunda 72'yi 8'e böl. / 72 ÷ 8 = 9; 8 × 9 = 72 ile kontrol et.
- `E_INVERSE` → L4: Eksik çarpan çıkarma ya da toplamayla bulunmaz; 8 × 64 = 512 olur. Çarpmanın tersi bölmedir: 72 ÷ 8 = 9.
- Yardım: full

### 020 · Rehberli · Ters Sipariş · fabrika

- Beceri: Asılı bir paletten sandık sayısını bulma; çarpanın çarpanının da çarpan olduğunu örneklerle destekleme (bileşen b, e)
- Soru: Çarpan Duvarı'nda 6 × 12 paleti asılı, sandık sayısı silinmiş. 1. adım: sandık sayısını bul. 2. adım: 3, 6'nın çarpanıdır; 3 satırlık palet kaç sütun olur? 3. adım: "a, b'nin çarpanı ve b, n'nin çarpanıysa a da n'nin çarpanıdır." önermesini destekleyen örnekleri seç.
- Fabrikada: Duvar'daki 6 × 12 paletinin altındaki sayaç silik; çırak çarpımı girince sayaç 72'yi gösterir. Sonra pres 3 satıra çekilir, 24 sütunu boş gözsüz doldurur ve Duvar'a 3 × 24 asılır.
- Adımlar: 1. adım: 6 × 12 çarpımını bul. → 2. adım: 3 × ? = 72 için eksik çarpanı bölmeyle bul. → 3. adım: önermeyi destekleyen örnekleri seç.
- Etkileşim (cevap anahtarı):
  - **1. adım: sandık sayısı** · `sayi`: cevap **72** (`6 * 12`) · tuzak: 18 `E_INVERSE`
  - **2. adım: 3 × ? = 72** · `sayi`: cevap **24** (`72 // 3`) · tuzak: 69 `E_INVERSE`
  - **3. adım: destekleyen örnekler** · `coklu_secim`
    - a) 2, 6'nın çarpanı; 6 da 72'nin çarpanı; gerçekten 72 = 2 × 36. — ✔
    - b) 5, 10'un çarpanı; 10 da 72'nin çarpanıdır, çünkü 72 = 10 × 7 + 2. — ✘ `E_NOT_FACTOR`
    - c) 4, 12'nin çarpanı; 12 de 72'nin çarpanı; gerçekten 72 = 4 × 18. — ✔
    - ç) 3, 6'nın çarpanı; 6'dan 3 çıkarılınca 3 kaldığı gibi 72'den 3 çıkarılınca eşi 69 olur. — ✘ `E_INVERSE`
- Çözüm: 6 × 12 = 72. 3 × ? = 72 için 72 ÷ 3 = 24. 2 → 6 → 72 ve 4 → 12 → 72 örnekleri önermeyi destekler: 72 = 2 × 36 = 4 × 18. 10, 72'nin çarpanı değildir; eşi bölmeyle bulunur, çıkarmayla bulunmaz.
- İpuçları: Sandık sayısı satır × sütundur; eksik çarpan bölmeyle bulunur. / 3 × 24 = 72 olup olmadığını kontrol et. / Örneklerde iki koşul da sağlanmalı: a, b'nin çarpanı ve b, 72'nin çarpanı.
- `E_INVERSE` → L4: Çarpımı toplama, eksik çarpanı çıkarma ile bulamazsın: 6 + 12 = 18, 3 × 69 = 207 eder. Çarpımı çarparak, eksik çarpanı bölerek bul.
- `E_NOT_FACTOR` → L2: 10, 72'yi kalansız bölmez (72 = 10 × 7 + 2); önermenin koşulu sağlanmadığı için bu örnek önermeyi desteklemez.
- Yardım: full

### 021 · Azalan yardım · Ters Sipariş · fabrika

- Beceri: Bütün çarpanlarından biri silinmiş bir sayıyı çarpan çiftleriyle bulma (bileşen b, ç)
- Soru: Çarpan Defteri'nden bir sayfa yırtılmış. Sayfada bir sayının bütün çarpanları yazılıydı; geriye "1, 3, 13, ?" kaldı. Silinen sayı, yani siparişteki sandık sayısı kaç? Bul, listeyi tamamla ve neden o sayı olduğunu seç. İstersen ipucu al.
- Fabrikada: Defter sayfası yırtık: '1, 3, 13, ?' kartları yanar. Çırak 3 ile 13'ü gökkuşağı yayıyla bağlayınca yay ortada kapanır ve 1'in karşısındaki boş kart 39'u gösterir.
- Adımlar: 1'in eşinin sayının kendisi olduğunu hatırla. → 3 ile 13'ün eş olup olmadığını düşün ve sayıyı bul. → Listeyi tamamla ve gerekçeni seç.
- Etkileşim (cevap anahtarı):
  - **Silinen sayı** · `sayi`: cevap **39** (`3 * 13`) · tuzak: 16 `E_INVERSE`; 10 `E_INVERSE`
  - **Listeyi tamamla** · `liste`: 39 → [1, 3, 13, 39]
  - **Neden bu sayı?** · `secim`
    - a) Sayı 13'tür: listenin son sayısı her zaman sayının kendisidir, soru işareti sayfaya fazladan yazılmıştır. — ✘ `E_ONE_SELF`
    - b) 1'in eşi sayının kendisidir ve 3'ün eşi 13 olmalıdır; 3 × 13 = 39 olduğu için iki çift de 39'da tamamlanır. — ✔
    - c) En büyük iki çarpan toplanınca sayı bulunur: 3 + 13 = 16 olur ve 16'nın listesi de 1, 3, 13 ile başlar. — ✘ `E_INVERSE`
- Çözüm: 1'in eşi sayının kendisidir; 3'ün eşi de listede olmalıdır ve tek aday 13'tür. 3 × 13 = 39. Liste: 1, 3, 13, 39 (1 × 39, 3 × 13). 16 olamaz: 3, 16'yı kalansız bölmez.
- İpuçları: Çarpanlar çift çift gelir; çiftin çarpımı sayıyı verir. / 3'ün eşi hangisi olabilir? / 3 × 13 = 39; liste 1, 3, 13, 39.
- `E_INVERSE` → L4: Çarpan çiftinden sayıyı toplama ya da çıkarma vermez; 3 + 13 = 16 olur ama 3, 16'nın çarpanı değildir. Çift çarpılır: 3 × 13 = 39.
- `E_MISSING_PAIR` → L3: Bir çarpanın eşini yazmadın; 3 × 13 = 39 ve 1 × 39 çiftlerinin dört sayısı da listede olmalı.
- `E_ONE_SELF` → L3: 13 sayı olsaydı 3, 13'ü kalansız bölmezdi. Listenin sonu sayının kendisidir ve o sayı 1'in eşidir: 39.
- Yardım: on_request

### 022 · Arıza Masası · Arıza Masası · fabrika

- Beceri: Eksik çarpanı çıkarmayla bulan hatalı robot çözümünü bulma ve çarparak kontrol etme (bileşen b, ç)
- Soru: Sipariş 104 sandık; pres 8 satır seçti. Pırıl ile Tork her satıra kaç sandık düşeceğini hesapladı. Biri hatalı. Hatalı robotu bul ve hatasını açıklayan seçeneği seç.
- Fabrikada: Tork 96 sütun girince pres 8 satırı doldurmaya başlar, sayaç 104'ü geçip 768'e tırmanır ve kırmızı taşma ışığı yanar; Pırıl'ın 13 sütunu sayacı tam 104'te durdurur.
- Adımlar: İki robotun çalışmasını oku. → Her cevabı 8 ile çarparak kontrol et. → Hatalı robotu ve hatanın nedenini seç.
- Etkileşim (cevap anahtarı):
  - **Hatalı robotu seç** · `tanilama`: hatalı **Tork** `E_INVERSE`
    - Pırıl: 8 × ? = 104 → 104 ÷ 8 = 13. Kontrol: 8 × 13 = 104.
    - Tork: 104 sandıktan 8 satırı çıkardım: 104 − 8 = 96 sütun.
  - **Hatanın nedeni** · `secim`
    - a) Tork çarpmanın tersini çıkarma sanmış; 8 × 96 = 768 olur, 104 değil. Eksik çarpan bölmeyle bulunur: 104 ÷ 8 = 13. — ✔
    - b) Tork yalnız işlem yönünü karıştırmış; 8'i çıkarmak yerine 104'e ekleyip 112 bulsaydı doğru sütun sayısına ulaşırdı. — ✘ `E_INVERSE`
    - c) İki robot da doğru; 13 sütun ile 96 sütun, aynı paletin satırı ile sütunu yer değiştirmiş iki ayrı görünüşüdür. — ✘ `E_ROW_COL`
- Çözüm: Hatalı olan Tork: 104 − 8 = 96 çarpmanın tersi değildir; 8 × 96 = 768. Eksik çarpan 104 ÷ 8 = 13; kontrol 8 × 13 = 104.
- İpuçları: Bulduğun sayıyı 8 ile çarp; 104 çıkmalı. / 8 × 96 kaç eder? / 8 × 96 = 768 ≠ 104, 8 × 13 = 104. Hatalı: Tork.
- `E_INVERSE` → L4: Eksik çarpanı çıkarma ya da toplamayla bulmak çarpımı bozar; 8 × 96 = 768, 8 × 112 = 896 olur. Doğru yol bölmedir: 104 ÷ 8 = 13.
- `E_ROW_COL` → L1: Çevrilmiş palet aynı iki sayıyı kullanır; 8 × 13 ile 8 × 96 farklı iki sayı içerir ve 8 × 96 hiç 104 etmez.
- Yardım: on_request

### 023 · Bağımsız · Ters Sipariş · fabrika

- Beceri: 66 için eksik çarpanı yardımsız bulma, sonucu çarparak doğrulama ve yöntemi sözel/sembolik anlatma (bileşen b, ç)
- Soru: 66 sandıklık siparişte pres 6 satır seçti. Eksik sütun sayısını bul ve sonucu doğrulayan gerekçeyi seç. Sonra 6'nın bir çarpanı olan 3 ile kurulacak palette kaç sütun olacağını bul. Son olarak yöntemini bir cümle ve bir işlemle yaz. Yazın yalnız bu cihazda kalır.
- Fabrikada: Çırak 11 sütun girince pres 6 satırı boş gözsüz doldurur ve sayaç 66'da durur; 3 satıra çekilince pres 22 sütun doldurur ve Duvar'a 3 × 22 de asılır.
- Adımlar: 6 × ? = 66 için eksik çarpanı bul. → Sonucun doğruluğunu gösteren gerekçeyi seç. → 3 × ? = 66 için eksik çarpanı bul. → Yöntemini bir cümle ve bir işlemle yaz.
- Etkileşim (cevap anahtarı):
  - **6 × ? = 66** · `sayi`: cevap **11** (`66 // 6`) · tuzak: 60 `E_INVERSE`; 72 `E_INVERSE`
  - **Gerekçe: neden 11?** · `secim` _(gerekçe)_
    - a) 66 − 6 = 60 olduğu için 60 sütun gerekir; satır sayısı sandık sayısından çıkarılınca eşi bulunur. — ✘ `E_INVERSE`
    - b) 66 ÷ 6 = 11 ve 6 × 11 = 66 olduğu için 6 ile 11, 66'nın çarpan çiftidir; bölme ile çarpma birbirini doğrular. — ✔
    - c) 11 sütun bulununca 11 × 6 diye ikinci bir çift de Duvar'a asılır; sırası değişen çarpım her zaman yeni bir çifttir. — ✘ `E_ROW_COL`
  - **3 × ? = 66** · `sayi`: cevap **22** (`66 // 3`) · tuzak: 63 `E_INVERSE`
  - **Yöntemini yaz** · `yazma` _(gerekçe)_: 6 × ? = 66 sorusunu nasıl çözdüğünü bir cümle ve bir işlemle yaz. _(örnek: 66'yı 6'ya böldüm: 66 ÷ 6 = 11. Kontrol için 6 × 11 = 66 yaptım; bu yüzden eksik çarpan 11.)_
- Çözüm: 66 ÷ 6 = 11; kontrol 6 × 11 = 66. 3 × ? = 66 için 66 ÷ 3 = 22. 3, 6'nın çarpanı olduğu için 66'nın da çarpanıdır. Yazılı açıklamada bölme işlemi ve çarpma kontrolü bulunmalıdır.
- Rubrik: Eksik çarpanı bölmeyle bulduğunu yazıyor (66 ÷ 6 = 11). · Sonucu çarpmayla kontrol ediyor (6 × 11 = 66). · Çıkarma ya da toplama kullanmıyor; yöntemi kendi cümlesiyle açıklıyor. · Yetişkin onayı: puan otomatik verilmez; öğretmen ya da veli açıklamayı okur.
- `E_INVERSE` → L4: Eksik çarpanı çıkarma ya da toplama vermez; 6 × 60 = 360 olur. Çarpmanın tersi bölmedir: 66 ÷ 6 = 11.
- `E_ROW_COL` → L1: 11 × 6 ile 6 × 11 aynı iki çarpanı kullanır; Duvar'a bir kez asılır, yeni çift değildir.
- Yardım: none

### 024 · Transfer · Ters Sipariş · karo döşeme

- Beceri: 28 karoluk dikdörtgen zeminde eksik kenarı bölmeyle bulma ve 'çarpanın çarpanı da çarpandır' önermesini örneklerle destekleme (bileşen b, e)
- Soru: Bir odanın zeminine 28 kare karo döşenecek; zemin dikdörtgen olacak ve hiç karo kesilmeyecek. Zeminin bir kenarına 4 karo sığıyor. Diğer kenara kaç karo gelir? Gerekçeni seç. Sonra "a, b'nin çarpanı ve b, 28'in çarpanıysa a da 28'in çarpanıdır" önermesini destekleyen örnekleri seç.
- Fabrikada: Fabrikanın maket masasındaki zemine karolar dizilir: bir kenara 4 karo yerleşince diğer kenar 7 karoda kapanır ve hiç karo artmaz; 2 karoluk kenar denenince 14 karoluk uzun bir şerit oluşur.
- Adımlar: 4 × ? = 28 için diğer kenarı bul. → Gerekçeni seç. → Önermeyi destekleyen örnekleri seç.
- Etkileşim (cevap anahtarı):
  - **4 × ? = 28** · `sayi`: cevap **7** (`28 // 4`) · tuzak: 24 `E_INVERSE`; 32 `E_INVERSE`
  - **Gerekçe: diğer kenar** · `secim` _(gerekçe)_
    - a) 24, çünkü 28 karodan bir kenardaki 4 karo çıkarılınca diğer kenara düşen karolar bulunur. — ✘ `E_INVERSE`
    - b) 6, çünkü 4 × 6 = 24 karoyla zemin neredeyse dolar; artan 4 karo kenarlara yayılabilir. — ✘ `E_REMAINDER`
    - c) 7, çünkü 28 ÷ 4 = 7 ve 4 × 7 = 28; bir kenarı bilinen zeminde öbür kenar bölmeyle bulunur. — ✔
  - **Destekleyen örnekler** · `coklu_secim`
    - a) 8, 56'nın çarpanı; 56 da 28'in çarpanıdır, çünkü 56 = 28 × 2. — ✘ `E_FACTOR_MULTIPLE`
    - b) 2, 4'ün çarpanı; 4, 28'in çarpanı; gerçekten 28 = 2 × 14. — ✔
    - c) 3, 6'nın çarpanı; 6 da 28'in çarpanıdır, çünkü 28 = 6 × 4 + 4. — ✘ `E_REMAINDER`
    - ç) 7, 14'ün çarpanı; 14, 28'in çarpanı; gerçekten 28 = 7 × 4. — ✔
- Çözüm: 28 ÷ 4 = 7; kontrol 4 × 7 = 28. 2 → 4 → 28 (28 = 2 × 14) ve 7 → 14 → 28 (28 = 7 × 4) örnekleri önermeyi destekler. 6, 28'in çarpanı değildir; 56 ise 28'in katıdır.
- `E_INVERSE` → L4: Bir kenardaki karoları toplamdan çıkarmak diğer kenarı vermez; 4 × 24 = 96 karo olur. Diğer kenar bölmeyle bulunur: 28 ÷ 4 = 7.
- `E_REMAINDER` → L2: 6, 28'i kalansız bölmez (28 = 6 × 4 + 4); karo kesmeden 6'lık kenar kurulamaz, bu örnek önermeyi desteklemez.
- `E_FACTOR_MULTIPLE` → L2: 56, 28'den büyüktür; 28'in katıdır, çarpanı değildir. Önermenin koşulu sağlanmaz.
- Yardım: none


## L5 · VAKA 1 — Açılış Haftası

_vaka · bileşenler: a, b, c, e, ç · hata kodları: E_FACTOR_MULTIPLE, E_INVERSE, E_MISSING_PAIR, E_NOT_FACTOR, E_ONE_SELF, E_REMAINDER, E_ROW_COL, E_STOP_EARLY_

### 025 · Vaka · Palet Presi · fabrika

- Beceri: Açılış haftasının ilk siparişinde 18'in bütün farklı paletlerini kurma ve farklı çift sayısını gerekçelendirme (bileşen b, c)
- Soru: Açılış Haftası, Pazartesi: ilk sipariş 18 sandık. Kurulabilecek bütün farklı paletleri bul. Sonra Duvar'a kaç farklı çift asılacağını gerekçesiyle seç.
- Fabrikada: Açılış günü pres 1'den 5'e kadar satır dener; 4 ve 5 satırda palet geri döner, 6 satırda pres 3 × 6 çivisinin üstüne kapanır. Duvar'da üç çivi yanar.
- Adımlar: 18 için bütün paletleri kur. → Çevrilmiş paletleri ayıkla. → Farklı çift sayısını gerekçesiyle seç.
- Etkileşim (cevap anahtarı):
  - **18'in bütün paletleri** · `palet`: n = 18, mod all → [[1, 18], [2, 9], [3, 6]]
  - **Gerekçe: kaç farklı çift?** · `secim` _(gerekçe)_
    - a) 6 farklı çift vardır: 1 × 18, 2 × 9, 3 × 6 ve bunların yan çevrilmiş hâlleri 18 × 1, 9 × 2, 6 × 3. — ✘ `E_ROW_COL`
    - b) 2 farklı çift vardır: 1 × 18 ile 2 × 9 bulununca 3 satırda yeni bir palet aramaya gerek kalmaz. — ✘ `E_STOP_EARLY`
    - c) 3 farklı çift vardır: 4 satırda boş göz kalır, 5 × 5 = 25 ise 18'i geçer; sonrakiler çevrilmiş paletlerdir. — ✔
- Çözüm: 18'in paletleri: 1 × 18, 2 × 9, 3 × 6. 4 ve 5 satırda boş göz kalır; 5 × 5 = 25 > 18 olduğu için yeni küçük eş yoktur, 6 × 3 ve sonrası çevrilmiş paletlerdir. Farklı çift sayısı 3'tür.
- `E_ROW_COL` → L1: 18 × 1, 9 × 2 ve 6 × 3, 1 × 18, 2 × 9 ve 3 × 6'nın çevrilmişidir; aynı iki çarpanı kullandıkları için ayrı çift sayılmaz.
- `E_STOP_EARLY` → L3: 2 × 9'dan sonra aramayı bırakmak 3 × 6 çiftini kaçırır; 3 × 3 = 9 hâlâ 18'den küçük olduğu için 3 denenmelidir.
- Yardım: none

### 026 · Vaka · Kalan Bandı · fabrika

- Beceri: 75 için kalansız kutu boylarını bulma ve 'kutu büyüdükçe kalan büyür' varsayımını bant kanıtıyla değerlendirme (bileşen a, c)
- Soru: Açılış Haftası, Salı: 75 sandık geldi. Bant 2, 3, 10, 15 ve 25'lik kutuları deneyecek; kovası boş kalan boyları seç. 25'lik kutularla kaç kutu dolacağını bul. Vardiya şefinin varsayımı: "Kutu boyu büyüdükçe kovaya daha çok sandık düşer." Bu varsayımı bant sonuçlarıyla gerekçeli değerlendir.
- Fabrikada: Salı vardiyasında bant 10'luk kutularda kovaya 5 sandık düşürür; daha büyük 15'lik ve 25'lik kutularda kova boş kalır ve kova ışığı yeşile döner.
- Adımlar: Beş boyu bantta dene, kovası boş kalanları seç. → 25'lik kutularla kaç kutu dolduğunu bul. → Şefin varsayımını gerekçesiyle değerlendir.
- Etkileşim (cevap anahtarı):
  - **Kalansız boylar** · `kalan`: n = 75, denenen [2, 3, 10, 15, 25] → kalansız [3, 15, 25]
  - **25'lik kutu sayısı** · `sayi`: cevap **3** (`75 // 25`) · tuzak: 50 `E_INVERSE`
  - **Gerekçe: şefin varsayımı** · `secim` _(gerekçe)_
    - a) Varsayım doğru: 15'lik kutularda da 75 tam bölünmez; 15 × 5 sonuca yakın olduğu için kalan küçüktür ama vardır. — ✘ `E_REMAINDER`
    - b) Varsayım yanlış: 10'luk kutuda 5 sandık kalırken daha büyük 15'lik ve 25'lik kutularda kova boş kalır; kalan boya göre büyümez. — ✔
    - c) Varsayım yanlış, ama nedeni 150'lik kutudur: 150, 75'in iki katı olduğu için 75'in çarpanıdır ve o kutuda kova her zaman boş kalır. — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: Kovası boş kalan boylar 3, 15 ve 25'tir (75 = 3 × 25 = 15 × 5). 2'lik kutuda 1, 10'luk kutuda 5 sandık kalır. 25'lik kutularla 75 ÷ 25 = 3 kutu dolar. Şefin varsayımı yanlıştır: 10'luk kutuda kalan var, daha büyük 15 ve 25'te yok.
- `E_REMAINDER` → L2: 15'lik kutularla 75 = 15 × 5 olur, kova boş kalır; kalan olup olmadığını tahminle değil bölerek kontrol et.
- `E_INVERSE` → L4: Kutu sayısı çıkarmayla bulunmaz: 25 × 50 = 1250 olur. 25 × ? = 75 için 75 ÷ 25 = 3.
- `E_FACTOR_MULTIPLE` → L2: 150, 75'ten büyüktür; 75 sandık 150'lik kutuyu dolduramaz. 150, 75'in katıdır, çarpanı değildir.
- Yardım: none

### 027 · Vaka · Çarpan Defteri · fabrika

- Beceri: 52'nin çarpan listesini çıkarma ve 'yarısı ile kendisi arasında başka çarpan yoktur' önermesini 52 için destekleme (bileşen b, c, e)
- Soru: Açılış Haftası, Çarşamba: 52 sandık. Çarpan Defteri'ni eksiksiz doldur. Sonra "Bir sayının yarısı ile kendisi arasında başka çarpanı yoktur." önermesini 52 için destekleyen gerekçeyi seç.
- Fabrikada: Çarşamba defteri 52'nin çiftlerini gökkuşağı yaylarıyla bağlar; 26 ile 52 arasındaki rafta hiçbir kart yanmaz ve rafın üstünde 'boş aralık' ışığı belirir.
- Adımlar: 52'nin çarpanlarını çift çift yaz. → 26 ile 52 arasında çarpan olup olmadığına bak. → Önermeyi destekleyen gerekçeyi seç.
- Etkileşim (cevap anahtarı):
  - **52'nin çarpan listesi** · `liste`: 52 → [1, 2, 4, 13, 26, 52]
  - **Gerekçe: yarısı ile kendisi arası** · `secim` _(gerekçe)_
    - a) 27'den 51'e kadar hiçbir sayı 52'yi kalansız bölmez; böyle bir çarpanın eşi 1 ile 2 arasında olmak zorunda kalırdı. — ✔
    - b) 26 ile 52 arasında 39 da bir çarpandır, çünkü 39 da 13'ün katıdır; yine de bu örnek önermeyi destekler. — ✘ `E_NOT_FACTOR`
    - c) Yarısı ile kendisi arasında çarpan yoktur ama 52'den sonra 104 bir çarpandır; çarpanlar oradan devam eder. — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: 52'nin çarpanları: 1, 2, 4, 13, 26, 52 (1 × 52, 2 × 26, 4 × 13). 26'dan büyük ve 52'den küçük bir çarpanın eşi 2'den küçük ama 1'den büyük olurdu; böyle bir doğal sayı yok. 39, 52'nin çarpanı değildir (52 = 39 × 1 + 13).
- `E_MISSING_PAIR` → L3: Bir küçük çarpanın eşini yazmadın; 4 × 13 = 52 olduğu için 13 de listede olmalı.
- `E_NOT_FACTOR` → L2: 39, 52'yi kalansız bölmez (52 − 39 = 13 artar); iki sayının 13'ün katı olması birinin ötekinin çarpanı olduğunu göstermez.
- `E_ONE_SELF` → L3: 1 × 52 çiftini unutma: 1 ve 52 de 52'nin çarpanıdır.
- `E_FACTOR_MULTIPLE` → L2: 104, 52'nin katıdır, çarpanı değildir; bir sayının çarpanı o sayıdan büyük olamaz.
- Yardım: none

### 028 · Vaka · Ters Sipariş · fabrika

- Beceri: İki ters siparişte eksik sayıları bulma ve yöntemi sembolik bir önerme olarak dizme (bileşen b, ç)
- Soru: Açılış Haftası, Perşembe: Birinci fişte "? sandık, 5 satır, 6 sütun", ikinci fişte "30 sandık, 3 satır, ? sütun" yazıyor. İki eksik sayıyı bul. Sonra yöntemini anlatan önermeyi çiplerden diz ve önermenin iki fişi nasıl doğruladığını seç.
- Fabrikada: Perşembe fişleri prese takılır: 5 satır × 6 sütun dolunca sayaç 30'da durur; ikinci fişte 3 satır seçilince pres 10 sütunu boş gözsüz doldurur. Önerme Plakası çipleri ışıkla dizilir.
- Adımlar: Birinci fiş: sandık sayısını bul. → İkinci fiş: eksik sütunu bölmeyle bul. → Önermeyi çiplerden diz. → Önermenin iki fişi nasıl doğruladığını seç.
- Etkileşim (cevap anahtarı):
  - **Birinci fiş: 5 × 6 = ?** · `sayi`: cevap **30** (`5 * 6`) · tuzak: 11 `E_INVERSE`
  - **İkinci fiş: 3 × ? = 30** · `sayi`: cevap **10** (`30 // 3`) · tuzak: 27 `E_INVERSE`
  - **Önerme Plakası** · `onerme`: “a × b = n olduğunda a da b de n'nin çarpanıdır.” · tuzak çipler: “a + b = n” `E_INVERSE`; “n − a = b” `E_INVERSE`
  - **Gerekçe: iki fiş** · `secim` _(gerekçe)_
    - a) İkinci fişte 30 − 3 = 27 sütun bulunur; 3 satır ile 27 sütun, 30 sandıklık siparişin çarpan çiftidir. — ✘ `E_INVERSE`
    - b) Önerme iki fişi de doğrular: 5 × 6 = 30 olduğu için 5 ile 6, 3 × 10 = 30 olduğu için 3 ile 10, 30'un çarpanıdır. — ✔
    - c) Önerme ilk fişte 60'ı da çarpan yapar: 30 × 2 = 60 eder ve 30 sandık 60'lık bir palete rahatça sığar. — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: Birinci fiş: 5 × 6 = 30. İkinci fiş: 30 ÷ 3 = 10; kontrol 3 × 10 = 30. Önerme: a × b = n olduğunda a da b de n'nin çarpanıdır. Buna göre 3, 5, 6 ve 10, 30'un çarpanıdır. 27 ve 60 değildir.
- `E_INVERSE` → L4: Toplama ve çıkarma çarpan çifti vermez: 5 + 6 = 11, 3 × 27 = 81 olur. Sayıyı çarparak, eksik çarpanı bölerek bul.
- `E_FACTOR_MULTIPLE` → L2: 60, 30'dan büyüktür; 30 sandık 60'lık paleti dolduramaz. 60, 30'un katıdır, çarpanı değildir.
- Yardım: none

### 029 · Vaka · Arıza Masası · fabrika

- Beceri: 20'nin çarpan listesinde 1'i ve sayının kendisini unutan hatalı çözümü bulma ve '1 ile sayının kendisi her listede vardır' önermesini kapsayıcı örneklerle destekleme (bileşen b, e)
- Soru: Açılış Haftası, Cuma: Pırıl ile Tork 20'nin bütün çarpanlarını yazdı; biri hatalı. Hatalı robotu bul. Sonra "1 ve sayının kendisi her çarpan listesinde vardır." önermesini destekleyen kapsayıcı örnekleri seç; farklı türden sayılar seçmeye çalış.
- Fabrikada: Cuma, Pırıl Duvar'a yalnız 2 × 10 ile 4 × 5'i asar; 1 × 20 tek satırlık uzun palet olarak bantta bekler ve Duvar'da en üstteki çivi boş kalıp yanıp söner.
- Adımlar: İki robotun listesini oku. → Eksik ya da fazla sayıyı bul ve hatalı robotu seç. → Önermeyi destekleyen örnekleri seç.
- Etkileşim (cevap anahtarı):
  - **Hatalı robotu seç** · `tanilama`: hatalı **Pırıl** `E_ONE_SELF`
    - Pırıl: 2 × 10 ve 4 × 5 paletlerini kurdum; 1 × 20 tek sıra olduğu için palet saymadım.
    - Tork: 1 × 20, 2 × 10, 3 kalanlı, 4 × 5; 5 × 5 = 25 > 20 olduğu için durdum.
  - **Kapsayıcı örnekler** · `coklu_secim` _(gerekçe)_
    - a) 20 = 1 × 20: tek satırlık palet de boş gözsüz doludur; 1 ve 20 listededir. — ✔
    - b) 20 = 2 × 10: 1 ve 20 sayılmazsa liste 2 ile başlar, çünkü 1 ile çarpmak hiçbir şeyi değiştirmez. — ✘ `E_ONE_SELF`
    - c) 13 = 1 × 13: başka paleti olmayan 13'te bile 1 ve 13 listededir. — ✔
    - ç) 20 = 3 × 7 − 1: 3 de listeye girer, çünkü 20'ye çok yakın bir çarpım verir. — ✘ `E_NOT_FACTOR`
    - d) 36 = 1 × 36: a × a çifti olan 36'nın listesi de 1 ile başlar, 36 ile biter. — ✔
- Çözüm: Hatalı olan Pırıl: 1 × 20 çiftini saymadığı için 1 ve 20 eksik. Doğru liste: 1, 2, 4, 5, 10, 20. Önermeyi 20 (çift sayı), 13 (yalnız bir paleti olan sayı) ve 36 (a × a çifti olan sayı) birlikte, farklı türden örneklerle destekler.
- `E_ONE_SELF` → L3: 1 × 20 de geçerli bir çifttir; 1 ve 20 her zaman 20'nin çarpanıdır. Bunları atlamak listeyi eksik bırakır.
- `E_NOT_FACTOR` → L2: 3, 20'yi kalansız bölmez (20 = 3 × 6 + 2); "yakın" çarpım çarpan yapmaz.
- Yardım: none


## L6 · Varsayım Panosu: Her Zaman mı, Bazen mi?

_tam seviye · bileşenler: a, b · hata kodları: E_BIGGER_MORE, E_DOUBLE_ROOT, E_ONE_EXAMPLE, E_ONE_SELF, E_REMAINDER, E_SOMETIMES, E_STOP_EARLY_

### 030 · Model (Usta Nehir gösterir) · Varsayım Panosu · fabrika

- Beceri: Bir varsayımı iki örnek sayıyla sınayıp “bazen” rafına koyma (bileşen a, b)
- Soru: Tork panoya bir varsayım kartı astı: “Büyük sayının çarpanı daha çoktur.” Usta Nehir kartı 12 ve 13 sandıklık siparişlerle sınıyor. Ustayı izle; sonra 13'ün çarpan sayısını 12'ninkiyle karşılaştır ve kartı doğru rafa koy.
- Fabrikada: 12 sandık için pres 1 × 12, 2 × 6 ve 3 × 4 paletlerini basar, Çarpan Duvarı'na 6 çarpan asılır; 13 sandık için yalnız 1 × 13 paleti kurulur ve duvara 2 çarpan asılır.
- Adımlar: Usta Nehir'in 12 ve 13 için kurduğu paletleri izle. → 13'ün çarpan sayısını 12'ninkiyle karşılaştır. → Kartı “her zaman / bazen / hiçbir zaman” raflarından birine koy.
- Etkileşim (cevap anahtarı):
  - **Usta Nehir sesli düşünüyor** · `siralama`: “Kartı sınamak için bir küçük, bir büyük sayı seçiyorum: 12 ve 13.” → “12 sandığı 1 × 12, 2 × 6 ve 3 × 4 paletlerine dizebiliyorum. Çarpanlar 1, 2, 3, 4, 6, 12: altı tane.” → “13 sandığı 2, 3 ve 4 satıra denedim, her seferinde sandık arttı; 4 × 4 = 16 olduğu için daha fazla denemem gerekmiyor. Yalnız 1 × 13 kuruldu: iki çarpan.” → “Büyük olan 13'ün çarpanı daha az. Ama 12 ile 24'ü karşılaştırınca büyük olan 24'ün çarpanı daha çok (8). Kart bazı çiftlerde tutuyor, bazılarında tutmuyor.”
  - **13 ile 12'yi karşılaştır** · `secim`
    - a) 13'ün çarpanı daha azdır: 13 sandık yalnız 1 × 13 paletine dizilir, yani yalnız iki çarpanı vardır. — ✔
    - b) 13'ün çarpanı daha çoktur: sipariş büyüdükçe kurulabilen palet sayısı da hep artar. — ✘ `E_BIGGER_MORE`
    - c) İkisi eşittir: 12 de 13 de yalnız 1 × sayı paletine dizilir, ikisinin de 2 çarpanı vardır. — ✘ `E_STOP_EARLY`
  - **Kartı rafa koy** · `varsayim`: “Büyük sayının çarpanı daha çoktur.” → **bazen**
- Çözüm: nd(12) = 6, nd(13) = 2: büyük sayı olan 13'ün çarpanı daha az. 12 → 24 (8 çarpan) çiftinde kart tutar. Kart 1–100 arasında bazen doğrudur.
- İpuçları: Bir sayının çarpanı, o kadar sandığı tam dolu dikdörtgen palete dizen satır ya da sütun sayısıdır. / 12 ve 13 için 1'den başlayarak her satır sayısını dene; sandık artarsa o sayı çarpan değildir. / 12: 1, 2, 3, 4, 6, 12 (6 çarpan); 13: 1, 13 (2 çarpan). Büyük olan 13'ün çarpanı daha az; kart her zaman doğru değildir.
- `E_BIGGER_MORE` → L6: Sayının büyüklüğü çarpan sayısını belirlemez: 13, 12'den büyük ama 2, 3 ya da 4 satır 13 sandığı tam doldurmaz; yalnız 1 ve 13 çarpandır.
- `E_STOP_EARLY` → L3: 12'de aramayı 1 × 12'de bıraktın: 2 × 6 ve 3 × 4 paletleri de tam dolar. Küçük kenarın kendisiyle çarpımı 12'yi geçene kadar (4 × 4 = 16) aramayı sürdür.
- Yardım: full

### 031 · Rehberli · Varsayım Panosu · fabrika

- Beceri: Yalnız benzer örneklere dayanan bir varsayımı farklı türden sayılarla sınama (bileşen a, b)
- Soru: Tork yeni bir kart getirdi: “Bir sayının kendisi hariç en büyük çarpanı o sayının yarısıdır.” Kartın 12, 14 ve 16 sandıklık siparişlerde doğru çıktığını söylüyor. Adımları izleyerek kartı 15 sandıklık siparişle ve tezgâhtaki diğer sayılarla sına.
- Fabrikada: 15 sandık 2 satıra dizilince bir sandık banttan düşer; pres yalnız 1 × 15 ve 3 × 5 paletlerini tam doldurur ve panoda 15'in kendisi hariç en büyük çarpanı olarak 5 yanar.
- Adımlar: Tork'un üç örneğinin ortak yönünü bul. → 15'in kendisi hariç en büyük çarpanını paletle bul. → Tezgâhtaki sayılardan kartı çürütenleri seç ve kartı rafına koy.
- Etkileşim (cevap anahtarı):
  - **1. Üç örnek ne kanıtlar?** · `secim`
    - a) Kart her zaman doğrudur; üç ayrı siparişte de tuttuğuna göre kural kanıtlanmış olur. — ✘ `E_ONE_EXAMPLE`
    - b) Henüz karar verilemez; üç örnek de çift sayı, tek sayılarla da sınamak gerekir. — ✔
    - c) Kart hiçbir zaman doğru değildir; bir sayının yarısı onun çarpanı olamaz. — ✘ `E_SOMETIMES`
  - **2. 15'in kendisi hariç en büyük çarpanı** · `sayi`: cevap **5** (`max(divisors(15)[:-1])`) · tuzak: 7 `E_REMAINDER`
  - **3. Kartı çürütenleri seç, kartı rafa koy** · `varsayim`: “Bir sayının kendisi hariç en büyük çarpanı o sayının yarısıdır.” → **bazen** · karşı örnek [9, 14, 15, 22] → [9, 15]
- Çözüm: 12, 14, 16 ve 22'de kart tutar; 15 (en büyük çarpan 5) ve 9 (en büyük çarpan 3) karşı örnektir. Kart bazen doğrudur.
- İpuçları: Bir kartın “her zaman” rafına gidebilmesi için hiç karşı örneği olmamalıdır; birkaç örneğin tutması yetmez. / Tork'un sayılarının hepsi çift. Tek sayıların yarısı tam sayı değildir; 15'i 2 satıra dizmeyi dene. / 15'in çarpanları 1, 3, 5, 15; kendisi hariç en büyüğü 5, yarısı değil. 9'da da en büyük 3'tür. Kart bazen doğrudur.
- `E_ONE_EXAMPLE` → L6: Üç örnekte tutması kartı kanıtlamaz; üç örneğin hepsi çift sayı. Tek bir karşı örnek, örneğin 15, kartı “her zaman” rafından indirir.
- `E_SOMETIMES` → L6: Kart 12, 14, 16 ve 22'de gerçekten tutuyor: 12 = 2 × 6 ve 6, 12'nin kendisi hariç en büyük çarpanı. Bazı sayılarda doğru, bazılarında yanlış olan kart “bazen” rafına gider.
- `E_REMAINDER` → L2: 15 sandık 2 satıra dizilince 7'şer sandıktan sonra 1 sandık artar; 7 bu yüzden 15'in çarpanı değildir. Çarpan, paleti artan sandık bırakmadan dolduran sayıdır.
- Yardım: full

### 032 · Azalan yardım · Varsayım Panosu · fabrika

- Beceri: İki örnekten çıkarılmış bir genellemeyi yeni bir sayıyla çürütme (bileşen a, b)
- Soru: Tork 9 ve 25 sandıklık siparişlere bakıp panoya şu kartı astı: “Tek sayıların çarpan sayısı tektir.” Şimdi 21 sandıklık sipariş geldi. Önce 21'in çarpan sayısını bul, sonra Tork'un akıl yürütmesini değerlendir ve kartı çürüten sayıları seç.
- Fabrikada: 21 sandık için pres 1 × 21 ve 3 × 7 paletlerini basar; Çarpan Duvarı'na 1, 3, 7, 21 asılır, sayaç 4 gösterir ve kartın üzerinde kırmızı ışık yanar.
- Adımlar: 21 sandıkla kurulabilen paletleri bul ve çarpanları say. → Tork'un akıl yürütmesindeki hatayı seç. → Tezgâhtaki tek sayılardan kartı çürütenleri seç.
- Etkileşim (cevap anahtarı):
  - **1. 21'in çarpan sayısı** · `sayi`: cevap **4** (`len(divisors(21))`) · tuzak: 3 `E_ONE_SELF`; 2 `E_STOP_EARLY`
  - **2. Tork nerede yanıldı?** · `secim`
    - a) Küçük sayılara baktı; büyük tek sayıların çarpanı daha çok olduğu için çarpan sayısı tek kalmaz. — ✘ `E_BIGGER_MORE`
    - b) Kart hiçbir zaman doğru değildir; 9 ile 25'in çarpanları da aslında çift sayıdadır. — ✘ `E_SOMETIMES`
    - c) İki örnekten genel kural çıkardı; 21 gibi tek bir karşı örnek kartı düşürür. — ✔
  - **3. Kartı çürüten sayıları seç** · `varsayim`: “Tek sayıların çarpan sayısı tektir.” → **bazen** · karşı örnek [9, 15, 21, 25, 27] → [15, 21, 27]
- Çözüm: 21'in çarpanları 1, 3, 7, 21 (4 tane). 15, 21 ve 27 karşı örnektir; 9 ve 25'te kart tutar. Tork iki örnekten genelleme yaptı; kart bazen doğrudur.
- İpuçları: Karşı örnek, kartın söylediğini sağlamayan tek bir sayıdır; bir tane bulmak kartı düşürmeye yeter. / 21 için 1'den başlayarak satır dene; küçük kenarın kendisiyle çarpımı 21'i geçince (5 × 5 = 25) dur. / 21 = 1 × 21 = 3 × 7; çarpanlar 1, 3, 7, 21: dört tane. 9 ve 25'te 3 × 3 ile 5 × 5 paletleri sayıyı tek bırakır. Kart bazen doğrudur.
- `E_ONE_SELF` → L3: 1'i ya da 21'in kendisini saymadın: 1 × 21 paleti de tam dolar. Her sayının çarpan listesinde 1 ve sayının kendisi bulunur.
- `E_STOP_EARLY` → L3: Aramayı erken bitirdin: 1 × 21'den sonra 3 × 7 paleti de tam dolar. 4 × 4 = 16, 21'den küçük olduğu için 4'e kadar denemelisin.
- `E_BIGGER_MORE` → L6: Sayının büyüklüğü çarpan sayısının tek ya da çift olmasını belirlemez: 25, 21'den büyük ama 3 çarpanı var; 21'in ise 4 çarpanı var.
- `E_SOMETIMES` → L6: 9'un çarpanları 1, 3, 9: üç tane, tek. Kart 9 ve 25'te gerçekten tutuyor, 21'de tutmuyor; bu yüzden “bazen” rafına gider.
- Yardım: on_request

### 033 · Arıza Masası · Arıza Masası · fabrika

- Beceri: Varsayımı sınayan iki çözümden sayıya değil büyüklüğe bakan hatalı çözümü bulma (bileşen a, b)
- Soru: Pırıl ile Tork, “Büyük sayının çarpanı daha çoktur.” kartını 24 ve 35 sandıklık siparişlerle sınadı. Soru: 35'in çarpan sayısı 24'ünkinden fazla mı? Biri yanlış karar verdi. Hatalıyı bul, sonra kart için doğru kararı seç.
- Fabrikada: Duvarda 24 için dört palet (1 × 24, 2 × 12, 3 × 8, 4 × 6), 35 için yalnız iki palet (1 × 35, 5 × 7) yanıyor; Tork'un tabelasında “EVET”, Pırıl'ınkinde “HAYIR” yazıyor.
- Adımlar: Pırıl'ın ve Tork'un çalışmalarını oku. → İki sayının çarpanlarını paletlerden say. → Hatalı robotu seç. → Kart için doğru kararı seç.
- Etkileşim (cevap anahtarı):
  - **1. Hatalı çözümü bul** · `tanilama`: hatalı **Tork** `E_BIGGER_MORE`
    - Pırıl: 24: 1 × 24, 2 × 12, 3 × 8, 4 × 6, yani 8 çarpan. 35: 1 × 35, 5 × 7, yani 4 çarpan. 35'in çarpanı daha az: HAYIR.
    - Tork: 35, 24'ten büyük. Büyük siparişte daha çok sandık var, daha çok palet kurulur: EVET.
  - **2. Kart hangi rafa gider?** · `secim`
    - a) Her zaman rafına: 12'den 24'e çarpan sayısı arttı; 35 tek bir istisna olduğu için kartı bozmaz. — ✘ `E_ONE_EXAMPLE`
    - b) Bazen rafına: 12'den 24'e geçince çarpan sayısı 6'dan 8'e çıkıyor, 24'ten 35'e geçince 8'den 4'e iniyor. — ✔
    - c) Hiçbir zaman rafına: büyük sayının çarpanı her durumda küçük sayınınkinden azdır. — ✘ `E_SOMETIMES`
- Çözüm: Tork hatalı (E_BIGGER_MORE): nd(24) = 8, nd(35) = 4. 12 → 24'te kart tutar, 24 → 35'te tutmaz: kart bazen doğrudur.
- İpuçları: Çarpan sayısını tahmin etme; her sayı için paletleri tek tek kur ve say. / 24 için 1'den 4'e, 35 için 1'den 5'e kadar satır dene (5 × 5 = 25 ≤ 35, 6 × 6 = 36 > 35). / 24'ün 8, 35'in 4 çarpanı var: Tork yanıldı. Ama 12 (6 çarpan) ile 24 (8 çarpan) çiftinde kart tutuyor; karar “bazen”.
- `E_BIGGER_MORE` → L6: Tork sayının büyüklüğüne baktı, paletleri saymadı. 35'te yalnız 1 × 35 ve 5 × 7 kurulur (4 çarpan); 24'te dört palet vardır (8 çarpan).
- `E_ONE_EXAMPLE` → L6: Bir kartın “her zaman” rafında kalması için hiç karşı örneği olmamalıdır. 35 bir karşı örnektir; istisna diye geçilemez.
- `E_SOMETIMES` → L6: Kart 12 ve 24 çiftinde tutuyor: 24'ün çarpanı 12'ninkinden çok. Bazı çiftlerde tutan, bazılarında tutmayan kart “bazen” rafına gider.
- Yardım: on_request

### 034 · Bağımsız · Varsayım Panosu · fabrika

- Beceri: Bir varsayımı yeni sayıda sınayıp rafını gerekçesiyle belirleme (bileşen a, b)
- Soru: Panoya yeni kart: “Bir sayıyı 2 ile çarparsak çarpan sayısı da 2 katına çıkar.” Kart 3 → 6 için doğru (2 çarpandan 4 çarpana). 32 sandıklık siparişin 6 çarpanı var; şimdi 64 sandıklık sipariş geldi. 64'ün çarpan sayısını bul, kartı rafına koy ve kararını gerekçelendir.
- Fabrikada: 64 sandık için pres 1 × 64, 2 × 32, 4 × 16 ve 8 × 8 paletlerini basar; 8 × 8 paletinde satır ve sütun aynı olduğu için duvara tek bir 8 asılır ve sayaç 7'de durur.
- Adımlar: 64 ile kurulabilen bütün paletleri bul. → 64'ün çarpanlarını say. → Kartı rafına koy. → Kararının gerekçesini seç.
- Etkileşim (cevap anahtarı):
  - **1. 64'ün çarpan sayısı** · `sayi`: cevap **7** (`nd(64)`) · tuzak: 8 `E_DOUBLE_ROOT`; 12 `E_ONE_EXAMPLE`
  - **2. Kartı rafa koy** · `varsayim`: “Bir sayıyı 2 ile çarparsak çarpan sayısı da 2 katına çıkar.” → **bazen**
  - **3. Gerekçe** · `secim` _(gerekçe)_
    - a) Hiçbir zaman rafına gider: 64'te bozulduğuna göre kart başka hiçbir sayıda tutmaz. — ✘ `E_SOMETIMES`
    - b) Bazen rafına gider: 3'te tutar (2 → 4 çarpan), 32'de tutmaz (6 → 7 çarpan). — ✔
    - c) Her zaman rafına gider: 64 büyük bir sayı, 12 çarpanı olmalı; sayım eksik yapılmıştır. — ✘ `E_BIGGER_MORE`
- Çözüm: nd(64) = 7 (1, 2, 4, 8, 16, 32, 64); nd(32) = 6 ve 2 × 6 = 12 ≠ 7. 3 → 6'da kart tutar. Kart bazen doğrudur.
- `E_DOUBLE_ROOT` → L3: 8 × 8 paletinde satır ve sütun aynı sayıdır; 8 bir kez sayılır. Çarpanlar 1, 2, 4, 8, 16, 32, 64: yedi tane.
- `E_ONE_EXAMPLE` → L6: 12, kartın 32'de de tuttuğunu varsaydığın için çıktı. Kartı sınarken sonucu karttan alamazsın; 64'ün çarpanlarını tek tek saymalısın.
- `E_SOMETIMES` → L6: Kart 3 → 6'da gerçekten tutuyor (2 ve 4 çarpan). Bir sayıda bozulması kartı “hiçbir zaman” yapmaz; kart bazen doğrudur.
- `E_BIGGER_MORE` → L6: Büyüklük çarpan sayısını belirlemez: 64'ün yalnız yedi çarpanı var, ondan küçük 60'ın ise on iki.
- Yardım: none

### 035 · Transfer · Varsayım Panosu · kitaplık

- Beceri: Gündelik bir varsayımı çarpan sayılarıyla sınayıp değerlendirme (bileşen a, b)
- Soru: Bir kütüphaneci 99 kitabı her rafta eşit sayıda kitap olacak biçimde dizecek. 60 kitaplık başka bir koleksiyonun 12 farklı raf sayısıyla eşit dizilebildiğini biliyor. Bir öğrenci “99, 60'tan büyük; o hâlde 99 kitabın diziliş seçeneği daha çoktur.” diyor. 99'un çarpanlarını say, iki sayıyı karşılaştır ve bu varsayımı değerlendir.
- Fabrikada: Raf planında 99 kitap için 1, 3, 9, 11, 33 ve 99 raf seçenekleri yeşil yanar; 60 kitap için 12 seçenek yanar ve iki sayaç yan yana karşılaştırılır.
- Adımlar: 99'un çarpanlarını 1'den başlayarak çift çift bul. → Çarpan sayısını 60'ınkiyle karşılaştır. → Varsayım için gerekçeli kararı seç.
- Etkileşim (cevap anahtarı):
  - **1. 99 kitap kaç farklı raf sayısıyla eşit dizilir?** · `sayi`: cevap **6** (`nd(99)`) · tuzak: 4 `E_STOP_EARLY`
  - **2. Karşılaştır** · `secim`
    - a) 99'un seçeneği daha çoktur; kitap sayısı arttıkça kitapları dizmenin yolları da artar. — ✘ `E_BIGGER_MORE`
    - b) 60'ın seçeneği daha çoktur: 60'ın 12, 99'un yalnız 6 çarpanı vardır. — ✔
    - c) Eşittir: ikisi de 6 farklı biçimde dizilir, çünkü ikisi de 3'e kalansız bölünür. — ✘ `E_STOP_EARLY`
  - **3. Varsayımı değerlendir** · `secim` _(gerekçe)_
    - a) Bu örnekte yanlıştır: 99 daha büyük ama 60'tan az çarpanı var; büyüklük çarpan sayısını belirlemez. — ✔
    - b) Yanlış çıktığı tek örnek bu olabilir; birçok sayı çiftinde doğru olduğu için yine de genel kural olarak kullanılabilir. — ✘ `E_ONE_EXAMPLE`
    - c) Hiçbir sayı çiftinde doğru değildir; büyük sayının çarpanı her zaman daha azdır. — ✘ `E_SOMETIMES`
- Çözüm: 99: 1, 3, 9, 11, 33, 99 (6 çarpan); 60'ın 12 çarpanı var. 99 > 60 ama çarpanı az: varsayım bu çiftte yanlış; 6 → 12 gibi çiftlerde tuttuğu için genel olarak bazen doğrudur.
- `E_STOP_EARLY` → L3: Aramayı erken bitirdin: 99'da 9 × 11, 60'ta 4 × 15, 5 × 12 ve 6 × 10 çiftleri de var. Küçük sayının kendisiyle çarpımı sayıyı geçene kadar aramalısın.
- `E_BIGGER_MORE` → L6: Kitap sayısının büyük olması diziliş sayısını artırmaz: 99'u eşit dizen raf sayıları yalnız 1, 3, 9, 11, 33, 99'dur; 60'ınkiler 12 tanedir.
- `E_ONE_EXAMPLE` → L6: Bir varsayımın genel kural olabilmesi için hiç karşı örneği olmamalıdır; 99 ile 60 çifti tek başına “her zaman” iddiasını düşürür.
- `E_SOMETIMES` → L6: Varsayım bazı çiftlerde tutar: 12'nin 6, 6'nın 4 çarpanı var. Hem doğru hem yanlış çıktığı çiftler olduğu için varsayım bazen doğrudur.
- Yardım: none


## L7 · Karşı Örnek Tezgâhı

_tam seviye · bileşenler: a, b, c, e · hata kodları: E_COUNTEREX, E_DOUBLE_ROOT, E_MISSING_PAIR, E_NOT_FACTOR, E_ONE_EXAMPLE, E_REMAINDER, E_SOMETIMES, E_STOP_EARLY_

### 036 · Model (Usta Nehir gösterir) · Karşı Örnek Tezgâhı · fabrika

- Beceri: Bir “her” varsayımını tek karşı örnekle çürütme (bileşen a, b, c)
- Soru: Panoda kart: “Her doğal sayının en az iki çarpanı vardır.” Usta Nehir bir kartı çürütmek için tek bir karşı örneğin yettiğini gösteriyor. Ustayı izle; sonra tezgâhtaki 1, 7, 10 ve 16 sandıklık siparişler arasından karşı örneği seç.
- Fabrikada: Tezgâhta 16 sandık için beş, 7 için iki çarpan ışığı yanar; 1 sandıklık siparişte pres yalnız 1 × 1 paletini basar ve duvarda tek bir çarpan ışığı kalır.
- Adımlar: Usta Nehir'in 16 ve 7 için yaptığı sınamayı izle. → 1 sandıklık siparişi palete diz. → Kartı çürüten siparişi seç. → Karşı örneğin kartı neden düşürdüğünü seç.
- Etkileşim (cevap anahtarı):
  - **Usta Nehir sesli düşünüyor** · `siralama`: “16'nın çarpanları 1, 2, 4, 8, 16: beş tane. Kart tutuyor ama bu bir kanıt değil.” → “7'nin çarpanları 1 ve 7: tam iki tane. Kart yine tutuyor.” → “Kartı çürütmek için kartın söylediğini sağlamayan tek bir sayı aramalıyım.” → “1 sandığı yalnız 1 × 1 paletine dizebilirim; burada 1 ile sayının kendisi aynı. 1'in tek çarpanı var: karşı örneği buldum.”
  - **Karşı örneği seç** · `varsayim`: “Her doğal sayının en az iki çarpanı vardır.” → **bazen** · karşı örnek [1, 7, 10, 16] → [1]
  - **Karşı örnek ne yapar?** · `secim`
    - a) Tek bir karşı örnek yeter: 1'in yalnız bir çarpanı olduğu için kart her zaman doğru olamaz. — ✔
    - b) 7 de bir karşı örnektir: 7 sandık yalnız 1 × 7 paletine dizilebildiği için çarpanı kart için az sayılır. — ✘ `E_COUNTEREX`
    - c) Tek örnek yetmez: kartı indirmek için en az üç farklı karşı örnek bulmak gerekir. — ✘ `E_ONE_EXAMPLE`
- Çözüm: 1'in yalnız bir çarpanı var: karşı örnek [1]. 7, 10, 16 kartı destekler. Kart bazen doğrudur; tek karşı örnek yeter.
- İpuçları: Karşı örnek, kartın söylediğini sağlamayan sayıdır; kartı destekleyen sayılar karşı örnek değildir. / Her siparişin çarpanlarını say ve 2 ile karşılaştır: en az iki mi? / 16 → 5, 7 → 2, 10 → 4 çarpan: hepsi kartı destekler. 1 → 1 çarpan: tek karşı örnek ve kartı “bazen” rafına indirmeye yeter.
- `E_COUNTEREX` → L7: 7'nin çarpanları 1 ve 7: tam iki tane. Kart “en az iki” dediği için 7 kartı destekler; karşı örnek değildir.
- `E_ONE_EXAMPLE` → L6: “Her” diyen bir kartı düşürmek için kartı sağlamayan tek bir sayı yeter. Destekleyen örnekler çoğalınca kart kanıtlanmaz, ama tek karşı örnek onu düşürür.
- Yardım: full

### 037 · Rehberli · Karşı Örnek Tezgâhı · fabrika

- Beceri: Toplamla ilgili bir varsayımda karşı örnek olan toplamları seçme (bileşen a, b, c)
- Soru: Tork bir kart daha astı: “a ve b, n'nin çarpanıysa a + b de n'nin çarpanıdır.” Örneğin 1 ve 2, 12'nin çarpanı; 1 + 2 = 3 de çarpan. Adımları izleyerek kartı 12 sandıklık siparişte sına: karşı örnek olan toplamları seç ve kartı rafına koy.
- Fabrikada: Tezgâhta 12'nin çarpanları yanar; iki çarpan seçilince toplamları kadar satır prese girer. 2 + 3 = 5 satırda 2 sandık banttan düşer ve kart kırmızıya döner.
- Adımlar: 12'nin çarpanlarını duvardan oku. → Her toplam kadar satırla 12 sandığı dizmeyi dene. → Artan sandık bırakan toplamları karşı örnek olarak seç. → Kartı rafına koy.
- Etkileşim (cevap anahtarı):
  - **1. Karşı örnek olan toplamlar** · `coklu_secim`
    - a) 2 + 3 = 5 — ✔
    - b) 2 + 4 = 6 — ✘ `E_COUNTEREX`
    - c) 3 + 4 = 7 — ✔
    - ç) 1 + 3 = 4 — ✘ `E_COUNTEREX`
  - **2. 5 neden 12'nin çarpanı değil?** · `secim`
    - a) 12 sandık 5 satıra dizilince 2 sandık artar; 5, 12'yi kalansız bölmez. — ✔
    - b) 12 ÷ 5 işleminin bir sonucu (2) olduğuna göre 5 de 12'nin çarpanıdır; artan sandık önemli değildir. — ✘ `E_REMAINDER`
    - c) 5, 1 ile 12 arasında olduğu için 12'nin çarpanları arasına girer. — ✘ `E_NOT_FACTOR`
  - **3. Kartı rafa koy** · `varsayim`: “a ve b, n'nin çarpanıysa a + b de n'nin çarpanıdır.” → **bazen**
- Çözüm: Karşı örnekler: 2 + 3 = 5 ve 3 + 4 = 7 (12'yi bölmez). 2 + 4 = 6 ve 1 + 3 = 4 kartı destekler. Kart bazen doğrudur.
- İpuçları: Bir toplamın kartı çürütmesi için 12'nin çarpanı olmaması, yani 12 sandığı tam dolduramaması gerekir. / 12'nin çarpanları 1, 2, 3, 4, 6, 12. Her toplamın bu listede olup olmadığına bak. / 5 ve 7 listede yok: 2 + 3 ve 3 + 4 karşı örnektir. 2 + 4 = 6 ve 1 + 3 = 4 kartı destekler; kart bazen doğrudur.
- `E_COUNTEREX` → L7: Bu toplam 12'nin çarpanıdır; kartın söylediği burada tutuyor. Kartı destekleyen bir örnek karşı örnek değildir.
- `E_REMAINDER` → L2: Bölmede kalan varsa sayı çarpan değildir: 12 sandık 5 satıra 2'şer dizilince 2 sandık artar.
- `E_NOT_FACTOR` → L2: Çarpan olmak için 1 ile 12 arasında olmak yetmez; 12'yi kalansız bölmek gerekir. 5 ve 7, 12'yi bölmez.
- Yardım: full

### 038 · Azalan yardım · Karşı Örnek Tezgâhı · fabrika

- Beceri: Koşullu bir varsayımı destekleyen örnekleri seçme ve koşul dışındaki sayıyı ayırt etme (bileşen a, b, e)
- Soru: Panodaki kart: “Tek sayıların çift çarpanı yoktur.” Tezgâhta 9, 12, 15, 22 ve 27 sandıklık siparişler var. Kartı destekleyen siparişleri seç. Dikkat: Bir sayının kartı destekleyebilmesi için kartın sözünü ettiği türden olması gerekir.
- Fabrikada: 27 sandık 1 × 27 ve 3 × 9 paletlerine dizilir; 2, 4 ve 6 satır denendiğinde her seferinde sandık banttan düşer. Kartı destekleyen sipariş tezgâhta yeşil yanar.
- Adımlar: Her siparişin tek mi çift mi olduğuna bak. → Tek siparişlerin çarpanlarında çift sayı ara. → Kartı destekleyen siparişleri seç. → 12'nin kart için ne anlama geldiğine karar ver.
- Etkileşim (cevap anahtarı):
  - **1. Destekleyen siparişleri seç** · `varsayim`: “Tek sayıların çift çarpanı yoktur.” → **her zaman** · destek [9, 12, 15, 22, 27] → [9, 15, 27]
  - **2. 12 kartı çürütür mü?** · `secim`
    - a) Kartı çürütür: 12'nin çift çarpanları olduğu için 12 bir karşı örnektir. — ✘ `E_COUNTEREX`
    - b) Kartı etkilemez: kart yalnız tek sayılardan söz eder, 12 ise çift olduğu için kartın dışında kalır. — ✔
    - c) Kart bazen doğru olur: tek sayılarda tutar, 12 gibi sayılarda bozulur. — ✘ `E_SOMETIMES`
- Çözüm: Destekleyenler: 9, 15, 27 (çarpanları hep tek). 12 ve 22 çift; kartın kapsamında değil. Kart her zaman doğrudur.
- İpuçları: Kart yalnız tek sayılar hakkında konuşuyor; çift sayılar kartı ne destekler ne çürütür. / 9, 15 ve 27'nin çarpanlarını yaz; içlerinde 2, 4, 6 gibi çift sayı var mı? / 9: 1, 3, 9; 15: 1, 3, 5, 15; 27: 1, 3, 9, 27. Hepsi tek: üçü de kartı destekler. 12 ve 22 kartın dışında kalır.
- `E_COUNTEREX` → L7: Karşı örnek, kartın koşulunu sağlayıp sonucunu bozan sayıdır. 12 tek değil; kartın koşulunu sağlamadığı için karşı örnek olamaz.
- `E_SOMETIMES` → L6: Kartın bozulduğu bir tek sayı yok: tek sayıda sandığı 2 satıra dizince hep bir sandık artar, bu yüzden hiçbir çift sayı onun çarpanı olamaz. Kart her zaman doğrudur.
- Yardım: on_request

### 039 · Arıza Masası · Arıza Masası · fabrika

- Beceri: Koşulsuz bir varsayımda karşı örneği destekleyen örnekten ayırma (bileşen a, e)
- Soru: Kart: “Bir sayının kendisi hariç en büyük çarpanı o sayının yarısıdır.” Pırıl ve Tork, 39 sandıklık siparişin bu kart için karşı örnek olup olmadığına karar verdi. Biri yanlış karar verdi. Hatalıyı bul; sonra kartı destekleyen siparişi seç.
- Fabrikada: 39 sandık için pres 1 × 39 ve 3 × 13 paletlerini basar; duvarda kendisi hariç en büyük çarpan olarak 13 yanar, yarı çizgisi 19,5'te kalır ve tezgâh “karşı örnek” ışığını yakar.
- Adımlar: Robotların çalışmasını oku. → 39'un kendisi hariç en büyük çarpanını bul ve 39'un yarısıyla karşılaştır. → Hatalı robotu seç. → Kartı destekleyen siparişi seç.
- Etkileşim (cevap anahtarı):
  - **1. Hatalı kararı bul** · `tanilama`: hatalı **Tork** `E_COUNTEREX`
    - Pırıl: 39 = 3 × 13. Kendisi hariç en büyük çarpan 13. 13'ün iki katı 26, 39 değil. Kart burada bozuluyor: 39 karşı örnek.
    - Tork: 39 tek sayı, yarısı tam sayı değil. Kart yarıdan söz ettiği için 39 kartın dışında kalır: karşı örnek değil.
  - **2. Destekleyen sipariş** · `secim`
    - a) 39: en büyük çarpanı 13'tür ve 13, 39'u kalansız böler. — ✘ `E_COUNTEREX`
    - b) 22: kendisi hariç en büyük çarpanı 11, 22'nin yarısı. — ✔
    - c) 15: yarısı 7'dir; 15 ÷ 7 yaklaşık 2 olduğu için 7 en büyük çarpandır. — ✘ `E_REMAINDER`
- Çözüm: Tork hatalı (E_COUNTEREX): kart koşulsuz; 39'un en büyük çarpanı 13 ve 13 × 2 ≠ 39, 39 karşı örnektir. Destekleyen: 22 (11 × 2 = 22).
- İpuçları: Kart koşul koymuyor, her sayıdan söz ediyor. Kartın söylediğini sağlamayan her sayı karşı örnektir. / 39'un çarpanlarını bul; kendisi hariç en büyüğünü 2 ile çarp ve 39 ile karşılaştır. / 39: 1, 3, 13, 39. 13 × 2 = 26 ≠ 39: kart 39'da bozulur, Pırıl haklı. 22'de 11 × 2 = 22: kartı destekler.
- `E_COUNTEREX` → L7: Kart “bir sayının” diyerek her sayıdan söz ediyor, tek sayıları dışarıda bırakmıyor. 39'da kendisi hariç en büyük çarpan 13'tür ve yarı değildir; bu yüzden 39 karşı örnektir, destekleyen örnek değildir.
- `E_REMAINDER` → L2: 15 sandık 7 satıra dizilince 1 sandık artar; 7, 15'in çarpanı değildir. 15'in kendisi hariç en büyük çarpanı 5'tir.
- Yardım: on_request

### 040 · Bağımsız · Karşı Örnek Tezgâhı · fabrika

- Beceri: Çarpan sayısıyla ilgili bir varsayımı çürüten sayıları bulma ve gerekçelendirme (bileşen a, b, c)
- Soru: Kart: “Her sayının çarpan sayısı çifttir.” Gerekçesi: “Çarpanlar hep çift çift gelir.” 81 sandıklık sipariş geldi. 81'in çarpanlarını say, tezgâhtaki 14, 21, 36 ve 81 arasından kartı çürütenleri seç ve 81'in neden karşı örnek olduğunu gerekçelendir.
- Fabrikada: 81 sandık için pres 1 × 81, 3 × 27 ve 9 × 9 paletlerini basar; 9 × 9 paletinde iki kenar aynı olduğu için duvara tek bir 9 asılır ve sayaç tek sayıda, 5'te durur.
- Adımlar: 81 ile kurulabilen paletleri bul. → 81'in çarpanlarını say. → Kartı çürüten siparişleri seç. → Gerekçeni seç.
- Etkileşim (cevap anahtarı):
  - **1. 81'in çarpan sayısı** · `sayi`: cevap **5** (`nd(81)`) · tuzak: 6 `E_DOUBLE_ROOT`; 4 `E_STOP_EARLY`
  - **2. Kartı çürütenleri seç** · `varsayim`: “Her sayının çarpan sayısı çifttir.” → **bazen** · karşı örnek [14, 21, 36, 81] → [36, 81]
  - **3. Gerekçe** · `secim` _(gerekçe)_
    - a) Çürütmez: 9 × 9 paletindeki iki 9 ayrı sayılınca 6 çarpan çıkar, sayı yine çift olur. — ✘ `E_DOUBLE_ROOT`
    - b) Çürütür: 9 × 9'da 9'un eşi kendisidir; 9 bir kez sayılır, çarpan sayısı 5 olur. — ✔
    - c) Çürütmez: 1 × 81, 3 × 27 ve 9 × 9 olmak üzere üç çift var; çift çift gelen çarpanlar kartı destekler. — ✘ `E_COUNTEREX`
- Çözüm: nd(81) = 5 (1, 3, 9, 27, 81). Karşı örnekler: 36 (9 çarpan) ve 81; 14 ve 21'in 4 çarpanı var. 9 × 9'da 9 bir kez sayılır.
- `E_DOUBLE_ROOT` → L3: 9 × 9 paletinde satır ve sütun aynı sayıdır; 9 listeye bir kez yazılır. 81'in çarpanları 1, 3, 9, 27, 81: beş tane.
- `E_STOP_EARLY` → L3: 9 × 9 paletini kaçırdın. 9 × 9 = 81 olduğu için aramayı 9'a kadar sürdürmelisin.
- `E_COUNTEREX` → L7: Çift sayısı ile çarpan sayısı aynı şey değildir: üç çiftten biri (9 × 9) tek bir çarpan verir. 81'in 5 çarpanı var; kartı destekleyen değil, çürüten örnektir.
- Yardım: none

### 041 · Transfer · Karşı Örnek Tezgâhı · sergi

- Beceri: Koşullu bir genellemeyi destekleyen örnekleri seçip koşul dışındaki sayıları ayırt etme (bileşen a, b, e)
- Soru: Bir okul sergisinde 63 fotoğraf, her sırada eşit sayıda olacak biçimde duvara asılacak. Görevli “Tek sayıda fotoğraf hiçbir zaman çift sayıda sıraya eşit dağıtılamaz.” diyor. 63'ün çarpanlarını bul; 35, 50, 63 ve 72 arasından bu sözü destekleyen örnekleri seç ve değerlendirmeni gerekçelendir.
- Fabrikada: Sergi duvarında 63 fotoğraf 7 sıraya 9'ar asılır; 2, 4 ve 6 sıra denendiğinde her seferinde bir fotoğraf açıkta kalır ve sıra sayacında yalnız tek sayılar yeşil yanar.
- Adımlar: 63'ün çarpanlarını 1'den başlayarak çift çift bul. → Çarpanlar arasında çift sayı olup olmadığına bak. → Sözü destekleyen örnekleri seç. → 50 ve 72'nin rolünü değerlendir.
- Etkileşim (cevap anahtarı):
  - **1. 63'ün çarpanları** · `liste`: 63 → [1, 3, 7, 9, 21, 63]
  - **2. Destekleyen örnekleri seç** · `varsayim`: “Tek sayıların çift çarpanı yoktur.” → **her zaman** · destek [35, 50, 63, 72] → [35, 63]
  - **3. Gerekçe** · `secim` _(gerekçe)_
    - a) 50 ve 72 sözü çürütür: ikisi de çift sayıda sıraya eşit dağıtılabildiği için karşı örnektir. — ✘ `E_COUNTEREX`
    - b) 35 ve 63'te söz tuttu; iki örnek tuttuğuna göre söz bütün sayılar için kanıtlanmış olur. — ✘ `E_ONE_EXAMPLE`
    - c) 35 ve 63 destekler; 50 ile 72 çift olduğu için sözün konusu dışındadır, sözü ne destekler ne çürütür. — ✔
- Çözüm: 63: 1, 3, 7, 9, 21, 63 (hepsi tek). Destekleyenler 35 ve 63; 50 ve 72 çift, sözün kapsamı dışında. Söz her zaman doğrudur: tek sayıda fotoğraf 2 sıraya dizilince biri hep artar.
- `E_MISSING_PAIR` → L3: Her çarpanın bir eşi vardır: 3'ün eşi 21, 7'nin eşi 9. Çifti tamamlamadan listeyi bitirme.
- `E_NOT_FACTOR` → L2: Listeye 63'ü kalansız bölmeyen bir sayı yazdın. 63 fotoğraf 2, 4 ya da 6 sıraya dizilince hep fotoğraf artar.
- `E_COUNTEREX` → L7: Söz yalnız tek sayıda fotoğraftan söz ediyor. 50 ve 72 çift olduğu için sözün koşulunu sağlamıyor; karşı örnek olamaz.
- `E_ONE_EXAMPLE` → L6: İki örneğin tutması sözü kanıtlamaz. Söz her tek sayıda doğrudur, çünkü tek sayıda fotoğraf 2 sıraya dizilince hep biri artar; gerekçe budur, örnek sayısı değil.
- Yardım: none


## L8 · Önerme Plakası: Sözle ve Sembolle

_tam seviye · bileşenler: e, ç · hata kodları: E_BIGGER_MORE, E_FACTOR_MULTIPLE, E_INVERSE, E_ONE_SELF, E_PROPOSITION, E_REMAINDER, E_ROW_COL, E_SYMBOL_

### 042 · Model (Usta Nehir gösterir) · Önerme Plakası · fabrika

- Beceri: Bir palet örneğinden sembolik çarpan önermesi kurma (bileşen ç)
- Soru: Usta Nehir 24 sandığı 4 satır, 6 sütunluk palete diziyor ve bu durumu her sipariş için geçerli bir önermeye çeviriyor. Ustayı izle; sonra paleti sembolle gösteren eşitliği seç ve önerme plakasını çiplerle diz.
- Fabrikada: Pres 4 satır × 6 sütunu boşluksuz doldurur; plaka makinesinin ekranında “4 × 6 = 24” yanar, ardından 4'ün yerine a, 6'nın yerine b, 24'ün yerine n harfi kayarak gelir.
- Adımlar: Usta Nehir'in 4 × 6 paletinden genel önermeye geçişini izle. → Paleti sembolle gösteren eşitliği seç. → Çipleri dizerek önermeyi plakaya bas.
- Etkileşim (cevap anahtarı):
  - **Usta Nehir sesli düşünüyor** · `siralama`: “24 sandık 4 satıra boşluksuz dizildi, her satırda 6 sandık var: 4 × 6 = 24.” → “Palet tam dolduğu için 4 de 6 da 24'ün çarpanı.” → “Bu yalnız 24 için değil, her tam dolu palet için böyle. Sayıları harfe çeviriyorum: satır a, sütun b, sandık sayısı n.” → “Önermem: a × b = n ise a ile b, n'nin çarpanlarıdır. Bunu her palette sınayabilirim.”
  - **Paleti sembolle göster** · `secim`
    - a) a + b = n, çünkü 4 + 6 kadar sandık kullanıldı — ✘ `E_SYMBOL`
    - b) a × b = n, çünkü 4 × 6 = 24 — ✔
    - c) a × n = b, çünkü satır sayısı toplamla çarpılır — ✘ `E_SYMBOL`
  - **Önermeyi plakaya bas** · `onerme`: “a × b = n ise a ile b, n'nin çarpanlarıdır.” · tuzak çipler: “a + b = n” `E_SYMBOL`; “n'nin katlarıdır.” `E_FACTOR_MULTIPLE`
- Çözüm: Sembol: a × b = n (4 × 6 = 24). Önerme: a × b = n ise a ile b, n'nin çarpanlarıdır (C_PAIR).
- İpuçları: Palette sandık sayısı satır sayısı ile sütun sayısının çarpımıdır. / Sayıları harfe çevir: satır a, sütun b, sandık n. İşlem toplama değil çarpmadır. / 4 × 6 = 24 → a × b = n. Önerme: a × b = n ise a ile b, n'nin çarpanlarıdır.
- `E_SYMBOL` → L8: Palette sandık sayısı satır sayısı ile sütun sayısının çarpımıdır: 4 + 6 = 10, 24 değil; 4 × 24 de 6 etmez. Doğru sembol a × b = n'dir.
- `E_FACTOR_MULTIPLE` → L2: a ve b, n'den büyük olamaz; n'yi tam dolduran parçalardır, yani n'nin çarpanlarıdır. n ise onların katıdır.
- Yardım: full

### 043 · Rehberli · Önerme Plakası · fabrika

- Beceri: Gözlemlenen bir düzenliliği sözel ve doğrulanabilir bir önermeye çevirme (bileşen ç, e)
- Soru: Sıradaki plaka sözel olacak. Tezgâhta 24, 37 ve 97 sandıklık siparişler var; hepsi 1 satırlık palete dizilebiliyor. Adımları izleyerek bu gözlemi her sayı için geçerli sözel bir önermeye çevir.
- Fabrikada: Pres her siparişte 1 satır seçildiğinde sütunu sandık sayısı kadar uzatır: 1 × 24, 1 × 37 ve 1 × 97 paletleri boşluksuz dolar ve plakada “1” çipi parlar.
- Adımlar: 1 satırlık paletin hangi siparişlerde kurulduğunu bul. → Gözlemin her sayı için geçerli olup olmadığına karar ver. → Sözel çipleri dizerek önermeyi bas.
- Etkileşim (cevap anahtarı):
  - **1. 1 satırlık palet** · `secim`
    - a) Yalnız çift siparişlerde; 37 ve 97 gibi tek sayılarda 1 satıra dizince sandık artar. — ✘ `E_REMAINDER`
    - b) Her siparişte: n sandık 1 satıra n sütun olarak dizilir, kalan olmaz. — ✔
    - c) Yalnız küçük siparişlerde; 97 gibi büyük sayılarda tek satır yetmez, en az 2 satır gerekir. — ✘ `E_BIGGER_MORE`
  - **2. Sözel önermeyi bas** · `onerme`: “1, sıfır hariç her doğal sayının çarpanıdır.” · tuzak çipler: “bazı doğal sayıların” `E_PROPOSITION`; “katıdır.” `E_FACTOR_MULTIPLE`
- Çözüm: 1 her sayıyı kalansız böler: “1, sıfır hariç her doğal sayının çarpanıdır.” (C_ONE)
- İpuçları: Bir önerme, gözlemin bütün durumlarını kapsamalı ve sınanabilir olmalıdır; “bazı” sözcüğü neyin doğru olduğunu söylemez. / n sandık 1 satıra dizilince satırda n sandık olur. Hangi n için sandık artar? / Hiçbir n için sandık artmaz: 1 her sayının çarpanıdır. Önerme: 1, sıfır hariç her doğal sayının çarpanıdır.
- `E_REMAINDER` → L2: 37 sandık 1 satıra dizilince satırda 37 sandık olur, hiç sandık artmaz. Sayının tek ya da çift olması 1 satırlık paleti etkilemez.
- `E_BIGGER_MORE` → L6: Sayı büyüdükçe 1 satırlık palet yalnız uzar; 97 sandık 1 × 97 olarak boşluksuz dizilir. Büyüklük kalanı belirlemez.
- `E_PROPOSITION` → L8: “Bazı doğal sayıların” dersen önerme hangi sayılar için doğru olduğunu söylemez; gözlem ise her siparişte tuttu. Önerme “her” demeli ve sıfırı dışarıda bırakmalıdır.
- `E_FACTOR_MULTIPLE` → L2: 1, her sayıyı tam dolduran en küçük parçadır, yani çarpandır. Her sayı 1'in katıdır; 1 ise onların katı değildir.
- Yardım: full

### 044 · Azalan yardım · Önerme Plakası · fabrika

- Beceri: Çarpanın çarpanı ilişkisini sayıyla doğrulayıp sembolik önermeye çevirme (bileşen ç, e)
- Soru: Sipariş 72 sandık. Duvarda 24'ün 72'nin çarpanı, 8'in de 24'ün çarpanı olduğu yazıyor. 72 sandığı 8 satıra dizince her satırda kaç sandık olacağını bul; sonra bu zinciri sembolik bir önermeye çevir.
- Fabrikada: Pres önce 3 satıra 24'er sandık dizer; sonra her 24'lük satırı 8'lik bloklara ayırır. Bloklar yeniden dizilince 8 satır × 9 sütun boşluksuz dolar.
- Adımlar: 72 sandığı 8 satıra dizip satır başına sandık sayısını bul. → Zincirdeki çarpan ilişkilerini oku. → Sembolik önermeyi çiplerle diz.
- Etkileşim (cevap anahtarı):
  - **1. 8 satırda kaç sütun?** · `sayi`: cevap **9** (`(72 // 24) * (24 // 8)`) · tuzak: 64 `E_INVERSE`; 16 `E_INVERSE`
  - **2. Sembolik önerme** · `onerme`: “a, b'nin çarpanı ve b de n'nin çarpanıysa a, n'nin de çarpanıdır.” · tuzak çipler: “a, n'nin katıdır.” `E_FACTOR_MULTIPLE`; “b, a'nın çarpanıysa” `E_SYMBOL`
- Çözüm: 72 ÷ 8 = 9. 8, 24'ün; 24, 72'nin çarpanı olduğundan 8, 72'nin çarpanıdır. Önerme: a, b'nin çarpanı ve b de n'nin çarpanıysa a, n'nin de çarpanıdır.
- İpuçları: Eksik çarpan bölmeyle bulunur: 8 × ? = 72. / 24 = 8 × 3 ve 72 = 24 × 3. O hâlde 72 = 8 × 3 × 3 = 8 × 9. / Her satırda 9 sandık. Önerme: a, b'nin çarpanı ve b de n'nin çarpanıysa a, n'nin de çarpanıdır.
- `E_INVERSE` → L4: Eksik çarpanı çıkarmayla buldun. 8 satırın her birinde kaç sandık olduğunu bulmak için 72'yi 8'e bölmelisin: 8 × 9 = 72.
- `E_FACTOR_MULTIPLE` → L2: a küçük parçadır ve n'yi tam doldurur; n'nin katı olamaz. a, n'nin çarpanıdır; n ise a'nın katıdır.
- `E_SYMBOL` → L8: Zincirde a küçük, b büyük sayıdır: 8, 24'ün çarpanıdır. “b, a'nın çarpanı” demek 24'ün 8'in çarpanı olduğunu söyler; bu yanlıştır.
- Yardım: on_request

### 045 · Arıza Masası · Arıza Masası · fabrika

- Beceri: Yanlış bir hesaba dayanan önermeyi bulup doğru sözel önermeyi kurma (bileşen ç, e)
- Soru: Pırıl ve Tork 48 sandıklık siparişin en büyük çarpanını bulup buna dayanarak birer önerme yazdı. Pırıl: “Bir sayının en büyük çarpanı kendisidir.” Tork: “Bir sayının en büyük çarpanı onun yarısıdır.” Hatalı çözümü bul, sonra doğru önermeyi plakaya bas.
- Fabrikada: Duvarda 48'in paletleri sıralanır; en sağda 1 satır × 48 sütunluk palet yanar ve “en büyük çarpan” ışığı 24'te değil, 48'de durur.
- Adımlar: Robotların çalışmasını oku. → 48'in en büyük çarpanını paletlerden bul. → Hatalı robotu seç. → Doğru sözel önermeyi diz.
- Etkileşim (cevap anahtarı):
  - **1. Hatalı çözümü bul** · `tanilama`: hatalı **Tork** `E_ONE_SELF`
    - Pırıl: 1 × 48 paleti de tam dolar; 48, kendisini kalansız böler. En büyük çarpan 48.
    - Tork: 2 × 24 paletinin büyük kenarını seçtim: 24. Daha büyük çarpan olamaz, çünkü 48'in yarısı 24.
  - **2. Doğru önermeyi bas** · `onerme`: “Bir sayının en büyük çarpanı o sayının kendisidir.” · tuzak çipler: “onun yarısıdır.” `E_PROPOSITION`; “en büyük katı” `E_FACTOR_MULTIPLE`
- Çözüm: Tork hatalı (E_ONE_SELF): 1 × 48 paletini unuttu, en büyük çarpan 48. Önerme: Bir sayının en büyük çarpanı o sayının kendisidir (C_MAX_SELF).
- İpuçları: Bir sayının kendisi de onun çarpanıdır: 1 satırlık palet her zaman kurulur. / 48'in çarpan çiftlerini yaz: 1 × 48, 2 × 24, ... En büyük sayı hangi çiftte? / En büyük çarpan 48: Tork 1 × 48 paletini unuttu. Önerme: Bir sayının en büyük çarpanı o sayının kendisidir.
- `E_ONE_SELF` → L3: Tork 1 × 48 paletini unuttu. 48 kendisini kalansız böler; 48'in en büyük çarpanı 24 değil, 48'dir.
- `E_PROPOSITION` → L8: “Yarısıdır” önermesi doğrulanamaz: 48'in en büyük çarpanı 48'dir; kendisi hariç bakılsa bile 15'te en büyük çarpan 5'tir, yarı değil.
- `E_FACTOR_MULTIPLE` → L2: Katlar durmadan büyür, bir sayının en büyük katı yoktur. Önerme çarpanlar hakkında olmalı: çarpanlar sayıyı geçmez.
- Yardım: on_request

### 046 · Bağımsız · Önerme Plakası · fabrika

- Beceri: Arama kuralını sembolik önermeye çevirip bir örnek üzerinde yazılı gerekçelendirme (bileşen ç, e)
- Soru: 88 sandıklık siparişin bütün paletlerini bul. Sonra Usta Nehir'in arama kuralını sembolik bir önermeye çevir ve 8 × 11 paleti için önermenin neden doğru olduğunu yaz. Yazın yalnız bu cihazda kalır.
- Fabrikada: Pres 1, 2, 4 ve 8 satırda 88 sandığı boşluksuz doldurur; 3, 5, 6, 7 ve 9 satırda sandık banttan düşer. 10 × 10 = 100 olduğu için ışık 10'da söner ve arama biter.
- Adımlar: 88 ile kurulabilen bütün paletleri bul. → Aramanın nerede bittiğine bak. → Sembolik önermeyi çiplerle diz. → 8 × 11 paleti için gerekçeni yaz.
- Etkileşim (cevap anahtarı):
  - **1. Bütün paletler** · `palet`: n = 88, mod all → [[1, 88], [2, 44], [4, 22], [8, 11]]
  - **2. Sembolik önerme** · `onerme`: “a × b = n ve a ≤ b ise a × a ≤ n” · tuzak çipler: “a × a = n” `E_SYMBOL`; “b × b ≤ n” `E_PROPOSITION`
  - **3. Gerekçeni yaz** · `yazma` _(gerekçe)_: 8 × 11 paletinde önerme neden doğrudur? Bu önerme aramayı nerede bitirmemizi sağlar? _(örnek: 88 = 8 × 11 ve 8 ≤ 11. 8 × 8 = 64, 88'i geçmiyor; önerme tutuyor. Küçük kenar 10 olsaydı 10 × 10 = 100 > 88 olurdu; bu yüzden küçük kenarı 9'a kadar denemek yeter.)_
- Çözüm: Çiftler: 1 × 88, 2 × 44, 4 × 22, 8 × 11. Önerme: a × b = n ve a ≤ b ise a × a ≤ n (C_SMALL_PARTNER). 8 × 8 = 64 ≤ 88; 10 × 10 = 100 > 88, arama 9'da biter.
- Rubrik: 8 × 11 çiftinde 8 × 8 = 64 ≤ 88 karşılaştırmasını yapar. · a ≤ b olduğu için a × a'nın a × b'yi, yani n'yi geçemeyeceğini açıklar. · Aramanın 9'da bittiğini; 10 × 10 = 100 > 88 olduğu için yeni küçük kenar kalmadığını belirtir. · Kişisel bilgi içermez; sayılarla ve matematiksel dille yazar.
- `E_ROW_COL` → L1: 8 × 11 ile 11 × 8 aynı paletin döndürülmüş hâlidir; çift olarak bir kez sayılır.
- `E_SYMBOL` → L8: a × a = n yalnız iki kenar eşit olduğunda doğrudur; 88'de böyle bir palet yok. Önerme “geçmez” diyor: a × a ≤ n.
- `E_PROPOSITION` → L8: b büyük kenardır: 11 × 11 = 121, 88'i geçer. Önerme küçük kenar için kurulmalıdır; yoksa doğrulanamaz.
- Yardım: none

### 047 · Transfer · Önerme Plakası · karo döşeme

- Beceri: Döşeme durumundaki gözlemi sözel önermeye çevirip duruma uygulama (bileşen ç, e)
- Soru: Bir salonun zeminine 80 karo, her sırada eşit sayıda olacak biçimde döşenecek. 5 sıra denendiğinde hiç karo artmıyor. Her sırada kaç karo olduğunu bul, bu gözlemi her sayı için geçerli sözel bir önermeye çevir ve önermenin bu zemin için ne söylediğini gerekçelendir.
- Fabrikada: Zemin planında 5 sıra seçilince 16'şar karo boşluksuz yerleşir; 6 sıra seçilince köşede 2 karo açıkta kalır ve plan kırmızı çerçeveyle işaretlenir.
- Adımlar: 80 karoyu 5 sıraya böl. → Gözlemi sözel önermeye çevir. → Önermenin zemin için anlamını seç.
- Etkileşim (cevap anahtarı):
  - **1. Her sırada kaç karo?** · `sayi`: cevap **16** (`80 // 5`) · tuzak: 75 `E_INVERSE`
  - **2. Sözel önerme** · `onerme`: “Bir sayıyı kalansız bölen her sayı o sayının bir çarpanıdır.” · tuzak çipler: “kalanlı bölen” `E_REMAINDER`; “o sayının katıdır.” `E_FACTOR_MULTIPLE`
  - **3. Gerekçe** · `secim` _(gerekçe)_
    - a) 80 ÷ 5 kalansız olduğundan 5, 80'in çarpanıdır: zemin 5 sıra × 16 karo olarak boşluksuz döşenir. — ✔
    - b) 80 ÷ 6 = 13 kalan 2 olsa da 6 da çarpandır; artan 2 karo kenara konur. — ✘ `E_REMAINDER`
    - c) 5 + 16 toplamı karo sayısını verdiği için 5 ile 16, 80'in çarpanıdır. — ✘ `E_SYMBOL`
- Çözüm: 80 ÷ 5 = 16. Önerme: Bir sayıyı kalansız bölen her sayı o sayının bir çarpanıdır (C_DIV_EQ). 5, 80'in çarpanıdır; 6 değildir.
- `E_INVERSE` → L4: Sıra başına karo sayısı çıkarmayla değil bölmeyle bulunur: 5 × ? = 80, ? = 16.
- `E_REMAINDER` → L2: Kalan varsa döşeme boşluklu kalır; 6, 80'i kalansız bölmediği için çarpan değildir. Önerme yalnız kalansız bölen sayılar için geçerlidir.
- `E_FACTOR_MULTIPLE` → L2: 80'i kalansız bölen 5, 80'den küçüktür; 80'in katı değil, çarpanıdır. Bir sayının katları o sayıdan küçük olamaz.
- `E_SYMBOL` → L8: Döşemede karo sayısı sıra sayısı ile sıradaki karo sayısının çarpımıdır: 5 × 16 = 80. 5 + 16 = 21 karo sayısını vermez.
- Yardım: none


## L9 · Kat Köprüsü: Çarpan ile Kat Aynı İlişkinin İki Yüzü

_birleşik · bileşenler: b, e, ç · hata kodları: E_FACTOR_MULTIPLE, E_INVERSE, E_PROPOSITION, E_REMAINDER, E_SYMBOL_

### 048 · Model (Usta Nehir gösterir) · Kat Köprüsü · fabrika

- Beceri: Bir çarpan cümlesini aynı ilişkiyi söyleyen kat cümlesine çevirme (bileşen b, ç)
- Soru: Kat Köprüsü'nde her çarpan cümlesinin karşı kıyıda bir kat cümlesi vardır. Usta Nehir 35 sandığı 7 satıra diziyor ve köprüden geçiyor. Ustayı izle; sonra paleti kur ve aynı ilişkiyi kat cümlesiyle söyle.
- Fabrikada: Pres 7 satırı 5'er sandıkla boşluksuz doldurur; köprünün bir ucunda “7, 35'in çarpanıdır”, öbür ucunda “35, 7'nin katıdır” tabelası aynı anda yanar.
- Adımlar: Usta Nehir'in köprüden geçişini izle. → 35 sandığı 7 satıra diz. → Çarpan cümlesini kat cümlesine çevir.
- Etkileşim (cevap anahtarı):
  - **Usta Nehir sesli düşünüyor** · `siralama`: “35 sandığı 7 satıra dizdim, her satırda 5 sandık var: 7 × 5 = 35.” → “Hiç sandık artmadı, yani 7, 35'in çarpanı.” → “Aynı eşitliği öbür yönden okuyorum: 35, 7'nin 5 tanesinden oluşuyor. Demek ki 35, 7'nin katıdır.” → “Çarpan küçük parçadır, kat o parçalardan oluşan bütündür. Köprü iki yönde de aynı ilişkiyi söyler.”
  - **35 sandığı 7 satıra diz** · `palet`: n = 35, mod rows → [[7, 5]]
  - **Kat cümlesiyle söyle** · `secim`
    - a) 7, 35'in katıdır. — ✘ `E_FACTOR_MULTIPLE`
    - b) 35, 7'nin katıdır. — ✔
    - c) 35, 7'nin çarpanıdır. — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: 7 × 5 = 35: 7, 35'in çarpanıdır; 35, 7'nin katıdır.
- İpuçları: Palet boşluksuz doluyorsa satır sayısı sandık sayısının çarpanıdır. / 7 × 5 = 35 eşitliğinde 35 bütündür; 7'nin 5 tanesinden oluşur. / 7, 35'in çarpanıdır ↔ 35, 7'nin katıdır.
- `E_REMAINDER` → L2: Seçtiğin satır sayısında sandık arttı; sandık artıyorsa o sayı çarpan değildir. 7 satırda 35 sandık 5'er dizilir, hiç artmaz.
- `E_FACTOR_MULTIPLE` → L2: Çarpan ile katın yönünü karıştırdın: küçük sayı (7) çarpandır; onun 5 tanesinden oluşan büyük sayı (35) kattır.
- Yardım: full

### 049 · Rehberli · Kat Köprüsü · fabrika

- Beceri: Çarpan ve kat cümlelerini eşleştirip yeni bir sayıya uygulama (bileşen b, ç)
- Soru: Köprünün sol kıyısında 35'in çarpan cümleleri, sağ kıyısında kat cümleleri var. Adımları izleyerek her çarpan cümlesini aynı ilişkiyi söyleyen kat cümlesiyle eşleştir; sonra 70 sandıklık sipariş hakkında doğru cümleyi seç.
- Fabrikada: Her doğru eşleşmede köprüden bir palet geçer: 7 × 5, 5 × 7 ve 1 × 35 paletleri karşı kıyıya ulaşır. 70 sandık köprüye girince 35'lik iki palete ayrılır.
- Adımlar: Sol kıyıdaki çarpan cümlelerini oku. → Her cümleyi aynı ilişkiyi söyleyen kat cümlesiyle eşleştir. → 70 ile 35 arasındaki ilişkiyi seç.
- Etkileşim (cevap anahtarı):
  - **1. Köprüyü kur** · `eslestirme`: 7, 35'in çarpanıdır. ↔ 35, 7'nin katıdır.; 5, 35'in çarpanıdır. ↔ 35, 5'in katıdır.; 1, 35'in çarpanıdır. ↔ 35, 1'in katıdır.
  - **2. 70 ile 35** · `secim`
    - a) 70, 35'in çarpanıdır; çünkü 35 × 2 = 70 eşitliğinde ikisi de yer alır. — ✘ `E_FACTOR_MULTIPLE`
    - b) 35 × 2 = 70 olduğu için 2, 35'in de çarpanıdır. — ✘ `E_REMAINDER`
    - c) 70, 35'in katıdır; 35 ise 70'in çarpanıdır. — ✔
- Çözüm: 7 ↔ “35, 7'nin katıdır”; 5 ↔ “35, 5'in katıdır”; 1 ↔ “35, 1'in katıdır”. 70 = 35 × 2: 70, 35'in katıdır; 35, 70'in çarpanıdır.
- İpuçları: Çarpan cümlesinde küçük sayı başta, kat cümlesinde büyük sayı başta durur. / “a, n'nin çarpanıdır” ile “n, a'nın katıdır” aynı ilişkidir; yalnız okuma yönü değişir. / 7 ↔ 35, 7'nin katı; 5 ↔ 35, 5'in katı; 1 ↔ 35, 1'in katı. 70 = 35 × 2 olduğu için 70, 35'in katıdır.
- `E_FACTOR_MULTIPLE` → L2: Bir sayının çarpanı o sayıdan büyük olamaz. 70, 35'ten büyüktür; 35'in iki tanesinden oluşur, yani 35'in katıdır.
- `E_REMAINDER` → L2: 35 sandık 2 satıra dizilince 1 sandık artar; 2, 35'in çarpanı değildir. 2 yalnız 70'in çarpanıdır.
- Yardım: full

### 050 · Azalan yardım · Kat Köprüsü · fabrika

- Beceri: Kalan bandıyla kat ilişkisini sınayıp sembolik köprü önermesi kurma (bileşen b, ç)
- Soru: Köprüye 72 sandıklık sipariş geldi. Kalan Bandı'nda 6'lı, 7'li, 8'li ve 9'lu kutuları dene: 72 hangi sayıların katıdır? Sonra gözlemini sembolik bir köprü önermesine çevir.
- Fabrikada: Bant 72 sandığı 7'li kutulara doldurunca 2 sandık artar ve köprü kapanır; 6'lı, 8'li ve 9'lu kutularda bant boş kalır ve köprüde “72, bu sayının katıdır” tabelası yanar.
- Adımlar: Her kutu boyuyla 72 sandığı dene. → Kalan bırakmayan kutu boylarını seç. → Sembolik köprü önermesini diz.
- Etkileşim (cevap anahtarı):
  - **1. Kalansız kutular** · `kalan`: n = 72, denenen [6, 7, 8, 9] → kalansız [6, 8, 9]
  - **2. Köprü önermesi** · `onerme`: “n, a'nın katıysa a da n'nin çarpanıdır.” · tuzak çipler: “n'nin katıdır.” `E_FACTOR_MULTIPLE`; “n, a'dan büyükse” `E_PROPOSITION`
- Çözüm: 72 ÷ 6, 72 ÷ 8, 72 ÷ 9 kalansız; 72 ÷ 7 kalan 2. 72; 6'nın, 8'in ve 9'un katıdır. Önerme: n, a'nın katıysa a da n'nin çarpanıdır (C_MULTIPLE_FACTOR).
- İpuçları: 72 bir sayının katıysa o sayının kutularına hiç sandık artmadan dolar. / 72 ÷ 7 = 10, kalan 2: 72, 7'nin katı değildir. Diğer kutuları da böyle dene. / 72 = 6 × 12 = 8 × 9: 72; 6'nın, 8'in ve 9'un katıdır. Önerme: n, a'nın katıysa a da n'nin çarpanıdır.
- `E_REMAINDER` → L2: 7'li kutularda 2 sandık artıyor: 72, 7'nin katı değildir ve 7, 72'nin çarpanı değildir.
- `E_FACTOR_MULTIPLE` → L2: Köprünün iki ucunda farklı sözcükler durur: n kat ise a çarpandır. “a da n'nin katıdır” demek küçük sayıyı büyük sayının katı yapar.
- `E_PROPOSITION` → L8: “n, a'dan büyükse” koşulu yetmez: 72, 7'den büyük ama 7'nin katı değil. Önerme kat koşuluyla kurulmalıdır.
- Yardım: on_request

### 051 · Arıza Masası · Arıza Masası · fabrika

- Beceri: Kat hesabında çarpan–kat yönünü karıştıran çözümü bulma (bileşen b, ç)
- Soru: 60 sandık 15'lik kutulara konacak. Pırıl ve Tork, 60 ile 15 arasındaki köprüyü kurmak için 60'ın 15'in kaç katı olduğunu hesapladı. Biri hatalı. Hatalı çözümü bul, sonra hatanın nedenini seç.
- Fabrikada: Bant 60 sandığı 15'lik kutulara doldurur: 4 kutu dolar, bantta sandık kalmaz. Tork'un ekranında 900 yanınca köprü sallanır ve kapanır.
- Adımlar: Robotların çalışmasını oku. → 60 sandığın kaç tane 15'lik kutuya dolduğunu bul. → Hatalı robotu seç. → Hatanın nedenini seç.
- Etkileşim (cevap anahtarı):
  - **1. Hatalı çözümü bul** · `tanilama`: hatalı **Tork** `E_FACTOR_MULTIPLE`
    - Pırıl: 15 × 4 = 60. 60, 15'in 4 katıdır; 15 de 60'ın çarpanıdır.
    - Tork: Katı bulmak için iki sayıyı çarptım: 60 × 15 = 900. 60, 15'in 900 katıdır; 60 da 15'in çarpanıdır.
  - **2. Hatanın nedeni** · `secim`
    - a) Tork haklıdır; büyük sayı küçük sayının çarpanı olur, bu yüzden 60 da 15'in bir çarpanıdır. — ✘ `E_FACTOR_MULTIPLE`
    - b) Kat, 15'in bir doğal sayıyla çarpımıdır: 15 × 4 = 60. 60 kattır, 15 çarpandır. — ✔
    - c) 60 ÷ 15 işleminde kalan olduğu için ikisi arasında köprü kurulamaz. — ✘ `E_REMAINDER`
- Çözüm: Tork hatalı (E_FACTOR_MULTIPLE): 60 ÷ 15 = 4; 60, 15'in 4 katıdır, 15 de 60'ın çarpanıdır. 900 ise iki sayının da katıdır.
- İpuçları: “60, 15'in kaç katı?” sorusu “15 × ? = 60” demektir. / 60 sandığı 15'lik kutulara dağıt ve dolan kutuları say. / 15 × 4 = 60: 60, 15'in 4 katı. Tork iki sayıyı çarparak 900 buldu; 900 ise ikisinin de katıdır.
- `E_FACTOR_MULTIPLE` → L2: Tork çarpan ile katın yönünü karıştırdı. 60, 15'in 4 katıdır; 15, 60'ın çarpanıdır. 60 × 15 = 900 ise hem 60'ın hem 15'in bir katıdır.
- `E_REMAINDER` → L2: 60 sandık 15'lik 4 kutuya artmadan dolar: 60 ÷ 15 = 4, kalan 0. Köprü kurulabilir.
- Yardım: on_request

### 052 · Bağımsız · Kat Köprüsü · fabrika

- Beceri: Çarpan ve kat cümlelerinin doğruluğunu sınayıp çarpanın sayıyı geçemeyeceğini gerekçelendirme (bileşen b, e)
- Soru: 26 sandıklık sipariş Kat Köprüsü'ne geldi. Tabelalardaki cümlelerden doğru olanların hepsini seç; ardından 52'nin neden 26'nın çarpanı olamayacağını gerekçelendir.
- Fabrikada: Pres 26 sandığı 2 × 13 paletine dizer; 4 satır denenince 2 sandık banttan düşer. 52 sandık köprüye girince 26'lık iki palete ayrılır ve “kat” kıyısına geçer.
- Adımlar: 26 ile kurulabilen paletleri bul. → Her tabeladaki cümleyi paletle sına. → Doğru cümlelerin hepsini seç. → 52 için gerekçeni seç.
- Etkileşim (cevap anahtarı):
  - **1. Doğru köprü cümleleri** · `coklu_secim`
    - a) 26, 13'ün katıdır. — ✔
    - b) 26, 52'nin katıdır. — ✘ `E_FACTOR_MULTIPLE`
    - c) 4, 26'nın çarpanıdır. — ✘ `E_REMAINDER`
    - ç) 2, 26'nın çarpanıdır. — ✔
  - **2. Gerekçe** · `secim` _(gerekçe)_
    - a) Olabilir: 26 × 2 = 52 eşitliğinde iki sayı birlikte geçtiği için 52 de 26'nın çarpanıdır. — ✘ `E_FACTOR_MULTIPLE`
    - b) Bir sayının çarpanı o sayıdan büyük olamaz; 52, 26'nın iki katıdır. — ✔
    - c) 52 ÷ 26 işlemi kalanlıdır, bu yüzden aralarında hiçbir ilişki yoktur. — ✘ `E_REMAINDER`
- Çözüm: Doğrular: “26, 13'ün katıdır” ve “2, 26'nın çarpanıdır”. 52 > 26 ve 52 = 26 × 2: 52, 26'nın katıdır, çarpanı olamaz.
- `E_FACTOR_MULTIPLE` → L2: Çarpan, sayıyı tam dolduran parçadır ve sayıdan büyük olamaz. 52, 26'dan büyüktür; 26'nın 2 katıdır.
- `E_REMAINDER` → L2: 26 sandık 4 satıra dizilince 2 sandık artar; 4, 26'nın çarpanı değildir. 52 ÷ 26 ise kalansızdır: 52, 26'nın katıdır.
- Yardım: none

### 053 · Transfer · Kat Köprüsü · koro dizilişi

- Beceri: Sıralı diziliş durumunda çarpan–kat ilişkisini kurup gerekçelendirme (bileşen b, ç)
- Soru: 98 kişilik bir koro, her sırada eşit sayıda kişi olacak biçimde 7 sıraya dizilecek. Her sırada kaç kişi olacağını bul. Sonra 98 ile 7 arasındaki ilişkiyi kat cümlesiyle ifade et ve seçimini gerekçelendir.
- Fabrikada: Sahne planında 7 sıra seçilince her sıraya 14 koro üyesi yerleşir ve boş yer kalmaz; sahnenin iki yanındaki ekranlarda “7 × 14 = 98” yanar.
- Adımlar: 98 kişiyi 7 sıraya böl. → Bölmenin kalanına bak. → Doğru kat cümlesini seç. → Seçiminin gerekçesini seç.
- Etkileşim (cevap anahtarı):
  - **1. Bir sırada kaç kişi?** · `sayi`: cevap **14** (`98 // 7`) · tuzak: 91 `E_INVERSE`
  - **2. Kat cümlesi** · `secim`
    - a) 98, 7'nin katıdır. — ✔
    - b) 7, 98'in katıdır. — ✘ `E_FACTOR_MULTIPLE`
    - c) 98, 14'ün katı değildir. — ✘ `E_REMAINDER`
  - **3. Gerekçe** · `secim` _(gerekçe)_
    - a) 7 + 14 = 21; sıra ve kişi sayısının toplamı olduğu için 98, 7'nin katıdır. — ✘ `E_SYMBOL`
    - b) 7 × 14 = 98 ve bölmede kalan yoktur; 98, 7'nin 14 katıdır, 7 de 98'in bir çarpanıdır. — ✔
    - c) 98, 7'den büyük olduğu için her durumda 7'nin katıdır; bölmeye gerek yoktur. — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: 98 ÷ 7 = 14, kalan 0. 98, 7'nin katıdır; 7, 98'in çarpanıdır. Büyük olmak tek başına yetmez: 99, 7'nin katı değildir.
- `E_INVERSE` → L4: Sıra başına kişi sayısı çıkarmayla değil bölmeyle bulunur: 7 × ? = 98, ? = 14.
- `E_FACTOR_MULTIPLE` → L2: Büyük olmak kat olmak için yetmez: 99 da 7'den büyüktür ama 7 sıraya eşit dizilemez. Kat, küçük sayının tam tekrarıdır: 98 = 7 × 14. Küçük sayı (7) kat olamaz.
- `E_REMAINDER` → L2: 98 kişi 14'erli 7 sıraya boşluksuz dizilir; bu yüzden 98, 14'ün de katıdır (14 × 7 = 98).
- `E_SYMBOL` → L8: Sıra sayısı ile sıradaki kişi sayısı toplanmaz, çarpılır: 7 × 14 = 98. 21 toplamı kişi sayısını vermez.
- Yardım: none


## L10 · Çevre Tezgâhı: En Kısa ve En Uzun Çit

_tam seviye · bileşenler: c, d · hata kodları: E_PERIMETER, E_ROW_COL_

### 054 · Model (Usta Nehir gösterir) · Çevre Tezgâhı · fabrika

- Beceri: Alanı bilinen dikdörtgende çarpan çiftlerinden en kısa çevreyi bulma (bileşen c, d)
- Soru: Fabrikanın 60 m²'lik dikdörtgen bir depo alanı çitle çevrilecek; kenarlar tam metre olmalı. Usta Nehir en az çitle hangi kenarları seçeceğini gösteriyor. Ustayı izle; 5 m × 12 m'lik alanın çevresini hesapla, sonra en kısa çiti veren kenarları seç.
- Fabrikada: Çevre Tezgâhı'nda 60 m²'lik alan 1 × 60'tan 6 × 10'a kadar yeniden şekillenir; çit sayacı sırayla 122, 64, 46, 38, 34 ve 32 m gösterir, en kısa çit yeşil yanar.
- Adımlar: Usta Nehir'in çarpan çiftlerinden çevre tablosu kurmasını izle. → 5 m × 12 m'lik alanın çevresini hesapla. → En kısa çiti veren kenarları seç.
- Etkileşim (cevap anahtarı):
  - **Usta Nehir sesli düşünüyor** · `siralama`: “Alan 60 m² ve kenarlar tam metre: kenarlar 60'ın bir çarpan çifti olmalı.” → “Çiftler: 1 × 60, 2 × 30, 3 × 20, 4 × 15, 5 × 12, 6 × 10. 7, 60'ı bölmüyor; 8 × 8 = 64 ise 60'ı geçiyor, liste tamam.” → “Çit, alanın çevresidir: 2 × (kısa kenar + uzun kenar). 1 × 60 için 2 × 61 = 122 m, 6 × 10 için 2 × 16 = 32 m.” → “Alan hep 60 m², ama kenarlar birbirine yaklaştıkça çit kısalıyor: 122 m'den 32 m'ye iniyor.”
  - **5 m × 12 m'lik alanın çiti** · `sayi`: cevap **34** (`per(5, 12)`) · tuzak: 60 `E_PERIMETER`; 17 `E_PERIMETER`
  - **En kısa çit** · `cevre`: alan 60, en kısa → 6 × 10, çevre 32
- Çözüm: Çiftler ve çevreler: 1 × 60 → 122, 2 × 30 → 64, 3 × 20 → 46, 4 × 15 → 38, 5 × 12 → 34, 6 × 10 → 32. En kısa: 6 × 10 → 32 m.
- İpuçları: Alan sabitse kenarlar alanın bir çarpan çiftidir; çit dört kenarın toplamıdır. / Her çift için 2 × (a + b) hesapla ve karşılaştır. / 5 × 12: 2 × 17 = 34 m. 6 × 10: 2 × 16 = 32 m, en kısa çit.
- `E_PERIMETER` → L10: Çit alanın çevresidir, yani dört kenarın toplamı: 2 × (a + b). 5 × 12 = 60 alanı verir, 5 + 12 = 17 ise yalnız iki kenarın toplamıdır; çit 34 m'dir. En kısa çit kenarları birbirine en yakın çiftte, 6 × 10'dadır.
- Yardım: full

### 055 · Rehberli · Çevre Tezgâhı · fabrika

- Beceri: Alanı bilinen dikdörtgende en uzun çevreyi gerekçesiyle bulma (bileşen c, d)
- Soru: Aynı 60 m²'lik depo alanında bu kez çitin iç yüzü boyunca sandık rafları kurulacak; raflar çit boyunca dizildiği için olabildiğince uzun bir çit isteniyor. Adımları izle: önce en uzun çitin hangi çiftte olduğunu gerekçesiyle seç, sonra tezgâhta kenarları ayarla.
- Fabrikada: Tezgâh kenarları birbirinden uzaklaştırdıkça çit sayacı artar: 6 × 10'da 32 m, 2 × 30'da 64 m, 1 × 60'ta 122 m; çit boyunca raf ışıkları yanar.
- Adımlar: Kenarlar birbirinden uzaklaştıkça çite ne olduğunu gözle. → En uzun çitin hangi çiftte olacağını seç. → Tezgâhta kenarları ayarla ve çit uzunluğunu doğrula.
- Etkileşim (cevap anahtarı):
  - **1. Hangi çift?** · `secim`
    - a) 6 m × 10 m'de; alanın en dengeli biçimi bu olduğu için en çok çit onda gerekir. — ✘ `E_PERIMETER`
    - b) 1 m × 60 m'de; kenarlar birbirinden en uzak olduğu için çevre en uzundur. — ✔
    - c) 60 m × 1 m'de; 1 m × 60 m'den farklı bir alan olduğu için ondan daha uzun çit gerekir. — ✘ `E_ROW_COL`
  - **2. Kenarları ayarla** · `cevre`: alan 60, en uzun → 1 × 60, çevre 122
- Çözüm: En uzun çit: 1 × 60 → 2 × 61 = 122 m (per_max(60)). 60 × 1 aynı alandır.
- İpuçları: Alan aynıyken kenarlar birbirinden uzaklaştıkça çevre uzar. / 60'ın birbirinden en uzak çarpan çifti 1 ve 60'tır. / 1 × 60: 2 × 61 = 122 m. En uzun çit budur.
- `E_PERIMETER` → L10: Alan aynı olsa da çevreler farklıdır: 6 × 10'da çit 32 m, 1 × 60'ta 122 m. Kenarlar birbirinden uzaklaştıkça çit uzar.
- `E_ROW_COL` → L1: 60 × 1 ile 1 × 60 aynı alanın döndürülmüş hâlidir; çitleri de aynıdır (122 m).
- Yardım: full

### 056 · Azalan yardım · Çevre Tezgâhı · fabrika

- Beceri: Aynı alanlı iki planın çevrelerini karşılaştırıp en kısa çevreyi bulma (bileşen c, d)
- Soru: 72 m²'lik bir depo alanı için iki plan var: 8 m × 9 m ve 6 m × 12 m. Tork “Alanları aynı, çitleri de aynıdır.” diyor. İki planın çit farkını hesapla, sonra 72 m²'lik alanın en kısa çitini bul.
- Fabrikada: İki plan tezgâhta yan yana yanar; çit sayaçları 34 m ve 36 m gösterir. Ardından tezgâh 72'nin bütün çiftlerini dener ve en kısa çit ışığı 8 × 9'da durur.
- Adımlar: İki planın çevresini ayrı ayrı hesapla. → Farkı bul ve Tork'un sözünü değerlendir. → 72'nin bütün çarpan çiftlerinde en kısa çiti bul.
- Etkileşim (cevap anahtarı):
  - **1. Çit farkı** · `sayi`: cevap **2** (`per(6, 12) - per(8, 9)`) · tuzak: 0 `E_PERIMETER`; 1 `E_PERIMETER`
  - **2. En kısa çit** · `cevre`: alan 72, en kısa → 8 × 9, çevre 34
- Çözüm: per(6, 12) = 36, per(8, 9) = 34, fark 2 m. En kısa: 8 × 9 → 34 m.
- İpuçları: Aynı alanlı iki dikdörtgenin çevresi farklı olabilir; her birini 2 × (a + b) ile hesapla. / 8 × 9: 2 × 17 = 34 m. 6 × 12: 2 × 18 = 36 m. / Fark 2 m: Tork yanılıyor. 72'nin çiftlerinde kenarları birbirine en yakın olan 8 × 9'dur; en kısa çit 34 m.
- `E_PERIMETER` → L10: Alanın aynı olması çevrenin aynı olduğunu göstermez: 8 × 9'da çit 34 m, 6 × 12'de 36 m. Yarım çevreleri (17 ve 18) değil, dört kenarın toplamını karşılaştır; en kısa çit kenarları en yakın çiftte, 8 × 9'dadır.
- Yardım: on_request

### 057 · Arıza Masası · Arıza Masası · fabrika

- Beceri: En kısa çevre aramasında bir çarpan çiftini dışarıda bırakan çözümü bulma (bileşen c, d)
- Soru: 36 m²'lik bir alan en kısa çitle çevrilecek. Pırıl 6 m × 6 m'yi, Tork 4 m × 9 m'yi seçti. Tork “6 × 6 bir kare; dikdörtgen değil, o yüzden saymadım.” diyor. Hatalı çözümü bul, sonra Tork'a ne söyleyeceğini seç.
- Fabrikada: Tezgâh 36'nın çiftlerini sırayla kurar; çit sayacı 4 × 9'da 26 m, 6 × 6'da 24 m gösterir. Dört köşesi dik açılı 6 × 6 alan da dikdörtgen ışığıyla yanar.
- Adımlar: Robotların çalışmasını oku. → İki planın çitini hesapla. → Hatalı robotu seç. → Tork'a gerekçeli bir yanıt seç.
- Etkileşim (cevap anahtarı):
  - **1. Hatalı çözümü bul** · `tanilama`: hatalı **Tork** `E_PERIMETER`
    - Pırıl: 36'nın çiftleri: 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6. Çitler: 74, 40, 30, 26, 24 m. En kısa 6 × 6: 24 m.
    - Tork: 6 × 6 karedir, dikdörtgen sayılmaz. Kalanlardan en kısa çit 4 × 9'da: 2 × 13 = 26 m.
  - **2. Tork'a yanıt** · `secim`
    - a) 4 × 9 doğrudur; alanı 36 m² olan bütün dikdörtgenlerin çiti aynı uzunluktadır. — ✘ `E_PERIMETER`
    - b) 9 × 4'ü de denemek gerekir; döndürülen alanın çiti daha kısa olabilir. — ✘ `E_ROW_COL`
    - c) 6 × 6 da dört köşesi dik açılı bir dikdörtgendir; çiti 24 m ile 36 m²'lik alanların en kısasıdır. — ✔
- Çözüm: Tork hatalı (E_PERIMETER): kare de bir dikdörtgendir. per_min(36) = 24, 6 × 6; 4 × 9 → 26 m.
- İpuçları: Kare, dört kenarı eşit olan bir dikdörtgendir; 6 × 6 da bir çarpan çifti olarak sayılır. / 36'nın her çifti için 2 × (a + b) hesapla. / 6 × 6: 24 m; 4 × 9: 26 m. Pırıl haklı.
- `E_PERIMETER` → L10: Tork 6 × 6 çiftini dışarıda bıraktığı için en kısa çiti kaçırdı. Aynı alanlı dikdörtgenlerin çitleri farklıdır: 6 × 6'da 24 m, 4 × 9'da 26 m.
- `E_ROW_COL` → L1: 9 × 4, 4 × 9'un döndürülmüş hâlidir; kenarlar aynı olduğu için çit de aynıdır (26 m).
- Yardım: on_request

### 058 · Bağımsız · Çevre Tezgâhı · fabrika

- Beceri: Alanı bilinen dikdörtgende en kısa çevreyi bulup pratik yolu gerekçelendirme (bileşen c, d)
- Soru: 44 m²'lik dikdörtgen bir yükleme alanı en az çitle çevrilecek; kenarlar tam metre olmalı. En kısa çiti ve kenarlarını bul, sonra seçimini gerekçelendir.
- Fabrikada: Tezgâh 44'ün çiftlerini kurar: 1 × 44'te çit sayacı 90 m, 2 × 22'de 48 m, 4 × 11'de 30 m gösterir; 7 × 7 = 49 > 44 olduğu için tezgâh aramayı durdurur.
- Adımlar: 44'ün bütün çarpan çiftlerini bul. → Her çiftin çitini hesapla. → En kısa çiti seç. → Gerekçeni seç.
- Etkileşim (cevap anahtarı):
  - **1. En kısa çit** · `cevre`: alan 44, en kısa → 4 × 11, çevre 30
  - **2. Gerekçe** · `secim` _(gerekçe)_
    - a) 44'ün çiftleri içinde kenarları birbirine en yakın olan 4 × 11'dir; çit 30 m olur. — ✔
    - b) Bütün çiftlerin alanı 44 m² olduğu için çitleri de eşittir; 4 × 11 yalnızca rastgele seçilmiştir. — ✘ `E_PERIMETER`
    - c) 4 + 11 = 15 en küçük toplam olduğu için çit 15 m'dir. — ✘ `E_PERIMETER`
- Çözüm: Çiftler: 1 × 44 → 90 m, 2 × 22 → 48 m, 4 × 11 → 30 m. En kısa: 4 × 11 → 30 m; kenarlar birbirine en yakın çift.
- `E_PERIMETER` → L10: Aynı alanlı dikdörtgenlerin çiti farklıdır: 1 × 44'te 90 m, 4 × 11'de 30 m. Çit dört kenarın toplamıdır, 2 × (4 + 11) = 30 m; yalnız iki kenarın toplamı olan 15 değildir.
- Yardım: none

### 059 · Transfer · Çevre Tezgâhı · okul bahçesi

- Beceri: Bahçe durumunda en kısa ve en uzun çevreyi bulup ortak gerekçeyi açıklama (bileşen c, d)
- Soru: Okulda 56 m²'lik dikdörtgen bir sebze bahçesi yapılacak; kenarlar tam metre olacak. Çevresine tel çekilecek ve tel az olduğu için en kısa çevre aranıyor. Başka bir sınıf ise kenar boyunca olabildiğince çok çiçek dikmek için en uzun çevreyi istiyor. İki çevreyi bul ve iki sonucu açıklayan gerekçeyi seç.
- Fabrikada: Bahçe planında kenarlar değiştikçe tel sayacı 1 × 56'da 114 m, 2 × 28'de 60 m, 4 × 14'te 36 m, 7 × 8'de 30 m gösterir; en kısa ve en uzun çevre farklı renklerde yanar.
- Adımlar: 56'nın bütün çarpan çiftlerini bul. → Her çiftin çevresini hesapla. → En kısa ve en uzun çevreyi seç. → İki sonucu açıklayan gerekçeyi seç.
- Etkileşim (cevap anahtarı):
  - **1. En kısa tel** · `cevre`: alan 56, en kısa → 7 × 8, çevre 30
  - **2. En uzun çevre** · `cevre`: alan 56, en uzun → 1 × 56, çevre 114
  - **3. Gerekçe** · `secim` _(gerekçe)_
    - a) Alanı büyük olan bahçenin teli de uzundur; 56 m²'lik bütün bahçelerin teli bu yüzden aynı olmalıdır. — ✘ `E_PERIMETER`
    - b) Alan aynı kalırken kenarlar birbirine yaklaştıkça çevre kısalır, birbirinden uzaklaştıkça uzar. — ✔
    - c) 7 × 8 ile 8 × 7 farklı bahçelerdir; tel uzunluğu kenarların hangi yönde durduğuna göre değişir. — ✘ `E_ROW_COL`
- Çözüm: En kısa: 7 × 8 → 30 m; en uzun: 1 × 56 → 114 m. Alan sabitken kenarlar yaklaştıkça çevre kısalır, uzaklaştıkça uzar.
- `E_PERIMETER` → L10: Alan aynı olsa da çevre değişir: 7 × 8'de tel 30 m, 1 × 56'da 114 m. Çevre 2 × (a + b) ile hesaplanır.
- `E_ROW_COL` → L1: 7 × 8 ile 8 × 7 aynı bahçenin döndürülmüş hâlidir; tel uzunluğu ikisinde de 30 m'dir.
- Yardım: none


## L11 · Sipariş Planlayıcı: Koşullu Siparişler

_tam seviye · bileşenler: d, e · hata kodları: E_CONSTRAINT, E_FACTOR_MULTIPLE, E_INVERSE, E_ONE_SELF, E_REMAINDER_

### 060 · Model (Usta Nehir gösterir) · Sipariş Planlayıcı · fabrika

- Beceri: 72 sandıklık siparişte koşulu (5–15) çarpan listesine uygulayarak uygun kutu boylarını bulma (bileşen d, e)
- Soru: Sipariş: 72 sandık eşit kutulara konacak; forklift yalnız en az 5, en çok 15 sandıklık kutuyu taşıyabiliyor. Usta Nehir önce 72'nin bütün çarpan çiftlerini yazıyor, sonra koşulu her çarpana uyguluyor. Sen de koşula uyan kutu boylarını seç; sonra 10'luk kutunun neden listede olmadığını seç.
- Fabrikada: Sipariş Planlayıcı'da 72 sandık bekler; Usta Nehir 5 ile 15 arasındaki kutu boylarını yeşil çerçeveye alır. 10'luk kutu denenince 7 kutu dolar, 2 sandık banttan düşer.
- Adımlar: Usta Nehir'in çarpan çiftlerini izle: 1 × 72, 2 × 36, 3 × 24, 4 × 18, 6 × 12, 8 × 9. → Koşulu (en az 5, en çok 15) her çarpana tek tek uygula. → Uygun kutu boylarını Sipariş Planlayıcı'da işaretle. → 10'luk kutuyu bantta dene ve sonucu açıkla.
- Etkileşim (cevap anahtarı):
  - **Koşula uyan kutu boyları** · `plan`: 72, koşul `5 <= x <= 15` → [6, 8, 9, 12]
  - **10'luk kutu neden yok?** · `secim` _(gerekçe)_
    - a) 72 = 10 × 7 + 2; 10'luk kutularla 7 kutu dolar, 2 sandık kutusuz kalır. Yani 10 çarpan değil — ✔
    - b) 10, 72'nin çarpanıdır; Usta Nehir onu yalnızca unutmuştur, listeye hemen eklenmeli — ✘ `E_REMAINDER`
    - c) 10 koşula uymaz; çünkü 5 ile 15 arasındaki sayılardan biri değildir, dışarıda kalır — ✘ `E_CONSTRAINT`
- Çözüm: Uygun kutu boyları: 6, 8, 9, 12. 72'nin çarpanları 1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72; bunlardan yalnız 6, 8, 9, 12 koşulu (5–15) sağlar. 10 koşulu sağlar ama 72 = 10 × 7 + 2 olduğundan çarpan değildir. Pratik yol: önce çarpan, sonra koşul.
- İpuçları: Kural: kutu boyu hem 72'nin çarpanı olmalı hem de siparişteki koşulu sağlamalı. / Yöntem: önce bütün çarpan çiftlerini yaz, sonra koşulu her sayıya sırayla uygula. / Çalışılmış adım: 6 × 12 = 72; 6 ve 12, 5 ile 15 arasında, ikisi de uygun. 18 çarpandır ama 15'ten büyük, elenir.
- `E_REMAINDER` → L2: Bantta 10'luk kutularla 7 kutu dolar, 2 sandık açıkta kalır. Kalan bırakan sayı çarpan değildir; koşula uyması onu çarpan yapmaz.
- `E_CONSTRAINT` → L11: 10 aslında 5 ile 15 arasındadır, yani koşulu sağlar. Onu eleyen koşul değil, 72'yi kalansız bölmemesidir.
- Yardım: full

### 061 · Rehberli · Sipariş Planlayıcı · fabrika

- Beceri: 60 sandıkta iki koşulu (çift ve en az 10) çarpanlara uygulama, kutu sayısını bölmeyle bulma (bileşen d, e)
- Soru: Sipariş: 60 sandık. Kutular iki sıralı rafa yerleşeceği için kutu boyu çift sayı olmalı ve kutu en az 10 sandık almalı. 1. adım: koşula uyan bütün kutu boylarını seç. 2. adım: 4'lük kutunun neden elendiğini seç. 3. adım: 12'lik kutu seçilirse kaç kutu gerekir?
- Fabrikada: Planlayıcı rafında 60'ın çarpanları dizilir; 'çift ve en az 10' süzgeci inince 2, 4, 6 sarı yanar ve geri çekilir. 12 seçilince forklift 5 kutu yükler.
- Adımlar: 60'ın çarpan çiftlerini yaz: 1 × 60, 2 × 30, 3 × 20, 4 × 15, 5 × 12, 6 × 10. → Her çarpana 'çift mi?' diye sor. → Çift olanlara 'en az 10 mu?' diye sor. → 12'lik kutu için kutu sayısını bölmeyle bul.
- Etkileşim (cevap anahtarı):
  - **Çift ve en az 10 olan kutu boyları** · `plan`: 60, koşul `x % 2 == 0 and x >= 10` → [10, 12, 20, 30, 60]
  - **4'lük kutu neden elendi?** · `secim`
    - a) 4, 60'ın çarpanı değil; 60 ÷ 4 işleminde kalan çıkar, sandık artar — ✘ `E_REMAINDER`
    - b) 4 çift ve 60'ın çarpanı ama 10'dan küçük — ✔
    - c) 4 elenmemeli; çift ve 60'ın çarpanı olduğu için ikinci koşula bakmaya gerek yok — ✘ `E_CONSTRAINT`
  - **12'lik kutuyla kaç kutu?** · `sayi`: cevap **5** (`60 // 12`) · tuzak: 48 `E_INVERSE`
- Çözüm: Uygun boylar: 10, 12, 20, 30, 60 (60'ın çift çarpanları 2, 4, 6, 10, 12, 20, 30, 60; 10'dan küçük olan 2, 4, 6 elenir). 4, 60'ın çarpanıdır ama ikinci koşulu sağlamaz. 12'lik kutuyla 60 ÷ 12 = 5 kutu gerekir.
- İpuçları: Kural: iki koşul varsa bir çarpan ikisini birden sağlamalı. / Yöntem: çarpanları yaz; önce çift olanları ayır, sonra bunlardan 10 ve üstünü bırak. / Çalışılmış adım: 6 çift ve 60'ın çarpanı ama 6 < 10, elenir. 10 çift ve 60 = 10 × 6, kalır. 60 ÷ 12 = 5.
- `E_REMAINDER` → L2: 60 = 4 × 15; 4'lük kutularla 15 kutu dolar, hiç sandık artmaz. 4 çarpandır; onu eleyen 'en az 10' koşuludur.
- `E_CONSTRAINT` → L11: Siparişte iki koşul var. 4 birincisini (çift) sağlıyor ama ikincisini (en az 10) sağlamıyor; koşullardan biri atlanınca yanlış kutu seçilir.
- `E_INVERSE` → L4: 60 − 12 = 48 kalan sandık sayısıdır, kutu sayısı değil. Kaç kutu dolduğunu bölme verir: 60 ÷ 12 = 5, çünkü 12 × 5 = 60.
- Yardım: full

### 062 · Azalan yardım · Sipariş Planlayıcı · fabrika

- Beceri: 48 sandıkta kalansız kutu boylarını bulup "4'ten büyük, 24'ten küçük" koşuluyla sayma (bileşen d, e)
- Soru: Sipariş: 48 sandık. Kutu boyu 4'ten büyük, 24'ten küçük olmalı. Önce Kalan Bandı'nda 5, 6, 7, 8'i dene ve kalansız olanları seç. Sonra koşula uyan kaç farklı kutu boyu olduğunu bul. En son, koşulun hangi çarpanı dışarıda bıraktığını seç.
- Fabrikada: Kalan Bandı 48 sandığı 5'lik kutulara böler: 9 kutu dolar, 3 sandık banttan düşer. 6'lık kutuda hiç sandık düşmez ve yeşil ışık yanar.
- Adımlar: Bantta 5, 6, 7, 8'lik kutuları dene; kalanı oku. → 48'in bütün çarpanlarını çift çift düşün. → '4'ten büyük' ve '24'ten küçük' sözlerinde 4 ve 24'ün dahil olmadığını unutma. → Uygun kutu boylarını say.
- Etkileşim (cevap anahtarı):
  - **Kalansız kutu boyları** · `kalan`: n = 48, denenen [5, 6, 7, 8] → kalansız [6, 8]
  - **Koşula uyan kutu boyu sayısı** · `plan`: 48, koşul `4 < x < 24` → 4
  - **Koşul hangi çarpanı dışarıda bıraktı?** · `secim`
    - a) Hiçbirini; 4 de uyar, çünkü '4'ten büyük' denince 4'ün kendisi de sayılır — ✘ `E_CONSTRAINT`
    - b) 16; 3 × 16 çiftinde 3 elendiği için eşi 16 da onunla birlikte elenir — ✘ `E_CONSTRAINT`
    - c) 24; 24 × 2 = 48 olduğu için çarpandır ama '24'ten küçük' değildir — ✔
- Çözüm: Kalansız: 6 ve 8 (48 = 5 × 9 + 3, 48 = 7 × 6 + 6). 48'in çarpanları 1, 2, 3, 4, 6, 8, 12, 16, 24, 48; 4'ten büyük ve 24'ten küçük olanlar 6, 8, 12, 16: 4 kutu boyu. 24 çarpandır ama 'küçük' koşulu onu dışarıda bırakır; 4 de 'büyük' koşuluyla elenir.
- İpuçları: Kural: '4'ten büyük' 4'ü, '24'ten küçük' 24'ü kapsamaz. / Yöntem: önce bütün çarpanları yaz, sonra her birini koşulun iki ucuyla karşılaştır. / Çalışılmış adım: 4 × 12 = 48. 4, '4'ten büyük' değil, elenir; 12 ise 4 ile 24 arasında, kalır.
- `E_REMAINDER` → L2: Bantta 5'lik ve 7'lik kutularda sandık düştü (48 = 5 × 9 + 3, 48 = 7 × 6 + 6). Sandık düşüren kutu boyu çarpan değildir.
- `E_CONSTRAINT` → L11: Koşulun her sözcüğü önemli: '4'ten büyük' 4'ü almaz. Bir çiftteki iki sayı ayrı ayrı denetlenir; 3 elenince 16 elenmez, 16 kendi başına 4 ile 24 arasındadır.
- Yardım: on_request

### 063 · Arıza Masası · Arıza Masası · fabrika

- Beceri: "6'dan büyük" koşulunu yanlış okuyan çözümü bulma (bileşen d, e)
- Soru: Sipariş: 24 sandık; kutu boyu 6'dan büyük olmalı. Pırıl 'Uygun 3 kutu boyu var.' diyor, Tork '4 kutu boyu var.' diyor. İkisinin çalışmasını incele: hangisi hatalı? Sonra hatanın nedenini seç.
- Fabrikada: Arıza Masası'nda iki çalışma kâğıdı yan yana yanar; Tork'un listesindeki 6'lık kutu koşul ışığının altına girince kırmızıya döner.
- Adımlar: İki çalışmadaki çarpan listelerini karşılaştır. → Koşulu ('6'dan büyük') her sayıya uygula. → Hatalı çözümü seç. → Hatanın nedenini seç.
- Etkileşim (cevap anahtarı):
  - **Hatalı çözümü bul** · `tanilama`: hatalı **Tork** `E_CONSTRAINT`
    - Pırıl: 24'ün çarpanları: 1, 2, 3, 4, 6, 8, 12, 24. 6'dan büyük olanlar: 8, 12, 24. Toplam 3 kutu boyu.
    - Tork: 24'ün çarpanları: 1, 2, 3, 4, 6, 8, 12, 24. Uygun olanlar: 6, 8, 12, 24. Toplam 4 kutu boyu.
  - **Tork'un hatası ne?** · `secim`
    - a) Tork '6'dan büyük' koşulunu '6 ya da daha büyük' diye okudu; 6 çarpandır ama 6'dan büyük değildir — ✔
    - b) Tork 6'yı yanlış aldı; 6, 24'ün çarpanı değildir, çünkü 24 ÷ 6 kalan bırakır — ✘ `E_REMAINDER`
    - c) Tork 1'i de saymalıydı; 1 her sayının çarpanı olduğu için her siparişte uygundur — ✘ `E_ONE_SELF`
- Çözüm: Hatalı: Tork. 24'ün çarpanlarından 6'dan büyük olanlar 8, 12, 24'tür; 3 kutu boyu. Tork 6'yı da saydı; 6, 24'ün çarpanıdır (24 = 6 × 4) ama '6'dan büyük' değildir. Koşul atlanmış (E_CONSTRAINT).
- İpuçları: Kural: '6'dan büyük' 6'yı içine almaz. / Yöntem: iki listede de çarpanlar doğru mu, sonra koşul doğru uygulanmış mı, ayrı ayrı bak. / Çalışılmış adım: 6 = 6; 6 > 6 yanlış. O hâlde 6 listeye girmemeli.
- `E_CONSTRAINT` → L11: Tork'un çarpanları doğru ama koşulu uygularken 6'yı da aldı. '6'dan büyük' 6'nın kendisini kapsamaz; doğru sayı 3'tür.
- `E_REMAINDER` → L2: 24 = 6 × 4, kalan yok; 6 gerçekten 24'ün çarpanıdır. Tork'un sorunu çarpan bulmakta değil, koşulu uygulamakta.
- `E_ONE_SELF` → L3: 1 her sayının çarpanıdır ama 1 > 6 değildir. Siparişte koşul varken 1 de koşula göre elenir.
- Yardım: on_request

### 064 · Bağımsız · Sipariş Planlayıcı · fabrika

- Beceri: 84 sandıkta 10–30 koşulunu uygulayıp gerekçelendirme (bileşen d, e)
- Soru: Sipariş: 84 sandık eşit kutulara konacak. Kutu boyu en az 10, en çok 30 sandık olmalı. Uygun bütün kutu boylarını seç; sonra 42'lik kutunun neden seçilmediğini gerekçesiyle belirt.
- Fabrikada: Planlayıcı 84'ün çarpan çiftlerini gökkuşağı yaylarıyla bağlar; 10–30 süzgeci inince yalnız dört kutu yeşil kalır, 42'lik kutu süzgecin üstünde takılır.
- Adımlar: 84'ün çarpan çiftlerini bul. → Koşulu her çarpana uygula. → Uygun kutu boylarını seç. → 42 için gerekçeyi seç.
- Etkileşim (cevap anahtarı):
  - **Uygun kutu boyları** · `plan`: 84, koşul `10 <= x <= 30` → [12, 14, 21, 28]
  - **42'lik kutu için gerekçe** · `secim` _(gerekçe)_
    - a) 42 = 84 ÷ 2 olduğundan 84'ün çarpanıdır ama 30'dan büyük — ✔
    - b) 42, 84'ün çarpanı değildir; 84 ÷ 42 işleminde kalan vardır, sandık artar — ✘ `E_REMAINDER`
    - c) 42, 84'ten küçük olduğu için 84'ün katıdır; katlar kutu boyu olarak kullanılamaz — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: Uygun boylar: 12, 14, 21, 28. 84'ün çarpanları 1, 2, 3, 4, 6, 7, 12, 14, 21, 28, 42, 84; 10–30 arasındakiler bu dördüdür. 42, 84'ün çarpanıdır (84 = 42 × 2) ama en çok 30 koşulunu bozar.
- `E_REMAINDER` → L2: 84 = 42 × 2, kalan 0; 42 çarpandır. Onu eleyen, kutu boyunun en çok 30 olması koşuludur.
- `E_FACTOR_MULTIPLE` → L2: 42, 84'ün katı değil çarpanıdır: 84, 42'nin katıdır. Kat sayıdan büyük ya da ona eşittir; 42 < 84 olduğu için kat olamaz.
- Yardım: none

### 065 · Transfer · Sipariş Planlayıcı · koro dizilişi

- Beceri: Koro dizilişinde iki koşulu (sıradaki kişi 6–20, en az 6 sıra) çarpanlara uygulama (bileşen d, e)
- Soru: Okul korosunda 90 öğrenci var ve eşit sıralara dizilecekler. Her sırada en az 6, en çok 20 öğrenci olmalı; sahnede de en az 6 sıra bulunmalı. Bir sıradaki öğrenci sayısı kaç olabilir? Hepsini seç; sonra 18'in neden olmadığını gerekçesiyle belirt.
- Fabrikada: Sahne çiziminde 18'li sıralar denenir: 5 sıra oluşur, sahne kenarındaki 'en az 6 sıra' tabelası kırmızı yanar; 15'li sıralarda 6 sıra tam dolar.
- Adımlar: 90'ın çarpanlarını çift çift bul. → Birinci koşulu (6–20) uygula. → Kalan her sayı için sıra sayısını (90 ÷ sayı) hesapla ve ikinci koşulu uygula. → 18 için gerekçeyi seç.
- Etkileşim (cevap anahtarı):
  - **Bir sıradaki öğrenci sayısı** · `plan`: 90, koşul `6 <= x <= 20 and 90 // x >= 6` → [6, 9, 10, 15]
  - **18 neden olmaz?** · `secim` _(gerekçe)_
    - a) 90 ÷ 18 = 5 sıra eder; ikinci koşul en az 6 sıra ister — ✔
    - b) 18, 90'ın çarpanı değildir; çünkü 90'ı 18'e bölünce kalan çıkar — ✘ `E_REMAINDER`
    - c) 18 olur; 6 ile 20 arasında olduğu için koşullardan birini sağlaması yeterlidir — ✘ `E_CONSTRAINT`
- Çözüm: Olası sayılar: 6, 9, 10, 15. 90'ın çarpanlarından 6–20 arasında olanlar 6, 9, 10, 15, 18; sıra sayıları 15, 10, 9, 6, 5. 18'li sıralarda yalnız 5 sıra olur, ikinci koşul bozulur. 18 çarpandır (90 = 18 × 5) ama iki koşulu birden sağlamaz.
- `E_REMAINDER` → L2: 90 = 18 × 5, kalan 0; 18 çarpandır. Sorun kalanda değil, 5 sıranın 'en az 6 sıra' koşulunu sağlamamasında.
- `E_CONSTRAINT` → L11: Sorudaki iki koşulun ikisi de sağlanmalı. 18 birincisini sağlıyor ama yalnız 5 sıra oluşturuyor; ikinci koşul atlanmış.
- Yardım: none


## L12 · Tek Kalan Raf: Kaç Çarpan Var?

_tam seviye · bileşenler: a, b, c, e · hata kodları: E_DOUBLE_ROOT, E_ODD_COUNT, E_ONE_EXAMPLE, E_SOMETIMES, E_STOP_EARLY_

### 066 · Model (Usta Nehir gösterir) · Tek Kalan Raf · fabrika

- Beceri: Çarpanları eş eş bağlayarak 36'nın çarpan sayısını bulma; a × a çiftinde sayıyı bir kez sayma (bileşen b, c, e)
- Soru: Usta Nehir 36'nın çarpanlarını sayıyor: 'Her çarpanı eşiyle bağlarım: 1 ile 36, 2 ile 18, 3 ile 12, 4 ile 9. 6'nın eşi yine 6; onu bir kez sayarım.' 36'nın kaç çarpanı var? Sonra ortadaki rafta tek başına kalan sandığın neden tek kaldığını seç.
- Fabrikada: Tek Kalan Raf'ta 36'nın çarpanları yaylarla bağlanır; 1–36, 2–18, 3–12, 4–9 raflara çift olarak oturur, 6 tek başına ortadaki rafta kalır.
- Adımlar: Usta Nehir'in bağladığı dört çifti izle. → 6 × 6 çiftinde 6'yı yalnız bir kez say. → Toplam çarpan sayısını gir. → Tek kalan rafın nedenini seç.
- Etkileşim (cevap anahtarı):
  - **36'nın çarpan sayısı** · `sayim`: 36 → 9 çarpan
  - **Neden bir sandık tek kaldı?** · `secim`
    - a) Çünkü 18, 36'nın yarısıdır; yarı olan çarpanın eşi bulunmaz, o yüzden 18 tek kalır — ✘ `E_ODD_COUNT`
    - b) Çünkü 6 × 6 = 36; 6'nın eşi kendisi, ayrı bir eşi yok — ✔
    - c) Hiçbir sandık tek kalmaz; her çarpanın farklı bir eşi vardır, 36'nın 10 çarpanı olur — ✘ `E_DOUBLE_ROOT`
- Çözüm: 36'nın 9 çarpanı var: 1, 2, 3, 4, 6, 9, 12, 18, 36. Dört çift 8 çarpan verir; 6 × 6 çiftinde 6 bir kez sayılır: 8 + 1 = 9. Çarpan sayısının tek çıkması, bir çarpanın kendisiyle eşleşmesinden gelir.
- İpuçları: Kural: her çarpan çifti iki çarpan verir; ama a × a çiftinde a bir kez sayılır. / Yöntem: 1'den başlayarak çiftleri bul, çift sayısını 2 ile çarp, a × a varsa 1 çıkar. / Çalışılmış adım: 1–36, 2–18, 3–12, 4–9 → 8 çarpan; 6–6 → 1 çarpan; toplam 9.
- `E_ODD_COUNT` → L12: 18'in eşi 2'dir (2 × 18 = 36); 18 eşsiz değildir. Eşi kendisi olan sayı 6'dır, çünkü 6 × 6 = 36.
- `E_DOUBLE_ROOT` → L3: 6 × 6 çiftinde 6 iki ayrı çarpan değildir; aynı sayıdır. 6'yı iki kez sayınca 10 çıkar, doğrusu 9'dur.
- Yardım: full

### 067 · Rehberli · Tek Kalan Raf · fabrika

- Beceri: 24'ün çarpan çiftlerini sayıp çarpan sayısına geçme; a × a çifti olmayınca sayının çift çıktığını görme (bileşen b, c)
- Soru: 24'ün çarpan sayısını adım adım bulalım. 1. adım: 24'ün kaç çarpan çifti var? 2. adım: 24'ün çarpan sayısını gir. 3. adım: 24 için orta rafın neden boş kaldığını seç.
- Fabrikada: Raf yaylarıyla 24'ün dört çifti bağlanır: 1–24, 2–12, 3–8, 4–6. 5'lik kutu 24'te 4 sandık düşürür, orta raf boş kalır ve sayaç 8'de durur.
- Adımlar: 1'den başlayarak çiftleri bul: 1 × 24, 2 × 12, 3 × 8, 4 × 6. → 5 × 5 = 25 > 24 olduğu için aramayı durdur. → Her çift 2 çarpan verir: çift sayısını 2 ile çarp. → Orta rafın boş kalmasının nedenini seç.
- Etkileşim (cevap anahtarı):
  - **Çarpan çifti sayısı** · `sayi`: cevap **4** (`len([x for x in divisors(24) if x * x < 24])`) · tuzak: 3 `E_STOP_EARLY`
  - **24'ün çarpan sayısı** · `sayim`: 24 → 8 çarpan
  - **Orta raf neden boş?** · `secim`
    - a) Orta raf dolar: 24'te bir çarpan kendisiyle eşleşir, bu yüzden 24'ün çarpan sayısı tektir — ✘ `E_ODD_COUNT`
    - b) 24 hiçbir sayının kendisiyle çarpımı değil; her çarpanın ayrı bir eşi var — ✔
    - c) 24 çift sayı olduğu için orta raf boştur; tek sayılarda orta raf hep dolu olur — ✘ `E_ODD_COUNT`
- Çözüm: 24'ün 4 çarpan çifti var (1 × 24, 2 × 12, 3 × 8, 4 × 6), yani 8 çarpanı var. 4 × 4 = 16 ve 5 × 5 = 25 olduğu için 24 hiçbir sayının kendisiyle çarpımı değildir; orta raf boş kalır, çarpan sayısı çifttir. 15 ve 21 gibi tek sayılarda da orta raf boştur.
- İpuçları: Kural: çarpan sayısı = 2 × (çift sayısı), a × a çifti yoksa. / Yöntem: küçük sayıyı 1'den başlat; kendisiyle çarpımı 24'ü geçince dur. / Çalışılmış adım: 4 × 6 = 24 bulundu; 5 kalan bırakır; 5 × 5 = 25 > 24, dur. 4 çift → 8 çarpan.
- `E_STOP_EARLY` → L3: 3 × 8'den sonra durunca 4 × 6 çifti kaçar. Küçük sayının kendisiyle çarpımı 24'ü geçene kadar (5 × 5 = 25) aramaya devam et.
- `E_ODD_COUNT` → L12: Orta rafa ancak a × a çifti iner. 24 için 4 × 4 = 16, 5 × 5 = 25; böyle bir çift yok, bu yüzden 24'ün çarpan sayısı çifttir (8). Tek sayı olmak da orta rafı doldurmaz: 15'in 4 çarpanı var.
- Yardım: full

### 068 · Azalan yardım · Tek Kalan Raf · fabrika

- Beceri: Çarpan sayısını tek/çift diye sınıflama ve "tek ise a × a" varsayımını destekleyen örneklerle sınama (bileşen a, b, c)
- Soru: Çarpan sayısı tek mi, çift mi? 12, 16, 9, 21, 25, 10 sayılarını raflara ayır. Sonra varsayımı sına: 'Çarpan sayısı tek olan her sayı bir sayının kendisiyle çarpımıdır (a × a).' 4, 6, 36, 15, 81 arasından bu varsayımı destekleyen sayıları seç ve varsayımın neden doğru olduğunu seç.
- Fabrikada: Tek Kalan Raf'ta sandık yığınları eş eş eşleşir; 9, 16 ve 25'te ortadaki raf ışığı yanar, 10, 12 ve 21'de ışık sönük kalır.
- Adımlar: Her sayının çarpanlarını eş eş bağla. → Ortada eşsiz kalan çarpan var mı, bak. → Sayıları raflara ayır. → Varsayımı örneklerle sına ve gerekçeyi seç.
- Etkileşim (cevap anahtarı):
  - **Çarpan sayısı tek mi çift mi?** · `siniflama`: 12 → Çarpan sayısı çift; 16 → Çarpan sayısı tek; 9 → Çarpan sayısı tek; 21 → Çarpan sayısı çift; 25 → Çarpan sayısı tek; 10 → Çarpan sayısı çift
  - **Varsayımı sına** · `varsayim`: “Çarpan sayısı tek olan her sayı bir sayının kendisiyle çarpımıdır (a × a).” → **her zaman** · destek [4, 6, 36, 15, 81] → [4, 36, 81]
  - **Varsayım neden doğru?** · `secim`
    - a) Her zaman doğru: çarpanlar eş eş gelir, tek kalan ancak eşi kendisi olan çarpandır — ✔
    - b) Bazen doğru: 9 ile 25 uydu ama 21'in çarpan sayısı da tektir — ✘ `E_ODD_COUNT`
    - c) Her zaman doğru, çünkü 9, 16 ve 25'te tuttu; üç örnek tutunca başka gerekçe gerekmez — ✘ `E_ONE_EXAMPLE`
- Çözüm: Tek: 16 (5), 9 (3), 25 (3). Çift: 12 (6), 21 (4), 10 (4). Destekleyenler: 4 = 2 × 2, 36 = 6 × 6, 81 = 9 × 9 (çarpan sayıları 3, 9, 5). Gerekçe: çarpanlar eş eş eşlenir; eşsiz kalan ancak a × a'daki a olabilir. Örnekler destek verir, kanıt eşleme gerekçesidir.
- İpuçları: Kural: çarpan sayısı tekse bir çarpan eşsiz kalmıştır. / Yöntem: 21'i dene: 1–21, 3–7; eşsiz çarpan yok, 4 çarpan. / Çalışılmış adım: 16: 1–16, 2–8, 4–4 → 4 bir kez sayılır, 5 çarpan (tek); 16 = 4 × 4.
- `E_ODD_COUNT` → L12: 21'in çarpanları 1, 3, 7, 21: iki çift, 4 çarpan; sayı çifttir. 21'in tek sayı olması çarpan sayısını tek yapmaz.
- `E_ONE_EXAMPLE` → L6: Üç örnek varsayımı destekler ama 100 sayının hepsini göstermez. Kanıt, eşleme gerekçesidir: çarpanlar eş eş gelir, eşsiz kalan yalnız a × a'daki a olabilir.
- Yardım: on_request

### 069 · Arıza Masası · Arıza Masası · fabrika

- Beceri: 16'nın çarpanlarında 4 × 4 çiftinde 4'ü iki kez yazan çözümü bulma ve doğru sayma (bileşen b, c)
- Soru: 16'nın çarpanlarını Pırıl ve Tork yazdı. Pırıl: 1, 2, 4, 4, 8, 16 (6 çarpan). Tork: 1, 2, 4, 8, 16 (5 çarpan). Hangisi hatalı, hatası ne? Sonra 16'nın çarpan sayısını gir.
- Fabrikada: Arıza Masası'nda 16 sandık 4 × 4 kare palete dizilir; Pırıl'ın listesinde 4 iki kez parlar, Tork'un listesi raflara tam oturur.
- Adımlar: İki listeyi çarpan çiftleriyle karşılaştır. → Bir sayının iki kez yazılıp yazılmadığına bak. → Hatalı çözümü ve hata türünü seç. → Doğru çarpan sayısını gir.
- Etkileşim (cevap anahtarı):
  - **Hatalı çözümü bul** · `tanilama`: hatalı **Pırıl** `E_DOUBLE_ROOT`
    - Pırıl: 1 × 16, 2 × 8, 4 × 4 → 1, 16, 2, 8, 4, 4. Toplam 6 çarpan.
    - Tork: 1 × 16, 2 × 8, 4 × 4. 4 × 4'te 4 bir kez yazılır. Toplam 5 çarpan.
  - **16'nın çarpan sayısı** · `sayim`: 16 → 5 çarpan
- Çözüm: Hatalı: Pırıl. 4 × 4 çiftinde 4 tek bir çarpandır; iki kez yazılmaz. 16'nın çarpanları 1, 2, 4, 8, 16: 5 çarpan (tek), çünkü 16 = 4 × 4.
- İpuçları: Kural: bir listede aynı sayı iki kez yer almaz. / Yöntem: her çifti yaz; iki sayısı aynı olan çifti bul. / Çalışılmış adım: 2 × 8 iki çarpan verir (2 ve 8); 4 × 4 yalnız bir çarpan verir (4).
- `E_DOUBLE_ROOT` → L3: Pırıl 4 × 4 çiftindeki 4'ü iki kez yazdı. 4 aynı sayıdır, bir kez sayılır; 16'nın 6 değil 5 çarpanı vardır.
- `E_ODD_COUNT` → L12: 16'nın çarpanları 1, 2, 4, 8, 16'dır. 4 × 4'teki 4'ü iki kez saymak ya da 'çarpan sayısı hep çifttir' demek yanlış sonuç verir; doğrusu 5.
- Yardım: on_request

### 070 · Bağımsız · Tek Kalan Raf · fabrika

- Beceri: 100'ün çarpan sayısını bulma ve tek çıkmasını 10 × 10 çiftiyle gerekçelendirme (bileşen b, e)
- Soru: Sipariş: 100 sandık. 100'ün kaç çarpanı var (kaç farklı kutu boyuyla kalansız paketlenebilir)? Bulduğun sayının tek mi çift mi olduğunu gerekçesiyle seç.
- Fabrikada: Tek Kalan Raf'ta 100'ün çiftleri yaylarla bağlanır; 10 × 10 çifti ortadaki rafa tek sandık olarak iner, sayaç tek sayıda durur.
- Adımlar: 100'ün çarpan çiftlerini bul. → a × a çifti var mı, bak. → Çarpan sayısını gir. → Gerekçeyi seç.
- Etkileşim (cevap anahtarı):
  - **100'ün çarpan sayısı** · `sayim`: 100 → 9 çarpan
  - **Çarpan sayısı tek mi çift mi?** · `secim` _(gerekçe)_
    - a) Tek; çünkü 100 çift sayıdır ve çift sayıların çarpan sayısı hep tektir — ✘ `E_SOMETIMES`
    - b) Çift; 1 × 100, 2 × 50, 4 × 25, 5 × 20, 10 × 10 beş çift eder, 5 × 2 = 10 çarpan — ✘ `E_ODD_COUNT`
    - c) Tek; 10 × 10 çiftinde 10 bir kez sayılır, diğer dört çift 8 çarpan verir: 8 + 1 = 9 — ✔
- Çözüm: 100'ün 9 çarpanı var: 1, 2, 4, 5, 10, 20, 25, 50, 100. Dört çift (1–100, 2–50, 4–25, 5–20) 8 çarpan verir; 10 × 10'da 10 bir kez sayılır: 9, tek. Çift sayı olmak tek yapmaz (12'nin 6 çarpanı var).
- `E_SOMETIMES` → L6: Çift sayıların çarpan sayısı her zaman tek değildir: 12'nin 6 çarpanı var. 100'ünki tek, çünkü 100 = 10 × 10.
- `E_ODD_COUNT` → L12: 10 × 10 çiftinde 10 iki ayrı çarpan değildir. 4 çift × 2 = 8, artı 10: 9 çarpan.
- Yardım: none

### 071 · Transfer · Tek Kalan Raf · sergi

- Beceri: Sergide 120 fotoğrafın dikdörtgen düzenlerini çarpan sayısıyla bulma ve çift çıkmasını açıklama (bileşen a, b, e)
- Soru: Bir sergide 120 fotoğraf, her sırada eşit sayıda olacak biçimde dikdörtgen düzende asılacak. Bir sıradaki fotoğraf sayısı kaç farklı değer alabilir? Sonra bu sayının neden çift çıktığını çarpanları eşleyerek kendi cümlelerinle açıkla. Yazın yalnız bu cihazda kalır.
- Fabrikada: Sergi duvarında 120 çerçeve eş eş yerleşir; hiçbir çerçeve kendi eşiyle üst üste binmez, sayaç 16'da durur.
- Adımlar: 120'nin çarpan çiftlerini bul. → Çarpan sayısını gir. → 120'nin bir sayının kendisiyle çarpımı olup olmadığını denetle. → Açıklamanı yaz.
- Etkileşim (cevap anahtarı):
  - **Bir sıradaki fotoğraf sayısı kaç farklı değer alır?** · `sayim`: 120 → 16 çarpan
  - **Neden çift?** · `yazma` _(gerekçe)_: 120'nin çarpan sayısının neden çift olduğunu, çarpanları eşleyerek açıkla. _(örnek: 120'nin çarpanları 1–120, 2–60, 3–40, 4–30, 5–24, 6–20, 8–15, 10–12 diye eş eş gider. 10 × 10 = 100, 11 × 11 = 121; 120 bir sayının kendisiyle çarpımı değil, eşsiz çarpan kalmaz. 8 çift × 2 = 16, çift.)_
- Çözüm: 16 değer: 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 40, 60, 120. Sekiz çift (1–120 … 10–12) var; 10 × 10 = 100 ve 11 × 11 = 121 olduğundan 120 = a × a değildir, eşsiz çarpan yoktur; 8 × 2 = 16 çifttir.
- Rubrik: Çarpanları eş eş eşlediğini en az iki çift örnekle gösterir. · 120'nin bir sayının kendisiyle çarpımı olmadığını gerekçelendirir (10 × 10 = 100, 11 × 11 = 121). · Çift sayısı ile çarpan sayısı arasındaki ilişkiyi kurar (8 çift → 16 çarpan). · Sonucu açık bir cümleyle söyler.
- `E_ODD_COUNT` → L12: 120'de eşi kendisi olan çarpan yok (10 × 10 = 100, 11 × 11 = 121). Sekiz çiftin her biri 2 çarpan verir: 16.
- Yardım: none


## L13 · Yöntem Masası: Bu Doğrulama Başka Yerde İşe Yarar mı?

_tam seviye · bileşenler: c, f · hata kodları: E_COUNTEREX, E_DOUBLE_ROOT, E_METHOD_SCOPE, E_ONE_EXAMPLE, E_REMAINDER, E_ROW_COL_

### 072 · Model (Usta Nehir gösterir) · Yöntem Masası · fabrika

- Beceri: Alan modeli (palet) yönteminin hangi önermeyi doğrulamaya uyduğunu değerlendirme (bileşen c, f)
- Soru: Usta Nehir 39 sandığı 3 satıra dizdi ve paletin tam dolduğunu gösterdi: '3 × 13 = 39, demek ki 3 ve 13 çarpan.' Sonra soruyor: 'Bu palet yöntemi başka hangi önermeyi doğrulamaya yarar?' Önce paleti kur, sonra yöntemin uyduğu önermeyi seç.
- Fabrikada: Usta Nehir 3 satır seçer; pres 13 sütun doldurur, boş göz kalmaz. Yöntem Masası'nda 'alan modeli' kartı yanar ve önerme kartlarına doğru kayar.
- Adımlar: 3 satırı seç; presin kaç sütun doldurduğunu izle. → Usta Nehir'i dinle: tam dolu dikdörtgen, bir çarpan çiftidir. → Önerme kartlarını oku; palet her birinde neyi gösterebilir, düşün. → Yöntemin uyduğu önermeyi seç.
- Etkileşim (cevap anahtarı):
  - **39 sandık, 3 satır** · `palet`: n = 39, mod rows → [[3, 13]]
  - **Palet yöntemi hangi önermeye uyar?** · `secim`
    - a) 'a × b = n ise a ve b, n'nin çarpanıdır.' Her a × b paleti tam dolu dikdörtgen olur — ✔
    - b) 'Her sayının çarpan sayısı çifttir.' Bir palet iki çarpan gösterdiği için bunu da kanıtlar — ✘ `E_METHOD_SCOPE`
    - c) 'Büyük sayının çarpanı daha çoktur.' 39'un paletini 36'nınkiyle karşılaştırmak bunu her sayı için gösterir — ✘ `E_METHOD_SCOPE`
- Çözüm: 3 × 13 = 39 paleti tam dolar. Alan modeli 'a × b = n ise a ve b çarpandır' önermesine uyar: a satır, b sütunluk her palet n sandıkla tam dolar. Çarpan sayısının çift olduğunu göstermez (36'nın 9 çarpanı var); iki sayıyı karşılaştırmak da 'her sayı' için kanıt olmaz (39'un 4, 36'nın 9 çarpanı var).
- İpuçları: Kural: bir yöntem, gösterdiği ilişki önermedeki ilişkiyle aynıysa o önermeye uyar. / Yöntem: önce paletin ne gösterdiğini söyle (tam dolu dikdörtgen = çarpan çifti), sonra önermenin ne istediğine bak. / Çalışılmış adım: 'a × b = n' bir dikdörtgendir, palet bunu doğrudan gösterir. 'Çarpan sayısı' ise bütün çiftleri saymayı ister; tek palet yetmez.
- `E_REMAINDER` → L2: 39 = 3 × 13; 3 satırla pres 13 sütun doldurur, boş göz kalmaz. Kalan yoksa satır sayısı çarpandır.
- `E_METHOD_SCOPE` → L13: Bir palet yalnız bir çarpan çiftini gösterir. Çarpan sayısı hakkında ya da bütün sayıları karşılaştıran bir önerme için tek palet yetmez; 36'nın 9 çarpanı var ve 39'dan çok.
- Yardım: full

### 073 · Rehberli · Yöntem Masası · fabrika

- Beceri: Tek karşı örnek yönteminin yalnız çürütmeye yaradığını, kanıtlamaya yaramadığını değerlendirme (bileşen c, f)
- Soru: Varsayım: 'Her sayının çarpan sayısı çifttir.' 1. adım: 10, 9, 14, 16, 15 arasından karşı örnekleri seç. 2. adım: Tek bir karşı örnek bu varsayımı çürütmeye yetti. Aynı 'tek karşı örnek' yöntemi, 'Bir sayının en büyük çarpanı kendisidir.' önermesini kanıtlamaya yarar mı?
- Fabrikada: Karşı Örnek Tezgâhı'nda 9 sandık 3 × 3 dizilir; 'çarpan sayısı çift' kartı kırmızı damga yer. Yöntem Masası'nda 'tek karşı örnek' kartı açılır.
- Adımlar: Her sayının çarpanlarını eş eş say. → Çarpan sayısı tek olanları karşı örnek olarak seç. → Yöntemin ne işe yaradığını düşün: çürütmek mi, kanıtlamak mı? → Kararını seç.
- Etkileşim (cevap anahtarı):
  - **Karşı örnekleri seç** · `varsayim`: “Her sayının çarpan sayısı çifttir.” → **bazen** · karşı örnek [10, 9, 14, 16, 15] → [9, 16]
  - **Yöntem başka önermeye uyar mı?** · `secim`
    - a) Hayır; karşı örnek yalnız çürütür. Bu önerme hep doğru, genel gerekçe ister — ✔
    - b) Evet; birkaç sayı dener, karşı örnek bulamazsak önerme bütün sayılar için kanıtlanmış olur — ✘ `E_METHOD_SCOPE`
    - c) Evet; 9 burada da karşı örnek olur, çünkü 9'un en büyük çarpanı 9 değil 3'tür ve önerme çürür — ✘ `E_COUNTEREX`
- Çözüm: Karşı örnekler: 9 (3 çarpan) ve 16 (5 çarpan); 10, 14, 15'in 4'er çarpanı var. Tek karşı örnek bir 'her zaman' iddiasını çürütür ama hiçbir önermeyi kanıtlamaz. 'En büyük çarpan kendisidir' her zaman doğrudur (9'un en büyük çarpanı 9); gerekçe: çarpan sayıdan büyük olamaz ve sayı kendisinin çarpanıdır.
- İpuçları: Kural: bir karşı örnek 'her zaman' iddiasını çürütür; karşı örnek bulamamak kanıt değildir. / Yöntem: yeni önermede karşı örnek var mı, bak; yoksa genel bir gerekçe ara. / Çalışılmış adım: 9'un çarpanları 1, 3, 9; en büyüğü 9. Önerme 9'da da tutuyor; yani 9 burada karşı örnek değil.
- `E_METHOD_SCOPE` → L13: Karşı örnek bulamamak, bütün sayılara bakılmadan kanıt sayılmaz. Bu yöntem yalnız çürütmeye yarar; kanıt için genel bir gerekçe gerekir.
- `E_COUNTEREX` → L7: 9'un çarpanları 1, 3, 9; en büyüğü 9'un kendisi. Önerme 9'da tutuyor, yani 9 onu destekler, çürütmez.
- Yardım: full

### 074 · Azalan yardım · Yöntem Masası · fabrika

- Beceri: Kalan bandının tek sayıyı sınamaya yaradığını, genel önermeyi tek başına kanıtlamadığını değerlendirme (bileşen c, f)
- Soru: Kalan Bandı ile 74'ü 2, 3, 4, 37'lik kutulara böl ve çarpanları seç. Sonra karar ver: Kalan bandı, 'Her çift sayının çarpanları arasında 2 vardır.' önermesini doğrulamak için tek başına yeter mi?
- Fabrikada: Kalan Bandı 74 sandığı 3'lük kutulara böler: 24 kutu dolar, 2 sandık banttan düşer. 37'lik kutuda bant boş kalır ve yeşil ışık yanar.
- Adımlar: Bantta her kutu boyunu dene; kalanı oku. → Kalansız olanları seç. → Bantın tek seferde kaç sayıyı sınadığını düşün. → Kararını seç.
- Etkileşim (cevap anahtarı):
  - **74 için kalansız kutu boyları** · `kalan`: n = 74, denenen [2, 3, 4, 37] → kalansız [2, 37]
  - **Kalan bandı bu önerme için yeter mi?** · `secim`
    - a) Yeter; 74'te 2 kalansız çıktı, 2 ile bölünen bir çift sayı bulunca bütün çift sayılar için de gösterilmiş olur — ✘ `E_ONE_EXAMPLE`
    - b) Tek başına yetmez; bant sayıları tek tek dener. Çift sayı 2 × (bir sayı) diye yazılır — ✔
    - c) Yetmez; kalan bandı yalnız tek sayılarda çalışır, çift sayılarda kalan hep 0 çıkar — ✘ `E_METHOD_SCOPE`
- Çözüm: Kalansız: 2 ve 37 (74 = 3 × 24 + 2, 74 = 4 × 18 + 2). Kalan bandı bir sayıyı bir kutu boyuyla sınar; bütün çift sayılar için tek başına yetmez. Genel gerekçe: çift sayı tanım gereği 2 × (bir doğal sayı) biçimindedir, bu yüzden 2 her çift sayının çarpanıdır. Bant çift sayılarda da kalan gösterir (74'te 4'lük kutuda 2 kalır).
- İpuçları: Kural: bir sayıda yapılan sınama yalnız o sayı için bilgi verir. / Yöntem: önermede 'her' sözcüğü varsa, tek tek denemek yerine bütün sayılara uyan bir neden ara. / Çalışılmış adım: 74 = 2 × 37, 58 = 2 × 29; her çift sayı 2 × (bir sayı) diye yazılır. Neden budur, bant yalnız örnek verir.
- `E_REMAINDER` → L2: Bantta 3'lük ve 4'lük kutularda 2 sandık düştü. Sandık düşüren kutu boyu 74'ün çarpanı değildir.
- `E_ONE_EXAMPLE` → L6: 74 tek bir örnektir. Bir örnekte tutması, bütün çift sayılar için gösterildiği anlamına gelmez; genel gerekçe gerekir.
- `E_METHOD_SCOPE` → L13: Bant çift sayılarda da çalışır: 74'ü 4'lük kutulara bölünce 2 sandık kalır. Sorun bantın çalışması değil, tek seferde yalnız bir sayıyı sınaması.
- Yardım: on_request

### 075 · Arıza Masası · Arıza Masası · fabrika

- Beceri: Çift eşleme yöntemini a × a sayısına uyarlamadan taşıyan çözümü bulma (bileşen c, f)
- Soru: Pırıl ile Tork 48'in çarpanlarını 'her çarpanın ayrı bir eşi var, çift sayısını 2 ile çarp' yöntemiyle saymıştı (5 çift → 10 çarpan). Şimdi aynı yöntemi 36'ya uyguladılar. Pırıl: 9 çarpan. Tork: 10 çarpan. Hangisi hatalı? Sonra yöntemin 36'ya nasıl uyarlanacağını seç.
- Fabrikada: Arıza Masası'nda 36'nın çarpan yayları çizilir; 6 × 6 yayı kendi üstüne kıvrılır, Tork'un sayacı 10'da, Pırıl'ın sayacı 9'da durur.
- Adımlar: İki çalışmayı oku. → 36'nın çiftlerinde iki sayısı aynı olan çifti bul. → Hatalı çözümü seç. → Yöntemin uyarlamasını seç.
- Etkileşim (cevap anahtarı):
  - **Hatalı çözümü bul** · `tanilama`: hatalı **Tork** `E_METHOD_SCOPE`
    - Pırıl: 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6 → 5 çift. 6 × 6'da 6 bir kez sayılır: 4 × 2 + 1 = 9.
    - Tork: 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6 → 5 çift. 48'deki gibi 5 × 2 = 10.
  - **Yöntem 36'ya nasıl uyar?** · `secim`
    - a) Yöntem 36'ya hiç uymaz; 36 için çarpanları tek tek bölerek baştan bulmak gerekir — ✘ `E_METHOD_SCOPE`
    - b) Yöntem uyar ama değişir: a × a çiftinde aynı sayı bir kez sayılır; 4 çift × 2 + 1 = 9 çarpan — ✔
    - c) Yöntem aynen uyar; 6 iki kez yazılınca 10 çarpan çıkar, Pırıl 6'yı unutmuştur — ✘ `E_DOUBLE_ROOT`
- Çözüm: Hatalı: Tork. Çift eşleme yöntemi 36'ya uyar ama bir uyarlama ister: 6 × 6 çiftinde iki ayrı çarpan yoktur. 4 çift × 2 + 1 = 9. Tork, 48'de doğru olan '× 2' adımını 36'ya olduğu gibi taşıdı.
- İpuçları: Kural: bir yöntem yeni sayıya taşınırken adımlarının orada da doğru olup olmadığı denetlenir. / Yöntem: 48'in çiftlerinde aynı sayı iki kez var mı? 36'nınkinde var mı? Karşılaştır. / Çalışılmış adım: 48'de 6 × 8 farklı sayılar; 36'da 6 × 6 aynı sayı. '× 2' adımı 36'da 1 fazla sayar.
- `E_METHOD_SCOPE` → L13: Yöntem 36'da da işe yarar; yalnız 6 × 6 çifti tek çarpan verir. Yöntemi atmak da, olduğu gibi taşımak da yanlıştır; uyarlamak gerekir.
- `E_DOUBLE_ROOT` → L3: 6 × 6'daki 6 tek bir sayıdır; iki kez yazılırsa 10 çıkar. 36'nın çarpanları 1, 2, 3, 4, 6, 9, 12, 18, 36: 9 tane.
- Yardım: on_request

### 076 · Bağımsız · Yöntem Masası · fabrika

- Beceri: 77'nin bütün palet düzenlerini kurma ve tek paletin "başka çarpan yok" demeye yetmediğini gerekçelendirme (bileşen c, f)
- Soru: 77 sandığın bütün palet düzenlerini (çarpan çiftlerini) kur. Bir çırak diyor: '7 × 11 paleti tam doldu; bu yöntemle 77'nin başka çarpanı olmadığını da göstermiş oldum.' Bu görüş doğru mu? Gerekçeni seç.
- Fabrikada: Palet Presi 77 sandığı 7 satıra dizer, 11 sütun dolar. Yöntem Masası'nda 'başka çarpan yok' kartı gri kalır, 2'den 8'e satır düğmeleri yanıp söner.
- Adımlar: 77'nin çarpan çiftlerini bul. → Bütün paletleri kur. → Tek paletin neyi gösterdiğini düşün. → Gerekçeyi seç.
- Etkileşim (cevap anahtarı):
  - **77'nin bütün paletleri** · `palet`: n = 77, mod all → [[1, 77], [7, 11]]
  - **Çırağın görüşü doğru mu?** · `secim` _(gerekçe)_
    - a) Yanlış; bir palet yalnız iki çarpanı gösterir. 'Başka yok' için 8'e kadar her satır denenmeli — ✔
    - b) Doğru; tam dolan bir palet bulunca sayının bütün çarpanları ortaya çıkmış olur — ✘ `E_METHOD_SCOPE`
    - c) Yanlış; 11 × 7 paleti ayrı bir düzen olduğu için 77'nin en az üç farklı çarpan çifti vardır, bu da yeni çarpan demektir — ✘ `E_ROW_COL`
- Çözüm: Paletler: 1 × 77 ve 7 × 11. Tek bir palet yalnız o iki çarpanı gösterir; 'başka çarpan yok' demek için 1'den 8'e kadar her satır denenmeli (8 × 8 = 64 ≤ 77, 9 × 9 = 81 > 77). 2, 3, 4, 5, 6, 8 kalan bırakır; 11 × 7 aynı çiftin döndürülmüşüdür.
- `E_REMAINDER` → L2: Kalan bırakan satır sayısıyla palet tam dolmaz; o satır sayısı çarpan değildir. 77'de yalnız 1 ve 7 satırla palet tam dolar (küçük sayı olarak).
- `E_ROW_COL` → L1: 11 × 7, 7 × 11 paletinin döndürülmüşüdür; yeni çarpan getirmez. 77'nin yalnız iki çifti var: 1 × 77, 7 × 11.
- `E_METHOD_SCOPE` → L13: Bir palet yalnız kendi çiftini gösterir. 'Başka çarpan yok' gibi bir önerme için bütün olası satırları (8'e kadar) denemek gerekir.
- Yardım: none

### 077 · Transfer · Yöntem Masası · fidan dikimi

- Beceri: Fidan dikiminde bölme yönteminin genel bir önermeyi kanıtlamaya yetmediğini değerlendirme (bileşen c, f)
- Soru: Okul bahçesine 105 fidan eşit sıralar hâlinde dikilecek. Önce 105'i 2, 3, 5, 7, 9'a bölerek kalansız olanları seç. Bir öğrenci bu bölme yöntemiyle 'Tek sayıların çift çarpanı yoktur.' önermesini kanıtlamak istiyor. Önermeyi destekleyen örnekleri seç ve yöntemin yetip yetmediğine karar ver.
- Fabrikada: Bahçe planında 105 fidan 7'li sıralara dizilir, 15 sıra tam dolar; 2'li sıralarda bir fidan açıkta kalır ve bahçe kapısında soru işareti belirir.
- Adımlar: 105'i her sayıya böl; kalanı yaz. → Kalansız olanları seç. → Önermeyi destekleyen tek sayıları seç. → Yöntem hakkında kararını seç.
- Etkileşim (cevap anahtarı):
  - **105 için kalansız sayılar** · `kalan`: n = 105, denenen [2, 3, 5, 7, 9] → kalansız [3, 5, 7]
  - **Destekleyen örnekleri seç** · `varsayim`: “Tek sayıların çift çarpanı yoktur.” → **her zaman** · destek [105, 63, 50, 35, 44] → [35, 63, 105]
  - **Bölme yöntemi yeter mi?** · `secim` _(gerekçe)_
    - a) Yeter; 105, 63 ve 35'te çift çarpan çıkmadı, üç örnek bütün tek sayılar için kanıttır — ✘ `E_ONE_EXAMPLE`
    - b) Yetmez; örnekler yalnız destekler. Genel gerekçe: çift bir çarpan olsaydı sayının kendisi de çift olurdu — ✔
    - c) Yetmez; 50 ve 44'ün çift çarpanları var, bu iki sayı önermeye karşı örnektir — ✘ `E_COUNTEREX`
- Çözüm: Kalansız: 3, 5, 7 (105 = 2 × 52 + 1, 105 = 9 × 11 + 6). Destekleyenler: 35, 63, 105. Bölme yöntemi her seferinde bir sayıyı sınar; örnekler destek verir ama kanıt değildir. Genel gerekçe: çift bir sayı bir sayının çarpanıysa o sayı (çift) × (bir sayı) olur, yani çifttir. 50 ve 44 çift olduğu için önermenin konusu değildir.
- `E_REMAINDER` → L2: 105'i 2'ye bölünce 1, 9'a bölünce 6 kalır; kalan bırakan sayı çarpan değildir.
- `E_ONE_EXAMPLE` → L6: Üç örnek önermeyi destekler ama sonsuz sayıda tek sayı var. Kanıt için bütün tek sayılara uyan bir gerekçe gerekir.
- `E_COUNTEREX` → L7: 50 ve 44 çift sayılardır; önerme yalnız tek sayılardan söz eder. Çift sayılar bu önermenin ne karşı örneği ne destekleyicisidir.
- Yardım: none


## L14 · VAKA 2 — Büyük Fabrika Fuarı

_vaka · bileşenler: a, b, c, d, e, f, ç · hata kodları: E_FACTOR_MULTIPLE, E_METHOD_SCOPE, E_ODD_COUNT, E_ONE_EXAMPLE, E_ONE_SELF, E_PERIMETER, E_PROPOSITION, E_SOMETIMES, E_STOP_EARLY, E_SYMBOL_

### 078 · Vaka · Çevre Tezgâhı · fabrika

- Beceri: Fuarda 96 sandık için koşullu kutu boyu ve 96 m² stant için en kısa çit (bileşen c, d, e)
- Soru: Fuar siparişi: 96 sandık eşit kutulara konacak; kutu boyu 10 ile 30 arasında olmalı. Ayrıca 96 m² alanlı dikdörtgen bir stant kurulacak; kenarlar tam sayı metre, çevresine en kısa çit çekilecek. Uygun kutu boylarını seç, en kısa çiti bul ve gerekçeni seç.
- Fabrikada: Fuar alanında Planlayıcı 96 sandık için 10–30 süzgecini açar; yanında 96 m²'lik stant Çevre Tezgâhı'nda 8 × 12 düzenine oturunca çit makarası en az açılır.
- Adımlar: 96'nın çarpan çiftlerini bul. → Kutu koşulunu uygula. → Her çiftin çevresini hesapla, en kısasını seç. → Gerekçeyi seç.
- Etkileşim (cevap anahtarı):
  - **Uygun kutu boyları** · `plan`: 96, koşul `10 <= x <= 30` → [12, 16, 24]
  - **En kısa çit** · `cevre`: alan 96, en kısa → 8 × 12, çevre 40
  - **En kısa çitin gerekçesi** · `secim` _(gerekçe)_
    - a) 1 × 96: 1 m'lik kenar en kısa kenar olduğu için çit de en kısa olur, çevre en azdır — ✘ `E_PERIMETER`
    - b) Hepsi aynı: alan 96 m² olduğu sürece her dikdörtgenin çevresi de 96 m olur — ✘ `E_PERIMETER`
    - c) 8 × 12: kenarlar birbirine en yakın çift; çevre 2 × (8 + 12) = 40 m — ✔
- Çözüm: Kutu boyları: 12, 16, 24 (96'nın 10–30 arasındaki çarpanları). Çiftler 1 × 96, 2 × 48, 3 × 32, 4 × 24, 6 × 16, 8 × 12; çevreleri 194, 100, 70, 56, 44, 40. En kısa çit 8 × 12, 40 m: kenarlar birbirine yaklaştıkça çevre kısalır.
- `E_PERIMETER` → L10: Alan aynı kalsa da çevre değişir: 1 × 96'nın çevresi 194 m, 8 × 12'ninki 40 m. Kısa bir kenar uzun bir eş ister; en kısa çit kenarları birbirine en yakın çiftte olur.
- Yardım: none

### 079 · Vaka · Varsayım Panosu · fabrika

- Beceri: "Kendisi hariç en büyük çarpan yarısıdır" varsayımını 58 ve başka sayılarla sınama (bileşen a, b)
- Soru: Fuar ziyaretçisi bir varsayım bırakmış: 'Bir sayının kendisi hariç en büyük çarpanı o sayının yarısıdır.' Önce 58'de dene. Sonra 58, 35, 49, 22, 27 arasından karşı örnekleri seç ve varsayımın doğruluk değerini gerekçesiyle seç.
- Fabrikada: Fuarın Varsayım Panosu'nda 58 sandık 2 × 29 dizilir; 'yarısı en büyük' kartı 58'de yeşil, 35'te kırmızı yanar.
- Adımlar: 58'in kendisi hariç en büyük çarpanını bul. → Her sayıda kendisi hariç en büyük çarpanı yarısıyla karşılaştır. → Karşı örnekleri seç. → Gerekçeyi seç.
- Etkileşim (cevap anahtarı):
  - **Karşı örnekleri seç** · `varsayim`: “Bir sayının kendisi hariç en büyük çarpanı o sayının yarısıdır.” → **bazen** · karşı örnek [58, 35, 49, 22, 27] → [27, 35, 49]
  - **Varsayımın doğruluk değeri** · `secim` _(gerekçe)_
    - a) Her zaman doğru: 58'de 29 en büyük çarpan çıktı, 22'de de 11 çıktı; iki örnek yeterince güçlü — ✘ `E_ONE_EXAMPLE`
    - b) Bazen doğru: 58 ve 22 gibi çift sayılarda uyar; 35'in en büyük çarpanı 7 — ✔
    - c) Hiçbir zaman doğru değil: 35, 49 ve 27 karşı örnek olduğuna göre varsayım hiçbir sayıda tutmaz — ✘ `E_SOMETIMES`
- Çözüm: 58'in kendisi hariç en büyük çarpanı 29 = 58 ÷ 2; varsayım 58'de tutar. Karşı örnekler: 35 (en büyüğü 7), 49 (7), 27 (9). 22'de tutar (11). Varsayım bazen doğrudur: çift sayılarda tutar, tek sayılarda yarısı tam sayı değildir.
- `E_ONE_EXAMPLE` → L6: İki örnek 'her zaman' demeye yetmez. 27'nin kendisi hariç en büyük çarpanı 9; yarısı 13,5 bile değil, tam sayı değil.
- `E_SOMETIMES` → L6: Karşı örnek olması varsayımın hiçbir sayıda tutmadığını göstermez: 58'de 29, 22'de 11 tam yarıdır. Bazı sayılarda tutup bazılarında tutmuyorsa 'bazen' denir.
- Yardım: none

### 080 · Vaka · Önerme Plakası · fabrika

- Beceri: Çarpanın çarpanı ilişkisini genel önermeye çevirme ve 68 ile destekleme (bileşen ç, e)
- Soru: Fuar standında 68 sandık 4'lük kasalarla tam paketlendi; her 4'lük kasa da 2'lik kutularla tam doluyor. Bu gözlemi genel bir önermeye çevir: çipleri doğru sıraya diz. Sonra önermeyi destekleyen örneği seç.
- Fabrikada: Önerme Plakası'nda 68 sandık 4 × 17 dizilir; her 4'lük kasa 2 × 2 bölmeli olduğundan 2'lik kutular da 68'i boşluksuz doldurur ve plaka yeşil yanar.
- Adımlar: Gözlemi oku: 4, 68'in çarpanı; 2, 4'ün çarpanı. → Bunu herhangi bir sayı için söyleyen önermeyi kur. → Tuzak çipleri ayıkla. → Destekleyen örneği seç.
- Etkileşim (cevap anahtarı):
  - **Önermeyi diz** · `onerme`: “Bir sayının bir çarpanının her çarpanı o sayının da çarpanıdır.” · tuzak çipler: “her katı” `E_FACTOR_MULTIPLE`; “o sayıdan büyüktür.” `E_PROPOSITION`
  - **Önermeyi destekleyen örnek** · `secim` _(gerekçe)_
    - a) 68 = 4 × 17 ve 4'ün katı olan 8 de 68'in çarpanıdır, çünkü katlar da çarpana dönüşür — ✘ `E_FACTOR_MULTIPLE`
    - b) 68 = 4 × 17 ve 4 + 17 = 21 olduğundan 21 de 68'in çarpanıdır; toplam da çarpan olur — ✘ `E_SYMBOL`
    - c) 68 = 4 × 17 ve 4 = 2 × 2; öyleyse 68 = 2 × 34, 2 de 68'in çarpanıdır — ✔
- Çözüm: Önerme: 'Bir sayının bir çarpanının her çarpanı o sayının da çarpanıdır.' Destek: 68 = 4 × 17, 4 = 2 × 2, öyleyse 68 = 2 × 2 × 17 = 2 × 34. 8 çarpan değildir (68 = 8 × 8 + 4); 21 çarpan değildir (68 = 21 × 3 + 5).
- `E_FACTOR_MULTIPLE` → L2: Çarpanın katı her zaman çarpan olmaz: 8, 4'ün katıdır ama 68 = 8 × 8 + 4, kalan var. Önerme çarpanın çarpanından söz eder.
- `E_PROPOSITION` → L8: 'O sayıdan büyüktür' dersen önerme doğrulanamaz: bir sayının çarpanları o sayıdan büyük olamaz. Plaka her zaman doğru bir önerme ister.
- `E_SYMBOL` → L8: Çarpım ilişkisi toplamaya taşınmaz: 4 + 17 = 21 ama 68 = 21 × 3 + 5. Önermede '×' yerine '+' kullanmak yanlış sonuç verir.
- Yardım: none

### 081 · Vaka · Yöntem Masası · fabrika

- Beceri: 126'nın çarpanlarını çift eşlemeyle sayma ve aynı yöntemin a × a önermesini açıklamaya yarayıp yaramadığına karar verme (bileşen c, f)
- Soru: Fuarda 126 sandığın kaç farklı kutu boyuyla kalansız paketlenebileceğini çift eşlemeyle say. Sonra karar ver: aynı çift eşleme yöntemi, 'Çarpan sayısı tek olan her sayı bir sayının kendisiyle çarpımıdır.' önermesini açıklamaya yarar mı?
- Fabrikada: Tek Kalan Raf'ta 126'nın altı çifti yaylarla bağlanır; orta raf boş kalır ve Yöntem Masası'nda 'çift eşleme' kartı ikinci önermeye uzanır.
- Adımlar: 126'nın çarpan çiftlerini bul. → Çarpan sayısını gir. → Çift eşlemenin neden çift sayı verdiğini düşün. → Yöntem kararını seç.
- Etkileşim (cevap anahtarı):
  - **126'nın çarpan sayısı** · `sayim`: 126 → 12 çarpan
  - **Yöntem bu önermeye uyar mı?** · `secim` _(gerekçe)_
    - a) Yarar: çarpanlar eş eş gelir; tek sayıda çarpan ancak bir çarpanın eşi kendisi olunca, yani n = a × a iken kalır — ✔
    - b) Yaramaz: 126'nın çarpan sayısı çift çıktı, tek sayıda çarpanı olan sayılar hakkında bilgi vermez — ✘ `E_METHOD_SCOPE`
    - c) Yalnız çift sayılarda yarar; tek sayıların çarpanları eş eş gelmez, onlarda başka yöntem gerekir — ✘ `E_METHOD_SCOPE`
- Çözüm: 126'nın çarpanları 1–126, 2–63, 3–42, 6–21, 7–18, 9–14: 6 çift, 12 çarpan. Çift eşleme önermeyi açıklar: her çarpanın bir eşi var; sayım tek çıkıyorsa bir çarpan kendisiyle eşleşmiştir, yani n = a × a. Yöntem tek sayılarda da çalışır (15: 1–15, 3–5).
- `E_ODD_COUNT` → L12: 126'da eşi kendisi olan çarpan yok (11 × 11 = 121, 12 × 12 = 144). 6 çift × 2 = 12 çarpan.
- `E_METHOD_SCOPE` → L13: Çift eşleme bir sayıya değil, eşleme düşüncesine dayanır; her sayıda (tek ya da çift) çalışır. 15'te de 1–15, 3–5 diye eşlenir. Önermeyi açıklayan da bu düşüncedir.
- Yardım: none

### 082 · Vaka · Arıza Masası · fabrika

- Beceri: 110'un çarpan listesinde erken durmayı bulma ve durma noktasını gerekçelendirme (bileşen b, c, e)
- Soru: Fuar kataloğu için Pırıl ve Tork 110'un bütün çarpanlarını yazdı. Pırıl: 1, 2, 5, 10, 11, 22, 55, 110. Tork: 1, 2, 5, 22, 55, 110. Hangisi hatalı, hatası ne? Sonra aramanın nerede bitmesi gerektiğini gerekçesiyle seç.
- Fabrikada: Arıza Masası'nda 110'un çarpan yayları çizilir; Tork'un defterinde 5'ten sonra kalem kalkar, 10–11 yayı boş kalır.
- Adımlar: İki listeyi karşılaştır. → Eksik sayıların hangi çiftten geldiğini bul. → Hatalı çözümü ve hata türünü seç. → Durma noktasını seç.
- Etkileşim (cevap anahtarı):
  - **Hatalı çözümü bul** · `tanilama`: hatalı **Tork** `E_STOP_EARLY`
    - Pırıl: 1 × 110, 2 × 55, 5 × 22, 10 × 11. 11 × 11 = 121 > 110 olunca durdum.
    - Tork: 1 × 110, 2 × 55, 5 × 22. 5'ten sonra çarpan kalmadı, durdum.
  - **Arama nerede bitmeli?** · `secim` _(gerekçe)_
    - a) 5'ten sonra: 5 × 22 bulununca çarpanlar biter, çünkü 6'dan sonraki sayılar hep kalan bırakır — ✘ `E_STOP_EARLY`
    - b) 10 × 10 = 100 ≤ 110, 11 × 11 = 121 > 110; 10'a kadar denenmeli — ✔
    - c) 110'a kadar: yoksa 1 ve 110 gibi en küçük ve en büyük çarpanlar listeye hiç giremez — ✘ `E_ONE_SELF`
- Çözüm: Hatalı: Tork; 5'ten sonra durdu, 10 × 11 çifti kaçtı (E_STOP_EARLY). 110'un çarpanları 1, 2, 5, 10, 11, 22, 55, 110. Küçük sayının kendisiyle çarpımı 110'u geçene kadar denenir: 10 × 10 = 100 ≤ 110, 11 × 11 = 121 > 110. 1 ve 110 ilk çiftte zaten bulunur.
- `E_STOP_EARLY` → L3: 110 = 10 × 11; 5'ten sonra da çarpan var. Küçük sayının kendisiyle çarpımı 110'u geçmedikçe (10 × 10 = 100) aramaya devam edilir.
- `E_ONE_SELF` → L3: 1 ve 110, ilk çiftte (1 × 110) bulunur; onlar için 110'a kadar gitmek gerekmez. Durma noktası 11 × 11 = 121 > 110'dur.
- Yardım: none


## L15 · Onarım Atölyesi: Pırıl ile Tork'un Arızaları

_onarım · bileşenler: a, b, c, d, e · hata kodları: E_CONSTRAINT, E_COUNTEREX, E_DOUBLE_ROOT, E_FACTOR_MULTIPLE, E_INVERSE, E_MISSING_PAIR, E_ONE_EXAMPLE, E_PERIMETER, E_REMAINDER, E_SOMETIMES, E_STOP_EARLY_

### 083 · Onarım · Kalan Bandı · fabrika

- Beceri: Kalan bırakan sayıyı ve katı çarpan sanma hatalarını onarma (bileşen b, c)
- Soru: Tork iki arıza yaptı: 4'ü 93'ün çarpanı saydı ve 186'yı da 93'ün çarpan listesine ekledi. Önce Kalan Bandı'nda 3, 4, 6, 31'i dene ve kalansız olanları seç. Sonra 186 için doğru açıklamayı seç.
- Fabrikada: Onarım Atölyesi'nde Kalan Bandı 93 sandığı 4'lük kutulara böler: 23 kutu dolar, 1 sandık banttan düşer. Tork'un '186' etiketi tezgâha sığmaz.
- Adımlar: Bantta her kutu boyunu dene; kalanı oku. → Kalansız olanları seç. → 186'yı 93 ile karşılaştır. → Doğru açıklamayı seç.
- Etkileşim (cevap anahtarı):
  - **93 için kalansız kutu boyları** · `kalan`: n = 93, denenen [3, 4, 6, 31] → kalansız [3, 31]
  - **186 için doğru açıklama** · `secim`
    - a) 186, 93'ün çarpanıdır; çünkü 93 ile 186 arasında kalansız bir bölme ilişkisi vardır — ✘ `E_FACTOR_MULTIPLE`
    - b) 186 çarpan değildir çünkü 186'yı 93'e bölünce kalan çıkar — ✘ `E_REMAINDER`
    - c) 186, 93'ün katıdır (93 × 2); çarpan 93'ten büyük olamaz — ✔
- Çözüm: Kalansız: 3 ve 31 (93 = 3 × 31). 4 değil: 93 = 4 × 23 + 1; 6 değil: 93 = 6 × 15 + 3. 186 = 93 × 2; 186, 93'ün katıdır. Kalansız bölme ilişkisi var ama yönü ters: 93, 186'nın çarpanıdır; 186, 93'ün çarpanı değildir.
- İpuçları: Kural: çarpan, sayıyı kalansız bölen ve sayıdan büyük olmayan sayıdır. / Yöntem: bantta her kutu boyu için kalanı oku; 0 değilse çarpan değildir. Sonra 'hangisi hangisini böler?' diye sor. / Çalışılmış adım: 93 = 3 × 31, kalan 0 → 3 çarpan. 93 = 4 × 23 + 1 → 4 değil. 186 = 93 × 2 → 186, 93'ün katı.
- `E_REMAINDER` → L2: 186 ÷ 93 = 2, kalan 0. 186 kalan bıraktığı için değil, 93'ten büyük olduğu için 93'ün çarpanı olamaz: 186, 93'ün katıdır.
- `E_FACTOR_MULTIPLE` → L2: Kalansız bölme ilişkisinin yönü önemli: 186'yı 93 böler, yani 93, 186'nın çarpanıdır. 186 ise 93'ün katıdır; 93'ten büyük bir sayı 93'ün çarpanı olamaz.
- Yardım: on_request

### 084 · Onarım · Arıza Masası · fabrika

- Beceri: Çarpanın eşini yazmayı unutma hatasını onarma (bileşen b, c, e)
- Soru: Pırıl 102'nin çarpanlarını yazdı: 1, 2, 3, 6, 17, 51, 102. Tork: 1, 2, 3, 6, 17, 34, 51, 102. Hatalı olanı ve hatasını bul; sonra eksik çarpanın hangi çiftten geldiğini seç.
- Fabrikada: Onarım Atölyesi'nde 102'nin gökkuşağı yayları çizilir; Pırıl'ın defterinde 3'ün yayı boşta sallanır, eşi 34 yerine oturmaz.
- Adımlar: İki listedeki çiftleri yay yay bağla. → Eşi olmayan sayıyı bul. → Hatalı çözümü ve hata türünü seç. → Eksik çarpanın çiftini seç.
- Etkileşim (cevap anahtarı):
  - **Hatalı çözümü bul** · `tanilama`: hatalı **Pırıl** `E_MISSING_PAIR`
    - Pırıl: 1 × 102, 2 × 51, 3 çarpan, 6 × 17. 3'ü yazdım, devam ettim.
    - Tork: 1 × 102, 2 × 51, 3 × 34, 6 × 17. 10 × 10 = 100 ≤ 102, 11 × 11 = 121 > 102; durdum.
  - **Eksik çarpan hangi çiftten?** · `secim`
    - a) 2 × 51 çiftinden; 51'in eşi 2 olduğu için 2 listeye iki kez yazılmalıydı — ✘ `E_DOUBLE_ROOT`
    - b) 3 × 34 = 102 çiftinden; 3'ü yazınca eşi 34 de yazılmalı — ✔
    - c) 17 × 6 çiftinden; 17'ye gelince arama biter, 34 gibi büyük sayılara bakmak gerekmez — ✘ `E_STOP_EARLY`
- Çözüm: Hatalı: Pırıl; 3'ü yazdı ama eşi 34'ü yazmadı (E_MISSING_PAIR). 102'nin çarpanları 1, 2, 3, 6, 17, 34, 51, 102: dört çift. Her çarpan bulunduğunda eşi de hemen yazılır.
- İpuçları: Kural: bir çarpan bulunduğunda eşi de çarpandır. / Yöntem: her çarpanı bulduğun anda 'eşi kaç?' diye sor ve ikisini birlikte yaz. / Çalışılmış adım: 102 ÷ 3 = 34, kalan 0; çift 3 × 34. Pırıl'ın listesinde 34 yok.
- `E_MISSING_PAIR` → L3: Pırıl 3'ü buldu ama eşini yazmadı: 102 = 3 × 34. Her çarpan bir çiftin parçasıdır; eşi de listeye girer.
- `E_DOUBLE_ROOT` → L3: Bir sayı listeye bir kez yazılır. 2 × 51 çiftinde 2 ile 51 farklı sayılardır; eksik olan 34'tür.
- `E_STOP_EARLY` → L3: Arama küçük sayılar üzerinden yürür ve büyük eşler kendiliğinden gelir. 3 bulununca eşi 34 de gelir; 102 = 3 × 34.
- Yardım: on_request

### 085 · Onarım · Varsayım Panosu · fabrika

- Beceri: Üç örnekten "her zaman" sonucuna atlama hatasını karşı örnekle onarma (bileşen a, b)
- Soru: Tork 3, 5 ve 7'yi denedi: 'Sayıyı 2 ile çarpınca çarpan sayısı da 2 katına çıkıyor. Üç örnekte tuttu, her zaman doğru!' 6, 3, 5, 7, 9 arasından varsayımı çürüten sayıları seç; sonra Tork'un hatasını seç.
- Fabrikada: Varsayım Panosu'nda 3, 5, 7 paletleri ikiye katlanınca çarpan sayacı 2'den 4'e çıkar; 6'da sayaç 4'ten 6'ya çıkar ve kart kırmızı yanar.
- Adımlar: Her sayının ve 2 katının çarpan sayısını bul. → Çarpan sayısı 2 katına çıkmayan sayıyı seç. → Tork'un sonucuna nasıl ulaştığını düşün. → Hatayı seç.
- Etkileşim (cevap anahtarı):
  - **Karşı örnekleri seç** · `varsayim`: “Bir sayıyı 2 ile çarparsak çarpan sayısı da 2 katına çıkar.” → **bazen** · karşı örnek [6, 3, 5, 7, 9] → [6]
  - **Tork'un hatası** · `secim`
    - a) Üç örnekten 'her zaman' sonucuna atladı; 6'da 4 çarpandan 6 çarpana çıkılıyor, 8'e değil — ✔
    - b) Hata yok; 6 karşı örnek değildir, çünkü 12'nin çarpanları 6'nın çarpanlarının iki katıdır — ✘ `E_COUNTEREX`
    - c) Varsayım hiçbir zaman doğru değil; 3, 5, 7'de de tutmadığı için Tork'un örnekleri yanlış hesaplanmış — ✘ `E_SOMETIMES`
    - ç) Her zaman doğru; 9'da da 3 çarpandan 6 çarpana çıktı, bu dördüncü örnek kesin kanıttır — ✘ `E_ONE_EXAMPLE`
- Çözüm: Karşı örnek: 6 (6'nın 4 çarpanı, 12'nin 6 çarpanı; 8 değil). 3, 5, 7, 9'da tutuyor (2 → 4, 2 → 4, 2 → 4, 3 → 6). Varsayım bazen doğrudur. Tork birkaç örnekten 'her zaman' sonucuna atladı; tek karşı örnek bu sonucu çürütür.
- İpuçları: Kural: 'her zaman' demek için tek bir karşı örnek bile olmamalı. / Yöntem: tek sayılar dışında, ör. çift bir sayıyla da dene. / Çalışılmış adım: 6: 1, 2, 3, 6 → 4 çarpan. 12: 1, 2, 3, 4, 6, 12 → 6 çarpan. 6 ≠ 8, varsayım 6'da çöker.
- `E_ONE_EXAMPLE` → L6: Dört örnek de 'her zaman' için yetmez; 6 bir karşı örnektir: 6'nın 4, 12'nin 6 çarpanı var.
- `E_COUNTEREX` → L7: 12'nin çarpanları 1, 2, 3, 4, 6, 12: 6 tane; 6'nın 4 çarpanının iki katı 8 olurdu. 6 varsayımı çürütür, yani karşı örnektir.
- `E_SOMETIMES` → L6: 3, 5, 7'de varsayım gerçekten tutuyor (2 → 4). Bazı sayılarda tutup 6'da tutmuyorsa sonuç 'bazen'dir, 'hiçbir zaman' değil.
- Yardım: on_request

### 086 · Onarım · Karşı Örnek Tezgâhı · fabrika

- Beceri: Destekleyen örneği karşı örnek sanma hatasını onarma (bileşen a, e)
- Soru: Varsayım: 'Her doğal sayının en az iki çarpanı vardır.' Pırıl, 7'yi karşı örnek diye getirdi. 7, 1, 2, 12 arasından gerçek karşı örneği seç; sonra Pırıl'ın neden yanıldığını seç.
- Fabrikada: Karşı Örnek Tezgâhı'nda 1 sandık tek başına durur; pres yalnız 1 × 1 düzenini kurar ve 'en az iki çarpan' kartı kırmızı damga yer. 7'nin 1 × 7 paletinde iki çarpan yanar.
- Adımlar: Her sayının çarpan sayısını bul. → 'En az iki' sözünün 2'yi de kapsadığını hatırla. → Gerçek karşı örneği seç. → Pırıl'ın hatasını seç.
- Etkileşim (cevap anahtarı):
  - **Gerçek karşı örneği seç** · `varsayim`: “Her doğal sayının en az iki çarpanı vardır.” → **bazen** · karşı örnek [7, 1, 2, 12] → [1]
  - **Pırıl neden yanıldı?** · `secim`
    - a) 7 karşı örnektir; yalnız iki çarpanı olduğu için 'en az iki' sözüne uymaz — ✘ `E_COUNTEREX`
    - b) 7 karşı örnektir, çünkü 7 tek sayıdır ve tek sayıların hep tek sayıda çarpanı olur — ✘ `E_SOMETIMES`
    - c) 7'nin çarpanları 1 ve 7; tam iki çarpanı var. 'En az iki' 2'yi de kapsar, 7 varsayımı destekler — ✔
- Çözüm: Karşı örnek: 1 (yalnız bir çarpanı var: 1). 7'nin iki çarpanı (1, 7), 2'nin iki (1, 2), 12'nin altı çarpanı var; hepsi varsayımı destekler. 'En az iki' 2'yi de kapsar. Varsayım bazen doğru: yalnız 1'de bozulur.
- İpuçları: Kural: karşı örnek, varsayımın söylediğini bozan sayıdır. / Yöntem: her sayı için çarpan sayısını yaz ve 'en az 2 mi?' diye sor. / Çalışılmış adım: 7 → 1, 7: 2 çarpan; 2 ≥ 2, varsayım tutar. 1 → yalnız 1: 1 < 2, varsayım bozulur.
- `E_COUNTEREX` → L7: 'En az iki' iki çarpanı da kapsar. 7'nin tam iki çarpanı var; 7 varsayımı destekler. Bozan sayı 1'dir.
- `E_SOMETIMES` → L6: Tek sayıların çarpan sayısı her zaman tek değildir: 7'nin 2, 15'in 4 çarpanı var. Ayrıca varsayım tek/çift çarpan sayısından değil, en az iki çarpandan söz eder.
- Yardım: on_request

### 087 · Onarım · Çevre Tezgâhı · fabrika

- Beceri: En kısa çevrede yanlış çifti seçme hatasını onarma (bileşen c, d)
- Soru: Tork, 104 m² alanlı dikdörtgen depoya en kısa çiti çekmek için 1 × 104'ü seçti: 'Kenarlardan biri 1 m, en kısa bu!' Kenarlar tam sayı metre. En kısa çiti veren kenarları ve çevreyi bul; sonra Tork'un hatasını seç.
- Fabrikada: Çevre Tezgâhı'nda 104 m²'lik depo için çit makarası döner; 8 × 13'te makara en az çiti açar, 1 × 104'te makara 210 m'ye kadar uzar.
- Adımlar: 104'ün çarpan çiftlerini bul. → Her çiftin çevresini 2 × (a + b) ile hesapla. → En kısa çevreyi seç. → Tork'un hatasını seç.
- Etkileşim (cevap anahtarı):
  - **En kısa çit** · `cevre`: alan 104, en kısa → 8 × 13, çevre 42
  - **Tork'un hatası** · `secim`
    - a) Alanı çevre sandı; 104 m² alanın çevresi de 104 m olur, hangi çifti seçtiği fark etmez — ✘ `E_PERIMETER`
    - b) Tek kenara baktı; 1 × 104'te çevre 2 × (1 + 104) = 210 m, en uzun çit budur — ✔
    - c) Hata yok; kenarlardan biri ne kadar kısa olursa çit de o kadar kısa olur, 1 × 104 doğru seçimdir — ✘ `E_PERIMETER`
- Çözüm: Çiftler: 1 × 104 (210 m), 2 × 52 (108 m), 4 × 26 (60 m), 8 × 13 (42 m). En kısa çit 8 × 13, 42 m. Tork yalnız bir kenara baktı; 1 m'lik kenarın eşi 104 m, toplam çit en uzun olur.
- İpuçları: Kural: çevre iki kenarın toplamına bağlıdır: 2 × (a + b). / Yöntem: bütün çiftlerin çevresini yan yana yaz, en küçüğünü seç. / Çalışılmış adım: 4 × 26 → 2 × 30 = 60 m; 8 × 13 → 2 × 21 = 42 m. Kenarlar birbirine yaklaştıkça çevre kısalır.
- `E_PERIMETER` → L10: Çevre tek kenara değil iki kenarın toplamına bakar: 1 × 104'te 2 × 105 = 210 m. Alan 104 m² kalsa da çevre çifte göre değişir; en kısa 8 × 13'te, 42 m.
- Yardım: on_request

### 088 · Onarım · Ters Sipariş · fabrika

- Beceri: Eksik çarpanı çıkarmayla bulma ve koşulu atlama hatalarını onarma (bileşen b, d)
- Soru: Tork iki arıza yaptı. Birincisi: '6 × ? = 114' için 114 − 6 = 108 yazdı. İkincisi: 'kutu boyu 6'dan büyük, 40'tan küçük' koşuluna 1, 2, 3, 6'yı da ekledi. Eksik çarpanı bul; sonra koşula uyan bütün kutu boylarını seç ve Tork'un ikinci hatasını açıkla.
- Fabrikada: Ters Sipariş Masası'nda 6 satırlık palet 114 sandıkla 19 sütun doldurur; Planlayıcı '6'dan büyük, 40'tan küçük' süzgecinde yalnız 19 ve 38'i yeşil bırakır.
- Adımlar: Eksik çarpanı bölmeyle bul. → 114'ün çarpanlarını çift çift yaz. → Koşulu her çarpana uygula. → Tork'un ikinci hatasını seç.
- Etkileşim (cevap anahtarı):
  - **6 × ? = 114** · `sayi`: cevap **19** (`114 // 6`) · tuzak: 108 `E_INVERSE`; 120 `E_INVERSE`
  - **Koşula uyan kutu boyları** · `plan`: 114, koşul `6 < x < 40` → [19, 38]
  - **Tork'un ikinci hatası** · `secim`
    - a) 1, 2, 3, 6 koşula uyar; çünkü 114'ün çarpanı olan her sayı kutu boyu olarak kullanılabilir — ✘ `E_CONSTRAINT`
    - b) 1, 2, 3, 6, 114'ün çarpanı değildir; o yüzden elenirler, koşulla ilgileri yoktur — ✘ `E_REMAINDER`
    - c) 1, 2, 3, 6 çarpandır ama 6'dan büyük değildir; koşul onları eler — ✔
- Çözüm: 6 × 19 = 114, eksik çarpan 114 ÷ 6 = 19. 114'ün çarpanları 1, 2, 3, 6, 19, 38, 57, 114; 6'dan büyük ve 40'tan küçük olanlar 19 ve 38. 1, 2, 3, 6 çarpandır ama koşulu sağlamaz.
- İpuçları: Kural: a × ? = n ise ? = n ÷ a; koşullu siparişte çarpan koşulu da sağlamalı. / Yöntem: önce bölmeyi yap ve çarpmayla denetle; sonra çarpan listesine koşulu uygula. / Çalışılmış adım: 114 ÷ 6 = 19, denetim 6 × 19 = 114. 19: 6 < 19 < 40, uygun; 57 > 40, elenir.
- `E_INVERSE` → L4: 6 × 108 = 648, 114 değil. Eksik çarpan çıkarma ya da toplama ile değil bölme ile bulunur: 114 ÷ 6 = 19, çünkü 6 × 19 = 114.
- `E_CONSTRAINT` → L11: Çarpan olmak yetmez; sipariş 6'dan büyük ve 40'tan küçük ister. 1, 2, 3, 6 bu koşulu bozar.
- `E_REMAINDER` → L2: 114 = 1 × 114 = 2 × 57 = 3 × 38 = 6 × 19; 1, 2, 3, 6 kalansız böler, çarpandır. Onları eleyen koşuldur.
- Yardım: on_request


## L16 · Bağımsız Akademik Sınav

_sınav · bileşenler: a, b, c, d, e, f, ç · hata kodları: E_BIGGER_MORE, E_CONSTRAINT, E_COUNTEREX, E_FACTOR_MULTIPLE, E_METHOD_SCOPE, E_MISSING_PAIR, E_NOT_FACTOR, E_ODD_COUNT, E_ONE_EXAMPLE, E_ONE_SELF, E_PERIMETER, E_REMAINDER, E_ROW_COL, E_SOMETIMES, E_STOP_EARLY, E_SYMBOL_

### 089 · Sınav · Sınav Sayfası · fidan dikimi

- Beceri: 34'ün bütün çarpanlarını sistemli bulma ve durma noktasını gerekçelendirme (bileşen b, c)
- Soru: Okul bahçesine 34 fidan, her sırada eşit sayıda olacak biçimde dikilecek. Bir sıradaki fidan sayısı olabilecek bütün sayıları (34'ün bütün çarpanlarını) yaz. Sonra aramayı nerede bitirebileceğini gerekçesiyle seç.
- Adımlar: 34'ün çarpanlarını 1'den başlayarak çift çift bul. → Küçük sayının kendisiyle çarpımı 34'ü geçince dur. → Bütün çarpanları yaz. → Durma gerekçesini seç.
- Etkileşim (cevap anahtarı):
  - **34'ün çarpanları** · `liste`: 34 → [1, 2, 17, 34]
  - **Arama nerede biter?** · `secim` _(gerekçe)_
    - a) 2'den sonra; 2 × 17 bulununca sonraki sayılar hep kalanlı olur, artık bakmaya gerek yoktur — ✘ `E_STOP_EARLY`
    - b) 34'e kadar her sayıyı denemeden durulmaz; 17'den büyük çarpanlar da olabilir, ör. 20 — ✘ `E_NOT_FACTOR`
    - c) 5'ten sonra; 6 × 6 = 36 > 34 olduğu için yeni çift çıkmaz — ✔
- Çözüm: 34'ün çarpanları: 1, 2, 17, 34 (1 × 34, 2 × 17). 3, 4, 5 kalan bırakır. 5 × 5 = 25 ≤ 34, 6 × 6 = 36 > 34; 6'dan sonra yeni küçük sayı çıkamaz, aramaya 5'te son verilir. 20 çarpan değildir (34 = 20 × 1 + 14).
- `E_MISSING_PAIR` → L3: Her çarpanın eşi de yazılır: 2 bulunduysa eşi 17 de listede olmalı (2 × 17 = 34).
- `E_NOT_FACTOR` → L2: Listede yalnız 34'ü kalansız bölen sayılar olur. 20 ve benzerleri kalan bırakır: 34 = 20 × 1 + 14.
- `E_ONE_SELF` → L3: 1 ve 34 her zaman çarpandır (1 × 34). Liste onlarsız eksik kalır.
- `E_STOP_EARLY` → L3: 2'den sonra durmak bu sayıda şans eseri doğru liste verir ama gerekçe yanlıştır: 3, 4, 5 de denenmeli, çünkü 5 × 5 = 25 hâlâ 34'ten küçüktür.
- Yardım: none

### 090 · Sınav · Sınav Sayfası · matematik

- Beceri: "Tek sayıların çarpan sayısı tektir" cümlesine doğru/yanlış/bazen kararı verme (bileşen a, b)
- Soru: Doğru mu, yanlış mı, bazen mi? 'Tek sayıların çarpan sayısı tektir.' 49'un çarpanları 1, 7, 49'dur. 49, 15, 25, 21 arasından bu cümleyi destekleyen sayıları seç; sonra cümle için kararını gerekçesiyle seç.
- Adımlar: Her sayının çarpanlarını bul ve say. → Çarpan sayısı tek olanları seç. → Hem tutan hem tutmayan sayı var mı, bak. → Kararını seç.
- Etkileşim (cevap anahtarı):
  - **Destekleyen sayıları seç** · `varsayim`: “Tek sayıların çarpan sayısı tektir.” → **bazen** · destek [49, 15, 25, 21] → [25, 49]
  - **Karar** · `secim` _(gerekçe)_
    - a) Doğru: 49 ve 25'te çarpan sayısı 3, tek sayılarda hep böyle olur — ✘ `E_ONE_EXAMPLE`
    - b) Yanlış: 15 ile 21'in 4'er çarpanı var; hiçbir tek sayıda tutmaz — ✘ `E_SOMETIMES`
    - c) Bazen doğru: 49 ve 25'te tutar (7 × 7, 5 × 5), 15 ve 21'de tutmaz — ✔
- Çözüm: Destekleyenler: 49 (1, 7, 49) ve 25 (1, 5, 25). 15 (1, 3, 5, 15) ve 21 (1, 3, 7, 21) tutmaz. Cümle bazen doğrudur: tutan da tutmayan da tek sayı var.
- `E_ONE_EXAMPLE` → L6: İki örnek 'her zaman' için yetmez: 15'in çarpanları 1, 3, 5, 15; 4 tane, çift.
- `E_SOMETIMES` → L6: Tutmayan örnek bulmak cümlenin hiçbir sayıda tutmadığını göstermez: 49'un 3 çarpanı var. Bazı sayılarda tutuyorsa sonuç 'bazen'dir.
- Yardım: none

### 091 · Sınav · Sınav Sayfası · karo döşeme

- Beceri: 108 karoluk dikdörtgen düzenlerde sıra ve sütun sayılarını eşleştirme (bileşen c)
- Soru: Bir salonun zemini 108 kare karoyla, boşluk kalmadan dikdörtgen biçiminde döşenecek. Soldaki sıra sayılarını, sağdaki bir sıradaki karo sayısıyla eşleştir. Sonra 9 × 12 ile 12 × 9 düzenleri hakkında doğru cümleyi seç.
- Adımlar: Her sıra sayısı için 108 ÷ sıra sayısını hesapla. → Sonucu sağdaki karo sayısıyla eşleştir. → Döndürülmüş düzenleri karşılaştır. → Doğru cümleyi seç.
- Etkileşim (cevap anahtarı):
  - **Sıra – karo eşleştirmesi** · `eslestirme`: 4 sıra ↔ sırada 27 karo; 9 sıra ↔ sırada 12 karo; 12 sıra ↔ sırada 9 karo; 6 sıra ↔ sırada 18 karo
  - **9 × 12 ile 12 × 9** · `secim` _(gerekçe)_
    - a) İki farklı çarpan çiftidir; bu yüzden 108'in çarpan sayısı bu ikisiyle iki artar — ✘ `E_ROW_COL`
    - b) Aynı çarpan çiftidir; 9 ile 12 yer değiştirir ama döndürülmüş düzen yeni bir çarpan getirmez — ✔
    - c) Yalnız 9 × 12 geçerlidir; 12 sıra 9 karo ile zemin tam dolmaz, boşluk kalır — ✘ `E_REMAINDER`
- Çözüm: 4 sıra → 27 karo, 9 sıra → 12 karo, 12 sıra → 9 karo, 6 sıra → 18 karo (hepsinde çarpım 108). 9 × 12 ile 12 × 9 aynı çarpan çiftidir; düzen döndürülünce çarpanlar değişmez.
- `E_ROW_COL` → L1: 9 × 12 ile 12 × 9 aynı iki sayıdır: 9 ve 12. Döndürmek yeni bir çarpan getirmez; çarpan sayısı değişmez.
- `E_REMAINDER` → L2: 12 × 9 = 108; 12 sıra, sırada 9 karo ile zemin tam dolar, boşluk kalmaz.
- Yardım: none

### 092 · Sınav · Sınav Sayfası · okul bahçesi

- Beceri: 144 m² alanlı tarha en kısa çevreyi bulma ve gerekçelendirme (bileşen d)
- Soru: Okul bahçesinde 144 m² alanlı dikdörtgen bir sebze tarhı yapılacak; kenarlar tam sayı metre olacak. Tarhın çevresine en az tel çekmek için kenarlar ne olmalı, kaç metre tel gerekir? Sonra seçiminin gerekçesini seç.
- Adımlar: 144'ün çarpan çiftlerini bul. → Her çiftin çevresini 2 × (a + b) ile hesapla. → En kısa çevreyi seç. → Gerekçeyi seç.
- Etkileşim (cevap anahtarı):
  - **En az tel** · `cevre`: alan 144, en kısa → 12 × 12, çevre 48
  - **Gerekçe** · `secim` _(gerekçe)_
    - a) Bir kenar ne kadar kısaysa çevre de o kadar kısalır; 1 × 144'te bir kenar yalnız 1 m olduğu için tel azalır — ✘ `E_PERIMETER`
    - b) Alan 144 m² olduğu için her durumda tel de 144 m gerekir; kenar seçimi çevreyi değiştirmez — ✘ `E_PERIMETER`
    - c) Kenarlar birbirine ne kadar yakınsa çevre o kadar kısalır; 12 × 12'de kenarlar eşit — ✔
- Çözüm: En az tel: 12 m × 12 m, çevre 2 × (12 + 12) = 48 m. Karşılaştırma: 9 × 16 → 50 m, 8 × 18 → 52 m, 1 × 144 → 290 m. Kenarlar birbirine yaklaştıkça çevre kısalır; en yakın çift 12 × 12.
- `E_PERIMETER` → L10: Alan aynı kalsa da çevre çifte göre değişir: 1 × 144'ün çevresi 290 m, 12 × 12'ninki 48 m. Çevre iki kenarın toplamına bağlıdır; kısa kenarın eşi çok uzun olur.
- Yardım: none

### 093 · Sınav · Sınav Sayfası · matematik

- Beceri: 91 = 7 × 13 eşitliğinden sembolik önerme kurma (bileşen ç)
- Soru: 91 = 7 × 13 eşitliğinden yola çıkarak her sayı için geçerli genel bir önerme kur: kartları doğru sıraya diz (sembolik gösterim). Sonra kurduğun önermeye uygun bir örnek seç.
- Adımlar: Eşitlikte hangi sayının hangilerinin çarpımı olduğunu belirle. → Sayıların yerine n, a, b koy. → Kartları sırala; tuzak kartları kullanma. → Uygun örneği seç.
- Etkileşim (cevap anahtarı):
  - **Önermeyi diz** · `onerme`: “Eğer n = a × b ise a ve b, n'nin çarpanıdır.” · tuzak çipler: “n = a + b” `E_SYMBOL`; “n, a'nın çarpanıdır.” `E_FACTOR_MULTIPLE`
  - **Önermeye uygun örnek** · `secim` _(gerekçe)_
    - a) 91 = 90 + 1 olduğundan 90 ve 1, 91'in çarpanıdır — ✘ `E_SYMBOL`
    - b) 91 = 7 × 13 olduğundan 7 ve 13, 91'in çarpanıdır — ✔
    - c) 91 = 7 × 13 olduğundan 91, 7'nin ve 13'ün çarpanıdır — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: Önerme: 'Eğer n = a × b ise a ve b, n'nin çarpanıdır.' Örnek: 91 = 7 × 13 → 7 ve 13, 91'in çarpanıdır. Toplam çarpan vermez (90, 91'in çarpanı değil); yön ters çevrilemez (91, 7'nin katıdır, çarpanı değil).
- `E_SYMBOL` → L8: Çarpan ilişkisi çarpımla kurulur: n = a × b. 91 = 90 + 1 yazmak 90'ı çarpan yapmaz; 91 = 90 × 1 + 1, kalan var.
- `E_FACTOR_MULTIPLE` → L2: 91 = 7 × 13 ise 7, 91'in çarpanıdır; 91 ise 7'nin katıdır. 91, 7'den büyük olduğu için 7'nin çarpanı olamaz.
- Yardım: none

### 094 · Sınav · Sınav Sayfası · matematik

- Beceri: "Tek sayıların çift çarpanı yoktur" önermesine kapsayıcı destek örnekleri seçme (bileşen e)
- Soru: Önerme: 'Tek sayıların çift çarpanı yoktur.' 95'in çarpanları 1, 5, 19, 95'tir. 95, 21, 30, 45, 12 arasından bu önermeyi destekleyen örnekleri seç. Sonra 30 ve 12'nin neden seçilmediğini gerekçesiyle belirt.
- Adımlar: Önermenin hangi sayılardan söz ettiğini belirle. → Bu sayıların çarpanlarını yaz. → Destekleyen örnekleri seç. → Seçilmeyenlerin gerekçesini seç.
- Etkileşim (cevap anahtarı):
  - **Destekleyen örnekleri seç** · `varsayim`: “Tek sayıların çift çarpanı yoktur.” → **her zaman** · destek [95, 21, 30, 45, 12] → [21, 45, 95]
  - **30 ve 12 neden seçilmedi?** · `secim` _(gerekçe)_
    - a) 30 ve 12 karşı örnektir; çift çarpanları (2, 6, 10 gibi) olduğu için önermeyi çürütürler — ✘ `E_COUNTEREX`
    - b) 30 ve 12 çift; önerme yalnız tek sayılardan söz eder, bunlar ne destekler ne çürütür — ✔
    - c) 30 ile 12'nin çarpanı azdır; çarpanı az olan sayılar örnek olarak seçilemez — ✘ `E_BIGGER_MORE`
- Çözüm: Destekleyenler: 95 (1, 5, 19, 95), 21 (1, 3, 7, 21), 45 (1, 3, 5, 9, 15, 45); hiçbirinde çift çarpan yok. 30 ve 12 çift sayıdır; önerme yalnız tek sayılardan söz ettiği için bunlar ne destekler ne çürütür. 30'un 8 çarpanı var, 95'in 4.
- `E_COUNTEREX` → L7: Karşı örnek, önermenin söz ettiği sayılar arasından çıkmalı: tek bir sayı olup çift çarpanı olmalı. 30 ve 12 çift sayıdır; karşı örnek olamazlar.
- `E_BIGGER_MORE` → L6: 30'un 8 çarpanı var, 95'in 4; çarpanı az değil. Seçilmemelerinin nedeni çift sayı olmaları.
- Yardım: none

### 095 · Sınav · Sınav Sayfası · matematik

- Beceri: Çift eşleme yönteminin "her sayının çarpan sayısı çifttir" genellemesine uygulanabilirliğini değerlendirme (bileşen b, f)
- Soru: Bir öğrenci 132'nin çarpanlarını eş eş bağladı (1–132, 2–66, …) ve 'Çarpanlar hep eş eş gelir; öyleyse her sayının çarpan sayısı çifttir.' dedi. 132'nin çarpan sayısını bul. 132, 121, 60, 25, 48 arasından bu cümleye karşı örnekleri seç. Sonra öğrencinin vardığı sonuç için kararını seç.
- Adımlar: 132'nin çarpan çiftlerini bul ve say. → Diğer sayılarda eşi kendisi olan çarpan var mı, bak. → Karşı örnekleri seç. → Kararını seç.
- Etkileşim (cevap anahtarı):
  - **132'nin çarpan sayısı** · `sayim`: 132 → 12 çarpan
  - **Karşı örnekleri seç** · `varsayim`: “Her sayının çarpan sayısı çifttir.” → **bazen** · karşı örnek [132, 121, 60, 25, 48] → [25, 121]
  - **Öğrencinin sonucu** · `secim` _(gerekçe)_
    - a) Bazen doğru: yöntem uyar ama 121 = 11 × 11 gibi sayılarda bir çarpanın eşi kendisidir — ✔
    - b) Doğru: eş eş bağlama yöntemi her sayıda aynı sonucu verir, çarpan sayısı hep çifttir — ✘ `E_METHOD_SCOPE`
    - c) Yanlış: 132'nin çarpan sayısı tektir, çünkü çarpanlardan biri hep eşsiz kalır — ✘ `E_ODD_COUNT`
- Çözüm: 132'nin 12 çarpanı var (1–132, 2–66, 3–44, 4–33, 6–22, 11–12). Karşı örnekler: 121 (1, 11, 121) ve 25 (1, 5, 25). 60 ve 48'in 12 ve 10 çarpanı var. Yöntem doğru ama a × a sayılarında bir çarpan kendisiyle eşleşir; 'her sayının' genellemesi bazen doğrudur.
- `E_ODD_COUNT` → L12: 132'de eşsiz çarpan yok: 11 × 12 = 132, 11 × 11 = 121. Altı çift × 2 = 12, çift.
- `E_METHOD_SCOPE` → L13: Eşleme yöntemi her sayıda çalışır ama sonucu her sayıda aynı değildir: 121'de 11 kendi eşidir, 3 çarpan çıkar. Bir sayıda doğru olan sonuç bütün sayılara taşınamaz.
- Yardım: none

### 096 · Sınav · Sınav Sayfası · sergi

- Beceri: 135 ile "kendisi hariç en büyük çarpan yarısıdır" varsayımını sınama (bileşen a, e)
- Soru: Bir sergide 135 resim eşit gruplara ayrılacak. Bir öğrencinin varsayımı: 'Bir sayının kendisi hariç en büyük çarpanı o sayının yarısıdır.' 135'in kendisi hariç en büyük çarpanını bul. Sonra varsayım için doğru seçeneği işaretle.
- Adımlar: 135'in çarpanlarını bul. → Kendisi hariç en büyüğünü seç. → Bunu 135'in yarısıyla karşılaştır. → Varsayım için kararını seç.
- Etkileşim (cevap anahtarı):
  - **135'in kendisi hariç en büyük çarpanı** · `sayi`: cevap **45** (`max([x for x in divisors(135) if x < 135])`) · tuzak: 67 `E_REMAINDER`; 135 `E_CONSTRAINT`
  - **Varsayım için doğru seçenek** · `secim` _(gerekçe)_
    - a) Varsayım her zaman doğrudur; 135'in yarısı yaklaşık 67'dir ve en büyük çarpan odur — ✘ `E_REMAINDER`
    - b) Bazen doğrudur; 135 tek, yarısı tam sayı değil; en büyük çarpanı 135 ÷ 3 = 45 — ✔
    - c) Varsayım hiçbir zaman doğru değildir; 135'te tutmadığına göre başka hiçbir sayıda da tutmaz — ✘ `E_SOMETIMES`
- Çözüm: 135'in çarpanları 1, 3, 5, 9, 15, 27, 45, 135; kendisi hariç en büyüğü 45 = 135 ÷ 3. 67 çarpan değildir (135 = 67 × 2 + 1). Varsayım bazen doğrudur: 20'de tutar (10), 135'te tutmaz.
- `E_REMAINDER` → L2: 135 = 67 × 2 + 1; 67 kalan bırakır, çarpan değildir. Tek sayının yarısı tam sayı olmaz.
- `E_CONSTRAINT` → L11: Soru 'kendisi hariç' diyor; 135'in kendisi sayılmaz. Kalan çarpanların en büyüğü 45'tir.
- `E_SOMETIMES` → L6: Bir sayıda tutmaması bütün sayılarda tutmadığını göstermez: 20'nin kendisi hariç en büyük çarpanı 10, yani yarısı. Sonuç 'bazen'dir.
- Yardım: none

### 097 · Sınav · Sınav Sayfası · kütüphane

- Beceri: 112'nin bütün çarpanlarını yazma ve listenin eksiksizliğini açıklama (bileşen b, c)
- Soru: Kütüphanede 112 kitap, her rafta eşit sayıda olacak biçimde raflara dizilecek. Bir raftaki kitap sayısı olabilecek bütün sayıları yaz. Sonra listenin eksiksiz olduğunu nasıl bildiğini açıkla. Yazın yalnız bu cihazda kalır.
- Adımlar: 112'nin çarpanlarını 1'den başlayarak çift çift bul. → Kalan bırakan sayıları ele. → Durma noktasını belirle. → Listeyi yaz ve açıklamanı yaz.
- Etkileşim (cevap anahtarı):
  - **112'nin çarpanları** · `liste`: 112 → [1, 2, 4, 7, 8, 14, 16, 28, 56, 112]
  - **Liste neden eksiksiz?** · `yazma` _(gerekçe)_: Listenin eksiksiz olduğunu, çiftleri ve durma noktasını kullanarak açıkla. _(örnek: 1'den başladım: 1 × 112, 2 × 56, 4 × 28, 7 × 16, 8 × 14. 3, 5, 6, 9, 10 kalan bıraktı. 11 × 11 = 121 > 112 olduğu için 10'dan sonra yeni çift çıkamaz; her çiftin iki sayısını da yazdım.)_
- Çözüm: 112'nin çarpanları: 1, 2, 4, 7, 8, 14, 16, 28, 56, 112 (5 çift). 3, 5, 6, 9, 10 kalan bırakır. 10 × 10 = 100 ≤ 112, 11 × 11 = 121 > 112; 10'a kadar denemek yeter. Her çarpanın eşi yazılmıştır.
- Rubrik: 1'den başlayarak sistemli deneme yaptığını gösterir. · Bulduğu her çarpanın eşini de yazar (ör. 7 × 16, 8 × 14). · Kalan bırakan sayıları (ör. 3, 5, 6) çarpan saymadığını belirtir. · Durma noktasını gerekçelendirir (11 × 11 = 121 > 112).
- `E_MISSING_PAIR` → L3: Her çarpanın eşi de listede olmalı: 7 varsa 16 da (7 × 16 = 112), 8 varsa 14 de (8 × 14 = 112).
- `E_NOT_FACTOR` → L2: Listede yalnız 112'yi kalansız bölen sayılar olur: 112 = 6 × 18 + 4, 6 çarpan değildir.
- `E_ONE_SELF` → L3: 1 ve 112 her zaman çarpandır (1 × 112); liste onlarsız eksiktir.
- Yardım: none

### 098 · Sınav · Sınav Sayfası · takım kurma

- Beceri: 85 öğrenciyi koşullu takımlara ayırma ve seçimi gerekçelendirme (bileşen d, e)
- Soru: Spor şenliğinde 85 öğrenci eşit takımlara ayrılacak. Her takımda en az 3, en çok 20 öğrenci olmalı. Bir takımdaki öğrenci sayısı kaç olabilir? Hepsini seç. Sonra bir arkadaşın '10 kişilik takımlar da olur.' diyor; ona kısa bir cevap yaz. Yazın yalnız bu cihazda kalır.
- Adımlar: 85'in çarpanlarını bul. → Koşulu (3–20) her çarpana uygula. → Koşulun hangi çarpanları elediğini seç. → Arkadaşına cevabını yaz.
- Etkileşim (cevap anahtarı):
  - **Bir takımdaki öğrenci sayısı** · `plan`: 85, koşul `3 <= x <= 20` → [5, 17]
  - **Koşul hangi çarpanları eler?** · `secim`
    - a) Hiçbirini; 85'in çarpanı olan her sayı takım büyüklüğü olabilir — ✘ `E_CONSTRAINT`
    - b) 5 ve 17'yi; ikisi de tek sayı olduğu için öğrenciler eşit bölünemez — ✘ `E_REMAINDER`
    - c) 1 ve 85; ikisi de 85'in çarpanı ama 3–20 aralığının dışında — ✔
  - **Arkadaşına cevap** · `yazma` _(gerekçe)_: 10 kişilik takımların neden olmayacağını ve senin seçtiğin sayıların iki koşulu da nasıl sağladığını açıkla. _(örnek: 85 = 10 × 8 + 5; 5 öğrenci takımsız kalır, 10, 85'in çarpanı değil. 85'in çarpanları 1, 5, 17, 85. Bunlardan 3 ile 20 arasında olanlar 5 ve 17: 17 takım × 5 kişi ya da 5 takım × 17 kişi.)_
- Çözüm: Olası sayılar: 5 ve 17. 85'in çarpanları 1, 5, 17, 85; 1 ve 85 koşulun dışında kalır. 10 olmaz: 85 = 10 × 8 + 5, 5 öğrenci açıkta kalır. Düzenler: 17 takım × 5 kişi ya da 5 takım × 17 kişi.
- Rubrik: 10'un 85'i kalansız bölmediğini gösterir (85 = 10 × 8 + 5). · 85'in çarpanlarını eksiksiz kullanır (1, 5, 17, 85). · Koşulu (3–20) her çarpana uygular; 1 ve 85'i eler. · Sonucu en az bir takım düzeniyle örnekler.
- `E_CONSTRAINT` → L11: Takım büyüklüğü hem 85'in çarpanı olmalı hem de 3–20 arasında kalmalı. 1 kişilik ya da 85 kişilik takım koşulu bozar.
- `E_REMAINDER` → L2: Tek sayı olmak bölmeyi bozmaz: 85 = 5 × 17, kalan 0. 5 ve 17 tam takım oluşturur.
- Yardım: none

### 099 · Sınav · Sınav Sayfası · matematik

- Beceri: Üç cümle için doğru/yanlış/bazen kararı verme ve gerekçelendirme (bileşen a, b)
- Soru: Her cümle için Doğru, Yanlış ya da Bazen doğru kararını ver. 1) '57'nin çarpan sayısı çifttir.' 2) 'Bir çift sayının bütün çarpanları çifttir.' 3) 'Büyük sayının çarpanı daha çoktur.' 57'nin çarpanları 1, 3, 19, 57'dir; kararlarında başka sayılarla da deneyebilirsin.
- Adımlar: 57'nin çarpanlarını eş eş bağla ve say. → İkinci cümleyi 12 ve 16 ile dene; 1'i unutma. → Üçüncü cümleyi farklı sayı çiftleriyle dene. → Her cümle için kararını seç.
- Etkileşim (cevap anahtarı):
  - **1) '57'nin çarpan sayısı çifttir.'** · `secim`
    - a) Yanlış: 57 tek sayı, tek sayının çarpan sayısı da tektir — ✘ `E_SOMETIMES`
    - b) Bazen doğru: 57 bazen 3 çarpanlı, bazen 4 çarpanlı sayılır — ✘ `E_ODD_COUNT`
    - c) Doğru: 1–57 ve 3–19 iki çift, 4 çarpan eder — ✔
  - **2) 'Bir çift sayının bütün çarpanları çifttir.'** · `secim`
    - a) Doğru: 4, 8, 16 gibi sayılarda çarpanlar 2, 4, 8 gibi hep çifttir — ✘ `E_ONE_EXAMPLE`
    - b) Yanlış: 1 her sayının çarpanı ve tektir; hiçbir çift sayıda tutmaz — ✔
    - c) Bazen doğru: 12'de 3 tek çarpan ama 16'nın çarpanları hep çift — ✘ `E_SOMETIMES`
  - **3) 'Büyük sayının çarpanı daha çoktur.'** · `secim` _(gerekçe)_
    - a) Bazen doğru: 57'nin 4, 12'nin 6 çarpanı var; ama 12'nin çarpanı 7'ninkinden çok — ✔
    - b) Doğru: 57, 12'den büyük olduğu için daha çok çarpanı vardır — ✘ `E_BIGGER_MORE`
    - c) Yanlış: küçük sayının çarpanı her zaman daha çoktur; 12 ile 57'yi karşılaştırmak bunu gösterir — ✘ `E_SOMETIMES`
- Çözüm: 1) Doğru: 57 = 1 × 57 = 3 × 19, 4 çarpan. 2) Yanlış: 1 her sayının çarpanıdır ve tektir; 16'nın çarpanlarında da 1 var. 3) Bazen doğru: 57 > 12 ama 57'nin 4, 12'nin 6 çarpanı var; 12 > 7 ve 12'nin 6, 7'nin 2 çarpanı var.
- `E_SOMETIMES` → L6: Kararı bir-iki örnekle genelleme: tek sayıların çarpan sayısı tek olmak zorunda değil (57'nin 4); 16'nın çarpanları arasında 1 var; küçük sayının çarpanı her zaman çok değil (7 < 12).
- `E_ODD_COUNT` → L12: Bir sayının çarpan sayısı sabittir: 57'nin çarpanları 1, 3, 19, 57, yani 4. 'Bazen' yalnız birden çok sayı hakkındaki cümleler için anlamlıdır.
- `E_ONE_EXAMPLE` → L6: 16'nın çarpanları 1, 2, 4, 8, 16; 1 tektir. Örnek seçerken 1'i unutmak yanlış genelleme doğurur.
- `E_BIGGER_MORE` → L6: Büyük sayının çarpanı daha çok olmak zorunda değil: 57 > 12 ama 57'nin 4, 12'nin 6 çarpanı var.
- Yardım: none

### 100 · Sınav · Sınav Sayfası · pazar tezgâhı

- Beceri: 65 elmayı eşit poşetlere bölme ve 5'in çarpan olduğunu gerekçelendirme (bileşen b, c)
- Soru: Pazar tezgâhında 65 elma, boşta elma kalmadan eşit poşetlere konacak. 4, 5, 6 ve 13'lük poşetleri dene; kalansız olanları seç. Sonra '5, 65'in çarpanıdır.' sonucunu destekleyen bütün doğru gerekçeleri işaretle.
- Adımlar: 65'i her poşet boyuna böl; kalanı yaz. → Kalansız olanları seç. → Gerekçeleri tek tek denetle. → Doğru olanların hepsini işaretle.
- Etkileşim (cevap anahtarı):
  - **Kalansız poşet boyları** · `kalan`: n = 65, denenen [4, 5, 6, 13] → kalansız [5, 13]
  - **Doğru gerekçeler (birden çok)** · `coklu_secim` _(gerekçe)_
    - a) 65 = 5 × 13; 5'lik poşetlerle 13 poşet dolar, elma artmaz — ✔
    - b) 65 ÷ 5 işleminde kalan 0'dır — ✔
    - c) 5, 65'ten küçük olduğu için 65'in çarpanıdır — ✘ `E_REMAINDER`
    - ç) 65, 5'in bir katı olduğundan 65 de 5'in çarpanıdır — ✘ `E_FACTOR_MULTIPLE`
- Çözüm: Kalansız: 5 ve 13 (65 = 4 × 16 + 1, 65 = 6 × 10 + 5). Doğru gerekçeler: 65 = 5 × 13 ve 65 ÷ 5'te kalan 0. Küçük olmak çarpan yapmaz (4 < 65 ama kalan 1); 65, 5'in katıdır, çarpanı değildir.
- `E_REMAINDER` → L2: Küçük olmak çarpan olmaya yetmez: 4 de 65'ten küçük ama 65 = 4 × 16 + 1. Çarpanı kalansız bölme belirler.
- `E_FACTOR_MULTIPLE` → L2: 65, 5'in katıdır; bu yüzden 5, 65'in çarpanıdır. 65 ise 5'ten büyük olduğu için 5'in çarpanı olamaz.
- Yardım: none


## L17 · MEB Değerlendirme Yuvaları

_yuva · bileşenler: — · hata kodları: —_

- **101** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **102** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **103** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **104** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **105** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **106** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **107** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **108** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **109** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **110** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **111** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **112** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **113** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **114** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).
- **115** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).

