// Gerçek dokunuşla oynanış, ekran görüntüsü ve ölçüm: node qa/oyna.mjs <çıktı klasörü> [--only tab|ui]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.join(import.meta.dirname, '..'), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
let bytes = 0; const srv = http.createServer((q, r) => { const p = path.join(root, 'game', new URL(q.url, 'http://x').pathname); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } bytes += b.length; r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
await new Promise((r) => srv.on('listening', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }); let bad = 0;
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
for (const [n, width, height] of [['tab', 1400, 876], ['ui', 1280, 560]].filter(([n]) => !only || n === only)) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true }), p = await c.newPage(), errs = [];
  await p.addInitScript(() => { window.__spoken = []; const fake = { speak: (u) => window.__spoken.push(u.text), cancel() {}, getVoices: () => [] }; Object.defineProperty(window, 'speechSynthesis', { get: () => fake }); window.SpeechSynthesisUtterance = function (t) { this.text = t; }; });
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errs.push(m.text()); }); p.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1') && !/^(data|blob):/.test(r.url())) errs.push('dış istek ' + r.url()); }); p.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) errs.push(r.url()); });
  bytes = 0; const t0 = Date.now(); await p.goto(url + '?seed=4'); await p.waitForFunction(() => window.__SM__?.ready(), null, { timeout: 90000 }); console.log(n, 'hazır', Date.now() - t0, 'ms', (bytes / 1e6).toFixed(2), 'MB');
  const seen = new Set(), shot = async (k, w = 900) => { if (seen.has(k)) return; seen.add(k); await p.waitForTimeout(w); await p.screenshot({ path: `${out}/${n}-${k}.png` }); };
  const st = () => p.evaluate(() => { const s = __GA__.state(); return { step: s.step, li: s.li, ti: s.ti, tries: s.tries, sel: s.sel, held: s.items.find((x) => x.held)?.id ?? null, n: s.items.filter((x) => !x.held).length, links: s.praise?.links?.length || 0, good: GAME_RULES.expected(s), bad: __GA__.legalActions().map((a) => a.id).find((id) => GAME_RULES.tags(s, { id }).some((x) => x.endsWith('violate'))), want: s.tasks[s.ti]?.v, wantK: s.tasks[s.ti]?.k }; });
  // İnsan gibi: hedefin O ANKİ yerine parmak dokunur (kıpırdasa da beklemez).
  const at = (id) => p.evaluate((i) => { const e = document.querySelector(`[data-ga-action="${i}"]`); if (!e) return null; const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y)?.closest('[data-ga-action]')?.dataset.gaAction; return { x, y, w: r.width, h: r.height, top, font: parseFloat(getComputedStyle(e).fontSize) }; }, id);
  let taps = 0, lost = 0, covered = 0, minW = 999, minH = 999, minFont = 99;
  const changed = () => p.evaluate(() => { const g = __GA__.state(); return JSON.stringify([g.turn, g.sel, g.scale.length, g.dial, g.armed]); });
  const tap = async (id) => {
    const q = await at(id); if (!q) { if (id === 'scale') return; errs.push('hedef yok ' + id); await p.evaluate((i) => __GA__.step(i), id); return; }
    minW = Math.min(minW, q.w); minH = Math.min(minH, q.h); if (id.startsWith('f-')) minFont = Math.min(minFont, q.font);
    if (q.top !== id) { covered++; await p.evaluate((i) => __GA__.step(i), id); return; }
    const before = await changed(); taps++; await p.touchscreen.tap(q.x, q.y); await p.waitForTimeout(60);
    if (await changed() === before) { await p.waitForTimeout(900); if (await changed() === before) { lost++; errs.push('dokunuş boşa ' + id); console.log('boşa', id, JSON.stringify(await p.evaluate((i) => { const g = __GA__.state(), e = document.querySelector(`[data-ga-action="${i}"]`), r = e?.getBoundingClientRect(); return { li: g.li, step: g.step, born: g.born, dial: g.dial, scale: g.scale, legal: __GA__.legalActions().some((x) => x.id === i), asking: document.getElementById('app').className, r: r && [r.x | 0, r.y | 0, r.width | 0, r.height | 0] }; }, id))); await p.evaluate((i) => __GA__.step(i), id); } }
  };
  const cdp = await c.newCDPSession(p);
  const dragTo = async (a, b) => { const send = (type, pt) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [pt] : [] }); await send('touchStart', a); for (let i = 1; i <= 8; i++) await send('touchMove', { x: a.x + (b.x - a.x) * i / 8, y: a.y + (b.y - a.y) * i / 8 }); await send('touchEnd'); await p.waitForTimeout(300); };
  const wrong = new Set(), begin = Date.now(); let drags = 0, dragOk = 0, chains = 0, maxCrate = 0, overlaps = 0, planTried = 0, planOk = 0, tossOk = 0, tossOff = 0, scaleText = '', cut = 0, rafDrag = 0, rafOk = 0, askLeak = 0, asks = 0;
  const plan = () => p.evaluate(() => { const s = __GA__.state(), q = s.plan; return q && s.sel === null && [q.a, q.b, q.c].every((i) => s.items.some((x) => x.id === i && !x.held)) ? q : null; });
  // Eldeki/sıradaki meyve, “Sırada” kutusu ve atma düğmesi kasadaki hiçbir meyveyle kesişmemeli.
  const overlap = () => p.evaluate(() => {
    const s = __GA__.state(); if (s.step !== 'play') return 0; const nodes = __SM__.sahne.nodes, held = s.items.find((x) => x.held);
    const crate = s.items.filter((x) => !x.held).map((x) => nodes.get(x.id)).filter((n) => n && !n.flying), side = [nodes.get(held?.id), nodes.get('next')].filter((n) => n && !n.flying);
    const boxes = ['next', 'park'].map((i) => document.getElementById(i)).filter((e) => !e.hidden).map((e) => e.getBoundingClientRect());
    let k = 0;
    for (const c of crate) { for (const a of side) if (Math.hypot(a.x - c.x, a.y - c.y) < a.r + c.r - 2) k++; for (const b of boxes) if (Math.hypot(Math.max(b.left - c.x, 0, c.x - b.right), Math.max(b.top - c.y, 0, c.y - b.bottom)) < c.r - 2) k++; }
    return k;
  });
  // Üst üste binen iki etiketin örtülen genişliği (px), en kötüsü.
  const tagOverlap = () => p.evaluate(() => { const r = [...document.querySelectorAll('.tag:not(.wait)')].map((e) => e.getBoundingClientRect()); let worst = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const w = Math.min(r[i].right, r[j].right) - Math.max(r[i].left, r[j].left), h = Math.min(r[i].bottom, r[j].bottom) - Math.max(r[i].top, r[j].top); if (w > 0 && h > 0) worst = Math.max(worst, Math.min(w, h)); } return Math.round(worst); });
  let tagHit = 0;
  // Tahta kesiliyor mu? Soru sorulurken toplam görünen bir yerde duruyor mu?
  const slateCut = () => p.evaluate(() => { const e = document.getElementById('slate'); return e.hidden ? 0 : e.scrollHeight - e.clientHeight; });
  const leak = () => p.evaluate(() => { if (!document.getElementById('app').classList.contains('asking')) return null; const s = __GA__.state(), l = s.links[s.links.length - 1]; const sum = GAME_RULES.write(l.t, l.a.k), dec = GAME_RULES.dec(l.t); const shown = [...document.querySelectorAll('.tag, #slate, #want, #next, #goal, #reading, .part')].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => e.textContent).join(' | '); return [sum, dec].some((v) => new RegExp(`(^|[^0-9,/])${v.replace(/[\/]/g, '\\$&')}($|[^0-9,/])`).test(shown.replace(/\S+ \+ \S+ = \?/, ''))) ? shown : ''; });
  const cardGap = () => p.evaluate(() => { const c = document.getElementById('card'); if (c.hidden) return null; const a = c.getBoundingClientRect(), hit = (i) => { const b = document.getElementById(i).getBoundingClientRect(); return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }; return { band: hit('band'), listen: hit('listen'), scroll: c.scrollHeight - c.clientHeight }; });
  const playPlan = async (q, name, byDrag) => {
    planTried++; const from = byDrag && await at('f-' + q.a), to = byDrag && await at('f-' + q.b);
    if (from && to && from.top === 'f-' + q.a && to.top === 'f-' + q.b) { drags++; await dragTo(from, to); if ((await st()).links) dragOk++; } else { await tap('f-' + q.a); await p.waitForTimeout(150); await tap('f-' + q.b); } await p.waitForTimeout(250); const l = await leak(); if (l !== null) { asks++; if (l) { askLeak++; errs.push('toplam görünüyor: ' + l); } } if (name) await p.screenshot({ path: `${out}/${n}-${name}-soru.png` });
    await p.waitForTimeout(1800); const links = (await st()).links; if (links > 1) { planOk++; chains++; if (name) await shot(name, 100); }
  };
  const toss = async () => {
    const h = (await st()).held, c2 = await p.evaluate(() => { const r = document.getElementById('crate').getBoundingClientRect(); return { x: r.x + r.width * 0.86, y: r.y + 10 }; });
    await p.touchscreen.tap(c2.x, c2.y); await p.waitForTimeout(400); if ((await st()).held !== h) { tossOk++; return; } // ilk dokunuş yalnız halkayı taşır; halka zaten oradaysa atar
    await shot('halka', 100);
    const g = await p.evaluate(() => { const r = document.getElementById('ghost').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await p.touchscreen.tap(c2.x, c2.y); await p.waitForTimeout(1500); if ((await st()).held === h) return; tossOk++;
    const rest = await p.evaluate((i) => { const q = __SM__.sahne.get(i); return q && { x: q.x, y: q.y }; }, h); if (rest) tossOff = Math.max(tossOff, Math.round(Math.hypot(rest.x - g.x, rest.y - g.y)));
  };
  let deck = '';
  for (let k = 0; k < 500; k++) {
    await p.waitForTimeout(120);
    const s = await st(); cut = Math.max(cut, await slateCut()); maxCrate = Math.max(maxCrate, s.n); overlaps = Math.max(overlaps, await overlap()); tagHit = Math.max(tagHit, await tagOverlap());
    if (s.step === 'lesson') { await shot(`ders-${s.li}-${k}`, 700); console.log(n, 'kart', JSON.stringify(await cardGap())); await tap('learn'); await p.waitForTimeout(150); continue; }
    if (s.step === 'end') { await shot(`son-${s.li}`); if (s.li === 3) break; await tap('onward'); await p.waitForTimeout(250); continue; }
    if (!seen.has(`bolum-${s.li}`)) {
      await shot(`bolum-${s.li}`, 1700);
      if (s.step === 'play') {
        const q = await plan(); if (q) await playPlan(q, `zincir-${s.li}`, s.li === 1);
        await toss(); overlaps = Math.max(overlaps, await overlap()); await shot(`atildi-${s.li}`, 200);
        // Yanlış meyveyi teraziye koy: açıklama ekranda kalmalı.
        for (let i = 0; i < 40 && (await st()).good.match(/^(up|down|arm)/); i++) { const g = (await st()).good; await tap(g); if (g === 'arm') await shot(`carklar-kuruldu`, 200); }
        const bad = await p.evaluate(() => { const g = __GA__.state(), v = g.tasks[g.ti].v; return g.items.find((x) => !x.held && x.t !== v)?.id; });
        if ((await st()).sel === null) { await tap('f-' + bad); await tap('scale'); await p.waitForTimeout(300); scaleText = await p.textContent('#goal'); await p.screenshot({ path: `${out}/${n}-tarti-yanlis-${s.li}.png` }); if (!scaleText.startsWith('Terazi')) errs.push('yanlış tartı yazısı: ' + scaleText); }
        continue;
      }
    }
    if (s.wantK === 'h') await shot('yuzluk-siparis', 400);
    if (await p.isVisible('#quiz')) { await shot(`soru-${s.li}`, 300); const q = await p.evaluate(() => { const z = __GA__.state().quiz; return z && 'say-' + z.options.indexOf(z.t); }); if (q) await tap(q); await shot(`soru-cevap-${s.li}`, 300); continue; }
    if (await p.evaluate(() => __GA__.state().lit)) await shot(`fener-${s.li}`, 300);
    if (s.good.match(/^(up|down|arm)/)) await shot(`carklar-${s.li}`, 300);
    if (s.sel !== null) await shot(`secili-${s.li}`, 500);
    if (s.bad && !wrong.has(s.li)) { wrong.add(s.li); await tap(s.bad); await shot(`yanlis-${s.li}`, 800); if (s.li === 0) { await p.evaluate(() => { window.__spoken.length = 0; }); await p.tap('#listen'); await p.waitForTimeout(200); console.log(n, 'dinle:', JSON.stringify(await p.evaluate(() => window.__spoken.slice(-1)))); } continue; }
    // Her yeni kasada planlanan zinciri dene.
    if (s.step === 'play' && s.sel === null && deck !== `${s.li}:${s.ti}:${s.tries}`) { deck = `${s.li}:${s.ti}:${s.tries}`; const q = await plan(); if (q) { await p.waitForTimeout(1200); await playPlan(q, null, drags < 4); continue; } }
    if (s.step === 'basket' && s.good === 'bell') await shot(`raf-${s.li}`, 700);
    // Rafa/tepsiye sürükleyerek koy, birini aşağı sürükleyip geri al.
    if (s.step === 'basket' && s.good.startsWith('f-') && rafDrag < (s.li === 2 ? 3 : 6)) {
      const q = await at(s.good), c2 = await p.evaluate(() => { const r = document.getElementById('crate').getBoundingClientRect(); return { x: r.x + r.width / 2, up: r.y + r.height * 0.25, down: r.y + r.height * 0.85 }; });
      const size = () => p.evaluate(() => __GA__.state().scale.length), before = await size();
      if (q && q.top === s.good) {
        rafDrag++; await dragTo(q, { x: c2.x, y: c2.up }); if (await size() !== before) rafOk++; await p.waitForTimeout(500);
        if (rafDrag === 1 || rafDrag === 4) { const u = await at(s.good), was = await size(); if (u && u.top === s.good) { rafDrag++; await dragTo(u, { x: u.x, y: c2.down }); if (await size() < was) rafOk++; await p.waitForTimeout(500); } }
        continue;
      }
    }
    // Birleşmeyi bir kez de sürükleyerek yap.
    if (s.step === 'play' && s.sel === null && s.good.startsWith('f-') && drags < 3) {
      const a = await at(s.good);
      if (a && a.top === s.good) {
        await tap(s.good); await p.waitForTimeout(100); const g = (await st()).good; const b2 = await at(g);
        if (g.startsWith('f-') && b2 && b2.top === g) { await tap(s.good); await p.waitForTimeout(100); const from = await at(s.good), to = await at(g), before = (await st()).n + ((await st()).held ? 1 : 0); drags++; await dragTo(from, to); const after = await st(); if (after.n + (after.held ? 1 : 0) < before || after.links) dragOk++; }
      }
    } else await tap(s.good);
    await p.waitForTimeout(150);
    const a = await st();
    if (a.links) { await shot(`birlesti-${s.li}`, 60); await p.waitForTimeout(900); }
    await p.waitForTimeout(900);
    const d = await st(); if (d.ti !== s.ti) await shot(`satildi-${s.li}`, 100);
  }
  const e = await st(); if (e.step !== 'end' || e.li !== 3) errs.push('bitmedi ' + JSON.stringify(e));
  const ft = await p.evaluate(() => new Promise((ok) => { const t = []; let l = performance.now(); const g = (x) => { t.push(x - l); l = x; if (t.length < 120) requestAnimationFrame(g); else { t.sort((a, b) => a - b); ok({ orta: +t[60].toFixed(1), p95: +t[113].toFixed(1), ...__SM__.info() }); } }; requestAnimationFrame(g); }));
  await p.tap('#gear'); await shot('ayar', 200); await p.tap('#map'); await shot('harita', 200);
  console.log(n, 'dokunuş', taps, 'boşa', lost, 'üstü kapalı', covered, 'sürükleme', `${dragOk}/${drags}`, 'atış', tossOk, 'halkadan sapma px', tossOff, 'raf sürükleme', `${rafOk}/${rafDrag}`, 'planlı zincir', `${planOk}/${planTried}`, 'yan alan örtüşmesi', overlaps, 'etiket binmesi px', tagHit, 'kasada en çok', maxCrate, 'tahta kesik px', cut, 'soru', asks, 'sızan', askLeak, 'en küçük hedef', Math.round(minW), 'x', Math.round(minH), 'yazı', minFont);
  console.log(n, 'süre', Math.round((Date.now() - begin) / 1000), 'sn; kare', JSON.stringify(ft), 'hata', errs.length, errs.slice(0, 4)); bad += errs.length; await c.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
