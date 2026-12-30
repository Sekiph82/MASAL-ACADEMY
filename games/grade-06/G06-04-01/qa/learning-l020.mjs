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
  assert.equal(await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'reading-skim-model-complete', turn: 1400, listeningMistakes: 0 })), true);
  await (await page.$('[data-ga-action="start-guided-quiet-entry-scan"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-scan-guided-ready' && window.__ctx.lessonLocation === 'classroom');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L020-opening-1400x876.png') });
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-scan-guided-action');
  await (await page.$('[data-ga-action="select-role-as-action"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await tapWorld('reading-notice-world-find-quiet-entry-action');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-scan-guided-place');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L020-active-1400x876.png') });
  await (await page.$('[data-ga-action="select-assembly-hall-as-place"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await tapWorld('reading-notice-world-select-classroom-door-as-place');
  await page.waitForFunction(() => window.__GA__.state().stage === 'reading-scan-guided-complete' && window.__GA__.state().listeningMistakes === 2);
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L020-complete-1400x876.png') });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, route: 'L019 skimming model → L020 guided action/place scan', worldActions: ['inspect labeled notice', 'find ACTION entry quietly', 'find PLACE classroom door'], panelRepairs: ['role confused for action', 'unsupported assembly hall'], independentMastery: 0, input: 'projected pointer clicks in Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
}
