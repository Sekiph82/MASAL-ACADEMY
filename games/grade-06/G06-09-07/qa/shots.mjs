// Gerçek dokunuşla baştan sona oynar, ekran alır, yerleşimi ölçer, kaydı ve ses kapatmayı sınar.
// node games/grade-06/G06-09-07/qa/shots.mjs [1400x876|1280x560|876x1400]   (sira.sh browser ile; ses kapalıdır)
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';

const out = join(import.meta.dirname, 'shots');
mkdirSync(out, { recursive: true });
const server = await serve();
const browser = await chromium.launch({ args: ['--mute-audio'] });
const problems = [];
try {
  for (const [name, width, height] of [['1400x876', 1400, 876], ['1280x560', 1280, 560], ['876x1400', 876, 1400]].filter((x) => !process.argv[2] || x[0] === process.argv[2])) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, locale: 'tr-TR' });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
    await page.addInitScript(() => { window.__sounds = 0; const f = AudioScheduledSourceNode.prototype.start; AudioScheduledSourceNode.prototype.start = function (...a) { window.__sounds++; return f.apply(this, a); }; });
    await page.goto(server.url); // tohumsuz: cihaz kaydı açık
    await page.waitForFunction(() => window.__GA__ && document.fonts.status === 'loaded');
    await page.waitForTimeout(700);
    const st = () => page.evaluate(() => window.__GA__.state());
    const tap = (id) => page.locator(`[data-ga-action="${id}"]`).first().tap();
    const shot = async (n, wait = 500) => { await page.waitForTimeout(wait); await page.screenshot({ path: join(out, `${name}-${n}.jpg`), type: 'jpeg', quality: 82 }); await check(n); };
    const check = async (at) => {
      const bad = await page.evaluate(() => {
        const found = [], end = document.getElementById('end');
        for (const b of document.querySelectorAll('button')) {
          if (!b.offsetWidth || b.closest('[hidden]') || (!end.hidden && !b.closest('#end'))) continue;
          const r = b.getBoundingClientRect(), id = b.dataset.gaAction || b.id || b.textContent;
          if (r.width < 47.5 || r.height < 47.5) found.push(`küçük ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
          if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) found.push(`ekran dışı ${id}`);
          else if (!b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) found.push(`örtülü ${id}`);
        }
        const texts = [...document.querySelectorAll('#goal, #feedback, .sign, .player b, .go, .soft, .card p, .card h2')].filter((e) => e.offsetWidth && !(!end.hidden && !e.closest('#end')));
        for (const e of texts) {
          const r = e.getBoundingClientRect();
          if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.left < -0.5) found.push(`yazı dışarıda ${e.textContent.slice(0, 24)}`);
          if (e.scrollWidth > e.clientWidth + 2) found.push(`yazı taşıyor ${e.textContent.slice(0, 24)}`);
        }
        const boxes = [...document.querySelectorAll('#talk > *, .sign, .player b, .actions > *')].filter((e) => e.offsetWidth && (end.hidden)).map((e) => [e, e.getBoundingClientRect()]);
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const [a, p] = boxes[i], [b, q] = boxes[j];
          const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
          if (w > 3 && h > 3 && !a.contains(b) && !b.contains(a)) found.push(`çakışma "${a.textContent.slice(0, 14)}" / "${b.textContent.slice(0, 14)}"`);
        }
        for (const f of document.querySelectorAll('.fig')) if (f.offsetWidth && f.offsetHeight < 60) found.push(`çalgıcı çok küçük ${f.className} ${f.offsetHeight}`);
        const card = document.querySelector('.card'); if (card && card.scrollHeight > card.clientHeight + 2) found.push(`bitiş kartı taşıyor ${card.scrollHeight - card.clientHeight}`);
        return [...new Set(found)];
      });
      for (const b of bad) problems.push(`${name} ${at}: ${b}`);
    };
    await shot('01-acilis');
    await tap('watch-mehter'); await shot('02-mehter-izle', 4200);
    await shot('03-mehter-hepsi', 5200);
    await tap('watch-bando'); await shot('04-bando-hepsi', 9500);
    if (name === '876x1400') { await tap('start'); await shot('05-kur'); assert.deepEqual(errors, []); await ctx.close(); continue; }
    await tap('start'); await shot('05-kur');
    await tap('pick-zurna'); await shot('06-secili');
    await tap('to-bando');
    // Sürükle-bırak: köprüye davul.
    const from = await page.locator('[data-ga-action="pick-davul"]').boundingBox(), to = await page.locator('.z-kopru .floor').boundingBox();
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2); await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 }); await page.mouse.up();
    assert.equal((await st()).place.davul, 'kopru', 'sürükle-bırak çalışmadı');
    for (const [id, side] of [['kos', 'mehter'], ['nakkare', 'mehter'], ['zil', 'kopru'], ['trompet', 'bando']]) { await tap('pick-' + id); await tap('to-' + side); }
    // Yarım kurulumda yeniden yükleme: yerler korunur.
    const before = await st();
    await page.reload(); await page.waitForFunction(() => window.__GA__ && document.fonts.status === 'loaded');
    const after = await st();
    assert.deepEqual(after.place, before.place, 'kayıt: yerler korunmadı'); assert.equal(after.step, 'build');
    await shot('07-kayittan-sonra');
    for (const [id, side] of [['tuba', 'bando'], ['trampet', 'bando']]) { await tap('pick-' + id); await tap('to-' + side); }
    await shot('08-hepsi-yerinde');
    await tap('march'); await shot('09-gecit-durdu', 900);
    await tap('fix'); await tap('pick-zurna'); await tap('to-mehter'); await tap('march');
    await shot('10-gecit-mehter', 2500);
    await shot('11-gecit-hepsi', 12500);
    await tap('curtain'); await shot('12-perde', 1500);
    // Perde arkasında her çalgı gölge olarak görünür.
    const shade = await page.evaluate(() => [...document.querySelectorAll('.backstage .fig')].filter((f) => f.offsetHeight > 80).length);
    assert.equal(shade, (await st()).rounds[0].set.length, 'gölgeler görünmüyor');
    // İlk perdede bilerek yanlış sancak.
    const wrong = await page.evaluate(() => { const S = window.__GA__.state(); return window.GAME_RULES.SIDES.find((x) => x !== S.rounds[S.ri].type); });
    await tap('gate-' + wrong); await shot('13-sancak-yanlis');
    await tap('next');
    let n = 0;
    while (!(await st()).done && n++ < 20) {
      const id = await page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
      await tap(id);
      if (id.startsWith('gate-') && n < 3) await shot('14-sancak-dogru');
    }
    await shot('15-bitis', 1200);
    // Ses kapalıyken hiçbir kaynak başlamaz; vuruşlar yine görünür.
    await page.locator('[data-ga-restart]').tap();
    await page.locator('#mute').tap();
    const s0 = await page.evaluate(() => window.__sounds);
    await tap('watch-mehter');
    await page.waitForTimeout(2500);
    assert.equal(await page.evaluate(() => window.__sounds), s0, 'sessizde ses başladı');
    assert.ok(await page.evaluate(() => document.querySelectorAll('.dots i.now').length > 0), 'sessizde görünür vuruş yok');
    await shot('16-sessiz', 100);
    const frames = await page.evaluate(() => new Promise((ok) => { const t = []; let last = performance.now(); const f = (now) => { t.push(now - last); last = now; t.length < 180 ? requestAnimationFrame(f) : ok(t.sort((a, b) => a - b)); }; requestAnimationFrame(f); }));
    console.log(`${name}: kare p95 ${frames[Math.floor(frames.length * 0.95)].toFixed(1)} ms, ses kaynağı ${s0}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(problems.length ? 'YERLEŞİM SORUNLARI:\n' + problems.join('\n') : 'Yerleşim: sorun yok');
process.exit(problems.length ? 1 : 0);
