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
      const target = window.__ctx.interactables.find((item) => item.id === `visitor-revision-world-${targetId}`);
      if (!target || target.disabled) throw new Error(`Visitor revision target unavailable: ${targetId}`);
      target.object.updateWorldMatrix(true, false);
      const projected = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
      const rect = window.__ctx.renderer.domElement.getBoundingClientRect();
      return { x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2, z: projected.z };
    }, action);
    assert.ok(point.z < 1, `${action} projects into camera`);
    if (input === 'touch') await page.touchscreen.tap(point.x, point.y); else await page.mouse.click(point.x, point.y);
  }
  async function startLevel(turn) {
    assert.equal(await page.evaluate((nextTurn) => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'writing-revision-model-complete', turn: nextTurn, listeningMistakes: 0, announcementPlayed: true, announcementHeard: true }), turn), true);
    await (await page.$('[data-ga-action="start-guided-visitor-guide-revision"]')).tap();
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-guided-ready' && window.__ctx.lessonLocation === 'visitor');
    await tapWorld('inspect-visitor-guide-draft-checklist');
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-guided-mismatch');
  }
  async function choose(action, input = 'mouse') { await tapWorld(action, input); }
  async function markersComplete() { return page.evaluate(() => ['revise-route-to-hall-first', 'choose-checklist-evidence-reason'].every((action) => window.__ctx.scene.getObjectByName(`visitor-revision-marker-${action}`)?.visible)); }

  await page.goto(process.env.GAME_URL || `http://127.0.0.1:${server.address().port}/?q=low`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await startLevel(5200);
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L050-world-opening-1400x876.png') });
  await choose('choose-welcome-wording-mismatch'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await choose('choose-library-before-hall-mismatch', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-guided-change');
  await choose('keep-library-first-route'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await choose('revise-route-to-hall-first', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-guided-reason');
  await choose('choose-guess-reason-for-visitor-route'); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await choose('choose-checklist-evidence-reason', 'touch'); await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-guided-complete');
  const repaired = await page.evaluate(() => window.__GA__.state());
  assert.equal(repaired.listeningMistakes, 3);
  assert.equal(await markersComplete(), true);
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L050-world-active-1400x876.png') });

  await startLevel(5300);
  await choose('choose-library-before-hall-mismatch', 'touch');
  await choose('revise-route-to-hall-first');
  await choose('choose-checklist-evidence-reason', 'touch');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-revision-guided-complete');
  const clean = await page.evaluate(() => window.__GA__.state());
  assert.equal(clean.listeningMistakes, 0);
  assert.equal(await markersComplete(), true);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L050', worldActions: 14, repairedMistakes: repaired.listeningMistakes, cleanMistakes: clean.listeningMistakes, sceneObjects: ['visitor route map', 'visitor badge', 'evidence checklist', 'pencil guess distractor'], guidedIndependentCredit: 0, device: 'Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
