// Gerçek sürükleme denetimi: mercek ize, kart sahneye sürüklenir; kart tezgâha bırakılınca gönderilmez.
// Kullanım: node qa/drag.mjs
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
const root = fileURLToPath(new URL('../game/', import.meta.url)), mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]), b = await readFile(join(root, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': mime[extname(p)] || 'text/html' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
await new Promise((ok) => srv.on('listening', ok)); const br = await chromium.launch(); let bad = 0;
const ok = (n, v) => { console.log(v ? 'TAMAM' : 'HATA', n); if (!v) bad++; };
for (const [w, h] of [[1400, 876], [1280, 560]]) {
  const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
  page.on('pageerror', (e) => { console.log(e.message); bad++; });
  await page.goto(`http://127.0.0.1:${srv.address().port}/?seed=1&mute`); await page.waitForFunction(() => window.__GA__);
  const S = () => page.evaluate(() => window.__GA__.snapshot()), tap = (id) => page.locator(`[data-ga-action="${id}"]`).click({ force: true });
  const go = async (stop) => { for (let i = 0; i < 80; i++) { const s = await S(); if (stop(s)) return; await tap(await page.evaluate(() => window.GAME_RULES.expected(window.__GA__.snapshot()))); await page.waitForTimeout(60); } throw new Error('ulaşılamadı'); };
  const drag = async (a, b) => { const p = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await p('touchStart', ...a); for (let i = 1; i <= 12; i++) { await p('touchMove', a[0] + (b[0] - a[0]) * i / 12, a[1] + (b[1] - a[1]) * i / 12); await page.waitForTimeout(16); } await p('touchEnd'); await page.waitForTimeout(250); };
  const mid = async (sel) => { const r = await page.locator(sel).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  await go((s) => s.step === 'look'); await page.waitForTimeout(1400);
  await drag(await mid('#lens'), await mid('[data-ga-action="spot-0"]')); ok(`${w}x${h} mercek ize sürüklendi`, (await S()).found.includes(0));
  await go((s) => s.li === 1 && s.step === 'card'); await page.waitForTimeout(500);
  const good = await page.evaluate(() => window.GAME_RULES.cards(window.__GA__.snapshot()).findIndex((c) => c.ok)), from = await mid(`[data-card="${good}"]`);
  await drag(from, [from[0] + 60, from[1]]); ok(`${w}x${h} tezgâha bırakılan kart gönderilmedi`, (await S()).step === 'card');
  await drag(await mid(`[data-card="${good}"]`), await mid('#pic').then(() => [w * .7, h * .3])); ok(`${w}x${h} kart sahneye sürüklendi`, (await S()).step === 'live');
  console.log(`${w}x${h} saniyede kare (yazılımla çizim, tablet ölçümü değildir):`, await page.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(), f = () => { n++; performance.now() - t0 < 3000 ? requestAnimationFrame(f) : r(Math.round(n / 3)); }; f(); })));
  await ctx.close();
  // Ses: gerçek dokunuşla başlar, kapalıyken başlamaz.
  const c2 = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true }), q = await c2.newPage();
  await q.addInitScript(() => { window.__n = 0; const o = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...x) { window.__n++; return o.apply(this, x); }; });
  await q.goto(`http://127.0.0.1:${srv.address().port}/?seed=1`); await q.waitForFunction(() => window.__GA__); const n = () => q.evaluate(() => window.__n);
  await q.locator('[data-ga-action="place-0"]').tap(); await q.waitForTimeout(900); await q.locator('[data-ga-action="hear"]').tap({ force: true }); if (process.argv[2]) { await q.waitForTimeout(450); await q.screenshot({ path: `${process.argv[2]}/gecis-${w}.png` }); } await q.waitForTimeout(900);
  // Ses düğmesi sürüklemesiz temiz sayfada denenir: yapay sürüklemeden sonraki ilk dokunuşta Chromium click üretmeyebiliyor (oyunsuz boş sayfada da oldu; gerçek tablette denenmedi).
  const pressed = () => q.locator('#mute').getAttribute('aria-pressed'); let seen = 0, last = await pressed();
  for (let i = 0; i < 12; i++) { await q.locator('#mute').tap(); await q.waitForTimeout(120); const v = await pressed(); if (v !== last) seen++; last = v; } ok(`${w}x${h} ses düğmesi 12 dokunuşun hepsini aldı (${seen})`, seen === 12);
  const on = await n(); await q.locator('#mute').tap(); await q.waitForTimeout(200); const off = await n(); await q.locator('[data-ga-action="spot-0"]').tap({ force: true }); await q.waitForTimeout(600); ok(`${w}x${h} ses açıkken çalıyor (${on}), kapalıyken susuyor`, on > 0 && await n() === off); await c2.close();
}
await br.close(); srv.close(); console.log('sorun:', bad); process.exit(bad ? 1 : 0);
