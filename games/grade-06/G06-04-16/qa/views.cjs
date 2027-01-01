// L1–L5'in bütün bekleme ve cevap ekranlarında kameranın bir şeyin içinde olmadığını çok tohumla sınar;
// "bildir" anında sorun yerinin ekranda bütün ve büyük durduğunu ölçer. Oyuncu eylemin yanına konur (yürüyüş smoke.cjs'de).
// node qa/views.cjs [genişlik yükseklik tohumSayısı]   OUT=<klasör>: her türden bir kare kaydeder
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require(path.join(__dirname, '../../../../node_modules/@playwright/test'));
const root = path.join(__dirname, '..', 'game');
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', bin: 'application/octet-stream', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const W = Number(process.argv[2] || 1400), H = Number(process.argv[3] || 876), SEEDS = Number(process.argv[4] || 12), OUT = process.env.OUT;
(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?mute`);
  await page.waitForFunction(() => window.__GA__ && window.__WX__?.engine, null, { timeout: 120000 });
  const bad = [], seen = {}, shots = new Set(); let checked = 0, reports = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    await page.evaluate((s) => { window.__GA__.reset(s); window.__rnd = s * 7919; }, seed);
    console.error('tohum', seed, new Date().toISOString().slice(11, 19), checked, bad.length);
    for (let n = 0; n < 260; n++) {
      const r = await page.evaluate(() => {
        const X = window.__WX__, E = X.engine, A = window.__GA__, R = window.GAME_RULES;
        // ara kareler çizilmez (yalnız kamera hesabı); son kare çizilir
        const tick = (k) => { const draw = E.renderer.render; E.renderer.render = () => {}; for (let i = 0; i < k - 1; i++) E.tick(.05); E.renderer.render = draw; E.tick(.05); };
        const st = () => A.state();
        let S = st(); const level = S.li + 1; if (level > 5) return { end: true };
        // ipucunun hedefi sahnede seçilebilir olarak var mı
        if (S.stage === 'find') { const want = `take-${R.target(S)}`; window.__finds = (window.__finds || 0) + 1; if (!X.pickables().some((p) => p.action === want)) (window.__missing ||= []).push(`${level}.${R.variant(S)}.${S.step}.${want}`); }
        const acts = A.legalActions().map((a) => a.id).filter((a) => !['listen', 'slow', 'help', 'nosound', 'undo'].includes(a));
        if (!acts.length) return { end: true };
        window.__rnd = (window.__rnd * 48271) % 2147483647;
        let act = acts[window.__rnd % acts.length];
        // dört seferde üç doğru yol seçilir (yoksa rastgele oynayış L5'e hiç varmaz); yanlış ekranlar da görülür
        if (window.__rnd % 4) { const H = window.__probe || (window.__probe = window.GAKernel(R)), snap = JSON.stringify(A.snapshot()); for (let k = 0; k < acts.length; k++) { const a = acts[(window.__rnd + k) % acts.length]; H.api.restore(JSON.parse(snap)); const before = H.api.state(); H.api.step(a); const t = H.api.state(); if (t.stage !== 'wrong' && !/^(undo)$/.test(a) && !(a.startsWith('word-') && !H.S.said.every((i, j) => R.step(H.S) && R.level(H.S).task ? R.step(H.S).answer[j] === i : R.FIX[R.variant(H.S)]?.answer[j] === i))) { act = a; break; } } }
        let report = null;
        const x = X.pickables().find((y) => y.action === act);
        if (x) {
          // eylemin yanına konur
          const at = x.at;
          if (E.who === 'jay') { const from = [1.6, 2.2], dx = at[0] - from[0], dy = at[1] - from[1], l = Math.hypot(dx, dy) || 1; E.place([at[0] - dx / l * 2.6, at[1] - dy / l * 2.6, at[2] + 1.6], [dx / l, dy / l, 0], -.3); }
          else if (E.who === 'squirrel') { const f = E.player.f.toArray(); E.place([at[0] - f[0] * .12, at[1] - f[1] * .12, at[2] + .03], f, -.28); }
          else { const c = E.player.c, dx = at[0] - c.x, dy = at[1] - c.y, l = Math.hypot(dx, dy) || 1; E.place([at[0] - dx / l * .9, at[1] - dy / l * .9, 0], [dx / l, dy / l, 0], -.46); }
          tick(24);
          if (E.who === 'jay') {
            // bildir anı: düğme varsa sorun yeri ekranda ne kadar yer tutuyor
            const btn = document.querySelector(`[data-ga-action="${act}"]`);
            const ids = (x.look || [x.item]).filter((i) => i && E.kit.get(i)), pts = ids.flatMap((i) => E.kit.corners(i) || []);
            const v = new E.THREE.Vector3(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
            for (const p of pts) { v.copy(p).project(E.camera); const px = (v.x + 1) / 2 * innerWidth, py = (1 - v.y) / 2 * innerHeight; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
            const card = document.getElementById('card').getBoundingClientRect(), b = btn?.getBoundingClientRect();
            report = { site: act.slice(5), button: !!btn, hover: E.hover, w: +((x1 - x0) / innerWidth).toFixed(2), h: +((y1 - y0) / innerHeight).toFixed(2), inside: x0 >= 0 && y0 >= 0 && x1 <= innerWidth && y1 <= innerHeight, underButton: !!b && x0 < b.right && x1 > b.left && y1 > b.top && y0 < b.bottom, underCard: x0 < card.right && y0 < card.bottom };
          }
        }
        window.__last = act;
        return { act, level, report, who: E.who };
      });
      if (r.end) break;
      if (r.report) {
        reports++; const m = r.report, key = `bildir-${m.site}`;
        if (!m.button || !m.inside || m.underButton || m.underCard || Math.max(m.w, m.h) < .12) bad.push({ seed, key, ...m });
        if (OUT && !shots.has(key)) { shots.add(key); await page.waitForTimeout(700); await page.screenshot({ path: path.join(OUT, `${W}x${H}-${key}.jpg`), quality: 70, type: 'jpeg' }); }
      }
      const e = await page.evaluate(() => {
        const X = window.__WX__, E = X.engine, A = window.__GA__;
        A.step(window.__last);
        const out = [], draw = E.renderer.render;
        E.renderer.render = () => {};
        for (let i = 0; i < 40; i++) {
          E.tick(.05);
          const S = A.state(); if (!['intro', 'right', 'wrong', 'tell'].includes(S.stage) || S.li > 4) continue;
          // kamera dalın/gövdenin ya da bir eşyanın kutusunun içinde mi
          const p = E.camera.position, wood = E.player.den ? 1 : E.world.query(p.clone(), .02).d;
          let inside = null;
          for (const [id, it] of E.kit.items) { const pts = E.kit.corners(id); if (!pts?.length) continue; const box = new E.THREE.Box3().setFromPoints(pts); if (box.containsPoint(p)) { inside = id; break; } }
          if (wood < E.camera.near * .6 || inside) out.push({ frame: i, stage: S.stage, level: S.li + 1, wood: +wood.toFixed(3), inside });
        }
        E.renderer.render = draw; E.tick(.05);
        const S = A.state();
        return { stage: S.stage, level: S.li + 1, out };
      });
      if (['intro', 'right', 'wrong', 'tell'].includes(e.stage) && e.level <= 5) {
        checked++; seen[`L${e.level}-${e.stage}`] = (seen[`L${e.level}-${e.stage}`] || 0) + 1;
        if (e.out.length) bad.push({ seed, act: r.act, ...e.out[0], frames: e.out.length });
        const key = `L${e.level}-${e.stage}`;
        if (OUT && !shots.has(key) && e.stage !== 'intro') { shots.add(key); await page.waitForTimeout(900); await page.screenshot({ path: path.join(OUT, `${W}x${H}-${key}.jpg`), quality: 70, type: 'jpeg' }); }
      }
    }
  }
  const targets = await page.evaluate(() => ({ findScreens: window.__finds || 0, missing: (window.__missing || []).slice(0, 10) }));
  const result = { viewport: `${W}x${H}`, seeds: SEEDS, targets, screens: checked, reports, seen, bad: bad.slice(0, 40), badCount: bad.length, errors: errors.slice(0, 5) };
  console.log(JSON.stringify(result));
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
