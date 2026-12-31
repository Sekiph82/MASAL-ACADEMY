// 25 işi gerçek dokunuşla baştan sona oynar; dört parçada (her biri kayıttan sürer). d: ip bölümleri, gerçek kaydırmayla.
// Kullanım (depo kökünden, tarayıcı sırasıyla): node games/grade-06/G06-03-16/qa/smoke.mjs <1400x876|1280x560> <a|b|c|d> <kayıt-dosyası>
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
if (part === 'b' || part === 'c' || part === 'e') { const saved = readFileSync(saveFile, 'utf8'); await ctx.addInitScript((v) => { if (!localStorage.getItem('s')) localStorage.setItem('s', v); }, saved); }
await page.goto(`${base}/host.html`);
let frame;
const boot = async () => { frame = await (await page.waitForSelector('iframe')).contentFrame(); await frame.waitForFunction(() => document.documentElement.dataset.ready); await page.waitForTimeout(700); };
await boot();
const st = () => frame.evaluate(() => { const S = window.__GA__.state(), R = window.GAME_RULES, q = S.queue[S.i], it = R.view(S), list = R.cratesAt(S); const slot = (i) => S.order.indexOf(i); return { done: S.done, i: S.i, key: q.key, task: q.t, shift: R.task(S).shift, stage: S.stage, step: S.step, kind: it.kind, set: R.modeOf(it) === 'set', next: [...R.goodActions(S)], guided: q.guided, demo: q.demo, fb: S.fb.key,
  wrong: list ? list.map((c, i) => ({ c, slot: slot(i) })).filter((x) => !x.c.ok).map((x) => x.slot) : [], change: it.change, judge: !!it.machine && !S.step, mode: it.kind === 'crates' ? it.mode : '', bad: it.word ? Array.from(it.word).map((_, k) => k).find((k) => k >= 1 && !(it.cuts || []).includes(k)) : null }; });
const shot = async (n) => { await page.screenshot({ path: join(shots, `${size}-${n}.png`) }); };
const layout = () => frame.evaluate(() => {
  const all = [...document.querySelectorAll('button')].filter((b) => b.offsetParent !== null && !b.disabled);
  const vis = all.map((b) => ({ n: b.dataset.gaAction || b.id, r: b.getBoundingClientRect() }));
  const small = vis.filter((v) => v.r.width < 48 || v.r.height < 48).map((v) => `${v.n} ${Math.round(v.r.width)}x${Math.round(v.r.height)}`);
  const off = vis.filter((v) => v.r.left < 0 || v.r.top < 0 || v.r.right > innerWidth + 1 || v.r.bottom > innerHeight + 1).map((v) => v.n);
  const covered = all.filter((b) => !b.classList.contains('pass')).filter((b) => { const r = b.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) !== b; }).map((b) => b.dataset.gaAction || b.id);
  const overlap = [];
  const pass = new Set(all.filter((b) => b.classList.contains('pass')).map((b) => b.dataset.gaAction)); // klavye düğmeleri parmağı geçirir
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { if (pass.has(vis[i].n) && pass.has(vis[j].n)) continue; const a = vis[i].r, b = vis[j].r; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4) overlap.push(`${vis[i].n}+${vis[j].n}`); }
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
} else if (part === 'd') { // önceki vardiyalar kural motoruyla geçilir: burada yalnız ip bölümleri dokunuşla sınanır
  await frame.evaluate(() => { const R = window.GAME_RULES, K = window.__GA__; let n = 0; while (n++ < 900) { const S = K.state(); if (R.task(S).shift === 6 && S.stage === 'work') break; K.step([...R.goodActions(S)][0]); } });
  await wait(900); check((await st()).shift === 6, 'ip vardiyasına gelindi');
  // Bütün ip metinleri (yönerge, red nedeni, tek kasa) balona sığmalı.
  const tight = await frame.evaluate(async () => { const tr = await (await fetch('i18n/tr.json')).json(), C = window.KF_CONTENT, el = document.getElementById('feedback'), box = document.getElementById('bubble'), old = el.textContent, out = [];
    const texts = [tr['fb.jam'], tr['hint.dimRope'], tr['hint.order'], tr['fb.missed']];
    for (let n = 1; n <= 5; n++) texts.push(`${C.SHIFTS[5].say} ${tr[`fb.rope${n}`]}`);
    for (const it of Object.values(C.ITEMS)) if (it.rope) for (const c of it.crates) if (!c.ok) texts.push(tr['fb.wrongCrate'].replace('Makine', 'Yutak').replace('{say}', c.say) + tr['fb.stuck']);
    for (const t of texts) { el.textContent = t; if (el.getBoundingClientRect().height > box.getBoundingClientRect().height - 8) out.push(t); }
    el.textContent = old; return out; });
  check(!tight.length, `bütün ip metinleri balona sığıyor ${tight.join(' || ')}`);
} else if (part === 'e') { // bitmiş eski kayıt (ip bölümleri yokken): yapılanlar durur, ip vardiyası açılır
  const s = await st(); check(!s.done && s.stage === 'shift', `eski bitmiş kayıt vardiya sonu ekranında açıldı (${s.stage})`); await shot('eski-kayit');
  await tap('next'); await wait(1200); check((await st()).shift === 6 && (await frame.evaluate(() => window.__KF__.view().rope.crates.length)) === 3, 'ip bölümü açıldı'); await verify('eski kayıt ip'); await shot('eski-kayit-ip');
  check(!errors.length, `sayfa hatası yok ${errors.slice(0, 3).join(' | ')}`);
  await browser.close(); server.close(); console.log(fail ? `${fail} HATA` : 'TAMAM'); process.exit(fail ? 1 : 0);
} else check((await st()).shift === { b: 2, c: 4 }[part], `parça ${part} kayıttan sürdü`);
const until = { a: 2, b: 4, c: 6, d: 9 }[part];
if (part !== 'd') {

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
    if (s.judge) await tap(s.next[0] === 'accept' ? 'glue' : 'accept');
    else if (s.mode === 'belt') await tap(s.next[0] === 'sort-new' ? 'sort-same' : 'sort-new');
    else if (s.kind === 'stamp') { await tap(`pick-1`); await wait(300); await shot(`${nn(s)}c-ara`); await tap('send'); }
    else if (s.kind === 'wish') { await tap(`take-${s.wrong[0]}`); await wait(700); await verify(`iş ${nn(s)} sallanan ek`); await shot(`${nn(s)}c-ara`); await tap('side-R'); }
    else if (s.kind === 'twin') { await tap(`take-${s.wrong[0]}`); await wait(700); await verify(`iş ${nn(s)} sallanan ek`); await shot(`${nn(s)}c-ara`); await tap('feed-a'); }
    else if (s.kind === 'gate') await tap('run');
    else if (s.set) { await tap(`drop-${s.wrong[0]}`); await wait(800); await verify(`iş ${nn(s)} çekilen`); await shot(`${nn(s)}c-ara`); await tap('send'); }
    else if (s.wrong.length && s.kind !== 'repair') await tap(`drop-${s.wrong[0]}`);
    else if (s.kind === 'letter' && !s.step) await tap(s.change < 0 ? 'pick-0' : 'keep');
    else if ((s.kind === 'word' || (s.kind === 'repair' && !s.step)) && s.bad) await chop(`cut-${s.bad}`);
    else did = false;
    if (did) { await wait(700); await shot(`${nn(s)}d-yanlis`); await verify(`iş ${nn(s)} yanlış`); check((await frame.evaluate(() => { const f = window.__GA__.state().fb; return f.tone === 'warn' || f.key === 'fb.gateIdle'; })), `iş ${nn(s)} (${s.key}): yanlışın nedeni yazdı`); await wait(2200); }
    continue;
  }
  if (s.step === 1 && !seen.has(`${scene}-2`)) { seen.add(`${scene}-2`); await wait(900); await verify(`iş ${nn(s)} 2. adım`); await shot(`${nn(s)}e-ikinci-adim`); }
  for (const id of s.next) { if (s.judge && id !== s.next[0]) break; const now = await st(); if (now.stage !== 'work' || now.i !== s.i || !now.next.includes(id)) break; await tap(id); await wait(id.startsWith('cut') || id.startsWith('rope') ? 250 : id === 'confirm' ? 900 : 500); }
  await wait(s.kind === 'repair' || s.kind === 'letter' ? 1400 : 500);
  if (!reloaded && ((part === 'a' && s.task === 1) || (part === 'b' && s.task === 4) || (part === 'c' && s.task === 12)) && s.guided === false) { reloaded = true; await wait(600); const before = await st(); await page.reload({ timeout: 180000 }); await boot(); const after = await st(); check(after.i === before.i && after.key === before.key && after.stage === before.stage, `yeniden açınca aynı yer (${after.key})`); await shot(`${nn(after)}f-kayittan`); }
}
}

// ---------- ip bölümleri: gerçek parmak hareketiyle. Zamanlama için benzetim çözücünün verdiği adımda dondurulur.
const rope = () => frame.evaluate(() => { const w = window.__KF__.view().rope; return w && { t: w.t, crates: w.crates.map((c) => ({ x: c.x, y: c.y, state: c.state })), stars: w.stars.filter((s) => s.got).length }; });
const toScreen = async (x, y) => frame.evaluate(([x, y]) => { const r = document.getElementById('world').getBoundingClientRect(), W = parseFloat(document.getElementById('world').style.width), k = r.width / W; return { x: r.left + (x + (W - 1150) / 2) * k, y: r.top + y * k }; }, [x, y]);
const move = async (m) => {
  const p = await frame.evaluate((m) => { const w = window.__KF__.view().rope; if (m.do === 'cut') { const r = w.ropes[m.k], n = [{ x: r.ax, y: r.ay }, ...r.pts, w.crates[r.c]], a = n[3], b = n[5], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: n[4].x, y: n[4].y, nx: -(b.y - a.y) / d, ny: (b.x - a.x) / d }; } if (m.do === 'pop') { const c = w.crates[w.bubbles[m.k].crate]; return { x: c.x, y: c.y }; } return w.bellows[m.k]; }, m);
  if (m.do === 'cut') { const a = await toScreen(p.x - p.nx * 45, p.y - p.ny * 45), b = await toScreen(p.x + p.nx * 45, p.y + p.ny * 45); await swipe(a.x, a.y, b.x, b.y); }
  else { const q = await toScreen(p.x, p.y); await page.touchscreen.tap(q.x, q.y); await wait(150); }
};
const deliver = async (slot, label) => {
  await frame.evaluate(() => window.__KF__.stopAt(0)); await wait(100);
  const plan = await frame.evaluate((i) => window.KF_ROPE.solve(window.__KF__.view().rope, i, { depth: 4 }), slot);
  if (!plan) { check(false, `${label}: çözüm yok`); return; }
  for (const [n, m] of plan.entries()) {
    await frame.evaluate((at) => window.__KF__.stopAt(at), m.at);
    await frame.waitForFunction((at) => window.__KF__.view().rope.t >= at, m.at);
    await move(m);
    if (n === 0 && label) await shot(`${label}-hamle`);
  }
  await frame.evaluate(() => window.__KF__.stopAt(null));
  await frame.waitForFunction((i) => { const w = window.__KF__.view().rope; return !w || w.crates[i].state !== 'on'; }, slot, { timeout: 20000 }).catch(() => check(false, `${label}: kasa Yutak’a varmadı`));
};
if (part === 'd') {
  const done = new Set(); let missed = false, reloadedRope = false, g2 = 0;
  await frame.evaluate(() => window.__KF__.resetFrames());
  while (g2++ < 80) {
    const s = await st();
    if (s.done) break;
    if (s.stage === 'shift') { await tap('next'); await wait(900); continue; }
    if (s.stage === 'solved') { await wait(1600); await verify(`ip ${s.key} çözüm`); await shot(`${nn(s)}b-cozum`); await tap('next'); await wait(700); continue; }
    if (!done.has(s.task)) {
      done.add(s.task); await wait(700); await verify(`ip ${s.key}`); await shot(`${nn(s)}a-${s.key}`);
      if (!missed) { // yanlış anda kesilen kasa düşer: öğrenme hatası sayılmaz, hemen yeniden asılır
        missed = true; const before = await frame.evaluate(() => window.__GA__.state().wrong);
        await frame.evaluate(() => window.__KF__.stopAt(0)); await move({ do: 'cut', k: 0 }); await frame.evaluate(() => window.__KF__.stopAt(null));
        await frame.waitForFunction(() => document.getElementById('feedback').textContent.startsWith('Kaçtı'), null, { timeout: 20000 }).catch(() => check(false, 'kaçan kasa bildirilmedi'));
        await shot('ip-kacti'); await wait(900);
        check((await frame.evaluate(() => window.__GA__.state().wrong)) === before && (await rope()).crates.every((c) => c.state === 'on'), 'kaçan kasa hata sayılmadı, yeniden asıldı');
      }
      { // tek kaydırmada iki kasanın ipi: hiçbiri sayılmaz, Yutak ağzını kapatır, hemen yeniden
        await frame.evaluate(() => window.__KF__.stopAt(0)); await wait(150);
        const y = await frame.evaluate(() => { const R = window.KF_ROPE, w = window.__KF__.view().rope; const two = (y) => { const c = structuredClone(w); R.newStroke(c); R.slice(c, 20, y, R.W - 20, y); return c.freed.size > 1; }; for (let y = 240; y < 500; y += 5) if (two(y - 6) && two(y) && two(y + 6)) return y; return null; }); // çivinin tam üstünden geçen çizgi sayılmaz
        check(y !== null, `${s.key}: iki ipi birden kesen çizgi var`);
        const before = await frame.evaluate(() => { const S = window.__GA__.state(); return [S.wrong, S.done_.length, S.i]; });
        const a = await toScreen(20, y), b = await toScreen(1130, y); await swipe(a.x, a.y, b.x, b.y);
        await frame.evaluate(() => window.__KF__.stopAt(null));
        await frame.waitForFunction(() => document.getElementById('feedback').textContent.startsWith('Tek kasa'), null, { timeout: 20000 }).catch(async () => check(false, `${s.key}: “Tek kasa seç” görünmedi y=${y} ${JSON.stringify(await frame.evaluate(() => { const w = window.__KF__.view().rope; return { t: w.t, on: w.ropes.map((r) => [r.c, r.on]), freed: [...w.freed], fb: document.getElementById('feedback').textContent }; }))}`));
        await wait(350); await shot(`${nn(s)}f-tek-kasa`);
        await wait(2600);
        const after = await frame.evaluate(() => { const S = window.__GA__.state(); return [S.wrong, S.done_.length, S.i]; });
        check(JSON.stringify(before) === JSON.stringify(after) && (await rope()).crates.every((c) => c.state === 'on'), `${s.key}: iki ip birden sayılmadı, yeniden asıldı ${before}>${after}`);
      }
      { // ipucu: soluk kasanın ipi kesilmez
        await page.touchscreen.tap(8, page.viewportSize().height / 2); await wait(200);
        await tap('hint'); await wait(200); await tap('hint'); await wait(500); await shot(`${nn(s)}g-ipucu`); await verify(`ip ${s.key} ipucu`);
        check((await frame.evaluate(() => window.__KF__.view().rope.crates.filter((c) => c.locked).length)) === 1, `${s.key}: bir kasa soluklaştı`);
      }
      if (s.wrong.length) { const open = await frame.evaluate((w) => w.filter((i) => !window.__KF__.view().rope.crates[i].locked), s.wrong); if (open.length) { s.wrong = open; } else s.wrong = []; }
      if (s.wrong.length) { await deliver(s.wrong[0], `${nn(s)}c-yanlis`); await wait(500); await shot(`${nn(s)}d-red`); await verify(`ip ${s.key} yanlış`); check((await frame.evaluate(() => window.__GA__.state().fb.tone)) === 'warn', `${s.key}: yanlış kasanın nedeni yazdı`); await wait(1500); }
      continue;
    }
    const slot = Number(s.next.find((a) => a.startsWith('drop-')).slice(5));
    await deliver(slot, `${nn(s)}e-${slot}`); await wait(700);
    { const now = await st(); if (!reloadedRope && now.stage === 'work' && now.task === s.task && (await frame.evaluate(() => window.__GA__.state().done_.length)) === 1) { // bölümün ortasında yeniden açma
      reloadedRope = true; await wait(900); await page.reload({ timeout: 180000 }); await boot(); const after = await st();
      check(after.key === now.key && (await rope()).crates.filter((c) => c.state === 'on').length === 2, `ip bölümü ortasında yeniden açma: yenen kasa geri gelmedi (${after.key})`); await shot(`${nn(after)}h-yeniden`); } }
    if (fail > 6) break;
  }
}
await wait(900);
if (part !== 'd') {
  check((await st()).shift === until, `parça ${part} bitti`);
  writeFileSync(saveFile, await page.evaluate(() => localStorage.getItem('s')));
} else {
  check((await st()).done, 'bütün 25 iş bitti');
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
