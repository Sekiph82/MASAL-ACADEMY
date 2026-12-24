// Ekran görüntüsü ve duman testi: node games/grade-06/G06-04-12/qa/shots.mjs <çıktı klasörü>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.join(import.meta.dirname, '..'), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.ogg': 'audio/ogg', '.mjs': 'text/javascript' };
const srv = http.createServer((q, r) => { const p = path.join(root, 'game', new URL(q.url, 'http://x').pathname); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
await new Promise((r) => srv.on('listening', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch(); let bad = 0;
await Promise.all([['tab', 1400, 876], ['ui', 1280, 560]].map(async ([n, width, height]) => {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true }), p = await c.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) errs.push(r.url()); });
  await p.goto(url + '?seed=4&mute'); await p.waitForSelector('[data-ga-action=learn]');
  const shot = (k) => p.screenshot({ path: `${out}/${n}-${k}.png` });
  const tap = async (id) => { await p.tap(`[data-ga-action="${id}"]`); await p.waitForTimeout(60); };
  const good = () => p.evaluate(() => GAME_RULES.expected(__GA__.state()));
  const solveOne = async () => { while (await p.evaluate(() => __GA__.state().step) === 'ask') await tap(await good()); };
  await p.waitForTimeout(400); await shot('1-ders'); await tap('learn'); await tap('card-nar'); await p.waitForTimeout(250); await shot('2-dik'); await tap('put-2-0');
  const plant = async () => { const a = await p.evaluate(() => { const s = __GA__.state(), best = { Mimi: 'cilek', Bobo: 'cilek', Lulu: 'nar', Gogo: 'karpuz' };
    for (const r of [s.next, 0, 1, 2, 3, 4]) { const k = best[s.lanes[r]]; if (s.sun < GAME_RULES.CARDS[k].cost || s.plants.some((x) => x.r === r && GAME_RULES.CARDS[x.k].hit?.[s.lanes[r]])) continue; for (const c of [0, 1, 2, 3]) if (!s.plants.some((x) => x.r === r && x.c === c) && !s.mobs.some((m) => m.r === r && m.c === c)) return [k, `put-${r}-${c}`]; } return null; }); if (a) { await tap('card-' + a[0]); await tap(a[1]); } };
  for (let i = 0; i < 12; i++) {
    if (await p.evaluate(() => __GA__.state().step) === 'final') break;
    if (i === 2) { await tap(await p.evaluate(() => 'ans-' + GAME_RULES.cur(__GA__.state()).opts.findIndex((o) => o.err))); await p.waitForTimeout(900); await shot('3-yanlis'); }
    else { await solveOne(); if (i === 1) { await p.waitForTimeout(250); await shot('4-ates'); } }
    await plant(); await p.waitForTimeout(500); await tap('next');
    const last = await p.evaluate(() => { const s = __GA__.state(); return s.step === 'ask' && s.qi === s.q.length - 3; });
    if (last) { await p.waitForTimeout(700); await shot('5-son-dalga'); }
  }
  await tap('finale'); await p.waitForTimeout(1500); await shot('6-final'); await p.waitForSelector('[data-ga-action=onward]', { timeout: 20000 }); await p.waitForTimeout(2100); await shot('7-sonuc');
  await p.evaluate(() => { const s = __GA__.state(); s.unlocked = 6; GAME_RULES.jumpTo(s, 6); __GA__.restore(s); }); await p.waitForTimeout(300); await shot('8-sinav');
  await p.evaluate(() => { const s = __GA__.state(); GAME_RULES.jumpTo(s, 5); __GA__.restore(s); }); await p.click('#book'); await p.waitForTimeout(300); await shot('13-defter'); await p.click('#book'); await tap(await good()); await p.waitForTimeout(300); await shot('14-neden');
  // Öteki ipucunu kurmak: açıklama canavar adını sıfat saymamalı.
  { const snap = await p.evaluate(() => JSON.stringify(__GA__.state())); const w = await p.evaluate(() => { const q = GAME_RULES.cur(__GA__.state()); return q.order ? [q.order[1], 'is', q.answer[2], 'than', q.order[2]].map((x) => 'word-' + q.tiles.indexOf(x)) : null; }); if (w && !w.includes('word--1')) { for (const x of w) await tap(x); await tap('check'); await p.waitForTimeout(400); await shot('16-neden-yanlis'); } await p.evaluate((x) => __GA__.restore(JSON.parse(x)), snap); }
  await solveOne(); await p.waitForTimeout(500); await shot('15-neden-sonra'); await tap('next'); await tap('hint'); await p.click('#map'); await p.waitForTimeout(300); await shot('9-harita'); await p.click('#map');
  for (const [k, f] of [['10-dokun', 'tap'], ['11-cumle', 'tiles']]) { await p.evaluate((f) => { const s = __GA__.state(); s.qi = s.q.findIndex((q) => q[f]); s.step = 'ask'; s.built = []; __GA__.restore(s); }, f); await p.waitForTimeout(1100); if (f === 'tiles') for (let i = 0; i < 3; i++) await tap(await good()); await p.waitForTimeout(200); await shot(k); await solveOne(); await p.waitForTimeout(250); await shot(k + '-sonra'); }
  await p.evaluate(() => { const s = __GA__.state(); GAME_RULES.jumpTo(s, 6); while (!s.done) GAME_RULES.apply(s, { id: GAME_RULES.expected(s) }); __GA__.restore(s); }); await p.waitForTimeout(500); await shot('12-son'); if (!(await p.locator('[data-ga-action=again]').isVisible())) errs.push('sınav sonunda çıkış yok'); else { await tap('again'); if (await p.evaluate(() => __GA__.state().step) !== 'ask') errs.push('sınav tekrarı açılmadı'); }
  console.log(n, 'hata:', errs.length, errs[0] || ''); bad += errs.length; await c.close();
})); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
