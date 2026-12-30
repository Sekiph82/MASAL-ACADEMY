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
  const cueBox = await page.$eval('[data-ga-prompt="use-desk-lamp"]', el => {
    const rect = el.getBoundingClientRect();
    return {x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, width: rect.width, height: rect.height};
  });
  assert.ok(cueBox.width >= 48 && cueBox.height >= 48, 'the world action cue is a usable pointer target');
  console.log('before-action', JSON.stringify(before));
  await page.evaluate(() => window.__ctx.interactables.find(item => item.id === 'bedLamp').onUse(window.__ctx));
  const afterBedside = await page.evaluate(() => ({stage:window.__GA__.state().stage, bedLampOn:window.__ctx.lights.lampState.bed, deskLampOn:window.__ctx.lights.lampState.desk}));
  assert.equal(afterBedside.stage, 'find-lamp', 'bedside lamp must not advance the desk-lamp lesson');
  assert.equal(afterBedside.bedLampOn, before.bedLampOn, 'bedside lamp stays unchanged while it is not the requested lesson object');
  assert.equal(afterBedside.deskLampOn, false, 'bedside lamp interaction cannot turn on the desk lamp');
  await page.mouse.move(cueBox.x, cueBox.y);
  await page.mouse.click(cueBox.x, cueBox.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-event', {timeout: 5000});
  const after = await page.evaluate(() => ({stage: window.__GA__.state().stage, lessonLocation: window.__ctx.lessonLocation}));
  assert.equal(after.stage, 'match-event', 'the same desk lamp interaction advances the lesson');
  assert.equal(after.lessonLocation, 'classroom', 'the first action opens the school clue scene');
  await page.waitForFunction(() => [...document.querySelectorAll('[data-ga-goal]')].some(element => !element.hidden && element.innerText.includes('Yeni hedef')));
  const onboarding = await page.evaluate(() => ({
    goal: [...document.querySelectorAll('[data-ga-goal]')].find(element => !element.hidden && element.innerText.includes('Yeni hedef'))?.innerText,
    confirmation: document.querySelector('[data-ga-confirmed="use-desk-lamp"]')?.innerText,
  }));
  assert.match(onboarding.goal || '', /Tahtadaki bayrak, kitap ve yemek ipuçlarından/i, 'the first action reveals the specific classroom follow-up goal');
  assert.ok(onboarding.confirmation, 'the desk-lamp action confirmation remains alongside the follow-up goal');
  await page.waitForFunction(() => window.__ctx.lessonLocation === 'classroom'
    && window.__ctx.interactables.find(item => item.id === 'topic-route-assembly')?.disabled === false);
  const wrongTarget = await page.waitForSelector('[data-ga-world-object="topic-route-library"]', {visible: true});
  const wrong = await page.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return {x: box.left + box.width / 2, y: box.top + box.height / 2, width: box.width, height: box.height,
      inWorld: !!element.closest('[data-ga-world]')};
  }, wrongTarget);
  assert.ok(wrong.width >= 48 && wrong.height >= 48, 'the actual clue hotspot meets the tablet target size');
  assert.ok(wrong.inWorld, 'the clue hotspot belongs to the 3D world surface');
  await page.mouse.move(wrong.x, wrong.y);
  await page.mouse.click(wrong.x, wrong.y);
  await page.waitForFunction(() => window.__GA__.state().mistakes === 1);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'match-event', 'a wrong world clue leaves the choice recoverable');
  const rightTarget = await page.waitForSelector('[data-ga-world-object="topic-route-assembly"]', {visible: true});
  const right = await page.evaluate((element) => { const box = element.getBoundingClientRect(); return {x: box.left + box.width / 2, y: box.top + box.height / 2}; }, rightTarget);
  await page.mouse.move(right.x, right.y);
  await page.mouse.click(right.x, right.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-evidence');
  assert.equal(await page.evaluate(() => window.__ctx.lessonLocation), 'classroom', 'the first clue choice keeps the learner in the classroom world');
  const wrongEvidenceTarget = await page.waitForSelector('[data-ga-world-object="topic-route-library"]', {visible: true});
  const wrongEvidence = await page.evaluate((element) => { const box = element.getBoundingClientRect(); return {x: box.left + box.width / 2, y: box.top + box.height / 2}; }, wrongEvidenceTarget);
  await page.mouse.move(wrongEvidence.x, wrongEvidence.y);
  await page.mouse.click(wrongEvidence.x, wrongEvidence.y);
  await page.waitForFunction(() => window.__GA__.state().mistakes === 2);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'match-evidence', 'a wrong evidence pair remains retryable in the scene');
  const rightEvidenceTarget = await page.waitForSelector('[data-ga-world-object="topic-route-assembly"]', {visible: true});
  const rightEvidence = await page.evaluate((element) => { const box = element.getBoundingClientRect(); return {x: box.left + box.width / 2, y: box.top + box.height / 2}; }, rightEvidenceTarget);
  await page.mouse.move(rightEvidence.x, rightEvidence.y);
  await page.mouse.click(rightEvidence.x, rightEvidence.y);
  await page.waitForFunction(() => window.__GA__.state().stage === 'complete');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({pass:true, before, after, worldWrongChoice:'retryable', worldCorrectChoice:'advanced-to-evidence', worldWrongEvidence:'retryable', worldCorrectEvidence:'completed-model', location:'classroom', errors}));
} finally { await browser.close(); }
