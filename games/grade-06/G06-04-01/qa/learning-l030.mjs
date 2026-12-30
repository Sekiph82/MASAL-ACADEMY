import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { join } from 'node:path';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  async function tapWorldOn(activePage, targetId) {
    const point = await activePage.evaluate((id) => {
      const target = window.__ctx.interactables.find((item) => item.id === id);
      if (!target || target.disabled) throw new Error(`World target unavailable: ${id}`);
      target.object.updateWorldMatrix(true, false);
      const projected = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
      return { x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2, z: projected.z };
    }, targetId);
    assert.ok(point.z < 1, `${targetId} projects into the camera`);
    await activePage.mouse.click(point.x, point.y);
  }
  async function tapWorld(targetId) { return tapWorldOn(page, targetId); }
  async function beginTransferOn(activePage, turn) {
    const restored = await activePage.evaluate((nextTurn) => {
      const snap = window.__GA__.snapshot();
      const ok = window.__GA__.restore({ ...snap, stage: 'vocabulary-model-ready', turn: nextTurn, listeningMistakes: 0 });
      return { ok, currentStage: snap.stage, currentTurn: snap.turn, logLength: snap.log?.length, stageInSnapshot: snap.lessonVersion, seed: snap.seed, keys: Object.keys(snap) };
    }, turn);
    if (!restored.ok) console.log(`Restore diagnostic: ${JSON.stringify(restored)}`);
    assert.equal(restored.ok, true);
    await activePage.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-ready');
    await tapWorldOn(activePage, 'reading-notice-world-inspect');
    await activePage.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-topic');
    await tapWorldOn(activePage, 'reading-notice-world-classify-guide-as-helpful-school-role');
    await activePage.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-meaning');
    await tapWorldOn(activePage, 'reading-notice-world-match-guide-word-to-context-meaning');
    await activePage.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-complete');
    await (await activePage.$('[data-ga-action="start-guided-support-vocabulary-task"]')).tap();
    await activePage.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-guided-ready');
    await tapWorldOn(activePage, 'reading-notice-world-inspect');
    await activePage.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-guided-word');
    await tapWorldOn(activePage, 'reading-notice-world-choose-support-for-helping-a-team');
    await activePage.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-guided-meaning');
    await tapWorldOn(activePage, 'reading-notice-world-match-support-to-helping-a-teammate');
    await activePage.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-guided-complete');
    await (await activePage.$('[data-ga-action="start-independent-vocabulary-transfer"]')).tap();
    await activePage.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-transfer-ready' && window.__ctx.lessonLocation === 'classroom');
  }

  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4190/?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await beginTransferOn(page, 3400);
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L030-opening-1400x876.png') });
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-transfer-role');
  await tapWorld('reading-notice-world-choose-leads-for-organizing-volunteers');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-transfer-application');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L030-active-1400x876.png') });
  await tapWorld('reading-notice-world-apply-leads-to-new-team-context');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-transfer-complete' && window.__GA__.state().listeningMistakes === 0);
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L030-complete-1400x876.png') });

  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await beginTransferOn(page, 3400);
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-transfer-role');
  await tapWorld('reading-notice-world-choose-celebrates-for-organizing-volunteers');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-transfer-role' && window.__GA__.state().listeningMistakes === 1);
  await tapWorld('reading-notice-world-choose-leads-for-organizing-volunteers');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-transfer-application');
  await tapWorld('reading-notice-world-apply-supports-to-new-team-context');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-transfer-application' && window.__GA__.state().listeningMistakes === 2);
  await tapWorld('reading-notice-world-apply-leads-to-new-team-context');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-transfer-complete' && window.__GA__.state().listeningMistakes === 2);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, route: 'L030 inspect a volunteer team → infer lead from role/action → transfer to a new presentation team', cleanWorldDecisions: ['Nisa leads the volunteer team', 'Mira leads the group and sets its order'], repairedMistakes: 2, firstTryIndependentRouteOnly: true, input: 'projected pointer clicks in Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
}
