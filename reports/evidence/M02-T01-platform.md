# M02-T01 PWA ve monorepo — kanıt (2026-12-14)

Yapı: npm workspaces — `apps/academy` (Vite 8 + React 19 + vite-plugin-pwa 2, generateSW), `packages/game-sdk` (TS protokol/host/manifest + `game/masal-bridge.js`), `games/grade-06/` (Game-Anything plain paketleri), `scripts/sync-games.mjs`, `tests/e2e`.

| Komut | Sonuç |
|---|---|
| `npm install` | 400 paket, hata yok |
| `npm run typecheck` (tsc 7.0.2) | 0 hata |
| `npm test` (vitest 5.1.2) | 1 dosya, 14/14 test PASS |
| `npm run build` | dist üretildi; JS 225 kB (gzip 71 kB); SW precache 10 giriş |
| `npx playwright test` (1.65.1, headless Chromium) | 32/32 PASS — 8 tablet projesi (SM-X810 CSS 1400×876 ve dikey, 768×1024, 820×1180, 800×1280 ve ters yönleri): 10 ders, ≥48 px dokunma hedefi, yatay taşma yok, dokunmayla gezinme, ses düğmesi aria-pressed, SW sonrası çevrimdışı yeniden açılış |

Sınırlar: Emülasyon gerçek Android cihaz kanıtı değildir (TABLET_FIRST.md). Gerçek SM-X810 / Android Chrome kurulumu M02-T06 ve M04-T06'da, cihaz erişimi gerektirir.
Güvenlik: CSP `default-src 'self'`, üçüncü taraf istek yok, iframe `sandbox`, oyun kimlik bilgisi almaz.
