import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']
});
try {
  const page = await browser.newPage();
  await page.setViewport({width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4189/?q=low', {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => window.__APP_READY__, {timeout: 120000});
  const panel = '[aria-label="İngilizce öğrenme"]';
  await page.waitForSelector('[data-action="start"]', {visible: true});
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen, {timeout: 10000});
  await page.waitForSelector(panel, {visible: true});
  assert.equal(await page.$eval(panel, element => element.hidden), false, 'learning card is visible');
  assert.match(await page.$eval(panel, element => element.innerText), /okul hakkında bildiklerini zihninde hatırla/i);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'find-lamp');

  // Stage the camera on the real upstream desk lamp, then use the tablet control.
  const staged = await page.evaluate(() => {
    const ctx = window.__ctx;
    const lamp = ctx.interactables.find(item => item.id === 'deskLamp');
    const world = lamp.object.getWorldPosition(new ctx.THREE.Vector3());
    ctx.controls.state.pos.set(world.x, 0, world.z + 0.72);
    ctx.controls.state.vel.set(0, 0, 0);
    ctx.controls.lookAt(world);
    return {target: world.toArray(), before: ctx.lights.lampState.desk};
  });
  assert.equal(staged.before, false, 'lamp begins off for this action');
  await page.waitForSelector('[data-touch-action="use"]', {visible: true});
  await new Promise(resolve => setTimeout(resolve, 350));
  await (await page.$('[data-touch-action="use"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-event', {timeout: 10000});
  assert.equal(await page.evaluate(() => window.__ctx.lights.lampState.desk), true, 'real upstream desk lamp turns on');
  assert.match(await page.$eval(panel, element => element.innerText), /library visit/i, 'worked visual model is shown');
  assert.ok(await page.$('[data-ga-action="choose-assembly"]'));

  await (await page.$('[data-ga-action="choose-library"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().mistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /tepsi ve çatal.*öğün molası/is, 'wrong choice explains the clue relationship');
  await (await page.$('[data-ga-action="choose-assembly"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-evidence');
  await (await page.$('[data-ga-action="choose-book-evidence"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().mistakes === 2);
  await (await page.$('[data-ga-action="choose-flag-evidence"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'complete');
  assert.match(await page.$eval(panel, element => element.innerText), /görsel ipucunu okul yaşamı hakkında bildiklerinle bağladın/);
  assert.equal(await page.evaluate(() => window.__GA__.status()), 'playing', 'a model level does not complete the full game');
  await (await page.$('[data-ga-action="start-classroom-prediction"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-clues');
  const classroom = await page.evaluate(() => ({
    location: window.__ctx.lessonLocation,
    classroomVisible: window.__ctx.classroomRoot.visible,
    homeHidden: window.__ctx.homeRoots.every(root => !root.visible),
  }));
  assert.deepEqual(classroom, {location: 'classroom', classroomVisible: true, homeHidden: true}, 'L002 moves play into the 3D classroom');
  await (await page.$('[data-ga-action="select-national-day-flag"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().classroomMistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /bayrak kutlama hazırlığını/i);
  await (await page.$('[data-ga-action="select-paired-desks"]')).tap();
  await (await page.$('[data-ga-action="select-question-cards"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-predict');
  await (await page.$('[data-ga-action="predict-pair-survey"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-complete');
  assert.equal(await page.evaluate(() => window.__GA__.status()), 'playing', 'guided practice is not the final independent check');
  await (await page.$('[data-ga-action="start-visitor-prediction"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-clues');
  assert.deepEqual(await page.evaluate(() => ({location:window.__ctx.lessonLocation, visible:window.__ctx.visitorRoot.visible, sound:typeof window.__ctx.game.audio.schoolBell})), {location:'visitor',visible:true,sound:'function'}, 'new visitor scene and requested audio clue load');
  await page.screenshot({path: join(tmpdir(), `mda-visitor-scene-${process.pid}.png`)});
  await (await page.$('[data-ga-action="hear-school-bell"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().visitorBellHeard);
  await (await page.$('[data-ga-action="select-visitor-flag"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().visitorMistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /Bayrak tören ipucu.*yemek tepsisi öğün molası/is);
  await (await page.$('[data-ga-action="select-visitor-badge"]')).tap();
  await (await page.$('[data-ga-action="select-campus-map"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-predict');
  await (await page.$('[data-ga-action="predict-school-tour"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-complete');
  assert.equal(await page.evaluate(() => window.__GA__.status()), 'playing', 'a partial route does not mark the 180-level game complete');
  await (await page.$('[data-ga-action="start-listening-main-topic"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-ready' && window.__ctx.lessonLocation === 'classroom');
  await (await page.$('[data-ga-action="play-school-announcement"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-playing');
  await page.waitForFunction(() => window.__ctx.lessonAnnouncementAudio.readyState >= 2, {timeout: 10000});
  const announcement = await page.evaluate(() => ({source: new URL(window.__ctx.lessonAnnouncementAudio.src).pathname, duration: window.__ctx.lessonAnnouncementAudio.duration}));
  assert.match(announcement.source, /school-assembly-announcement\.wav$/);
  assert.ok(announcement.duration >= 8 && announcement.duration <= 10, `original announcement duration: ${announcement.duration}`);
  await page.evaluate(() => { window.__ctx.lessonAnnouncementAudio.pause(); window.__ctx.lessonAnnouncementAudio.dispatchEvent(new Event('ended')); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-answer');
  await page.screenshot({path: join(tmpdir(), 'mda-listening-topic-qa.png')});
  await (await page.$('[data-ga-action="pick-topic-library"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /asıl etkinliğini bul/i, 'wrong topic feedback distinguishes topic from a detail');
  await (await page.$('[data-ga-action="pick-topic-assembly"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-complete');
  await (await page.$('[data-ga-action="start-guided-listening-details"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-ready');
  await (await page.$('[data-ga-action="play-details-announcement"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-playing');
  await page.waitForFunction(() => window.__ctx.lessonAnnouncementAudio.readyState >= 2, {timeout: 10000});
  await page.evaluate(() => { window.__ctx.lessonAnnouncementAudio.pause(); window.__ctx.lessonAnnouncementAudio.dispatchEvent(new Event('ended')); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-time');
  await (await page.$('[data-ga-action="pick-time-eight"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await (await page.$('[data-ga-action="pick-time-nine"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-place');
  await (await page.$('[data-ga-action="pick-place-library"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await (await page.$('[data-ga-action="pick-place-main-hall"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-complete');
  await page.waitForSelector('[data-ga-action="start-independent-listening-transfer"]', {visible: true});
  await (await page.$('[data-ga-action="start-independent-listening-transfer"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-ready');
  await (await page.$('[data-ga-action="play-republic-day-announcement"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-playing');
  await page.waitForFunction(() => window.__ctx.lessonTransferAudio.readyState >= 2, {timeout: 10000});
  const transferAnnouncement = await page.evaluate(() => ({source: new URL(window.__ctx.lessonTransferAudio.src).pathname, duration: window.__ctx.lessonTransferAudio.duration}));
  assert.match(transferAnnouncement.source, /republic-day-assembly-announcement\.wav$/);
  assert.ok(transferAnnouncement.duration > 5, `new announcement duration: ${transferAnnouncement.duration}`);
  await page.evaluate(() => { window.__ctx.lessonTransferAudio.pause(); window.__ctx.lessonTransferAudio.dispatchEvent(new Event('ended')); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-time');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L006-transfer-1400x876.png')});
  await (await page.$('[data-ga-action="pick-transfer-time-nine"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await (await page.$('[data-ga-action="pick-transfer-time-ten"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-place');
  await (await page.$('[data-ga-action="pick-transfer-place-main-hall"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await (await page.$('[data-ga-action="pick-transfer-place-garden"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-item');
  await (await page.$('[data-ga-action="pick-transfer-item-notebook"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await (await page.$('[data-ga-action="pick-transfer-item-banner"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-complete');
  assert.equal(await page.evaluate(() => window.__GA__.structureWitness().fill), 'G06-04-01-L006');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({pass: true, activities: ['L001 school clue → context → evidence pair', 'L002 3D classroom guided prediction', 'L003 independent visitor prediction from bell and map clues', 'L004 whole announcement topic', 'L005 guided replay for time and place details', 'L006 independent transfer: new announcement time, place and object'], announcement, transferAnnouncement, device: 'Chromium touch emulation; audio playback timeline and state simulated; not real Android', viewport: '1400x876 DPR 1', staged, classroom, errors}));
} finally {
  await browser.close();
}
