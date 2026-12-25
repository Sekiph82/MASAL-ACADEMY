// Çizim görevleri, gerçek tarayıcıda: node games/grade-06/G06-01-17/qa/design.mjs
// 1) HER çizim görevi ve HER varyantı, 3D ve 2D: her ölçü değişiminden sonra çizilen biçim, etiketleri ve defter aynı sayıyı gösterir;
//    verilen parsel değişmez; metnin andığı tutamaçlar vardır.
// 2) Yanında verilen parsel olan her görev ve varyant, parmakla sürüklenerek çözülür (1280×560 ve 1400×876).
// MODE=olcu | surukle (boş: ikisi) · SHOTS=<klasör> görüntü yazar
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.join(import.meta.dirname, '..', 'game'); const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(new URL(q.url, 'http://x').pathname)] || 'application/octet-stream' }); r.end(b); })).listen(0); await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); const fails = []; const MODE = process.env.MODE || ''; const SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

async function open(width, height, view) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); const p = await c.newPage(); const cdp = await c.newCDPSession(p);
  p.on('pageerror', (e) => fails.push(`sayfa hatası: ${e.message}`));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?seed=1&mute${view === '2d' ? '&view=2d' : ''}`);
  await p.waitForFunction((v) => window.__G17__ && (v === '2d' ? window.__G17__.view() === '2d' : window.__G17__.stats()?.loaded), view, { timeout: 90000 });
  return { c, p, cdp };
}
// her çizim görevi: [görev, varyant sayısı, verilen parsel var mı]
const list = async (p) => p.evaluate(() => GAME_RULES.LEVELS.filter((l) => l.part === 'atelier').flatMap((l) => l.taskIds).map((id) => {
  const t = GAME_RULES.CONTENT.tasks[id]; const steps = t.interaction.steps || [t.interaction];
  return steps.some((s) => s.type === 'tasarla') ? { id, n: (t.variants || []).length, refs: Object.keys(t.plots).length - 1 } : null;
}).filter(Boolean));
// görevi (k=0) ya da k. varyantını ekrana getir; çizim adımında dur (önce varsa sayı adımını denetleyip geçer)
async function load(p, id, k) {
  await p.evaluate(([tid, v]) => {
    window.__T0 ||= JSON.stringify(__GA__.snapshot().tasks); // her yükleme taze görev listesiyle başlar
    const R = GAME_RULES; const s = __GA__.snapshot(); s.tasks = JSON.parse(window.__T0); s.gen = {}; const li = R.LEVELS.findIndex((l) => l.taskIds.includes(tid)); const L = R.LEVELS[li]; const i = L.taskIds.indexOf(tid);
    s.unlocked = R.LEVELS.length; s.retake = {}; s.atMiss = {}; s.skipped = {}; s.vi = {};
    if (v) { s.vi = { [tid]: v - 1 }; s.atMiss = { [L.id]: [i] }; s.retake = { [L.id]: 1 }; }
    R.jumpTo(s, li, v ? 0 : i); __GA__.restore(s);
  }, [id, k]);
  await p.waitForTimeout(250);
}
const toDesign = async (p) => {
  for (let g = 0; g < 4 && (await p.evaluate(() => GAME_RULES.step(__GA__.state()).kind)) !== 'design'; g++) {
    await p.evaluate(() => { const st = GAME_RULES.step(__GA__.state()); for (const ch of String(st.expect)) __GA__.step(`key-${ch}`); __GA__.step('check'); });
    await p.waitForTimeout(150);
  }
};
// ekrandaki ve modeldeki her şey şu anki çizimle aynı mı
const audit = (p) => p.evaluate(() => {
  const R = GAME_RULES; const s = __GA__.state(); const st = R.step(s); const c = R.content(s); const M = window.__G17__.model();
  const plot = Object.values(c.plots)[0]; const shape = plot.shape; const design = st.kind === 'design';
  const first = R.task(s).steps.find((x) => x.kind === 'design'); const d = design ? s.w.dim : first.from; const [bb, h] = d; const u = plot.unit;
  const out = []; const labels = M.labels.map((q) => q.text);
  const dom = [...document.querySelectorAll('.dim')].map((e) => e.textContent.trim()).concat([...document.querySelectorAll('button, [class*="label"]')].map((e) => e.textContent.trim()));
  const want = shape === 'rect' ? [`${bb} ${u}`, `${h} ${u}`] : [`taban ${bb} ${u}`, `yükseklik ${h} ${u}`];
  for (const w of want) { if (!labels.includes(w)) out.push(`modelde etiket yok: ${w}`); if (!dom.includes(w)) out.push(`ekranda etiket yok: ${w}`); }
  // verilen parseller dışında başka taban/yükseklik yazısı kalmamalı
  const refs = Object.values(c.plots).slice(1);
  if (shape !== 'rect') { const allowed = new Set([...want, ...refs.filter((q) => q.shape === 'tri' || q.shape === 'para').flatMap((q) => [`taban ${q.b} ${u}`, `yükseklik ${q.h} ${u}`])]); for (const t of labels) if (/^(taban|yükseklik) /.test(t) && !allowed.has(t)) out.push(`eski etiket: ${t}`); }
  for (const q of refs) for (const v of q.shape === 'tri' || q.shape === 'para' ? [`taban ${q.b} ${u}`, `yükseklik ${q.h} ${u}`] : [`${q.w} ${u}`, `${q.h} ${u}`]) if (!dom.includes(v)) out.push(`verilen parselin etiketi yok: ${v}`);
  if (refs.length && M.regions.filter((r) => /^ref\d+:base$/.test(r.key)).length !== refs.length) out.push('verilen parsel çizilmemiş');
  // biçim: köşeler tahtada tam bu ölçülerde
  const X0 = R.BOARD_X0[shape]; const [W, H] = R.BOARD; const fig = M.regions.find((r) => r.key === 'p1:drawn');
  const want2 = R.corners(shape, d).map(([x, y]) => [(X0 + x - W / 2) * 0.75, (H - y - H / 2) * 0.75]);
  const near = (a, z) => Math.abs(a[0] - z[0]) < 0.01 && Math.abs(a[1] - z[1]) < 0.01;
  if (!fig || fig.poly.length !== want2.length || !want2.every((q) => fig.poly.some((r) => near(q, r)))) out.push(`biçim ${d.join()} ile aynı değil`);
  if (design && !s.w.commit) {
    const rows = [...document.querySelectorAll('#notebook .dimrow')].map((e) => e.textContent).join(' | ');
    const lock = first.cons.lock; // sabit ölçünün satırı yoktur; sorunun metninde yazar
    for (const [key, v] of [['b', bb], ['h', h]]) {
      const fixed = lock === key || (lock === 'w' && key === 'b');
      if (!fixed && !new RegExp(`(^|\\D)${v} ${u}`).test(rows)) out.push(`defter ${v} ${u} göstermiyor: ${rows}`);
      if (fixed && !new RegExp(`(^|\\D)${v} ${u}`).test(document.querySelector('#notebook').textContent)) out.push(`sabit ölçü ${v} ${u} defterde hiç yazmıyor`);
    }
    const need = shape === 'rect' || first.cons.lock === 'b' ? 1 : 2; // dikdörtgende tek köşe tutamacı
    const hs = document.querySelectorAll('.drag-handle').length;
    if (hs !== need) out.push(`tutamaç sayısı ${hs}, beklenen ${need}`);
    const text = document.querySelector('#notebook').textContent;
    if (/köşe(yi|sini|lerini)[^.]*sürükle|tepe noktasını|tabanı sürükle/i.test(text) && !hs) out.push('metin tutamaç anıyor, tutamaç yok');
  }
  return { out, dim: d.join(), shape };
});
const setDim = async (p, k, v) => p.evaluate(([kk, vv]) => { for (let g = 0; g < 24; g++) { const d = __GA__.state().w.dim; if (d[kk] === vv) return; const before = d[kk]; __GA__.step(`d${kk}-${before < vv ? 'more' : 'less'}`); if (__GA__.state().w.dim[kk] === before) return; } }, [k, v]);

if (MODE !== 'surukle') {
  for (const view of ['3d', '2d']) {
    const { c, p } = await open(1280, 560, view); const tasks = await list(p); let tasksN = 0, items = 0, sizes = 0; const seen = new Set();
    for (const t of tasks) { tasksN++;
      for (let k = 0; k <= t.n; k++) { items++; await load(p, t.id, k);
        const real = await p.evaluate(() => GAME_RULES.task(__GA__.state()).id); if (real !== (k ? `${t.id}~${k}` : t.id)) fails.push(`${view} ${t.id}: varyant ${k} yerine ${real}`);
        const note = async () => { const r = await audit(p); sizes++; for (const m of r.out) fails.push(`${view} ${real} ${r.dim}: ${m}`); return r; };
        await note(); // çizimden önceki sayı adımı dahil
        await toDesign(p); const shape = (await note()).shape;
        for (const [a, z, q] of [[1, 1, -4], [2, 10, 0], [7, 2, 3], [12, 8, 16], [16, 5, 1]]) {
          await setDim(p, 0, a); await setDim(p, 1, z); if (shape !== 'rect') await setDim(p, 2, q);
          await p.waitForTimeout(view === '3d' ? 90 : 60); const r = await note(); seen.add(`${real}:${r.dim}`);
        }
        if (SHOTS && t.refs && k === 0) await p.screenshot({ path: `${SHOTS}/${view}-${t.id}.png` });
      }
    }
    console.log(`${view}: ${tasksN} çizim görevi, ${items} görev+varyant, ${sizes} denetim, ${seen.size} farklı ölçü`);
    await c.close();
  }
}

if (MODE !== 'olcu') {
  for (const [width, height] of [[1280, 560], [1400, 876]]) {
    const { c, p, cdp } = await open(width, height, '3d'); const tasks = (await list(p)).filter((t) => t.refs); let done = 0, all = 0;
    const center = (i) => p.evaluate((n) => { const r = document.querySelector(`[data-dh="${n}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i);
    const drag = async (from, to) => { const ev = (type, pt) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [{ x: pt[0], y: pt[1] }] : [] }); await ev('touchStart', from); for (let k = 1; k <= 10; k++) { await ev('touchMove', [from[0] + (to[0] - from[0]) * k / 10, from[1] + (to[1] - from[1]) * k / 10]); await p.waitForTimeout(20); } await ev('touchEnd'); await p.waitForTimeout(350); };
    for (const t of tasks) for (let k = 0; k <= t.n; k++) {
      all++; await load(p, t.id, k); await toDesign(p); await p.waitForTimeout(700);
      const want = await p.evaluate(() => GAME_RULES.designTarget(GAME_RULES.step(__GA__.state()), __GA__.state()));
      for (let pass = 0; pass < 3; pass++) {
        const dim = await p.evaluate(() => __GA__.state().w.dim); if (dim.join() === want.join()) break;
        const n = await p.evaluate(() => window.__G17__.model().handles.length);
        for (let i = 0; i < n; i++) {
          const to = await p.evaluate(([idx, w]) => { const M = window.__G17__.model(); const H = M.handles[idx]; const d = __GA__.state().w.dim; const ax = H.axes.map((a) => a.k);
            const key = ax.map((a) => w[a]).join(); let hit = H.track.find((q) => q.k.join() === key);
            if (!hit) { const cost = (q) => q.k.reduce((m, v, j) => m + Math.abs(v - w[ax[j]]), 0); hit = [...H.track].sort((a, z) => cost(a) - cost(z))[0]; }
            return window.__G17__.screen(...hit.pos); }, [i, want]);
          await drag(await center(i), to);
        }
      }
      const r = await audit(p); for (const m of r.out) fails.push(`sürükle ${width} ${t.id}~${k} ${r.dim}: ${m}`);
      if (r.dim !== want.join()) { fails.push(`sürükle ${width}×${height} ${t.id}~${k}: ${r.dim} (hedef ${want.join()})`); continue; }
      if (SHOTS && k === 0) await p.screenshot({ path: `${SHOTS}/${width}-${t.id}-ciz.png` });
      await p.tap('[data-ga-action="pos-go"]'); await p.waitForTimeout(200);
      const m = await p.evaluate(() => GAME_RULES.step(__GA__.state()).methods.find((x) => !x.error).id); await p.tap(`[data-ga-action="${m}"]`); await p.waitForTimeout(200);
      const area = await p.evaluate(() => GAME_RULES.dimArea(GAME_RULES.step(__GA__.state()).shape, __GA__.state().w.dim)); for (const ch of String(area)) await p.tap(`[data-ga-action="key-${ch}"]`); await p.tap('[data-ga-action="check"]'); await p.waitForTimeout(500);
      if (await p.evaluate(() => __GA__.state().reveal)) done++; else fails.push(`sürükle ${width}×${height} ${t.id}~${k}: parsel açılmadı`);
      if (SHOTS && k === 0) { await p.waitForTimeout(900); await p.screenshot({ path: `${SHOTS}/${width}-${t.id}-sonuc.png` }); }
    }
    console.log(`${width}×${height} sürükleyerek: ${done}/${all} (yanında verilen parsel olan ${tasks.length} görev + varyantları)`);
    await c.close();
  }
}
await b.close(); srv.close();
for (const f of [...new Set(fails)].slice(0, 30)) console.log('BOZUK', f);
console.log(fails.length ? `${fails.length} sorun` : 'hepsi tamam'); process.exit(fails.length ? 1 : 0);
