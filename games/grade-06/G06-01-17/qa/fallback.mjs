// WebGL'siz (2B yedek) parsel açılışı ve sınavda ses/altyazı denetimi: node games/grade-06/G06-01-17/qa/fallback.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.join(import.meta.dirname, '..', 'game'); const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => fs.readFile(path.join(root, new URL(q.url, 'http://x').pathname), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(new URL(q.url, 'http://x').pathname)] || 'application/octet-stream' }); r.end(b); })).listen(0); await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); let bad = 0; const shots = process.env.SHOTS;
for (const [width, height] of [[1400, 876], [1280, 560]]) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  await c.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...a) { return /webgl/i.test(kind) ? null : get.call(this, kind, ...a); }; });
  const p = await c.newPage(); p.on('pageerror', (e) => { bad++; console.log('HATA', e.message); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?seed=1&mute`); await p.waitForFunction(() => window.__G17__, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const check = (name, ok) => { if (!ok) bad++; console.log(`${width}×${height} ${ok ? 'tamam' : 'BOZUK'} ${name}`); };
  check('2B yedek açık', (await p.evaluate(() => window.__G17__.view())) === '2d');
  const S = (f) => p.evaluate((x) => new Function('s', `return ${x}`)(__GA__.state()), f);
  // bir düğme ortasındaki en üst öğe kendisi mi (üstü başka bir şeyle örtülmemiş mi)
  const covered = () => p.evaluate(() => [...document.querySelectorAll('[data-ga-action="next-plot"], [data-ga-action^="spot-"], #belt button')].filter((el) => { const r = el.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2; const top = document.elementFromPoint(x, y); return !(top && (top === el || el.contains(top))) || r.x < 0 || r.y < 0 || r.right > innerWidth || r.bottom > innerHeight; }).map((el) => el.getAttribute('data-ga-action') || el.getAttribute('aria-label')));
  for (const tid of ['005', '018', '059', '065', '004', '090']) {
    await p.evaluate((t) => window.__G17__.goTask(t, 0), tid);
    for (let g = 0; g < 80 && !(await S('!!s.reveal')); g++) await p.evaluate(() => __GA__.step(GAME_RULES.solve(__GA__.state(), 1)[0]));
    await p.waitForTimeout(900);
    const c0 = await covered(); check(`${tid} açılışta düğmeler örtülmüyor ${c0.join(' ')}`, c0.length === 0);
    if (await p.locator('[data-ga-action="spot-0"]').count()) await p.locator('[data-ga-action="spot-0"]').tap({ timeout: 4000 }).catch(() => check(`${tid} süs noktasına dokunuldu`, false));
    if (shots) await p.screenshot({ path: `${shots}/${width}x${height}-2d-${tid}.png` });
    await p.locator('[data-ga-action="next-plot"]').tap({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(500);
    check(`${tid} sıradakine geçildi`, !(await S('!!s.reveal')));
  }
  // sınavda yanlış cevap rakam rakam yazılır: ne "Doğru!" altyazısı ne doğru/yanlış sesi
  // önce bir soru geçilir ("kaydedildi" yazısı ve eski 'ok' tonu ekranda kalır), sonraki soruda yanlış sayı yazılır
  await p.evaluate(() => { window.__G17__.goTask('106', 0); const id = () => { const s = __GA__.state(); return GAME_RULES.task(s).id; }; const first = id(); for (let g = 0; g < 20 && id() === first; g++) __GA__.step(GAME_RULES.solve(__GA__.state(), 1)[0]); }); await p.waitForTimeout(2500);
  const seen = []; const caption = () => p.evaluate(() => { const el = document.getElementById('caption'); return el.classList.contains('show') ? el.textContent : ''; });
  for (const id of ['key-1', 'key-9', 'key-9', 'check']) { await p.locator(`[data-ga-action="${id}"]`).tap({ timeout: 4000 }); await p.waitForTimeout(120); seen.push(await caption()); }
  check(`sınavda yazarken altyazı yok ${JSON.stringify(seen)}`, seen.every((x) => !/Doğru|Hmm/.test(x)));
  if (shots) await p.screenshot({ path: `${shots}/${width}x${height}-2d-sinav.png` });
  await c.close();
}
await b.close(); srv.close(); console.log(bad ? `${bad} sorun` : 'hepsi tamam'); process.exit(bad ? 1 : 0);
