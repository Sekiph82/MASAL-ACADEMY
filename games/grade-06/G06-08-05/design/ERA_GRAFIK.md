# ERA grafik tablosu (30 teknik) — Gölge Atölyesi

Ölçüt: öğretimi (gölge okunurluğunu) bozan ya da kare süresi isteyen etki kapalıdır. Kit: game/era-graphics.js (ortak kopya, değiştirilmedi).

| # | Teknik | Durum |
|---|---|---|
| 1 | Procedural Noise | Kullanıldı: kit createNoiseMaps, duvar sıvası ve keten |
| 2 | Normal Mapping | Kullanıldı: duvar ve keten (kit haritası) |
| 3 | Roughness Map | Kullanıldı: ahşap lambri |
| 4 | Ambient Occlusion | N/A: ek geçiş kare süresi ister; köşe derinliği kenar karartmasıyla verilir |
| 5 | Soft Directional Shadows | Uyarlandı: oyunun kendisi olan tek nokta lambanın PCF gölgesi; yumuşaklık artırılmadı, gölge kenarı okunmalı |
| 6 | High Poly Mesh / LOD | N/A: oda küçük, parça geometrisi gölge biçimine göre üretilir |
| 7 | Clearcoat | N/A: porselen parçada ek parlama gölge görevini okutmaz |
| 8 | Planar Reflection | N/A: odada ayna zemin yok; ikinci çizim kare süresini ikiye katlar |
| 9 | Volumetric Fog | N/A: gölgenin kenarını bulanıklaştırır |
| 10 | Motion Blur | N/A: çocuk duruşu net görmeli |
| 11 | Emissive Bloom | Uyarlandı: lamba camında toplamalı ışık hâlesi ve çerçevede hafif ışıma; son işlem geçişi yok |
| 12 | ACES Filmic Tone Mapping | Kullanıldı: kit configureRenderer |
| 13 | HDRI Lighting (PMREM) | Kullanıldı: kodla kurulan ortamdan PMREM; pirinç ve bakır yansısı |
| 14 | PBR Materials | Kullanıldı: pirinç, bakır, demir, ahşap, porselen |
| 15 | Subsurface Scattering | N/A: ışık geçiren madde yok |
| 16 | Caustics | N/A: su ya da kırıcı cam yok |
| 17 | GPU Particles | Kullanıldı: lamba ışığında az sayıda toz |
| 18 | Color Grading | Uyarlandı: oda başına sıcak/serin renkler ve kenar karartması; ek geçiş yok |
| 19 | Global Illumination | N/A: ikinci ışık gölgeyi soldurur; dolgu ışığı yeter |
| 20 | Fresnel Rim Light | N/A: seçili parça etiket halkasıyla gösterilir |
| 21 | Depth of Field | N/A: soru nesnesi ve gölge her zaman net |
| 22 | Camera Damping | Kullanıldı: galeri yakın planına yumuşak geçiş (azaltılmış harekette anında) |
| 23 | Squash and Stretch | N/A: ölçülen parçanın biçimi bozulmamalı |
| 24 | Coyote Time | N/A: zamanlamalı atlama yok; yürüyen gölgede geniş yakalama payı var |
| 25 | Hitstop | N/A: çarpışma yok |
| 26 | Decals | Uyarlandı: gölge rengi ve duvar resimleri duvardaki boya katmanına çizilir |
| 27 | GPU Instancing | N/A: aynı nesneden çok kopya yok |
| 28 | Vertex Wind | N/A: kapalı oda |
| 29 | Gerstner Waves | N/A: su yok |
| 30 | Secondary Motion | Kullanıldı: bulunan parça hafifçe salınır, gölgesi canlanır |
