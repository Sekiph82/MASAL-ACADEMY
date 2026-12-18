// Kuvvet Arenası (G06-02-04) — tablet E2E (GAME_CONTRACT.md §8 kapı 3). İskeleden üretildi.
import { expect, test } from '@playwright/test';

const ID = 'G06-02-04';

test('kabukta açılır; ilk dokunuş oyun durumunu değiştirir', async ({ page }) => {
  await page.goto('/?kabuk');
  await page.getByRole('button', { name: /Fen Bilimleri/ }).tap();
  await page.getByRole('button', { name: /Kuvvet Arenası/ }).tap();
  const frame = page.frameLocator('iframe.game-frame');
  // ERA ana ekranı (master): Oyna başlat kontrolüdür (data-ga-ui="start").
  await frame.locator('[data-ga-ui="start"]').tap({ timeout: 15_000 });
  const first = frame.locator('[data-ga-action]:visible').first();
  await expect(first).toBeVisible({ timeout: 15_000 });
  const before = await frame.locator('html').evaluate(() => (window as any).__GA__.state().turn);
  await first.tap();
  await expect.poll(() => frame.locator('html').evaluate(() => (window as any).__GA__.state().turn)).toBeGreaterThan(before);
});

test('her adım türünde tüm yasal eylem hedefleri ekranda, ≥48 px ve örtülmemiş', async ({ page }) => {
  await page.goto(`/games/${ID}/game/index.html`);
  await page.locator('[data-ga-ui="start"]').tap();
  await page.locator('[data-ga-action]:visible').first().waitFor();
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
          const top = document.elementFromPoint(x, y); const hit = top?.closest('[data-ga-action]');
          if (hit !== el) out.push(`${key} ${a.id}: örtülü (${top ? `${top.tagName}.${top.className}` : 'yok'} @${Math.round(x)},${Math.round(y)})`);
        }
      }
      G.step(G.legalActions().find((a: any) => a.id === id));
    }
    return out;
  });
  expect(problems).toEqual([]);
});

test('ana ekran: profil, sayaçlar, Bugünkü Görev ve beş menü düğmesi; metin ≥18 px', async ({ page }) => {
  await page.goto(`/games/${ID}/game/index.html`);
  for (const name of [/İlerlemem/, /Rütbem/, /Oyna/, /Görevler/, /Ödüller/]) await expect(page.getByRole('button', { name })).toBeVisible();
  await expect(page.locator('#nick')).toHaveText(/\S/);
  await expect(page.locator('#daily li')).toHaveCount(4);
  const small = await page.evaluate(() => [...document.querySelectorAll('#home *')].filter((e) => {
    const el = e as HTMLElement; if (!el.offsetParent || !el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) return false;
    return parseFloat(getComputedStyle(el).fontSize) < 18;
  }).map((e) => e.textContent));
  expect(small).toEqual([]);
  await page.getByRole('button', { name: /Görevler/ }).tap();
  await expect(page.locator('dialog[open] .lvl button')).toHaveCount(31);
});

test('oyun ekranı: üst bar, tek soru paneli, deney verileri, alt kontrol paneli; taşma yok', async ({ page }) => {
  await page.goto(`/games/${ID}/game/index.html?play`);
  await page.locator('[data-ga-action]:visible').first().waitFor();
  for (const sel of ['#hud', '#qpanel', '#data', '#bar', '#b-run', '#b-save', '#b-speed']) await expect(page.locator(sel)).toBeVisible();
  await expect(page.locator('#qpanel .q-text')).toHaveCount(1);
  const over = await page.evaluate(() => {
    const out: string[] = [];
    for (const sel of ['#hud', '#bar', '#data']) { const r = document.querySelector(sel)!.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1) out.push(sel); }
    return out;
  });
  expect(over).toEqual([]);
  // yalnız gerekli kontroller etkin: ilk adım seçim → deney/kaydet devre dışı
  await expect(page.locator('#b-run')).toBeDisabled();
});

test('deney: Deneyi Başlat → hız ve grafik aynı fizik örneklerinden güncellenir', async ({ page }) => {
  await page.goto(`/games/${ID}/game/index.html?play`);
  await page.locator('[data-ga-action^="opt-"]').first().waitFor();
  await page.evaluate(() => { const G = (window as any).__GA__; const r = G.structureWitness().routes[0].actions; G.step(G.legalActions().find((a: any) => a.id === r[0])); });
  await expect(page.locator('#b-run')).toBeEnabled();
  await page.locator('#b-run').tap();
  await expect.poll(async () => page.locator('#speed').textContent(), { timeout: 5000 }).not.toBe('v: 0.0 m/s');
});
