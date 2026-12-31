# Beceri tablosu

Yalnız yapılmış izler. Görev kimliği sabittir; yalnız düzeni değişen tekrarlar aynı kimliği taşır.

| İz | Görev kimliği | Aile (levelId:stepId) | Doğrulanmış çıktı | Ölçtüğü tek beceri | Kritik adım | Hata kodları |
|---|---|---|---|---|---|---|
| 1 | IZ-ORNEK | — (ölçülmez) | G6-FEN-18 | örnek ve veri kaydı | deftere üç ölçüm | — |
| 1 | IZ-TAHMIN | L01:yansiyan | G6-FEN-18 | normal verildiğinde yansıyan ışını çizme | yakmadan önceki çizim | E_SURFACE, E_SAME_SIDE, E_BEHIND, E_ANGLE |
| 1 | IZ-NORMAL | L01:normal, L01:yansiyan | G6-FEN-18 | normali aynaya dik çizip yansıyanı ondan kurma | normal + ışın çizimi | E_NORMAL ve üstteki dördü |
| 1 | IZ-KUR | L01:ayna | G6-FEN-18 | ilişkiyi tersine kullanma: normali iki yolun ortasına getirme | iki aynanın açısı, tek yakış | E_MIRROR |
| 1 | (neden) | L01:neden | G6-FEN-18 | kendi yanlışının nedenini tanıma | yanlıştan sonra | E_REASON |
| 2 | IZ-GERI | L02:yansiyan, L02:kanit | G6-FEN-18 | hedefe giden yansıyan yoldan gelen ışını geriye doğru çizme | yakmadan önceki çizim | E_SURFACE, E_SAME_SIDE, E_BEHIND, E_ANGLE, E_NORMAL |
| 3 | IZ-KAYIP | L03:ayna, L03:kanit | G6-FEN-18 | aynayı normali iki yolun ortasına gelecek biçimde kurma | açı seçimi, tek yakış | E_MIRROR, E_NORMAL |
| 4 | IZ-SIL | L04:denetim, L04:yansiyan, L04:kanit | G6-FEN-18 | çizilmiş üç yansımadan yasaya uymayanı bulup doğrusunu çizme | yanlışı silme, sonra çizme (normaller yardımlı turda görünür) | E_CHECK, E_NORMAL ve açı kodları |
| 5 | IZ-NOT | L05:lamba, L05:yansiyan, L05:kanit | G6-FEN-18 | yüzeyle yapılan açıyı normalle gelme açısına çevirme | lambayı yerleştirme | E_SURFACE, E_ANGLE, E_NORMAL ve çizim kodları |
| 6 | IZ-ORTAK | L06:ayna, L06:kanit | G6-FEN-18 | tek aynayı iki ayrı gelen-yansıyan çifti için kurma (yeni durum) | açı seçimi | E_MIRROR, E_NORMAL |

İz 2-6'da yanlış yakıştan sonra metin seçtirilmez: çocuk işaretli aynanın normalini kendisi çizer (stepId `kanit`), doğrusu gösterilir, aynı görev yeni düzende yardımla tekrarlanır. İz 1 nedeni hâlâ cümle seçtirir.

Altı iz de yalnız FB.6.4.2 ölçer. FB.6.4.1 (yüzeyler) henüz yapılmış bir izde yok.
Yapılan farklı görev: 8 (IZ-TAHMIN, IZ-NORMAL, IZ-KUR, IZ-GERI, IZ-KAYIP, IZ-SIL, IZ-NOT, IZ-ORTAK); IZ-ORNEK ölçülmez. Düzen değişen turlar tekrardır.
