# Şehir Mimarı (G06-01-17)

Sahip: claude. Ders: Matematik. Konu: Alan. Kapsam: IN.
İskele: `node scripts/new-game.mjs G06-01-17 --owner claude` (templates/masal-plain, Game-Anything ga init plain).

Durum: tam oyun (in_development, tur 5, 2026-12-24). İçerik `content/v9/math/city-architect/tasks.json` (117 özgün görev +
15 MEB yuvası, oyunda değil) → `node games/grade-06/G06-01-17/tools/sync-content.mjs` → `game/content-v9.js`, masal.json, design/levels.json.
33 oyun seviyesi (öğren + ustalık; vaka, onarım, sınav). Cevaplar yeniden hesaplanır (rules.js, eval yok); 25 hata kodu → onarım seviyesi.
Ustalık = bağımsız (ipucusuz) hatasız iki görev; sınav (L19) sade sayfa, dünya/ipucu yok. Yöntem açıklamaları yalnız cihazda (localStorage), puanlanmaz.
3D: Three.js r187 + GLTFLoader (upstream paket), Kenney City Kit + Car Kit + Platformer Kit + Mini Characters (CC0, `art/source/PROVENANCE.md`).
`?view=2d` 2D yedek; WebGL yoksa/bağlam kaybında otomatik. Test yardımcısı: `__G17__.goTask('019', 0)`.
Gerçek SM-X810 cihaz testi, öğrenci/öğretmen doğrulaması ve izinli MEB soruları YOK.

Doğrulama:

- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-01-17.test.ts`
- Game-Anything: `node scripts/verify-games.mjs G06-01-17`
- Tablet E2E: `npx playwright test tests/e2e/games/G06-01-17.spec.ts`
- Ekran görüntüsü + dokunulabilirlik: `node games/grade-06/G06-01-17/qa/shots.mjs <çıktı> [ad deseni]`
- Gerçek dokunma olayıyla sürükleme, onarım, kayıt: `node games/grade-06/G06-01-17/qa/touch.mjs`
- E2E, ortak dist'e yazmadan: `npx playwright test -c games/grade-06/G06-01-17/qa/e2e.config.mjs`
- Çözüm yolu ve dokunma hedefleri: `node games/grade-06/G06-01-17/qa/route.mjs 1400 876` ve `… 1280 560` (süs hedefleri dahil)
