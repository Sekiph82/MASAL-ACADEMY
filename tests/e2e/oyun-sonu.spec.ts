import { expect, test, type Page } from '@playwright/test';

// Oyun sonu ve yarıda bırakma → o oyunun değerlendirme sayfası (Bugün + Genel). Akış cihaz boyutundan bağımsız;
// süre için yalnız SM-X810 yatay profilinde koşar.
test.beforeEach(({}, info) => test.skip(info.project.name !== 'sm-x810-landscape', 'akış testi tek profilde yeterli'));

async function gameFrame(page: Page, id: string) {
  await expect(page.locator('iframe.game-frame')).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => page.frames().some((x) => x.url().includes(`/games/${id}/game/`)), { timeout: 15_000 }).toBe(true);
  const f = page.frames().find((x) => x.url().includes(`/games/${id}/game/`))!;
  await f.waitForFunction(() => 'GAME_RULES' in window && (window as unknown as { __GA__?: unknown }).__GA__, null, { timeout: 15_000 });
  return f;
}

test('Pizza bitince donmaz; değerlendirmeye geçer, Geri tuşu oyuna döndürmez', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('/giris/matematik.html');
  await page.goto('/?oyun=G06-01-07');
  const f = await gameFrame(page, 'G06-01-07');
  // Doğru çözüm yolu: son seviyeye kadar hızlı; kabuğun yerel kayıt kuyruğu boşalınca son seviye gerçek oyuna yakın
  // tempoda oynanır (emülasyonda IndexedDB yavaştır; ani yığın gerçek bir öğrencide oluşmaz).
  type W = { __GA__: { state(): { li: number }; step(a: string): boolean; status(): string }; GAME_RULES: { solve(s: unknown): string[] } };
  const play = (opts: { untilLi: number; per: number; waitMs: number }) =>
    f.evaluate(async ({ untilLi, per, waitMs }) => {
      const w = window as unknown as W;
      for (let r = 0; r < 2000 && w.__GA__.status() !== 'won' && w.__GA__.state().li < untilLi; r++) {
        for (const a of w.GAME_RULES.solve(w.__GA__.state()).slice(0, per)) w.__GA__.step(a);
        await new Promise((res) => setTimeout(res, waitMs));
      }
      return w.__GA__.status();
    }, opts);
  await play({ untilLi: 15, per: 12, waitMs: 100 });
  const count = () =>
    page.evaluate(() => new Promise<number>((res) => {
      const q = indexedDB.open('masal-academy');
      q.onsuccess = () => { const tx = q.result.transaction('attempts'); const c = tx.objectStore('attempts').count(); c.onsuccess = () => { q.result.close(); res(c.result); }; };
    }));
  let last = -1;
  await expect.poll(async () => { const c = await count(); const same = c === last; last = c; return same; }, { timeout: 90_000, intervals: [2000] }).toBe(true);
  const status = await play({ untilLi: 99, per: 1, waitMs: 400 });
  expect(status).toBe('won');
  // Oyun sonu ekranı çalışır (önceden görünüm hata verip donuyordu) ve İngilizce çekirdek paneli görünmez.
  await expect(page.frameLocator('iframe.game-frame').locator('#feedback')).toContainText('Tüm siparişleri tamamladın');
  await expect(page.frameLocator('iframe.game-frame').getByText('Last five games')).toBeHidden();
  await page.waitForURL(/giris\/degerlendirme\.html\?oyun=G06-01-07&bitti=1/, { timeout: 30_000 });
  await expect(page.getByRole('heading', { name: /Bugün/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('heading', { name: /Genel/ })).toBeVisible();
  await expect(page.getByText(/16 \/ 16 seviye tamamlandı/)).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/giris\/matematik\.html/);
});

test('Kuvvet Arenası yarıda bırakılınca (Geri) kaydedilir ve değerlendirmeye geçilir', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/giris/ana.html');
  await page.goto('/?oyun=G06-02-04');
  const f = await gameFrame(page, 'G06-02-04');
  const served = await f.evaluate(() => {
    const w = window as unknown as { __GA__: { state(): { served: number }; step(a: string): boolean }; GAME_RULES: { solve(s: unknown): string[] } };
    for (const a of w.GAME_RULES.solve(w.__GA__.state()).slice(0, 40)) w.__GA__.step(a);
    return w.__GA__.state().served;
  });
  expect(served).toBeGreaterThan(0);
  await page.getByRole('button', { name: /Geri/ }).click();
  await page.waitForURL(/giris\/degerlendirme\.html\?oyun=G06-02-04/, { timeout: 15_000 });
  await expect(page.getByRole('heading', { name: /Bugün/ })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/Biten görev/)).toBeVisible();
  await expect(page.getByText(/Devam ediyor/)).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/giris\/ana\.html/);
});
