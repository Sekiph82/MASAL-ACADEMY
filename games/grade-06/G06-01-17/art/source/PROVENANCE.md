# G06-01-17 Şehir Mimarı — 3D varlık kaynakları (2026-12-19)

Sahip onayı: CC0 paket deneme indirmesi (2026-12-19, koordinatör görevi). Hiçbir dosya çalıştırılmadı; arşivler
yalnız Python `zipfile` ile ayrı dizinlerde açıldı. Ücretli servis/hesap yok.

| Paket | Resmî sayfa | İndirme (yazarın kendi yüklemesi) | Arşiv sha256 | Lisans kanıtı |
|---|---|---|---|---|
| Kenney City Kit Suburban 2.0 | https://kenney.nl/assets/city-kit-suburban | https://opengameart.org/sites/default/files/kenney_city-kit-suburban_2.0.zip (OGA kullanıcısı `kenney`) | `5869c35cf30b1c87bdb2d197b6d325eebadd2ef08ea27f04797e8e08d77a9a39` | `kenney-city-kit-suburban-License.txt` (CC0) |
| Kenney City Kit Roads 2.2 | https://kenney.nl/assets/city-kit-roads | https://opengameart.org/sites/default/files/kenney_city-kit-roads_2.2.zip (OGA kullanıcısı `kenney`) | `374a4552115cbd11b4ec5c930ee31a533562dc78a09af249a655d03f7ea3b959` | `kenney-city-kit-roads-License.txt` (CC0) |
| KayKit Adventurers 1.0 — Traveler | kaylousberg.com | Yeni indirme yok: upstream Game-Anything `6f511d4` `modes/guided/starters/3d/game/vendor/kaykit/Traveler.glb` | kaynak `Traveler.glb` 513 836 B; çıktı aşağıda | `vendor/game-anything/THIRD_PARTY_NOTICES.md` "KayKit Adventurers" (CC0-1.0) |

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
| `game/assets/models/citizen.glb` | 415 944 B (ham 513 836 B) | `e3422d2df395f006e4dfc9b12adfac64a3fe9e3e74a4cb69a6c1cf75429ae9e2` |

Toplam model 665 624 B (≤3 MB bütçe). Seçilen modeller: building-type-a/c/e/h/k/o, tree-large, tree-small, planter,
fence-low, path-short (Suburban); road-straight, road-crossroad, light-square, construction-cone (Roads).
