import { expect, test } from '@playwright/test';

const GAME = '/games/grade-06/G06-10-02/game/index.html';

test('L01 keyboard can select, apply and explain the 5v5 pass plan', async ({ page }) => {
  await page.goto(GAME);
  const start = page.locator('#start');
  await expect(start).toBeVisible();
  await start.focus();
  await start.press('Enter');
  await expect(page.locator('#training')).toBeVisible();

  const safeReceiver = page.locator('[data-player="player-2"]');
  await safeReceiver.focus();
  await safeReceiver.press('Enter');
  const openLane = page.locator('[data-zone="open"]');
  await expect(openLane).toBeFocused();
  await page.keyboard.press('Space');

  const apply = page.locator('#next');
  await expect(apply).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#reason-check')).toBeVisible();

  const rationale = page.locator('[data-reason="safe"]');
  await rationale.focus();
  await rationale.press('Enter');
  await expect(page.locator('#instruction-title')).toHaveText('Koşu takıma nasıl yardım etti?');
  await rationale.press('Space');
  await expect(page.locator('#complete-title')).toHaveText('Takım alan kazandı.');
  await expect(page.locator('#feedback')).toContainText('açık pas çizgisi');
});
