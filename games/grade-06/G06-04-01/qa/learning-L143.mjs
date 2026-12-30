import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {join, resolve, extname, sep} from 'node:path';
import {createServer} from 'node:http';
import {createReadStream, existsSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const require=createRequire(new URL('../source/package.json',import.meta.url));
const puppeteer=require('puppeteer-core');
const gameRoot=resolve(fileURLToPath(new URL('../game/',import.meta.url)));
const mime=new Map([['.html','text/html; charset=utf-8'],['.js','text/javascript; charset=utf-8'],['.css','text/css; charset=utf-8'],['.png','image/png'],['.svg','image/svg+xml'],['.wav','audio/wav'],['.woff2','font/woff2']]);
const server=createServer((request,response)=>{let pathname;try{pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname);}catch{response.writeHead(400).end('Bad request');return;}if(pathname==='/')pathname='/index.html';const file=resolve(gameRoot,`.${pathname}`);if(!(file===gameRoot||file.startsWith(`${gameRoot}${sep}`))||!existsSync(file)||!statSync(file).isFile()){response.writeHead(404).end('Not found');return;}response.writeHead(200,{'content-type':mime.get(extname(file).toLowerCase())||'application/octet-stream','cache-control':'no-store'});createReadStream(file).pipe(response);});
const browser=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});
try {
  await new Promise((ok,bad)=>{server.once('error',bad);server.listen(0,'127.0.0.1',ok);});
  const page=await browser.newPage();await page.setViewport({width:1400,height:876,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(`http://127.0.0.1:${server.address().port}/?q=low`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__APP_READY__);
  await (await page.$('[data-action="start"]')).tap();await page.waitForFunction(()=>window.__ctx.game.state.started);
  await page.evaluate(()=>{window.__GA__.restore({...window.__GA__.snapshot(),stage:'school-rules-transfer-complete',turn:18000,listeningMistakes:0});window.__ctx.setLessonLocation('classroom');});
  const click=async(id,input='mouse')=>{const button=await page.waitForSelector(`[data-ga-action="${id}"]`,{visible:true});await button.evaluate(el=>el.scrollIntoView({block:'center'}));const box=await button.boundingBox();if(input==='touch')await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);else await page.mouse.click(box.x+box.width/2,box.y+box.height/2);};
  const tapWorldCard=async(index,input='mouse')=>{const point=await page.evaluate(i=>{const target=window.__ctx.interactables.find(item=>item.id===`school-duty-board-card-${i+1}`);if(!target||target.disabled)throw new Error(`Unavailable school duty card ${i+1}`);target.object.updateWorldMatrix(true,false);const p=target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);const r=window.__ctx.renderer.domElement.getBoundingClientRect();return{x:r.left+(p.x+1)*r.width/2,y:r.top+(1-p.y)*r.height/2,z:p.z};},index);assert.ok(point.z<1,'world card must be in view');if(input==='touch')await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);};
  await click('start-school-responsibility-board','touch');await click('inspect-school-responsibility-board');await page.waitForFunction(()=>window.__GA__.state().stage==='school-duty-guided-library');
  assert.equal(await page.evaluate(()=>window.__ctx.scene.getObjectByName('school-duty-role-board')?.visible),true);await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L143-world-board-1400x876.png')});await tapWorldCard(1);await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===1);assert.match(await page.$eval('[aria-live="polite"]',el=>el.textContent),/İpucu/);
  await tapWorldCard(0,'touch');await page.waitForFunction(()=>window.__GA__.state().stage==='school-duty-guided-classroom');await tapWorldCard(1,'touch');await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===2);await tapWorldCard(0);await page.waitForFunction(()=>window.__GA__.state().stage==='school-duty-guided-complete');
  await click('start-new-school-duty-transfer');await click('inspect-school-event-duty-board','touch');await page.waitForFunction(()=>window.__GA__.state().stage==='school-duty-transfer-event');await tapWorldCard(0,'touch');await page.waitForFunction(()=>window.__GA__.state().stage==='school-duty-transfer-sentence');await tapWorldCard(0);await page.waitForFunction(()=>window.__GA__.state().stage==='school-duty-transfer-complete');
  const state=await page.evaluate(()=>window.__GA__.state());assert.equal(state.listeningMistakes,0);assert.deepEqual(errors,[]);await page.screenshot({path:join(process.cwd(),'games/grade-06/G06-04-01/qa/level-L143-transfer-complete-1400x876.png')});
  console.log(JSON.stringify({pass:true,level:'G06-04-01-L143',worldBoardInteractions:true,twoGuidedRoleDutyMatches:true,wrongDutyRetry:true,newSchoolEventTransfer:true,roleDutySentence:true,mouseAndTouch:true,errors}));
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
