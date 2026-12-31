# Orman Kâşifi (G06-04-16)

Sahip: claude. Ders: İngilizce 6, ENG.6.7. Kaynak: thom-reilly/opus-demos "Out on a limb" (MIT) ve Zambrini/squirrel-view (MIT); lisanslar `game/licenses/`.
Durum: yapımda; adım 1 (L01–L04). Öğretmen, öğrenci ve SM-X810 denemesi yapılmadı. Değiştirilmemiş kaynak `wildlife-explorer` dalındaki `upstream/` klasöründedir, pakete girmez.

- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-04-16.test.ts`
- Game-Anything: `node scripts/verify-games.mjs G06-04-16`; ön denetim: `npm run precheck -- G06-04-16`
- Dokunmalı duman (başsız, sırayla): `bash <sira.sh> browser node qa/smoke.cjs 1400 876`
- Elle: `?seed=N`, `?mute`, `?q=...` (kalite ölçümü), F tuşu kare hızı.
- Harita: köşedeki «Harita» düğmesi (Esc kapatır).
- Konak (iframe) denemesi: `node qa/host.cjs`; kare süresi karşılaştırması: `node qa/measure.cjs "orig;profil"` (kaynak 8123 portunda açık olmalı); ikisi de `sira.sh browser` ile.
- Paketleme: `python -I art/pack.py <out-on-a-limb/page>`
