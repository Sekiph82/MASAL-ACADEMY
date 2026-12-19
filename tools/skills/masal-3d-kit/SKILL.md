---
name: masal-3d-kit
description: MASAL Academy oyunlarına 3D (WebGL, Three.js) görünüm katmanı ekler veya kurar. Bir oyunun görünümünü 3D/2.5D yaparken, ortak 3D şablonu (templates/masal-3d) kurarken ya da 3D sahnenin tablet performansını, dokunmatik girdisini ve kabul testlerini düzenlerken kullan. GAME_CONTRACT'a uyar - rules.js saf kalır, DOM eylem düğmeleri ve window.__GA__ değişmez; 3D yalnız görünümdür. Motor Three.js'tir (sahip kararı); Game-Anything yeniden kullanım kaydı zorunludur, upstream 3D starter'ları önce kullanılır.
---

# masal-3d-kit (TASLAK v0.2 — ScrubBots v0.1'den, MASAL oturumunda gözden geçirildi 2026-12-19)

Amaç: Oyunları eğlenceli, canlı bir 3D dünyada oynatmak; öğretimi ve sözleşmeyi bozmadan.
Bağlayıcı: `GAME_CONTRACT.md` (v1), `docs/TABLET_FIRST.md`, `docs/DEVICE_PROFILE.md`, `docs/GAME_ANYTHING.md`, `docs/GAME_QUALITY.md`.

## 0. Motor kararı ve upstream yeniden kullanım (kayıtlı)
- **Three.js (MIT) — sahip kararı 2026-12-19.** Boşluk analizi kaydı: `reports/upstream-reuse.md` "3D motoru" bölümü (DEVICE_PROFILE şartını karşılar).
- Upstream `vendor/game-anything` (`6f511d4`, `scripts/fetch-upstream.sh`) zaten 3D destekliyor:
  - `ga.json` `look.dimension`: `2d | 2.5d | 3d`.
  - Three.js starter'ları `modes/guided/starters/3d`, `diorama`, `scene`, `realtime`; Three.js **r187** paket içinde (NOTICES).
  - 3D şablonlar `modes/guided/templates/balance-3d` (tork/denge), `traffic-3d`.
- Kural: önce bu starter'lar ve r187 kullanılır/uyarlanır; bu kit yalnız eksikleri ekler (tablet kalite kademeleri, dokunma vekilleri, 2D yedek, MASAL köprüsü). Sürüm sabit, paket içinde (CDN yok, çevrimdışı; GAME_CONTRACT §5), manifestte lisans + sha256. Yalnız gereken eklentiler (ör. GLTFLoader, KTX2Loader) alınır; paket boyutu ölçülür. Başka motor önerilmez.
- Upstream `ga build` (Godot/Unity) ve `ga assets gen` ücretli sağlayıcıları kapsam dışı (yalnız Android PWA; ücretli API yok).

## 1. Mimari: 3D yalnız görünüm
```
rules.js (SAF) ──state──▶ view3d (Three.js) ──görsel──▶ oyuncu
   ▲                        │ dokunma → raycast → action id
   └── window.__GA__ / data-ga-action DOM düğmeleri ◀┘ (aynı eylem yolu)
```
- `rules.js`, `__GA__`, `structureWitness`, `tags()`, köprü olayları aynen kalır. 3D nesneye dokunmak = ilgili `data-ga-action` düğmesine basmak.
- Her yasal eylemin görünür, erişilebilir DOM denetimi kalır; 3D nesneler ek yol.
- Doğruluk öğeleri 2D katmanda ya da ölçekli, bakıştan bağımsız çizilir; perspektif ölçüyü bozuyorsa o adımda kamera ortografik/sabit.
- Koddan çizilen öğe dokuya/modele gömülü öğeyi ikilemez; her sahne ekran görüntüsü + yakınlaştırma ile denetlenir.

## 2. Kit modülleri (`templates/masal-3d/game/` — ortak dosya, upstream starter üzerine)
| Modül | Görev |
|---|---|
| `stage3d.js` | Three.js WebGLRenderer, DPR ≤ 2, boyutlandırma (1400×876 birincil + 768–1280, iki yön; kısa yatay ≤760 px düzeni), görünürlük kaybında duraklat, bağlam kaybı kurtarma, `dispose` |
| `quality.js` | FPS ölçer; Yüksek/Orta/Düşük kademeler; 60 FPS hedef, 30 FPS güvenli düşüş |
| `camera-rigs.js` | sabit izometrik, sınırlı yörünge, takip; `prefers-reduced-motion` |
| `input3d.js` | Pointer Events, raycast → action id, ≥48 CSS px dokunma vekilleri, dokun-seç alternatifi, `pointercancel` |
| `lowpoly.js` | kodla low-poly parçalar (upstream prosedürel prop yardımcıları önce) |
| `cards.js` | `masal-art-bible` poz sayfalarından 2.5D billboard kartlar |
| `sky.js` | eşdikdörtgen gökyüzü; düşük kademede gradyan |
| `juice.js` | tween, parçacık, konfeti, ödül animasyonu; reduced-motion'da kısıtlı; süre baskısı yok |
| `loader3d.js` | tembel yükleme, doku bütçesi, WebP; KTX2 pilotta karar |
| `fallback2d.js` | WebGL yoksa/çökerse oyun 2D görünümle sürer |

## 3. Tablet bütçesi (öneri — SM-X810'da ölçülüp güncellenir)
Draw call ≤150, görünür üçgen ≤150k, GPU doku ≤96 MB, ışık ≤2 + ortam, gölge haritası ≤1024 (Orta). Paket ilk açılış ≤15 MB, ilk etkileşim ≤3 sn (önbellekten). 20 dk oturumda ısınma kaydı. Aşımda önce kalite kademesi, sonra varlık küçültme; öğretim içeriği kısılmaz.

## 4. Bir oyunu 3D'ye taşıma
1. `ART_BRIEF.md` ve varlıklar hazır mı (masal-art-bible).
2. Upstream 3D starter'ı + kit modüllerini `scripts/sync-games.mjs` düzeniyle eşitle (kopyalama değil — GAME_CONTRACT §2).
3. `main.js` görünüm katmanını `view3d` ile değiştir; `rules.js`'e dokunma. `ga.json` `look.dimension` = `3d` veya `2.5d`.
4. Her adım türü için 3D karşılık; karşılığı olmayan adım 2D panelde kalır.
5. Doğru adımda görünür sonuç, yanlışta öğretici görsel; süre baskısı yok.
6. Seviye/görev içeriği `content/v9/<ders>/<oyun>/tasks.json`'dan gelir; 3D katmanı içerik değiştirmez.

## 5. Kabul kapıları (GAME_CONTRACT §8'e ek)
1. `npx vitest run` — rules aynı + kit birim testleri.
2. `node scripts/verify-games.mjs <ID>` — `ga validate`; WebGL render denetimi çalışmıyorsa kanıt + `reports/requests/`.
3. Playwright `tests/e2e/games/<ID>.spec.ts` — tablet profilleri (1280×560 dahil); 3D dokunma = doğru eylem; WebGL kapalıyken fallback2d ile oyun biter; çevrimdışı.
4. Başsız Chromium yalnız işlev kanıtı; FPS kabulü yalnız gerçek SM-X810 (yoksa `blocked`).
5. G6 kanıtı: ekran görüntüsü + kısa video `reports/evidence/shots/<ID>/`; insan oynanışı ayrı kayıt.

## 6. Pilot
Öneri: Kuvvet Arenası (G06-02-04) — rules.js ve 200 görev hazır; upstream `balance-3d` kuvvet/denge konusuyla örtüşüyor. Mevcut 2D görünüm oyunun eski hâlidir, sahip onaylı DEĞİL (2026-12-19): 3D hedef ana görünümdür (sahip onaylı pilot); 2D yalnız teknik yedek (WebGL yok/bağlam kaybı) olarak oyunu bitirebilir kalır. Pilot G6'yı geçmeden seri üretim yok (iki pilot kuralı).

## 7. Yapmaz
`rules.js`, görev içeriği, hata kodları, aşamalar, köprü protokolü değiştirmez. CDN/ağ isteği eklemez. Ücretli motor/servis kullanmaz. Emülasyonu cihaz kabulü diye sunmaz.

## 8. Gerçek 3D modeller (CC0) — sahip onayı 2026-12-19, pilot G06-01-17 Şehir Mimarı (9af5ffb)
- **İş bölümü:** 3D nesne (karakter, bina, makine, araç, doğa) = CC0 glTF/GLB model; arka plan/doku/kapak/karakter kartı = codex-imagegen (masal-art-bible); kodla yalnız öğretim için gereken ölçülü çizim (ızgara, kesir dilimi, kuvvet oku, grafik, etiket). Kutu/silindirden "model" yapılmaz (G6 incelemeleri: Faktör 54, Kuvvet 58, Pizza 51 — ilkel şekiller ana eleştiri).
- **Kaynaklar (yalnız resmî, doğrudan indirme):** Kenney (CC0; kenney.nl indirme ucu otomasyonu reddedebilir → Kenney'in kendi OpenGameArt yüklemeleri), upstream `vendor/game-anything` içindeki CC0 kitler (KayKit vb., THIRD_PARTY_NOTICES). Quaternius Google Drive/itch.io tıklama/giriş ister → engelli; atlatma yok. Tıklama/giriş/ödeme isteyen kaynak = engel olarak raporla.
- **Güvenlik:** her arşiv scratchpad'de kendi boş klasörüne; içinden hiçbir şey çalıştırılmaz; yalnız .glb/.gltf + doku + lisans tutulur. URL, tarih, sha256, lisans metni → `art/source/PROVENANCE.md` + `game/assets/manifest.json` (`CC0-1.0`); lisans dosyası kopyalanır.
- **Optimizasyon:** `npx @gltf-transform/cli` (merge, dedup, prune, weld, quantize, webp, doku ≤1024). Oyun başına model bütçesi ≤3 MB (pilot: 553 KB).
- **Yükleme:** upstream 3D starter'daki three r187 + aynı sürüm GLTFLoader, import map, CDN yok. Model yüklenemezse ilkel yedek; WebGL yoksa 2D yedek.
- **Sahne kuralları (pilottan):** eğik perspektif kamera (~35–45°), sınırlı dokunmatik döndür/yakınlaştır + "Kamerayı ortala"; sayma adımında geçici dik açı; etiketler billboard, tutamaçla çakışınca kayar; eylemler fiziksel ve animasyonlu (düşen döşeme, yükselen ev, su shader'ı); yanlış cevap 3D'de görünür (çit, taşan çim); karakter etkin alana yürür, doğru kritik adımda sevinir (reduced-motion'da sade); 3D görünüm genişliğin ≥%70'i, yan panel çekmece.
- **Bilinen açık (pilot):** karakterler küçük görünür (ölçek/kamera yakınlığı ayarlanmalı); 1280×560'ta sahne küçük kalır.
