import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { join } from 'node:path';
const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const browser = await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});
try {
 const page=await browser.newPage(); await page.setViewport({width:1400,height:876,deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.GAME_URL||'http://127.0.0.1:4189/?q=low',{waitUntil:'domcontentloaded'}); await page.waitForFunction(()=>window.__APP_READY__,{timeout:120000});
 await (await page.$('[data-action="start"]')).tap(); await page.waitForFunction(()=>window.__ctx.game.state.started&&!window.__ctx.game.ui.introOpen);
 const panel='[aria-label="İngilizce öğrenme"]';
 const seeded=await page.evaluate(()=>{const a=window.__GA__,s=a.snapshot();s.stage='reflection-response';s.turn=1000;s.announcementPlayed=true;s.announcementHeard=true;s.listeningMistakes=0;return a.restore(s)}); assert.equal(seeded,true,'isolated resume fixture is valid');
 await page.evaluate(()=>window.__GA__.step('reflection-feeling-supported')); await page.waitForFunction(()=>window.__GA__.state().stage==='reflection-complete');
 await (await page.$('[data-ga-action="start-quiet-entry-reflection"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().stage==='quiet-entry-ready');
 await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L011-opening-1400x876.png')});
 await (await page.$('[data-ga-action="play-quiet-entry-announcement"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().stage==='quiet-entry-playing'); await page.waitForFunction(()=>window.__ctx.lessonQuietEntryAudio.readyState>=2,{timeout:10000});
 const quiet=await page.evaluate(()=>({url:new URL(window.__ctx.lessonQuietEntryAudio.src).pathname,duration:window.__ctx.lessonQuietEntryAudio.duration})); assert.match(quiet.url,/quiet-entry-announcement\.wav$/); assert.ok(quiet.duration>10);
 await page.evaluate(()=>{window.__ctx.lessonQuietEntryAudio.pause();window.__ctx.lessonQuietEntryAudio.dispatchEvent(new Event('ended'))}); await page.waitForFunction(()=>window.__GA__.state().stage==='quiet-entry-evidence'); await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L011-active-1400x876.png')});
 await (await page.$('[data-ga-action="quiet-entry-assembly-time-only"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===1); await (await page.$('[data-ga-action="identify-quiet-entry-announcement-clue"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().stage==='quiet-entry-reflection'); await (await page.$('[data-ga-action="choose-quiet-entry-evidence-reflection"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().stage==='quiet-entry-complete');
 await (await page.$('[data-ga-action="start-visitor-guide-transfer"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().stage==='visitor-guide-ready'&&window.__ctx.lessonLocation==='visitor'); await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L012-opening-1400x876.png')});
 await (await page.$('[data-ga-action="play-visitor-guide-announcement"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().stage==='visitor-guide-playing'); await page.waitForFunction(()=>window.__ctx.lessonVisitorGuideAudio.readyState>=2,{timeout:10000});
 const visitor=await page.evaluate(()=>({url:new URL(window.__ctx.lessonVisitorGuideAudio.src).pathname,duration:window.__ctx.lessonVisitorGuideAudio.duration})); assert.match(visitor.url,/visitor-guide-announcement\.wav$/); assert.ok(visitor.duration>10);
 await page.evaluate(()=>{window.__ctx.lessonVisitorGuideAudio.pause();window.__ctx.lessonVisitorGuideAudio.dispatchEvent(new Event('ended'))}); await page.waitForFunction(()=>window.__GA__.state().stage==='visitor-guide-role');
 await (await page.$('[data-ga-action="visitor-guide-take-lunch"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===1); await (await page.$('[data-ga-action="choose-visitor-guide-responsibility"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().stage==='visitor-guide-evidence'); await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L012-active-1400x876.png')});
 await (await page.$('[data-ga-action="visitor-guide-front-door-only"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===2); await (await page.$('[data-ga-action="choose-visitor-guide-supporting-clue"]')).tap(); await page.waitForFunction(()=>window.__GA__.state().stage==='visitor-guide-complete');
 assert.deepEqual(errors,[]); console.log(JSON.stringify({pass:true,activities:['L010→L011 visible touch continuation','L011 guided announcement, evidence, reflection, and errors','L011→L012 visible touch continuation','L012 independent responsibility and exact evidence'],quiet,visitor,device:'Chromium touch emulation; staged resume to L010 completion; simulated audio ended events; not physical Android',viewport:'1400x876 DPR 1',errors}));
} finally { await browser.close(); }
