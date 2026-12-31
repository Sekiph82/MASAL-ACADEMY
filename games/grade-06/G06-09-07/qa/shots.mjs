// Gerçek dokunuşla 20 görevi baştan sona oynar: her görevde tanıtım, bir yanlış, düzeltme, bitiriş; ekran alır,
// yerleşimi ölçer, kaydı ve ses kapatmayı sınar. node qa/shots.mjs [1400x876|1280x560]   (sira.sh browser ile; ses kapalıdır)
import { chromium } from '@playwright/test';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { serve } from './serve.mjs';

const out = join(import.meta.dirname, 'shots');
const server = await serve();
const browser = await chromium.launch({ args: ['--mute-audio'] });
const problems = new Set();
try {
  for (const [name, width, height] of [['1400x876', 1400, 876], ['1280x560', 1280, 560]].filter((x) => !process.argv[2] || x[0] === process.argv[2])) {
    const dir = join(out, name);
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, locale: 'tr-TR', reducedMotion: 'reduce' });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
    await page.addInitScript(() => { window.__sounds = 0; const f = AudioScheduledSourceNode.prototype.start; AudioScheduledSourceNode.prototype.start = function (...a) { window.__sounds++; return f.apply(this, a); }; });
    const ready = () => page.waitForFunction(() => window.__GA__ && document.fonts.status === 'loaded');
    await page.goto(server.url); // tohumsuz: cihaz kaydı açık
    await ready();
    const st = () => page.evaluate(() => window.__GA__.state());
    const tap = (id) => page.locator(`[data-ga-action="${id}"]`).first().tap({ timeout: 45000 });
    const good = () => page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
    const acts = () => page.evaluate(() => window.GAME_RULES.actions(window.__GA__.state()).map((a) => a.id));
    const check = async (at) => {
      const bad = await page.evaluate(() => {
        const found = [], end = document.getElementById('end'), vis = (e) => e.offsetWidth && (end.hidden || e.closest('#end'));
        for (const b of document.querySelectorAll('button')) {
          if (!vis(b) || b.closest('[hidden]')) continue;
          const r = b.getBoundingClientRect(), id = b.dataset.gaAction || b.id || b.textContent;
          if (r.width < 47.5 || r.height < 47.5) found.push(`küçük ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
          if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) found.push(`ekran dışı ${id}`);
          else { const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!b.contains(top)) found.push(`örtülü ${id} (${top?.className})`); }
        }
        const texts = [...document.querySelectorAll('#goal, #feedback, .sign, .player b, .go, .soft, .cap, .clue, .card p, .card h2, .card-b, .concept, .tile, .line p, .chip, .slots li, .stand b, .road small')].filter(vis);
        for (const e of texts) {
          const r = e.getBoundingClientRect();
          if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < 57 - 6 && !e.closest('#bar')) found.push(`yazı dışarıda ${e.textContent.slice(0, 24)}`);
          if (e.scrollWidth > e.clientWidth + 3 || e.scrollHeight > e.clientHeight + 4) found.push(`yazı taşıyor ${e.textContent.slice(0, 24)}`);
        }
        const boxes = [...document.querySelectorAll('#goal, #feedback, .clue, .sign, .player b, .actions > button, .card-b, .concept, .tile, .stand, .line, .pad, .cell, .flip, .road small')].filter(vis).map((e) => [e, e.getBoundingClientRect()]);
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const [a, p] = boxes[i], [b, q] = boxes[j];
          const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
          if (w > 4 && h > 4 && !a.contains(b) && !b.contains(a)) found.push(`çakışma "${a.textContent.slice(0, 14)}|${a.className}" / "${b.textContent.slice(0, 14)}|${b.className}"`);
        }
        for (const f of document.querySelectorAll('.fig:not(.empty)')) if (vis(f) && f.offsetHeight < 40) found.push(`çalgıcı çok küçük ${f.className} ${f.offsetHeight}`);
        return [...new Set(found)];
      });
      for (const b of bad) problems.add(`${name} ${at}: ${b}`);
    };
    const shot = async (n) => { await page.waitForTimeout(350); await page.screenshot({ path: join(dir, `${n}.jpg`), type: 'jpeg', quality: 80 }); await check(n); };
    // Yanlış bir sonuç üret: rastgele dokun, "Dene" açılınca bas.
    const fail = async () => {
      let x = 7;
      for (let i = 0; i < 150; i++) {
        const list = (await acts()).filter((a) => !['listen', 'demo'].includes(a));
        if (list.includes('go') && i > 3) {
          const wrong = await page.evaluate(() => { const S = window.__GA__.state(), R = window.GAME_RULES; return !!R.TASKS[R.LEVELS[S.li].kind].check(S.w); });
          if (wrong) { await tap('go'); return true; }
        }
        const rest = list.filter((a) => a !== 'go' && a !== 'undo');
        if (!rest.length) { if (!list.includes('go')) return false; await tap('go'); return (await st()).why != null; }
        x = (x * 48271) % 2147483647; const pickAt = Math.floor((x / 2147483647) * rest.length);
        // Uzun görevlerde salt rastgele dokunuş “Dene”ye ulaşmaz: ileride doğru adımlar da karışır.
        const goodId = i > 40 && x % 10 < 7 ? await good() : null;
        await tap(goodId && goodId !== 'go' && !goodId.startsWith('s-') && rest.includes(goodId) ? goodId : rest[pickAt]);
      }
      return false;
    };
    let reloaded = false, muteChecked = false;
    for (let li = 0; li < 20; li++) {
      const tag = String(li + 1).padStart(2, '0');
      assert.equal((await st()).li, li);
      await shot(`${tag}a-tanit`);
      await tap('demo'); await tap('start'); await shot(`${tag}b-basla`);
      const failed = await fail();
      if (failed && (await st()).why) { await shot(`${tag}c-yanlis`); await tap('fix'); } else problems.add(`${name} ${tag}: yanlış yol üretilemedi`);
      let n = 0, midShot = false;
      while ((await st()).li === li && !(await st()).done && n++ < 120) {
        const id = await good();
        if (id === 'go') await shot(`${tag}d-hazir`);
        await tap(id);
        if (id === 'go') { await shot(`${tag}e-sonuc`); }
        if (!midShot && n === 3) { midShot = true; await shot(`${tag}c2-orta`); }
        if (li === 5 && !reloaded && n === 2) {
          reloaded = true;
          const before = await st(); await page.reload(); await ready();
          assert.deepEqual((await st()).w, before.w, 'kayıt korunmadı');
        }
      }
      assert.ok((await st()).li > li || (await st()).done, `${tag}: bitmedi`);
      if (!muteChecked) {
        muteChecked = true;
        await page.locator('#mute').tap();
        const s0 = await page.evaluate(() => window.__sounds);
        assert.ok(s0 > 0, "hiç ses çalmadı");
        await tap('demo'); await page.waitForTimeout(1500);
        assert.equal(await page.evaluate(() => window.__sounds), s0, 'sessizde ses başladı');
        assert.ok(await page.evaluate(() => document.querySelectorAll('.dots i.now, .beatlamps i.now').length > 0), 'sessizde görünür vuruş yok');
      }
    }
    assert.ok((await st()).done);
    await shot('99-bitis');
    console.log(`${name}: 20 görev bitti`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(problems.size ? 'YERLEŞİM SORUNLARI:\n' + [...problems].join('\n') : 'Yerleşim: sorun yok');
