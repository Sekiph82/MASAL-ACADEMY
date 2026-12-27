// Tarayıcı denetimi: L5 ve L6'nın her geçidinde nesnenin köşeleri ekrana yansıtılır; başlığın, düğmelerin, sonuç panelinin
// ya da istenen resim kartının altında kalan veya ekrandan taşan parça varsa başarısız olur.
// Kullanım (her zaman sira.sh browser ile): node qa/cover.cjs <3d|2d> <W> <H> [kare-klasörü]
const path = require('path'), http = require('http'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../node_modules/playwright-core'));
const ROOT = path.resolve(__dirname, '../game');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const serve = () => new Promise((ok) => { const s = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', () => ok(s)); });
const [view, W, H] = [process.argv[2], +process.argv[3], +process.argv[4]], shots = process.argv[5];
(async () => {
  const srv = await serve(), br = await chromium.launch({ headless: true, channel: 'chromium', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const ctx = await br.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { Object.defineProperty(window, 'speechSynthesis', { value: { speak() {}, cancel() {}, getVoices: () => [] } }); });
  const page = await ctx.newPage(), errs = [], bad = [];
  page.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 500)));
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?view=${view}&seed=23`);
  await page.waitForFunction((v) => (v === '3d' ? window.__RENK__ : window.__GA__), view, { timeout: 200000 });
  let checked = 0, smallest = 1e9;
  for (const li of [4, 5]) {
    const n = await page.evaluate((li) => { const R = window.GAME_RULES, s = window.__GA__.snapshot(); s.unlocked = 5; R.jumpTo(s, li); window.__QA__ = s; return s.tasks.length; }, li);
    for (let gate = 0; gate < n; gate++) for (const step of ['gate', 'wrong', 'right']) {
      const info = await page.evaluate(([gate, step]) => {
        const R = window.GAME_RULES, s = JSON.parse(JSON.stringify(window.__QA__));
        let g = 0; while (!(s.step === 'gate' && s.ti === gate) && g++ < 400) R.apply(s, { id: R.expected(s) });
        const k = s.tasks[s.ti]; g = 0;
        if (step === 'right') while (s.step === 'gate' && g++ < 20) R.apply(s, { id: R.expected(s) });
        if (step === 'wrong') { // Kurala uygun rastgele seçimlerle yanlış bir yanıt kurulur.
          const gateState = JSON.stringify(s); let found = null;
          for (let t = 0; t < 200 && !found; t++) {
            const c = JSON.parse(gateState);
            for (let j = 0; j < 8; j++) { const a = R.actions(c).map((x) => x.id).filter((id) => /^(lamp|g\d|c\d)-/.test(id)); if (a.length) R.apply(c, { id: a[(t * 7 + j * 13) % a.length] }); if (R.actions(c).some((x) => x.id === 'submit') && j >= t % 4) break; }
            if (!R.actions(c).some((x) => x.id === 'submit')) continue;
            R.apply(c, { id: 'submit' }); if (c.step === 'missed') found = c;
          }
          if (!found) return { none: R.actions(s) }; Object.assign(s, found);
        }
        window.__GA__.restore(s); return { kind: k.kind, mode: k.mode, at: s.step };
      }, [gate, step]);
      if (!info) continue;
      await page.waitForTimeout(view === '3d' ? 450 : 150);
      const found = await page.evaluate(([view, info]) => {
        const box = (r) => [r.left, r.top, r.right, r.bottom], seen = (e) => e && !e.hidden && e.getClientRects().length;
        const goal = document.getElementById('goal'), cover = [['goal', box(goal.getBoundingClientRect())]];
        for (const e of document.querySelectorAll('#dock > *, #dock .row > *')) if (seen(e) && !e.classList.contains('row')) cover.push(['dock', box(e.getBoundingClientRect())]);
        const panel = document.getElementById('panel'); if (seen(panel)) cover.push(['panel', box(panel.getBoundingClientRect())]);
        for (const e of document.querySelectorAll('#wish figure')) if (seen(e)) cover.push(['wish', box(e.getBoundingClientRect())]);
        let objs;
        if (view === '3d') objs = Object.entries(window.__RENK__.world.rects()).filter(([id]) => id.startsWith('obj-')).map(([id, o]) => [id, [o.x - o.w / 2, o.y - o.h / 2, o.x + o.w / 2, o.y + o.h / 2]]);
        else objs = [...document.querySelectorAll('#plain [data-pane], #plain [data-cell], #plain [data-cover], #plain [data-heat]')].map((e) => [e.getAttributeNames().find((a) => a.startsWith('data-')) + '-' + e.getAttributeNames().filter((a) => a.startsWith('data-')).map((a) => e.getAttribute(a)).join(), box(e.getBoundingClientRect())]);
        const bad = [];
        // Çerçevenin içindeki taşlar da denetlenir: her taş kendi kanadının içinde (düz görünümde kenar çizgisinin de içinde) kalır.
        const by = Object.fromEntries(objs), inner = view === '3d' ? -1 : 6, cells = objs.filter(([id]) => /^(obj-cells-|data-cell-)/.test(id));
        for (const [id, a] of cells) { const f = by[view === '3d' ? 'obj-' + id.split('-')[2] : 'data-pane-' + id.split('-')[2]]; if (!f || a[0] < f[0] + inner || a[1] < f[1] + inner || a[2] > f[2] - inner || a[3] > f[3] - inner) bad.push(`${id} outside its frame ${a.map(Math.round)} / ${f && f.map(Math.round)}`); }
        if (info === 'window' && cells.length < (view === '3d' ? 1 : 25)) bad.push('no cells');
        if (view === '3d') { const h = window.__RENK__.world.hero(); for (const [id, a] of objs) { const x = Math.min(a[2], h[2]) - Math.max(a[0], h[0]), y = Math.min(a[3], h[3]) - Math.max(a[1], h[1]); if (x > 6 && y > 6) bad.push(`${id} under Pırıl ${Math.round(x)}x${Math.round(y)}`); } }
        for (const [id, a] of objs) {
          if (a[0] < -1 || a[1] < -1 || a[2] > innerWidth + 1 || a[3] > innerHeight + 1) bad.push(`${id} off screen ${a.map(Math.round)}`);
          for (const [name, b] of cover) { const x = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), y = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (x > 2 && y > 2) bad.push(`${id} under ${name} ${Math.round(x)}x${Math.round(y)}`); }
        }
        const panes = objs.filter(([id]) => /^obj-\d|^data-pane|^data-cover/.test(id)).map(([, a]) => a[3] - a[1]);
        return { bad, n: objs.length, size: panes.length ? Math.min(...panes) : 1e9, wish: document.querySelector('#wish svg')?.getBoundingClientRect().width || 0 };
      }, [view, info.kind]);
      checked++; smallest = Math.min(smallest, found.size);
      if (!found.n) bad.push(`L${li + 1} g${gate} ${step}: no object`);
      for (const b of found.bad) bad.push(`L${li + 1} g${gate} ${info.mode} ${step}: ${b}`);
      if (shots && (gate === 0 || gate % 3 === 1)) await page.screenshot({ path: `${shots}/${view}-${W}x${H}-L${li + 1}-g${gate}-${step}.png` });
    }
  }
  console.log(JSON.stringify({ view, size: `${W}x${H}`, checked, smallestObjectPx: Math.round(smallest), failed: bad.length, first: bad.slice(0, 8), errs: errs.slice(0, 3) }));
  await br.close(); srv.close(); process.exit(bad.length || errs.length ? 1 : 0);
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
