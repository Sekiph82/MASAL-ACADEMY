// Ekranları gerçek düğmelerle gezer ve çeker: node qa/shots.mjs [1400x876] [gpu|yazilim] [çıktı klasörü]
import { chromium } from '@playwright/test';
import http from 'node:http'; import { readFile, mkdir } from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../game'), [size = '1400x876', mode = 'gpu', out = path.join(root, '../qa/shots'), only = ''] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); const b = await readFile(f.endsWith(path.sep) ? f + 'index.html' : f); r.setHeader('content-type', T[path.extname(f)] || 'text/html'); r.end(b); } catch { r.statusCode = 404; r.end(); } });
await new Promise((r) => srv.listen(0, r)); await mkdir(out, { recursive: true });
const [width, height] = size.split('x').map(Number), b = await chromium.launch({ args: mode === 'gpu' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : [] });
const p = await (await b.newContext({ viewport: { width, height }, hasTouch: true })).newPage(); const errs = [], ext = [];
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('request', (q) => { if (!q.url().startsWith(`http://localhost:${srv.address().port}`)) ext.push(q.url()); });
const t0 = Date.now(); await p.goto(`http://localhost:${srv.address().port}/index.html?seed=3&mute=1`); await p.waitForFunction(() => window.__GA__ && !document.getElementById('loading'), null, { timeout: 60000, polling: 200 }).catch(async (e) => { console.log('AÇILMADI', errs, e.message.slice(0, 80)); await p.screenshot({ path: path.join(out, 'acilmadi.png') }).catch(() => {}); process.exit(1); }); console.log('açılış ms', Date.now() - t0);
const shot = async (n) => { await p.screenshot({ path: path.join(out, `${n}-${size}.png`) }); }, wait = (ms) => p.waitForTimeout(ms);
const tap = async (id) => { const l = p.locator(`[data-ga-action="${id}"]`); await l.first().click({ timeout: 8000 }); await wait(120); };
const exp = () => p.evaluate(() => GAME_RULES.expected(__GA__.state())), st = () => p.evaluate(() => { const s = __GA__.state(); return { step: s.step, li: s.li, fb: s.fb, done: s.done }; });
const hero = () => p.evaluate(() => __DUNYA__.stats());
const frames = (ms) => p.evaluate((ms) => new Promise((r) => { const a = []; let l = performance.now(); const e = l + ms; (function k(n) { a.push(n - l); l = n; n < e ? requestAnimationFrame(k) : (a.sort((x, y) => x - y), r({ n: a.length, med: +a[a.length >> 1].toFixed(1), p95: +a[(a.length * 0.95) | 0].toFixed(1) })); })(l); }), ms);
// doğru yoldan ilgili ekrana kadar yürür
const until = async (f) => { for (let i = 0; i < 80; i++) { const s = await st(); if (f(s, await exp())) return; await tap(await exp()); } throw new Error('ulaşılamadı'); };
const fight = async (n, sec) => { // gerçek dövüş: beceri düğmeleri + gölgeye dokunma
  const t = Date.now(); let shots = 0, dark = false;
  while (Date.now() - t < sec * 1000) {
    const s = await st(); if (s.step !== 'fight') return s.step;
    if (await p.locator('#menu[open]').count()) { await shot(`${n}-dim`); await p.locator('#menu .go').click(); }
    if (await p.locator('[data-ga-action="bench"]').count()) { if (!dark) { dark = true; await wait(400); await shot(`${n}-koptu`); } return 'dark'; }
    const v = await p.evaluate(() => { const h = __DUNYA__.hud(); return { lead: __DUNYA__.lead(), sign: h.sign, tails: h.focus, spin: h.spin, sun: h.sun }; });
    const press = (id) => p.locator(id).dispatchEvent('pointerdown');
    if (v.sign && v.sign.near && v.sign.hot) { await press('#s-spin'); await wait(90); await shot(`${n}-karsi`); }
    else if (v.tails >= 100 && s.li >= 2) { await press('#s-tails'); await wait(700); await shot(`${n}-anka`); }
    else if (!v.sign && v.sun <= 0 && s.li >= 1) { await press('#s-sun'); await wait(260); await shot(`${n}-gunes`); }
    else if (!v.sign && v.spin <= 0) { await press('#s-spin'); await wait(140); if (shots++ < 1) await shot(`${n}-don`); }
    else if (v.lead) { await p.touchscreen.tap(Math.max(5, Math.min(width - 230, v.lead[0])), Math.max(80, Math.min(height - 40, v.lead[1]))); await wait(260); }
    if (shots < 6 && Math.random() < 0.12) await shot(`${n}-dovus${shots++}`);
    await wait(120);
  } return 'time';
};
const steps = {
  async bas() { await shot('01-giris'); await tap('start'); await wait(1500); await shot('02-onsoz'); console.log('kare', await frames(2500), await hero()); for (let i = 0; i < 9; i++) { const l = await p.evaluate(() => __DUNYA__.lead()); if (l) await p.touchscreen.tap(...l); await wait(900); } await shot('03-isik-yok'); await tap('bench'); await wait(900); await shot('04-canta'); await until((s, e) => e.startsWith('shelf')); await shot('05-olcum'); },
  async bir() { await until((s, e) => e === 'switch'); await shot('06-salter'); await tap('switch'); await wait(350); await shot('07-isik-geldi'); console.log('dövüş1', await fight('08', 90), await hero()); await wait(900); await shot('09-son1'); },
  async iki() { await until((s) => s.li === 1 && s.step === 'intro'); await shot('10-oyku2'); await tap('start'); await wait(900); await shot('11-yol2'); await tap('lantern-0'); await wait(900); await shot('12-canta2'); await until((s) => s.step === 'road'); await wait(700); await shot('13-kule-yandi'); await tap('wave'); console.log('dövüş2', await fight('14', 60)); if ((await st()).step === 'fight') { await until((s, e) => s.step === 'fight' && e === 'advance'); console.log('dövüş2b', await fight('15', 120), await hero()); } await wait(500); await shot('16-son2'); },
  async uc() { await jump('L03'); await tap('start'); await tap('lantern-0'); await wait(700); await shot('20-canta3'); await until((s, e) => e === 'switch'); await shot('21-iki-bosluk'); await tap('switch'); await wait(600); await shot('22-yol3'); await tap('wave'); console.log('dövüş3', await fight('23', 70)); if ((await st()).step === 'fight') { await until((s, e) => s.step === 'fight' && e === 'advance'); console.log('dövüş3b', await fight('24', 140), await hero()); } console.log('kare', await frames(1500)); await shot('25-son3'); },
  async dort() { await jump('L04'); await tap('start'); await wait(900); await shot('30-yol4'); await tap('lantern-0'); await wait(700); await shot('31-canta4'); await until((s, e) => e === 'switch'); await shot('32-canta4b'); await until((s) => s.step === 'road'); await tap('lantern-1'); await until((s) => s.step === 'road'); await tap('wave'); console.log('dövüş4', await fight('33', 80)); if ((await st()).step === 'fight') { await until((s, e) => s.step === 'fight' && e === 'advance'); console.log('dövüş4b', await fight('34', 200), await hero()); } await wait(1500); await shot('35-safak'); },
  // İnceleme 2026-12-24: açık yolda akım çizilmez, tahmin, dış kısım, tam ölçüm devresi. Yanlış parçalar gerçek düğmelerle takılır.
  async acik() {
    const measure = async (i, sh) => { await tap(`item-${i}`); if (await p.locator('[data-ga-action="guess-il"]').count()) { if (sh) await shot(`${sh}-tahmin`); await tap('guess-il'); } const [k, m, c] = await p.evaluate((i) => { const it = __GA__.state().items[i], K = GAME_RULES.KINDS[it.k]; return [it.k, K.main, GAME_RULES.closes(it.k)]; }, i); await tap(`probe-${m[0]}`); await tap(`probe-${m[1]}`); if (sh) await shot(`${sh}-olcum`); await tap(c ? 'shelf-il' : 'shelf-ya'); if (sh) await shot(`${sh}-karar`); return c; };
    const flow = async (want, ad) => { const n = await p.locator('.flow').count(); console.log(ad, 'akan tane yolu', n); if (n !== want) { console.log('HATA', ad); process.exitCode = 1; } };
    await jump('L01'); await tap('start'); if (await p.locator('[data-ga-action="bench"]').count()) await tap('bench'); else await tap('lantern-0'); await measure(0); await measure(1); await tap('gap-0'); await tap('switch'); await flow(0, 'açık yol 1'); await shot('40-acik-yol');
    await jump('L02'); await tap('start'); await tap('lantern-0'); await wait(900); const k = await p.evaluate(() => __GA__.state().items.findIndex((x) => x.k === 'kablo')); await measure(k); await shot('41-dis-kisim'); await tap('probe-1'); await tap('probe-2'); await flow(0, 'yalıtkan ölçümü'); await shot('42-dis-olcum'); await tap('shelf-ya'); await shot('43-dis-karar');
    for (const [li, id] of [[2, 'L03'], [3, 'L04']]) {
      await jump(id); await tap('start'); await tap('lantern-0'); await wait(900); const il = [], ya = [], n = await p.evaluate(() => __GA__.state().items.length);
      for (let i = 0; i < n; i++) ((await measure(i, i === 0 ? `5${li}` : '')) ? il : ya).push(i);
      const need = await p.evaluate(() => __GA__.state().paths[0].need), g = (x) => `gap-${need.indexOf(x)}`, y2 = ya.length > 1 ? ya[1] : ya[0];
      await tap(`item-${ya[0]}`); await tap(g('il')); await tap(`item-${y2}`); await tap(g('ya')); await tap('switch'); await flow(0, `açık yol ${li + 1}`); await shot(`5${li}-acik`);
      await tap(g('il')); await tap(g('ya')); await tap(`item-${il[0]}`); await tap(g('il')); await tap(`item-${il[1]}`); await tap(g('ya')); await tap('switch'); await flow(1, `kaçak ${li + 1}`); await shot(`5${li}-kacak`);
    }
  },
};
// Bölüm kimliğiyle açılır: sıra değişse de aynı bölüm gelir.
const jump = (id) => p.evaluate((id) => { const s = __GA__.snapshot(), R = GAME_RULES, li = R.LEVELS.findIndex((l) => l.id.endsWith(id)); R.LEVELS.slice(0, li).forEach((x) => { s.completed[x.id] = { right: 1, total: 1 }; }); R.jumpTo(s, li); __GA__.restore(s); }, id);
try { for (const k of only ? only.split(',') : Object.keys(steps)) { console.log('>', k); await steps[k](); } } catch (e) { console.log('DURDU', e.message.slice(0, 1200), await st()); await shot('99-hata'); }
console.log('hatalar', errs, 'dış istek', ext); await b.close(); srv.close();
