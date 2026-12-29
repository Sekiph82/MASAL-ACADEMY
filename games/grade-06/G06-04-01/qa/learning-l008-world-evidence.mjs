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
  const start = await page.$('[data-action="start"]');
  assert.ok(start, 'opening start control is visible');
  if (touch) await start.tap(); else await start.click();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'responsibility-evidence', turn: 2400, listeningMistakes: 0, announcementPlayed: true, announcementHeard: true }));
  await page.waitForFunction(() => window.__GA__.state().stage === 'responsibility-evidence');
  return errors;
}

async function projectedTarget(page, id) {
  return page.evaluate(targetId => {
    const item = window.__ctx.interactables.find(candidate => candidate.id === targetId);
    if (!item || item.disabled) throw new Error(`Unavailable world hit target: ${targetId}`);
    item.object.updateWorldMatrix(true, false);
    const p = item.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
    const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (p.x + 1) * rect.width / 2, y: rect.top + (1 - p.y) * rect.height / 2, z: p.z };
  }, id);
}

async function clickTarget(page, id, touch = false) {
  const point = await projectedTarget(page, id);
  assert.ok(point.z > -1 && point.z < 1, `${id} projects within the camera depth range`);
  if (touch) await page.touchscreen.tap(point.x, point.y);
  else { await page.mouse.move(point.x, point.y); await page.mouse.click(point.x, point.y); }
}

try {
  const mousePage = await browser.newPage();
  const mouseErrors = await prepare(mousePage);
  await mousePage.screenshot({ path: fileURLToPath(new URL('./level-L008-responsibility-before-1180x820.png', import.meta.url)) });
  const yaw = await mousePage.evaluate(() => window.__ctx.controls.state.yaw);
  await clickTarget(mousePage, 'responsibility-open-shelf-evidence');
  assert.equal(await mousePage.evaluate(() => window.__GA__.state().stage), 'responsibility-evidence', 'one evidence clue cannot advance the level');
  assert.match(await mousePage.$eval('.lesson-panel', element => element.textContent), /Boş rafı gördün/);
  await clickTarget(mousePage, 'responsibility-book-evidence');
  await mousePage.waitForFunction(() => window.__GA__.state().stage === 'responsibility-infer');
  assert.equal(await mousePage.evaluate(() => window.__ctx.controls.state.yaw), yaw, 'answer taps do not rotate the camera');
  await clickTarget(mousePage, 'responsibility-open-shelf-evidence');
  await mousePage.waitForFunction(() => window.__GA__.state().stage === 'responsibility-complete');
  const worldResult = await mousePage.evaluate(() => ({
    deskBooksVisible: window.__ctx.scene.getObjectByName('responsibility-books-on-desk')?.visible,
    shelfBooksVisible: window.__ctx.scene.getObjectByName('responsibility-books-on-shelf')?.visible,
    readyMarkerVisible: window.__ctx.scene.getObjectByName('responsibility-room-ready-medallion')?.visible,
  }));
  assert.deepEqual(worldResult, { deskBooksVisible: false, shelfBooksVisible: true, readyMarkerVisible: true }, 'the inferred action changes the room state');
  await mousePage.screenshot({ path: fileURLToPath(new URL('./level-L008-responsibility-after-1180x820.png', import.meta.url)) });
  assert.deepEqual(mouseErrors, []);
  await mousePage.close();

  const touchPage = await browser.newPage();
  const touchErrors = await prepare(touchPage, true);
  const touchYaw = await touchPage.evaluate(() => window.__ctx.controls.state.yaw);
  await clickTarget(touchPage, 'responsibility-book-evidence', true);
  assert.equal(await touchPage.evaluate(() => window.__GA__.state().stage), 'responsibility-evidence', 'one touch clue cannot advance the level');
  await clickTarget(touchPage, 'responsibility-open-shelf-evidence', true);
  await touchPage.waitForFunction(() => window.__GA__.state().stage === 'responsibility-infer');
  assert.equal(await touchPage.evaluate(() => window.__ctx.controls.state.yaw), touchYaw, 'touch answer does not rotate the camera');
  await clickTarget(touchPage, 'responsibility-open-shelf-evidence', true);
  await touchPage.waitForFunction(() => window.__GA__.state().stage === 'responsibility-complete');
  assert.deepEqual(touchErrors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L008', mouse: 'table and open-shelf evidence required; shelf inference changes room state; camera fixed', touch: 'two evidence hits and shelf action advance; camera fixed', screenshots: ['level-L008-responsibility-before-1180x820.png', 'level-L008-responsibility-after-1180x820.png'], mouseErrors, touchErrors }));
} finally {
  await browser.close();
}
