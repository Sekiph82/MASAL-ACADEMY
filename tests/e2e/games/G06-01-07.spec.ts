import { expect, test, type Page } from '@playwright/test';

// 3D görünüm (WebGL) başsız Chromium'da yazılım işleyicisiyle (SwiftShader) çalışır. FPS kabulü DEĞİLDİR (gerçek SM-X810 ayrı).
test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } });
// Yazılım WebGL'i yüklü makinede yavaştır: bu dosyadaki testlere 90 sn (varsayılan 30 sn). Kabul kriterleri gevşetilmez.
test.describe.configure({ timeout: 90_000 });

/** Kabuk → Matematik → Pizza İmparatorluğu; oyun iframe'i hazır olana dek bekler. */
async function openPizza(page: Page) {
  await page.goto('/?kabuk');
  await page.getByRole('button', { name: /Matematik/ }).tap();
  await page.getByRole('button', { name: /Pizza İmparatorluğu/ }).tap();
  const frame = page.frameLocator('iframe.game-frame');
  await expect(frame.locator('[data-ga-action]').first()).toBeVisible({ timeout: 15_000 });
  return frame;
}

/** Kabuğun IndexedDB deposunu okur (yalnız test; uygulama verisi cihazda kalır). */
function readStore(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{ attempts: { learnerId: string; context: string; questionId: string }[]; saves: { gameId: string; snapshot: { turn: number } }[]; learnerId: string | null }>(
        (resolve, reject) => {
          const req = indexedDB.open('masal-academy');
          req.onerror = () => reject(req.error);
          req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction(['attempts', 'saves', 'profile'], 'readonly');
            const out: { attempts: never[]; saves: never[]; learnerId: string | null } = { attempts: [], saves: [], learnerId: null };
            tx.objectStore('attempts').getAll().onsuccess = (e) => (out.attempts = (e.target as IDBRequest).result);
            tx.objectStore('saves').getAll().onsuccess = (e) => (out.saves = (e.target as IDBRequest).result);
            tx.objectStore('profile').get('self').onsuccess = (e) => (out.learnerId = (e.target as IDBRequest).result?.learnerId ?? null);
            tx.oncomplete = () => {
              db.close();
              resolve(out as never);
            };
          };
        },
      ),
  );
}

test('pizza oyunu kabukta açılır; SDK olayları takma kimlikle yerel depoya yazılır', async ({ page }) => {
  const frame = await openPizza(page);
  // İlk görev: hangi dilim daha büyük? (dokunmatik)
  await frame.locator('[data-ga-action="pick-big"]').tap();
  // 3D yüklenirken yapılan dokunuş 'ready' sonrası uygulanır; yazılım WebGL'de yükleme uzun sürebilir
  await expect(frame.locator('#feedback[data-ga-confirmed="pick-big"]')).toBeVisible({ timeout: 45_000 });
  await expect.poll(async () => (await readStore(page)).attempts.length, { timeout: 5000 }).toBeGreaterThan(0);
  const s = await readStore(page);
  expect(s.learnerId).toMatch(/^[0-9a-f-]{36}$/);
  expect(s.attempts.every((a) => a.learnerId === s.learnerId && a.context === 'game')).toBe(true);
  // Oyun öğrenci kimliğini hiç görmez.
  const leaked = await frame.locator('html').evaluate((_, id) => JSON.stringify(window.__GA__?.state?.() ?? {}).includes(id as string), s.learnerId);
  expect(leaked).toBe(false);
  // Dokunma hedefleri ≥48 CSS px (görünür eylem düğmeleri).
  for (const b of await frame.locator('[data-ga-action]:visible').all()) {
    const box = await b.boundingBox();
    expect(box && box.width >= 47.5 && box.height >= 47.5, `küçük hedef: ${await b.getAttribute('data-ga-action')}`).toBeTruthy();
  }
});

test('oyun içi kayıt → çevrimdışı yeniden açılış → kaldığı yerden devam', async ({ page, context }) => {
  await page.goto('/?kabuk');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  const frame = await openPizza(page);
  await frame.locator('[data-ga-action="pick-big"]').tap();
  const turn = await frame.locator('html').evaluate(() => window.__GA__.state().turn as number);
  expect(turn).toBeGreaterThan(0);
  await expect.poll(async () => (await readStore(page)).saves.find((x) => x.gameId === 'G06-01-07')?.snapshot.turn ?? -1, { timeout: 5000 }).toBe(turn);

  await context.setOffline(true);
  await page.reload();
  const again = await openPizza(page);
  await expect.poll(() => again.locator('html').evaluate(() => window.__GA__.state().turn as number), { timeout: 5000 }).toBe(turn);
  await context.setOffline(false);
});

declare global {
  interface Window {
    __GA__: { state: () => { turn: number } & Record<string, unknown> };
  }
}

for (const mode of ['3d', '2d'] as const) test(`[${mode}] her birim ve adım türünde tüm yasal eylem hedefleri ekranda ve örtülmemiş`, async ({ page }) => {
  await page.goto(`/games/G06-01-07/game/index.html${mode === '2d' ? '?view=2d' : ''}`, { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => `${document.documentElement.dataset.view}:${document.documentElement.dataset.viewReason ?? ''}`), { timeout: 45_000, message: 'görünüm:neden' }).toBe(mode === '3d' ? '3d:' : '2d:param');
  const problems = await page.evaluate(async () => {
    const G = (window as unknown as { __GA__: any }).__GA__;
    const route: string[] = G.structureWitness().routes[0].actions;
    const seen = new Set<string>();
    const out: string[] = [];
    const tick = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    for (const id of route) {
      const s = G.state();
      const lv = s.li; const unit = Math.floor(lv / 4) + 1;
      const kind = G.legalActions().filter((a: any) => !a.idle).map((a: any) => a.type).sort().join('+');
      const key = `${unit}:${kind}`;
      if (!seen.has(key)) {
        seen.add(key);
        await tick();
        for (const a of G.legalActions()) {
          if (a.idle) continue;
          const el = document.querySelector(`[data-ga-action="${a.id}"]`) as HTMLElement | null;
          if (!el) { out.push(`${key} ${a.id}: düğme yok`); continue; }
          el.scrollIntoView({ block: 'nearest' });
          const r = el.getBoundingClientRect();
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { out.push(`${key} ${a.id}: ekran dışı`); continue; }
          const hit = document.elementFromPoint(x, y)?.closest('[data-ga-action]');
          if (hit !== el) out.push(`${key} ${a.id}: örtülü (${(hit as HTMLElement | null)?.dataset.gaAction ?? document.elementFromPoint(x, y)?.id ?? '?'})`);
        }
      }
      G.step(G.legalActions().find((a: any) => a.id === id));
    }
    return out;
  });
  expect(problems).toEqual([]);
});

// ------------------------------------------------------------ 3D görünüm pilotu (M04-T01-3D)
type W3 = { __VIEW3D__: { pointFor: (id: string) => { x: number; y: number } | null; stats: () => Record<string, unknown> }; __GA__: any };

/** structureWitness rotasında, verilen eylem yasal olana dek ilerler (doğrudan API; görünümden bağımsız). */
async function advanceUntil(page: Page, actionId: string) {
  await page.evaluate((target) => {
    const G = (window as unknown as W3).__GA__;
    const route: string[] = G.structureWitness().routes[0].actions;
    for (const id of route) {
      if (G.legalActions().some((a: any) => a.id === target)) return;
      G.step(G.legalActions().find((a: any) => a.id === id));
    }
  }, actionId);
}

test('3D ana görünüm açılır; 3D dilime/müşteriye dokunmak aynı DOM eylemini çalıştırır', async ({ page }) => {
  await page.goto('/games/G06-01-07/game/index.html', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => `${document.documentElement.dataset.view}:${document.documentElement.dataset.viewReason ?? ''}`), { timeout: 45_000, message: 'görünüm:neden' }).toBe('3d:');
  await expect(page.locator('#stage3d')).toBeVisible();
  await expect(page.locator('#stage')).toBeHidden();
  await advanceUntil(page, 'slice-0-1');
  await page.waitForTimeout(300);
  // dilimin DOM düğmesi dışında kalan bir 3D noktası: dokunma tuvale gider, raycast aynı düğmeye tıklar
  const pt = await page.evaluate(() => (window as unknown as W3).__VIEW3D__.pointFor('slice-0-1'));
  expect(pt).not.toBeNull();
  const hitId = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, pt!);
  expect(hitId).toBe('stage3d');
  const before = await page.evaluate(() => (window as unknown as W3).__GA__.snapshot());
  await page.touchscreen.tap(pt!.x, pt!.y);
  await expect(page.locator('#feedback[data-ga-confirmed="slice-0-1"]')).toHaveCount(1);
  const via3d = await page.evaluate(() => JSON.stringify((window as unknown as W3).__GA__.state()));
  // aynı durumdan DOM düğmesiyle
  await page.evaluate((snap) => (window as unknown as W3).__GA__.restore(snap), before);
  await page.locator('[data-ga-action="slice-0-1"]').dispatchEvent('click');
  const viaDom = await page.evaluate(() => JSON.stringify((window as unknown as W3).__GA__.state()));
  expect(via3d).toBe(viaDom);
  // müşteriye dokunmak = "Siparişi dinle"
  const cp = await page.evaluate(() => (window as unknown as W3).__VIEW3D__.pointFor('listen'));
  const listens = await page.evaluate(() => (window as unknown as W3).__GA__.state().listens as number);
  if ((await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, cp!)) === 'stage3d') {
    await page.touchscreen.tap(cp!.x, cp!.y);
    await expect.poll(() => page.evaluate(() => (window as unknown as W3).__GA__.state().listens as number)).toBe(listens + 1);
  }
  // kesir etiketleri DOM'da (kameradan bağımsız) ve dokunmayı engellemez
  await expect(page.locator('.lab3d.order')).toBeVisible();
  await expect(page.locator('.lab3d.count').first()).toHaveText(/^\d+\/\d+$/);
  const st = await page.evaluate(() => (window as unknown as W3).__VIEW3D__.stats());
  expect(Number(st.calls)).toBeLessThanOrEqual(150);
});

test('WebGL yok → 2D teknik yedek; oyun DOM eylemleriyle sonuna kadar biter', async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error — test: WebGL bağlamı yok
    HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) { return /webgl/i.test(type) ? null : orig.call(this, type as '2d', ...(rest as [])); };
  });
  await page.goto('/games/G06-01-07/game/index.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html[data-view="2d"]')).toHaveCount(1, { timeout: 45_000 });
  await expect(page.locator('#stage')).toBeVisible();
  const status = await page.evaluate(async () => {
    const G = (window as unknown as W3).__GA__;
    const route: string[] = G.structureWitness().routes[0].actions;
    const tick = () => new Promise((r) => setTimeout(r, 0));
    for (const id of route) {
      await tick();
      const b = document.querySelector(`[data-ga-action="${id}"]`) as HTMLButtonElement | null;
      if (!b) return `düğme yok: ${id}`;
      b.click();
    }
    await tick();
    return G.status();
  });
  expect(status).toBe('won');
});

test('3D bağlam kaybı → oyun 2D yedekte sürer', async ({ page }) => {
  await page.goto('/games/G06-01-07/game/index.html', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => `${document.documentElement.dataset.view}:${document.documentElement.dataset.viewReason ?? ''}`), { timeout: 45_000, message: 'görünüm:neden' }).toBe('3d:');
  // kayıp bir sonraki görevde tetiklenir: evaluate dönüşü GL işine bağlanmaz
  await page.evaluate(() => { setTimeout(() => (document.getElementById('stage3d') as HTMLCanvasElement).getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(), 0); });
  const viewNow = () => page.evaluate(() => `${document.documentElement.dataset.view}:${document.documentElement.dataset.viewReason ?? ''}`);
  // Aynı tarayıcıda çok sayıda yazılım-WebGL bağlamından sonra Chrome gerçek kaybı bazen geciktirir/bastırır:
  // 10 sn içinde olay gelmezse aynı olay (webglcontextlost) tuvale gönderilir — sınanan, oyunun kayıp işleyicisidir.
  try { await expect.poll(viewNow, { timeout: 10_000 }).toBe('2d:context-lost'); }
  catch {
    test.info().annotations.push({ type: 'note', description: 'gerçek loseContext olayı gelmedi; sentetik webglcontextlost gönderildi' });
    await page.evaluate(() => document.getElementById('stage3d')?.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
    await expect.poll(viewNow, { timeout: 20_000 }).toBe('2d:context-lost');
  }
  await page.locator('[data-ga-action="pick-big"]').tap();
  await expect(page.locator('#feedback[data-ga-confirmed="pick-big"]')).toHaveCount(1);
});
