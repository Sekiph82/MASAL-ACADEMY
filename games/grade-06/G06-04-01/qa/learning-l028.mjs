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

  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4190/?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  assert.equal(await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'vocabulary-model-ready', turn: 2900, listeningMistakes: 0 })), true);
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-ready' && window.__ctx.lessonLocation === 'classroom');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L028-opening-1400x876.png') });
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-topic');
  await tapWorld('reading-notice-world-classify-guide-as-helpful-school-role');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-meaning');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L028-active-1400x876.png') });
  await tapWorld('reading-notice-world-match-guide-word-to-context-meaning');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-complete' && window.__GA__.state().listeningMistakes === 0);
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L028-complete-1400x876.png') });

  await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'vocabulary-model-ready', turn: 3000, listeningMistakes: 0 }));
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-ready');
  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-topic');
  await tapWorld('reading-notice-world-classify-guide-as-place-name');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-topic' && window.__GA__.state().listeningMistakes === 1);
  await tapWorld('reading-notice-world-classify-guide-as-helpful-school-role');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-meaning');
  await tapWorld('reading-notice-world-match-guide-word-to-sound-only');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-meaning' && window.__GA__.state().listeningMistakes === 2);
  await tapWorld('reading-notice-world-match-guide-word-to-context-meaning');
  await page.waitForFunction(() => window.__GA__.state().stage === 'vocabulary-model-complete' && window.__GA__.state().listeningMistakes === 2);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, route: 'L028 inspect guide in visitor-day notice → classify school role → infer contextual meaning', cleanWorldDecisions: ['guide is a helpful school role', 'context means a person who helps visitors find a place'], repairRouteMistakes: 2, independentMasteryClaim: false, input: 'projected pointer clicks in Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
}
