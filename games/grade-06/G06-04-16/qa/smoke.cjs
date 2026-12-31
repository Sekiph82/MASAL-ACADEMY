// Gerçek dokunma ile oynanış dumanı (başsız, GPU). Çalıştırma: node qa/smoke.cjs <genişlik> <yükseklik> [bölümSayısı]
// Sol parmak yürütür, sağ parmak baktırır, düğmelere dokunulur; durum yalnız okunur.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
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
    const t0 = Date.now();
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=${process.env.SEED || 1}${process.env.Q ? '&q=' + process.env.Q : ''}`);
    await page.waitForFunction(() => window.__WX__?.engine && document.documentElement.dataset.view, null, { timeout: 90000 });
    log.loadMs = Date.now() - t0; if (!(await page.evaluate(() => Array.isArray(window.__spoken)))) throw new Error('sessiz taklit yok: sira.sh browser ile çalıştır'); await page.waitForTimeout(1200);
    log.info = await page.evaluate(() => window.__WX__.engine.info());
    const shot = async (name) => { await page.screenshot({ path: path.join(shots, `${W}x${H}-${name}.jpg`), type: 'jpeg', quality: 80, timeout: 90000 }).catch((e) => log.errors.push('kare ' + name + ': ' + e.message.split('\n')[0])); };
    const state = () => page.evaluate(() => { const S = window.__GA__.state(); const R = window.GAME_RULES; return { li: S.li, stage: S.stage, hint: S.hint, v: R.variant(S), target: R.target(S), good: R.goodAction(S) }; });
    const tapAction = async (id) => { const b = page.locator(`[data-ga-action="${id}"]`).first(); await b.tap({ timeout: 45000 }); log.steps.push(id); await page.waitForTimeout(350); };
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });

    /** Hedef eylemin düğmesi çıkana kadar parmakla yürü. */
    async function walk(action, limit = 70000) {
      const SL = { x: Math.round(W * .14), y: H - 110, id: 1 }, SR = { x: Math.round(W * .72), y: Math.round(H * .5), id: 2 };
      const info = () => page.evaluate((action) => {
        const X = window.__WX__, E = X.engine, sc = X.scene, id = action.replace(/^(take|tool|bin)-/, '');
        let at = sc.cands.find((c) => c.id === id)?.at; if (/^(collect|plant|bin)-/.test(action)) at = E.kit.get(action)?.pos.toArray(); if (action === 'pour') at = E.kit.get('p-fire').pos.toArray();
        const p = E.player, f = p.rf || p.f; return { near: X.near?.action || null, c: p.c.toArray(), f: [f.x, f.y], at, grounded: p.grounded, pitch: p.pitch, who: E.who };
      }, action);
      let down = false, stuck = 0, lastC = null; const trace = []; let sr = null; const end = Date.now() + limit;
      while (Date.now() < end) {
        const s = await info();
        // uzaktan çıkan düğmeyle yetinmez: nesnenin yanına kadar gider (yakında bakış ona döner)
        if (s.near === action && (s.who === 'jay' || Math.hypot(s.at[0] - s.c[0], s.at[1] - s.c[1]) < (s.who === 'human' ? 1.05 : .55))) break;
        // yanına gelince durur (çocuk gibi): kamera geri çekilip nesneye bakar
        if (s.who !== 'jay' && Math.hypot(s.at[0] - s.c[0], s.at[1] - s.c[1]) < (s.who === 'human' ? 1.0 : .4) && Math.abs(s.at[2] - s.c[2]) < 1.8) {
          if (down) { await touch('touchEnd', []); down = false; }
          await page.waitForTimeout(1500);
          if ((await info()).near === action) break;
        }
        // yerdeki hedef: sincap yuvanın altındaki gövdeden aşağı tırmanır (gövdeye yerinde konur, iniş parmakla)
        if (s.who === 'squirrel' && s.at[2] < 1 && s.c[2] > .3) {
          if (s.c[2] > 6 && !log.trunk) { await page.evaluate(() => window.__WX__.engine.place([.4, 0, 6.2], [0, 0, -1], -.6)); log.trunk = 1; }
          if (!down) { await touch('touchStart', [SL]); sr = { ...SR }; await touch('touchStart', [SL, sr]); down = true; }
          await touch('touchMove', [{ ...SL, y: SL.y - 52 }, sr]); await page.waitForTimeout(200); continue;
        }
        log.trunk = 0;
        const want = [s.at[0] - s.c[0], s.at[1] - s.c[1]], d = Math.hypot(...want);
        let err = Math.atan2(s.f[0] * want[1] - s.f[1] * want[0], s.f[0] * want[0] + s.f[1] * want[1]);
        // kuş: nesne soru kartının altında kalmasın diye bakış biraz sola alınır (çocuk da öyle yapar)
        if (s.who === 'jay' && d < 3.5) err += .22;
        if (!down) { await touch('touchStart', [SL]); sr = { ...SR }; await touch('touchStart', [SL, sr]); down = true; }
        if (s.who !== 'squirrel') trace.push([...s.c.map((v) => +v.toFixed(1)), +err.toFixed(2), +s.pitch.toFixed(2), await page.evaluate(() => { const i = window.__WX__.engine.input; return `${i.x.toFixed(1)},${i.y.toFixed(1)}`; }), s.grounded ? 'G' : 'F']);
        // başka bir şeyin düğmesi çıktıysa ya da sıkışıldıysa zıpla / yandan dolaş
        if (lastC && Math.hypot(s.c[0] - lastC[0], s.c[1] - lastC[1], s.c[2] - lastC[2]) < .02) stuck++; else stuck = 0; lastC = s.c;
        if ((s.who === 'squirrel' && s.c[2] - s.at[2] > 1.2 && s.grounded && s.c[0] > .7) || (stuck > 3 && s.who === 'squirrel')) { await touch('touchEnd', []); down = false; await page.locator('#leap').tap().catch(() => {}); stuck = 0; await page.waitForTimeout(500); continue; }
        // kuş: bakışı düz tut, alçaldıysa kanat çırp
        if (s.who === 'jay' && s.c[2] < .5) { await touch('touchEnd', []); down = false; const bx = await page.locator('#leap').boundingBox(); const L = { x: Math.round(bx.x + bx.width / 2), y: Math.round(bx.y + bx.height / 2), id: 3 }; await touch('touchStart', [L]); await page.waitForTimeout(800); await touch('touchEnd', []); continue; } // çocuk gibi: düğmeyi basılı tutup yükselir
        const push = s.who === 'jay' && Math.abs(err) > .7 ? -30 : Math.abs(err) > .9 ? 16 : d < .5 && s.who !== 'human' ? 22 : 52;
        const dx = Math.abs(err) > .08 ? Math.max(-120, Math.min(120, -Math.max(-.8, Math.min(.8, err)) / .0062)) : 0;
        // kuş baktığı yeri gösterir: bakış hedefe eğilir
        const aim = -Math.min(.8, Math.atan2(Math.max(0, s.c[2] - s.at[2]), Math.max(.5, d)));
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
    async function mapCheck(name, listen) {
      await page.locator('#map-btn').tap(); await page.waitForTimeout(500);
      const a = await page.evaluate(() => ({ you: document.getElementById('map').dataset.you, c: window.__WX__.engine.player.c.toArray(), open: window.__WX__.engine.mapOpen, glow: !!window.__WX__.mapState().glow, said: window.__spoken.length }));
      if (!a.open || Math.hypot(a.you.split(',')[0] - a.c[0], a.you.split(',')[1] - a.c[1]) > .02) log.errors.push('harita konumu uyuşmuyor ' + JSON.stringify(a));
      if (listen) {
        await page.locator('#map .place[data-place="branch"]').tap(); await page.waitForTimeout(300);
        if (!(await page.evaluate((n) => window.__spoken.slice(n).includes('long branch'), a.said))) log.errors.push('yer adı okunmadı');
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
      // harita: aç, ad dinle, dünya beklesin, kâğıdın dışına dokun
      if (n === 1) await mapCheck(`${tag}-harita`, true);
      for (let guard = 0; guard < 40; guard++) {
        const s = await state();
        if (s.li !== n - 1 || s.stage === 'done' || s.stage === 'intro') return;
        if (s.stage === 'right' || s.stage === 'wrong') { await shot(`${tag}-${s.stage}${k++}`); await tapAction(s.good); await page.waitForTimeout(1200); continue; }
        if (s.stage === 'tell') { if (s.good === 'say') await shot(`${tag}-4-cumle`); await tapAction(s.good); continue; }
        let action = s.good;
        if (s.hint === 2 && !glowSeen) { glowSeen = true; await mapCheck(`${tag}-harita-isik`); }
        if (wrong && s.li < 4 && ['find'].includes(s.stage)) { action = await page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(); const t = R.target(S); const lay = R.layout(S); if (S.li === 0) return `take-${lay.log.find((x) => x !== t)}`; if (S.li === 2) return `take-${R.PROBLEMS.find((x) => x !== t)}`; return null; }) || action; wrong--; }
        if (action !== 'help') await walk(action);
        if (!approached) { await shot(`${tag}-2-yaklas`); approached = true; }
        await tapAction(action); if (action.startsWith('collect')) await page.waitForTimeout(1800);
        if (['do', 'bin'].includes(s.stage)) await page.waitForTimeout(600);
        if (s.stage === 'tool') await shot(`${tag}-3-is`);
      }
    }
    // önceki bölümler kuraldan geçilir (çağrı süresi kısa kalsın)
    if (FROM > 1) { await page.evaluate((li) => { for (let i = 0; i < 600 && window.__GA__.state().li < li; i++) window.__GA__.step(window.GAME_RULES.goodAction(window.__GA__.state())); }, FROM - 1); await page.waitForTimeout(2000); }
    for (let n = FROM; n <= LEVELS; n++) { await page.evaluate(() => window.__WX__.engine.resetFrames()); await playLevel(n, n === 1 || n === 3); log.frames[`L${n}`] = await page.evaluate(() => ({ ...window.__WX__.engine.frames(), ...window.__WX__.engine.info() })); }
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
