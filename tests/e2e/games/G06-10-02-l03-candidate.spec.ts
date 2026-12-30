import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';

const HARNESS = '/games/grade-06/G06-10-02/qa/profile-host.html';
const frame = (page: Page) => page.frameLocator('#game');
const evidence = (name: string) => resolve(process.cwd(), `games/grade-06/G06-10-02/qa/evidence/${name}`);

test('L03 changed-defense candidate is playable by landscape touch on the 5v5 board', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-transfer').tap();
  await expect(page.locator('#state')).toContainText('L03');
  const game = frame(page);
  await expect(game.locator('#task-title')).toHaveText('Yeni savunmaya göre yol kur');
  await expect(game.locator('#example')).toBeHidden();
  await expect(game.locator('[data-team="era"]')).toHaveCount(5);
  await expect(game.locator('[data-team="opponent"]')).toHaveCount(5);
  await expect(game.locator('[data-player="opponent-3"]')).toHaveAttribute('transform', 'translate(350 300)');
  await expect(game.locator('.pressure-ring')).toHaveCount(5);
  const roster = await game.locator('[data-team="era"], [data-team="opponent"]').evaluateAll((nodes) => nodes.map((node) => ({ team: node.getAttribute('data-team'), label: node.getAttribute('aria-label') })));
  expect(roster.every((player) => player.label?.includes('forma'))).toBe(true);
  const overlappingPressureNames = await game.locator('#court').evaluate((court) => {
    const pressureLabels = [...court.querySelectorAll('.dribble-cell.pressure text')];
    const athleteNames = [...court.querySelectorAll('.player .name, .defender .name, .athlete-number')];
    return pressureLabels.flatMap((label) => {
      const a = label.getBoundingClientRect();
      return athleteNames.filter((name) => {
        const b = name.getBoundingClientRect();
        return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      }).map((name) => `${label.textContent}/${name.textContent}`);
    });
  });
  expect(overlappingPressureNames).toEqual([]);
  await game.locator('#court').screenshot({ path: evidence('bk-l03-route-before-1400x876.png') });

  await game.locator('[data-cell="middle-a"]').tap();
  await expect(game.locator('#feedback')).toContainText('forma 7');
  expect(await game.locator('body').evaluate(() => (window as any).__GA__.snapshot().dribbleMoves)).toBe(0);
  for (const [index, id] of ['mid-left', 'mid-pressure-low', 'south-c', 'south-d', 'south-e', 'south-f', 'east-low', 'target'].entries()) {
    await game.locator(`[data-cell="${id}"]`).tap();
    await expect(game.locator('#progress-label')).toHaveText(`${index + 1} / 8`);
    if (index === 2) {
      const holder = await game.locator('body').evaluate(() => (window as any).__GA__.snapshot().players.find((player: any) => player.role === 'holder'));
      expect(holder).toMatchObject({ x: 430, y: 480 });
      await game.locator('#court').screenshot({ path: evidence('bk-l03-route-step-1400x876.png') });
    }
  }
  await expect(game.locator('#reason-check')).toBeVisible();
  await expect(game.locator('#instruction-title')).toHaveText('Kararının nedenini açıkla');
  await game.locator('[data-reason="safe"]').tap();
  const complete = await game.locator('body').evaluate(() => (window as any).__GA__.snapshot());
  expect(complete.levelId).toBe('G06-10-02-L03');
  expect(complete.stage).toBe('complete');
  expect(complete.dribbleMoves).toBe(8);
  expect(complete.taskAttempts.hadError).toBe(true);
  await game.locator('#court').screenshot({ path: evidence('bk-l03-route-complete-1400x876.png') });
});

test('L03 does not award independent credit after a repaired pressure error', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-transfer').tap();

  const game = frame(page);
  await expect(game.locator('#task-title')).toHaveText('Yeni savunmaya göre yol kur');
  await game.locator('[data-cell="middle-a"]').tap();
  await expect(game.locator('#feedback')).toContainText('forma 7');
  const error = await game.locator('body').evaluate(() => (window as any).__GA__.snapshot());
  expect(error.taskAttempts.hadError).toBe(true);
  expect(error.taskAttempts.correct).toBe(0);

  for (const id of ['mid-left', 'mid-pressure-low', 'south-c', 'south-d', 'south-e', 'south-f', 'east-low', 'target']) {
    await game.locator(`[data-cell="${id}"]`).tap();
  }
  await expect(game.locator('#reason-check')).toBeVisible();
  await game.locator('[data-reason="safe"]').tap();
  await expect.poll(() => page.evaluate(() => (window as any).__BK_HOST__.observed
    .filter((event: any) => event.type === 'level_completed' && event.payload.levelId === 'G06-10-02-L03').length)).toBe(1);

  const completed = await page.evaluate(() => (window as any).__BK_HOST__.observed
    .findLast((event: any) => event.type === 'level_completed' && event.payload.levelId === 'G06-10-02-L03').payload);
  expect(completed).toMatchObject({ tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0 });
});
