// ERA Academy'yi Cloudflare Workers'a (ücretsiz plan) yükler: uygulama (apps/academy/dist, statik) + /api sunucusu (D1).
// Kullanım (repo kökü): npm run build && node scripts/deploy-cloudflare.mjs   — önce bir kez: npx wrangler login
// Adres: https://era-academy.eraacademy.workers.dev
// MEB soruları repoda DEĞİL: varsa yerel/MEB-kaynak/sorular dist/meb altına kopyalanır; sunucu /meb/* yalnız oturumla verir.
import { execSync } from 'node:child_process';
import { cpSync, existsSync } from 'node:fs';
const meb = 'yerel/MEB-kaynak/sorular';
if (existsSync(meb)) cpSync(meb, 'apps/academy/dist/meb', { recursive: true, filter: (f) => !/report\.md$/.test(f) });
execSync('npx wrangler deploy', { cwd: 'apps/server', stdio: 'inherit', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } });
