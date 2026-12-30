// Yalnız oyun klasörünü sunan küçük yerel sunucu (testler için).
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };
export async function serve() {
  const server = createServer((req, res) => {
    const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(dir + sep) || !existsSync(p)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { url: `http://127.0.0.1:${server.address().port}/index.html`, close: () => server.close() };
}
