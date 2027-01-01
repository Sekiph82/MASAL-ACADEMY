# İyilik Şehri — 30 maddelik grafik kartı

Durum: **K** kullanıldı, **~** yerine hafif karşılığı kullanıldı, **N/A** kullanılmadı (nedeni yazılı). Yollar `game/` altındadır.

| # | Teknik | Durum | Nerede / neden |
|---|--------|-------|----------------|
| 1 | Prosedürel gürültü | K | `grafik.js:60` noiseTexture (ERA noiseField), `grafik.js:69` zemin lekeleri, su köpüğü ve kostik |
| 2 | Normal haritası | K | `grafik.js:44` relief; `world.js:107` çimen, kum, yol, duvar, kiremit, tahta, taş; su yüzeyinde kıpırtı `grafik.js:113` |
| 3 | Pürüz haritası | K | `grafik.js:44` relief (aynı desenden); karakterde yüzey türüne göre `kid.js:18` |
| 4 | Ortam kapanması | K | `world.js:65` yere yakın koyulma; `grafik.js:217` + `world.js:446` ev ve ağaç dibi; `kid.js:16` aşağı bakan yüzeyler. Tam ekran SSAO yok (maliyet) |
| 5 | Yumuşak yönlü gölge | K | `main.js:73` 2048 harita, radius 3.5 |
| 6 | Yüksek çokgen / LOD | ~ | Lamba, yaprak kütleleri, çalı, servi, ev köşeleri, taş, tekne yuvarlatıldı; oyuncu tam, komşular az köşeli (`kid.js` `low`). Uzaklığa göre değişen LOD yok: sahne tek ağlarda birleşik |
| 7 | Clearcoat | K | `world.js` glossy tekne boyası, şamandıra, ırmak taşları; `world.js` ıslak kum ıslak kum |
| 8 | Düzlemsel yansıma | ~ | Ortam haritasından yansıma (`grafik.js:113`, envMapIntensity). Ayrı yansıma geçişi sahneyi iki kez çizerdi |
| 9 | Hacimsel sis | ~ | Uzaklık sisi `main.js:52`. Gerçek hacimsel sis yok: tam ekran geçişi ister, küçük adada öğretime katkısı yok |
| 10 | Hareket bulanıklığı | N/A | Yavaş yürünen, okunan bir oyun; yazıyı ve eşyayı bulandırır |
| 11 | Parıltı (bloom) | ~ | `grafik.js:208` yalnız lambalarda toplamalı parıltı; `main.js` akşam cam ışığı. Tam ekran bloom yok |
| 12 | ACES ton eşleme | K | ERA configureRenderer, pozlama `main.js:46` |
| 13 | HDRI ortam ışığı | ~ | `grafik.js:25` kodla üretilen yüksek dinamikli gündüz/akşam gökyüzü (PMREM). İndirilmiş HDRI yok (indirme/lisans yok) |
| 14 | PBR malzeme | K | Bütün yüzeyler MeshStandard/Physical + 2, 3, 13 |
| 15 | Yüzey altı saçılım | ~ | Yaprak arkadan ışık `world.js:90`; deri sıcak kenar `kid.js:96` |
| 16 | Kostik | K | `grafik.js:113` sığ deniz ve ırmak kenarı |
| 17 | GPU parçacık | K | `grafik.js:175`, `main.js:79` polen, ateş böceği, baca dumanı, su serpintisi |
| 18 | Renk tonu | K | `grafik.js:10`, `main.js:48` malzemenin son adımında sıcak ada havası |
| 19 | Küresel aydınlatma | ~ | 13 + yeşil zeminli yarımküre ışığı. Işın izleme/probe ızgarası yok |
| 20 | Fresnel kenar ışığı | K | Karakter `kid.js:301`; dokunulan eşyalar `grafik.js:88`, `main.js:161` |
| 21 | Alan derinliği | N/A | Görev eşyaları ve yazılar her zaman net olmalı; tam ekran geçişi ister |
| 22 | Kamera yumuşatma | K | `main.js:741` (önceden vardı) |
| 23 | Ez-uzat | K | `main.js:645` doğru bir iş yapılınca |
| 24 | Coyote süresi | N/A | Oyunda zıplama yok |
| 25 | Vuruş duraklaması | K | `main.js:631` 70 ms + yıldız serpintisi `grafik.js:241` |
| 26 | İz ve leke (decal) | K | `grafik.js:225` ayak izi; ıslak kum; yumuşak gölge lekeleri; insanların altında yumuşak temas gölgesi |
| 27 | GPU örnekleme | K | `world.js:296` beş ince yapraklı ot tutamı (yol kenarında sık), çakıl, çiçek; gölge lekeleri; insanların altında yumuşak temas gölgesi |
| 28 | Köşe rüzgârı | K | `world.js:38` yaprak, ot, bayrak, çamaşır |
| 29 | Gerstner dalgası | K | `grafik.js:113` deniz; `grafik.js:106` aynı formülle tekne ve şamandıra (`world.js:453`) |
| 30 | İkincil hareket | K | `kid.js` update sırt çantası, nefes, başın çocuğa dönmesi |

Hareketi azalt açıkken: rüzgâr 0, parçacık yok, ez-uzat ve vuruş duraklaması yok. Kamera sallanması zaten yok.

## 4. tur ekleri (el hareketleri)
- Örtü kesiti (`world.js` `tagHouse`, `ACT`): hareket sürerken çocuktan yakın duran evler bütün olarak çizilmez; sahne açık kalır.
- Çiçek: sap, iki yaprak ve beş taçlı tek örneklenmiş ağ (köşe rengi), taş gibi görünen tomurcukların yerine.
- Toprak yatağı: ahşap çerçeve, kesek ve filiz (`play.js`).
- Sonuç kamerası: işin kendisine yaklaşır (`good.focus`).

## Ağaçlar (ProcThreeTree, sahip onayı 2027-01-01)
Elma, incir ve selvi `game/assets/agaclar/` dosyalarından (MIT, `game/THIRD_PARTY/procthreetree-LICENSE`). Selviler tek örnekli çizim. Çocuğun güneyindeki meyve ağacında taç gizlenirken dallar da 1,6 m üstünden kesilir (yalnız gövde kalır).

Aynı sahne, 1400×876, bu dizüstünde (Iris Xe, Direct3D11), ağaçsız → ağaçlı:

| Görünüş | Çizim ortancası (ms) | Üçgen | Kare p95 (ms) |
|---|---|---|---|
| Deniz | 6,6 → 10,7 | 116 bin → 336 bin | 16,7 → 16,7 |
| Meydan | 10,9 → 19,8 | 229 bin → 494 bin | 16,8 → 16,7 |
| Ev önü | 11,2 → 15,4 | 173 bin → 418 bin | 16,8 → 16,8 |
| İmece | 18,7 → 10,7 | 231 bin → 471 bin | 16,8 → 16,7 |

Süreler makine yüküne göre oynar; üçgen sayısı kesindir. Tablette ölçülmedi.
