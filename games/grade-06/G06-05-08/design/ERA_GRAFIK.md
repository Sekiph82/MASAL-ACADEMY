# ERA grafik — 30 teknik (G06-05-08)

Kit: `game/era-graphics.js` (profile + configureRenderer). Hareket azaltma tercihinde sarsıntı, kamera yatışı, rüzgâr çizgisi ve çim salınımı kapanır. `?kalite=` ile profil seçilir; yazılım çiziciyle çözünürlük yarıya iner ve gölge kapanır.

Önce/sonra: oyun yeni olduğu için aynı sahnenin "önce" karesi yoktur. Gerçek tablet ölçülmedi.

| # | Teknik | Durum | Gerekçe |
|---|---|---|---|
| 1 | Procedural Noise | kullanıldı | koruluk lekeleri ve arazi tonu kodla |
| 2 | Normal Mapping | N/A | boyalı düz stil; ek doku maliyeti |
| 3 | Roughness Map | N/A | malzemeler sabit pürüzlülük |
| 4 | Ambient Occlusion | N/A | AO geçişi yok; tablet maliyeti |
| 5 | Soft Directional Shadows | kısmen | güneş gölgesi yalnız yakın nesnelerde; PCF (three.js PCFSoft kaldırdı) |
| 6 | High Poly Mesh | N/A | uzaktan görülen dünya; düşük çokgen bilinçli |
| 7 | Clearcoat | kullanıldı | pilot kaskı/giysisi |
| 8 | Planar Reflection | N/A | su parıltısı shader ile |
| 9 | Volumetric Fog | N/A | üstel sis ve bulut kartları yeterli |
| 10 | Motion Blur | N/A | hız rüzgâr çizgileriyle; okunurluk |
| 11 | Emissive Bloom | N/A | bloom geçişi yok; paket ışığı eklemeli sprite |
| 12 | ACES Filmic Tone Mapping | kullanıldı | ERA kiti configureRenderer |
| 13 | HDRI Lighting | kısmen | boyalı gökyüzünden PMREM ortam ışığı |
| 14 | PBR Materials | kısmen | pilot, uçak, modeller PBR; uzak evler Lambert |
| 15 | Subsurface Scattering | N/A | ince organik yüzey yok |
| 16 | Caustics | N/A | su üstten görülür |
| 17 | GPU Particles | N/A | az sayıda rüzgâr çizgisi |
| 18 | Color Grading | N/A | palet doku ve ışıkta |
| 19 | Global Illumination | N/A | tablet maliyeti |
| 20 | Fresnel Rim Light | kısmen | küre atmosfer kenarı |
| 21 | Depth of Field | N/A | hedef net görünmeli |
| 22 | Camera Damping | kullanıldı | takip kamerası yumuşatılır |
| 23 | Squash and Stretch | N/A | insan figürü; gövde duruşları |
| 24 | Coyote Time | N/A | zıplama yok; yakalamada ikinci yavaş tutuş var |
| 25 | Hitstop + Impact Frames | N/A | çarpma beyaz ekran; şiddet görüntüsü yok |
| 26 | Decals | N/A | iz gerektiren olay yok |
| 27 | GPU Instancing | kullanıldı | ev, ağaç, çim, çiçek |
| 28 | Vertex Wind | kullanıldı | yakın çim ve çiçek |
| 29 | Gerstner Waves | kısmen | üç dalga toplamı (yatay kaydırmasız) |
| 30 | Secondary Motion | kullanıldı | kanat zarı, paket kurdelesi, paraşüt açılışı |
