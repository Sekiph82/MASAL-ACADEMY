import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';

const HARNESS = '/games/grade-06/G06-10-02/qa/profile-host.html';
const frame = (page: Page) => page.frameLocator('#game');
const evidence = (name: string) => resolve(process.cwd(), `games/grade-06/G06-10-02/qa/evidence/${name}`);

test('L05 reads a close-out and applies both a safe pass and changed-window shot by touch', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-shot').tap();
  await expect(page.locator('#state')).toContainText('L05');
  const game = frame(page);
  await expect(game.locator('#task-title')).toHaveText('Şut penceresini oku');
  await expect(game.locator('[data-team="era"]')).toHaveCount(5);
  await expect(game.locator('[data-team="opponent"]')).toHaveCount(5);
  const markings = await game.locator('[data-team="opponent"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-marks')).sort());
  expect(markings).toEqual(['player-1', 'player-2', 'player-3', 'player-4', 'player-5']);
  await expect(game.locator('[data-player="opponent-4"]')).toHaveAttribute('transform', 'translate(650 200)');
  await expect(game.locator('[data-shot-line]')).toHaveCount(2);
  await game.locator('#court').screenshot({ path: evidence('bk-l05-closeout-before-1400x876.png') });

  await game.locator('[data-shot-window="low"]').tap();
  await expect(game.locator('#feedback')).toContainText('bu pencereyi kapatıyor');
  expect(await game.locator('body').evaluate(() => (window as any).__GA__.snapshot().stage)).toBe('shot-choice');
  await game.locator('[data-player="player-5"]').tap();
  await expect(game.locator('#feedback')).toContainText('Pas hattı açık');
  await expect(game.locator('#progress-label')).toHaveText('1 / 3');
  const passPlan = await game.locator('body').evaluate(() => (window as any).__GA__.snapshot());
  expect(passPlan).toMatchObject({ shotStrategy: 'pass', selectedPlayerId: 'player-5', stage: 'shot-apply' });
  await expect(game.locator('#route-layer .route-pass')).toHaveCount(1);
  await game.locator('#next').tap();
  await expect.poll(() => game.locator('body').evaluate(() => (window as any).__GA__.snapshot().stage)).toBe('reason');
  await expect.poll(() => game.locator('.ball-dot').getAttribute('cy')).toBe('374');
  expect(await game.locator('body').evaluate(() => (window as any).__GA__.snapshot().players.find((player: any) => player.role === 'holder').id)).toBe('player-5');
  await game.locator('#court').screenshot({ path: evidence('bk-l05-safe-pass-after-1400x876.png') });
  await game.locator('[data-reason="shortcut"]').tap();
  await expect(game.locator('#feedback')).toContainText('close-out’tan kaçınmasıdır');
  await game.locator('[data-reason="safe"]').tap();
  await game.locator('#next').tap();
  await expect(game.locator('#complete-title')).toHaveText('Şut penceresini okudun.');
  const guidedCompletion = await page.evaluate(() => (window as any).__BK_HOST__.observed
    .findLast((event: any) => event.type === 'level_completed' && event.payload.levelId === 'G06-10-02-L05').payload);
  expect(guidedCompletion).toMatchObject({ phase: 'guided', tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0 });

  await game.locator('#next-level').tap();
  await expect(game.locator('#court-mode')).toContainText('YENİ CLOSE-OUT');
  await expect(game.locator('[data-team="era"]')).toHaveCount(5);
  await expect(game.locator('[data-team="opponent"]')).toHaveCount(5);
  await expect(game.locator('[data-player="opponent-4"]')).toHaveAttribute('transform', 'translate(650 80)');
  await expect(game.locator('[data-shot-line="high"]')).toHaveAttribute('d', /M 550 160.*650 80.*790 280/);
  await game.locator('[data-shot-window="low"]').tap();
  await expect(game.locator('#feedback')).toContainText('close-out’tan uzak');
  await game.locator('#court').screenshot({ path: evidence('bk-l05-open-shot-apply-1400x876.png') });
  await game.locator('#next').tap();
  await expect.poll(() => game.locator('body').evaluate(() => (window as any).__GA__.snapshot().stage)).toBe('reason');
  await expect(game.locator('.shot-result')).toHaveCount(1);
  await expect.poll(() => game.locator('.ball-dot').getAttribute('cx')).toBe('790');
  await expect.poll(() => game.locator('.ball-dot').getAttribute('cy')).toBe('280');
  await game.locator('#court').screenshot({ path: evidence('bk-l05-open-shot-after-1400x876.png') });
  await game.locator('[data-reason="safe"]').tap();
  const completed = await game.locator('body').evaluate(() => (window as any).__GA__.snapshot());
  expect(completed).toMatchObject({ levelId: 'G06-10-02-L05', phase: 'independent', stage: 'complete', shotStrategy: 'shot', taskAttempts: { hadError: false } });
});
