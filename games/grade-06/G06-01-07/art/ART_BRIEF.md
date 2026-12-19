# ART_BRIEF — G06-01-07 Pizza İmparatorluğu (3D pilot, TASLAK 2026-12-19)

Not: Ortak `docs/art/ART_BIBLE.md` henüz yok (ortak dosya; platform sahibi Claude yazar). Bu brief `tools/skills/masal-art-bible/references/PROMPT_TEMPLATES.md` ORTAK + MAT aksanı ile yazıldı; ART_BIBLE onaylanınca yeniden denetlenir.

- Ders / aksan paleti: MAT / `#fff7e6 #f6d7a7 #7a2e12 #c8462b #e9b44c #3a6357 #163346 #fbf4da` (ga.json `look.palette`)
- Seviye planı kaynağı: `docs/PIZZA_GDD.md`, `design/levels.json` (birim 1–4: eş parça, denk kesir, sadeleştirme, toplama)
- Oyuncunun rolü ve dünya: Mahalle pizzacısının şefi; sıcak, temiz bir pizzacı tezgâhında siparişleri eş dilimlerle hazırlar.
- Bölge: tek sahne — pizzacı tezgâhı (arka duvar: taş fırın, raflar; ön: ahşap tezgâh, pizza tahtaları; sağda müşteri).
- Karakterler: 4 farklı müşteri (çocuk/genç/yetişkin/yaşlı, gerçek kişi değil), her biri nötr + mutlu poz (2.5D kart).
- Kodla çizilecek doğruluk öğeleri: dilim kesimleri, eş/eş olmayan parçalar, seçilen/toplam sayacı, sipariş kesri, bıçak düğmeleri. Görsellere **kesim çizgisi, rakam, yazı gömülmez**; pizza dokusu bütün (kesilmemiş) üretilir ve kod tarafından kama geometrisine eşlenir.
- Konuya özgü görsel riskler: pizzada hazır dilim çizgisi (yanlış parça sayısı algısı) → yasak; yamuk/oval pizza (eş parça algısını bozar) → kesme betiği tam daireye kırpar; malzemelerin bir yöne yığılması (eş parçalar eşit görünmez) → "evenly distributed" istenir.

## Varlık listesi
| ad | tür | adet | boyut | alfa | kullanım yeri |
|---|---|---|---|---|---|
| pizza-round | decal (üstten) | 1 | ~1024² | kesme ile | yuvarlak pizza kama üst yüzü |
| pizza-tray | decal (üstten) | 1 | ~1024² | kesme ile | tepsi pizza dilim üst yüzü |
| tex-wood | tex-tile | 1 | 1024² | yok | tezgâh ve pizza tahtası |
| tex-tile | tex-tile | 1 | 1024² | yok | arka duvar karoları |
| backdrop-kitchen | sky/arka plan | 1 | ~1536×1024 | yok | arka duvar (fırın, raflar) — kodla fırın/raf çizilmez (ikileme yok) |
| card-customers | card-sheet 4×2 | 1 | hücre ≥256 | yeşil anahtar | müşteri 2.5D kartları (nötr/mutlu) |

## Doku bütçesi tahmini
6 doku, oyunda WebP ≤1024 px: GPU ≈ 6 × 4 MB = ~24 MB (masal-3d-kit bütçesi 96 MB altında).
