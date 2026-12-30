import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const gameRoot = resolve(fileURLToPath(new URL('../game/', import.meta.url)));
const mime = new Map([['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'], ['.css', 'text/css; charset=utf-8'], ['.json', 'application/json; charset=utf-8'], ['.png', 'image/png'], ['.svg', 'image/svg+xml'], ['.wav', 'audio/wav'], ['.woff2', 'font/woff2'], ['.glb', 'model/gltf-binary']]);
const server = createServer((request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); } catch { response.writeHead(400).end('Bad request'); return; }
  if (pathname === '/') pathname = '/index.html';
  const file = resolve(gameRoot, `.${pathname}`);
  if (!(file === gameRoot || file.startsWith(`${gameRoot}${sep}`)) || !existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end('Not found'); return; }
  response.writeHead(200, { 'content-type': mime.get(extname(file).toLowerCase()) || 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(response);
});
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });

try {
  await new Promise((resolveListen, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolveListen); });
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let navigationWarning = null;
  try { await page.goto(process.env.GAME_URL || `http://127.0.0.1:${server.address().port}/?q=low`, { waitUntil: 'domcontentloaded', timeout: 30000 }); } catch (error) { navigationWarning = error.message; }
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 60000 });
  let worldTaps = 0;
  async function tapWorld(action, input = 'mouse') {
    const point = await page.evaluate(id => {
      const target = window.__ctx.interactables.find(item => item.id === id);
      if (!target || target.disabled) throw new Error(`World target unavailable: ${id}`);
      target.object.updateWorldMatrix(true, false);
      const projected = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
      return { x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2, z: projected.z };
    }, action === 'inspect' ? 'reading-notice-world-inspect' : `reading-notice-world-${action}`);
    assert.ok(point.z < 1, `${action} projects into camera`);
    if (input === 'touch') await page.touchscreen.tap(point.x, point.y);
    else await page.mouse.click(point.x, point.y);
    worldTaps++;
  }
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);

  async function startRun(turn, mistakes = 0) {
    assert.equal(await page.evaluate(({ turn, mistakes }) => {
      const ok = window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'speaking-content-guided-complete', turn, listeningMistakes: mistakes, announcementPlayed: true, announcementHeard: true });
      window.events = [];
      window.MasalBridge.emit = (type, payload) => window.events.push({ type, payload });
      window.__ctx.setLessonLocation('classroom');
      return ok;
    }, { turn, mistakes }), true);
    await (await page.$('[data-ga-action="start-independent-republic-day-message-plan"]')).tap();
    await page.waitForFunction(() => window.__GA__.state().stage === 'speaking-content-transfer-ready' && window.__ctx.lessonLocation === 'classroom');
    await tapWorld('inspect', 'touch');
    await page.waitForFunction(() => window.__GA__.state().stage === 'speaking-content-transfer-form');
  }

  async function submitDraft() {
    await page.waitForFunction(() => window.__GA__.state().stage === 'speaking-content-transfer-draft');
    const input = await page.$('#republic-day-message-draft');
    const submit = await page.$('[data-ga-action="submit-republic-day-helper-message-draft"]');
    assert.ok(input && submit);
    const inputVisibility = await input.evaluate(field => {
      field.scrollIntoView({ block: 'center' });
      const rect = field.getBoundingClientRect();
      const style = getComputedStyle(field);
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, display: style.display, visibility: style.visibility, opacity: style.opacity };
    });
    assert.ok(inputVisibility.width >= 160 && inputVisibility.height >= 90 && inputVisibility.y >= 58 && inputVisibility.y + inputVisibility.height <= 876, `Draft field is not visibly usable: ${JSON.stringify(inputVisibility)}`);
    assert.equal(await submit.evaluate(button => button.disabled), true);
    await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L060-draft-1400x876.png') });
    await input.type('Hello class helpers. Please prepare the entrance display. Put the flags by the board at 10:00.');
    assert.equal(await submit.evaluate(button => button.disabled), false);
    const text = await input.evaluate(field => field.value);
    assert.ok(!(await page.evaluate(() => JSON.stringify(window.__GA__.snapshot()))).includes(text));
    const box = await submit.evaluate(button => { button.scrollIntoView({ block: 'nearest' }); const rect = button.getBoundingClientRect(); return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }; });
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForFunction(() => window.__GA__.state().stage === 'speaking-content-transfer-complete');
    assert.equal(await page.evaluate(() => window.__ctx.scene.getObjectByName('speaking-content-transfer-result')?.visible), true);
    assert.ok(!(await page.evaluate(() => JSON.stringify(window.__GA__.snapshot()))).includes(text));
  }

  await startRun(12000);
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L060-opening-1400x876.png') });
  await tapWorld('choose-library-visit-form', 'touch');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await tapWorld('choose-celebration-note-form');
  await tapWorld('choose-evidence-greeting-event-order', 'touch');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await tapWorld('choose-greeting-event-evidence-order');
  await tapWorld('choose-bookshelf-support', 'touch');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await tapWorld('choose-flag-entrance-support');
  await tapWorld('choose-lunch-help-closing', 'touch');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 4);
  await tapWorld('choose-offer-help-closing');
  await submitDraft();
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L060-active-1400x876.png') });
  const repaired = await page.evaluate(() => ({ state: window.__GA__.state(), completion: window.events.filter(event => event.type === 'level_completed' && event.payload.levelId === 'G06-04-01-L060').at(-1)?.payload }));
  assert.equal(repaired.state.listeningMistakes, 4);
  assert.equal(repaired.completion?.tasksIndependentCorrect, 0);

  await startRun(12400, 0);
  await tapWorld('choose-celebration-note-form', 'touch');
  await tapWorld('choose-greeting-event-evidence-order');
  await tapWorld('choose-flag-entrance-support', 'touch');
  await tapWorld('choose-offer-help-closing');
  await submitDraft();
  const clean = await page.evaluate(() => ({ state: window.__GA__.state(), completion: window.events.filter(event => event.type === 'level_completed' && event.payload.levelId === 'G06-04-01-L060').at(-1)?.payload }));
  assert.equal(clean.state.listeningMistakes, 0);
  assert.equal(clean.completion?.tasksIndependentCorrect, 0);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L060', worldTaps, repairedMistakes: repaired.state.listeningMistakes, cleanMistakes: clean.state.listeningMistakes, originalDraftTypedButNotStored: true, independentMasteryCredit: clean.completion.tasksIndependentCorrect, recordedSpeech: false, navigationWarning, device: 'Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
