// Kuvvet Arenası (G06-02-04) — 3D görünüm pilotu E2E (masal-3d-kit §5, masal-playtest 5–7).
// 3D ana görünümdür (WebGL varsa varsayılan); 2D eski görünüm yalnız teknik yedektir. Başsız Chromium yalnız işlev kanıtıdır;
// FPS kabulü değildir (gerçek SM-X810 ayrı, blocked).
import { expect, test, type Page } from '@playwright/test';

const GAME = '/games/G06-02-04/game/index.html';
// Başsız Chromium'da WebGL2 yazılım (SwiftShader) ile açılır; oyun yazılım WebGL'inde kendiliğinden 2D yedeğe geçtiği için
// 3D testleri ?view=3d ile 3D'yi zorlar. Gerçek cihaz GPU'su ayrı kabul edilir.
test.describe.configure({ timeout: 120_000 });
test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } });

async function open3d(page: Page, query = 'play&view=3d&quality=low') {
  const external: string[] = [];
  page.on('request', (r) => { const u = new URL(r.url()); if (!['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol !== 'data:' && u.protocol !== 'blob:') external.push(r.url()); });
  await page.goto(`${GAME}?${query}`);
  await page.locator('[data-ga-action]:visible').first().waitFor();
  await page.evaluate(() => (window as any).__KA_VIEW__.ready());
  return external;
}
/** structureWitness rotasını pred sağlanana kadar __GA__ ile ilerletir (görünüm bu duruma gelir). */
async function advanceTo(page: Page, pred: string) {
  return page.evaluate((src) => {
    const G = (window as any).__GA__; const R = (window as any).GAME_RULES; const f = new Function('S', 'R', `return (${src});`);
    const route: string[] = G.structureWitness().routes[0].actions;
    for (let i = 0; i < route.length; i++) { const S = G.state(); if (!S.done && f(S, R)) return i; G.step(G.legalActions().find((a: any) => a.id === route[i])); }
    return -1;
  }, pred);
}
const frames = (page: Page, n = 3) => page.evaluate((k) => new Promise((r) => { let c = 0; const f = () => (++c >= k ? r(null) : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);

test('3D ana görünüm: WebGL varken varsayılan açılır, r187 paket içinden, ağ isteği yok', async ({ page }) => {
  const external = await open3d(page, 'play&view=3d');
  expect(await page.evaluate(() => (window as any).__KA_VIEW__.mode())).toBe('3d');
  await expect(page.locator('html')).toHaveAttribute('data-view', '3d');
  await expect(page.locator('#stage3d')).toBeVisible();
  const st = await page.evaluate(() => (window as any).__KA_VIEW__.stats());
  expect(st.revision).toBe('187');
  expect(st.drawCalls).toBeLessThanOrEqual(150);
  expect(st.triangles).toBeLessThanOrEqual(150_000);
  expect(external).toEqual([]);
});

test('3D dokunma = aynı eylem: sandığa dokunmak "Deneyi Başlat" düğmesiyle aynı adımı verir', async ({ page }) => {
  await open3d(page);
  const i = await advanceTo(page, "R.step(S).k === 'run' && ['push','tug','mixed'].includes(R.task(S).scene) && /crates\\//.test(JSON.stringify(window.KA_TASK_CONFIG[R.task(S).id]?.objects || ''))");
  expect(i).toBeGreaterThanOrEqual(0);
  await frames(page);
  const p = await page.evaluate(() => (window as any).__KA_VIEW__.proxies().find((x: any) => x.action === 'run'));
  expect(p).toBeTruthy();
  expect(p.w).toBeGreaterThanOrEqual(48); expect(p.h).toBeGreaterThanOrEqual(48);
  // aynı durumdan DOM yolunun sonucu
  const expected = await page.evaluate(() => { const G = (window as any).__GA__; const snap = G.snapshot(); G.step(G.legalActions().find((a: any) => a.id === 'run')); const s = G.state(); const out = { turn: s.turn, si: s.si, ti: s.ti }; G.restore(snap); return out; });
  await frames(page);
  const x = p.x + p.w / 2, y = p.y + p.h / 2;
  const top = await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.closest('#world') !== null, [x, y]);
  expect(top).toBe(true); // vekil panel altında değil
  await page.touchscreen.tap(x, y);
  await expect(page.locator('#feedback')).toHaveAttribute('data-ga-confirmed', 'run');
  const got = await page.evaluate(() => { const s = (window as any).__GA__.state(); return { turn: s.turn, si: s.si, ti: s.ti }; });
  expect(got).toEqual(expected);
});

test('3D dokunma = aynı eylem: uygulama noktası (A/B/C) vekili pt-i düğmesine tıklar', async ({ page }) => {
  await open3d(page);
  expect(await advanceTo(page, "R.step(S).k === 'point'")).toBeGreaterThanOrEqual(0);
  await frames(page);
  const proxies = await page.evaluate(() => (window as any).__KA_VIEW__.proxies().filter((x: any) => x.kind === 'point'));
  expect(proxies.length).toBeGreaterThan(1);
  for (const p of proxies) { expect(p.w).toBeGreaterThanOrEqual(48); expect(p.h).toBeGreaterThanOrEqual(48); }
  const id = await page.evaluate(() => { const G = (window as any).__GA__; const R = (window as any).GAME_RULES; return [...R.goodActions(G.state())].find((a: string) => a.startsWith('pt-')); });
  const p = proxies.find((x: any) => x.action === id);
  await page.touchscreen.tap(p.x + p.w / 2, p.y + p.h / 2);
  await expect(page.locator('#feedback')).toHaveAttribute('data-ga-confirmed', id);
});

test('WebGL yok → 2D teknik yedek; oyun DOM düğmeleriyle sonuna kadar biter', async ({ page }) => {
  test.setTimeout(240_000);
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error test: WebGL'i kapat
    HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) { return /webgl/.test(type) ? null : orig.call(this, type, ...rest); };
  });
  await page.goto(`${GAME}?play&fast`);
  await page.locator('[data-ga-action]:visible').first().waitFor();
  await page.evaluate(() => (window as any).__KA_VIEW__.ready());
  expect(await page.evaluate(() => (window as any).__KA_VIEW__.mode())).toBe('2d');
  await expect(page.locator('html')).toHaveAttribute('data-view3d-fallback', /webgl/);
  const r = await page.evaluate(async () => {
    const G = (window as any).__GA__; const route: string[] = G.structureWitness().routes[0].actions;
    let dom = 0;
    for (const id of route) {
      await Promise.resolve(); await Promise.resolve();
      const b = [...document.querySelectorAll('[data-ga-action]')].find((x) => (x as HTMLElement).dataset.gaAction === id) as HTMLButtonElement | undefined;
      if (b && !b.disabled) { b.click(); dom++; } else G.step(G.legalActions().find((a: any) => a.id === id));
    }
    return { done: G.state().done, dom, n: route.length };
  });
  expect(r.done).toBe(true);
  expect(r.dom / r.n).toBeGreaterThan(0.9);
});

test('WebGL bağlamı kaybolursa 2D yedeğe geçer ve oyun sürer', async ({ page }) => {
  await open3d(page);
  expect(await page.evaluate(() => (window as any).__KA_VIEW__.mode())).toBe('3d');
  await page.evaluate(() => (window as any).__KA_VIEW__.loseContext());
  await expect.poll(() => page.evaluate(() => (window as any).__KA_VIEW__.mode())).toBe('2d');
  await expect(page.locator('html')).toHaveAttribute('data-view3d-fallback', 'context-lost');
  await expect(page.locator('#stage3d')).toHaveCount(0);
  const before = await page.evaluate(() => (window as any).__GA__.state().turn);
  await page.locator('[data-ga-action]:visible').first().tap();
  await expect.poll(() => page.evaluate(() => (window as any).__GA__.state().turn)).toBeGreaterThan(before);
});

test('ayar: Görünüm 3D ↔ 2D yedek geçişi', async ({ page }) => {
  await open3d(page);
  await page.locator('#settings').tap();
  const vb = page.locator('#set-view');
  await expect(vb).toHaveText(/Görünüm: 3D/);
  await vb.tap();
  await expect(vb).toHaveText(/2D yedek/);
  expect(await page.evaluate(() => (window as any).__KA_VIEW__.mode())).toBe('2d');
  await vb.tap();
  await expect.poll(() => page.evaluate(() => (window as any).__KA_VIEW__.mode()), { timeout: 30_000 }).toBe('3d');
  await page.evaluate(() => localStorage.removeItem('ka.view'));
});

test('çevrimdışı: kabuk önbelleğinden açılan oyunda 3D (Three.js paket içi) çalışır', async ({ page, context }) => {
  test.setTimeout(300_000); // ilk SW kurulumu tüm precache listesini (≈ tüm oyunlar) indirir; yük altında uzun sürebilir
  await page.goto('/?kabuk');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  // oyun + three modülleri service worker precache listesinde (vite-plugin-pwa globPatterns **/*.js)
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: /Fen Bilimleri/ }).tap();
  await page.getByRole('button', { name: /Kuvvet Arenası/ }).tap();
  const frame = page.frameLocator('iframe.game-frame');
  await frame.locator('[data-ga-ui="start"]').tap({ timeout: 20_000 });
  await frame.locator('[data-ga-action]:visible').first().waitFor({ timeout: 20_000 });
  // three.js + view3d.js önbellekten yüklendi: 3D açık ya da (GPU'suz başsız tarayıcıda) WebGL kuruldu ve yazılım
  // rasterleştirici nedeniyle bilerek 2D yedeğe geçildi. Yükleme hatası ("load: …") olmamalı.
  await expect.poll(async () => `${await frame.locator('html').getAttribute('data-view')}|${await frame.locator('html').getAttribute('data-view3d-fallback')}`, { timeout: 20_000 })
    .toMatch(/^3d\|null$|^2d\|software-renderer$/);
  await context.setOffline(false);
});
