// Ekran görüntüsü ve duman testi: node games/grade-06/G06-02-23/qa/shots.mjs <çıktı klasörü>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.join(import.meta.dirname, '..'), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(root, 'game', new URL(q.url, 'http://x').pathname); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
await new Promise((r) => srv.on('listening', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch({ args: ['--mute-audio', '--disable-speech-synthesis-api'] }); let bad = 0;
for (const [n, width, height] of [['tab', 1400, 876], ['ui', 1280, 560]]) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true });
  // Konuşma taklittir (hoparlörden ses çıkmaz); ikinci boyutta hiç yoktur: oyun onsuz da çalışmalı.
  await c.addInitScript((none) => { window.__say = []; const v = none ? undefined : { speak: (u) => window.__say.push(u.text), cancel() {}, getVoices: () => [] }; Object.defineProperty(window, 'speechSynthesis', { value: v, configurable: true, writable: true }); window.SpeechSynthesisUtterance = none ? undefined : class { constructor(x) { this.text = x; } }; }, n === 'ui');
  const p = await c.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) errs.push(r.url()); });
  await p.goto(url + '?seed=4&mute'); await p.waitForSelector('[data-ga-action=open-1]');
  const shot = async (k) => {
    await p.screenshot({ path: `${out}/${n}-${k}.png` });
    // Her yasal eylem görünür, en az 48 px, örtülmemiş; metinler taşmıyor.
    errs.push(...await p.evaluate((k) => { const o = [], sel = document.querySelectorAll('[data-ga-action]'); for (const e of sel) { const r = e.getBoundingClientRect(); if (!r.width) continue; const id = e.dataset.gaAction; if (r.width < 47.5 || r.height < 47.5) o.push(`${k} ${id} küçük ${r.width | 0}x${r.height | 0}`); if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) o.push(`${k} ${id} ekran dışı`); }
      for (const e of document.querySelectorAll('.card,.paper,.row,#goal,#feedback,.tag,#book,#stat')) if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) o.push(`${k} taşma ${e.className || e.id}: ${e.textContent.slice(0, 40)}`); return o; }, k));
  };
  const S = () => p.evaluate(() => JSON.parse(JSON.stringify(__GA__.state())));
  const tap = async (id, wait = 90) => { await p.tap(`[data-ga-action="${id}"]`, { timeout: 8000 }); await p.waitForTimeout(wait); };
  const idle = () => p.waitForFunction(() => !document.body.classList.contains('busy'), null, { timeout: 30000 });
  const want = () => p.evaluate(() => GAME_RULES.expected(__GA__.state()));
  const seen = new Set(); const once = async (k) => { if (!seen.has(k)) { seen.add(k); await shot(k); } };
  await p.waitForTimeout(700); await shot('01-acilis'); await tap('open-1', 300); await shot('02-defter');
  await tap('row-' + (await S()).lanes[1].threat.rows.findIndex((r) => r.kind === 'flat'), 200); await shot('03-yanlis-satir');
  await tap(await want(), 200); await shot('04-kanit'); await tap('close', 900); await shot('05-neden-gorundu');
  await tap('card-denetim', 200); await shot('06-kart-secili'); await tap('lane-1', 700); await shot('07-yanlis-onlem'); await p.waitForTimeout(900);
  await tap('end', 1100); await shot('08-tehdit-turu'); await idle(); await p.waitForTimeout(1600);
  // Dokunmatik sürükleme: gerçek dokunma olaylarıyla kartı alana taşı.
  { const cdp = await c.newCDPSession(p), before = (await S()).hand.length, a = await p.locator('[data-card=aritma]').boundingBox(), l = await p.locator('.lane').nth(1).boundingBox();
    const pt = (x, y) => [{ x, y }], x0 = a.x + a.width / 2, y0 = a.y + a.height / 2, x1 = l.x + l.width / 2, y1 = l.y + l.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) }); for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + ((x1 - x0) * i) / 10, y0 + ((y1 - y0) * i) / 10) }); await p.waitForTimeout(16); if (i === 7) await shot('09-surukle'); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(350); await shot('10-cozuldu'); if ((await S()).hand.length !== before - 1) errs.push('dokunmatik sürükleme kartı oynatmadı'); }
  for (let i = 0; i < 260; i++) {
    const s = await S(); if (s.done) break; const id = await want(), pair = s.lanes.some((l) => l.front && l.back);
    if (s.step === 'report') { await p.waitForTimeout(700); await shot(`20-rapor-${s.li + 1}`); }
    if (s.li === 1 && s.tn > 1) await once('11-iki-iz'); if (s.li === 2 && s.lanes.filter((l) => l.threat).length > 1) await once('12-bagimsiz'); if (s.li === 2 && s.hand.length > 6) await once('13-dolu-el'); if (pair && s.li === 2) await once('14-besin-bagi'); if (s.li === 3) { await once('15-kiyi'); if (s.look !== null) await once('16-kiyi-defter'); if (pair) await once('17-kiyi-bag'); }
    if (s.lanes.some((l) => l.threat?.eased.length)) await once('18-yarim-cozum');
    await tap(id); if (id === 'end') { await p.waitForTimeout(100); if (await p.evaluate(() => document.body.classList.contains('busy'))) await p.locator('#board').tap({ force: true, position: { x: 5, y: 5 } }).catch(() => {}); await idle(); }
  }
  if (!(await S()).done) errs.push('son bölüm bitmedi'); await p.waitForTimeout(900); await shot('21-son');
  await tap('again', 300); await p.tap('#map'); await p.waitForTimeout(200); await shot('22-bolumler'); await p.tap('#map');
  for (let i = 0; i < 14 && (await S()).step === 'play'; i++) { await p.evaluate(() => __GA__.step('end')); await p.waitForTimeout(60); const s = await S(); if (s.lanes.some((l) => l.closed) && s.step === 'play') await once('23-sessiz'); } await p.waitForTimeout(400); await shot('24-tekrar');
  // Ses: düğmeyle açılınca oyun hamlesi gerçekten ses başlatır, kapatınca başlatmaz.
  await p.evaluate(() => { window.__ses = 0; const f = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__ses++; return f.apply(this, a); }; });
  const said = () => p.evaluate(() => window.__say.length);
  await p.tap('#mute'); await tap('again', 700); if (await said()) errs.push('düğmeye basılmadan konuştu'); await tap('listen', 200); if ((await said()) !== (n === 'ui' ? 0 : 1)) errs.push('dinle düğmesi: beklenen konuşma sayısı yok'); await tap('end', 1500); const on = await p.evaluate(() => window.__ses); await p.tap('#mute'); await idle(); await p.waitForTimeout(300); const mark = await p.evaluate(() => window.__ses); await tap('end', 1200); if (!on) errs.push('ses açıkken ses başlamadı'); if ((await p.evaluate(() => window.__ses)) !== mark) errs.push('ses kapalıyken ses başladı'); console.log(n, 'başlayan ses:', on);
  console.log(n, 'hata:', errs.length, [...new Set(errs)].slice(0, 25).join('\n  ')); bad += errs.length; await c.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
