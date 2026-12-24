import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.join(import.meta.dirname, '../../../..'); const game = path.join(import.meta.dirname, '../game'); const P = '/games/G06-01-17/game/';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
http.createServer((q, r) => {
  let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u.endsWith('/')) u += 'index.html';
  const f = u === `${P}masal-bridge.js` ? path.join(root, 'packages/game-sdk/game/masal-bridge.js') : u.startsWith(P) ? path.join(game, u.slice(P.length)) : path.join(root, 'apps/academy/dist', u);
  fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(b); });
}).listen(Number(process.argv[2]));
