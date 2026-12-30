import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';

const HARNESS = '/games/grade-06/G06-10-02/qa/profile-host.html';
const frame = (page: Page) => page.frameLocator('#game');

test('L02 review-required dribble prototype uses touch steps and defender evidence', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-level').tap();
  await expect(page.locator('#state')).toContainText('L02/dribble');
  const game = frame(page);
  await expect(game.locator('#task-title')).toHaveText('Baskıyı okuyup topu sür');
  await expect(game.locator('#example')).toBeVisible();
  await expect(game.locator('.pressure-ring')).toHaveCount(5);
  await expect(game.locator('.dribble-cell.reachable')).toHaveCount(3);
  const distantPressureCell = game.locator('[data-cell="north-pressure"]');
  await expect(distantPressureCell).toHaveAttribute('data-ga-diagnostic', 'cell-north-pressure');
  await expect(distantPressureCell).toHaveAttribute('aria-label', 'Baskı hücresi, rakip forma 5 yakınında');
  await expect(distantPressureCell.locator('.dribble-cell-node')).toHaveAttribute('visibility', 'hidden');
  await expect(distantPressureCell.locator('.dribble-hit')).toHaveCSS('stroke-width', '0px');
  await expect(distantPressureCell.locator('.dribble-hit')).toHaveAttribute('r', '52');
  const safeReachableCell = game.locator('[data-cell="mid-left"]');
  await expect(safeReachableCell.locator('.dribble-hit')).toHaveAttribute('r', '52');
  await expect(safeReachableCell.locator('.dribble-hit')).toHaveCSS('fill', 'rgba(0, 0, 0, 0)');
  await expect(safeReachableCell.locator('.dribble-highlight')).toHaveAttribute('r', '32');
  await expect(safeReachableCell.locator('.dribble-highlight')).toHaveCSS('fill', 'rgba(202, 255, 121, 0.16)');
  const nodeOccludesAthleteLabel = await game.locator('#court').evaluate(() => {
    const labels = [...document.querySelectorAll('.player .name, .defender .name, .athlete-number')];
    return [...document.querySelectorAll('.dribble-cell-node')].some((nodeElement) => {
      if (getComputedStyle(nodeElement).visibility === 'hidden') return false;
      const node = nodeElement.getBoundingClientRect();
      return labels.some((labelElement) => {
        const label = labelElement.getBoundingClientRect();
        return node.left < label.right && node.right > label.left && node.top < label.bottom && node.bottom > label.top;
      });
    });
  });
  expect(nodeOccludesAthleteLabel, 'visible non-adjacent route markers should not cover 5v5 athlete text').toBe(false);
  const northMidCell = game.locator('[data-cell="north-mid"]');
  await expect(northMidCell.locator('.dribble-cell-node')).toHaveAttribute('visibility', 'hidden');
  await expect(northMidCell.locator('.dribble-hit')).toHaveAttribute('r', '52');
  // Recreate only the former decorative-node visibility for a matched before/after visual pair.
  const labelEvidence = (name: string) => resolve(process.cwd(), `games/grade-06/G06-10-02/qa/evidence/${name}`);
  await northMidCell.locator('.dribble-cell-node').evaluate((node) => node.removeAttribute('visibility'));
  await game.locator('#court').screenshot({ path: labelEvidence('bk-l02-label-occlusion-before-1400x876.png') });
  await northMidCell.locator('.dribble-cell-node').evaluate((node) => node.setAttribute('visibility', 'hidden'));
  await game.locator('#court').screenshot({ path: labelEvidence('bk-l02-label-occlusion-after-1400x876.png') });
  await game.locator('#court').screenshot({ path: resolve(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l02-dribble-before-1400x876.png') });
  await distantPressureCell.focus();
  await expect(distantPressureCell).toHaveCSS('outline-style', 'none');
  await expect(distantPressureCell.locator('.dribble-hit')).toHaveCSS('stroke-width', '0px');
  await expect(distantPressureCell.locator('.dribble-highlight')).toHaveCSS('stroke-width', '6px');

  await game.locator('[data-cell="north-pressure"]').tap();
  await expect(game.locator('#feedback')).toContainText('rakip forma 5 baskı alanında');
  await game.locator('[data-cell="target"]').tap();
  await expect(game.locator('#feedback')).toContainText('bir hamlede fazla uzakta');
  const beforeLegalStep = await game.locator('body').evaluate(() => (window as any).__GA__.snapshot());
  expect(beforeLegalStep.dribbleMoves).toBe(0);
  expect(beforeLegalStep.players.find((player: any) => player.role === 'holder')).toMatchObject({ x: 130, y: 280 });

  await game.locator('[data-cell="mid-left"]').tap();
  await expect(game.locator('#progress-label')).toContainText('1 / 7');
  const afterLegalStep = await game.locator('body').evaluate(() => (window as any).__GA__.snapshot());
  expect(afterLegalStep.dribbleMoves).toBe(1);
  expect(afterLegalStep.dribbleTrace).toHaveLength(2);
  expect(afterLegalStep.players.find((player: any) => player.role === 'holder')).toMatchObject({ x: 230, y: 300 });
  await game.locator('#court').screenshot({ path: resolve(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l02-dribble-step-1400x876.png') });

  await game.locator('[data-cell="mid-left"]').tap();
  await expect(game.locator('#feedback')).toContainText('aynı yere dokunmak yeni adım sayılmaz');
  for (const id of ['middle-a', 'middle-b', 'middle-c', 'middle-d', 'east-center', 'target']) {
    await game.locator(`[data-cell="${id}"]`).tap();
  }
  const completed = await game.locator('body').evaluate(() => (window as any).__GA__.snapshot());
  expect(completed.levelId).toBe('G06-10-02-L02');
  expect(completed.stage).toBe('complete');
  expect(completed.dribbleMoves).toBe(7);
  expect(completed.taskAttempts.hadError).toBe(true);
  const completion = await page.evaluate(() => (window as any).__BK_HOST__.observed
    .findLast((event: any) => event.type === 'level_completed' && event.payload.levelId === 'G06-10-02-L02').payload);
  expect(completion).toMatchObject({ phase: 'guided', tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0 });
  await game.locator('#court').screenshot({ path: resolve(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l02-dribble-complete-1400x876.png') });
});
