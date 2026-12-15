import { defineConfig, devices } from '@playwright/test';

// TABLET_FIRST.md: 768×1024, 820×1180, 800×1280 ve ters yönleri + SM-X810 CSS viewport (2800×1752 / DPR≈2.0 ≈ 1400×876 yatay).
// Emülasyon gerçek cihaz kanıtı değildir; yalnız G2 otomatik katmanıdır.
const tablet = (name: string, width: number, height: number, dpr = 2) => ({
  name,
  use: { ...devices['Desktop Chrome'], viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: true, isMobile: true },
});

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  reporter: [['list'], ['json', { outputFile: 'reports/evidence/e2e-last.json' }]],
  use: { baseURL: 'http://localhost:4173', locale: 'tr-TR', serviceWorkers: 'allow' },
  webServer: { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 60_000 },
  projects: [
    tablet('sm-x810-landscape', 1400, 876),
    tablet('sm-x810-portrait', 876, 1400),
    tablet('768x1024', 768, 1024),
    tablet('1024x768', 1024, 768),
    tablet('820x1180', 820, 1180),
    tablet('1180x820', 1180, 820),
    tablet('800x1280', 800, 1280),
    tablet('1280x800', 1280, 800),
    // Gerçek SM-X810 Chrome'da adres/sekme çubukları + Android gezinme çubuğu + kabuk başlığı açıkken oyun iframe'i (sahip fotoğrafı 2026-12-15).
    tablet('sm-x810-chrome-ui', 1280, 560),
  ],
});
