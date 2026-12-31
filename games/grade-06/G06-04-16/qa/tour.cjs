// Görsel tur (yalnız bakmak için; oynanış kanıtı smoke.cjs'tir): node qa/tour.cjs <klasör> <bölümler: 1,2,3> [W] [H] [kip: start,near,map,wrong,tell,fall]
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require(path.join(__dirname, '../../../../node_modules/@playwright/test'));
const root = path.join(__dirname, '..', 'game');
const [out, list, W = '1400', H = '876', kinds = 'start'] = process.argv.slice(2);
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', bin: 'application/octet-stream', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const errors = [];
  try {
    const page = await (await browser.newContext({ viewport: { width: +W, height: +H }, hasTouch: true, isMobile: true, locale: 'tr-TR' })).newPage();
    page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1`);
    await page.waitForFunction(() => window.__GA__ && document.documentElement.dataset.view, null, { timeout: 120000 });
    const shot = (name) => page.screenshot({ path: path.join(out, `${W}-${name}.jpg`), quality: 82, type: 'jpeg', timeout: 90000 });
    const step = (n = 1) => page.evaluate((n) => { for (let i = 0; i < n; i++) window.__GA__.step(window.GAME_RULES.goodAction(window.__GA__.state())); }, n);
    for (const n of list.split(',').map(Number)) {
      await page.evaluate((li) => { for (let i = 0; i < 300 && window.__GA__.state().li < li; i++) window.__GA__.step(window.GAME_RULES.goodAction(window.__GA__.state())); }, n - 1);
      if (kinds.includes('intro')) { await page.waitForTimeout(500); await shot(`L${n}-intro`); }
      await page.evaluate(() => { if (window.__GA__.state().stage === 'intro') window.__GA__.step('ready'); });
      await page.waitForTimeout(1300);
      if (kinds.includes('start')) await shot(`L${n}-start`);
      // hiçbir hedef ilk bakışta soru kartının altında kalmasın
      const under = await page.evaluate(() => { const X = window.__WX__, E = X.engine, card = document.getElementById('card').getBoundingClientRect(), tools = document.getElementById('tools').getBoundingClientRect();
        const right = E.camera.position.clone().set(1, 0, 0).applyQuaternion(E.camera.quaternion);
        return X.scene.cands.map((c) => { const bad = [-.16, 0, .16].some((d) => { const v = E.camera.position.clone().set(c.at[0] + right.x * d, c.at[1] + right.y * d, c.at[2] + .05).project(E.camera), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; return v.z < 1 && x > 0 && x < card.right && y > 0 && y < Math.max(card.bottom, tools.bottom); }); return bad ? c.id : null; }).filter(Boolean); });
      if (under.length) errors.push(`L${n} kart altında: ${under.join(' ')}`);
      if (kinds.includes('map')) { await page.locator('#map-btn').tap(); await page.waitForTimeout(700); await shot(`L${n}-map`); await page.locator('#map-btn').tap(); await page.waitForTimeout(300); }
      if (kinds.includes('near')) {
        await page.evaluate(() => { const X = window.__WX__, E = X.engine, c = X.scene.cands[0]; if (!c) return; const who = E.who, from = E.player.c.toArray(), d = [c.at[0] - from[0], c.at[1] - from[1]], l = Math.hypot(...d), h = [d[0] / l, d[1] / l];
          const back = who === 'human' ? 1.6 : who === 'jay' ? 1.9 : .55, z = who === 'human' ? 0 : who === 'jay' ? c.at[2] + 1.2 : c.at[2] + .03;
          E.place([c.at[0] - h[0] * back, c.at[1] - h[1] * back, z], [h[0], h[1], 0], who === 'human' ? -.45 : who === 'jay' ? -.45 : -.2); });
        await page.waitForTimeout(1300); await shot(`L${n}-near`);
      }
      if (kinds.includes('fall')) {
        await page.evaluate(() => { const E = window.__WX__.engine; E.place([3.6, -2.6, .1], [1, 0, 0], -.3); const p = E.player; p.c.set(3.6, -2.6, 9.5); p.grounded = false; p.high = 9.5; p.v.set(0, 0, 0); });
        const seen = await page.waitForSelector('#fell button', { state: 'visible', timeout: 15000 }).catch(() => null);
        if (!seen) errors.push('düşme ekranı çıkmadı ' + JSON.stringify(await page.evaluate(() => { const p = window.__WX__.engine.player; return { c: p.c.toArray(), g: p.grounded, high: p.high }; })));
        else { await shot(`L${n}-fall`); await seen.tap(); await page.waitForTimeout(1200); await shot(`L${n}-nest`); }
      }
      if (kinds.includes('wrong')) {
        const bad = await page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(), good = R.goodAction(S), a = R.actions(S).map((x) => x.id).filter((i) => i.startsWith('take-') && i !== good); if (a[0]) window.__GA__.step(a[0]); return a[0]; });
        if (bad) { await page.waitForTimeout(900); await shot(`L${n}-wrong`); await page.evaluate(() => window.__GA__.step('again')); await page.waitForTimeout(600); }
      }
      if (kinds.includes('tell')) {
        for (let i = 0; i < 20; i++) { const s = await page.evaluate(() => window.__GA__.state().stage); if (s === 'tell') { await page.waitForTimeout(900); await shot(`L${n}-tell`); break; } if (s === 'right') break; await step(1); await page.waitForTimeout(250); }
      }
    }
  } catch (e) { errors.push(String(e.message || e)); }
  finally { await browser.close(); server.close(); }
  console.log(JSON.stringify({ errors: errors.slice(0, 12) }));
})();
