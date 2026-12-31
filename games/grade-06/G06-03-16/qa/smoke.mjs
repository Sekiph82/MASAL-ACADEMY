// 20 işi gerçek dokunuşla baştan sona oynar; iki parçada (vardiya 1-2, sonra kayıttan 3-5), her parça 5 dakikadan kısa.
// Kullanım (depo kökünden, tarayıcı sırasıyla): node games/grade-06/G06-03-16/qa/smoke.mjs <1400x876|1280x560> <a|b|c> <kayıt-dosyası>
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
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
const part = process.argv[3] || 'a', saveFile = process.argv[4];
const [w, h] = size.split('x').map(Number);
const browser = await chromium.launch({ args: ['--mute-audio'] });
let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fail++; };
const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'tr-TR' });
const page = await ctx.newPage(); const errors = [], outside = [], missing = [];
page.setDefaultTimeout(180000); // yüklü makinede ekran görüntüsü ve yeniden açma 30 sn’yi aşabiliyor
page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
page.on('request', (r) => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
page.on('response', (r) => { if (r.status() >= 400 && !/giris\//.test(r.url())) missing.push(r.url()); });
if (part !== 'a') { const saved = readFileSync(saveFile, 'utf8'); await ctx.addInitScript((v) => { if (!localStorage.getItem('s')) localStorage.setItem('s', v); }, saved); }
await page.goto(`${base}/host.html`);
let frame;
const boot = async () => { frame = await (await page.waitForSelector('iframe')).contentFrame(); await frame.waitForFunction(() => document.documentElement.dataset.ready); await page.waitForTimeout(700); };
await boot();
const st = () => frame.evaluate(() => { const S = window.__GA__.state(), R = window.GAME_RULES, q = S.queue[S.i], it = R.view(S), list = R.cratesAt(S); const slot = (i) => S.order.indexOf(i); return { done: S.done, i: S.i, key: q.key, task: q.t, shift: R.task(S).shift, stage: S.stage, step: S.step, kind: it.kind, set: R.modeOf(it) === 'set', next: [...R.goodActions(S)], guided: q.guided, demo: q.demo, fb: S.fb.key,
  wrong: list ? list.map((c, i) => ({ c, slot: slot(i) })).filter((x) => !x.c.ok).map((x) => x.slot) : [], change: it.change, bad: it.word ? Array.from(it.word).map((_, k) => k).find((k) => k >= 1 && !(it.cuts || []).includes(k)) : null }; });
const shot = async (n) => { await page.screenshot({ path: join(shots, `${size}-${n}.png`) }); };
const layout = () => frame.evaluate(() => {
  const all = [...document.querySelectorAll('button')].filter((b) => b.offsetParent !== null && !b.disabled);
  const vis = all.map((b) => ({ n: b.dataset.gaAction || b.id, r: b.getBoundingClientRect() }));
  const small = vis.filter((v) => v.r.width < 48 || v.r.height < 48).map((v) => `${v.n} ${Math.round(v.r.width)}x${Math.round(v.r.height)}`);
  const off = vis.filter((v) => v.r.left < 0 || v.r.top < 0 || v.r.right > innerWidth + 1 || v.r.bottom > innerHeight + 1).map((v) => v.n);
  const covered = all.filter((b) => { const r = b.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) !== b; }).map((b) => b.dataset.gaAction || b.id);
  const overlap = [];
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const a = vis[i].r, b = vis[j].r; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4) overlap.push(`${vis[i].n}+${vis[j].n}`); }
  const clipped = [...document.querySelectorAll('#order,#feedback,#mean,#made,#titles,#endTitle,#endSum')].filter((e) => e.offsetParent && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2)).map((e) => e.id);
  const box = (id) => document.getElementById(id).getBoundingClientRect();
  const s = box('screenbox'); for (const id of ['pics', 'mean', 'made']) { const e = document.getElementById(id); if (e.offsetParent && (box(id).bottom > s.bottom + 1 || box(id).top < s.top - 1)) clipped.push(`screen:${id}`); }
  const fb = document.getElementById('bubble'); if (!fb.hidden && box('feedback').height > box('bubble').height - 8) clipped.push('bubble');
  const k = document.getElementById('world').getBoundingClientRect().height / 800;
  const tiny = [...document.querySelectorAll('#mean,#made,#feedback,#order,#shift,#endSum,#world button')].filter((e) => e.offsetParent && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) * k < 17).map((e) => `${e.id || e.dataset.gaAction} ${(parseFloat(getComputedStyle(e).fontSize) * k).toFixed(1)}`);
  return { small, off, covered, overlap, clipped, tiny };
});
const verify = async (label) => { const l = await layout(); for (const [k, v] of Object.entries(l)) if (v.length) check(false, `${label}: ${k} ${v.join(', ')}`); };
const tap = async (id) => { const b = await frame.locator(`[data-ga-action="${id}"]`).boundingBox(); if (!b) throw new Error(`görünür denetim yok: ${id} (${(await st()).key})`); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(120); };
const wait = (ms) => page.waitForTimeout(ms);
const swipe = async (x1, y1, x2, y2) => {
  const cdp = await ctx.newCDPSession(page);
  const t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await t('touchStart', x1, y1); for (let i = 1; i <= 8; i++) await t('touchMove', x1 + (x2 - x1) * i / 8, y1 + (y2 - y1) * i / 8); await t('touchEnd'); await page.waitForTimeout(200);
};

const nn = (s) => String(s.task + 1).padStart(2, '0');
const chop = async (id) => { await tap(id); await wait(250); await tap('confirm'); };
if (part === 'a') {
  check((await frame.locator('#feedback').textContent()).includes('Merhaba Deniz'), 'adıyla karşılama');
  check(!(await page.evaluate(() => localStorage.getItem('s') || '')).includes('Deniz'), 'ad kayda yazılmadı');
  await verify('açılış'); await shot('00-acilis');
  await tap('cut-2'); await wait(500); await verify('işaret'); await shot('00-isaret'); check((await frame.evaluate(() => window.__GA__.state().wrong)) === 0, 'işaretlemek yanlış sayılmadı');
  await tap('confirm'); await wait(600); await shot('00-yanlis-kesim'); await wait(2500);
  check((await st()).fb === 'fb.E_KOK_PARCALANDI', 'kök içinden kesim açıklandı');
  await chop('rope-L'); await wait(1500); await verify('tek ip'); await shot('00-tek-ip');
  await chop('rope-R'); await wait(2600); check((await st()).fb === 'fb.ekVar', 'ekli kelime sandığa girmedi');
  { const b = await frame.locator('[data-ga-action="cut-3"]').boundingBox(); const y = b.y + b.height * 0.6; await swipe(b.x - 8, y, b.x + b.width + 8, y + 6); }
  check((await st()).stage === 'work' && (await st()).next.includes('confirm'), 'parmakla sürükleme yalnız işaretledi'); await wait(900);
  // Sentetik (CDP) kaydırmadan sonraki ilk dokunuş tarayıcıda click üretmiyor; boş yere bir dokunuş yapılır. Gerçek tablette denenmedi.
  await page.touchscreen.tap(8, page.viewportSize().height / 2); await wait(300);
  await tap('confirm'); await wait(500);
  check((await st()).stage === 'solved', 'Kes ile çözüldü');
} else check((await st()).shift === (part === 'b' ? 2 : 4), `parça ${part} kayıttan sürdü`);
const until = part === 'a' ? 2 : part === 'b' ? 4 : 9;

const seen = new Set(), wronged = new Set(), stops = new Set(); let guard = 0, reloaded = false, lastShift = 0, stuckKey = '', same = 0;
while (guard++ < 900) {
  let s = await st();
  if (s.key === stuckKey && ++same > 60) { check(false, `takıldı: ${s.key} ${s.stage} ${s.next}`); await shot('takildi'); break; }
  if (s.key !== stuckKey) { stuckKey = s.key; same = 0; }
  if (s.done || s.shift >= until) break;
  if (s.stage === 'shift') { await wait(600); await verify(`vardiya ${s.shift} sonu`); await shot(`${nn(s)}z-vardiya-sonu`); await tap('next'); await wait(900); continue; }
  if (s.stage === 'solved') {
    if (!stops.has(s.task)) { stops.add(s.task); await wait(2100); await verify(`iş ${nn(s)} çözüm`); await shot(`${nn(s)}b-cozum`); } else await wait(500);
    await tap('next'); await wait(500); continue;
  }
  const scene = `${s.task}`;
  if (!seen.has(scene)) { seen.add(scene); await wait(900); await verify(`iş ${nn(s)} ${s.key}`); await shot(`${nn(s)}a-${s.key}`); }
  // her işte bir kez yanlış dene: ne oluyor, ne yazıyor
  if (!wronged.has(scene) && !s.guided && !s.demo) {
    wronged.add(scene);
    let did = true;
    if (s.kind === 'wish') { await tap(`take-${s.wrong[0]}`); await wait(700); await verify(`iş ${nn(s)} sallanan ek`); await shot(`${nn(s)}c-ara`); await tap('side-R'); }
    else if (s.kind === 'twin') { await tap(`take-${s.wrong[0]}`); await wait(700); await verify(`iş ${nn(s)} sallanan ek`); await shot(`${nn(s)}c-ara`); await tap('feed-a'); }
    else if (s.kind === 'gate') await tap('run');
    else if (s.set) { await tap(`drop-${s.wrong[0]}`); await wait(800); await verify(`iş ${nn(s)} çekilen`); await shot(`${nn(s)}c-ara`); await tap('send'); }
    else if (s.wrong.length && s.kind !== 'repair') await tap(`drop-${s.wrong[0]}`);
    else if (s.kind === 'letter' && !s.step) await tap(s.change < 0 ? 'pick-0' : 'keep');
    else if ((s.kind === 'word' || (s.kind === 'repair' && !s.step)) && s.bad) await chop(`cut-${s.bad}`);
    else did = false;
    if (did) { await wait(700); await shot(`${nn(s)}d-yanlis`); await verify(`iş ${nn(s)} yanlış`); check((await frame.evaluate(() => window.__GA__.state().fb.tone)) === 'warn', `iş ${nn(s)} (${s.key}): yanlışın nedeni yazdı`); await wait(2200); }
    continue;
  }
  if (s.step === 1 && !seen.has(`${scene}-2`)) { seen.add(`${scene}-2`); await wait(900); await verify(`iş ${nn(s)} 2. adım`); await shot(`${nn(s)}e-ikinci-adim`); }
  for (const id of s.next) { const now = await st(); if (now.stage !== 'work' || now.i !== s.i || !now.next.includes(id)) break; await tap(id); await wait(id.startsWith('cut') || id.startsWith('rope') ? 250 : id === 'confirm' ? 900 : 500); }
  await wait(s.kind === 'repair' || s.kind === 'letter' ? 1400 : 500);
  if (!reloaded && ((part === 'a' && s.task === 1) || (part === 'b' && s.task === 4) || (part === 'c' && s.task === 12)) && s.guided === false) { reloaded = true; await wait(600); const before = await st(); await page.reload({ timeout: 180000 }); await boot(); const after = await st(); check(after.i === before.i && after.key === before.key && after.stage === before.stage, `yeniden açınca aynı yer (${after.key})`); await shot(`${nn(after)}f-kayittan`); }
}
await wait(900);
if (part !== 'c') {
  check((await st()).shift === until, `parça ${part} bitti`);
  writeFileSync(saveFile, await page.evaluate(() => localStorage.getItem('s')));
} else {
  check((await st()).done, 'bütün 20 iş bitti');
  check((await frame.locator('#endTitle').textContent()).includes('Deniz'), 'bitişte ad');
  await verify('bitiş'); await shot('99-bitis');
}
const got = await page.evaluate(() => got.map((m) => m.type));
check(got.includes('level_completed') && got.includes('attempt') && got.includes('save'), 'köprü olayları');
const fr = await frame.evaluate(() => window.__KF__.frames()); console.log('kare süresi', JSON.stringify(fr));
check(!errors.length, `sayfa hatası yok ${errors.slice(0, 3).join(' | ')}`);
check(!outside.length, `dış istek yok ${outside.slice(0, 3).join(' ')}`);
check(!missing.length, `eksik dosya yok ${missing.slice(0, 4).join(' ')}`);
await browser.close(); server.close();
console.log(fail ? `${fail} HATA` : 'TAMAM');
process.exit(fail ? 1 : 0);
