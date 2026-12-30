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
    const p = await page.evaluate((id) => {
      const target = window.__ctx.interactables.find((item) => item.id === id);
      if (!target || target.disabled) throw new Error(`World target unavailable: ${id}`);
      target.object.updateWorldMatrix(true, false);
      const point = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const r = window.__ctx.renderer.domElement.getBoundingClientRect();
      return { x: r.left + (point.x + 1) * r.width / 2, y: r.top + (1 - point.y) * r.height / 2, z: point.z };
    }, targetId);
    assert.ok(p.z < 1, `${targetId} projects into the camera`);
    await page.mouse.click(p.x, p.y);
  }

  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4190/?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  assert.equal(await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'reading-inference-ready', turn: 2100, listeningMistakes: 0 })), true);
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-inference-ready' && window.__ctx.lessonLocation === 'classroom');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L024-opening-1400x876.png') });
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-inference-purpose');
  await tapWorld('reading-notice-world-infer-hall-is-being-prepared-for-celebration');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-inference-evidence');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L024-active-1400x876.png') });
  await tapWorld('reading-notice-world-choose-paper-flags-by-hall-door-evidence');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-inference-complete' && window.__GA__.state().listeningMistakes === 0);
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L024-complete-1400x876.png') });

  await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'reading-inference-ready', turn: 2200, listeningMistakes: 0 }));
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-inference-ready');
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-inference-purpose');
  await (await page.$('[data-ga-action="infer-lunch-is-being-prepared"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await tapWorld('reading-notice-world-infer-hall-is-being-prepared-for-celebration');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-inference-evidence');
  await (await page.$('[data-ga-action="choose-library-books-evidence"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await tapWorld('reading-notice-world-choose-paper-flags-by-hall-door-evidence');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-inference-complete' && window.__GA__.state().listeningMistakes === 2);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, route: 'L023 guided route inference → L024 independent celebration-purpose inference and textual evidence', cleanWorldDecisions: ['infer celebration preparation from linked flag tasks', 'select class-leader flag placement by hall doors'], repairRouteMistakes: 2, repairedAttemptIndependentCredit: false, input: 'projected pointer clicks in Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
}
