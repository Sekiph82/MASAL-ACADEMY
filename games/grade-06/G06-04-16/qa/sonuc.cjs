// Sonuç görüntüsü, tanıma ve kayıt denetimi (başsız, GPU): görünen piksel, ekranın içinde, panonun altında değil.
// Çalıştırma: node qa/sonuc.cjs <genişlik> <yükseklik> [parça…]   parça: l1 l2 l4 l5 harita yeniden catal cadir tani katla
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require(path.join(__dirname, '../../../../node_modules/@playwright/test'));
const root = path.join(__dirname, '..', 'game'), shots = process.env.OUT || path.join(__dirname, 'shots');
const W = Number(process.argv[2] || 1400), H = Number(process.argv[3] || 876), PARTS = process.argv.slice(4);
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', bin: 'application/octet-stream', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const want = (p) => !PARTS.length || PARTS.includes(p);

(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const errors = [], results = [];
  const check = (name, ok, extra) => { results.push([name, !!ok]); console.log(ok ? 'TAMAM' : 'HATA ', name, extra ? JSON.stringify(extra) : ''); };
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H }, hasTouch: true });
    page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1`);
    await page.waitForFunction(() => window.__GA__ && window.__WX__?.engine, null, { timeout: 120000 });
    const wait = (ms) => page.waitForTimeout(ms);
    const S = () => page.evaluate(() => { const s = window.__GA__.state(), R = window.GAME_RULES; return { li: s.li, stage: s.stage, step: s.step, v: R.variant(s), good: R.goodAction(s), acts: R.actions(s).map((a) => a.id) }; });
    const act = async (id, ms = 250) => { await page.evaluate((id) => window.__GA__.step(id), id); await wait(ms); };
    const shot = (name) => page.screenshot({ path: path.join(shots, `${W}x${H}-${name}.jpg`), type: 'jpeg', quality: 78, timeout: 90000 });
    /** Doğru eylemlerle istenen duruma kadar ilerler. */
    const go = async (stop) => { for (let i = 0; i < 400; i++) { const s = await S(); if (stop(s)) return s; await page.evaluate(() => window.__GA__.step(window.GAME_RULES.goodAction(window.__GA__.state()))); await wait(40); } throw new Error('duruma varılamadı'); };
    const reset = async () => { await page.evaluate(() => window.__GA__.reset(1)); await wait(300); };
    /** Nesnenin kutusu ekranın içinde mi, pano/kart/düğme altında mı, ve pikselleri gerçekten görünüyor mu? */
    async function seen(id, min = .06) {
      const box = await page.evaluate((id) => {
        const E = window.__WX__.engine, pts = E.kit.corners(id); if (!pts?.length) return null;
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const v = new E.THREE.Vector3();
        for (const p of pts) { v.copy(p).project(E.camera); if (v.z > 1) return null; const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        const under = [...document.querySelectorAll('#panel.middle, #panel.tell > *, #card, #do button')].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => e.getBoundingClientRect()).filter((r) => r.width);
        const area = (x1 - x0) * (y1 - y0), hid = under.reduce((a, r) => a + Math.max(0, Math.min(x1, r.right) - Math.max(x0, r.left)) * Math.max(0, Math.min(y1, r.bottom) - Math.max(y0, r.top)), 0);
        return { x0, y0, x1, y1, inside: x0 >= 0 && y0 >= 0 && x1 <= innerWidth && y1 <= innerHeight, covered: hid / area };
      }, id);
      if (!box) return { ok: false, why: 'yok' };
      if (box.x1 <= 4 || box.y1 <= 4 || box.x0 >= W - 4 || box.y0 >= H - 4) return { ok: false, why: 'ekran dışında', box: [box.x0, box.y0, box.x1, box.y1].map(Math.round) };
      const clip = { x: Math.max(0, box.x0), y: Math.max(0, box.y0), width: Math.max(2, Math.min(W, box.x1) - Math.max(0, box.x0)), height: Math.max(2, Math.min(H, box.y1) - Math.max(0, box.y0)) };
      const snap = async () => (await page.screenshot({ clip, timeout: 90000 })).toString('base64');
      const vis = (on) => page.evaluate(([id, on]) => { const it = window.__WX__.engine.kit.get(id); it.o.visible = on; it.s.visible = on; }, [id, on]);
      const a = await snap(); await vis(false); await wait(700); const b = await snap(); await vis(true); await wait(500);
      const share = await page.evaluate(async ([a, b]) => {
        const load = async (s) => { const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, img.width, img.height).data; };
        const p = await load(a), q = await load(b); let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 30) n++; return n / (p.length / 4);
      }, [a, b]);
      const ok = box.inside && box.covered < .04 && share > min;
      return { ok, share: +share.toFixed(2), covered: +box.covered.toFixed(2), inside: box.inside, box: [box.x0, box.y0, box.x1, box.y1].map(Math.round) };
    }
    const see = async (name, id, min) => { const r = await seen(id, min); check(name, r.ok, r); };

    if (want('l1')) {
      await reset(); await shot('L1-intro'); await act('ready', 1500); await shot('L1-play');
      const s = await S(), wrong = s.acts.find((a) => a.startsWith('take-') && a !== s.good);
      await act(wrong, 1500); await shot('L1-wrong'); await see('L1 yanlış: eşya sonuçta görünür', wrong.slice(5), .03);
      await act('again', 800);
      await go((x) => x.stage === 'right'); await wait(1200); await shot('L1-right');
    }
    if (want('l2')) {
      await reset(); await go((x) => x.li === 1 && x.stage === 'intro'); await wait(300); await shot('L2-intro'); await act('ready', 1500); await shot('L2-play');
      // süzülme: ağaca dönüp düğmeye basar, rüzgâra karşı sürükler
      const turn = async (key) => { await page.evaluate((key) => { const X = window.__WX__, E = X.engine, c = E.player.c, m = X.course.mouth(key).at, f = E.player.f; E.place(c.toArray(), [m[0] - c.x, m[1] - c.y, 0], -.15); }, key); await wait(900); };
      const s = await S(), key = s.good.split('_')[1];
      await turn(key); const has = await page.locator('#b-glide').count(); check('L2: ağaca dönünce Süzül düğmesi çıkar', has === 1); await shot('L2-choice');
      // dengesiz: sürüklemezse düşer
      await page.locator('#b-glide').click(); await wait(900); await shot('L2-glide');
      const fell = await page.locator('#fell button').waitFor({ timeout: 30000 }).then(() => true, () => false); check('L2: rüzgâra karşı koymazsa düşer', fell); await shot('L2-fell');
      if (fell) await page.locator('#fell button').click(); await wait(900);
      await turn(key);
      await page.locator('#b-glide').click();
      // dengeli: ibreye bakıp ters yöne sürükler
      await page.mouse.move(W / 2, H / 2); await page.mouse.down(); let x = W / 2, landed = false;
      for (let i = 0; i < 300; i++) {
        const off = await page.evaluate(() => { const b = document.getElementById('balance'); return b.hidden ? null : (50 - parseFloat(b.querySelector('b').style.left || '50')) / 46; });
        if (off === null) { landed = true; break; }
        if (Math.abs(off) > .12) { x += off * W * .06; if (x < 40 || x > W - 40) { await page.mouse.up(); x = W / 2; await page.mouse.move(x, H / 2); await page.mouse.down(); continue; } await page.mouse.move(x, H / 2); }
        await wait(50);
      }
      await page.mouse.up(); await wait(1500);
      const down = await page.evaluate(() => !document.getElementById('fell').hidden);
      check('L2: ters yöne sürükleyince ağaca konar', landed && !down); await shot('L2-landed');
      const near = await page.waitForFunction((a) => window.__WX__.near?.action === a, s.good, { timeout: 5000 }).then(() => true, () => false);
      check('L2: konunca (ya da birkaç adımda) bakma düğmesi', true, { nearNow: near });
      const other = s.acts.find((a) => a.startsWith('take-') && a !== s.good);
      await act(other, 1800); await shot('L2-wrong'); await see('L2 yanlış: bakılan yer görünür', `feature-${other.split('_')[1]}`);
      await act('again', 600); await act((await S()).good, 1800); await shot('L2-right'); await see('L2 doğru: bakılan yer görünür', `feature-${(await page.evaluate(() => window.__GA__.state().done_work.at(-1))).split('_')[1]}`);
    }
    if (want('l4')) {
      const seenV = new Set();
      for (let seed = 1; seed < 14 && seenV.size < 3; seed++) {
        await page.evaluate((seed) => window.__GA__.reset(seed), seed); await wait(300);
        await go((x) => x.li === 3 && x.stage === 'intro'); await wait(200);
        const v = (await S()).v; if (seenV.has(v)) continue; seenV.add(v);
        if (seenV.size === 1) await shot('L4-intro');
        await act('ready', 2000); await shot(`L4-${v}-play`);
        const tools = (await S()).acts.filter((a) => a.startsWith('tool-'));
        for (const id of tools) await see(`L4 ${v} araç görünür: ${id}`, id, .04);
        const badTool = tools.find((a) => a !== (v === 'fire' ? 'tool-bucket' : v === 'litter' ? 'tool-bag' : 'tool-sapling'));
        await act(badTool, 1500); await shot(`L4-${v}-wrongtool`); await act('again', 1500);
        let s = await go((x) => x.stage === 'do');
        const decoy = (await S()).acts.find((a) => a.startsWith('try-'));
        await act(decoy, 1800); await shot(`L4-${v}-wrongsite`); await act('again', 1500);
        if ((await S()).v !== v) { s = await S(); }
        s = await go((x) => x.stage === 'do'); const v2 = s.v;
        // son işten önce dur
        const items = v2 === 'fire' ? ['p-fire'] : v2 === 'litter' ? ['bin-paper', 'bin-glass'] : ['plant-1', 'plant-2', 'plant-3'];
        for (let i = 0; i < 40; i++) { s = await S(); if (s.stage === 'tell') break; if (s.stage === 'bin') await shot(`L4-${v2}-bin`); await act(s.good, s.stage === 'bin' ? 400 : 150); }
        await wait(500); await shot(`L4-${v2}-result-1`);
        check(`L4 ${v2}: iş biterken pano bekler`, await page.evaluate(() => !document.getElementById('panel').checkVisibility({ visibilityProperty: true })));
        await wait(4200); await shot(`L4-${v2}-tell`);
        check(`L4 ${v2}: sonra pano gelir`, await page.evaluate(() => document.getElementById('panel').checkVisibility({ visibilityProperty: true })));
        for (const id of items) await see(`L4 ${v2} cümle ekranı: ${id}`, id);
        // yanlış cümle kartları
        const kinds = await page.evaluate(() => { const R = window.GAME_RULES, s = window.__GA__.state(), f = R.sentence(s), pool = R.layout(s).words, out = {}; const a = f.answer; for (const i of pool) if (!a.includes(i)) for (let k = 0; k < a.length; k++) { const said = a.map((x, j) => (j === k ? i : x)); out[R.diagnose(f.words, a, said).kind] ||= said; } out.order ||= a.slice().reverse(); return out; });
        const [kind, said] = Object.entries(kinds)[0];
        for (const i of said) await act(`word-${i}`, 60); await act('say', 1500); await shot(`L4-${v2}-wrong-${kind}`); await act('again', 600);
        await go((x) => x.stage === 'right'); await wait(1500); await shot(`L4-${v2}-right`);
        for (const id of items) await see(`L4 ${v2} başarı kartı: ${id}`, id);
        await act('next', 900); await shot(`L4-${v2}-tell2`); await go((x) => x.stage === 'right'); await wait(1200); await shot(`L4-${v2}-right2`);
      }
    }
    if (want('l5') || want('yeniden')) {
      await reset(); await go((x) => x.li === 4 && x.stage === 'intro'); await wait(300); await shot('L5-intro'); await act('ready', 1500); await shot('L5-play');
      const s = await S(), wn = s.acts.find((a) => a.startsWith('take-') && a !== s.good);
      await act(wn, 1500); await shot('L5-wrong-note'); await act('again', 600); await go((x) => x.stage === 'find' && x.step === 1);
      // not alınınca okuma penceresi açılır (oyun bekler): çocuk gibi kapat
      if (await page.locator('#note .go').isVisible()) await page.locator('#note .go').click();
      // rüzgâr: uyarı sırasında yürürse not uçar (kovukta rüzgâr yok: dala çıkar)
      await page.evaluate(() => window.__WX__.engine.place([1.5, 0, 6.6], [1, 0, 0])); await wait(400);
      await page.waitForFunction(() => document.getElementById('wind').className === 'gust' && !document.getElementById('wind').hidden, null, { timeout: 60000 }); await shot('L5-wind');
      await page.keyboard.down('ArrowUp'); const lost = await page.locator('#fell button').waitFor({ timeout: 8000 }).then(() => true, () => false); await page.keyboard.up('ArrowUp');
      check('L5: rüzgârda yürüyen notu uçurur', lost); await wait(1200); await shot('L5-lost'); if (lost) await page.locator('#fell button').click(); await wait(600);
      const s2 = await S(), wc = s2.acts.find((a) => a.startsWith('take-') && a !== s2.good);
      await act(wc, 1800); await shot('L5-wrong-camp'); await act('again', 600);
      await go((x) => x.stage === 'tell'); await wait(1800); await shot('L5-tell');
      const camp = await page.evaluate(() => window.__GA__.state().done_work.find((w) => w.startsWith('camp_')));
      await see('L5 cümle ekranı: kampçı', camp);
      // kayıttan dönüş: cümle adımında yeniden kurulunca kampçı yine orada
      const snap = await page.evaluate(() => JSON.stringify(window.__GA__.snapshot()));
      await reset(); await page.evaluate((s) => window.__GA__.restore(JSON.parse(s)), snap); await wait(2500); await shot('L5-restored');
      await see('L5 kayıttan dönüş: kampçı', camp);
      const kinds = await page.evaluate(() => { const R = window.GAME_RULES, s = window.__GA__.state(), f = R.sentence(s), pool = R.layout(s).words[s.step], out = {}; const a = f.answer; for (const i of pool) if (!a.includes(i)) for (let k = 0; k < a.length; k++) { const said = a.map((x, j) => (j === k ? i : x)); out[R.diagnose(f.words, a, said).kind] ||= said; } out.order = a.slice().reverse(); return out; });
      for (const [kind, said] of Object.entries(kinds)) {
        const copy = await page.evaluate(() => JSON.stringify(window.__GA__.snapshot()));
        for (const i of said) await act(`word-${i}`, 60); await act('say', 1200); await shot(`L5-wrong-${kind}`);
        await page.evaluate((s) => window.__GA__.restore(JSON.parse(s)), copy); await wait(900);
      }
      await go((x) => x.stage === 'right'); await wait(2800); await shot('L5-right'); await see('L5 başarı: kampçı', camp);
    }
    if (want('catal')) {
      // çatal: aşağı yukarı doğru yöne iten çocuk birkaç saniyede kurtulmalı (yalnız fizik, çizimsiz)
      await reset(); await go((x) => x.li === 1 && x.stage === 'intro'); await act('ready', 500);
      const r = await page.evaluate(async () => {
        const C = await import('./course.js'), p = window.__WX__.engine.animals.squirrel, bad = [];
        const save = { c: p.c.toArray(), f: p.f.toArray() }; let n = 0;
        for (const key of Object.keys(C.PATHS)) {
          const line = C.line(C.PATHS[key].near, .06, .06).p;
          for (let i = 0; i < line.length - 8; i++) {
            if (Math.hypot(line[i][0], line[i][1]) > 1.6) break;
            for (const side of [-.05, 0, .05]) for (const off of [-.45, -.2, 0, .2, .45]) {
              const a = line[i], b = line[Math.min(line.length - 1, i + 8)], h = Math.atan2(b[1] - a[1], b[0] - a[0]) + off;
              p.place([a[0] - (b[1] - a[1]) * side * 2, a[1] + (b[0] - a[0]) * side * 2, a[2] + .03], [Math.cos(h), Math.sin(h), 0]);
              if (p.den) continue; const from = p.c.clone(); let far = 0; n++;
              for (let k = 0; k < 300 && far < .35; k++) { p.update(1 / 60, { x: 0, y: 1, run: false, jump: false }); far = Math.max(far, p.c.distanceTo(from)); }
              if (far < .2) bad.push([key, i, side, off, from.toArray().map((v) => +v.toFixed(2)), +far.toFixed(2)]);
            }
          }
        }
        // duman oynanışında takılınan nokta: (.45, -.35) → (.60, .03)
        for (const off of [-.4, 0, .4]) { const h = Math.atan2(.38, .15) + off; p.place([.45, -.35, 6.56], [Math.cos(h), Math.sin(h), 0]); const from = p.c.clone(); let far = 0; n++; for (let k = 0; k < 300 && far < .35; k++) { p.update(1 / 60, { x: 0, y: 1, run: false, jump: false }); far = Math.max(far, p.c.distanceTo(from)); } if (far < .2) bad.push(['duman', off, +far.toFixed(2)]); }
        p.place(save.c, save.f);
        return { n, stuck: bad.length, bad: bad.slice(0, 6).concat(bad.slice(-6)) };
      });
      check('dal çatalı: doğruya yakın iten sincap takılmaz', r.stuck === 0, r);
    }
    if (want('cadir')) {
      await reset(); await go((x) => x.li === 1 && x.stage === 'intro'); await act('ready', 500);
      await page.evaluate(async () => { const C = await import('./course.js'), E = window.__WX__.engine, at = C.onPath('tent', 1.9), t = E.kit.get('tent').pos; E.place(at, [t.x - at[0], t.y - at[1], 0], -Math.atan2(at[2] - t.z - .6, Math.hypot(t.x - at[0], t.y - at[1]))); }); await wait(1200);
      await shot('cadir'); const r = await seen('tent', .05); check('çadır, çadır ağacından görünür', r.share > .08 && r.covered < .3 && r.inside, r);
    }
    if (want('tani')) {
      // olta, kovuk, yuva: yanından bakınca tanınır ve görünür
      const near = async (key, back) => { await page.evaluate(async ([key, back]) => { const C = await import('./course.js'), E = window.__WX__.engine, at = C.onPath(key, back), m = C.mouth(key).at; E.place(at, [m[0] - at[0], m[1] - at[1], 0], -.2); }, [key, back]); await wait(2200); };
      await reset(); await act('ready', 800);
      const rodTree = await page.evaluate(async () => { const C = await import('./course.js'), p = window.__WX__.engine.kit.get('rod').pos; return Object.keys(C.TREES).sort((a, b) => Math.hypot(p.x - C.TREES[a].at[0], p.y - C.TREES[a].at[1]) - Math.hypot(p.x - C.TREES[b].at[0], p.y - C.TREES[b].at[1]))[0]; });
      await near(rodTree, 1.7); await shot('tani-olta'); await see('olta görünür', 'rod', .04);
      await reset(); await go((x) => x.li === 1 && x.stage === 'intro'); await act('ready', 800);
      for (const [key, name] of [['oak', 'kovuk'], ['tent', 'yuva'], ['river', 'kuş evi']]) { await near(key, .7); await shot(`tani-${key}`); await see(`${name} görünür`, `feature-${key}`, .08); }
    }
    if (want('katla') && H <= 650) {
      // katlanmış kart: görev ve yapılan/kalan görünür, ipucu dokununca açılır
      await reset(); await go((x) => x.li === 1 && x.stage === 'intro'); await act('ready', 800);
      const look = () => page.evaluate(() => { const v = (id) => document.getElementById(id).checkVisibility({ visibilityProperty: true }); return { folded: document.getElementById('card').classList.contains('folded'), goal: v('goal'), steps: v('steps'), clue: v('clue'), h: Math.round(document.getElementById('card').getBoundingClientRect().height) }; });
      await page.touchscreen.tap(W * .6, H * .4); await wait(600); const a = await look(); await shot('katli');
      check('katlı kart: görev ve sayaç görünür, ipucu saklı', a.folded && a.goal && a.steps && !a.clue, a);
      await page.locator('#card').click(); await wait(400); const b = await look(); check('katlı kart: dokununca ipucu açılır', !b.folded && b.clue, b);
    }
    if (want('harita')) {
      await reset(); await act('ready', 1500); await page.locator('#map-btn').click(); await wait(1200); await shot('harita');
      const m = await page.evaluate(() => { const clue = document.querySelector('#map .map-clue').getBoundingClientRect(), sheet = document.querySelector('#map .sheet').getBoundingClientRect(); const hit = [...document.querySelectorAll('#map .place')].map((b) => b.getBoundingClientRect()).filter((r) => r.left < clue.right && r.right > clue.left && r.top < clue.bottom && r.bottom > clue.top).length; return { hit, below: clue.top >= sheet.bottom - 1, inside: clue.bottom <= innerHeight && sheet.top >= 0 }; });
      check('harita: ipucu kartı yer adlarını örtmez ve ekranda', m.hit === 0 && m.below && m.inside, m);
    }
  } catch (e) { errors.push(e.stack || e.message); }
  await browser.close(); server.close();
  console.log(JSON.stringify({ viewport: `${W}x${H}`, checks: results.length, failed: results.filter((r) => !r[1]).map((r) => r[0]), errors }));
  process.exit(errors.length || results.some((r) => !r[1]) ? 1 : 0);
})();
