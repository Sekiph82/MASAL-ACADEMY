// Gerçek dokunuşla oynanış, ekran görüntüsü ve ölçüm: node qa/oyna.mjs <çıktı klasörü> [--gpu]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.join(import.meta.dirname, '..'), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
let bytes = 0; const srv = http.createServer((q, r) => { const p = path.join(root, 'game', new URL(q.url, 'http://x').pathname); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } bytes += b.length; r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
await new Promise((r) => srv.on('listening', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch({ args: process.argv.includes('--gpu') ? ['--ignore-gpu-blocklist', '--use-angle=d3d11'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
for (const [n, width, height] of [['tab', 1400, 876], ['ui', 1280, 560]].filter(([n]) => !process.argv.includes('--only') || process.argv.includes(n))) {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: process.argv.includes('--dpr2') ? 2 : 1, hasTouch: true }), p = await c.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errs.push(m.text()); }); p.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1') && !/^(data|blob):/.test(r.url())) errs.push('dış istek ' + r.url()); }); p.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) errs.push(r.url()); });
  bytes = 0; const t0 = Date.now(); await p.goto(url + '?seed=4'); await p.waitForFunction(() => window.__KE__?.ready(), null, { timeout: 60000 }); console.log(n, 'hazır', Date.now() - t0, 'ms', (bytes / 1e6).toFixed(2), 'MB');
  const shot = (k) => p.screenshot({ path: `${out}/${n}-${k}.png` }), st = () => p.evaluate(() => { const s = __GA__.state(), m = __KE__.sim(); return { step: s.step, li: s.li, ti: s.ti, note: !!s.note, good: GAME_RULES.expected(s), moving: m.moving, face: m.facing && m.facing.kind + '-' + m.facing.i, caught: m.caught }; });
  const tap = (id) => p.tap(`[data-ga-action="${id}"]`, { timeout: 5000 }).catch(() => {});
  const seen = new Set(), once = async (k, w = 0) => { if (seen.has(k)) return; seen.add(k); await p.waitForTimeout(w); await shot(k); };
  let caught = 0, wrongDone = new Set(), begin = Date.now();
  await p.waitForTimeout(700);
  while (Date.now() - begin < 480000) {
    const s = await st(); caught = Math.max(caught, s.caught);
    if (s.step === 'lesson') { await once(`ders-${s.li}-${seen.size}`, 500); await tap('learn'); await p.waitForTimeout(150); continue; }
    if (s.step === 'end') { await once(`son-${s.li}`, 900); if (s.li === 4) break; await tap('onward'); await p.waitForTimeout(250); continue; }
    await once(`yol-${s.li}-${s.step}`, 700);
    const key = s.li + s.step;
    // Her bölümde bir kez yanlış: sözcüğün önünde dur, gör, ısır.
    if (!wrongDone.has(key) && s.li < 3 && (s.step === 'syn' || s.step === 'ant')) { const w = await p.evaluate(() => { const s = __GA__.state(); return __GA__.legalActions().map((a) => a.id).find((id) => GAME_RULES.tags(s, { id }).some((t) => t.endsWith('violate'))); }); if (w) { await tap(w); await p.waitForFunction(() => { const s = __GA__.state(); return s.note || !__KE__.sim().moving; }, null, { timeout: 20000 }).catch(() => {}); if ((await st()).note) { wrongDone.add(key); await once(`yanlis-${s.li}-${s.step}`, 500); } continue; } }
    // Bir kez kaydırarak sözcüğün önüne gel: yüzleşme görünümü
    if (!s.moving) { await tap(s.good); if (s.li === 1 && !seen.has('kosu')) { await once('kosu', 900); } }
    if (s.li === 1 && !seen.has('yuz')) { const ok = await p.evaluate(() => { const m = __KE__.sim(), w = m.words.find((x) => x.on); if (!w) return false; const l = { x: w.x - 1, y: w.y }; m.hero.x = l.x * 16 + 8; m.hero.y = l.y * 16 + 8; m.hero.dir = 'left'; m.hero.next = 'left'; m.halt(); m.press('right'); return true; }); if (ok) await once('yuz', 600); await p.tap('#pad .mid'); continue; }
    await p.waitForTimeout(60); const a = await st(); if (a.ti !== s.ti || a.step !== s.step) await once(`dogru-${s.li}-${s.step}`, 380);
  }
  const e = await st(); if (e.step !== 'end' || e.li !== 4) errs.push('bitmedi ' + JSON.stringify(e));
  const ft = await p.evaluate(() => { GAME_RULES.jumpTo; return new Promise((ok) => { const t = []; let l = performance.now(); const g = (x) => { t.push(x - l); l = x; if (t.length < 180) requestAnimationFrame(g); else { t.sort((a, b) => a - b); ok({ orta: +t[90].toFixed(1), p95: +t[171].toFixed(1), ...__KE__.info() }); } }; requestAnimationFrame(g); }); });
  await p.tap('#gear'); await p.waitForTimeout(200); await shot('ayar'); await p.tap('#map'); await p.waitForTimeout(200); await shot('harita');
  console.log(n, 'süre', Math.round((Date.now() - begin) / 1000), 'sn, yakalanma', caught, 'kare', JSON.stringify(ft), 'hata', errs.length, errs.slice(0, 3)); bad += errs.length; await c.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
