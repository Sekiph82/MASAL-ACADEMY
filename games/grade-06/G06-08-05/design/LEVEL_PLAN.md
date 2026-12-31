# Seviye planı: 20 oynanır seviye

Kod GS.6.4.1 = G6-GS-6 (s.150). Lamba görevleri ve ton/ışık programda bu çıktıda yoktur: zenginleştirme.

| # | Seviye | Çocuk ne yapar | Görev sayısı | Hata kodları | GS.6.4.1 yerleştirme |
|---|---|---|---|---|---|
| 1 | Gölgede ne saklı? | Parçayı çevir, gölgedeki şeyi ortaya çıkar. (Asılı parçayı çevirir (gerekirse taşır)) | 4 | — |  |
| 2 | İki yöne dönenler | Parçayı iki yöne çevir. (Asılı parçayı çevirir (gerekirse taşır)) | 2 | — |  |
| 3 | Burarak doğrult | Çevir ve burarak simetri eksenini dik getir. (Asılı parçayı çevirir (gerekirse taşır)) | 2 | — |  |
| 4 | İki parça, iki boy | İki gölgeyi çevirip halkalara taşı. (Asılı parçayı çevirir (gerekirse taşır)) | 2 | — |  |
| 5 | Üç gölgeden üçgen | Üç gölgeyi bul ve simetrik üçgen kur, sonra Bak. (Asılı parçayı çevirir (gerekirse taşır)) | 2 | — | ✔ |
| 6 | Lamba ve boy | Lambayı yaklaştır-uzaklaştır, gölgeyi kesik çizgiye getir. (Lambayı taşır) | 2 | — |  |
| 7 | Işığın yönü | Lambayı taşı, gölgeyi kesik çizgiye düşür. (Lambayı taşır) | 2 | E_ISIK |  |
| 8 | Biçimlerden düzen | Temel biçimlerin gölgeleriyle simetrik üçgen kur, sonra Bak. (Asılı parçayı çevirir (gerekirse taşır)) | 2 | — | ✔ |
| 9 | Gölgenin sahibi | Sahibini bul, gölgeyi uydur, sonra masaya diz. (Asılı parçayı çevirir (gerekirse taşır), Nesneleri masaya/rafa sürükler) | 2 | E_BICIM | ✔ |
| 10 | İki gölge, tek lamba | Lambayı yerine getir: iki gölge birden otursun. (Lambayı taşır) | 2 | — |  |
| 11 | Rafta üçgen | Üç gölgeyi taşı, üçgen kur, sonra Bak. (Asılı parçayı çevirir (gerekirse taşır)) | 2 | E_TEPE | ✔ |
| 12 | Gerçek masa | Nesneleri masada simetrik üçgen olacak biçimde diz. (Nesneleri masaya/rafa sürükler) | 2 | E_ARALIK, E_SAYI, E_CAKISMA | ✔ |
| 13 | Bozulan denge | Yalnız kayan nesneyi oynat, dengeyi geri kur. (Nesneleri masaya/rafa sürükler) | 2 | E_DENGE | ✔ |
| 14 | Kitabın üstünde | Kitaplarla tepe kur, sonra Bak. (Nesneleri masaya/rafa sürükler) | 2 | E_AYNI | ✔ |
| 15 | Örtünün sırrı | İstenen nesneyi tepeye çıkar. (Nesneleri masaya/rafa sürükler) | 2 | — | ✔ |
| 16 | Oran ustası | Boy oranını ve üçgeni birlikte kur. (Nesneleri masaya/rafa sürükler) | 2 | E_ORAN | ✔ |
| 17 | Eskiz defteri | Taslağı kur, eksen çizgisini tepeye getir. (Nesneleri masaya/rafa sürükler) | 2 | E_EKSEN | ✔ |
| 18 | Eşleşen yanlar | Seç ve diz: iki yan eş, tepe ortada. (Nesneleri masaya/rafa sürükler) | 2 | E_ESIT | ✔ |
| 19 | Sipariş natürmort | Ismarlanan odaklı natürmortu kur. (Nesneleri masaya/rafa sürükler) | 2 | E_ODAK | ✔ |
| 20 | Galeri gecesi | Kendi natürmortunu kur, ışıklandır, çerçevele, as. (Nesneleri masaya/rafa sürükler) | 1 | E_GALERI | ✔ |

Simetrik üçgeni öğrencinin kendi yerleştirmesiyle kurduğu seviye: 13/20 (5, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20).

Kabul: gölge örtüşmesi ≥0,76 ve parmak kaldırıldıktan sonra 1 sn tutulur; parmak kayması hata sayılmaz. Kompozisyon görevlerinde "Bak" ile ölçülür, yanlışta neden kodu ve çizgi gösterilir.

Kalan 160 seviye: design/KALAN_LEVELLER.md.
