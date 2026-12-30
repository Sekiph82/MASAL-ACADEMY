import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const gameUrl = process.env.GAME_URL || 'http://127.0.0.1:8765/index.html?q=low';

async function action(page, id, touch = false) {
  const selector = `[data-ga-action="${id}"]`;
  await page.waitForSelector(selector, { visible: true, timeout: 10000 });
  if (touch) await (await page.$(selector)).tap();
  else await (await page.$(selector)).click();
}

async function reachTopicAnswer(page, touch = false) {
  await page.goto(gameUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  if (touch) await (await page.$('[data-action="start"]')).tap();
  else await (await page.$('[data-action="start"]')).click();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await page.waitForFunction(() => !document.querySelector('.lesson-panel')?.hidden);
  await worldTap(page, 'deskLamp', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-event');
  await worldTap(page, 'topic-route-assembly', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-evidence');
  await worldTap(page, 'topic-route-assembly', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'complete');
  await worldTap(page, 'classroom-prediction-start', touch);
  await worldTap(page, 'classroom-paired-desks-clue', touch);
  await worldTap(page, 'classroom-question-cards-clue', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-predict');
  await worldTap(page, 'classroom-paired-desks-clue', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-complete');
  await action(page, 'start-visitor-prediction', touch);
  await worldTap(page, 'visitor-school-bell', touch);
  await worldTap(page, 'visitor-guide-world-evidence-new-student', touch);
  await worldTap(page, 'visitor-guide-world-evidence-garden-map', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-predict');
  await worldTap(page, 'visitor-guide-world-evidence-garden-map', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-complete');
  await worldTap(page, 'visitor-announcement-board', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-ready');
  await action(page, 'play-school-announcement', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-playing');
  await page.waitForFunction(() => window.__ctx.lessonAnnouncementAudio.readyState >= 2, { timeout: 10000 });
  await page.evaluate(() => {
    window.__ctx.lessonAnnouncementAudio.pause();
    window.__ctx.lessonAnnouncementAudio.dispatchEvent(new Event('ended'));
  });
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-answer');
  await page.waitForFunction(() => window.__ctx.interactables.find(item => item.id === 'topic-route-assembly')?.disabled === false);
}

async function projectedTarget(page, id) {
  return page.evaluate((targetId) => {
    const ctx = window.__ctx;
    const item = ctx.interactables.find(row => row.id === targetId);
    if (!item || item.disabled) throw new Error(`World route is missing or disabled: ${targetId}`);
    item.object.updateWorldMatrix(true, false);
    const point = item.object.getWorldPosition(new ctx.THREE.Vector3()).project(ctx.camera);
    const rect = ctx.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (point.x + 1) * rect.width / 2, y: rect.top + (1 - point.y) * rect.height / 2, z: point.z };
  }, id);
}

async function worldTap(page, id, touch = false) {
  const point = await projectedTarget(page, id);
  assert.ok(point.z > -1 && point.z < 1, `${id} is within camera depth range`);
  if (touch) await page.touchscreen.tap(point.x, point.y);
  else { await page.mouse.move(point.x, point.y); await page.mouse.click(point.x, point.y); }
}

async function reachDetailsTime(page, touch = false) {
  await action(page, 'start-guided-listening-details', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-ready');
  await action(page, 'play-details-announcement', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-playing');
  await page.waitForFunction(() => window.__ctx.lessonAnnouncementAudio.readyState >= 2, { timeout: 10000 });
  await page.evaluate(() => {
    window.__ctx.lessonAnnouncementAudio.pause();
    window.__ctx.lessonAnnouncementAudio.dispatchEvent(new Event('ended'));
  });
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-time');
  await page.waitForFunction(() => window.__ctx.interactables.find(item => item.id === 'detail-time-9')?.disabled === false);
}

async function reachTransferTime(page, touch = false) {
  await action(page, 'start-independent-listening-transfer', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-ready');
  await action(page, 'play-republic-day-announcement', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-playing');
  await page.waitForFunction(() => window.__ctx.lessonTransferAudio.readyState >= 2, { timeout: 10000 });
  await page.evaluate(() => {
    window.__ctx.lessonTransferAudio.pause();
    window.__ctx.lessonTransferAudio.dispatchEvent(new Event('ended'));
  });
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-time');
  await page.waitForFunction(() => window.__ctx.interactables.find(item => item.id === 'transfer-time-10')?.disabled === false);
}

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await reachTopicAnswer(page);
  const yaw = await page.evaluate(() => window.__ctx.controls.state.yaw);
  const wrong = await projectedTarget(page, 'topic-route-library');
  assert.ok(wrong.z < 1, 'library station is in camera view');
  await page.mouse.move(wrong.x, wrong.y);
  await page.mouse.click(wrong.x, wrong.y);
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'listening-topic-answer', 'wrong route keeps dispatch task open');
  assert.match(await page.$eval('.lesson-panel', element => element.innerText), /asıl etkinliğini bul/i, 'wrong route explains whole topic versus one detail');
  const right = await projectedTarget(page, 'topic-route-assembly');
  await page.mouse.move(right.x, right.y);
  await page.mouse.click(right.x, right.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-complete');
  assert.equal(await page.evaluate(() => window.__ctx.controls.state.yaw), yaw, 'answer clicks do not rotate the camera');
  await reachDetailsTime(page);
  const wrongTime = await projectedTarget(page, 'detail-time-8');
  await page.mouse.move(wrongTime.x, wrongTime.y);
  await page.mouse.click(wrongTime.x, wrongTime.y);
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'listening-details-time', 'wrong time keeps the plan open');
  const rightTime = await projectedTarget(page, 'detail-time-9');
  await page.mouse.move(rightTime.x, rightTime.y);
  await page.mouse.click(rightTime.x, rightTime.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-place');
  const wrongPlace = await projectedTarget(page, 'detail-place-library');
  await page.mouse.move(wrongPlace.x, wrongPlace.y);
  await page.mouse.click(wrongPlace.x, wrongPlace.y);
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'listening-details-place', 'wrong place keeps the plan open');
  const rightPlace = await projectedTarget(page, 'detail-place-hall');
  await page.mouse.move(rightPlace.x, rightPlace.y);
  await page.mouse.click(rightPlace.x, rightPlace.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-complete');
  assert.equal(await page.evaluate(() => window.__ctx.controls.state.yaw), yaw, 'answer clicks do not rotate the camera');
  await page.screenshot({ path: fileURLToPath(new URL('./level-L005-schedule-1180x820.png', import.meta.url)) });
  await reachTransferTime(page);
  const wrongTransferTime = await projectedTarget(page, 'transfer-time-9');
  await page.mouse.move(wrongTransferTime.x, wrongTransferTime.y);
  await page.mouse.click(wrongTransferTime.x, wrongTransferTime.y);
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'listening-transfer-time', 'wrong transfer time keeps the plan open');
  const correctTransferTime = await projectedTarget(page, 'transfer-time-10');
  await page.mouse.move(correctTransferTime.x, correctTransferTime.y);
  await page.mouse.click(correctTransferTime.x, correctTransferTime.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-place');
  const wrongTransferPlace = await projectedTarget(page, 'transfer-place-hall');
  await page.mouse.move(wrongTransferPlace.x, wrongTransferPlace.y);
  await page.mouse.click(wrongTransferPlace.x, wrongTransferPlace.y);
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'listening-transfer-place', 'wrong transfer place keeps the plan open');
  const correctTransferPlace = await projectedTarget(page, 'transfer-place-garden');
  await page.mouse.move(correctTransferPlace.x, correctTransferPlace.y);
  await page.mouse.click(correctTransferPlace.x, correctTransferPlace.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-item');
  const wrongTransferItem = await projectedTarget(page, 'transfer-item-notebook');
  await page.mouse.move(wrongTransferItem.x, wrongTransferItem.y);
  await page.mouse.click(wrongTransferItem.x, wrongTransferItem.y);
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'listening-transfer-item', 'wrong transfer item keeps the plan open');
  const correctTransferItem = await projectedTarget(page, 'transfer-item-banner');
  await page.mouse.move(correctTransferItem.x, correctTransferItem.y);
  await page.mouse.click(correctTransferItem.x, correctTransferItem.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-complete');
  await page.screenshot({ path: fileURLToPath(new URL('./level-L006-transfer-board-1180x820.png', import.meta.url)) });
  assert.deepEqual(errors, []);

  const touchPage = await browser.newPage();
  await touchPage.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const touchErrors = [];
  touchPage.on('pageerror', error => touchErrors.push(error.message));
  await reachTopicAnswer(touchPage, true);
  const touchYaw = await touchPage.evaluate(() => window.__ctx.controls.state.yaw);
  const touchPoint = await projectedTarget(touchPage, 'topic-route-assembly');
  await touchPage.touchscreen.tap(touchPoint.x, touchPoint.y);
  await touchPage.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-complete');
  assert.equal(await touchPage.evaluate(() => window.__ctx.controls.state.yaw), touchYaw, 'touch answer does not rotate the camera');
  await reachDetailsTime(touchPage, true);
  const touchTime = await projectedTarget(touchPage, 'detail-time-9');
  await touchPage.touchscreen.tap(touchTime.x, touchTime.y);
  await touchPage.waitForFunction(() => window.__GA__.state().stage === 'listening-details-place');
  const touchPlace = await projectedTarget(touchPage, 'detail-place-hall');
  await touchPage.touchscreen.tap(touchPlace.x, touchPlace.y);
  await touchPage.waitForFunction(() => window.__GA__.state().stage === 'listening-details-complete');
  assert.equal(await touchPage.evaluate(() => window.__ctx.controls.state.yaw), touchYaw, 'touch answer does not rotate the camera');
  await reachTransferTime(touchPage, true);
  for (const [id, stage] of [
    ['transfer-time-10', 'listening-transfer-place'],
    ['transfer-place-garden', 'listening-transfer-item'],
    ['transfer-item-banner', 'listening-transfer-complete']
  ]) {
    const point = await projectedTarget(touchPage, id);
    await touchPage.touchscreen.tap(point.x, point.y);
    await touchPage.waitForFunction(expected => window.__GA__.state().stage === expected, {}, stage);
  }
  assert.equal(await touchPage.evaluate(() => window.__ctx.controls.state.yaw), touchYaw, 'touch transfer answers do not rotate the camera');
  assert.deepEqual(touchErrors, []);
  console.log(JSON.stringify({ pass: true, levels: ['G06-04-01-L004', 'G06-04-01-L005', 'G06-04-01-L006'], mechanics: ['route a whole announcement to a school station', 'place guided time and place details', 'independently construct a new three-detail event plan'], mouse: 'wrong and correct topic, time, place and object choices', touch: 'correct assembly, time, place, event time, place and object', cameraFixed: true, errors, touchErrors }));
} finally {
  await browser.close();
}
