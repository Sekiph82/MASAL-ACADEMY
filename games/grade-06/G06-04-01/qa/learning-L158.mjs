import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const gameRoot = resolve(fileURLToPath(new URL('../game/', import.meta.url)));
const qaDir = fileURLToPath(new URL('.', import.meta.url));
const mime = new Map([['.html','text/html; charset=utf-8'],['.js','text/javascript; charset=utf-8'],['.css','text/css; charset=utf-8'],['.png','image/png'],['.svg','image/svg+xml'],['.wav','audio/wav'],['.woff2','font/woff2']]);
const server = createServer((request,response) => {
  let pathname; try { pathname = decodeURIComponent(new URL(request.url,'http://localhost').pathname); } catch { response.writeHead(400).end('Bad request'); return; }
  if (pathname === '/') pathname = '/index.html';
  const file = resolve(gameRoot,`.${pathname}`);
  if (!(file === gameRoot || file.startsWith(`${gameRoot}${sep}`)) || !existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end('Not found'); return; }
  response.writeHead(200,{'content-type':mime.get(extname(file).toLowerCase()) || 'application/octet-stream','cache-control':'no-store'}); createReadStream(file).pipe(response);
});
const browser = await puppeteer.launch({executablePath:process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});
try {
  await new Promise((ok,bad)=>{server.once('error',bad);server.listen(0,'127.0.0.1',ok);});
  const page=await browser.newPage(); await page.setViewport({width:1400,height:876,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await page.evaluateOnNewDocument(()=>{let current;window.__ERA_EVENTS__=[];Object.defineProperty(window,'MasalBridge',{configurable:true,get:()=>current,set:bridge=>{const emit=bridge.emit;bridge.emit=(type,payload)=>{window.__ERA_EVENTS__.push({type,payload});if(type==='ready')window.__REGISTERED_LEVEL_IDS__=payload.levelIds;return emit(type,payload);};current=bridge;}});});
  const errors=[]; page.on('pageerror',e=>errors.push(e.message)); await page.goto('http://127.0.0.1:'+server.address().port+'/?q=low',{waitUntil:'domcontentloaded'}); await page.waitForFunction(()=>window.__APP_READY__);
  assert.ok((await page.evaluate(()=>window.__REGISTERED_LEVEL_IDS__||[])).includes('G06-04-01-L158'),'ERA registry includes L158');
  const click=async(id,input='mouse')=>{const b=await page.waitForSelector(`[data-action="${id}"], [data-ga-action="${id}"]`,{visible:true});await b.evaluate(el=>el.scrollIntoView({block:'center'}));const r=await b.boundingBox();if(input==='touch')await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else await page.mouse.click(r.x+r.width/2,r.y+r.height/2);};
  const boardTap=async(index,input='mouse')=>{const p=await page.evaluate(i=>{const t=window.__ctx.interactables.find(x=>x.id===`school-group-work-slot-${i+1}`);if(!t||t.disabled)throw new Error(`weekly board target ${i+1} unavailable`);t.object.updateWorldMatrix(true,false);const q=t.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);const r=window.__ctx.renderer.domElement.getBoundingClientRect();return{x:r.left+(q.x+1)*r.width/2,y:r.top+(1-q.y)*r.height/2,z:q.z};},index);assert.ok(p.z<1,`weekly board target ${index+1} is visible`);if(input==='touch')await page.touchscreen.tap(p.x,p.y);else await page.mouse.click(p.x,p.y);};
  await (await page.$('[data-action="start"]')).tap(); await page.waitForFunction(()=>window.__ctx.game.state.started);
  await page.evaluate(()=>{window.__GA__.restore({...window.__GA__.snapshot(),stage:'school-frequency-ready',turn:41000,listeningMistakes:0});window.__ctx.setLessonLocation('classroom');});
  await boardTap(0,'touch'); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-guided-ready'); await page.screenshot({path:join(qaDir,'level-L158-guided-week-1400x876.png')});
  await boardTap(0); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-guided-mon');
  await boardTap(3,'touch'); await page.waitForFunction(()=>window.__GA__.state().listeningMistakes===1); assert.match(await page.$eval('[aria-live="polite"]',e=>e.textContent),/empty|boş|day|gün/i);
  await boardTap(1); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-guided-wed'); await boardTap(2,'touch'); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-guided-fri');
  await boardTap(0); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-guided-marker'); await boardTap(0,'touch'); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-guided-complete');
  await page.screenshot({path:join(qaDir,'level-L158-guided-frequency-1400x876.png')}); await click('start-new-weekly-routine','touch'); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-transfer-ready');
  await boardTap(0); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-transfer-tue'); await boardTap(0,'touch'); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-transfer-thu');
  await boardTap(1); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-transfer-marker'); await boardTap(0,'touch'); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-transfer-question'); await boardTap(0); await page.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-transfer-complete');
  const state=await page.evaluate(()=>window.__GA__.state()); assert.equal(state.listeningMistakes,0,'transfer mistakes reset at independent start'); const events=await page.evaluate(()=>window.__ERA_EVENTS__); assert.ok(events.some(e=>e.type==='level_completed'&&e.payload?.levelId==='G06-04-01-L158'&&e.payload?.phase==='independent'&&e.payload?.tasksIndependentCorrect===4),'ERA bridge reports four clean independent transfer steps'); await page.screenshot({path:join(qaDir,'level-L158-independent-transfer-1400x876.png')}); assert.deepEqual(errors,[]);
  const direct=await browser.newPage(); direct.setDefaultTimeout(10000); const directErrors=[]; direct.on('pageerror',e=>directErrors.push(e.message)); const base=`http://127.0.0.1:${server.address().port}`; await direct.goto(base,{waitUntil:'domcontentloaded'}); await direct.setContent(`<iframe id="game" title="ERA L158 launch" src="${base}/?q=low" style="width:100vw;height:100vh;border:0"></iframe>`); await direct.waitForFunction(()=>document.querySelector('#game')?.contentWindow?.__APP_READY__); await direct.evaluate(()=>{window.__ERA_EVENTS__=[];window.addEventListener('message',e=>{if(e.data?.channel==='masal-sdk')window.__ERA_EVENTS__.push(e.data);});document.querySelector('#game').contentWindow.postMessage({channel:'masal-sdk',v:1,gameId:'G06-04-01',seq:0,type:'init',payload:{savedSnapshot:null,startLevelId:'G06-04-01-L158',muted:true}},location.origin);}); const frame=direct.frames().find(f=>f!==direct.mainFrame()); await frame.waitForFunction(()=>window.__GA__.state().stage==='school-frequency-ready'&&window.__ctx.game.state.started); await direct.waitForFunction(()=>window.__ERA_EVENTS__.some(e=>e.type==='level_started'&&e.payload?.levelId==='G06-04-01-L158'),{timeout:10000}); assert.deepEqual(directErrors,[]); await direct.close();
  console.log(JSON.stringify({pass:true,level:'G06-04-01-L158',weeklyDayCount:true,emptyDayRepair:true,frequencyMarker:true,newContextTransfer:true,projectedWorldMouseAndTouch:true,registeredLevel:true,embeddedDirectStart:true,eraLevelStartedTelemetry:true,cleanTransferCompletionTelemetry:true,errors}));
} finally { await browser.close(); await new Promise(ok=>server.close(ok)); }
