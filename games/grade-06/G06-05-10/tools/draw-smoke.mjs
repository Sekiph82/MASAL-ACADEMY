// Gerçek fare sürüklemesiyle yol çizme: düz çizgi kalır ve nedeni görünür, izinli duraklardan çizilen yol döşenir,
// kervanda geri sürükleme ve “Son parçayı sil” çalışır. node tools/draw-smoke.mjs <klasör> <genişlik> <yükseklik>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'file:///C:/Users/sekip/Desktop/MASAL-ACADEMY/node_modules/@playwright/test/index.mjs';
const [out = 'qa/draw', w = 1400, h = 876] = process.argv.slice(2), root = path.join(import.meta.dirname, '..'), tag = `${w}x${h}`;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise((r) => srv.once('listening', r)); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errors = [], res = {};
try {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true });
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/game/index.html?seed=1&fast=1`); await p.waitForFunction(() => document.documentElement.dataset.view === '3d', null, { timeout: 90000 });
  const shot = (n) => p.screenshot({ path: path.join(out, `${tag}-${n}.png`) });
  const open = async (id) => {
    const t = await p.evaluate((id) => { const R = GAME_RULES, G = __GA__, t = R.JOBS.find((j) => j.id === id), s = G.snapshot(), li = R.LEVELS.findIndex((l) => l.job === t.job); s.unlocked = li; s.done = false; R.jumpTo(s, li); s.q[0] = id; s.qi = 0; s.sites = []; s.step = 'fly'; R.upgrade(s); s.step = 'fly'; s.events = []; if (t.job === 'kervan') { s.ans.load = t.ends[0]; s.ans.track = [GAME_LAND.at(t.w, t.ends[0]).map(Math.round)]; } G.restore(s); return t; }, id);
    await p.waitForFunction((w) => __VIEW3D__.land?.w === w && __VIEW3D__.roadMode(), t.w, { timeout: 60000 }); await p.waitForTimeout(1500); await p.evaluate(() => __VIEW3D__.settleRoad()); await p.waitForTimeout(400); return t;
  };
  const screen = (t, pts) => p.evaluate(([w, pts]) => pts.map((q) => __VIEW3D__.toScreen(...(Array.isArray(q) ? q : GAME_LAND.at(w, q)))), [t.w, pts]);
  const drag = async (pts) => { const [a, ...rest] = pts; await p.mouse.move(...a); await p.mouse.down(); for (const q of rest) await p.mouse.move(...q, { steps: 40 }); await p.mouse.up(); await p.waitForTimeout(250); };
  const state = () => p.evaluate(() => { const S = __GA__.state(); return { n: S.ans.track.length, err: S.err, step: S.step, reached: GAME_RULES.reached(S, GAME_RULES.cur(S)) }; });
  const press = async (re) => { const btn = p.getByRole('button', { name: re }).first(); await btn.click(); await p.waitForTimeout(900); };
  // yol işi: önce düz, sonra duraklardan
  let t = await open('r1'); await shot('r1-bos');
  await drag(await screen(t, t.ends)); res.straight = await state(); await shot('r1-duz');
  await press(/döşe/i); res.straightCheck = await state(); await shot('r1-duz-sonuc');
  t = await open('r1');
  const prev = {}, queue = [t.ends[0]]; while (queue.length) { const a = queue.shift(); for (const e of t.ok) { const [x, y] = e.split('-'), n = x === a ? y : y === a ? x : null; if (n && !(n in prev) && n !== t.ends[0]) { prev[n] = a; queue.push(n); } } }
  const chain = [t.ends[1]]; while (chain[0] !== t.ends[0]) chain.unshift(prev[chain[0]]);
  await drag(await screen(t, chain)); res.route = await state(); await shot('r1-yol');
  await press(/döşe/i); await p.waitForTimeout(2500); res.routeCheck = await state(); await shot('r1-yol-sonuc');
  // kervan: çiz, geri sürükle, düğmeyle sil
  t = await open('v5'); const [a, c] = await screen(t, t.ends), at = (k) => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k];
  await drag([at(0), at(0.3), at(0.6)]); res.draw = (await state()).n;
  await drag([at(0.6), at(0.45), at(0.3)]); res.rewind = (await state()).n;
  await press(/Son parçayı sil/); res.back = (await state()).n; await shot('v5-sil');
  await drag(await screen(t, t.ends)); await shot('v5-hat'); await press(/teslim/i); res.kervanStraight = await state(); await shot('v5-duz-sonuc');
} catch (e) { console.log('durdu', String(e.stack).slice(0, 900)); } finally { await b.close(); srv.close(); }
console.log(JSON.stringify(res)); console.log('hata', errors.length, errors.slice(0, 6).join('\n'));
