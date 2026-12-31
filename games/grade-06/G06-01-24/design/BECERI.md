# Beceri tablosu

| Seviye | Görev kimliği (ailesi) | Çıktı | Ölçülen TEK beceri | Kritik adım | Hata kodları |
|---|---|---|---|---|---|
| L01, L02 | G06-01-24-T01-v* | G6-MAT-8 | farklı birimdeki uzunlukları aynı birimde toplama | m → cm çevirme | E_BIRIM, E_KISA, E_UZUN |
| L03, L04 | G06-01-24-T02-v* | G6-MAT-4 | en küçük ortak kat | katları karşılaştırma | E_KAT_DEGIL, E_KAT_KUCUK_DEGIL |
| L05, L06 | G06-01-24-T03-v* | G6-MAT-2 | 6 ile bölünebilme | 2 ve 3 ölçütünü birlikte uygulama | E_BOL_UC, E_BOL_IKI, E_BOL_HIC |
| L07, L08 | G06-01-24-T04-v* | G6-MAT-4 | en büyük ortak bölen (adım 1); paylaşım içeriği (adım 2, aynı çıktı) | en büyük ortak bölen | E_BOL_DEGIL, E_BOL_BUYUK_DEGIL, E_SEPET_ICI |
| L09 | G06-01-24-T05-v* | G6-MAT-8 | eksik uzunluğu birim çevirerek bulma | çıkarmadan önce çevirme | E_KALAN |
