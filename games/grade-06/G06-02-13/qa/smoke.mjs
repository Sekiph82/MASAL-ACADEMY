import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFileSync,existsSync,writeFileSync} from 'node:fs';
import {join,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=join(import.meta.dirname,'../game'),out=join(import.meta.dirname,'shots');
const server=createServer((req,res)=>{
 const file=join(root,new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+sep)||!existsSync(file)){res.writeHead(404).end();return;}
 res.setHeader('content-type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.glb':'model/gltf-binary','.json':'application/json','.ogg':'audio/ogg','.woff2':'font/woff2'})[extname(file)]||'application/octet-stream');res.end(readFileSync(file));
});
await new Promise((resolve,reject)=>server.once('error',reject).listen(9133,'127.0.0.1',resolve));
const url='http://127.0.0.1:9133/index.html';
let browser;
const results=[],startup=process.argv.includes('--startup');
try{
 browser=await chromium.launch({args:['--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
 for(const [name,width,height] of [['sm-x810-landscape',1400,876],['sm-x810-chrome-ui',1280,560],['fallback',1280,560]]){
  const fb=name==='fallback',preview=process.argv.includes('--preview');
  const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'tr-TR',reducedMotion:fb?'reduce':'no-preference'});
  const page=await c.newPage(),errors=[];
  await page.addInitScript(()=>{window.audioCount=0;const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.audioCount++;return start.apply(this,a);};});
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:9133/')&&!/^(blob|data):/.test(r.url()))errors.push(r.url());});
  const start=Date.now();
  await page.goto(url+(fb?'?view=2d':''));
  await page.waitForFunction(()=>document.documentElement.dataset.view);
  const first=Date.now()-start;
  console.log(name,first,await page.evaluate(()=>[document.documentElement.dataset.view,document.documentElement.dataset.reason,window.__VIEW3D__?.camera()]));
  const shot=async title=>{
   if(fb)return;
   await page.waitForTimeout(250);
   await page.screenshot({path:join(out,name+'-'+title+'.png'),scale:preview?'css':'device'});
  };
  if(startup){
   assert.equal(await page.locator('#loading').isVisible(),false);
   assert.equal(await page.getAttribute('html','data-view'),fb?'2d':'3d');
   await page.locator('[data-ga-action="wind"]').tap();
   assert.equal(await page.getAttribute('body','data-step'),'trace');
   if(!fb){
    const touch=await c.newCDPSession(page);
    const fingers=(x,y)=>[{id:1,x,y:170},{id:2,x:y,y:170}];
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers(220,490)});
    await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:fingers(200,535)});
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await touch.detach();
    const zoom=await page.evaluate(()=>window.__VIEW3D__.camera().zoom);assert.ok(zoom>1);
    await page.locator('#center').tap();assert.equal(await page.evaluate(()=>window.__VIEW3D__.camera().zoom),1);
    await page.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await page.waitForFunction(()=>document.documentElement.dataset.view==='2d');
    await page.locator('[data-ga-action="right"]').tap();
    assert.equal(await page.evaluate(()=>window.__GA__.snapshot().trace),5);
    results.push({name,first,zoom,recenter:true,continuedAfterContextLoss:true,errors});
   }else results.push({name,first,errors});
   assert.deepEqual(errors,[]);await c.close();continue;
  }
  await shot('01-entry');
  assert.equal(await page.getAttribute('html','data-view'),fb?'2d':'3d');
  const state=()=>page.evaluate(()=>window.__GA__.snapshot());
  const tap=async id=>page.locator('[data-ga-action="'+id+'"]').tap({timeout:20000});
  const log=[],metrics=[];let sound=null;
  const step=async()=>{const id=await page.evaluate(()=>window.GAME_RULES.expected(window.__GA__.snapshot()));await tap(id);return id;};
  const advance=async until=>{
   for(let i=0;i<220;i++){
    const s=await state();if(until(s))return;
    await page.evaluate(()=>{const a=window.__GA__,id=window.GAME_RULES.expected(a.snapshot());const b=document.querySelector('[data-ga-action="'+id+'"]');if(!b||b.disabled||!b.getClientRects().length)throw Error('Missing button '+id);b.click();});
   }throw Error('route');
  };
  const measure=async()=>{
   const m=await page.evaluate(()=>window.__VIEW3D__?.stats());if(m?.calls)metrics.push(m);
  };
  await measure();await tap('wind');
  if(!fb&&!preview){
   const drag=async(from,to)=>{
    const session=await c.newCDPSession(page);
    for(let i=0;i<=5;i++){
     const [x,y]=from.map((n,j)=>n+(to[j]-n)*i/5);
     await session.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y,id:1}]});
    }
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach();
   };
   const ray=async a=>page.evaluate(angle=>{
    const b=document.querySelector('#ink').getBoundingClientRect();
    return [0,5.85].map(d=>{const [x,y]=window.__VIEW3D__.project(d*Math.sin(angle*Math.PI/180),1.03,1.6-d*Math.cos(angle*Math.PI/180));return [x+b.x,y+b.y];});
   },a);
   await drag(...await ray(-50));assert.equal((await state()).trace,-50);await tap('lock');await drag(...await ray(0));await tap('test');
   assert.equal((await state()).err,'E_RETURN');await page.waitForTimeout(1150);await shot('02-miss');
   await tap('repair');assert.equal((await state()).flip,true);
   await drag(...await ray(-50));await tap('lock');await drag(...await ray(0));await tap('test');assert.equal((await state()).err,null);
   await page.waitForTimeout(1450);await shot('03-measure');await measure();
   await tap('measure');await drag(...await ray(50));assert.equal((await state()).probe,50);await tap('close');
   await tap('next');const [u]=await ray(0);await drag(u,[u[0]-95,u[1]]);assert.equal((await state()).mirror,-10);
   await drag([35,190],[87,190]);assert.notEqual(await page.evaluate(()=>window.__VIEW3D__.camera().yaw),0);
   await page.locator('#center').tap();
   await page.locator('#mute').tap();assert.equal(await page.locator('#mute').getAttribute('aria-pressed'),'true');
   const played=await page.evaluate(()=>window.audioCount);assert.ok(played>0);
   await tap('left');await tap('right');await page.waitForTimeout(420);
   const muted=await page.evaluate(()=>window.audioCount);assert.equal(played,muted);sound={played,extraMuted:muted-played};const before=await state();await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.view==='3d');assert.equal((await state()).mirror,before.mirror);
   const decoded=await page.evaluate(async()=>{
    const audio=new AudioContext(),files=Object.values((await (await fetch('assets/audio/audio-manifest.json')).json()).sounds).flatMap(s=>s.variants);
    for(const f of files)await audio.decodeAudioData(await (await fetch('assets/audio/'+f.ogg.path)).arrayBuffer());await audio.close();return files.length;
   });assert.equal(decoded,18);
   await page.locator('#mute').tap();await c.setOffline(true);
  }
  for(const [li,stepName,title] of [[1,'observe','04-angle'],[2,'observe','05-foil'],[4,'reason','06-reason'],[5,'observe','07-mirror'],[6,'exam','08-exam']]){
   await advance(s=>s.li===li&&s.step===stepName);
   if(!fb){await page.waitForTimeout(stepName==='observe'?1550:130);await shot(title);await measure();}
   if(li===5&&!fb){await advance(s=>s.li===5&&s.ti===1&&s.step==='observe');await tap('distance');await shot('07b-distant');await measure();}
   log.push((await state()).li);
  }
  await advance(s=>s.done);
  const final=await state();assert.equal(Object.values(final.mastery).filter(Boolean).length,3);
  await shot('09-end');assert.deepEqual(errors,[]);
  const result={name,width,height,dpr:2,first,errors,log,sound,maxCalls:Math.max(0,...metrics.map(x=>x.calls)),maxTriangles:Math.max(0,...metrics.map(x=>x.triangles)),mastery:Object.keys(final.mastery)};
  console.log(JSON.stringify(result));assert.ok(result.maxCalls<=150);results.push(result);
  await c.close();
  if(preview)break;
 }
 if(startup)console.log(JSON.stringify(results));
 if(!process.argv.includes('--preview'))writeFileSync(join(import.meta.dirname,startup?'startup.json':'smoke.json'),JSON.stringify(results,null,2));
}finally{await browser?.close();server.closeAllConnections();server.close();}