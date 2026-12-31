// Gerçek dokunuşla odayı baştan sona oynar, kare alır; düzeni, metin boyunu, kaydı ve geometri sayısını denetler.
// node qa/shots.mjs [1400x876|1280x560] [tohum]   (tarayıcı: sira.sh browser ile)
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game'), out = join(import.meta.dirname, 'shots');
mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.ogg': 'audio/ogg' };
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x').pathname;
  if (url === '/giris/meb-oyun.js') { // sitede var; burada boş durak
    res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end('export const hazirla=()=>{};export const mebDuragi=async()=>({shown:0,first:0});'); return;
  }
  if (url === '/host.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html><style>html,body,iframe{margin:0;width:100%;height:100%;border:0;display:block}</style><iframe src="index.html?seed=5"></iframe><script>
      window.got=[];let seq=0;addEventListener('message',e=>{const m=e.data;if(m?.channel!=='masal-sdk')return;window.got.push(m);
      if(m.type==='ready')e.source.postMessage({channel:'masal-sdk',v:1,gameId:'G06-08-05',seq:seq++,type:'init',payload:{locale:'tr',muted:false,savedSnapshot:JSON.parse(localStorage.getItem('qa-snap')||'null'),startLevelId:null,profile:{nickname:'Deniz'}}},location.origin);});</script>`);
    return;
  }
  const p = join(dir, decodeURIComponent(url));
  if (!p.startsWith(dir + sep) || !existsSync(p)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const size = process.argv[2] || '1400x876', seed = Number(process.argv[3]) || 5;
const [width, height] = size.split('x').map(Number);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--mute-audio', '--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const problems = [], errors = [], note = [];
try {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, locale: 'tr-TR' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${base}/host.html`);
  const frame = page.frames()[1] || (await page.waitForEvent('frameattached'));
  await frame.waitForFunction(() => window.__ready && document.fonts.status === 'loaded', null, { timeout: 180000 }).catch((e) => { console.log(errors.join('\n') || 'hata yok, yükleme yavaş'); throw e; });
  const S = () => frame.evaluate(() => window.__GA__.state());
  const shot = async (name, wait = 1500) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: join(out, `${size}-${name}.png`), timeout: 120000 });
    const bad = await frame.evaluate(() => {
      const out = [], shown = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden';
      const rects = [];
      for (const b of document.querySelectorAll('button')) {
        if (!shown(b)) continue;
        const r = b.getBoundingClientRect(), id = b.dataset.gaAction || b.id;
        rects.push([id, r]);
        if (b.closest('#card') && !b.closest('.sheet')) continue;
        if (r.width < 47.5 || r.height < 47.5) out.push(`küçük ${id}`);
        if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`ekran dışı ${id}`);
        else if (!b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) out.push(`örtülü ${id}`);
      }
      for (const id of ['feedback', 'goal', 'caption']) { const e = document.getElementById(id); if (shown(e) && e.textContent) rects.push([id, e.getBoundingClientRect()]); }
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const [a, p] = rects[i], [b, q] = rects[j]; if (p.left < q.right - 2 && p.right > q.left + 2 && p.top < q.bottom - 2 && p.bottom > q.top + 2) out.push(`üst üste ${a}/${b}`); }
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { const e = n.parentElement; if (n.textContent.trim() && !['SCRIPT', 'STYLE'].includes(e.tagName) && shown(e) && parseFloat(getComputedStyle(e).fontSize) < 17) out.push(`küçük yazı "${n.textContent.trim().slice(0, 20)}"`); }
      if (/\b(ui|say|goal|found|name|end|intro|hint|far|why|key|room|light|frame)\.[a-zL]/.test(document.body.innerText)) out.push('ham anahtar');
      return out;
    });
    if (bad.length) problems.push(`${name}: ${bad.join(', ')}`);
  };
  // Gerçek dokunma olayları (CDP).
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const swipe = async (x0, y0, x1, y1) => {
    await touch('touchStart', x0, y0);
    for (let i = 1; i <= 8; i++) await touch('touchMove', x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8);
    await page.waitForTimeout(90); await touch('touchEnd'); // savurma sayılmasın
    await page.waitForTimeout(350);
  };
  let fallback = 0, gestures = 0;
  const tap = async (id) => {
    const el = frame.locator(`[data-ga-action="${id}"]:visible`).first();
    const box = await el.boundingBox({ timeout: 8000 });
    await touch('touchStart', box.x + box.width / 2, box.y + box.height / 2); await touch('touchEnd');
    await page.waitForTimeout(140);
  };
  const handles = () => frame.evaluate(() => window.__room.handles());
  const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
  const pieceKey = async (verb, i) => { // çok parçalı görevde düğmeler seçili parçaya aittir
    for (let n = 0; n < 4; n++) { if (await frame.locator(`[data-ga-action="${verb}:${i}"]`).count()) return tap(`${verb}:${i}`); await frame.locator('#pieceNext').click(); }
  };
  const solveTouch = async () => {
    let s = await S();
    const q = s.task;
    if (q.mech === 'light') {
      const px = (await frame.evaluate(() => document.getElementById('stage').clientHeight)) / 26;
      if (q.params.includes('x')) { gestures++; const dx = (q.aim.x - s.lamp.x) * px, dy = -(q.aim.y - s.lamp.y) * px; await swipe(width * 0.45, height * 0.5, width * 0.45 + dx, height * 0.5 + dy); }
      else { gestures++; await swipe(width * 0.45, height * 0.5, width * 0.45 + (q.aim.d - s.lamp.d) * px, height * 0.5); }
    } else if (q.mech === 'turn') {
      if (q.choose) { const h = (await handles()).find((x) => x.kind === 'pick' && x.id === q.pieces[0].shape); gestures++; await touch('touchStart', h.x, h.y); await touch('touchEnd'); await page.waitForTimeout(600); }
      for (let i = 0; i < q.pieces.length; i++) {
        const p = q.pieces[i];
        s = await S();
        const o = s.pose[i];
        if (p.axes.includes('y') || p.axes.includes('p')) {
          const h = (await handles()).find((x) => x.kind === 'turn' && x.id === i);
          let dx = -wrap(o.yaw) / 0.36, dy = -wrap(o.pitch) / 0.36;
          if (!p.axes.includes('y')) dx = 0; if (!p.axes.includes('p')) dy = 0;
          gestures++; await swipe(h.x, h.y, h.x + (dx || (dy ? 0 : 12)), h.y + dy);
        }
        if (p.move) {
          s = await S();
          const h = (await handles()).find((x) => x.kind === 'move' && x.id === i), u = await frame.evaluate(() => window.__room.unitPx());
          if (Math.hypot(s.pose[i].u, s.pose[i].v) > 0.05) { gestures++; await swipe(h.x, h.y, h.x - s.pose[i].u * u, h.y + s.pose[i].v * u); }
        }
      }
    } else {
      const sol = q.solution;
      const at = (x) => frame.evaluate((v) => window.__room.project([v, window.__room.BENCH.y + 0.3, window.__room.BENCH.z]), x);
      const shelfY = await frame.evaluate(() => window.__room.project([0, window.__room.BENCH.shelfY, window.__room.BENCH.shelfZ]).y);
      const all = [...(q.platforms || []), ...q.items].filter((o) => !(q.fixed || []).includes(o.id));
      for (const o of all) {
        s = await S();
        const box = o.id in s.x ? 's' : 'p', have = box === 's' ? s.x[o.id] : s.px[o.id], want = box === 's' ? sol.x[o.id] : sol.px[o.id];
        if (have !== want) {
          const h = (await handles()).find((x) => x.kind === 'item' && x.id === o.id), p = await at(want ?? 0);
          gestures++; await swipe(h.x, h.y, want === null ? h.x : h.x + (p.x - (await at(have ?? 0)).x) + (have === null ? (await at(0)).x - h.x : 0), want === null ? shelfY - 20 : p.y);
        }
        if (q.rule?.ratio && sol.size[o.id]) {
          for (let n = 0; n < 4; n++) {
            s = await S();
            const d = sol.size[o.id] - s.size[o.id];
            if (Math.abs(d) < 0.05) break;
            if (!(await frame.locator(`[data-ga-action="big:${o.id}"]`).count())) { const h = (await handles()).find((x) => x.kind === 'item' && x.id === o.id); await swipe(h.x, h.y, h.x + 10, h.y); }
            await tap(`${d > 0 ? 'big' : 'small'}:${o.id}`);
          }
        }
      }
      if (q.rule?.axis) { s = await S(); const h = (await handles()).find((x) => x.kind === 'axis'); const p = await at(sol.axis), c = await at(s.axis); gestures++; await swipe(h.x, h.y, h.x + p.x - c.x, h.y); }
      if (q.gallery) { await tap('isik:2'); await tap('cerceve:1'); }
    }
    // Kalan küçük farklar düğmelerle tamamlanır (sayısı rapora yazılır).
    for (let n = 0; n < 120; n++) {
      s = await S();
      if (s.stage !== 'play') return;
      const next = await frame.evaluate(() => { const s = window.__GA__.state(); return window.GAME_RULES.verdict(s) ? window.GAME_RULES.nextMove(s) : null; });
      if (!next || next === 'bak' || next === 'settle') break;
      fallback++;
      const [verb, arg] = next.split(':');
      if (q.mech === 'turn' && verb !== 'pick') await pieceKey(verb, arg);
      else if (await frame.locator(`[data-ga-action="${next}"]`).count()) await tap(next);
      else { await frame.locator('#pieceNext').click(); fallback--; }
    }
    s = await S();
    if (s.stage === 'play' && (q.mech === 'place' || q.rule)) {
      await tap('bak');
      const d = await frame.evaluate(() => { const s = window.__GA__.state(), b = document.getElementById('bak'), r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { stage: s.stage, releases: s.releases, hidden: b.hidden, ga: b.dataset.gaAction, rule: !!s.task.rule, top: e && (e.id || e.className), v: window.GAME_RULES.verdict(s) }; });
      if (d.stage === 'play' && !d.v) note.push(`bak sonrası ${JSON.stringify(d)}`);
    }
    await page.waitForTimeout(1800);
  };

  await shot('L00-giris', 2000);
  const only = process.argv[4] ? Number(process.argv[4]) : 0, last = process.argv[5] ? Number(process.argv[5]) : 99;
  if (only > 1) await frame.evaluate((lv) => { const K = window.__GA__, R = window.GAME_RULES; while (K.state().lv < lv - 1) K.step([...R.goodActions(K.state())][0]); }, only);
  const geo = [];
  for (let guard = 0; guard < 220; guard++) {
    let s = await S();
    if (s.stage === 'done' || s.lv >= last) break;
    const L = `L${String(s.lv + 1).padStart(2, '0')}-${s.ti + 1}`;
    if (s.stage === 'intro') { await page.waitForTimeout(300); await tap('start'); continue; }
    if (s.stage === 'levelDone') { if (s.lv === 0 || s.lv === 4) await shot(`L${String(s.lv + 1).padStart(2, '0')}-z-son`, 2500); await tap('next'); await page.waitForTimeout(300); continue; }
    if (s.stage === 'found') { await tap('next'); await page.waitForTimeout(300); continue; }
    await shot(`${L}-a`, 1700);
    if (s.lv === 1 && s.ti === 1) { await tap('hint'); await shot(`${L}-h`, 900); }
    if (s.lv === 11 && s.ti === 0) { await tap('bak'); await shot(`${L}-n`, 900); }
    await solveTouch();
    s = await S();
    if (s.stage !== 'found') { problems.push(`${L}: dokunuşla çözülemedi (${await frame.evaluate(() => window.GAME_RULES.verdict(window.__GA__.state()))})`); break; }
    await shot(`${L}-b`, 1800);
    const info = await frame.evaluate(() => window.__perf());
    geo.push(info.geometries);
    note.push(`${L} p95 ${Math.round(info.p95Ms ?? info.p95)}ms geometri ${info.geometries} çizim ${info.calls}`);
    if (s.lv === 8 && s.ti === 0) {
      // Kayıt: kabuğun son anlık görüntüsüyle yeniden açılış.
      const snap = await page.evaluate(() => window.got.filter((m) => m.type === 'save').at(-1).payload.snapshot);
      const p2 = await ctx.newPage();
      await page.evaluate((x) => localStorage.setItem('qa-snap', JSON.stringify(x)), snap);
      await p2.goto(`${base}/host.html`);
      const f2 = p2.frames()[1] || (await p2.waitForEvent('frameattached'));
      await f2.waitForFunction(() => window.__ready, null, { timeout: 60000 });
      await p2.waitForTimeout(1500);
      const after = await f2.evaluate(() => window.__GA__.state());
      if (after.lv !== s.lv || after.stage !== s.stage) problems.push(`kayıt geri gelmedi: ${after.lv}/${after.stage}`);
      else note.push('kayıt geri yüklendi (kabuk init savedSnapshot)');
      await p2.close();
      await page.evaluate(() => localStorage.removeItem('qa-snap'));
      await page.bringToFront();
    }
  }
  const end = await S();
  if (last < 99) note.push(`L${last} sonunda durdu`);
  else if (end.stage !== 'done') problems.push(`oyun bitmedi: L${end.lv + 1} ${end.stage}`);
  else await shot('L21-galeri', 2500);
  note.push(`dokunuş hareketi ${gestures}, düğmeyle tamamlanan adım ${fallback}; geometri en az ${Math.min(...geo)} en çok ${Math.max(...geo)}`);
  const got = await page.evaluate(() => window.got);
  const count = {};
  for (const m of got) count[m.type] = (count[m.type] || 0) + 1;
  note.push(`kabuğa giden olaylar ${JSON.stringify(count)}`);
  if (JSON.stringify(got).includes('Deniz')) problems.push('ad olaylara/kayda girdi');
  if (!only) for (const t of ['ready', 'level_started', 'attempt', 'level_completed', 'hint_used', 'save']) if (!count[t]) problems.push(`olay yok: ${t}`);
} finally {
  await browser.close();
  server.close();
}
console.log(note.join('\n'));
console.log(errors.length ? `HATA:\n${[...new Set(errors)].join('\n')}` : 'sayfa hatası yok');
console.log(problems.length ? `SORUN:\n${problems.join('\n')}` : 'düzen/akış sorunu yok');
process.exit(errors.length || problems.length ? 1 : 0);
