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
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const [a, p] = rects[i], [b, q] = rects[j], gx = Math.max(q.left - p.right, p.left - q.right), gy = Math.max(q.top - p.bottom, p.top - q.bottom); if (Math.max(gx, gy) < 7.5 && Math.min(gx, gy) < 0.5) out.push(`sık ${a}/${b} ${Math.round(Math.max(gx, gy))}px`); }
      for (const id of ['feedback', 'goal', 'caption']) { const e = document.getElementById(id); if (shown(e) && e.textContent) rects.push([id, e.getBoundingClientRect()]); }
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const [a, p] = rects[i], [b, q] = rects[j]; if (p.left < q.right - 2 && p.right > q.left + 2 && p.top < q.bottom - 2 && p.bottom > q.top + 2) out.push(`üst üste ${a}/${b}`); }
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { const e = n.parentElement; if (n.textContent.trim() && !['SCRIPT', 'STYLE'].includes(e.tagName) && shown(e) && parseFloat(getComputedStyle(e).fontSize) < 17) out.push(`küçük yazı "${n.textContent.trim().slice(0, 20)}"`); }
      if (/\b(ui|say|goal|found|name|end|intro|hint|far|why|key|room|frame)\.[a-zL]/.test(document.body.innerText)) out.push('ham anahtar');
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
  const byVerb = {};
  const tap = async (id) => {
    const el = frame.locator(`[data-ga-action="${id}"]:visible`).first();
    const box = await el.boundingBox({ timeout: 8000 });
    await touch('touchStart', box.x + box.width / 2, box.y + box.height / 2); await touch('touchEnd');
    await page.waitForTimeout(140);
  };
  const handles = () => frame.evaluate(() => window.__room.handles());
  const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
  const pieceKey = async (verb, i) => { // çok parçalı görevde düğmeler seçili parçaya aittir
    for (let n = 0; n < 4; n++) { if (await frame.locator(`[data-ga-action="${verb}:${i}"]`).count()) return tap(`${verb}:${i}`); await frame.evaluate(() => document.getElementById('pieceNext').click()); }
  };
  // İki parmak: a0,b0 → a1,b1.
  const two = async (a0, b0, a1, b1) => {
    const pts = (k) => [a0, b0].map((p, i) => { const q = [a1, b1][i]; return { x: p[0] + (q[0] - p[0]) * k, y: p[1] + (q[1] - p[1]) * k, id: i + 1 }; });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(0) });
    for (let n = 1; n <= 8; n++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(n / 8) });
    await page.waitForTimeout(90); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(350);
  };
  const twist = async (x, y, deg) => {
    const a = (deg * Math.PI) / 180, r = 48, cx = Math.cos(a) * r, cy = Math.sin(a) * r;
    await two([x - r, y], [x + r, y], [x - cx, y - cy], [x + cx, y + cy]);
  };
  const pinch = async (x, y, from, to) => two([x - from / 2, y], [x + from / 2, y], [x - to / 2, y], [x + to / 2, y]);
  const verdict = () => frame.evaluate(() => window.GAME_RULES.verdict(window.__GA__.state()));
  let tapped = 0, waits = 100;
  // Lambaya ya da adaya dokunmak bırakış değildir: mesaj kalır, deneme sayılmaz.
  const unmoved = async (id, what) => {
    await tap(id);
    const read = async () => { const s = await S(); return JSON.stringify([s.stage, s.msg.key, s.errors, s.records]); };
    const before = await read();
    await page.waitForTimeout(2600);
    const after = await read();
    if (before !== after) problems.push(`${what} sayıldı: ${before.slice(0, 40)} → ${after.slice(0, 40)}`);
  };
  const solveTouch = async () => {
    let s = await S();
    const q = s.task;
    const u = await frame.evaluate(() => window.__room.unitPx());
    const ch = await frame.evaluate(() => document.getElementById('stage').clientHeight);
    if (q.choose && !q.choose.free) {
      const right = s.queue[s.ti].pieces[q.choose.i].shape;
      await unmoved(`pick:${q.choose.options.find((o) => o !== right)}`, 'aday dokunuşu');
      await tap(`pick:${right}`);
    }
    for (let round = 0; round < 3; round++) {
      s = await S();
      if (s.stage !== 'play') break;
      if (round && !(await verdict())) break;
      if (q.lamp) {
        const px = ch / 26;
        if (q.lamp.includes('x') && Math.hypot(s.lamp.x, s.lamp.y) > 0.4) { gestures++; await swipe(width * 0.45, height * 0.5, width * 0.45 - s.lamp.x * px, height * 0.5 + s.lamp.y * px); }
        s = await S();
        if (s.stage === 'play' && q.lamp.includes('d') && Math.abs(s.lamp.d) > 0.4) { gestures++; const sp = s.lamp.d * (ch / 30); await pinch(width * 0.45, height * 0.5, 120 + Math.max(0, -sp), 120 + Math.max(0, sp)); }
        continue;
      }
      for (let i = 0; i < q.pieces.length; i++) {
        s = await S();
        const p = s.task.pieces[i];
        if (p.lock || s.stage !== 'play') continue;
        let o = s.pose[i];
        const aim = p.target || {}, has = (c) => p.axes.includes(c);
        const d = { y: wrap(o.yaw - (aim.yaw || 0)), p: wrap(o.pitch - (aim.pitch || 0)), r: wrap(o.roll - (aim.roll || 0)) };
        const at = async (kind) => (await handles()).find((x) => x.kind === kind && x.id === i);
        const dx = has('y') ? -d.y / 0.36 : 0, dy = has('p') ? -d.p / 0.36 : 0;
        if (Math.hypot(dx, dy) > 9) { const h = await at('turn'); gestures++; await swipe(h.x, h.y, h.x + dx, h.y + dy); }
        if (has('r') && Math.abs(d.r) > 2) { const h = await at('turn'); gestures++; await twist(h.x, h.y, d.r); }
        s = await S(); o = s.pose[i];
        const want = s.task.sol?.[i] || { u: 0, v: 0, s: 1 };
        if (p.size && s.stage === 'play' && Math.abs(want.s - o.s) > 0.04) { const h = await at('turn'); gestures++; await pinch(h.x, h.y, 110, 110 * (want.s / o.s)); }
        s = await S(); o = s.pose[i];
        if (p.move && s.stage === 'play' && Math.hypot(want.u - o.u, want.v - o.v) > 0.05) {
          const h = await at('move'); gestures++; await swipe(h.x, h.y, h.x + (want.u - o.u) * u, h.y - (want.v - o.v) * u);
        }
      }
      if (q.rule?.axis) {
        s = await S();
        const h = (await handles()).find((x) => x.kind === 'axis');
        const x = await frame.evaluate(() => { const s = window.__GA__.state(), l = window.GAME_RULES.wallList(s); return (l[0].x + l[1].x) / 2; });
        if (Math.abs(x - s.axis) > 0.03) { gestures++; await swipe(h.x, h.y, h.x + (x - s.axis) * u, h.y); }
      }
    }
    if (q.frame) await tap('frame:1');
    if (q.walk) { // yürüyen gölge: çizgiden tam boyda geçerken dokun
      for (let n = 0; n < 4; n++) {
        s = await S(); if (s.stage !== 'play') break;
        if (!s.walking) { await touch('touchStart', width * 0.5, height * 0.3); await touch('touchEnd'); await page.waitForTimeout(200); }
        await shot(`L${String(s.lv + 1).padStart(2, '0')}-${s.ti + 1}-y`, 100);
        await frame.waitForFunction(() => { const p = window.__room.shown().pose[0]; return Math.abs(p.u) < 0.16 && p.s < 1.05; }, null, { timeout: 30000, polling: 'raf' });
        await touch('touchStart', width * 0.5, height * 0.3); await touch('touchEnd'); gestures++;
        await page.waitForTimeout(500);
      }
    }
    if (q.twin) { // iki lamba: öteki lambaya etiketinden dokun
      await page.waitForTimeout(2000);
      s = await S();
      if (s.stage === 'play') { await shot(`L${String(s.lv + 1).padStart(2, '0')}-${s.ti + 1}-ilk`, 100); await unmoved(`side:${1 - s.side}`, 'lamba dokunuşu'); gestures++;
        for (let n = 0; n < 3; n++) { // öteki lamba: parça döndü, yeniden çevrilir
          s = await S(); if (s.stage !== 'play') break;
          const d = wrap(s.pose[0].yaw), h = (await handles()).find((x) => x.kind === 'turn');
          if (Math.abs(d) > 3) { await swipe(h.x, h.y, h.x - d / 0.36, h.y); gestures++; }
          await page.waitForTimeout(2000);
        }
      }
    }
    // Parmakla tutmayan bir şey kaldıysa düğmeler (sayısı rapora yazılır).
    for (let n = 0; n < 60 && !q.walk && !q.twin; n++) {
      s = await S();
      if (s.stage !== 'play') break;
      const next = await frame.evaluate(() => { const s = window.__GA__.state(); return window.GAME_RULES.verdict(s) ? window.GAME_RULES.nextMove(s) : null; });
      if (!next || next === 'bak' || next === 'settle') break;
      fallback++;
      byVerb[next.split(':')[0]] = (byVerb[next.split(':')[0]] || 0) + 1;
      const [verb, arg] = next.split(':');
      if (arg !== undefined && verb !== 'pick' && verb !== 'frame') await pieceKey(verb, arg);
      else await tap(next);
    }
    s = await S();
    if (s.stage === 'play' && q.rule) await tap('bak');
    else if (s.stage === 'play') {
      // Doğru yerdeyken 0,1–0,9 sn sonra yeniden dokun: yine tanınmalı.
      const wait = waits; waits = waits >= 900 ? 100 : waits + 200;
      await page.waitForTimeout(wait);
      await touch('touchStart', width * 0.5, height * 0.3); await touch('touchEnd');
      tapped++;
    }
    await frame.waitForFunction(() => window.__GA__.state().stage !== 'play', null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1800);
  };

  await shot('L00-giris', 2000);
  const only = process.argv[4] ? Number(process.argv[4]) : 0, last = process.argv[5] ? Number(process.argv[5]) : 99;
  if (only > 1) await frame.evaluate((lv) => { const K = window.__GA__, R = window.GAME_RULES; while (K.state().lv < lv - 1) K.step([...R.goodActions(K.state())][0]); }, only);
  const geo = [];
  try {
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
    const hitch = await frame.evaluate(() => { const h = window.__hitch || 0; window.__hitch = 0; return h; });
    note.push(`${L} çözümde en uzun kare ${Math.round(hitch)}ms p95 ${Math.round(info.p95Ms ?? info.p95)}ms geometri ${info.geometries} çizim ${info.calls}`);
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
  } catch (e) { problems.push(`dur: ${e.message.split('\n')[0]} durum ${JSON.stringify(await S().then((s) => [s.lv, s.ti, s.stage]))}`); }
  const end = await S();
  if (last < 99) note.push(`L${last} sonunda durdu`);
  else if (end.stage !== 'done') problems.push(`oyun bitmedi: L${end.lv + 1} ${end.stage}`);
  else await shot('L21-galeri', 2500);
  note.push(`düğmeler ${JSON.stringify(byVerb)}; geri sayım sırasında dokunulan görev ${tapped}`);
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
