// Gerçek dokunuş ve sürüklemeyle baştan sona oynar, ekran alır ve düzeni ölçer.
// bash sira.sh browser node games/grade-06/G06-07-01/qa/shots.mjs <1400x876|1280x560|2d|876x1400> [tohum] [ilk-iş] [son-iş]
// İşler JOBS sırasıyla 0–74 (fuar 28); uzun koşular 5 dakikayı aşmasın diye parçalanır.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game'), out = join(import.meta.dirname, 'shots');
mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer((req, res) => {
  const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir + sep) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const mode = process.argv[2] || '1400x876', seed = Number(process.argv[3]) || 3;
const [width, height] = (mode === '2d' ? '1280x560' : mode === '2d1400' ? '1400x876' : mode).split('x').map(Number);
const from = Number(process.argv[4]) || 0, to = process.argv[5] === undefined ? 99 : Number(process.argv[5]);
const url = `http://127.0.0.1:${server.address().port}/index.html?seed=${seed}&fast=1${mode.startsWith('2d') ? '&no3d=1' : ''}`;
// Sahnede gösterilecek öğretici yanlışlar (iş → parça değişiklikleri).
const WRONG = {
  T1: [{ algilayici: 'isi' }, { cikti: 'hoparlor' }],
  T2: [{ baglanti: 'ag' }, { cikti: 'lamba' }],
  T3: [{ beyin: 'kural' }, { govde: 'kutu' }, { algilayici: 'kamera' }],
  T4: [{ beyin: 'kural' }, { algilayici: 'mesafe' }, { cikti: 'ekran' }],
  T5: [{ guc: 'gunes' }, { baglanti: 'kisa' }],
  T6: [{ govde: 'baslik', cikti: 'vr' }, { algilayici: 'hareket' }, { govde: 'kutu', cikti: 'ar' }],
  T7: [{ hafiza: 'kart' }, { guc: 'pilk' }, { govde: 'kutu' }],
  T9: [{ algilayici: 'isik' }],
};
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const problems = [], errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, locale: 'tr-TR' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(url);
  await page.waitForFunction(() => window.__GA__ && document.fonts.status === 'loaded');
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const center = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const dragTo = async (from, to, mid) => { const [a, b] = [await center(from), await center(to)]; await touch('touchStart', ...a); await touch('touchMove', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); await touch('touchMove', ...b); if (mid) await mid(); await touch('touchEnd'); await page.waitForTimeout(120); };
  const st = () => page.evaluate(() => { const S = window.__GA__.state(); return { id: window.GAME_RULES.JOBS[S.ti].id, ti: S.ti, step: S.step, done: S.done, build: S.build, bay: S.bay }; });
  const tap = (id) => page.locator(`[data-ga-action="${id}"]`).first().tap();
  const check = async (at) => {
    const bad = await page.evaluate(() => {
      const out = [];
      for (const b of document.querySelectorAll('button')) {
        if (!b.offsetWidth || b.disabled || b.closest('[hidden]')) continue;
        const r = b.getBoundingClientRect(), id = b.dataset.gaAction || b.dataset.info || b.id || b.textContent.slice(0, 30);
        if (r.width < 47.5 || r.height < 47.5) out.push(`küçük ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
        const scroller = b.closest('.log, .end, .intro, .placed, .whys, .two');
        if (!scroller) {
          if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`ekran dışı ${id}`);
          else if (!b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) out.push(`örtülü ${id}`);
        }
      }
      for (const e of document.querySelectorAll('.cell, .board, .tray, #brief, .log, .intro, .end, .item, .whys, .client, .ttop, .hand, .street, .visitor, .react, .board-sign, #go, #talk, #bar, .traybar, .phone, .caption, .sample, .sign, .samples, .kinds, .things, .thing, .news')) {
        if (!e.offsetWidth) continue;
        if (e.scrollHeight > e.clientHeight + 2) out.push(`taşıyor (dikey) ${e.className || e.id} ${e.scrollHeight - e.clientHeight}`);
        if (e.scrollWidth > e.clientWidth + 2) out.push(`taşıyor (yatay) ${e.className || e.id} ${e.scrollWidth - e.clientWidth}`);
      }
      for (const e of document.querySelectorAll('.log, .world, .trial, #brief, .bench, .stall, .hand, .expo')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5)) out.push(`ekrandan taşan ${e.className || e.id} ${Math.round(r.right - innerWidth)}x${Math.round(r.bottom - innerHeight)}`); }
      for (const e of document.querySelectorAll('[class*="history"]')) if (e.offsetWidth) out.push(`üstte fazladan panel ${e.className}`);
      const world = document.querySelector('.world');
      if (world) {
        const w = world.getBoundingClientRect();
        const boxes = [...world.querySelectorAll('.phone, .caption, .gadget, .say, .tablet, .actor:not(.ar), .lamp, .prop, .mount, .cistern, .bus, .screen, .screenview, .wear, .tag, .spy, .tv')].map((e) => [e.dataset.actor || e.className, e.getBoundingClientRect()]);
        for (const [n, r] of boxes) if (r.left < w.left - 2 || r.right > w.right + 2 || r.top < w.top - 2 || r.bottom > w.bottom + 2) out.push(`dünyadan taşan ${n}`);
        for (const [n, a] of boxes) for (const [m, b] of boxes) {
          if (n >= m || !/phone|caption|say|screen/.test(n + m)) continue;
          const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (x > 6 && y > 6 && !(/say|screen/.test(n + m) && /gadget|sevda|bench/.test(n + m))) out.push(`dünyada çakışma ${n} / ${m} ${Math.round(x)}x${Math.round(y)}`);
        }
      }
      return [...new Set(out)];
    });
    for (const b of bad) problems.push(`${at}: ${b}`);
  };
  const shot = async (n) => { await page.waitForTimeout(900); await check(n); await page.screenshot({ path: join(out, `${mode}-${n}.png`), timeout: 75000, animations: 'disabled' }); };
  const setParts = async (parts, useDrag) => {
    for (const [slot, m] of Object.entries(parts)) {
      const s = await st();
      if (s.build[slot] === m) continue;
      if (s.bay !== slot) await tap('bay-' + slot);
      if (useDrag) await dragTo(`[data-ga-action="put-${m}"]`, `[data-ga-action="bay-${slot}"]`);
      else await tap('put-' + m);
      const now = await st();
      if (now.build[slot] !== m) throw new Error(`${now.id}: ${m} takılmadı (${useDrag ? 'sürükleme' : 'dokunma'})`);
    }
  };
  if (!from) await shot('00-giris');
  await tap('start');
  // İşler kimlikleriyle seçilir: from/to = JOBS sırası (fuar en sonda). Önceki işleri hızla geç.
  await page.evaluate((ti) => { while (window.__GA__.state().ti < ti) window.__GA__.step([...window.GAME_RULES.goodActions(window.__GA__.state())][0]); }, from);
  const fairAt = await page.evaluate(() => window.GAME_RULES.JOBS.findIndex((q) => q.kind === 'fair'));
  for (;;) {
    let s = await st();
    if (s.done || s.ti > to || s.ti === fairAt) break;
    if (s.step === 'rest') { await shot(`mola-${s.ti}`); await tap('resume'); s = await st(); }
    const k = s.id;
    if (s.step === 'lesson') { await shot(`${k}-0-ders`); await tap('learn'); s = await st(); }
    // İki müşteri: önce yanlış kişi ve yanlış neden, sonra doğrusu.
    if (s.step === 'two') {
      await shot(`${k}-0-iki`); await tap('fit-b'); await shot(`${k}-0-iki-yanlis`); await tap('fit-a');
      await shot(`${k}-0-neden`); await tap('not-x1'); await check(`${k} yanlış neden`); await tap('not-ok'); s = await st();
    }
    // Onarım işi belirtiyle açılır.
    if (s.step === 'result') { await shot(`${k}-0-belirti`); await tap('fix'); }
    // Yanlış stant: önce doğru yerdeki buluş, sonra doğrusu, yanlış alan ve yanlış neden.
    if (s.step === 'spot') {
      await shot(`${k}-0-stantlar`);
      const good = await page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
      await tap(await page.evaluate((ok) => window.__GA__.legalActions().map((a) => a.id).find((x) => x.startsWith('spot-') && x !== ok), good));
      await shot(`${k}-1-yanlis-secim`); await tap(good);
      await shot(`${k}-2-tasi`);
      const area = await page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
      await dragTo('.hand', `[data-ga-action="${area}"]`);
      await shot(`${k}-3-neden`); await tap('why-x1'); await check(`${k} yanlış neden`); await tap('why-ok');
      continue;
    }
    if (s.step === 'smart') {
      await shot(`${k}-0-kartlar`);
      const items = await page.evaluate((id) => window.GAME_RULES.JOBS.find((j) => j.id === id).items, k);
      for (const x of items) await tap(`mark-${x.id}`);
      await tap('check'); await shot(`${k}-1-geri`);
      for (const x of items.filter((y) => !y.yes)) await tap(`mark-${x.id}`);
      await shot(`${k}-2-dogru`); await tap('check');
      continue;
    }
    const info = await page.evaluate((id) => { const R = window.GAME_RULES, q = R.JOBS.find((j) => j.id === id); const sol = R.solutions(q)[0];
      // Sahnede gösterilecek yanlışlar: her açık yuvadan bir yanlış parça.
      const auto = q.open.map((slot) => q.tray[slot].filter((m) => m !== sol[slot]).map((m) => ({ [slot]: m })).find((c) => !R.simulate(q, { ...sol, ...c }).ok)).filter(Boolean);
      // Onarımda (ve iki müşteride) yalnız bir parça değişir: yanlışlar hazır cihaza göre tek parçadır.
      const given = q.given ? q.open.flatMap((slot) => q.tray[slot].filter((m) => m !== q.given[slot] && m !== sol[slot]).map((m) => ({ [slot]: m }))).filter((c) => !R.simulate(q, { ...q.fixed, ...q.given, ...c }).ok).slice(0, 2) : null;
      return { open: q.open, sol, auto: given || auto, given: q.given || null, stalls: !!q.stalls }; }, k);
    const sol = Object.fromEntries(info.open.map((o) => [o, info.sol[o]]));
    await shot(`${k}-1-bos`);
    let w = 0;
    for (const change of WRONG[k] || info.auto.slice(0, 2)) {
      await setParts(info.given ? change : { ...sol, ...change }, k === 'T2');
      if (w === 0) await shot(`${k}-2-kurulu`);
      await tap('test');
      const res = await page.evaluate(() => window.__GA__.state().res);
      if (res.ok) problems.push(`${k}: yanlış kurulum geçti ${JSON.stringify(change)}`);
      await shot(`${k}-3-yanlis${++w}-${res.err}`);
      await tap('fix');
    }
    await setParts(info.given ? Object.fromEntries(Object.entries(sol).filter(([slot, m]) => m !== info.given[slot])) : sol, false);
    await tap('test');
    await shot(`${k}-4-dogru`);
    if (await page.locator('[data-view="1"]').count()) { await page.locator('[data-view="1"]').tap(); await shot(`${k}-5-an2`); }
    await tap('deliver');
    if (!info.stalls) {
      if ((await st()).step === 'why') { await shot(`${k}-7-tartisma`); await tap('why-x1'); await shot(`${k}-7-tartisma-yanlis`); await tap('why-ok'); }
      continue;
    }
    await shot(`${k}-6-fuar`);
    const areas = await page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())]);
    const wrongArea = await page.evaluate((ok) => window.__GA__.legalActions().map((a) => a.id).find((x) => x.startsWith('area-') && !ok.includes(x)), areas);
    await tap(wrongArea);
    await check(`${k} yanlış stant`);
    await dragTo('.hand', `[data-ga-action="${areas[0]}"]`);
    if ((await st()).step !== 'why') problems.push(`${k}: cihaz sürüklenerek standa bırakılamadı`);
    await tap('why-x1');
    await shot(`${k}-7-neden`);
    await tap('why-ok');
    await shot(`${k}-8-buyuyen-fuar`);
    await tap('next');
  }
  if ((await st()).step === 'rest') { await shot('mola-son'); await tap('resume'); }
  if ((await st()).id === 'T8') {
  await shot('T8-0-stand-bos');
  for (const round of ['area', 'kind']) {
    const list = await page.evaluate((r) => window.GAME_RULES.cards(r).map((x) => ({ id: x.id, ok: x[r] })), round);
    const wrong = round === 'area' ? 'saglik' : 'giyilebilir';
    // Üç kart bilerek yanlış standa: nedenleri kartta okunur.
    const astray = list.filter((x) => !x.ok.includes(wrong)).slice(0, 3).map((x) => x.id);
    for (const [i, x] of list.entries()) {
      const at = astray.includes(x.id) ? wrong : x.ok[0];
      if (i === 0) await dragTo(`[data-ga-action="pick-${x.id}"]`, `.kind[data-kind="${at}"]`);
      else { await tap('pick-' + x.id); await tap('stand-' + at); }
    }
    await shot(`T8-0-${round}-dizildi`);
    await tap('open');
    if ((await st()).step === 'sort') await shot(`T8-0-${round}-geri`);
    while (await page.evaluate((r) => { const S = window.__GA__.state(); return S.step === 'sort' && S.round === r; }, round)) await tap(await page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]));
  }
  await shot('T8-1-ziyaretci');
  for (let v = 0; v < 5; v++) {
    const good = await page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())]);
    if (v < 2) {
      const wrong = await page.evaluate((ok) => window.__GA__.legalActions().map((a) => a.id).find((x) => x.startsWith('give-') && !ok.includes(x)), good);
      await tap(wrong); await shot(`T8-2-yanlis${v}`);
    }
    await tap(good[0]);
  }
  await shot('T8-3-son');
  if ((await st()).id === 'T8') problems.push('fuar bitmedi');
  }
  console.log(mode, 'bitti', JSON.stringify(await page.evaluate(() => window.__view.info())));
} catch (e) { problems.push('HATA ' + e.message); }
finally { await browser.close(); server.close(); }
console.log(errors.length ? `SAYFA HATASI ${errors.length}\n${[...new Set(errors)].slice(0, 15).join('\n')}` : 'sayfa hatası yok');
console.log(problems.length ? `SORUN ${problems.length}\n${[...new Set(problems)].join('\n')}` : 'yerleşim sorunu yok');
