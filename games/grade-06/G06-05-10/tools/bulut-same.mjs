// Canlı bölümler (1.–13.) eskisiyle aynı görünüyor mu: iki sürüm aynı sabit saat ve tohumla çizilir, ekran görüntüleri saklanır.
// LEV=1-4 node tools/bulut-same.mjs <çıktı> <ad=oyun klasörü> <ad=oyun klasörü> ...
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from '@playwright/test';
const [out, ...builds] = process.argv.slice(2), mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  for (const spec of builds) {
    const [name, dir] = spec.split('='), root = path.resolve(dir);
    const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
    await new Promise((r) => srv.once('listening', r));
    const [lo, hi] = (process.env.LEV || "1-13").split("-").map(Number);
    for (let li = lo - 1; li < hi; li++) {
      const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
      // saat ve rastgelelik sabit: kareler elle ilerletilir
      await p.addInitScript(() => { let now = 0, seed = 7; const queue = []; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647; performance.now = () => now; window.requestAnimationFrame = (f) => queue.push(f); window.__frames = (n) => { for (let i = 0; i < n; i++) { now += 33; for (const f of queue.splice(0)) f(now); } }; });
      await p.goto(`http://localhost:${srv.address().port}/game/index.html?seed=1&q=full&fast=1`);
      for (let n = 0; n < 900 && !(await p.evaluate(() => { window.__frames(1); return !!document.documentElement.dataset.view; })); n++) await p.waitForTimeout(100);
      await p.evaluate((i) => { const G = __GA__, s = G.snapshot(); s.unlocked = i; s.done = false; GAME_RULES.jumpTo(s, i); s.events = []; G.restore(s); G.step('start'); }, li);
      await p.waitForTimeout(1500); await p.evaluate(() => window.__frames(150));
      await p.screenshot({ path: path.join(out, `${name}-${li + 1}.png`) }); await p.close();
    }
    srv.close();
  }
} finally { await b.close(); }
