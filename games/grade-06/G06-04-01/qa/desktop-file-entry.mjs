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
  page.setDefaultNavigationTimeout(120000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('../game/index.html?q=low', import.meta.url).href, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__APP_READY__, { timeout: 120000 });
  await page.waitForSelector('[data-action="start"]', { visible: true });
  await page.click('[data-action="start"]');
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen, { timeout: 10000 });
  const cta = '[aria-label="İngilizce öğrenme"] [data-ga-action="use-desk-lamp"]';
  await page.waitForFunction((selector) => document.querySelector('[aria-label="İngilizce öğrenme"]') && !document.querySelector('[aria-label="İngilizce öğrenme"]').hidden && document.querySelector(selector), { timeout: 5000 }, cta);
  const initial = await page.evaluate(() => ({ stage: window.__GA__.state().stage, interactables: window.__ctx.interactables.map(item => item.id), panel: document.querySelector('[aria-label="İngilizce öğrenme"]')?.innerText, action: document.querySelector('[data-ga-action="use-desk-lamp"]')?.textContent }));
  assert.equal(await page.$eval(cta, button => button.textContent), 'Turn on the desk lamp', JSON.stringify(initial));
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'find-lamp');
  assert.equal(await page.evaluate(() => window.__ctx.lights.lampState.desk), false);
  await page.evaluate(() => window.__ctx.interactables.find(item => item.id === 'bedLamp').onUse(window.__ctx));
  assert.equal(await page.evaluate(() => window.__GA__.state().stage), 'find-lamp', 'bedside lamp cannot advance the desk-lamp lesson');
  assert.equal(await page.evaluate(() => window.__ctx.lights.lampState.desk), false);
  await page.click(cta);
  await page.waitForFunction(() => window.__GA__.state().stage === 'match-event', { timeout: 5000 });
  const result = await page.evaluate(() => ({
    stage: window.__GA__.state().stage,
    deskLampOn: window.__ctx.lights.lampState.desk,
    choices: [...document.querySelectorAll('[data-ga-action^="choose-"]')].map(button => button.dataset.gaAction)
  }));
  assert.equal(result.deskLampOn, true);
  assert.ok(result.choices.includes('choose-assembly'));
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ pass: true, launch: 'local file URL', cta: 'Turn on the desk lamp', result, errors }));
} finally {
  await browser.close();
}
