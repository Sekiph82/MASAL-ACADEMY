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

  await page.goto(process.env.GAME_URL || `http://127.0.0.1:${server.address().port}/?q=low`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  assert.equal(await page.evaluate(() => window.__GA__.restore({ ...window.__GA__.snapshot(), stage: 'writing-compose-complete', turn: 4400, announcementPlayed: true, announcementHeard: true, listeningMistakes: 0 })), true);
  await (await page.$('[data-ga-action="start-guided-student-responsibility-message"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-responsibility-ready');
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L044-world-opening-1400x876.png') });

  await tapWorld('reading-notice-world-inspect');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-responsibility-format');
  await tapWorld('reading-notice-world-choose-invitation-note-format');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1);
  await tapWorld('reading-notice-world-choose-responsibility-note-format', 'touch');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-responsibility-reader');
  await tapWorld('reading-notice-world-choose-parent-reader');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await tapWorld('reading-notice-world-choose-classmate-reader', 'touch');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-responsibility-action');
  await tapWorld('reading-notice-world-choose-play-at-desk-line');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await tapWorld('reading-notice-world-choose-check-desk-before-class-line', 'touch');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-responsibility-evidence');
  await tapWorld('reading-notice-world-choose-bring-pizza-line');
  await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 4);
  await tapWorld('reading-notice-world-choose-return-books-to-shelf-line', 'touch');
  await page.waitForFunction(() => window.__GA__.state().stage === 'writing-responsibility-complete');
  const result = await page.evaluate(() => ({ state: window.__GA__.state(), rows: [1, 2, 3, 4].map((index) => window.__ctx.scene.getObjectByName(`writing-responsibility-built-line-${index}`)?.visible) }));
  assert.equal(result.state.listeningMistakes, 4);
  assert.deepEqual(result.rows, [true, true, true, true], 'the completed message is visible on the 3D classroom board');
  assert.deepEqual(errors, []);
  await page.screenshot({ path: resolve('games/grade-06/G06-04-01/qa/level-L044-world-active-1400x876.png') });
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L044', worldActions: 9, mouseChoices: 4, touchChoices: 4, correctedChoices: 4, boardMessageVisible: true, independentCredit: 0, writtenProductionEvidence: false, device: 'Chromium touch emulation; not physical Android', errors }));
} finally {
  await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
