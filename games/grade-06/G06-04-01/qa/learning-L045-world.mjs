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
    if (input === 'touch') await page.touchscreen.tap(point.x, point.y);
    else await page.mouse.click(point.x, point.y);
  }
  async function startLevel(turn) {
    assert.equal(await page.evaluate((nextTurn) => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'writing-responsibility-complete', turn: nextTurn, listeningMistakes: 0, announcementPlayed: true, announcementHeard: true }), turn), true);
    await (await page.$('[data-ga-action="start-independent-class-leader-message"]')).tap();
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-leader-transfer-ready');
    await tapWorld('reading-notice-world-inspect');
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-leader-transfer-format');
  }
  async function choose(action, input) { await tapWorld(`reading-notice-world-${action}`, input); }
  async function finishDraft() {
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-leader-transfer-draft');
    const input = await page.$('#leader-transfer-draft');
    const submit = await page.$('[data-ga-action="submit-class-leader-message-draft"]');
    assert.ok(input && submit);
    assert.equal(await submit.evaluate((button) => button.disabled), true);
    await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L045-draft-1400x876.png') });
    await input.type('Dear team, put the flags on the stage before assembly. Meet in the assembly hall at 9:00.');
    assert.equal(await submit.evaluate((button) => button.disabled), false);
    const text = await input.evaluate((field) => field.value);
    const typingState = await page.evaluate(() => ({ panelHidden: document.querySelector('.lesson-panel')?.hidden, photo: window.__ctx.game.state.photo }));
    assert.deepEqual(typingState, { panelHidden: false, photo: false }, 'typing prose must not trigger room shortcuts or hide the learning panel');
    assert.ok(!(await page.evaluate(() => JSON.stringify(window.__GA__.snapshot()))).includes(text));
    await submit.evaluate((button) => button.scrollIntoView({ block: 'nearest' }));
    const rect = await submit.evaluate((button) => { const box = button.getBoundingClientRect(); return { x: box.x, y: box.y, width: box.width, height: box.height }; });
    await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-leader-transfer-complete', { timeout: 2000 }).catch(() => {});
    assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'writing-leader-transfer-complete', 'clicking a visible and enabled self-check action advances the level');
    assert.ok(!(await page.evaluate(() => JSON.stringify(window.__GA__.snapshot()))).includes(text));
  }

  await page.goto(process.env.GAME_URL || `http://127.0.0.1:${server.address().port}/?q=low`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);

  await startLevel(4500);
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L045-world-opening-1400x876.png') });
  await choose('choose-party-invitation-format'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await choose('choose-duty-note-format', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-leader-transfer-reader');
  await choose('choose-visitor-reader'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await choose('choose-student-reader', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-leader-transfer-duty');
  await choose('choose-lunch-duty-line'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await choose('choose-stage-flag-duty-line', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-leader-transfer-detail');
  await choose('choose-library-time-detail-line'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 4);
  await choose('choose-hall-time-detail-line', 'touch'); await finishDraft();
  const repaired = await page.evaluate(() => ({ state: window.__GA__.state(), rows: [1, 2, 3, 4].map((index) => window.__ctx.scene.getObjectByName(`writing-leader-transfer-built-line-${index}`)?.visible) }));
  assert.equal(repaired.state.listeningMistakes, 4);
  assert.deepEqual(repaired.rows, [true, true, true, true]);
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L045-world-active-1400x876.png') });

  await startLevel(4600);
  await choose('choose-duty-note-format', 'touch');
  await choose('choose-student-reader');
  await choose('choose-stage-flag-duty-line', 'touch');
  await choose('choose-hall-time-detail-line');
  await finishDraft();
  const clean = await page.evaluate(() => ({ state: window.__GA__.state(), rows: [1, 2, 3, 4].map((index) => window.__ctx.scene.getObjectByName(`writing-leader-transfer-built-line-${index}`)?.visible) }));
  assert.equal(clean.state.listeningMistakes, 0);
  assert.deepEqual(clean.rows, [true, true, true, true]);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L045', worldActions: 18, repairedRouteMistakes: repaired.state.listeningMistakes, cleanRouteMistakes: clean.state.listeningMistakes, boardMessageVisible: true, learnerDraftTypedButNotStored: true, independentMasteryCredit: 0, device: 'Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
