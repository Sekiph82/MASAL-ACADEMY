// L05–L10 ekran görüntüleri ve yerleşim denetimi: her adımın durumu kurallarla üretilip sayfaya yüklenir.
// Kullanım (depo kökünden, sira.sh browser ile): node games/grade-06/G06-01-22/qa/season-shots.mjs [seed]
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
const win = {};
for (const f of ['season.js', 'rules.js']) new Function('window', readFileSync(join(game, f), 'utf8'))(win);
const R = win.GAME_RULES;
// Her L05–L10 adımından bir durum: doğru cevaplarla yürünür, adım başında kopya alınır.
let x = Number(process.argv[2] || 7);
const int = (a, b) => { x = (x * 48271) % 2147483647; return a + (x % (b - a + 1)); };
const S = R.init(1, { int }), states = [], seen = new Set();
S.li = 3; R.jumpTo(Object.assign(S, { unlocked: 4 }), 4);
for (let i = 0; i < 4000 && !S.done; i++) {
  const st = R.step(S), sig = `L${S.li + 1}T${S.ti + 1}-${S.si}-${st.k}`, all = R.actions(S), good = [...R.goodActions(S)][0];
  if (!seen.has(sig) && !S.waitGo) {
    seen.add(sig); states.push({ sig, S: JSON.parse(JSON.stringify(S)) });
    const wrong = all.find((a) => !a.idle && /^(bin|opt)-/.test(a.id) && a.id !== good);
    if (wrong && (S.ti < 2 || st.k === 'opt')) { const W = JSON.parse(JSON.stringify(S)); R.apply(W, wrong); states.push({ sig: `${sig}-yanlis`, S: W }); }
  }
  R.apply(S, all.find((a) => a.id === good));
  if (S.waitGo && S.ti % 3 === 0 && !seen.has(`${sig}-son`)) { seen.add(`${sig}-son`); states.push({ sig: `${sig}-son`, S: JSON.parse(JSON.stringify(S)) }); }
}
const browser = await chromium.launch();
const problems = [];
for (const [w, h] of [[1400, 876], [1280, 560]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`hata: ${e.message}`));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1&mute&fast`);
  await page.waitForFunction(() => window.__GA__);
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
  for (const { sig, S: snap } of states) {
    await page.evaluate((v) => window.__GA__.restore(v), snap);
    await page.waitForTimeout(120);
    (await audit()).forEach((p) => problems.push(`${w}x${h} ${sig}: ${p}`));
    await page.evaluate(() => document.getElementById('board').scrollTo(0, 0));
    await page.screenshot({ path: join(shots, `s-${w}x${h}-${sig}.png`) });
  }
  await ctx.close();
}
await browser.close(); server.close();
console.log(states.length, 'durum');
console.log(problems.join('\n') || 'sorun yok');
