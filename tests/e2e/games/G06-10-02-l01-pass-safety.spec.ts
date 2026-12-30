import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

const URL = '/games/grade-06/G06-10-02/game/index.html';
const HARNESS = '/games/grade-06/G06-10-02/qa/profile-host.html';
const evidence = (name: string) => resolve(process.cwd(), `games/grade-06/G06-10-02/qa/evidence/${name}`);

test('L01 pointer pass choice reflects visible defender positions and repairs an intercepted route', async ({ page }, testInfo) => {
  const viewport = testInfo.project.use.viewport as { width: number; height: number };
  const suffix = `${viewport.width}x${viewport.height}`;
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.locator('#start').tap();

  const boardEvidence = await page.evaluate(() => {
    const position = (element: Element) => {
      const match = element.getAttribute('transform')?.match(/translate\((-?[\d.]+)\s+(-?[\d.]+)\)/);
      return match ? { x: Number(match[1]), y: Number(match[2]) } : null;
    };
    const attackers = [...document.querySelectorAll('#players .player')].map((element) => ({
      id: element.getAttribute('data-player'),
      point: position(element),
    }));
    const defenders = [...document.querySelectorAll('#defenders .defender')].map((element) => ({
      id: element.getAttribute('data-player'),
      marks: element.getAttribute('data-marks'),
      point: position(element),
    }));
    const holder = attackers.find((player) => player.id === 'player-1')?.point;
    const unsafeReceiver = attackers.find((player) => player.id === 'player-3')?.point;
    const safeReceiver = attackers.find((player) => player.id === 'player-2')?.point;
    if (!holder || !unsafeReceiver || !safeReceiver || defenders.some((defender) => !defender.point)) return null;
    const blockers = (receiver: { x: number; y: number }) => (window as any).GAME_RULES
      .passBlockers(holder, receiver, defenders.map((defender) => ({ ...defender.point, id: defender.id })));
    return {
      attackerCount: attackers.length,
      defenderCount: defenders.length,
      markingCount: document.querySelectorAll('#marking-layer .marking-link').length,
      opponent3Marks: defenders.find((defender) => defender.id === 'opponent-3')?.marks,
      unsafeBlockers: blockers(unsafeReceiver).map((defender: { id: string }) => defender.id),
      safeBlockers: blockers(safeReceiver).map((defender: { id: string }) => defender.id),
    };
  });
  expect(boardEvidence).toMatchObject({
    attackerCount: 5,
    defenderCount: 5,
    markingCount: 5,
    opponent3Marks: 'player-3',
    unsafeBlockers: ['opponent-3'],
    safeBlockers: [],
  });

  await page.locator('[data-player="player-3"]').tap();
  await expect(page.locator('#feedback')).toContainText('Rakip 3');
  await expect(page.locator('#feedback')).toContainText('12 numarayı marke ediyor');
  await expect(page.locator('#players .route-blocked')).toHaveCount(0);
  await expect(page.locator('#route-layer .route-blocked')).toHaveCount(1);
  const rejected = await page.evaluate(() => (window as any).__GA__.snapshot());
  expect(rejected).toMatchObject({ stage: 'receiver', selectedPlayerId: null, taskAttempts: { hadError: true } });
  const focusedReceiver = page.locator('[data-player="player-3"]');
  await expect(focusedReceiver).toBeFocused();
  await expect(focusedReceiver).toHaveCSS('outline-style', 'none');
  await page.screenshot({ path: evidence(`bk-l01-pass-safety-blocked-after-${suffix}.png`), fullPage: true });

  await page.locator('[data-player="player-2"]').tap();
  await expect(page.locator('#feedback')).toContainText('hiçbir savunmacının erişim alanından geçmiyor');
  await expect(page.locator('#route-layer .route-pass')).toHaveCount(1);
  await expect(page.locator('#route-layer .route-blocked')).toHaveCount(0);
  const repaired = await page.evaluate(() => (window as any).__GA__.snapshot());
  expect(repaired).toMatchObject({ stage: 'space', selectedPlayerId: 'player-2', taskAttempts: { hadError: true } });
  await expect(page.locator('#progress-label')).toHaveText('1 / 5');
  const focusedOpenLane = page.locator('[data-zone="open"]');
  await expect(focusedOpenLane).toBeFocused();
  await expect(focusedOpenLane).toHaveCSS('outline-style', 'none');
  await page.screenshot({ path: evidence(`bk-l01-pass-safety-open-after-${suffix}.png`), fullPage: true });
});

test('L01 reports zero task credit after a blocked pass is repaired and explained', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');

  const game = page.frameLocator('#game');
  await game.locator('#start').tap();
  await game.locator('[data-player="player-3"]').tap();
  await expect(game.locator('#feedback')).toContainText('Rakip 3');
  await game.locator('[data-player="player-2"]').tap();
  await game.locator('[data-zone="open"]').tap();
  await game.locator('#next').tap();
  await expect(game.locator('#reason-check')).toBeVisible();
  await game.locator('[data-reason="safe"]').tap();
  await expect(game.locator('#instruction-title')).toHaveText('Koşu takıma nasıl yardım etti?');
  await game.locator('[data-reason="safe"]').tap();

  await expect.poll(() => page.evaluate(() => (window as any).__BK_HOST__.observed
    .filter((event: any) => event.type === 'level_completed' && event.payload.levelId === 'G06-10-02-L01').length)).toBe(1);
  const completed = await page.evaluate(() => (window as any).__BK_HOST__.observed
    .findLast((event: any) => event.type === 'level_completed' && event.payload.levelId === 'G06-10-02-L01').payload);
  expect(completed).toMatchObject({ phase: 'guided', tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0 });
});
