# Şehir Mimarı (G06-01-17)

Sahip: claude. Ders: Matematik. Konu: Alan. Kapsam: IN.
İskele: `node scripts/new-game.mjs G06-01-17 --owner claude` (templates/masal-plain, Game-Anything ga init plain).

Durum: tam oyun (in_development, tur 3, 2026-12-19). İçerik `content/v9/math/city-architect/tasks.json` (117 özgün görev +
15 MEB yuvası, oyunda değil) → `node games/grade-06/G06-01-17/tools/sync-content.mjs` → `game/content-v9.js`, masal.json, design/levels.json.
33 oyun seviyesi (öğren + ustalık; vaka, onarım, sınav). Cevaplar yeniden hesaplanır (rules.js, eval yok); 23 hata kodu → onarım seviyesi.
Ustalık = bağımsız (ipucusuz) hatasız iki görev; sınav (L19) sade sayfa, dünya/ipucu yok. Yöntem açıklamaları yalnız cihazda (localStorage), puanlanmaz.
3D: Three.js r187 + GLTFLoader (upstream paket), Kenney City Kit + Car Kit + Platformer Kit + Mini Characters (CC0, `art/source/PROVENANCE.md`).
`?view=2d` 2D yedek; WebGL yoksa/bağlam kaybında otomatik. Test yardımcısı: `__G17__.goTask('019', 0)`.
Gerçek SM-X810 cihaz testi, öğrenci/öğretmen doğrulaması ve izinli MEB soruları YOK.

Doğrulama:

- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-01-17.test.ts`
- Game-Anything: `node scripts/verify-games.mjs G06-01-17`
- Tablet E2E: `npx playwright test tests/e2e/games/G06-01-17.spec.ts`
