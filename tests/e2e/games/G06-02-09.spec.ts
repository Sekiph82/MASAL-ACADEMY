// Yaşam Bahçesi (G06-02-09) — tablet E2E (GAME_CONTRACT.md §8 kapı 3). Kurallar ve dokunma hedefleri ?view=2d ile sınanır; 3B dünya gerçek GPU ister, ayrı bakılır.
import { expect, test } from '@playwright/test';

const ID = 'G06-02-09';

test('kabukta açılır; ilk dokunuş oyun durumunu değiştirir', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Fen Bilimleri/ }).tap();
  await page.getByRole('button', { name: /Yaşam Bahçesi/ }).tap();
  const frame = page.frameLocator('iframe.game-frame');
  const first = frame.locator('[data-ga-action]').first();
  await expect(first).toBeVisible({ timeout: 15_000 });
  const before = await frame.locator('html').evaluate(() => (window as any).__GA__.state().turn);
  await first.tap();
  await expect.poll(() => frame.locator('html').evaluate(() => (window as any).__GA__.state().turn)).toBeGreaterThan(before);
});

test('her adım türünde tüm yasal eylem hedefleri ekranda, ≥48 px ve örtülmemiş', async ({ page }) => {
  await page.goto(`/games/${ID}/game/index.html?view=2d&seed=3`);
  await page.locator('[data-ga-action]').first().waitFor();
  const problems = await page.evaluate(async () => {
    const G = (window as any).__GA__;
    const route: string[] = G.structureWitness().routes[0].actions;
    const seen = new Set<string>(); const out: string[] = [];
    const tick = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    for (const id of route) {
      const s = G.state();
      const key = `${s.li}:${G.legalActions().filter((a: any) => !a.idle).map((a: any) => a.type).sort().join('+')}`;
      if (!seen.has(key)) {
        seen.add(key); await tick();
        for (const a of G.legalActions()) {
          if (a.idle) continue;
          const el = document.querySelector(`[data-ga-action="${a.id}"]`) as HTMLElement | null;
          if (!el) { out.push(`${key} ${a.id}: düğme yok`); continue; }
          el.scrollIntoView({ block: 'nearest' });
          const r = el.getBoundingClientRect();
          if (r.width < 47.5 || r.height < 47.5) out.push(`${key} ${a.id}: küçük ${Math.round(r.width)}×${Math.round(r.height)}`);
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { out.push(`${key} ${a.id}: ekran dışı`); continue; }
          const hit = document.elementFromPoint(x, y)?.closest('[data-ga-action]');
          if (hit !== el) out.push(`${key} ${a.id}: örtülü`);
        }
      }
      G.step(G.legalActions().find((a: any) => a.id === id));
    }
    return out;
  });
  expect(problems).toEqual([]);
});

test('dokunarak birinci bölüm biter; yanlış yer açıklanır; yenileyince iş kaldığı yerden sürer; dış istek yok', async ({ page }) => {
  const outside: string[] = []; const base = new URL(test.info().project.use.baseURL!).host;
  page.on('request', (r) => { if (/^https?:/.test(r.url()) && new URL(r.url()).host !== base) outside.push(r.url()); });
  await page.goto(`/games/${ID}/game/index.html?view=2d`);
  const tap = (id: string) => page.locator(`[data-ga-action="${id}"]`).tap();
  await tap('start'); await tap('al-1-tac');
  await expect(page.locator('[data-ga-feedback]')).toContainText('Taç yaprak rengiyle böcekleri çeker');
  await tap('al-1-bascik'); await page.waitForTimeout(400);
  await page.locator('[data-tut]').tap(); await expect(page.locator('[data-ga-feedback]')).toContainText('Basılı tutup sürükle');
  await tap('kon-tepecik'); await tap('tup-yumurtalik'); // sürüklemeden de oynanır
  await expect(page.locator('[data-ga-feedback]')).toContainText('döllenme');
  await page.waitForTimeout(500); await page.reload();
  await tap('ac'); await tap('sonraki');
  await expect(page.locator('.card.end')).toBeVisible();
  await page.locator('#mute').tap(); await expect(page.locator('#mute')).toHaveAttribute('aria-pressed', 'true');
  await tap('ileri'); await expect.poll(() => page.evaluate(() => (window as any).__GA__.state().li)).toBe(1);
  expect(outside).toEqual([]);
});

test('polen, tüp ve araç parmakla sürüklenir; boşa bırakılan bir şey yapmaz', async ({ page }) => {
  await page.goto(`/games/${ID}/game/index.html?view=2d&seed=3`);
  const cdp = await page.context().newCDPSession(page);
  const mid = async (sel: string) => { const b = (await page.locator(sel).boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const send = (type: string, p?: { x: number; y: number }) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: p ? [p] : [] });
  const drag = async (from: string, to: string | { x: number; y: number }) => {
    const a = await mid(from); await send('touchStart', a);
    await send('touchMove', { x: a.x + 20, y: a.y + 20 }); await page.waitForTimeout(80); // işaretler tutunca yeniden dizilir
    const b = typeof to === 'string' ? await mid(to) : to;
    for (let i = 1; i <= 6; i++) await send('touchMove', { x: a.x + (b.x - a.x) * i / 6, y: a.y + (b.y - a.y) * i / 6 });
    await send('touchEnd'); await page.waitForTimeout(420);
  };
  const state = () => page.evaluate(() => (window as any).__GA__.state());
  const act = (id: string) => page.evaluate((x) => (window as any).__GA__.step(x), id);
  await page.locator('[data-ga-action="start"]').tap(); await page.waitForTimeout(400);
  await drag('[data-ga-action="al-1-bascik"]', '[data-ga-action="kon-tepecik"]'); expect((await state()).step).toBe('tup');
  await drag('[data-tut]', { x: 40, y: page.viewportSize()!.height * 0.72 }); expect(await state()).toMatchObject({ step: 'tup', fb: { k: 'kon' } });
  await drag('[data-tut]', '[data-ga-action="tup-bascik"]'); expect((await state()).fb.err).toBe('E_TUBE');
  await drag('[data-tut]', '[data-ga-action="tup-yumurtalik"]'); expect((await state()).step).toBe('meyve');
  for (let i = 0; i < 200 && (await state()).step !== 'onar'; i++) await act(await page.evaluate(() => (window as any).GAME_RULES.expected((window as any).__GA__.state())));
  const right = await page.evaluate(() => (window as any).GAME_RULES.expected((window as any).__GA__.state())), size = page.viewportSize()!;
  await drag(`[data-ga-action="${right}"]`, { x: size.width / 2, y: size.height * 0.45 }); expect((await state()).step).toBe('bitti');
});
