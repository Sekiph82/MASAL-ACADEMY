const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = require('path').join(__dirname, '..', 'game');
const OUT = process.argv[2] || require('path').join(__dirname, 'shots');
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); });
srv.listen(0, async () => {
  const b = await chromium.launch();
  for (const [w, h] of (process.argv[3] === '1280' ? [[1280, 560]] : process.argv[3] === '1400' ? [[1400, 876]] : [[1400, 876], [1280, 560]])) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true });
    const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    pg.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url().split('/').pop()));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?mute&seed=1`);
    await pg.waitForTimeout(1200);
    const S = () => pg.evaluate(() => window.__GA__.state());
    const click = async (id) => { await pg.click(`[data-ga-action="${id}"]`); await pg.waitForTimeout(80); };
    const audit = async (n) => {
      const bad = await pg.evaluate(() => {
        const out = [];
        const panel = document.getElementById('panel'), pr = panel.getBoundingClientRect();
        if (panel.scrollHeight > panel.clientHeight + 1) out.push(`panel tasiyor ${panel.scrollHeight}>${panel.clientHeight}`);
        for (const e of document.querySelectorAll('button:not([hidden]), #say, #feedback, #goal')) {
          const r = e.getBoundingClientRect(); if (!r.width) continue;
          if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || (panel.contains(e) && r.bottom > pr.bottom - 1)) out.push('disarida ' + (e.dataset.gaAction || e.id) + ' ' + Math.round(r.bottom));
          if (e.scrollHeight > e.clientHeight + 2 && e.tagName === 'BUTTON' && !e.classList.contains('lampspot')) out.push('metin tasti ' + e.textContent);
        }
        for (const e of document.querySelectorAll('body *')) if (e.childNodes.length && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 17 && e.getBoundingClientRect().width) out.push('kucuk yazi ' + e.textContent.slice(0, 30));
        for (const i of document.images) if (i.getBoundingClientRect().width && !i.naturalWidth) out.push('resim yok ' + i.src.split('/').pop());
        return out;
      });
      if (bad.length) console.log(w, n, bad.join(' | '));
    };
    const shot = async (n, wait = 300) => { await pg.waitForTimeout(wait); await audit(n); await pg.screenshot({ path: `${OUT}/${w}-${n}.png`, timeout: 90000 }); };
    const solveUntil = async (pred) => { for (let i = 0; i < 300; i++) { const s = await S(); if (s.done || pred(s)) return; await pg.evaluate(() => window.__GA__.step(window.GAME_RULES.goodAction(window.__GA__.state()))); await pg.waitForTimeout(15); } };
    const dragTo = async (angle, len = 2) => {
      const [a, z] = await pg.evaluate(([angle, len]) => { const s = window.__GA__.state(), H = window.GAME_RULES.scene(s).hit, v = window.ISIK_OPTICS.vec(angle); return [window.__ID__.point(H.x, H.y), window.__ID__.point(H.x + v.x * len, H.y + v.y * len)]; }, [angle, len]);
      await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(z.x, z.y, { steps: 6 }); await pg.mouse.up(); await pg.waitForTimeout(150);
    };
    await shot('00-acilis');
    await click('light'); await shot('01-ornek-yaniyor', 1800);
    await click('record'); await click('turn1-l'); await click('record'); await click('turn1-l'); await click('turn1-l'); if (await pg.$('[data-ga-action="record"]')) await click('record'); await shot('02-ornek-defter', 1600);
    await solveUntil((s) => s.round === 1);
    await shot('03-tahmin-bos');
    let v = await pg.evaluate(() => window.GAME_RULES.variant(window.__GA__.state()));
    await dragTo(v.normal + (((v.out - v.normal + 360) % 360) < 180 ? 1 : -1) * (90 - v.i));
    await shot('04-tahmin-cizgi');
    await click('light'); await shot('05-tahmin-yanlis', 2400);
    let s = await S(); await click('why-' + s.last.why); await shot('06-neden', 300);
    await click('next'); await shot('07-yeni-duzen-yardimli');
    await solveUntil((x) => x.stage === 'shown'); await shot('08-tahmin-dogru', 2400);
    await solveUntil((x) => x.round === 2);
    v = await pg.evaluate(() => window.GAME_RULES.variant(window.__GA__.state()));
    await dragTo(v.normal); await dragTo(v.out);
    s = await S(); console.log(w, 'surukleme normal', s.normal, v.normal, 'isin', s.ray, v.out);
    await shot('09-normal-ve-isin');
    await click('light'); await shot('10-normal-sonuc', 2400);
    await solveUntil((x) => x.round === 3);
    await shot('11-kur');
    { const m = await pg.evaluate(() => { const t = window.GAME_RULES.scene(window.__GA__.state()).tiles[0]; return window.__ID__.point(t.x, t.y); }); await pg.mouse.click(m.x, m.y); await pg.waitForTimeout(100); }
    await click('hint'); await shot('12-kur-ipucu');
    await click('light'); await shot('13-kur-yanlis', 3200);
    s = await S(); await click('why-' + s.last.why); await click('next');
    await solveUntil((x) => x.stage === 'shown'); await shot('14-kur-dogru', 3600);
    await solveUntil(() => false); await shot('15-bitti', 3600);
    console.log(w, 'kare', JSON.stringify(await pg.evaluate(() => window.__ID__.frames())));
    console.log(w, 'hatalar', errs.slice(0, 12));
    await ctx.close();
  }
  await b.close(); srv.close();
});
