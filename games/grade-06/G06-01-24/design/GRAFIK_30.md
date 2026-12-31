# Matematik Adası — 30 teknik (docs/ERA_GAME_GRAPHICS.md)

Motor Wildblocks'tan (MIT) gelen kendi Three.js hattıdır. "Kullanıldı" = kodda bulunan teknik; bu turda yalnız bu tabloyu yazdık, yeni grafik tekniği eklenmedi. Tablet ölçümü yapılmadı.

| # | Teknik | Durum | Yer / gerekçe |
|---|---|---|---|
| 1 | Procedural Noise | Kullanıldı | tex.js, terrain.js |
| 2 | Normal Mapping | Kullanıldı | scenery.js, kit.js |
| 3 | Roughness Map | Kısmen: doku dosyası değil, gölgelendiricide hesaplanan pürüzlülük | terrain.js (roughV), props.js (buz); kit.js yalnız model dosyasında varsa haritayı kullanır |
| 4 | Ambient Occlusion | Kullanıldı (pişmiş/yaklaşık) | gfx.js, terrain.js; SSAO yok |
| 5 | Soft Directional Shadows | Kullanıldı | look.js (PCFSoft) |
| 6 | High Poly Mesh / LOD | Kullanıldı | look.js, scenery.js |
| 7 | Clearcoat | N/A | Sahnede cam ya da cilalı yüzey yok |
| 8 | Planar Reflection | N/A | Ayna/durgun su yok |
| 9 | Volumetric Fog | Yalnız mesafe sisi | look.js, sky.js; hacimsel sis tablet yükü |
| 10 | Motion Blur | N/A | Sayılar okunur kalmalı |
| 11 | Emissive Bloom | Kullanıldı | look.js |
| 12 | ACES Tone Mapping | Kullanılmadı (ACES yok) | look.js: kendi filmik eğrisi (FILMIC) son geçişte; renderer.toneMapping = NoToneMapping |
| 13 | HDRI Lighting | Kullanıldı | look.js (PMREM ortam ışığı) |
| 14 | PBR Materials | Kullanıldı | gfx.js (MeshStandardMaterial) |
| 15 | Subsurface Scattering | N/A | Ayrı yaklaşık yok |
| 16 | Caustics | N/A | Su dibi sahnesi yok |
| 17 | GPU Particles | Kullanıldı | gfx.js, air.js |
| 18 | Color Grading | Kullanıldı | look.js |
| 19 | Global Illumination | Yaklaşık | Ortam ışığı; gerçek zamanlı GI yok |
| 20 | Fresnel Rim Light | Kullanıldı | gfx.js dress() |
| 21 | Depth of Field | N/A | Soru nesneleri bulanmamalı |
| 22 | Camera Damping | Kullanıldı | cast.js, core.js kamera |
| 23 | Squash and Stretch | Kullanıldı | core.js, skin.js |
| 24 | Coyote Time | Kullanıldı | core.js (H.coy, H.buf) |
| 25 | Hitstop + Impact Frames | Kullanıldı | core.js, foes.js |
| 26 | Decals | Kullanıldı (boya izi) | core.js splat() |
| 27 | GPU Instancing | Kullanıldı | world.js, scenery.js, terrain.js |
| 28 | Vertex Wind | Kullanıldı | grass.js, gfx.js (sway) |
| 29 | Gerstner Waves | N/A | Deniz bölümü birinci dünyada yok |
| 30 | Secondary Motion | Kullanıldı | cast.js, models.js |
