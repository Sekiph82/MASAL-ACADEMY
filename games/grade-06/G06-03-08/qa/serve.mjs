// Yerel test sunucusu: paketi Academy'deki yoluyla (/games/G06-03-08/game/) sunar.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BASE = '/games/G06-03-08/game/';
const dir = fileURLToPath(new URL('../game', import.meta.url));
// Academy eşitlemesinin pakete eklediği ortak köprü.
const bridge = fileURLToPath(new URL('../../../../packages/game-sdk/game/masal-bridge.js', import.meta.url));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

export async function serve() {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!path.startsWith(BASE)) { res.writeHead(404); return res.end(); }
    let file = normalize(join(dir, path.slice(BASE.length) || 'index.html'));
    if (file !== dir && !file.startsWith(dir + sep)) { res.writeHead(404); return res.end(); }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (path.slice(BASE.length) === 'masal-bridge.js') file = bridge;
    if (!existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { url: `http://127.0.0.1:${server.address().port}${BASE}`, close: () => server.close() };
}
