// Haritadaki bölümler (L01–L06, L08–L19, L21, L23, L24), haritadan açılıp gerçek dokunuşla oynanır. Sesler sessiz (--mute).
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
const dir = join(import.meta.dirname, '../game'), out = join(import.meta.dirname, 'shots/tezgah');
mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg' };
const server = createServer((q, r) => { const p = join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(dir + sep) || !existsSync(p)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'Content-Type': types[extname(p)] + '; charset=utf-8' }); r.end(readFileSync(p)); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
// VIEW=2d: WebGL yokken kullanılan düz görünümde aynı oyun.
const flat = process.env.VIEW === '2d';
const url = 'http://127.0.0.1:' + server.address().port + '/index.html?mute' + (flat ? '&view=2d' : '');
const ready = () => window.__GA__?.state() && (location.search.includes('view=2d') || window.__SINK__?.stats()?.firstFrameMs);
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const only = process.argv.slice(2);
try {
  for (const [name, width, height] of [['tablet', 1400, 876], ['kisa', 1280, 560]].filter(x => !process.env.BOY || process.env.BOY === x[0])) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, locale: 'tr-TR' });
    let page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 300)));
    await page.goto(url);
    await page.waitForFunction(ready, null, { timeout: 90000 });
    const tap = id => page.locator('[data-ga-action="' + id + '"]').first().tap({ timeout: 20000 });
    const state = () => page.evaluate(() => window.__GA__.state());
    const good = () => page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
    const shot = async (n, ms = 2400) => { await page.waitForTimeout(ms); await page.screenshot({ path: join(out, (flat ? 'fb-' : '') + name + '-' + n + '.png') }); };
    const check = async where => {
      const bad = await page.evaluate(() => {
        const map = !document.getElementById('map').hidden, list = [...document.querySelectorAll(map ? '#map button' : 'button')].filter(b => b.offsetWidth && !b.disabled), found = [];
        const legal = map ? [] : window.__GA__.legalActions().map(a => a.id);
        for (const id of legal) if (!list.some(b => b.dataset.gaAction === id)) found.push('düğme yok: ' + id);
        for (const b of list) {
          b.scrollIntoViewIfNeeded?.();
          const r = b.getBoundingClientRect();
          if (r.width < 47.9 || r.height < 47.9) found.push('küçük: ' + b.textContent + ' ' + r.width + 'x' + r.height);
          if (r.top < 0 || r.left < 0 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5) found.push('dışarıda: ' + b.textContent);
          else if (!b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) found.push('örtülü: ' + b.textContent);
        }
        const aside = document.getElementById('notebook'); if (aside.scrollHeight > aside.clientHeight + 2) found.push('defter kayıyor ' + (aside.scrollHeight - aside.clientHeight) + ' px');
        const w = document.getElementById('work'); if (w.scrollHeight > w.clientHeight + 2) found.push('defter içi kayıyor ' + (w.scrollHeight - w.clientHeight) + ' px');
        const guide = document.getElementById('guide').getBoundingClientRect();
        for (const b of document.querySelectorAll('#hot button, #mebbox button')) { const r = b.getBoundingClientRect(); if (r.width && r.left < guide.right - 2 && guide.left < r.right - 2 && r.top < guide.bottom - 2 && guide.top < r.bottom - 2 && !map) found.push('kılavuz altında: ' + (b.textContent || b.getAttribute('aria-label'))); }
        const hot = [...document.querySelectorAll('#hot button')].map(b => [b.textContent, b.getBoundingClientRect()]);
        for (let i = 0; i < hot.length; i++) for (let j = i + 1; j < hot.length; j++) { const a = hot[i][1], c = hot[j][1]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) found.push('üst üste: ' + hot[i][0] + ' / ' + hot[j][0]); }
        return found;
      });
      if (bad.length) console.log(name, where, bad.join(' | '));
      return bad.length;
    };
    let faults = 0;
    const openMap = async level => { await page.locator('#mapOpen').tap(); if (level === 'G06-02-17-L08') { await shot('00-harita', 500); faults += await check('harita'); } await page.locator('[data-level="' + level + '"]').tap(); };
    const touch = await ctx.newCDPSession(page);
    const drag = async (from, to) => {
      const send = (type, p) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
      await send('touchStart', from);
      for (let i = 1; i <= 8; i++) await send('touchMove', [from[0] + (to[0] - from[0]) * i / 8, from[1] + (to[1] - from[1]) * i / 8]);
      await send('touchEnd');
    };
    // Bilerek yapılan ilk yanlışlar: [görev türü/adım] → dokunuşlar
    const wrong = {
      // L18: bir modülle kapatılınca etikete yanlış sayı; L19: kovadakileri ayırmayan ilk sürahi.
      'box/blabel': () => ['key-9', 'check'],
      'sieve/sieve': q => [...(() => { const i = q.liquids.findIndex(l => q.kinds.some(k => k.m * l.v < l.m * k.v)); return i < 0 ? ['cannot'] : ['jug-' + i, 'pour']; })()],
      // L18 indirmeden bil, L19 dökmeden bil ve arkadaşın planı: ilk cevap bilerek yanlış.
      'box/bpredict': q => { const d = (q.base.m + q.start.reduce((a, i) => a + q.parts[i].m, 0)) / (q.base.v + q.start.reduce((a, i) => a + q.parts[i].v, 0)), r = d < q.liquid.m / q.liquid.v ? 'float' : d > q.liquid.m / q.liquid.v ? 'sink' : 'stay'; return ['flag-' + ['float', 'stay', 'sink'].find(f => f !== r), 'let']; },
      'sieve/spick': () => ['pour'], 'sieve/splan': () => ['step-ok'],
      // L21: seçimden sonra kış getirilir; yanlış seçim donup görülür.
      'cold/cold': q => [...({ mass: ['add-20'], jars: ['slot-0'], nets: ['slot-1', 'slot-2', 'slot-4'], lake: ['slot-2', 'slot-3'] }[q.ask] || ['fill-' + q.opts.findIndex(x => x !== q.answer)]), 'chill'],
      'cut/saw': q => [q.answer === 3 ? 'mark-6' : 'mark-3', 'cut'],
      'sort/sort': q => ['parcel-0', 'bin-' + [0, 1, 2, 3].find(i => i !== q.parcels[0].answer)],
      'layer/layer': q => [...q.order.slice().reverse().flatMap((l, i) => ['liq-' + l, 'slot-' + i]), 'pour'],
      'proof/proof': q => ['sample-' + (q.answer + 1) % 5],
      'tool/tvessel': q => ['vessel-' + (q.vessel + 1) % 3], 'audit/arow': q => ['row-' + (q.row + 1) % 4],
      'crane/build': q => ['add-10', 'lift'], 'equal/fill': () => ['fill-0', 'fill-1', 'fill-2', 'fill-2', 'weigh'],
      'bath/bath': q => ['bath-' + (q.answer + 1) % 4, 'pour'],
      'full/match': () => ['cup-10', 'check'], 'sheet/load': () => ['add-10', 'dunk'], 'audit/afix': q => q.cell === 'place' ? ['flag-' + ['float', 'stay', 'sink'].find(f => f !== q.fix), 'test'] : ['key-7', 'check', 'test'],
      'equal/eplace': q => ['gap-' + (q.pos + 1) % 3], 'site/s0': q => ['flag-' + ['float', 'stay', 'sink'].find(f => f !== q.objects[0].result), 'let'], 'tool/tpush': q => [q.result === 'float' ? 'push-read' : 'push-rod'], 'drop/drop': q => ['bead-' + q.beads.findIndex(b => b.rest !== q.targets[0])]
    };
    for (const [n, level] of [1, 2, 4, 4, 5, 5, 6, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 24, 23].map(n => [n, 'G06-02-17-L' + String(n).padStart(2, '0')])) {
      if (only.length && !only.includes(String(n))) continue;
      // MEB görseli yalnız sitede açılır; burada yer tutucu görsel verilir (soru metni kullanılmaz).
      if (n === 23) await page.evaluate(() => { window.MasalBridge.mebImage = async () => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="700" height="900"><rect width="700" height="900" fill="#fff" stroke="#234" stroke-width="6"/><text x="60" y="120" font-size="44">yer tutucu görsel</text></svg>'); });
      await openMap(level);
      const done = new Set();
      for (let i = 0; i < 90; i++) {
        const s = await state(); if (s.port) break;
        const q = await page.evaluate(() => window.GAME_RULES.task(window.__GA__.state()));
        const at = q.kind + '/' + s.step;
        if (q.kind === 'meb') await page.waitForTimeout(250);
        const key = at + (s.way || '');
        if (!done.has(key)) {
          done.add(key); await page.waitForTimeout(1600); faults += await check(n + ' ' + at); await shot(n + '-' + (s.way ? s.way + '-' : '') + s.step, 300);
          if (wrong[at]) { for (const k of wrong[at](q)) await tap(k); await shot(n + '-' + (s.way ? s.way + '-' : '') + s.step + '-yanlis', 1800); faults += await check(n + ' ' + at + ' yanlış'); if (q.kind !== 'site' && q.kind !== 'box' && !await page.evaluate(() => window.GAME_RULES.exam(window.__GA__.state()))) assert.ok((await state()).err, at + ' hata beklendi'); if ((await state()).quiz) { // yanlıştan sonra sayı sorusu: bir kez yanlış sayı da denenir
              for (const k of ['key-9', 'key-9', 'check']) await tap(k); await shot(n + '-' + s.step + '-sayi', 600); faults += await check(n + ' ' + at + ' sayı');
              assert.equal((await state()).err, 'E_QUIZ'); if (at === 'proof/proof') while ((await state()).quiz) await tap(await good()); }
            if (at === 'proof/proof' || at === 'tool/tvessel') { await tap('hint'); await shot(n + '-ipucu', 1500); faults += await check('ipucu'); } continue; }
        }
        // testere parmakla sürüklenir
        if (!flat && at === 'cut/saw' && s.ti === 1 && !done.has('drag')) {
          done.add('drag'); await page.waitForTimeout(1600);
          const p = await page.evaluate(() => { const cam = window.__VIEW3D__.camera(), box = document.getElementById('world').getBoundingClientRect();
            const at = (x, y, z) => { const v = cam.position.clone().set(x, y, z).project(cam); return [box.left + (1 + v.x) * box.width / 2, box.top + (1 - v.y) * box.height / 2]; };
            return [at(-4.25, 1.55, 0), at(-4 + 7 * .42, 1.13, 0)]; });
          await drag(p[0], p[1]); const got = (await state()).mark; console.log(name, 'testere sürükleme → çizgi', got); assert.ok(got >= 6 && got <= 8, 'testere sürüklenmedi ' + got);
          continue;
        }
        // L24: cisim kavanozda parmakla sürüklenerek de konur
        if (q.kind === 'site' && s.step === 's1' && !s.job.shown && !done.has('jar')) {
          done.add('jar'); await page.waitForTimeout(600);
          if (process.env.VIEW === '2d') {
            const r = await page.locator('.jarbody').boundingBox();
            await drag([r.x + r.width / 2, r.y + r.height * .12], [r.x + r.width / 2, r.y + r.height * .85]);
          } else { // 3B: cisim tezgâhtan alınır, kavanozun dibine bırakılır
            const w = await page.locator('#world').boundingBox(), from = await page.evaluate(() => window.__SINK__.grab());
            const x = await page.evaluate(() => [window.SINK_SITE.x, window.SINK_SITE.zones.sink, window.SINK_SITE.z]);
            const to = await page.evaluate(([a, b, c]) => { const cam = window.__VIEW3D__.camera(), v = cam.position.clone().set(a, b + .1, c).project(cam), r = document.getElementById('world'); return [(1 + v.x) * r.clientWidth / 2, (1 - v.y) * r.clientHeight / 2]; }, x);
            await drag([w.x + from[0], w.y + from[1]], [w.x + to[0], w.y + to[1]]);
          }
          await page.waitForTimeout(300); const got = (await state()).flag; console.log(name, 'kavanozda sürükleme →', got); assert.equal(got, 'sink');
          await shot(n + '-surukle', 600); faults += await check(n + ' sürükleme');
        }
        const g = await good();
        // L18/L19 (3B): modül, sürahi ve kepçe bir kez parmakla taşınır.
        if (!flat && ((q.kind === 'box' && /^part-/.test(g)) || (q.kind === 'sieve' && (/^jug-/.test(g) || g === 'skim'))) && !done.has('carry' + g.split('-')[0])) {
          done.add('carry' + g.split('-')[0]); await page.waitForTimeout(1600);
          const w = await page.locator('#world').boundingBox(), p = await page.evaluate(id => window.__SINK__.carryPoint(id), g);
          const before = JSON.stringify((await state()).job);
          await drag([w.x + p.from[0], w.y + p.from[1]], [w.x + p.to[0], w.y + p.to[1]]); await page.waitForTimeout(300);
          const moved = JSON.stringify((await state()).job) !== before; console.log(name, 'sürükleme', g, '→', moved); assert.ok(moved, g + ' sürüklenmedi');
          await shot(n + '-surukle-' + g.split('-')[0], 900); continue;
        }
        // paket ve kap bir kez de doğrudan 3B nesneye dokunularak seçilir
        if (!flat && (g === 'parcel-1' || g === 'liq-' + q.order?.[1]) && !done.has('3d' + n)) {
          done.add('3d' + n); await page.waitForTimeout(1200);
          const k = +g.split('-')[1];
          // Etiketin hemen üstü, 3B nesnenin kendisidir.
          const r = await page.locator('[data-ga-action="' + g + '"]').boundingBox(), p = [r.x + r.width / 2, r.y - (q.kind === 'sort' ? 50 : 55)];
          await page.touchscreen.tap(p[0], p[1]);
          if ((await state()).sel !== k) console.log(name, '3B dokunma seçmedi', g, p, await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.outerHTML.slice(0, 120), p)); continue;
        }
        await tap(g);
      }
      const end = await state(); assert.ok(end.port, n + ' bitmedi');
      await shot(n + '-sonuc', 2600); faults += await check(n + ' sonuç');
      console.log(name, level, 'yıldız', !!end.passed[level], 'temiz', end.levelRecords.filter(r => r.clean).length);
    }
    if (!only.length || only.includes('son')) {
      await openMap('G06-02-17-L02');
      for (let i = 0; i < 80; i++) { const s = await state(); if (s.port) break; if (i === 1) { await page.waitForTimeout(1500); faults += await check('L02'); await shot('2-eski', 300); } await tap(await good()); }
      await shot('2-eski-sonuc', 3500); faults += await check('L02 sonuç');
      const before = await state();
      await page.reload(); await page.waitForFunction(ready, null, { timeout: 90000 });
      const after = await state(); assert.deepEqual([after.level, after.port, Object.keys(after.passed).sort()], [before.level, before.port, Object.keys(before.passed).sort()]);
      // Son bölüm ve bitiş ekranı
      await openMap('G06-02-17-L07');
      for (let i = 0; i < 80; i++) { const s = await state(); if (s.done) break; await tap(await good()); }
      await shot('9-bitis', 9000); faults += await check('bitiş');
      await page.locator('#mapOpen').tap(); await shot('9-bitis-harita', 500); faults += await check('bitiş harita');
    }
    // Yayındaki sürümün bitmiş kaydı: bitiş ekranı yeni bölümleri söyler ve ilk yeni bölüme götürür.
    if (!only.length || only.includes('eski')) {
      const saves = JSON.parse(readFileSync(join(import.meta.dirname, '../../../../tests/unit/games/G06-02-17.saves.json'), 'utf8'));
      for (const [kind, save] of [['biten', saves.finished], ['yarim', saves.middle]]) {
        await page.evaluate(v => localStorage.setItem('sink-float-v2', v), JSON.stringify(save));
        const old = await ctx.newPage(); await old.addInitScript(v => { if (!sessionStorage.getItem('k')) { localStorage.setItem('sink-float-v2', v); sessionStorage.setItem('k', '1'); } }, JSON.stringify(save));
        await page.close().catch(() => {});
        await old.goto(url); await old.waitForFunction(ready, null, { timeout: 90000 }); await old.waitForTimeout(3000);
        const got = await old.evaluate(() => window.__GA__.state());
        assert.deepEqual([got.done, got.li, got.step, got.records.length], [save.done, save.li, save.step, save.records.length]);
        await old.screenshot({ path: join(out, (flat ? 'fb-' : '') + name + '-eski-' + kind + '.png') });
        if (kind === 'biten') { await old.locator('#firstNew').tap(); await old.waitForTimeout(1500); assert.equal((await old.evaluate(() => window.__GA__.state())).level, 'G06-02-17-L08'); }
        page = old;
      }
    }
    console.log(name, 'yerleşim kusuru', faults, 'sayfa hatası', errors.length, errors.slice(0, 5).join(' | '), JSON.stringify(await page.evaluate(() => window.__SINK__.stats())));
    await ctx.close();
  }
} finally { await browser.close(); server.close(); }
