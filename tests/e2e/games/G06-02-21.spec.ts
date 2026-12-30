// Devre Mühendisi (G06-02-21) — tablet E2E (GAME_CONTRACT.md §8 kapı 3). İskeleden üretildi.
import { expect, test } from '@playwright/test';

const ID = 'G06-02-21';

test('kabukta açılır; ilk dokunuş oyun durumunu değiştirir', async ({ page }) => {
  await page.goto('/?kabuk');
  await page.getByRole('button', { name: /Fen Bilimleri/ }).tap();
  await page.getByRole('button', { name: /Devre Mühendisi/ }).tap();
  const frame = page.frameLocator('iframe.game-frame');
  const first = frame.locator('[data-ga-action]').first();
  await expect(first).toBeVisible({ timeout: 15_000 });
  // Kabuk bir ad yollar: açılışta ekranda selam durur; ad oyun durumuna (kayda) girmez.
  const hello = frame.locator('#goal .hello');
  await expect(hello).toHaveText(/^Merhaba \S.*!$/);
  const name = (await hello.textContent())!.replace(/^Merhaba |!$/g, '');
  const before = await frame.locator('html').evaluate(() => (window as any).__GA__.state().turn);
  await first.tap();
  await expect.poll(() => frame.locator('html').evaluate(() => (window as any).__GA__.state().turn)).toBeGreaterThan(before);
  await expect(hello).toHaveCount(0);
  expect(await frame.locator('html').evaluate(() => JSON.stringify((window as any).__GA__.state()))).not.toContain(name);
});

test('her adım türünde tüm yasal eylem hedefleri ekranda, ≥48 px ve örtülmemiş', async ({ page }) => {
  await page.goto(`/games/${ID}/game/index.html`);
  await page.locator('[data-ga-action]').first().waitFor();
  const problems = await page.evaluate(async () => {
    const G = (window as any).__GA__;
    const route: string[] = G.structureWitness().routes[0].actions;
    const seen = new Set<string>(); const out: string[] = [];
    const tick = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    for (const id of route) {
      const s = G.state();
      const key = `${s.ti}:${G.legalActions().filter((a: any) => !a.idle).map((a: any) => a.type).sort().join('+')}`;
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
