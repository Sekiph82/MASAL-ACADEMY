import { expect, test, type Page } from '@playwright/test';

const HARNESS = '/games/grade-06/G06-10-02/qa/profile-host.html';
const frame = (page: Page) => page.frameLocator('#game');

test('L02 keyboard dribble keeps focus at the ball after each accepted step', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-level').click();
  const game = frame(page);
  await expect(page.locator('#state')).toContainText('L02/dribble');

  const firstStep = game.locator('[data-cell="mid-left"]');
  await firstStep.focus();
  await firstStep.press('Enter');
  await expect(game.locator('#progress-label')).toContainText('1 / 7');
  await expect(firstStep).toBeFocused();

  await page.keyboard.press('Tab');
  const nextStep = game.locator('[data-cell="middle-a"]');
  await expect(nextStep).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(game.locator('#progress-label')).toContainText('2 / 7');
  await expect(nextStep).toBeFocused();
});
