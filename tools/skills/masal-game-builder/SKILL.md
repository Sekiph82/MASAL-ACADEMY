---
name: masal-game-builder
description: GDD, görev içeriği (tasks.json) ve onaylı varlıklardan Three.js tabanlı oynanabilir 3D HTML oyunu games/grade-06/<ID>/ altına kurar. Yeni oyun iskeleti açarken, tür şablonu seçerken, rules.js/main.js/view3d yazarken ve sözleşme testlerini geçirirken kullan. GAME_CONTRACT v1'e birebir uyar.
---

# masal-game-builder (TASLAK v0.2 — ScrubBots v0.1'den, MASAL oturumunda gözden geçirildi 2026-12-19)

Bağlayıcı: `GAME_CONTRACT.md`, `docs/TABLET_FIRST.md`, `docs/GAME_ANYTHING.md`, `MULTI_AGENT_RULES.md`, `GAME_OWNERSHIP.json`.
Bağımlı skill'ler: `masal-fun-design`, `masal-art-bible`, `masal-3d-kit`.

## 1. Başlat
1. `GAME_OWNERSHIP.json`'da oyunun sahibi bu ajan mı? Değilse dur.
2. Git durumu ve dal kontrol edilir; dal değiştirilmez, mevcut değişiklikler korunur.
3. `node scripts/new-game.mjs <GAME_ID> --owner claude` (upstream `ga init --engine plain` + `templates/masal-plain`). 3D görünüm için upstream `modes/guided/starters/3d` (Three.js r187) masal-3d-kit üzerinden eklenir.
4. Upstream başlangıç içeriği (İngilizce metin, örnek env) kalmaz; `ga.json` zorunlu alanları (GAME_CONTRACT §1).

## 2. Tür şablonları
Her oyun bir-iki tür şablonundan kurulur; motor aynı, içerik/dünya değişir. Önce upstream şablonları (`modes/guided/templates/*`, ör. `balance-3d`, `traffic-3d`, investigation, production-chain) karşılaştırılır (`reports/upstream-reuse.md`).
| Şablon | Çekirdek eylem | Uygun dersler | Örnek |
|---|---|---|---|
| `arena-sim` | parametre ayarla → simülasyon → gözle | FEN, MAT | Kuvvet Arenası |
| `dig-evidence` | alanı aç → kanıt seç → sınıfla → gerekçe | TUR, SOS | Kanıt Avcısı |
| `builder` | yerleştir/ölç → yapı test edilir | MAT, BTY, FEN | |
| `route-map` | yol/karar → sonuç | SOS, ING | |
| `workshop-sort` | ayır/sırala/eşle → atölye üretir | tümü | |
| `story-stage` | sahnede karakterlerle olay/diyalog | TUR, ING, DKAB | |
| `rhythm-pad` | ritim/tempo dokunuşları | MUZ | |
| `tactic-board` | taktik tahtası kararları | BED | |
Şablonlar sıfırdan yazılmaz: upstream `modes/guided/starters/{3d, diorama, scene, realtime}`, `balance-3d`, `traffic-3d` ve paketteki Three.js r187 üzerine ince uyarlama katmanıdır (`arena-sim` ← `balance-3d`). Hangi upstream bileşenden türediği `masal.json` `upstream.components`'a yazılır. `ga build` (Godot/Unity) kapsam dışı; ücretli asset üretimi (meshy vb.) yasak. Şablon yeri `templates/masal-3d/genres/<ad>/` (ortak dosya; yalnız platform Claude). Yeni şablon ancak hiçbiri GDD'yi karşılamıyorsa, gerekçe `masal.json` `upstream.customCodeRationale`'a yazılarak.

## 3. Dosyalar (GAME_CONTRACT §1)
- `design/knowledge.json`, `design/levels.json`: GDD + içerikten.
- `game/rules.js`: SAF, tohumlu, belirlenimci; doğruluk ve hata kodları burada; `structureWitness`, `tags()`.
- `game/content-*.js`: `content/v9/<ders>/<oyun>/tasks.json`'dan betikle (`tools/sync-content.mjs` düzeni); elle kopya yok; birim testi eşitliği doğrular. `meb_slot` görevleri izinli kaynak gelene kadar oyunda gösterilmez.
- `game/main.js`: DOM eylem düğmeleri (`data-ga-action`, ≥48 px) + `view3d`; WebGL yoksa `fallback2d`.
- `game/view3d.js`: yalnız durumu okur, eylemi DOM yolundan tetikler.
- `game/masal-bridge.js`, `game/ga-kernel.js`: DEĞİŞTİRİLMEZ (eşitlenir).
- `game/i18n/tr.json`: tüm metin; görsellerde metin yok.
- `game/assets/manifest.json`: her varlık + Three.js: kaynak, lisans, sha256.
- `masal.json`: `outcomeIds` yalnız `curriculum/grade-06/outcomes/*.json`'dan; `levels[].phase` GAME_CONTRACT §4 değerleri (içerik aşamaları GDD eşleme tablosuyla çevrilir); `errorToLevel` tam; `upstream` dolu.

## 4. Yapım döngüsü
(1) rules.js + birim testleri (doğru çözüm tüm seviyeleri bitirir; her hata kodu tetiklenir; yardımlı ≠ bağımsız; rastgele oyun ustalık vermez) → (2) 2D DOM ile oynanabilir → (3) view3d + juice + ses → (4) masal-playtest → (5) masal-fun-review. Her değişen sahne ekran görüntüsü + yakınlaştırma ile denetlenir. Küçük commit; testler kırmızıyken ilerlenmez.

## 5. Kabul (GAME_CONTRACT §8)
`npx vitest run` · `node scripts/verify-games.mjs <ID>` (`ga validate`: launch, render, input, restart, readability, onboarding, world — "world" kapısı onaylı panel düzeniyle çelişebilir; Kuvvet Arenası'nda kayıtlı istisna) · `npm run build && npx playwright test tests/e2e/games/<ID>.spec.ts` (tablet profilleri, 1280×560 dahil) · kanıt `reports/evidence/<ID>.md`.
Kuvvet Arenası: 2D görünüm eski hâldir (sahip onaylı değil); 3D pilot sahip onaylı (2026-12-19), 2D yalnız teknik yedek. `status` en fazla `testing`; `released` yalnız G6+G7 ve gerçek cihaz/öğrenci kayıtlarından sonra platform Claude.

## Yapmaz
Ortak dosyaları değiştirmez (`reports/requests/` ile ister). Uydurma kazanım kodu, ağ isteği, kişisel veri, süre baskısı, placeholder yok. Görev içeriğini (`content/v9`) oyun kodunda değiştirmez; içerik düzeltmesi içerik hattında yapılır ve validate.py yeniden çalışır.

## 6. 3D varlık (2026-12-19)
3D sahnedeki nesneler CC0 glTF modelden gelir (masal-3d-kit §8); ilkel geometri yalnız yedek ve öğretim çizimi içindir. Varlık listesi GDD'de, kaynak/lisans PROVENANCE'ta.
