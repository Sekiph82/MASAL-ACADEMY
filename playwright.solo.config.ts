import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Aynı makinede paralel çalışan oturumlar 4173 önizleme sunucusunu paylaşıp birbirinin koşusunu düşürmesin diye
// ayrı portta kendi önizleme sunucusunu açan kopya. Kullanım: E2E_PORT=4183 npx playwright test -c playwright.solo.config.ts ...
const port = Number(process.env.E2E_PORT || 4183);
export default defineConfig({
  ...base,
  reporter: [['line'], ['json', { outputFile: process.env.E2E_JSON || `reports/evidence/e2e-solo-${port}.json` }]],
  use: { ...base.use, baseURL: `http://localhost:${port}` },
  webServer: { command: `npx vite preview --port ${port} --strictPort`, cwd: 'apps/academy', url: `http://localhost:${port}`, reuseExistingServer: false, timeout: 60_000 },
});
