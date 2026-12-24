// Seçili durumları hızlı görüntüler: node peek.mjs <çıktı> <en>x<boy> SF-01/observe IN-A/read ... (kurallar üzerinden ilerler, kabul testi değildir)
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync,existsSync,mkdirSync } from 'node:fs';
import { join,extname } from 'node:path';
const dir=join(import.meta.dirname,'../game'),[out,size,...want]=process.argv.slice(2),[width,height]=size.split('x').map(Number);
mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.glb':'model/gltf-binary','.ogg':'audio/ogg'};
const server=createServer((q,r)=>{const p=join(dir,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!existsSync(p)){r.writeHead(404).end();return;}r.writeHead(200,{'Content-Type':types[extname(p)]});r.end(readFileSync(p));});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const browser=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist']});
try{
 const page=await (await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true})).newPage();
 page.on('pageerror',e=>console.log('HATA',e.message));page.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));
 for(const w of want){
  const [target,wait='3500',pre='']=w.split('@'),[id,step]=target.split('/');
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?mute&seed='+(/^(IN|TR|EX)-[CD]/.test(id)?2:1));
  await page.waitForFunction(()=>window.__SINK__?.stats()?.firstFrameMs);
  const ok=await page.evaluate(async([id,step,pre])=>{
   const a=window.__GA__,R=window.GAME_RULES;
   const at=()=>{const s=a.state();return step==='done'?s.done:step==='port'?s.port&&s.li===+id-1:!s.port&&!s.done&&R.task(s).id===id&&s.step===step;};
   let s0=a.snapshot();const li=step==='port'?+id-1:step==='done'?6:R.LEVELS.findIndex(l=>l.pool.includes(id));
   if(step==='done'||step==='port')s0.parts=R.LEVELS.slice(0,li).map(l=>l.id);
   for(let seed=1;seed<9;seed++){const c=JSON.parse(JSON.stringify(s0));c.seed=seed;c.round={};R.jumpTo(c,li);if(c.queue.includes(id)||!/-/.test(id)||seed===8){s0=c;break;}}
   a.restore(s0);
   for(let i=0;i<400&&!at();i++){a.step([...R.goodActions(a.state())][0]);if(i%4===0)await new Promise(r=>setTimeout(r,60));}
   for(const k of pre.split('+').filter(Boolean)){if(k==='~')await new Promise(r=>setTimeout(r,2500));else a.step(k);}
   return at();
  },[id,step,pre]);
  await page.waitForTimeout(+wait);await page.screenshot({path:join(out,target.replace('/','-')+(pre?'-'+pre.replace(/[^a-z0-9]+/g,'_'):'')+(want.filter(x=>x.startsWith(target+'@')).length>1?'-'+wait:'')+'.png')});console.log(w,ok);
 }
}finally{await browser.close();server.close();}
