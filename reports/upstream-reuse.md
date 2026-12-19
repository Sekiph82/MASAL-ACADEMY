# Upstream yeniden kullanım matrisi — Game-Anything

Upstream: https://github.com/HKUDS/Game-Anything · Sabit commit: `6f511d44e692e95e66f89361a54db726387dbc5b` (2026-12-14) · Paket sürümü 0.1.3 · Lisans: MIT (bileşen lisansları `THIRD_PARTY_NOTICES.md`).
Yerel kopya: `vendor/game-anything` (gitignore; `scripts/fetch-upstream.sh` ile geri yüklenir). Kanıt: `reports/evidence/M01-T02-upstream.md`.

## Doğrulanmış gerçek içerik (ağaç incelemesi, 2026-12-14)
- `harness/cli/ga.mjs` — `ga` CLI: start/next/init/serve/validate/verify/checkpoint/pack/publish/hub/assets/art/env/arena.
- `harness/core` — runtime, şemalar (`ga.schema.json`, `game-api.md`, `knowledge.schema.json`, `levels.schema.json`, `requirements.schema.json`, `ux-contract.md`).
- `harness/agent-api` — JS/Python ajan istemcileri, baseline politikalar (random/greedy/Q-learning/PPO).
- `harness/evaluation`, `harness/feedback`, `harness/tools` (art-kits, art-recipes, assets.mjs, mods).
- `modes/guided` — 35 skill, 31 tür şablonu, 13 stil paketi, motor başlatıcıları (plain/browser, realtime, scene, 3d, diorama, godot, unity).
- `games/` — 21 yayınlanmış oyun (circuits, ecology, genetics, orbit, bridge, reaction, weather, …).
- `gamehub/` — katalog/hub, offline klasörü, play sayfası.

## Matris

| Bileşen / gerçek yol | Commit | Lisans | Test kanıtı | Karar | Gerekçe | Academy karşılığı |
|---|---|---|---|---|---|---|
| `harness/cli/ga.mjs` (`ga validate`, `ga verify`, `ga serve`, `ga shots`) | 6f511d4 | MIT | `ga validate games/circuits` 8/8 PASS; `ga validate` plain starter 8/8 PASS | reuse | Oyun açılış, render, dokunma girdisi, determinizm, yeniden başlatma, okunabilirlik, onboarding, dünya kapsamı denetimini hazır sağlar | Her MASAL oyununun G2 teknik kapısının ilk katmanı (`npm run verify:games`) |
| `games/*/game/ga-kernel.js` (seeded RNG, reset/snapshot/restore, `window.__GA__`) | 6f511d4 | MIT | circuits determinism PASS | reuse | Belirlenimci kurallar + snapshot = offline kayıt/devam ve tekrar oynatma temeli | `packages/game-sdk` oyun çekirdeği; oyunlar kernel ile yazılır |
| ga-kernel çalışma akışı katmanı (Start/Pause/Reset modalı) | 6f511d4 | MIT | pizza: modal dokunmayı kilitledi, metinleri yalnız en/zh | adapt (kapalı) | Başlat/duraklat MASAL kabuğunda; oyunlarda süre baskısı yok; upstream desteklediği `data-ga-flow="off"` kullanılır | `games/grade-06/G06-01-07/game/index.html` |
| `harness/core/schemas/game-api.md` (Game API v1) | 6f511d4 | MIT | sözleşme okundu | reuse | Oyunlar arası tek sözleşme; harness testleri bunu kullanır | MASAL SDK = GA API v1 + öğrenme olayları köprüsü (postMessage) |
| `harness/core/schemas/ga.schema.json` (`platforms: tablet`, `orientation: landscape`, `i18n.locales`) | 6f511d4 | MIT | şema okundu; `tablet` ve serbest locale (`tr`) destekleniyor | reuse | Tablet/yatay/Türkçe beyanı harness ölçümlerini yönlendirir | Her oyun `ga.json`: platforms ["tablet"], orientation "landscape", locales ["tr"] |
| `modes/guided/starters/browser` (`ga init --engine plain`) | 6f511d4 | MIT | init + validate PASS (scratch) | reuse | Oyun iskeleti, i18n, stil paketi, asset manifesti hazır | Yeni oyun iskeleti `ga init` ile üretilir, sonra MASAL köprüsü eklenir |
| `games/*/game/i18n.js` + `i18n/*.json` | 6f511d4 | MIT | circuits onboarding PASS | adapt | Yerelleştirme altyapısı; `tr` tablosu eklenir | Türkçe arayüz |
| `games/*/game/audio.js` | 6f511d4 | MIT | — (pilotta test) | adapt | Kullanıcı etkileşimiyle açılan ses; ses kapatma eklenecek | Ortak ses kanalı + sessiz mod |
| `modes/guided/style-packs/*` (13 paket) | 6f511d4 | MIT + notices | — (pilotta test) | adapt | Tutarlı görsel dil; 11 yaşa uygun paket seçimi pilotla | Ders bazlı görsel kimlik |
| `modes/guided/templates/*` (31 tür) | 6f511d4 | MIT | — | adapt (oyun başına seçilir) | Tür dinamikleri (room-management, production-chain, logic-puzzle, builder-sandbox, investigation, timing-arcade, truss-bridge, balance-3d…) konuya göre seçilir | Her oyun için şablon karşılaştırması zorunlu (oyun kartında) |
| `games/circuits` (Light the Town: Ohm, seri/paralel, sigorta) | 6f511d4 | MIT | validate 8/8 PASS | adapt (inceleme) | Fen elektrik pilotu için mekanik referans; 6. sınıf kapsamını aşan Ohm/sigorta içeriği doğrudan alınmaz | G06-02-20 Karanlık Şehir tasarım karşılaştırması |
| `modes/guided/skills/*` (35 skill) | 6f511d4 | MIT | dosyalar mevcut | reuse (ajan rehberi) | Tasarım, ses, erişilebilirlik, QA, save-progression rehberleri | Üretim prosedürü başvuru kaynağı |
| `ga verify` model-host incelemeleri (judge, first-look, blind) | 6f511d4 | MIT | doctor: claude/codex host yapılandırılmış | blocked/owner approval | Harici model çağrısı yapar; çocuk verisi gönderilmez ama maliyet/abonelik kapsamı sahibin kararı | Yalnız onayla; yerel validate zorunlu |
| `ga publish`, GameHub, `.github/workflows` | 6f511d4 | MIT | — | not-applicable | Public katalog yayını ve GitHub Actions proje kuralı gereği kullanılmaz | — |
| `ga assets gen`/görsel üretim sağlayıcıları | 6f511d4 | MIT | — | pending review | Ücretli sağlayıcı riski; yalnız ücretsiz/yerel yollar | Asset üretimi ayrı görev (M02-T07) |
| `harness/agent-api` (RL baselines) | 6f511d4 | MIT | — | adapt (QA) | Oyun dengesini ve rastgele denemeyle ustalık verilmediğini ölçmek için | "rastgele oyuncu ustalık alamaz" testi |

## 3D motoru — sahip kararı 2026-12-19
- **3D motoru: Three.js (MIT) — sahip kararı 2026-12-19.** DEVICE_PROFILE'daki "gerekçeli boşluk analizi" şartı bu kayıtla karşılanır.
- Upstream `6f511d4` 3D desteği (yerel `vendor/game-anything` incelendi):
  - `ga.schema.json` `look.dimension`: `2d | 2.5d | 3d`.
  - Three.js starter'ları: `modes/guided/starters/3d`, `diorama`, `scene`, `realtime` (CHANGELOG: prosedürel prop, ışık, fizik yardımcıları); Three.js **r187** paket içinde (`vendor/`, NOTICES).
  - 3D şablonlar: `modes/guided/templates/balance-3d` (tork/denge — Fen kaldıraç/kuvvet için aday), `traffic-3d`.
  - `ga assets blender` (GLB + inceleme görselleri), `ga build` (Godot/Unity dışa aktarma — kapsam dışı: yalnız Android PWA).
- Karar: MASAL 3D katmanı önce upstream 3D starter + r187'yi yeniden kullanır (`reuse/adapt`); yalnız eksikler (tablet kalite kademeleri, dokunma vekilleri, 2D yedek, MASAL köprüsü) eklenir. Sürüm sabit, paket içinde (CDN yok), manifestte lisans + sha256.
- Bekleyen: `ga validate` render denetiminin WebGL tuvaliyle çalıştığının pilotta doğrulanması; SM-X810 FPS ölçümü (gerçek cihaz).
- **Pilot 2 — Pizza İmparatorluğu (G06-01-07) 3D görünümü, 2026-12-19 (M04-T01-3D):** `modes/guided/starters/3d/game/assets/three/three.module.js` + `three.core.js` (r187, sha256 `104f5614…`/`613e370f…`, MIT, lisans metni starter `THIRD-PARTY-NOTICES.md`'den) oyun paketine **birebir kopya** (`game/assets/three/`, CDN yok; `three.webgpu.js` alınmadı). Starter `life/three.js` `orthographicDiorama`/`lightDiorama` düzeni `game/view3d.js`'e **uyarlandı** (ortografik eğik kamera, yarımküre + yönlü ışık). Upstream'de olmayan, MASAL'a özgü: kesir doğruluğu için kama geometrisi + afin izdüşüm testi, DOM `data-ga-action` dokunma yolu (raycast → aynı düğme), kamera panosu arka plan, tablet kalite kademeleri, 2D teknik yedek. `ga assets import --from-gen` kullanılmadı (ga.json `art.line: gen` gerektiriyor; manifest kaydı elle, aynı alanlarla). `ga validate` render denetimi WebGL tuvaliyle PASS (bekleyen madde pilotta doğrulandı); world FAIL önceden vardı (53%, panel düzeni). Kuvvet pilotunun view3d dosyası okunmadı/kopyalanmadı (bağımsız).
- **Pilot 1 — Kuvvet Arenası (G06-02-04) 3D görünümü, 2026-12-19 (M04-T02-3D):** `modes/guided/starters/3d/renderer-min/three.module.js` + `three.core.js` + `LICENSE` (r187, sha256 `64c4e7ca…`/`32a98c0b…`/`8b378ebe…`, MIT) oyun paketine **birebir kopya** (`game/assets/three/`, CDN yok, addon yok); manifestte `source.upstream = vendor/game-anything@6f511d4:modes/guided/starters/3d/renderer-min/<dosya>`. Starter `makeRenderer` düzeni (WebGL2 bağlamı, sRGB çıkış, DPR sınırı) ve `balance-3d` şablonundan blob gölge, gökyüzü/arka pano, low-poly kutu/top, konfeti fikirleri `game/view3d.js`'e **uyarlandı**. Upstream'de olmayan, MASAL'a özgü: z=0 düzlemini 2D dünya koordinatına birebir kilitleyen perspektif kamera (kaydırma = kamera ötelemesi; doğruluk öğeleri — kuvvet okları, değerler, göstergeler — 2D bindirmede kodla), ekran-uzayı dokunma vekilleri (≥48 px) → aynı DOM `data-ga-action` düğmesi, kalite kademeleri + FPS ile düşüş, yazılım WebGL/bağlam kaybı/WebGL yok → 2D teknik yedek. Arka planlar codex-imagegen taslağı (sahip yetkili, PROVENANCE). Pizza pilotunun view3d dosyası okunmadı/kopyalanmadı (bağımsız).
