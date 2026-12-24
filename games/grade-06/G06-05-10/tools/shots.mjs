// Görüntü alma: node tools/shots.mjs <çıktı klasörü> <genişlik> <yükseklik> [adımlar: ad|komut;…]
// YAZILIM=1 → yazılım çizimi (en yavaş durum)
// komutlar: go:<eylem>  good (doğru eylem)  land (doğru yere hemen kon)  wait:<sn>  tp:x,z,y,yaw  js:<ifade>  shot:<ad>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from '@playwright/test';
const [out, w = 1400, h = 876, plan = 'shot:ilk', query = 'seed=1'] = process.argv.slice(2), root = path.join(import.meta.dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise((r) => srv.once('listening', r)); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: process.env.YAZILIM ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true }); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('[konsol]', m.text().slice(0, 700))); p.on('pageerror', (e) => console.log('[hata]', e.message, e.stack?.slice(0, 400)));
  const t0 = Date.now(); await p.goto(`http://localhost:${srv.address().port}/game/index.html?${query}`); await p.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 90000 }); console.log('yükleme ms', Date.now() - t0, await p.evaluate(() => document.documentElement.dataset.view)); await p.waitForTimeout(900);
  for (const s of plan.split(';')) { const i = s.indexOf(':'), k = i < 0 ? s : s.slice(0, i), v = s.slice(i + 1);
    if (k === 'go') await p.evaluate((id) => window.__GA__.step(id), v);
    if (k === 'good') await p.evaluate(() => { const G = window.__GA__, S = G.state(); G.step([...window.GAME_RULES.goodActions(S)][0]); });
    if (k === 'land') await p.evaluate(() => { const G = __GA__, R = GAME_RULES; if (G.state().step === 'intro') G.step('start'); G.step([...R.goodActions(G.state())][0]); G.step('confirm-land'); });
    if (k === 'oyna') console.log('oyna ms', await p.evaluate((n) => { const t = performance.now(), G = __GA__; for (let i = 0; i < n; i++) { const g = GAME_RULES.goodActions(G.state()), x = G.legalActions().find((y) => g.has(y.id)); if (!x) break; G.step(x.id); } return Math.round(performance.now() - t); }, +v));
    if (k === 'tikla') console.log('tıkla ms', v, await p.evaluate((q) => { const t = performance.now(); document.querySelector(q).click(); return Math.round(performance.now() - t); }, v));
    if (k === 'wait') await p.waitForTimeout(v * 1000);
    if (k === 'tp') await p.evaluate((a) => window.__VIEW3D__.debug.tp(...a), v.split(',').map(Number));
    if (k === 'js') console.log(v.slice(0, 60), '→', JSON.stringify(await p.evaluate(v)));
    if (k === 'kare') console.log(await p.evaluate(() => new Promise((r) => { const a = []; let q = performance.now(); const f = (n) => { a.push(Math.round(n - q)); q = n; if (a.length < 12) requestAnimationFrame(f); else r([JSON.stringify(performance.getEntriesByType('mark').map((m) => [m.name, Math.round(m.startTime)])), a.join(' ')]); }; requestAnimationFrame(f); })));
    if (k === 'shot') await p.screenshot({ path: path.join(out, `${v}.png`) }); }
} finally { await b.close(); srv.close(); }
