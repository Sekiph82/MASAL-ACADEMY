// Bellek düz kalıyor mu: aynı maç art arda üç kez oynanır, geometri sayısı her görevde ölçülür.
// node qa/memory.mjs   (tarayıcı: sira.sh browser ile)
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg' };
const server = createServer((req, res) => {
  const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir + sep) || !existsSync(p)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--mute-audio', '--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const problems = [];
try {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=7`);
  await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  const runs = [];
  for (let run = 0; run < 3; run++) {
    runs.push(await page.evaluate(async () => {
      const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
      const K = window.__GA__, R = window.GAME_RULES, at = {};
      K.reset(7);
      for (let n = 0; n < 900 && !K.state().done; n++) {
        const s = K.state();
        K.step([...R.goodActions(s)][0]);
        await wait(45);
        const now = K.state(), task = R.TASKS[now.ti];
        at[task] = Math.max(at[task] || 0, window.__perf().geometries);
      }
      return { at, end: window.__perf().geometries, done: K.state().done };
    }));
  }
  // Bir sahnede 20 saniye beklemek de sayıyı büyütmemeli.
  const idle = await page.evaluate(async () => {
    const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const K = window.__GA__, R = window.GAME_RULES, out = {};
    for (const task of ['T8', 'T10', 'T14', 'T17']) {
      K.reset(7);
      for (let n = 0; n < 900 && !(R.TASKS[K.state().ti] === task && K.state().step === 'gen'); n++) K.step([...R.goodActions(K.state())][0]);
      await wait(1500); const a = window.__perf().geometries; await wait(20000); out[task] = [a, window.__perf().geometries];
    }
    return out;
  });
  runs.forEach((r, i) => console.log(`koşu ${i + 1}: bitti=${r.done} son=${r.end} en çok=${Math.max(...Object.values(r.at))}`));
  console.log('bekleme', JSON.stringify(idle));
  if (runs.some((r) => !r.done)) problems.push('koşu bitmedi');
  for (const [task, n] of Object.entries(runs[2].at)) if (n > runs[1].at[task] + 2) problems.push(`${task}: ${runs[1].at[task]} → ${n}`);
  for (const [task, [a, b]] of Object.entries(idle)) if (b > a) problems.push(`${task} beklerken ${a} → ${b}`);
} finally {
  await browser.close(); server.close();
}
console.log(problems.length ? problems.join('\n') : 'bellek düz');
process.exit(problems.length ? 1 : 0);
