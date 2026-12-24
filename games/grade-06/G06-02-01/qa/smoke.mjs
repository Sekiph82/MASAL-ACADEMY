import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const base=resolve(import.meta.dirname,'..','game'),url='http://127.0.0.1:46531/index.html';
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.glb':'model/gltf-binary','.ogg':'audio/ogg','.webp':'image/webp'};
const server=createServer((req,res)=>{
 // Local fixture mirrors the Academy Workbox extension list, deliberately excluding GLB.
 if(req.url==='/offline-worker.js'){
   const files=readdirSync(base,{recursive:true}).filter(f=>/\.(js|css|html|svg|png|webp|json|ogg|mp3|woff2)$/.test(f)).map(f=>f.replaceAll('\\','/'));
   res.setHeader('Content-Type','text/javascript');
   return res.end("self.addEventListener('install',e=>e.waitUntil(caches.open('test').then(c=>c.addAll("+JSON.stringify(files)+"))));self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||Response.error())));");
 }
 const f=resolve(base,'.'+new URL(req.url,url).pathname);
 if(!f.startsWith(base+sep)||!existsSync(f)||!mime[extname(f)]){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',mime[extname(f)]);res.end(readFileSync(f));
});
await new Promise(ok=>server.listen(46531,'127.0.0.1',ok));
const quick=process.argv.includes('--quick');
const errors=[],report=[];
let browser;
async function test(width,height,id,fallback=false){
 browser=await chromium.launch({args:fallback?['--disable-webgl']:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'tr-TR'});
 const page=await context.newPage();page.setDefaultTimeout(18000);
 page.on('pageerror',e=>{errors.push(String(e));console.log('error',String(e));});
 page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:46531/')&&!/^(blob:|data:)/.test(r.url()))errors.push(r.url());});
 await page.addInitScript(()=>{
   window.soundStarts=0;
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){window.soundStarts++;return start.apply(this,args);};
 });
 const start=Date.now();
 await page.goto(url);await page.waitForFunction(()=>document.documentElement.dataset.view);
 const loadMs=Date.now()-start;
 const read=()=>page.evaluate(()=>window.__GA__.snapshot());
 const settle=ms=>page.waitForTimeout(ms);
 async function shot(name){
   await settle(250);
   await page.screenshot({path:resolve(import.meta.dirname,'shots',id+'-'+name+'.png'),timeout:40000});
 }
 const view=await page.evaluate(()=>[document.documentElement.dataset.view,document.documentElement.dataset.viewReason,window.__VIEW3D__.stats()]);
 console.log(id,loadMs,view);
 await settle(350);
 if(!fallback)await shot('01-plan');
 assert.equal(view[0],fallback?'2d':'3d');
 const button=a=>page.locator('[data-ga-action="'+a+'"]');
 async function tap(a){
   const b=await button(a).boundingBox();assert(b&&Math.min(b.width,b.height)>=47.5,a);
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await settle(30);
   // Labels follow the 3D scene, so wait for two drawn frames before the next touch.
   await page.evaluate(()=>new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(k))));
 }
 const cdp=await context.newCDPSession(page);
 async function drag(from,to){
   const pts=await page.evaluate(()=>window.__VIEW3D__.points());
   const p=i=>i==='ship'?pts.ship:[pts.labels.find(k=>k.i===i).x,pts.labels.find(k=>k.i===i).y];
   const a=p(from),b=p(to),y0=(await page.locator('#world').boundingBox()).y;
   const send=(type,t)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:t===null?[]:[{x:a[0]*(1-t)+b[0]*t,y:y0+a[1]*(1-t)+b[1]*t,id:1}]});
   await send('touchStart',0);for(let i=1;i<=5;i++)await send('touchMove',i/5);await send('touchEnd',null);
 }
 if(fallback){
   await page.evaluate(()=>{for(const a of window.__GA__.structureWitness().routes[0].actions)window.__GA__.step(a);});
   assert((await read()).done);await browser.close();console.log('WebGL disabled • won');return;
 }
 await tap('launch');await settle(6000);await shot('02-probe');
 const soundStarts=await page.evaluate(()=>window.soundStarts);
 assert(soundStarts>0,'Expected local audio after touch');
 await page.locator('#mute').tap();await settle(160);
 const atMute=await page.evaluate(()=>window.soundStarts);
 await tap('confirm');await tap('next');await settle(350);
 assert.equal(await page.evaluate(()=>window.soundStarts),atMute,'Mute should prevent new audio sources');
 await page.locator('#mute').tap();
 await drag('ship',3);assert.deepEqual((await read()).route,[3]);
 await tap('tool-moon');await tap('launch');await settle(6500);
 assert.equal((await read()).err,'E_MOON');await shot('03-mismatch');
 if(quick){await browser.close();return;}
 await settle(300);const prev=await read();
 await page.evaluate(async()=>{await navigator.serviceWorker.register('/offline-worker.js');await navigator.serviceWorker.ready;});
 await context.setOffline(true);
 await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.view==='3d');
 assert.deepEqual((await read()).prediction,prev.prediction);
 assert(await page.evaluate(()=>!!navigator.serviceWorker.controller));
 await page.locator('#mute').tap();assert.equal(await page.locator('#mute').getAttribute('aria-pressed'),'true');
 await page.locator('#mute').tap();
 const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
 await touch('touchStart',[[395,140]]);await touch('touchMove',[[454,143]]);await touch('touchEnd',[]);
 assert(Math.abs(await page.evaluate(()=>__VIEW3D__.stats().yaw))>0);
 await touch('touchStart',[[350,140],[570,140]]);await touch('touchMove',[[300,140],[610,140]]);await touch('touchEnd',[]);
 assert((await page.evaluate(()=>__VIEW3D__.stats().zoom))>1);
 await page.locator('#center').tap();assert.equal(await page.evaluate(()=>__VIEW3D__.stats().yaw),0);
 const decoded=await page.evaluate(async()=>{
   const ctx=new AudioContext(),man=await (await fetch('assets/audio/audio-manifest.json')).json();
   let count=0;
   for(const snd of Object.values(man.sounds))for(const v of snd.variants){
     const buf=await ctx.decodeAudioData(await (await fetch('assets/audio/'+v.ogg.path)).arrayBuffer());
     if(buf.duration>0)count++;
   }
   await ctx.close();return count;
 });
 await context.setOffline(true);
 const seen=new Set();let maxCalls=0,maxTriangles=0,steps=0;
 let swapped=false,wired=false;
 while(steps++<250){
   const [s,action,stats]=await page.evaluate(()=>{const s=__GA__.state();return [s,[...GAME_RULES.goodActions(s)][0],__VIEW3D__.stats()];});
   if(s.done)break;
   if(steps%10===0)console.log(steps,s.li,s.step,action);
   if(steps===36&&s.li===1)throw Error('Repeated touches did not progress');
   maxCalls=Math.max(maxCalls,stats.calls);maxTriangles=Math.max(maxTriangles,stats.triangles);
   if(!seen.has(s.li+':'+s.step)){
     seen.add(s.li+':'+s.step);
     if(s.li===1&&s.step==='linked')await shot('04-online');
     if(s.li===3&&s.step==='plan')await shot('05-swap');
     if(s.li===5&&s.step==='wire'){await settle(1400);await shot('06-museum');}
     if(s.li===6&&s.step==='paper')await shot('07-exam');
   }
   if(!wired&&s.step==='wire'&&action.startsWith('body-')){
     const p=+action.slice(5),q=s.order.find(i=>!s.route.includes(i));await drag(p,q);
     assert.equal((await read()).pair.length,2);wired=true;
   }else if(!swapped&&s.li===3&&action.startsWith('body-')){
     await drag(s.order[0],s.order[1]);assert((await read()).moved);swapped=true;
   }else await tap(action);
   const after=await read();if(s.order.join()!==after.order.join())await settle(720);assert(after.turn>s.turn,'touch '+action+' on '+s.queue[s.ti]);
 }
 const final=await read();
 assert(final.done);assert(final.mastery['G06-02-01-L05']);assert.equal(final.network.length,8);
 assert(maxCalls<=150);assert.equal(decoded,12);assert(wired&&swapped);
 await settle(850);await shot('08-final');assert(!await page.getByText('Last five games').isVisible());
 const finalStats=await page.evaluate(()=>__VIEW3D__.stats());maxCalls=Math.max(maxCalls,finalStats.calls);maxTriangles=Math.max(maxTriangles,finalStats.triangles);assert(maxCalls<=150&&maxTriangles<=150000);
 const result={id,width,height,dpr:2,loadMs,soundStarts,mutedStarts:0,maxCalls,maxTriangles,decoded,steps,visits:final.records.map(r=>r.id),mastery:final.mastery,offlineReload:true,restore:true,rotate:true,pinch:true,mute:true};
 report.push(result);console.log(JSON.stringify(result));
 await browser.close();
}
try{
 for(const args of [[1280,560,'compact'],[1400,876,'sm-x810-landscape']])await test(...args);
 if(!quick)await test(1280,560,'fallback',true);
 assert.deepEqual(errors,[]);
 if(!quick)writeFileSync(resolve(import.meta.dirname,'evidence/smoke.json'),JSON.stringify({report,errors,fallback:true},null,2));
}finally{await browser?.close();server.closeAllConnections();server.close();}
