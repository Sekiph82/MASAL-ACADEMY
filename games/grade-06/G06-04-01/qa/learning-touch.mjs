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
  const page = await browser.newPage();
  await page.setViewport({width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4189/?q=low', {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => window.__APP_READY__, {timeout: 120000});
  const panel = '[aria-label="İngilizce öğrenme"]';
  await page.waitForSelector('[data-action="start"]', {visible: true});
  assert.equal(await page.evaluate(() => window.__ctx.game.state.started), false, 'game is initially stopped');
  assert.equal(await page.$eval(panel, element => element.hidden), true, 'learning panel is hidden before entry');
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen, {timeout: 10000});
  await page.waitForSelector(panel, {visible: true});
  await page.waitForSelector('[data-touch-action="use"]', {visible: true});
  // Exercise mode state through the public game API; this is not a tablet UI navigation test.
  const waitForVisibility = async hidden => page.waitForFunction((selector, expected) => {
    const learning = document.querySelector(selector);
    const controls = document.querySelector('.era-touch');
    return learning && controls && learning.hidden === expected && controls.hidden === expected;
  }, {timeout: 10000}, panel, hidden);
  await page.evaluate(() => window.__ctx.game.pause());
  await waitForVisibility(true);
  await page.evaluate(() => window.__ctx.game.ui.hidePause());
  await waitForVisibility(false);
  await page.evaluate(() => window.__ctx.game.togglePhoto(true));
  await waitForVisibility(true);
  await page.evaluate(() => window.__ctx.game.togglePhoto(false));
  await waitForVisibility(false);
  assert.match(await page.$eval(panel, element => element.innerText), /This is a light switch/);
  assert.equal(await page.$$eval(`${panel} [data-ga-action^="answer-"]`, buttons => buttons.length), 0, 'question is unavailable before using the switch');

  // STAGING: debug-position and aim the player at the real switch. This does not
  // establish that a student can navigate to it on an actual Android tablet.
  const staged = await page.evaluate(() => {
    const ctx = window.__ctx;
    const target = ctx.interactables.find(item => item.id === 'ceilingSwitch').object;
    const world = target.getWorldPosition(new ctx.THREE.Vector3());
    ctx.controls.state.pos.set(world.x, 0, world.z - 0.8);
    ctx.controls.state.vel.set(0, 0, 0);
    ctx.controls.lookAt(world);
    return {target: world.toArray(), player: ctx.controls.state.pos.toArray(), initial: ctx.lights.lampState.ceiling, intensity: ctx.lights.ceiling.intensity};
  });
  await page.waitForSelector('[data-touch-action="use"]', {visible: true});
  await new Promise(resolve => setTimeout(resolve, 500));
  await (await page.$('[data-touch-action="use"]')).tap();
  await page.waitForFunction(() => document.querySelector('[aria-label="İngilizce öğrenme"]')?.innerText.includes('Işığı değiştiren nesnenin'), {timeout: 10000});
  const after = await page.evaluate(() => ({on: window.__ctx.lights.lampState.ceiling, intensity: window.__ctx.lights.ceiling.intensity}));
  assert.equal(after.on, !staged.initial, 'real switch toggles the upstream lamp state');
  assert.equal(after.intensity > 0, after.on, 'upstream ceiling light intensity follows state');
  assert.notEqual(after.intensity, staged.intensity, 'ceiling light intensity changed');
  const tapAnswer = async text => {
    const button = await page.evaluateHandle((selector, label) => [...document.querySelectorAll(`${selector} button`)].find(element => element.textContent === label), panel, text);
    const element = button.asElement();
    assert.ok(element, `answer button ${text} exists`);
    await element.tap();
    await button.dispose();
  };
  await tapAnswer('window');
  assert.match(await page.$eval(panel, element => element.innerText), /pencere demektir/);
  assert.match(await page.$eval(panel, element => element.innerText), /Yeniden seçebilirsin/);
  await tapAnswer('light switch');
  assert.match(await page.$eval(panel, element => element.innerText), /Doğru:.*light switch/s);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({pass: true, staging: 'debug-positioned and aimed at real switch; interaction and answers used emulated touch', device: 'Chromium touch emulation, SwiftShader; not real Android', viewport: '1400x876 DPR 1', staged, after, errors}));
} finally {
  await browser.close();
}


