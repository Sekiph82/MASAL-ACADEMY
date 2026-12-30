import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

const require = createRequire(resolve('games/grade-06/G06-04-01/source/package.json'));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'],
});

async function projectedTarget(page, id) {
  return page.evaluate((targetId) => {
    const ctx = window.__ctx;
    const item = ctx.interactables.find((row) => row.id === targetId);
    if (!item || item.disabled) throw new Error(`Missing/disabled intonation target: ${targetId}`);
    const point = item.object.getWorldPosition(new ctx.THREE.Vector3()).project(ctx.camera);
    const rect = ctx.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (point.x + 1) * rect.width / 2, y: rect.top + (1 - point.y) * rect.height / 2, z: point.z };
  }, id);
}

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4189/?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 120000 });
  await page.tap('[data-action="start"]');
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  const restored = await page.evaluate(() => {
    const api = window.__GA__;
    const snapshot = api.snapshot();
    Object.assign(snapshot, { stage: 'visitor-guide-complete', turn: 1000, announcementPlayed: true, announcementHeard: true, listeningMistakes: 0 });
    return api.restore(snapshot);
  });
  assert.equal(restored, true, 'isolated fixture resumes before L013');

  await page.tap('[data-ga-action="start-permission-request-model"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'permission-request-ready');
  await page.tap('[data-ga-action="play-permission-request-model"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'permission-request-playing');
  await page.evaluate(() => {
    window.__ctx.lessonPositiveStatementAudio.pause();
    window.__ctx.lessonPositiveStatementAudio.dispatchEvent(new Event('ended'));
  });
  await page.waitForFunction(() => window.__GA__.state().stage === 'permission-request-statement-contour');
  const wrongStatement = await projectedTarget(page, 'positive-statement-world-rising-contour');
  await page.touchscreen.tap(wrongStatement.x, wrongStatement.y);
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('positive-statement-feedback-rising-contour').material.color.getHexString()), 'd45c55');
  const fallingStatement = await projectedTarget(page, 'positive-statement-world-falling-contour');
  await page.touchscreen.tap(fallingStatement.x, fallingStatement.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'permission-request-question-ready');

  await page.tap('[data-ga-action="play-permission-question-intonation-model"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'permission-request-question-playing');
  await page.evaluate(() => {
    window.__ctx.lessonPermissionRequestAudio.pause();
    window.__ctx.lessonPermissionRequestAudio.dispatchEvent(new Event('ended'));
  });
  await page.waitForFunction(() => window.__GA__.state().stage === 'permission-request-question-contour');
  const risingQuestion = await projectedTarget(page, 'positive-statement-world-rising-contour');
  await page.touchscreen.tap(risingQuestion.x, risingQuestion.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'permission-request-complete');
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('positive-statement-feedback-rising-contour').material.color.getHexString()), '3f9a69');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({
    pass: true,
    level: 'G06-04-01-L013',
    checks: ['statement audio then falling contour', 'wrong contour remains retryable with red board feedback', 'permission-question audio then rising contour', '3D touch selection completes the model'],
    device: 'Windows Chrome Android-touch emulation; audio-ended events simulated; not physical Android',
    viewport: '1400x876 DPR 1',
    errors,
  }));
} finally {
  await browser.close();
}
