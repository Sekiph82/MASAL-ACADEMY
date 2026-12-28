import { createRequire } from 'node:module';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']
});

try {
  for (const [url, file, ready] of [
    ['http://127.0.0.1:4189/?q=med', 'era-intro-1400x876.png', () => document.querySelector('.intro.show')],
    ['http://127.0.0.1:4189/?q=med&nostart=1', 'era-bright-study-1400x876.png', () => window.__APP_READY__]
  ]) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__APP_READY__, { timeout: 120000 });
    await page.waitForFunction(ready, { timeout: 120000 });
    await page.screenshot({ path: new URL(`./${file}`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1') });
    console.log(`${file}: 1400x876 DPR 1, quality=med, Chromium SwiftShader`);
    await page.close();
  }
} finally {
  await browser.close();
}
