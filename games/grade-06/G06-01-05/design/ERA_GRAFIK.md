# ERA grafik standardı — 30 teknik (G06-01-05)

Motor: Three.js (WebGL). Ortak kit game/era-graphics.js: profil ve configureRenderer kullanılır.

| # | Teknik | Durum | Nerede / neden |
|---|---|---|---|
| 1 | Soft Directional Shadows | kullanıldı | Güneş ışığı, 1536 gölge haritası (dunya.js); yalnız yakın nesneler gölge düşürür |
| 2 | High Poly Mesh / LOD | kullanıldı | Uzak ev kutuya döner, uzak eşya çizilmez; tüy katları yalnız yakın sahnelerde |
| 3 | Clearcoat | kullanıldı | Meyveler ve mandalina |
| 4 | Planar Reflection | kullanıldı | Islak taşta yansıma (dunya.js mirror) |
| 5 | Volumetric Fog | mesafe sisi | Doğrusal sis; gerçek hacimsel sis tablet maliyeti için yok |
| 6 | Motion Blur | N/A | Meyve sayımını bulandırır |
| 7 | Emissive Bloom | N/A | Tam ekran geçişi yok; demetlerde eklemeli ışık halesi |
| 8 | ACES Tone Mapping | kullanıldı | configureRenderer |
| 9 | Ambient Occlusion | N/A | Pişmiş ya da ekran uzayı AO yok; gölge ve yarımküre ışığı |
| 10 | Screen Space Reflections | N/A | Düzlemsel yansıma yeterli |
| 11 | Normal Mapping | N/A | Taş dokusu renk haritasında; normal haritası üretilmedi |
| 12 | Procedural Noise | kullanıldı | Su dalgacığı, su birikintisi, samur kürkü (boyalı doku) |
| 13 | HDRI Lighting | kullanıldı | Gökyüzü görselinden PMREM ortam ışığı |
| 14 | PBR Materials | kullanıldı | Standard/Physical malzemeler |
| 15 | Subsurface Scattering | yaklaşık | Meyvede kendi renginden hafif iç ışık |
| 16 | Caustics | N/A | Su altı sahnesi yok |
| 17 | GPU Particles | kısmen | Damlalar Points; hareket CPU'da (220 parça) |
| 18 | Color Grading | N/A | Renkler malzemede ayarlandı |
| 19 | Global Illumination | yaklaşık | HemisphereLight |
| 20 | Fresnel | kısmen | Yalnız su yüzeyinde; karakterde tüy kabuğu ayırır |
| 21 | Depth of Field | N/A | Sayılacak meyve bulanmamalı |
| 22 | Camera Damping | kullanıldı | 1 − exp(−k·dt) |
| 23 | Squash and Stretch | kullanıldı | Samurun iniş ve zıplaması; sayılan meyveye uygulanmaz |
| 24 | Coyote Time | kullanıldı | 0,1 sn; zıplama basışı 0,12 sn hatırlanır |
| 25 | Hitstop + Impact | yerine ağır çekim | Çarpmada 1,6 sn yavaşlama; beyaz çakma yok |
| 26 | Decals | N/A | İz bırakmak gerekmiyor |
| 27 | GPU Instancing | kullanıldı | Bütün meyveler iki InstancedMesh; sabit sahne yol dilimi başına birleştirilmiş tek çizim |
| 28 | Vertex Wind | N/A | Bayrak ve flamalar sabit; sonraki adım |
| 29 | Gerstner Waves | N/A | Liman suyu durgun; dalga normalden verilir |
| 30 | Secondary Motion | kullanıldı | Kuyruk, atkı, sallanan meyve kulesi |

Koşu bütçesi (bilgisayarda, 1400×876, bütün geçişler birlikte): en çok yaklaşık 265 bin üçgen ve 250 çizim (iskeletli samur, 2027-01-02). İlk ölçüm 1,1 milyon üçgen ve 700 çizimdi. Gerçek tablette (SM-X810) başarım ölçülmedi.
