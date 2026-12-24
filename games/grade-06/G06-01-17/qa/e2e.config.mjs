// Ortak dist'i yeniden derlemeden bu oyunun e2e testi: kabuk dist'ten, oyun dosyaları kaynaktan sunulur.
// npx playwright test -c games/grade-06/G06-01-17/qa/e2e.config.mjs
import path from 'node:path'; import { defineConfig } from '@playwright/test';
const port = 4217; const root = path.join(import.meta.dirname, '../../../..');
const tablet = (name, width, height) => ({ name, use: { viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } });
export default defineConfig({
  testDir: path.join(root, 'tests/e2e/games'), testMatch: 'G06-01-17.spec.ts', timeout: 30_000, workers: 1, reporter: 'list', outputDir: path.join(root, 'test-results/G06-01-17'),
  use: { baseURL: `http://localhost:${port}`, locale: 'tr-TR', serviceWorkers: 'block' },
  webServer: { command: `node "${path.join(import.meta.dirname, 'serve.mjs')}" ${port}`, url: `http://localhost:${port}`, reuseExistingServer: false },
  projects: [tablet('sm-x810-landscape', 1400, 876), tablet('sm-x810-portrait', 876, 1400), tablet('1280x560', 1280, 560), tablet('1024x768', 1024, 768)],
});
