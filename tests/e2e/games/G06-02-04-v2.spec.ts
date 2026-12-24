// Kuvvet Arenası v2 (G06-02-04 game-v2) — tablet duman testi: 3D yüklenir, hedefler ≥48 px/örtülmez, sürükleme çalışır,
// tanık oyunu bitirir, bütçe ölçülür, 4 sahne görüntüsü kaydedilir; 2D yedek oyunu bitirir. Çalıştırma:
// npx playwright test -c games/grade-06/G06-02-04/qa/playwright-v2.config.ts
import { expect, test } from '@playwright/test';
const URL = '/games/grade-06/G06-02-04/game-v2/index.html';
const ready = (page: any) => page.waitForFunction(() => { const g = (window as any).__KA2__; return g && (g.reason() || g.stats()?.loaded); }, null, { timeout: 60_000 });

test('3D yüklenir; her aşamada tüm düğme hedefleri ≥48 px, ekranda ve örtülmemiş; tanık oyunu bitirir', async ({ page }) => {
  test.setTimeout(2_400_000); // 30 seviye + sınav: tam tanık yolu (L01–L29)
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
          let el = document.querySelector(`[data-ga-action="${a.id}"]`) as HTMLElement | null;
          if (!el) { out.push(`${key} ${a.id}: düğme yok`); continue; }
          if (el.closest('#notebook')) { el.scrollIntoView({ block: 'nearest' }); await tick(); el = document.querySelector(`[data-ga-action="${a.id}"]`) as HTMLElement; } // defter kaydırılabilir (dokunmatikte kaydırma gerçek eylem)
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
  await page.evaluate(() => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; G.jumpTo(R.L11); G.step('demo'); }); await page.waitForTimeout(300);
  const h = page.locator('.handle.net'); await expect(h).toBeVisible();
  const b = (await h.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
  for (let k = 1; k <= 12; k++) await page.mouse.move(b.x + b.width / 2 + k * 12, b.y + b.height / 2);
  await page.mouse.up();
  expect(await page.evaluate(() => (window as any).__GA__.state().net)).toBeGreaterThan(0);
  // görev 2: kuvvet tutamacı
  await page.evaluate(() => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; const b = G.state().queue.findIndex((q: any) => q.li === R.L11); while (G.state().ti < b + 1) G.step([...R.goodActions(G.state())][0]); });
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
  const vis = (c: string) => page.locator(`.chip.blk.${c}:not([hidden])`); // renk başına birden çok blok tutamacı (her blok tutulabilir)
  await expect.poll(async () => Math.min(await vis('pos').count(), await vis('neg').count())).toBeGreaterThanOrEqual(2);
  const src = vis('pos').nth(1), dst = vis('neg').last(); await expect(src).toBeVisible(); await expect(dst).toBeVisible();
  const a = (await src.boundingBox())!, c = (await dst.boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
  for (let k = 1; k <= 10; k++) await page.mouse.move(a.x + a.width / 2 + (c.x - a.x) * k / 10, a.y + a.height / 2 + (c.y - a.y) * k / 10);
  await page.mouse.up();
  expect(await page.evaluate(() => (window as any).__GA__.state().pairs)).toBe(1);
  // dokunma yolu: önce mavi, sonra turuncu
  await page.waitForTimeout(150); await page.locator('.chip.blk.pos').first().click(); await page.locator('.chip.blk.neg').first().click();
  expect(await page.evaluate(() => (window as any).__GA__.state().pairs)).toBe(2);
  await page.locator('[data-ga-action="pair-rest"]').click();
  expect(await page.evaluate(() => (window as any).__GA__.state().paired)).toBe(true);
});

test('performans bütçesi + 4 sahne görüntüsü (kanıt)', async ({ page }, info) => {
  test.setTimeout(300_000); // 8 sahne + sınav + bitiş: tam akış
  const fs = await import('node:fs'); const dir = 'reports/evidence/shots/G06-02-04-v2'; fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now(); await page.goto(`${URL}?seed=1`); await ready(page); const loadMs = Date.now() - t0;
  await page.evaluate(() => (window as any).__GA__.jumpTo((window as any).GAME_RULES.L11));
  const settle = () => page.waitForTimeout(4500);
  const P = info.project.name;
  const go = (n: number) => page.evaluate((n) => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; const b = G.state().queue.findIndex((q: any) => q.li === R.L11); let g = 0; while (G.state().ti < b + n && g++ < 400) G.step([...R.goodActions(G.state())][0]); }, n);
  await settle(); await page.screenshot({ path: `${dir}/${P}-1-model.png` });
  const stats = await page.evaluate(() => (window as any).__KA2__.stats());
  await go(1); await settle(); await page.screenshot({ path: `${dir}/${P}-5-dial.png` });
  await go(2); await page.evaluate(() => { const G = (window as any).__GA__; G.step('f0=9'); G.step('f1=11'); G.step('link'); G.step('link'); G.step('pair-rest'); }); await settle();
  await page.screenshot({ path: `${dir}/${P}-2-tug-paired.png` });
  await page.evaluate(() => { const G = (window as any).__GA__; G.step('net=19'); G.step('run'); }); await page.waitForTimeout(7000);
  await page.screenshot({ path: `${dir}/${P}-3-wrong-ghost.png` });
  await go(3); await page.evaluate(() => { const G = (window as any).__GA__; for (const id of ['f0=9', 'f1=4', 'tile-9', 'tile-4', 'tile-5', 'dir-pos', 'eq-check', 'net=5', 'run']) G.step(id); }); await page.waitForTimeout(9500);
  await page.screenshot({ path: `${dir}/${P}-4-crane-up.png` });
  const stats2 = await page.evaluate(() => (window as any).__KA2__.stats());
  const until = (stage: string) => page.evaluate((st) => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; let g = 0; while (G.state().stage !== st && !G.state().done && g++ < 30000) G.step([...R.goodActions(G.state())][0]); }, stage);
  await until('explain'); await page.evaluate(() => { const G = (window as any).__GA__; G.step('why-a-big'); G.step('why-op-minus'); }); await page.waitForTimeout(1500);
  await page.screenshot({ path: `${dir}/${P}-6-method.png` });
  await until('exam'); await page.evaluate(() => { const G = (window as any).__GA__; G.step('key-1'); }); await page.waitForTimeout(800);
  await page.screenshot({ path: `${dir}/${P}-8-exam.png` });
  expect(await page.evaluate(() => { let h = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) { const e = document.elementFromPoint((i + 0.5) * innerWidth / 12, (j + 0.5) * innerHeight / 8); if (e && e.tagName === 'CANVAS') h++; } return h; })).toBe(0);
  await page.evaluate(() => (window as any).__GA__.step('key-del'));
  await until('__done__'); await page.waitForTimeout(4000);
  await page.screenshot({ path: `${dir}/${P}-7-trophies.png` });
  let bytes = 0; for (const f of fs.readdirSync('games/grade-06/G06-02-04/game-v2/assets/models')) bytes += fs.statSync(`games/grade-06/G06-02-04/game-v2/assets/models/${f}`).size;
  // FPS ve bellek (yazılım WebGL — swiftshader; gerçek SM-X810 ölçümü DEĞİL, yalnız göreli izleme)
  const fps = () => page.evaluate(() => new Promise<number>((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(Math.round(n * 10000 / (performance.now() - t0)) / 10); }; requestAnimationFrame(f); }));
  const heap = () => page.evaluate(() => { const m = (performance as any).memory; return m ? Math.round(m.usedJSHeapSize / 1048576 * 10) / 10 : null; });
  await page.evaluate(() => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; G.jumpTo(R.LEVELS.findIndex((L: any) => L.n === 21)); }); await page.waitForTimeout(2500);
  const fpsMotionIdle = await fps(); await page.evaluate(() => { const G = (window as any).__GA__; G.step('demo'); G.step('run'); }); const fpsMotionRun = await fps();
  await page.evaluate(() => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; G.jumpTo(R.LEVELS.findIndex((L: any) => L.n === 16)); }); await page.waitForTimeout(2500); const fpsCrane = await fps();
  const perf = { fpsMotionIdle, fpsMotionRun, fpsCrane, heapMB: await heap(), renderer: 'swiftshader (yazılım) — cihaz ölçümü değil' };
  expect(fpsMotionIdle).toBeGreaterThan(0);
  const rec = { project: P, loadMs, stats, stats2, modelBytes: bytes, perf };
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

test('çekirdek bileşke seviyeleri: uç uca, hedef çerçeve, çoklu kuvvet, dengeleyici, iddia (kanıt görüntüleri)', async ({ page }, info) => {
  test.setTimeout(360_000);
  const fs = await import('node:fs'); const dir = 'reports/evidence/shots/G06-02-04-v2'; fs.mkdirSync(dir, { recursive: true });
  await page.goto(`${URL}?seed=1`); await ready(page); const P = info.project.name;
  const to = (id: string, stage: string, extra: string[] = []) => page.evaluate(({ id, stage, extra }) => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; let g = 0;
    while (!(G.state().queue[G.state().ti].id === id && G.state().stage === stage) && !G.state().done && g++ < 5000) G.step([...R.goodActions(G.state())][0]); for (const a of extra) G.step(a); return G.state().stage; }, { id, stage, extra });
  for (const [name, id, stage, extra] of [['9-same-dir', '053', 'net', ['net=7']], ['10-find-wrong', '060', 'find', ['f1=20', 'run']], ['12-claim', '075', 'claim', []], ['13-multi-pair', '079', 'pair', []], ['14-equiv-model', '083', 'demo', []], ['16-balance', '097', 'find', ['f1=-6']]] as [string, string, string, string[]][]) {
    expect(await to(id, stage, extra)).not.toBe('');
    await page.waitForTimeout(stage === 'find' && extra.includes('run') ? 8000 : 4500);
    await page.screenshot({ path: `${dir}/${P}-${name}.png` });
  }
  const fb = await page.evaluate(() => (window as any).__GA__.state().stage); expect(fb).toBe('find');
});

test('temel seviyeler L01–L08: itme/çekme, etkiler, dinamometre, uygulama noktası, büyüklük, yön, ölçekli ok, şema (kanıt görüntüleri)', async ({ page }, info) => {
  test.setTimeout(420_000);
  const fs = await import('node:fs'); const dir = 'reports/evidence/shots/G06-02-04-v2'; fs.mkdirSync(dir, { recursive: true });
  await page.goto(`${URL}?seed=1`); await ready(page); const P = info.project.name;
  const to = (id: string, stage: string, extra: string[] = []) => page.evaluate(({ id, stage, extra }) => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; let g = 0;
    while (!(G.state().queue[G.state().ti].id === id && G.state().stage === stage) && !G.state().done && g++ < 3000) G.step([...R.goodActions(G.state())][0]); for (const a of extra) G.step(a); return G.state(); }, { id, stage, extra });
  const shots: [string, string, string, string[], string | null][] = [
    ['b01-pull-wrong', '002', 'act', ['r0-side-R', 'r0-mode-pull', 'run'], 'E_PP_DIR'],
    ['b02-side-force', '011', 'act', ['ef-Z', 'run'], null],
    ['b03-read-div', '016', 'act', ['v=5', 'check'], 'E_READ_DIV'],
    ['b03-capacity', '018', 'act', ['pick-c10', 'run'], 'E_CAPACITY'],
    ['b04-point', '022', 'act', ['pt0-L'], null],
    ['b05-order', '029', 'act', ['ord-2'], null],
    ['b06-describe', '040', 'act', [], null],
    ['b07-scale-arrow', '042', 'act', ['a0=L10', 'check'], 'E_SCALE_LEN'],
    ['b08-fix-diagram', '048', 'act', ['a1=R8', 'run'], null],
  ];
  for (const [name, id, stage, extra, code] of shots) {
    const S = await to(id, stage, extra); expect(S.queue[S.ti].id).toBe(id);
    if (code) expect(S.result && S.result.code).toBe(code);
    await page.waitForTimeout(extra.includes('run') ? 5000 : 2500);
    await page.screenshot({ path: `${dir}/${P}-${name}.png` });
  }
});

test('hareket ve bilimsel süreç L18–L29: tutamaç sürükleme, tahmin bayrağı, fren şeridi, hipotez panosu, harita ve ön test (kanıt görüntüleri)', async ({ page }, info) => {
  test.setTimeout(600_000);
  const fs = await import('node:fs'); const dir = 'reports/evidence/shots/G06-02-04-v2'; fs.mkdirSync(dir, { recursive: true }); const P = info.project.name;
  await page.goto(`${URL}?seed=1`); await ready(page);
  const to = (id: string) => page.evaluate((id) => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; let g = 0; while (!(G.state().queue[G.state().ti].id === id && ['act'].includes(G.state().stage)) && !G.state().done && g++ < 20000) G.step([...R.goodActions(G.state())][0]); }, id);
  const still = async (sel: string) => { const f = page.locator(sel).first(); let prev = ''; for (let k = 0; k < 40; k++) { await page.waitForTimeout(250); const bb = await f.boundingBox(); const cur = bb ? `${Math.round(bb.x)},${Math.round(bb.y)}` : ''; if (cur && cur === prev) break; prev = cur; } return (await f.boundingBox())!; };
  // L18: sağ takımın okunu GERÇEK sürükleyerek kur (dokunmatik)
  await to('108'); const hb = await still('.hs.handle.pos');
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await page.mouse.down(); for (let k = 1; k <= 12; k++) await page.mouse.move(hb.x + hb.width / 2 + k * 9, hb.y + hb.height / 2); await page.mouse.up();
  expect(await page.evaluate(() => (window as any).__GA__.state().b.st.v[0])).toBeGreaterThan(6);
  await page.screenshot({ path: `${dir}/${P}-m1-balance-drag.png` });
  // L21: yanlış tahmin (hızlanır) → dünyada yavaşlama + neden
  await to('126'); await page.evaluate(() => { const G = (window as any).__GA__; G.step('fl-faster'); G.step('run'); }); await page.waitForTimeout(4500);
  expect(await page.evaluate(() => (window as any).__GA__.state().result.code)).toBe('E_DIR_MOTION'); await page.screenshot({ path: `${dir}/${P}-m2-wrong-dir-motion.png` });
  // L22: fren zaman şeridi — çentiğe DOKUN, BIRAK
  await page.evaluate(() => { const G = (window as any).__GA__; G.step('retry'); }); await to('133'); await still('[data-ga-action="k=5"]'); await page.locator('[data-ga-action="k=5"]').click();
  await page.evaluate(() => (window as any).__GA__.step('run')); await page.waitForTimeout(4500); expect(await page.evaluate(() => (window as any).__GA__.state().result.ok)).toBe(true);
  await page.screenshot({ path: `${dir}/${P}-m3-brake-strip.png` });
  // L24: hipotez panosu (tahtada tebeşir)
  await to('144'); await page.evaluate(() => { const G = (window as any).__GA__; G.step('w-pred-slower'); }); await page.waitForTimeout(2500); await expect(page.locator('.hs.chalk')).toBeVisible();
  await page.screenshot({ path: `${dir}/${P}-m4-hypothesis-board.png` });
  // harita + ön test
  await page.evaluate(() => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; G.jumpTo(R.LEVELS.findIndex((L: any) => L.n === 21)); }); await page.waitForTimeout(1500);
  await page.locator('[data-ga-action="map"]').first().click(); await expect(page.locator('#mapov')).toBeVisible();
  await page.screenshot({ path: `${dir}/${P}-m5-level-map.png` });
  await page.locator('[data-ga-action="pretest"]').click(); expect(await page.evaluate(() => (window as any).__GA__.state().pre)).toBeTruthy();
  await page.waitForTimeout(2500); await page.screenshot({ path: `${dir}/${P}-m6-pretest.png` });
});

test('bitiş → harita, önerilen seviye, baştan oyna: sahne geri kurulur, tam değer sürüklenerek kurulur (tur 4 K1/K2)', async ({ page }, info) => {
  test.setTimeout(400_000); const errs: string[] = []; page.on('pageerror', (e) => errs.push(e.message));
  const fs = await import('node:fs'); const dir = 'reports/evidence/shots/G06-02-04-v2'; fs.mkdirSync(dir, { recursive: true }); const P = info.project.name;
  await page.goto(`${URL}?seed=1`); await ready(page);
  const finish = () => page.evaluate(() => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; let g = 0; while (G.status() === 'playing' && g++ < 900) G.step([...R.goodActions(G.state())][0]); return G.state(); });
  /** Ekrandaki sahne pikselleri: verilen dünya noktası görünüyor mu (kamera pistte mi) */
  const at = () => page.evaluate(() => { const b = document.querySelector('[data-ga-action="demo"]') as HTMLElement; return !!b && b.getBoundingClientRect().width > 0; });
  await page.evaluate(() => (window as any).__GA__.jumpTo((window as any).GAME_RULES.LEVELS.length - 1)); const S = await finish();
  expect(S.mastered).toBe(false); await page.waitForTimeout(1500); await expect(page.locator('#notebook')).not.toContainText('Arena ustalığı');
  await page.locator('[data-ga-ui="end-map"]').click(); await expect(page.locator('#mapov')).toBeVisible(); await page.locator('#mapov [data-ga-action="map"]').click(); await expect(page.locator('#mapov')).toBeHidden();
  await page.locator('[data-ga-ui="end-go"]').click(); await expect.poll(at).toBe(true); expect(await page.evaluate(() => (window as any).__GA__.status())).toBe('playing');
  await finish(); await page.waitForTimeout(1500); await page.locator('[data-ga-restart]').click(); await expect.poll(at).toBe(true); await page.waitForTimeout(4000);
  await page.screenshot({ path: `${dir}/${P}-r5-restart.png` });
  // temiz açılıştaki kamerayla aynı kare: sandık, oyuncu ve hedef yerinde
  const cam = () => page.evaluate(() => (window as any).__KA2__.probe()); const after = await cam(); await page.reload(); await ready(page); await page.waitForTimeout(4000); const clean = await cam();
  for (const k of Object.keys(clean)) expect(Math.abs(after[k] - clean[k]), k).toBeLessThan(6);
  // tam değerli sürükleme: L19'da sağ kuvveti hedef değere GERÇEK sürükleyerek kur
  await page.evaluate(() => { const G = (window as any).__GA__, R = (window as any).GAME_RULES; let g = 0; G.jumpTo(R.LEVELS.findIndex((L: any) => L.n === 18)); while (!(G.state().queue[G.state().ti].id === '108' && G.state().stage === 'act') && g++ < 400) G.step([...R.goodActions(G.state())][0]); });
  const h = page.locator('.hs.handle.pos').first(); let prev = ''; for (let k = 0; k < 40; k++) { await page.waitForTimeout(250); const b = await h.boundingBox(); const c = b ? `${Math.round(b.x)}` : ''; if (c && c === prev) break; prev = c; }
  const b = (await h.boundingBox())!; const v = () => page.evaluate(() => (window as any).__GA__.state().b.st.v[0]);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); for (let k = 1; k <= 160 && (await v()) !== 8; k++) await page.mouse.move(b.x + b.width / 2 + k * 2, b.y + b.height / 2); await page.mouse.up(); expect(await v()).toBe(8);
  expect(errs).toEqual([]);
});
