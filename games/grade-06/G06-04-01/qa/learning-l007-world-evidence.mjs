import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8765/index.html?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).click();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await page.waitForFunction(() => document.querySelector('.lesson-panel') && !document.querySelector('.lesson-panel').hidden);
  const opening = await page.evaluate(() => {
    const action = window.__GA__.legalActions().find(item => item.id === 'use-desk-lamp');
    const prompt = document.querySelector('[data-ga-prompt="use-desk-lamp"]');
    const mark = document.querySelector('[data-ga-first-cue="use-desk-lamp"]');
    const button = document.querySelector('[data-ga-action="use-desk-lamp"]');
    const rect = element => { const box = element?.getBoundingClientRect(); return box ? { x: box.x, y: box.y, width: box.width, height: box.height, display: getComputedStyle(element).display, visibility: getComputedStyle(element).visibility } : null; };
    return { stage: window.__GA__.state().stage, action: action?.id, actionText: button?.textContent?.trim(), promptText: prompt?.textContent?.trim(), promptVisible: Boolean(prompt && prompt.getBoundingClientRect().width && getComputedStyle(prompt).visibility === 'visible'), firstCueVisible: Boolean(mark && mark.getBoundingClientRect().width && getComputedStyle(mark).visibility === 'visible'), buttonRect: rect(button), cueRect: rect(mark), choicesRect: rect(document.querySelector('.lesson-actions')), panelHidden: document.querySelector('.lesson-panel')?.hidden, gameStarted: window.__ctx.game.state.started, photo: window.__ctx.game.state.photo, ui: window.__ctx.game.ui };
  });
  assert.equal(opening.action, 'use-desk-lamp', `opening action missing: ${JSON.stringify(opening)}`);
  assert.ok(opening.promptVisible || opening.firstCueVisible, `opening cue missing: ${JSON.stringify(opening)}`);
  const panelFit = await page.evaluate(() => {
    const sidebar = document.querySelector('#lesson-sidebar').getBoundingClientRect();
    const panel = document.querySelector('.lesson-panel').getBoundingClientRect();
    return { sidebarX: sidebar.x, sidebarWidth: sidebar.width, panelX: panel.x, panelWidth: panel.width };
  });
  assert.ok(Math.abs(panelFit.panelX - panelFit.sidebarX) <= 1, `lesson panel should start at sidebar edge: ${JSON.stringify(panelFit)}`);
  assert.ok(panelFit.panelWidth >= panelFit.sidebarWidth - 3, `lesson panel should fill sidebar to its divider: ${JSON.stringify(panelFit)}`);
  await page.screenshot({ path: fileURLToPath(new URL('./level-L007-panel-layout-1180x820.png', import.meta.url)) });
  await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'listening-meaning-classify-flag', turn: 2400, listeningMistakes: 0, announcementPlayed: true, announcementHeard: true }));
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-classify-flag');

  async function clickWorldEvidence(id) {
    const projected = await page.evaluate((targetId) => {
      const target = window.__ctx.interactables.find(item => item.id === targetId)?.object;
      if (!target) throw new Error(`Missing world evidence: ${targetId}`);
      target.updateWorldMatrix(true, false);
      const p = target.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
      return { x: rect.left + (p.x + 1) * rect.width / 2, y: rect.top + (1 - p.y) * rect.height / 2, z: p.z };
    }, id);
    assert(projected.z < 1, `${id} should project inside the camera depth range`);
    await page.mouse.move(projected.x, projected.y);
    await page.mouse.click(projected.x, projected.y);
  }

  const yawBefore = await page.evaluate(() => window.__ctx.controls.state.yaw);
  await clickWorldEvidence('meaning-flag-evidence');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-classify-anthem');
  const yawAfter = await page.evaluate(() => window.__ctx.controls.state.yaw);
  assert.equal(yawAfter, yawBefore, 'answer tap must not rotate the camera');

  await clickWorldEvidence('meaning-choir-evidence');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-compare');
  await clickWorldEvidence('meaning-flag-evidence');
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'listening-meaning-compare', 'one clue alone must not finish the comparison');
  await clickWorldEvidence('meaning-choir-evidence');
  await page.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-complete');
  assert.deepEqual(errors, []);

  const touchPage = await browser.newPage();
  await touchPage.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const touchErrors = [];
  touchPage.on('pageerror', error => touchErrors.push(error.message));
  await touchPage.goto(process.env.GAME_URL || 'http://127.0.0.1:8765/index.html?q=low', { waitUntil: 'domcontentloaded' });
  await touchPage.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await touchPage.$('[data-action="start"]')).tap();
  await touchPage.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await touchPage.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'listening-meaning-classify-flag', turn: 2400, listeningMistakes: 0, announcementPlayed: true, announcementHeard: true }));
  await touchPage.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-classify-flag');
  const touchTarget = await touchPage.evaluate(() => {
    const target = window.__ctx.interactables.find(item => item.id === 'meaning-flag-evidence').object;
    target.updateWorldMatrix(true, false);
    const p = target.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
    const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (p.x + 1) * rect.width / 2, y: rect.top + (1 - p.y) * rect.height / 2 };
  });
  const touchYaw = await touchPage.evaluate(() => window.__ctx.controls.state.yaw);
  await touchPage.touchscreen.tap(touchTarget.x, touchTarget.y);
  await touchPage.waitForFunction(() => window.__GA__.state().stage === 'listening-meaning-classify-anthem');
  assert.equal(await touchPage.evaluate(() => window.__ctx.controls.state.yaw), touchYaw, 'answer tap must not rotate the camera on touch');
  assert.deepEqual(touchErrors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L007', mechanic: 'mouse and touch select 3D evidence cards; answer taps leave camera fixed', errors, touchErrors }));
} finally {
  await browser.close();
}
