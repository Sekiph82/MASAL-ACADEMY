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
  const page = await browser.newPage({ viewport: { width: 1400, height: 876 } });
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4189/?q=low', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 120000 });

  await page.waitForSelector('[data-action="start"]', { visible: true });
  await page.click('[data-action="start"]');
  await page.waitForFunction(() => window.__ctx.game.state.started && !!document.pointerLockElement);
  assert.equal(await page.$eval('#boot .boot-logo', image => image.getAttribute('src')), 'assets/era/logo-era.webp');
  await page.evaluate(() => {
    const history = document.createElement('aside');
    history.dataset.gaRunHistory = '';
    history.textContent = 'Last five games';
    document.body.append(history);
  });
  await page.waitForFunction(() => window.__ctx.game.state.started && document.querySelector('[data-ga-run-history]')?.hidden);
  assert.equal(await page.$eval('[data-ga-run-history]', el => getComputedStyle(el).display), 'none', 'history does not cover active lesson');

  await page.evaluate(() => {
    const ctx = window.__ctx;
    const lamp = ctx.interactables.find(item => item.id === 'deskLamp').object;
    const world = lamp.getWorldPosition(new ctx.THREE.Vector3());
    ctx.controls.state.pos.set(world.x, 0, world.z + 0.72);
    ctx.controls.state.vel.set(0, 0, 0);
    ctx.controls.lookAt(world);
  });
  await page.mouse.click(700, 450);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-event' && !document.pointerLockElement);
  await page.waitForFunction(() => {
    const button = document.querySelector('[data-ga-action="choose-library"]');
    return button && !button.hidden && button.getBoundingClientRect().width >= 48;
  });
  await page.screenshot({ path: new URL('./era-question-1400x876.png', import.meta.url).pathname.replace(/^\/(\w:)/, '$1') });

  const button = await page.$('[data-ga-action="choose-library"]');
  const box = await button.boundingBox();
  assert.ok(box && box.width >= 48 && box.height >= 48, 'answer target is large enough to click');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForFunction(() => window.__GA__.state().mistakes === 1);
  assert.match(await page.$eval('[aria-label="İngilizce öğrenme"]', el => el.innerText), /kitaplar kütüphaneyi/i);

  assert.equal(await page.$eval('.progress-card', el => getComputedStyle(el).display), 'none');
  assert.equal(await page.$eval('#boot .boot-logo', image => image.complete && image.naturalWidth > 0), true);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, mouse: 'desktop question answer clicked after lesson released pointer lock', logo: 'ERA Academy image loaded', fivePalGoal: 'progress card hidden', errors }));
} finally {
  await browser.close();
}
