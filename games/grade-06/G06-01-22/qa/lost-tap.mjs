// Regresyon: parmakla sürükleyip bekletmeden bırakınca sonraki ilk dokunuş click üretmeli.
// (Tüketilmeyen sürüklemeyi Chrome "fırlatma" sayıp sonraki dokunuşu onu durdurmaya harcıyordu.)
// Kullanım (depo kökünden, sira.sh browser ile): node games/grade-06/G06-01-22/qa/lost-tap.mjs
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';

const game = join(import.meta.dirname, '..', 'game');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = normalize(join(game, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!p.startsWith(game) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--mute-audio'] });
const results = [];
for (const [w, h] of [[1400, 876], [1280, 560]]) {
  for (const kind of ['kart', 'atis', 'dugme', 'pano']) {
    let ok = 0;
    const tries = 4;
    for (let t = 0; t < tries; t++) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
      const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
      await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=11&mute&fast`);
      await page.waitForFunction(() => window.__GA__ && document.querySelector('[data-ga-action]'));
      const touch = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
      const centre = async (sel) => { const r = await page.locator(sel).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
      let from, to, next;
      if (kind === 'kart') {
        // oyuncu kartını atış çizgisine sürükle, hemen kanıt kartına dokun
        const id = await page.evaluate(() => {
          const R = window.GAME_RULES;
          for (let i = 0; i < 500 && R.step(window.__GA__.state()).k !== 'choose'; i++) { const good = R.goodActions(window.__GA__.state()); window.__GA__.step(window.__GA__.legalActions().find((a) => good.has(a.id)).id); }
          return [...R.goodActions(window.__GA__.state())][0];
        });
        await page.waitForTimeout(600);
        from = await centre(`[data-ga-action="${id}"]`); to = await centre('#drop'); next = '[data-ga-action="proof-rate"]';
      } else if (kind === 'dugme' || kind === 'pano') {
        // düğmeden ya da karttan başlayıp boş zemine kayan parmak
        await page.waitForTimeout(600);
        from = await centre(kind === 'dugme' ? '[data-ga-action="pull-2"]' : '#board .card');
        to = { x: from.x + 40, y: from.y + (kind === 'dugme' ? -140 : 120) }; next = '#mapOpen';
      } else {
        // topu çek-bırak, hemen kayıt düğmesine dokun
        await page.waitForTimeout(600);
        from = await page.evaluate(() => {
          const c = document.getElementById('court').getBoundingClientRect(), R = window.GAME_RULES, p = R.PLAYERS.diken;
          const world = document.getElementById('world'), W = world.clientWidth, H = world.clientHeight, floorAt = H - (H < 560 ? 84 : 100);
          const s = Math.min(W / 1180, floorAt / (R.COURT.floorY - 90));
          return { x: c.left + (W - 1280 * s) / 2 + p.x * s, y: c.top + floorAt - R.COURT.floorY * s + p.y * s };
        });
        to = { x: from.x - 70, y: from.y + 90 }; next = '#mapOpen';
      }
      await touch('touchStart', from);
      for (let i = 1; i <= 6; i++) await touch('touchMove', { x: from.x + (to.x - from.x) * i / 6, y: from.y + (to.y - from.y) * i / 6 });
      await touch('touchEnd');
      await page.waitForTimeout(150);
      const acted = await page.evaluate((k) => (k === 'kart' ? window.GAME_RULES.step(window.__GA__.state()).k === 'proof' : k === 'atis' ? window.__GA__.state().shotSeq === 1 : true), kind);
      await page.evaluate(() => { window.__clicks = 0; addEventListener('click', () => { window.__clicks += 1; }, true); });
      const p = await centre(next);
      await page.touchscreen.tap(p.x, p.y);
      await page.waitForTimeout(150);
      if (acted && (await page.evaluate(() => window.__clicks)) === 1) ok += 1;
      await ctx.close();
    }
    results.push({ viewport: `${w}x${h}`, surface: kind, ok, tries });
  }
}
await browser.close(); server.close();
console.log(JSON.stringify(results));
process.exit(results.some((r) => r.ok !== r.tries) ? 1 : 0);
