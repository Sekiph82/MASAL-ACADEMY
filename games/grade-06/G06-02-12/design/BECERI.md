# Beceri tablosu

Yalnız yapılmış izler. Görev kimliği sabittir; yalnız düzeni değişen tekrarlar aynı kimliği taşır.

| İz | Görev kimliği | Aile (levelId:stepId) | Doğrulanmış çıktı | Ölçtüğü tek beceri | Kritik adım | Hata kodları |
|---|---|---|---|---|---|---|
| 1 | IZ-ORNEK | — (ölçülmez) | G6-FEN-18 | örnek ve veri kaydı | deftere üç ölçüm | — |
| 1 | IZ-TAHMIN | L01:yansiyan | G6-FEN-18 | normal verildiğinde yansıyan ışını çizme | yakmadan önceki çizim | E_SURFACE, E_SAME_SIDE, E_BEHIND, E_ANGLE |
| 1 | IZ-NORMAL | L01:normal, L01:yansiyan | G6-FEN-18 | normali aynaya dik çizip yansıyanı ondan kurma | normal + ışın çizimi | E_NORMAL ve üstteki dördü |
| 1 | IZ-KUR | L01:ayna | G6-FEN-18 | ilişkiyi tersine kullanma: normali iki yolun ortasına getirme | iki aynanın açısı, tek yakış | E_MIRROR |
| 1 | (neden) | L01:neden | G6-FEN-18 | kendi yanlışının nedenini tanıma | yanlıştan sonra | E_REASON |

Seviye tek çıktı ölçer (FB.6.4.2). FB.6.4.1 bu izde sayılmaz.
