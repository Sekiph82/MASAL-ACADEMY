// Gerçek dokunma ile oynanış dumanı (başsız, GPU). Çalıştırma: node qa/smoke.cjs <genişlik> <yükseklik> [bölümSayısı]
// Sol parmak yürütür, sağ parmak baktırır, düğmelere dokunulur; durum yalnız okunur.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { pathToFileURL } = require('node:url');
const { chromium } = require(path.join(__dirname, '../../../../node_modules/@playwright/test'));
const root = path.join(__dirname, '..', 'game'), shots = process.env.OUT || path.join(__dirname, 'shots');
const W = Number(process.argv[2] || 1400), H = Number(process.argv[3] || 876), LEVELS = Number(process.argv[4] || 4), FROM = Number(process.env.FROM || 1);
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', bin: 'application/octet-stream', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });

(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const log = { viewport: `${W}x${H}`, steps: [], errors: [], frames: {} };
  try {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: 'tr-TR' });
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
    page.on('pageerror', (e) => log.errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') log.errors.push(m.text()); });
    await cdp.send('Debugger.enable');
    const t0 = Date.now();
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=${process.env.SEED || 1}${process.env.Q ? '&q=' + process.env.Q : ''}`, { timeout: 120000 });
    await page.waitForFunction(() => window.__WX__?.engine && document.documentElement.dataset.view, null, { timeout: 90000 });
    log.loadMs = Date.now() - t0; if (!(await page.evaluate(() => Array.isArray(window.__spoken)))) throw new Error('sessiz taklit yok: sira.sh browser ile çalıştır'); await page.waitForTimeout(1200);
    log.info = await page.evaluate(() => window.__WX__.engine.info());
    const shot = async (name) => { await page.screenshot({ path: path.join(shots, `${W}x${H}-${name}.jpg`), type: 'jpeg', quality: 80, timeout: 90000 }).catch((e) => log.errors.push('kare ' + name + ': ' + e.message.split('\n')[0])); };
    const state = () => page.evaluate(() => { const S = window.__GA__.state(); const R = window.GAME_RULES; return { li: S.li, stage: S.stage, hint: S.hint, v: R.variant(S), target: R.target(S), good: R.goodAction(S) }; });
    const tapAction = async (id) => { console.error('dokun', id); const b = page.locator(`[data-ga-action="${id}"]`).first(); await b.tap({ timeout: 45000 }); log.steps.push(id); await page.waitForTimeout(350); await doGesture(id); };
    // L11–L20: düğmeden sonra elle, kanatla ya da pençeyle yapılan hareket parmakla yapılır
    async function doGesture(id) {
      const kind = await page.evaluate(() => { const g = document.getElementById('gesture'); return g.hidden ? null : g.dataset.kind; });
      if (!kind) return;
      (log.gestures ||= {})[kind] = (log.gestures[kind] || 0) + 1;
      if (log.gestures[kind] === 1) await shot(`hareket-${kind}`);
      const r = await page.locator('#gesture .pad').boundingBox(), cx = r.x + r.width / 2, cy = r.y + r.height / 2, R = r.width * .4;
      const down = (x, y) => touch('touchStart', [{ x, y, id: 7 }]), move = (x, y) => touch('touchMove', [{ x, y, id: 7 }]), up = () => touch('touchEnd', []);
      const gone = () => page.evaluate(() => document.getElementById('gesture').hidden);
      if (kind === 'turn') { await down(cx + R, cy); for (let i = 1; i <= 22 && !(await gone()); i++) { const a = i / 16 * Math.PI * 2; await move(cx + Math.cos(a) * R, cy + Math.sin(a) * R); } await up(); }
      else if (kind === 'hold') { await down(cx, cy); await page.waitForFunction(() => document.getElementById('gesture').hidden, null, { timeout: 60000 }); await up(); }
      else if (kind === 'tap') for (let i = 0; i < 3; i++) { await down(cx, cy); await up(); }
      else if (kind === 'pull') for (let i = 0; i < 2; i++) { await down(cx, cy - 60); await move(cx, cy - 20); await move(cx, cy + 50); await up(); }
      else for (let i = 0; i < 6; i++) { await down(cx + (i % 2 ? R : -R), cy); await up(); }
      await page.waitForTimeout(400);
      if (!(await gone())) { log.errors.push(`hareket bitmedi: ${kind} ${id}`); await shot(`STUCK-hareket-${kind}`); throw new Error('hareket bitmedi ' + kind); }
    }
    let at = '';
    const beat = setInterval(() => console.error('nabız', at), 60000); beat.unref?.();
    const guard = async (promise, what) => {
      at = what + ' ' + new Date().toISOString().slice(11, 19);
      let timer; const late = new Promise((ok) => { timer = setTimeout(() => ok('GEÇ'), 45000); });
      const r = await Promise.race([promise, late]); clearTimeout(timer); if (r !== 'GEÇ') return r;
      // sayfa yanıt vermiyorsa nerede kaldığını yaz (takılma ayıklaması)
      const stack = await new Promise((ok) => { setTimeout(() => ok('duraklatılamadı'), 20000); cdp.once('Debugger.paused', (e) => ok(e.callFrames.slice(0, 10).map((f) => `${f.functionName}@${f.url.split('/').pop()}:${f.location.lineNumber + 1}`).join(' < '))); cdp.send('Debugger.pause').catch(() => {}); });
      console.error('TAKILDI', what, stack); throw new Error('sayfa yanıt vermiyor: ' + what + ' ' + stack);
    };
    const touch = (type, pts) => guard(cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }), 'dokunma ' + type);

    /** Hedef eylemin düğmesi çıkana kadar parmakla yürü. */
    async function walk(action, limit = 900000) { // yüklü bilgisayarda her dokunma saniyeler sürebilir
      const SL = { x: Math.round(W * .14), y: H - 110, id: 1 }, SR = { x: Math.round(W * .72), y: Math.round(H * .5), id: 2 };
      const info = () => page.evaluate((action) => {
        const X = window.__WX__, E = X.engine, sc = X.scene, id = action.replace(/^(take|tool|bin)-/, '');
        let at = sc.cands.find((c) => c.id === id)?.at; if (/^(collect|plant|bin)-/.test(action)) at = E.kit.get(action)?.pos.toArray(); if (action === 'pour') at = E.kit.get('p-fire').pos.toArray();
        const p = E.player, f = p.rf || p.f; return { near: X.near?.action || null, c: p.c.toArray(), f: [f.x, f.y], at, grounded: p.grounded, pitch: p.pitch, who: E.who };
      }, action);
      let far = { d: 1e9, n: 0, turn: -1.2, left: 0 }, down = false, stuck = 0, lastC = null; const trace = []; let sr = null; const end = Date.now() + limit; let said = 0;
      while (Date.now() < end) {
        const s = await guard(info(), 'bilgi ' + action); at = 'döngü ' + action;
        // atmaca yakaladıysa: düğmeye dokunup yeniden dener (kayda geçer)
        if (await page.evaluate(() => !document.getElementById('fell').hidden)) { if (down) { await touch('touchEnd', []); down = false; } await page.waitForTimeout(600); await shot(`caught-${action}`); await page.locator('#fell button').tap(); (log.hawk ||= []).push(action); await page.waitForTimeout(1200); continue; }
        if (Date.now() - said > 20000) { said = Date.now(); console.error('yürü', action, s.c.map((v) => v.toFixed(1)).join(), 'pitch', s.pitch.toFixed(2), s.near, s.grounded); }
        // uzaktan çıkan düğmeyle yetinmez: nesnenin yanına kadar gider (yakında bakış ona döner)
        if (s.near === action && (s.who === 'jay' || Math.hypot(s.at[0] - s.c[0], s.at[1] - s.c[1]) < (s.who === 'human' ? 1.05 : .55))) break;
        // yanına gelince durur (çocuk gibi): kamera geri çekilip nesneye bakar
        if (s.who !== 'jay' && Math.hypot(s.at[0] - s.c[0], s.at[1] - s.c[1]) < (s.who === 'human' ? 1.0 : .4) && Math.abs(s.at[2] - s.c[2]) < 1.8) {
          if (down) { await touch('touchEnd', []); down = false; }
          await page.waitForTimeout(1500);
          if ((await info()).near === action) break;
        }
        const want = [s.at[0] - s.c[0], s.at[1] - s.c[1]], d = Math.hypot(...want);
        let err = Math.atan2(s.f[0] * want[1] - s.f[1] * want[0], s.f[0] * want[0] + s.f[1] * want[1]);
        // kuş: nesne soru kartının altında kalmasın diye bakış biraz sola alınır (çocuk da öyle yapar)
        if (s.who === 'jay' && d < 3.5) err += .22;
        // önünde gövde varsa kuş yerinde döner: çocuk gibi yana kıvrılıp dolaşır
        if (s.who === 'jay') {
          if (d < far.d - .6) far = { ...far, d, n: 0 }; else far.n++;
          if (far.n > 30) far = { d, n: 0, turn: far.turn > 0 ? -1.2 : 1.2, left: 14 };
          if (far.left > 0) { far.left--; err += far.turn; }
        }
        if (!down) { await touch('touchStart', [SL]); sr = { ...SR }; await touch('touchStart', [SL, sr]); down = true; }
        if (s.who !== 'squirrel') trace.push([...s.c.map((v) => +v.toFixed(1)), +err.toFixed(2), +s.pitch.toFixed(2), s.grounded ? 'G' : 'F']);
        // başka bir şeyin düğmesi çıktıysa ya da sıkışıldıysa zıpla / yandan dolaş
        if (lastC && Math.hypot(s.c[0] - lastC[0], s.c[1] - lastC[1], s.c[2] - lastC[2]) < .02) stuck++; else stuck = 0; lastC = s.c;
        if ((s.who === 'squirrel' && s.c[2] - s.at[2] > 1.2 && s.grounded && s.c[0] > .7) || (stuck > 3 && s.who === 'squirrel')) { await touch('touchEnd', []); down = false; await page.locator('#leap').tap().catch(() => {}); stuck = 0; await page.waitForTimeout(500); continue; }
        // kuş: bakışı düz tut, alçaldıysa kanat çırp
        if (s.who === 'jay' && (s.c[2] < (d > 3 ? 1.3 : .5) || (s.grounded && stuck > 3))) { stuck = 0; await touch('touchEnd', []); down = false; at = 'kanat kutusu'; const bx = await page.locator('#leap').boundingBox({ timeout: 45000 }); at = 'kanat basılı'; const L = { x: Math.round(bx.x + bx.width / 2), y: Math.round(bx.y + bx.height / 2), id: 3 }; await touch('touchStart', [L]); await page.waitForTimeout(800); await touch('touchEnd', []); continue; } // çocuk gibi: düğmeyi basılı tutup yükselir
        const push = s.who === 'jay' && Math.abs(err) > .7 ? -30 : Math.abs(err) > .9 ? 16 : d < .5 && s.who !== 'human' ? 22 : 52;
        const dx = Math.abs(err) > .08 ? Math.max(-120, Math.min(120, -Math.max(-.8, Math.min(.8, err)) / .0062)) : 0;
        // kuş baktığı yeri gösterir: bakış hedefe eğilir
        const aim = d > 3 ? Math.max(-.4, Math.min(.4, Math.atan2(2.4 - s.c[2], 3))) : -Math.min(.8, Math.atan2(Math.max(0, s.c[2] - s.at[2]), Math.max(.5, d)));
        const dy = s.who === 'jay' && Math.abs(s.pitch - aim) > .1 ? Math.max(-90, Math.min(90, (s.pitch - aim) / .0062)) : 0;
        // sağ parmak sürekli sürükler; kenara gelince iki parmak kalkıp yeniden basar
        if (sr.x + dx > W * .92 || sr.x + dx < W * .52 || sr.y + dy > H * .75 || sr.y + dy < H * .25) { await touch('touchEnd', []); await touch('touchStart', [SL]); sr = { ...SR }; await touch('touchStart', [SL, sr]); }
        sr = { ...sr, x: sr.x + dx, y: sr.y + dy };
        await touch('touchMove', [{ ...SL, y: SL.y - push }, sr]);
        await page.waitForTimeout(d < .6 ? 70 : 160);
        if (stuck > 6) { await touch('touchMove', [{ ...SL, x: SL.x + 52 }, sr]); await page.waitForTimeout(500); stuck = 0; }
      }
      if (down) await touch('touchEnd', []);
      await page.waitForTimeout(1500);
      const s = await info();
      if (s.near !== action) { log.why = await page.evaluate((a) => { const X = window.__WX__, E = X.engine, x = X.pickables().find((y) => y.action === a); if (!x) return 'aday yok'; const pts = E.kit.corners(x.item) || []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const v = new E.THREE.Vector3(), mid = new E.THREE.Vector3(); for (const p of pts) { mid.add(p); v.copy(p).project(E.camera); const px = (v.x + 1) / 2 * innerWidth, py = (1 - v.y) / 2 * innerHeight; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } mid.divideScalar(pts.length); const hit = []; for (let i = 1; i < 8; i++) hit.push(+E.world.query(v.copy(E.camera.position).lerp(mid, i / 10), .02).d.toFixed(2)); const fx = X.pickables().find((y) => y.action === X.focus.on); const fb = fx && X.screenBox(fx); return { fb: !!fb, fwhy: fx && X.screenBox.why, focus: { on: X.focus.on, rest: X.focus.rest, k: X.focus.k }, grounded: E.player.grounded, input: { ...E.input }, live: E.live, busy: E.pick.busy, f: E.player.f.toArray(), pitch: E.player.pitch, c: E.player.c.toArray(), item: x.item, box: [x0, y0, x1, y1].map(Math.round), hit, ids: [...E.kit.items.keys()] }; }, action);
        await shot(`STUCK-${action}`); log.trace = trace.filter((_, i) => i % 3 === 0).slice(0, 80); throw new Error(`yürünemedi: ${action} c=${s.c.map((v) => v.toFixed(2))} hedef=${s.at.map((v) => v.toFixed(2))} near=${s.near}`); }
    }
    // ------------------------------------------------------------ sincap: dal yolundan kendi yürür ve sıçrar (yerine konmaz)
    const C = await import(pathToFileURL(path.join(root, 'course.js')).href), { limbAxis } = await import(pathToFileURL(path.join(root, 'forest/world.js')).href);
    const sq = () => page.evaluate(() => { const E = window.__WX__.engine, p = E.player, f = p.f, u = p.up; return { c: p.c.toArray(), f: f.toArray(), up: u.toArray(), grounded: p.grounded, fell: !document.getElementById('fell').hidden, whirl: !document.getElementById('whirl').hidden, wind: !document.getElementById('wind').hidden }; });
    const nearIdx = (pts, c) => pts.reduce((b, p, i) => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]); return d < b[1] ? [i, d] : b; }, [0, 1e9]);
    const line = (key, part) => C.line(C.PATHS[key][part], .06, .06).p;
    /** Sincap hangi ağaç yolunda? (yuvada: null) */
    const where = (c) => { if (Math.hypot(c[0], c[1]) < 1.0) return null; let best = null, bd = .9; for (const key of Object.keys(C.PATHS)) for (const part of ['near', 'far']) { const d = nearIdx(line(key, part), c)[1]; if (d < bd) { bd = d; best = key; } } return best; };
    function toTree(key) {
      const w = [];
      if (key === 'oak') w.push({ p: [.5, -.1, 6.5] }, { p: [.1, -.36, 6.55] }, { p: [-.34, -.1, 6.55] });
      else if (key === 'river') w.push({ p: [.5, -.1, 6.5] }, { p: [.3, -.34, 6.52] });
      else for (let v = .6; v < 1.55; v += .4) w.push({ p: limbAxis(v) });
      const near = line(key, 'near'), far = line(key, 'far'), e = near[near.length - 1], a = near[near.length - 10];
      for (let i = 8; i < near.length - 6; i += 8) w.push({ p: near[i] });
      w.push({ p: a, r: .14 }, { p: far[8], leap: Math.hypot(far[8][0] - e[0], far[8][1] - e[1]) + .12, r: .25 });
      for (let i = 18; i < far.length - 4; i += 10) w.push({ p: far[i] });
      return w;
    }
    function toHome(key, c) {
      const near = line(key, 'near'), far = line(key, 'far'), e = far[0], t = near[near.length - 9], w = [];
      const onFar = nearIdx(far, c)[1] < nearIdx(near, c)[1];
      if (onFar) { for (let i = far.length - 6; i > 8; i -= 10) if (i < nearIdx(far, c)[0]) w.push({ p: far[i] }); w.push({ p: far[8], r: .14 }, { p: t, leap: Math.hypot(t[0] - e[0], t[1] - e[1]) + .12, r: .25 }); }
      for (let i = near.length - 16; i > 6; i -= 10) if (i < nearIdx(near, c)[0] || onFar) w.push({ p: near[i] });
      w.push({ p: [.5, -.12, 6.52], r: .3 });
      return w;
    }
    /** Sağ parmağı sürükleyip yönü `p`ye çevirir; kalan açı hatasını döner. */
    async function follow(wps, opt = {}) {
      const SL = { x: Math.round(W * .14), y: H - 110, id: 1 }, SR = { x: Math.round(W * .72), y: Math.round(H * .5), id: 2 };
      let down = false, sr = null, i = 0, stuck = 0, last = null; const end = Date.now() + 600000;
      const up = async () => { if (down) { await touch('touchEnd', []); down = false; } };
      const trail = []; let told = 0;
      while (i < wps.length && Date.now() < end) {
        const s = await sq();
        // kovuğun içindeyse önce ağzından dışarı çıkar (yoksa arka duvara yürür)
        if (Math.hypot(s.c[0], s.c[1]) < .2 && wps[i].p[0] < .45 && wps[i].p[0] > -.3 && !wps[i].exit) // meşenin arkasına gidiş kovuğun arkasından
           wps.splice(i, 0, { p: [.12, 0, 6.55], r: .07, exit: true }, { p: [.56, 0, 6.52], r: .12, exit: true });
        // eve kovuğun arkasından dönüldüyse sincap içeride, yanda durabilir: önce ağzın ortasından çıkar
        else if (i === 0 && !wps[0].exit && s.c[0] > .1 && s.c[0] < .3 && Math.abs(s.c[1]) > .05 && Math.abs(s.c[1]) < .16 && Math.abs(s.c[2] - 6.53) < .12)
           wps.splice(0, 0, { p: [.2, 0, 6.55], r: .05, exit: true }, { p: [.3, 0, 6.52], r: .06, exit: true });
        // kovuğun arkasından çıkınca geride kalan noktalar atlanır
        if (s.c[0] < -.5 && wps[i].p[0] > -.45 && wps.slice(i).some((q) => q.p[0] < -.6)) { i++; continue; }
        const w = wps[i];
        if (Date.now() - told > 20000) { told = Date.now(); const q = await page.evaluate(() => [window.__WX__.near?.action || null, window.__WX__.focus.on]); console.error('dal', i, '/', wps.length, s.c.map((v) => v.toFixed(2)).join(), '→', w.p.map((v) => v.toFixed(2)).join(), s.grounded, q.join()); }
        if (s.fell) { await up(); return 'fell'; }
        if (s.wind && s.grounded) { await up(); await page.waitForTimeout(300); continue; } // rüzgârda çocuk durur
        const want = w.p.map((v, k) => v - s.c[k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], flat = want.map((v, k) => v - s.up[k] * dot(want, s.up));
        const cr = [s.f[1] * flat[2] - s.f[2] * flat[1], s.f[2] * flat[0] - s.f[0] * flat[2], s.f[0] * flat[1] - s.f[1] * flat[0]];
        const err = Math.atan2(dot(cr, s.up), dot(s.f, flat)), hd = Math.hypot(want[0], want[1]);
        if (w.leap) trail.push([+hd.toFixed(2), +err.toFixed(2), s.grounded ? 1 : 0, +s.c[1].toFixed(2)].join(' '));
        if (!w.leap && (hd < (w.r || .22) || (hd < .55 && Math.abs(err) > 2 && !w.exit))) { i++; continue; }
        if (w.leap && hd < (w.r || .22) && s.grounded) { i++; continue; }
        if (!down) { await touch('touchStart', [SL]); sr = { ...SR }; await touch('touchStart', [SL, sr]); down = true; }
        const dx = Math.abs(err) > .05 ? Math.max(-110, Math.min(110, -Math.max(-.6, Math.min(.6, err)) / .0062)) : 0;
        if (sr.x + dx > W * .92 || sr.x + dx < W * .52) { await touch('touchEnd', []); await touch('touchStart', [SL]); sr = { ...SR }; await touch('touchStart', [SL, sr]); }
        sr = { ...sr, x: sr.x + dx };
        if (w.leap && s.grounded && hd < w.leap) {
          // uçta durur, nişan alır, sıçrar (çocuk gibi)
          await touch('touchMove', [SL, sr]); await page.waitForTimeout(250);
          if (Math.abs(err) > .09) continue;
          if (opt.miss) {
            // bilerek yana sıçrar: her ağaçta boşluğa düşüren açı (benzetimde bulundu)
            let rest = -opt.miss / .0062, x = SR.x;
            await touch('touchEnd', []); await touch('touchStart', [SL]); await touch('touchStart', [SL, SR]);
            while (Math.abs(rest) > 1) { const d = Math.max(-80, Math.min(80, rest)); rest -= d; x += d; await touch('touchMove', [SL, { ...SR, x }]); await page.waitForTimeout(90); if (x > W * .9 || x < W * .54) { await touch('touchEnd', []); await touch('touchStart', [SL]); await touch('touchStart', [SL, SR]); x = SR.x; } }
            await page.waitForTimeout(200);
          }
          await up(); if (opt.shot) await shot(`${opt.shot}-uc`);
          await page.locator('#leap').tap();
          if (opt.miss) { await page.waitForFunction(() => !document.getElementById('whirl').hidden, null, { timeout: 15000 }).catch(() => log.errors.push('yuvarlanma görünmedi')); if (opt.shot) await shot(`${opt.shot}-dusuyor`); const fell = await page.locator('#fell button').waitFor({ timeout: 9000 }).then(() => true, () => false); if (!fell) { (log.caught ||= []).push(opt.shot); return 'caught'; } await page.waitForTimeout(700); if (opt.shot) await shot(`${opt.shot}-dustu`); return 'fell'; }
          await page.waitForTimeout(220); if (opt.shot) await shot(`${opt.shot}-sicrayis`);
          await page.waitForTimeout(900); continue;
        }
        const push = Math.abs(err) > .8 ? 0 : hd < .6 || (w.leap && hd < w.leap + .5) ? 24 : 46;
        await touch('touchMove', [{ ...SL, y: SL.y - push }, sr]); await page.waitForTimeout(hd < .6 ? 60 : 120);
        if (last && Math.hypot(s.c[0] - last[0], s.c[1] - last[1]) < .01 && push) stuck++; else stuck = 0; last = s.c;
        if (stuck > 14) { await touch('touchMove', [{ ...SL, x: SL.x + 52 }, sr]); await page.waitForTimeout(450); stuck = 0; }
      }
      await up();
      if (i < wps.length) { const t = await sq(), w = wps[i]; (log.stall ||= []).push({ i, n: wps.length, w: { p: w.p.map((v) => +v.toFixed(2)), leap: w.leap }, c: t.c.map((v) => +v.toFixed(2)), f: t.f.map((v) => +v.toFixed(2)), up: t.up.map((v) => +v.toFixed(2)), grounded: t.grounded, last: trail.slice(-25) }); }
      return i >= wps.length ? 'ok' : 'timeout';
    }
    let missNext = null, leapShot = null;
    /** Süzülme bölümü: dal yok. Parmakla ağaca döner, «Süzül»e dokunur, ibreye karşı sürükler; konunca yanına yürür. */
    let glideMissed = false;
    async function glideTo(action) {
      const key = action.split('_')[1], m = C.mouth(key).at, at = await page.evaluate((a) => window.__WX__.scene.cands.find((c) => c.id === a.slice(5)).at, action);
      for (let attempt = 0; attempt < 4; attempt++) {
        let s = await sq();
        if (Math.hypot(s.c[0] - m[0], s.c[1] - m[1]) < 2.4) break; // bu ağacın dalında
        await page.waitForFunction(() => !window.__WX__.engine.pick.busy, null, { timeout: 120000 }); // alma hareketi bitsin
        const aimEnd = Date.now() + 300000;
        while (Date.now() < aimEnd) {
          s = await sq();
          const w = [m[0] - s.c[0], m[1] - s.c[1]], err = Math.atan2(s.f[0] * w[1] - s.f[1] * w[0], s.f[0] * w[0] + s.f[1] * w[1]);
          if (Math.abs(err) < .2 && await page.locator('#b-glide').count()) break;
          const x = Math.round(W * .72), y = Math.round(H * .5), dx = Math.max(-110, Math.min(110, -Math.max(-.6, Math.min(.6, err)) / .0062));
          await touch('touchStart', [{ x, y, id: 2 }]); await touch('touchMove', [{ x: x + dx, y, id: 2 }]); await touch('touchEnd', []); await page.waitForTimeout(250);
        }
        await page.waitForTimeout(900); await shot(`L2-nisan-${key}`);
        const marked = await page.evaluate(() => !document.getElementById('landing').hidden); if (!marked) log.errors.push('konulacak yer işareti görünmüyor: ' + key);
        const balance = glideMissed; glideMissed = true;
        await page.locator('#b-glide').tap(); await page.waitForTimeout(150);
        const cx = Math.round(W / 2), cy = Math.round(H / 2); let x = cx;
        if (balance) {
          await touch('touchStart', [{ x, y: cy, id: 4 }]);
          for (let i = 0; i < 400; i++) {
            const off = await page.evaluate(() => { const b = document.getElementById('balance'); return b.hidden ? null : (50 - parseFloat(b.querySelector('b').style.left || '50')) / 46; });
            if (off === null) break;
            x += off * .6 * W * .28;
            if (x < W * .15 || x > W * .85) { await touch('touchEnd', []); x = cx; await touch('touchStart', [{ x, y: cy, id: 4 }]); continue; }
            await touch('touchMove', [{ x, y: cy, id: 4 }]); await page.waitForTimeout(60);
          }
          await touch('touchEnd', []);
        }
        await page.waitForFunction(() => !window.__WX__.scene.glide, null, { timeout: 90000 }); // kaçan süzülüşte takla bitene dek await page.waitForTimeout(1200);
        if ((await sq()).fell) { await shot(`L2-dusus-${key}`); log.falls = (log.falls || 0) + 1; await page.locator('#fell button').tap(); await page.waitForTimeout(1500); }
        else { (log.glides ||= []).push(key); await shot(`L2-kondu-${key}`); }
      }
      for (const r of [.3, .16, .1]) { await follow([{ p: at, r }]); await page.waitForTimeout(1500); if ((await page.evaluate(() => window.__WX__.near?.action || null)) === action) return; }
      await shot(`STUCK-${action}`); throw new Error('süzülerek ulaşılamadı: ' + action + ' ' + JSON.stringify({ c: (await sq()).c, at, near: await page.evaluate(() => window.__WX__.near?.action || null) }));
    }
    /** Eylemin yerine dallardan gider. */
    async function climb(action) {
      if (/^take-(at|br)_/.test(action)) return glideTo(action);
      for (let attempt = 0; attempt < 4; attempt++) {
        const s = await sq(), at = await page.evaluate((a) => window.__WX__.scene.cands.find((c) => c.id === a.replace(/^(take|tool)-/, ''))?.at, action);
        const key = Object.keys(C.TREES).sort((a, b) => Math.hypot(at[0] - C.TREES[a].at[0], at[1] - C.TREES[a].at[1]) - Math.hypot(at[0] - C.TREES[b].at[0], at[1] - C.TREES[b].at[1]))[0];
        const here = where(s.c); let r = 'ok';
        // eşya yuvada (yaşlı meşenin kovuğunda): dal yolundaysa eve döner, sonra yanına gider
        // yuvada ya da yuvadan çıkan kalın dalın üstünde
        if (Math.hypot(at[0], at[1]) < 1.8 || (at[0] > 0 && at[0] < 4 && Math.abs(at[1]) < .4)) {
          if (here) r = await follow(toHome(here, s.c));
          if (r === 'fell') { await page.locator('#fell button').tap(); await page.waitForTimeout(1500); log.falls = (log.falls || 0) + 1; continue; }
          if (at[0] > 1.8) { const w = []; for (let v = .6; v < at[0] - .3; v += .4) w.push({ p: limbAxis(v) }); await follow(w); }
          for (const rr of [.25, .14]) { await follow([{ p: at, r: rr }]); await page.waitForTimeout(1500); if ((await page.evaluate(() => window.__WX__.near?.action || null)) === action) return; }
          continue;
        }
        if (here && here !== key) r = await follow(toHome(here, s.c), { shot: leapShot && `${leapShot}-donus` });
        // aynı yolun bu yakasında kaldıysa (tutunduysa) kaldığı yerden sıçrayışa döner
        if (here === key && nearIdx(line(key, 'near'), s.c)[1] < nearIdx(line(key, 'far'), s.c)[1]) { const w = toTree(key); r = await follow(w.slice(w.findIndex((x) => x.leap) - 1), { shot: leapShot }); }
        if (r === 'ok' && here !== key) {
          const miss = missNext; missNext = null;
          r = await follow(toTree(key), { shot: miss || leapShot, miss: miss ? { oak: -.8, river: 1.2, tent: 1.2 }[key] : 0 }); if (r === 'ok') leapShot = null;
        }
        if (r === 'fell') { await page.locator('#fell button').tap(); await page.waitForTimeout(1500); log.falls = (log.falls || 0) + 1; continue; }
        if (r === 'caught') { missNext = `${leapShot || 'kacirma'}-2`; continue; } // başka dala tutundu: yeniden dener
        // son adım: eşyanın yanına
        const t = await sq(), inside = Math.hypot(at[0] - C.TREES[key].at[0], at[1] - C.TREES[key].at[1]) < .75;
        const far = line(key, 'far'), k = nearIdx(far, at)[0], w = [];
        for (let i = nearIdx(far, t.c)[0] + 6; i < k; i += 8) w.push({ p: far[i] });
        for (let i = nearIdx(far, t.c)[0] - 6; i > k; i -= 8) w.push({ p: far[i] });
        w.push({ p: inside ? at : far[Math.max(0, k - 2)], r: inside ? .34 : .22 });
        const end = await follow(w);
        await page.waitForTimeout(1500);
        const near = await page.evaluate(() => window.__WX__.near?.action || null);
        if (near === action) return;
        // düğme çıkmadıysa biraz daha yaklaşır ve bakar
        await follow([{ p: at, r: .2 }]); await page.waitForTimeout(1500);
        if ((await page.evaluate(() => window.__WX__.near?.action || null)) === action) return;
        // eşyayı geçtiyse geri çekilip geldiği yönden yeniden yanaşır (çocuk da dönüp bakar)
        const from = nearIdx(far, t.c)[0], back = far[Math.max(0, Math.min(far.length - 1, k + (Math.sign(from - k) || 1) * 14))];
        await follow([{ p: back, r: .15 }, { p: at, r: .12 }]); await page.waitForTimeout(1500);
        if ((await page.evaluate(() => window.__WX__.near?.action || null)) === action) return;
        log.why = { action, end, at, s: (await sq()).c, near: await page.evaluate(() => window.__WX__.near?.action || null) };
        break;
      }
      await shot(`STUCK-${action}`); throw new Error('dal yolunda ulaşılamadı: ' + action + ' ' + JSON.stringify(log.why));
    }
    async function mapCheck(name, listen) {
      await page.locator('#map-btn').tap(); await page.waitForTimeout(500);
      const a = await page.evaluate(() => ({ you: document.getElementById('map').dataset.you, c: window.__WX__.engine.player.c.toArray(), open: window.__WX__.engine.mapOpen, glow: !!window.__WX__.mapState().glow, said: window.__spoken.length }));
      if (!a.open || Math.hypot(a.you.split(',')[0] - a.c[0], a.you.split(',')[1] - a.c[1]) > .02) log.errors.push('harita konumu uyuşmuyor ' + JSON.stringify(a));
      if (listen) {
        await page.locator('#map .place[data-place="log"]').tap(); await page.waitForTimeout(300);
        if (!(await page.evaluate((n) => window.__spoken.slice(n).includes('fallen log'), a.said))) log.errors.push('yer adı okunmadı');
      }
      (log.map ||= []).push({ name, glow: a.glow, boxes: await page.evaluate(() => [...document.querySelectorAll('#map .place, #map-btn, #mute')].map((b) => { const r = b.getBoundingClientRect(); return [b.id || b.textContent, r.x, r.y, r.width, r.height].map((v) => (typeof v === 'number' ? Math.round(v) : v)); })) });
      await shot(name);
      await page.touchscreen.tap(12, H / 2); await page.waitForTimeout(400);
      if (await page.evaluate(() => window.__WX__.engine.mapOpen)) log.errors.push('harita dışına dokununca kapanmadı');
    }
    async function playLevel(n, wrongFirst) {
      const tag = `L${n}`;
      await shot(`${tag}-0-giris`); await tapAction('ready'); await page.waitForTimeout(1500);
      await shot(`${tag}-1-basla`);
      let wrong = wrongFirst ? (n === 1 ? 2 : 1) : 0, k = 0, approached = false, glowSeen = false;
      let wrongSay = n >= 6;
      // sincap bölümlerinde ilk geçişte bir kez bilerek kaçırılır (düşüş görülür), sonraki geçişte sıçrayış karesi alınır
      missNext = [1, 5].includes(n) ? `${tag}-3-dusus` : null; leapShot = [1, 5].includes(n) ? `${tag}-2-yol` : null;
      // harita: aç, ad dinle, dünya beklesin, kâğıdın dışına dokun
      if (n === 1) await mapCheck(`${tag}-harita`, true);
      for (let guard = 0; guard < 110; guard++) {
        const s = await state();
        if (s.li !== n - 1 || s.stage === 'done' || s.stage === 'intro') return;
        if (s.stage === 'right' || s.stage === 'wrong') { await shot(`${tag}-${s.stage}${k++}`); await tapAction(s.good); await page.waitForTimeout(1200); continue; }
        if (s.stage === 'tell' && s.li >= 5 && wrongSay && /^word-/.test(s.good)) { wrongSay = false; const ids = await page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(), st = R.step(S); return [...st.answer].reverse().map((i) => `word-${i}`).concat('say'); }); for (const id of ids) await tapAction(id); continue; }
        if (s.stage === 'tell') { if (s.good === 'say') await shot(`${tag}-4-cumle`); await tapAction(s.good); continue; }
        let action = s.good;
        if (s.hint === 2 && !glowSeen) { glowSeen = true; await mapCheck(`${tag}-harita-isik`); }
        if (wrong && s.li < 4 && ['find'].includes(s.stage)) { action = await page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(); const t = R.target(S); const lay = R.layout(S); if (S.li === 0) return `take-${lay.log.find((x) => x !== t)}`; if (S.li === 1 || S.li === 4) return null; if (S.li === 2) return `take-${R.PROBLEMS.find((x) => x !== t)}`; return null; }) || action; wrong--; }
        // L6–L10: her bölümde ilk adımda bir kez yanlış yer ya da eşya seçilir
        if (wrong && s.li >= 5 && s.stage === 'find' && await page.evaluate(() => { const st = window.GAME_RULES.step(window.__GA__.state()); return st.opts.some((o) => !st.ans.includes(o)); })) { action = await page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(), st = R.step(S); return `take-${R.layout(S).opts[st.opts.join()].find((x) => !st.ans.includes(x))}`; }); wrong--; }
        if (action !== 'help') {
          const [squirrel, high] = await page.evaluate(() => [window.__WX__.engine.who === 'squirrel', window.__WX__.engine.player.c.z > 3]);
          if (squirrel && high && /^take-/.test(action)) await climb(action); else await walk(action);
          if (!squirrel && !approached) await shot(`${tag}-2-yol`);
        }
        if (!approached) { await shot(`${tag}-2-secim`); approached = true; }
        await tapAction(action); if (action.startsWith('collect')) await page.waitForTimeout(1800);
        if (await page.evaluate(() => !document.getElementById('note').hidden)) { await page.waitForTimeout(600); await shot(`${tag}-not`); await page.locator('#note .go').tap(); await page.waitForTimeout(500); (log.notes ||= []).push(action); }
        if (['do', 'bin'].includes(s.stage)) await page.waitForTimeout(600);
        if (s.stage === 'tool') await shot(`${tag}-3-is`);
      }
    }
    // önceki bölümler kuraldan geçilir (çağrı süresi kısa kalsın)
    if (FROM > 1) { await page.evaluate((li) => { for (let i = 0; i < 600 && window.__GA__.state().li < li; i++) window.__GA__.step(window.GAME_RULES.goodAction(window.__GA__.state())); }, FROM - 1); await page.waitForTimeout(2000); }
    for (let n = FROM; n <= LEVELS; n++) { await page.evaluate(() => window.__WX__.engine.resetFrames()); await playLevel(n, n === 1 || n === 3 || n >= 6); log.frames[`L${n}`] = await page.evaluate(() => ({ ...window.__WX__.engine.frames(), ...window.__WX__.engine.info() })); }
    if (LEVELS === 20) {
      await shot('son'); await page.locator('#b-free').tap(); await page.waitForTimeout(2000); await shot('serbest'); await mapCheck('serbest-harita');
    }
    log.end = await state();
    log.spoken = await page.evaluate(() => (window.__spoken || []).slice(0, 40));
  } catch (e) { log.errors.push(String(e.message || e)); }
  finally { await browser.close(); server.close(); }
  fs.writeFileSync(path.join(__dirname, 'shots', `smoke-${W}x${H}-L${FROM}.json`), JSON.stringify(log, null, 1));
  console.log(JSON.stringify(log));
})();
