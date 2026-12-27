// 14. bölümün tek bir görevini baştan sona oynar, kare alır ve harflerin / yer numaralarının örtülmediğini sınar.
// node tools/bulut-frames.mjs <çıktı klasörü> <genişlik> <yükseklik> <görev> <dogru|ters>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from '@playwright/test';
const [out, w, h, job, mode] = process.argv.slice(2), root = path.join(import.meta.dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise((r) => srv.once('listening', r)); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), problems = [], errors = [];
try {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true });
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/game/index.html?seed=1`); await p.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 60000 });
  await p.evaluate((id) => { const G = __GA__, s = G.snapshot(); s.unlocked = 13; s.done = false; GAME_RULES.jumpTo(s, 13); s.events = []; G.restore(s); G.step('start'); const t = G.snapshot(); t.q = [id, ...t.q.filter((q) => q !== id)].slice(0, 8); t.qi = 0; const task = GAME_RULES.TASKS_BY[id]; t.w = task.w; t.sites = [...task.pins]; t.toks = [...task.tok]; t.ans.put = {}; t.events = []; G.restore(t); }, job);
  const shot = async (n, ms) => { await p.waitForTimeout(ms); await p.screenshot({ path: path.join(out, `${w}x${h}-${job}-${n}.png`) }); };
  const tags = async (when, count, tries = 6) => { const bad = await p.evaluate((n) => { const at = window.__VIEW3D__.tagPoints(), out = []; if (at.length !== n) out.push(`etiket sayısı ${at.length}`); at.forEach(([x, y], i) => { for (const [dx, dy] of [[0, 0], [-16, 0], [16, 0], [0, -16], [0, 16]]) { const e = document.elementFromPoint(x + dx, y + dy); if (!e || e.tagName !== 'CANVAS' || e.closest('#chart, #gauge, #card')) { out.push(`etiket ${i} örtülü ya da dışarıda (${x},${y}) ${e ? e.id || e.tagName : 'yok'}`); break; } } }); return out; }, count); if (bad.length && tries > 0 && !when.startsWith('bulut')) { await p.waitForTimeout(1500); return tags(when, count, tries - 1); } /* kamera yerine oturana dek */ problems.push(...bad.map((m) => `${job} ${w}x${h} ${when}: ${m} [${tries}]`)); if (tries < 6) console.log('beklendi', when, 6 - tries); };
  await shot('1-harf', 2500); await tags('tahmin', 3);
  await p.locator('[data-ga-action="guess-1"]').click(); await shot('2-bulut', 1800); await tags('bulut', 3); await shot('3-bulut', 2200); await tags('bulut sürerken', 3);
  await p.waitForFunction(() => !window.__VIEW3D__.cloud(), null, { timeout: 90000 }); await shot('3c-olcekler', 1500); await tags('ölçekler', 3);
  await p.evaluate((wrong) => { const G = __GA__, t = GAME_RULES.cur(G.state()), [a, c] = t.tok, put = { [a]: t.put[a][0], [c]: t.put[c][0] }; if (wrong) [put[a], put[c]] = [put[c], put[a]];
    for (const tok of t.tok) { const S = G.state(); G.step('tok-' + (S.toks.indexOf(tok) + 1)); if (G.state().at !== put[tok]) G.step('fly-' + (G.state().sites.indexOf(put[tok]) + 1)); G.step('arrive'); G.step('put'); } G.step('check'); }, mode === 'ters');
  await shot('4-genis', 1200);
  // Önce sahnelerin kendiliğinden ilerlediği görülür; sonra her sahnenin düğmesine dokunulup ölçülür (yavaş makinede kare kaçmaz).
  await p.waitForFunction(() => [...document.querySelectorAll('#card .chips button')].findIndex((b) => b.getAttribute('aria-pressed') === 'true') >= 1, null, { timeout: 120000 });
  const scene = async (i, name, count) => { await p.locator('#card .chips button').nth(i).click(); await p.waitForTimeout(2500); await tags(name, count); await shot(name, 0); };
  await scene(0, '5-yer1', 1); await scene(1, '6-yer2', 1);
  if (mode !== 'ters') { await scene(2, '7-yillar', 0); await shot('8-yillar', 5000); }
  if (!(await p.locator('[data-ga-action="next"]').count())) problems.push(`${job}: Devam düğmesi yok`);
} catch (e) { problems.push(`${job} durdu: ` + String(e.message).slice(0, 300)); } finally { await b.close(); srv.close(); }
console.log(job, `${w}x${h}`, 'sorun', problems.length, 'hata', errors.length); for (const m of [...problems, ...errors.slice(0, 4)]) console.log(m);
