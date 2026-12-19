// Kuvvet Arenası v2 (G06-02-04 game-v2) — tablet duman testi: 3D yüklenir, hedefler ≥48 px/örtülmez, sürükleme çalışır,
// tanık oyunu bitirir, bütçe ölçülür, 4 sahne görüntüsü kaydedilir; 2D yedek oyunu bitirir. Çalıştırma:
// npx playwright test -c games/grade-06/G06-02-04/qa/playwright-v2.config.ts
import { expect, test } from '@playwright/test';
const URL = '/games/grade-06/G06-02-04/game-v2/index.html';
const ready = (page: any) => page.waitForFunction(() => { const g = (window as any).__KA2__; return g && (g.reason() || g.stats()?.loaded); }, null, { timeout: 60_000 });

test('3D yüklenir; her aşamada tüm düğme hedefleri ≥48 px, ekranda ve örtülmemiş; tanık oyunu bitirir', async ({ page }) => {
  await page.goto(`${URL}?seed=1&fast`); await ready(page);
  expect(await page.evaluate(() => (window as any).__KA2__.view())).toBe('3d');
  const problems = await page.evaluate(async () => {
    const G = (window as any).__GA__; const route: string[] = G.structureWitness().routes[0].actions;
    const out: string[] = []; const seen = new Set<string>(); const tick = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))));
    for (const id of route) {
      const s = G.state(); const key = `${s.ti}:${s.stage}`;
      if (!seen.has(key)) {
        seen.add(key); await tick();
        for (const a of G.legalActions()) {
          if (a.idle || a.drag) continue;
          const el = document.querySelector(`[data-ga-action="${a.id}"]`) as HTMLElement | null;
          if (!el) { out.push(`${key} ${a.id}: düğme yok`); continue; }
          const r = el.getBoundingClientRect();
          if (r.width < 47.5 || r.height < 47.5) out.push(`${key} ${a.id}: küçük ${Math.round(r.width)}×${Math.round(r.height)}`);
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { out.push(`${key} ${a.id}: ekran dışı`); continue; }
          const hit = document.elementFromPoint(x, y)?.closest('[data-ga-action]');
          if (hit !== el) out.push(`${key} ${a.id}: örtülü (${hit?.getAttribute('data-ga-action') || document.elementFromPoint(x, y)?.id})`);
        }
      }
      G.step(G.legalActions().find((a: any) => a.id === id));
    }
    return { out, status: G.status(), mastered: G.state().mastered };
  });
  expect(problems.out).toEqual([]);
  expect(problems.status).toBe('won'); expect(problems.mastered).toBe(true);
});

test('dokunmatik sürükleme: bileşke tutamacı ve kuvvet tutamacı durumu değiştirir; eşle çipi sürüklenir', async ({ page }) => {
  await page.goto(`${URL}?seed=1&fast`); await ready(page);
  await page.evaluate(() => { const G = (window as any).__GA__; G.step('demo'); }); await page.waitForTimeout(300);
  const h = page.locator('.handle.net'); await expect(h).toBeVisible();
  const b = (await h.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  for (let k = 1; k <= 12; k++) await page.mouse.move(b.x + b.width / 2 + k * 12, b.y + b.height / 2);
  await page.mouse.up();
  expect(await page.evaluate(() => (window as any).__GA__.state().net)).toBeGreaterThan(0);
  // görev 2: kuvvet tutamacı
  await page.evaluate(() => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; while (G.state().ti < 1) G.step([...R.goodActions(G.state())][0]); });
  const f = page.locator('.handle.pos'); await expect(f).toBeVisible();
  // kamera geçişi bitene dek bekle (tutamaç yerinde dursun)
  let prev = ''; for (let k = 0; k < 40; k++) { await page.waitForTimeout(250); const bb = await f.boundingBox(); const cur = bb ? `${Math.round(bb.x)},${Math.round(bb.y)}` : ''; if (cur && cur === prev) break; prev = cur; }
  const fb = (await f.boundingBox())!;
  await page.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2); await page.mouse.down();
  for (let k = 1; k <= 10; k++) await page.mouse.move(fb.x + fb.width / 2 + k * 10, fb.y + fb.height / 2 - k * 1);
  await page.mouse.up();
  expect(await page.evaluate(() => (window as any).__GA__.state().vals[0])).toBeGreaterThan(0);
  await page.evaluate(() => { const G = (window as any).__GA__; G.step('f0=3'); G.step('f1=7'); });
  // eşleme kararı: mavi blok çipini turuncu blok çipinin üstüne sürükle
  const src = page.locator('.chip.blk.pos'), dst = page.locator('.chip.blk.neg'); await expect(src).toBeVisible(); await expect(dst).toBeVisible();
  const a = (await src.boundingBox())!, c = (await dst.boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
  for (let k = 1; k <= 10; k++) await page.mouse.move(a.x + a.width / 2 + (c.x - a.x) * k / 10, a.y + a.height / 2 + (c.y - a.y) * k / 10);
  await page.mouse.up();
  expect(await page.evaluate(() => (window as any).__GA__.state().pairs)).toBe(1);
  // dokunma yolu: önce mavi, sonra turuncu
  await page.waitForTimeout(150); await page.locator('.chip.blk.pos').click(); await page.locator('.chip.blk.neg').click();
  expect(await page.evaluate(() => (window as any).__GA__.state().pairs)).toBe(2);
  await page.locator('[data-ga-action="pair-rest"]').click();
  expect(await page.evaluate(() => (window as any).__GA__.state().paired)).toBe(true);
});

test('performans bütçesi + 4 sahne görüntüsü (kanıt)', async ({ page }, info) => {
  const fs = await import('node:fs'); const dir = 'reports/evidence/shots/G06-02-04-v2'; fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now(); await page.goto(`${URL}?seed=1`); await ready(page); const loadMs = Date.now() - t0;
  const settle = () => page.waitForTimeout(4500);
  const P = info.project.name;
  const go = (n: number) => page.evaluate((n) => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; let g = 0; while (G.state().ti < n && g++ < 400) G.step([...R.goodActions(G.state())][0]); }, n);
  await settle(); await page.screenshot({ path: `${dir}/${P}-1-model.png` });
  const stats = await page.evaluate(() => (window as any).__KA2__.stats());
  await go(2); await page.evaluate(() => { const G = (window as any).__GA__; G.step('f0=9'); G.step('f1=11'); G.step('link'); G.step('link'); G.step('pair-rest'); }); await settle();
  await page.screenshot({ path: `${dir}/${P}-2-tug-paired.png` });
  await page.evaluate(() => { const G = (window as any).__GA__; G.step('net=19'); G.step('release'); }); await page.waitForTimeout(7000);
  await page.screenshot({ path: `${dir}/${P}-3-wrong-ghost.png` });
  await go(3); await page.evaluate(() => { const G = (window as any).__GA__; for (const id of ['f0=9', 'f1=4', 'tile-9', 'tile-4', 'tile-5', 'dir-pos', 'eq-check', 'net=5', 'release']) G.step(id); }); await page.waitForTimeout(9500);
  await page.screenshot({ path: `${dir}/${P}-4-crane-up.png` });
  const stats2 = await page.evaluate(() => (window as any).__KA2__.stats());
  let bytes = 0; for (const f of fs.readdirSync('games/grade-06/G06-02-04/game-v2/assets/models')) bytes += fs.statSync(`games/grade-06/G06-02-04/game-v2/assets/models/${f}`).size;
  const rec = { project: P, loadMs, stats, stats2, modelBytes: bytes };
  fs.writeFileSync(`reports/evidence/perf-G06-02-04-v2-${P}.json`, JSON.stringify(rec, null, 2));
  expect(stats.calls).toBeLessThanOrEqual(150); expect(stats2.calls).toBeLessThanOrEqual(150);
  expect(stats.info.calls).toBeLessThanOrEqual(150);
  expect(bytes).toBeLessThanOrEqual(3 * 1024 * 1024);
});

test('2D yedek (WebGL yok) oyunu bitirir; ses düğmesi ve reduced-motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${URL}?seed=2&view=2d`);
  await page.locator('[data-ga-action="demo"]').waitFor();
  expect(await page.evaluate(() => (window as any).__KA2__.view())).toBe('2d');
  const r = await page.evaluate(() => { const G = (window as any).__GA__; for (const id of G.structureWitness().routes[0].actions) G.step(G.legalActions().find((a: any) => a.id === id)); return G.status(); });
  expect(r).toBe('won');
  const mute = page.locator('#mute'); await mute.click(); await expect(mute).toHaveAttribute('aria-pressed', 'true');
});
