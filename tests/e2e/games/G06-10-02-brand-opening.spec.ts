import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { URL as NodeURL } from 'node:url';

const URL = '/games/grade-06/G06-10-02/game/index.html';
const evidence = (name: string) => resolve(process.cwd(), `games/grade-06/G06-10-02/qa/evidence/${name}`);

test('ERA Academy brand asset is visible through boot and the first training screen', async ({ page }, testInfo) => {
  const viewport = testInfo.project.use.viewport as { width: number; height: number };
  const suffix = `${viewport.width}x${viewport.height}`;
  const offOriginRequests: string[] = [];
  page.on('request', (request) => {
    const requestUrl = new NodeURL(request.url());
    if (['http:', 'https:'].includes(requestUrl.protocol) && requestUrl.origin !== 'http://127.0.0.1:5180') {
      offOriginRequests.push(request.url());
    }
  });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  const boot = page.locator('#brand-loading');
  const bootLogo = page.locator('#brand-logo');
  await expect(boot).toBeVisible();
  await expect(bootLogo).toBeVisible();
  const bootImage = await bootLogo.evaluate((image: HTMLImageElement) => ({ src: new URL(image.src).pathname, complete: image.complete, width: image.naturalWidth }));
  expect(bootImage).toEqual({ src: '/games/grade-06/G06-10-02/game/assets/era/logo-era.webp', complete: true, width: 256 });
  await page.screenshot({ path: evidence(`bk-brand-boot-${suffix}.png`), fullPage: true });

  await expect(page.locator('#opening')).toBeVisible();
  const openingLogo = page.locator('.opening-brand-logo');
  await expect(openingLogo).toBeVisible();
  await expect(openingLogo).toHaveJSProperty('naturalWidth', 256);
  await page.screenshot({ path: evidence(`bk-brand-opening-${suffix}.png`), fullPage: true });

  await page.locator('#start').tap();
  await expect(page.locator('#training')).toBeVisible();
  await page.screenshot({ path: evidence(`bk-brand-first-level-${suffix}.png`), fullPage: true });
  const trainingLogo = page.locator('#training .topbar img[src*="logo-era.webp"]');
  await expect(trainingLogo).toHaveCount(1);
  await expect(trainingLogo).toHaveJSProperty('naturalWidth', 256);
  expect(offOriginRequests).toEqual([]);
});
