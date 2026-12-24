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
  const pressed = () => page.locator('#mute').getAttribute('aria-pressed'), first = await pressed(); await page.locator('#mute').tap(); const second = await pressed(); await page.locator('#mute').tap(); ok(`${w}x${h} ses düğmesi iki dokunuşta kapanıp açılıyor`, first !== second && await pressed() === first);
  console.log(`${w}x${h} saniyede kare (yazılımla çizim, tablet ölçümü değildir):`, await page.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(), f = () => { n++; performance.now() - t0 < 3000 ? requestAnimationFrame(f) : r(Math.round(n / 3)); }; f(); })));
  await ctx.close();
}
await br.close(); srv.close(); console.log('sorun:', bad); process.exit(bad ? 1 : 0);
