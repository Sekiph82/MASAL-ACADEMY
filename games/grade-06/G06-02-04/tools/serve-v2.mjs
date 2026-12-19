// Yerel statik sunucu (yalnız geliştirme/test): depo kökünü 127.0.0.1:<port> üzerinden sunar; game-v2 henüz sync-games'te yok.
// Kullanım: node games/grade-06/G06-02-04/tools/serve-v2.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const port = Number(process.argv[2]) || 4180;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.woff2': 'font/woff2', '.ogg': 'audio/ogg', '.txt': 'text/plain' };
createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  const f = join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403).end(); return; }
  try { const b = await readFile(f); res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(b); }
  catch { res.writeHead(404).end('yok'); }
}).listen(port, '127.0.0.1', () => console.log(`serve-v2 http://127.0.0.1:${port}/games/grade-06/G06-02-04/game-v2/index.html`));
