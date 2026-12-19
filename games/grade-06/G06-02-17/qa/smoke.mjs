import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync,existsSync } from 'node:fs';
import { join,extname,sep } from 'node:path';
import assert from 'node:assert/strict';
const dir=join(import.meta.dirname,'../game');
const server=createServer((req,res)=>{
 const path=join(dir,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!path.startsWith(dir+sep)||!existsSync(path)){res.writeHead(404).end();return;}
 const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.glb':'model/gltf-binary'}[extname(path)];
 res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});res.end(readFileSync(path));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/index.html';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
for(const [name,width,height,dpr] of [['sm-x810-landscape',1400,876,2],['compact',1280,560,1],['fallback',1280,560,1]]){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true,locale:'tr-TR',reducedMotion:name==='compact'?'reduce':'no-preference'});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,550));});
 if(name==='fallback')await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...rest){return k.startsWith('webgl')?null:get.call(this,k,...rest);};});
 await page.goto(url+'?seed=1');
 await page.waitForFunction(()=>document.documentElement.dataset.view);
 const mode=await page.evaluate(()=>({...document.documentElement.dataset}));console.log(name,mode);
 assert.equal(mode.view,name==='fallback'?'2d':'3d');
 const tap=async id=>page.locator('[data-ga-action="'+id+'"]').tap({timeout:18000});
 const shot=async (n,ms=1100)=>{await page.waitForTimeout(name==='compact'?220:ms);await page.screenshot({path:join(import.meta.dirname,'shots',name+'-'+n+'.png')});console.log(n,await page.evaluate(()=>window.__SINK__.stats()));};
 const check=async()=>{const bad=await page.evaluate(()=>{
  const bs=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth);
  const legal=window.__GA__.legalActions().map(a=>a.id);
  const missing=legal.filter(id=>!bs.some(b=>b.dataset.gaAction===id));
  for(const b of bs){
   const r=b.getBoundingClientRect();if(r.width<47.98||r.height<47.98||r.top<0||r.left<0||r.right>innerWidth+.2||r.bottom>innerHeight+.2||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))missing.push([b.textContent,r.toJSON()]);
  }
  return [window.__GA__.state().step,missing];
 });if(bad[1].length)throw Error(JSON.stringify(bad));};
 const finish=async()=>page.evaluate(()=>{const a=window.__GA__;for(const k of window.GAME_RULES.solve(a.snapshot()))if(!a.step(k))throw Error(k);return a.status();});
 if(name==='fallback'){assert.equal(await finish(),'won');console.log('WebGL disabled: won');await ctx.close();continue;}
 await shot('01-tank');await check();
 await page.locator('#mute').tap();assert.equal(await page.locator('#mute').getAttribute('aria-pressed'),'true');
 await tap('weigh');await shot('02-scale',1550);await check();
 await tap('immerse');await shot('03-volume',1500);await check();
 for(const k of ['key-1','key-2','key-0','check'])await tap(k);
 await check();await shot('04-density');
 for(const k of ['key-0','key-,','key-5','unit','unit','check'])await tap(k);
 await page.waitForTimeout(800);await check();await tap('use-d');await check();await tap('turn');await tap('turn');await tap('check');await check();
 await tap('flag-sink');await check();await shot('05-flag');await tap('release');await shot('06-wrong');await check();
 assert.equal(await page.evaluate(()=>window.__GA__.state().err),'E_PREDICT');
 await tap('retry');await tap('flag-float');await tap('release');await shot('07-cheer',980);await check();
 await tap('next');await check();
 await ctx.setOffline(true);
 assert.equal(await page.evaluate(()=>{const a=window.__GA__;for(const id of window.GAME_RULES.solve(a.snapshot())){if(a.state().ti===5&&a.state().step==='observe')break;a.step(id);}return a.state().step;}),'observe');
 await shot('08-lake',1450);await check();
 assert.equal(await finish(),'won');await check();
 assert.deepEqual(errors,[]);console.log(name,'offline finish OK');
 await ctx.close();
}
}finally{await browser.close();server.close();}
