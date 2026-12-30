import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });

async function targetPoint(page, id) {
  return page.evaluate(targetId => {
    const item = window.__ctx.interactables.find(candidate => candidate.id === targetId);
    if (!item || item.disabled) throw new Error(`Unavailable world target: ${targetId}`);
    item.object.updateWorldMatrix(true, false);
    const p = item.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
    const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (p.x + 1) * rect.width / 2, y: rect.top + (1 - p.y) * rect.height / 2, z: p.z };
  }, id);
}

async function tapTarget(page, id, touch) {
  const p = await targetPoint(page, id);
  assert.ok(p.z > -1 && p.z < 1, `${id} projects in front of the camera`);
  if (touch) await page.touchscreen.tap(p.x, p.y);
  else { await page.mouse.move(p.x, p.y); await page.mouse.click(p.x, p.y); }
}

async function play(touch) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8770/index.html?q=low', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  if (touch) {
    const b = await page.$eval('[data-action="start"]', node => { const r = node.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await page.touchscreen.tap(b.x, b.y);
  } else await page.click('[data-action="start"]');
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await tapTarget(page, 'deskLamp', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-event');
  await tapTarget(page, 'topic-route-assembly', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-evidence');
  await tapTarget(page, 'topic-route-assembly', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'complete');
  await tapTarget(page, 'classroom-prediction-start', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-clues');

  const cluePanel = await page.$eval('.lesson-panel', node => node.innerText);
  const answerButtons = await page.$eval('.lesson-panel', node => [...node.querySelectorAll('button')].map(button => button.innerText.trim()));
  assert.equal(answerButtons.some(text => /İki sıra karşılıklı|Etkinlik soru kartları|Kutlama bayrağı|Sessiz okuma rafı/i.test(text)), false, 'clue choices are in the 3D scene, not lesson-panel buttons');
  assert.match(cluePanel, /Karşılıklı iki sıraya ve etkinlik soru kartlarına dokun/i);
  assert.equal(await page.evaluate(() => window.__ctx.interactables.find(item => item.id === 'topic-route-lunch').disabled), true, 'unmapped lunch clue cannot appear as an active world choice in L002');
  if (!touch) await page.screenshot({ path: fileURLToPath(new URL('./level-L002-world-clues-mouse-1180x820.png', import.meta.url)) });
  const yaw = await page.evaluate(() => window.__ctx.controls.state.yaw);
  await tapTarget(page, 'classroom-paired-desks-clue', touch);
  assert.equal(await page.evaluate(() => window.__GA__.state().predictionClues.length), 1, 'first clue alone does not advance');
  await tapTarget(page, 'classroom-question-cards-clue', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-predict');
  const predictionButtons = await page.$eval('.lesson-panel', node => [...node.querySelectorAll('button')].map(button => button.innerText.trim()));
  assert.equal(predictionButtons.some(text => /Ask and answer in pairs|Read quietly alone|Prepare a school assembly/i.test(text)), false, 'prediction choices are resolved through world objects');
  assert.equal(await page.evaluate(() => window.__ctx.interactables.find(item => item.id === 'classroom-question-cards-clue').disabled), true, 'clue-only card cannot be reused as a prediction target');
  await tapTarget(page, 'topic-route-library', touch);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'classroom-predict', 'unsupported library prediction stays retryable');
  const mistakes = await page.evaluate(() => window.__GA__.state().classroomMistakes);
  assert.ok(mistakes > 0, 'wrong world choice records the misconception');
  await tapTarget(page, 'classroom-paired-desks-clue', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-complete');
  assert.equal(await page.evaluate(() => window.__ctx.controls.state.yaw), yaw, 'world taps do not rotate the camera');
  assert.deepEqual(errors, []);
  if (!touch) await page.screenshot({ path: fileURLToPath(new URL('./level-L002-world-prediction-mouse-1180x820.png', import.meta.url)) });
  await page.close();
  return errors;
}

try {
  const errors = [...await play(false), ...await play(true)];
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L002', mouse: 'two in-world clues, retryable incorrect prediction, correct world application', touch: 'same flow by touchscreen taps', camera: 'stable during choices', errors }));
} finally {
  await browser.close();
}
