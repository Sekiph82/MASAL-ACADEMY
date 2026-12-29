import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.woff': 'font/woff'};
const server = createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://local.test').pathname);
  const requested = resolve(root, `.${pathname}`);
  const file = pathname.endsWith('/') ? resolve(requested, 'index.html') : requested;
  if (file !== root && !file.startsWith(root + sep)) {
    response.writeHead(403).end();
    return;
  }
  try {
    const data = await readFile(file);
    response.writeHead(200, {'content-type': types[extname(file)] || 'application/octet-stream'}).end(data);
  } catch {
    response.writeHead(404).end('not found');
  }
});
await new Promise((resolveListen, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolveListen);
});
const baseUrl = `http://127.0.0.1:${server.address().port}`;
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${baseUrl}/qa/bridge-host.html`, {waitUntil: 'domcontentloaded'});
  const frame = await page.waitForFrame(candidate => candidate.url().includes('?q=low'));
  await frame.waitForFunction(() => window.__APP_READY__ && window.MasalBridge?.embedded, {timeout: 120000});
  await page.waitForFunction(() => window.events.some(message => message.type === 'ready'), {timeout: 10000});

  const sendInit = (seq, savedSnapshot, muted, startLevelId = null) => page.evaluate(({seq, savedSnapshot, muted, startLevelId}) => {
    document.querySelector('iframe').contentWindow.postMessage({
      channel: 'masal-sdk', v: 1, gameId: 'G06-04-01', seq, type: 'init',
      payload: {locale: 'tr', muted, savedSnapshot, startLevelId}
    }, location.origin);
  }, {seq, savedSnapshot, muted, startLevelId});

  await sendInit(0, null, true);
  await new Promise(resolve => setTimeout(resolve, 300));
  const initState = await frame.evaluate(() => ({muted: window.__ctx.game.audio.isMuted, events: window.__GA__.state(), bridge: window.MasalBridge.embedded}));
  assert.equal(initState.muted, true, `host init mute applied: ${JSON.stringify(initState)}`);
  assert.equal(await frame.evaluate(() => window.__GA__.state().stage), 'find-lamp');
  await frame.evaluate(() => window.__GA__.step('use-desk-lamp'));
  await page.waitForFunction(() => window.events.some(message => message.type === 'save'), {timeout: 10000});
  const firstEvents = await page.evaluate(() => window.events.map(message => message.type));
  const savedSnapshot = await page.evaluate(() => window.events.find(message => message.type === 'save').payload.snapshot);
  assert.equal(savedSnapshot.stage, 'match-event', 'save captures lesson progress only');
  assert.ok(firstEvents.includes('level_started'));
  assert.ok(!firstEvents.includes('game_completed'));

  await page.evaluate(() => {
    window.events.length = 0;
    const iframe = document.querySelector('iframe');
    iframe.src = '/game/?q=low&restore=1';
  });
  const restoredFrame = await page.waitForFrame(candidate => candidate.url().includes('restore=1'));
  await restoredFrame.waitForFunction(() => window.__APP_READY__ && window.MasalBridge?.embedded, {timeout: 120000});
  const savedV3Snapshot = {...savedSnapshot, lessonVersion: 3};
  delete savedV3Snapshot.visitorClues;
  delete savedV3Snapshot.visitorMistakes;
  delete savedV3Snapshot.visitorBellHeard;
  delete savedV3Snapshot.announcementPlayed;
  delete savedV3Snapshot.announcementHeard;
  delete savedV3Snapshot.listeningMistakes;
  await sendInit.call(null, 1, savedV3Snapshot, false);
  await restoredFrame.waitForFunction(() => window.__GA__.state().stage === 'match-event', {timeout: 10000});
  await new Promise(resolve => setTimeout(resolve, 350));
  const restoreEvents = await page.evaluate(() => window.events.map(message => message.type));
  assert.deepEqual(restoreEvents, ['ready'], 'restore is silent: no replayed attempt, level start or save');
  assert.equal(await restoredFrame.evaluate(() => window.__ctx.game.audio.isMuted), false, 'host mute command applies');
  await restoredFrame.evaluate(() => {
    window.__GA__.step('choose-assembly');
    window.__GA__.step('choose-flag-evidence');
  });
  await page.waitForFunction(() => window.events.some(message => message.type === 'level_completed'));
  const modelCompletion = await page.evaluate(() => window.events.find(message => message.type === 'level_completed').payload);
  assert.equal(modelCompletion.phase, 'model');
  assert.equal(modelCompletion.tasksCorrect, 2);
  assert.equal(modelCompletion.tasksIndependentCorrect, 0, 'a worked/model stage never awards independent mastery');
  assert.ok(!(await page.evaluate(() => window.events.some(message => message.type === 'game_completed'))), 'L001 is not the end of the two-level preview');
  await restoredFrame.evaluate(() => {
    window.__GA__.step('start-classroom-prediction');
    window.__GA__.step('select-paired-desks');
    window.__GA__.step('select-question-cards');
    window.__GA__.step('predict-pair-survey');
  });
  await page.waitForFunction(() => window.events.some(message => message.type === 'level_completed' && message.payload.levelId === 'G06-04-01-L002'));
  const levelCompletions = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload));
  const classroomCompletion = levelCompletions.find(message => message.levelId === 'G06-04-01-L002');
  assert.ok(classroomCompletion, `guided classroom completion emitted: ${JSON.stringify(levelCompletions)}`);
  assert.equal(classroomCompletion.phase, 'guided');
  assert.equal(classroomCompletion.tasksCorrect, 3);
  assert.equal(classroomCompletion.tasksIndependentCorrect, 0, 'guided work does not claim independent mastery');
  assert.ok(!(await page.evaluate(() => window.events.some(message => message.type === 'game_completed'))), 'L002 does not finish before independent transfer');
  await restoredFrame.evaluate(() => {
    window.__GA__.step('start-visitor-prediction');
    window.__GA__.step('hear-school-bell');
    window.__GA__.step('select-visitor-badge');
    window.__GA__.step('select-campus-map');
    window.__GA__.step('predict-school-tour');
  });
  const visitorCompletion = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L003'));
  assert.ok(visitorCompletion, 'independent visitor level completion emitted');
  assert.equal(visitorCompletion.phase, 'independent');
  assert.equal(visitorCompletion.tasksCorrect, 3);
  assert.equal(visitorCompletion.tasksIndependentCorrect, 3);
  assert.ok(!(await page.evaluate(() => window.events.some(message => message.type === 'game_completed'))), 'L003 completes a level but not the 180-level game');
  await restoredFrame.evaluate(() => {
    window.__ctx.game.audio.setMuted(false);
    window.__GA__.step('start-listening-main-topic');
    window.__GA__.step('play-school-announcement');
    window.__ctx.lessonAnnouncementAudio.pause();
    window.__ctx.lessonAnnouncementAudio.dispatchEvent(new Event('ended'));
    window.__GA__.step('pick-topic-assembly');
  });
  await page.waitForFunction(() => window.events.some(message => message.type === 'level_completed' && message.payload.levelId === 'G06-04-01-L004'));
  const topicCompletion = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L004'));
  assert.equal(topicCompletion.tasksIndependentCorrect, 0, 'whole-item topic model is not independent mastery');
  await restoredFrame.evaluate(() => {
    window.__GA__.step('start-guided-listening-details');
    window.__GA__.step('play-details-announcement');
    window.__ctx.lessonAnnouncementAudio.pause();
    window.__ctx.lessonAnnouncementAudio.dispatchEvent(new Event('ended'));
    window.__GA__.step('pick-time-nine');
    window.__GA__.step('pick-place-main-hall');
  });
  await page.waitForFunction(() => window.events.some(message => message.type === 'level_completed' && message.payload.levelId === 'G06-04-01-L005'));
  const detailsCompletion = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L005'));
  assert.equal(detailsCompletion.phase, 'guided');
  assert.equal(detailsCompletion.tasksIndependentCorrect, 0, 'guided detail practice is not independent transfer');
  await restoredFrame.evaluate(() => {
    window.__GA__.step('start-independent-listening-transfer');
    window.__GA__.step('play-republic-day-announcement');
    window.__ctx.lessonTransferAudio.pause();
    window.__ctx.lessonTransferAudio.dispatchEvent(new Event('ended'));
    window.__GA__.step('pick-transfer-time-ten');
    window.__GA__.step('pick-transfer-place-garden');
    window.__GA__.step('pick-transfer-item-banner');
  });
  await page.waitForFunction(() => window.events.some(message => message.type === 'level_completed' && message.payload.levelId === 'G06-04-01-L006'));
  const transferCompletion = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L006'));
  assert.equal(transferCompletion.phase, 'independent');
  assert.equal(transferCompletion.tasksCorrect, 3);
  assert.equal(transferCompletion.tasksIndependentCorrect, 3, 'new announcement transfer is independent evidence');
  await restoredFrame.evaluate(() => {
    window.__GA__.step('start-listening-meaning-model');
    window.__GA__.step('predict-meaning-celebration');
    window.__GA__.step('play-republic-day-meaning-announcement');
    window.__ctx.lessonMeaningAudio.pause();
    window.__ctx.lessonMeaningAudio.dispatchEvent(new Event('ended'));
    window.__GA__.step('classify-meaning-flag-team');
    window.__GA__.step('classify-meaning-national-anthem');
    window.__GA__.step('compare-meaning-celebration-clues');
  });
  await page.waitForFunction(() => window.events.some(message => message.type === 'level_completed' && message.payload.levelId === 'G06-04-01-L007'));
  const meaningCompletion = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L007'));
  assert.equal(meaningCompletion.phase, 'model');
  assert.equal(meaningCompletion.tasksCorrect, 4);
  assert.equal(meaningCompletion.tasksIndependentCorrect, 0, 'L007 models L3 a-c and does not claim independent mastery');
  await restoredFrame.evaluate(() => {
    window.__GA__.step('start-responsibility-guided-level');
    window.__GA__.step('play-responsibility-announcement');
    window.__ctx.lessonResponsibilityAudio.pause();
    window.__ctx.lessonResponsibilityAudio.dispatchEvent(new Event('ended'));
    window.__GA__.step('responsibility-choir-routine');
    window.__GA__.step('identify-responsibility-ended-routine');
    window.__GA__.step('responsibility-map-evidence');
    window.__GA__.step('connect-responsibility-book-and-shelf-clues');
    window.__GA__.step('responsibility-leave-books');
    window.__GA__.step('infer-class-helper-next-action');
  });
  await page.waitForFunction(() => window.events.some(message => message.type === 'level_completed' && message.payload.levelId === 'G06-04-01-L008'));
  const responsibilityCompletion = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L008'));
  assert.equal(responsibilityCompletion.phase, 'guided');
  assert.equal(responsibilityCompletion.tasksCorrect, 3);
  assert.equal(responsibilityCompletion.tasksIndependentCorrect, 0, 'L008 guides L3 d-e and does not claim independent mastery');
  await restoredFrame.evaluate(() => {
    window.__GA__.step('start-independent-class-leader-transfer');
    window.__GA__.step('play-class-leader-assembly-announcement');
    window.__ctx.lessonLeaderAudio.pause();
    window.__ctx.lessonLeaderAudio.dispatchEvent(new Event('ended'));
    window.__GA__.step('class-leader-check-lunch-tray');
    window.__GA__.step('class-leader-check-class-list');
    window.__GA__.step('replay-class-leader-assembly-announcement');
    window.__ctx.lessonLeaderAudio.pause();
    window.__ctx.lessonLeaderAudio.dispatchEvent(new Event('ended'));
    window.__GA__.step('class-leader-take-school-flag');
    window.__GA__.step('class-leader-order-duty-sequence');
    window.__GA__.step('class-leader-leave-student-behind');
    window.__GA__.step('class-leader-wait-for-everyone-ready');
  });
  const leaderStateAfterRepairRoute = await restoredFrame.evaluate(() => ({stage: window.__GA__.state().stage, mistakes: window.__GA__.state().listeningMistakes, legal: window.__GA__.legalActions()}));
  console.log(JSON.stringify({leaderStateAfterRepairRoute}));
  await page.waitForFunction(() => window.events.some(message => message.type === 'level_completed' && message.payload.levelId === 'G06-04-01-L009'));
  const leaderCompletionWithRepairs = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L009'));
  assert.equal(leaderCompletionWithRepairs.phase, 'independent');
  assert.equal(leaderCompletionWithRepairs.tasksCorrect, 4);
  assert.equal(leaderCompletionWithRepairs.tasksIndependentCorrect, 0, 'corrected choices do not receive independent mastery credit');
  assert.equal(await restoredFrame.evaluate(() => window.__ctx.classroomRoot.getObjectByName('class-leader-preflight-board').getObjectByName('class-leader-ready-evidence').visible), true, 'L009 world state changes after the responsibility decision');
  assert.ok(!(await page.evaluate(() => window.events.some(message => message.type === 'game_completed'))), 'L009 completion never marks the full game complete');
  assert.ok(!(await page.evaluate(() => window.events.some(message => message.type === 'game_completed'))), 'partial level sequence never marks the whole game complete');
  await page.evaluate(() => { window.events.length = 0; document.querySelector('iframe').src = '/game/?q=low&direct-level=1'; });
  const directFrame = await page.waitForFrame(candidate => candidate.url().includes('direct-level=1'));
  await directFrame.waitForFunction(() => window.__APP_READY__ && window.MasalBridge?.embedded, {timeout: 120000});
  await sendInit(2, null, false, 'G06-04-01-L004');
  await directFrame.waitForFunction(() => window.__GA__.state().stage === 'listening-topic-ready' && window.__ctx.lessonLocation === 'classroom', {timeout: 10000});
  const directStart = await page.evaluate(() => window.events.filter(message => message.type === 'level_started').map(message => message.payload));
  assert.ok(directStart.some(message => message.levelId === 'G06-04-01-L004'), `direct Academy level start: ${JSON.stringify(directStart)}`);
  await page.evaluate(() => { window.events.length = 0; document.querySelector('iframe').src = '/game/?q=low&direct-transfer=1'; });
  const transferFrame = await page.waitForFrame(candidate => candidate.url().includes('direct-transfer=1'));
  await transferFrame.waitForFunction(() => window.__APP_READY__ && window.MasalBridge?.embedded, {timeout: 120000});
  await sendInit(3, null, false, 'G06-04-01-L006');
  await transferFrame.waitForFunction(() => window.__GA__.state().stage === 'listening-transfer-ready' && window.__ctx.lessonLocation === 'classroom', {timeout: 10000});
  const directTransferStart = await page.evaluate(() => window.events.filter(message => message.type === 'level_started').map(message => message.payload));
  assert.ok(directTransferStart.some(message => message.levelId === 'G06-04-01-L006' && message.phase === 'independent'), `direct Academy L006 start: ${JSON.stringify(directTransferStart)}`);
  await page.evaluate(() => { window.events.length = 0; document.querySelector('iframe').src = '/game/?q=low&direct-meaning=1'; });
  const meaningFrame = await page.waitForFrame(candidate => candidate.url().includes('direct-meaning=1'));
  await meaningFrame.waitForFunction(() => window.__APP_READY__ && window.MasalBridge?.embedded, {timeout: 120000});
  await sendInit(4, null, false, 'G06-04-01-L007');
  await meaningFrame.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-prediction' && window.__ctx.lessonLocation === 'classroom', {timeout: 10000});
  const directMeaningStart = await page.evaluate(() => window.events.filter(message => message.type === 'level_started').map(message => message.payload));
  assert.ok(directMeaningStart.some(message => message.levelId === 'G06-04-01-L007' && message.phase === 'model'), `direct Academy L007 start: ${JSON.stringify(directMeaningStart)}`);
  await page.evaluate(() => { window.events.length = 0; document.querySelector('iframe').src = '/game/?q=low&direct-responsibility=1'; });
  const responsibilityFrame = await page.waitForFrame(candidate => candidate.url().includes('direct-responsibility=1'));
  await responsibilityFrame.waitForFunction(() => window.__APP_READY__ && window.MasalBridge?.embedded, {timeout: 120000});
  await sendInit(5, null, false, 'G06-04-01-L008');
  await responsibilityFrame.waitForFunction(() => window.__GA__.state().stage === 'responsibility-ready' && window.__ctx.lessonLocation === 'classroom', {timeout: 10000});
  const directResponsibilityStart = await page.evaluate(() => window.events.filter(message => message.type === 'level_started').map(message => message.payload));
  assert.ok(directResponsibilityStart.some(message => message.levelId === 'G06-04-01-L008' && message.phase === 'guided'), `direct Academy L008 start: ${JSON.stringify(directResponsibilityStart)}`);
  await page.evaluate(() => { window.events.length = 0; document.querySelector('iframe').src = '/game/?q=low&direct-leader=1'; });
  const leaderFrame = await page.waitForFrame(candidate => candidate.url().includes('direct-leader=1'));
  await leaderFrame.waitForFunction(() => window.__APP_READY__ && window.MasalBridge?.embedded, {timeout: 120000});
  await sendInit(6, null, false, 'G06-04-01-L009');
  await leaderFrame.waitForFunction(() => window.__GA__.state().stage === 'leader-ready' && window.__ctx.lessonLocation === 'classroom', {timeout: 10000});
  const directLeaderStart = await page.evaluate(() => window.events.filter(message => message.type === 'level_started').map(message => message.payload));
  assert.ok(directLeaderStart.some(message => message.levelId === 'G06-04-01-L009' && message.phase === 'independent'), `direct Academy L009 start: ${JSON.stringify(directLeaderStart)}`);
  await leaderFrame.evaluate(() => {
    window.__GA__.step('play-class-leader-assembly-announcement');
    window.__ctx.lessonLeaderAudio.pause();
    window.__ctx.lessonLeaderAudio.dispatchEvent(new Event('ended'));
    window.__GA__.step('class-leader-check-class-list');
    window.__GA__.step('class-leader-take-school-flag');
    window.__GA__.step('class-leader-order-duty-sequence');
    window.__GA__.step('class-leader-wait-for-everyone-ready');
  });
  await page.waitForFunction(() => window.events.some(message => message.type === 'level_completed' && message.payload.levelId === 'G06-04-01-L009'));
  const cleanLeaderCompletion = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L009'));
  assert.equal(cleanLeaderCompletion.tasksIndependentCorrect, 4, 'all four first-try responses count as independent evidence');
  await page.evaluate(() => { window.events.length = 0; document.querySelector('iframe').src = '/game/?q=low&direct-reflection=1'; });
  const reflectionFrame = await page.waitForFrame(candidate => candidate.url().includes('direct-reflection=1'));
  await reflectionFrame.waitForFunction(() => window.__APP_READY__ && window.MasalBridge?.embedded, {timeout: 120000});
  await sendInit(7, null, false, 'G06-04-01-L010');
  await reflectionFrame.waitForFunction(() => window.__GA__.state().stage === 'reflection-thought' && window.__ctx.lessonLocation === 'classroom', {timeout: 10000});
  const directReflectionStart = await page.evaluate(() => window.events.filter(message => message.type === 'level_started').map(message => message.payload));
  assert.ok(directReflectionStart.some(message => message.levelId === 'G06-04-01-L010' && message.phase === 'model'), `direct Academy reflection start: ${JSON.stringify(directReflectionStart)}`);
  await reflectionFrame.evaluate(() => {
    window.__GA__.step('play-listening-reflection-announcement');
    window.__ctx.lessonLeaderAudio.pause();
    window.__ctx.lessonLeaderAudio.dispatchEvent(new Event('ended'));
    window.__GA__.step('reflection-flag-colour-only');
    window.__GA__.step('identify-reflection-changing-evidence');
    window.__GA__.step('reflection-feeling-colour-only');
    window.__GA__.step('choose-evidence-linked-personal-reflection');
  });
  await page.waitForFunction(() => window.events.some(message => message.type === 'level_completed' && message.payload.levelId === 'G06-04-01-L010'));
  const reflectionCompletion = await page.evaluate(() => window.events.filter(message => message.type === 'level_completed').map(message => message.payload).find(message => message.levelId === 'G06-04-01-L010'));
  assert.equal(reflectionCompletion.phase, 'model');
  assert.equal(reflectionCompletion.tasksCorrect, 2);
  assert.equal(reflectionCompletion.tasksIndependentCorrect, 0, 'modeled reflection never awards independent mastery');
  const personalReflectionAttempt = await page.evaluate(() => window.events.filter(message => message.type === 'attempt' && message.payload.stepId === 'convey-personal-evidence-linked-thought-or-feeling').at(-1).payload);
  assert.equal(personalReflectionAttempt.response, 'reflection-card-submitted', 'the selected personal feeling or thought is not stored in the assessment event');
  assert.ok(!(await page.evaluate(() => window.events.some(message => message.type === 'game_completed'))), 'L010 does not complete the full game');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({pass: true, init: 'accepted, no profile read', save: 'snapshot emitted before completion', restore: 'v3 migrated silently and state-preserving', modelCompletion: {phase: modelCompletion.phase, tasksCorrect: modelCompletion.tasksCorrect, tasksIndependentCorrect: modelCompletion.tasksIndependentCorrect}, classroomCompletion: {phase: classroomCompletion.phase, tasksCorrect: classroomCompletion.tasksCorrect, tasksIndependentCorrect: classroomCompletion.tasksIndependentCorrect}, visitorCompletion: {phase: visitorCompletion.phase, tasksCorrect: visitorCompletion.tasksCorrect, tasksIndependentCorrect: visitorCompletion.tasksIndependentCorrect}, topicCompletion, detailsCompletion, transferCompletion, meaningCompletion, responsibilityCompletion, directStart, directTransferStart, directMeaningStart, directResponsibilityStart, gameCompleted: false, restoreEvents, errors}));
} finally {
  await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
