// hivebound/ kaynağından Academy paketini (game/) yeniden üretir. Kullanım: node qa/package.mjs
import { execSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('../hivebound', import.meta.url));
const game = fileURLToPath(new URL('../game', import.meta.url));
execSync('npm run generate', { cwd: app, stdio: 'inherit', env: { ...process.env, NUXT_APP_BASE_URL: '/games/G06-03-08/game/', MASAL_OUTPUT_DIR: '.output-masal-package' } });
// Eski derlemenin karma adlı dosyaları pakette kalmasın.
rmSync(game, { recursive: true, force: true });
cpSync(`${app}/.output-masal-package/public`, game, { recursive: true });
