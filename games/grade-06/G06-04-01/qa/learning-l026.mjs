import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { join } from 'node:path';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  async function tapWorld(targetId) {
    const point = await page.evaluate((id) => {
      const target = window.__ctx.interactables.find((item) => item.id === id);
      if (!target || target.disabled) throw new Error(`World target unavailable: ${id}`);
      target.object.updateWorldMatrix(true, false);
      const projected = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
      return { x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2, z: projected.z };
    }, targetId);
    assert.ok(point.z < 1, `${targetId} projects into the camera`);
    await page.mouse.click(point.x, point.y);
  }
  async function buildReply(firstPart) {
    const first = await page.$$('.lesson-sequence-tile');
    const names = await Promise.all(first.map((tile) => tile.evaluate((node) => node.textContent)));
    const firstIndex = names.findIndex((name) => name === firstPart);
    const secondIndex = names.findIndex((name) => name === 'Then I checked the details');
    assert.ok(firstIndex >= 0 && secondIndex >= 0, `reply tiles visible: ${names.join(' | ')}`);
    await first[firstIndex].click();
    const refreshed = await page.$$('.lesson-sequence-tile');
    await refreshed[secondIndex].click();
    const check = await page.$('.lesson-sequence-check');
    await check.click();
  }

  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4190/?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  assert.equal(await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'reading-share-guided-ready', turn: 2500, listeningMistakes: 0 })), true);
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-share-guided-ready' && window.__ctx.lessonLocation === 'classroom');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L026-opening-1400x876.png') });
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-share-guided-choice');
  assert.equal(await page.$eval('[data-ga-action="share-heading-and-detail-check-strategy"]', (button) => button.hidden), true);
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L026-active-1400x876.png') });
  const scrollRange = await page.$eval('#lesson-scroll', (panel) => panel.scrollHeight - panel.clientHeight);
  assert.ok(scrollRange > 0, 'the independent lesson column has overflow content to scroll');
  await page.mouse.move(160, 600);
  await page.mouse.wheel({ deltaY: 480 });
  await page.waitForFunction(() => document.querySelector('#lesson-scroll').scrollTop > 0);
  await buildReply('I also used the heading');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-share-guided-complete' && window.__GA__.state().listeningMistakes === 0);
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L026-complete-1400x876.png') });

  await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'reading-share-guided-ready', turn: 2600, listeningMistakes: 0 }));
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-share-guided-ready');
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-share-guided-choice');
  await buildReply('The notice is about class helpers');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-share-guided-choice' && window.__GA__.state().listeningMistakes === 1);
  await buildReply('I also used the heading');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-share-guided-complete' && window.__GA__.state().listeningMistakes === 1);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, route: 'L026 inspect fictional peer card → assemble a relevant process-sharing reply', assembledSteps: ['I also used the heading', 'Then I checked the details'], repairedRouteMistakes: 1, repairedAttemptIndependentCredit: false, input: 'projected pointer clicks in Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
}
