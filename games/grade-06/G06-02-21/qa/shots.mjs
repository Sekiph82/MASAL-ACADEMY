// Gerçek dokunuş ve sürüklemeyle baştan sona oynar, ekran alır ve düzeni ölçer. node qa/shots.mjs [tohum]  (sira.sh browser ile)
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
  for (const [name, width, height] of [['1400x876', 1400, 876], ['1280x560', 1280, 560], ['876x1400', 876, 1400]]) {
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
        const cards = [...box('#goal'), ...box('#feedback'), ...box('.sample'), ...box('.glimpse.before'), ...box('.arrow'), ...box('.coiltrack .turns'), ...box('.sprite.who'), ...box('.lamp.main .glass'), ...box('.lamp.small .glass'), ...box('.lamp figcaption')];
        for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) {
          const [a, p] = cards[i], [b, q] = cards[j];
          const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
          if (w > 4 && h > 4 && !(a === '.sample' && b === '.lamp.small .glass') && !(a === '.sample' && b === '.lamp figcaption')) out.push(`çakışma ${a} / ${b} ${Math.round(w)}x${Math.round(h)}`);
        }
        const bench = document.getElementById('bench').getBoundingClientRect();
        for (const e of document.querySelectorAll('#bench *')) { const r = e.getBoundingClientRect(); if (r.height && !e.matches('.clip,.clip *,.wire') && (r.bottom > bench.bottom + 1 || r.top < bench.top - 1)) out.push(`tezgâhtan taşan ${e.className}`); }
        const nb = document.getElementById('notebook');
        for (const e of [nb, nb.querySelector('ul')]) if (e && e.scrollHeight > e.clientHeight + 1) out.push(`defter taşıyor ${e.scrollHeight - e.clientHeight}`);
        const card = document.querySelector('#end .card'); if (card?.offsetHeight && card.scrollHeight > card.clientHeight + 1) out.push(`bitiş kartı taşıyor ${card.scrollHeight - card.clientHeight}`);
        for (const e of document.querySelectorAll('#bar > *')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 0.5 || r.bottom > 61)) out.push(`üst şerit taşıyor ${e.id || e.tagName}`); }
        return [...new Set(out)];
      });
      for (const b of bad) problems.push(`${name} ${at}: ${b}`);
    };
    if (name === '876x1400') { await check('dikey açılış'); await shot('T1-kur'); assert.deepEqual(errors, []); await ctx.close(); continue; }
    const silentBefore = await page.evaluate(() => window.__sounds);
    let n = 0;
    while (!(await st()).done && n++ < 20) {
      const s = await st(), k = s.id;
      await check(`${k} kur`); await shot(`${k}-1-kur`);
      // Bilerek yanlış: her işte bir kez.
      if (k === 'T1') {
        // Kıskaç parmakla sürüklenir (2 → 3).
        const c = await page.locator('.clip.movable').boundingBox(), tr = await page.locator('.track').boundingBox();
        const cdp = await ctx.newCDPSession(page);
        const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
        await touch('touchStart', c.x + c.width / 2, c.y + 20); await touch('touchMove', tr.x + tr.width * 3 / 8, c.y + 20); await touch('touchEnd');
        await page.waitForTimeout(150);
        assert.equal((await st()).cfg.len, 3, 'sürükleme kıskacı taşımadı');
        await tap('switch');
        assert.equal((await st()).step, 'result', 'sürüklemeden sonraki dokunuş yutuldu');
      } else if (s.kind === 'fair') { for (const want of ['demir.ince', 'bakir.kalin', 'nikel.ince']) { const i = await page.evaluate((w) => window.__GA__.state().tasks[2].rack.indexOf(w), want); await tap('put-' + i); } await tap('switch'); }
      else {
        const wrong = await page.evaluate(() => {
          const R = window.GAME_RULES, S = window.__GA__.state(), ids = window.__GA__.legalActions().map((a) => a.id).filter((x) => /^(spool|end|pos)-/.test(x));
          const sets = S.tasks[S.ti].kind === 'end' ? ids.filter((x) => x[0] === 'e').flatMap((e) => ids.filter((x) => x[0] === 'p').map((p) => [e, p])) : ids.map((x) => [x]);
          return sets.find((set) => { const c = JSON.parse(JSON.stringify(S)); set.forEach((id) => R.apply(c, { id })); const res = R.judge(c); return !res.ok && res.err !== 'E_UNCHANGED'; });
        });
        for (const id of wrong) await tap(id);
        await check(`${k} kurulu`); await shot(`${k}-kurulu`); await tap('switch');
      }
      await check(`${k} yanlış`); await shot(`${k}-2-yanlis`);
      await tap('fix');
      await tap('hint'); await check(`${k} ipucu`); await shot(`${k}-ipucu`);
      for (let i = 0; i < 8 && (await st()).step === 'build'; i++) {
        const next = await good();
        if (next === 'switch') { await check(`${k} hazır`); await shot(`${k}-hazir`); }
        await tap(next);
      }
      await check(`${k} doğru`); await shot(`${k}-3-dogru`);
      await tap('next');
    }
    await check('son'); await shot('son');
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
