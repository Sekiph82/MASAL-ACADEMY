// Gerçek dokunuşla oynama: ilk atış parmakla çek-bırak (CDP touch), gerisi görünür düğmelere dokunma.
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
for (const [w, h] of [[1400, 876], [1280, 560]]) {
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
    const vis = [...document.querySelectorAll('button[data-ga-action], #mute, #mapOpen')].filter((e) => e.checkVisibility());
    for (const e of vis) {
      e.scrollIntoView({ block: 'nearest' });
      const r = e.getBoundingClientRect(), id = e.dataset.gaAction || e.id;
      if (r.width < 47.5 || r.height < 47.5) out.push(`küçük ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`taşan ${id}`);
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!e.contains(hit)) out.push(`örtülü ${id} <- ${hit?.id || hit?.className}`);
    }
    const b = document.getElementById('board');
    if (b.scrollHeight > b.clientHeight + 2) out.push(`pano kayıyor +${b.scrollHeight - b.clientHeight}`);
    const br = b.getBoundingClientRect(), cr = document.getElementById('coach').getBoundingClientRect(), ct = document.getElementById('controls').getBoundingClientRect();
    if (b.checkVisibility() && b.childElementCount) {
      if (br.top < cr.bottom - 1) out.push(`pano alt yazıya biniyor ${Math.round(cr.bottom - br.top)}`);
      if (br.bottom > ct.top + 1) out.push(`pano denetimlere biniyor ${Math.round(br.bottom - ct.top)}`);
    }
    return out;
  });
  const seen = new Set();
  let wrongDone = new Set(), taps = 0, n = 5, dragged = new Set();
  for (; taps < 3000; taps++) {
    const st = await page.evaluate(() => {
      const S = window.__GA__.state(), R = window.GAME_RULES;
      if (S.done) return { done: true };
      const good = [...R.goodActions(S)][0], step = R.step(S), acts = window.__GA__.legalActions();
      const wrong = acts.find((a) => !a.idle && !['hint', 'go'].includes(a.id) && !R.goodActions(S).has(a.id))?.id;
      return { good, wrong, sig: `L${S.li + 1}T${S.ti + 1}-${step.k}-${S.waitGo ? 'devam' : S.sub || ''}`, k: step.k, li: S.li, seq: S.shotSeq || 0 };
    });
    if (st.done) break;
    if (!seen.has(st.sig)) {
      seen.add(st.sig);
      await page.waitForTimeout(st.k === 'say' ? 2400 : 400);
      (await audit()).forEach((p) => problems.add(`${st.sig}: ${p}`));
      await shot(`${String(n++).padStart(2, '0')}-${st.sig}`);
      // her seçmeli adım türünde bir kez bilerek yanlış cevap: açıklama ekranı
      if (['mark', 'compare', 'choose', 'line', 'proof', 'limit', 'say', 'audit', 'table'].slice(0, -1).some((x) => st.sig.includes(x)) && !st.sig.includes('devam') && !wrongDone.has(st.k + st.li) && st.wrong) {
        wrongDone.add(st.k + st.li);
        await page.tap(`[data-ga-action="${st.wrong}"]`);
        await watchFlight('');
        await page.waitForTimeout(300);
        (await audit()).forEach((p) => problems.add(`${st.sig} yanlış: ${p}`));
        await shot(`${String(n++).padStart(2, '0')}-${st.sig}-yanlis`);
        continue;
      }
    }
    const sel = `[data-ga-action="${st.good}"]`, kind = st.good.split('-')[0];
    const isDrag = (['pick', 'line'].includes(kind) && st.good !== 'pick-tie') || ['proof', 'limit', 'say'].includes(kind);
    if (isDrag && !dragged.has(kind)) {
      dragged.add(kind);
      const from = await centre(sel);
      const to = await centre(['pick', 'line'].includes(kind) ? '#drop' : '#spiker');
      await drag(from, to, `${String(n++).padStart(2, '0')}-surukle-${kind}`);
      await page.waitForTimeout(120);
      const moved = await page.evaluate((id) => !window.__GA__.legalActions().some((a) => a.id === id), st.good);
      if (!moved) problems.add(`${st.sig}: sürükleme ${st.good} yapmadı`);
      // sürüklemeden hemen sonraki ilk dokunuş kaybolmamalı
      await firstTap(`${st.sig}: ${kind} sürüklemesinden sonra`);
    } else {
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
  report.push({ viewport: `${w}x${h}`, seed, firstShot: first, firstShotMs, taps, status: done, errors, problems: [...problems] });
  await ctx.close();
}
await browser.close(); server.close();
writeFileSync(join(import.meta.dirname, 'touch-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
process.exit(report.some((r) => r.status !== 'won' || r.errors.length || r.problems.length || !r.firstShot) ? 1 : 0);
