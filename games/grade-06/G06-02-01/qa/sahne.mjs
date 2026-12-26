// Kargo seferi sahneleri: her sahne türünden bir kare, iki ekran boyu. Plan dokunuşla değil doğrudan yazılır; uçuş gerçek düğmeyle başlar.
import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {domProbe} from '../../../../scripts/precheck/inpage.mjs';
const base=resolve(import.meta.dirname,'..','game'),out=resolve(import.meta.dirname,'shots','sahne');mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.glb':'model/gltf-binary','.ogg':'audio/ogg','.webp':'image/webp'};
const server=createServer((req,res)=>{
 const f=resolve(base,'.'+new URL(req.url,'http://x').pathname);
 if(!f.startsWith(base+sep)||!existsSync(f)||!mime[extname(f)]){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',mime[extname(f)]);res.end(readFileSync(f));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url=`http://127.0.0.1:${server.address().port}/index.html`;
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const errors=[],problems=[];
// Parça parça koşmak için PART=k/n (ör. 2/6): sahne türlerinin k. dilimi; uyarı ve harita yalnız 1. parçada.
const [part,parts]=(process.env.PART||'1/1').split('/').map(Number);
try{
 for(const [w,h,tag] of [[1400,876,'genis'],[1280,560,'kisa']].filter(x=>!process.env.BOY||x[2]===process.env.BOY)){
  const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'tr-TR'});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>m.type()==='error'&&errors.push(m.text()));
  const frames=()=>page.evaluate(()=>new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(k))));
  const sleep=ms=>page.waitForTimeout(ms),snap=n=>page.screenshot({path:resolve(out,tag+'-'+n+'.png'),timeout:150000});
  const open=async()=>{await page.goto(url+'?seed=1&mute&level=G06-02-01-L12');await page.waitForFunction(()=>document.documentElement.dataset.view);await sleep(300);};
  await open();
  const cases=await page.evaluate(()=>{const R=ORBIT_ROUTE,out={};
    for(const q of ORBIT_DATA.missions.filter(q=>q.kind==='route'))q.variants.forEach((V,v)=>{
      const walk=legs=>{
        if(R.complete(V,legs)){R.fly(q,v,legs).events.forEach((e,i)=>{const s=R.scene(q,v,e);
            const key=s.fate+'-'+s.place+(s.place==='ring'?'-'+s.where:'')+(s.where===6&&s.place!=='ring'?'-uranus':'');out[key]??={id:q.id,v,legs,i};});return;}
        V.crates.forEach((c,k)=>{if(R.count(legs,k)===R.need(c))return;for(let p=0;p<8;p++){if(p===2||p===(legs.length?legs.at(-1).p:2))continue;walk([...legs,{c:k,p}]);}});
      };walk([]);});
    return out;});
  console.log(tag,Object.keys(cases).length,'sahne türü',Object.keys(cases).sort().join(' '));
  let warned=false;
  for(const [key,c] of Object.entries(cases).filter((_,i)=>i%parts===part-1)){
    await open();
    await page.evaluate(c=>{const s=__GA__.snapshot(),m=ORBIT_MISSIONS.start(c.id,0);m.v=c.v;m.legs=c.legs;Object.assign(s,{queue:[c.id],ti:0,m,step:'mission'});__GA__.restore(s);window.__SCENE_HOLD__=true;},c);await frames();
    await page.locator('[data-ga-action="depart"]').click();await frames();
    if((await page.evaluate(()=>__GA__.state().m.msg?.k))==='c-short'){if(!warned){warned=true;await snap('uyari');}await page.locator('[data-ga-action="depart"]').click();}
    for(let n=0;;n++){
      await page.waitForSelector('#hot .stage',{timeout:30000});
      if(n===c.i)break;
      await page.evaluate(()=>document.querySelector('#hot .stage .skip').click());await frames();
    }
    await sleep(400);
    const info=await page.evaluate(()=>{const st=document.querySelector('#hot .stage');st.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=2600;});
      return {cls:st.className,title:st.querySelector('strong').textContent,text:st.querySelector('p').textContent,broken:[...st.querySelectorAll('img')].filter(i=>!i.naturalWidth).length};});
    if(info.broken||/\{|^,|undefined/.test(info.title+info.text))problems.push(tag+' '+key+' '+JSON.stringify(info));
    if(!info.cls.includes('fate-'+key.split('-')[0]))problems.push(tag+' '+key+' sınıf '+info.cls);
    console.log(tag,key,'|',info.title,'|',info.text);
    await snap(key);
  }
  // Harita penceresi yarım planı haber verir.
  if(part===1){await open();await page.evaluate(()=>{__GA__.step('crate-0');__GA__.step('body-0');});await frames();
  await page.locator('#levels').click();
  await page.locator('.plan-lost').waitFor({state:'visible',timeout:30000}).catch(async()=>{problems.push(tag+' plan uyarısı yok '+await page.evaluate(()=>JSON.stringify({m:__GA__.state().m,harita:document.querySelector('#levels').getAttribute('aria-expanded'),p:!!document.querySelector('.plan-lost')})));});await snap('harita-uyari');}
  await context.close();
 }
}finally{await browser.close();server.close();}
console.log('HATA',errors.length,errors.slice(0,5));
console.log('SORUN',problems.length);for(const p of problems)console.log(' -',p);
