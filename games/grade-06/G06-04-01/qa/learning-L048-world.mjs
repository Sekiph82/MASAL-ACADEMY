import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const gameRoot = resolve(fileURLToPath(new URL('../game/', import.meta.url)));
const mime = new Map([['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'], ['.css', 'text/css; charset=utf-8'], ['.json', 'application/json; charset=utf-8'], ['.png', 'image/png'], ['.svg', 'image/svg+xml'], ['.wav', 'audio/wav'], ['.mp3', 'audio/mpeg'], ['.woff2', 'font/woff2'], ['.glb', 'model/gltf-binary']]);
const server = createServer((request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); } catch { response.writeHead(400).end('Bad request'); return; }
  if (pathname === '/') pathname = '/index.html';
  const file = resolve(gameRoot, `.${pathname}`);
  if (!file.startsWith(`${gameRoot}${sep}`) || !existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end('Not found'); return; }
  response.writeHead(200, { 'content-type': mime.get(extname(file).toLowerCase()) || 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(response);
});

try {
  await new Promise((resolveListen, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolveListen); });
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  async function tapWorld(targetId, input = 'mouse') {
    const point = await page.evaluate((id) => {
      const target = window.__ctx.interactables.find((item) => item.id === id);
      if (!target || target.disabled) throw new Error(`World target unavailable: ${id}`);
      target.object.updateWorldMatrix(true, false);
      const projected = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
      return { x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2, z: projected.z };
    }, targetId);
    assert.ok(point.z < 1, `${targetId} projects into camera`);
    if (input === 'touch') await page.touchscreen.tap(point.x, point.y); else await page.mouse.click(point.x, point.y);
  }
  async function startLevel(turn) {
    assert.equal(await page.evaluate((nextTurn) => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'writing-quiet-reorg-complete', turn: nextTurn, listeningMistakes: 0, announcementPlayed: true, announcementHeard: true }), turn), true);
    await page.evaluate(() => { window.events = []; window.MasalBridge.emit = (type, payload) => window.events.push({ type, payload }); });
    await (await page.$('[data-ga-action="start-independent-assembly-helper-message"]')).tap();
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-assembly-transfer-ready');
    await tapWorld('reading-notice-world-inspect');
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-assembly-transfer-purpose');
  }
  async function choose(action, input = 'mouse') { await tapWorld(`reading-notice-world-${action}`, input); }
  async function builtRows() { return page.evaluate(() => [1, 2, 3, 4].map((index) => window.__ctx.scene.getObjectByName(`writing-assembly-transfer-built-line-${index}`)?.visible)); }
  async function finishDraft() {
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-assembly-transfer-draft');
    const input = await page.$('#assembly-transfer-draft');
    const submit = await page.$('[data-ga-action="submit-assembly-helper-message-draft"]');
    assert.ok(input && submit);
    assert.equal(await submit.evaluate((button) => button.disabled), true);
    await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L048-draft-1400x876.png') });
    await input.type('Dear class helpers, meet on Monday at 8:30 in the main hall. Please bring the class flag.');
    assert.equal(await submit.evaluate((button) => button.disabled), false);
    const text = await input.evaluate((field) => field.value);
    const typingState = await page.evaluate(() => ({ panelHidden: document.querySelector('.lesson-panel')?.hidden, photo: window.__ctx.game.state.photo }));
    assert.deepEqual(typingState, { panelHidden: false, photo: false });
    assert.ok(!(await page.evaluate(() => JSON.stringify(window.__GA__.snapshot()))).includes(text));
    const rect = await submit.evaluate((button) => { button.scrollIntoView({ block: 'nearest' }); const box = button.getBoundingClientRect(); return { x: box.x, y: box.y, width: box.width, height: box.height }; });
    await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-assembly-transfer-complete');
    assert.ok(!(await page.evaluate(() => JSON.stringify(window.__GA__.snapshot()))).includes(text));
  }

  await page.goto(process.env.GAME_URL || `http://127.0.0.1:${server.address().port}/?q=low`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);

  await startLevel(5000);
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L048-world-opening-1400x876.png') });
  await choose('choose-library-visit-purpose'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await choose('choose-prepare-morning-assembly', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-assembly-transfer-facts');
  await choose('choose-bookshelf-source-facts'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await choose('choose-hall-time-flag-source-facts', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-assembly-transfer-reader');
  await choose('choose-public-visitors-reader'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await choose('choose-class-helpers-reader', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-assembly-transfer-order');
  await choose('choose-duty-detail-before-greeting'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 4);
  await choose('choose-greeting-before-duty-detail', 'touch'); await finishDraft();
  const repaired = await page.evaluate(() => ({ state: window.__GA__.state(), rows: [1, 2, 3, 4].map((index) => window.__ctx.scene.getObjectByName(`writing-assembly-transfer-built-line-${index}`)?.visible) }));
  assert.equal(repaired.state.listeningMistakes, 4);
  assert.deepEqual(repaired.rows, [true, true, true, true]);
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L048-world-active-1400x876.png') });

  await startLevel(5100);
  await choose('choose-prepare-morning-assembly', 'touch');
  await choose('choose-hall-time-flag-source-facts');
  await choose('choose-class-helpers-reader', 'touch');
  await choose('choose-greeting-before-duty-detail');
  await finishDraft();
  const clean = await page.evaluate(() => ({ state: window.__GA__.state(), rows: [1, 2, 3, 4].map((index) => window.__ctx.scene.getObjectByName(`writing-assembly-transfer-built-line-${index}`)?.visible) }));
  assert.equal(clean.state.listeningMistakes, 0);
  assert.deepEqual(clean.rows, [true, true, true, true]);
  assert.deepEqual(errors, []);
  const completion = await page.evaluate(() => window.events.filter((event) => event.type === 'level_completed' && event.payload.levelId === 'G06-04-01-L048').at(-1)?.payload);
  assert.equal(completion?.tasksIndependentCorrect, 0, 'unsaved unreviewed writing cannot grant automatic mastery');
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L048', worldActions: 18, panelMouseSubmissions: 2, repairedMistakes: repaired.state.listeningMistakes, cleanMistakes: clean.state.listeningMistakes, boardPlanVisible: true, freeWritingTypedButNotStored: true, independentMasteryCredit: completion.tasksIndependentCorrect, device: 'Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
