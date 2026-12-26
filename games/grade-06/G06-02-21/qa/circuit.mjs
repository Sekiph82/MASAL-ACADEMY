// Ekrandaki devre tutarlılığı: her işte, her ara durumda ve her sonuçta "akım çiziliyor", "lamba yanıyor" ve "şalter kapalı"
// ya üçü birden doğrudur ya hiçbiri. Kurallardan değil çizilen sayfadan okunur. Odadaki kablonun oyuncuya değip değmediği de ölçülür.
// node games/grade-06/G06-02-21/qa/circuit.mjs  (sira.sh browser ile)
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer((req, res) => {
  const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir + sep) || !existsSync(p)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--mute-audio'] });
const problems = new Set();
let total = 0;
try {
  for (const [width, height] of [[1400, 876], [1280, 560]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    page.on('pageerror', (e) => problems.add(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1`);
    await page.waitForFunction(() => window.__GA__ && document.fonts.status === 'loaded');
    await page.waitForTimeout(600);
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const r = await page.evaluate(async (seed) => {
        const R = window.GAME_RULES, GA = window.__GA__, bad = [];
        let count = 0;
        const frame = () => Promise.resolve().then(() => null);
        const look = async (path) => {
          await frame();
          const S = GA.state();
          if (S.done) return;
          count++;
          const q = S.tasks[S.ti], at = `${q.id} ${S.step} [${path}]`;
          const knives = [...document.querySelectorAll('#wires .knife')], flows = [...document.querySelectorAll('#wires .current')];
          const loops = q.kind === 'fair' ? [0, 1, 2] : [0];
          const lamps = q.kind === 'fair' ? [...document.querySelectorAll('.trio .lamp')] : [document.querySelector('.lamp.main')];
          for (const i of loops) {
            const lit = lamps[i].classList.contains('on'), flow = flows.some((f) => f.dataset.loop === String(i));
            const knife = knives.find((k) => k.dataset.loop === String(i)), closed = knife?.dataset.closed === 'true';
            if (!knife) bad.push(`${at}: halka ${i} şalteri çizilmemiş`);
            else if (lit !== flow || lit !== closed) bad.push(`${at}: halka ${i} lamba=${lit} akım=${flow} şalter=${closed}`);
            // Çizgi gerçekten kapalı mı: kapalı şalter yataydır (üçlü deneyde dikey).
            else { const n = knife.getAttribute('d').match(/-?[\d.]+/g).map(Number); const straight = q.kind === 'fair' ? Math.abs(n[0] - n[2]) < 0.5 : Math.abs(n[1] - n[3]) < 0.5; if (straight !== closed) bad.push(`${at}: şalterin çizimi durumuyla uyuşmuyor`); }
          }
          const any = lamps.some((l) => l.classList.contains('on'));
          if (q.kind === 'fair') { const big = knives.find((k) => k.dataset.loop === 'all'); if (!big || (big.dataset.closed === 'true') !== any) bad.push(`${at}: büyük kol lambalarla uyuşmuyor`); }
          if (!!document.querySelector('.wire.flow, .used') && !any) bad.push(`${at}: lamba sönükken telde akım`);
          // Düğmenin içinde ikinci bir şalter resmi kalmasın.
          const sw = document.querySelector('.go .sw'), css = sw && getComputedStyle(sw);
          if (css && (css.transform !== 'none' || css.backgroundImage !== 'none')) bad.push(`${at}: düğmede ayrı şalter resmi`);
          // Kablolar odadaki oyuncunun ve örnek kartlarının üstünden geçmesin.
          const things = [...document.querySelectorAll('.sprite.who, .sample, .glimpse.before')].map((e) => { const b = e.getBoundingClientRect(); return e.matches('.sprite') ? { l: b.left + b.width * 0.12, r: b.right - b.width * 0.12, t: b.top + b.height * 0.1, b: b.bottom } : { l: b.left, r: b.right, t: b.top, b: b.bottom }; });
          const origin = document.getElementById('world').getBoundingClientRect(), scene = document.getElementById('scene').getBoundingClientRect();
          for (const path of document.querySelectorAll('#wires .cable')) for (let d = 0, n = path.getTotalLength(); d <= n; d += 9) {
            const p = path.getPointAtLength(d), x = p.x + origin.left, y = p.y + origin.top;
            if (y < scene.bottom && things.some((o) => x > o.l && x < o.r && y > o.t && y < o.b)) { bad.push(`${at}: kablo oyuncunun ya da kartın üstünden geçiyor (${Math.round(x)},${Math.round(y)})`); break; }
          }
        };
        const restart = GA.snapshot.bind(GA);
        GA.reset(seed);
        let guard = 0;
        while (!GA.state().done && guard++ < 20) {
          const base = restart(), legal = () => GA.legalActions().map((a) => a.id).filter((id) => !['listen', 'hint', 'switch', 'next', 'fix'].includes(id));
          await look('başlangıç');
          // Her seçim, ardından gelen ikinci ve üçüncü seçimler ve şalter.
          const walk = async (path, depth) => {
            for (const id of legal()) {
              if (depth > 0 && id.startsWith('take-')) continue;
              const snap = GA.snapshot();
              GA.step(id); await look([...path, id].join(' '));
              const q = GA.state().tasks[GA.state().ti];
              if (GA.legalActions().some((a) => a.id === 'switch')) {
                const before = GA.snapshot();
                GA.step('switch'); await look([...path, id, 'switch'].join(' '));
                if (!GA.state().res.ok) { GA.step('fix'); await look([...path, id, 'switch', 'fix'].join(' ')); }
                GA.restore(before);
              }
              const more = q.kind === 'fair' ? depth < 2 : q.kind === 'end' ? depth < 1 : false;
              if (more) await walk([...path, id], depth + 1);
              GA.restore(snap);
            }
          };
          await walk([], 0);
          GA.restore(base);
          for (let i = 0; i < 8; i++) { const id = [...R.goodActions(GA.state())][0]; const last = id === 'next'; GA.step(id); await look('doğru yol'); if (last) break; }
        }
        return { bad, count };
      }, seed);
      total += r.count;
      r.bad.forEach((b) => problems.add(`${width}x${height} tohum ${seed} ${b}`));
    }
    await page.close();
  }
} finally { await browser.close(); server.close(); }
console.log(problems.size ? `SORUN ${problems.size}\n${[...problems].slice(0, 30).join('\n')}` : `devre tutarlı: ${total} çizilmiş durum`);
if (problems.size) process.exitCode = 1;
