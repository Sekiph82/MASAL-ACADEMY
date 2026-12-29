import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });

async function prepare(page, touch = false) {
  await page.setViewport({ width: touch ? 1400 : 1180, height: touch ? 876 : 820, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8770/index.html?q=low', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).click();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'leader-class-list', turn: 2600, listeningMistakes: 0, announcementPlayed: true, announcementHeard: true }));
  await page.waitForFunction(() => window.__GA__.state().stage === 'leader-class-list');
  await page.waitForFunction(() => window.__ctx.interactables.find(item => item.id === 'class-leader-list-evidence')?.disabled === false);
  return errors;
}

async function tapTarget(page, id, touch = false) {
  const point = await page.evaluate(targetId => {
    const item = window.__ctx.interactables.find(candidate => candidate.id === targetId);
    if (!item || item.disabled) throw new Error(`Unavailable world target: ${targetId}`);
    item.object.updateWorldMatrix(true, false);
    const projected = item.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
    const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2, z: projected.z };
  }, id);
  assert.ok(point.z > -1 && point.z < 1, `${id} is in camera depth range`);
  if (touch) await page.touchscreen.tap(point.x, point.y);
  else { await page.mouse.move(point.x, point.y); await page.mouse.click(point.x, point.y); }
}

try {
  const mousePage = await browser.newPage();
  const mouseErrors = await prepare(mousePage);
  await mousePage.screenshot({ path: fileURLToPath(new URL('./level-L009-opening-1180x820.png', import.meta.url)) });
  const yaw = await mousePage.evaluate(() => window.__ctx.controls.state.yaw);
  await (await mousePage.$('[data-ga-action="class-leader-check-lunch-tray"]')).click();
  assert.equal(await mousePage.evaluate(() => window.__GA__.state().stage), 'leader-class-list', 'a wrong panel answer stays in the current task');
  await tapTarget(mousePage, 'class-leader-list-evidence');
  await mousePage.waitForFunction(() => window.__GA__.state().stage === 'leader-flag');
  assert.equal(await mousePage.evaluate(() => window.__ctx.classroomRoot.getObjectByName('class-leader-list-checked').visible), true, 'the board marks the checked class list');
  assert.equal(await mousePage.evaluate(() => window.__ctx.classroomRoot.getObjectByName('class-leader-flag-taken').visible), false, 'the flag is not marked before it is selected');
  await mousePage.waitForFunction(() => window.__ctx.interactables.find(item => item.id === 'class-leader-flag-evidence')?.disabled === false);
  await tapTarget(mousePage, 'class-leader-flag-evidence');
  await mousePage.waitForFunction(() => window.__GA__.state().stage === 'leader-order');
  assert.deepEqual(await mousePage.evaluate(() => ({
    list: window.__ctx.classroomRoot.getObjectByName('class-leader-list-checked').visible,
    flag: window.__ctx.classroomRoot.getObjectByName('class-leader-flag-taken').visible
  })), { list: true, flag: true }, 'the board visibly records both selected clues');
  assert.equal(await mousePage.evaluate(() => window.__ctx.controls.state.yaw), yaw, 'world selections do not rotate the camera');
  await mousePage.screenshot({ path: fileURLToPath(new URL('./level-L009-evidence-selected-1180x820.png', import.meta.url)) });
  assert.deepEqual(mouseErrors, []);
  await mousePage.close();

  const touchPage = await browser.newPage();
  const touchErrors = await prepare(touchPage, true);
  const touchYaw = await touchPage.evaluate(() => window.__ctx.controls.state.yaw);
  await tapTarget(touchPage, 'class-leader-list-evidence', true);
  await touchPage.waitForFunction(() => window.__GA__.state().stage === 'leader-flag');
  await tapTarget(touchPage, 'class-leader-flag-evidence', true);
  await touchPage.waitForFunction(() => window.__GA__.state().stage === 'leader-order');
  assert.equal(await touchPage.evaluate(() => window.__ctx.controls.state.yaw), touchYaw, 'world touch selections do not rotate the camera');
  assert.deepEqual(touchErrors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L009', mouse: 'wrong panel choice remains recoverable; physical class-list and flag clicks advance sequential tasks', touch: 'physical class-list and flag taps advance sequential tasks', camera: 'yaw stable', errors: [...mouseErrors, ...touchErrors], screenshots: ['level-L009-opening-1180x820.png', 'level-L009-evidence-selected-1180x820.png'], device: 'Chromium desktop mouse and touch emulation, not physical SM-X810' }));
} finally {
  await browser.close();
}
