// Gerçek dokunuşla vardiya 1. Kullanım (depo kökünden, tarayıcı sırasıyla): node games/grade-06/G06-03-16/qa/smoke.mjs [1400x876|1280x560]
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import('@playwright/test');
const game = fileURLToPath(new URL('../game', import.meta.url));
const shots = fileURLToPath(new URL('./shots', import.meta.url)); mkdirSync(shots, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ogg': 'audio/ogg' };
// Kabuk taklidi: oyunu çerçevede açar, olayları toplar, init gönderir.
const HOST = `<!doctype html><meta charset="utf-8"><style>html,body,iframe{margin:0;border:0;width:100%;height:100%;display:block;overflow:hidden}</style><iframe src="/index.html"></iframe><script>
window.got=[];let seq=0;const f=document.querySelector('iframe');
const send=(type,payload)=>f.contentWindow.postMessage({channel:'masal-sdk',v:1,gameId:'G06-03-16',seq:seq++,type,payload},location.origin);
addEventListener('message',(e)=>{const m=e.data;if(!m||m.channel!=='masal-sdk')return;got.push(m);if(m.type==='ready')send('init',{locale:'tr',muted:false,savedSnapshot:JSON.parse(localStorage.getItem('s')||'null'),startLevelId:null,profile:{nickname:'Deniz',grade:6}});if(m.type==='save')localStorage.setItem('s',JSON.stringify(m.payload.snapshot));});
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
const boot = async () => { frame = await (await page.waitForSelector('iframe')).contentFrame(); await frame.waitForFunction(() => document.documentElement.dataset.ready); await page.waitForTimeout(700); };
await boot();
const st = () => frame.evaluate(() => { const S = window.__GA__.state(), R = window.GAME_RULES; return { done: S.done, i: S.i, key: S.queue[S.i].key, stage: S.stage, next: [...R.goodActions(S)], kind: R.item(S).kind, cuts: R.item(S).cuts, order: S.order, guided: S.queue[S.i].guided, fb: S.fb.key }; });
const shot = async (n) => { await page.screenshot({ path: join(shots, `${size}-${n}.png`) }); };
const layout = () => frame.evaluate(() => {
  const vis = [...document.querySelectorAll('button')].filter((b) => b.offsetParent !== null && !b.disabled).map((b) => ({ n: b.dataset.gaAction || b.id, r: b.getBoundingClientRect() }));
  const small = vis.filter((v) => v.r.width < 48 || v.r.height < 48).map((v) => `${v.n} ${Math.round(v.r.width)}x${Math.round(v.r.height)}`);
  const off = vis.filter((v) => v.r.left < 0 || v.r.top < 0 || v.r.right > innerWidth + 1 || v.r.bottom > innerHeight + 1).map((v) => v.n);
  // her düğmenin ortası kendisine dokunulabilir mi
  const covered = [...document.querySelectorAll('button')].filter((b) => b.offsetParent !== null && !b.disabled).filter((b) => { const r = b.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) !== b; }).map((b) => b.dataset.gaAction || b.id);
  const clipped = [...document.querySelectorAll('#order,#feedback,#mean,#titles,#endTitle')].filter((e) => e.offsetParent && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2)).map((e) => e.id);
  const box = (id) => document.getElementById(id).getBoundingClientRect();
  if (!document.getElementById('screenbox').hidden) { const s = box('screenbox'), m = box('mean'); if (m.bottom > s.bottom + 1 || box('pic').bottom > s.bottom + 1) clipped.push('screenbox'); }
  const fb = document.getElementById('bubble'); if (!fb.hidden && document.getElementById('feedback').getBoundingClientRect().height > fb.clientHeight * document.getElementById('world').getBoundingClientRect().height / 800) clipped.push('bubble');
  return { small, off, covered, clipped };
});
const verify = async (label) => { const l = await layout(); for (const [k, v] of Object.entries(l)) if (v.length) check(false, `${label}: ${k} ${v.join(', ')}`); };
const tap = async (id) => { const b = await frame.locator(`[data-ga-action="${id}"]`).boundingBox(); if (!b) throw new Error(`görünür denetim yok: ${id}`); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(150); };
const settle = (ms = 2600) => page.waitForTimeout(ms);
const swipe = async (x1, y1, x2, y2) => {
  const cdp = await ctx.newCDPSession(page);
  const t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await t('touchStart', x1, y1); for (let i = 1; i <= 10; i++) await t('touchMove', x1 + (x2 - x1) * i / 10, y1 + (y2 - y1) * i / 10); await t('touchEnd'); await page.waitForTimeout(200);
};

await frame.evaluate(() => window.__KF__.resetFrames()); await page.waitForTimeout(3000);
console.log('kare süresi (dinlenirken, 3 sn)', JSON.stringify(await frame.evaluate(() => window.__KF__.frames())));
check((await frame.locator('#feedback').textContent()).includes('Merhaba Deniz'), 'adıyla karşılama');
check(!(await page.evaluate(() => localStorage.getItem('s') || '')).includes('Deniz'), 'ad kayda yazılmadı');
await verify('açılış'); await shot('01-acilis');
// yanlış kesim: kök parçalanır
await tap('cut-2'); await page.waitForTimeout(600); await shot('02-yanlis-kesim'); await settle(2600);
check((await st()).fb === 'fb.E_KOK_PARCALANDI', 'kök içinden kesim açıklandı');
await verify('yanlış kesim sonrası');
// iki ip: ekli kelime sandıktan geri döner
await tap('rope-L'); await page.waitForTimeout(500); await shot('03-tek-ip'); await settle(2500); await shot('03b-tek-ip-durdu'); await verify('tek ip');
await tap('rope-R'); await settle(3000); check((await st()).fb === 'fb.ekVar', 'ekli kelime sandığa girmedi');
// sürükleyip kesme (doğru yer)
{ const b = await frame.locator('[data-ga-action="cut-3"]').boundingBox(); const y = b.y + b.height * 0.6; await swipe(b.x - 8, y, b.x + b.width + 8, y + 6); }
check((await st()).stage === 'solved', 'parmakla sürükleyip kesme'); await page.waitForTimeout(500); await shot('04-sallanma'); await settle(); await shot('05-ayrildi'); await verify('çözüldü');
let shotKinds = new Set(); let guard = 0; let n = 6;
while (guard++ < 80) {
  const s = await st(); if (s.done) break;
  if (s.stage === 'solved') { await tap('next'); await settle(900); continue; }
  const label = `${s.i}-${s.key}`;
  const first = !shotKinds.has(s.key);
  if (first) { shotKinds.add(s.key); await verify(`${label} iş`); await shot(`${String(n++).padStart(2, '0')}-${s.key}`); }
  if (s.key === 'simitci') {
    const slot = await frame.evaluate(() => { const S = window.__GA__.state(), R = window.GAME_RULES; return S.order.indexOf(R.item(S).options.findIndex((o) => o.err === 'E_ANLAM')); });
    await tap(`drop-${slot}`); await page.waitForTimeout(1100); await shot(`${String(n++).padStart(2, '0')}-yanlis-kasa`); await verify('yanlış kasa'); await settle(1500);
  }
  if (s.key === 'balik') { await tap('cut-3'); await page.waitForTimeout(700); await shot(`${String(n++).padStart(2, '0')}-tuzak-bal`); await verify('tuzak'); await settle(2400); }
  const now = await st();
  for (const id of now.next) await tap(id);
  if (s.key === 'simitci') { await page.waitForTimeout(350); await shot(`${String(n++).padStart(2, '0')}-kasa-sallaniyor`); }
  await settle(2200);
  if (first) { await verify(`${label} çözüm`); await shot(`${String(n++).padStart(2, '0')}-${s.key}-cozum`); }
  // kayıt: üçüncü işte sayfa yenilenir, aynı yerden sürer
  if (s.i === 2) { await page.waitForTimeout(500); const before = await st(); await page.reload(); await boot(); const after = await st(); check(after.i === before.i && after.key === before.key && after.stage === before.stage, `yeniden açınca aynı yer (${after.i + 1}. iş, ${after.key})`); await shot(`${String(n++).padStart(2, '0')}-kayittan`); }
}
await page.waitForTimeout(900);
check((await st()).done, 'vardiya bitti');
check((await frame.locator('#endTitle').textContent()).includes('Deniz'), 'bitişte ad');
await verify('bitiş'); await shot('99-bitis');
const got = await page.evaluate(() => got.map((m) => m.type));
check(got.includes('level_completed') && got.includes('attempt') && got.includes('save'), 'köprü olayları');
const fr = await frame.evaluate(() => window.__KF__.frames()); console.log('kare süresi', JSON.stringify(fr));
check(!errors.length, `sayfa hatası yok ${errors.slice(0, 3).join(' | ')}`);
check(!outside.length, `dış istek yok ${outside.slice(0, 3).join(' ')}`);
check(!missing.length, `eksik dosya yok ${missing.slice(0, 4).join(' ')}`);
await browser.close(); server.close();
console.log(fail ? `${fail} HATA` : 'TAMAM');
process.exit(fail ? 1 : 0);
