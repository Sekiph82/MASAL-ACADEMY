import { expect, test } from '@playwright/test';

const GAME = '/games/grade-06/G06-10-02/game/index.html';

test('visible in-game controls meet the 48 CSS px tablet touch minimum', async ({ page }) => {
  await page.goto(GAME);
  await page.locator('#start').tap();

  for (const selector of ['#home', '#mute', '#example']) {
    const target = page.locator(selector);
    await expect(target).toBeVisible();
    const box = await target.boundingBox();
    expect(box, `${selector} must have a measurable touch target`).not.toBeNull();
    expect(box!.width, `${selector} width`).toBeGreaterThanOrEqual(48);
    expect(box!.height, `${selector} height`).toBeGreaterThanOrEqual(48);
  }
});
