import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4189/?q=low&nostart=1', {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => window.__APP_READY__, {timeout: 120000});
  await page.waitForSelector('[data-touch-action="KeyW"]', {visible: true});
  const before = await page.evaluate(() => ({x: window.__ctx.controls.state.pos.x, z: window.__ctx.controls.state.pos.z, yaw: window.__ctx.controls.state.yaw}));
  const canvas = await page.$('#app');
  const canvasBox = await canvas.boundingBox();
  const cdp = await page.createCDPSession();
  await cdp.send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[{x:canvasBox.x+canvasBox.width*.62,y:canvasBox.y+canvasBox.height*.5}]});
  await cdp.send('Input.dispatchTouchEvent', {type:'touchMove',touchPoints:[{x:canvasBox.x+canvasBox.width*.70,y:canvasBox.y+canvasBox.height*.43}]});
  await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
  const dragLook = await page.evaluate(() => ({yaw: window.__ctx.controls.state.yaw, pitch: window.__ctx.controls.state.pitch}));
  assert.notEqual(dragLook.yaw, before.yaw, 'canvas swipe turns the view');
  assert.notEqual(dragLook.pitch, -0.05, 'canvas swipe tilts the view');
  const rotate = await page.$('[data-touch-action="look-left"]');
  await rotate.tap();
  const turn = await page.evaluate(() => window.__ctx.controls.state.yaw);
  assert.ok(turn > dragLook.yaw, 'touch rotate button still works after drag-look');
  const button = await page.$('[data-touch-action="KeyW"]');
  const box = await button.boundingBox();
  assert.ok(box.width >= 48 && box.height >= 48, 'touch target');
  await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: box.x + box.width/2, y: box.y + box.height/2}]});
  await new Promise(r => setTimeout(r, 2000));
  await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
  await new Promise(r => setTimeout(r, 500));
  const after = await page.evaluate(() => ({x: window.__ctx.controls.state.pos.x, z: window.__ctx.controls.state.pos.z, keys: [...window.__ctx.controls.state.keys]}));
  assert.ok(Math.hypot(after.x-before.x, after.z-before.z) > 0.01, 'touch moves camera');
  assert.ok(!after.keys.includes('KeyW'), 'release clears movement');
  assert.deepEqual(errors, []);
  await page.screenshot({path: new URL('./tablet-touch-1400x876.png', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')});
  console.log(JSON.stringify({pass: true, device: 'Chromium touch emulation, SwiftShader', viewport: '1400x876 DPR 1', before, dragLook, turn, after, errors}));
} finally { await browser.close(); }
