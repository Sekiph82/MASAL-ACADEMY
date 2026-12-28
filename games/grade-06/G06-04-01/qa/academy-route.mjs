import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  const network = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => { if (request.url().includes('/games/G06-04-01/')) network.push(`${request.failure()?.errorText} ${request.url()}`); });
  page.on('response', response => { if (response.url().includes('/games/G06-04-01/')) network.push(`${response.status()} ${response.url()}`); });
  const base = process.env.ACADEMY_URL || 'http://127.0.0.1:4173';
  const gameQuery = process.env.GAME_QUERY || 'my-daily-adventure';
  await page.goto(`${base}/?oyun=${encodeURIComponent(gameQuery)}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.game-frame', { visible: true, timeout: 10000 }).catch(async error => {
    const body = await page.$eval('body', element => element.innerText);
    throw new Error(`${error.message}; url=${page.url()}; page=${body}`);
  });
  const iframe = await page.$eval('.game-frame', element => ({
    src: element.getAttribute('src'), sandbox: element.getAttribute('sandbox'), allow: element.getAttribute('allow')
  }));
  assert.match(await page.$eval('.player-bar h2', element => element.textContent), /My Daily Adventure/);
  assert.match(iframe.src, /games\/G06-04-01\/game\/index\.html/);
  assert.match(iframe.sandbox, /allow-pointer-lock/);
  assert.match(iframe.allow, /pointer-lock/);
  await page.waitForFunction(() => {
    const frame = document.querySelector('.game-frame');
    const path = frame?.contentWindow?.location.pathname || '';
    return (path.endsWith('/games/G06-04-01/game/index.html') || path.endsWith('/games/G06-04-01/game/')) && frame.contentDocument?.readyState === 'complete';
  }, { timeout: 20000 }).catch(async error => {
    throw new Error(`${error.message}; frames=${JSON.stringify(page.frames().map(frame => frame.url()))}; network=${JSON.stringify(network)}`);
  });
  const game = page.frames().find(frame => frame.url().includes('G06-04-01/game/'));
  assert.ok(game, `game iframe missing: ${JSON.stringify(iframe)} frames=${JSON.stringify(page.frames().map(frame => frame.url()))}`);
  await game.waitForFunction(() => window.__APP_READY__, { timeout: 120000 });
  await game.click('[data-action="start"]');
  await game.click('#app');
  await game.waitForFunction(() => document.pointerLockElement === document.querySelector('#app'), { timeout: 5000 });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, route: `?oyun=${gameQuery}`, iframe, pointerLock: 'acquired by embedded game', errors }));
} finally {
  await browser.close();
}
