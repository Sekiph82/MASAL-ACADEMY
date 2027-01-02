// 4 ihtiyaç + 4 komşu dileği, ev yükselene kadar gerçek dokunuşla oynar: yanlış sonuç, yeni durum, ipucu, sürükle-bırak, defter, kabuk olayları, ad ve kayıttan devam,
// yerleşim denetimi (örtülen düğme, taşma, 18 px altı yazı, ham anahtar) ve kareler. Ses kapalıdır.
// Kullanım (depo kökünden, tarayıcı sırasıyla): node games/grade-06/G06-06-07/qa/smoke.mjs <1400x876|1280x560>
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import('@playwright/test');
const game = fileURLToPath(new URL('../game', import.meta.url));
const shots = fileURLToPath(new URL('./shots', import.meta.url)); mkdirSync(shots, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ogg': 'audio/ogg' };
const HOST = `<!doctype html><meta charset="utf-8"><style>html,body,iframe{margin:0;border:0;width:100%;height:100%;display:block}</style>
<script>window.log=[];let seq=0;addEventListener('message',e=>{if(e.data?.channel==='masal-sdk')log.push(e.data)});
window.send=(type,payload)=>document.querySelector('iframe').contentWindow.postMessage({channel:'masal-sdk',v:1,gameId:'G06-06-07',seq:seq++,type,payload},location.origin);</script>
<iframe src="/index.html?mute"></iframe>`;
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/host') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(HOST); }
  const p = normalize(join(game, path));
  if (!p.startsWith(game + sep) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const pad = (n) => String(n).padStart(2, '0');
const size = process.argv[2] || '1400x876';
const [width, height] = size.split('x').map(Number);
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width, height }, hasTouch: true });
const problems = [], errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
// giris/meb-oyun.js yalnız sitede vardır (ortak MEB durağı); burada bulunmaması beklenir.
page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/meb-oyun.js')) errors.push(`${r.status()} ${r.url().split('/').slice(3).join('/')}`); });
await page.goto(`http://127.0.0.1:${server.address().port}/host`);
let frame = page.frames()[1];
const ready = async () => { frame = page.frames()[1]; await frame.waitForSelector('html[data-ready]'); };
await ready();
// İkinci değişken “son” ise: 20 iş kurallarla çözülmüş kayıttan başlar; yalnız ada oyunları ve bitiş denenir.
const tail = process.argv[3] === 'son';
// Aralık “5-8”: yalnız bu işler oynanır (tarayıcı sırasında bir çağrı kısa kalsın diye).
const [from, to] = (tail ? '1-20' : process.argv[3] || '1-20').split('-').map(Number);
let saved = null;
if (tail || from > 1) {
  const win = {};
  for (const f of ['content.js', 'rules.js']) new Function('window', readFileSync(join(game, f), 'utf8'))(win);
  const R = win.GAME_RULES, S0 = R.init(1);
  for (let i = 0; i < 4000 && S0.stage !== 'free' && !(!tail && S0.k === from - 1 && S0.stage === 'explore'); i++) R.apply(S0, { id: [...R.goodActions(S0)][0] });
  saved = { ...S0, events: [] };
}
await page.evaluate((s) => window.send('init', { locale: 'tr', muted: true, profile: { nickname: 'Deneme' }, savedSnapshot: s, startLevelId: null }), saved);
await page.waitForTimeout(300);
const S = () => frame.evaluate(() => JSON.parse(JSON.stringify(window.GAME_RULES && window.__GA__.snapshot())));
const good = () => frame.evaluate(() => { const s = window.__GA__.state(); return { s, next: [...window.GAME_RULES.goodActions(s)][0] }; });
const still = async () => { await frame.waitForFunction(() => !window.__IS__.walking(), null, { timeout: 60000 }); await page.waitForTimeout(350); };
const walk = async (x, z) => { await frame.evaluate(([x, z]) => window.__IS__.walkTo(x, z), [x, z]); await still(); };
const HOME = { nermin: [3.4, -11.2], dede: [-9.6, 4.2], deniz: [-12.2, 11.4], sevim: [7.6, 10.6] };
const TREE = { apple: [-2, 12.5], fig: [9, -6], shell: [-2, 28] };
const shot = async (name) => { await page.waitForTimeout(1100); await check(name); await page.screenshot({ timeout: 120000, type: 'jpeg', quality: 72, path: join(shots, `${size}-${name}.jpg`) }); };
async function check(name) {
  // Her sahnede her figür dik durmalı: baş kalçanın üstünde.
  for (const f of await frame.evaluate(() => window.__IS__.figures())) if (!(f.up > 0.2)) problems.push(`${name}: baş aşağı/yatık figür ${f.k} (${f.pose}, ${f.up.toFixed(2)})`);
  const found = await frame.evaluate(() => {
    const out = [];
    const end = !document.getElementById('end').hidden;
    for (const b of document.querySelectorAll('button')) {
      if (!b.getClientRects().length || b.closest('[hidden]') || (end && !b.closest('#end'))) continue;
      const r = b.getBoundingClientRect();
      const label = (b.textContent.trim() || b.getAttribute('aria-label') || '').slice(0, 30);
      if (r.width < 47 || r.height < 47) out.push(`küçük: ${label} ${Math.round(r.width)}x${Math.round(r.height)}`);
      const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
      if (!b.disabled && (!hit || (hit !== b && !b.contains(hit)))) out.push(`örtülü/taşmış: ${label} (${hit?.id || hit?.className || 'ekran dışı'})`);
    }
    for (const el of document.querySelectorAll('#app *')) {
      if (!el.getClientRects().length || el.closest('[hidden]') || el.closest('svg') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const px = parseFloat(getComputedStyle(el).fontSize);
      if (px < 18) out.push(`küçük yazı ${px}: ${el.textContent.slice(0, 30)}`);
      if (/\b(ui|fb|res|card|goal|ending|toast|start|act|good|thanks)\.[a-zA-Z]/.test(el.textContent)) out.push(`ham anahtar: ${el.textContent.slice(0, 40)}`);
      const r = el.getBoundingClientRect();
      if (!end && (r.left < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2 || r.top < -2)) out.push(`ekran dışında yazı: ${el.textContent.slice(0, 30)}`);
    }
    return out;
  });
  for (const f of found) problems.push(`${name}: ${f}`);
  for (const f of await frame.evaluate(() => window.__IS__.covered?.() || [])) problems.push(`${name}: örtülen şey ← ${f}`);
}
// El hareketleri gerçek parmak olaylarıyla yapılır (CDP dokunuşu).
const cdp = await page.context().newCDPSession(page);
const finger = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
const mid = async (l) => { const b = await l.boundingBox(); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
let onMove = null; // hareketin ortasında bir kare
async function slide(a, b, steps = 14, ms = 30) { for (let i = 1; i <= steps; i++) { await finger('touchMove', { x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps }); await page.waitForTimeout(ms); if (onMove && i === Math.ceil(steps * 0.6)) { const f = onMove; onMove = null; await f(); } } }
const moment = async () => { if (onMove) { const f = onMove; onMove = null; await f(); } };
async function gesture(el, hand, mid0) {
  const c = await mid(el); if (!c) return;
  onMove = mid0 || null;
  if (hand === 'drag' || hand === 'offer') {
    const held = frame.locator('#held'); if (!(await held.isVisible())) return;
    const a = await mid(held); await finger('touchStart', a); await slide(a, c, 24, hand === 'offer' ? 60 : 30); await finger('touchEnd');
  } else if (hand === 'hold' || hand === 'fill') { await finger('touchStart', c); await page.waitForTimeout(800); await moment(); await page.waitForTimeout(2100); await finger('touchEnd'); }
  else if (hand === 'circle') { let p = { x: c.x + 30, y: c.y }; await finger('touchStart', p); for (let i = 1; i <= 36; i++) { const a = (i / 30) * Math.PI * 2; await finger('touchMove', { x: c.x + Math.cos(a) * 60, y: c.y + Math.sin(a) * 60 }); await page.waitForTimeout(30); if (i === 18) await moment(); } await finger('touchEnd'); }
  else if (hand === 'shake') { await finger('touchStart', c); let p = c; for (let i = 0; i < 7; i++) { const q = { x: c.x + (i % 2 ? -70 : 70), y: c.y }; await slide(p, q, 4, 20); p = q; } await finger('touchEnd'); }
  else if (hand === 'lift' || hand === 'pull') { await finger('touchStart', c); await slide(c, { x: c.x, y: c.y + (hand === 'lift' ? -170 : 170) }, 16, 30); await finger('touchEnd'); }
  else if (hand === 'strokes') { await finger('touchStart', c); let p = c; for (let i = 0; i < 4; i++) { const down = { x: c.x, y: c.y + 110 }, up = { x: c.x, y: c.y }; await slide(p, down, 6, 25); await slide(down, up, 4, 20); p = up; } await finger('touchEnd'); }
  else if (hand === 'beat') { await frame.waitForFunction(() => (performance.now() % 1100) / 1100 > 0.62 && (performance.now() % 1100) / 1100 < 0.8, null, { polling: 30, timeout: 5000 }).catch(() => {}); await finger('touchStart', c); await page.waitForTimeout(40); await finger('touchEnd'); }
  else if (hand === 'lead') {
    // Halkadan yanındaki kişiye (yoksa çocuğa) yol çizilir.
    const t = await frame.evaluate(() => window.__IS__.follow()), o = await page.locator('iframe').boundingBox();
    await finger('touchStart', c); await slide(c, { x: o.x + t.x, y: o.y + t.y }, 16, 30); await finger('touchEnd');
  } else if (hand === 'frame') { await finger('touchStart', c); await slide(c, { x: c.x + (c.x > 700 ? -190 : 190), y: c.y - 130 }, 16, 30); await finger('touchEnd'); }
  else if (hand === 'push') { await finger('touchStart', c); await slide(c, { x: c.x, y: c.y - 140 }, 10, 30); await page.waitForTimeout(1900); await finger('touchEnd'); }
  else if (hand === 'pour') { await finger('touchStart', c); await slide(c, { x: c.x + 130, y: c.y + 10 }, 10, 30); await page.waitForTimeout(1900); await finger('touchEnd'); }
  else if (hand === 'flick') { await moment(); await finger('touchStart', c); await slide(c, { x: c.x + 20, y: c.y - 150 }, 4, 15); await finger('touchEnd'); }
  else if (hand === 'sweep') { const a = { x: c.x - 40, y: c.y }; await finger('touchStart', a); await slide(a, { x: a.x + 200, y: a.y }, 14, 30); await finger('touchEnd'); }
  else if (hand === 'dig') { const d = { x: c.x, y: c.y + 100 }; await finger('touchStart', c); await slide(c, d, 8, 30); await slide(d, { x: c.x, y: c.y - 30 }, 8, 30); await finger('touchEnd'); }
  else if (hand === 'spread') { const l = { x: c.x - 120, y: c.y }; await finger('touchStart', c); await slide(c, l, 8, 30); await slide(l, { x: c.x + 130, y: c.y }, 12, 30); await finger('touchEnd'); }
  else if (hand === 'steps') { for (let i = 0; i < 3; i++) { const p = (await mid(el)) || c; await finger('touchStart', p); await slide(p, { x: p.x, y: p.y + 60 }, 6, 30); await finger('touchEnd'); await page.waitForTimeout(200); if (i === 0) await moment(); } }
  else if (hand === 'knock') { for (let i = 0; i < 2; i++) { const p = await mid(el); if (!p) break; await finger('touchStart', p); await page.waitForTimeout(60); await finger('touchEnd'); await page.waitForTimeout(250); if (i === 0) await moment(); } }
  else if (hand === 'steady') {
    await finger('touchStart', c);
    for (let i = 0; i < 70; i++) {
      const q = await el.locator('.ring').boundingBox({ timeout: 300 }).catch(() => null); if (!q) break;
      await finger('touchMove', { x: q.x + q.width / 2, y: q.y + q.height / 2 }); await page.waitForTimeout(45); if (i === 14) await moment();
    }
    await finger('touchEnd');
  } else if (hand === 'brush') {
    await finger('touchStart', c); let p = c;
    for (let i = 1; i <= 24; i++) { const q = { x: c.x + (i % 2 ? 40 : -40), y: c.y - 20 + (i % 4) * 10 }; await slide(p, q, 3, 15); p = q; if (i === 4) await moment(); }
    await finger('touchEnd');
  } else if (['weave', 'lever', 'arch', 'ear', 'row'].includes(hand)) {
    await finger('touchStart', c);
    const pts = JSON.parse(await frame.locator('#trace').getAttribute('data-pts')), o = await page.locator('iframe').boundingBox();
    let p = c; for (let i = 0; i < pts.length; i++) { const q = { x: o.x + pts[i][0], y: o.y + pts[i][1] }; if (i === pts.length - 1) await moment(); await slide(p, q, 6, 25); p = q; }
    await finger('touchEnd');
  } else if (hand === 'haul') {
    for (let i = 0; i < 3; i++) {
      await frame.waitForFunction(() => { const k = (performance.now() % 1400) / 1400; return k > 0.55 && k < 0.7; }, null, { polling: 30, timeout: 5000 }).catch(() => {});
      const p = (await mid(el)) || c; await finger('touchStart', p); await slide(p, { x: p.x, y: p.y + 60 }, 3, 20); await finger('touchEnd'); await page.waitForTimeout(150); if (i === 0) await moment();
    }
  } else if (hand === 'balance') {
    let x = c.x; await finger('touchStart', c);
    for (let i = 0; i < 90; i++) {
      const needle = await frame.evaluate(() => { const b = document.querySelector('#balance:not([hidden]) b'); return b ? (parseFloat(b.style.left || '50') - 50) / 46 : null; });
      if (needle === null) break;
      x -= needle * 110; await finger('touchMove', { x, y: c.y }); await page.waitForTimeout(60); if (i === 12) await moment();
    }
    await finger('touchEnd');
  }
}
const moved = {}, cover = {};
/** Bir işte bir yanlış eylem: yumuşak olan, yoksa sonuç veren. */
const wrongOne = () => frame.evaluate(() => { const s = window.__GA__.state(), R = window.GAME_RULES, v = R.variant(s), legal = R.actions(s).map((a) => a.id).filter((i) => i.startsWith('do-')); const d = (f) => legal.find((i) => f(v.deeds.find((x) => x.id === i.slice(3)))); return d((x) => x.soft) || d((x) => x.bad) || d((x) => (x.after || []).some((a) => !s.did.includes([].concat(a)[0]))) || null; });
/** Kuralların önerdiği eylemi oyuncu gibi yapar: işaret görünmüyorsa oraya yürür, sonra dokunur. */
async function act(id) {
  const before = JSON.stringify((await good()).s);
  const { s } = await good();
  const el = frame.locator(`[data-ga-action="${id}"]:visible`).first();
  const key = (q) => JSON.stringify(id.startsWith('get-') || id.startsWith('give-') ? [q.pocket, q.wish] : [q.k, q.vi, q.stage, q.notes, q.hold, q.placed, q.did, q.reps, q.stones, q.hint, q.slips, q.why, q.miss]);
  const changed = async (ms) => { for (let t = 0; t < ms; t += 250) { if (key((await good()).s) !== key(JSON.parse(before))) return true; await page.waitForTimeout(250); } return false; };
  for (let tries = 0; tries < 3; tries++) {
    if (tries && !id.startsWith('get-') && !id.startsWith('give-')) { const [x, z] = await frame.evaluate((i) => window.__IS__.where(i), id); await walk(x, z); }
    if (!(await el.count())) {
      const [kind, ...rest] = id.split('-'), r = rest.join('-');
      if (kind === 'get') { const tr = (await frame.evaluate(() => window.__IS__.trees())).find((t) => t[0] === r); if (tr) await walk(tr[1] + 0.4, tr[2] + 2); else await walk(TREE[r][0], TREE[r][1]); }
      else if (kind === 'give') await walk(HOME[r][0] + 2.4, HOME[r][1] + 1.6);
      else { const [x, z] = await frame.evaluate((i) => window.__IS__.where(i), id); await walk(x, z); }
      if (await changed(600)) return;
    }
    if (await el.count()) {
      let hand = await el.getAttribute('data-hand');
      if (hand) { await still(); hand = (await el.count()) ? await el.getAttribute('data-hand') : null; }
      if (hand) await gesture(el, hand, !moved[s.k] && (async () => {
        moved[s.k] = 1;
        const share = await frame.evaluate(() => window.__IS__.cover()); cover[s.k + 1] = Math.round(share * 100);
        if (share > 0.22) problems.push(`iş ${s.k + 1} hareket karesi: görüşün %${Math.round(share * 100)}’i çocuktan yakın bir şeyle kaplı`);
        await page.screenshot({ type: 'jpeg', quality: 72, path: join(shots, `${size}-${s.k + 1}-hareket.jpg`) });
      })); else await el.tap({ force: true, timeout: 5000 }).catch(() => {});
    }
    await still();
    if (await changed(6000)) return;
  }
  problems.push(`ilerlemedi: ${id} (iş ${s.k + 1}, ${s.stage})`);
  await page.screenshot({ type: 'jpeg', quality: 70, path: join(shots, `${size}-stuck.jpg`) });
  problems.push(JSON.stringify(await frame.evaluate((i) => { const b = document.querySelector(`[data-ga-action="${i}"]`); if (!b) return 'yok'; const r = b.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { r: [r.x, r.y, r.width, r.height], hand: b.dataset.hand, vis: b.style.visibility, hit: h?.outerHTML.slice(0, 200) }; }, id)));
  throw new Error('stuck');
}
const reload = async () => {
  await page.waitForTimeout(500);
  const snap = await page.evaluate(() => window.log.filter((m) => m.type === 'save').at(-1).payload.snapshot);
  const before = (await good()).s;
  await page.evaluate(() => { document.querySelector('iframe').src = '/index.html?mute&again'; });
  await page.waitForTimeout(900); await ready();
  await page.evaluate((s) => window.send('init', { locale: 'tr', muted: true, profile: { nickname: 'Deneme' }, savedSnapshot: s, startLevelId: null }), snap);
  await page.waitForTimeout(600);
  const after = (await good()).s;
  if (JSON.stringify([after.k, after.stage, after.stones, after.done, after.pocket, after.notes]) !== JSON.stringify([before.k, before.stage, before.stones, before.done, before.pocket, before.notes])) problems.push('kayıttan devam aynı durumu vermedi');
  if (JSON.stringify(snap).includes('Deneme')) problems.push('ad kayda girmiş');
};

try {
  if (!tail && from === 1) {
  await shot('01-acilis');
  await frame.locator('#start-go').tap();
  }
  const seen = {};
  let lastMark = '', same = 0;
  for (let guard = 0; guard < 2400; guard++) {
    const { s, next } = await good();
    if (!next || (s.k + 1 > to && s.stage === 'explore')) break;
    const k = s.k + 1, key = `${k}-${s.stage}`;
    if (s.stage === 'result' && !seen[key] && true) { seen[key] = 1; await shot(`${k}-sonuc`); }
    if (s.stage === 'card' && !seen[key]) { seen[key] = 1; await shot(`${k}-soz`); }
    if (s.stage === 'explore' && !seen[`${k}-acik`]) { seen[`${k}-acik`] = 1; await walk(...(await frame.evaluate(() => window.__IS__.where('x')))); await shot(`${k}-acik`); continue; }
    if (s.stage === 'explore' && next.startsWith('do-') && !seen[`${k}-is`]) { seen[`${k}-is`] = 1; await shot(`${k}-is`); }
    // Bir yanlış iş: kişide görünmeli, nedeni yazmalı.
    if (s.stage === 'explore' && next.startsWith('do-') && !seen[`${k}-yanlis`]) {
      const bad = await wrongOne();
      if (bad) { seen[`${k}-yanlis`] = 1; const h = moved[s.k]; moved[s.k] = 1; for (let n = 0; n < 4; n++) { await act(bad); const t = (await good()).s; if (t.stage !== 'explore' || t.slips.length || !(await frame.locator(`[data-ga-action="${bad}"]`).count())) break; } moved[s.k] = h; await shot(`${k}-yanlis`); continue; }
    }
    if (s.stage === 'explore' && s.why && !seen[`${k}-neden`]) { seen[`${k}-neden`] = 1; await shot(`${k}-neden`); }
    if (s.stage === 'explore' && s.did.length >= 2 && !seen[`${k}-orta`]) { seen[`${k}-orta`] = 1; await shot(`${k}-orta`); }
    if (s.stage === 'explore' && k === 3 && s.did.length && !seen.reload) { seen.reload = 1; await reload(); await shot('3-devam'); }
    if (s.stage === 'free' && !seen.free) {
      seen.free = 1; await shot('5-serbest');
      // Dükkânın içi ve köprü.
      await walk(2, -11); await frame.locator('.mk.door').first().tap({ force: true }); await page.waitForTimeout(1500); await still(); await shot('5-oda');
      await frame.locator('.mk.door').tap({ force: true }); await page.waitForTimeout(1500); await still();
      // Öbür odalar.
      for (const [n, x, z] of [['dede', -6.6, 1.5], ['okul', -15.4, 3.2]]) { await walk(x, z); await frame.locator('.mk.door').first().tap({ force: true }); await page.waitForTimeout(1500); await still(); await shot(`5-oda-${n}`); await frame.locator('.mk.door').tap({ force: true }); await page.waitForTimeout(1500); await still(); }
      // Dere geçişi: kürek hareketiyle karşı kıyıya.
      await walk(9.3, 5.5); const raft = frame.locator('.mk.hand[data-id="cross"]');
      if (await raft.count()) { const from = await frame.evaluate(() => window.__IS__.follow().x); await gesture(raft.first(), 'row'); await page.waitForTimeout(700); await shot('5-sal'); await page.waitForTimeout(2000); await still(); } else problems.push('sal halkası görünmedi');
      // Olta, böcek, dikim, kayıp eşya.
      const G = () => frame.evaluate(() => window.__GA__.snapshot());
      await walk(8.6, 8); await frame.locator('[data-id="fish"]').tap({ force: true }); await page.waitForTimeout(400); await shot('7-olta');
      await frame.locator('.mk.cue').filter({ hasText: 'çek' }).tap({ force: true, timeout: 8000 }).catch(() => problems.push('olta vurmadı'));
      if (!(await G()).pocket.fish) problems.push('balık gelmedi');
      await walk(-9, 10.5); await frame.locator('[data-id="bug-kelebek"]').tap({ force: true }); await page.waitForTimeout(900); await shot('7-bocek');
      await walk(-20, 10); await walk(-20, 8.8); if (!(await G()).lost.gozluk) problems.push('kayıp gözlük bulunmadı');
      await walk(-9, 5); await walk(-9.6, 4.6); if ((await G()).lost.gozluk !== 2) problems.push('gözlük sahibine gitmedi');
      const [, ax, az] = (await frame.evaluate(() => window.__IS__.trees()))[0]; await walk(ax, az + 2); await walk(ax, az); await page.waitForTimeout(3500);
      if ((await G()).pocket.apple) {
        await walk(-6.6, 14.8); await frame.locator('[data-ga-action="plant-0-apple"]').tap({ force: true }); await still();
        for (let i = 0; i < 2; i++) { await frame.locator('[data-ga-action="water-0"]').tap({ force: true, timeout: 8000 }); await still(); await page.waitForTimeout(500); }
        await shot('7-dikim');
      } else problems.push('elma toplanmadı');
      await walk(12.9, -1.5); await shot('5-kopru');
    }
    if (s.stage === 'free' && next.startsWith('give-') && !seen.dilek) { seen.dilek = 1; await shot('6-dilek'); }
    // Takılma denetimi: kural durumu (cep ve dilek dışında) uzun süre değişmezse dur.
    const mark = JSON.stringify([s.k, s.vi, s.stage, s.why, s.notes, s.hold, s.placed, s.did, s.reps, s.stones, s.pocket]);
    same = mark === lastMark ? same + 1 : 0; lastMark = mark;
    console.error(`${guard} iş ${k} ${s.stage} ${next}`);
    if (same > 6) { problems.push(`takıldı: iş ${k} ${next}`); break; }
    await act(next);
  }
  if (to === 20) {
  await page.waitForTimeout(2600); await shot('90-ev-yukseliyor');
  await frame.waitForFunction(() => !document.getElementById('end').hidden, null, { timeout: 60000 });
  await shot('91-bitis');
  if (!(await frame.evaluate(() => window.__IS__.sound() === false))) problems.push('sessizde ses çalışıyor');
  await frame.locator('#keep').tap(); await page.waitForTimeout(1500); await shot('92-ev');
  } else await frame.locator('#start-go').tap({ timeout: 2000 }).catch(() => {});
} catch (e) { console.error(e.stack || e.message); problems.push(String(e.message).split('\n')[0]); await shot('99-takildi').catch(() => {}); }
const log = await page.evaluate(() => window.log);
const count = (t) => log.filter((m) => m.type === t).length;
for (const t of to < 20 || from > 1 ? ['ready', 'attempt', 'save'] : tail ? ['ready', 'save', 'game_completed'] : ['ready', 'level_started', 'tutorial_completed', 'attempt', 'level_completed', 'save', 'game_completed']) if (!count(t)) problems.push(`olay yok: ${t}`);
if (JSON.stringify(log).includes('Deneme')) problems.push('ad olaylara girmiş');
if (to === 20 && !(await frame.locator('#end-title').textContent()).includes('Deneme')) problems.push('bitişte ad yok');
const stage = (await good()).s.stage; if (to === 20 && stage !== 'done') problems.push(`bitmedi: ${stage}`);
const frames = await frame.evaluate(async () => { window.__IS__.resetFrames(); await new Promise((r) => setTimeout(r, 3000)); return window.__IS__.frames(); });
console.log(JSON.stringify({ size, range: `${from}-${to}`, attempts: count('attempt'), levels: count('level_completed'), frames, cover, problems, errors }, null, 1));
await browser.close(); server.close();
process.exit(problems.length || errors.length ? 1 : 0);
