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
  const changed = () => p.evaluate(() => JSON.stringify([__GA__.state().turn, __GA__.state().sel, __GA__.state().scale.length]));
  const tap = async (id) => {
    const q = await at(id); if (!q) { errs.push('hedef yok ' + id); await p.evaluate((i) => __GA__.step(i), id); return; }
    minW = Math.min(minW, q.w); minH = Math.min(minH, q.h); if (id.startsWith('f-')) minFont = Math.min(minFont, q.font);
    if (q.top !== id) { covered++; await p.evaluate((i) => __GA__.step(i), id); return; }
    const before = await changed(); taps++; await p.touchscreen.tap(q.x, q.y); await p.waitForTimeout(60);
    if (await changed() === before) { await p.waitForTimeout(900); if (await changed() === before) { lost++; errs.push('dokunuş boşa ' + id); await p.evaluate((i) => __GA__.step(i), id); } }
  };
  const cdp = await c.newCDPSession(p);
  const dragTo = async (a, b) => { const send = (type, pt) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [pt] : [] }); await send('touchStart', a); for (let i = 1; i <= 8; i++) await send('touchMove', { x: a.x + (b.x - a.x) * i / 8, y: a.y + (b.y - a.y) * i / 8 }); await send('touchEnd'); await p.waitForTimeout(300); };
  const wrong = new Set(), begin = Date.now(); let drags = 0, dragOk = 0, tossOk = 0, chains = 0, maxCrate = 0;
  for (let k = 0; k < 500; k++) {
    await p.waitForTimeout(120);
    const s = await st(); maxCrate = Math.max(maxCrate, s.n);
    if (s.step === 'lesson') { await shot(`ders-${s.li}-${k}`, 700); await tap('learn'); await p.waitForTimeout(150); continue; }
    if (s.step === 'end') { await shot(`son-${s.li}`); if (s.li === 3) break; await tap('onward'); await p.waitForTimeout(250); continue; }
    if (!seen.has(`bolum-${s.li}`)) {
      await shot(`bolum-${s.li}`, 1700);
      if (s.step === 'play') { // boş yere dokun: manav meyveyi atar
        const c2 = await p.evaluate(() => { const r = document.getElementById('crate').getBoundingClientRect(); return { x: r.x + r.width * 0.82, y: r.y + 8 }; });
        const b4 = await st(); await p.touchscreen.tap(c2.x, c2.y); await p.waitForTimeout(160); if (s.li === 0) await p.screenshot({ path: `${out}/${n}-atis.png` }); await p.waitForTimeout(700);
        const af = await st(); if (af.held !== b4.held) tossOk++;
        continue;
      }
    }
    if (s.wantK === 'h') await shot('yuzluk-siparis', 400);
    if (s.sel !== null) await shot(`secili-${s.li}`, 500);
    if (s.bad && !wrong.has(s.li)) { wrong.add(s.li); await tap(s.bad); await shot(`yanlis-${s.li}`, 800); if (s.li === 0) { await p.evaluate(() => { window.__spoken.length = 0; }); await p.tap('#listen'); await p.waitForTimeout(200); console.log(n, 'dinle:', JSON.stringify(await p.evaluate(() => window.__spoken.slice(-1)))); } continue; }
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
    if (a.links) await shot(`birlesti-${s.li}`, 60);
    await p.waitForTimeout(900);
    const d = await st(); if (d.links > 1) { chains++; await shot(`zincir-${s.li}`, 100); } if (d.ti !== s.ti) await shot(`satildi-${s.li}`, 100);
  }
  const e = await st(); if (e.step !== 'end' || e.li !== 3) errs.push('bitmedi ' + JSON.stringify(e));
  const ft = await p.evaluate(() => new Promise((ok) => { const t = []; let l = performance.now(); const g = (x) => { t.push(x - l); l = x; if (t.length < 120) requestAnimationFrame(g); else { t.sort((a, b) => a - b); ok({ orta: +t[60].toFixed(1), p95: +t[113].toFixed(1), ...__SM__.info() }); } }; requestAnimationFrame(g); }));
  await p.tap('#gear'); await shot('ayar', 200); await p.tap('#map'); await shot('harita', 200);
  console.log(n, 'dokunuş', taps, 'boşa', lost, 'üstü kapalı', covered, 'sürükleme', `${dragOk}/${drags}`, 'atış', tossOk, 'zincir', chains, 'kasada en çok', maxCrate, 'en küçük hedef', Math.round(minW), 'x', Math.round(minH), 'yazı', minFont);
  console.log(n, 'süre', Math.round((Date.now() - begin) / 1000), 'sn; kare', JSON.stringify(ft), 'hata', errs.length, errs.slice(0, 4)); bad += errs.length; await c.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
