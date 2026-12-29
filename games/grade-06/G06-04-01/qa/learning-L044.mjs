import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { join } from 'node:path';
const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
try {
  const page = await browser.newPage(); await page.setViewport({ width:1400,height:876,deviceScaleFactor:1,isMobile:true,hasTouch:true });
  const errors=[]; page.on('pageerror',error=>errors.push(error.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4193/?q=low',{waitUntil:'domcontentloaded'}); await page.waitForFunction(()=>window.__APP_READY__,{timeout:30000});
  await (await page.$('[data-action="start"]')).tap(); await page.waitForFunction(()=>window.__ctx.game.state.started&&!window.__ctx.game.ui.introOpen);
  assert.equal(await page.evaluate(()=>window.__GA__.restore({...window.__GA__.snapshot(),stage:'writing-compose-complete',turn:4200,announcementPlayed:true,announcementHeard:true,listeningMistakes:0})),true);
  await (await page.$('[data-ga-action="start-guided-student-responsibility-message"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().stage==='writing-responsibility-ready');
  await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L044-opening-1400x876.png')});
  await (await page.$('[data-ga-action="inspect-student-responsibility-evidence"]')).tap();
  await (await page.$('[data-ga-action="choose-invitation-note-format"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===1);
  await (await page.$('[data-ga-action="choose-responsibility-note-format"]')).tap();
  await (await page.$('[data-ga-action="choose-parent-reader"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===2);
  await (await page.$('[data-ga-action="choose-classmate-reader"]')).tap(); await (await page.$('[data-ga-action="choose-play-at-desk-line"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===3);
  await (await page.$('[data-ga-action="choose-check-desk-before-class-line"]')).tap();
  await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L044-active-1400x876.png')});
  await (await page.$('[data-ga-action="choose-bring-pizza-line"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===4);
  await (await page.$('[data-ga-action="choose-return-books-to-shelf-line"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().stage==='writing-responsibility-complete');
  assert.equal((await page.evaluate(()=>window.__GA__.state())).listeningMistakes,4); assert.deepEqual(errors,[]);
  console.log(JSON.stringify({pass:true,level:'G06-04-01-L044',route:'guided classroom duty message from role evidence',correctedChoices:4,independentCredit:0,writtenProductionEvidence:false,device:'Chromium touch emulation; not physical Android',errors}));
} finally { await browser.close(); }
