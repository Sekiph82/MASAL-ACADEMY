import { expect, test, type Page } from '@playwright/test';

const HARNESS = '/games/grade-06/G06-10-02/qa/profile-host.html';
const frame = (page: Page) => page.frameLocator('#game');

test('L10 review-required prototype teaches 5v5 help timing and transfers it to a handball diagram', async ({ page }) => {
  await page.goto(`${HARNESS}?l10=${Date.now()}`);
  await expect(page.locator('#state')).toContainText('SDK ready; 10 levels');
  await page.locator('#start-help').tap();
  const court = frame(page);
  await expect(court.locator('#task-title')).toHaveText('Yardım savunmasını okuyup zamanla');
  await expect(court.locator('[data-team="era"]')).toHaveCount(5);
  await expect(court.locator('[data-team="opponent"]')).toHaveCount(5);
  await expect(court.locator('#court-mode')).toContainText('BEŞE BEŞ');

  await court.locator('[data-help-action="cut"]').tap();
  await expect(court.locator('#feedback')).toContainText('Koşu çizgisi hâlâ savunmacının yakınından geçiyor');
  await court.locator('[data-help-action="advance"]').tap();
  expect(await court.locator('body').evaluate(() => (window as any).__GA__.snapshot().helpMoment)).toBe('window');
  await expect(court.locator('[data-help-shift="helper"]')).toHaveCount(1);
  await court.locator('[data-help-action="wait"]').tap();
  expect(await court.locator('body').evaluate(() => (window as any).__GA__.snapshot().helpMoment)).toBe('late');
  await expect(court.locator('[data-help-shift="recovery"]')).toHaveCount(1);
  await court.locator('[data-help-action="cut"]').tap();
  await expect(court.locator('#feedback')).toContainText('Geri dönen savunmacı koşu alanını kapattı');
  await court.locator('[data-help-action="retry"]').tap();
  await court.locator('[data-help-action="advance"]').tap();
  await court.locator('[data-help-action="cut"]').tap();
  await expect(court.locator('[data-help-action="apply-pass"]')).toBeVisible();
  await expect(court.locator('[data-player="player-4"]')).toHaveAttribute('transform', /translate\(620 350\)/);
  await court.locator('[data-help-action="apply-pass"]').tap();
  await expect(court.locator('#help-reason-entry')).toBeVisible();
  await court.locator('[data-help-evidence-player="opponent-4"]').tap();
  await expect(court.locator('[data-help-evidence-player="opponent-4"]')).toHaveClass(/help-evidence-selected/);
  await court.locator('[data-help-evidence-player="opponent-5"]').tap();
  await expect(court.locator('[data-help-evidence-player="opponent-5"]')).toHaveClass(/help-evidence-selected/);
  await court.locator('#help-reason-text').fill('Yardım topa geldi; geri savunma koşu alanına henüz dönmemişti.');
  await expect(court.locator('#help-submit-reason')).toBeEnabled();

  const evidencePath = test.info().outputPath('l10-guided-help-window.png');
  await court.locator('#court').screenshot({ path: evidencePath });
  await court.locator('#help-submit-reason').tap();
  await expect.poll(() => page.evaluate(() => (window as any).__BK_HOST__.observed
    .filter((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L10').length)).toBe(1);
  const guidedCompletion = await page.evaluate(() => (window as any).__BK_HOST__.observed
    .findLast((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L10').payload);
  expect(guidedCompletion).toMatchObject({ phase: 'guided', tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0 });
  const saved = await page.evaluate(() => (window as any).__BK_HOST__.readSaved());
  expect(JSON.stringify(saved)).not.toContain('Yardım topa geldi');

  await court.locator('#next').tap();
  await expect(court.locator('#next-level')).toHaveText('Yeni bağlam: hentbol diyagramı ↗');
  await court.locator('#next-level').tap();
  await expect(court.locator('#court')).toHaveClass(/handball-board/);
  await expect(court.locator('.handball-court-outline')).toHaveCount(1);
  expect(await court.locator('.court-lines').evaluateAll((lines) => lines.map((line) => getComputedStyle(line).display))).toEqual(['none', 'none', 'none']);
  await expect(court.locator('[data-team="era"]')).toHaveCount(3);
  await expect(court.locator('[data-team="opponent"]')).toHaveCount(2);
  expect(await court.locator('.name').evaluateAll((labels) => labels.map((label) => getComputedStyle(label).display))).toEqual(['none', 'none', 'none', 'none', 'none']);
  await court.locator('#court').screenshot({ path: test.info().outputPath('l10-handball-transfer.png') });
  await court.locator('[data-help-action="advance"]').tap();
  await court.locator('[data-help-action="cut"]').tap();
  await court.locator('[data-help-action="apply-pass"]').tap();
  await court.locator('[data-help-evidence-player="opponent-2"]').click();
  await court.locator('[data-help-evidence-player="opponent-1"]').click();
  await court.locator('#help-reason-text').fill('Savunmacı topa yardım etti; geri dönüş koşu çizgisini kapatmadan pas çıktı.');
  await court.locator('#help-submit-reason').tap();
  await expect.poll(() => page.evaluate(() => (window as any).__BK_HOST__.observed
    .filter((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L10').length)).toBe(2);
  const independentCompletion = await page.evaluate(() => (window as any).__BK_HOST__.observed
    .findLast((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L10').payload);
  expect(independentCompletion).toMatchObject({ phase: 'independent', tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0 });
});
