# G06-02-04 Kuvvet Arenası v2 — 3D varlık kaynakları (2026-12-19)

Kaynak yalnız Kenney'in kendi OpenGameArt yüklemeleri (kullanıcı `kenney`), doğrudan indirme; tıklama/giriş/ödeme yok
(masal-3d-kit §8). Arşivler scratchpad'de ayrı boş klasörlere indirildi, yalnız Python `zipfile` ile `.glb` + `colormap.png` +
`License.txt` çıkarıldı; içinden hiçbir şey çalıştırılmadı. Lisans metinleri bu klasörde (`*-License.txt`, hepsi CC0 1.0).

| Paket | İndirme | Arşiv sha256 | Kullanılan |
|---|---|---|---|
| Platformer Kit 3.0 | https://opengameart.org/sites/default/files/kenney_platformer-kit.zip | `872d493d29fbbaf5073e9c3dcb1e49c355ce389c14517be3393c1bc0ada77c4a` | crate, crate-strong, flag, fence-straight, fence-low-straight, tree-pine-snow(-small), tree-snow, block-snow-large, block-snow-low-large, platform(-fortified), poles, sign, barrel, rocks, ladder |
| Conveyor Kit | https://opengameart.org/sites/default/files/kenney_conveyor-kit.zip | `5ae214fb473cc5d4aa75828da2a61310c0f88abefbfb1fb6c7da592b18d0ee50` | structure-yellow-tall/high (vinç kulesi), top, top-large, box-large, scanner-high |
| Toy Car Kit | https://opengameart.org/sites/default/files/kenney_toy-car-kit.zip | `d28ed13baf60b3cb4932e2984aeac9d8cdc3449936597e5da962c61ba2dae469` | gate-finish, gate, vehicle-truck (Aşama 2 araba görevleri) |
| Mini Characters 2.0 | https://opengameart.org/sites/default/files/kenney_mini-characters_2.0.zip | `add348e98ab9e23d9973c4740ef2c5cceb229c742106aca2d56b30a8f1241bb7` | character-female-a, -female-d (Ece), -male-b, -male-e, -male-f |

İşleme: `npx @gltf-transform/cli@4.5.1` — props: `copy` (dış colormap gömülür) → `merge` (26 model, model başına sahne) →
`dedup` → `prune` → `weld` → `quantize` → `webp` → `resize 1024` = `game-v2/assets/models/arena.glb` 150 452 B (ham 450 892 B).
Karakterler: `copy` → `dedup` → `prune` → `webp` → `resize 1024` (animasyonlar korunur), 136–163 KB. Toplam model 886 936 B (≤3 MB).
sha256 değerleri `game-v2/assets/manifest.json`'da.
