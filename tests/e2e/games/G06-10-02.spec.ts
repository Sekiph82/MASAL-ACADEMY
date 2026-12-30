import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

const URL = '/games/grade-06/G06-10-02/game/index.html';
test.setTimeout(60_000);

test('5v5 guided pass flows into a distinct touch dribble level', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => {
    const url = request.url();
    if (/^https?:/.test(url) && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(url)) outside.push(url);
  });

  await page.goto(URL);
  await page.locator('#start').tap();
  await expect(page.locator('#progress-label')).toHaveText('0 / 5');
  await page.locator('[data-player="player-2"]').tap();
  await expect(page.locator('#progress-label')).toHaveText('1 / 5');
  await page.locator('[data-zone="open"]').tap();
  await expect(page.locator('#progress-label')).toHaveText('2 / 5');
  await page.locator('#next').tap();
  await expect(page.locator('#reason-check')).toBeVisible({ timeout: 12_000 });
  await expect(page.locator('#reason-check p')).toHaveText('Top ile seçtiğin alıcı arasındaki pas çizgisinin savunmacılara değip değmediğini açıkla.');
  await expect(page.locator('#progress-label')).toHaveText('3 / 5');
  await page.locator('[data-reason="shortcut"]').tap();
  await expect(page.locator('#feedback')).toContainText('En yakın oyuncu tek başına kanıt değil');
  await expect(page.locator('#complete')).toBeHidden();
  await page.locator('[data-reason="safe"]').tap();
  await expect(page.locator('#instruction-title')).toHaveText('Koşu takıma nasıl yardım etti?');
  await expect(page.locator('#reason-check p')).toHaveText('Koşu hedefinin savunmacılardan uzak kaldığını ve takıma yeni bir pas seçeneği açtığını açıkla.');
  await expect(page.locator('#progress-label')).toHaveText('4 / 5');
  await page.locator('[data-reason="shortcut"]').tap();
  await expect(page.locator('#feedback')).toContainText('Koşu alanını kontrol et');
  await page.locator('[data-reason="safe"]').tap();
  await expect(page.locator('#feedback')).toContainText('açık pas çizgisi');
  await expect(page.locator('#progress-label')).toHaveText('5 / 5');
  const l01Completion = await page.evaluate(() => (window as any).__GA__.snapshot());
  expect(l01Completion.levelId).toBe('G06-10-02-L01');
  expect(l01Completion.stage).toBe('complete');
  expect(l01Completion.taskAttempts.hadError).toBe(true);
  expect(l01Completion.taskAttempts.correct).toBe(4);
  await page.locator('#next').tap();
  await page.locator('#next-level').tap();

  const targets = await page.evaluate(() => (window as any).__GA__.actions()
    .filter((action: { id: string }) => action.id.startsWith('cell-'))
    .map((action: { id: string }) => document.querySelector(`[data-ga-action="${action.id}"]`))
    .filter(Boolean)
    .map((element: Element) => {
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    return {
      id: element.getAttribute('data-cell'),
      size: Math.min(rect.width, rect.height),
      exposed: document.elementFromPoint(x, y)?.closest('[data-cell]') === element,
    };
    }));
  expect(targets.length).toBeGreaterThan(2);
  expect(targets.filter((target) => target.size < 48 || !target.exposed)).toEqual([]);

  await page.locator('[data-cell="north-pressure"]').tap();
  await expect(page.locator('#feedback')).toContainText('forma 5');
  await expect(page.locator('[data-cell="target"]')).toHaveAttribute('aria-label', 'Boş hücre, target; bir hamlede fazla uzakta');
  await page.locator('[data-cell="target"]').tap();
  await expect(page.locator('#feedback')).toContainText('bir hamlede fazla uzakta');

  for (const [index, id] of ['mid-left', 'middle-a', 'middle-b', 'middle-c', 'middle-d', 'east-center', 'target'].entries()) {
    const cell = page.locator(`[data-cell="${id}"]`);
    const exposure = await cell.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return { exposed: top?.closest('[data-cell]') === element, topCell: top?.closest('[data-cell]')?.getAttribute('data-cell') ?? 'none', top: top?.outerHTML.slice(0, 180) ?? 'none', cell: element.getAttribute('data-cell') };
    });
    expect(exposure.exposed, `L02 ${id} center hit: ${JSON.stringify(exposure)}`).toBe(true);
    await cell.tap({ timeout: 2_000 });
    await expect(page.locator('#progress-label')).toContainText(`${index + 1} / 7`, { timeout: 1_000 });
    if (index === 0) {
      const afterMove = await page.evaluate(() => (window as any).__GA__.snapshot());
      expect(afterMove.dribbleMoves).toBe(1);
      const holderAfterMove = afterMove.players.find((player: any) => player.role === 'holder');
      expect(holderAfterMove).toMatchObject({ x: 230, y: 300 });
      await cell.tap();
      await expect(page.locator('#feedback')).toContainText('aynı yere dokunmak yeni adım sayılmaz');
      const sameCellTap = await page.evaluate(() => (window as any).__GA__.snapshot());
      expect(sameCellTap.dribbleMoves).toBe(1);
      expect(sameCellTap.taskAttempts.correct).toBe(afterMove.taskAttempts.correct);
      expect(sameCellTap.players.find((player: any) => player.role === 'holder')).toMatchObject({ x: 230, y: 300 });
    }
  }
  await expect(page.locator('#feedback')).toContainText('hedefe ulaştı');
  await page.locator('#next').tap();
  await page.locator('#next-level').tap();
  await expect(page.locator('#task-title')).toHaveText('Yeni savunmaya göre yol kur');
  await expect(page.locator('#example')).toBeHidden();
  expect(await page.evaluate(() => (window as any).__GA__.phase())).toBe('independent');
  await expect(page.locator('[data-cell="target"]')).toHaveAttribute('aria-label', 'Boş hücre, target; bir hamlede fazla uzakta');
  await page.locator('[data-cell="middle-a"]').tap();
  await expect(page.locator('#feedback')).toContainText('forma 7');
  expect(await page.evaluate(() => (window as any).__GA__.snapshot().taskAttempts.hadError)).toBe(true);
  await page.locator('#reset').tap();
  await page.locator('[data-cell="north-left"]').tap();
  await page.locator('[data-cell="north-mid"]').tap();
  const beforeCrossing = await page.evaluate(() => (window as any).__GA__.snapshot());
  expect(beforeCrossing.players.find((player: any) => player.role === 'holder')).toMatchObject({ x: 330, y: 220 });
  await page.locator('[data-cell="middle-b"]').tap();
  await expect(page.locator('#feedback')).toContainText('Hareket çizgisi rakip forma 7 baskı alanına giriyor');
  const afterCrossing = await page.evaluate(() => (window as any).__GA__.snapshot());
  expect(afterCrossing.dribbleMoves).toBe(2);
  expect(afterCrossing.taskAttempts.correct).toBe(2);
  expect(afterCrossing.players.find((player: any) => player.role === 'holder')).toMatchObject({ x: 330, y: 220 });
  await page.locator('#reset').tap();
  for (const id of ['mid-left', 'mid-pressure-low', 'south-c', 'south-d', 'south-e', 'south-f', 'east-low', 'target']) {
    await page.locator(`[data-cell="${id}"]`).tap();
  }
  await expect(page.locator('#feedback')).toContainText('neden güvenli kaldığını açıkla');
  expect(await page.evaluate(() => (window as any).__GA__.snapshot().taskAttempts.hadError)).toBe(false);
  expect(await page.locator('#reason-check')).toBeVisible();
  await page.locator('[data-reason="safe"]').tap();
  expect(await page.evaluate(() => (window as any).__GA__.snapshot().taskAttempts.independent)).toBe(9);
  await page.locator('#next').tap();
  await expect(page.locator('#complete-title')).toHaveText('Yeni savunmaya göre yol kurdun.');
  await page.locator('#next-level').tap();
  await expect(page.locator('#task-title')).toHaveText('Perdeyle pas penceresi aç');
  await expect(page.locator('[data-team="era"]')).toHaveCount(5);
  await expect(page.locator('[data-team="opponent"]')).toHaveCount(5);
  const screenMarkings = await page.locator('[data-team="opponent"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-marks')).sort());
  expect(screenMarkings).toEqual(['player-1', 'player-2', 'player-3', 'player-4', 'player-5']);
  await expect(page.locator('[data-player="opponent-3"]')).toHaveAttribute('transform', 'translate(270 340)');
  await expect(page.locator('[data-screen="screen-window"]')).toHaveText('A');
  await expect(page.locator('[data-screen="screen-open"]')).toHaveText('B');
  await expect(page.locator('[data-screen="screen-window"]')).toHaveAttribute('aria-label', 'Perde yeri adayı A');
  await expect(page.locator('[data-screen="screen-open"]')).toHaveAttribute('aria-label', 'Perde yeri adayı B');
  await expect(page.locator('[data-screen="screen-window"]')).toHaveClass(/neutral/);
  await expect(page.locator('[data-screen="screen-open"]')).toHaveClass(/neutral/);
  await page.locator('[data-screen="screen-open"]').tap();
  await expect(page.locator('#feedback')).toContainText('takip çizgisini kesmiyor');
  await page.locator('#court').screenshot({ path: resolve(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l04-defender-before-1400x876.png') });
  const defenderStart = await page.locator('[data-player="opponent-3"]').getAttribute('transform');
  await page.locator('[data-screen="screen-window"]').tap();
  await expect(page.locator('#feedback')).toContainText('perde çevresinde gecikiyor');
  await page.waitForFunction(() => {
    const transform = document.querySelector('[data-player="opponent-3"]')?.getAttribute('transform') ?? '';
    const match = transform.match(/translate\(([-\d.]+) ([-\d.]+)\)/);
    return Boolean(match && Number(match[1]) > 245 && Number(match[1]) < 270 && Number(match[2]) > 340 && Number(match[2]) < 420);
  });
  const defenderDuringDelay = await page.locator('[data-player="opponent-3"]').getAttribute('transform');
  expect(defenderDuringDelay).not.toBe(defenderStart);
  await expect(page.locator('#court-mode')).toHaveText('SAHADA · PERDE ETKİSİ');
  await expect(page.locator('#instruction-title')).toHaveText('PERDE SAVUNMAYI GECİKTİRİYOR');
  await expect(page.locator('#progress-label')).toHaveText('1 / 3');
  await expect(page.locator('#safe-note')).toContainText('Savunmacı perde çevresinde gecikiyor');
  await page.screenshot({ path: resolve(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l04-screen-delay-ui-mid-1400x876.png') });
  await page.locator('#court').screenshot({ path: resolve(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l04-defender-mid-1400x876.png') });
  await expect(page.locator('#feedback')).toContainText('Rakip gecikti');
  await page.locator('#court').screenshot({ path: resolve(process.cwd(), 'games/grade-06/G06-10-02/qa/evidence/bk-l04-defender-after-1400x876.png') });
  const cutCandidates = [page.locator('[data-screen-cut="true"]'), page.locator('[data-screen-shortcut="true"]')];
  await expect(cutCandidates[0]).toHaveText('A');
  await expect(cutCandidates[1]).toHaveText('B');
  await expect(cutCandidates[0]).toHaveAttribute('aria-label', 'Kat yolu adayı A');
  await expect(cutCandidates[1]).toHaveAttribute('aria-label', 'Kat yolu adayı B');
  await expect(cutCandidates[0]).toHaveClass(/neutral/);
  await expect(cutCandidates[1]).toHaveClass(/neutral/);
  const cutVisuals = await page.evaluate(() => ['[data-screen-cut="true"]', '[data-screen-shortcut="true"]'].map((selector) => {
    const circle = document.querySelector(`${selector} circle`)!;
    const style = getComputedStyle(circle);
    return [style.fill, style.stroke];
  }));
  expect(cutVisuals[0]).toEqual(cutVisuals[1]);
  await page.locator('[data-screen-shortcut="true"]').tap();
  await expect(page.locator('#feedback')).toContainText('perdeyle çakışıyor');
  const cutterStart = await page.locator('[data-player="player-3"]').getAttribute('transform');
  await page.locator('[data-screen-cut="true"]').tap();
  await expect(page.locator('#feedback')).toContainText('kavisli yoldan hareket ediyor');
  await expect(page.locator('#instruction-title')).toHaveText('KAT ROTASI UYGULANIYOR');
  await page.waitForFunction(() => {
    const transform = document.querySelector('[data-player="player-3"]')?.getAttribute('transform') ?? '';
    const match = transform.match(/translate\(([-\d.]+) ([-\d.]+)\)/);
    return Boolean(match && Number(match[1]) > 350 && Number(match[1]) < 430 && Number(match[2]) > 280 && Number(match[2]) < 400);
  });
  const cutterDuringRun = await page.locator('[data-player="player-3"]').getAttribute('transform');
  expect(cutterDuringRun).not.toBe(cutterStart);
  await expect(page.locator('#court-mode')).toHaveText('SAHADA · KAT');
  await expect(page.locator('#feedback')).toContainText('perdenin çevresinden boş pencereye çıktı');
  await page.locator('[data-player="player-3"]').tap();
  await expect(page.locator('#feedback')).toContainText('pas hattı açık');
  await page.locator('#next').tap();
  await expect(page.locator('#feedback')).toContainText('açıldı');
  await page.locator('#next').tap();
  await expect(page.locator('#complete-title')).toHaveText('Perde, kat ve pası kurdun.');
  await page.locator('#next-level').tap();
  await expect(page.locator('#step-tag')).toHaveText('PERDEYİ YERLEŞTİR');
  await expect(page.locator('[data-team="era"]')).toHaveCount(5);
  await expect(page.locator('[data-team="opponent"]')).toHaveCount(5);
  await expect(page.locator('[data-player="opponent-3"]')).toHaveAttribute('transform', 'translate(250 330)');
  await expect(page.locator('[data-screen="screen-transfer"]')).toHaveText('?');
  await page.locator('[data-screen="screen-transfer-decoy"]').tap();
  await expect(page.locator('#feedback')).toContainText('takip çizgisini kesmiyor');
  await page.locator('[data-screen="screen-transfer"]').tap();
  await page.locator('[data-screen-shortcut="true"]').tap();
  await expect(page.locator('#feedback')).toContainText('perdeyle çakışıyor');
  await page.locator('[data-screen-cut="true"]').tap();
  await page.locator('[data-player="player-3"]').tap();
  await page.locator('#next').tap();
  await expect(page.locator('#reason-check')).toBeVisible();
  await page.locator('[data-reason="safe"]').tap();
  expect(await page.evaluate(() => (window as any).__GA__.snapshot().taskAttempts.independent)).toBe(4);
  expect(await page.evaluate(() => (window as any).__GA__.snapshot().taskAttempts.hadError)).toBe(true);
  await page.locator('#next').tap();
  await expect(page.locator('#complete-title')).toHaveText('Perde, kat ve pası kurdun.');
  await page.locator('#replay').tap();
  await page.locator('[data-screen="screen-transfer"]').tap();
  await page.locator('[data-screen-cut="true"]').tap();
  await page.locator('[data-player="player-3"]').tap();
  await page.locator('#next').tap();
  await expect(page.locator('#reason-check')).toBeVisible();
  await page.locator('[data-reason="safe"]').tap();
  expect(await page.evaluate(() => (window as any).__GA__.snapshot().taskAttempts.hadError)).toBe(false);
  await page.locator('#next').tap();
  await expect(page.locator('#complete-title')).toHaveText('Perde, kat ve pası kurdun.');
  await page.locator('#next-level').tap();
  await expect(page.locator('#task-title')).toHaveText('Şut penceresini oku');
  await expect(page.locator('[data-shot-line]')).toHaveCount(2);
  await expect(page.locator('[data-shot-line="low"]')).toHaveAttribute('d', /M 550 160.*650 200.*790 280/);
  await expect(page.locator('[data-player="opponent-4"]')).toHaveAttribute('transform', 'translate(650 200)');
  const shotLineStrokes = await page.locator('[data-shot-line]').evaluateAll((paths) => paths.map((path) => getComputedStyle(path).stroke));
  expect(shotLineStrokes[0]).toBe(shotLineStrokes[1]);
  await expect(page.locator('[data-shot-window="high"]')).toHaveText('A');
  await expect(page.locator('[data-shot-window="low"]')).toHaveText('B');
  await expect(page.locator('[data-shot-window="high"]')).toHaveAttribute('aria-label', 'Şut penceresi adayı A');
  await expect(page.locator('[data-shot-window="low"]')).toHaveAttribute('aria-label', 'Şut penceresi adayı B');
  await expect(page.locator('[data-shot-window="high"]')).toHaveClass(/neutral/);
  await expect(page.locator('[data-shot-window="low"]')).toHaveClass(/neutral/);
  await expect(page.locator('#coach-tip')).not.toContainText('alçak pencereye kapandığını');
  await page.locator('[data-shot-window="low"]').tap();
  await expect(page.locator('#feedback')).toContainText('bu pencereyi kapatıyor');
  await page.locator('[data-shot-window="high"]').tap();
  await expect(page.locator('#next')).toContainText('Kararı uygula');
  await page.locator('#next').tap();
  await expect(page.locator('#reason-check')).toBeVisible();
  await page.locator('[data-reason="safe"]').tap();
  expect(await page.evaluate(() => (window as any).__GA__.snapshot().taskAttempts.hadError)).toBe(true);
  await page.locator('#next').tap();
  await expect(page.locator('#complete-title')).toHaveText('Şut penceresini okudun.');
  await page.locator('#next-level').tap();
  await expect(page.locator('#court-mode')).toContainText('YENİ CLOSE-OUT');
  await expect(page.locator('[data-shot-line]')).toHaveCount(2);
  await expect(page.locator('[data-player="opponent-4"]')).toHaveAttribute('transform', 'translate(650 80)');
  await expect(page.locator('[data-shot-line="high"]')).toHaveAttribute('d', /M 550 160.*650 80.*790 280/);
  await page.locator('[data-shot-window="high"]').tap();
  await expect(page.locator('#feedback')).toContainText('bu pencereyi kapatıyor');
  await page.locator('[data-player="player-5"]').tap();
  await page.locator('#next').tap();
  await expect(page.locator('#reason-check')).toBeVisible();
  await page.locator('[data-reason="safe"]').tap();
  expect(await page.evaluate(() => (window as any).__GA__.snapshot().taskAttempts.hadError)).toBe(true);
  await page.locator('#next').tap();
  await page.locator('#replay').tap();
  await page.locator('[data-shot-window="low"]').tap();
  await page.locator('#next').tap();
  await expect(page.locator('#reason-check')).toBeVisible();
  await page.locator('[data-reason="safe"]').tap();
  expect(await page.evaluate(() => (window as any).__GA__.snapshot().taskAttempts.hadError)).toBe(false);
  await page.locator('#next').tap();
  await expect(page.locator('#complete-title')).toHaveText('Şut penceresini okudun.');
  expect(outside).toEqual([]);
});

test('L01 respects reduced motion and keeps the applied pass/run result visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(URL);
  await page.locator('#start').tap();
  await page.locator('[data-player="player-2"]').tap();
  await page.locator('[data-zone="open"]').tap();
  await page.locator('#next').tap();
  await expect(page.locator('#reason-check')).toBeVisible({ timeout: 3_000 });

  const result = await page.evaluate(() => {
    const snapshot = (window as any).__GA__.snapshot();
    const holder = snapshot.players.find((player: any) => player.role === 'holder');
    const ball = document.querySelector('.ball-dot');
    return {
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      stage: snapshot.stage,
      holder,
      running: document.querySelector('.player.running') !== null,
      ball: ball && { x: Number(ball.getAttribute('cx')), y: Number(ball.getAttribute('cy')) },
    };
  });
  expect(result.reduced).toBe(true);
  expect(result.stage).toBe('plan-reason-pass');
  expect(result.holder).toMatchObject({ id: 'player-2', x: 790, y: 280 });
  expect(result.running).toBe(false);
  expect(result.ball).toEqual({ x: 811, y: 254 });
});
