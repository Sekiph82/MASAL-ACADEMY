// «Bunu al» kanıtı (L1–L5): her seçilebilir şeye yaklaşılır; düğme çıktığı anda nesnenin ekran kutusu ölçülür ve kare alınır.
// Oyuncu yaklaşma noktasına konur (yürüyüş ayrıca smoke.cjs ile gerçek dokunmayla denenir). node qa/pick.cjs <klasör> [W H]
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require(path.join(__dirname, '../../../../node_modules/@playwright/test'));
const root = path.join(__dirname, '..', 'game'), out = process.argv[2], W = Number(process.argv[3] || 1400), H = Number(process.argv[4] || 876);
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', bin: 'application/octet-stream', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
(async () => {
  fs.mkdirSync(out, { recursive: true });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const rows = [], errors = [];
  try {
    const page = await (await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: 'tr-TR' })).newPage();
    page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1`);
    await page.waitForFunction(() => window.__WX__?.engine && window.__GA__, null, { timeout: 120000 });
    const shot = (name) => page.screenshot({ path: path.join(out, `${W}x${H}-${name}.jpg`), type: 'jpeg', quality: 80, timeout: 90000 });
    const seen = new Set();
    // oyunu kuralla ilerletip L1–L5'in her seçim ekranında her adayı dener
    for (let guard = 0; guard < 900; guard++) {
      const s = await page.evaluate(() => { const S = window.__GA__.state(), R = window.GAME_RULES; return { li: S.li, stage: S.stage, v: R.variant(S), step: S.step, sorted: S.sorted, good: R.goodAction(S) }; });
      if (s.li > 4) break;
      if (s.stage === 'intro') { if (!seen.has(`giris${s.li}`)) { seen.add(`giris${s.li}`); await page.waitForTimeout(400); await shot(`L${s.li + 1}-0-giris`); } }
      if (['find', 'tool', 'do', 'bin'].includes(s.stage)) {
        if (!seen.has(`basla${s.li}`)) { seen.add(`basla${s.li}`); await page.waitForTimeout(900); await shot(`L${s.li + 1}-1-basla`); }
        const list = await page.evaluate(() => window.__WX__.pickables().map((x) => ({ a: x.action, at: x.at })));
        for (const x of list) {
          const key = `${s.li}:${x.a}:${s.stage === 'find' ? s.v : ''}`;
          const thing = `${s.li}:${x.a}`;
          if (seen.has(thing)) continue;
          const r = await page.evaluate(async ({ x }) => {
            const X = window.__WX__, E = X.engine, who = E.who, at = x.at;
            const home = E.player.c.toArray(), f0 = E.player.f.toArray();
            const tries = who === 'squirrel' ? [[-.42, 0], [-.3, 0], [.42, 0], [-.6, 0], [0, -.4], [0, .4]] : who === 'jay' ? [[-2.2, 0], [-3, 0], [0, -2.6], [2.6, 0], [0, 2.6], [-1.8, -1.8], [-3.6, 0], [0, -3.6], [-2.6, -2.6], [3.6, 0], [0, 3.6]] : [[-1.2, 0], [0, -1.2], [1.2, 0], [0, 1.2], [-.9, -.9], [-1.7, 0], [.9, .9]];
            for (const [dx, dy] of tries) {
              const p = [at[0] + dx, at[1] + dy, who === 'jay' ? at[2] + 1.6 : who === 'human' ? 0 : at[2] + .06];
              const l = Math.hypot(dx, dy);
              if (!document.getElementById('fell').hidden) document.querySelector('#fell button').click();
              E.place(p, [-dx / l, -dy / l, 0], who === 'jay' ? -.45 : who === 'human' ? -.6 : -.3);
              // kuş havada tutulur (yerde durmaz): her karede yüksekliği korunur
              for (let i = 0; i < (who === 'jay' ? 8 : 50) && document.getElementById('fell').hidden; i++) { if (who === 'jay') { E.player.c.set(...p); E.player.v.set(0, 0, 0); E.player.grounded = false; } E.tick(who === 'jay' ? .016 : .05); }
              if (!document.getElementById('fell').hidden) { document.querySelector('#fell button').click(); continue; }
              if (who === 'squirrel' && !E.player.grounded) continue;
              if (X.near?.action === x.a) { const b = X.screenBox(X.near); return { ok: true, from: [dx, dy], w: b && b.w, box: b && [b.x0, b.y0, b.x1, b.y1].map(Math.round), button: document.querySelector('#do button')?.textContent, buttonBox: (({ x, y, width, height }) => [x, y, width, height].map(Math.round))(document.querySelector('#do button').getBoundingClientRect()), card: (({ right, bottom }) => [right, bottom].map(Math.round))(document.getElementById('card').getBoundingClientRect()) }; }
            }
            const sb = X.pickables().find((y) => y.action === x.a); return { ok: false, near: X.near?.action, item: sb?.item, c: E.player.c.toArray().map((v) => +v.toFixed(1)), box: sb && (() => { const b = X.screenBox(sb); return b && +b.w.toFixed(2); })() };
          }, { x });
          if (r.ok) { seen.add(thing); await shot(`L${s.li + 1}-2-${x.a}`); }
          rows.push({ li: s.li + 1, a: x.a, ...r, key });
        }
      }
      if (s.stage === 'right' && !seen.has(`sonuc${s.li}`)) { seen.add(`sonuc${s.li}`); await page.waitForTimeout(500); await shot(`L${s.li + 1}-3-sonuc`); }
      await page.evaluate((id) => { window.__GA__.step(id); window.__WX__.engine.tick(.05); }, s.good);
      await page.waitForTimeout(60);
    }
    // düşme: yuvadan uzak bir yerde yükten bırakılır
    for (const li of [0, 1, 4]) {
      await page.evaluate((li) => { window.__GA__.reset(1); for (let i = 0; i < 900 && window.__GA__.state().li < li; i++) window.__GA__.step(window.GAME_RULES.goodAction(window.__GA__.state())); window.__GA__.step('ready'); }, li);
      await page.waitForTimeout(800);
      const fell = await page.evaluate(async () => { const E = window.__WX__.engine; E.place([2.4, .45, 6.75], [0, 1, 0], -.5); E.player.grounded = false; E.player.v.set(0, .6, 0); for (let i = 0; i < 160 && document.getElementById('fell').hidden; i++) { E.hold = false; E.tick(.05); await new Promise((r) => setTimeout(r, 5)); } return !document.getElementById('fell').hidden; });
      await page.waitForTimeout(300);
      if (fell) await shot(`L${li + 1}-4-dusme`); else errors.push(`L${li + 1}: düşme ekranı çıkmadı`);
      if (fell) await page.locator('#fell button').tap();
    }
  } catch (e) { errors.push(String(e.stack || e).slice(0, 600)); }
  finally { await browser.close(); server.close(); }
  fs.writeFileSync(path.join(out, `pick-${W}x${H}.json`), JSON.stringify({ rows, errors }, null, 1));
  const got = new Set(rows.filter((r) => r.ok).map((r) => `${r.li}:${r.a}`)), all = new Set(rows.map((r) => `${r.li}:${r.a}`));
  console.log('seçilebilir', all.size, 'düğme çıkan', got.size, 'çıkmayan', [...all].filter((k) => !got.has(k)).join(' '));
  for (const r of rows.filter((r) => r.ok)) console.log(r.li, r.a, 'genişlik', (r.w * 100).toFixed(1) + '%', 'kutu', r.box.join(','), r.button);
  for (const r of rows.filter((r) => !r.ok).slice(0, 8)) console.log('YOK', JSON.stringify(r));
  console.log('hatalar', errors.slice(0, 8).join(' | '));
})();
