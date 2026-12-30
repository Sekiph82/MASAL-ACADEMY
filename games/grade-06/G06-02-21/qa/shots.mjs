// Gerçek dokunuş ve sürüklemeyle oynar, ekran alır ve düzeni ölçer. node qa/shots.mjs [tohum] [boyut] [K|T|E|B|C|M|D]  (sira.sh browser ile)
// Üçüncü değer verilirse yalnız o oturum oynanır (K bölüm, T sekiz iş, E sınav, B kapalı kutu, C loş cadde, M müzik büfesi): her koşu iki dakikanın altında kalır.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';
import assert from 'node:assert/strict';

const dir = join(import.meta.dirname, '../game'), out = join(import.meta.dirname, 'shots');
mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer((req, res) => {
  const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir + sep) || !existsSync(p)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/index.html?seed=${Number(process.argv[2]) || 1}`;
const browser = await chromium.launch({ args: ['--mute-audio'] });
const problems = [];
try {
  for (const [name, width, height] of [['1400x876', 1400, 876], ['1280x560', 1280, 560], ['876x1400', 876, 1400]].filter((x) => !process.argv[3] || x[0] === process.argv[3])) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, locale: 'tr-TR' });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
    await page.addInitScript(() => { window.__sounds = 0; const f = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.__sounds++; return f.apply(this, a); }; });
    await page.goto(url);
    await page.waitForFunction(() => window.__GA__ && document.fonts.status === 'loaded');
    await page.waitForTimeout(600);
    const st = () => page.evaluate(() => { const S = window.__GA__.state(); return { id: S.tasks[S.ti].id, kind: S.tasks[S.ti].kind, step: S.step, done: S.done, cfg: S.cfg }; });
    const tap = (id) => page.locator(`[data-ga-action="${id}"]`).first().tap();
    const good = () => page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
    const shot = async (n) => { await page.waitForTimeout(n.includes('T6') && !n.includes('kur') && !n.includes('hazir') ? 2700 : 650); await page.screenshot({ path: join(out, `${name}-${n}.png`) }); };
    // Yerleşim denetimi: düğmeler ≥48 px, ekranda, örtülü değil; yazılar kutusundan taşmıyor; kartlar üst üste değil.
    const check = async (at) => {
      const bad = await page.evaluate(() => {
        const out = [];
        for (const b of document.querySelectorAll('button')) {
          if (!b.offsetWidth || b.closest('[hidden]')) continue;
          if (!document.getElementById('end').hidden && !b.closest('#end')) continue;
          const r = b.getBoundingClientRect(), id = b.dataset.gaAction || b.id || b.textContent;
          if (r.width < 47.5 || r.height < 47.5) out.push(`küçük ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
          if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`ekran dışı ${id}`);
          else if (!b.disabled && !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) out.push(`örtülü ${id}`);
        }
        const box = (s) => [...document.querySelectorAll(s)].filter((e) => e.offsetWidth).map((e) => [s, e.getBoundingClientRect()]);
        const cards = [...box('#goal'), ...box('#feedback'), ...box('.sample'), ...box('.glimpse.before'), ...box('.arrow'), ...box('.coiltrack .turns'), ...box('.sprite.who:not(.mom)'), ...box('.sprite.mom'), ...box('.lamp.main .glass'), ...box('.lamp.small .glass'), ...box('.lamp figcaption')];
        for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) {
          const [a, p] = cards[i], [b, q] = cards[j];
          const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
          if (w > 4 && h > 4 && !(a === '.sample' && b === '.lamp.small .glass') && !(a === '.sample' && b === '.lamp figcaption')) out.push(`çakışma ${a} / ${b} ${Math.round(w)}x${Math.round(h)}`);
        }
        const bench = document.getElementById('bench').getBoundingClientRect();
        for (const e of document.querySelectorAll('#bench *')) { const r = e.getBoundingClientRect(); if (r.height && !e.matches('.clip,.clip *,.wire,svg *') && (r.bottom > bench.bottom + 1 || r.top < bench.top - 1)) out.push(`tezgâhtan taşan ${e.className}`); }
        const nb = document.getElementById('notebook');
        for (const e of [nb, nb.querySelector('ul')]) if (e && e.scrollHeight > e.clientHeight + 1) out.push(`defter taşıyor ${e.scrollHeight - e.clientHeight}`);
        const card = document.getElementById('end'); if (card.offsetHeight && card.scrollHeight > card.clientHeight + 1) out.push(`bitiş sokağı taşıyor ${card.scrollHeight - card.clientHeight}`);
        for (const e of document.querySelectorAll('#bar > *')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 0.5 || r.bottom > 61)) out.push(`üst şerit taşıyor ${e.id || e.tagName}`); }
        return [...new Set(out)];
      });
      for (const b of bad) problems.push(`${name} ${at}: ${b}`);
    };
    if (name === '876x1400') { await check('dikey açılış'); await shot('T1-kur'); assert.deepEqual(errors, []); await ctx.close(); continue; }
    const silentBefore = await page.evaluate(() => window.__sounds);
    let n = 0;
    const seen = new Set(), again = (id) => seen.has(id);
    const part = process.argv[4];
    if (part) await page.evaluate(async (part) => {
      const R = window.GAME_RULES, G = window.__GA__;
      const at = () => { const S = G.state(); return S.tasks[S.ti].id[0] === part && (S.step === 'build' || S.step === 'rest'); };
      while (!at() && !G.state().done) { G.step([...R.goodActions(G.state())][0]); await Promise.resolve(); }
    }, part);
    while (!(await st()).done && n++ < 40) {
      const s = await st();
      if (part && 'BCMD'.includes(part) && s.id[0] !== part) break;
      if (s.step === 'rest') {
        await check(`durak-${s.id}`); await shot(`durak-${s.id}`);
        if (part && s.id[0] !== part) break;
        await tap('resume');
        continue;
      }
      const k = s.id + (s.cfg.second ? 'b' : s.cfg.pick && again(s.id) ? 't' : '');
      await check(`${k} kur`); await shot(`${k}-1-kur`);
      // Parmakla sürükleme: kıskaç ve makara.
      const cdp = await ctx.newCDPSession(page);
      const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      const dragTo = async (x0, y0, x1, y1, mid) => { await touch('touchStart', x0, y0); await touch('touchMove', (x0 + x1) / 2, (y0 + y1) / 2); await touch('touchMove', x1, y1); if (mid) await mid(); await touch('touchEnd'); await page.waitForTimeout(150); };
      // Reostada sürgü parmaktayken devre açıktır: lamba, boyalı sargı ve noktalar aynı anda söner.
      if (s.kind === 'rheo') {
        const c = await page.locator('#bench .knob').boundingBox(), tr = await page.locator('.coiltrack').boundingBox();
        await dragTo(c.x + c.width / 2, c.y + c.height / 2, tr.x + tr.width * 0.8, c.y + c.height / 2, async () => {
          assert.deepEqual(await page.evaluate(() => [document.querySelector('.lamp.main').classList.contains('on'), document.querySelectorAll('#wires .current').length, document.querySelectorAll('#bench .used').length]), [false, 0, 0], `${k} sürüklerken devre tutarsız`);
          await check(`${k} sürüklerken`); await shot(`${k}-surukle`);
        });
      }
      // İkinci sokak: ilk iki işte bilerek yanlış, sonra doğrusu; bir kez de parmakla sürükleyerek.
      if (['hid', 'seg', 'knob', 'log'].includes(s.kind)) {
        if (s.id.endsWith('1') || s.id.endsWith('2')) {
          const wrong = await page.evaluate(() => {
            const S = window.__GA__.state(), q = S.tasks[S.ti];
            if (q.kind === 'seg') return ['seg-' + ((q.bad + 1) % 4), 'part-0'];
            if (q.kind === 'knob') return ['post-a', 'post-b', 'coil-0'];
            if (q.kind === 'log') {
              if (q.mode === 'gap') return ['ans-' + q.answers.findIndex((v) => v !== q.answer)];
              if (q.mode === 'err') return ['row-' + ((q.bad + 1) % 4)];
              const R = window.GAME_RULES, pairs = [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].filter((j) => j > i).map((j) => [i, j]));
              return pairs.find((p) => R.only(q.rows, p).length > 1).map((i) => 'row-' + i);
            }
            const at = q.rack.findIndex((w) => ['m', 't', 'len'].every((k) => w[k] === q.box[k]));
            const other = q.rack.findIndex((w, i) => i !== at && ['m', 't', 'len'].every((k) => k === q.hide || w[k] === q.box[k]));
            return ['try-' + other, 'ans-' + q.answers.indexOf(q.rack[other][q.hide])];
          });
          // Loş caddede deney lambası iki tele bağlanır: suçluya ve bir sağlam parçaya.
          if (s.kind === 'seg') {
            const bad = await page.evaluate(() => { const S = window.__GA__.state(); return S.tasks[S.ti].bad; });
            for (const id of [`seg-${bad}`, 'probe', wrong[0], 'probe']) await tap(id);
          }
          if (s.kind !== 'knob' && s.kind !== 'log') {
            const from = await page.locator(`[data-ga-action="${s.kind === 'hid' ? wrong[0] : wrong[1]}"]`).boundingBox();
            if (s.kind === 'seg') await tap(wrong[0]);
            const to = await page.locator(s.kind === 'hid' ? '#bench .next-slot' : `[data-ga-action="${wrong[0]}"]`).boundingBox();
            await dragTo(from.x + from.width / 2, from.y + from.height / 2, to.x + to.width / 2, to.y + to.height / 2);
            assert.ok(await page.evaluate(() => { const c = window.__GA__.state().cfg; return c.tried.length || c.part !== null; }), `${k} sürükleme almadı`);
            if (s.kind === 'hid') await tap(wrong[1]);
          } else for (const id of wrong) await tap(id);
          await check(`${k} kurulu`); await shot(`${k}-kurulu`);
          await tap('switch');
          await page.waitForTimeout(2300); await check(`${k} yanlış`); await shot(`${k}-2-yanlis`);
          await tap('fix');
        }
        for (let i = 0; i < 8 && (await good()) !== 'switch'; i++) await tap(await good());
        await check(`${k} hazır`); await shot(`${k}-hazir`);
        const pager = page.locator('#notebook .pager');
        if (await pager.count()) { await pager.click(); await check(`${k} eski notlar`); await shot(`${k}-eski-notlar`); await pager.click(); }
        await tap('switch');
        assert.equal(await page.evaluate(() => window.__GA__.state().res.ok), true, `${k} doğru yol tutmadı`);
        await page.waitForTimeout(2300); await check(`${k} doğru`); await shot(`${k}-3-dogru`);
        await tap('next');
        continue;
      }
      // Hatırlatma: her arızada önce yanlış yer, sonra doğrusu.
      if (s.kind === 'dark') {
        const right = (await good()).slice(5);
        const wrong = await page.evaluate(() => {
          const R = window.GAME_RULES, S = window.__GA__.state();
          return window.__GA__.legalActions().map((a) => a.id).find((x) => x.startsWith('spot-') && !R.judge({ ...S, cfg: { ...S.cfg, spot: x.slice(5) } }).ok);
        });
        await tap(wrong); await tap('switch');
        await check(`${k} yanlış`); await shot(`${k}-2-yanlis`);
        await tap('fix');
        // İlk dört iş parça parmakla onarılır (sürükleme şalteri de indirir); köprü işi dokunarak seçilir.
        if (k !== 'K5') {
          const b = await page.locator(`[data-ga-action="spot-${right}"]`).last().boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
          await dragTo(x, y, x + 100, y + 6, async () => shot(`${k}-surukle`));
        } else { await tap('spot-' + right); await check(`${k} hazır`); await shot(`${k}-hazir`); await tap('switch'); }
        assert.deepEqual(await page.evaluate(() => [window.__GA__.state().step, window.__GA__.state().res.ok]), ['result', true], `${k} onarılmadı`);
        await page.waitForTimeout(900); await check(`${k} doğru`); await shot(`${k}-3-dogru`);
        await tap('next');
        continue;
      }
      // Sınav: ilk durum bilerek yanlış (tekrar işi ve yeni sınav da oynanır), ötekiler doğru.
      if (s.kind === 'exam') {
        const wrong = !seen.has(s.id) && s.id === 'E1';
        seen.add(s.id);
        for (let i = 0; i < 3; i++) {
          let id = await good();
          if (wrong && i === 0) id = await page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(), q = S.tasks[S.ti]; return 'pick-len-' + q.order.len.findIndex((v) => v !== R.BEST[q.goal].len); });
          if (id === 'switch') break;
          await tap(id);
        }
        while ((await good()) !== 'switch') await tap(await good());
        await check(`${k} hazır`); await shot(`${k}-hazir`);
        await tap('switch');
        assert.equal((await st()).step, 'result', `${k} şalter inmedi`);
        await check(`${k} sonuç`); await shot(`${k}-3-sonuc`);
        await tap('next');
        continue;
      }
      // Bilerek yanlış: her işte bir kez.
      if (k === 'T1' && !seen.has('T1')) {
        seen.add('T1');
        const q = await page.evaluate(() => window.__GA__.state().tasks.find((x) => x.id === 'T1'));
        // Oda, kıskaç kayarken tepki verir: dört boyda bir kare.
        for (const len of [1, 3, 5, 7]) {
          const hole = [q.fix + len, q.fix - len].find((n) => n >= 0 && n <= 8);
          if (hole === undefined) continue;
          const c = await page.locator('.clip.movable').boundingBox(), tr = await page.locator('.track').boundingBox();
          await dragTo(c.x + c.width / 2, c.y + 20, tr.x + tr.width * hole / 8, c.y + 20, async () => { await check(`${k} sürüklerken ${len}`); await shot(`${k}-canli-${len}`); });
          assert.equal((await st()).cfg.len, len, 'sürükleme kıskacı taşımadı');
        }
        const hole3 = [q.fix + 3, q.fix - 3].find((n) => n >= 0 && n <= 8);
        await tap('len-' + hole3);
        await tap('switch');
        assert.equal((await st()).step, 'result', 'sürüklemeden sonraki dokunuş yutuldu');
      } else if (!seen.has(s.id) || s.cfg.second) {
        seen.add(s.id);
        const wrong = await page.evaluate(() => {
          const R = window.GAME_RULES, S = window.__GA__.state(), q = S.tasks[S.ti];
          const copy = () => JSON.parse(JSON.stringify(S));
          if (q.kind === 'fair') return ['demir.ince', 'bakir.kalin', 'nikel.ince'].map((w) => 'put-' + q.rack.indexOf(w));
          if (q.kind === 'order') {
            const bad = [[1, 0, 2], [0, 2, 1]][0];
            return (q.dir === 'down' ? bad : [0, 1, 2]).map((i) => 'put-' + q.rack.indexOf(i));
          }
          const ids = window.__GA__.legalActions().map((a) => a.id).filter((x) => /^(spool|end|pos)-/.test(x));
          const sets = q.kind === 'end' ? ids.filter((x) => x[0] === 'e').flatMap((e) => ids.filter((x) => x[0] === 'p').map((p) => [e, p])) : ids.map((x) => [x]);
          return sets.find((set) => { const c = copy(); set.forEach((id) => R.apply(c, { id })); const res = R.judge(c); return !res.ok && res.err !== 'E_UNCHANGED'; });
        });
        let first = true;
        for (const id of wrong) {
          if (first && (s.kind === 'spool' || s.kind === 'fair' || s.kind === 'order')) {
            const from = await page.locator(`[data-ga-action="${id}"]`).boundingBox(), to = await page.locator(s.kind === 'spool' ? '#bench .track' : '#bench .next-slot').boundingBox();
            await dragTo(from.x + from.width / 2, from.y + from.height / 2, to.x + to.width / 2, to.y + to.height / 2, async () => { if (k === 'T2') await shot(`${k}-surukle`); });
            assert.ok(await page.evaluate(() => { const c = window.__GA__.state().cfg; return c.dirty; }), `${k} makara sürüklenmedi`);
            first = false;
          } else await tap(id);
        }
        const guess = await page.evaluate(() => window.__GA__.legalActions().map((a) => a.id).find((x) => x.startsWith('guess-')));
        await check(`${k} kurulu`); await shot(`${k}-kurulu`);
        if (guess) await tap(guess);
        await tap('switch');
        assert.equal((await st()).step, 'result', `${k} şalter inmedi`);
      }
      if ((await st()).step === 'result') {
        await page.waitForTimeout(700); // yanlışta oyuncular sallanır: durunca ölçülür
        await check(`${k} yanlış`); await shot(`${k}-2-yanlis`);
        await tap('fix');
        if (s.kind !== 'order' && await page.locator('#hint').isVisible()) { await tap('hint'); await check(`${k} ipucu`); await shot(`${k}-ipucu`); }
      }
      for (let i = 0; i < 8 && (await st()).step === 'build'; i++) {
        const next = await good();
        if (next === 'switch') { await check(`${k} hazır`); await shot(`${k}-hazir`); }
        await tap(next);
      }
      await check(`${k} doğru`); await shot(`${k}-3-dogru`);
      await tap('next');
    }
    if (part && part !== 'D') { assert.deepEqual(errors, []); console.log(name, part, 'tamam'); await ctx.close(); continue; }
    await page.waitForTimeout(5200); await check('son'); await shot('son');
    assert.equal((await st()).done, true);
    assert.ok((await page.evaluate(() => window.__sounds)) > silentBefore, 'ses açıkken bip yok');
    // Ses kapalı: hiçbir kaynak başlamaz.
    await page.locator('#end [data-ga-restart]').tap();
    await page.locator('#mute').tap();
    const quiet = await page.evaluate(() => window.__sounds);
    for (let i = 0; i < 6 && !(await st()).done; i++) await tap(await good());
    await page.locator('#listen').tap();
    assert.equal(await page.evaluate(() => window.__sounds), quiet, 'ses kapalıyken kaynak başladı');
    assert.deepEqual(errors, []);
    console.log(name, 'tamam');
    await ctx.close();
  }
} finally { await browser.close(); server.close(); }
console.log(problems.length ? `SORUN ${problems.length}\n${problems.join('\n')}` : 'yerleşim sorunu yok');
if (problems.length) process.exitCode = 1;
