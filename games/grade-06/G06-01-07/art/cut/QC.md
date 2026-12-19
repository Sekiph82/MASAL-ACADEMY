# QC — G06-01-07 3D görselleri (2026-12-19, ajan denetimi; sahip onayı bekliyor)

| görsel | boyut (taslak → oyun) | metin/rakam/logo | kesim çizgisi/ölçü gömülü mü | not |
|---|---|---|---|---|
| pizza-round | 1254² → 1024² webp | yok | yok (bütün pizza) | tam daire, malzemeler eşit dağılmış; kesimler geometriden |
| pizza-tray | 1484×1060 → 1024² (dikdörtgen 1024×731) | yok | yok | oran 1.633 → 1.4'e yatay %14 sıkıştırma (UV birebir olsun diye); pepperoni hafif oval |
| tex-wood | 1254² → 1024² | yok | — | dikiş betikle ölçülmedi; tezgâh ekran görüntülerinde (tekrar 3.2×2.2) belirgin dikiş görülmedi |
| backdrop-kitchen | 1536×1024 | yok | — | fırın + raflar resimde → kodla fırın/raf çizilmez (ikileme yok) |
| card-customers | 1774×887 → 1600×800 RGBA | yok | — | 4×2 eşit hücre; krom anahtar temiz; nötr/mutlu pozlar; kurgusal kişiler |
| tex-tile | 1254² | yok | — | kullanılmadı (arka plan duvarı içeriyor) |

Doğruluk öğeleri (dilim sayısı, eş parça, sayaçlar, sipariş kesri, bıçak sayıları) görsellerde YOK; tamamı kod (Three.js geometri + DOM).
