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
    const world = document.getElementById('world'), W = world.clientWidth, H = world.clientHeight, floorAt = H - (H < 560 ? 92 : 112);
    const s = Math.min(W / 1180, floorAt / (R.COURT.floorY - 90));
    return { x: c.left + (W - 1280 * s) / 2 + p.x * s, y: c.top + floorAt - R.COURT.floorY * s + p.y * s };
  });
  const pull = 24 + 5 * 18;
  await touch('touchStart', ball.x, ball.y);
  for (let i = 1; i <= 8; i++) { await touch('touchMove', ball.x - pull * 0.8 * i / 8, ball.y + pull * 0.6 * i / 8); await page.waitForTimeout(30); }
  await shot('02-cekis');
  await touch('touchEnd');
  const first = await page.evaluate(() => { const s = window.__GA__.state(); return s.lastShot && { pull: s.lastShot.pull, made: s.lastShot.made }; });
  const firstShotMs = Date.now() - t0;
  if (!first) problems.add('parmakla çek-bırak atış üretmedi');
  await page.waitForTimeout(450); await shot('03-ucus');
  await page.waitForTimeout(1800); await shot('04-kayit');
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
    const br = b.getBoundingClientRect(), cr = document.getElementById('coach').getBoundingClientRect();
    if (b.childElementCount && br.bottom > cr.top + 1) out.push(`pano koç metnine biniyor ${Math.round(br.bottom - cr.top)}`);
    return out;
  });
  const seen = new Set();
  let wrongDone = new Set(), taps = 0, n = 5;
  for (; taps < 900; taps++) {
    const st = await page.evaluate(() => {
      const S = window.__GA__.state(), R = window.GAME_RULES;
      if (S.done) return { done: true };
      const good = [...R.goodActions(S)][0], step = R.step(S), acts = window.__GA__.legalActions();
      const wrong = acts.find((a) => !a.idle && a.id !== 'hint' && !R.goodActions(S).has(a.id))?.id;
      return { good, wrong, sig: `L${S.li + 1}T${S.ti + 1}-${step.k}-${S.sub || ''}`, k: step.k, li: S.li };
    });
    if (st.done) break;
    if (!seen.has(st.sig)) {
      seen.add(st.sig);
      await page.waitForTimeout(['shoot', 'last', 'say'].includes(st.k) ? 1900 : 250);
      (await audit()).forEach((p) => problems.add(`${st.sig}: ${p}`));
      await shot(`${String(n++).padStart(2, '0')}-${st.sig}`);
      // her seçmeli adım türünde bir kez bilerek yanlış cevap: açıklama ekranı
      if (['mark', 'compare', 'line', 'proof', 'say'].some((x) => st.sig.includes(x)) && !wrongDone.has(st.k + st.li) && st.wrong) {
        wrongDone.add(st.k + st.li);
        await page.tap(`[data-ga-action="${st.wrong}"]`);
        await page.waitForTimeout(250);
        (await audit()).forEach((p) => problems.add(`${st.sig} yanlış: ${p}`));
        await shot(`${String(n++).padStart(2, '0')}-${st.sig}-yanlis`);
        continue;
      }
    }
    await page.tap(`[data-ga-action="${st.good}"]`, { timeout: 20000 }).catch(async (e) => {
      console.log('TAKILDI', st, errors, await page.evaluate(() => ({ dom: [...document.querySelectorAll('[data-ga-action]')].map((x) => x.dataset.gaAction), s: (({ cols, held, unit, li, ti, si }) => ({ cols, held, unit, li, ti, si }))(window.__GA__.state()) })));
      throw e;
    });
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
