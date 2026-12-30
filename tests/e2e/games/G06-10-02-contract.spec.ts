import { expect, test, type Page } from '@playwright/test';

const HARNESS = '/games/grade-06/G06-10-02/qa/profile-host.html';
const GAME = '/games/grade-06/G06-10-02/game/index.html';
const frame = (page: Page) => page.frameLocator('#game');

test('L08 independently applies a changed 5v5 pass and open-space plan, then checks its evidence', async ({ page }) => {
  await page.goto(GAME);
  await expect(page.locator('#start')).toBeVisible();
  const restored = await page.evaluate(() => (window as any).__GA__.restore({
    version: 1, gameId: 'G06-10-02', levelId: 'G06-10-02-L08', phase: 'independent', stage: 'receiver',
    dribbleMoves: 0, dribbleTrace: [], screenPoint: null, shotWindowId: null, shotStrategy: null,
    safetyHazards: [], safetyDecoyId: null, selectedHazardId: null, safetyReasonsGiven: [], safetyExampleApplied: false,
    reviewPlan: null, reviewBlocker: null, completedLevelIds: [], selectedPlayerId: null, selectedZoneId: null,
    done: false, hintLevel: 0, taskAttempts: { total: 0, correct: 0, independent: 0, hadError: false },
    players: [
      { id: 'player-1', x: 145, y: 280, role: 'holder' }, { id: 'player-2', x: 390, y: 125, role: null },
      { id: 'player-3', x: 390, y: 435, role: null }, { id: 'player-4', x: 640, y: 140, role: null },
      { id: 'player-5', x: 640, y: 420, role: null },
    ],
  }));
  expect(restored).toBe(true);
  await expect(page.locator('#example')).toBeHidden();
  await page.locator('[data-player="player-3"]').tap();
  await expect(page.locator('#feedback')).toContainText('araya girip topu kesebilir');
  expect(await page.evaluate(() => (window as any).__GA__.snapshot().taskAttempts.hadError)).toBe(true);
  await page.locator('[data-player="player-2"]').tap();
  const candidateA = page.locator('[data-zone="open"]');
  const candidateB = page.locator('[data-zone="covered"]');
  await expect(candidateA).toHaveAttribute('aria-label', 'Hareket alanı adayı A');
  await expect(candidateB).toHaveAttribute('aria-label', 'Hareket alanı adayı B');
  await expect(candidateA).toHaveClass(/candidate-neutral/);
  await expect(candidateB).toHaveClass(/candidate-neutral/);
  await expect(page.locator('[data-zone-pressure]')).toHaveCount(5);
  const candidateStyles = await page.locator('[data-zone] circle').evaluateAll((circles) => circles.map((circle) => ({ fill: getComputedStyle(circle).fill, stroke: getComputedStyle(circle).stroke })));
  expect(candidateStyles[0]).toEqual(candidateStyles[1]);
  await candidateB.tap();
  await expect(page.locator('#feedback')).toContainText('Rakip 11 erişim halkası');
  await expect(page.locator('#feedback')).toContainText('savunmacıyla dolu');
  await candidateA.tap();
  await page.locator('#next').tap();
  await expect(page.locator('#reason-check')).toBeVisible();
  await page.locator('[data-reason="shortcut"]').tap();
  await expect(page.locator('#feedback')).toContainText('Uzaklık tek başına kanıt değil');
  await page.locator('[data-reason="safe"]').tap();
  const completed = await page.evaluate(() => (window as any).__GA__.snapshot());
  expect(completed.levelId).toBe('G06-10-02-L08');
  expect(completed.stage).toBe('complete');
  expect(completed.taskAttempts.hadError).toBe(true);
  await page.locator('#next').tap();
  await expect(page.locator('#complete-title')).toHaveText('Yeni saha planını kurdun.');
  await expect(page.locator('#next-level')).toHaveText('Ek taktik: hareketle pas hattı aç ↗');
});

test('SDK protocol and local IndexedDB save survive offline play and host reload', async ({ page, context }) => {
  const outside: string[] = [];
  page.on('request', (request) => {
    const url = request.url();
    if (/^https?:/.test(url) && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(url)) outside.push(url);
  });
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');

  await page.locator('#start-level').click();
  await expect(frame(page).locator('#task-title')).toHaveText('Baskıyı okuyup topu sür');
  await page.locator('#mute').click();
  await expect(frame(page).locator('#mute')).toHaveAttribute('aria-pressed', 'false');

  await context.setOffline(true);
  await frame(page).locator('[data-cell="mid-left"]').tap();
  await page.locator('#pause').click();
  await expect(page.locator('#state')).toContainText('L02/dribble');
  const offlineSave = await page.evaluate(() => (window as any).__BK_HOST__.readSaved());
  expect(offlineSave.levelId).toBe('G06-10-02-L02');
  expect(offlineSave.dribbleMoves).toBe(1);

  await page.locator('#resume').click();
  await frame(page).locator('[data-cell="middle-a"]').tap();
  await page.locator('#pause').click();
  const secondSave = await page.evaluate(() => (window as any).__BK_HOST__.readSaved());
  expect(secondSave.dribbleMoves).toBe(2);

  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(frame(page).locator('#ball-label')).toHaveText('Top sürme hamlesi: 2');
  expect(outside).toEqual([]);
});

test('independent changed-defense route and explanation stage restore with phase and hidden example', async ({ page, context }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-transfer').click();
  await expect(frame(page).locator('#task-title')).toHaveText('Yeni savunmaya göre yol kur');
  await expect(frame(page).locator('#example')).toBeHidden();
  await expect(frame(page).locator('#step-tag')).toContainText('BAĞIMSIZ');
  await context.setOffline(true);
  for (const id of ['mid-left', 'mid-pressure-low', 'south-c', 'south-d', 'south-e', 'south-f', 'east-low', 'target']) await frame(page).locator(`[data-cell="${id}"]`).tap();
  await expect(frame(page).locator('#reason-check')).toBeVisible();
  await expect.poll(() => page.evaluate(async () => (window as any).__BK_HOST__.readSaved())?.then((saved: any) => ({ levelId: saved?.levelId, phase: saved?.phase, stage: saved?.stage, dribbleMoves: saved?.dribbleMoves }))).toEqual({ levelId: 'G06-10-02-L03', phase: 'independent', stage: 'reason', dribbleMoves: 8 });
  await page.locator('#pause').click();
  await expect(page.locator('#state')).toContainText('L03/reason');

  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(frame(page).locator('#task-title')).toHaveText('Yeni savunmaya göre yol kur');
  await expect(frame(page).locator('#example')).toBeHidden();
  await expect(frame(page).locator('#ball-label')).toHaveText('Top sürme hamlesi: 8');
  await expect(frame(page).locator('#step-tag')).toContainText('BAĞIMSIZ');
  await expect(frame(page).locator('#reason-check')).toBeVisible();
});

test('L04 guided and independent screen stages save offline and restore with phase', async ({ page, context }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-screen').click();
  await expect(frame(page).locator('#task-title')).toHaveText('Perdeyle pas penceresi aç');
  await frame(page).locator('[data-screen="screen-window"]').tap();
  await expect(frame(page).locator('[data-screen-cut="true"]')).toBeVisible();
  await frame(page).locator('[data-screen-cut="true"]').tap();
  await frame(page).locator('[data-player="player-3"]').tap();
  await frame(page).locator('#next').tap();
  await expect(frame(page).locator('#feedback')).toContainText('Kat oyuncusu');
  await frame(page).locator('#next').tap();
  const guidedScreenCompletion = await page.evaluate(() => (window as any).__BK_HOST__.observed
    .findLast((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L04').payload);
  expect(guidedScreenCompletion).toMatchObject({ phase: 'guided', tasksTotal: 1, tasksCorrect: 1, tasksIndependentCorrect: 0 });
  await frame(page).locator('#next-level').click();
  await expect(frame(page).locator('#court-mode')).toContainText('KENDİN ÇÖZ');
  await context.setOffline(true);
  await frame(page).locator('[data-screen="screen-transfer"]').tap();
  await expect(frame(page).locator('[data-screen-cut="true"]')).toBeVisible();
  await page.locator('#pause').click();
  await expect(page.locator('#state')).toContainText('L04/cut-route');
  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(frame(page).locator('[data-screen-cut="true"]')).toBeVisible();
  await expect(frame(page).locator('#step-tag')).toHaveText('KAT ROTASINI UYGULA');
  expect(await frame(page).locator('#court-mode').getAttribute('data-mode')).toBe('playing');
  await expect(frame(page).locator('#court-mode')).toContainText('KENDİN ÇÖZ');
});

test('L05 independent shot-window choice saves offline and restores with the changed close-out', async ({ page, context }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-shot').click();
  await frame(page).locator('[data-shot-window="high"]').tap();
  await frame(page).locator('#next').tap();
  await frame(page).locator('[data-reason="safe"]').tap();
  await frame(page).locator('#next').tap();
  await frame(page).locator('#next-level').click();
  await expect(frame(page).locator('#court-mode')).toContainText('YENİ CLOSE-OUT');
  await context.setOffline(true);
  await frame(page).locator('[data-shot-window="low"]').tap();
  await expect(frame(page).locator('.shot-preview')).toBeVisible();
  await expect.poll(() => page.evaluate(async () => (window as any).__BK_HOST__.readSaved())?.then((saved: any) => ({ levelId: saved?.levelId, phase: saved?.phase, stage: saved?.stage, shotWindowId: saved?.shotWindowId, shotStrategy: saved?.shotStrategy }))).toEqual({ levelId: 'G06-10-02-L05', phase: 'independent', stage: 'shot-apply', shotWindowId: 'low', shotStrategy: 'shot' });
  await page.locator('#pause').click();
  await expect(page.locator('#state')).toContainText('L05/shot-apply');
  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(frame(page).locator('#step-tag')).toHaveText('KARARI SAHADA UYGULA');
  await expect(frame(page).locator('.shot-preview')).toBeVisible();
  await expect(frame(page).locator('#court-mode')).toContainText('YENİ CLOSE-OUT');
});

test('L05 shot-window board controls work with keyboard activation', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-shot').click();

  const covered = frame(page).locator('[data-shot-window="low"]');
  await expect(covered).toHaveAttribute('role', 'button');
  await expect(covered).toHaveAttribute('aria-label', 'Şut penceresi adayı B');
  await covered.focus();
  await covered.press('Enter');
  await expect(frame(page).locator('#feedback')).toContainText('bu pencereyi kapatıyor');

  const open = frame(page).locator('[data-shot-window="high"]');
  await expect(open).toHaveAttribute('role', 'button');
  await open.focus();
  await open.press('Space');
  await frame(page).locator('#next').click();
  await expect(frame(page).locator('#reason-check')).toBeVisible();
  const rationale = frame(page).locator('[data-reason="safe"]');
  await rationale.focus();
  await rationale.press('Space');
  await expect(frame(page).locator('#feedback')).toContainText('Doğru gerekçe');
  await frame(page).locator('#next').click();
  await expect(frame(page).locator('#complete-title')).toHaveText('Şut penceresini okudun.');
});

test('L06 guided hazard feedback and independent changed-layout audit save and restore offline', async ({ page, context }) => {
  await page.goto(`${HARNESS}?db=l06-${Date.now()}`);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-safety').click();
  await expect(frame(page).locator('#task-title')).toHaveText('Oyundan önce sahayı denetle');
  await context.setOffline(true);
  await frame(page).locator('[data-hazard="example-equipment"]').tap();
  await expect.poll(() => page.evaluate(async () => (window as any).__BK_HOST__.readSaved())?.then((saved: any) => ({ levelId: saved?.levelId, phase: saved?.phase, stage: saved?.stage, selectedHazardId: saved?.selectedHazardId }))).toEqual({ levelId: 'G06-10-02-L06', phase: 'guided', stage: 'safety-model-action', selectedHazardId: 'example-equipment' });
  await context.setOffline(false);
  await frame(page).locator('[data-safety-action="close-area"]').tap();
  await expect(frame(page).locator('#feedback')).toContainText('çantayı kaldırmadı');
  await expect.poll(async () => page.evaluate(() => (window as any).__BK_HOST__.observed.filter((item: any) => item.type === 'attempt').at(-1)?.payload?.errorCode ?? null)).toBe('E_SAFETY_ACTION_MISMATCH');
  await frame(page).locator('[data-safety-action="move-equipment"]').tap();
  await expect(frame(page).locator('.safety-hazard.equipment')).toHaveAttribute('transform', 'translate(834 478)');
  await expect(frame(page).locator('.safety-state-label')).toHaveText('OYUN ALANI DIŞINDA');
  const exampleStateBounds = await frame(page).locator('.safety-state-label').evaluate((element) => {
    const box = (element as SVGGraphicsElement).getBBox();
    return { bottom: box.y + box.height };
  });
  expect(exampleStateBounds.bottom).toBeLessThanOrEqual(560);
  await frame(page).locator('#next').tap();
  await frame(page).locator('[data-hazard-decoy]').tap();
  await expect(frame(page).locator('#feedback')).toContainText('burada tehlike yok');
  await frame(page).locator('[data-hazard="equipment"]').tap();
  await frame(page).locator('[data-safety-action="move-equipment"]').tap();
  await frame(page).getByRole('button', { name: 'Islak zemin' }).tap({ force: true });
  await frame(page).locator('[data-safety-action="close-area"]').tap();
  await frame(page).locator('[data-safety-reason="equipment-clear"]').tap();
  await frame(page).locator('[data-safety-reason="wet-notify"]').tap();
  await frame(page).locator('#next').tap();
  await expect(frame(page).locator('#complete-title')).toHaveText('Görünen saha risklerini denetledin.');
  const guidedCompletion = await page.evaluate(() => (window as any).__BK_HOST__.observed
    .findLast((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L06').payload);
  expect(guidedCompletion).toMatchObject({ phase: 'guided', tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0 });

  await page.locator('#start-safety-independent').click();
  await expect(frame(page).locator('#example')).toBeHidden();
  await expect(frame(page).locator('#court-mode')).toContainText('YENİ DÜZEN');
  const before = await frame(page).locator('[data-hazard="equipment"]').getAttribute('transform');
  await expect(frame(page).locator('[data-hazard-decoy]')).toBeVisible();
  await frame(page).locator('[data-hazard="equipment"]').tap();
  await frame(page).locator('[data-safety-action="move-equipment"]').tap();
  await expect(frame(page).locator('.safety-hazard.equipment')).toHaveAttribute('transform', 'translate(834 478)');
  await expect(frame(page).locator('.safety-state-label')).toHaveText('SAKLANDI');
  const independentStateBounds = await frame(page).locator('.safety-state-label').evaluate((element) => {
    const box = (element as SVGGraphicsElement).getBBox();
    return { bottom: box.y + box.height };
  });
  expect(independentStateBounds.bottom).toBeLessThanOrEqual(560);
  await frame(page).getByRole('button', { name: 'Zemin ıslak' }).tap({ force: true });
  await frame(page).locator('[data-safety-action="close-area"]').tap();
  await context.setOffline(true);
  await frame(page).locator('[data-safety-reason="equipment-clear"]').tap();
  await frame(page).locator('[data-safety-reason="wet-notify"]').tap();
  await frame(page).locator('#next').tap();
  await page.locator('#pause').click();
  await expect(page.locator('#state')).toContainText('L06/complete');
  const saved = await page.evaluate(() => (window as any).__BK_HOST__.readSaved());
  expect(saved.levelId).toBe('G06-10-02-L06');
  expect(saved.phase).toBe('independent');
  expect(saved.taskAttempts.hadError).toBe(false);
  expect(saved.safetyHazards.every((hazard: any) => hazard.status !== 'open')).toBe(true);
  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(frame(page).locator('#complete-title')).toHaveText('Görünen saha risklerini denetledin.');
  expect(await frame(page).locator('#example').isHidden()).toBe(true);
  expect(before).not.toBeNull();
});

test('L06 keyboard hazard selection moves focus to the prevention decision', async ({ page }) => {
  await page.goto(`${HARNESS}?db=l06-keyboard-${Date.now()}`);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-safety').click();
  const hazard = frame(page).locator('[data-hazard="example-equipment"]');
  await hazard.focus();
  await hazard.press('Enter');
  const moveAction = frame(page).locator('[data-safety-action="move-equipment"]');
  await expect(moveAction).toBeFocused();
  await moveAction.press('Space');
  await expect(frame(page).locator('#step-tag')).toHaveText('ÖRNEK · RİSK AZALDI');
});

test('L07 compares and repairs a tactic, then tests it independently on changed defense', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-review').click();
  const court = frame(page);
  await expect(court.locator('#task-title')).toHaveText('Taktiği incele ve onar');
  await expect(court.locator('#court-mode')).toContainText('ÖRNEK');
  await court.locator('#next').tap();
  const validPlan = court.locator('[data-ga-action="review-plan-valid"]');
  const flawedPlan = court.locator('[data-ga-action="review-plan-flawed"]');
  await expect(validPlan).toHaveText('A');
  await expect(flawedPlan).toHaveText('B');
  await expect(validPlan).toHaveAttribute('aria-label', 'A pas önerisi');
  await expect(flawedPlan).toHaveAttribute('aria-label', 'B pas önerisi');
  await expect(validPlan).toHaveClass(/compare-choice/);
  await expect(flawedPlan).toHaveClass(/compare-choice/);
  const candidateStyles = await court.locator('.review-plan.compare-choice').evaluateAll((groups) => groups.map((group) => {
    const path = group.querySelector('path')!;
    const marker = group.querySelector('circle')!;
    return { line: getComputedStyle(path).stroke, marker: getComputedStyle(marker).stroke };
  }));
  expect(candidateStyles[0]).toEqual(candidateStyles[1]);
  await expect(validPlan).toHaveAttribute('role', 'button');
  await expect(validPlan.locator('circle')).toBeVisible();
  await validPlan.locator('circle').tap();
  await expect(court.locator('#feedback')).toContainText('Bu önerinin pas çizgisi açık');
  await court.locator('[data-ga-action="review-plan-flawed"] circle').tap();
  await court.locator('[data-ga-action="review-defender-opponent-1"]').tap();
  await expect(court.locator('#feedback')).toContainText('yakında olsa da');
  await court.locator('[data-ga-action="review-defender-opponent-3"]').tap();
  await court.locator('[data-player="player-4"]').tap();
  await expect(court.locator('#feedback')).toContainText('pas çizgisi savunmacıya yaklaşıyor');
  await court.locator('[data-player="player-2"]').tap();
  await court.locator('[data-zone="covered"]').tap();
  await expect(court.locator('#feedback')).toContainText('alan savunma tarafından kapatılmış');
  await court.locator('[data-zone="open"]').tap();
  await court.locator('#next').tap();
  await expect(court.locator('#reason-check')).toBeVisible();
  await court.locator('[data-reason="safe"]').tap();
  await expect(court.locator('#feedback')).toContainText('Doğru: önce kesilebilen hattı');
  await court.locator('#next').tap();
  await expect(court.locator('#complete-title')).toHaveText('Taktiği inceleyip onardın.');
  const guidedBlockerPosition = await court.locator('[data-player="opponent-3"]').getAttribute('transform');
  const guidedCompletion = await page.evaluate(() => (window as any).__BK_HOST__.observed.filter((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L07').at(-1)?.payload);
  expect(guidedCompletion).toMatchObject({ phase: 'guided', tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0 });
  await court.locator('#next-level').tap();

  await expect(court.locator('#example')).toBeHidden();
  await expect(court.locator('#court-mode')).toContainText('YENİ SAVUNMA');
  await expect(court.locator('[data-ga-action="review-plan-valid"]')).toHaveText('A');
  await expect(court.locator('[data-ga-action="review-plan-flawed"]')).toHaveText('B');
  const independentCandidateStyles = await court.locator('.review-plan.compare-choice').evaluateAll((groups) => groups.map((group) => getComputedStyle(group.querySelector('path')!).stroke));
  expect(independentCandidateStyles[0]).toBe(independentCandidateStyles[1]);
  const blockerBefore = await court.locator('[data-player="opponent-3"]').getAttribute('transform');
  expect(blockerBefore).toBe('translate(300 340)');
  expect(blockerBefore).not.toBe(guidedBlockerPosition);
  await page.screenshot({ path: 'test-results/bk-l07-independent-defense.png' });
  await court.locator('[data-ga-action="review-plan-flawed"] circle').tap();
  await court.locator('[data-ga-action="review-defender-opponent-3"]').tap();
  await court.locator('[data-player="player-2"]').tap();
  await court.locator('[data-zone="open"]').tap();
  await court.locator('#next').tap();
  await court.locator('[data-reason="safe"]').tap();
  await court.locator('#next').tap();
  await expect(court.locator('#complete-copy')).toContainText('aynı-tahta yakın transferidir');
  const independentEvent = await page.evaluate(() => (window as any).__BK_HOST__.observed.filter((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L07').at(-1)?.payload);
  expect(independentEvent.phase).toBe('independent');
  expect(independentEvent.tasksIndependentCorrect).toBe(1);
  expect(blockerBefore).not.toBeNull();
});

test('L07 restores an independent error offline and does not award clean independent credit after repair', async ({ page, context }) => {
  await page.goto(`${HARNESS}?db=l07-restore-${Date.now()}`);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-review-independent').click();
  const court = frame(page);
  await expect(court.locator('#example')).toBeHidden();
  await context.setOffline(true);
  await court.locator('[data-ga-action="review-plan-valid"] circle').tap();
  await expect.poll(() => page.evaluate(async () => (window as any).__BK_HOST__.readSaved())?.then((saved: any) => ({ levelId: saved?.levelId, phase: saved?.phase, stage: saved?.stage, hadError: saved?.taskAttempts?.hadError }))).toEqual({ levelId: 'G06-10-02-L07', phase: 'independent', stage: 'review-compare', hadError: true });
  await page.locator('#pause').click();
  const saved = await page.evaluate(() => (window as any).__BK_HOST__.readSaved());
  expect(saved.levelId).toBe('G06-10-02-L07');
  expect(saved.phase).toBe('independent');
  expect(saved.stage).toBe('review-compare');
  expect(saved.taskAttempts.hadError).toBe(true);

  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(court.locator('#example')).toBeHidden();
  await expect(court.locator('#step-tag')).toHaveText('ÖNERİLERİ KARŞILAŞTIR');
  await court.locator('[data-ga-action="review-plan-flawed"] circle').tap();
  await court.locator('[data-ga-action="review-defender-opponent-3"]').tap();
  await court.locator('[data-player="player-2"]').tap();
  await court.locator('[data-zone="open"]').tap();
  await court.locator('#next').tap();
  await court.locator('[data-reason="safe"]').tap();
  await court.locator('#next').tap();
  const completion = await page.evaluate(() => (window as any).__BK_HOST__.observed.filter((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L07').at(-1)?.payload);
  expect(completion.phase).toBe('independent');
  expect(completion.tasksIndependentCorrect).toBe(0);
});

test('L07 independent board controls support keyboard activation for diagnosis and repair', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-review-independent').click();
  const court = frame(page);
  const flawed = court.locator('[data-ga-action="review-plan-flawed"]');
  await expect(flawed).toHaveAttribute('role', 'button');
  await flawed.focus();
  await flawed.press('Enter');
  const blocker = court.locator('[data-ga-action="review-defender-opponent-3"]');
  await expect(court.locator('[data-ga-action^="review-defender-"]').first()).toBeFocused();
  await expect(blocker).toHaveAttribute('tabindex', '0');
  await blocker.focus();
  await blocker.press('Space');
  const receiver = court.locator('[data-player="player-2"]');
  await expect(receiver).toBeFocused();
  await receiver.focus();
  await receiver.press('Enter');
  const openZone = court.locator('[data-zone="open"]');
  await expect(court.locator('[data-zone]').first()).toBeFocused();
  await openZone.focus();
  await openZone.press('Space');
  const apply = court.locator('#next');
  await expect(apply).toBeFocused();
  await apply.focus();
  await apply.press('Enter');
  await expect(court.locator('#reason-check')).toBeVisible();
  await expect(court.locator('#step-tag')).toHaveText('BAĞIMSIZ · AÇIKLA');
  await expect(court.locator('[data-reason="safe"]')).toBeFocused();
});

test('L08 independent board controls support keyboard activation through explanation', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-open-space-independent').click();
  const court = frame(page);
  const receiver = court.locator('[data-player="player-2"]');
  await expect(receiver).toHaveAttribute('role', 'button');
  await receiver.focus();
  await receiver.press('Enter');
  const openZone = court.locator('[data-zone="open"]');
  await expect(court.locator('[data-zone]').first()).toBeFocused();
  await openZone.press('Space');
  const apply = court.locator('#next');
  await expect(apply).toBeFocused();
  await apply.press('Enter');
  await expect(court.locator('#reason-check')).toBeVisible();
  const reason = court.locator('[data-reason="safe"]');
  await expect(reason).toBeFocused();
  await reason.press('Space');
  await expect(court.locator('#feedback')).toContainText('güvenli çizgi topu alıcıya ulaştırdı');
  await expect(apply).toBeFocused();
  await apply.press('Enter');
  await expect(court.locator('#complete-title')).toHaveText('Yeni saha planını kurdun.');
  await expect.poll(() => page.evaluate(() => (window as any).__BK_HOST__.observed.filter((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L08').at(-1)?.payload?.phase)).toBe('independent');
  const finished = await page.evaluate(() => (window as any).__BK_HOST__.observed.filter((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L08').at(-1)?.payload);
  expect(finished.tasksIndependentCorrect).toBe(1);
});

test('L08 pass receiver and open-space choices persist offline before pause', async ({ page, context }) => {
  await page.goto(`${HARNESS}?db=l08-immediate-save-${Date.now()}`);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-open-space-independent').click();
  const court = frame(page);
  await expect(court.locator('#task-title')).toHaveText('Yeni saha diyagramında plan kur');
  await context.setOffline(true);
  await court.locator('[data-player="player-2"]').tap();
  await expect.poll(() => page.evaluate(async () => (window as any).__BK_HOST__.readSaved())?.then((saved: any) => ({ levelId: saved?.levelId, phase: saved?.phase, stage: saved?.stage, selectedPlayerId: saved?.selectedPlayerId }))).toEqual({ levelId: 'G06-10-02-L08', phase: 'independent', stage: 'space', selectedPlayerId: 'player-2' });
  await court.locator('[data-zone="open"]').tap();
  await expect.poll(() => page.evaluate(async () => (window as any).__BK_HOST__.readSaved())?.then((saved: any) => ({ stage: saved?.stage, selectedPlayerId: saved?.selectedPlayerId, selectedZoneId: saved?.selectedZoneId }))).toEqual({ stage: 'execute', selectedPlayerId: 'player-2', selectedZoneId: 'open' });
  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(court.locator('#task-title')).toHaveText('Yeni saha diyagramında plan kur');
  await expect(court.locator('#step-tag')).toHaveText('UYGULA VE GÖZLE');
  const restored = await court.locator('#court').evaluate(() => (window as any).__GA__.snapshot());
  expect(restored.levelId).toBe('G06-10-02-L08');
  expect(restored.stage).toBe('execute');
  expect(restored.selectedPlayerId).toBe('player-2');
  expect(restored.selectedZoneId).toBe('open');
});

test('L08 receiver and movement targets show focus, then finish by touch taps', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-open-space-independent').click();
  const court = frame(page);
  const receiver = court.locator('[data-player="player-2"]');
  await receiver.focus();
  await expect.poll(() => receiver.locator('.athlete-halo').evaluate((node) => getComputedStyle(node).strokeWidth)).toBe('8px');

  const openZone = court.locator('[data-zone="open"]');
  await openZone.focus();
  await expect.poll(() => openZone.locator('circle').evaluate((node) => getComputedStyle(node).strokeWidth)).toBe('9px');

  await receiver.tap();
  await openZone.tap();
  await court.locator('#next').tap();
  await court.locator('[data-reason="safe"]').tap();
  await expect(court.locator('#feedback')).toContainText('güvenli çizgi topu alıcıya ulaştırdı');
  await expect.poll(() => page.evaluate(() => (window as any).__BK_HOST__.observed.filter((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L08').at(-1)?.payload?.phase)).toBe('independent');
});

test('SDK init startLevelId can launch L08 directly', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready');
  const court = frame(page);
  await expect(court.locator('#opening')).toBeVisible();
  await page.locator('#init-open-space-independent').click();
  await expect(court.locator('#task-title')).toHaveText('Yeni saha diyagramında plan kur');
  await expect(court.locator('[data-player="player-2"]')).toHaveAttribute('role', 'button');
});

test('SDK start and init routes launch the L09 5v5 movement board', async ({ page }) => {
  await page.goto(HARNESS);
  await expect(page.locator('#state')).toContainText('SDK ready; 9 levels');
  let court = frame(page);
  await expect(court.locator('#opening')).toBeVisible();
  await page.locator('#start-movement').click();
  await expect(court.locator('#task-title')).toHaveText('Hareketle pas hattı aç');
  await expect(court.locator('[data-move-target="covered-lane"]')).toBeVisible();
  await expect(court.locator('[data-move-target="open-lane"]')).toBeVisible();
  expect(await court.locator('[data-team="era"]').count()).toBe(5);
  expect(await court.locator('[data-team="opponent"]').count()).toBe(5);

  await page.reload();
  await expect(page.locator('#state')).toContainText('SDK ready; 9 levels');
  court = frame(page);
  await page.locator('#init-movement').click();
  await expect(court.locator('#task-title')).toHaveText('Hareketle pas hattı aç');
  await expect(court.locator('[data-move-target="covered-lane"]')).toBeVisible();
  expect(await court.locator('[data-team="era"]').count()).toBe(5);
  expect(await court.locator('[data-team="opponent"]').count()).toBe(5);
});

test('L09 saves the placed player position and reports zero credit after a repaired pass', async ({ page, context }) => {
  await page.goto(`${HARNESS}?db=l09-move-save-${Date.now()}`);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-movement').click();
  const court = frame(page);
  await context.setOffline(true);
  await court.locator('[data-player="player-4"]').tap();
  await court.locator('[data-move-target="open-lane"]').tap();
  await expect(court.locator('#feedback')).toContainText('yerleşti');
  await expect.poll(() => page.evaluate(async () => (await (window as any).__BK_HOST__.readSaved())?.stage)).toBe('move-receiver');
  const saved = await page.evaluate(() => (window as any).__BK_HOST__.readSaved());
  expect(saved.levelId).toBe('G06-10-02-L09');
  expect(saved.movementTargetId).toBe('open-lane');
  expect(saved.players.find((player: any) => player.id === 'player-4')).toMatchObject({ x: 220, y: 150 });

  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(court.locator('#step-tag')).toHaveText('İKİ HATTI KARŞILAŞTIR');
  await expect(court.locator('[data-player="player-4"]')).toHaveAttribute('transform', /translate\(220 150\)/);
  await expect(court.locator('.movement-label.candidate')).toHaveText(['A', 'B']);
  await expect(court.locator('[data-lane-preview]')).toHaveCount(2);

  await court.locator('[data-player="player-3"]').tap();
  await expect(court.locator('#feedback')).toContainText('Rakip 7');
  await court.locator('[data-player="player-4"]').tap();
  await court.locator('#next').tap();
  await expect(court.locator('#reason-check')).toBeVisible();
  await court.locator('[data-reason="shortcut"]').tap();
  await expect(court.locator('#feedback')).toContainText('En yakın oyuncuyu seçmek yeterli değil');
  await court.locator('[data-reason="safe"]').tap();

  await expect.poll(() => page.evaluate(() => (window as any).__BK_HOST__.observed
    .filter((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L09').length)).toBe(1);
  const completion = await page.evaluate(() => (window as any).__BK_HOST__.observed
    .findLast((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L09').payload);
  expect(completion).toMatchObject({ phase: 'guided', tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0 });
});

test('L01 saves each pass-plan choice before offline interruption', async ({ page, context }) => {
  await page.goto(`${HARNESS}?db=l01-plan-save-${Date.now()}`);
  await expect(page.locator('#state')).toContainText('SDK ready');
  const court = frame(page);
  await court.locator('#start').click();
  await expect(court.locator('#court-mode')).toContainText('PLANLA');
  await context.setOffline(true);

  await court.locator('[data-player="player-2"]').tap();
  await expect(court.locator('#feedback')).toContainText('Güvenli pas');
  await expect.poll(() => page.evaluate(async () => (await (window as any).__BK_HOST__.readSaved())?.stage)).toBe('space');
  const receiverSaved = await page.evaluate(() => (window as any).__BK_HOST__.readSaved());
  expect(receiverSaved.selectedPlayerId).toBe('player-2');

  await court.locator('[data-zone="open"]').tap();
  await expect(court.locator('#next')).toBeVisible();
  await expect.poll(() => page.evaluate(async () => (await (window as any).__BK_HOST__.readSaved())?.stage)).toBe('execute');
  const planSaved = await page.evaluate(() => (window as any).__BK_HOST__.readSaved());
  expect(planSaved.selectedPlayerId).toBe('player-2');
  expect(planSaved.selectedZoneId).toBe('open');

  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(court.locator('#next')).toBeVisible();
  const restored = await court.locator('#court').evaluate(() => (window as any).__GA__.snapshot());
  expect(restored.stage).toBe('execute');
  expect(restored.selectedPlayerId).toBe('player-2');
  expect(restored.selectedZoneId).toBe('open');
  await context.setOffline(true);
  await court.locator('#next').tap();
  await expect(court.locator('#reason-check')).toBeVisible();
  await expect.poll(() => page.evaluate(async () => (await (window as any).__BK_HOST__.readSaved())?.stage)).toBe('plan-reason-pass');
  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(court.locator('#reason-check')).toBeVisible();
  await court.locator('[data-reason="safe"]').tap();
  await expect(court.locator('#instruction-title')).toHaveText('Koşu takıma nasıl yardım etti?');
  await expect.poll(() => page.evaluate(async () => (await (window as any).__BK_HOST__.readSaved())?.stage)).toBe('plan-reason-space');
  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(court.locator('#instruction-title')).toHaveText('Koşu takıma nasıl yardım etti?');
  await court.locator('[data-reason="safe"]').tap();
  const completed = await court.locator('#court').evaluate(() => (window as any).__GA__.snapshot());
  expect(completed.stage).toBe('complete');
  expect(completed.taskAttempts.hadError).toBe(false);
  const levelCompleted = await page.evaluate(() => (window as any).__BK_HOST__.observed.filter((item: any) => item.type === 'level_completed' && item.payload.levelId === 'G06-10-02-L01').at(-1)?.payload);
  expect(levelCompleted.tasksCorrect).toBe(1);
  expect(levelCompleted.tasksIndependentCorrect).toBe(0);
});

test('L04 saves the applied screen position before offline interruption', async ({ page, context }) => {
  await page.goto(`${HARNESS}?db=l04-screen-save-${Date.now()}`);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-screen').click();
  const court = frame(page);
  await expect(court.locator('#step-tag')).toHaveText('PERDEYİ YERLEŞTİR');
  await context.setOffline(true);

  await court.locator('[data-screen="screen-window"]').tap();
  await expect(court.locator('#feedback')).toContainText('Rakip gecikti');
  await expect.poll(() => page.evaluate(async () => (await (window as any).__BK_HOST__.readSaved())?.stage)).toBe('cut-route');
  const saved = await page.evaluate(() => (window as any).__BK_HOST__.readSaved());
  expect(saved.levelId).toBe('G06-10-02-L04');
  expect(saved.screenPoint).toMatchObject({ x: expect.any(Number), y: expect.any(Number) });

  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(court.locator('[data-screen-cut="true"]')).toBeVisible();
  const restored = await court.locator('#court').evaluate(() => (window as any).__GA__.snapshot());
  expect(restored.stage).toBe('cut-route');
  expect(restored.screenPoint).toMatchObject({ x: expect.any(Number), y: expect.any(Number) });
});

test('L02 saves a dribble step and error immediately while offline', async ({ page, context }) => {
  await page.goto(`${HARNESS}?db=l02-immediate-save-${Date.now()}`);
  await expect(page.locator('#state')).toContainText('SDK ready');
  await page.locator('#start-level').click();
  const court = frame(page);
  await expect(court.locator('#task-title')).toHaveText('Baskıyı okuyup topu sür');
  await context.setOffline(true);

  await court.locator('[data-cell="mid-left"]').tap();
  await expect(court.locator('#progress-label')).toContainText('1 / 7');
  await expect.poll(() => page.evaluate(async () => (await (window as any).__BK_HOST__.readSaved())?.dribbleMoves)).toBe(1);
  await court.locator('[data-cell="north-pressure"]').tap();
  await expect(court.locator('#feedback')).toContainText('forma 5');
  await expect.poll(() => page.evaluate(async () => (await (window as any).__BK_HOST__.readSaved())?.taskAttempts?.hadError)).toBe(true);
  const saved = await page.evaluate(() => (window as any).__BK_HOST__.readSaved());
  expect(saved.levelId).toBe('G06-10-02-L02');
  expect(saved.dribbleMoves).toBe(1);
  expect(saved.taskAttempts.hadError).toBe(true);

  await context.setOffline(false);
  await page.reload();
  await expect(page.locator('#state')).toContainText('saved snapshot loaded');
  await expect(court.locator('#ball-label')).toHaveText('Top sürme hamlesi: 1');
  const restored = await court.locator('#court').evaluate(() => (window as any).__GA__.snapshot());
  expect(restored.dribbleMoves).toBe(1);
  expect(restored.taskAttempts.hadError).toBe(true);
});
