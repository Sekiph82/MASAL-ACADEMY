// Işık ölçümü: her cins, kalınlık ve boy için ilk odayı çizdirir; oda, lamba ve oyuncunun ortalama ışığını pikselden okur.
// Sıra fizikle aynı olmalı: direnç arttıkça hiçbiri parlamaz. node qa/light.mjs  (sira.sh browser ile)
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
const rows = [], problems = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 560 }, reducedMotion: 'reduce' });
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1`);
  await page.waitForFunction(() => window.__GA__ && document.fonts.status === 'loaded');
  await page.waitForTimeout(600);
  for (const m of ['bakir', 'demir', 'nikel']) for (const t of ['cok', 'ince', 'kalin', 'ckalin']) for (let len = 1; len <= 8; len++) {
    const areas = await page.evaluate(([wire, n]) => {
      const snap = window.__GA__.snapshot();
      snap.tasks[0].wire = wire; snap.cfg.len = n; snap.cfg.dirty = true;
      window.__GA__.restore(snap);
      return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect(), sc = box('#scene'), g = box('.lamp.main .glass'), c = box('.sprite.who');
        done({ room: [sc.x + sc.width * 0.04, sc.y + sc.height * 0.35, sc.width * 0.24, sc.height * 0.4], lamp: [g.x + 8, g.y + 10, g.width - 16, g.height - 20], actor: [c.x + c.width * 0.3, c.y + c.height * 0.35, c.width * 0.4, c.height * 0.4] });
      })));
    }, [`${m}.${t}`, len]);
    await page.waitForTimeout(60);
    const png = (await page.screenshot()).toString('base64');
    const light = await page.evaluate(async ([data, areas]) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + data; await img.decode();
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
      const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
      return Object.fromEntries(Object.entries(areas).map(([k, [x, y, w, h]]) => {
        const d = cx.getImageData(x, y, w, h).data; let sum = 0;
        for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        return [k, sum / (d.length / 4)];
      }));
    }, [png, areas]);
    const rw = await page.evaluate(([a, b, n]) => window.GAME_RULES.resistance(a, b, n), [m, t, len]);
    rows.push({ wire: `${m}.${t}`, len, rw, ...light });
  }
} finally { await browser.close(); server.close(); }

console.log('tel            boy  direnç   oda  lamba  oyuncu   (0–255 ortalama ışık)');
for (const r of rows) console.log(`${r.wire.padEnd(14)} ${r.len}  ${String(r.rw).padStart(6)}  ${r.room.toFixed(1).padStart(5)}  ${r.lamp.toFixed(1).padStart(5)}  ${r.actor.toFixed(1).padStart(6)}`);
const sorted = rows.slice().sort((a, b) => a.rw - b.rw);
for (const k of ['room', 'lamp', 'actor']) for (let i = 1; i < sorted.length; i++) {
  const a = sorted[i - 1], b = sorted[i], same = a.rw === b.rw;
  if (same ? Math.abs(a[k] - b[k]) > 1.5 : b[k] > a[k] + 0.8) problems.push(`${k}: ${a.wire} ${a.len} (${a.rw}) → ${b.wire} ${b.len} (${b.rw}): ${a[k].toFixed(1)} → ${b[k].toFixed(1)}`);
}
for (const wire of ['nikel.ince', 'demir.ince', 'nikel.kalin']) {
  const xs = rows.filter((r) => r.wire === wire);
  for (const k of ['room', 'lamp']) console.log(`${wire} ${k}: boy adımlarında ışık düşüşü (%) ` + xs.slice(1).map((r, i) => (100 * (1 - r[k] / xs[i][k])).toFixed(0)).join(' '));
}
const at = (wire, len) => rows.find((r) => r.wire === wire && r.len === len);
for (const [a, b] of [['bakir.ince', 'demir.ince'], ['demir.ince', 'nikel.ince'], ['nikel.kalin', 'nikel.ince'], ['demir.ince', 'nikel.kalin']]) console.log(`boy 4: ${a} → ${b} oda ${at(a, 4).room.toFixed(1)} → ${at(b, 4).room.toFixed(1)}, lamba ${at(a, 4).lamp.toFixed(1)} → ${at(b, 4).lamp.toFixed(1)}`);
console.log(problems.length ? `SIRA BOZUK ${problems.length}\n${problems.slice(0, 20).join('\n')}` : `sıra fizikle uyumlu (${rows.length} durum)`);
if (problems.length) process.exitCode = 1;
