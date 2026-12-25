// Gerçek dokunuşla oynanış, ekran görüntüsü ve ölçüm: node qa/oyna.mjs <çıktı klasörü> [--view=tab,ui,genis] [--halls=1,6,7] [--gpu]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const root = path.join(import.meta.dirname, '..'), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(root, 'game', new URL(q.url, 'http://x').pathname); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
await new Promise((r) => srv.on('listening', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch({ args: process.argv.includes('--gpu') ? ['--ignore-gpu-blocklist', '--use-angle=d3d11', '--mute-audio'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }); let bad = 0;
const views = [['tab', 1400, 876], ['ui', 1280, 560], ['genis', 2000, 985]].filter(([n]) => (arg('view') || 'tab,ui,genis').split(',').includes(n));
for (const [n, width, height] of views) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true }), p = await c.newPage(), errs = [], layout = new Set();
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errs.push(m.text()); }); p.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1') && !/^(data|blob):/.test(r.url())) errs.push('dış istek ' + r.url()); }); p.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) errs.push(r.url()); });
  await p.goto(url + '?seed=4&mute=1'); await p.waitForFunction(() => window.__KE__?.ready(), null, { timeout: 60000 });
  await p.evaluate(() => { const s = __GA__.snapshot(); for (const l of GAME_RULES.LEVELS) s.open[l.id] = true; __GA__.restore(s); });
  const count = await p.evaluate(() => GAME_RULES.LEVELS.length), halls = arg('halls')?.split(',').map((x) => +x - 1) ?? [...Array(count).keys()];
  const st = () => p.evaluate(() => { const s = __GA__.state(), m = __KE__.sim(), R = GAME_RULES, legal = R.actions(s).map((a) => a.id);
    return { step: s.step, li: s.li, li0: s.li0, ti: s.ti, stage: s.stage, proof: !!s.proof, cargo: s.cargo?.w || null, note: !!s.note, review: !!s.review, good: R.expected(s), wrong: (() => { const bad = (x) => R.actions(x).map((a) => a.id).filter((id) => R.tags(x, { id }).some((t) => t.endsWith('violate'))), now = bad(s); if (now.length || s.step !== 'maze' || s.cargo) return now;
      // Taşıma işlerinde yanlış hedefte verilir: önce yanlış bir sözcük alınır.
      return legal.filter((id) => { if (!id.startsWith('word-') || id === R.expected(s)) return false; const c = JSON.parse(JSON.stringify(s)); R.apply(c, { id }); return !!c.cargo && bad(c).length > 0; }); })(), moving: m.moving || !!m.waiting, face: m.facing && m.facing.kind + '-' + m.facing.i }; });
  const shot = (k) => p.screenshot({ path: `${out}/${n}-${k}.png` });
  // Görsel denetim: üst üste binen kartlar, taşan yazı.
  const check = async (where) => { for (const x of await p.evaluate(() => { const r = [], vis = (e) => e.offsetParent !== null || e.getClientRects().length, box = (e) => e.getBoundingClientRect();
      const W = [...document.querySelectorAll('#words .word:not(.gone):not(.fly):not(.cargo):not(.held)')].filter((e) => vis(e) && getComputedStyle(e).visibility !== 'hidden');
      W.forEach((a, i) => W.slice(i + 1).forEach((q) => { const A = box(a), B = box(q), dx = Math.min(A.right, B.right) - Math.max(A.left, B.left), dy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (dx > 6 && dy > 6) r.push(`kart üstüne kart: ${a.textContent} / ${q.textContent}`); }));
      for (const q of ['#sign', '#card', '#band', '#page']) { const e = document.querySelector(q); if (!e || e.hidden || getComputedStyle(e).visibility === 'hidden') continue; const B = box(e); if (B.bottom > innerHeight + 2 || B.right > innerWidth + 2) r.push(q + ' ekran dışında'); if (q !== '#page' && e.scrollHeight > e.clientHeight + 4) r.push(`${q} taşıyor ${e.scrollHeight - e.clientHeight}px`); }
      const s = document.querySelector('#sign'), g = document.querySelector('#world'); if (s && g && !document.querySelector('#app.paged') && box(s).bottom > box(document.querySelector('#words')).top + 4 && box(s).left < box(document.querySelector('#words')).right - 4) r.push('tabela labirente biniyor');
      return r; })) layout.add(`${where}: ${x}`); };
  const tap = async (id) => { try { await p.tap(`[data-ga-action="${id}"]`, { timeout: 4000 }); return true; } catch (e) { if (process.argv.includes('--log')) console.log('dokunulamadı', id, e.message.split('\n').slice(-6).join(' | ')); return false; } };
  const arrive = () => p.waitForFunction(() => { const m = __KE__.sim(); return m.facing || (!m.moving && !m.waiting); }, null, { timeout: 20000 }).catch(() => {});
  // Bir eylemi gerçek dokunuşla yaptırır: yürü, önünde dur, yeniden dokun.
  const does = async (id, facedShot) => {
    const before = await st(); if (!(await tap(id))) return false;
    if (!/^(word|fly)/.test(id)) { await p.waitForTimeout(150); return true; }
    await arrive(); const a = await st();
    if (a.face && JSON.stringify([a.ti, a.stage, a.cargo, a.note]) === JSON.stringify([before.ti, before.stage, before.cargo, before.note])) { if (facedShot) { await p.waitForTimeout(400); await shot(facedShot); await check(facedShot); } await p.waitForTimeout(480); await tap(id); }
    await p.waitForTimeout(250); return true;
  };
  for (const i of halls) {
    const key = `L${String(i + 1).padStart(2, '0')}`, begin = Date.now(); let wronged = 0, moves = 0, stuck = 0, shots = new Set(), done = false;
    const once = async (k, w = 0) => { if (shots.has(k)) return; shots.add(k); await p.waitForTimeout(w); await shot(`${String(i + 1).padStart(2, '0')}-${k}`); await check(`${n} salon ${i + 1} ${k}`); };
    await p.tap('#map'); await p.waitForTimeout(150); if (i === halls[0]) await once('harita', 200); if (!(await tap('level-' + i))) await p.tap('#levels [aria-current]'); await p.waitForTimeout(400);
    while (!done && moves < 90 && Date.now() - begin < 150000) {
      const s = await st(); moves += 1; if (process.argv.includes('--log')) console.log('   ', ((Date.now() - begin) / 1000).toFixed(1), s.step, s.ti, s.stage, s.cargo, s.good, s.face, s.moving);
      if (s.step === 'lesson') { await once(`ders${s.li0}`, 600); await tap('learn'); await p.waitForTimeout(200); continue; }
      if (s.step === 'end') { await once('son', 900); done = true; break; }
      if (s.step === 'meb') {
        await once('meb', 300);
        for (let r = 0; r < 2; r++) { const qs = await p.evaluate(() => { const s = __GA__.state(); return GAME_RULES.MEB.tests[s.mt]?.questions.map((q) => [q.no, q.answer]) || []; });
          for (const [j, [no, ans]] of qs.entries()) await tap(`meb-${no}-${j === 1 ? 'ABCD'[('ABCD'.indexOf(ans) + 1) % 4] : ans}`);
          await once(`meb-isaretli`, 200); await tap('mebfinish'); await p.waitForTimeout(250); await p.evaluate(() => { document.querySelector('#page').scrollTop = 1e4; }); await once(`meb-sonuc${r + 1}`, 200); await tap('mebretry'); await p.waitForTimeout(250); }
        done = true; break;
      }
      if (s.step === 'page') {
        await once('sayfa', 300);
        if (s.review) { await once(wronged === 1 ? 'yanlis' : 'dogru', 200); if (wronged === 1) wronged = 2; await tap('next'); }
        else if (!wronged) { wronged = 1; await tap(s.wrong[0]); } else await tap(s.good);
        await p.waitForTimeout(200); continue;
      }
      await once(`yol-${s.step}`, 700);
      if (!wronged && s.step !== 'lens' && s.wrong.length && s.good !== 'hint') {
        await does(s.wrong[0], 'xx' === key ? null : `${String(i + 1).padStart(2, '0')}-yuz`);
        if ((await st()).note) { wronged = 2; await once('yanlis', 600); }
        else if (++stuck > 3) wronged = 2;
        continue;
      }
      const ok = await does(s.good, s.cargo && !shots.has('tasi') ? (shots.add('tasi'), `${String(i + 1).padStart(2, '0')}-tasi`) : null);
      const a = await st();
      if (a.ti !== s.ti || a.stage !== s.stage || !!a.proof !== !!s.proof) await once(`dogru${a.ti > s.ti ? '' : '-yarim'}`, 450);
      else if (a.cargo && !s.cargo) await once('agzinda', 500);
      else if (!ok || (a.step === s.step && !a.face)) { await p.waitForTimeout(500); }
    }
    console.log(n, key, done ? 'bitti' : 'BİTMEDİ ' + JSON.stringify(await st()), Math.round((Date.now() - begin) / 1000), 'sn', moves, 'hamle', wronged === 2 ? '' : '(yanlış denenmedi)');
    if (!done) { await shot(`${String(i + 1).padStart(2, '0')}-takildi`); errs.push('bitmedi ' + key); }
  }
  console.log(n, 'hata', errs.length, errs.slice(0, 6)); console.log(n, 'yerleşim', layout.size); for (const x of [...layout].slice(0, 40)) console.log('  ', x); bad += errs.length; await c.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
