import { expect, test, type Page } from '@playwright/test';

const HARNESS = '/games/grade-06/G06-10-02/qa/profile-host.html';
const frame = (page: Page) => page.frameLocator('#game');

test('L04 screen placement moves keyboard focus to the cut-route choice', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-screen').click();

  const screen = frame(page).locator('[data-screen="screen-window"]');
  await screen.focus();
  await screen.press('Enter');
  await expect.poll(() => frame(page).locator('body').evaluate(() => (window as any).__GA__.snapshot().stage)).toBe('cut-route');

  await expect(frame(page).locator('[data-screen-cut="true"]')).toBeFocused();
});
