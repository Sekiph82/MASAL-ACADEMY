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
  await page.setViewport({width: 1180, height: 820, deviceScaleFactor: 1, isMobile: true, hasTouch: true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4189/?q=low', {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => window.__APP_READY__, {timeout: 120000});
  await page.waitForSelector('[data-action="start"]', {visible: true});
  await (await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(() => window.__ctx.game.state.started && !document.querySelector('.lesson-panel').hidden);
  await page.waitForSelector('[data-ga-action="use-light-switch"]', {visible: true});
  const before = await page.evaluate(() => ({
    stage: window.__GA__.state().stage,
    legal: window.__GA__.legalActions().map(action => action.id),
    target: document.querySelector('.prompt')?.innerText,
    camera: {position: window.__ctx.controls.state.pos.toArray(), yaw:window.__ctx.controls.state.yaw, pitch:window.__ctx.controls.state.pitch},
    switch: window.__ctx.interactables.find(item => item.id === 'ceilingSwitch')?.object.getWorldPosition(new window.__ctx.THREE.Vector3()).toArray(),
    box: (() => { const r = document.querySelector('.lesson-choice')?.getBoundingClientRect(); return r && {width:r.width,height:r.height}; })()
  }));
  assert.equal(before.stage, 'find-switch');
  assert.ok(before.legal.includes('use-light-switch'));
  assert.ok(before.box?.width >= 48 && before.box?.height >= 48);
  await page.waitForFunction(() => document.querySelector('.prompt')?.innerText.includes('Ceiling light'), {timeout:5000});
  console.log('before-action', JSON.stringify(before));
  await (await page.$('[data-ga-action="use-light-switch"]')).tap();
  await page.waitForFunction(() => window.__GA__.state().stage === 'name-switch', {timeout: 5000});
  const after = await page.evaluate(() => window.__GA__.state().stage);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({pass:true, before, after, errors}));
} finally { await browser.close(); }
