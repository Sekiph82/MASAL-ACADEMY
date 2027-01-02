// Yükleme ekranının resmi: oyunun kendi dünyasından, arayüzsüz bir kare. Kullanım (tarayıcı sırasıyla): node games/grade-06/G06-06-07/qa/loading.mjs
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import('@playwright/test');
const game = fileURLToPath(new URL('../game', import.meta.url));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  const p = normalize(join(game, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!p.startsWith(game + sep) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1400, height: 876 } });
const base = `http://127.0.0.1:${server.address().port}/index.html?mute`;
await page.goto(base);
await page.waitForSelector('html[data-ready]');
await page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 60000 });
await page.addStyleTag({ content: '#app > :not(canvas) { display: none !important; }' });
await page.waitForTimeout(1500);
await page.screenshot({ type: 'jpeg', quality: 70, path: join(game, 'assets', 'loading.jpg') });
// İkinci adım: yükleme ekranının kendisi (ilk kare tutulur), göz denetimi için.
if (process.argv[2]) { await page.goto(`${base}&load`); await page.waitForSelector('html[data-ready]'); await page.waitForTimeout(800); await page.screenshot({ type: 'jpeg', quality: 70, path: process.argv[2] }); }
await browser.close(); server.close();
