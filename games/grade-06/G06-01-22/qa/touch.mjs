// Gerçek dokunuşla oynama: ilk atış parmakla çek-bırak (CDP touch), gerisi görünür düğmelere dokunma.
// Her bölümün maçında bir kez bilerek yanlış seçim yapılır (on maç), her yeni L05–L10 adım türünde de bir kez yanlış iş.
// Kullanım (depo kökünden, sira.sh browser ile): node games/grade-06/G06-01-22/qa/touch.mjs [seed]
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';

const dir = join(import.meta.dirname, '..'), game = join(dir, 'game'), shots = join(import.meta.dirname, 'shots');
mkdirSync(shots, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = normalize(join(game, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!p.startsWith(game) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const seed = Number(process.argv[2] || 3);
const browser = await chromium.launch();
const report = [];
for (const [w, h] of [[1400, 876], [1280, 560]].filter(([w]) => !process.env.SIZE || String(w) === process.env.SIZE)) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'tr-TR' });
  const page = await ctx.newPage(), errors = [], problems = new Set();
  page.on('pageerror', (e) => errors.push(String(e.message)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=${seed}&mute`);
  await page.waitForFunction(() => window.__GA__ && document.querySelector('[data-ga-action]')).catch((e) => { console.log(errors); throw e; });
  await page.waitForTimeout(700);
  const shot = (name) => page.screenshot({ path: join(shots, `${w}x${h}-${name}.png`) });
  await shot('01-acilis');
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  // topun ekrandaki yeri: kesik çizgili halka; yerleşim hesabı main.js ile aynı
  const ball = await page.evaluate(() => {
    const c = document.getElementById('court').getBoundingClientRect(), R = window.GAME_RULES, p = R.PLAYERS.diken;
    const world = document.getElementById('world'), W = world.clientWidth, H = world.clientHeight, floorAt = H - (H < 560 ? 84 : 100);
    const s = Math.min(W / 1180, floorAt / (R.COURT.floorY - 90));
    return { x: c.left + (W - 1280 * s) / 2 + p.x * s, y: c.top + floorAt - R.COURT.floorY * s + p.y * s };
  });
  const state = () => page.evaluate(() => { const S = window.__GA__.state(); return { seq: S.shotSeq || 0, shot: S.lastShot && { aim: S.lastShot.aim, pull: S.lastShot.pull, made: S.lastShot.made } }; });
  async function drag(from, to, name) {
    await touch('touchStart', from.x, from.y);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); await page.waitForTimeout(30); }
    if (name) await shot(name);
    await touch('touchEnd');
  }
  const flying = () => page.evaluate(() => document.getElementById('goal').textContent === 'Top havada, izle.');
  // uçuş sırasında sonuç, kart ya da açık düğme görünmemeli
  async function watchFlight(name) {
    if (!(await flying())) return;
    await page.waitForTimeout(350);
    const leak = await page.evaluate(() => ({ fb: document.getElementById('feedback').textContent, open: [...document.querySelectorAll('#controls button')].filter((b) => !b.disabled).length }));
    if (await flying()) {
      if (leak.fb) problems.add(`${name}: uçuşta geri bildirim "${leak.fb}"`);
      if (leak.open) problems.add(`${name}: uçuşta ${leak.open} açık düğme`);
    }
    if (name) await shot(`${name}-ucus`);
    await page.waitForTimeout(650);
    if (name) await shot(`${name}-sepet`);
    await page.waitForFunction(() => document.getElementById('goal').textContent !== 'Top havada, izle.', null, { timeout: 30000 });
  }
  const centre = async (sel) => { const r = await page.locator(sel).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
  async function firstTap(label) {
    if (await flying()) return;
    await page.tap('#mapOpen');
    if (!(await page.evaluate(() => document.getElementById('map').open))) problems.add(`${label} ilk dokunuş kayboldu`);
    await page.evaluate(() => document.getElementById('map').close());
  }
  // ters yöne (ileri-yukarı) çekiş atış üretmemeli
  await drag(ball, { x: ball.x + 90, y: ball.y - 70 }, '00-ters');
  if ((await state()).seq) problems.add('ters yöne çekiş atış üretti');
  const d = 24 + 5 * 18, rad = 52 * Math.PI / 180;
  await drag(ball, { x: ball.x - d * Math.cos(rad), y: ball.y + d * Math.sin(rad) }, '02-cekis');
  const first = (await state()).shot;
  const firstShotMs = Date.now() - t0;
  if (!first) problems.add('parmakla çek-bırak atış üretmedi');
  await watchFlight('03-ilk');
  await firstTap('atış çekişinden sonra');
  await shot('04-kayit');
  const audit = () => page.evaluate(() => {
    const out = [];
    const vis = [...document.querySelectorAll('button[data-ga-action], #mute, #mapOpen')].filter((e) => e.checkVisibility({ visibilityProperty: true }));
    for (const e of vis) {
      e.scrollIntoView({ block: 'nearest' });
      const r = e.getBoundingClientRect(), id = e.dataset.gaAction || e.id;
      if (r.width < 47.5 || r.height < 47.5) out.push(`küçük ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`taşan ${id}`);
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!e.contains(hit)) out.push(`örtülü ${id} <- ${hit?.id || hit?.className}`);
    }
    const b = document.getElementById('board');
    for (const e of [b, ...b.querySelectorAll('.card.season, .zone, .bench, .sidecard, .stemboard, .walls, .wallbig, .dotbin')]) if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) out.push(`kayan ${e.className || e.id} +${e.scrollHeight - e.clientHeight}/${e.scrollWidth - e.clientWidth}`);
    const br = b.getBoundingClientRect(), cr = document.getElementById('coach').getBoundingClientRect(), ct = document.getElementById('controls').getBoundingClientRect();
    // L05 salonunda pano görünmez bir dokunma katmanıdır (ekranı bilerek kaplar); nesneleri yukarıdaki örtülme denetimi tarar
    if (b.checkVisibility() && b.childElementCount && !b.classList.contains('hall')) {
      if (br.top < cr.bottom - 1) out.push(`pano alt yazıya biniyor ${Math.round(cr.bottom - br.top)}`);
      if (br.bottom > ct.top + 1) out.push(`pano denetimlere biniyor ${Math.round(br.bottom - ct.top)}`);
    }
    return out;
  });
  const seen = new Set(), wrongDone = new Set(), wrongMatches = {};
  let taps = 0, n = 5; const dragged = new Set();
  const press = async (id) => { await page.tap(`[data-ga-action="${id}"]`, { timeout: 15000 }); await watchFlight(''); taps++; };
  // uzun sezon kuyrukta parça parça koşar: FROM/TO bölüm sırası (0–9)
  const FROM = Number(process.env.FROM || 0), TO = Number(process.env.TO || 9);
  if (FROM) { await page.evaluate((li) => { const snap = window.__GA__.snapshot(), x = JSON.parse(JSON.stringify(window.__GA__.state())); x.unlocked = li; window.GAME_RULES.jumpTo(x, li); window.__GA__.restore({ ...snap, ...x, events: [] }); }, FROM); await page.waitForTimeout(700); }
  for (; taps < 4000; taps++) {
    const st = await page.evaluate(() => {
      const S = window.__GA__.state(), R = window.GAME_RULES;
      if (S.done) return { done: true };
      const good = [...R.goodActions(S)][0], step = R.step(S);
      // bilerek yanlış iş: adımın türüne göre dokunulacak düğmeler
      const match = S.ti === R.level(S).count - 1, acts = window.__GA__.legalActions().map((a) => a.id);
      let spoil = null;
      if (!S.waitGo && S.li < 4) { if (match && ['line', 'choose'].includes(step.k)) spoil = [acts.find((a) => /^(line|pick)-/.test(a) && !R.goodActions(S).has(a))]; }
      else if (!S.waitGo) {
        if (step.k === 'court' && good === 'run') spoil = [`sel-${Object.keys(S.plan)[0]}`, 'spot-bench', 'run'];
        // sıra önemsiz: yanlış defter için bütün atışlar tek bölgeye yazılır
        if (step.k === 'watch' && S.at === 0) spoil = step.seq.map(() => 'rec-far');
        if (step.k === 'guard' && S.guards.length === 0) { const top = R.season.topZones(step.seq); spoil = [...R.season.SPOTS.filter((z) => (top.length === 0 ? z === 'far' : top.length === 3 || !top.includes(z))).map((z) => `zone-${z}`), 'run']; }
        if (step.k === 'wall' && !S.made.walls[0].placed.length) spoil = [...step.walls.flatMap((w, i) => w.v.map((v, k) => `col-${i}-${i || k ? v : (v + 1) % 6}`)), 'run'];
        if (step.k === 'stem' && !S.made.stems[0].hung.length) spoil = [...step.sets.flatMap((w, i) => w.v.map((v, k) => `stem-${i}-${i || k ? Math.floor(v / 10) : (Math.floor(v / 10) + 1) % 5}`)), 'run'];
        if (step.k === 'beam' && S.pivot === null) { const want = step.mode === 'add' ? step.answer : step.target; spoil = [`at-${want >= 5 ? (want - 2) * 2 : (want + 2) * 2}`, 'run']; }
        if (step.k === 'hall' && step.kind === 'match') spoil = [`sel-${step.best}`, `spot-${['far', 'line', 'near'].find((z) => z !== step.open)}`, 'run'];
        if (step.k === 'who') spoil = [`line-${R.season.candidates(S).find((p) => p !== step.best)}`];
      }
      return { good, spoil, match, sig: `L${S.li + 1}T${S.ti + 1}-${S.si}-${step.k}-${S.waitGo ? 'devam' : S.sub || ''}`, k: step.k, li: S.li, seq: S.shotSeq || 0 };
    });
    if (st.done || st.li > TO) break;
    const fresh = !seen.has(st.sig);
    if (fresh) {
      seen.add(st.sig);
      await page.waitForTimeout(st.k === 'say' ? 2400 : 250);
      (await audit()).forEach((p) => problems.add(`${st.sig}: ${p}`));
      await shot(`${String(n++).padStart(3, '0')}-${st.sig}`);
    }
    // on maçın her birinde bir kez yanlış seçim; diğer adımlarda her bölüm ve tür için bir kez yanlış iş
    const key = st.match && ['line', 'choose', 'who', 'guard', 'hall'].includes(st.k) ? `mac-${st.li}` : st.li >= 4 ? `${st.li}-${st.k}` : null;
    if (st.spoil && st.spoil[0] && key && !wrongDone.has(key)) {
      wrongDone.add(key);
      for (const id of st.spoil) await press(id);
      await page.waitForTimeout(400);
      (await audit()).forEach((p) => problems.add(`${st.sig} yanlış: ${p}`));
      await shot(`${String(n++).padStart(3, '0')}-${st.sig}-yanlis`);
      if (key.startsWith('mac-')) wrongMatches[`L${st.li + 1}`] = await page.evaluate(() => document.getElementById('feedback').textContent);
      continue;
    }
    const sel = `[data-ga-action="${st.good}"]`, kind = st.good.split('-')[0];
    const place = kind === 'spot' && st.k === 'court';
    if (place && !dragged.has('yer')) {
      dragged.add('yer');
      const who = await page.evaluate(() => window.__GA__.state().sel);
      await page.tap(`[data-ga-action="sel-${who}"]`);
      const from = await centre(`[data-ga-action="sel-${who}"]`), to = await centre(`[data-drop="${st.good}"]`);
      await drag(from, { x: to.x, y: to.y + 60 }, `${String(n++).padStart(3, '0')}-surukle-yer`);
      await page.waitForTimeout(150);
      if (await page.evaluate((v) => `spot-${window.__GA__.state().plan[v[0]]?.spot || 'bench'}` !== v[1], [who, st.good])) problems.add(`${st.sig}: oyuncu sürükleme ${st.good} yapmadı`);
      await firstTap(`${st.sig}: oyuncu sürüklemesinden sonra`);
      continue;
    }
    const isDrag = st.k !== 'hall' && !(await page.evaluate(() => document.getElementById('world').classList.contains('hall'))) && (['pick', 'line'].includes(kind) && st.good !== 'pick-tie' || ['proof', 'limit', 'say'].includes(kind));
    if (isDrag && !dragged.has(kind)) {
      dragged.add(kind);
      const from = await centre(sel);
      const to = await centre(st.k === 'who' ? '#line' : ['pick', 'line'].includes(kind) ? '#drop' : '#spiker');
      await drag(from, to, `${String(n++).padStart(3, '0')}-surukle-${kind}`);
      await page.waitForTimeout(120);
      const moved = await page.evaluate((id) => !window.__GA__.legalActions().some((a) => a.id === id), st.good);
      if (!moved) problems.add(`${st.sig}: sürükleme ${st.good} yapmadı`);
      // sürüklemeden hemen sonraki ilk dokunuş kaybolmamalı
      await firstTap(`${st.sig}: ${kind} sürüklemesinden sonra`);
    } else {
      // L05: defter kapalıyken sayfa düğmesi yoktur
      if (st.k === 'hall' && kind === 'note') { await page.locator('.bookbtn').first().waitFor({ state: 'visible', timeout: 20000 }); if (!(await page.locator(sel).count())) await page.tap('.bookbtn'); }
      // “Hızlandır” atışmayı sonuna kadar oynatır: bir kez dokunulur, atışlar bitene dek beklenir
      if (st.good === 'raced') {
        await page.tap(sel, { timeout: 5000 }).catch(() => {});
        await page.waitForFunction(() => window.__GA__.state().h.phase !== 'race' || window.__GA__.state().h.half && !window.__GA__.state().h.guess && document.querySelector('[data-ga-action="raced"]:not([disabled])'), null, { timeout: 30000 });
        continue;
      }
      await page.tap(sel, { timeout: 20000 }).catch(async (e) => {
        console.log('TAKILDI', st, errors, await page.evaluate(() => [...document.querySelectorAll('[data-ga-action]')].map((x) => x.dataset.gaAction)));
        throw e;
      });
    }
    const after = await state();
    if (after.seq !== st.seq) await watchFlight(st.k === 'play' && !seen.has(`mac${st.li}`) ? (seen.add(`mac${st.li}`), `${String(n++).padStart(2, '0')}-mac-L${st.li + 1}`) : '');
  }
  await page.waitForTimeout(2500);
  (await audit()).forEach((p) => problems.add(`son: ${p}`));
  await shot(`${String(n++).padStart(2, '0')}-son`);
  const done = await page.evaluate(() => window.__GA__.status());
  report.push({ viewport: `${w}x${h}`, seed, firstShot: first, firstShotMs, taps, status: done, wrongMatches, errors, problems: [...problems] });
  await ctx.close();
}
await browser.close(); server.close();
writeFileSync(join(import.meta.dirname, `touch-report${process.env.SIZE ? `-${process.env.SIZE}` : ''}${process.env.FROM || process.env.TO ? `-b${process.env.FROM || 0}` : ''}.json`), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
process.exit(report.some((r) => r.status !== 'won' || r.errors.length || r.problems.length || !r.firstShot || Object.keys(r.wrongMatches).length !== 10) ? 1 : 0);
