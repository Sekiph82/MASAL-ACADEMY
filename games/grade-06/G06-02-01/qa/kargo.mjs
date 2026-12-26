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
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
  const frames=()=>page.evaluate(()=>new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(k))));
  const read=()=>page.evaluate(()=>__GA__.state());
  async function shot(name){
   await page.waitForTimeout(900);
   await page.screenshot({path:resolve(out,tag+'-'+name+'.png'),timeout:150000});
   const d=await page.evaluate(`(${domProbe})()`);
   for(const k of ['small','out','occluded','clipped','overlaps','labels'])if(d[k].length)problems.push(tag+' '+name+' '+k+': '+d[k].join(' | '));
   // Sahnedeki adlar birbirinin üstüne binmemeli.
   const hits=await page.evaluate(()=>{const e=[...document.querySelectorAll('#hot .spot b,#hot .cargo,#hot .crate-mark,#board text.cap,#hot .orbit-sun,#hot .plate,#hot button.zone,#helm button,.claim,.ask,#rack .tool')].filter(x=>x.checkVisibility()).map(x=>[x.textContent,x.getBoundingClientRect()]);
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
   const cdp=await context.newCDPSession(page);
  const centre=async sel=>{const b=await page.locator(sel).boundingBox();assert(b,'yok '+sel);return {x:b.x+b.width/2,y:b.y+b.height/2,w:b.width,h:b.height};};
  const planet=i=>page.evaluate(i=>{const s=__GA__.state();const el=[...document.querySelectorAll('#hot .spot')].find(e=>e.textContent===ORBIT_DATA.planets[i].name);const b=el.querySelector('i').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};},i);
  // Gemiyi parmakla sürükle ve bırak.
  async function drag(i,mid){
    const a=await centre('#hot .ship-grip'),b=await planet(i);
    const pt=(x,y)=>[{x,y,id:1}];
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pt(a.x,a.y)});
    for(let k=1;k<=10;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pt(a.x+(b.x-a.x)*k/10,a.y+(b.y-a.y)*k/10)});
    if(mid)await shot(mid);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await frames();await page.waitForTimeout(150);
  }
  await page.goto(url+'?seed=1&mute&level=G06-02-01-L12');
  await page.waitForFunction(()=>document.documentElement.dataset.view);
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.view),'3d');
  await page.waitForTimeout(700);
  const task=()=>page.evaluate(()=>ORBIT_MISSIONS.byId(__GA__.state().m.id));
  let done=0,tasks=0;
  while(done<6){
    const s=await read();if(!s.m||s.li!==11||s.done)break;
    const q=await task(),tag2='g'+done;await shot(tag2+'-1-acilis');tasks++;
    if(done===0){
      // Boş yere bırakmak hiçbir şey yapmaz.
      const a=await centre('#hot .ship-grip');
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x,y:a.y,id:1}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a.x+40,y:a.y-260,id:1}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await frames();
      assert.equal((await read()).m.drops.length,0,'boşluk sandık indirdi');
      // Yanlış teslimat: istenmeyen gezegenler.
      const wrong=[7,6,5,4,3,2,1,0].filter(i=>!q.answer.includes(i)).slice(0,q.answer.length);
      for(const [k,i] of wrong.entries()){await drag(i,k?null:tag2+'-1b-suruklerken');if(k===0&&wrong.length>1){await shot(tag2+'-1c-bir-sandik');await tap('undo');assert.equal((await read()).m.drops.length,0);await drag(i);}}
      assert.equal((await read()).m.wrong,1,'yanlış sayılmadı');await shot(tag2+'-2-yanlis');
      // Doğru gezegenler yanlış sırada.
      if(q.ordered){for(const i of q.answer.slice().reverse())await drag(i);assert.equal((await read()).m.wrong,2);await shot(tag2+'-2b-sira');}
    }
    // Sonraki görevlerde biri dokunarak, gerisi sürükleyerek.
    for(const [k,i] of q.answer.entries()){if(done===1&&k===0){const p=await planet(i);await page.touchscreen.tap(p.x,p.y);await frames();}else await drag(i);}
    assert((await read()).m.solved,'çözülmedi '+q.id);await shot(tag2+'-3-teslim');
    await tap('next');await page.waitForTimeout(300);done++;
  }
  console.log(tag,'Kargo seferi görev',tasks,'sonraki bölüm sırası',(await read()).li);
  // On iki görevin her biri: açılış, gerçek sürüklemeyle teslim. Her birinde önce yanlış cevap da denenir.
  for(let n=1;n<=12;n++){
    const id='UK-'+(1200+n);
    await page.goto(url+'?seed=1&mute&level=G06-02-01-L12');await page.waitForFunction(()=>document.documentElement.dataset.view);await page.waitForTimeout(500);
    await page.evaluate(id=>{const s=__GA__.snapshot();Object.assign(s,{queue:[id],ti:0,m:ORBIT_MISSIONS.start(id,0),step:'mission'});__GA__.restore(s);},id);await frames();
    const q=await task();await shot(id+'-a');
    const bad=q.ordered?q.answer.slice().reverse():[7,6,5,4,3,2,1,0].filter(i=>!q.answer.includes(i)).slice(0,q.answer.length);
    for(const i of bad)await drag(i);
    assert.equal((await read()).m.wrong,1,id+' yanlış sayılmadı');await shot(id+'-b-yanlis');
    for(const i of q.answer)await drag(i);
    assert((await read()).m.solved,id+' çözülmedi');await shot(id+'-c-teslim');
  }
  console.log(tag,'12 görev sürüklemeyle oynandı');
  await context.close();
 }
}finally{await browser.close();server.close();}
console.log('HATA',errors.length,errors.slice(0,5));
console.log('SORUN',problems.length);for(const p of problems)console.log(' -',p);
