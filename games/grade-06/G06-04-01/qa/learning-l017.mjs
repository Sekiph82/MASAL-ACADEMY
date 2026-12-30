import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { join } from 'node:path';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'],
});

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

  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4193/?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  const seeded = await page.evaluate(() => {
    const app = window.__GA__;
    return app.restore({ ...app.snapshot(), stage: 'reading-notice-complete', turn: 1100, listeningMistakes: 0 });
  });
  assert.equal(seeded, true);
  await (await page.$('[data-ga-action="start-guided-helper-notice-reading"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-role-ready' && window.__ctx.lessonLocation === 'classroom');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L017-opening-1400x876.png') });
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-role-clues');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L017-active-1400x876.png') });
  await (await page.$('[data-ga-action="connect-helper-badge-and-library-books"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await tapWorld('reading-notice-world-connect-helper-badge-and-route-arrow');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-role-prediction');
  await (await page.$('[data-ga-action="predict-helper-prepares-lunch"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await tapWorld('reading-notice-world-predict-helper-guides-group-to-assembly');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-role-complete' && window.__GA__.state().listeningMistakes === 2);
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L017-complete-1400x876.png') });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, route: 'L016 model completion → L017 guided role/route notice', worldActions: ['inspect helper notice', 'connect badge and corridor arrow', 'predict assembly guidance'], panelRepairActions: 2, independentMastery: 0, input: 'projected pointer clicks in Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
}
