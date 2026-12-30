import assert from 'node:assert/strict';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const sourceRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const gameRoot = resolve(sourceRoot, '..', 'game');
const require = createRequire(new URL('../package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const mime = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'], ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.svg', 'image/svg+xml'],
  ['.wav', 'audio/wav'], ['.mp3', 'audio/mpeg'], ['.woff2', 'font/woff2'], ['.glb', 'model/gltf-binary']
]);
assert.ok(existsSync(resolve(gameRoot, 'bundle.js')), 'run the build before opening the game');

const server = createServer((request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch { response.writeHead(400).end('Bad request'); return; }
  if (pathname === '/') pathname = '/index.html';
  const file = resolve(gameRoot, `.${pathname}`);
  if (!(file === gameRoot || file.startsWith(`${gameRoot}${sep}`)) || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404).end('Not found');
    return;
  }
  response.writeHead(200, { 'content-type': mime.get(extname(file).toLowerCase()) || 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(response);
});

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']
});

try {
  await new Promise((resolveListen, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  const address = server.address();
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${address.port}/?q=low`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 30000 });
  await page.waitForSelector('[data-action="start"]', { visible: true });
  const start = await page.$('[data-action="start"]');
  const startBox = await start.boundingBox();
  await page.mouse.click(startBox.x + startBox.width / 2, startBox.y + startBox.height / 2);
  await page.waitForFunction(() => window.__ctx.game.state.started && window.__GA__.state().stage === 'find-lamp');
  await page.waitForSelector('[data-ga-action="use-desk-lamp"]', { visible: true });
  const use = await page.$('[data-ga-action="use-desk-lamp"]');
  const useBox = await use.boundingBox();
  await page.mouse.click(useBox.x + useBox.width / 2, useBox.y + useBox.height / 2);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-event');
  assert.equal(await page.evaluate(() => window.__ctx.lights.lampState.desk), true);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, startup: 'ready', firstAction: 'desk lamp pointer click', nextStage: 'match-event', pageErrors: errors.length, browser: 'local Chrome via Puppeteer' }));
} finally {
  await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
