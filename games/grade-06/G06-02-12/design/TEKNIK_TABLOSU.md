# 30 grafik tekniği (docs/ERA_GAME_GRAPHICS.md)

Oyun 2B Canvas, kuşbakışı: açıların doğru okunması için 3B’ye taşınmadı. Kit: `configureCanvas2D`, `summarizeFrameTimes`. Azaltılmış harekette salınım ve zerreler durur.

| # | Teknik | Durum |
|---|---|---|
| 1 | Procedural Noise | N/A: zemin boyalı resim; üretilmiş gürültü gerekmiyor |
| 2 | Normal Mapping | N/A: 2B kuşbakışı canvas, ışıklandırılan 3B yüzey yok |
| 3 | Roughness Map | N/A: 2B; pürüzlülük doku haritasıyla değil, büyüteçte yüzeyin kesit çizgisiyle gösterilir (ders içeriği) |
| 4 | Ambient Occlusion | Kullanıldı: nesne ve karakter altında koyu temas gölgesi (2B yaklaşık) |
| 5 | Soft Directional Shadows | Kısmen: kaydırılmış yarı saydam gölge; yönlü ışık yok |
| 6 | High Poly Mesh | N/A: 3B model yok |
| 7 | Clearcoat | N/A: 3B malzeme yok |
| 8 | Planar Reflection | N/A: gerçek yansıma oyunun ölçtüğü şey; süs yansıması öğretimi bozar |
| 9 | Volumetric Fog | N/A: sis ışın açısını okumayı zorlaştırır; karanlık örtüsü ve ışık delikleri kullanılıyor |
| 10 | Motion Blur | N/A: ölçüm sahnesinde bulanıklık istenmez |
| 11 | Emissive Bloom | Kullanıldı: ışın ve fenerde toplamalı (lighter) parıltı |
| 12 | ACES Tone Mapping | N/A: 2B canvas; bilimsel görünüm korunur |
| 13 | HDRI Lighting | N/A: 2B |
| 14 | PBR Materials | N/A: 2B; metal, taş, kâğıt boyalı kesitle ayrılır |
| 15 | Subsurface Scattering | N/A: 2B |
| 16 | Caustics | N/A: su dersinde yanlış ışık ağı ölçümü karıştırır |
| 17 | GPU Particles | N/A: az sayıda gece zerresi canvas ile çizilir |
| 18 | Color Grading | N/A: ışık dersinde renk kaydırılmaz |
| 19 | Global Illumination | N/A: 2B |
| 20 | Fresnel Rim Light | N/A: 2B; dokunulacak yer kesik halkayla gösterilir |
| 21 | Depth of Field | N/A: bütün tahta net okunmalı |
| 22 | Camera Damping | N/A: sabit kamera |
| 23 | Squash and Stretch | Kısmen: karakterler nefes alır, ışık varınca sıçrar; ölçülen nesneye uygulanmaz |
| 24 | Coyote Time | N/A: zıplama yok |
| 25 | Hitstop + Impact Frames | N/A: çarpma yok; süre baskısı olmayan düşünme oyunu |
| 26 | Decals | Kısmen: tebeşir çizgisi ve işaret halkaları canvas çizimi |
| 27 | GPU Instancing | N/A: tek 2B canvas |
| 28 | Vertex Wind | N/A: 2B |
| 29 | Gerstner Waves | N/A: gölet boyanmış durgun/dalgalı su şeridi (st_calm, st_wave) ile gösterilir; üstünde ince bir hesaplanmış çizgi ve kurala göre eğimi gelen kısa yüzey parçaları vardır. Gerstner dalgası ışın eğimlerini okunmaz yapardı |
| 30 | Secondary Motion | N/A: tek parça karakter resmi |
