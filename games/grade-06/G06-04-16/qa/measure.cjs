// Kare süresi: kaynak (ORIG adresi, hafif dokunma yolu) ile oyun aynı dört sahnede, aynı yöntemle (başsız, GPU).
// node qa/measure.cjs "q1;q2;..."   q = yaprak,döküntü,genişlik,msaa,ışın,gölge,yakınGölge ya da "profil" / "orig"
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require(path.join(__dirname, '../../../../node_modules/@playwright/test'));
const root = path.join(__dirname, '..', 'game');
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', bin: 'application/octet-stream', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const SCENES = [['home', 'squirrel', null], ['ground', 'squirrel', [2.6, 1.2, .08], [1, .3, 0]], ['bird', 'jay', [3, -6, 7], [-.3, 1, 0]], ['human', 'human', [3.6, -3.1, 0], [-.72, .6, 0]]];
const variants = (process.argv[2] || 'orig;profil').split(';');
(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  for (const v of variants) {
    const orig = v === 'orig';
    const c = await b.newContext({ viewport: { width: 1400, height: 876 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    const t0 = Date.now();
    await p.goto(orig ? (process.env.ORIG || 'http://127.0.0.1:8123/') : `http://127.0.0.1:${server.address().port}/index.html?mute${v === 'profil' ? '' : '&q=' + v}`);
    await p.waitForFunction((o) => (o ? window.squirrel && !document.getElementById('enter').disabled : document.documentElement.dataset.view), orig, { timeout: 90000 });
    const out = { v, load: Date.now() - t0, scenes: {} };
    if (orig) await p.evaluate(() => window.squirrel.enter());
    await p.waitForTimeout(2000);
    for (const [name, who, pos, f] of SCENES) {
      await p.evaluate(({ o, who }) => (o ? window.squirrel.become(who) : window.__WX__.engine.become(who)), { o: orig, who }); await p.waitForTimeout(800);
      await p.evaluate(({ o, pos, f }) => { if (o) { if (pos) window.squirrel.player.place(pos, f); } else window.__WX__.engine.place(pos, f); }, { o: orig, pos, f }); await p.waitForTimeout(2500);
      const r = await p.evaluate(async (o) => {
        const E = o ? window.squirrel : window.__WX__.engine;
        const raf = () => new Promise((r) => requestAnimationFrame(r)); const iv = []; let last = await raf();
        for (let i = 0; i < 140; i++) { const n = await raf(); iv.push(n - last); last = n; }
        if (o) window.__hold = true; else E.hold = true;
        const g = E.renderer.getContext(), px = new Uint8Array(4), cost = [];
        for (let i = 0; i < 130; i++) { await raf(); const a = performance.now(); E.tick(1 / 60); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); cost.push(performance.now() - a); }
        if (o) window.__hold = false; else E.hold = false;
        const q = (a, k) => { const s = a.slice(10).sort((x, y) => x - y); return +s[Math.floor(s.length * k)].toFixed(1); };
        const s = o ? E.stats() : E.info();
        return { raf: [q(iv, .5), q(iv, .95)], cost: [q(cost, .5), q(cost, .95)], worst: +Math.max(...cost.slice(10)).toFixed(1), over: cost.slice(10).filter((x) => x > 16.7).length, tris: s.tris, canvas: [E.renderer.domElement.width, E.renderer.domElement.height] };
      }, orig);
      out.scenes[name] = r;
      if (process.env.SHOTS && !orig) await p.addStyleTag({ content: '#panel,#do{display:none!important}' }); // yan yana kare: yalnız orman
      if (process.env.SHOTS) await p.screenshot({ path: path.join(__dirname, 'shots', `olcum-${variants.indexOf(v)}-${name}.png`) });
    }
    out.errs = errs; console.log(JSON.stringify(out)); await c.close();
  }
  await b.close(); server.close();
})();
