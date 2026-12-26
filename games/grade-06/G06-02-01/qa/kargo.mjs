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
   const hits=await page.evaluate(()=>{const e=[...document.querySelectorAll('#hot .spot b,#hot .bay .crate,#hot .fuel,#hot .crate-mark,#hot .fate,#board text.cap,#hot .orbit-sun,#hot .plate,#hot button.zone,#helm button,.claim,.ask,#rack .tool')].filter(x=>x.checkVisibility()).map(x=>[x.textContent,x.getBoundingClientRect()]);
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
  // Sandığı parmakla sürükleyip gezegenin üstünde bırak.
  async function drag(c,p,mid){
    const a=await page.locator('[data-ga-action="crate-'+c+'"]').boundingBox();assert(a,'sandık yok '+c);assert(a.height>=47.5);
    const b=await page.evaluate(p=>{const s=__GA__.state(),q=ORBIT_MISSIONS.byId(s.m.id),{MAP,at}=ORBIT_ROUTE,w=document.getElementById('world').getBoundingClientRect();
      const sc=Math.min(w.width/MAP.w,(w.height-100)/MAP.h),o=at(q.layouts[s.m.v],p);return {x:w.x+(w.width-MAP.w*sc)/2+o.x*sc,y:w.y+96+(w.height-96-MAP.h*sc)/2+o.y*sc};},p);
    const from={x:a.x+a.width/2,y:a.y+a.height/2},pt=(x,y)=>[{x,y,id:1}];
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pt(from.x,from.y)});
    for(let k=1;k<=8;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pt(from.x+(b.x-from.x)*k/8,from.y+(b.y-from.y)*k/8)});
    if(mid)await shot(mid);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await frames();await sleep(150);
  }
  const open=async id=>{
    await page.goto(url+'?seed=1&mute&level=G06-02-01-L12');await page.waitForFunction(()=>document.documentElement.dataset.view);await sleep(400);
    await page.evaluate(id=>{const s=__GA__.snapshot();Object.assign(s,{queue:[id],ti:0,m:ORBIT_MISSIONS.start(id,0),step:'mission'});__GA__.restore(s);},id);await frames();
  };
  const ids=await (async()=>{await page.goto(url+'?seed=1&mute&level=G06-02-01-L12');await page.waitForFunction(()=>document.documentElement.dataset.view);
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.view),'3d');return page.evaluate(()=>ORBIT_DATA.missions.filter(q=>q.kind==='route').map(q=>q.id));})();
  for(const id of only?[only]:ids){
    await open(id);await shot(id+'-a');
    const q=await page.evaluate(()=>ORBIT_MISSIONS.byId(__GA__.state().m.id));
    // Boşa bırakmak hiçbir şey yapmaz; sandığa dokunmak seçer ve her durağın yakıtını gösterir.
    await tap('crate-0');await shot(id+'-b-secili');await tap('crate-0');assert.equal((await read()).m.sel,null);
    // Yanlış: sandığın ihtiyacına uymayan, yakıtın yettiği en yakın gezegen.
    const wrong=await page.evaluate(()=>{const s=__GA__.state(),q=ORBIT_MISSIONS.byId(s.m.id),R=ORBIT_ROUTE,c=q.crates.findIndex(x=>!x.pick),r=q.crates[c].rules[0];
      const p=[0,1,3,4,5,6,7].filter(i=>!R.RULES[r](i)).sort((a,b)=>R.leg(q.layouts[0],2,a)-R.leg(q.layouts[0],2,b))[0];return [c,p];});
    await drag(...wrong,id+'-c-suruklerken');await sleep(350);await page.screenshot({path:resolve(out,tag+'-'+id+'-d-ucus.png')});
    await sleep(3200);assert.equal((await read()).m.wrong,1,id+' yanlış sayılmadı');await shot(id+'-e-yanlis');
    await tap('retry');assert.equal((await read()).m.v,1);await shot(id+'-f-yeni-durum');
    for(let k=0;k<6&&!(await read()).m.solved;k++){
      const step=await page.evaluate(()=>{const s=__GA__.state(),q=ORBIT_MISSIONS.byId(s.m.id);return ORBIT_ROUTE.best(q,s.m.v,{at:s.m.at,fuel:s.m.fuel,done:s.m.done,picked:s.m.picked,cross:s.m.cross}).plan[0];});
      if(k===1){await tap('crate-'+step[0]);await tap('body-'+step[1]);}else await drag(...step);
      await sleep(1400);if(k===0&&!(await read()).m.solved)await shot(id+'-g-ara');
    }
    assert((await read()).m.solved,'çözülmedi '+q.id);await shot(id+'-h-teslim');
    void q;
  }
  console.log(tag,'görevler sürüklemeyle oynandı');
  await context.close();
 }
}finally{await browser.close();server.close();}
console.log('HATA',errors.length,errors.slice(0,5));
console.log('SORUN',problems.length);for(const p of problems)console.log(' -',p);
