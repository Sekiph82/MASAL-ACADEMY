# Beceri tablosu

Görev kimliği sabittir; yardımsız turdaki değişmiş durum ayrı kimlik taşır (-A, -B). Her sorunun (yardımlı, -A, -B) kurala göre üretilip denetlenmiş en az dört düzeni vardır (iz başına en az 12; `design/make-layouts.cjs`). Düzenler ayrı görev sayılmaz; yalnız yanlış ya da yardımlı çözümden sonraki tekrar ölçüm, kayıtta ayrılsın diye `-T<düzen>` ekiyle yazılır (41 sayısına girmez); yanlıştan sonra aynı soru sıradaki düzende gelir, aynı düzen art arda dönmez.

| İz | Görev kimliği (yardımlı; değişen durum -A/-B) | Aile | Çıktı | Ölçtüğü tek beceri | Kritik adım | Hata kodları |
|---|---|---|---|---|---|---|
| 1 | IZ-TAHMIN, IZ-NORMAL, IZ-KUR (IZ-ORNEK ölçülmez) | L01:yansiyan, normal, ayna, kanit | G6-FEN-18 | yansıyan ışını ve normali yakmadan kurma | yakmadan önceki çizim | E_NORMAL, E_SURFACE, E_SAME_SIDE, E_BEHIND, E_ANGLE, E_MIRROR |
| 2 | IZ-GERI | L02:kural adımları, kanit | G6-FEN-18 | hedefe giden yoldan gelen ışını geriye doğru çizme | yakmadan önceki karar | E_ANGLE, E_BEHIND, E_NORMAL, E_SAME_SIDE, E_SURFACE |
| 3 | IZ-KAYIP | L03:kural adımları, kanit | G6-FEN-18 | yakmadan önce ışığın gideceği pencereyi ve gelme açısını söyleme | yakmadan önceki karar | E_ANGLE, E_MIRROR, E_NORMAL |
| 4 | IZ-SIL | L04:kural adımları, kanit | G6-FEN-18 | çizilmiş yansımaları denetleyip yanlışı yeniden çizme | yakmadan önceki karar | E_ANGLE, E_BEHIND, E_CHECK, E_NORMAL, E_SAME_SIDE, E_SURFACE |
| 5 | IZ-NOT | L05:kural adımları, kanit | G6-FEN-18 | yüzeyle ölçülen açıyı normalle açıdan ayırma | yakmadan önceki karar | E_ANGLE, E_BEHIND, E_NORMAL, E_SAME_SIDE, E_SURFACE |
| 6 | IZ-ORTAK | L06:kural adımları, kanit | G6-FEN-18 | tek aynayı iki ışın için kurma | yakmadan önceki karar | E_ANGLE, E_BEHIND, E_MIRROR, E_NORMAL, E_SAME_SIDE, E_SURFACE |
| 7 | IZ-CAKILI | L07:kural adımları, kanit | G6-FEN-18 | çakılı aynadan geriye düşünüp fener yeri ve yönünü bulma | yakmadan önceki karar | E_NORMAL, E_PATH |
| 8 | IZ-PERI | L08:kural adımları, kanit | G6-FEN-18 | iki aynayla yolu kaydırma (periskop) | yakmadan önceki karar | E_MIRROR, E_NORMAL |
| 9 | IZ-KOSE | L09:kural adımları, kanit | G6-FEN-18 | art arda iki yansımanın bütün yolunu çizme | yakmadan önceki karar | E_ANGLE, E_BEHIND, E_NORMAL, E_SAME_SIDE, E_SURFACE |
| 10 | IZ-KURCA | L10:kural adımları, kanit | G6-FEN-18 | yolu izleyip bozuk aynayı teşhis etme | yakmadan önceki karar | E_MIRROR, E_NORMAL, E_WHICH |
| 11 | IZ-TANIK | L11:kural adımları, kanit | G6-FEN-18 | yansıyan ışını kimin gözüne geleceğini bulma | yakmadan önceki karar | E_ANGLE, E_NORMAL |
| 12 | IZ-VERI | L12:kural adımları, kanit | G6-FEN-18 | kendi ölçüm tablosundan yeni açıyı bilme | ölçüm kaydı ve çizim | E_DATA, E_NORMAL |
| 13 | IZ-ADIL | L13:kural adımları, kanit | G6-FEN-18 | tek değişkeni farklı bırakan deney kurma | yakmadan önceki karar | E_ANGLE, E_BEHIND, E_FAIR, E_NORMAL, E_SAME_SIDE, E_SURFACE |
| 14 | IZ-FOLYO | L14:kural adımları, kanit | G6-FEN-17, G6-FEN-18 | pürüzlü yüzeyde her kırığın yansıyan yolunu bulma | yakmadan önceki karar | E_ANGLE, E_BEHIND, E_NORMAL, E_SAME_SIDE, E_SCATTER, E_SURFACE |
| 15 | IZ-SU | L15:kural adımları, kanit | G6-FEN-17 | yüzey eğimine göre dönen ışının yerini önceden bilme | yakmadan önceki karar | E_NORMAL, E_SCATTER |
| 16 | IZ-NOBET | L16:kural adımları, kanit | G6-FEN-17 | amaca göre düzgün ya da pürüzlü yüzey seçme | yüzey seçimi ve tahmin işaretleri | E_ANGLE, E_NORMAL, E_SCATTER, E_WHO |
| 17 | IZ-VITRIN | L17:kural adımları, kanit | G6-FEN-17 | parıltıyı açı ya da yüzeyle giderme | yakmadan önceki karar | E_ANGLE, E_BEHIND, E_NORMAL, E_SAME_SIDE, E_SCATTER, E_SURFACE, E_WHO |
| 18 | IZ-AV | L18:kural adımları, kanit | G6-FEN-17 | ışın demetine bakıp yüzeyi düzgün/pürüzlü ayırma | dört yüzeyi sepete ayırma | E_NORMAL, E_SORT |
| 19 | IZ-DOSYA | L19:kural adımları, kanit | G6-FEN-17, G6-FEN-18 | olaydan yüzeyi ve ışın yolunu çıkarma | yakmadan önceki karar | E_ANGLE, E_NORMAL, E_SCATTER, E_WHICH |
| 20 | IZ-LAB | L20:kural adımları, kanit | G6-FEN-18 | kendi bulmacasını kurup çözme | yakmadan önceki karar | E_MIRROR, E_NORMAL, E_PATH |

Her izde yanlış yakıştan sonra çocuk normali kendisi çizer (stepId `kanit`); sonra aynı soru başka bir düzenle ve yardımla yinelenir. Cümle seçtirme kalmadı (E_REASON kaldırıldı).
Farklı görev: 3 + 19×2 = 41 kimlik; oynanışta 22 farklı iş türü. Seviye (20 izlik plan birimi) sayısı 20. 180 hedefinin kalan 160’ı KALAN_LEVELLER.md içinde yazılı, yapılmadı.
