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
  try { await page.goto(`http://127.0.0.1:${server.address().port}/?q=low`, { waitUntil: 'domcontentloaded', timeout: 30000 }); } catch { /* App-ready is checked below. */ }
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 60000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  let worldTaps = 0;
  async function tapWorld(action, input = 'mouse') {
    const targetId = action === 'inspect' ? 'reading-notice-world-inspect' : `reading-notice-world-${action}`;
    const point = await page.evaluate(id => {
      const target = window.__ctx.interactables.find(item => item.id === id);
      if (!target || target.disabled) throw new Error(`World target unavailable: ${id}`);
      target.object.updateWorldMatrix(true, false);
      const projected = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
      return { x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2, z: projected.z };
    }, targetId);
    assert.ok(point.z < 1, `${targetId} projects into camera`);
    if (input === 'touch') await page.touchscreen.tap(point.x, point.y);
    else await page.mouse.click(point.x, point.y);
    worldTaps++;
  }
  async function seed(stage, turn) {
    assert.equal(await page.evaluate(({ stage, turn }) => {
      const restored = window.__GA__.restore({ ...window.__GA__.snapshot(), stage, turn, listeningMistakes: 0, announcementPlayed: true, announcementHeard: true });
      window.__ctx.setLessonLocation('classroom');
      return restored;
    }, { stage, turn }), true);
  }
  async function assertResult(name) {
    const result = await page.evaluate(name => {
      const object = window.__ctx.scene.getObjectByName(name);
      const related = [];
      window.__ctx.scene.traverse(child => { if (child.name.includes('speaking-content-') && child.name.includes('result')) related.push({ name: child.name, visible: child.visible }); });
      return { visible: object?.visible, related };
    }, name);
    assert.equal(result.visible, true, `${name} stays visible on the board: ${JSON.stringify(result)}`);
  }

  await seed('speaking-expression-transfer-complete', 9800);
  await (await page.$('[data-ga-action="start-model-assembly-message-layout"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'speaking-content-model-ready');
  await tapWorld('inspect', 'touch');
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L058-world-board-1400x876.png') });
  await tapWorld('choose-lunch-menu-message-format', 'touch');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await tapWorld('choose-helper-note-message-format');
  await tapWorld('choose-reversed-assembly-message-order', 'touch');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await tapWorld('choose-coherent-assembly-message-order');
  await tapWorld('choose-lunch-chart-support-card', 'touch');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await tapWorld('choose-flag-chair-support-card');
  await page.waitForFunction(() => window.__GA__.state().stage === 'speaking-content-model-complete');
  await assertResult('speaking-content-model-result');
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L058-world-result-1400x876.png') });

  await seed('speaking-expression-transfer-complete', 10200);
  await (await page.$('[data-ga-action="start-model-assembly-message-layout"]')).tap();
  await tapWorld('inspect');
  await tapWorld('choose-helper-note-message-format', 'touch');
  await tapWorld('choose-coherent-assembly-message-order');
  await tapWorld('choose-flag-chair-support-card', 'touch');
  await page.waitForFunction(() => window.__GA__.state().stage === 'speaking-content-model-complete' && window.__GA__.state().listeningMistakes === 0);
  await assertResult('speaking-content-model-result');

  await seed('speaking-content-model-complete', 10500);
  await (await page.$('[data-ga-action="start-guided-visitor-route-message"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'speaking-content-guided-ready');
  await tapWorld('inspect', 'touch');
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L059-world-board-1400x876.png') });
  await tapWorld('choose-lunch-invite-format-s3', 'touch');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await tapWorld('choose-visitor-route-note-format');
  await tapWorld('choose-library-welcome-route-order', 'touch');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await tapWorld('choose-welcome-route-library-order');
  await tapWorld('choose-flag-chair-support-guided', 'touch');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await tapWorld('choose-map-arrow-support');
  await page.waitForFunction(() => window.__GA__.state().stage === 'speaking-content-guided-complete');
  await assertResult('speaking-content-guided-result');
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L059-world-result-1400x876.png') });

  await seed('speaking-content-model-complete', 10900);
  await (await page.$('[data-ga-action="start-guided-visitor-route-message"]')).tap();
  await tapWorld('inspect');
  await tapWorld('choose-visitor-route-note-format', 'touch');
  await tapWorld('choose-welcome-route-library-order');
  await tapWorld('choose-map-arrow-support', 'touch');
  await page.waitForFunction(() => window.__GA__.state().stage === 'speaking-content-guided-complete' && window.__GA__.state().listeningMistakes === 0);
  await assertResult('speaking-content-guided-result');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, levels: ['G06-04-01-L058', 'G06-04-01-L059'], worldTaps, mouseAndTouch: true, correctedAndCleanRoutes: true, resultCardsVisible: true, independentMasteryCredit: 0, errors, device: 'Chromium touch emulation; not physical Android' }));
} finally {
  await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
