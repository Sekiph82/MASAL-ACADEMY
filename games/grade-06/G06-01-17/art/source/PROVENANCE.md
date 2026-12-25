# G06-01-17 Şehir Mimarı — 3D varlık kaynakları (2026-12-19)

Sahip onayı: CC0 paket deneme indirmesi (2026-12-19, koordinatör görevi). Hiçbir dosya çalıştırılmadı; arşivler
yalnız Python `zipfile` ile ayrı dizinlerde açıldı. Ücretli servis/hesap yok.

| Paket | Resmî sayfa | İndirme (yazarın kendi yüklemesi) | Arşiv sha256 | Lisans kanıtı |
|---|---|---|---|---|
| Kenney City Kit Suburban 2.0 | https://kenney.nl/assets/city-kit-suburban | https://opengameart.org/sites/default/files/kenney_city-kit-suburban_2.0.zip (OGA kullanıcısı `kenney`) | `5869c35cf30b1c87bdb2d197b6d325eebadd2ef08ea27f04797e8e08d77a9a39` | `kenney-city-kit-suburban-License.txt` (CC0) |
| Kenney City Kit Roads 2.2 | https://kenney.nl/assets/city-kit-roads | https://opengameart.org/sites/default/files/kenney_city-kit-roads_2.2.zip (OGA kullanıcısı `kenney`) | `374a4552115cbd11b4ec5c930ee31a533562dc78a09af249a655d03f7ea3b959` | `kenney-city-kit-roads-License.txt` (CC0) |
| Kenney Mini Characters 2.0 (character-female-c, character-worker) | https://opengameart.org/content/mini-characters (Kenney'in kendi OGA yüklemesi, CC0) | doğrudan `sites/default/files/kenney_mini-characters_2.0.zip` (4 024 187 B, sha256 `add348e9…f1241bb7`); tıklama/giriş yok | `Models/GLB format/*.glb` + `Textures/colormap.png` | `kenney-mini-characters/License.txt` (CC0) |

Notlar
- kenney.nl'nin kendi "Continue without donating" indirme uç noktası otomatik istemciye `forbidden` döndü; aynı paketler
  Kenney'in kendi OpenGameArt hesabından alındı (upstream Game-Anything `harness/tools/art-recipes/families.json` aynı yolu kullanır).
- Quaternius (quaternius.com, CC0) **engellendi**: ücretsiz paketler Google Drive klasörü (indirmede "Quota exceeded" sayfası,
  oturum gerektiriyor) ya da itch.io indirme akışı (tıklama/ödeme ekranı) ile dağıtılıyor; atlatılmadı. Vatandaş karakteri yerine
  upstream'de zaten bulunan CC0 KayKit Traveler kullanıldı.

## İşleme (gltf-transform CLI 4.5.1, `npx`)
`copy` (dış colormap.png gömülür) → `merge` (15 model → tek dosya, model başına bir sahne) → `dedup` → `prune` → `weld` →
`quantize` → `webp` → `resize 1024`. Vatandaş: `dedup` → `prune` → `webp` → `resize 1024` (7 animasyon korunur).

| Çıktı | Boyut | sha256 |
|---|---|---|
| `game/assets/models/city.glb` | 249 680 B (ham birleşik 707 144 B) | `a71e2ec44860fed4a875e79e0922d0f2aa30f347b88ddd609c62a86e9fea19fb` |
| `game/assets/models/character-female-c.glb` | 147 696 B (ham 249 904 B) | `c59bb1e52f47a4cb36ef5007a0d90d3c346ff08ad15b6c293ce15f908dea4e8c` |
| `game/assets/models/character-worker.glb` | 155 840 B (ham 260 236 B) | `efb17301c4b40b77affe08fae9181ce8dab03f1aa1a4e7430c74b3aec6c0ede1` |

Toplam model 665 624 B (≤3 MB bütçe). Seçilen modeller: building-type-a/c/e/h/k/o, tree-large, tree-small, planter,
fence-low, path-short (Suburban); road-straight, road-crossroad, light-square, construction-cone (Roads).

Tur 2 (2026-12-19): KayKit Traveler (gri, küçük, kask gibi okunuyordu) kaldırıldı; yerine renkli Kenney Mini Characters (kız mimar + işçi; idle/walk/emote-yes animasyonları).

Tur 3 (2026-12-19): dünya nesneleri ve üçüncü karakter.

| Paket | Kaynak (Kenney'in kendi OGA yüklemesi, doğrudan dosya; tıklama/giriş yok) | Paket sha256 | Lisans |
|---|---|---|---|
| Kenney Car Kit 3.1 (4 814 237 B) | https://opengameart.org/sites/default/files/kenney_car-kit_3.1.zip | `fac7dacac5c7874348cf19729af3ef205f3d366493edaf0a827d93f4fdf3d0c4` | `kenney-car-kit/License.txt` (CC0) |
| Kenney Platformer Kit (2 986 208 B) | https://opengameart.org/sites/default/files/kenney_platformerKit_0.zip | `f25eca0c70ce0b5ea4075547ad84e386cb3999c30eb9f4c95133bea5d7e1bd39` | `kenney-platformer-kit/License.txt` (CC0) |
| Kenney Mini Characters 2.0 — character-male-c (Mavi Kask) | (yukarıdaki paket) | `add348e9…f1241bb7` | `kenney-mini-characters/License.txt` (CC0) |

| Çıktı | Boyut | sha256 |
|---|---|---|
| `game/assets/models/kit.glb` (truck, delivery, van, race-future=kontrol dronu, tractor-shovel, flag, sign, crate, crateStrong, door, block, blockHalf, platform, barrel) | 280 200 B | `aab0a6d71d2abbc138ac02ff5c31fd6b45b6bc2dcf172a89a9cb3f2f0d32d59e` |
| `game/assets/models/character-male-c.glb` | 155 508 B (ham 259 876 B) | `90f49f939ee9a319dfd361665ecf8855cc403c862a94d9d968aa3e56063a1c5c` |

kit.glb işleme: `copy` → `merge` → `dedup` → `prune` → `weld` → `quantize` → `webp` → `resize 512`. Furniture/Space kitlerinde GLB yoktu (kullanılmadı); dron modeli olmadığı için Car Kit `race-future` uçan araç olarak kullanıldı.
Toplam model: city 249 680 + kit 280 200 + karakterler 147 696 + 155 840 + 155 508 = 988 924 B (≤3 MB).

## Temalı süs modelleri (2026-12-25)
`game/decor3d.js`: bu depo için yazılmış özgün, kodla kurulan düşük poligonlu modeller (basket potası, bank, salıncak, sebze yatağı,
otomobil, fıskiye vb.). Dış varlık, doku, indirme ve üçüncü taraf lisansı yok. Ağaç, saksı, lamba, koni, fıçı, kasa, bayrak,
tabela, çit, traktör ve minibüs yukarıdaki Kenney CC0 paketlerinden (city.glb, kit.glb) gelmeye devam eder. Ek model dosyası yok.

- 2026-12-25: decor3d.js içine kodla kurulan yeni özgün modeller eklendi (cam vantuzu, silme şişesi, çıkartmalar, fotoğraf, afiş, iğneli not, kurdele, çocuk figürleri, toplar, fide, parıltı). Dış varlık ya da indirme yok. Basketbol sahası, cam panel ve pano çerçevesi kodla çizilir.
