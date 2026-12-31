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
// Ekran kartı belleği: bütün işlerin parçaları sahneye konup küçük resimleri çizilir, iki tur.
// Sahne boşaltıldığında kalan geometri sayısı iki turda da aynı ve birkaç taneyi geçmiyorsa sızıntı yoktur.
// bash sira.sh browser node games/grade-06/G06-07-01/qa/memory.mjs
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 1400, height: 876 } })).newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=3&fast=1`);
  await page.waitForFunction(() => window.GAME_RULES);
  const out = await page.evaluate(async () => {
    const { create } = await import('./view3d.js');
    const canvas = document.createElement('canvas'); document.body.append(canvas);
    const view = create({ canvas, reduced: { matches: true } });
    if (!view) return null;
    const R = window.GAME_RULES, passes = [];
    for (let pass = 0; pass < 2; pass++) {
      let peak = 0, n = 0;
      for (const q of R.JOBS.filter((x) => x.events && x.kind !== 'fair')) {
        // İkinci turda küçük resim önbelleği boşa çıksın diye her turda başka bir geçen/geçmeyen kurulum da çizilir.
        for (const build of [R.solutions(q)[0], R.combos(q)[pass]].filter(Boolean)) {
          const slots = Object.keys(build).filter((k) => !['yok', 'hyok'].includes(build[k]) && k !== 'govde');
          view.sync(slots.map((k, i) => ({ key: `s-${k}`, id: build[k], slot: k, x: 80 + i * 110, y: 120, size: 90 })), 900, 300);
          view.drag(build[slots[0]], slots[0], 200, 200, 120); view.drag(null);
          view.thumb(build);
          peak = Math.max(peak, view.info().geometries); n++;
        }
      }
      view.sync([], 900, 300);
      const i = view.info();
      passes.push({ builds: n, peak, empty: i.geometries, textures: i.textures });
    }
    return passes;
  });
  console.log(JSON.stringify(out));
  const ok = out && out[1].empty === out[0].empty && out[1].empty <= 3 && out[1].textures === out[0].textures;
  console.log(ok ? 'BELLEK DÜZ' : 'BELLEK BÜYÜYOR');
  process.exitCode = ok ? 0 : 1;
} finally { await browser.close(); server.close(); }
