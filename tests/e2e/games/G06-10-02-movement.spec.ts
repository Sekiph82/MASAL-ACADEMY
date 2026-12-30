import { expect, test } from '@playwright/test';
import { join } from 'node:path';

const HOST = '/games/grade-06/G06-10-02/qa/profile-host.html';

async function startMovement(page: import('@playwright/test').Page) {
  await page.goto(HOST);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-movement').tap();
  const game = page.frameLocator('#game');
  await expect(game.locator('[data-player="player-4"]')).toBeVisible();
  await expect(game.locator('[data-team="era"]')).toHaveCount(5);
  await expect(game.locator('[data-team="opponent"]')).toHaveCount(5);
  return game;
}

test('L09 compares neutral lane evidence before dragging a teammate', async ({ page }, testInfo) => {
  const game = await startMovement(page);
  const board = game.locator('#court');
  const before = await board.screenshot();
  if (testInfo.project.name === 'sm-x810-landscape') {
    await board.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l09-before.png') });
    await testInfo.attach('before movement, tablet viewport', { body: before, contentType: 'image/png' });
  }
  const mover = game.locator('[data-player="player-4"]');
  const target = game.locator('[data-move-target="open-lane"]');
  const covered = game.locator('[data-move-target="covered-lane"]');
  await expect(target).toHaveAttribute('aria-label', 'Konum adayı A. 6 numarayı bu noktaya taşı.');
  await expect(covered).toHaveAttribute('aria-label', 'Konum adayı B. 6 numarayı bu noktaya taşı.');
  await expect(target).toHaveClass(/lane-target neutral/);
  await expect(covered).toHaveClass(/lane-target neutral/);
  await expect(game.locator('[data-lane-pressure]')).toHaveCount(5);
  await expect(game.locator('[data-lane-preview]')).toHaveCount(2);
  const initialPreviewStrokes = await game.locator('[data-lane-preview]').evaluateAll((lines) => lines.map((line) => getComputedStyle(line).stroke));
  expect(initialPreviewStrokes[0]).toBe(initialPreviewStrokes[1]);
  const sourceBox = await mover.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) throw new Error('L09 drag anchors are not rendered');
  await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(game.locator('#feedback')).toContainText('yerleşti');
  await expect(game.locator('[data-lane-preview]')).toHaveCount(2);
  await expect(game.locator('.movement-label.candidate')).toHaveText(['A', 'B']);
  await expect(game.locator('[data-lane-pressure]')).toHaveCount(5);
  await expect(game.locator('.movement-label.open, .movement-label.blocked')).toHaveCount(0);
  await expect(game.locator('[data-player="player-4"]')).toHaveAttribute('transform', /translate\(220 150\)/);
  const spriteCourtBounds = await game.locator('#court').evaluate((court) => {
    const player = court.querySelector('[data-player="player-4"] .athlete-figure');
    if (!player) throw new Error('L09 moved player sprite was not rendered');
    const playerRect = player.getBoundingClientRect();
    const courtRect = court.getBoundingClientRect();
    const scale = courtRect.width / 900;
    return {
      top: playerRect.top,
      bottom: playerRect.bottom,
      courtTop: courtRect.top + 80 * scale,
      courtBottom: courtRect.top + 520 * scale,
    };
  });
  expect(spriteCourtBounds.top).toBeGreaterThan(spriteCourtBounds.courtTop);
  expect(spriteCourtBounds.bottom).toBeLessThan(spriteCourtBounds.courtBottom);
  const laneLabelOverlap = await game.locator('#court').evaluate((court) => {
    const label = [...court.querySelectorAll('.movement-label.candidate')].find((node) => node.textContent === 'A');
    const name = court.querySelector('[data-player="player-4"] .name');
    if (!label || !name) throw new Error('L09 candidate label or moved player name was not rendered');
    const a = label.getBoundingClientRect();
    const b = name.getBoundingClientRect();
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  });
  expect(laneLabelOverlap).toBe(false);
  const after = await board.screenshot();
  if (testInfo.project.name === 'sm-x810-landscape') {
    await board.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l09-after.png') });
    await testInfo.attach('after movement, tablet viewport', { body: after, contentType: 'image/png' });
  }
  await game.locator('[data-player="player-3"]').tap();
  await expect(game.locator('#feedback')).toContainText('Rakip 7');
  await game.locator('[data-player="player-4"]').tap();
  await game.locator('#next').tap();
  await expect(game.locator('#feedback')).toContainText('pası aldı');
  await expect(game.locator('#ball-label')).toContainText('Hareketle hat açıldı');
  await expect(game.locator('[data-player="player-4"] .held-ball')).toHaveCount(1);
  await expect(game.locator('#reason-check')).toBeVisible();
  await game.locator('[data-reason="shortcut"]').tap();
  await expect(game.locator('#feedback')).toContainText('En yakın oyuncuyu seçmek yeterli değil');
  await expect(game.locator('#complete')).toBeHidden();
  await game.locator('[data-reason="safe"]').tap();
  await expect(game.locator('#instruction-title')).toContainText('Hareket yeni bir pas seçeneği açtı');
  await game.locator('#next').tap();
  await expect(game.locator('#complete')).toBeVisible();
  await expect(game.locator('#complete-title')).toContainText('Hareketle yeni pas hattı açtın');
});

test('L09 touch placement rejects a covered lane then accepts the open lane', async ({ page }) => {
  const game = await startMovement(page);
  await game.locator('[data-player="player-4"]').tap();
  await expect(game.locator('[data-move-target="open-lane"]')).toHaveAttribute('aria-label', 'Konum adayı A. 6 numarayı bu noktaya taşı.');
  await expect(game.locator('[data-move-target="covered-lane"]')).toHaveAttribute('aria-label', 'Konum adayı B. 6 numarayı bu noktaya taşı.');
  await expect(game.locator('[data-lane-pressure]')).toHaveCount(5);
  await game.locator('[data-move-target="covered-lane"]').tap();
  await expect(game.locator('#feedback')).toContainText('Rakip 10');
  expect(await game.locator('[data-player="player-4"]').getAttribute('transform')).toContain('610 150');
  await game.locator('[data-move-target="open-lane"]').tap();
  await expect(game.locator('#feedback')).toContainText('yerleşti');
  await expect(game.locator('[data-player="player-4"]')).toHaveAttribute('transform', /translate\(220 150\)/);
  const firstReceiver = game.locator('[data-player="player-2"]');
  await expect(firstReceiver).toBeFocused();
  await game.locator('[data-player="player-3"]').tap();
  await expect(game.locator('#feedback')).toContainText('Rakip 7');
  await game.locator('[data-player="player-4"]').tap();
  await expect(game.locator('#next')).toBeVisible();
});

test('L09 restores the original teammate position after a canceled drag and accepts a fresh touch', async ({ page }) => {
  const game = await startMovement(page);
  const mover = game.locator('[data-player="player-4"]');
  const target = game.locator('[data-move-target="open-lane"]');
  const originalTransform = await mover.getAttribute('transform');
  const sourceBox = await mover.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) throw new Error('L09 cancellation test anchors are not rendered');

  const pointerId = 37;
  const pointer = { pointerId, pointerType: 'touch', button: 0 };
  await mover.dispatchEvent('pointerdown', { ...pointer, clientX: sourceBox.x + sourceBox.width / 2, clientY: sourceBox.y + sourceBox.height / 2 });
  await mover.dispatchEvent('pointermove', { ...pointer, clientX: targetBox.x + targetBox.width / 2, clientY: targetBox.y + targetBox.height / 2 });
  await expect(mover).not.toHaveAttribute('transform', originalTransform!);
  await mover.dispatchEvent('pointercancel', { pointerId, pointerType: 'touch', button: -1 });

  await expect(mover).toHaveAttribute('transform', originalTransform!);
  await expect(game.locator('.movement-preview')).toHaveCount(0);
  const canceled = await game.locator('body').evaluate(() => (window as any).__GA__.snapshot());
  expect(canceled.stage).toBe('move-position');
  expect(canceled.movementTargetId).toBeNull();
  expect(canceled.players.find((player: any) => player.id === 'player-4')).toMatchObject({ x: 610, y: 150 });
  expect(canceled.taskAttempts.total).toBe(0);

  await mover.tap();
  await target.tap();
  await expect(game.locator('#feedback')).toContainText('yerleşti');
  await expect(mover).toHaveAttribute('transform', /translate\(220 150\)/);
});

test('L09 keeps keyboard focus on the next action through the full move and pass', async ({ page }) => {
  const game = await startMovement(page);
  const mover = game.locator('[data-player="player-4"]');
  await mover.focus();
  await mover.press('Enter');

  const firstLane = game.locator('[data-move-target="open-lane"]');
  await expect(firstLane).toBeFocused();
  await expect(firstLane).toHaveAttribute('aria-label', 'Konum adayı A. 6 numarayı bu noktaya taşı.');
  await firstLane.press('Enter');

  const receiver = game.locator('[data-player="player-2"]');
  await expect(receiver).toBeFocused();
  await receiver.press('Tab');
  const nextReceiver = game.locator('[data-player="player-3"]');
  await expect(nextReceiver).toBeFocused();
  await nextReceiver.press('Tab');
  const safeReceiver = game.locator('[data-player="player-4"]');
  await expect(safeReceiver).toBeFocused();
  await safeReceiver.press('Enter');

  const apply = game.locator('#next');
  await expect(apply).toBeFocused();
  await apply.press('Enter');

  const rationale = game.locator('[data-reason="safe"]');
  await expect(rationale).toBeVisible();
  await expect(rationale).toBeFocused();
  await rationale.press('Enter');
  await expect(apply).toBeFocused();
  await apply.press('Enter');
  await expect(game.locator('#complete')).toBeVisible();
  await expect(game.locator('#replay')).toBeFocused();
});

test("L09 shows every marked player's defender and pointer feedback matches the blocked lines", async ({ page }, testInfo) => {
  const game = await startMovement(page);
  const court = game.locator('#court');
  if (testInfo.project.name === 'sm-x810-landscape') {
    await court.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l09-marking-after-1400x876.png') });
  }

  const links = await game.locator('[data-team="opponent"]').evaluateAll((defenders) => {
    const parse = (node: Element) => {
      const transform = node.getAttribute('transform') ?? '';
      const match = transform.match(/translate\((-?[\d.]+)\s+(-?[\d.]+)\)/);
      if (!match) throw new Error(`Missing player position: ${transform}`);
      return { x: Number(match[1]), y: Number(match[2]) };
    };
    const players = [...document.querySelectorAll('[data-team="era"]')];
    const lines = [...document.querySelectorAll('.marking-link')];
    return defenders.map((defender) => {
      const markedId = defender.getAttribute('data-marks');
      const markedPlayer = players.find((player) => player.getAttribute('data-player') === markedId);
      if (!markedPlayer) throw new Error(`Missing marked player: ${markedId}`);
      const defenderPosition = parse(defender);
      const playerPosition = parse(markedPlayer);
      const line = lines.find((candidate) =>
        Math.abs(Number(candidate.getAttribute('x1')) - defenderPosition.x) < 0.1 &&
        Math.abs(Number(candidate.getAttribute('y1')) - defenderPosition.y) < 0.1 &&
        Math.abs(Number(candidate.getAttribute('x2')) - playerPosition.x) < 0.1 &&
        Math.abs(Number(candidate.getAttribute('y2')) - playerPosition.y) < 0.1);
      return { markedId, distance: Math.hypot(defenderPosition.x - playerPosition.x, defenderPosition.y - playerPosition.y), lineVisible: Boolean(line) };
    });
  });
  expect(links).toHaveLength(5);
  expect(new Set(links.map((pair) => pair.markedId)).size).toBe(5);
  expect(links.every((pair) => pair.distance <= 90 && pair.lineVisible)).toBe(true);

  await game.locator('[data-player="player-4"]').click();
  await game.locator('[data-move-target="covered-lane"]').click();
  await expect(game.locator('#feedback')).toContainText('Rakip 10');
  await expect(game.locator('[data-player="player-4"]')).toHaveAttribute('transform', /translate\(610 150\)/);
  await game.locator('[data-move-target="open-lane"]').click();
  await expect(game.locator('#feedback')).toContainText('yerleşti');
  if (testInfo.project.name === 'sm-x810-landscape') {
    await court.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l09-marking-moved-after-1400x876.png') });
  }
  await game.locator('[data-player="player-3"]').click();
  await expect(game.locator('#feedback')).toContainText('Rakip 7');
  await game.locator('[data-player="player-4"]').click();
  await expect(game.locator('#feedback')).toContainText('savunmacıya değmiyor');
});
