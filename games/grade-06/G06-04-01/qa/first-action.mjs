import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']
});
try {
  const page = await browser.newPage();
  await page.setViewport({width: 1180, height: 820, deviceScaleFactor: 1, isMobile: true, hasTouch: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4189/?q=low', {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => window.__APP_READY__, {timeout: 120000});
  await page.waitForSelector('[data-action="start"]', {visible: true});
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !document.querySelector('.lesson-panel').hidden);
  await page.waitForSelector('[data-ga-action="use-desk-lamp"]', {visible: true});
  const before = await page.evaluate(() => ({
    stage: window.__GA__.state().stage,
    bedLampOn: window.__ctx.lights.lampState.bed,
    legal: window.__GA__.legalActions().map(action => action.id),
    target: document.querySelector('[data-ga-prompt]')?.innerText,
    camera: {position: window.__ctx.controls.state.pos.toArray(), yaw:window.__ctx.controls.state.yaw, pitch:window.__ctx.controls.state.pitch},
    lamp: window.__ctx.interactables.find(item => item.id === 'deskLamp')?.object.getWorldPosition(new window.__ctx.THREE.Vector3()).toArray(),
    deskDistance: (() => { const lamp=window.__ctx.interactables.find(item => item.id === 'deskLamp')?.object.getWorldPosition(new window.__ctx.THREE.Vector3()); return lamp && window.__ctx.controls.state.pos.distanceTo(lamp); })(),
    bedsideDistance: (() => { const lamp=window.__ctx.interactables.find(item => item.id === 'bedLamp')?.object.getWorldPosition(new window.__ctx.THREE.Vector3()); return lamp && window.__ctx.controls.state.pos.distanceTo(lamp); })(),
    box: (() => { const r = document.querySelector('[data-touch-action="use"]')?.getBoundingClientRect(); return r && {width:r.width,height:r.height}; })()
  }));
  assert.equal(before.stage, 'find-lamp');
  assert.ok(before.legal.includes('use-desk-lamp'));
  assert.ok(before.box?.width >= 48 && before.box?.height >= 48, 'tablet Use control remains a usable touch target');
  assert.match(await page.$eval('[aria-label="İngilizce öğrenme"]', el => el.innerText), /Turn on the desk lamp/);
  console.log('before-action', JSON.stringify(before));
  await page.evaluate(() => window.__ctx.interactables.find(item => item.id === 'bedLamp').onUse(window.__ctx));
  const afterBedside = await page.evaluate(() => ({stage:window.__GA__.state().stage, bedLampOn:window.__ctx.lights.lampState.bed, deskLampOn:window.__ctx.lights.lampState.desk}));
  assert.equal(afterBedside.stage, 'find-lamp', 'bedside lamp must not advance the desk-lamp lesson');
  assert.equal(afterBedside.bedLampOn, before.bedLampOn, 'bedside lamp stays unchanged while it is not the requested lesson object');
  assert.equal(afterBedside.deskLampOn, false, 'bedside lamp interaction cannot turn on the desk lamp');
  await (await page.$('[data-touch-action="use"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-event', {timeout: 5000});
  const after = await page.evaluate(() => ({stage: window.__GA__.state().stage, lessonLocation: window.__ctx.lessonLocation}));
  assert.equal(after.stage, 'match-event', 'the same desk lamp interaction advances the lesson');
  assert.equal(after.lessonLocation, 'classroom', 'the first action opens the school clue scene');
  await page.waitForFunction(() => window.__ctx.lessonLocation === 'classroom'
    && window.__ctx.interactables.find(item => item.id === 'topic-route-assembly')?.disabled === false);
  const project = async (id) => page.evaluate((targetId) => {
    const ctx = window.__ctx;
    const item = ctx.interactables.find(row => row.id === targetId);
    if (!item || item.disabled) throw new Error(`Missing or disabled topic clue: ${targetId}`);
    const point = item.object.getWorldPosition(new ctx.THREE.Vector3()).project(ctx.camera);
    const rect = ctx.renderer.domElement.getBoundingClientRect();
    return {x: rect.left + (point.x + 1) * rect.width / 2, y: rect.top + (1 - point.y) * rect.height / 2, z: point.z};
  }, id);
  const wrong = await project('topic-route-library');
  assert.ok(wrong.z < 1, 'the classroom library clue is visible in the 3D world');
  await page.mouse.move(wrong.x, wrong.y);
  await page.mouse.click(wrong.x, wrong.y);
  await page.waitForFunction(() => window.__GA__.state().mistakes === 1);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'match-event', 'a wrong world clue leaves the choice recoverable');
  const right = await project('topic-route-assembly');
  await page.mouse.move(right.x, right.y);
  await page.mouse.click(right.x, right.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-evidence');
  assert.equal(await page.evaluate(() => window.__ctx.lessonLocation), 'classroom', 'the first clue choice keeps the learner in the classroom world');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({pass:true, before, after, worldWrongChoice:'retryable', worldCorrectChoice:'advanced-to-evidence', location:'classroom', errors}));
} finally { await browser.close(); }
