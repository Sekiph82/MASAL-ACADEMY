# G06-01-05 Hazine Paylaşımı

- Aç: `game/index.html` bir statik sunucudan (paket kökü `game/`).
- Birim testi: `npx vitest run tests/unit/games/G06-01-05.test.ts`
- Doğrulama: `node scripts/verify-games.mjs G06-01-05`
- Ölçüm yardımcıları: `window.__OLCUM__`; kalite: `?kalite=HIGH|MEDIUM|LOW`. Yeni samur adayı `?kahraman=ovm` ile açılır; sahip seçene kadar varsayılan değildir. Yeniden üretim: `blender -b --factory-startup --python art/samur_ovm.py -- game/assets/img/samur_ovm.glb art/samur_ovm.blend`.
- Ağaçlar: ProcThreeTree (MIT, `game/licenses/ProcThreeTree-MIT.txt`), geliştirme bilgisayarında üretildi, `game/assets/agac/`. İnsan ve nesne modelleri: Polyfork (CC BY 4.0, `game/assets/polyfork/KAYNAK.md`).
- Kazanım: MAT.6.1.4 (yalnız ortak bölen). Plan: `design/LEVEL_PLAN.md`.
