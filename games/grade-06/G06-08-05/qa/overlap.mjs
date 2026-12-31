// 100 tohumda her görevin açılışında: hiçbir düğme oynatılan parçanın ya da gölgesinin üstünde değil, eskiz başlığın altında.
// Ayrıca: seçmeli görev açılırken hiçbir aday seçili görünmez, ekrandaki durum doğru cevabı taşımaz.
// node qa/overlap.mjs [tohum sayısı]   (tarayıcı: sira.sh browser ile)
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
const dir = join(import.meta.dirname, '../game');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer((req, res) => { const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!existsSync(p)) return res.writeHead(404).end(); res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p)); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const seeds = Number(process.argv[2]) || 100;
const browser = await chromium.launch({ args: ['--mute-audio', '--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
let failed = false;
try {
  for (const [width, height] of [[1400, 876], [1280, 560]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=5`);
    await page.waitForFunction(() => window.__ready && document.fonts.status === 'loaded', null, { timeout: 180000 });
    // Her görevin hemen öncesinden bir kayıt ve o görevi açan adımlar.
    const tasks = await page.evaluate(() => {
      const G = window.__GA__, R = window.GAME_RULES, clone = (x) => JSON.parse(JSON.stringify(x));
      window.__bases = [{ snap: clone(G.snapshot()), go: ['start'], name: 'L1-1' }];
      let n = 0;
      while (G.state().stage !== 'done' && n++ < 9000) {
        const s = G.state();
        if (s.stage === 'found' && s.ti + 1 < s.queue.length) window.__bases.push({ snap: clone(G.snapshot()), go: ['next'], name: `L${s.lv + 1}-${s.ti + 2}` });
        if (s.stage === 'levelDone' && s.lv < 19) window.__bases.push({ snap: clone(G.snapshot()), go: ['next', 'start'], name: `L${s.lv + 2}-1` });
        G.step([...R.goodActions(G.state())][0]);
      }
      return window.__bases.length;
    });
    const bad = new Map();
    let openings = 0, choices = 0;
    for (let i = 0; i < tasks; i++) {
      const found = await page.evaluate(async ([i, seeds]) => {
        const G = window.__GA__, clone = (x) => JSON.parse(JSON.stringify(x)), out = [], base = window.__bases[i];
        let count = 0, picks = 0;
        const check = (seed) => {
          count++;
          const rects = [...document.querySelectorAll('button')].filter((b) => b.offsetWidth && !b.closest('#card')).map((b) => [b.dataset.gaAction || b.id, b.getBoundingClientRect()]);
          const range = document.createRange(); range.selectNodeContents(document.getElementById('goal'));
          const text = range.getBoundingClientRect();
          for (const box of window.__room.boxes()) {
            const hit = (r) => box.x0 < r.right && box.x1 > r.left && box.y0 < r.bottom && box.y1 > r.top;
            if (box.what === 'eskiz') { if (hit(text)) out.push([`${base.name} eskiz/başlık`, seed]); continue; }
            for (const [id, r] of rects) if (hit(r)) out.push([`${base.name} ${box.what}/${id}`, seed]);
          }
        };
        for (let seed = 0; seed < seeds; seed++) {
          const snap = clone(base.snap);
          snap.used = seed;
          G.restore(snap);
          for (const id of base.go) G.step(id);
          await new Promise(requestAnimationFrame);
          check(seed);
          const c = G.state().task.choose;
          if (c) {
            const st = G.state(), marked = [...document.querySelectorAll('button[data-ga-action^="pick:"]')];
            picks++;
            if (!marked.length) out.push([`${base.name} aday düğmesi yok`, seed]);
            if (marked.some((b) => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on'))) out.push([`${base.name} açılışta işaretli aday`, seed]);
            if (st.pick || st.task.pieces[c.i].shape === st.queue[st.ti].pieces[c.i].shape) out.push([`${base.name} durum cevabı taşıyor`, seed]);
          }
          if (c?.blind) for (const o of c.options) { G.step(`pick:${o}`); await new Promise(requestAnimationFrame); check(seed); }
        }
        return { out, count, picks };
      }, [i, seeds]);
      openings += found.count; choices += found.picks;
      for (const [key, seed] of found.out) { const e = bad.get(key) || [0, seed]; e[0]++; bad.set(key, e); }
    }
    console.log(`${width}x${height}: ${openings} açılış (${choices} seçmeli görev açılışı), ${bad.size ? '' : 'üst üste yok'}`);
    for (const [k, [n, seed]] of bad) console.log(`  ${k}: ${n} kez (ör. tohum ${seed})`);
    failed ||= !!bad.size;
    await page.close();
  }
} finally { await browser.close(); server.close(); }
process.exit(failed ? 1 : 0);
