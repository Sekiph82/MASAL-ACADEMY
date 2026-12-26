// Sürükle-bırakın hemen ardından gelen dokunuş kaybolmasın: gerçek dokunuş olaylarıyla, 16–300 ms arayla.
//   node games/grade-06/G06-07-12/qa/tap-race.mjs [1400x876] [tekrar]
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import('@playwright/test');
const game = fileURLToPath(new URL('../game', import.meta.url));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer((q, r) => {
  const p = normalize(join(game, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!p.startsWith(game + sep) || !existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); r.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/index.html`;
const [w, h] = (process.argv[2] || '1400x876').split('x').map(Number), N = Number(process.argv[3]) || 120;
const browser = await chromium.launch({ args: ['--mute-audio'] });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(e.message));
const cdp = await ctx.newCDPSession(page);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
await page.goto(url + '?seed=1&mute'); await page.waitForFunction(() => document.documentElement.dataset.ready);
const DELAYS = [16, 40, 80, 120, 200, 300], TARGETS = ['play', 'hint', 'reset'];
let ignored = 0, twice = 0, noDrag = 0;
const t0 = Date.now(); let i = 0;
for (; i < N && Date.now() - t0 < 270000; i++) {
  // hata yakalanmış temiz durum
  await page.evaluate(() => { const G = window.__GA__; G.reset(1); G.step('play'); G.step('seen'); });
  await page.waitForSelector('[data-ga-action="add-jump"]');
  const block = await page.locator('[data-ga-action="add-jump"]').boundingBox();
  const hat = await page.locator('[data-ga-action="sel-hat_tap"]').boundingBox();
  const target = TARGETS[i % 3], delay = DELAYS[Math.floor(i / 3) % DELAYS.length], steps = [14, 3, 30, 6][Math.floor(i / 18) % 4];
  const a = { x: block.x + 30, y: block.y + 20 }, z = { x: hat.x + 56, y: hat.y + 60 };
  await touch('touchStart', a.x, a.y); for (let k = 1; k <= steps; k++) { await touch('touchMove', a.x + (z.x - a.x) * k / steps, a.y + (z.y - a.y) * k / steps); await page.waitForTimeout(16); } await touch('touchEnd');
  const box = await page.locator('#' + target).boundingBox();
  await page.waitForTimeout(delay);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(350);
  const s = await page.evaluate(() => { const s = window.__GA__.state(); return { run: s.run, hint: s.hint, n: s.prog.hat_tap.length }; });
  // reset programı boşaltır; ötekilerde sürüklenen blok yerinde durmalı
  if (target === 'play' && !s.run) ignored++;
  if (target === 'hint' && s.hint === 0) ignored++;
  if (target === 'hint' && s.hint > 1) twice++;
  if (target === 'reset' && s.n !== 0) ignored++;
  if (target !== 'reset' && s.n !== 1) noDrag++;
}
console.log(`${w}x${h}: ${i} deneme, yutulan dokunuş ${ignored}, iki kez sayılan ${twice}, sürüklemesi olmayan ${noDrag}, sayfa hatası ${errors.length}`);
await browser.close(); server.close();
process.exit(ignored || twice || errors.length ? 1 : 0);
