// Sahne olayları ve inceleme düzeltmeleri: 1400×876 ve 1280×560. Her ekranda örtüşme/taşma ölçülür.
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
  // İnceleme düzeltmelerinin ekranları: istenen görev doğrudan kurulur.
  async function open(level,id,k=0){
    await page.goto(url+'?seed=1&mute&level=G06-02-01-L'+level);
    await page.waitForFunction(()=>document.documentElement.dataset.view==='3d',null,{timeout:150000});
    if(id)await page.evaluate(([id,k])=>{const s=__GA__.snapshot();Object.assign(s,{queue:[id],ti:0,step:'mission',m:ORBIT_MISSIONS.start(id,k),hint:k?0:2});__GA__.restore(s);__GA__.step('listen');},[id,k]);
    await page.waitForTimeout(700);
  }
  const step=async(...ids)=>{for(const id of ids){await tap(id);await page.waitForTimeout(120);}};
  const moment=async name=>{await page.waitForTimeout(220);await page.screenshot({path:resolve(out,tag+'-'+name+'.png'),timeout:150000});};
  const solve=async()=>{for(let i=0;i<40;i++){const a=await page.evaluate(()=>[...GAME_RULES.goodActions(__GA__.state())][0]);if(a==='next')return;await step(a);}};
  await open('08','UK-801');await shot('e-kural');
  await page.locator('#log-open').tap();await page.waitForTimeout(300);await page.screenshot({path:resolve(out,tag+'-e-defter.png'),timeout:150000});await page.locator('#log-close').tap();
  await step('body-0','fire');await moment('e-atis-tutmadi-an');await shot('e-atis-tutmadi');
  await step('body-2','fire');await moment('e-atis-an');await shot('e-atis-catlak');
  await open('08','UK-802');for(const i of [4,5,6,7])await step('body-'+i);await step('holds');await shot('e-kural-saglam');
  await open('09','UK-901');await solve();await moment('e-model-an');await shot('e-model-onarildi');
  await open('09','UK-905');await step('part-belt');await shot('e-kusak-secili');
  await open('09','UK-904');await shot('e-merkez');
  await open('09','UK-916');await solve();await shot('e-gunes-kondu');
  await open('09','UK-917',2);await step('verb-remove','part-s7');await shot('e-pluton-cikti');await step('verb-swap','part-t-neptune','part-s7');await shot('e-neptun-kondu');
  await open('10','UK-1005');await shot('e-iki-ad');await solve();await moment('e-iki-kilit');
  await open('11','UK-1101');await step('out-0','out-1','scan-distance');await shot('e-karsilastir');await step('ref-2');await solve();await moment('e-sonda-an');await page.waitForTimeout(1500);await shot('e-sonda-dondu');
  await page.goto(url+'?seed=1&mute&level=G06-02-01-L02');await page.waitForFunction(()=>document.documentElement.dataset.view==='3d',null,{timeout:150000});await page.waitForTimeout(900);
  await step('tool-ring','body-0','launch');await page.waitForTimeout(4500);await shot('e-yanlis-alet');
  await step('tool-moon');await shot('e-dogru-alet');
  // İkinci inceleme: yörünge, iki alan olayı, Ada tepkisi, deftere karşı kural cümlesi, hareket azaltma.
  await open('09','UK-901');await solve();await page.waitForTimeout(400);await shot('f-yorunge-a');await page.waitForTimeout(3500);await shot('f-yorunge-b');
  await open('10','UK-1001');await step('body-'+await page.evaluate(()=>ORBIT_MISSIONS.byId('UK-1001').planets[0]));await step('zone-a');await shot('f-yerlestirme');
  await solve();await page.waitForTimeout(400);await page.screenshot({path:resolve(out,tag+'-f-kilit-an.png'),timeout:150000});await page.waitForTimeout(2600);await shot('f-kilit-son');
  await open('10','UK-1005');await shot('f-etiket');
  await open('08','UK-801');await page.locator('#log-open').tap();await page.waitForTimeout(300);await page.screenshot({path:resolve(out,tag+'-f-defter-kural.png'),timeout:150000});
  const cover=await page.evaluate(()=>{const c=document.querySelector('.claim').getBoundingClientRect(),d=document.getElementById('logbook').getBoundingClientRect();return {claim:c.bottom,dialog:d.top,end:d.bottom,h:innerHeight,scroll:document.getElementById('logbook').scrollHeight-document.getElementById('logbook').clientHeight};});
  if(cover.dialog<cover.claim||cover.end>cover.h||cover.scroll>2)problems.push(tag+' defter '+JSON.stringify(cover));
  await page.locator('#log-close').tap();
  await open('11','UK-1101');await page.locator('#log-open').tap();await page.waitForTimeout(300);await page.screenshot({path:resolve(out,tag+'-f-sonda-defter.png'),timeout:150000});await page.locator('#log-close').tap();
  await open('08','UK-801');
  await page.evaluate(()=>{const s=__GA__.snapshot(),id=GAME_RULES.LEVELS[1].id;s.review[id]=true;delete s.passed[id];s.marked=GAME_RULES.LEVELS[1].title;s.far=10;__GA__.restore(s);__GA__.step('listen');});
  await shot('f-isaret');await page.locator('#levels').tap();await page.waitForTimeout(300);await page.screenshot({path:resolve(out,tag+'-f-harita.png'),timeout:150000});await page.locator('#map-close').tap();
  // Yörünge adları bir dakika boyunca örneklenir (sahte saat, düz görünüm: konumlar 3B ile aynıdır).
  {
    const p=await context.newPage();await p.clock.install();
    await p.goto(url+'?seed=1&mute&view=2d&level=G06-02-01-L09');await p.waitForFunction(()=>window.__GA__);
    await p.evaluate(()=>{const s=__GA__.snapshot();Object.assign(s,{queue:['UK-901'],ti:0,step:'mission',m:ORBIT_MISSIONS.start('UK-901',0),hint:2});__GA__.restore(s);__GA__.step('listen');for(let i=0;i<60;i++){const a=[...GAME_RULES.goodActions(__GA__.state())][0];if(a==='next')break;__GA__.step(a);}});
    let worst='';const seen=new Set();
    for(let i=0;i<240;i++){
      await p.clock.runFor(250);
      const bad=await p.evaluate(()=>{const e=[...document.querySelectorAll('#hot .spot b,#hot .orbit-sun')].map(x=>[x.textContent,x.getBoundingClientRect()]),out=[];
        for(let i=0;i<e.length;i++)for(let j=i+1;j<e.length;j++){const a=e[i][1],b=e[j][1],x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>1&&y>1)out.push(e[i][0]+'/'+e[j][0]+' '+Math.round(x)+'x'+Math.round(y));}
        return {out,n:e.length};});
      assert.equal(bad.n,9);for(const o of bad.out){seen.add(o.split(' ')[0]);worst=o;}
    }
    if(seen.size)problems.push(tag+' yörünge adları: '+[...seen].join(', ')+' son '+worst);
    await p.close();
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await open('09','UK-901');await solve();await shot('f-azalt-yorunge');
  await open('10','UK-1001');await solve();await shot('f-azalt-kilit');
  await context.close();
 }
}finally{await browser.close();server.close();}
console.log('HATA',errors.length,errors);console.log('SORUN',problems.length);for(const p of problems)console.log(' - '+p);
