// ERA Academy'yi Cloudflare Workers'a (ücretsiz plan) yükler: uygulama (apps/academy/dist, statik) + /api sunucusu (D1).
// Kullanım (repo kökü): npm run build && node scripts/deploy-cloudflare.mjs   — önce bir kez: npx wrangler login
// Adres: https://era-academy.eraacademy.workers.dev
import { execSync } from 'node:child_process';
execSync('npx wrangler deploy', { cwd: 'apps/server', stdio: 'inherit', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } });
