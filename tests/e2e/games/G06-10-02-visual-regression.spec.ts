import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

test('L01 matchup links stay legible and touch choices still work', async ({ page }, testInfo) => {
  const viewport = testInfo.project.use.viewport as { width: number; height: number };
  const captureViewport = `${viewport.width}x${viewport.height}`;
  await page.goto('/games/grade-06/G06-10-02/game/index.html');
  await page.locator('#start').tap();
  await expect(page.locator('#court')).toBeVisible();
  const linkStyle = await page.locator('.marking-link').first().evaluate((element) => {
    const style = getComputedStyle(element);
    return { width: style.strokeWidth, opacity: style.opacity, filter: style.filter };
  });
  expect(linkStyle).toEqual({ width: '3.5px', opacity: '0.96', filter: 'drop-shadow(rgb(75, 52, 41) 0px 1px 2px)' });
  await page.screenshot({ path: testInfo.outputPath('bk-l01.png'), fullPage: true });
  await page.locator('[data-player="player-2"]').tap();
  const zoneA = page.locator('[data-zone="open"]');
  const zoneB = page.locator('[data-zone="covered"]');
  await expect(zoneA).toHaveAttribute('aria-label', 'Hareket alanı adayı A');
  await expect(zoneB).toHaveAttribute('aria-label', 'Hareket alanı adayı B');
  await expect(zoneA).toHaveClass(/candidate-neutral/);
  await expect(zoneB).toHaveClass(/candidate-neutral/);
  const zoneVisuals = await page.evaluate(() => {
    const candidates = ['open', 'covered'].map((id) => {
      const circle = document.querySelector(`[data-zone="${id}"] circle`)!;
      const style = getComputedStyle(circle);
      return { fill: style.fill, stroke: style.stroke, cx: Number(circle.getAttribute('cx')), cy: Number(circle.getAttribute('cy')) };
    });
    const rings = [...document.querySelectorAll('[data-zone-pressure]')].map((element) => ({
      id: element.getAttribute('data-zone-pressure'),
      x: Number(element.getAttribute('cx')),
      y: Number(element.getAttribute('cy')),
      radius: Number(element.getAttribute('r')),
    }));
    const blockers = candidates.map((candidate) => rings.filter((ring) => Math.hypot(candidate.cx - ring.x, candidate.cy - ring.y) < ring.radius).map((ring) => ring.id));
    return { candidates, rings: rings.length, blockers };
  });
  expect(zoneVisuals.rings).toBe(5);
  expect(zoneVisuals.candidates[0].fill).toBe(zoneVisuals.candidates[1].fill);
  expect(zoneVisuals.candidates[0].stroke).toBe(zoneVisuals.candidates[1].stroke);
  expect(zoneVisuals.blockers[0]).toEqual([]);
  expect(zoneVisuals.blockers[1]).toContain('opponent-4');
  await page.locator('#court').screenshot({ path: resolve(process.cwd(), `games/grade-06/G06-10-02/qa/evidence/bk-l01-zone-candidates-${captureViewport}.png`) });
  await zoneB.tap();
  await expect(page.locator('#feedback')).toContainText('Rakip 10 erişim halkası');
  await page.locator('[data-zone="open"]').tap();
  await expect(page.locator('#next')).toBeEnabled();
  await expect(page.locator('#next')).toContainText('Sahada uygula');
  const beforePlay = await page.evaluate(() => {
    const receiver = document.querySelector('[data-player="player-2"]')!;
    const ball = document.querySelector('#ball .ball-dot')!;
    const snapshot = (window as any).__GA__.snapshot();
    return {
      receiverTransform: receiver.getAttribute('transform'),
      ballX: Number(ball.getAttribute('cx')),
      ballY: Number(ball.getAttribute('cy')),
      holderId: snapshot.players.find((player: any) => player.role === 'holder')?.id,
    };
  });
  expect(beforePlay).toEqual({ receiverTransform: 'translate(350 160)', ballX: 151, ballY: 254, holderId: 'player-1' });
  await page.locator('#court').screenshot({
    path: resolve(process.cwd(), `games/grade-06/G06-10-02/qa/evidence/bk-l01-play-before-${captureViewport}.png`),
  });
  await page.locator('#next').tap();
  await expect(page.locator('#court-mode')).toHaveText('SAHADA · HAREKET', { timeout: 10_000 });
  const moving = await page.waitForFunction(() => {
    const receiver = document.querySelector('[data-player="player-2"]');
    const ball = document.querySelector('#ball .ball-dot');
    const match = receiver?.getAttribute('transform')?.match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);
    if (!receiver?.classList.contains('running') || !ball || !match) return null;
    const x = Number(match[1]);
    const y = Number(match[2]);
    if (!(x > 350 && x < 790 && y > 160 && y < 280)) return null;
    return { x, y, ballX: Number(ball.getAttribute('cx')), ballY: Number(ball.getAttribute('cy')) };
  }, undefined, { timeout: 10_000 });
  const inFlight = await moving.jsonValue() as { x: number; y: number; ballX: number; ballY: number };
  expect(inFlight.ballX).toBeCloseTo(inFlight.x + 21, 1);
  expect(inFlight.ballY).toBeCloseTo(inFlight.y - 26, 1);
  const movementRoute = await page.evaluate(() => {
    const path = document.querySelector('path.route-move') as SVGPathElement;
    const defenders = [...document.querySelectorAll('.defender')].map((element) => {
      const match = element.getAttribute('transform')?.match(/translate\(([-\d.]+) ([-\d.]+)\)/);
      return { id: element.getAttribute('data-player'), x: Number(match?.[1]), y: Number(match?.[2]) };
    });
    let minimumDefenderClearance = Infinity;
    for (let index = 0; index <= 200; index += 1) {
      const point = path.getPointAtLength(path.getTotalLength() * index / 200);
      for (const defender of defenders) minimumDefenderClearance = Math.min(minimumDefenderClearance, Math.hypot(point.x - defender.x, point.y - defender.y));
    }
    return { d: path.getAttribute('d'), minimumDefenderClearance };
  });
  expect(movementRoute.d).toContain('Q 380 360 790 280');
  expect(movementRoute.minimumDefenderClearance).toBeGreaterThan(58);
  await page.locator('#court').screenshot({
    path: resolve(process.cwd(), `games/grade-06/G06-10-02/qa/evidence/bk-l01-play-mid-${captureViewport}.png`),
  });
  await expect(page.locator('#court-mode')).toHaveText('SAHA SONUCU', { timeout: 10_000 });
  await expect(page.locator('#reason-check')).toBeVisible();
  const afterPlay = await page.evaluate(() => {
    const receiver = document.querySelector('[data-player="player-2"]')!;
    const ball = document.querySelector('#ball .ball-dot')!;
    const snapshot = (window as any).__GA__.snapshot();
    return {
      receiverTransform: receiver.getAttribute('transform'),
      receiverHasBall: Boolean(receiver.querySelector('.held-ball')),
      ballX: Number(ball.getAttribute('cx')),
      ballY: Number(ball.getAttribute('cy')),
      holderId: snapshot.players.find((player: any) => player.role === 'holder')?.id,
    };
  });
  expect(afterPlay).toEqual({ receiverTransform: 'translate(790 280)', receiverHasBall: true, ballX: 811, ballY: 254, holderId: 'player-2' });
  const appliedLabelsOverlap = await page.evaluate(() => {
    const receiverName = document.querySelector('[data-player="player-2"] .name')!.getBoundingClientRect();
    const destinationName = document.querySelector('[data-zone="open"] text')!.getBoundingClientRect();
    return receiverName.left < destinationName.right && receiverName.right > destinationName.left && receiverName.top < destinationName.bottom && receiverName.bottom > destinationName.top;
  });
  expect(appliedLabelsOverlap, 'L01 receiver and selected open-space labels should remain separately readable after the run').toBe(false);
  await page.locator('#court').screenshot({
    path: resolve(process.cwd(), `games/grade-06/G06-10-02/qa/evidence/bk-l01-play-after-${captureViewport}.png`),
  });
  await page.waitForFunction(() => Boolean((window as any).__ERA_GRAPHICS__));
  console.log('ERA', await page.evaluate(() => (window as any).__ERA_GRAPHICS__));
});
