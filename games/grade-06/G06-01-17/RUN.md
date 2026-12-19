# Şehir Mimarı (G06-01-17)

Sahip: claude. Ders: Matematik. Konu: Alan. Kapsam: IN.
İskele: `node scripts/new-game.mjs G06-01-17 --owner claude` (templates/masal-plain, Game-Anything ga init plain).

Durum: 3D dikey dilim (in_development, 2026-12-19). 5 seviye / 6 görev: sıra döşe (8×5), dikdörtgen, L parsel kes,
havuzlu park, bağımsız şantiye. Kapsam MAT.6.4.3 + MAT.6.4.2(a) (TYMM 2026 s. 96, 98) — `design/GDD.md`.
3D: Three.js r187 + GLTFLoader (upstream paket), Kenney City Kit + KayKit Traveler (CC0, `art/source/PROVENANCE.md`).
`?view=2d` 2D yedek; WebGL yoksa/bağlam kaybında otomatik. Seviye planı, transfer/sınav ekranı, G6/G7 incelemesi, gerçek SM-X810 testi YOK.

Doğrulama:

- Birim: `npx vitest run tests/unit/games.test.ts tests/unit/games/G06-01-17.test.ts`
- Game-Anything: `node scripts/verify-games.mjs G06-01-17`
- Tablet E2E: `npx playwright test tests/e2e/games/G06-01-17.spec.ts`
