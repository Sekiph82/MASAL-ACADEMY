import { expect, test } from '@playwright/test';

test('kabuk açılır, 10 ders listelenir, dokunma hedefleri ≥48 CSS px', async ({ page }) => {
  await page.goto('/?kabuk');
  await expect(page.getByRole('heading', { name: 'ERA Academy' })).toBeVisible();
  const subjects = page.getByRole('list', { name: 'Dersler' }).getByRole('button');
  await expect(subjects).toHaveCount(10);
  for (const b of await page.getByRole('button').all()) {
    const box = await b.boundingBox();
    expect(box && box.height >= 48 && box.width >= 48, `dokunma hedefi küçük: ${await b.textContent()}`).toBeTruthy();
  }
  // Yatay taşma yok.
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('ders seçimi dokunmayla çalışır ve geri dönülür', async ({ page }) => {
  await page.goto('/?kabuk');
  await page.getByRole('button', { name: /Matematik/ }).tap();
  await expect(page.getByRole('heading', { name: 'Matematik' })).toBeVisible();
  await page.getByRole('button', { name: '← Dersler' }).tap();
  await expect(page.getByRole('list', { name: 'Dersler' })).toBeVisible();
});

test('ses düğmesi durum bildirir', async ({ page }) => {
  await page.goto('/?kabuk');
  const b = page.getByRole('button', { name: /Ses/ });
  await expect(b).toHaveAttribute('aria-pressed', 'false');
  await b.tap();
  await expect(b).toHaveAttribute('aria-pressed', 'true');
});

test('service worker kaydolur ve ikinci açılış çevrimdışı çalışır', async ({ page, context }) => {
  await page.goto('/?kabuk');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('list', { name: 'Dersler' }).getByRole('button')).toHaveCount(10);
  await context.setOffline(false);
});
