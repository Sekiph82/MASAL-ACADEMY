// L05 yerleşim denetimi, iki boyda: (1) su şişesi her sahip × sargılı komşu birleşiminde yalnız sahibinin
// üstünde ve görünür; (2) her atış yerinde 3 ve 4 oyuncu (savunmalı ve boş yerde) tutulabilir, savunmacı
// ve boş yer seçilir. Kullanım (depo kökünden, sira.sh browser ile): node games/grade-06/G06-01-22/qa/l05-layout.mjs
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';

const game = join(import.meta.dirname, '..', 'game'), shots = join(import.meta.dirname, 'shots', 'l05-layout');
// eski görüntüler koşu başında silinmez: yarıda kalan koşu klasörü boşaltmasın (sonda ayıklanır)
mkdirSync(shots, { recursive: true });
const began = Date.now();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = normalize(join(game, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!p.startsWith(game) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch();
const IDS = ['diken', 'sirik', 'komur', 'zipir'], report = [];
for (const [w, h] of [[1400, 876], [1280, 560]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'tr-TR' })).newPage();
  const errors = [], problems = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=3&mute&fast`);
  await page.waitForFunction(() => window.__GA__);
  await page.evaluate(() => { const snap = window.__GA__.snapshot(); const x = JSON.parse(JSON.stringify(window.__GA__.state())); x.unlocked = 4; x.blockShown = true; window.GAME_RULES.jumpTo(x, 4); window.__base = { ...snap, ...x, events: [] }; });
  const set = (patch) => page.evaluate((patch) => {
    const x = JSON.parse(JSON.stringify(window.__base)), st = x.task.steps[0];
    Object.assign(st, patch.st);
    Object.assign(x.h, { phase: 'set', plan: {}, who: [], zone: null, measure: null, demo: false, ran: null }, patch.h);
    window.__GA__.restore(x);
  }, patch);
  const settled = () => page.waitForSelector('.actor .tagname', { timeout: 8000 }).catch(async () => { console.log('SAHNE YOK', errors, await page.evaluate(() => [document.getElementById('board').className, document.getElementById('board').innerHTML.slice(0, 600), document.getElementById('goal').textContent, window.__GA__.state().li, window.__GA__.state().task.kind])); process.exit(2); });
  // tek tip görev: bir atışma görevi
  await page.evaluate(() => { const st = window.__base.task.steps[0]; st.kind = 'duel'; st.measure = 'basket'; st.claims = []; st.pages = []; st.who = ['diken', 'sirik', 'komur', 'zipir']; });
  await page.evaluate(() => document.fonts.ready);

  /** Şişenin kendi mavisinden ekranda kalan noktalar ve ortası. */
  const bottle = () => page.evaluate(() => {
    const c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, k = c.width / c.getBoundingClientRect().width;
    let n = 0, sx = 0, sy = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 58) < 3 && Math.abs(d[i + 1] - 167) < 3 && Math.abs(d[i + 2] - 216) < 3) { n++; sx += (i / 4) % c.width; sy += Math.floor(i / 4 / c.width); }
    if (!n) return { n };
    const at = { x: sx / n / k + c.getBoundingClientRect().left, y: sy / n / k + c.getBoundingClientRect().top };
    const near = [...document.querySelectorAll('.actor')].map((e) => { const r = e.querySelector('.tagname').getBoundingClientRect(); return { who: e.getAttribute('aria-label').split(':')[0], d: Math.abs(r.left + r.width / 2 - at.x) }; }).sort((a, b) => a.d - b.d);
    const hit = document.elementFromPoint(at.x, at.y)?.closest('.actor')?.getAttribute('aria-label').split(':')[0];
    return { n, at, near: near[0].who, margin: near[1].d - near[0].d, hit };
  });
  const NAME = { diken: 'Diken', sirik: 'Sırık', komur: 'Kömür', zipir: 'Zıpır' };
  let combos = 0, minPixels = Infinity, maxPixels = 0, minMargin = Infinity;
  const crops = [];
  for (const owner of IDS) {
    const others = IDS.filter((p) => p !== owner);
    for (let mask = 0; mask < 8; mask++) {
      const rest = others.filter((_, i) => mask & (1 << i));
      const ball = others.find((p) => !rest.includes(p)) || owner;
      await set({ st: { rest, bottle: owner, ball } });
      await settled();
      await page.waitForTimeout(150);
      const b = await bottle();
      combos++;
      minPixels = Math.min(minPixels, b.n); maxPixels = Math.max(maxPixels, b.n);
      if (!b.n || b.near !== NAME[owner] || (b.hit && b.hit !== NAME[owner])) problems.push(`şişe ${owner} sargılı[${rest}]: ${JSON.stringify(b)}`);
      else minMargin = Math.min(minMargin, b.margin);
      const file = join(shots, `${w}x${h}-sise-${owner}-${rest.join('+') || 'yok'}.png`);
      await page.screenshot({ path: file, clip: { x: 0, y: h * 0.45, width: w * 0.42, height: h * 0.55 } });
      crops.push(file);
    }
  }
  let layouts = 0;
  for (const z of ['far', 'line', 'near']) for (const count of [3, 4]) for (const open of [z, z === 'far' ? 'line' : 'far']) {
    const who = IDS.slice(0, count), plan = Object.fromEntries(who.map((p) => [p, z]));
    await set({ st: { rest: [], bottle: 'diken', ball: 'sirik', open, guard: [open === z ? (z === 'far' ? 'line' : 'far') : z] }, h: { plan, who, zone: z } });
    await page.waitForTimeout(150);
    layouts++;
    const out = await page.evaluate(() => {
      const bad = [], boxes = [...document.querySelectorAll('button.actor')].map((e) => [e.getAttribute('aria-label').split(':')[0], e.getBoundingClientRect()]);
      for (const [who, r] of boxes) {
        if (r.width < 47.5 || r.height < 47.5) bad.push(`küçük ${who} ${Math.round(r.width)}x${Math.round(r.height)}`);
        if (r.left < -1 || r.right > innerWidth + 1) bad.push(`taşan ${who}`);
        for (const [dx, dy] of [[0.5, 0.5], [0.5, 0.2], [0.5, 0.8]]) {
          const hit = document.elementFromPoint(r.left + r.width * dx, r.top + r.height * dy)?.closest('.actor')?.getAttribute('aria-label').split(':')[0];
          if (hit !== who) bad.push(`örtülü ${who} <- ${hit}`);
        }
      }
      // savunmacı oyuncunun yüzünü ve numarasını kapatmaz: numara rozetinin ortasında başka bir öğe durmaz
      for (const e of document.querySelectorAll('button.actor')) {
        const n = e.querySelector('.tagname').getBoundingClientRect();
        const top = document.elementFromPoint(n.left + n.width / 2, n.top + n.height / 2);
        if (!e.contains(top)) bad.push(`ad örtülü ${e.getAttribute('aria-label').split(':')[0]} <- ${top?.className}`);
      }
      return bad;
    });
    out.forEach((p) => problems.push(`${z} ${count} kişi, boş ${open}: ${p}`));
    await page.screenshot({ path: join(shots, `${w}x${h}-${z}-${count}kisi-${open === z ? 'bos' : 'savunmali'}.png`) });
  }
  report.push({ viewport: `${w}x${h}`, bottleCombos: combos, bottlePixels: [minPixels, maxPixels], minOwnerMargin: Math.round(minMargin), layouts, errors, problems });
}
await browser.close(); server.close();
// koşu tamamlandı: yalnız bu koşunun görüntüleri kalır
for (const f of readdirSync(shots)) if (statSync(join(shots, f)).mtimeMs < began - 2000) rmSync(join(shots, f), { force: true });
writeFileSync(join(import.meta.dirname, 'l05-layout-report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
process.exit(report.some((r) => r.errors.length || r.problems.length) ? 1 : 0);
