// Yirmi işi gerçek dokunuşla baştan sona oynar; her işte yanlış baskı, ipucu, sürükleme, kayıttan devam, yerleşim denetimi ve kareler.
// Kullanım (depo kökünden, tarayıcı sırasıyla): node games/grade-06/G06-03-17/qa/smoke.mjs <1400x876|1280x560>
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import('@playwright/test');
const game = fileURLToPath(new URL('../game', import.meta.url));
const shots = fileURLToPath(new URL('./shots', import.meta.url)); mkdirSync(shots, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ogg': 'audio/ogg' };
const HOST = `<!doctype html><meta charset="utf-8"><style>html,body,iframe{margin:0;border:0;width:100%;height:100%;display:block;overflow:hidden}</style><iframe src="/index.html?mute"></iframe><script>
window.got=[];let seq=0;const f=document.querySelector('iframe');
const send=(type,payload)=>f.contentWindow.postMessage({channel:'masal-sdk',v:1,gameId:'G06-03-17',seq:seq++,type,payload},location.origin);
addEventListener('message',(e)=>{const m=e.data;if(!m||m.channel!=='masal-sdk')return;got.push(m);if(m.type==='ready')send('init',{locale:'tr',muted:true,savedSnapshot:JSON.parse(localStorage.getItem('s')||'null'),startLevelId:null,profile:{nickname:'Zeytin',grade:6}});if(m.type==='save')localStorage.setItem('s',JSON.stringify(m.payload.snapshot));});
</script>`;
const server = createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (path === '/host.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(HOST); }
  const p = normalize(join(game, path));
  if (!p.startsWith(game + sep) || !existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); r.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;
const size = process.argv[2] || '1400x876';
const [w, h] = size.split('x').map(Number);
const browser = await chromium.launch({ args: ['--mute-audio'] });
let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fail++; };
const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'tr-TR' }); ctx.setDefaultTimeout(30000);
const page = await ctx.newPage(); const errors = [], outside = [], missing = [];
page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
page.on('request', (r) => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
page.on('response', (r) => { if (r.status() >= 400 && !/giris\//.test(r.url())) missing.push(r.url()); });
await page.goto(`${base}/host.html`);
let frame;
const wait = (ms) => page.waitForTimeout(ms);
const boot = async () => { frame = await (await page.waitForSelector('iframe')).contentFrame(); await frame.waitForFunction(() => document.documentElement.dataset.ready); await wait(900); };
await boot();
const st = () => frame.evaluate(() => { const S = window.__GA__.state(), R = window.GAME_RULES; return { li: S.li, i: S.i, view: R.level(S).view, key: S.queue[S.i].k, guided: S.queue[S.i].guided, stage: S.stage, wrong: S.wrong, val: S.val, fb: S.fb.key, good: [...R.goodActions(S)][0], ids: R.actions(S).map((a) => a.id), text: R.text(S), right: R.text(S) === R.answer(R.item(S)) }; });
const shot = async (n) => { await wait(700); await page.screenshot({ path: join(shots, `${size}-${n}.png`), timeout: 60000 }); };
const layout = () => frame.evaluate(() => {
  const seen = (e) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
  const all = [...document.querySelectorAll('button')].filter((b) => seen(b) && !b.disabled);
  const vis = all.map((b) => ({ n: b.dataset.gaAction || b.id, r: b.getBoundingClientRect() }));
  const small = vis.filter((v) => v.r.width < 47.5 || v.r.height < 47.5).map((v) => `${v.n} ${Math.round(v.r.width)}x${Math.round(v.r.height)}`);
  const off = vis.filter((v) => v.r.left < 0 || v.r.top < 0 || v.r.right > innerWidth + 1 || v.r.bottom > innerHeight + 1).map((v) => v.n);
  const covered = all.filter((b) => { const r = b.getBoundingClientRect(); return !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }).map((b) => b.dataset.gaAction || b.id);
  const overlap = [];
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const a = vis[i].r, b = vis[j].r; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3) overlap.push(`${vis[i].n}+${vis[j].n}`); }
  const clipped = [...document.querySelectorAll('#order,#feedback,#titles,#caption-line,#endTitle,#endSum,#made,#go,#again,#tag,.tool,#masthead,#desk,.scene,.note,.slip,.sheet,.board,.card,.wordcard,.headline,.roadsign,.signboard,.plate,.book,.calendar p')].filter((e) => seen(e) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3)).map((e) => e.id || e.className);
  const box = (id) => document.getElementById(id).getBoundingClientRect();
  for (const [a, b] of [['bubble', 'left'], ['caption-line', 'page'], ['go', 'right']]) if (seen(document.getElementById(a)) && (box(a).bottom > box(b).bottom + 1 || box(a).top < box(b).top - 1)) clipped.push(a);
  const k = document.getElementById('world').getBoundingClientRect().height / 800;
  const tiny = [...document.querySelectorAll('#world *')].filter((e) => seen(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) * k < 17).map((e) => `${e.id || e.tagName} ${(parseFloat(getComputedStyle(e).fontSize) * k).toFixed(1)}`);
  const art = ['badger', 'press-img'].filter((id) => seen(document.getElementById(id)) && box(id).height < 110 * k);
  const tileOut = [...document.querySelectorAll('.tile')].filter((e) => { const r = e.getBoundingClientRect(), tr = box('tray'); return seen(e) && (r.left < tr.left || r.right > tr.right); }).length;
  const desk = document.getElementById('desk');
  if (seen(desk)) {
    const d = desk.getBoundingClientRect();
    for (const e of desk.querySelectorAll('.note,.scene *,.slip *,.sheet *,.slip,.sheet')) { const r = e.getBoundingClientRect(); if (seen(e) && r.width && !e.classList.contains('finger') && !e.closest('.wheel') && !e.matches('img.fill') && (r.left < d.left - 2 || r.right > d.right + 2 || r.top < d.top - 2 || r.bottom > d.bottom + 2)) { clipped.push(`taşan ${e.className || e.tagName}`); break; } }
    for (const e of desk.querySelectorAll('.scene, .sheet')) if (e.scrollHeight > e.clientHeight + 4) clipped.push(`sığmayan ${e.className}`);
    for (const e of desk.querySelectorAll('img')) { const r = e.getBoundingClientRect(); if (seen(e) && !e.matches('.fill') && r.height < 60 * k) art.push(`küçük resim ${e.src.split('/').pop()} ${Math.round(r.height)}`); }
  }
  return { small, off, covered, overlap, clipped, tiny, art, tileOut: tileOut ? [tileOut] : [] };
});
const verify = async (label) => { const hide = await frame.addStyleTag({ content: '.finger{display:none}.sheet,.slip{animation:none!important}' }); const l = await layout(); await hide.evaluate((e) => e.remove()); const bad = Object.entries(l).filter(([, v]) => v.length); if (!bad.length) console.log(`ok   yerleşim: ${label}`); for (const [k, v] of bad) check(false, `${label}: ${k} ${v.join(', ')}`); };
const tap = async (id) => { if (process.env.IZ) console.log('tap', id); const b = await frame.locator(`[data-ga-action="${id}"]`).boundingBox(); if (!b) throw new Error(`görünür denetim yok: ${id}`); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await wait(350); };
const swipe = async (x1, y1, x2, y2) => {
  const cdp = await ctx.newCDPSession(page);
  const t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await t('touchStart', x1, y1); for (let i = 1; i <= 8; i++) await t('touchMove', x1 + (x2 - x1) * i / 8, y1 + (y2 - y1) * i / 8); await t('touchEnd'); await wait(400);
};


check((await frame.locator('#feedback').textContent()).includes('Merhaba Zeytin'), 'adıyla karşılama');
const nn = (s) => String(s.li + 1).padStart(2, '0');
// Kesme işleri: şerit havadayken gerçek parmak savurmasıyla kesilir.
const cdpCut = await ctx.newCDPSession(page);
const finger = (type, x, y) => cdpCut.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
const slash = async (pick) => {
  for (let n = 0; n < 150; n++) {
    const q = (await frame.evaluate(() => window.__BE__.strips())).find((x) => x.shown && pick(x) && x.y < h * 0.72 && x.y > h * 0.22);
    if (q) { await finger('touchStart', q.x - 14, q.y - 90); for (let i = 1; i <= 5; i++) await finger('touchMove', q.x - 14 + 28 * i / 5, q.y - 90 + 180 * i / 5); await finger('touchEnd'); await wait(150); return true; }
    await wait(120);
  }
  return false;
};
const seenCut = new Set(); let blotted = new Set(), missed = 0;
const step = async (s) => {
  const loc = frame.locator(`[data-ga-action="${s.good}"]`);
  if (await loc.count() === 0) throw new Error(`${s.view}: denetim çizilmemiş ${s.good}`);
  await tap(s.good);
};
let guard = 0, dragged = new Set(), reloads = 0, hinted = false;
const seenLevel = new Set(), seenWrong = new Set(), seenPage = new Set();
while (guard++ < 2500) {
  let s = await st();
  if (s.stage === 'done') break;
  if (s.stage === 'page') { if (!seenPage.has(s.li)) { seenPage.add(s.li); await wait(700); await verify(`${nn(s)} sayfa`); if ([0, 1, 6, 12, 24].includes(s.li)) await shot(`${nn(s)}c-sayfa`); } await tap('turn'); await wait(300); continue; }
  if (s.view === 'slice' && s.stage === 'work') {
    if (!seenCut.has(s.li)) { seenCut.add(s.li); await wait(2600); await verify(`${nn(s)} kesme açılış`); await shot(`${nn(s)}a-slice`); }
    // Her kesme işinde bir kez doğru yazıya da vurulur: leke çıkar, can gitmez.
    if (!blotted.has(s.li) && !s.guided) {
      blotted.add(s.li); await slash((x) => !x.bad && s.val[x.slot] === 0); const t = await st();
      check(t.wrong > 0, `${nn(s)} doğru yazı kesilince leke (${t.fb})`); await shot(`${nn(s)}b-leke`);
      continue;
    }
    if (!(await slash((x) => x.bad && s.val[x.slot] === 0)) && ++missed > 3) throw new Error(`${nn(s)} kesilecek şerit yakalanamadı`);
    continue;
  }
  if (s.stage === 'misprint') { await tap('fix'); continue; }
  if (s.stage === 'printed') { await wait(150); await tap('next'); continue; }
  if (!seenLevel.has(s.li)) { seenLevel.add(s.li); await wait(500); await verify(`${nn(s)} ${s.view} açılış`); await shot(`${nn(s)}a-${s.view}`); }
  // her işte bir yanlış baskı: ne olduğu görünmeli
  if (!seenWrong.has(s.li) && !s.guided) {
    let n = 0;
    // doğru çözüme kadar git, sonra bir yeri boz
    while (s.good !== 'go' && n++ < 30) { await step(s); s = await st(); }
    const wrongId = await frame.evaluate(() => {
      const S = window.__GA__.state(), R = window.GAME_RULES, it = R.item(S);
      if (it.seq) return 'back';
      const i = it.slots.findIndex((x) => x.o.length > 1);
      return `s-${i}-${(S.val[i] + 1) % it.slots[i].o.length}`;
    });
    await tap(wrongId); s = await st();
    if (s.ids.includes('go') && !s.right) {
      await tap('go'); await wait(1300); s = await st();
      check(s.stage === 'misprint', `${nn(s)} yanlış baskı (${s.fb})`); await verify(`${nn(s)} yanlış`); await shot(`${nn(s)}b-yanlis`);
      seenWrong.add(s.li); await tap('fix');
      if (!hinted && s.li >= 2) { hinted = true; await tap('hint'); await verify('ipucu 1'); await tap('hint'); check((await st()).fb === 'hint.2', 'ikinci ipucu yanlıştan sonra'); await verify('ipucu 2'); }
    } else seenWrong.add(s.li);
    continue;
  }
  // bir kez sürükleyip bırakarak da çöz
  if (!dragged.has(s.view) && /^s-/.test(s.good) && ['cork', 'chute', 'engrave', 'hole', 'weld'].includes(s.view)) {
    const zone = await frame.locator(`[data-ga-action="${s.good}"]`).evaluate((z) => z.dataset.zone || null);
    if (zone) {
      const el = s.view === 'hole' ? frame.locator(`[data-ga-action="${s.good}"]`) : frame.locator(`[data-drag="${zone}"]`);
      const a = await el.boundingBox(), b = await (s.view === 'hole' ? frame.locator('.slot') : frame.locator(`[data-ga-action="${s.good}"]`)).boundingBox();
      if (s.view !== 'hole') { const before = s.val.join(); await swipe(a.x + a.width / 2, a.y + a.height / 2, b.x + b.width / 2, b.y + b.height / 2); const after = await st(); if (after.val.join() !== before) { dragged.add(s.view); check(true, `sürükle-bırak çalıştı (${s.view})`); continue; } check(false, `sürükle-bırak çalışmadı (${s.view})`); dragged.add(s.view); }
    }
  }
  if (s.good === 'go') {
    await tap('go'); await wait(250);
    const t = await st(); if (t.stage === 'misprint') check(false, `${nn(s)} doğru dizgi yanlış sayıldı: ${s.text}`);
    if (reloads < 2 && (s.li === 7 || s.li === 16) && !s.guided) {
      reloads++; await wait(700); const before = await st(); await page.reload(); await boot(); const after = await st();
      check(after.li === before.li && after.i === before.i && after.stage === before.stage && after.text === before.text, `yeniden açınca aynı yer (iş ${after.li + 1}, ${after.stage})`);
    }
    continue;
  }
  await step(s);
}
await wait(900);
check((await st()).stage === 'done', `gazete bitti (iş ${(await st()).li + 1})`);
check(seenLevel.size === 20 && seenCut.size === 5 && seenPage.size === 25, `20 dizgi + 5 kesme işi açıldı, 25 sayfa basıldı (${seenLevel.size}+${seenCut.size}/${seenPage.size})`);
check(seenWrong.size === 20 && blotted.size === 5, `her işte yanlış baskı denendi (${seenWrong.size})`);
check((await frame.locator('#endTitle').textContent()).includes('Zeytin'), 'bitişte ad');
await verify('bitiş'); await shot('90-bitis');
const openBtn = frame.locator('[data-open="14"]'); const ob = await openBtn.boundingBox(); await page.touchscreen.tap(ob.x + ob.width / 2, ob.y + ob.height / 2); await wait(600); await shot('91-sayfa-ac');
const cl = await frame.locator('[data-close]').boundingBox(); await page.touchscreen.tap(cl.x + cl.width / 2, cl.y + cl.height / 2); await wait(400);
check(!(await page.evaluate(() => localStorage.getItem('s') || '')).includes('Zeytin'), 'ad kayda yazılmadı');
const got = await page.evaluate(() => got.map((m) => m.type));
check(got.includes('level_completed') && got.includes('attempt') && got.includes('save'), 'köprü olayları');
console.log('kare süresi', JSON.stringify(await frame.evaluate(() => window.__BE__.frames())));
check(!errors.length, `sayfa hatası yok ${errors.slice(0, 3).join(' | ')}`);
check(!outside.length, `dış istek yok ${outside.slice(0, 3).join(' ')}`);
check(!missing.length, `eksik dosya yok ${missing.slice(0, 6).join(' ')}`);
await browser.close(); server.close();
console.log(fail ? `${fail} HATA` : 'TAMAM');
process.exit(fail ? 1 : 0);
