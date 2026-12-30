import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const gameRoot = resolve(fileURLToPath(new URL('../game/', import.meta.url)));
const qaDir = fileURLToPath(new URL('.', import.meta.url));
const mime = new Map([['.html','text/html; charset=utf-8'],['.js','text/javascript; charset=utf-8'],['.css','text/css; charset=utf-8'],['.png','image/png'],['.svg','image/svg+xml'],['.wav','audio/wav'],['.woff2','font/woff2'],['.webp','image/webp']]);
const server = createServer((req,res)=>{let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400).end();return}if(pathname==='/__qa-host.html'){res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}).end('<!doctype html><meta charset="utf-8"><title>QA host</title>');return}if(pathname==='/')pathname='/index.html';const file=resolve(gameRoot,`.${pathname}`);if(!(file===gameRoot||file.startsWith(`${gameRoot}${sep}`))||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404).end();return}res.writeHead(200,{'content-type':mime.get(extname(file).toLowerCase())||'application/octet-stream','cache-control':'no-store'});createReadStream(file).pipe(res)});
const browser=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});

async function worldTap(host, frame, id, input) {
  const point = await frame.evaluate((targetId) => {
    const target = window.__ctx.interactables.find((item) => item.id === targetId);
    if (!target || target.disabled || !target.object.visible) throw Error(`Unavailable world target ${targetId}`);
    target.object.updateWorldMatrix(true, false);
    const p = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
    const r = window.__ctx.renderer.domElement.getBoundingClientRect();
    const ray=new window.__ctx.THREE.Raycaster();ray.setFromCamera(new window.__ctx.THREE.Vector2(p.x,p.y),window.__ctx.camera);const hit=ray.intersectObjects([target.object],true)[0];
    return { x:r.left+(p.x+1)*r.width/2, y:r.top+(1-p.y)*r.height/2, z:p.z, visible:p.x>=-0.94&&p.x<=0.94&&p.y>=-0.88&&p.y<=0.88, range:target.range, disabled:target.disabled,location:target.location,current:window.__ctx.lessonLocation,hitDistance:hit?.distance,canvas:{left:r.left,top:r.top,width:r.width,height:r.height} };
  }, id);
  assert.ok(point.z>-1&&point.z<1&&point.visible, `Target in camera view: ${id} ${JSON.stringify(point)}`);
  if(input==='touch') await host.touchscreen.tap(point.x,point.y);
  else { await host.mouse.move(point.x,point.y); await host.mouse.click(point.x,point.y); }
}

async function panelTap(host, frame, id, input) {
  let element;
  try { element = await frame.waitForSelector(`[data-ga-action="${id}"]`, { visible:true }); }
  catch (error) { console.error(`${input}: missing panel action`, id, await frame.evaluate(()=>({stage:window.__GA__.state().stage,buttons:[...document.querySelectorAll('.lesson-choice')].map(node=>({id:node.dataset.gaAction,text:node.textContent,disabled:node.disabled})),panel:document.querySelector('.lesson-panel')?.textContent?.slice(-500)})).catch(()=>null)); throw error; }
  await element.evaluate((node)=>node.scrollIntoView({block:'nearest',inline:'nearest'}));
  const box = await element.boundingBox();
  assert.ok(box && box.width>0 && box.height>0, `Visible lesson action ${id}`);
  if(input==='touch') await host.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
  else { await host.mouse.move(box.x+box.width/2,box.y+box.height/2); await host.mouse.click(box.x+box.width/2,box.y+box.height/2); }
}

async function typeInto(host, frame, selector, value) {
  await frame.click(selector);
  await host.keyboard.type(value);
}

async function run(input) {
  const host=await browser.newPage(); host.setDefaultTimeout(120000);
  await host.setViewport({width:1400,height:876,deviceScaleFactor:1,isMobile:input==='touch',hasTouch:input==='touch'});
  await host.evaluateOnNewDocument(()=>{let current;window.__ERA_EVENTS__=[];Object.defineProperty(window,'MasalBridge',{configurable:true,get:()=>current,set:bridge=>{const emit=bridge.emit;bridge.emit=(type,payload)=>{window.__ERA_EVENTS__.push({type,payload});return emit(type,payload)};current=bridge}})});
  const errors=[]; host.on('pageerror',error=>errors.push(error.message));
  const base=`http://127.0.0.1:${server.address().port}`;
  await host.goto(`${base}/__qa-host.html`,{waitUntil:'domcontentloaded'});
  await host.evaluate((src)=>{const frame=document.createElement('iframe');frame.id='game';frame.title='ERA My Daily Adventure L175';frame.src=src;frame.style='width:100vw;height:100vh;border:0';document.body.append(frame)},`${base}/?q=low`);
  await host.waitForFunction(()=>document.querySelector('#game')?.contentWindow?.__APP_READY__);
  await host.evaluate(()=>{window.__ERA_EVENTS__=[];window.addEventListener('message',event=>{if(event.data?.channel==='masal-sdk')window.__ERA_EVENTS__.push(event.data)});document.querySelector('#game').contentWindow.postMessage({channel:'masal-sdk',v:1,gameId:'G06-04-01',seq:0,type:'init',payload:{savedSnapshot:null,startLevelId:'G06-04-01-L175',muted:true}},location.origin)});
  const frame=host.frames().find(f=>f!==host.mainFrame());
  try { await frame.waitForFunction(()=>window.__ERA_EVENTS__?.some(e=>e.type==='level_started'&&e.payload?.levelId==='G06-04-01-L175')&&window.__ctx?.lessonLocation==='classroom',{timeout:12000}); }
  catch(error) { console.error(`${input}: start diagnostic`, JSON.stringify(await frame.evaluate(()=>({ready:window.__APP_READY__,embedded:window.MasalBridge?.embedded,state:window.__GA__?.state(),location:window.__ctx?.lessonLocation,events:window.__ERA_EVENTS__?.map(({type,payload})=>({type,payload}))})).catch(()=>null))); throw error; }
  host.setDefaultTimeout(12000);
  await worldTap(host,frame,'school-reflection-guided-diary',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-guided-read');
  await worldTap(host,frame,'school-reflection-guided-other-evidence',input);
  await frame.waitForFunction(()=>window.__GA__.state().listeningMistakes===1);
  assert.match(await frame.$eval('.lesson-panel',node=>node.textContent),/time detail is true/i);
  await worldTap(host,frame,'school-reflection-guided-correct-evidence',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-guided-draft');
  await typeInto(host,frame,'#mda-l175-guided-draft','I think the writer learned to work with a partner because the partner helped plan the poster. I feel proud for them.');
  assert.ok(await frame.$eval('#mda-l175-guided-draft',node=>node.value.length>0),'Learner text reaches the focused local draft field');
  assert.equal(await frame.$eval('[data-ga-action="submit-guided-reading-reflection"]',node=>node.disabled),false,'Draft enables the submit action');
  await panelTap(host,frame,'submit-guided-reading-reflection',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-guided-reveal');
  await panelTap(host,frame,'reveal-final-diary-detail',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-guided-revise');
  assert.match(await frame.$eval('#mda-l175-guided-revision',node=>node.value),/writer learned/i);
  await frame.click('#mda-l175-guided-revision'); await host.keyboard.down('Control'); await host.keyboard.press('A'); await host.keyboard.up('Control');
  await host.keyboard.type('The writer felt proud after a partner helped. Then the writer helped a new student, so I think the writer learned to share what they know.');
  await panelTap(host,frame,'submit-revised-reading-reflection',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-guided-pin');
  await worldTap(host,frame,'school-reflection-guided-pin-board',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-guided-complete');
  await host.screenshot({path:join(qaDir,`level-L175-guided-pinned-${input}-1400x876.png`)});
  await panelTap(host,frame,'start-new-peer-diary-transfer',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-transfer-ready'&&window.__GA__.state().listeningMistakes===0);
  await worldTap(host,frame,'school-reflection-transfer-diary',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-transfer-read');
  await worldTap(host,frame,'school-reflection-transfer-other-evidence',input);
  await frame.waitForFunction(()=>window.__GA__.state().listeningMistakes===1);
  await worldTap(host,frame,'school-reflection-transfer-correct-evidence',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-transfer-draft');
  await typeInto(host,frame,'#mda-l175-transfer-draft','I think practice helped the writer feel calmer because they read a paragraph. I am glad they tried.');
  await panelTap(host,frame,'submit-new-reading-reflection',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-transfer-reveal');
  await panelTap(host,frame,'reveal-new-diary-final-detail',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-transfer-revise');
  await frame.click('#mda-l175-transfer-revision'); await host.keyboard.down('Control'); await host.keyboard.press('A'); await host.keyboard.up('Control');
  await host.keyboard.type('The writer felt calmer after practising and reading. Helping a visitor later shows confidence, so I think the practice helped the writer help someone else.');
  await panelTap(host,frame,'submit-revised-new-reading-reflection',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-transfer-pin');
  await worldTap(host,frame,'school-reflection-transfer-pin-board',input);
  await frame.waitForFunction(()=>window.__GA__.state().stage==='school-reflection-transfer-complete');
  await host.screenshot({path:join(qaDir,`level-L175-transfer-pinned-${input}-1400x876.png`)});
  const events=await host.evaluate(()=>window.__ERA_EVENTS__);
  assert.ok(events.some(e=>e.type==='level_completed'&&e.payload?.levelId==='G06-04-01-L175'&&e.payload?.phase==='guided'&&e.payload?.tasksIndependentCorrect===0));
  assert.ok(events.some(e=>e.type==='level_completed'&&e.payload?.levelId==='G06-04-01-L175'&&e.payload?.phase==='independent'&&e.payload?.tasksIndependentCorrect===0));
  const personalDrafts=['I think the writer learned','The writer felt proud after a partner helped','I think practice helped','The writer felt calmer after practising'];
  assert.equal(personalDrafts.some(value=>JSON.stringify(events).includes(value)),false,'Personal response text must not enter ERA telemetry');
  assert.deepEqual(errors,[]);
  const result={input,diaryReads:2,evidenceRepair:true,privateDrafts:4,revisionLoops:2,physicalBoardPins:2,automaticIndependentCredit:0,errors};
  await host.close(); return result;
}

try {
  await new Promise((ok,bad)=>{if(server.listening)return ok();server.once('error',bad);server.listen(0,'127.0.0.1',ok)});
  const inputs=process.env.L175_INPUT ? [process.env.L175_INPUT] : ['mouse','touch'];
  const results=[]; for(const input of inputs) results.push(await run(input));
  console.log(JSON.stringify({pass:true,level:'G06-04-01-L175',directEraSdkStart:true,results}));
} finally { await browser.close(); if(server.listening) await new Promise(ok=>server.close(ok)); }
