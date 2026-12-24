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
  await tap('al-1-bascik'); await tap('kon-tepecik'); await tap('tup-yumurtalik');
  await expect(page.locator('[data-ga-feedback]')).toContainText('döllenme');
  await page.waitForTimeout(500); await page.reload();
  await tap('ac'); await tap('sonraki');
  await expect(page.locator('.card.end')).toBeVisible();
  await page.locator('#mute').tap(); await expect(page.locator('#mute')).toHaveAttribute('aria-pressed', 'true');
  await tap('ileri'); await expect.poll(() => page.evaluate(() => (window as any).__GA__.state().li)).toBe(1);
  expect(outside).toEqual([]);
});
