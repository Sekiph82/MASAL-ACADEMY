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
  const tapCurrent = async (selector) => {
    for (let attempt = 0; attempt < 3; attempt++) {
      await page.waitForSelector(selector, {visible: true});
      const element = await page.$(selector);
      try { await element.tap(); return; }
      catch (error) { if (!/detached from document/i.test(String(error)) || attempt === 2) throw error; }
    }
  };
  const tapWorld = async (action) => {
    const selector = `[data-ga-world-object][data-ga-action="${action}"]`;
    if (await page.$(selector)) return tapCurrent(selector);
    // The listening detail board uses registered 3D targets without DOM proxy buttons.
    const targetId = ({
      'choose-book-evidence': 'topic-route-library',
      'choose-flag-evidence': 'topic-route-assembly',
      'select-national-day-flag': 'topic-route-assembly',
      'select-paired-desks': 'classroom-paired-desks-clue',
      'select-question-cards': 'classroom-question-cards-clue',
      'predict-pair-survey': 'classroom-paired-desks-clue',
      'select-visitor-flag': 'visitor-guide-world-evidence-class-banner',
      'select-visitor-badge': 'visitor-guide-world-evidence-new-student',
      'select-campus-map': 'visitor-guide-world-evidence-garden-map',
      'predict-school-tour': 'visitor-guide-world-evidence-garden-map',
      'inspect-meaning-flag': 'meaning-flag-evidence',
      'inspect-meaning-choir': 'meaning-choir-evidence',
      'classify-meaning-flag-team': 'meaning-flag-evidence',
      'classify-meaning-library-group': 'meaning-choir-evidence',
      'classify-meaning-national-anthem': 'meaning-choir-evidence',
      'classify-meaning-lunch-tray': 'meaning-flag-evidence',
      'compare-meaning-celebration-clues': 'meaning-flag-evidence',
      'inspect-reflection-class-list': 'class-leader-list-evidence',
      'inspect-reflection-ready-group': 'class-leader-ready-evidence',
      'pick-time-eight': 'detail-time-8',
      'pick-time-nine': 'detail-time-9',
      'pick-place-library': 'detail-place-library',
      'pick-place-main-hall': 'detail-place-hall',
      'pick-transfer-time-nine': 'transfer-time-9',
      'pick-transfer-time-ten': 'transfer-time-10',
      'pick-transfer-time-eleven': 'transfer-time-11',
      'pick-transfer-place-garden': 'transfer-place-garden',
      'pick-transfer-place-main-hall': 'transfer-place-hall',
      'pick-transfer-place-classroom': 'transfer-place-classroom',
      'pick-transfer-item-banner': 'transfer-item-banner',
      'pick-transfer-item-notebook': 'transfer-item-notebook',
      'pick-transfer-item-lunch-tray': 'transfer-item-lunch-tray'
    })[action];
    if (!targetId) throw new Error(`No world target or DOM action for ${action}`);
    const point = await page.evaluate(id => {
      const item = window.__ctx.interactables.find(candidate => candidate.id === id);
      if (!item || item.disabled) throw new Error(`Unavailable world target: ${id}`);
      item.object.updateWorldMatrix(true, false);
      const projected = item.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
      return {x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2};
    }, targetId);
    await page.touchscreen.tap(point.x, point.y);
  };
  await page.setViewport({width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4189/?q=low', {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => window.__APP_READY__, {timeout: 120000});
  const panel = '[aria-label="İngilizce öğrenme"]';
  await page.waitForSelector('[data-action="start"]', {visible: true});
  await tapCurrent('[data-action="start"]');
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen, {timeout: 10000});
  await page.waitForSelector(panel, {visible: true});
  assert.equal(await page.$eval(panel, element => element.hidden), false, 'learning card is visible');
  assert.match(await page.$eval(panel, element => element.innerText), /Hedef: Okul yaşamı ipuçlarını keşfet ve bilgini yeni görevlerde kullan/i);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'find-lamp');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L001-opening-1400x876.png')});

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
  await tapCurrent('[data-touch-action="use"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-event', {timeout: 10000});
  assert.equal(await page.evaluate(() => window.__ctx.lights.lampState.desk), true, 'real upstream desk lamp turns on');
  assert.match(await page.$eval(panel, element => element.innerText), /library visit/i, 'worked visual model is shown');
  assert.match(await page.$$eval('[data-ga-goal]', elements => elements.find(element => !element.hidden && element.innerText.includes('Yeni hedef'))?.innerText || ''), /Tahtadaki bayrak, kitap ve yemek ipuçlarından/i, 'L001 replaces the first objective with the classroom next goal after the lamp action');
  assert.ok(await page.$('[data-ga-action="choose-assembly"]'));
  await page.evaluate(() => {
    const controls = window.__ctx.controls;
    controls.state.pos.set(0.95, 0, 1.75);
    controls.lookAt(new window.__ctx.THREE.Vector3(0, 1.12, 0));
  });
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L001-active-1400x876.png')});
  console.log('visual capture L001 opening/active complete');

  await tapWorld('choose-library');
  await page.waitForFunction(() => window.__GA__.state().mistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /Kitaplar kütüphaneyi, yemek tabağı öğün molasını düşündürür/i, 'wrong choice explains the clue relationship');
  await tapWorld('choose-assembly');
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-evidence');
  await tapWorld('choose-book-evidence');
  await page.waitForFunction(() => window.__GA__.state().mistakes === 2);
  await tapWorld('choose-flag-evidence');
  await page.waitForFunction(() => window.__GA__.state().stage === 'complete');
  assert.match(await page.$eval(panel, element => element.innerText), /görsel ipucunu okul yaşamı hakkında bildiklerinle bağladın/);
  assert.equal(await page.evaluate(() => window.__GA__.status()), 'playing', 'a model level does not complete the full game');
  await tapCurrent('[data-ga-action="start-classroom-prediction"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-clues');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L002-opening-1400x876.png')});
  const classroom = await page.evaluate(() => ({
    location: window.__ctx.lessonLocation,
    classroomVisible: window.__ctx.classroomRoot.visible,
    homeHidden: window.__ctx.homeRoots.every(root => !root.visible),
  }));
  assert.deepEqual(classroom, {location: 'classroom', classroomVisible: true, homeHidden: true}, 'L002 moves play into the 3D classroom');
  await tapWorld('select-national-day-flag');
  await page.waitForFunction(() => window.__GA__.state().classroomMistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /bayrak kutlama hazırlığını/i);
  await tapWorld('select-paired-desks');
  await tapWorld('select-question-cards');
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-predict');
  await tapWorld('predict-pair-survey');
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-complete');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L002-active-1400x876.png')});
  console.log('visual capture L002 opening/active complete');
  assert.equal(await page.evaluate(() => window.__GA__.status()), 'playing', 'guided practice is not the final independent check');
  await tapCurrent('[data-ga-action="start-visitor-prediction"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-clues');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L003-opening-1400x876.png')});
  assert.deepEqual(await page.evaluate(() => ({location:window.__ctx.lessonLocation, visible:window.__ctx.visitorRoot.visible, sound:typeof window.__ctx.game.audio.schoolBell})), {location:'visitor',visible:true,sound:'function'}, 'new visitor scene and requested audio clue load');
  await page.screenshot({path: join(tmpdir(), `mda-visitor-scene-${process.pid}.png`)});
  await tapWorld('hear-school-bell');
  await page.waitForFunction(() => window.__GA__.state().visitorBellHeard);
  await tapWorld('select-visitor-flag');
  await page.waitForFunction(() => window.__GA__.state().visitorMistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /Bayrak tören ipucu.*yemek tepsisi öğün molası/is);
  await tapWorld('select-visitor-badge');
  await tapWorld('select-campus-map');
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-predict');
  await tapWorld('predict-school-tour');
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-complete');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L003-active-1400x876.png')});
  console.log('visual capture L003 opening/active complete');
  assert.equal(await page.evaluate(() => window.__GA__.status()), 'playing', 'a partial route does not mark the 180-level game complete');
  await tapWorld('start-listening-main-topic');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-ready' && window.__ctx.lessonLocation === 'classroom');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L004-opening-1400x876.png')});
  await tapCurrent('[data-ga-action="play-school-announcement"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-playing');
  await page.waitForFunction(() => window.__ctx.lessonAnnouncementAudio.readyState >= 2, {timeout: 10000});
  const announcement = await page.evaluate(() => ({source: new URL(window.__ctx.lessonAnnouncementAudio.src).pathname, duration: window.__ctx.lessonAnnouncementAudio.duration}));
  assert.match(announcement.source, /school-assembly-announcement\.wav$/);
  assert.ok(announcement.duration >= 8 && announcement.duration <= 10, `original announcement duration: ${announcement.duration}`);
  await page.evaluate(() => { window.__ctx.lessonAnnouncementAudio.pause(); window.__ctx.lessonAnnouncementAudio.dispatchEvent(new Event('ended')); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-answer');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L004-active-1400x876.png')});
  console.log('visual capture L004 opening/active complete');
  await page.screenshot({path: join(tmpdir(), 'mda-listening-topic-qa.png')});
  await tapWorld('pick-topic-library');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /asıl etkinliğini bul/i, 'wrong topic feedback distinguishes topic from a detail');
  await tapWorld('pick-topic-assembly');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-complete');
  await tapCurrent('[data-ga-action="start-guided-listening-details"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-ready');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L005-opening-1400x876.png')});
  await tapCurrent('[data-ga-action="play-details-announcement"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-playing');
  await page.waitForFunction(() => window.__ctx.lessonAnnouncementAudio.readyState >= 2, {timeout: 10000});
  await page.evaluate(() => { window.__ctx.lessonAnnouncementAudio.pause(); window.__ctx.lessonAnnouncementAudio.dispatchEvent(new Event('ended')); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-time');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L005-active-1400x876.png')});
  console.log('visual capture L005 opening/active complete');
  await tapWorld('pick-time-eight');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await tapWorld('pick-time-nine');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-place');
  await tapWorld('pick-place-library');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await tapWorld('pick-place-main-hall');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-details-complete');
  await page.waitForSelector('[data-ga-action="start-independent-listening-transfer"]', {visible: true});
  await tapCurrent('[data-ga-action="start-independent-listening-transfer"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-ready');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L006-opening-1400x876.png')});
  await tapCurrent('[data-ga-action="play-republic-day-announcement"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-playing');
  await page.waitForFunction(() => window.__ctx.lessonTransferAudio.readyState >= 2, {timeout: 10000});
  const transferAnnouncement = await page.evaluate(() => ({source: new URL(window.__ctx.lessonTransferAudio.src).pathname, duration: window.__ctx.lessonTransferAudio.duration}));
  assert.match(transferAnnouncement.source, /republic-day-assembly-announcement\.wav$/);
  assert.ok(transferAnnouncement.duration > 5, `new announcement duration: ${transferAnnouncement.duration}`);
  await page.evaluate(() => { window.__ctx.lessonTransferAudio.pause(); window.__ctx.lessonTransferAudio.dispatchEvent(new Event('ended')); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-time');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L006-transfer-1400x876.png')});
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L006-active-1400x876.png')});
  console.log('visual capture L006 opening/active complete');
  assert.doesNotMatch(await page.$eval(panel, element => element.innerText), /10 in the morning/i, 'L006 transfer time answer is not exposed as a panel button');
  await tapWorld('pick-transfer-time-nine');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('transfer-time-9-feedback-pin').material.color.getHexString()), 'd45c55', 'wrong L006 time card gets a red world marker');
  await tapWorld('pick-transfer-time-ten');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-place');
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('transfer-time-10-feedback-pin').material.color.getHexString()), '3f9a69', 'correct L006 time card gets a green world marker');
  await tapWorld('pick-transfer-place-main-hall');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('transfer-place-hall-feedback-pin').material.color.getHexString()), 'd45c55', 'wrong L006 place card gets a red world marker');
  await tapWorld('pick-transfer-place-garden');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-item');
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('transfer-place-garden-feedback-pin').material.color.getHexString()), '3f9a69', 'correct L006 place card gets a green world marker');
  await tapWorld('pick-transfer-item-notebook');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('transfer-item-notebook-feedback-pin').material.color.getHexString()), 'd45c55', 'wrong L006 item card gets a red world marker');
  await tapWorld('pick-transfer-item-banner');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-complete');
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('transfer-item-banner-feedback-pin').material.color.getHexString()), '3f9a69', 'correct L006 item card gets a green world marker');
  await page.waitForSelector('[data-ga-action="start-listening-meaning-model"]', {visible: true});
  await tapCurrent('[data-ga-action="start-listening-meaning-model"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-prediction' && window.__ctx.lessonLocation === 'classroom');
  assert.match(await page.$eval(panel, element => element.innerText), /bayrak kurdeleleri ve koro notası/i);
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('republic-day-meaning-clue-board').visible), true, 'L007 reveals its two physical evidence cards on the 3D classroom chalkboard');
  assert.equal(await page.$eval('[data-ga-action="predict-meaning-celebration"]', button => button.disabled), true, 'prediction stays locked until both world clues are inspected');
  await tapWorld('inspect-meaning-flag');
  assert.equal(await page.$eval('[data-ga-action="predict-meaning-celebration"]', button => button.disabled), true, 'one clue alone does not unlock prediction');
  await tapWorld('inspect-meaning-choir');
  assert.equal(await page.$eval('[data-ga-action="predict-meaning-celebration"]', button => button.disabled), false, 'both clue cards unlock the evidence-based prediction');
  await tapCurrent('[data-ga-action="predict-meaning-lesson"]');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /Bu bağlam ipuçları açıklamıyor/i);
  await tapCurrent('[data-ga-action="predict-meaning-celebration"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-ready');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L007-opening-1400x876.png')});
  await tapCurrent('[data-ga-action="play-republic-day-meaning-announcement"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-playing');
  await page.waitForFunction(() => window.__ctx.lessonMeaningAudio.readyState >= 2, {timeout: 10000});
  const meaningAnnouncement = await page.evaluate(() => ({source: new URL(window.__ctx.lessonMeaningAudio.src).pathname, duration: window.__ctx.lessonMeaningAudio.duration}));
  assert.match(meaningAnnouncement.source, /republic-day-meaning-announcement\.wav$/);
  assert.ok(meaningAnnouncement.duration > 10, `new meaning-model announcement duration: ${meaningAnnouncement.duration}`);
  await page.evaluate(() => { window.__ctx.lessonMeaningAudio.pause(); window.__ctx.lessonMeaningAudio.dispatchEvent(new Event('ended')); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-classify-flag');
  await tapWorld('classify-meaning-library-group');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  assert.match(await page.$eval(panel, element => element.innerText), /reading corner.*kutlama hazırlığı değil/is);
  await tapWorld('classify-meaning-flag-team');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-classify-anthem');
  await tapWorld('classify-meaning-lunch-tray');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await tapWorld('classify-meaning-national-anthem');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-compare');
  assert.doesNotMatch(await page.$eval(panel, element => element.innerText), /Reading corner ayrıntısı başka bir gruba ait/i, 'prediction repair feedback does not leak into the comparison stage');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L007-active-1400x876.png')});
  await tapWorld('compare-meaning-celebration-clues');
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'listening-meaning-compare', 'one clue alone cannot complete evidence comparison');
  await tapWorld('inspect-meaning-choir');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-complete');
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('republic-day-meaning-clue-board').visible), true, 'modeled evidence remains visible in the outcome');
  await tapCurrent('[data-ga-action="start-responsibility-guided-level"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'responsibility-ready' && window.__ctx.lessonLocation === 'classroom');
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('class-helper-responsibility-board').visible), true, 'L008 reveals matching physical responsibility clues on the classroom board');
  assert.match(await page.$eval(panel, element => element.innerText), /Resim dersinden sonra boya kalemleri masada kaldı/i, 'the guided stage begins with an explained worked example');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L008-opening-1400x876.png')});
  await tapCurrent('[data-ga-action="play-responsibility-announcement"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'responsibility-playing');
  await page.waitForFunction(() => window.__ctx.lessonResponsibilityAudio.readyState >= 2, {timeout: 10000});
  const responsibilityAnnouncement = await page.evaluate(() => ({source: new URL(window.__ctx.lessonResponsibilityAudio.src).pathname, duration: window.__ctx.lessonResponsibilityAudio.duration}));
  assert.match(responsibilityAnnouncement.source, /class-helper-book-duty-announcement\.wav$/);
  assert.ok(responsibilityAnnouncement.duration > 10, `guided responsibility announcement duration: ${responsibilityAnnouncement.duration}`);
  await page.evaluate(() => { window.__ctx.lessonResponsibilityAudio.pause(); window.__ctx.lessonResponsibilityAudio.dispatchEvent(new Event('ended')); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'responsibility-routine');
  await tapCurrent('[data-ga-action="responsibility-choir-routine"]');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /Bu duyurudaki zaman ilişkisini açıklamıyor/i);
  await tapCurrent('[data-ga-action="identify-responsibility-ended-routine"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'responsibility-evidence');
  await tapCurrent('[data-ga-action="responsibility-map-evidence"]');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  assert.match(await page.$eval(panel, element => element.innerText), /Masa üstündeki kitaplarla raf ipucunu birlikte bul/i);
  await tapCurrent('[data-ga-action="connect-responsibility-book-and-shelf-clues"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'responsibility-infer');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L008-active-1400x876.png')});
  await tapCurrent('[data-ga-action="responsibility-leave-books"]');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  assert.match(await page.$eval(panel, element => element.innerText), /kitaplar masada, sonraki ders yakında ve rafta boş yer var/i);
  await tapCurrent('[data-ga-action="infer-class-helper-next-action"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'responsibility-complete');
  assert.deepEqual(await page.evaluate(() => ({desk:window.__ctx.classroomRoot.getObjectByName('responsibility-books-on-desk').visible,shelf:window.__ctx.classroomRoot.getObjectByName('responsibility-books-on-shelf').visible,medallion:window.__ctx.classroomRoot.getObjectByName('class-helper-responsibility-board').getObjectByName('responsibility-room-ready-medallion').visible})), {desk:false,shelf:true,medallion:true}, 'correct evidence-based inference visibly returns books to the shelf and marks the room ready');
  assert.equal(await page.evaluate(() => window.__GA__.status()), 'playing', 'guided L008 does not complete the full game');
  await page.evaluate(() => {
    window.events = [];
    window.MasalBridge.emit = (type, payload) => window.events.push({type, payload});
  });
  await tapCurrent('[data-ga-action="start-independent-class-leader-transfer"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'leader-ready' && window.__ctx.lessonLocation === 'classroom');
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('class-leader-preflight-board').visible), true, 'L009 shows original class-list and assembly-flag evidence in the same Cozy Room classroom');
  assert.match(await page.$eval(panel, element => element.innerText), /Çalışılmış örnek veya ipucu yok/i);
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L009-opening-1400x876.png')});
  await tapCurrent('[data-ga-action="play-class-leader-assembly-announcement"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'leader-playing');
  await page.waitForFunction(() => window.__ctx.lessonLeaderAudio.readyState >= 2, {timeout: 10000});
  const leaderAnnouncement = await page.evaluate(() => ({source: new URL(window.__ctx.lessonLeaderAudio.src).pathname, duration: window.__ctx.lessonLeaderAudio.duration}));
  assert.match(leaderAnnouncement.source, /class-leader-assembly-announcement\.wav$/);
  assert.ok(leaderAnnouncement.duration > 10, `independent class leader announcement duration: ${leaderAnnouncement.duration}`);
  await page.evaluate(() => { window.__ctx.lessonLeaderAudio.pause(); window.__ctx.lessonLeaderAudio.dispatchEvent(new Event('ended')); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'leader-class-list');
  await tapCurrent('[data-ga-action="class-leader-check-lunch-tray"]');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /yeniden dinleyip.*ipucunu seç/i);
  await tapCurrent('[data-ga-action="class-leader-check-class-list"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'leader-flag');
  await tapCurrent('[data-ga-action="class-leader-take-school-flag"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'leader-order');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L009-active-1400x876.png')});
  await tapCurrent('[data-ga-action="class-leader-order-duty-sequence"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'leader-apply');
  await tapCurrent('[data-ga-action="class-leader-wait-for-everyone-ready"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'leader-complete');
  const leaderCompletion = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L009'));
  assert.equal(leaderCompletion.phase, 'independent');
  assert.equal(leaderCompletion.tasksCorrect, 4);
  assert.equal(leaderCompletion.tasksIndependentCorrect, 0, 'a repaired first attempt is not independent mastery evidence');
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('class-leader-preflight-board').getObjectByName('class-leader-ready-evidence').visible), true, 'the world changes after the independent responsibility choice');
  assert.equal(await page.evaluate(() => window.__GA__.status()), 'playing', 'L009 does not complete the full game');
  assert.equal(await page.evaluate(() => window.__GA__.structureWitness().fill), 'G06-04-01-L009');
  await tapCurrent('[data-ga-action="start-listening-reflection-model"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reflection-thought' && window.__ctx.lessonLocation === 'classroom');
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('class-leader-preflight-board').visible), true, 'L010 keeps the same Cozy Room classroom evidence board');
  assert.match(await page.$eval(panel, element => element.innerText), /çalışılmış ilk düşünce/i);
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L010-opening-1400x876.png')});
  await tapCurrent('[data-ga-action="play-listening-reflection-announcement"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reflection-playing');
  await page.evaluate(() => { window.__ctx.lessonLeaderAudio.pause(); window.__ctx.lessonLeaderAudio.dispatchEvent(new Event('ended')); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'reflection-evidence');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L010-active-1400x876.png')});
  await tapCurrent('[data-ga-action="reflection-flag-colour-only"]');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  assert.match(await page.$eval(panel, element => element.innerText), /rengi veya öğle yemeğini değil/i);
  assert.doesNotMatch(await page.$eval(panel, element => element.innerText), /Lider önce sınıf listesini kontrol eder/i, 'L010 does not offer the evidence answer before scene inspection');
  await tapWorld('inspect-reflection-class-list');
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'reflection-evidence', 'one world clue is not enough to complete the evidence link');
  await tapWorld('inspect-reflection-ready-group');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reflection-response');
  assert.match(await page.$eval(panel, element => element.innerText), /duygu doğru\/yanlış diye puanlanmaz/i);
  await tapCurrent('[data-ga-action="reflection-feeling-colour-only"]');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  assert.match(await page.$eval(panel, element => element.innerText), /Hissettiğin şey yanlış değildir/i);
  await tapCurrent('[data-ga-action="choose-evidence-linked-personal-reflection"]');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reflection-complete');
  assert.equal(await page.evaluate(() => window.__ctx.classroomRoot.getObjectByName('class-leader-preflight-board').getObjectByName('class-leader-ready-evidence').visible), true, 'the modeled reflection visibly changes the classroom evidence board only after the evidence-linked response');
  await page.screenshot({path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L010-complete-1400x876.png')});
  const reflectionCompletion = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L010'));
  assert.equal(reflectionCompletion.phase, 'model');
  assert.equal(reflectionCompletion.tasksCorrect, 2);
  assert.equal(reflectionCompletion.tasksIndependentCorrect, 0, 'L010 models reflection but does not report independent mastery');
  const reflectionAttempt = await page.evaluate(() => window.events.filter(message => message.type === 'attempt' && message.payload.stepId === 'convey-personal-evidence-linked-thought-or-feeling').at(-1).payload);
  assert.equal(reflectionAttempt.response, 'reflection-card-submitted', 'the learner’s thought or feeling is not sent in the assessment event');
  assert.equal(await page.evaluate(() => window.__GA__.status()), 'playing', 'L010 does not complete the full game');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({pass: true, activities: ['L001 school clue → context → evidence pair', 'L002 3D classroom guided prediction', 'L003 independent visitor prediction from bell and map clues', 'L004 whole announcement topic', 'L005 guided replay for time and place details', 'L006 independent transfer: new announcement time, place and object', 'L007 model: check prediction, classify two details, compare with scene', 'L008 guided relationship recognition and class-helper inference', 'L009 independent role-duty-readiness chain and new scenario application', 'L010 model: reflect on a listening process with non-recorded evidence-linked thought or feeling'], announcement, transferAnnouncement, meaningAnnouncement, responsibilityAnnouncement, leaderAnnouncement, device: 'Chromium touch emulation; audio playback timeline and state simulated; not real Android', viewport: '1400x876 DPR 1', staged, classroom, errors}));

} finally {
  await browser.close();
}
