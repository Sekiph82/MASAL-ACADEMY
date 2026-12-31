# Matematik Adası: kalan leveller (yalnız plan)

Sahip kuralı: önce bütün oyunlar. 20 farklı görev oynanır (T01–T20, `game/content.js`); aşağıdaki 160 görev sonra yapılır. Hiçbiri oyunda henüz yoktur.

## Sayı

| Oynanan farklı görev | Planlanan yeni farklı görev | Toplam farklı görev hedefi | MEB sorusu (ayrı) |
|---|---|---|---|
| 20 | 160 | 180 | 20 hedef; bağlı soru yok, resmî kaynak ve kullanım hakkı doğrulanmadan eklenmez |

Tekrarlar (aynı görevin yeni sayıları, yardımsız doğru olana kadar art arda) 20’ye ve 180’e sayılmaz.

## Her level için ortak

- Sıra: aynı ailenin yeni biçimleri, o ailenin oynanan görevinden sonra gelir.
- Cevap dünyada bir eylemdir (taşı, kır, zıpla, kol çek); ekranda cevap düğmesi yoktur.
- Yanlışta dünya sonucu gösterir, kart tek cümleyle nedenini söyler; can gitmez, kurulan şey kaybolmaz. Cevabın ve parçaların yeri değişir.
- MEB yeri: her beş görevlik durak bitince site içi MEB durağı (`masal-bridge.js`); özgün görev MEB diye gösterilmez.
- Seçenekli yazılmış satırlar (“hangisi”) oyunda ayrı taşlar, sandıklar ya da kollar olarak durur; 4’ten az seçenek verilmez. “Ör.” yazan satırlarda ölçüt yapım sırasında tek cevaba indirilir ve birim testiyle doğrulanır.
- Örnek cevaplar elle yazıldı; yapılırken her biri birim testinde bağımsız hesapla yeniden doğrulanacak.

## T01 Metre köprüsü · G6-MAT-8 (MAT.6.1.8)

- Eylem: Kalası taşıyıp boşluğa bırakır, kolu çeker.
- Tekrarda değişen: Boşluk ve kalas boyları, kalasların yeri.
- Görsel/ses: Kalas, ip korkuluk; tahta sesi.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 21 | Boşluk 280 cm; kalaslar metre yazılı | 1,2 m + 1,6 m | `E_T01_BIRIM` |
| 22 | Boşluk 3 m: tam üç kalasla kapat | 0,9 m + 110 cm + 100 cm | `E_T01_UZUN` |
| 23 | Bir kalas çakılı (85 cm), boşluk 2 m: kalanı koy | 115 cm (0,75 m + 40 cm) | `E_T01_KISA` |
| 24 | İki köprüden uzun olanı onar: 2,05 m ve 210 cm | 210 cm olan | `E_T01_BIRIM` |
| 25 | Boşluk 2450 mm; kalaslar cm | 120 + 80 + 45 cm | `E_T01_BIRIM` |
| 26 | Yanlış dizilmiş köprüdeki fazla kalası geri al | Toplamı 2,4 m yapan üçü kalır | `E_T01_UZUN` |
| 27 | En az kalasla 3,5 m | 200 + 150 cm | `E_T01_KISA` |
| 28 | Aynı boydan 5 kalasla 4 m: hangi boy? | 80 cm | `E_T01_KISA` |

## T02 Obur'un ortak katı · G6-MAT-4 (MAT.6.1.4)

- Eylem: Kasaları alıp Obura atar, kolu çeker.
- Tekrarda değişen: Sepet büyüklükleri.
- Görsel/ses: Obur, meyve kasası; yutma/püskürtme sesi.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 29 | 3, 4 ve 6’lı sepetlere sığan en az meyve | 12 | `E_T02_DEGIL` |
| 30 | 30’dan büyük ilk ortak kat (4 ve 6) | 36 | `E_T02_KUCUK` |
| 31 | 8 ve 12 için ikinci ortak kat | 48 | `E_T02_KUCUK` |
| 32 | Obur 50’den az, 6 ve 7’ye sığan sayı istiyor | 42 | `E_T02_DEGIL` |
| 33 | 5 ve 9 sepetinden kaç tane dolar? | 9 ve 5 sepet (45 meyve) | `E_T02_DEGIL` |
| 34 | 2 artan meyveyle: 4 ve 5’e bölünen +2 | 22 | `E_T02_DEGIL` |
| 35 | Sosis 10’lu, ekmek 8’li: en az kaç paket ekmek? | 5 | `E_T02_KUCUK` |
| 36 | Önerilen 48 meyveden daha küçüğü var mı (6, 8)? | 24 | `E_T02_KUCUK` |

## T03 6'ya bölünen taşlar · G6-MAT-2 (MAT.6.1.2)

- Eylem: Doğru taşa zıplar.
- Tekrarda değişen: Taş sayıları ve yerleri.
- Görsel/ses: Sayılı taş; çatlama/batma sesi.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 37 | Yalnız 4 ile bölünen taş yolu (134, 232, 318, 422) | 232 | `E_T03_UC` |
| 38 | Yalnız 3 ile bölünen ama 6’ya bölünmeyen | Tek olan (ör. 231) | `E_T03_IKI` |
| 39 | 5 ve 2’ye birlikte bölünen (245, 370, 512, 625) | 370 | `E_T03_HIC` |
| 40 | 9’a bölünen taşlar (234, 243 dışı yanlış seçenekli) | Rakam toplamı 9’un katı | `E_T03_UC` |
| 41 | İki doğru taşlı sıra: ikisine de bas | Ör. 312 ve 504 | `E_T03_HIC` |
| 42 | “Çift ama 6’ya bölünmez” taşını kır | Ör. 254 | `E_T03_IKI` |
| 43 | Dört basamaklı: 6’ya bölünen (1236, 1242, 2315, 3004) | 1236 ve 1242 | `E_T03_UC` |
| 44 | Kalanı 0 olan köprü: 6’lık adımlarla 6’dan 60’a | 6, 12, 18 … 60 | `E_T03_HIC` |

## T04 Ortak sepetler · G6-MAT-4 (MAT.6.1.4)

- Eylem: Kasaları sepete taşır, kolu çeker.
- Tekrarda değişen: Meyve sayıları.
- Görsel/ses: Sepet, elma/armut kasası.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 45 | 36 ceviz, 48 fındık: en çok kaç paket? | 12 | `E_T04_BUYUK` |
| 46 | Üç çeşit 12, 18, 30: en çok sepet | 6 | `E_T04_BOLMEZ` |
| 47 | 45 kız balığı, 60 mavi: her akvaryumda kaç? | 3 ve 4 | `E_T04_ICERIK` |
| 48 | İpler 24 m ve 40 m: en uzun eş parça | 8 m | `E_T04_BUYUK` |
| 49 | 24 m ve 40 m ipten kaç parça çıkar? | 8 | `E_T04_ICERIK` |
| 50 | “6 sepet” diyen haklı mı (48, 72)? | Hayır, 24 olur | `E_T04_BUYUK` |
| 51 | 54 elma eşit sepetlere: seçeneklerden bölmeyeni kır | Bölen olmayan sayı | `E_T04_BOLMEZ` |
| 52 | İki gemiye 28 ve 42 sandık, eş kafile | 14 | `E_T04_BOLMEZ` |

## T05 Yarım köprü · G6-MAT-8 (MAT.6.1.8)

- Eylem: Eksik boyu kalaslarla tamamlar.
- Tekrarda değişen: Toplam, duran parça, birim.
- Görsel/ses: Kırık köprü; ağaç sesi.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 53 | 4 m köprünün 1750 mm’si duruyor | 225 cm | `E_T05_KALAN` |
| 54 | İki yandan 0,8 m ve 90 cm duruyor, toplam 3 m | 130 cm | `E_T05_KALAN` |
| 55 | Köprü 2 katı: 130 cm’lik iki eş açıklık | 2 × 130 cm | `E_T05_KALAN` |
| 56 | Fazla uzun köprüden 45 cm’lik parçayı sök | Toplam 3,15 m kalır | `E_T05_KALAN` |
| 57 | 5 m’den 3 kalas × 120 cm sonrası kalan | 140 cm | `E_T05_KALAN` |
| 58 | Kalanı tek kalasla: 2,5 m − 1850 mm | 65 cm | `E_T05_KALAN` |
| 59 | Hangi iki parça eksiği kapatır (3 m − 210 cm)? | 50 + 40 cm | `E_T05_KALAN` |
| 60 | Ölçüm yazısı yanlış tabelayı düzelt | Kalan = toplam − duran | `E_T05_KALAN` |

## T06 İki fener · G6-MAT-4 (MAT.6.1.4)

- Eylem: Doğru saniyenin kolunu çeker.
- Tekrarda değişen: Fener süreleri.
- Görsel/ses: Sarı ve mavi fener; çan.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 61 | Üç fener 2, 3, 4 sn: ilk birlikte | 12. sn | `E_T06_KAT` |
| 62 | 1 dakikada kaç kez birlikte (6, 10)? | 2 | `E_T06_SIRA` |
| 63 | Şimdi birlikte yandılar; sonraki (9, 15) | 45. sn | `E_T06_KAT` |
| 64 | 20’den sonraki ilk ortak an (4, 6) | 24. sn | `E_T06_SIRA` |
| 65 | Gemi 12 dk, sandal 18 dk: birlikte dönüş | 36. dk | `E_T06_KAT` |
| 66 | Çanlar 5 ve 8 sn: ikinci buluşma | 80. sn | `E_T06_SIRA` |
| 67 | Hangi ikinci fener 24. saniyede 8’lik ile buluşur ama 12’de buluşmaz? | Ör. 24 sn’lik | `E_T06_KAT` |
| 68 | Fener saatini ayarla: ilk buluşma 30 olsun (6 ve ?) | 10 ya da 15 | `E_T06_KAT` |

## T07 Asal kapı · G6-MAT-3 (MAT.6.1.3)

- Eylem: Asal sandıkları kırar, kolu çeker.
- Tekrarda değişen: Sayılar.
- Görsel/ses: Sayılı sandık, taş kapı.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 69 | 1–20 arası asal sandıklar | 2,3,5,7,11,13,17,19 | `E_T07_EKSIK` |
| 70 | Tuzak: 1, 9, 15, 21, 2 | Yalnız 2 | `E_T07_BILESIK` |
| 71 | 30 ile 40 arasındaki asallar | 31, 37 | `E_T07_EKSIK` |
| 72 | Bileşik sandıkları kır (ters görev) | Asal olmayanlar | `E_T07_BILESIK` |
| 73 | “Her tek sayı asal” yazan tabelayı çürüt | 9, 15 ya da 21 sandığı | `E_T07_BILESIK` |
| 74 | En büyük iki basamaklı asal sandık | 97 | `E_T07_EKSIK` |
| 75 | İki asalın toplamı 24 olan sandık çifti | 5+19, 7+17 ya da 11+13 | `E_T07_TOPLAM` |
| 76 | Çift asal sandığı bul | 2 | `E_T07_BILESIK` |

## T08 Eksik rakam taşı · G6-MAT-2 (MAT.6.1.2)

- Eylem: Rakam küpünü boşluğa takar.
- Tekrarda değişen: Basamaklar.
- Görsel/ses: Taş yuva, rakam küpü.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 77 | 4▢2: 9 ile bölünsün | 3 | `E_T08_DOKUZ` |
| 78 | 7▢0: hem 3 hem 10 | 2, 5 ya da 8 | `E_T08_DOKUZ` |
| 79 | ▢36: 4 ve 9 | 1…9 içinden 9 | `E_T08_DOKUZ` |
| 80 | 15▢: 6 ile bölünsün | 0 ya da 6 | `E_T08_DOKUZ` |
| 81 | 2▢4▢: 5 ve 9 (birler 0 ya da 5) | (3,0), (7,5)… | `E_T08_DOKUZ` |
| 82 | 8▢5: 3 ile bölünsün ama 9 ile değil | 2 ya da 8 | `E_T08_DOKUZ` |
| 83 | Verilen üç küpten hangisi uymaz? | Toplamı 9’un katı yapmayan | `E_T08_DOKUZ` |
| 84 | En küçük uygun rakam: 6▢3, 3 ile | 0 | `E_T08_DOKUZ` |

## T09 Asal parça makinesi · G6-MAT-3 (MAT.6.1.3)

- Eylem: Asal küpleri makineye atar.
- Tekrarda değişen: Hedef sayı.
- Görsel/ses: Makine, asal küp.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 85 | 48’i kur | 2·2·2·2·3 | `E_T09_CARPIM` |
| 86 | 100’ü kur | 2·2·5·5 | `E_T09_CARPIM` |
| 87 | Verilen 2·3·7 ile hangi sayı çıkar? | 42 | `E_T09_CARPIM` |
| 88 | 90 için eksik küp: 2·3·▢·5 | 3 | `E_T09_CARPIM` |
| 89 | 4 küpüyle kurulan 72’yi düzelt | 2·2·2·3·3 | `E_T09_BILESIK` |
| 90 | İki makineden aynı sayı hangisi? | Asal küpleri aynı olan | `E_T09_CARPIM` |
| 91 | Yalnız iki küple 35 | 5·7 | `E_T09_CARPIM` |
| 92 | En çok küple 64 | 2 altı kez | `E_T09_BILESIK` |

## T10 Döşeme avlusu · G6-MAT-4 (MAT.6.1.4)

- Eylem: Karo boyunu seçer, karoları taşır.
- Tekrarda değişen: Avlu kenarları.
- Görsel/ses: Avlu, kare karo.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 93 | 42 × 56 avlu: en büyük karo | 14 m | `E_T10_KARO` |
| 94 | 42 × 56 için karo sayısı | 12 | `E_T10_SAYI` |
| 95 | Karo 4 m ise 12 × 20 avluya kaç? | 15 | `E_T10_SAYI` |
| 96 | Hangi karo 15 × 25 avluya sığmaz? | 3 m (25’i bölmez) | `E_T10_KARO` |
| 97 | Üç avlu 12, 18, 24 kenarlı eş karo | 6 m | `E_T10_KARO` |
| 98 | En az karoyla 16 × 40 | 8 m, 10 karo | `E_T10_KARO` |
| 99 | Kenar direkleri: 24 × 36 çevresine en seyrek eş aralık | 12 m | `E_T10_KARO` |
| 100 | Verilen 30 karo hangi avluyu tam kaplar? | Alanı 30·karo alanı ve kenarları bölünen | `E_T10_SAYI` |

## T11 Yüzdelik iskele · G6-MAT-7 (MAT.6.1.7)

- Eylem: Parçaları iskeleye dizer.
- Tekrarda değişen: Boy ve yüzde.
- Görsel/ses: İskele tahtası; su sesi.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 101 | 200 cm’nin %60’ı | 120 cm | `E_T11_KISA` |
| 102 | %75’i biten 4 m iskelede kalan | 100 cm | `E_T11_UZUN` |
| 103 | 150 cm, %20 daha uzat | 180 cm | `E_T11_KISA` |
| 104 | İki iskele: 240’ın %25’i mi 180’in %40’ı mı uzun? | %40 (72 cm) | `E_T11_KISA` |
| 105 | 60 cm, iskelenin %15’i: tamamı kaç? | 400 cm | `E_T11_KISA` |
| 106 | %10’luk eş tahtalarla %70 kur (boy 350 cm) | 7 tahta = 245 cm | `E_T11_UZUN` |
| 107 | Yüzdeyi söyle: 500 cm’nin 125 cm’si bitti | %25 | `E_T11_KISA` |
| 108 | %5’lik tırabzan: 8 m’nin | 40 cm | `E_T11_UZUN` |

## T12 Fıçı doldurma · G6-MAT-7 (MAT.6.1.7)

- Eylem: Kovaları fıçıya taşır.
- Tekrarda değişen: Litre ve kova kesri.
- Görsel/ses: Fıçı, kova; dökme sesi.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 109 | 5 L, 1/2 L kova | 10 | `E_T12_KOVA` |
| 110 | 6 L, 2/3 L kova | 9 | `E_T12_KOVA` |
| 111 | 3/4 L suyu 1/8 L bardaklara | 6 | `E_T12_KOVA` |
| 112 | 7/2 L, 1/2 L kova | 7 | `E_T12_KOVA` |
| 113 | 12 L, 3/2 L kova | 8 | `E_T12_KOVA` |
| 114 | 4 L için 8 kova gittiyse kova kaç litre? | 1/2 L | `E_T12_KOVA` |
| 115 | 2/5 L kovadan 15 tane kaç litre? | 6 L | `E_T12_KOVA` |
| 116 | İki kovadan hangisi daha az seferde doldurur? | Büyük kesirli olan | `E_T12_KOVA` |

## T13 Balık paylaşımı · G6-MAT-6 (MAT.6.1.6)

- Eylem: Dilimleri tabağa koyar.
- Tekrarda değişen: Balık ve martı sayısı.
- Görsel/ses: Balık dilimi, martı.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 117 | 2 balık 5 martı: birine | 2/5 | `E_T13_PAY` |
| 118 | 7 balık 4 martı (tam + dilim) | 1 + 3/4 | `E_T13_PAY` |
| 119 | 5 ekmek 2 martı | 2 + 1/2 | `E_T13_PAY` |
| 120 | Birine 3/8 düşüyorsa 8 martıya kaç balık? | 3 | `E_T13_PAY` |
| 121 | 1/6’lık dilimlerle 4 ÷ 6 | 4 dilim = 2/3 | `E_T13_PAY` |
| 122 | Hangi paylaşım daha büyük: 3÷4 mü 4÷5 mi? | 4÷5 | `E_T13_PAY` |
| 123 | “4 ÷ 3 = 3/4” tabelasını düzelt | 4/3 | `E_T13_PAY` |
| 124 | 9 balık 12 martı: en sade dilim | 3/4 | `E_T13_PAY` |

## T14 Dengeli sal · G6-MAT-9 (MAT.6.2.1)

- Eylem: Ağırlık taşlarını kefeye koyar.
- Tekrarda değişen: Bilinen ve toplam.
- Görsel/ses: Terazi, sandık, ağırlık.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 125 | ▢ + 37 = 90 | 53 | `E_T14_DENGE` |
| 126 | 45 = ▢ + 18 | 27 | `E_T14_DENGE` |
| 127 | ▢ − 14 = 30 | 44 | `E_T14_DENGE` |
| 128 | İki kefe: ▢ + 12 = 20 + 9 | 17 | `E_T14_DENGE` |
| 129 | Üç bilinen ağırlık ve ▢ toplam 100 (25, 30, 15) | 30 | `E_T14_DENGE` |
| 130 | Dengede kalan iki taraftan da 10 kg indir | Denge sürer | `E_T14_DENGE` |
| 131 | Hangi sandık dengeler: 33, 43, 53 (▢ + 27 = 70) | 43 | `E_T14_DENGE` |
| 132 | Sözel: “bir sayının 16 fazlası 51” | 35 | `E_T14_DENGE` |

## T15 Gizli sandıklar · G6-MAT-9 (MAT.6.2.1)

- Eylem: Ağırlıkları taşıyıp bir sandığı dener.
- Tekrarda değişen: Sandık sayısı.
- Görsel/ses: Eş sandıklar.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 133 | 4▢ = 52 | 13 | `E_T15_GRUP` |
| 134 | 2▢ + 9 = 45 | 18 | `E_T15_GRUP` |
| 135 | 5▢ − 7 = 58 | 13 | `E_T15_GRUP` |
| 136 | 3▢ = ▢ + 24 | 12 | `E_T15_GRUP` |
| 137 | ▢ ÷ 6 = 7 | 42 | `E_T15_GRUP` |
| 138 | 6▢ + 4 = 100 | 16 | `E_T15_GRUP` |
| 139 | “3 eş kasa ve 12 kg = 60 kg” | 16 | `E_T15_GRUP` |
| 140 | Verilen ▢=8 hangi terazide doğru? | 8 koyunca dengelenen | `E_T15_GRUP` |

## T16 İndirimli tekne · G6-MAT-7 (MAT.6.1.7)

- Eylem: Ucuz teknenin taşına zıplar, ücreti taşır.
- Tekrarda değişen: Fiyat ve yüzde.
- Görsel/ses: İki tekne, mücevher.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 141 | 150’nin %40 indirimi | 90 | `E_T16_INDIRIM` |
| 142 | Önce %50 sonra 10 eksik mi, doğrudan %60 mı (200)? | %60 (80) | `E_T16_INDIRIM` |
| 143 | İndirim tutarını taşı: 250, %12 | 30 | `E_T16_UCRET` |
| 144 | %10 zamlı ücret: 90 | 99 | `E_T16_UCRET` |
| 145 | 72 ödendi, %10 indirimliydi: eski ücret | 80 | `E_T16_UCRET` |
| 146 | Üç tekneden en ucuzu (80 %25, 70, 100 %35) | 80 → 60 | `E_T16_INDIRIM` |
| 147 | Cebinde 45: hangi biletler alınır? | Ücreti ≤45 olanlar | `E_T16_UCRET` |
| 148 | Yüzdeyi bul: 40 yerine 34 | %15 | `E_T16_INDIRIM` |

## T17 Gelgit merdiveni · G6-MAT-8 (MAT.6.1.8)

- Eylem: Basamakları üst üste dizer.
- Tekrarda değişen: Yükseklik ve basamak boyları.
- Görsel/ses: Taş basamak, gelgit suyu.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 149 | 1,05 m yükseklik | Toplamı 1050 mm | `E_T17_KISA` |
| 150 | Su 72 cm: üstüne çıkan en alçak merdiven (mm) | Ör. 750 mm | `E_T17_KISA` |
| 151 | Yedi eş basamak 1,4 m: biri kaç mm? | 200 | `E_T17_UZUN` |
| 152 | 980 mm’den 2 cm fazla olan merdiveni kır | 1 m | `E_T17_UZUN` |
| 153 | cm ve mm karışık: 25 cm + 5 mm … | Toplam mm | `E_T17_KISA` |
| 154 | 1250 mm’yi en az basamakla | 0,7 m + 0,45 m + 10 cm | `E_T17_KISA` |
| 155 | Fazla basamağı geri al | Tam yükseklik kalır | `E_T17_UZUN` |
| 156 | İki merdivenden yüksek olanı seç: 0,9 m ve 890 mm | 0,9 m | `E_T17_KISA` |

## T18 Halat düğümü · G6-MAT-6 (MAT.6.1.6)

- Eylem: Kesir taşına zıplar, parçayı taşır.
- Tekrarda değişen: Halat boyu ve parça sayısı.
- Görsel/ses: Halat, makara.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 157 | 7 m halat 10 parça: biri kaç cm? | 70 | `E_T18_BOY` |
| 158 | 1 parçanın halata oranı (5 parça) | 1/5 | `E_T18_KESIR` |
| 159 | 3 m / 4 parça: biri kaç m? | 3/4 | `E_T18_KESIR` |
| 160 | 2 parça al: halatın kaçta kaçı (8 parça)? | 1/4 | `E_T18_KESIR` |
| 161 | Her parça 40 cm, halat 2 m: kaç parça? | 5 | `E_T18_BOY` |
| 162 | Hangi halatın parçası uzun: 5÷8 mi 3÷4 mü? | 3÷4 | `E_T18_BOY` |
| 163 | 5 m / 2 parça | 250 cm | `E_T18_BOY` |
| 164 | Makaraya 3/5 m sar | 60 cm | `E_T18_BOY` |

## T19 Top mesafesi · G6-MAT-8 (MAT.6.1.8)

- Eylem: Halka taşlarını topa koyar.
- Tekrarda değişen: Uzaklık parçaları.
- Görsel/ses: Top, hedef gemi; gürleme.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 165 | 2 km − 650 m | 1350 m | `E_T19_KM` |
| 166 | Üç parça: 0,3 km + 250 m + 0,15 km | 700 m | `E_T19_KM` |
| 167 | Gidiş dönüş 450 m | 900 m | `E_T19_KM` |
| 168 | İki gemiden yakını: 1,2 km ve 1150 m | 1150 m | `E_T19_KM` |
| 169 | Menzil 800 m, gemi 1,1 km: kaç m yaklaşmalı? | 300 | `E_T19_KM` |
| 170 | km olarak yaz: 2500 m | 2,5 km | `E_T19_KM` |
| 171 | 100 m’lik halkalarla 1,6 km | 16 halka | `E_T19_KM` |
| 172 | Top 0,05 km kısa düştü, hedef 900 m: nereye? | 850 m | `E_T19_KM` |

## T20 Kaptanın hazinesi · G6-MAT-7 (MAT.6.1.7)

- Eylem: Mücevherleri sandığa taşır.
- Tekrarda değişen: Toplam, yüzde, kişi.
- Görsel/ses: Altın sandığı, tayfa.

| Level | Örnek görev | Doğru cevap / ölçüt | Hata |
|---|---|---|---|
| 173 | 240’ın %25’i adaya, kalan 6 kişiye | 30 | `E_T20_PAY` |
| 174 | Önce 40 ayrılır, kalanın %50’si (200) | 80 | `E_T20_YUZDE` |
| 175 | Kaptan %10, kalan 9 kişiye (300) | 30 | `E_T20_PAY` |
| 176 | Bir pay 12, 5 kişi, %20 ayrıldı: toplam? | 75 | `E_T20_YUZDE` |
| 177 | İki paylaşım planından çok pay vereni seç | Kalan÷kişi büyük olan | `E_T20_PAY` |
| 178 | %60’ı verilen 150 altından kalan | 60 | `E_T20_YUZDE` |
| 179 | Artansız bölünen tayfa sayısını seç (kalan 84) | 7, 12 … | `E_T20_PAY` |
| 180 | Payın toplamın yüzde kaçı: 100 altın, %20 ada, 4 kişi | %20 | `E_T20_YUZDE` |
