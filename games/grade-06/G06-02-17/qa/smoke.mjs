import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync,existsSync } from 'node:fs';
import { join,extname,sep } from 'node:path';
import assert from 'node:assert/strict';
const dir=join(import.meta.dirname,'../game');
const server=createServer((req,res)=>{
 const path=join(dir,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!path.startsWith(dir+sep)||!existsSync(path)){res.writeHead(404).end();return;}
 const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.glb':'model/gltf-binary','.ogg':'audio/ogg'}[extname(path)];
 res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});res.end(readFileSync(path));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/index.html';
const browser=await chromium.launch({args:process.env.SMOKE_GPU?['--use-angle=d3d11','--ignore-gpu-blocklist']:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
for(const [name,width,height,dpr] of [['sm-x810-landscape',1400,876,2],['compact',1280,560,1],['fallback',1280,560,1]].filter(([n])=>!process.env.SIZE||n===process.env.SIZE)){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true,locale:'tr-TR',reducedMotion:name==='compact'?'reduce':'no-preference'});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,550));});
 if(name==='fallback')await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...rest){return k.startsWith('webgl')?null:get.call(this,k,...rest);};});
 // Ses: gerçekten başlatılan kaynak sayılır; ses kapalıyken artmamalı.
 await page.addInitScript(()=>{window.__started=0;const f=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.__started++;return f.apply(this,a);};});
 await page.goto(url+'?seed=1');
 const spot=()=>page.evaluate(()=>{const r=document.querySelector('[data-ga-action="pick"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,document.documentElement.dataset.view||'yükleniyor'];});
 await page.waitForFunction(()=>document.querySelector('[data-ga-action="pick"]')&&document.fonts.status==='loaded');const early=await spot();
 await page.waitForFunction(()=>document.documentElement.dataset.view);
 if(name!=='fallback'){const late=await spot();console.log('ilk düğme',early.join(' '),'→',late.join(' '));assert.ok(Math.hypot(early[0]-late[0],early[1]-late[1])<6,'ilk düğme yüklenince kaydı');}
 const mode=await page.evaluate(()=>({...document.documentElement.dataset}));console.log(name,mode);
 assert.equal(mode.view,name==='fallback'?'2d':'3d');
 const tap=async id=>page.locator('[data-ga-action="'+id+'"]').first().tap({timeout:20000});
 const shot=async(n,ms=2600)=>{if(process.env.NOSHOT)return;await page.waitForTimeout(name==='compact'?250:ms);await page.screenshot({path:join(import.meta.dirname,'shots',name+'-'+n+'.png'),timeout:180000});};
 // Her yasal eylemin görünür, en az 48 px, kırpılmamış ve üstü örtülmemiş düğmesi olmalı.
 const check=async()=>{await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))); // sahne bir kare çizilsin
 assert.equal(await page.evaluate(()=>document.body.dataset.paper==='true'&&document.getElementById('caption').classList.contains('on')),false,'ses yazısı kâğıdın üstünde kaldı');const bad=await page.evaluate(()=>{
  const bs=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth);
  const legal=window.__GA__.legalActions().map(a=>a.id),state=window.__GA__.state();
  const missing=legal.filter(id=>!bs.some(b=>b.dataset.gaAction===id));
  for(const b of bs){
   const r=b.getBoundingClientRect();if(r.width<47.98||r.height<47.98||r.top<0||r.left<0||r.right>innerWidth+.2||r.bottom>innerHeight+.2||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))){const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);missing.push([b.textContent,r.toJSON(),getComputedStyle(b).visibility,e&&(e.id||e.className||e.tagName),document.getElementById('hot').className]);}
  }
  return [state.li+1,state.ti+1,state.step,missing];
 });if(bad[3].length)throw Error(JSON.stringify(bad));};
 const state=()=>page.evaluate(()=>window.__GA__.state());
 const good=()=>page.evaluate(()=>[...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
 if(name==='fallback'){
  assert.equal(await page.evaluate(()=>{const a=window.__GA__;for(const k of window.GAME_RULES.solve(a.snapshot()))if(!a.step(k))throw Error(k);return a.status();}),'won');
  assert.deepEqual(errors,[]);console.log('WebGL kapalı, 2D yedek: won');await ctx.close();continue;}
 await page.locator('#music').tap();await page.waitForFunction(()=>window.__started>=2,null,{timeout:20000});await page.locator('[data-ga-action=listen]').tap();
 await page.locator('#music').tap();const heard=await page.evaluate(()=>window.__started);console.log('çalan ses kaynağı',heard);
 await page.locator('#mute').tap();assert.equal(await page.locator('#mute').getAttribute('aria-pressed'),'true');
 // Bilerek yapılan yanlışlar: ilk iddia, okuma, bölme sırası, kanıt kartı, kum, gövde. Kalan bütün adımlar gerçek dokunuş.
 const wrong={'SF-01/claim':['flag-sink','why-mass'],'SF-01/read':['key-9','check'],'SF-01/density':['top-v','key-2','check'],'SF-01/verdict':['card-mass'],'SF-03/tune':['add-10','dunk'],'SF-06/shape':['launch']};
 const names={'SF-01/pick':'01-acilis','SF-01/claim':'02-iddia','SF-01/balance':'03-terazi-dengesi','SF-01/read':'04-silindir-okuma','SF-01/observe':'05-curuyen-iddia','SF-01B/density':'06-ayni-madde','SF-02/read':'07-ilk-son-fark','SF-03/tune':'08-kapsul','SF-05/freeze':'09-bardak','SF-05/claim':'10-buz','SF-05/winter':'11-gol','SF-06/shape':'17-taka','SF-06/observe':'18-taka-yuzer'};
 const extra={sheet:'13-transfer',exam:'14-sinav'},done=new Set();let taps=0,last='';
 for(let guard=0;guard<1600;guard++){
  const s=await state();if(s.done)break;
  const q=await page.evaluate(()=>{const q=window.GAME_RULES.task(window.__GA__.state());return{id:q.id,kind:q.kind};}),at=s.port?'port'+(s.li+1):q.id+'/'+s.step;
  if(at!==last){last=at;await check();
   if(names[at])await shot(names[at],at.endsWith('winter')||at.endsWith('observe')||at.endsWith('read')?4200:2600);
   else if(extra[q.kind]&&!s.port&&s.step==='density'&&!done.has(q.kind)){done.add(q.kind);await shot(extra[q.kind]);}
   else if(s.port)await shot('port-'+(s.li+1),4200);
   if(at==='SF-05/winter'){await tap('whatif');await check();await shot('12-ters-gol',3000);await tap('thaw');}
  }
  if(wrong[at]&&!done.has(at)){done.add(at);for(const k of wrong[at]){await tap(k);taps++;}
   await check();const e=await state();console.log(at,'→',e.err||JSON.stringify(e.claim));if(at==='SF-01/read')await shot('04b-okuma-hatasi',900);if(at==='SF-06/shape')await shot('17b-kil-batti',3500);if(at==='SF-03/tune')await shot('08b-kapsul-yukseldi',3500);continue;}
  await tap(q.kind==='meb'&&!s.port&&s.step==='meb'?'skip':await good());taps++;
 }
 assert.equal(await page.evaluate(()=>window.__started),heard,'ses kapalıyken kaynak başladı');
 const end=await state();assert.equal(end.done,true);await check();await shot('19-fener',name==='compact'?300:12000);
 assert.deepEqual(Object.keys(end.mastery).length,3);
 console.log(name,'dokunuş',taps,'ustalık',Object.keys(end.mastery).join(' '),JSON.stringify(await page.evaluate(()=>window.__SINK__.stats())));
 assert.deepEqual(errors,[]);await ctx.close();
}
}finally{await browser.close();server.close();}
