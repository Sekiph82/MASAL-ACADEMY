# Yeşil Dünya (G06-02-23)

Üç şeritli kart oyunu. Tasarım: `design/GDD.md`. Kural çekirdeği Latent Legends'tan uyarlandı (MIT, `game/LICENSE-latent-legends.txt`).

Durum: ilk oynanabilir dilim, dört bölüm. Öğretmen incelemesi, öğrenci denemesi ve SM-X810 ölçümü yapılmadı.

- Metinler: `python art/tr.py` → `game/i18n/tr.json`
- Bildirimler: `python design/make.py` → `masal.json`, `ga.json`, `design/*.json`
- Görseller: `python art/manifest.py`, `python art/generate.py <run.py>`, `python art/cut.py`
- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-02-23.test.ts`
- Ekran ve duman testi: `node games/grade-06/G06-02-23/qa/shots.mjs <klasör>`
- Game-Anything: `node scripts/verify-games.mjs G06-02-23`
