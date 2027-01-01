# ERA grafik kiti — 30 teknik (G06-02-18)

Kit: `game/era-graphics.js` (değiştirilmedi). Kullanılan kit işlevleri: `profile`, `configureRenderer`, `configureDirectionalShadow`, `summarizeFrameTimes`.

| # | Teknik | Durum | Nasıl / gerekçe |
|---|---|---|---|
| 1 | Procedural Noise | kullanıldı | kaya biçimi, yamaç, deniz, lav, kül yumağı dokusu |
| 2 | Normal Mapping | kullanıldı | kaya ve külde doku yüksekliğinin ekran türevinden kabartma; giysi ve karşı kayada bumpMap |
| 3 | Roughness Map | N/A | kül, kaya ve giysi mat; sabit pürüzlülük yeterli, ek doku örneği kare süresine yük |
| 4 | Ambient Occlusion | kullanıldı | kaya köşe renklerine pişmiş girinti gölgesi; SSAO yok |
| 5 | Soft Directional Shadows | kullanıldı | alçak güneş, yolcuyu izleyen gölge kutusu |
| 6 | High Poly Mesh | kullanıldı | kaynaşık köşeli kayalar üç boyda; LOD yerine 90 m'lik dilimlerle görünmeyen kayalar çizilmez |
| 7 | Clearcoat | N/A | cilalı yüzey yok |
| 8 | Planar Reflection | N/A | deniz uzakta, gökyüzü yansıması gölgelendiricide; köşedeki dikiz aynası yansıma değil ikinci kameradır |
| 9 | Volumetric Fog | kısmen | üstel uzaklık sisi; kül gerçek hacim değil, sıralı yumuşak yumaklar (tablet bütçesi) |
| 10 | Motion Blur | N/A | hareket hassasiyeti ve okunurluk |
| 11 | Emissive Bloom | N/A | ek tam ekran geçişi p95 bütçesini aşma riski; lav parlaklığı malzemede |
| 12 | ACES Filmic Tone Mapping | kullanıldı | `configureRenderer` |
| 13 | HDRI Lighting | N/A | gökyüzü kodla çizilir; yarımküre ışığı kullanıldı |
| 14 | PBR Materials | kullanıldı | MeshStandardMaterial: metal kiriş, kaya, kumaş |
| 15 | Subsurface Scattering | N/A | çıplak ten görünmüyor |
| 16 | Caustics | N/A | su altı yok |
| 17 | GPU Particles | N/A | parçacık sayısı küçük; işlemci tarafında yeterli |
| 18 | Color Grading | N/A | ısı konusunda renkler bozulmasın; ışık renkleriyle ayarlandı |
| 19 | Global Illumination | kısmen | yalnız HemisphereLight |
| 20 | Fresnel Rim Light | kullanıldı | yolcu ve kayalar |
| 21 | Depth of Field | N/A | soru nesnesi ve cetvel bulanmamalı |
| 22 | Camera Damping | kullanıldı | kare hızından bağımsız izleme |
| 23 | Squash and Stretch | kullanıldı | inişte diz yayı; ölçülen kirişe uygulanmaz |
| 24 | Coyote Time | kullanıldı | `surus.js` 0,1 s ve zıplama belleği; üç düşüşten sonra 0,28 s / 0,4 s |
| 25 | Hitstop | N/A | düşüş doğrudan gevşek gövdeye geçer, donma eklenmedi |
| 26 | Decals | kullanıldı | tahtanın açtığı iz |
| 27 | GPU Instancing | kullanıldı | kayalar ve kül |
| 28 | Vertex Wind | N/A | bitki, bayrak yok |
| 29 | Gerstner Waves | N/A | deniz çok uzakta; gürültü normali yeterli |
| 30 | Secondary Motion | kullanıldı | kalça yayı, gevşek gövde |
