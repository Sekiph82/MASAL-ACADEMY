// Yeni dört bölümün dokunma turu: 1400×876 ve 1280×560. Her ekranda örtüşme/taşma ölçülür.
import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {domProbe} from '../../../../scripts/precheck/inpage.mjs';
const base=resolve(import.meta.dirname,'..','game'),out=resolve(import.meta.dirname,'shots','yeni');mkdirSync(out,{recursive:true});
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
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
  const frames=()=>page.evaluate(()=>new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(k))));
  const read=()=>page.evaluate(()=>__GA__.state());
  async function shot(name){
   await page.waitForTimeout(900);
   await page.screenshot({path:resolve(out,tag+'-'+name+'.png'),timeout:150000});
   const d=await page.evaluate(`(${domProbe})()`);
   for(const k of ['small','out','occluded','clipped','overlaps','labels'])if(d[k].length)problems.push(tag+' '+name+' '+k+': '+d[k].join(' | '));
   // Sahnedeki adlar birbirinin üstüne binmemeli.
   const hits=await page.evaluate(()=>{const e=[...document.querySelectorAll('#hot .spot b,#hot .plate,#hot button.zone,#helm button,.claim,.ask,#rack .tool')].filter(x=>x.checkVisibility()).map(x=>[x.textContent,x.getBoundingClientRect()]);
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
  const good=()=>page.evaluate(()=>[...GAME_RULES.goodActions(__GA__.state())][0]);
  for(const n of [8,9,10,11]){
   if(only&&+only!==n)continue;
   await page.goto(url+'?seed=1&mute&level=G06-02-01-L'+String(n).padStart(2,'0'));
   await page.waitForFunction(()=>document.documentElement.dataset.view);
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.view),'3d');
   await page.waitForTimeout(700);
   await shot(n+'-1-acilis');
   // Bilerek yanlış bir denetim.
   const wrong={8:async()=>{const s=await read(),c=await page.evaluate(()=>ORBIT_MISSIONS.counters(ORBIT_MISSIONS.byId(__GA__.state().m.id)));const i=[0,1,2,3,4,5,6,7].find(x=>!c.includes(x));await tap('body-'+i);await tap('fire');},
     9:async()=>{await tap('sound');},
     10:async()=>{const q=await page.evaluate(()=>ORBIT_MISSIONS.byId(__GA__.state().m.id));let k=0;
       for(const i of q.planets){await tap('body-'+i);if(!k++)await shot(n+'-1b-secili');const r=await page.evaluate(([id,i])=>ORBIT_MISSIONS.region(ORBIT_MISSIONS.byId(id),i),[q.id,i]);await tap('zone-'+(r==='a'?'b':'a'));}await tap('lock');},
     11:async()=>{const q=await page.evaluate(()=>ORBIT_MISSIONS.byId(__GA__.state().m.id));for(let i=0;i<8;i++)if(i!==(q.target+1)%8)await tap('out-'+i);await tap('send');}}[n];
   await wrong();assert((await read()).m.wrong>0,'yanlış sayılmadı '+n);
   await shot(n+'-2-yanlis');
   const kinds=new Set();let guard=0,task=0;
   while(guard++<200){
    const s=await read();if(!s.m||s.li!==n-1||s.done)break;
    const a=await good();
    if(a==='next'){await shot(n+'-3-cozum'+task);task++;await tap(a);await page.waitForTimeout(300);const t=await read();if(t.m&&t.li===n-1){const q=await page.evaluate(()=>ORBIT_MISSIONS.byId(__GA__.state().m.id));await shot(n+'-4-gorev'+task+(q.mode==='label'?'-etiket':''));}continue;}
    if(a.startsWith('ref-')&&!kinds.has('arm')){kinds.add('arm');await shot(n+'-2b-karsilastir');}
    if(a.startsWith('why-')&&!kinds.has('why')){kinds.add('why');await shot(n+'-2a-neden');}
    if(a==='send'&&!kinds.has('send')){kinds.add('send');await shot(n+'-2c-elenmis');}
    if(a.startsWith('part-gap')&&!kinds.has('gap')){kinds.add('gap');await shot(n+'-2d-kusak');}
    await tap(a);
   }
   console.log(tag,'bölüm',n,'görev',task,(await read()).li);
  }
  await page.goto(url+'?seed=1&mute');await page.waitForFunction(()=>document.documentElement.dataset.view);
  await page.locator('#levels').tap();await shot('harita');
  await context.close();
 }
}finally{await browser.close();server.close();}
console.log('HATA',errors.length,errors.slice(0,5));
console.log('SORUN',problems.length);for(const p of problems)console.log(' -',p);
