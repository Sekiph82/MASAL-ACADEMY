# ERA Game Graphics Kit — 0.1.0 (P0)
Kanonik modül: `packages/game-sdk/game/era-graphics.js`. Kullanıcının 28 Aralık 2026 kararı: **Claude ve Codex için ortak görsel altyapı zorunludur.** Çalışan kaynak oyunu yeniden yazmak veya 2D oyunları zorla 3D'ye taşımak yok. Oyun ilk önce kendi kaynak koduyla çalışır; sonra uygun kit fonksiyonları entegre edilir. Kit yeni bir Three.js kopyası veya ücretli servis getirmez; oyunun mevcut sürümü parametre olarak verilir.

## Entegrasyon
`scripts/sync-games.mjs` kanonik modülü yayın paketine `game/era-graphics.js` olarak kopyalar. `scripts/new-game.mjs` yeni iskeleye ekler. Mevcut oyun dalında önce normal main merge; yerel önizleme için kanonik dosyayı oyun/game altına kopyala; yayın kopyası eşitlemeyle güncellenir. Kit'in oyun içi kopyasını elle fork etme. Var olan oyunların render kodları bu commit ile değiştirilmemiştir.
```js
import * as ERA from './era-graphics.js';
// THREE, renderer ve scene mevcut oyundan.
const settings = { quality: 'HIGH', reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches };
ERA.configureRenderer(THREE, renderer, settings);
const maps = ERA.createNoiseMaps(THREE, { seed: 17, size: 128, cells: 8 });
const mat = ERA.createMaterial(THREE, { map: maps.map, normalMap: maps.normalMap, roughnessMap: maps.roughnessMap, color: 0xc8b5a2, roughness: .7, clearcoat: .1 }, settings);
// Uygun olduğunda: ERA.configureDirectionalShadow(keyLight, settings);
// Sahne kapanırken: mat.dispose(); maps.dispose();
```
2D Canvas: `ERA.configureCanvas2D(canvas, ctx, logicalWidth, logicalHeight, settings)`. Fizik ve dokunma koordinatları mantıksal boyutta kalır. DOM/katman/Phaser gibi diğer motorlar `ERA.profile(...)` ve `ERA.summarizeFrameTimes(...)` ile mevcut render sistemlerine uygun kalite/erişilebilirlik adaptasyonu yapar; görüntü motorunu değiştirmez. CSS/DOM oyununda uyumlu olmayan 3D etkilerin N/A gerekçesi yazılır.

## On iki tekniğin kapsamı
| Teknik | Uygulama | Durum |
|---|---|---|
| Procedural Noise | noiseField / createNoiseMaps | temel hazır |
| Normal Mapping | createNoiseMaps / createMaterial | temel hazır |
| Roughness Map | createNoiseMaps / createMaterial | temel hazır |
| Ambient Occlusion | createMaterial, mevcut baked aoMap ve uygun UV | hazır AO desteği; SSAO yok |
| Soft Directional Shadows | configureRenderer / configureDirectionalShadow | temel hazır; ışık frustum ve bias oyun özelinde |
| High Poly Mesh | createLOD, mevcut GLB ve düşük detay alternatifleri | LOD hazır; model üretimi/meshopt yok |
| Clearcoat | createMaterial (MeshPhysicalMaterial, profille) | temel hazır |
| Planar Reflection | createReflection, sürüm uyumlu Reflector addon | isteğe bağlı adaptör |
| Volumetric Fog | configureAtmosphere | FogExp2 mesafe sisi hazır; gerçek hacimsel sis yalnız createVolumetric adaptörü |
| Motion Blur | createMotionBlur | yalnız opsiyonel gerçek efekt adaptörü, varsayılan kapalı |
| Emissive Bloom | createBloom, sürüm uyumlu UnrealBloomPass | pass hazır adaptörü; mevcut composer'a oyun ekler ve dispose/resize eder |
| ACES Filmic Tone Mapping | configureRenderer | hazır; bilimsel renk doğruluğu için kapatılabilir |

## Eklenen on sekiz teknik (sahip listesi, 2026-12-31) — toplam 30
Sahibin 26 maddelik el yazısı listesinden. Sekizi yukarıdaki on ikide zaten var, tekrar eklenmedi: Soft Shadows, Ambient Occlusion, Planar Reflections, Tone Mapping, Emissive Bloom, Volumetric Fog, Normal Mapping, Procedural Noise.
Bu on sekizin ortak kitte **hazır fonksiyonu yoktur**; oyunun kendi motorunda uygulanır. "Örnek" sütunu kelime aramasıyla bulunan aday dosyadır; kullanmadan önce okunur. İki oyunda işe yarayan uygulama kite taşınır.

| # | Teknik | Ne işe yarar, nasıl yapılır | Tablet notu | Örnek (games/grade-06) |
|---|---|---|---|---|
| 13 | HDRI Lighting | Gökyüzü/oda görüntüsünden ortam ışığı ve yansıma: PMREMGenerator + scene.environment | Küçük harita; açılışta bir kez üretilir | G06-01-24/game/js/look.js |
| 14 | PBR Materials | Metal, tahta, taş farkı: metalness + roughness (MeshStandard/Physical) | Physical yalnız cam, cila gibi yerde | G06-01-24/game/js/gfx.js |
| 15 | Subsurface Scattering | Ten, yaprak, balmumunda içten ışıma: ucuz arka ışık/sarma ışık yaklaşığı | Gerçek SSS yok, yaklaşık | G06-01-24/game/js/life.js |
| 16 | Caustics | Su dibinde ve camda oynayan ışık ağı: kayan iki doku ya da gölgelendirici | Işık konulu derslerde bilimsel sonuç gibi gösterilmez | G06-02-14/game/assets/pip/depths.js |
| 17 | GPU Particles | Toz, kıvılcım, kar, kül: Points, hareket gölgelendiricide | Üst üste binen saydam alan ve sayı sınırlı | G06-08-05/game/room.js |
| 18 | Color Grading | Sahneye tek renk havası: LUT ya da son geçişte eğri | Renk ve ışık derslerinde kapalı | yok |
| 19 | Global Illumination | Yüzeyden seken ışık: pişmiş lightMap, LightProbe; en ucuzu HemisphereLight | Gerçek zamanlı GI yok; pişmiş ışık | G06-01-01/game/view3d.js (yalnız HemisphereLight) |
| 20 | Fresnel Rim Light | Kenar ışığı karakteri zeminden ayırır | Dokunulacak nesneyi yuvarlakla örtmek yerine kullanılabilir | G06-02-14/game/assets/pip/forest.js |
| 21 | Depth of Field | Arka plan bulanık, bakılan yer net | Tam ekran geçişi pahalı; varsayılan kapalı, 2D'de önceden bulanık arka plan. Soru nesnesi ve yazı hiç bulanmaz | yok |
| 22 | Camera Damping | Kamera yumuşak izler: 1 - exp(-k·dt) | Kare hızından bağımsız yazılır | G06-01-24/game/js/cast.js |
| 23 | Squash and Stretch | Zıplama ve inişte esneme, hacim korunur | Biçim/ölçü derslerinde ölçülen nesneye uygulanmaz | G06-01-24/game/js/skin.js |
| 24 | Coyote Time | Kenardan çıktıktan sonra ~0,1 sn daha zıplayabilme; basışı ~0,12 sn hatırlama | Bütün zıplamalı oyunlarda | G06-02-18/game/surus.js |
| 25 | Hitstop + Impact Frames | Çarpmada 40–80 ms donma ve kısa vurgu | Azaltılmış harekette kapalı; tam ekran beyaz çakma yok | yok |
| 26 | Decals | Ayak izi, yanık, tebeşir, boya izi | Sayısı sınırlı, eskisi silinir | yok (ayrıca doğrulanmadı) |
| 27 | GPU Instancing | Çok sayıda ot, ağaç, taş tek çizimde: InstancedMesh | Tekrarlı nesnede ilk tercih | G06-01-24/game/js/air.js |
| 28 | Vertex Wind | Ot, yaprak, bayrak rüzgârda sallanır (köşe gölgelendiricisi) | Azaltılmış harekette durur | G06-01-24/game/js/grass.js |
| 29 | Gerstner Waves | Deniz ve göl yüzeyinde sivri tepeli gerçek dalga: 3–4 dalga toplamı | Yüzen nesne aynı formülle yükselir | yok |
| 30 | Secondary Motion | Saç, kuyruk, atkı, çanta gövdeden az sonra oynar: küçük yay | Yalnız yakın karakterde | G06-01-24/game/js/models.js |

Kural aynıdır: 30 tekniğin hepsi her oyuna zorla konmaz. Her yeni/yenilenen oyun 30 satırlık listede "kullanıldı" ya da "N/A + gerekçe" yazar. Öğretimi bozan, soruyu örten ya da kare süresini aşan etki kapatılır. Yayındaki oyunlar bu ekleme yüzünden geri çekilmez; bir sonraki yenilemede listeye bakılır.

## Performans ve kabul
LOW/HIGH/ULTRA kalite profilleri, DPR tavanı, gölge boyutu, yansıma ve efekt kapıları ortak. HIGH başlangıç adayı; gerçek SM-X810 ölçümüne göre LOW/HIGH seçilir; ULTRA cihaz onayı olmadan varsayılan değil. Bilimsel renk/açı/ışın/ısı modelini görsel efekt değiştirmez. Reduced motion ve dokunmatik erişilebilirliği korunur. Her oyun en az 120 ardışık frame süresiyle p95, en kötü kare, 60 fps bütçe aşımı sayısını kaydeder (60 FPS hedef; fiziksel cihaz sonucu ayrıdır). `recommendQuality` öneridir, simülasyonu otomatik değiştirmez. Aynı an/çözünürlük/kamera ile öncesi/sonrası; kullanılan ve N/A teknikler, varlık/bağımlılık lisansları, bellek ve performans kaydı; kaynak baseline ve regresyon testleri zorunlu. G0–G7 ve GAME_CONTRACT korunur; sadece görsel iyileştirme akademik kapının yerine geçmez.
Yerel smoke: `node scripts/test-era-graphics.mjs`. Bu test GPU veya tablet testi değildir. Bu hazırlıkta 15 smoke kontrolünün tamamı aynı kaynak kodu ile bağımsız JS ortamında (mock renderer ve eşdeğer assert) geçti. Node ortamında tam smoke komutu, tarayıcı/WebGL ve gerçek tablet testi açık; hiçbir oyun entegrasyonu tamamlanmış sayılmaz.

## Ajan kuralları
Claude ve Codex her yeni/yenilenen oyunda bu kit'i kullanır. 3D özellik yalnız pedagojik ve performans açısından uygun olduğunda etkinleştirilir. Codex kendi atanmış oyunlarında ayrıca kurulu `$game-design` (kaynak koruyan tasarım), `$game-art-direction` (eşleşen önce/sonra), `$game-playtest` (gerçek kontrol/regresyon) skill'lerinin üçünü zorunlu kullanır; kurulum veya çağrı engeli raporlanır, başarılı kullanım uydurulmaz. Claude için bu üç skill zorunlu değildir. 28 Aralık önceden Codex'e ayrılmış 10 oyun 2026-12-31 kararıyla Claude'a devredilmiştir.

## 2026-12-28 — Onaylı görev paylaşımı (P0)
Güncel sahiplik (2026-12-31): GAME_OWNERSHIP.json, Claude 150 / Codex 0; ortak platform ve main entegrasyonu Claude. Önceki Codex görevleri tasks-codex.md içinde arşivlenmiştir; geçerli görev kaynağı tasks.md ve tasks-claude.md dosyalarıdır. Her oyun kendi isimli dalında geliştirilir; biten ve denetlenen iş main'e normal merge ile alınır. Devir kanıtı reports/ownership-transfers/2026-12-31-codex-10-games-to-claude.md içindedir.

(Tarihî; 2026-12-31 devri ve 20 level kuralı önce gelir) Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.
