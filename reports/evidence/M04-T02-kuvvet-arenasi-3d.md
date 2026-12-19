# M04-T02-3D — Kuvvet Arenası (G06-02-04) 3D görünüm pilotu — kanıt

Tarih: 2026-12-19 · Dal: `kuvvet-arenasi` · Durum: **in_progress (REVISE)** — done değil.

Sahip düzeltmesi (2026-12-19): mevcut 2D görünüm sahip onaylı DEĞİL — **2D eski görünüm, yalnız teknik yedek**. 3D ana görünümdür (WebGL donanımla çalışınca varsayılan). 2D cilalanmadı; yalnız oyunun bitirilebildiği doğrulandı.

## Ne yapıldı
- Three.js **r187** upstream `vendor/game-anything@6f511d4:modes/guided/starters/3d/renderer-min/` → `game/assets/three/` (birebir kopya, CDN yok, addon yok; manifestte MIT + sha256). Kayıt: `reports/upstream-reuse.md` (Pilot 1).
- `game/view3d.js`: perspektif kamera z=0 düzlemini 2D dünya koordinatına kilitler (kaydırma = kamera ötelemesi). 3D: fon panosu, zemin, pist, sahne aksesuarı, low-poly sandık/araba/alet kutusu/top, blob gölge, koşu halkası, hedef pedi, konfeti. 2D bindirme (kodla): robot kartları, halat, kuvvet okları, değerler, göstergeler, cetvel — ikileme yok (sandık modellenince 2D sprite çizilmez).
- Dokunma: ekran-uzayı vekiller (≥48 px) → aynı DOM `data-ga-action` düğmesine `.click()` (sandık → Deneyi Başlat `run`; A/B/C → `pt-i`). Yön pedleri kaldırıldı (flip yalnız 3 durumda yasal).
- Yedek: WebGL2 yok / modül yükleme hatası / `webglcontextlost` / sürekli <15 fps / **yazılım WebGL (SwiftShader, llvmpipe)** → `html[data-view="2d"]` + `data-view3d-fallback=<neden>`. `?view=3d` yazılım WebGL'de bile 3D'yi zorlar (test/kanıt), `?view=2d` veya Ayarlar → "Görünüm: 3D / 2D yedek".
- Kalite: high/medium/low (DPR ≤2/1.5/1), yalnız değişince çizim, reduced-motion'da animasyon yok, süre baskısı yok.
- rules.js, tasks.json, content-v9.js, hata kodları, aşamalar, masal-bridge/ga-kernel, `window.__GA__` **değişmedi**.

## Görseller (codex-imagegen, masal-art-bible)
- `art/ART_BRIEF.md`, manifest `art/drafts/imagegen-3d-20261219.json` (9 iş).
- **Üretilen: 3** — `backdrop-arena/lab/depot.png` (1774×887) → `game/assets/era3d/*.webp` (oyunda, manifestte `status: draft`, sahip onayı bekliyor). Metin/ölçek/ok yok (oyun içi ekran görüntüsüyle denetlendi).
- **Üretilmeyen: 6** (zemin ×3, pist, sandık yüzü ×2). Hatalar birebir `art/source/PROVENANCE.md`:
  `BLOCKED: [Errno 13] Permission denied: '...\Temp\tmp…\result.png'` (iki kez, tekrar eden engel), `Another generation active`, `Unreconciled or modified prior job 9c5ccef171de` (otomatik yeniden deneme yok), `floor-lab` işi ajanın 60 sn zaman aşımıyla yarıda kesildi (DB'de RUNNING, uzlaştırma bekliyor). Bu yüzeyler kodla çizilen dokularla kalır.

## Testler (yerel; komut → sonuç)
- `npx vitest run` → **146/146 PASS** (14 dosya). (Aynı gün bir ara 3 başarısız görüldü: başka ajanın G06-01-01 iş-sürüyor testleri; tekrar koşuda yeşil.)
- `npm run build` → başarılı (PWA precache three.js modüllerini içerir).
- `node scripts/verify-games.mjs G06-02-04` (son) → launch/render/input/restart/readability/onboarding PASS, determinism N/A, **world FAIL** (önceden vardı: "0% of actions sit on things in the world"). İlk koşuda input FAIL (`page.screenshot: Timeout 8000ms exceeded`, makine yükü); tekrar koşuda PASS.
- Playwright 3D spec (`tests/e2e/games/G06-02-04-3d.spec.ts`, 7 test) sm-x810-landscape tek başına: 5/7 sonra düzeltilen 2 test 2/2 → **7/7** (`reports/evidence/e2e-G06-02-04-3d.json`, `-3d-b.json`).
- Tam koşu G06-02-04 + 3D, 9 tablet profili (1280×560 dahil), `playwright.solo.config.ts` (ayrı port): `--workers=1 --timeout=120000` → **103 passed, 5 failed (57.4 dk)** (`reports/evidence/e2e-G06-02-04-3d-all.json`); 5 başarısızın hepsi zaman aşımı (çevrimdışı SW kurulumu ×3, bağlam kaybı ×1 sayfa yükleme, "her adım türü" ×1). Çevrimdışı test bütçesi 300 sn'ye çıkarıldı; `--last-failed` tekrar koşu → **5/5 PASS** (`reports/evidence/e2e-G06-02-04-3d-rerun.json`). Toplam: 108/108 (5'i ikinci denemede).
- Ortam notu (A/B ölçümü): "her adım türü" testinin 230 rAF yürüyüşü aynı makinede **eski sürüm (f21780a, 3D yok) 30.1 / 32.4 sn**, yeni sürüm `?view=2d` 34.4 sn, varsayılan 18.7 sn — 30 sn test sınırını aşan yavaşlık 3D katmanından değil, paralel ajan yükünden.

## Bütçe (shots.json, gerçek GPU: ANGLE Intel Iris Xe D3D11, kademe high)
- 1400×876: 9–44 draw call, 102–846 üçgen, 6–9 doku. 1280×560: 19–84 draw call, 362–1150 üçgen. (Sınır testi: ≤150 draw call, ≤150k üçgen.)
- FPS: başsız ölçüm güvenilmez (`fps: 0` = yalnız değişince çizim); tarayıcı bölmesinde ≈32–39 fps (gizli bölme). **Gerçek SM-X810 FPS: blocked (cihaz yok).**

## Görsel kanıt
`reports/evidence/shots/G06-02-04-3d/` — 4 profil × 11 sahne (home, push, tug, cart-run, point, ruler, lift, lab, twin, gauge, exam) tam + yakın (WebP). Halat/kanca tek (ikileme yok, `*-tug-zoom`).

## Bağımsız inceleme (CLAUDE_PEER_REVIEW)
`reports/reviews/G06-02-04-G6-2026-12-19.md` — **58/100, REVISE** (G6 eşiği ≥90; G7 ön kontrol geçmedi). Başlıca kusurlar: kuvvet okları cisimden kopuk şeritlerde (uygulama noktası öğretimiyle çelişki); bazı sahnelerde 2D bindirme ile 3D set çakışıyor (dinamometre: 2D gösterge + değişmeyen 3D yay; ok çizme görevinde boş 3D pano; önceki görevin yıldız/sevinç pozu kalıyor; kaldırma kancası sandığa bağlı değil); model aşaması yalnız doğru düğmeyi parlatıyor, yanlış mesajı genel; 1280×560'ta ana ekran kartı F₂ okunu, soru paneli HEDEF etiketini örtüyor; etkileşim sığ (sürükleme yok), ses yalnız bip.

## Açık konular
1. İnceleme kusurları (yukarıda) — 3D sahne/2D bindirme uyumu ve öğretim derinliği; ayrı görev.
2. 6 doku üretilemedi (codex-imagegen izin hatası) + 2 iş uzlaştırma bekliyor.
3. Fonlar taslak — sahip görsel onayı bekliyor.
4. Gerçek SM-X810 FPS/dokunma kabulü, öğrenci ve öğretmen testi: YAPILMADI.
5. Cloudflare dağıtımı yapılmadı (talimat). Hazırlık: build + offline (SW precache) çalışıyor; yayın sahip onayına bağlı.
