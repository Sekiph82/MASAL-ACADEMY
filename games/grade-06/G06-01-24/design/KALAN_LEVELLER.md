# Matematik Adası: kalan 150 level (2–6. dünyalar, yalnız plan)

Sahip kararı 2026-12-31: oyunda birinci dünyanın 30 leveli var (Güneşli Kuleler). Aşağıdaki 150 level bütün oyunlar bittikten sonra yapılır. **Hiçbiri oyunda henüz yok.** Toplam hedef 30 + 150 = 180; 20 MEB sorusu ayrıdır (resmî kaynak ve kullanım hakkı doğrulanmadan eklenmez).

## Her level için ortak

- Bir durakta dört level sırasıyla: gösterimli, yarım yardımlı, yardımsız, yeni durumda yardımsız (tablodaki sıra). Öğrenilmediyse benzer sorular aynı levelde art arda gelir; atlama yok. Tekrarlar 180’e sayılmaz.
- Yanlışta dünya sonucu gösterir, kart tek cümleyle nedeni söyler. Soru kartı: ne isteniyor, çocuk ne yapacak, şu an nerede.
- Çıktı kodu `G6-MAT-n`; resmî kodlar BECERI.md’deki eşlemeyle aynıdır (MAT.6.1.2–6.1.8, 6.2.1). Alan, açı gibi doğrulanmamış konu sorulmaz.
- MEB yeri: her durak bitince site içi MEB durağı (`masal-bridge.js`); özgün görev MEB diye gösterilmez.
- Örnek cevaplar elle yazıldı; yapılırken her biri birim testinde bağımsız hesapla yeniden doğrulanacak. “Ör.”/seçenekli satırlar tek cevaba indirilecek, en az 4 seçenek.

## Dünya 2: Şapır Koyu

### 2.1 İki Testi

- Geçiş (bu duraktan önce): havada asılı taşlar.
- Eylem: Testiyi doldurup boşaltır, sonra hedefi söyler.
- Tekrarda değişen: Testi boyları ve hedef.
- Görsel/ses: Testi, su sesi, ölçek çizgisi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 31 | G6-MAT-8 | 3 L ve 500 mL testiyle 4,5 L: kaç küçük testi eder? | 9 | mL ile L aynı sanıldı | `E_L031_BIRIM` |
| 32 | G6-MAT-8 | 2 m'lik kap ipinden 35 cm'lik parçalar: artan kaç cm? | 25 cm | metre santimetreye çevrilmedi | `E_L032_BIRIM` |
| 33 | G6-MAT-6 | 6 L su 4 eş testiye: her testide kaç litre (kesir)? | 6/4 L | bölen üste yazıldı | `E_L033_KESIR` |
| 34 | G6-MAT-6 | Tersinden: her testide 3/5 L, 5 testi: toplam kaç L? | 3 L | parça sayısı yanlış çarpıldı | `E_L034_CARPIM` |

### 2.2 Canavar Meydanı: Balinalar

- Geçiş (bu duraktan önce): sayı köprüsü.
- Eylem: Küpü alıp balinaya verir.
- Tekrarda değişen: Sayılar ve canavar yeri.
- Görsel/ses: Balina, fıskiye, yutma sesi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 35 | G6-MAT-4 | 8 ve 12 saniyede bir fışkıran iki balina ne zaman birlikte fışkırır? | 24. saniye | iki sayı toplandı | `E_L035_TOPLA` |
| 36 | G6-MAT-4 | 36 balık, 48 midye eş tabaklara: en çok kaç tabak? | 12 | her ortak bölen en büyük sanıldı | `E_L036_BUYUK` |
| 37 | G6-MAT-3 | Balina 84'ün asal çarpanlarını ister | 2×2×3×7 | 4 ya da 6 asal sayıldı | `E_L037_BILESIK` |
| 38 | G6-MAT-4 | Üç fener 4, 6 ve 10 sn: ilk ortak yanış | 60 | yalnız iki süreye bakıldı | `E_L038_EKSIK` |

### 2.3 Kalecili Futbol

- Geçiş (bu duraktan önce): iki yollu geçit.
- Eylem: Kaleci kıpırdarken doğru yazılı kaleye şut.
- Tekrarda değişen: Sayılar, kale yazılarının yeri.
- Görsel/ses: Kaleci yengeç, kale, düdük.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 39 | G6-MAT-7 | Takım 20 şutun %45'ini gol yaptı: kaç gol? | 9 | yüzde adet sanıldı | `E_L039_YUZDE` |
| 40 | G6-MAT-7 | 3/8 ve %40: hangisi büyük? | %40 | payda büyük diye 3/8 seçildi | `E_L040_KARSILASTIR` |
| 41 | G6-MAT-6 | 5 pide 8 oyuncuya: bir oyuncunun payı | 5/8 | 8/5 yazıldı | `E_L041_KESIR` |
| 42 | G6-MAT-7 | İki dükkân: 60 ₺ %25 indirimli mi, 48 ₺ mi? | 45 ₺ (indirimli) | indirim tutarı ödenecek sanıldı | `E_L042_INDIRIM` |

### 2.4 Hazine Haritası

- Geçiş (bu duraktan önce): bayraklı parkur.
- Eylem: Haritadaki adımları yürür, doğru kazı yerine çubuğu diker.
- Tekrarda değişen: Yol boyları ve kazı noktaları.
- Görsel/ses: Kumsal, harita, kürek sesi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 43 | G6-MAT-8 | 1,2 km + 350 m yürü: toplam kaç m? | 1550 m | km çevrilmeden toplandı | `E_L043_BIRIM` |
| 44 | G6-MAT-8 | Harita 2 km; 1 km 250 m yüründü: kalan | 750 m | 1 km 100 m sanıldı | `E_L044_BIRIM` |
| 45 | G6-MAT-9 | ? + 36 = 90 adımda sandık: bilinmeyen adım | 54 | toplama yapıldı | `E_L045_TOPLA` |
| 46 | G6-MAT-7 | Yolun %30'u 120 m: yolun tamamı kaç m? | 400 m | 120'nin %30'u alındı | `E_L046_TERS` |

### 2.5 Terazi

- Geçiş (bu duraktan önce): zıplama platformu.
- Eylem: Ağırlıkları kefeye koyar, denge kurulunca kilitler.
- Tekrarda değişen: Yükler ve ağırlık takımı.
- Görsel/ses: Terazi, deniz kabukları, gıcırtı.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 47 | G6-MAT-9 | ▢ + 7 = 25: kutuya kaç kilo? | 18 | 7 eklendi | `E_L047_DENGE` |
| 48 | G6-MAT-9 | 3 eş kutu = 27 kg: bir kutu | 9 | 3 çıkarıldı | `E_L048_BOL` |
| 49 | G6-MAT-9 | 2 kutu + 5 = 19: bir kutu | 7 | önce bölündü sonra çıkarıldı | `E_L049_SIRA` |
| 50 | G6-MAT-9 | Dengedeki iki kefeye aynı 4 kg eklenirse hangi eşitlik doğru kalır? | x + 4 = 10 + 4 | yalnız bir kefeye eklendi | `E_L050_TEKYAN` |

### 2.6 Batan Taşlar: Gelgit

- Geçiş (bu duraktan önce): dünyanın oyuncağı (fıskiye).
- Eylem: Kurala uyan taşlara sırayla zıplar.
- Tekrarda değişen: Sayılar; su yüksekliği.
- Görsel/ses: Kayalık, dalga sesi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 51 | G6-MAT-2 | 3'e bölünen taşlardan karşıya geç | rakam toplamı 3'ün katı olanlar | son rakam 3 arandı | `E_L051_SONRAKAM` |
| 52 | G6-MAT-2 | Hem 2'ye hem 5'e bölünen taş | son rakamı 0 | yalnız 5'e bakıldı | `E_L052_IKI` |
| 53 | G6-MAT-2 | 4'e bölünen üç taş art arda: 312, 418, 520, 634 | 312 ve 520 | yalnız çiftlik yetti sanıldı | `E_L053_CIFT` |
| 54 | G6-MAT-2 | Yanlış sınıflanmış taşı bul: "6'ya bölünür" yazan 4 taştan hangisi bölünmez? | 1 ile biten | 3 ölçütü atlandı | `E_L054_UC` |

### 2.7 Kasa: Batık Kasa

- Geçiş (bu duraktan önce): havada asılı taşlar.
- Eylem: Cevabı seçeneksiz tuşlar.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Batık kasa, kabarcık.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 55 | G6-MAT-4 | 18 ile 24'ün en büyük ortak böleni | 6 | ortak kat yazıldı | `E_L055_KAT` |
| 56 | G6-MAT-7 | 240'ın %15'i | 36 | 15 yazıldı | `E_L056_YUZDE` |
| 57 | G6-MAT-9 | ▢ × 8 = 104 | 13 | çıkarma yapıldı | `E_L057_CIKAR` |
| 58 | G6-MAT-8 | 3,5 km = kaç m? | 3500 | 100 ile çarpıldı | `E_L058_BIRIM` |

### 2.8 Patron: Gelgit

- Geçiş (bu duraktan önce): sayı köprüsü.
- Eylem: Dalga yükselmeden yüksek taşa çıkar, sonra yengeçe küp verir.
- Tekrarda değişen: Sayılar ve dalga sırası.
- Görsel/ses: Dev yengeç, dalga.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 59 | G6-MAT-4 | 12 ve 18 saniyelik iki dalga ne zaman birlikte vurur? | 36. saniye | ortak bölen verildi | `E_L059_BOLEN` |
| 60 | G6-MAT-7 | Yengecin 80 incisinin 3/5'i geri alınacak | 48 | 80/5 cevap sayıldı | `E_L060_PARCA` |

## Dünya 3: Mantar Ormanı

### 3.1 Uçan Canavar

- Geçiş (bu duraktan önce): iki yollu geçit.
- Eylem: Uçan canavara küpü zıplayarak verir.
- Tekrarda değişen: Sayılar, uçuş yolu.
- Görsel/ses: Yarasa-canavar, mantar zıplaması.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 61 | G6-MAT-3 | 17, 21, 27, 33 küplerinden asal olanı ver | 17 | tek sayı asal sanıldı | `E_L061_BILESIK` |
| 62 | G6-MAT-3 | 40'ın asal çarpanlarını sırayla ver | 2,2,2,5 | 8 ya da 4 verildi | `E_L062_BILESIK` |
| 63 | G6-MAT-4 | 45'i ve 30'u tam bölen en büyük küp | 15 | 5 en büyük sanıldı | `E_L063_BUYUK` |
| 64 | G6-MAT-3 | Eksik çarpan: 2 × ▢ × 7 = 70 | 5 | 35 verildi | `E_L064_EKSIK` |

### 3.2 Canavar Kafesleri

- Geçiş (bu duraktan önce): bayraklı parkur.
- Eylem: Eş gruplar kurup kafes kilidini açar.
- Tekrarda değişen: Hayvan sayıları.
- Görsel/ses: Kafes, anahtar sesi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 65 | G6-MAT-4 | 18 kuş, 27 sincap eş kafeslere, karışmadan: en çok kaç kafes? | 9 | 3 en büyük sanıldı | `E_L065_BUYUK` |
| 66 | G6-MAT-4 | 9 kafeste her kafeste kaç kuş, kaç sincap? | 2 ve 3 | toplam bölündü | `E_L066_ICERIK` |
| 67 | G6-MAT-3 | 36 hayvan eş sıralara: kaç farklı sıra düzeni? Listeyi tamamla | 1,2,3,4,6,9,12,18,36 | 1 ve kendisi unutuldu | `E_L067_EKSIK` |
| 68 | G6-MAT-2 | Kalansız paylaştırılan kafesi seç: 74 elma 3'e, 75 elma 3'e | 75 | son rakama bakıldı | `E_L068_SONRAKAM` |

### 3.3 TNT Duvarı: Mantar Kayası

- Geçiş (bu duraktan önce): zıplama platformu.
- Eylem: Duvarı sayıp doğru TNT’yi patlatır.
- Tekrarda değişen: Sıra, sütun, gizli parça.
- Görsel/ses: Mantar kaya, patlama.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 69 | G6-MAT-3 | Duvar 48 blok, 6 sıra: sütun sayısı | 8 | çıkarıldı | `E_L069_CIKAR` |
| 70 | G6-MAT-3 | Aynı 24 blokla en az sıralı ama 1'den fazla sıra: kaç sıra? | 2 | 1 sıra seçildi | `E_L070_SINIR` |
| 71 | G6-MAT-4 | 24×40'lık duvara en büyük kare taş | 8 | 4 en büyük sanıldı | `E_L071_BUYUK` |
| 72 | G6-MAT-3 | 5 sıra × 12 blok + 4 eksik blok: kalan blok | 56 | eksikler eklendi | `E_L072_EKSIK` |

### 3.4 Geğirme Makinesi

- Geçiş (bu duraktan önce): dünyanın oyuncağı (mantar).
- Eylem: Makineye giren ve çıkan sayılardan kuralı bulup sayı besler.
- Tekrarda değişen: Kural ve girdiler.
- Görsel/ses: Makine, geğirme.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 73 | G6-MAT-9 | Giren 4→7, 9→12; giren 15 → ? | 18 | 3 çıkarıldı | `E_L073_TERS` |
| 74 | G6-MAT-9 | Çıkış 20 için giriş? (kural +6) | 14 | 26 verildi | `E_L074_ILERI` |
| 75 | G6-MAT-9 | Kural ×3: 4, 7, ▢ → 12, 21, 33 | 11 | 30 verildi (toplama kuralı) | `E_L075_KURAL` |
| 76 | G6-MAT-9 | İki adım: ×2 sonra +1; çıkış 17 | 8 | sıra karıştırıldı | `E_L076_SIRA` |

### 3.5 Canavar Meydanı: Mantarcılar

- Geçiş (bu duraktan önce): havada asılı taşlar.
- Eylem: Küpü doğru canavara taşır.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Mantar canavarlar.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 77 | G6-MAT-4 | Mantarların biri 6, biri 9 günde bir açar: birlikte ilk gün | 18 | 54 verildi | `E_L077_CARP` |
| 78 | G6-MAT-6 | 7 mantar 2 sepete: her sepete kaç (kesir) | 7/2 | 2/7 yazıldı | `E_L078_KESIR` |
| 79 | G6-MAT-7 | 60 mantarın %35'i kırmızı: kaç tane? | 21 | 35 yazıldı | `E_L079_YUZDE` |
| 80 | G6-MAT-8 | Üç mantar sapı 45 mm, 3 cm, 0,1 m: toplam cm | 17,5 cm | birimler çevrilmeden toplandı | `E_L080_BIRIM` |

### 3.6 Sandık Avı: Kovuklar

- Geçiş (bu duraktan önce): sayı köprüsü.
- Eylem: Doğru kovuktaki sandığı açar.
- Tekrarda değişen: Sayılar, kovuk yeri.
- Görsel/ses: Ağaç kovuğu, sandık.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 81 | G6-MAT-6 | 3 m ip 8 eş parça: bir parça | 3/8 m | 8/3 yazıldı | `E_L081_KESIR` |
| 82 | G6-MAT-7 | 5 kg bal, 1/2 kg'lık kavanozlar: kaç kavanoz? | 10 | 2,5 verildi | `E_L082_CARP` |
| 83 | G6-MAT-7 | 3/4'ü 36 olan sayı | 48 | 36'nın 3/4'ü alındı | `E_L083_TERS` |
| 84 | G6-MAT-7 | %20'si 14 olan torba: tamamı | 70 | 14'ün %20'si alındı | `E_L084_TERS` |

### 3.7 Kim Yaptı

- Geçiş (bu duraktan önce): iki yollu geçit.
- Eylem: İpuçlarını okuyup suçlu mantar adamı seçer.
- Tekrarda değişen: İpucu sayıları.
- Görsel/ses: Üç şüpheli, büyüteç.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 85 | G6-MAT-2 | İz bırakan sayı 9'a ve 2'ye bölünüyor: 126, 135, 122 | 126 | yalnız rakam toplamına bakıldı | `E_L085_IKI` |
| 86 | G6-MAT-3 | Suçlu asal numaralı: 51, 53, 57 | 53 | 51 asal sanıldı | `E_L086_BILESIK` |
| 87 | G6-MAT-4 | Suçlu 8 ve 12'nin ortak katı olan kapıda: 20, 48, 40 | 48 | yalnız birine bakıldı | `E_L087_TEK` |
| 88 | G6-MAT-9 | "Sayıma 14 eklersen 50": hangi şüphelinin sayısı? | 36 | 64 seçildi | `E_L088_TOPLA` |

### 3.8 Patron: Bölünen Mantar

- Geçiş (bu duraktan önce): bayraklı parkur.
- Eylem: Patron bölündükçe her parçaya doğru küp.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Dev mantar, ikiye bölünme.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 89 | G6-MAT-3 | 90 = ▢ × ▢ × ▢ × ▢ (asal): parçalar | 2,3,3,5 | 9 bölünmeden bırakıldı | `E_L089_BILESIK` |
| 90 | G6-MAT-4 | 54 ve 72'yi bölen en büyük sayı | 18 | 9 en büyük sanıldı | `E_L090_BUYUK` |

## Dünya 4: Kar Tepeleri

### 4.1 Gizli Küpler

- Geçiş (bu duraktan önce): zıplama platformu.
- Eylem: Buz küplerinin içindeki sayıyı eşitlikten bulup kırar.
- Tekrarda değişen: Eşitlikler.
- Görsel/ses: Buz küpü, çatlama.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 91 | G6-MAT-9 | ▢ + 19 = 43 | 24 | 62 yazıldı | `E_L091_TOPLA` |
| 92 | G6-MAT-9 | 4 eş küp 52 eder: bir küp | 13 | 48 yazıldı | `E_L092_CIKAR` |
| 93 | G6-MAT-9 | 3▢ + 6 = 30: ▢ | 8 | 12 (6 unutuldu) yazıldı | `E_L093_SIRA` |
| 94 | G6-MAT-9 | İki küp aynı, biri 9: ▢ + ▢ + 9 = 35 | 13 | 26 verildi | `E_L094_GRUP` |

### 4.2 Buzda Futbol

- Geçiş (bu duraktan önce): dünyanın oyuncağı (buz).
- Eylem: Buzda kayan topu doğru kaleye sürer.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Buz sahası, kayma sesi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 95 | G6-MAT-7 | Sıcaklık yarışı: 25 maçın %40'ı buzda: kaç maç? | 10 | 40 yazıldı | `E_L095_YUZDE` |
| 96 | G6-MAT-7 | 2/5'e eşit kale | %40 | %25 seçildi | `E_L096_DONUSUM` |
| 97 | G6-MAT-6 | 9 sıcak süt 4 oyuncuya | 9/4 litre | 4/9 yazıldı | `E_L097_KESIR` |
| 98 | G6-MAT-8 | Top 0,045 km kaydı: kaç m? | 45 m | 450 m verildi | `E_L098_BIRIM` |

### 4.3 Batan Taşlar: Buz Kalıpları

- Geçiş (bu duraktan önce): havada asılı taşlar.
- Eylem: Kurala uyan kalıba zıplar; yanlışı kırılır.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Buz kalıpları.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 99 | G6-MAT-2 | 9'a bölünen kalıp: 2 7▢ için rakam | 0 (çift olsun diye) | yalnız son rakama bakıldı | `E_L099_DOKUZ` |
| 100 | G6-MAT-2 | 3'e bölünen ama 6'ya bölünmeyen kalıp | tek olan | çift seçildi | `E_L100_IKI` |
| 101 | G6-MAT-2 | 5'e bölünen en büyük iki basamaklı kalıp | 95 | 90 seçildi | `E_L101_BUYUK` |
| 102 | G6-MAT-2 | Kalansız 8'e bölünen: 100, 104, 110, 114 | 104 | çift yeter sanıldı | `E_L102_CIFT` |

### 4.4 Çit Çiftliği

- Geçiş (bu duraktan önce): sayı köprüsü.
- Eylem: Çit parçalarını dizip ağılı kapatır.
- Tekrarda değişen: Kenar boyları ve parçalar.
- Görsel/ses: Çit, koyun sesi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 103 | G6-MAT-8 | Ağılın üç kenarı 3 m, 250 cm, 4 m: toplam m | 9,5 m | cm çevrilmeden toplandı | `E_L103_BIRIM` |
| 104 | G6-MAT-8 | 12 m çit, 80 cm'lik parçalar: kaç parça? | 15 | birim çevrilmedi | `E_L104_BIRIM` |
| 105 | G6-MAT-4 | 24 m ve 36 m kenara eşit aralıkla en az direk: aralık | 12 m | 6 m seçildi | `E_L105_BUYUK` |
| 106 | G6-MAT-9 | Dört eş kenar toplam 36 m: bir kenar | 9 m | 32 yazıldı | `E_L106_CIKAR` |

### 4.5 Canavar Meydanı: Kartoplar

- Geçiş (bu duraktan önce): iki yollu geçit.
- Eylem: Kartopuna yazılı küpü atar.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Kardan canavar.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 107 | G6-MAT-4 | 10 ve 15 dakikada bir çığ: birlikte | 30. dakika | 25 verildi | `E_L107_TOPLA` |
| 108 | G6-MAT-3 | 100'ün asal çarpanları | 2,2,5,5 | 10 bırakıldı | `E_L108_BILESIK` |
| 109 | G6-MAT-7 | 48 kartopunun 5/6'sı | 40 | 8 verildi | `E_L109_PARCA` |
| 110 | G6-MAT-7 | %12,5 = hangi kesir? | 1/8 | 1/12 seçildi | `E_L110_DONUSUM` |

### 4.6 İki Gölge

- Geçiş (bu duraktan önce): bayraklı parkur.
- Eylem: Aynı olayın iki gölgesinden birlikte olan anı seçer.
- Tekrarda değişen: Aralıklar.
- Görsel/ses: İki gölge, ay ışığı.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 111 | G6-MAT-4 | 6 ve 14 adımda bir iz: ortak ilk adım | 42 | 84 verildi | `E_L111_KATBUYUK` |
| 112 | G6-MAT-4 | İki yol 45 ve 60: en uzun eş adım | 15 | 5 seçildi | `E_L112_BUYUK` |
| 113 | G6-MAT-2 | İkisinin de 4'e bölündüğü ayak izi çifti | 128 ve 256 | 130 seçildi | `E_L113_SONIKI` |
| 114 | G6-MAT-6 | İki gölge 7 m'yi 2 ve 5 parçaya böler: kısa parça | 7/5 m | 7/2 seçildi | `E_L114_KIYAS` |

### 4.7 Kasa: Buz Kasası

- Geçiş (bu duraktan önce): zıplama platformu.
- Eylem: Seçeneksiz tuşlar.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Buz kaplı kasa.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 115 | G6-MAT-9 | ▢ − 27 = 35 | 62 | 8 yazıldı | `E_L115_TERS` |
| 116 | G6-MAT-4 | 9 ile 12'nin en küçük ortak katı | 36 | 108 yazıldı | `E_L116_CARP` |
| 117 | G6-MAT-7 | 350'nin %8'i | 28 | 8 yazıldı | `E_L117_YUZDE` |
| 118 | G6-MAT-8 | 2 m 7 cm = kaç cm? | 207 | 27 yazıldı | `E_L118_BASAMAK` |

### 4.8 Patron: Dev Kartopu

- Geçiş (bu duraktan önce): dünyanın oyuncağı (buz).
- Eylem: Yuvarlanan kartopundan kaçar, sonra küp verir.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Dev kartopu.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 119 | G6-MAT-9 | 2▢ + 14 = 50: ▢ | 18 | 32 verildi | `E_L119_BOL` |
| 120 | G6-MAT-8 | 1,5 km yolu 300 m'lik atlayışlarla: kaç atlayış? | 5 | birim çevrilmedi | `E_L120_BIRIM` |

## Dünya 5: Lav Ocağı

### 5.1 TNT Duvarı: Lav Kapısı

- Geçiş (bu duraktan önce): havada asılı taşlar.
- Eylem: Gizli parçalı duvarı sayıp patlatır.
- Tekrarda değişen: Parça boyları.
- Görsel/ses: Kor taş, patlama.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 121 | G6-MAT-3 | İki duvar parçası 7×6 ve 7×4: toplam (ortak çarpanla) | 7×10 = 70 | yalnız bir parça sayıldı | `E_L121_EKSIK` |
| 122 | G6-MAT-3 | 72 blok kaç farklı dikdörtgen olur? Eksik olanı bul: 1×72, 2×36, 3×24, 4×18, 6×12, ▢ | 8×9 | 7 ile denendi | `E_L122_CARPAN` |
| 123 | G6-MAT-4 | 30×45 duvar: kare taş sayısı (en büyük taşla) | 6 | taş kenarı cevap sanıldı | `E_L123_SAYI` |
| 124 | G6-MAT-9 | Duvar 5 sıra, her sıra ▢ blok, toplam 65 | 13 | 60 verildi | `E_L124_CIKAR` |

### 5.2 Açı Kapısı (konu: uzunluk ve oran)

- Geçiş (bu duraktan önce): sayı köprüsü.
- Eylem: Kapının kolunu doğru ölçüye ayarlar. Açı çıktısı BECERI.md’de doğrulanmadığı için bu levellerde uzunluk ve kesir sorulur.
- Tekrarda değişen: Ölçüler.
- Görsel/ses: Dönen lav kapısı.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 125 | G6-MAT-8 | Kol 1,2 m; 75 cm itildi: kalan cm | 45 | birim çevrilmedi | `E_L125_BIRIM` |
| 126 | G6-MAT-6 | Tam tur 4 eş parça: 3 parçası kesirle | 3/4 | 4/3 yazıldı | `E_L126_KESIR` |
| 127 | G6-MAT-7 | Kapı %75 açık: hangi kesir? | 3/4 | 7/5 seçildi | `E_L127_DONUSUM` |
| 128 | G6-MAT-7 | Kapının 2/3'ü 80 cm: tamamı | 120 cm | 80'in 2/3'ü alındı | `E_L128_TERS` |

### 5.3 Canavar Meydanı: Kor Canavarlar

- Geçiş (bu duraktan önce): iki yollu geçit.
- Eylem: Küpü kora değmeden taşır.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Kor canavarlar.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 129 | G6-MAT-4 | 16, 24 ve 40'ı birden bölen en büyük | 8 | 4 seçildi | `E_L129_BUYUK` |
| 130 | G6-MAT-3 | 126'nın asal çarpanları | 2,3,3,7 | 9 bırakıldı | `E_L130_BILESIK` |
| 131 | G6-MAT-7 | Kalorifer 250 kütüğün %18'ini yaktı | 45 | 18 yazıldı | `E_L131_YUZDE` |
| 132 | G6-MAT-9 | ▢ + ▢ + ▢ = 57 (eş): ▢ | 19 | 54 verildi | `E_L132_GRUP` |

### 5.4 Sihirli Kare

- Geçiş (bu duraktan önce): bayraklı parkur.
- Eylem: Boş karelere taş koyup her satırı aynı toplama getirir.
- Tekrarda değişen: Verilen taşlar.
- Görsel/ses: Parlayan taş kare.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 133 | G6-MAT-9 | Satır toplamı 15: 8 + ▢ + 6 | 1 | 29 yazıldı | `E_L133_TOPLA` |
| 134 | G6-MAT-9 | Sütun: ▢ + 5 + 9 = 18 | 4 | 32 yazıldı | `E_L134_TOPLA` |
| 135 | G6-MAT-8 | Satır 1 m: 40 cm + 0,35 m + ▢ | 25 cm | birim karıştı | `E_L135_BIRIM` |
| 136 | G6-MAT-6 | Satır toplamı 1: 1/4 + 2/4 + ▢ | 1/4 | 3/4 seçildi | `E_L136_KESIR` |

### 5.5 Geğirme Makinesi: Ocak

- Geçiş (bu duraktan önce): zıplama platformu.
- Eylem: İki adımlı kuralı bulup sayı besler.
- Tekrarda değişen: Kural.
- Görsel/ses: Ocak makinesi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 137 | G6-MAT-9 | ×5 kuralı: çıkış 75 için giriş | 15 | 80 verildi | `E_L137_ILERI` |
| 138 | G6-MAT-9 | 4→9, 7→15, 10→▢ | 21 | 20 verildi (+10 sanıldı) | `E_L138_KURAL` |
| 139 | G6-MAT-7 | Makine yarısını alıyor, sonra %10'unu: giren 200 | 90 | yüzde baştaki sayıdan alındı | `E_L139_TABAN` |
| 140 | G6-MAT-9 | Ters yol: ÷3 sonra −4 çıktı 6; giriş | 30 | 2 verildi | `E_L140_SIRA` |

### 5.6 Sandık Avı: Kor Sandıkları

- Geçiş (bu duraktan önce): dünyanın oyuncağı (lav karosu).
- Eylem: Doğru sandığı açar.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Kor sandık.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 141 | G6-MAT-7 | 2/5 + %30 kaç yüzde? | %70 | %32 yazıldı | `E_L141_DONUSUM` |
| 142 | G6-MAT-6 | 11 altın külçe 4 eşe: her pay | 11/4 | 4/11 | `E_L142_KESIR` |
| 143 | G6-MAT-7 | 120 ₺'ye %15 zam | 138 ₺ | 135 verildi | `E_L143_ARTIS` |
| 144 | G6-MAT-7 | 9 L yağ 3/4 L şişelere | 12 | 6,75 verildi | `E_L144_CARP` |

### 5.7 Futbol: Volkan Kupası

- Geçiş (bu duraktan önce): havada asılı taşlar.
- Eylem: Lav parçasından kaçıp şut atar.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Volkan sahası.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 145 | G6-MAT-7 | 40 penaltının 32'si gol: yüzde kaç? | %80 | %32 | `E_L145_YUZDE` |
| 146 | G6-MAT-4 | Forvet 3, kaleci 4 maçta bir ödül: birlikte ilk maç | 12 | 7 | `E_L146_TOPLA` |
| 147 | G6-MAT-8 | Saha 0,09 km: kaç cm? | 9000 | 900 | `E_L147_BIRIM` |
| 148 | G6-MAT-9 | Gol sayısı ▢ × 3 + 2 = 17 | 5 | 15 verildi | `E_L148_SIRA` |

### 5.8 Patron: Ateş Şeritleri

- Geçiş (bu duraktan önce): sayı köprüsü.
- Eylem: Şeritlerden zıplar, sonra küp verir.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Ateş ejderi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 149 | G6-MAT-4 | 8 ve 14 saniyelik iki ateş şeridi birlikte ne zaman? | 56 | 112 | `E_L149_CARP` |
| 150 | G6-MAT-7 | Ejderin 300 canının %45'i gitti: kalan | 165 | 135 | `E_L150_KALAN` |

## Dünya 6: Yıldız İstasyonu

### 6.1 Uçan Canavar: Uzaylılar

- Geçiş (bu duraktan önce): iki yollu geçit.
- Eylem: Düşük yer çekiminde zıplayıp küp verir.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Uzaylı, süzülme.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 151 | G6-MAT-3 | 97, 91, 87 içinden asal | 97 | 91 asal sanıldı | `E_L151_BILESIK` |
| 152 | G6-MAT-4 | 20 ve 28'in en küçük ortak katı | 140 | 560 | `E_L152_CARP` |
| 153 | G6-MAT-2 | Hem 3'e hem 4'e bölünen: 132, 134, 142 | 132 | yalnız çift seçildi | `E_L153_CIFT` |
| 154 | G6-MAT-7 | 5/8'e en yakın yüzde: %58, %62,5, %80 | %62,5 | %58 | `E_L154_DONUSUM` |

### 6.2 Terazi: Ay Terazisi

- Geçiş (bu duraktan önce): bayraklı parkur.
- Eylem: Yıldız ağırlıklarla dengeyi kurar.
- Tekrarda değişen: Yükler.
- Görsel/ses: Uzay terazisi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 155 | G6-MAT-9 | 5▢ = 85 | 17 | 80 | `E_L155_CIKAR` |
| 156 | G6-MAT-9 | ▢ + ▢ + 12 = ▢ + 30: ▢ | 18 | 9 | `E_L156_DENGE` |
| 157 | G6-MAT-9 | İki kefede 3x + 4 ve 25: x | 7 | 29/3 yazıldı | `E_L157_SIRA` |
| 158 | G6-MAT-8 | Sol 1,25 kg yerine uzunluk şeridi: 2,5 m = 180 cm + ▢ | 70 cm | 2,5 cm sanıldı | `E_L158_BIRIM` |

### 6.3 Canavar Kafesleri: Modüller

- Geçiş (bu duraktan önce): zıplama platformu.
- Eylem: Eş modüller kurup kapıyı açar.
- Tekrarda değişen: Sayılar.
- Görsel/ses: İstasyon modülü.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 159 | G6-MAT-4 | 42 pil, 56 tüp eş kutulara: en çok kaç kutu? | 14 | 7 | `E_L159_BUYUK` |
| 160 | G6-MAT-4 | Her kutuda kaç pil, kaç tüp? | 3 ve 4 | toplam 7 yazıldı | `E_L160_ICERIK` |
| 161 | G6-MAT-3 | Kutuları 2×▢×7 = 42 düzeninde diz | 3 | 21 | `E_L161_EKSIK` |
| 162 | G6-MAT-6 | 14 tüp suyu 6 astronota | 14/6 | 6/14 | `E_L162_KESIR` |

### 6.4 Kasa: Kara Kutu

- Geçiş (bu duraktan önce): dünyanın oyuncağı (düşük yer çekimi).
- Eylem: İki sayılı şifreyi seçeneksiz tuşlar.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Kara kutu, bip.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 163 | G6-MAT-4 | EBOB(64,80) ve EKOK(4,6) art arda | 16 sonra 12 | ikisi karıştı | `E_L163_KARIS` |
| 164 | G6-MAT-7 | %35'i 63 olan sayı | 180 | 22 yazıldı | `E_L164_TERS` |
| 165 | G6-MAT-8 | 3 km 40 m = kaç m? | 3040 | 340 | `E_L165_BASAMAK` |
| 166 | G6-MAT-9 | 4▢ − 9 = 47 | 14 | 38/4 yazıldı | `E_L166_SIRA` |

### 6.5 Batan Taşlar: Yıldız Kareleri

- Geçiş (bu duraktan önce): havada asılı taşlar.
- Eylem: Kurala uyan yıldız karesine zıplar.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Işıklı kare.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 167 | G6-MAT-2 | 6'ya ve 5'e bölünen kare: 90, 85, 96, 75 | 90 | 96 seçildi | `E_L167_BES` |
| 168 | G6-MAT-2 | Rakam toplamı 9'un katı olup çift olan: 738, 729, 741 | 738 | 729 | `E_L168_IKI` |
| 169 | G6-MAT-2 | "4'e bölünür" diyen yanlış kareyi bul | son iki rakamı bölünmeyen | son rakama bakıldı | `E_L169_SONIKI` |
| 170 | G6-MAT-2 | 3'e bölünen dört kareden rota: başlangıçtan bitişe | yalnız 3 katları | bir yanlış kare geçildi | `E_L170_ROTA` |

### 6.6 Kim Yaptı: İstasyon Dosyası

- Geçiş (bu duraktan önce): sayı köprüsü.
- Eylem: İpuçlarından doğru kapsülü açar.
- Tekrarda değişen: İpuçları.
- Görsel/ses: Kapsüller, alarm.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 171 | G6-MAT-7 | Yakıtın %40'ı kalan kapsül: 2/5, 1/4, 4/5 | 2/5 | 4/5 | `E_L171_DONUSUM` |
| 172 | G6-MAT-6 | 3 oksijen 7 kişiye: hangi kayıt doğru? | 3/7 | 7/3 | `E_L172_KESIR` |
| 173 | G6-MAT-8 | En uzun kablo: 0,4 km, 390 m, 4100 cm | 0,4 km | 4100 cm sayıca büyük diye seçildi | `E_L173_BIRIM` |
| 174 | G6-MAT-9 | x + 45 = 100 diyen mürettebat: x | 55 | 145 | `E_L174_TOPLA` |

### 6.7 Canavar Meydanı: Son Ziyafet

- Geçiş (bu duraktan önce): iki yollu geçit.
- Eylem: Sırayla iki koşullu küp verir.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Bütün canavar türleri.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 175 | G6-MAT-3 | Asal olup 20 ile 30 arasında iki küp | 23 ve 29 | 27 verildi | `E_L175_BILESIK` |
| 176 | G6-MAT-4 | 12'nin katı ve 100'e en yakın küçük sayı | 96 | 108 | `E_L176_SINIR` |
| 177 | G6-MAT-7 | %25 indirimli 240 ₺, sonra 30 ₺ kupon | 150 ₺ | indirim sırası karıştı | `E_L177_SIRA` |
| 178 | G6-MAT-9 | Ortalama değil toplam: ▢ + 2▢ = 45: ▢ | 15 | 22,5 yazıldı | `E_L178_GRUP` |

### 6.8 Patron: Yıldız Kareleri

- Geçiş (bu duraktan önce): bayraklı parkur.
- Eylem: Yanan karelerden kaçar, sonra küp verir.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Uzay devi.

| Level | Çıktı | Örnek görev | Doğru cevap / ölçüt | Yanlış nedeni | Hata kodu |
|---|---|---|---|---|---|
| 179 | G6-MAT-4 | 18, 24 ve 30'u bölen en büyük sayı | 6 | 3 | `E_L179_BUYUK` |
| 180 | G6-MAT-9 | 3▢ + 8 = 80 | 24 | 72 verildi | `E_L180_BOL` |
