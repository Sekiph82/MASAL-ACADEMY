import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {join, resolve, extname, sep} from 'node:path';
import {createServer} from 'node:http';
import {createReadStream, existsSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const require=createRequire(new URL('../source/package.json',import.meta.url));
const puppeteer=require('puppeteer-core');
const gameRoot=resolve(fileURLToPath(new URL('../game/',import.meta.url)));
const mime=new Map([['.html','text/html; charset=utf-8'],['.js','text/javascript; charset=utf-8'],['.css','text/css; charset=utf-8'],['.json','application/json; charset=utf-8'],['.png','image/png'],['.svg','image/svg+xml'],['.wav','audio/wav'],['.woff2','font/woff2'],['.glb','model/gltf-binary']]);
const server=createServer((request,response)=>{let pathname;try{pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname);}catch{response.writeHead(400).end('Bad request');return;}if(pathname==='/')pathname='/index.html';const file=resolve(gameRoot,`.${pathname}`);if(!(file===gameRoot||file.startsWith(`${gameRoot}${sep}`))||!existsSync(file)||!statSync(file).isFile()){response.writeHead(404).end('Not found');return;}response.writeHead(200,{'content-type':mime.get(extname(file).toLowerCase())||'application/octet-stream','cache-control':'no-store'});createReadStream(file).pipe(response);});
const browser=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});
try {
  await new Promise((resolveListen,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolveListen);});
  const page=await browser.newPage();
  await page.setViewport({width:1400,height:876,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  let navigationWarning=null;
  try { await page.goto(process.env.GAME_URL||`http://127.0.0.1:${server.address().port}/?q=low`,{waitUntil:'domcontentloaded',timeout:30000}); }
  catch (error) { navigationWarning=error.message; }
  await page.waitForFunction(()=>window.__APP_READY__,{timeout:60000});
  let worldTaps=0;
  async function tapWorld(action,input='mouse') {
    const point=await page.evaluate((id)=>{const target=window.__ctx.interactables.find((item)=>item.id===id);if(!target||target.disabled)throw new Error(`World target unavailable: ${id}`);target.object.updateWorldMatrix(true,false);const projected=target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);const rect=window.__ctx.renderer.domElement.getBoundingClientRect();return{x:rect.left+(projected.x+1)*rect.width/2,y:rect.top+(1-projected.y)*rect.height/2,z:projected.z};},`reading-notice-world-${action}`);
    assert.ok(point.z<1,`${action} target projects into the camera`);if(input==='touch')await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);worldTaps++;
  }
  await(await page.$('[data-action="start"]')).tap();
  await page.waitForFunction(()=>window.__ctx.game.state.started&&!window.__ctx.game.ui.introOpen);
  assert.equal(await page.evaluate(()=>{const ok=window.__GA__.restore({...window.__GA__.snapshot(),stage:'speaking-content-transfer-complete',turn:12000,announcementPlayed:true,announcementHeard:true}); window.__ctx.setLessonLocation('classroom'); return ok;}),true);
  await(await page.$('[data-ga-action="start-republic-day-message-model-s4"]')).tap();
  await page.waitForFunction(()=>window.__GA__.state().stage==='speaking-content-s4-model-ready'&&window.__ctx.lessonLocation==='classroom');
  await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L061-opening-1400x876.png')});
  await tapWorld('inspect');
  await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L061-world-choices-1400x876.png')});
  await tapWorld('choose-class-schedule-form-s4','touch');
  await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===1);
  await tapWorld('choose-helper-note-form-s4');
  await tapWorld('choose-unsupported-helper-message-order-s4','touch');
  await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===2);
  await tapWorld('choose-clear-helper-message-order-s4');
  await tapWorld('choose-lunch-chart-evidence-s4');
  await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===3);
  await tapWorld('choose-flag-setup-evidence-s4','touch');
  await page.waitForFunction(()=>window.__GA__.state().stage==='speaking-content-s4-model-complete');
  await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L061-active-1400x876.png')});
  let state=await page.evaluate(()=>window.__GA__.state()); assert.equal(state.listeningMistakes,3);
  await page.evaluate(()=>{window.__GA__.restore({...window.__GA__.snapshot(),stage:'speaking-content-transfer-complete',turn:12400,listeningMistakes:0}); window.__ctx.setLessonLocation('classroom');});
  await(await page.$('[data-ga-action="start-republic-day-message-model-s4"]')).tap();
  await tapWorld('inspect');
  await tapWorld('choose-helper-note-form-s4','touch');
  await tapWorld('choose-clear-helper-message-order-s4');
  await tapWorld('choose-flag-setup-evidence-s4');
  state=await page.evaluate(()=>window.__GA__.state());
  assert.equal(state.stage,'speaking-content-s4-model-complete'); assert.equal(state.listeningMistakes,0); assert.deepEqual(errors,[]);
  console.log(JSON.stringify({pass:true,level:'G06-04-01-L061',worldTaps,mouseAndTouch:true,correctedRoute:3,cleanModelRoute:3,recordedSpeech:false,navigationWarning,device:'Chromium touch emulation; not physical Android',errors}));
} finally {await browser.close();await new Promise(resolveClose=>server.close(resolveClose));}
