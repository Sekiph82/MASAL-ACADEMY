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
  async function tapWorld(action, input = 'mouse') {
    const point = await page.evaluate((targetId) => {
      const worldTargetId = targetId === 'inspect-republic-day-draft-and-peer-feedback' ? 'reading-notice-world-inspect' : `reading-notice-world-${targetId}`;
      const target = window.__ctx.interactables.find((item) => item.id === worldTargetId);
      if (!target || target.disabled) throw new Error(`World target unavailable: ${targetId}`);
      target.object.updateWorldMatrix(true, false);
      const projected = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
      return { x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2, z: projected.z };
    }, action);
    assert.ok(point.z < 1, `${action} projects into camera`);
    if (input === 'touch') await page.touchscreen.tap(point.x, point.y); else await page.mouse.click(point.x, point.y);
  }
  async function startLevel(turn) {
    assert.equal(await page.evaluate((nextTurn) => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'writing-revision-guided-complete', turn: nextTurn, listeningMistakes: 0, announcementPlayed: true, announcementHeard: true }), turn), true);
    await page.evaluate(() => { window.events = []; window.MasalBridge.emit = (type, payload) => window.events.push({ type, payload }); });
    await (await page.$('[data-ga-action="start-independent-republic-day-feedback-revision"]')).tap();
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-transfer-ready' && window.__ctx.lessonLocation === 'classroom');
    await tapWorld('inspect-republic-day-draft-and-peer-feedback');
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-transfer-feedback');
  }
  async function choose(action, input = 'mouse') { await tapWorld(action, input); }
  async function resultRows() { return page.evaluate(() => [1, 2, 3].map((index) => window.__ctx.scene.getObjectByName(`writing-revision-transfer-result-${index}`)?.visible)); }

  await page.goto(process.env.GAME_URL || `http://127.0.0.1:${server.address().port}/?q=low`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await startLevel(5400);
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L051-world-opening-1400x876.png') });
  await choose('choose-missing-event-topic'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await choose('choose-missing-flag-display-location', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-transfer-edit');
  await choose('keep-vague-flag-sentence'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await choose('revise-flag-sentence-with-display-location', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-transfer-reason');
  await choose('choose-style-only-reason'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await choose('choose-peer-feedback-and-source-reason', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-transfer-complete');
  const repaired = await page.evaluate(() => ({ state: window.__GA__.state(), completion: window.events.filter((message) => message.type === 'level_completed').map((message) => message.payload).filter((payload) => payload.levelId === 'G06-04-01-L051').at(-1) }));
  assert.equal(repaired.state.listeningMistakes, 3);
  assert.equal(repaired.completion.tasksIndependentCorrect, 0);
  assert.deepEqual(await resultRows(), [true, true, true]);
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L051-world-active-1400x876.png') });

  await startLevel(5500);
  await choose('choose-missing-flag-display-location', 'touch');
  await choose('revise-flag-sentence-with-display-location');
  await choose('choose-peer-feedback-and-source-reason', 'touch');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-transfer-complete');
  const clean = await page.evaluate(() => ({ state: window.__GA__.state(), completion: window.events.filter((message) => message.type === 'level_completed').map((message) => message.payload).filter((payload) => payload.levelId === 'G06-04-01-L051').at(-1) }));
  assert.equal(clean.state.listeningMistakes, 0);
  assert.equal(clean.completion.tasksIndependentCorrect, 3);
  assert.deepEqual(await resultRows(), [true, true, true]);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L051', worldActions: 14, repairedMistakes: repaired.state.listeningMistakes, repairedIndependentCredit: repaired.completion.tasksIndependentCorrect, cleanMistakes: clean.state.listeningMistakes, cleanIndependentCredit: clean.completion.tasksIndependentCorrect, boardResultVisible: true, input: 'projected mouse clicks and Chromium touchscreen taps', device: 'emulation only; not physical Android', errors }));
} finally {
  await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
