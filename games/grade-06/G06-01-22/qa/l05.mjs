// L05 “Koçun derdi”: gerçek dokunuşla iki boyda oynanır. Her görevde önce bilerek yanlış yol, sonra doğru yol.
// Kullanım (depo kökünden, sira.sh browser ile): node games/grade-06/G06-01-22/qa/l05.mjs [seed]
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';

const game = join(import.meta.dirname, '..', 'game'), shots = join(import.meta.dirname, 'shots', 'l05');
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
  const page = await ctx.newPage(), errors = [], problems = new Set(), cdp = await ctx.newCDPSession(page);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=${seed}&mute`);
  await page.waitForFunction(() => window.__GA__);
  await page.evaluate(() => { const S = window.__GA__.snapshot(); const x = JSON.parse(JSON.stringify(window.__GA__.state())); x.unlocked = 4; window.GAME_RULES.jumpTo(x, 4); window.__GA__.restore({ ...S, ...x, events: [] }); });
  await page.waitForTimeout(400);
  let n = 0;
  const audit = () => page.evaluate(() => {
    const out = [];
    for (const e of [...document.querySelectorAll('#board button, #controls button, #mute, #mapOpen')].filter((b) => b.checkVisibility() && !b.disabled)) {
      const r = e.getBoundingClientRect(), id = e.dataset.gaAction || e.id || e.className;
      if (r.width < 47.5 || r.height < 47.5) out.push(`küçük ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`taşan ${id}`);
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!e.contains(hit)) out.push(`örtülü ${id} <- ${hit?.className || hit?.id}`);
    }
    const box = (s) => [...document.querySelectorAll(s)].map((e) => [e.className || e.id, e.getBoundingClientRect()]);
    const solid = box('#coach, .counter, .nbook, .question, .tocoach');
    for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
      const [a, p] = solid[i], [b, q] = solid[j];
      if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(`üst üste ${a} / ${b}`);
    }
    return out;
  });
  const state = () => page.evaluate(() => { const S = window.__GA__.state(), R = window.GAME_RULES, x = S.task.steps[0]; return { li: S.li, ti: S.ti, kind: S.task.kind, go: S.waitGo, h: S.h, st: S.task.hall ? { kind: x.kind, who: x.who, zone: x.zone, measure: x.measure, target: x.target } : null, good: [...R.goodActions(S)][0], mastery: S.mastery }; });
  const idle = () => page.waitForFunction(() => document.getElementById('goal').textContent !== 'Top havada, izle.', null, { timeout: 30000 });
  const shot = async (name, check = true) => {
    if (check) (await audit()).forEach((p) => problems.add(`${name}: ${p}`));
    await page.screenshot({ path: join(shots, `${w}x${h}-${String(n++).padStart(2, '0')}-${name}.png`) });
  };
  const centre = async (sel) => { const r = await page.locator(sel).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
  const touch = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
  async function drag(from, to, name) {
    await touch('touchStart', from);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', { x: from.x + (to.x - from.x) * i / 8, y: from.y + (to.y - from.y) * i / 8 }); await page.waitForTimeout(25); }
    if (name) await shot(name, false);
    await touch('touchEnd');
    await page.waitForTimeout(80);
  }
  let taps = 0, dragged = 0;
  const tap = async (id) => { await page.tap(`[data-ga-action="${id}"]`, { timeout: 8000 }); taps++; };
  /** Atışları izlerken bir kare al, bitmesini bekle. */
  async function watch(name) {
    await page.waitForTimeout(60);
    if (/g6/.test(name) && !seen.includes('rakip')) { seen.push('rakip'); await page.waitForTimeout(300); await shot('g6-rakip-kosuyor', false); }
    if (await page.evaluate(() => document.getElementById('goal').textContent === 'Top havada, izle.')) { await page.waitForTimeout(1500); await shot(`${name}-atislar`, false); }
    await idle(); await page.waitForTimeout(150);
  }
  const wrongDone = new Set();
  const seen = [];
  for (let guard = 0; guard < 300; guard++) {
    await watch(`g${(await state()).ti + 1}`);
    let s = await state();
    if (s.li !== 4) break;
    const label = `g${s.ti + 1}-${s.st.kind}`;
    if (s.go) { await shot(`${label}-sonuc${s.h.phase === 'done' && !wrongDone.has(`${s.ti}-ok`) ? '' : ''}`); await tap('go'); continue; }
    if (s.h.phase === 'set' && !seen.includes(label)) {
      seen.push(label);
      await shot(`${label}-dert`);
      // yanlış yol: veri isteyen dertte tahmin ya da yanlış tabela; bakılacak dertte yanlış oyuncu
      if (!wrongDone.has(s.ti)) {
        wrongDone.add(s.ti);
        if (s.st.kind === 'glance') {
          const other = ['diken', 'komur', 'sirik', 'zipir'].find((p) => p !== s.st.target);
          await tap(`sel-${other}`); await tap('coach');
        } else if (s.ti % 2) {
          await tap(`sel-${s.st.who[0]}`); await tap('coach');
        } else {
          for (const p of s.st.who) { await tap(`sel-${p}`); await tap(`spot-${s.st.zone}`); }
          await tap(`m-${['basket', 'rim', 'time'].find((m) => m !== s.st.measure)}`); await tap('run'); await watch(label);
        }
        await watch(label);
        await shot(`${label}-yanlis`);
        await tap('go');
        seen.pop();
        continue;
      }
    }
    // doğru yol
    s = await state();
    const [verb, arg] = s.good.split('-');
    if (s.h.phase === 'set' && verb === 'sel' && !s.h.plan[arg] && s.st.kind !== 'glance' && dragged < 2) {
      dragged++;
      const tile = await centre(`[data-ga-action="sel-${arg}"]`);
      // önce seçmeden sürükle: bölge zemininin üstüne bırak
      const floor = await page.evaluate((z) => { const t = [...document.querySelectorAll('.floortile')].find((e) => e.textContent === { far: 'Uzak', line: 'Çizgi', near: 'Pota dibi' }[z]).getBoundingClientRect(); return { x: t.x + t.width / 2, y: t.y + t.height / 2 }; }, s.st.zone);
      await drag(tile, floor, `${label}-surukle`);
      const after = await state();
      if (after.h.plan[arg] !== s.st.zone) problems.add(`${label}: sürükleme ${arg} yerleştirmedi`);
      continue;
    }
    if (s.h.phase === 'read' && !seen.includes(`${label}-defter`)) { seen.push(`${label}-defter`); await shot(`${label}-defter`); }
    if (s.good === 'run') await shot(`${label}-kuruldu`);
    if (s.good === 'coach') await shot(`${label}-secili`);
    await tap(s.good);
  }
  const end = await state();
  report.push({ viewport: `${w}x${h}`, seed, taps, dragged, level: end.li + 1, mastery: end.mastery['G06-01-22-L05'], errors, problems: [...problems] });
  await ctx.close();
}
await browser.close(); server.close();
writeFileSync(join(import.meta.dirname, 'l05-report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
process.exit(report.some((r) => r.level !== 6 || r.errors.length || r.problems.length) ? 1 : 0);
