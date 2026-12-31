// hivebound/ kaynağından Academy paketini (game/) yeniden üretir. Kullanım: node qa/package.mjs
import { execSync } from 'node:child_process';
import { cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('../hivebound', import.meta.url));
const game = fileURLToPath(new URL('../game', import.meta.url));
execSync('npm run generate', { cwd: app, stdio: 'inherit', env: { ...process.env, NUXT_APP_BASE_URL: '/__BASE__/', MASAL_OUTPUT_DIR: '.output-masal-package' } });
// Eski derlemenin karma adlı dosyaları pakette kalmasın.
rmSync(game, { recursive: true, force: true });
cpSync(`${app}/.output-masal-package/public`, game, { recursive: true });
// Karma yönlendirmede yalnız 200.html üretilir; oyunun girişi odur.
cpSync(`${game}/200.html`, `${game}/index.html`);
// Göreli adres: paket hangi klasörden sunulursa sunulsun açılır.
for (const name of readdirSync(game, { recursive: true })) {
  const file = `${game}/${name}`;
  if (!/\.(html|css|js|json)$/.test(file)) continue;
  const text = readFileSync(file, 'utf8');
  if (!text.includes('/__BASE__/')) continue;
  // CSS içindeki adresler dosyanın kendi klasörüne (_nuxt) göredir.
  writeFileSync(file, text.replaceAll('/__BASE__/', file.endsWith('.css') ? '../' : './'));
}
// Ortak köprü: paket tek başına da eksiksiz açılsın (Academy eşitlemesi aynısını koyar).
cpSync(fileURLToPath(new URL('../../../../packages/game-sdk/game/masal-bridge.js', import.meta.url)), `${game}/masal-bridge.js`);
