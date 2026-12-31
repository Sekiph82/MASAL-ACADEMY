// 1. seviyeyi gerçek dokunuşla baştan sona oynar; yanlış baskı, ipucu, parmakla çekiş, kayıttan devam, yerleşim denetimi ve kareler.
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
addEventListener('message',(e)=>{const m=e.data;if(!m||m.channel!=='masal-sdk')return;got.push(m);if(m.type==='ready')send('init',{locale:'tr',muted:true,savedSnapshot:JSON.parse(localStorage.getItem('s')||'null'),startLevelId:null,profile:{nickname:'Deniz',grade:6}});if(m.type==='save')localStorage.setItem('s',JSON.stringify(m.payload.snapshot));});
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
const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'tr-TR' });
const page = await ctx.newPage(); const errors = [], outside = [], missing = [];
page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
page.on('request', (r) => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
page.on('response', (r) => { if (r.status() >= 400 && !/giris\//.test(r.url())) missing.push(r.url()); });
await page.goto(`${base}/host.html`);
let frame;
const wait = (ms) => page.waitForTimeout(ms);
const boot = async () => { frame = await (await page.waitForSelector('iframe')).contentFrame(); await frame.waitForFunction(() => document.documentElement.dataset.ready); await wait(900); };
await boot();
const st = () => frame.evaluate(() => { const S = window.__GA__.state(), R = window.GAME_RULES; return { i: S.i, key: S.queue[S.i].key, stage: S.stage, fb: S.fb.key, daAt: R.item(S).daAt, diff: R.diff(S), text: R.text(S), spaces: S.spaces, n: S.queue.length }; });
const shot = async (n) => { await page.screenshot({ path: join(shots, `${size}-${n}.png`) }); };
const layout = () => frame.evaluate(() => {
  const seen = (e) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
  const all = [...document.querySelectorAll('button')].filter((b) => seen(b) && !b.disabled);
  const vis = all.map((b) => ({ n: b.dataset.gaAction || b.id, r: b.getBoundingClientRect() }));
  const small = vis.filter((v) => v.r.width < 47.5 || v.r.height < 47.5).map((v) => `${v.n} ${Math.round(v.r.width)}x${Math.round(v.r.height)}`);
  const off = vis.filter((v) => v.r.left < 0 || v.r.top < 0 || v.r.right > innerWidth + 1 || v.r.bottom > innerHeight + 1).map((v) => v.n);
  const covered = all.filter((b) => { const r = b.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) !== b; }).map((b) => b.dataset.gaAction || b.id);
  const overlap = [];
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const a = vis[i].r, b = vis[j].r; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3) overlap.push(`${vis[i].n}+${vis[j].n}`); }
  const clipped = [...document.querySelectorAll('#order,#feedback,#titles,#caption-line,#endTitle,#endSum,#made,#go,#again,#tag,.tool,#masthead')].filter((e) => seen(e) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3)).map((e) => e.id || e.className);
  const box = (id) => document.getElementById(id).getBoundingClientRect();
  for (const [a, b] of [['bubble', 'left'], ['caption-line', 'page'], ['go', 'right']]) if (seen(document.getElementById(a)) && (box(a).bottom > box(b).bottom + 1 || box(a).top < box(b).top - 1)) clipped.push(a);
  const k = document.getElementById('world').getBoundingClientRect().height / 800;
  const tiny = [...document.querySelectorAll('#world *')].filter((e) => seen(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) * k < 17).map((e) => `${e.id || e.tagName} ${(parseFloat(getComputedStyle(e).fontSize) * k).toFixed(1)}`);
  const art = ['badger', 'press-img'].filter((id) => seen(document.getElementById(id)) && box(id).height < 110 * k);
  const tileOut = [...document.querySelectorAll('.tile')].filter((e) => { const r = e.getBoundingClientRect(), tr = box('tray'); return seen(e) && (r.left < tr.left || r.right > tr.right); }).length;
  return { small, off, covered, overlap, clipped, tiny, art, tileOut: tileOut ? [tileOut] : [] };
});
const verify = async (label) => { const l = await layout(); const bad = Object.entries(l).filter(([, v]) => v.length); if (!bad.length) console.log(`ok   yerleşim: ${label}`); for (const [k, v] of bad) check(false, `${label}: ${k} ${v.join(', ')}`); };
const tap = async (id) => { const b = await frame.locator(`[data-ga-action="${id}"]`).boundingBox(); if (!b) throw new Error(`görünür denetim yok: ${id}`); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await wait(350); };
const swipe = async (x1, y1, x2, y2) => {
  const cdp = await ctx.newCDPSession(page);
  const t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await t('touchStart', x1, y1); for (let i = 1; i <= 8; i++) await t('touchMove', x1 + (x2 - x1) * i / 8, y1 + (y2 - y1) * i / 8); await t('touchEnd'); await wait(400);
};

check((await frame.locator('#feedback').textContent()).includes('Merhaba Deniz'), 'adıyla karşılama');
await verify('açılış'); await shot('01-acilis');
await tap('press'); await wait(2000);
check((await st()).stage === 'misprint', 'bitişmeden basınca yanlış baskı'); await verify('yanlış (ayrı)'); await shot('02-yanlis-ayri');
await tap('fix'); let s = await st();
await tap(`gap-${s.daAt}`); await wait(500); check(!(await st()).diff.length, 'boşluğa dokununca birleşti'); await verify('dizildi'); await shot('03-dizildi');
await tap('press'); await wait(1900); check((await st()).stage === 'printed', 'doğru baskı'); await verify('basıldı'); await shot('04-basildi');
await tap('next'); await wait(600);
let wrongDone = false, swipeDone = false, hintDone = false, typoDone = false, reloaded = false, guard = 0, n = 1;
while (guard++ < 120) {
  s = await st();
  if (s.stage === 'done') break;
  if (s.stage === 'misprint') { await tap('fix'); continue; }
  if (s.stage === 'printed') { await wait(1200); await tap('next'); await wait(600); continue; }
  n = s.i + 1;
  if (s.i === 1 && !hintDone) { hintDone = true; await shot('05-ikinci-haber'); await tap('hint'); await verify('ipucu 1'); await tap('hint'); await verify('ipucu 2'); await shot('06-ipucu'); }
  // bağlaç ve yer eki yanlışlarının resimli baskısını birer kez gör
  if (s.i === 2 && !wrongDone) {
    wrongDone = true; await verify(`haber ${n}`); await shot('07-haber3');
    if (!s.diff.length) await tap(`gap-${s.daAt}`);
    await tap('press'); await wait(2100); await verify('yanlış resimli'); await shot('08-yanlis-resimli'); check((await st()).fb.startsWith('fb.E_DA'), 'da/de yanlışının nedeni yazdı'); continue;
  }
  if (s.i === 3 && !typoDone) {
    typoDone = true; await verify(`haber ${n}`); await shot('09-haber4');
    await tap('gap-2'); await tap('press'); await wait(1900); await verify('dizgi hatası'); await shot('10-dizgi-hatasi'); check((await st()).fb === 'fb.E_SINIR', 'yanlış yerden bölme açıklandı'); continue;
  }
  if (s.diff.length) {
    const k = s.diff[0];
    if (!swipeDone && !s.spaces.includes(k)) {
      swipeDone = true; const b = await frame.locator(`[data-ga-action="gap-${k}"]`).boundingBox();
      await swipe(b.x + b.width * 0.5, b.y + 4, b.x + b.width * 0.5 + 6, b.y + b.height - 4);
      check((await st()).spaces.includes(k), 'aşağı çekiş ayırdı');
    } else await tap(`gap-${k}`);
    continue;
  }
  await tap('press'); await wait(1600); await verify(`haber ${n} basıldı`); await shot(`11-haber${n}-basildi`);
  if (!reloaded && s.i >= 3) {
    reloaded = true; await wait(600); const before = await st(); await page.reload(); await boot(); const after = await st();
    check(after.i === before.i && after.stage === before.stage && after.text === before.text, `yeniden açınca aynı yer (${after.key}, ${after.stage})`);
  }
}
await wait(900);
if (!swipeDone) console.log('not  bu tohumda ayırma gerektiren haber çıkmadı; çekiş denenmedi');
check((await st()).stage === 'done', `sayfa bitti (${(await st()).n} haber)`);
check((await frame.locator('#endTitle').textContent()).includes('Deniz'), 'bitişte ad');
await verify('bitiş'); await shot('12-bitis');
check(!(await page.evaluate(() => localStorage.getItem('s') || '')).includes('Deniz'), 'ad kayda yazılmadı');
const got = await page.evaluate(() => got.map((m) => m.type));
check(got.includes('level_completed') && got.includes('attempt') && got.includes('save'), 'köprü olayları');
console.log('kare süresi', JSON.stringify(await frame.evaluate(() => window.__BE__.frames())));
check(!errors.length, `sayfa hatası yok ${errors.slice(0, 3).join(' | ')}`);
check(!outside.length, `dış istek yok ${outside.slice(0, 3).join(' ')}`);
check(!missing.length, `eksik dosya yok ${missing.slice(0, 6).join(' ')}`);
await browser.close(); server.close();
console.log(fail ? `${fail} HATA` : 'TAMAM');
process.exit(fail ? 1 : 0);
