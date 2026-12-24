// Run after the isolated npm build. Verify a cold offline navigation and saved handoff.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { join,extname,sep } from 'node:path';
import { existsSync, readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
const dir=join(import.meta.dirname,'.build/apps/academy/dist');
const server=createServer((req,res)=>{
 const f=join(dir,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!f.startsWith(dir+sep)||!existsSync(f)||!statSync(f).isFile()){console.log('Local miss',req.url);res.writeHead(404).end();return;}
 const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.ogg':'audio/ogg','.webmanifest':'application/manifest+json'};
 res.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream'});res.end(readFileSync(f));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const ctx=await browser.newContext({viewport:{width:1280,height:560},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const p=await ctx.newPage();p.setDefaultTimeout(60000);
 p.on('pageerror',err=>console.log(err.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,190));});await p.goto(origin+'/index.html?kabuk');
 await p.evaluate(async()=>{await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error("SW not ready")),120000))]);});
 await ctx.setOffline(true);
 await p.goto(origin+'/games/G06-02-17/game/index.html');
 await p.waitForFunction(()=>window.__SINK__?.stats()?.firstFrameMs);
 const info=await p.evaluate(()=>({controller:!!navigator.serviceWorker.controller,models:window.__SINK__.stats().models}));
 assert.deepEqual(info,{controller:true,models:14});console.log('Offline launch',info);
 const c=await ctx.newCDPSession(p);
 const touch=(type,...pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
 await touch('touchStart',[440,250]);await touch('touchMove',[340,255]);await touch('touchEnd');
 assert.ok(await p.evaluate(()=>window.__SINK__.stats().yaw>.3));
 await touch('touchStart',[405,200],[485,200]);await touch('touchMove',[390,200],[500,200]);await touch('touchEnd');
 assert.ok(await p.evaluate(()=>window.__SINK__.stats().zoom>1.05));
 await p.locator('#center').tap();
 assert.equal(await p.evaluate(()=>window.__SINK__.stats().zoom),1);
 console.log('Orbit, pinch, recenter OK');
 await p.locator('[data-ga-action="pick"]').tap();
 await p.waitForTimeout(520);await p.reload();
 await p.waitForFunction(()=>window.__SINK__?.stats()?.firstFrameMs);
 assert.equal(await p.evaluate(()=>window.__GA__.state().step),'claim');
 console.log('Offline reload restored the claim step OK');
 await p.evaluate(()=>{
   const a=window.__GA__;
   for(const id of window.GAME_RULES.solve(a.snapshot())){if(a.state().step==='claim')break;a.step(id);}
 });
 await p.waitForTimeout(550);
 const canvas=await p.locator('#stage3d').boundingBox();
 // The specimen is directly above the tank. Drag it to the bottom via real touch events.
 const xy=await p.evaluate(()=>window.__SINK__.specimen());
 const x=canvas.x+xy[0],y=canvas.y+xy[1],line=await p.locator('[data-ga-action="flag-sink"]').boundingBox(),sink=line.y+line.height/2;
 await touch('touchStart',[x,y]);await touch('touchMove',[x,y+65]);await touch('touchMove',[x,sink]);await touch('touchEnd');
 assert.equal(await p.evaluate(()=>window.__GA__.state().flag),'sink');
 console.log('Touch drag planted sink flag OK');
 await p.evaluate(()=>document.querySelector('#stage3d').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
 await p.waitForFunction(()=>document.documentElement.dataset.view==='2d');
 assert.equal(await p.evaluate(()=>window.__GA__.state().flag),'sink');
 console.log('Context loss preserves prediction in 2D OK');
}finally{await browser.close();server.close();}
