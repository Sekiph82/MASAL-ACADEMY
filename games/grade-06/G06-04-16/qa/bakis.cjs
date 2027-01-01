// Yanındaki eşyanın yanında küçük bakış sürüklemeleri: düğme hiçbir zaman başka eşyaya geçmez (başsız, GPU).
// Çalıştırma: node qa/bakis.cjs <genişlik> <yükseklik>
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require(path.join(__dirname, '../../../../node_modules/@playwright/test'));
const root = path.join(__dirname, '..', 'game'), shots = process.env.OUT || path.join(__dirname, 'shots');
const W = Number(process.argv[2] || 1400), H = Number(process.argv[3] || 876);
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', bin: 'application/octet-stream', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });

(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const errors = [], rows = []; let bad = 0;
  try {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
    page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1`);
    await page.waitForFunction(() => window.__GA__ && window.__WX__?.engine, null, { timeout: 120000 });
    const wait = (ms) => page.waitForTimeout(ms);
    const go = async (li, stage, step) => { for (let i = 0; i < 400; i++) { const s = await page.evaluate(() => { const s = window.__GA__.state(); return { li: s.li, stage: s.stage, step: s.step }; }); if (s.li === li && s.stage === stage && (step === undefined || s.step === step)) { await wait(1200); return; } await page.evaluate(() => window.__GA__.step(window.GAME_RULES.goodAction(window.__GA__.state()))); await wait(40); } throw new Error('duruma varılamadı ' + li + stage); };
    const near = () => page.evaluate(() => { const X = window.__WX__; return { a: X.near?.action || null, text: document.querySelector('#do button')?.textContent || '', mark: !document.getElementById('pick').hidden }; });
    const drag = async (dx, dy) => { const x = Math.round(W * .7), y = Math.round(H * .45); const p = (k) => [{ x: x + dx * k, y: y + dy * k, id: 2 }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: p(0) }); for (const k of [.5, 1]) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: p(k) }); await wait(60); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(1100); };
    for (const [li, stage, step] of [[0, 'find'], [3, 'tool'], [3, 'do'], [4, 'find', 0]]) {
      await page.evaluate(() => { window.__GA__.reset(1); window.__from = null; }); await wait(500); await go(li, stage, step);
      const list = await page.evaluate(() => window.__WX__.pickables().map((x) => ({ a: x.action, at: x.at })));
      for (const item of list) {
        const put = () => page.evaluate((at) => {
          const E = window.__WX__.engine, human = E.who === 'human', c = window.__from ||= E.player.c.clone(); // başlangıç yerinden yaklaşılır
          const ux = human ? at[0] - c.x : at[0], uy = human ? at[1] - c.y : at[1], l = Math.hypot(ux, uy) || 1, d = human ? 1.1 : .2;
          E.place([at[0] - ux / l * d, at[1] - uy / l * d, human ? 0 : at[2]], [ux / l, uy / l, 0], human ? -.5 : -.45);
        }, item.at);
        await put(); await wait(2200);
        const first = await near(), seen = [first.a];
        if (first.a && first.a !== item.a) { bad++; }
        for (const [dx, dy] of [[45, 0], [-45, 0], [0, 40], [0, -40]]) { await put(); await wait(1800); await drag(dx, dy); const n = await near(); seen.push(n.a); if (n.a && n.a !== item.a) bad++; if (n.a && !n.mark) errors.push('işaret yok ' + item.a); }
        rows.push({ level: li + 1, item: item.a, button: first.text, mark: first.mark, seen });
        console.log(JSON.stringify(rows.at(-1)));
        if (item === list[0]) await page.screenshot({ path: path.join(shots, `${W}x${H}-bakis-L${li + 1}-${stage}.jpg`), type: 'jpeg', quality: 78, timeout: 90000 });
      }
    }
  } finally { await browser.close(); server.close(); }
  console.log('items', rows.length, 'wrong item offered', bad, 'no button at all', rows.filter((r) => r.seen.every((a) => !a)).map((r) => r.item).join(), 'errors', JSON.stringify(errors.slice(0, 6)));
})();
