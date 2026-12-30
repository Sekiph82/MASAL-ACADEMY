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
      const projected = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const r = window.__ctx.renderer.domElement.getBoundingClientRect();
      return { x: r.left + (projected.x + 1) * r.width / 2, y: r.top + (1 - projected.y) * r.height / 2, z: projected.z };
    }, targetId);
    assert.ok(p.z < 1, `${targetId} projects into the camera`);
    await page.mouse.click(p.x, p.y);
  }

  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4190/?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  assert.equal(await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'reading-transfer-complete', turn: 1300, listeningMistakes: 0 })), true);
  await (await page.$('[data-ga-action="start-notice-skimming-model"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-skim-model-ready' && window.__ctx.lessonLocation === 'classroom');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L019-opening-1400x876.png') });
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-skim-model-purpose');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L019-active-1400x876.png') });
  await (await page.$('[data-ga-action="identify-library-notice-topic"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await tapWorld('reading-notice-world-identify-assembly-helper-notice-topic');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-skim-model-complete' && window.__GA__.state().listeningMistakes === 1);
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L019-complete-1400x876.png') });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, route: 'L018 completion → L019 model skim of a separate assembly-helper notice', worldActions: ['inspect heading and broad clues', 'identify assembly-help topic'], panelRepairActions: 1, independentMastery: 0, input: 'projected pointer clicks in Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
}
