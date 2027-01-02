# ERA grafik — 30 teknik (G06-05-08)

Kit: `game/era-graphics.js` (profile + configureRenderer). Hareket azaltma tercihinde sarsıntı, kamera yatışı, rüzgâr çizgisi ve çim salınımı kapanır. `?kalite=` ile profil seçilir; yazılım çiziciyle çözünürlük yarıya iner ve gölge kapanır.

Önce/sonra: oyun yeni olduğu için aynı sahnenin "önce" karesi yoktur. Gerçek tablet ölçülmedi.

| # | Teknik | Durum | Gerekçe |
|---|---|---|---|
| 1 | Procedural Noise | kullanıldı | arazi kabartısı, koruluk ve toprak lekeleri, sırtlar kodla |
| 2 | Normal Mapping | N/A | boyalı düz stil; ek doku maliyeti |
| 3 | Roughness Map | N/A | malzemeler sabit pürüzlülük |
| 4 | Ambient Occlusion | kısmen | yüklemede köşelere pişirilen vadi karartısı ve tepe gölgesi; ekran uzayı AO yok |
| 5 | Soft Directional Shadows | kısmen | yakında gerçek güneş gölgesi; uzakta pişmiş tepe gölgesi, ev altı yumuşak leke, dalıcının koşan gölgesi |
| 6 | High Poly Mesh | N/A | uzaktan görülen dünya; düşük çokgen bilinçli |
| 7 | Clearcoat | kullanıldı | pilot kaskı/giysisi |
| 8 | Planar Reflection | N/A | su parıltısı shader ile |
| 9 | Volumetric Fog | N/A | üstel sis ve bulut kartları yeterli |
| 10 | Motion Blur | N/A | hız rüzgâr çizgileriyle; okunurluk |
| 11 | Emissive Bloom | N/A | bloom geçişi yok; paket ışığı ve pencereler kendinden ışıklı |
| 12 | ACES Filmic Tone Mapping | kullanıldı | ERA kiti configureRenderer |
| 13 | HDRI Lighting | kısmen | boyalı gökyüzünden PMREM ortam ışığı |
| 14 | PBR Materials | kısmen | pilot, uçak, modeller PBR; arazi ve evler Lambert |
| 15 | Subsurface Scattering | N/A | ince organik yüzey yok |
| 16 | Caustics | N/A | su üstten görülür |
| 17 | GPU Particles | N/A | az sayıda rüzgâr çizgisi |
| 18 | Color Grading | kısmen | uzak sırtlar mavileşir ve pusa karışır; gölgeler mavi, ışık sıcak |
| 19 | Global Illumination | N/A | tablet maliyeti |
| 20 | Fresnel Rim Light | kısmen | küre atmosfer kenarı |
| 21 | Depth of Field | N/A | hedef net görünmeli |
| 22 | Camera Damping | kullanıldı | takip kamerası yumuşatılır |
| 23 | Squash and Stretch | N/A | insan figürü; gövde duruşları |
| 24 | Coyote Time | N/A | zıplama yok; yakalamada ikinci yavaş tutuş var |
| 25 | Hitstop + Impact Frames | N/A | çarpma beyaz ekran; şiddet görüntüsü yok |
| 26 | Decals | kullanıldı | ev altı temas lekesi, dalıcının yer gölgesi |
| 27 | GPU Instancing | kullanıldı | ağaç, kaya, araba, çim; evler parça başına tek ağ |
| 28 | Vertex Wind | kullanıldı | yakın çim ve çiçek |
| 29 | Gerstner Waves | N/A | su düz yüzey; dalgacık normalden, kıyı köpüğü ve güneş pulu gölgelendiricide |
| 30 | Secondary Motion | kullanıldı | kanat zarı, paket kurdelesi, paraşüt açılışı |

## Manzara (manzara.js)
Her yer bir "place" tanımından kurulur (arazi işlevi, kıyı, renkler, sokak yükseltileri, orman, sırt katmanları): Boğaz oyunda; yüksek dağ vadisi `?gorunum=dag` deneme görünümünde. Ev atlası Codex ImageGen (art/imagegen-manzara.json). Ağaç kartları ProcThreeTree selvi ve elma ağacından yüklemede çizilir.
