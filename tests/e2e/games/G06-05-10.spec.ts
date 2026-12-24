// Coğrafya Kâşifi (G06-05-10) — tablet E2E: kabukta açılış, dokunma hedefleri, dokunarak uçuş ve iniş, yenilemede devam.
import { expect, test } from '@playwright/test';

const ID = 'G06-05-10', URL = `/games/${ID}/game/index.html`;
const ready = (page: any) => page.waitForFunction(() => (document.documentElement.dataset.view ?? '') !== '' && !!(window as any).__GA__, null, { timeout: 90_000 });
test.setTimeout(180_000);

test('kabukta açılır; ilk dokunuş oyunu başlatır', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Sosyal Bilgiler/ }).tap();
  await page.getByRole('button', { name: /Coğrafya Kâşifi/ }).tap();
  const frame = page.frameLocator('iframe.game-frame');
  const first = frame.locator('[data-ga-action="start"]');
  await expect(first).toBeVisible({ timeout: 60_000 });
  await first.tap({ timeout: 60_000 });
  await expect(frame.locator('[data-ga-action="fly-1"]')).toBeVisible({ timeout: 60_000 });
});

test('bütün adımlarda eylemler ekranda, ≥48 px ve örtülmemiş; dış istek yok', async ({ page }) => {
  const outside: string[] = []; page.on('request', (r) => { const u = r.url(); if (/^https?:/.test(u) && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u)) outside.push(u); });
  await page.goto(`${URL}?seed=1&fast=1&q=light`); await ready(page);
  const problems = await page.evaluate(async () => {
    const G = (window as any).__GA__, out: string[] = [], seen = new Set<string>();
    for (const id of G.structureWitness().routes[0].actions) {
      const s = G.state(), key = `${s.li}:${s.step}:${!!s.at}`;
      if (!seen.has(key)) { seen.add(key); await new Promise((r) => setTimeout(r, 700));
        for (const a of G.legalActions()) { if (a.idle) continue; const el = document.querySelector(`[data-ga-action="${a.id}"]`); if (!el) { out.push(`${key} ${a.id}: düğme yok`); continue; }
          const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (Math.min(r.width, r.height) < 47.5) out.push(`${key} ${a.id}: küçük`);
          if (document.elementFromPoint(x, y)?.closest('[data-ga-action]') !== el) out.push(`${key} ${a.id}: örtülü ya da ekran dışı`); } }
      G.step(id);
    }
    if (G.status() !== 'won') out.push('oyun bitmedi'); return out;
  });
  expect(problems).toEqual([]); expect(outside).toEqual([]);
});

test('dokunarak uçar, yanlış inişin nedenini görür, yenileyince kaldığı yerden sürer', async ({ page }) => {
  await page.goto(`${URL}?q=light`); await ready(page);
  await page.locator('[data-ga-action="start"]').tap();
  const n = await page.evaluate(() => (window as any).__GA__.state().sites.indexOf('ova') + 1);
  await page.locator(`[data-ga-action="fly-${n}"]`).tap(); await page.locator('[data-ga-action="confirm-land"]').tap();
  await expect(page.locator('#card.bad')).toContainText('Burası uygun değil'); await page.waitForTimeout(500);
  await page.reload(); await ready(page); await expect(page.locator('#card.bad')).toBeVisible();
  await page.locator('[data-ga-action="next"]').tap(); await expect(page.locator('[data-ga-action="fly-1"]')).toBeVisible();
});
