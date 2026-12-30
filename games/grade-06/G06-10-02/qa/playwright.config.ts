import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../../../../', import.meta.url));
const tablet = (name: string, width: number, height: number) => ({
  name,
  use: { ...devices['Desktop Chrome'], viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
});

export default defineConfig({
  testDir: `${repoRoot}/tests/e2e/games`,
  timeout: 45_000,
  use: { baseURL: 'http://127.0.0.1:5180', ...devices['Desktop Chrome'], viewport: { width: 1400, height: 876 }, hasTouch: true },
  webServer: {
    command: 'npx vite --host 127.0.0.1 --port 5180 --strictPort',
    url: 'http://127.0.0.1:5180/games/grade-06/G06-10-02/qa/profile-host.html',
    cwd: repoRoot,
    reuseExistingServer: true,
    timeout: 30_000,
  },
  projects: [
    tablet('sm-x810-landscape', 1400, 876),
    tablet('sm-x810-portrait', 876, 1400),
    tablet('768x1024', 768, 1024),
    tablet('1024x768', 1024, 768),
    tablet('820x1180', 820, 1180),
    tablet('1180x820', 1180, 820),
    tablet('800x1280', 800, 1280),
    tablet('1280x800', 1280, 800),
  ],
});
