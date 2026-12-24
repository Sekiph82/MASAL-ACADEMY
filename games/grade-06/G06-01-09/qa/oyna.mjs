// Gerçek dokunuşla oynanış, ekran görüntüsü ve ölçüm: node qa/oyna.mjs <çıktı klasörü> [--only tab|ui]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.join(import.meta.dirname, '..'), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
let bytes = 0; const srv = http.createServer((q, r) => { const p = path.join(root, 'game', new URL(q.url, 'http://x').pathname); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } bytes += b.length; r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
await new Promise((r) => srv.on('listening', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }); let bad = 0;
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
for (const [n, width, height] of [['tab', 1400, 876], ['ui', 1280, 560]].filter(([n]) => !only || n === only)) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true }), p = await c.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errs.push(m.text()); }); p.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1') && !/^(data|blob):/.test(r.url())) errs.push('dış istek ' + r.url()); }); p.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) errs.push(r.url()); });
  bytes = 0; const t0 = Date.now(); await p.goto(url + '?seed=4'); await p.waitForFunction(() => window.__SM__?.ready(), null, { timeout: 90000 }); console.log(n, 'hazır', Date.now() - t0, 'ms', (bytes / 1e6).toFixed(2), 'MB');
  const seen = new Set(), shot = async (k, w = 900) => { if (seen.has(k)) return; seen.add(k); await p.waitForTimeout(w); await p.screenshot({ path: `${out}/${n}-${k}.png` }); };
  const st = () => p.evaluate(() => { const s = __GA__.state(); return { step: s.step, li: s.li, ti: s.ti, sel: s.sel, n: s.items.length, good: GAME_RULES.expected(s), bad: __GA__.legalActions().map((a) => a.id).find((id) => GAME_RULES.tags(s, { id }).some((x) => x.endsWith('violate'))) }; });
  const tap = async (id) => { try { await p.tap(`[data-ga-action="${id}"]`, { timeout: 4000 }); } catch (e) { errs.push(`dokunulamadı ${id}: ${String(e.message).split('\n').slice(0, 6).join(' | ')}`); await p.evaluate((i) => __GA__.step(i), id); } };
  const wrong = new Set(), begin = Date.now();
  for (let k = 0; k < 250; k++) {
    const s = await st();
    if (s.step === 'lesson') { await shot(`ders-${s.li}-${k}`, 700); await tap('learn'); await p.waitForTimeout(150); continue; }
    if (s.step === 'end') { await shot(`son-${s.li}`); if (s.li === 3) break; await tap('onward'); await p.waitForTimeout(250); continue; }
    await shot(`bolum-${s.li}`, 1400);
    if (s.sel !== null) await shot(`secili-${s.li}`, 500);
    if (s.bad && !wrong.has(s.li)) { wrong.add(s.li); await tap(s.bad); await shot(`yanlis-${s.li}`, 800); continue; }
    await tap(s.good); await p.waitForTimeout(420);
    const a = await st(); if (s.good !== 'crate' && a.n < s.n) await shot(`birlesti-${s.li}`, 60); if (a.ti !== s.ti) await shot(`satildi-${s.li}`, 100);
    if (s.good === 'f-' + '' ) break;
  }
  const e = await st(); if (e.step !== 'end' || e.li !== 3) errs.push('bitmedi ' + JSON.stringify(e));
  const ft = await p.evaluate(() => new Promise((ok) => { const t = []; let l = performance.now(); const g = (x) => { t.push(x - l); l = x; if (t.length < 120) requestAnimationFrame(g); else { t.sort((a, b) => a - b); ok({ orta: +t[60].toFixed(1), p95: +t[113].toFixed(1), ...__SM__.info() }); } }; requestAnimationFrame(g); }));
  await p.tap('#gear'); await shot('ayar', 200); await p.tap('#map'); await shot('harita', 200);
  console.log(n, 'süre', Math.round((Date.now() - begin) / 1000), 'sn; kare', JSON.stringify(ft), 'hata', errs.length, errs.slice(0, 4)); bad += errs.length; await c.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
