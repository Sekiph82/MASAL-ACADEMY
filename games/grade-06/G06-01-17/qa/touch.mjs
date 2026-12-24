// Gerçek dokunma olaylarıyla (CDP) sürükleme denetimi: node games/grade-06/G06-01-17/qa/touch.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.join(import.meta.dirname, '..', 'game'); const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => fs.readFile(path.join(root, new URL(q.url, 'http://x').pathname), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(new URL(q.url, 'http://x').pathname)] || 'application/octet-stream' }); r.end(b); })).listen(0); await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); let bad = 0;
for (const [width, height] of [[1400, 876], [1280, 560]]) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true }); const p = await c.newPage(); const cdp = await c.newCDPSession(p); p.on('pageerror', (e) => { bad++; console.log('HATA', e.message); });
  const url = `http://127.0.0.1:${srv.address().port}/index.html`; await p.goto(`${url}?seed=1&mute`); await p.waitForFunction(() => window.__G17__?.stats()?.loaded, null, { timeout: 60000 });
  const S = (f) => p.evaluate((x) => new Function('s', `return ${x}`)(__GA__.state()), f);
  const go = async (t, s) => { await p.evaluate(([a, d]) => window.__G17__.goTask(a, d), [t, s]); await p.waitForTimeout(2200); };
  const center = (sel) => p.evaluate((x) => { const r = document.querySelector(x).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
  const drag = async (from, to) => { const ev = (type, pt) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [{ x: pt[0], y: pt[1] }] : [] }); await ev('touchStart', from); for (let k = 1; k <= 14; k++) { await ev('touchMove', [from[0] + (to[0] - from[0]) * k / 14, from[1] + (to[1] - from[1]) * k / 14]); await p.waitForTimeout(25); } await ev('touchEnd'); await p.waitForTimeout(150); };
  const stop = (i, k) => p.evaluate(([a, q]) => { const t = window.__G17__.model().handles[a].track.find((x) => x.k === q); return window.__G17__.screen(...t.pos); }, [i, k]);
  const check = (name, ok) => { if (!ok) bad++; console.log(`${width}×${height} ${ok ? 'tamam' : 'BOZUK'} ${name}`); };
  await go('019', 0); await drag(await center('[data-dh="0"]'), await stop(0, 5)); check('kesim şeridi 1→5 m', (await S('s.w.cut.at')) === 5 && (await S('s.si')) === 0);
  await go('001', 0); await drag(await center('[data-dh="0"]'), await stop(0, 4)); check('rulo sıraları serer', (await S('s.w.rows')) === 4);
  await go('021', 0); await drag(await center('[data-dh="0"]'), await stop(0, 75)); check('tahmin bayrağı 75', (await S('s.w.pos')) === 75);
  await go('048', 0); await drag(await center('[data-dh="0"]'), await stop(0, 3)); check('kesim ayağı 3 m', (await S('s.w.pos')) === 3); await p.tap('[data-ga-action="pos-go"]'); await p.waitForTimeout(300); check('dik kesim kabul', await S('s.w.cutDone')); await drag(await center('[data-dh="0"]'), await stop(0, 8)); check('parça kaydı → adım bitti', (await S('s.si')) === 1);
  await go('014', 1); await drag(await center('[data-dh="0"]'), await stop(0, 7)); check('eksik kenar 7 m', (await S('s.w.value')) === '7');
  await go('090', 0); await drag(await center('[data-dh="0"]'), await stop(0, 4)); await drag(await center('[data-dh="1"]'), await stop(1, 6)); check('iki kenar 4 × 6', (await S('s.w.dim.join()')) === '4,6');
  await go('062', 2); const si0 = await S('s.si'); const ok = await p.evaluate(() => GAME_RULES.solve(__GA__.state(), 1)[0]); const mid = await p.evaluate(() => { const D = window.__G17__.model().drop; return window.__G17__.screen((D[0] + D[2]) / 2, 0.2, (D[1] + D[3]) / 2); }); await drag(await center(`[data-ga-action="${ok}"]`), mid); check('kart parsele taşındı', (await S('s.si')) !== si0 || (await S('!!s.reveal')));
  await go('083', 0); const bin = await p.evaluate(() => GAME_RULES.solve(__GA__.state(), 1)[0]); await drag(await center('.dim.plan'), await center(`[data-ga-action="${bin}"]`)); check('plan kartı sayfaya kondu', (await S('s.w.idx')) === 1);
  // hatalı ustalık → zorunlu onarım: "Biliyorum" düğmesi yok; ipucu çalışır
  await p.evaluate(() => { window.__G17__.goTask('005', 1); for (const k of ['key-1', 'check']) __GA__.step(k); let n = 0; const li = __GA__.state().li; while (__GA__.state().li === li && n++ < 300) __GA__.step(GAME_RULES.solve(__GA__.state(), 1)[0]); }); await p.waitForTimeout(500);
  check('onarımda atlama düğmesi yok', (await p.locator('[data-ga-action="skip"]').count()) === 0 && !!(await S('s.after'))); await p.tap('[data-ga-action="hint"]'); await p.waitForTimeout(200); check('onarımda ipucu metni', (await p.locator('#feedback').textContent()).length > 15);
  // tek başına kayıt
  await p.goto(url); await p.waitForFunction(() => window.__G17__?.stats()?.loaded, null, { timeout: 60000 }); await p.tap('[data-ga-action="lay-row"]'); await p.waitForTimeout(700); const r0 = await S('s.w.rows'); await p.reload(); await p.waitForFunction(() => window.__G17__); await p.waitForTimeout(300); check('yenileyince kaldığı yerden', (await S('s.w.rows')) === r0 && r0 > 2);
  await c.close();
}
await b.close(); srv.close(); console.log(bad ? `${bad} sorun` : 'hepsi tamam'); process.exit(bad ? 1 : 0);
