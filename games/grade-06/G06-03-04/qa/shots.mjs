// Oyunu baştan sona dokunarak oynar, iki tablet görünümünde ekran alır ve yerleşimi ölçer.
// Kullanım: node qa/shots.mjs <çıktı klasörü> [tohum] [w|h|p] [süzgeç]
import { createServer } from 'node:http'; import { readFile, mkdir } from 'node:fs/promises'; import { extname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
const out = process.argv[2], seed = process.argv[3] || '1', only = process.argv[4], filter = process.argv[5] && new RegExp(process.argv[5]), root = fileURLToPath(new URL('../game/', import.meta.url)); await mkdir(out, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]), b = await readFile(join(root, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': mime[extname(p)] || 'text/html' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
await new Promise((ok) => srv.on('listening', ok)); const url = `http://127.0.0.1:${srv.address().port}/`;
const br = await chromium.launch(); let bad = 0;
const audit = () => { // taşan, kesilen, küçük ya da örtülen düğme ve yazılar
  const W = innerWidth, H = innerHeight, res = [], name = (e) => `${e.id || e.className}:${(e.textContent || '').slice(0, 24)}`;
  for (const e of document.querySelectorAll('button,#goal,#line,.stone,.strip,.sentence,.means,.tag,.place span')) {
    if (!e.checkVisibility() || (document.querySelector('#album:not([hidden])') && !e.closest('#album header'))) continue; const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) res.push('taşma ' + name(e) + ` ${r.left | 0},${r.top | 0},${r.right | 0},${r.bottom | 0}`);
    if (!e.matches('.spot,.live,.place') && e.scrollWidth > e.clientWidth + 2 && e.clientWidth) res.push('kesik ' + name(e));
    if (e.matches('button:not(:disabled):not(.got)')) { if (r.width < 47.5 || r.height < 47.5) res.push('küçük ' + name(e)); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (h && !e.contains(h)) res.push('örtülü ' + name(e) + ' < ' + name(h)); }
  }
  const a = document.querySelector('#bubble').getBoundingClientRect(), l = document.querySelector('#line').getBoundingClientRect(); if (l.bottom > a.bottom + 1) res.push('balon taştı'); if (a.top < 0 || a.bottom > H) res.push('balon dışarıda');
  for (const i of document.images) if (i.checkVisibility() && i.complete && !i.naturalWidth && i.getAttribute('src')) res.push('resim yok ' + i.getAttribute('src'));
  return res;
};
for (const [v, w, h] of [['w', 1400, 876], ['h', 1280, 560], ['p', 876, 1400]]) {
  if (only ? !only.includes(v) : v === 'p') continue;
  const page = await br.newPage({ viewport: { width: w, height: h } }); page.on('pageerror', (e) => { bad++; console.log('HATA', e.message); }); page.on('console', (m) => { if (m.type() === 'error') console.log('konsol', m.text()); });
  await page.goto(`${url}?seed=${seed}&mute`); await page.waitForFunction(() => window.__GA__); let n = 0;
  const shot = async (tag) => { const name = `${v}-${String(n++).padStart(2, '0')}-${tag}`; if (filter && !filter.test(name)) return; await page.waitForTimeout(1500); await page.screenshot({ path: join(out, name + '.png') }); const r = await page.evaluate(audit); if (r.length) { bad += r.length; console.log(name, r.join(' | ')); } };
  const st = () => page.evaluate(() => { const s = window.__GA__.snapshot(), R = window.GAME_RULES, m = s.step !== 'map', c = m && s.step === 'card' ? R.cards(s) : []; return { step: s.step, li: s.li, q: m ? s.q[s.qi] : '', a: s.done ? null : R.expected(s), done: s.done, found: s.found.length, live: s.live, built: s.built.length, tried: s.tried.length, wrong: s.step === 'card' && !s.tried.length ? c.findIndex((x) => !x.ok) : -1, bad: s.step === 'build' && !s.miss ? R.stones(s).findIndex((x) => x.err) : -1 }; });
  const tap = async (id) => { const b = page.locator(`[data-ga-action="${id}"]`); await b.click({ timeout: 5000, force: true }); };
  let last = '';
  for (let i = 0; i < 260; i++) {
    const s = await st(), tag = `${s.li + 1}${s.q}-${s.step}`; if (s.done) break;
    if (tag !== last) { await shot(tag); last = tag; }
    if (s.wrong >= 0 && s.li !== 3) { await tap('card-' + s.wrong); await shot(tag + '-secili'); await tap('send-card'); await shot(tag + '-yanlis'); }
    if (s.li === 1 && s.bad >= 0) { await tap('stone-' + s.bad); await tap('check'); await shot(tag + '-yanlis'); }
    if (s.step === 'look' && s.found === 1) await shot(tag + '-iz'); if (s.step === 'live' && s.live === 2) await shot(tag + '-son');
    const a = (await st()).a; if (a === 'check') await shot(tag + '-dolu'); await tap(a);
  }
  await shot('son'); await page.click('#book'); await shot('defter'); await page.close();
}
await br.close(); srv.close(); console.log('bitti, sorun:', bad);
