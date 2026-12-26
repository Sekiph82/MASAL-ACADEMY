// Sapanla kur (L13, taslak) dokunma turu: sapanı parmakla çekerek yanlış ve doğru atışlar, iki ekran boyu.
import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {domProbe} from '../../../../scripts/precheck/inpage.mjs';
const base=resolve(import.meta.dirname,'..','game'),out=resolve(import.meta.dirname,'shots','sapan');mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.glb':'model/gltf-binary','.ogg':'audio/ogg','.webp':'image/webp'};
const server=createServer((req,res)=>{
 const f=resolve(base,'.'+new URL(req.url,'http://x').pathname);
 if(!f.startsWith(base+sep)||!existsSync(f)||!mime[extname(f)]){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',mime[extname(f)]);res.end(readFileSync(f));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url=`http://127.0.0.1:${server.address().port}/index.html`;
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const problems=[],errors=[];
const only=process.argv[2];
try{
 for(const [w,h,tag] of [[1400,876,'genis'],[1280,560,'kisa']]){
  const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'tr-TR'});
  const page=await context.newPage();page.on('pageerror',e=>{errors.push(String(e));console.log('PAGEERR',e.stack);});page.on('console',m=>m.type()==='error'&&console.log('CONSOLE',m.text()));
  const frames=()=>page.evaluate(()=>new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(k))));
  const read=()=>page.evaluate(()=>__GA__.state());
  async function shot(name){
   await page.waitForTimeout(900);
   await page.screenshot({path:resolve(out,tag+'-'+name+'.png'),timeout:150000});
   const d=await page.evaluate(`(${domProbe})()`);
   for(const k of ['small','out','occluded','clipped','overlaps','labels'])if(d[k].length)problems.push(tag+' '+name+' '+k+': '+d[k].join(' | '));
   // Sahnedeki adlar birbirinin üstüne binmemeli.
   const hits=await page.evaluate(()=>{const e=[...document.querySelectorAll('#hot .spot b,#hot .orbit-chip,#hot .bay .crate,#hot .fuel,#hot .crate-mark,#hot .fate,#board text.cap,#hot .orbit-sun,#hot .plate,#hot button.zone,#helm button,.claim,.ask,#rack .tool')].filter(x=>x.checkVisibility()).map(x=>[x.textContent,x.getBoundingClientRect()]);
     const bad=[];for(let i=0;i<e.length;i++)for(let j=i+1;j<e.length;j++){const a=e[i][1],b=e[j][1];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)bad.push(e[i][0]+' ∩ '+e[j][0]);}
     const world=document.getElementById('world').getBoundingClientRect();for(const [t,r] of e)if(r.left<world.left-1||r.right>world.right+1||r.top<world.top-1||r.bottom>world.bottom+1)bad.push('sahne dışı: '+t);
     const aside=document.querySelector('aside');if(aside.scrollHeight>aside.clientHeight+2)bad.push('yan panel taşıyor '+(aside.scrollHeight-aside.clientHeight));
     return bad;});
   if(hits.length)problems.push(tag+' '+name+' ad: '+hits.join(' | '));
  }
  async function tap(a){
   const b=await page.locator('[data-ga-action="'+a+'"]').boundingBox();assert(b,'yok '+a);assert(Math.min(b.width,b.height)>=47.5,a+' küçük '+b.width+'x'+b.height);
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await frames();
  }
   const cdp=await context.newCDPSession(page);
  await page.goto(url+'?seed=1&mute&level=G06-02-01-L13');await page.waitForFunction(()=>document.documentElement.dataset.view);await page.waitForTimeout(600);
  assert.equal((await read()).li,12);await shot('1-acilis');
  // Sapanı parmakla sola çek: nişan yörüngesi k (0..7) olana kadar.
  async function pull(k,mid){
    const a=await page.locator('#hot .pouch').boundingBox(),w=await page.locator('#world').boundingBox();assert(a,'sapan yok');
    const from={x:a.x+a.width/2,y:a.y+a.height/2},step=Math.max(22,Math.min(34,(from.x-w.x-330)/8)),to=from.x-((k+1)*step+12),pt=x=>[{x,y:from.y,id:1}];
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pt(from.x)});
    for(let n=1;n<=8;n++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pt(from.x+(to-from.x)*n/8)});
    if(mid){await shot(mid);assert.equal(await page.evaluate(()=>[...document.querySelectorAll('#board .orbit')].findIndex(e=>e.classList.contains('aimed'))),k,'nişan yanlış yörünge');}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await frames();await page.waitForTimeout(150);
  }
  await tap('world-6');await shot('2-sapanda');
  await pull(3,'3-cekerken');await page.waitForTimeout(1200);assert.equal((await read()).m.wrong,1);await shot('4-yanlis');
  await tap('retry');await shot('5-yeni-karisim');
  await tap('world-4');await pull(4);await page.waitForTimeout(1200);await shot('6-bir-yerlesti');
  await tap('world-3');await tap('orbit-3');await page.waitForTimeout(1200);
  await tap('world-6');await pull(6);await page.waitForTimeout(1200);assert((await read()).m.solved,'çözülmedi');await shot('7-tamam');
  await tap('next');await page.waitForTimeout(400);const after=await read();assert(!after.done);console.log(tag,'taslaktan sonra bölüm sırası',after.li);
  await context.close();
 }
}finally{await browser.close();server.close();}
console.log('HATA',errors.length,errors.slice(0,5));
console.log('SORUN',problems.length);for(const p of problems)console.log(' -',p);
