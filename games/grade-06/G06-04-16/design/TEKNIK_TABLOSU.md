# 30 grafik tekniği (docs/ERA_GAME_GRAPHICS.md)

Motor: MIT opus-demos «Out on a limb» (three.js). Kitten kare süresi ölçümü (`summarizeFrameTimes`) ve uyarlanır çözünürlük kullanılır; kaynağın ışık zinciri korunur. Tablette ölçülmedi.

| # | Teknik | Durum |
|---|---|---|
| 1 | Procedural Noise | Kullanıldı: yer, kabuk, eşya gölgelendiricisinde gürültü (kaynak + props.js) |
| 2 | Normal Mapping | Kullanıldı: kabuk ve eşyada pürüz (bump) |
| 3 | Roughness Map | Kısmen: eşyada malzeme türüne göre parlaklık; ayrı doku yok |
| 4 | Ambient Occlusion | Kullanıldı: yaprak/döküntü köşe karartması, nesne altında leke gölge |
| 5 | Soft Directional Shadows | Kullanıldı: ağaç örtüsü ve yakın gölge haritaları (yazılım çiziminde kapalı) |
| 6 | High Poly Mesh | Kısmen: kaynak ağaçları ayrıntı düzeyli; kendi eşyalarımız az çokgen |
| 7 | Clearcoat | N/A: orman malzemelerinde cila yok |
| 8 | Planar Reflection | N/A: dere yansıması kare süresini artırır |
| 9 | Volumetric Fog | Kullanıldı: kaynakta ışık huzmeleri ve sis (yazılım çiziminde kapalı) |
| 10 | Motion Blur | N/A: eşya seçerken bulanıklık okumayı bozar |
| 11 | Emissive Bloom | Kullanıldı: kaynağın parıltı geçişi |
| 12 | ACES Tone Mapping | Benzeri kullanıldı: AgX ton eğrisi (kaynak) |
| 13 | HDRI Lighting | N/A: güneş + gök rengi yeter |
| 14 | PBR Materials | Kısmen: kaynağın kendi aydınlatma modeli; standart PBR yok |
| 15 | Subsurface Scattering | Kısmen: yapraklarda arkadan ışık yaklaşığı (kaynak) |
| 16 | Caustics | N/A: ders konusu değil |
| 17 | GPU Particles | Kullanıldı: ışık zerreleri ve düşen yapraklar gölgelendiricide |
| 18 | Color Grading | Kullanıldı: gündüz/sis/gece renk ve doygunluk ayarı |
| 19 | Global Illumination | N/A: gök/yer rengiyle yarımküre yaklaşığı |
| 20 | Fresnel Rim Light | Kullanıldı: seçilebilir nesnede kenar ışığı |
| 21 | Depth of Field | N/A: aranan nesne ve yazı net kalmalı |
| 22 | Camera Damping | Kullanıldı: baş yaylı izler (sincap, kuş) |
| 23 | Squash and Stretch | N/A: birinci şahıs; inişte görüntü çökmesi var |
| 24 | Coyote Time | N/A: sincap yalnız bilerek sıçrar, dalda tutunur |
| 25 | Hitstop + Impact Frames | N/A: düşüşte yuvarlanma ve yer görüntüsü kullanılıyor |
| 26 | Decals | N/A |
| 27 | GPU Instancing | Kullanıldı: yaprak, eğrelti, döküntü, kanat tüyleri |
| 28 | Vertex Wind | Kullanıldı: yaprak ve eğrelti salınımı |
| 29 | Gerstner Waves | N/A: küçük dere, düz akış dokusu |
| 30 | Secondary Motion | Kısmen: kanat tüyleri çırpışa göre esner |
