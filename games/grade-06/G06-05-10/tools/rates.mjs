// Parmakla yol çizme oranları: her yol ve kervan görevinde insan gibi titreyen, geç dönen, taşan sürüklemeler gerçek görünümün
// kalemine (ekran pikseli → yer) verilir; kural motoru hattı yargılar. node tools/rates.mjs <klasör> <genişlik> <yükseklik> [tohum=50]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'file:///C:/Users/sekip/Desktop/MASAL-ACADEMY/node_modules/@playwright/test/index.mjs';
const [out = 'qa/rates', w = 1400, h = 876, seeds = '50', only = ''] = process.argv.slice(2), root = path.join(import.meta.dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise((r) => srv.once('listening', r)); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errors = [], rows = [];
try {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true });
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/game/index.html?seed=1&fast=1`); await p.waitForFunction(() => document.documentElement.dataset.view === '3d', null, { timeout: 90000 });
  const tasks = await p.evaluate(() => GAME_RULES.JOBS.filter((t) => t.job === 'rota' || t.job === 'kervan').map((t) => ({ id: t.id, job: t.job, w: t.w, ends: t.ends, build: t.build })));
  for (const task of tasks.filter((t) => !only || only.split(',').includes(t.id))) {
    await p.evaluate((task) => {
      const R = GAME_RULES, G = __GA__, s = G.snapshot(), li = R.LEVELS.findIndex((l) => l.job === task.job);
      s.unlocked = li; s.done = false; R.jumpTo(s, li); s.q[0] = task.id; s.qi = 0; s.sites = []; s.step = 'fly'; R.upgrade(s); s.step = 'fly'; s.events = [];
      if (task.job === 'kervan') { s.ans.load = task.ends[0]; s.ans.track = [GAME_LAND.at(task.w, task.ends[0]).map(Math.round)]; }
      G.restore(s);
    }, task);
    await p.waitForFunction((w) => __VIEW3D__.land?.w === w && __VIEW3D__.roadMode(), task.w, { timeout: 60000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => __VIEW3D__.settleRoad()); await p.waitForTimeout(400); await p.screenshot({ path: path.join(out, `${w}x${h}-${task.id}-bos.png`) });
    const row = await p.evaluate(([task, seeds]) => {
      const R = GAME_RULES, L = GAME_LAND, V = __VIEW3D__, S = () => __GA__.state(), W = task.w, A = L.at(W, task.ends[0]).map(Math.round), B = L.at(W, task.ends[1]).map(Math.round);
      // mantıklı güzergâh: denizden ve dik yerden uzak duran en ucuz yol
      const C = 8, x0 = -560, z0 = -560, n = 141, hs = new Float32Array(n * n), bad = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + i * C, z = z0 + j * C; hs[j * n + i] = Math.max(0, L.height(W, x, z)); }
      for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i, x = x0 + i * C, z = z0 + j * C, g = Math.hypot(hs[k + 1] - hs[k - 1], hs[k + n] - hs[k - n]) / (2 * C); bad[k] = (L.isSea(W, x, z) ? 60 : 0) + (L.inRiver(W, x, z) ? 1 : (g / 0.2) ** 4); }
      const near = new Float32Array(n * n); for (let j = 3; j < n - 3; j++) for (let i = 3; i < n - 3; i++) { let m = 0; for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) m = Math.max(m, Math.min(60, bad[(j + dj) * n + i + di])); near[j * n + i] = m; }
      const cell = ([x, z]) => Math.round((z - z0) / C) * n + Math.round((x - x0) / C), s = cell(A), t = cell(B), G = new Float64Array(n * n).fill(Infinity), from = new Int32Array(n * n).fill(-1), heap = [[0, s]]; G[s] = 0;
      const push = (v) => { heap.push(v); let i = heap.length - 1; while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } };
      const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return top; };
      while (heap.length) { const [, k] = pop(); if (k === t) break; const i = k % n, j = (k - i) / n; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, c = j + dj; if ((!di && !dj) || a < 2 || c < 2 || a >= n - 2 || c >= n - 2) continue; const m = c * n + a, d = C * Math.hypot(di, dj), slope = Math.abs(hs[m] - hs[k]) / d, cost = G[k] + d * (1 + (slope / 0.12) ** 4 + 4 * bad[m] + 3 * near[m]); if (cost < G[m]) { G[m] = cost; from[m] = k; push([cost + Math.hypot(x0 + a * C - B[0], z0 + c * C - B[1]), m]); } } }
      let ref = [B]; for (let k = from[t]; k >= 0 && k !== s; k = from[k]) ref.push([x0 + (k % n) * C, z0 + Math.floor(k / n) * C]); ref.push(A); ref.reverse();
      for (let r = 0; r < 6; r++) ref = ref.map((q, i) => (i && i < ref.length - 1 ? [(ref[i - 1][0] + 2 * q[0] + ref[i + 1][0]) / 4, (ref[i - 1][1] + 2 * q[1] + ref[i + 1][1]) / 4] : q));
      const clean = R.flaw(W, ref.map((q) => q.map(Math.round)), task.build);
      // ekran pikseli: eşit aralıklı güzergâh
      const resample = (pts, step) => { const o = [pts[0]]; let acc = 0; for (let i = 1; i < pts.length; i++) { const [u, v] = [pts[i - 1], pts[i]], len = Math.hypot(v[0] - u[0], v[1] - u[1]); for (let d = step - acc; d <= len; d += step) o.push([u[0] + (v[0] - u[0]) * d / len, u[1] + (v[1] - u[1]) * d / len]); acc = (acc + len) % step; } o.push(pts.at(-1)); return o; };
      const route = resample(ref.map((q) => V.toScreen(...q)), 7), straight = resample([V.toScreen(...A), V.toScreen(...B)], 7);
      const hidden = route.filter(([x, y]) => document.elementFromPoint(x, y)?.tagName !== 'CANVAS').length;
      const rnd = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      // insan parmağı: yavaş salınım + titreme + dönüşte geç kalıp dışarı taşma
      const human = (pts, r, wob, over) => { const a = wob * (0.4 + 0.6 * r()), f1 = 0.05 + r() * 0.08, ph = r() * 7, lag = over ? Math.floor(r() * 4) : 0, o = pts.map((q, i) => { const u = pts[Math.max(0, i - 3)], v = pts[Math.min(pts.length - 1, i + 3)], m = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, nx = -(v[1] - u[1]) / m, ny = (v[0] - u[0]) / m, e = Math.min(1, i / 6, (pts.length - 1 - i) / 6); const back = pts[Math.max(0, i - lag)], ahead = [back[0] + (back[0] - pts[Math.max(0, i - lag - 4)][0]) * lag / 4, back[1] + (back[1] - pts[Math.max(0, i - lag - 4)][1]) * lag / 4], base = i > lag + 4 ? ahead : q, s = a * Math.sin(i * f1 * 2 + ph) * e; return [base[0] + nx * s + (r() - 0.5) * 5, base[1] + ny * s + (r() - 0.5) * 5]; }); o.push(pts.at(-1), pts.at(-1), pts.at(-1), pts.at(-1)); return o; };
      const drag = (pts) => { const st = S(); st.ans.track.length = 1; st.err = null; V.draw(...V.toScreen(...st.ans.track[0]), 'down'); for (const q of pts) V.draw(q[0], q[1], 'move'); V.draw(...pts.at(-1), 'up'); const tr = S().ans.track; return { reached: R.reached(S(), R.cur(S())), flaw: R.flaw(W, tr, task.build)?.code || null, track: tr.map((q) => q.slice()) }; };
      const res = { id: task.id, clean: clean?.code || null, hidden, n: seeds, fail: 0, why: {}, straight: null, careless: 0, sample: null };
      for (let k = 1; k <= seeds; k++) { const d = drag(human(route, rnd(k * 7919), 10, true)); if (!d.reached || d.flaw) { res.fail++; const c = d.flaw || 'ulaşmadı'; res.why[c] = (res.why[c] || 0) + 1; res.sample ??= d.track; } }
      const sd = drag(straight); res.straight = sd.reached && !sd.flaw ? 'geçti' : sd.flaw || 'ulaşmadı';
      for (let k = 1; k <= seeds; k++) { const d = drag(human(straight, rnd(k * 104729), 34, false)); if (d.reached && !d.flaw) res.careless++; }
      // ekran görüntüsü için: başarısız bir örnek, yoksa son başarılı çizim
      if (res.sample) S().ans.track = res.sample; else drag(human(route, rnd(7919), 10, true)); delete res.sample; V.trail(S());
      return res;
    }, [task, +seeds]);
    await p.waitForTimeout(700); await p.screenshot({ path: path.join(out, `${w}x${h}-${task.id}-cizgi.png`) });
    rows.push(row); console.log(JSON.stringify(row));
  }
} catch (e) { console.log('durdu', String(e.stack).slice(0, 900)); } finally { await b.close(); srv.close(); }
fs.writeFileSync(path.join(out, `${w}x${h}.json`), JSON.stringify(rows));
console.log('hata', errors.length, errors.slice(0, 6).join('\n'));
