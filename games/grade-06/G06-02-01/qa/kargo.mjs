// Kargo seferi (L12) dokunma turu: gerçek dokunma sürüklemesiyle yanlış ve doğru teslimatlar, iki ekran boyu.
import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {domProbe} from '../../../../scripts/precheck/inpage.mjs';
const base=resolve(import.meta.dirname,'..','game'),out=resolve(import.meta.dirname,'shots','kargo');mkdirSync(out,{recursive:true});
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
// Parça parça koşmak için: görev kimliği (yalnız o görev) ya da PART=c/k/n (aksama fotoğraflarının k. dilimi).
const only=process.argv[2],slice=process.env.PART?process.env.PART.split('/').slice(1).map(Number):null;
try{
 for(const [w,h,tag] of [[1400,876,'genis'],[1280,560,'kisa']].filter(x=>!process.env.BOY||x[2]===process.env.BOY)){
  const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'tr-TR'});
  const page=await context.newPage();page.on('response',r=>r.status()===404&&console.log('404',r.url()));page.on('pageerror',e=>{errors.push(String(e));console.log('PAGEERR',e.stack);});page.on('console',m=>m.type()==='error'&&console.log('CONSOLE',m.text()));
  const frames=()=>page.evaluate(()=>new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(k))));
  const read=()=>page.evaluate(()=>__GA__.state());
  async function shot(name){
   await page.waitForTimeout(900);
   await page.screenshot({path:resolve(out,tag+'-'+name+'.png'),timeout:150000});
   const d=await page.evaluate(`(${domProbe})()`);
   for(const k of ['small','out','occluded','clipped','overlaps','labels'])if(d[k].length)problems.push(tag+' '+name+' '+k+': '+d[k].join(' | '));
   // Sahnedeki adlar birbirinin üstüne binmemeli.
   const hits=await page.evaluate(()=>{const stage=document.querySelector('#hot .stage');const e=[...document.querySelectorAll('#hot .spot b,#hot .bay .crate,#hot .cargo-fuel,#hot .legtag,#hot .crate-mark,#hot .fate,#hot .stage strong,#hot .stage p,#hot .stage .skip,#board text.cap,#hot .orbit-sun,#hot .plate,#hot button.zone,#helm button,.claim,.ask,#rack .tool')].filter(x=>x.checkVisibility()&&(!stage||stage.contains(x))).map(x=>[x.textContent,x.getBoundingClientRect()]);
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
  const sleep=ms=>page.waitForTimeout(ms);
  async function drag(c,p,mid){
    const a=await page.locator('[data-ga-action="crate-'+c+'"]').boundingBox();assert(a,'sandık yok '+c);assert(a.height>=47.5);
    const b=await page.evaluate(p=>{const s=__GA__.state(),q=ORBIT_MISSIONS.byId(s.m.id),{MAP,at}=ORBIT_ROUTE,w=document.getElementById('world').getBoundingClientRect();
      const sc=Math.min(w.width/MAP.w,(w.height-104)/MAP.h),o=at(q.variants[s.m.v].angles,p);return {x:w.x+(w.width-MAP.w*sc)/2+o.x*sc,y:w.y+100+(w.height-100-MAP.h*sc)/2+o.y*sc};},p);
    const from={x:a.x+a.width/2,y:a.y+a.height/2},pt=(x,y)=>[{x,y,id:1}];
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pt(from.x,from.y)});
    for(let k=1;k<=8;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pt(from.x+(b.x-from.x)*k/8,from.y+(b.y-from.y)*k/8)});
    if(mid)await shot(mid);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await frames();await sleep(120);
  }
  const open=async(id,v=0)=>{
    await page.goto(url+'?seed=1&mute&level=G06-02-01-L12');await page.waitForFunction(()=>document.documentElement.dataset.view);await sleep(400);
    await page.evaluate(([id,v])=>{const s=__GA__.snapshot();const m=ORBIT_MISSIONS.start(id,0);m.v=v;Object.assign(s,{queue:[id],ti:0,m,step:'mission'});__GA__.restore(s);},[id,v]);await frames();
  };
  // Sahneler: her biri fotoğraflanır (ad görünür), sonra "Geç" ile sürülür.
  const seen=new Set();
  async function scenes(name,motion){
    await page.evaluate(()=>window.__SCENE_HOLD__=true);
    let n=0;
    for(;n<8;n++){
      const got=await page.waitForSelector('#hot .stage',{timeout:6000}).then(()=>true,()=>false);if(!got)break;
      const cls=await page.evaluate(()=>document.querySelector('#hot .stage').className.match(/fate-(\w+)/)[1]);seen.add(cls);
      if(motion){await sleep(300);for(const ms of [200,800,1400,2400]){await page.evaluate(ms=>document.querySelector('#hot .stage').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=ms;}),ms);await page.screenshot({path:resolve(out,tag+'-'+name+'-s'+n+'-'+ms+'.png'),timeout:150000});}}
      else{await sleep(1900);await shot(name+'-s'+n+'-'+cls);}
      await page.evaluate(()=>document.querySelector('#hot .stage .skip')?.click());await frames();
    }
    return n;
  }
  const bestPlan=()=>page.evaluate(()=>{const s=__GA__.state(),q=ORBIT_MISSIONS.byId(s.m.id);return ORBIT_ROUTE.best(q,s.m.v).plan;});
  async function planDrag(plan){for(const [k,l] of plan.entries()){if(k===1||(await read()).m.sel===l.c){if((await read()).m.sel!==l.c)await tap('crate-'+l.c);await tap('body-'+l.p);}else await drag(l.c,l.p);}}
  await page.goto(url+'?seed=1&mute&level=G06-02-01-L12');await page.waitForFunction(()=>document.documentElement.dataset.view);
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.view),'3d');
  const ids=await page.evaluate(()=>ORBIT_DATA.missions.filter(q=>q.kind==='route').map(q=>q.id));
  assert.equal((await read()).queue.length,ids.length,'ziyarette bütün seferler yok');
  for(const id of only?[only]:slice?[]:ids){
    await open(id);await shot(id+'-a');
    await tap('crate-0');await shot(id+'-b-secili');await tap('crate-0');assert.equal((await read()).m.sel,null);
    // Plan kur, sil, yeniden kur.
    const plan=await bestPlan();await drag(plan[0].c,plan[0].p,id+'-c-suruklerken');assert.equal((await read()).m.legs.length,1);await tap('undo');assert.equal((await read()).m.legs.length,0);
    // Yanlış plan: en iyi planda ilk sandığı uymayan bir gezegene yolla.
    const wrong=await page.evaluate(()=>{const s=__GA__.state(),q=ORBIT_MISSIONS.byId(s.m.id),R=ORBIT_ROUTE,plan=R.best(q,s.m.v).plan;
      for(const p of [7,6,5,4,3,1,0]){const legs=plan.map((l,i)=>i===0?{c:l.c,p}:l);if(legs.some((l,i)=>l.p===(i?legs[i-1].p:2)))continue;const r=R.fly(q,s.m.v,legs);if(r.fail&&r.fail.k==='bad')return legs;}});
    await planDrag(wrong);await shot(id+'-d-plan');await tap('depart');assert.equal((await read()).m.wrong,1,id+' yanlış sayılmadı');
    await scenes(id+'-e',id==='UK-1201');await shot(id+'-f-harita');
    await tap('retry');assert.equal((await read()).m.v,1);await shot(id+'-g-yeni-durum');
    await planDrag(await bestPlan());await shot(id+'-h-plan');await tap('depart');assert((await read()).m.solved,'çözülmedi '+id);
    await scenes(id+'-i',id==='UK-1201');await shot(id+'-j-teslim');
  }
  // Bütün sonuç adları: her görev ve düzende aksayan planlar aranır, her ad bir kez fotoğraflanır.
  if(!only){
    const cases=await page.evaluate(()=>{const R=ORBIT_ROUTE,out={};
      for(const q of ORBIT_DATA.missions.filter(q=>q.kind==='route'))q.variants.forEach((V,v)=>{
        const walk=legs=>{
          if(legs.length){const r=R.fly(q,v,legs);if(r.fail){const f=r.fail,key=f.k==='bad'?'bad-'+f.rule+(f.rule==='observer'&&ORBIT_DATA.planets[f.p].surface==='Gazsal'?'-gas':''):f.k;out[key]??={id:q.id,v,legs};return;}}
          if(legs.length>=4)return;
          V.crates.forEach((c,k)=>{if(R.count(legs,k)===R.need(c))return;for(let p=0;p<8;p++){if(p===2||p===(legs.length?legs.at(-1).p:2))continue;walk([...legs,{c:k,p}]);}});
        };walk([]);});
      return out;});
    for(const [key,c] of Object.entries(cases).filter((_,i)=>!slice||i%slice[1]===slice[0]-1)){
      await open(c.id,c.v);
      await page.evaluate(()=>window.__SCENE_HOLD__=true);
      for(const l of c.legs){await tap('crate-'+l.c).catch(async()=>{});if((await read()).m.sel!==l.c)await tap('crate-'+l.c);await tap('body-'+l.p);}
      // Plan eksikse kalan sandıklar uygun bir yere yazılır ki yola çıkılabilsin.
      await page.evaluate(()=>{for(let n=0;n<8;n++){const s=__GA__.state(),q=ORBIT_MISSIONS.byId(s.m.id),V=q.variants[s.m.v],R=ORBIT_ROUTE;if(R.complete(V,s.m.legs))break;
        const c=V.crates.findIndex((x,k)=>R.count(s.m.legs,k)<R.need(x));if(s.m.sel!==c)__GA__.step('crate-'+c);const end=__GA__.state().m.legs.at(-1)?.p??2;__GA__.step('body-'+(end===1?0:1));}});
      await frames();await tap('depart');
      if((await read()).m.msg?.k==='c-short'){await shot('uyari-'+key);await tap('depart');}
      for(let n=0;n<8;n++){const got=await page.waitForSelector('#hot .stage',{timeout:6000}).then(()=>true,()=>false);if(!got)break;
        const last=await page.evaluate(()=>{const s=__GA__.state();return document.querySelector('#hot .stage').className.match(/fate-(\w+)/)[1];});seen.add(last);
        if(last!=='ok'){await sleep(1900);await shot('ad-'+key+'-sahne');}
        await page.evaluate(()=>document.querySelector('#hot .stage .skip')?.click());await frames();}
      await shot('ad-'+key+'-harita');
    }
    console.log(tag,'aksama türleri',Object.keys(cases).join(' '));
  }
  console.log(tag,'sahne adları',[...seen].join(' '));
  // Hareketi azalt: durağan sahne, düğmeyle ilerler.
  await page.emulateMedia({reducedMotion:'reduce'});await open(ids[0]);await page.evaluate(()=>window.__SCENE_HOLD__=false);
  await planDrag(await bestPlan());await tap('depart');await page.waitForSelector('#hot .stage.still');await sleep(3000);assert(await page.locator('#hot .stage').count(),'durağan sahne kendiliğinden geçti');await shot('durgun');
  await page.emulateMedia({reducedMotion:'no-preference'});
  console.log(tag,'görevler sürüklemeyle oynandı');
  await context.close();
 }
}finally{await browser.close();server.close();}
console.log('HATA',errors.length,errors.slice(0,5));
console.log('SORUN',problems.length);for(const p of problems)console.log(' -',p);
