import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { join } from 'node:path';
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
  const address = server.address();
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
    assert.ok(point.z < 1, `${targetId} projects into camera`);
    await page.mouse.click(point.x, point.y);
  }
  async function begin() {
    await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'writing-guided-model-complete', turn: 3200, announcementPlayed: true, announcementHeard: true, listeningMistakes: 0 }));
    await (await page.$('[data-ga-action="start-independent-assembly-card-reading"]')).tap();
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-model-transfer-ready');
    await tapWorld('reading-notice-world-inspect');
    await page.waitForFunction(() => window.__GA__.state().stage === 'writing-model-transfer-purpose');
  }
  await page.goto(process.env.GAME_URL || `http://127.0.0.1:${address.port}/?q=low`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await begin();
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L039-opening-1400x876.png') });
  await tapWorld('reading-notice-world-choose-quiet-entry-purpose-for-assembly-card');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await tapWorld('reading-notice-world-choose-prepare-for-assembly-purpose');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-model-transfer-order');
  await page.screenshot({ path: join(process.cwd(), 'games/grade-06/G06-04-01/qa/level-L039-active-1400x876.png') });
  await tapWorld('reading-notice-world-choose-details-before-greeting');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await tapWorld('reading-notice-world-choose-greeting-before-meeting-details');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-model-transfer-detail');
  await tapWorld('reading-notice-world-choose-library-after-school-details');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await tapWorld('reading-notice-world-choose-main-gate-at-830-details');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-model-transfer-complete');
  const corrected = await page.evaluate(() => window.__GA__.state());
  assert.equal(corrected.listeningMistakes, 3);
  await begin();
  await tapWorld('reading-notice-world-choose-prepare-for-assembly-purpose');
  await tapWorld('reading-notice-world-choose-greeting-before-meeting-details');
  await tapWorld('reading-notice-world-choose-main-gate-at-830-details');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-model-transfer-complete');
  const completion = await page.evaluate(() => window.__GA__.state());
  assert.equal(completion.listeningMistakes, 0);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L039', route: 'inspect a new 3D assembly-meeting card and tap independent purpose/order/detail decisions', worldActions: 8, purpose: 'prepare for assembly', order: 'greeting before meeting details', detail: 'main gate at 8:30', correctedChoices: 3, correctedRouteIndependentCredit: 0, firstTryRouteIndependentCredit: 3, writtenProductionEvidence: false, device: 'Chromium touch emulation; not physical Android', errors }));
} finally { await browser.close(); await new Promise((resolveClose) => server.close(resolveClose)); }
