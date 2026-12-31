// Yerleşim sınaması: her işin her kurulumunun her olayında sahnedeki her balon ve etiket sahnenin içinde kalır,
// hiçbir yüzü ve başka bir yazıyı örtmez. Ekran görüntüsü almaz, oyun durumunu değiştirmez.
// bash sira.sh browser node games/grade-06/G06-07-01/qa/layout.mjs <1400x876|1280x560> [3d|2d] [ilk-iş] [son-iş]
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer((req, res) => {
  const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir + sep) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const [width, height] = (process.argv[2] || '1400x876').split('x').map(Number);
const flat = process.argv[3] === '2d', from = Number(process.argv[4]) || 0, to = process.argv[5] === undefined ? 999 : Number(process.argv[5]);
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let total = 0;
const problems = new Map();
try {
  const page = await (await browser.newContext({ viewport: { width, height }, locale: 'tr-TR', reducedMotion: 'reduce' })).newPage();
  page.on('pageerror', (e) => problems.set('SAYFA ' + e.message, 1));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=3&fast=1${flat ? '&no3d=1' : ''}`);
  await page.waitForFunction(() => window.__view?.world && document.fonts.status === 'loaded');
  const jobs = await page.evaluate(() => window.GAME_RULES.JOBS.map((q) => (q.events && q.kind !== 'fair' ? q.id : null)));
  for (let i = from; i <= Math.min(to, jobs.length - 1); i++) {
    if (!jobs[i]) continue;
    const found = await page.evaluate(async (id) => {
      // Yüz kutuları resmin oranı olarak [sol, üst, sağ, alt].
      const FACE = {
        nermin: [.26, .1, .64, .3], dede: [.17, .01, .77, .2], 'dede-sit': [.12, .01, .52, .25], 'dede-fall': [.18, .01, .42, .29], elif: [.18, .02, .64, .21],
        sevda: [.22, .05, .79, .22], 'sevda-walk': [.22, .04, .55, .2], cemal: [.28, .01, .63, .22], efe: [.2, .04, .73, .25], hatice: [.26, .03, .6, .24],
        vet: [.28, .03, .6, .34], guide: [.21, .05, .48, .34], cow: [0, .01, .4, .38], cat: [.04, .01, .54, .34],
      };
      const R = window.GAME_RULES, q = R.JOBS.find((x) => x.id === id), out = [];
      let n = 0;
      for (const build of R.combos(q)) {
        const res = R.simulate(q, build);
        for (let k = 0; k < Math.max(1, res.events.length); k++) {
          window.__view.world(id, build, k);
          const world = document.querySelector('.world');
          await Promise.all([...world.querySelectorAll('img')].map((img) => (img.complete && img.naturalWidth ? null : img.decode().catch(() => {}))));
          n++;
          const w = world.getBoundingClientRect(), at = `${id} ${res.events[k]?.id ?? res.err}`;
          const labels = [...world.querySelectorAll('.say, .screen, .caption, .phone, .tag, .screenview, .gadget b')].map((e) => [`${e.className || 'gadget'} "${e.textContent.slice(0, 24)}"`, e.getBoundingClientRect()]);
          const faces = [...world.querySelectorAll('[data-actor]')].filter((e) => FACE[e.dataset.actor] && !e.classList.contains('wilting')).map((e) => {
            const r = e.getBoundingClientRect(), [a, b, c, d] = FACE[e.dataset.actor];
            return [e.dataset.actor, { left: r.left + a * r.width, top: r.top + b * r.height, right: r.left + c * r.width, bottom: r.top + d * r.height }];
          });
          const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3;
          for (const [name, r] of labels) {
            if (!r.width) continue;
            if (r.left < w.left - 1 || r.right > w.right + 1 || r.top < w.top - 1 || r.bottom > w.bottom + 1) out.push(`${at}: sahneden taşıyor ${name}`);
            for (const [who, f] of faces) if (hit(r, f)) out.push(`${at}: yüzü örtüyor ${who} ← ${name}`);
          }
          // Kişi, hayvan, araç ve eşya sahnenin içinde durur.
          for (const e of world.querySelectorAll('.actor:not(.ar), .prop')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < w.left - 2 || r.right > w.right + 2 || r.top < w.top - 2 || r.bottom > w.bottom + 2)) out.push(`${at}: sahneden taşıyor ${e.dataset.actor || e.className}`); }
          // Balon cihazın ya da taşıyıcısının arkasında kalmaz.
          const things = [...world.querySelectorAll('.gadget img, .stand.shelf, .stand.shelter')].map((e) => e.getBoundingClientRect());
          for (const [name, r] of labels) if (name.startsWith('say') && things.some((x) => hit(r, x))) out.push(`${at}: cihazla çakışıyor ${name}`);
          labels.forEach(([a, x], j) => labels.slice(j + 1).forEach(([b, y]) => { if (x.width && y.width && hit(x, y)) out.push(`${at}: yazı üst üste ${a} / ${b}`); }));
        }
      }
      return { n, out: [...new Set(out)] };
    }, jobs[i]);
    total += found.n;
    for (const line of found.out) problems.set(line, 1);
    console.log(jobs[i], found.n, 'sahne,', found.out.length, 'sorun');
  }
} catch (e) { problems.set('HATA ' + e.message, 1); }
finally { await browser.close(); server.close(); }
console.log(`${width}x${height} ${flat ? '2d' : '3d'}: ${total} sahne; ${problems.size ? `SORUN ${problems.size}\n${[...problems.keys()].slice(0, 80).join('\n')}` : 'sorun yok'}`);
process.exitCode = problems.size ? 1 : 0;
