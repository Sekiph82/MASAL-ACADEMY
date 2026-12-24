// Duman testi + ekran görüntüsü: node games/grade-06/G06-01-13/qa/shots.mjs <çıktı klasörü> [tab|ui]
// Oyunu gerçek dokunuşla (DOM düğmeleri, bir kez de sürükleme) baştan sona oynar; sayfa hatası, dış istek ve kayıt denetlenir.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from '@playwright/test';
const root = path.join(import.meta.dirname, '..'), out = process.argv[2], only = process.argv[3]; fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(root, 'game', new URL(q.url, 'http://x').pathname); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
await new Promise((r) => srv.on('listening', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
for (const [n, width, height] of [['tab', 1400, 876], ['ui', 1280, 560]].filter((x) => !only || x[0] === only)) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true }), p = await c.newPage(), errs = []; let bytes = 0; await p.addInitScript(() => { window.__starts = 0; const f = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__starts++; return f.apply(this, a); }; const m = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function (...a) { window.__starts++; return m.apply(this, a); }; }); p.setDefaultTimeout(240000);
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push(m.text()); });
  p.on('response', async (r) => { if (!r.url().startsWith('blob:') && !r.url().startsWith(url.slice(0, -11))) errs.push('dış istek ' + r.url()); if (r.status() >= 400 && !r.url().includes('favicon')) errs.push(r.status() + r.url()); try { bytes += (await r.body()).length; } catch { /* */ } });
  const t0 = Date.now(); await p.goto(url + '?mute&kalite=high'); await p.waitForFunction(() => window.__GA__ && document.getElementById('load').hidden, null, { timeout: 300000 }); console.log(n, 'yükleme', Date.now() - t0, 'ms', (bytes / 1048576).toFixed(2), 'MB', 'webgl:', await p.evaluate(() => window.__VIEW__.game.renderer.type === 2));
  await p.evaluate(() => { __GA__.reset(11); }); await p.waitForTimeout(2600);
  const shot = (k) => (console.log(n, k), p.screenshot({ path: `${out}/${n}-${k}.png` }));
  const idle = () => p.waitForFunction(() => !window.__VIEW__.busy(), null, { timeout: 240000 });
  const tap = async (id) => { await p.locator(`[data-ga-action="${id}"]`).tap({ timeout: 90000 }); };
  const st = (f) => p.evaluate(f), good = () => st(() => GAME_RULES.expected(__GA__.state())), kind = () => st(() => __GA__.state().step);
  const until = async (stop) => { for (let i = 0; i < 300 && !(await st(stop)); i++) { await idle(); await tap(await good()); } await idle(); };
  const wrongSwap = () => st(() => { const s = __GA__.state(), R = GAME_RULES; let best = null; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const t = structuredClone(s); R.apply(t, { id: `tap-${r}-${c}` }); R.apply(t, { id: `tap-${r}-${c + 1}` }); if (t.bad && (!best || t.bad.w > best.w)) best = { w: t.bad.w, a: `tap-${r}-${c}`, b: `tap-${r}-${c + 1}` }; } return best; });
  await shot('01-giris'); await tap('go'); await p.waitForTimeout(700); await shot('02-isik'); await idle(); await p.waitForTimeout(300); await shot('03-parla');
  { const a = await good(); await tap(a); const z = await good(); await tap(z); await p.waitForTimeout(330); await shot('04-damar'); await p.waitForTimeout(500); await shot('05-uc'); await idle(); await p.waitForTimeout(200); await shot('06-sonra'); }
  await until(() => __GA__.state().step === 'cleared'); await shot('07-vagon-doldu'); await tap('next'); await p.waitForTimeout(1500); await shot('08-lamba');
  await tap('n-up'); await tap('lamp'); await idle(); await shot('09-lamba-yanlis'); await until(() => __GA__.state().step === 'mine');
  { const w = await wrongSwap(); await tap(w.a); await tap(w.b); await idle(); await p.waitForTimeout(150); await shot('10-yanlis-takas'); }
  { await tap('hint'); const s = await good(); const box = await p.locator(`[data-ga-action="${s}"]`).boundingBox(); await tap(s); const z = await p.locator(`[data-ga-action="${await good()}"]`).boundingBox(); await tap(s); const m = (q) => [q.x + q.width / 2, q.y + q.height / 2], before = await st(() => __GA__.state().light); await p.mouse.move(...m(box)); await p.mouse.down(); await p.mouse.move((m(box)[0] + m(z)[0]) / 2, (m(box)[1] + m(z)[1]) / 2); await p.mouse.move(...m(z)); await p.mouse.up(); await idle(); if (await st(() => __GA__.state().light) <= before) errs.push('sürükleme çalışmadı'); }
  await until(() => __GA__.state().step === 'end'); await p.waitForTimeout(400); await shot('11-bolum-sonu'); await tap('onward'); await p.waitForTimeout(1500); await shot('12-sekil'); await until(() => __GA__.state().step === 'mine'); await p.waitForTimeout(300); await shot('13-sekil-tahta');
  await until(() => __GA__.state().li === 3); await p.waitForTimeout(400); await shot('14-sondaj');
  { const i = await st(() => { const v = __GA__.state().tasks[0]; return v.opts.indexOf(v.ans + v.n); }); await tap('dig-' + i); await p.waitForTimeout(900); await shot('15-matkap'); await idle(); await shot('16-sondaj-yanlis'); }
  await until(() => __GA__.state().step === 'cleared'); await shot('17-sondaj-dogru'); await tap('next'); await p.waitForTimeout(300); { const i = await st(() => { const v = __GA__.state().tasks[1]; return v.opts.indexOf(v.ans + 1); }); if (i >= 0) { await tap('dig-' + i); await idle(); } await shot('18-sondaj-2'); }
  await until(() => __GA__.state().li === 4); await p.waitForTimeout(400); await shot('19-tunel');
  for (let i = 0; i < 3; i++) await tap('more-10'); await tap('build'); await p.waitForTimeout(600); await shot('20-kurulum'); await idle(); await shot('21-tunel-yanlis'); await until(() => __GA__.state().step === 'cleared'); await shot('22-tunel-dogru');
  await until(() => __GA__.state().step === 'end'); await p.waitForTimeout(700); await shot('23-son'); await p.tap('#map'); await p.waitForTimeout(300); await shot('24-harita');
  if (!(await st(() => __GA__.state().done))) console.log(n, 'not: ustalık yok (bilerek yanlış yapıldı), done=false');
  await p.waitForTimeout(400); const saved = await st(() => localStorage.getItem('kristal-madeni-v1')); await c.setOffline(true); await p.waitForTimeout(100); if (!saved || JSON.parse(saved).li !== 4) errs.push('kayıt yok'); await c.setOffline(false);
  await p.reload(); await p.waitForFunction(() => window.__GA__ && document.getElementById('load').hidden, null, { timeout: 90000 }); if (await st(() => __GA__.state().li) !== 4) errs.push('kayıttan dönmedi');
  { const quiet = await st(() => __starts); if (await p.getAttribute('#mute', 'aria-pressed') === 'true') { await p.tap('#mute'); } await tap('again'); await p.waitForTimeout(1500); await tap('more-10'); await p.waitForTimeout(500); const loud = await st(() => __starts); console.log(n, 'ses başlatma: kapalı', quiet, 'açık', loud); if (quiet || !loud) errs.push('ses'); await p.tap('#mute'); }
  const ft = await st(() => new Promise((ok) => { const t = []; let l = performance.now(); const k = (x) => { t.push(x - l); l = x; t.length < 100 ? requestAnimationFrame(k) : ok(t.sort((a, z) => a - z)); }; requestAnimationFrame(k); })); console.log(n, 'kare ort.', ft[50].toFixed(1), 'p95', ft[95].toFixed(1), 'ms (yazılım WebGL, meşgul PC)');
  console.log(n, 'hata:', errs.length, errs.slice(0, 5)); bad += errs.length; await c.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
