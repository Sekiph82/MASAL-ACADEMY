// İz 2-6 kareleri ve ölçümleri. Kullanım: node qa/shoot-levels.cjs <klasör> <1400|1280> [2,3,…]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', 'game');
const OUT = process.argv[2] || path.join(__dirname, 'shots');
const [W, H] = process.argv[3] === '1280' ? [1280, 560] : [1400, 876];
const WANT = (process.argv[4] || '2,3,4,5,6').split(',').map(Number);
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true }); const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?mute&seed=1`);
  await pg.waitForSelector('#loading', { state: 'hidden' });
  const S = () => pg.evaluate(() => window.__GA__.state());
  const good = () => pg.evaluate(() => window.__GA__.step(window.GAME_RULES.goodAction(window.__GA__.state())));
  const until = async (pred) => { for (let i = 0; i < 900; i++) { const s = await S(); if (s.done || pred(s)) return; await good(); await pg.waitForTimeout(4); } };
  const click = async (id) => { await pg.click(`[data-ga-action="${id}"]`, { timeout: 5000 }); await pg.waitForTimeout(80); };
  const audit = async (n) => {
    const bad = await pg.evaluate(() => {
      const out = [], inside = (r) => r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
      const panel = document.getElementById('panel');
      if (panel.scrollHeight > panel.clientHeight + 1) out.push(`panel tasiyor ${panel.scrollHeight}>${panel.clientHeight}`);
      const btns = [...document.querySelectorAll('button:not([hidden])')].filter((e) => e.getBoundingClientRect().width);
      for (const e of btns) {
        const r = e.getBoundingClientRect();
        if (!inside(r)) out.push('disarida ' + (e.dataset.gaAction || e.id));
        if (r.height < 47.5 || r.width < 47.5) out.push('kucuk hedef ' + e.dataset.gaAction);
      }
      const boxes = [...document.querySelectorAll('#spots button:not(.lampspot), #spots .lampspot span')].map((e) => [e.textContent, e.getBoundingClientRect()]);
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const [a, p] = boxes[i], [c, q] = boxes[j];
        if (p.left < q.right - 4 && q.left < p.right - 4 && p.top < q.bottom - 4 && q.top < p.bottom - 4) out.push(`ust uste "${a}" "${c}"`);
      }
      for (const e of document.querySelectorAll('body *')) if ([...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && e.getBoundingClientRect().width && parseFloat(getComputedStyle(e).fontSize) < 17) out.push('kucuk yazi ' + e.textContent.slice(0, 30));
      for (const i of document.images) if (i.getBoundingClientRect().width && !i.naturalWidth) out.push('resim yok ' + i.src.split('/').pop());
      return out;
    });
    if (bad.length) console.log(W, n, bad.join(' | '));
  };
  const shot = async (n, wait = 300) => { await pg.waitForTimeout(wait); await audit(n); await pg.screenshot({ path: `${OUT}/${W}-${n}.png`, timeout: 90000 }); };
  for (const lv of WANT) {
    await until((s) => s.level === lv - 1 && (s.stage === 'aim' || s.stage === 'build'));
    await shot(`iz${lv}-a-bas`, 500);
    // Yanlış yol: bir adım eksik/yanlış kur, yak.
    await pg.evaluate(() => {
      const R = window.GAME_RULES, G = window.__GA__, k = R.round(G.state()).k;
      const step = (id) => G.step(id);
      if (R.BUILD.includes(k)) { step('turn1-l'); if (R.judge(G.state()).ok) step('turn1-l'); return; }
      if (k === 'sil') step(`wipe-${R.variant(G.state()).bad + 1}`);
      if (k === 'not') { let n = 0; while (G.state().lampA !== R.variant(G.state()).lamp && n++ < 60) step(R.goodAction(G.state())); }
      for (let i = 0; i < 10; i++) step('ray-l');
    });
    await click('light'); await shot(`iz${lv}-b-yanlis-kanit`, 2600);
    await until((s) => s.stage === 'explained'); await shot(`iz${lv}-c-kanit-tamam`, 500);
    await until((s) => s.stage === 'aim' || s.stage === 'build');
    await until((s) => s.stage === 'shown'); await shot(`iz${lv}-d-dogru`, 3400);
    await until((s) => s.round === 1 && (s.stage === 'aim' || s.stage === 'build')); await shot(`iz${lv}-e-yalniz`, 400);
  }
  console.log(W, 'kare', JSON.stringify(await pg.evaluate(() => window.__ID__.frames())));
  console.log(W, 'hatalar', errs.slice(0, 8));
  await b.close(); srv.close();
});
