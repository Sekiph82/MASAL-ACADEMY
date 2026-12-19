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
