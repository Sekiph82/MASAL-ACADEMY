import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });

async function position(page, id) {
  return page.evaluate(targetId => {
    const item = window.__ctx.interactables.find(candidate => candidate.id === targetId);
    if (!item || item.disabled) throw new Error(`Unavailable visitor-world target: ${targetId}`);
    item.object.updateWorldMatrix(true, false);
    const p = item.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
    const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (p.x + 1) * rect.width / 2, y: rect.top + (1 - p.y) * rect.height / 2, z: p.z };
  }, id);
}

async function tap(page, id, touch) {
  const p = await position(page, id);
  assert.ok(p.z > -1 && p.z < 1, `${id} is visible to the camera`);
  if (touch) await page.touchscreen.tap(p.x, p.y);
  else { await page.mouse.move(p.x, p.y); await page.mouse.click(p.x, p.y); }
}

async function run(touch) {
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
  await page.waitForFunction(() => (document.querySelector('.lesson-panel')?.getBoundingClientRect().width || 0) > 0);
  const shell = await page.evaluate(() => {
    const bounds = (selector) => {
      const element = document.querySelector(selector);
      const rect = element?.getBoundingClientRect();
      return rect ? { x: rect.x, width: rect.width } : null;
    };
    return { sidebar: bounds('#lesson-sidebar'), world: bounds('#ui'), lesson: bounds('.lesson-panel'), viewport: innerWidth };
  });
  assert.ok(shell.sidebar && shell.world && shell.lesson, 'shared lesson and world shell is mounted');
  assert.ok(Math.abs(shell.sidebar.width / shell.viewport - 0.2) < 0.003, 'lesson sidebar uses the 20% landscape column');
  assert.ok(Math.abs(shell.world.width / shell.viewport - 0.8) < 0.003, '3D world uses the 80% landscape column');
  assert.ok(shell.lesson.x <= 1 && shell.lesson.width >= shell.sidebar.width - 4, `lesson card fills the left column without a left inset gap: ${JSON.stringify(shell)}`);

  // Reach L003 through the authored world interactions in L001–L002.
  await tap(page, 'deskLamp', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-event');
  await tap(page, 'topic-route-assembly', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-evidence');
  await tap(page, 'topic-route-assembly', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'complete');
  await tap(page, 'classroom-prediction-start', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-clues');
  await tap(page, 'classroom-paired-desks-clue', touch);
  await tap(page, 'classroom-question-cards-clue', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-predict');
  await tap(page, 'classroom-paired-desks-clue', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'classroom-complete');
  const visitorStart = await page.$('[data-ga-action="start-visitor-prediction"]');
  assert.ok(visitorStart, 'next level launch button is available');
  if (touch) {
    const b = await visitorStart.boundingBox();
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  } else await visitorStart.click();
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-clues');

  const clueButtons = await page.$eval('.lesson-panel', node => [...node.querySelectorAll('button')].map(button => button.innerText.trim()));
  assert.equal(clueButtons.some(text => /Visitor badge|School map|Celebration flag|Lunch tray|Hear the school bell/i.test(text)), false, 'visitor evidence and bell controls are not lesson-panel answers');
  assert.equal(await page.evaluate(() => window.__ctx.interactables.find(item => item.id === 'visitor-school-bell').disabled), false, 'bell is a world target');
  await tap(page, 'visitor-school-bell', touch);
  assert.equal(await page.evaluate(() => window.__GA__.state().visitorBellHeard), true, 'physical bell plays before evidence selection');
  await tap(page, 'visitor-guide-world-evidence-class-banner', touch);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'visitor-clues', 'flag clue remains a retryable world distractor');
  assert.equal(await page.evaluate(() => window.__GA__.state().visitorMistakes), 1, 'wrong world clue is recorded');
  const firstEvidence = touch ? 'visitor-guide-world-evidence-garden-map' : 'visitor-guide-world-evidence-new-student';
  const secondEvidence = touch ? 'visitor-guide-world-evidence-new-student' : 'visitor-guide-world-evidence-garden-map';
  await tap(page, firstEvidence, touch);
  assert.equal(await page.evaluate(() => window.__GA__.state().visitorClues.length), 1, 'one clue alone does not advance');
  const oneCluePrompt = await page.$eval('.lesson-panel', node => node.innerText);
  assert.match(oneCluePrompt, touch
    ? /Okul haritasını buldun[\s\S]*ziyaretçi kartını seçerek/i
    : /Ziyaretçi kartını buldun[\s\S]*okul haritasını seç/i, 'the first selected clue names the missing second evidence in the lesson panel');
  if (!touch) await page.screenshot({ path: fileURLToPath(new URL('./level-L003-first-clue-feedback-1180x820.png', import.meta.url)) });
  await tap(page, secondEvidence, touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-predict');

  const predictionButtons = await page.$eval('.lesson-panel', node => [...node.querySelectorAll('button')].map(button => button.innerText.trim()));
  assert.equal(predictionButtons.some(text => /shows the visitor around|joins an assembly|lunch line/i.test(text)), false, 'prediction choices are world actions, not panel answers');
  if (!touch) await page.screenshot({ path: fileURLToPath(new URL('./level-L003-visitor-prediction-mouse-1180x820.png', import.meta.url)) });
  const yaw = await page.evaluate(() => window.__ctx.controls.state.yaw);
  await tap(page, 'visitor-guide-world-evidence-class-banner', touch);
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'visitor-predict', 'assembly prediction stays retryable');
  assert.ok(await page.evaluate(() => window.__GA__.state().visitorMistakes > 0), 'wrong prediction is recorded');
  await tap(page, 'visitor-guide-world-evidence-garden-map', touch);
  await page.waitForFunction(() => window.__GA__.state().stage === 'visitor-complete');
  assert.equal(await page.evaluate(() => window.__ctx.controls.state.yaw), yaw, 'world choice taps do not rotate the camera');
  assert.deepEqual(errors, []);
  await page.close();
  return errors;
}

try {
  const errors = [...await run(false), ...await run(true)];
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L003', mouse: 'bell, two clues, retryable wrong prediction and map application', touch: 'same full authored route through L001–L003', camera: 'stable during world selection', errors }));
} finally {
  await browser.close();
}
