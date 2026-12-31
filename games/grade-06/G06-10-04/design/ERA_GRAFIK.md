# ERA grafik tablosu (30 teknik) — Takım Menajeri

Kendi WebGL1 çizicisi (boyalı 2.5D). Kit: game/era-graphics.js (ortak kopya, değiştirilmedi). Ölçüt: soruyu ya da dokunulacak şeyi örten, kare süresi isteyen etki kapalı.

| # | Teknik | Durum |
|---|---|---|
| 1 | Procedural Noise | Kullanıldı: ağaç gölgesi lekeleri (kit noiseField) ve zemin çizicisinde kaldırım tonu; çim dokusu boyalı resim |
| 2 | Normal Mapping | N/A: boyalı resim kartlarında ışık hesabı yok |
| 3 | Roughness Map | N/A: parlak yüzey yok |
| 4 | Ambient Occlusion | Uyarlandı: ayak altı temas gölgesi |
| 5 | Soft Directional Shadows | Uyarlandı: yumuşak gövde gölgeleri ve sahada kayan ağaç gölgesi; gerçek gölge haritası yok |
| 6 | High Poly Mesh / LOD | N/A: 3B model yok |
| 7 | Clearcoat | N/A: boyalı görünüm |
| 8 | Planar Reflection | N/A: yansıtan zemin yok |
| 9 | Volumetric Fog | N/A: uzaklık pusu uzak katman resminde boyalı |
| 10 | Motion Blur | N/A: çocuk topu net görmeli; hız atağında çizgi izi var |
| 11 | Emissive Bloom | Uyarlandı: akşam ve gece lambalarında toplamalı hâle |
| 12 | ACES Filmic Tone Mapping | N/A: renkler resimde hazır, ayrı ton eşleme onları soldurur |
| 13 | HDRI Lighting | N/A: ışık hesabı yok |
| 14 | PBR Materials | N/A: ışık hesabı yok |
| 15 | Subsurface Scattering | N/A: ışık hesabı yok |
| 16 | Caustics | N/A: su yüzeyi yok |
| 17 | GPU Particles | N/A: GPU parçacığı yok; toz bulutları 2B üst tuvalde çizilir, sayısı sınırlı (60) |
| 18 | Color Grading | Kullanıldı: sahne üstünde tek renk havası ve kenar koyuluğu; ışık seçimine göre sahne tonu |
| 19 | Global Illumination | N/A: ışık resimde pişmiş |
| 20 | Fresnel Rim Light | N/A: karakterler ince dış çizgiyle zeminden ayrılıyor |
| 21 | Depth of Field | N/A: top ve oyuncular her uzaklıkta net olmalı |
| 22 | Camera Damping | Kullanıldı: 1 - exp(-k·dt) |
| 23 | Squash and Stretch | Kullanıldı: sevinç, röveşata ve kafa zıplamasında uzar, yere inince yassılır |
| 24 | Coyote Time | N/A: zıplama yok |
| 25 | Hitstop + Impact | Kullanıldı: şutta 60 ms durma ve kısa çizgiler; azaltılmış harekette kapalı, beyaz çakma yok |
| 26 | Decals | Kullanıldı: kayma izi, en çok 14, 6 sn'de silinir |
| 27 | GPU Instancing | N/A: nesne sayısı az, WebGL1 tek tek çizim kare bütçesinde |
| 28 | Vertex Wind | Kullanıldı: ağaç, ot ve çalı tepeleri; azaltılmış harekette durur |
| 29 | Gerstner Waves | N/A: deniz yok |
| 30 | Secondary Motion | N/A: resim kartlarında ayrı saç/atkı parçası yok |
