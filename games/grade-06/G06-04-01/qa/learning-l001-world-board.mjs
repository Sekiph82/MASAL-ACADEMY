import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'],
});

async function openGame(touch) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8770/index.html?q=low', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  if (touch) {
    const startBox = await page.$eval('[data-action="start"]', node => {
      const box = node.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    });
    await page.touchscreen.tap(startBox.x, startBox.y);
  } else await page.click('[data-action="start"]');
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  return { page, errors };
}

async function pointFor(page, id) {
  return page.evaluate(targetId => {
    const item = window.__ctx.interactables.find(candidate => candidate.id === targetId);
    if (!item || item.disabled) throw new Error(`Unavailable world target: ${targetId}`);
    item.object.updateWorldMatrix(true, false);
    const point = item.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
    const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (point.x + 1) * rect.width / 2, y: rect.top + (1 - point.y) * rect.height / 2, z: point.z };
  }, id);
}

async function useWorldTarget(page, id, touch) {
  const point = await pointFor(page, id);
  assert.ok(point.z > -1 && point.z < 1, `${id} is in camera depth range`);
  if (touch) await page.touchscreen.tap(point.x, point.y);
  else { await page.mouse.move(point.x, point.y); await page.mouse.click(point.x, point.y); }
}

try {
  for (const touch of [false, true]) {
    const { page, errors } = await openGame(touch);
    await useWorldTarget(page, 'deskLamp', touch);
    await page.waitForFunction(() => window.__GA__.state().stage === 'match-event');
    const panelText = await page.$eval('.lesson-panel', node => node.innerText);
    const panelButtons = await page.$eval('.lesson-panel', node => [...node.querySelectorAll('button')].map(button => button.innerText.trim()));
    assert.equal(panelButtons.some(text => /^(🏫\s*)?School assembly$|^(📚\s*)?Library visit$|^(🍽️\s*)?Lunch break$/i.test(text)), false, 'event answers are not repeated as lesson-panel buttons');
    assert.match(panelText, /tahtadaki ilgili nesneye dokun/i, 'panel directs the learner to inspect and use world props');
    if (!touch) await page.screenshot({ path: fileURLToPath(new URL('./level-L001-world-board-mouse-1180x820.png', import.meta.url)) });
    const yaw = await page.evaluate(() => window.__ctx.controls.state.yaw);
    await useWorldTarget(page, 'topic-route-assembly', touch);
    await page.waitForFunction(() => window.__GA__.state().stage === 'match-evidence');
    const evidenceButtons = await page.$eval('.lesson-panel', node => [...node.querySelectorAll('button')].map(button => button.innerText.trim()));
    assert.equal(evidenceButtons.some(text => /Bayrak \+ birlikte duran öğrenciler|Kitaplar \+ sessiz raflar|Tepsi \+ çatal/i.test(text)), false, 'evidence answers are not panel buttons');
    await useWorldTarget(page, 'topic-route-assembly', touch);
    await page.waitForFunction(() => window.__GA__.state().stage === 'complete');
    assert.equal(await page.evaluate(() => window.__ctx.controls.state.yaw), yaw, 'world clue selection does not rotate the camera');
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L001', mouse: 'world prop taps advance event and evidence stages', touch: 'world prop taps advance event and evidence stages', camera: 'stable while selecting props', errors: [] }));
} finally {
  await browser.close();
}
