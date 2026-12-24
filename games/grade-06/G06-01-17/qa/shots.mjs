// Ekran görüntüsü aracı: node games/grade-06/G06-01-17/qa/shots.mjs <çıktı klasörü> [ad süzgeci]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.join(import.meta.dirname, '..'), out = process.argv[2], only = process.argv[3] ? new RegExp(process.argv[3]) : null; fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(root, 'game', new URL(q.url, 'http://x').pathname); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
await new Promise((r) => srv.on('listening', r));
// [ad, görev, adım, ön eylemler]; '*bitir' görevi çözüp açılışa gelir
const L = [
  ['01-doseme', '001', 0, ['lay-row', 'lay-row']], ['02-kur', '001', 1, ['tok-w', 'op-x']], ['03-kur-hata', '005', 0, ['tok-w', 'op-p', 'tok-h', 'check']], ['04-acilis', '001', 0, ['*bitir']],
  ['05-dondur', '003', 1, []], ['06-dondur-hata', '003', 1, ['rotate', 'key-1', 'key-4', 'key-4', 'check']], ['07-denetim', '016', 0, []], ['08-ters-kur', '014', 0, []], ['09-kazik', '014', 1, ['key-4']],
  ['10-kesim', '019', 0, ['cut-more', 'cut-more']], ['11-kesim-hata', '019', 0, ['cut-go']], ['12-parca-kur', '023', 2, []], ['13-tahmin', '021', 0, ['pos-more', 'pos-more', 'pos-more']], ['14-kesim-U', '021', 1, []],
  ['15-havuz-kur', '025', 0, []], ['16-havuz-hata', '025', 1, ['key-1', 'key-0', 'key-8', 'check']], ['17-bufe', '027', 0, []], ['18-karo', '036', 0, ['lay-row']], ['19-merdiven', '042', 0, ['key-4']],
  ['20-ayak', '049', 0, ['pos-more', 'pos-more']], ['21-kizak', '048', 0, ['pos-more']], ['22-kaydir', '048', 0, ['*kes', 'pos-more', 'pos-more']], ['23-ikiz', '054', 0, ['twin-turn']], ['24-ucgen-kur', '058', 1, []],
  ['25-ters-ucgen', '084', 1, []], ['26-ters-L', '087', 0, ['key-3']], ['27-uzat', '090', 0, ['d0-more']], ['28-kule', '062', 1, []], ['29-raf', '089', 2, []], ['30-kamyon', '077', 1, ['key-3']], ['31-atlas', '083', 0, []],
  ['32-etiket', '007', 0, ['tog-a']], ['33-etiket2', '008', 0, []], ['34-kart', '016', 1, []], ['35-coklu', '094', 1, []], ['36-transfer', '012', 1, []], ['37-acilis-L', '023', 0, ['*bitir']], ['38-para-kur', '052', 1, []], ['39-yazma', '008', 2, []], ['40-fazla', '011', 1, []], ['41-sus', '019', 0, ['*bitir', 'spot-0', 'spot-1', 'deco-2', 'spot-2', 'spot-3']], ['42-sus-maket', '006', 0, ['*bitir', 'spot-0']], ['43-iki-kazik', '063', 1, []], ['44-duzelt', '016', 1, []],
];
const b = await chromium.launch(); let bad = 0;
await Promise.all([['tab', 1400, 876], ['ui', 1280, 560]].map(async ([n, width, height]) => {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true }); const p = await c.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) errs.push(r.url()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?seed=1&mute`, { timeout: 120000 }); await p.waitForFunction(() => window.__G17__ && (window.__G17__.reason() || window.__G17__.stats()?.loaded), null, { timeout: 120000 });
  const solveTo = (f) => p.evaluate((src) => { const ok = new Function('s', `return ${src}`); let k = 0; while (!ok(__GA__.state()) && k++ < 4000) __GA__.step(GAME_RULES.solve(__GA__.state(), 1)[0]); }, f);
  const snap = async (name) => { await p.waitForTimeout(1900); await p.screenshot({ path: `${out}/${n}-${name}.png` }); };
  for (const [name, task, step, pre] of L) {
    if (only && !only.test(name)) continue;
    try {
      await p.evaluate(([t, s]) => window.__G17__.goTask(t, s), [task, step]);
      for (const a of pre) { if (a === '*bitir') await solveTo('s.reveal'); else if (a === '*kes') await solveTo('s.w.cutDone'); else { await p.waitForTimeout(40); const legal = await p.evaluate((x) => __GA__.legalActions().some((q) => q.id === x), a); if (!legal) { errs.push(`${name}: ${a} yasal değil`); continue; } try { await p.locator(`[data-ga-action="${a}"]`).first().tap({ timeout: 20000 }); } catch { errs.push(`${name}: ${a} dokunulamadı: ` + await p.evaluate((x) => { const e = document.querySelector(`[data-ga-action="${x}"]`); const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return `${Math.round(r.x)},${Math.round(r.y)} üstte ${h && (h.id || h.className)}`; }, a)); } } }
      await snap(name);
    } catch (e) { errs.push(`${name}: ${String(e.message).slice(0, 200)}`); }
  }
  if (!only || only.test('50-kasaba')) {
    await p.evaluate(() => __GA__.reset(1)); await solveTo('s.placing && s.town.length >= 4'); await snap('50-kasaba'); await solveTo('s.parade'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/${n}-51-yukselis.png` }); await snap('52-kondu');
    for (const k of ['A', 'B', 'C']) { await solveTo(`s.parade && s.parade.opened === '${k}'`); await snap(`53-mahalle-${k}`); console.log(n, k, JSON.stringify(await p.evaluate(() => { const q = window.__G17__.stats(); return [q.calls, q.triangles]; }))); } await p.evaluate(() => __GA__.step('town-go')); await p.locator('#tools button', { hasText: 'Kasabam' }).tap(); await snap('54-kasabam');
    await p.locator('#sound-open').tap(); await snap('55-ses'); await p.locator('#sound-close').tap();
    await p.evaluate(() => { const ex = GAME_RULES.LEVELS.find((l) => l.part === 'exam'); window.__G17__.goTask(ex.taskIds[0], 0); }); await snap('56-sinav');
  }
  if (errs.length) { bad++; console.log(n, errs.join('\n   ')); }
}));
await b.close(); srv.close(); console.log(bad ? 'sorun var' : 'temiz'); process.exit(bad ? 1 : 0);
