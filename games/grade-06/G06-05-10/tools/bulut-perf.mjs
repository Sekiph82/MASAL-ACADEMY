// Bulut bölümünün kare süresi (dikey eşitleme kapalı): tek bulut ve sonuçtaki beş bulut. Bu bilgisayardaki ölçümdür, tablet ölçümü değildir.
// node tools/bulut-perf.mjs <oyun klasörü> [<oyun klasörü> ...]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from '@playwright/test';
const roots = process.argv.slice(2), mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] });
try {
  for (const root of roots.map((r) => path.resolve(r))) {
    const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
    await new Promise((r) => srv.once('listening', r));
    const p = await b.newPage({ viewport: { width: 1400, height: 876 } });
    await p.goto(`http://localhost:${srv.address().port}/game/index.html?seed=1&q=full`); await p.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 90000 });
    const step = (id) => p.evaluate((x) => __GA__.step(x), id), good = () => p.evaluate(() => [...GAME_RULES.goodActions(__GA__.state())][0]);
    const measure = async (name, wait) => { await p.waitForTimeout(wait); const r = await p.evaluate(async () => { const d = []; let last = performance.now(); const end = last + 3000; await new Promise((ok) => { const f = (n) => { d.push(n - last); last = n; if (n < end) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); d.sort((a, b) => a - b); const i = __VIEW3D__.debug.renderer.info.render; return { orta: +d[d.length >> 1].toFixed(2), p95: +d[(d.length * 0.95) | 0].toFixed(2), kare: d.length, cagri: i.calls, ucgen: i.triangles }; }); console.log(path.basename(path.dirname(path.dirname(path.dirname(root)))) || root, name, JSON.stringify(r)); };
    await p.evaluate(() => { const G = __GA__, s = G.snapshot(); s.unlocked = 13; s.done = false; GAME_RULES.jumpTo(s, 13); s.events = []; G.restore(s); });
    await step('start'); await p.waitForTimeout(2500);
    let x = await good(); if (x.startsWith('guess-')) await step(x); else { await step(x); await p.evaluate(() => __GA__.step('arrive')); await step('cloud'); }
    await measure('tek bulut', 2000);
    for (let n = 0; n < 30 && (await p.evaluate(() => __GA__.state().step)) === 'fly'; n++) await step(await good());
    await measure('beş bulut', 800); await measure('sonuç sonrası', 12000);
    await p.close(); srv.close();
  }
} finally { await b.close(); }
