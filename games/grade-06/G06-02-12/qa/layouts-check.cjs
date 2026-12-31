// Bütün izlerin bütün düzenleri: etiket etiketi ve nesneyi örtmüyor mu? Kullanım: node qa/layouts-check.cjs <1400|1280> [ilk] [son]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', 'game');
const [W, H] = process.argv[2] === '1280' ? [1280, 560] : [1400, 876];
const FROM = Number(process.argv[3] || 1), TO = Number(process.argv[4] || 20);
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); });
srv.listen(0, async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true }); const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?mute&seed=1`);
  await pg.waitForSelector('#loading', { state: 'hidden' });
  let checked = 0; const found = [];
  for (let level = FROM; level <= TO; level++) {
    const count = await pg.evaluate((n) => { const R = window.GAME_RULES, k = R.ORDER[n - 2]; return n === 1 ? Math.max(R.VARIANTS.tahmin.length, R.VARIANTS.normal.length, R.VARIANTS.kur.length) * 3 : window.ISIK_CASES.CASES[k].variants.length; }, level);
    for (let i = 0; i < count; i++) {
      for (const lit of [false, true]) {
        const res = await pg.evaluate(async ({ level, i, lit }) => {
          const R = window.GAME_RULES, K = window.__GA__, S = K.state();
          // state() kopya döndürür: düzen kayıttan yüklenerek kurulur.
          const snap = K.snapshot(), T = snap.state || snap.S || snap;
          R.jumpTo(T, level - 1);
          if (level === 1) {
            const kind = 1 + (i % 3), k = R.PLAN[0][kind].k; T.round = kind; T.vi = Math.floor(i / 3); T.order[k] = window.GAME_RULES.VARIANTS[k].map((_, n) => n);
            T.stage = k === 'kur' ? 'build' : 'aim'; T.ray = null; T.normal = null; if (k === 'kur') T.mirrors = R.variant(T).start.slice(); T.tool = k === 'normal' ? 'normal' : 'ray';
          } else { const cs = R.caseOf(T); T.cv = i; T.c = JSON.parse(JSON.stringify(cs.init(cs.variants[i]))); T.stage = 'case'; T.hint = 0; }
          if (lit) for (let n = 0; n < 200 && !['shown'].includes(T.stage); n++) { const id = R.goodAction(T); if (!id) break; R.apply(T, { id }); }
          K.restore(snap); window.__ID__.render();
          await new Promise((r) => setTimeout(r, 30)); if (lit) window.__ID__.finish();
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const { labels, things } = window.__ID__.boxes(), out = [];
          const cut = (a, c) => Math.max(0, Math.min(a.x + a.w / 2, c.x + c.w / 2) - Math.max(a.x - a.w / 2, c.x - c.w / 2)) * Math.max(0, Math.min(a.y + a.h / 2, c.y + c.h / 2) - Math.max(a.y - a.h / 2, c.y - c.h / 2));
          labels.forEach((a, n) => { for (const c of labels.slice(n + 1)) if (cut(a, c) > 20) out.push(`etiket-etiket "${a.text}" "${c.text}"`); if (things.reduce((m, c) => m + cut(a, c), 0) > a.w * a.h * 0.15) out.push(`etiket-nesne "${a.text}"`); });
          return { out, stage: K.state().stage };
        }, { level, i, lit });
        checked += 1;
        if (lit && res.stage !== 'shown') found.push(`iz${level} d${i} yanmadi ${res.stage}`);
        for (const o of res.out) found.push(`iz${level} d${i}${lit ? ' yanik' : ''} ${o}`);
        if (i % 5 === 4 && lit) process.stdout.write('.');
      }
    }
  }
  console.log(W, `iz ${FROM}-${TO}: ${checked} kare denetlendi, sorun ${found.length}`);
  for (const f of found.slice(0, 40)) console.log(' ', f);
  console.log(W, 'hatalar', errs.slice(0, 5));
  await b.close(); srv.close();
});
