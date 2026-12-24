// Dokunarak oynanan tam tur. İki tablet görünümü (3D) ve 2D yedek. Kendi sunucusunu açar.
import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFileSync,existsSync,writeFileSync} from 'node:fs';
import {join,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=join(import.meta.dirname,'../game'),out=join(import.meta.dirname,'shots'),PORT=9133;
const server=createServer((req,res)=>{
 const file=join(root,new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(root+sep)||!existsSync(file)){res.writeHead(404).end();return;}
 res.setHeader('content-type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.glb':'model/gltf-binary','.json':'application/json','.ogg':'audio/ogg','.woff2':'font/woff2'})[extname(file)]||'application/octet-stream');res.end(readFileSync(file));
});
await new Promise((ok,no)=>server.once('error',no).listen(PORT,'127.0.0.1',ok));
const url='http://127.0.0.1:'+PORT+'/index.html',results=[];
let browser;
try{
 for(const [name,width,height] of [['sm-x810-landscape',1400,876],['sm-x810-chrome-ui',1280,560],['fallback',1280,560]]){
  browser=await chromium.launch({args:['--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const fb=name==='fallback',c=await browser.newContext({viewport:{width,height},deviceScaleFactor:fb?1:2,isMobile:true,hasTouch:true,locale:'tr-TR',reducedMotion:fb?'reduce':'no-preference'});
  const page=await c.newPage(),errors=[],drags=[];
  await page.addInitScript(()=>{window.audioCount=0;const f=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.audioCount++;return f.apply(this,a);};});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:'+PORT+'/')&&!/^(blob|data):/.test(r.url()))errors.push(r.url());});
  const t0=Date.now();await page.goto(url+(fb?'?view=2d':''));await page.waitForFunction(()=>window.__GA__&&document.querySelector('#loading').hidden,null,{timeout:60000});const first=Date.now()-t0;
  assert.equal(await page.getAttribute('html','data-view'),fb?'2d':'3d');
  const state=()=>page.evaluate(()=>window.__GA__.snapshot()),metrics=[];
  const tap=id=>page.locator('[data-ga-action="'+id+'"]').tap({timeout:30000});
  const shot=async t=>{if(!fb)await page.screenshot({path:join(out,name+'-'+t+'.png'),scale:'css'});const m=await page.evaluate(()=>window.__VIEW3D__?.stats());if(m?.calls)metrics.push(m);};
  const cdp=await c.newCDPSession(page);
  const drag=async(a,b,n=8)=>{for(let i=0;i<=n;i++)await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:a[0]+(b[0]-a[0])*i/n,y:a[1]+(b[1]-a[1])*i/n,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
  const spot=(x,y,z)=>page.evaluate(([x,y,z])=>{const b=document.querySelector('#ink').getBoundingClientRect(),p=window.__VIEW3D__.project(x,y,z);return [p[0]+b.x,p[1]+b.y];},[x,y,z]);
  const polar=(at,a,d,y=.92)=>spot(at[0]+Math.sin(a*Math.PI/180)*d,y,at[1]+Math.cos(a*Math.PI/180)*d);
  // Çözücünün önerdiği adımı görünür düğmeyle ya da sahnede sürükleyerek uygular.
  const play=async stop=>{
   for(let i=0;i<700;i++){
    const s=await state();if(stop(s))return s;
    const id=await page.evaluate(()=>{const id=GAME_RULES.expected(__GA__.snapshot()),b=document.querySelector('[data-ga-action="'+id+'"]');if(!b||b.disabled||!b.checkVisibility())throw Error('Düğme yok: '+id);b.click();return id;});
    if(['test','check'].includes(id))await page.waitForTimeout(60);
   }throw Error('tur bitmedi');
  };
  let sound=null;
  await shot('01-giris');await tap('wind');
  if(!fb){
   const P=await page.evaluate(()=>GAME_RULES.PIVOT);let s=await state(),q=await page.evaluate(()=>GAME_RULES.task(__GA__.snapshot()));
   // Bilerek yanlış: kristali fenerin yanına sürükle
   await drag(await polar(P,0,5.4),await polar(P,q.src+5,5.4));s=await state();assert.equal(s.trace,q.src+5);drags.push('kristal');
   await tap('test');assert.equal((await state()).err,'E_RETURN');await page.waitForTimeout(1900);await shot('02-yanlis');
   await tap('repair');q=await page.evaluate(()=>GAME_RULES.task(__GA__.snapshot()));
   await drag(await polar(P,0,5.4),await polar(P,2*q.nu-q.src,5.4));assert.equal((await state()).trace,2*q.nu-q.src);await tap('test');assert.equal((await state()).err,null);
   await page.waitForTimeout(1500);await shot('03-isabet');
   await play(s=>s.li===1&&s.step==='reason');q=await page.evaluate(()=>GAME_RULES.task(__GA__.snapshot()));
   await drag(await polar(P,30,3),await polar(P,q.nu,3));assert.equal((await state()).normal,q.nu);drags.push('normal');
   await play(s=>s.step==='gauge');await drag(await polar(P,q.nu,3),await polar(P,q.src,3));assert.equal((await state()).probe,Math.abs(q.src-q.nu));drags.push('pergel');await shot('04-pergel');
   await play(s=>s.step==='explain');await shot('05-kural');
   await play(s=>s.li===2&&s.step==='build');q=await page.evaluate(()=>GAME_RULES.task(__GA__.snapshot()));const nu=q.sol.set[0];
   await drag(await polar(q.sockets[0],0,1.45,.3),await polar(q.sockets[0],nu,3));assert.equal((await state()).set[0],nu);drags.push('ayna');
   // kamera, ses
   const [cx,cy]=await spot(6.2,.1,-1);await drag([cx,cy],[cx-60,cy]);assert.notEqual(await page.evaluate(()=>window.__VIEW3D__.camera().yaw),0);await page.locator('#center').tap();
   await page.locator('#settings').tap();await shot('06-ses-ayari');await page.locator('#mixer-close').tap();
   await page.waitForTimeout(700);const played=await page.evaluate(()=>window.audioCount);assert.ok(played>0);
   await page.locator('#mute').tap();const at=await page.evaluate(()=>window.audioCount);await tap('left');await tap('right');await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>window.audioCount),at);sound={played,extraMuted:0};
   await page.waitForTimeout(400);const before=await state();await page.reload();await page.waitForFunction(()=>window.__GA__&&document.querySelector('#loading').hidden);assert.deepEqual((await state()).set,before.set);
   sound.decoded=await page.evaluate(async()=>{const a=new AudioContext(),v=Object.values((await (await fetch('assets/audio/audio-manifest.json')).json()).sounds).flatMap(s=>s.variants);for(const f of v)await a.decodeAudioData(await (await fetch('assets/audio/'+f.ogg.path)).arrayBuffer());await a.close();return v.length;});
   await page.locator('#mute').tap();
  }
  await c.setOffline(true);
  for(const [li,ti,step,title] of [[2,1,'build','07-sutun'],[3,0,'observe','08-duz-folyo'],[3,1,'observe','09-burusuk-folyo'],[4,0,'trace','10-iddia'],[4,1,'build','11-lal-duzeni'],[5,1,'build','12-iki-ayna'],[5,2,'observe','13-uc-ayna'],[6,1,'lab','14-atolye'],[6,2,'observe','15-cukur-uzak'],[7,0,'lens','16-tahmin'],[7,0,'observe','17-kavsak'],[7,1,'observe','18-dis-hekimi']]){
   await play(s=>s.li===li&&s.ti===ti&&s.step===step);
   if(!fb){
    if(li===2){const q=await page.evaluate(()=>GAME_RULES.task(__GA__.snapshot())),i=q.sol.aim;const [x,y]=await spot(q.sockets[i][0],.05,q.sockets[i][1]);await page.touchscreen.tap(x,y);assert.equal((await state()).sel,i);drags.push('yuva');
     await drag(await spot(q.lamp[0],.9,q.lamp[1]),await spot(q.sockets[i][0],.92,q.sockets[i][1]));assert.equal((await state()).aim,i);drags.push('fener');}
    if(li===6&&step==='lab'){const [x,y]=await spot(0,.5,1);await drag([x,y],[x,y+90]);assert.equal((await state()).far,true);drags.push('Lâl');}
    await page.waitForTimeout(step==='observe'?2600:500);await shot(title);
   }
  }
  // Sınavda bilerek bir hata: sonuç sonda açıklanır, eksik çalışılır, yeni sorularla dönülür.
  await play(s=>s.li===8&&s.step==='draw'&&s.touched&&s.input.length===2);if(!fb)await shot('19-sinav-cizim');
  for(const id of ['key-del','key-del','key-1','key-1','check'])await tap(id);
  await page.waitForFunction(()=>document.querySelector('#paper .slots'));if(!fb)await shot('20-sinav-secim');
  await play(s=>s.step==='report');if(!fb)await shot('21-sonuc');assert.equal(await page.locator('[data-ga-action="review"]').isVisible(),true);
  await tap('review');let s=await state();assert.equal(s.ret.exam,true);assert.equal(s.li,1);await play(s=>!s.ret&&s.li===8);await play(s=>s.done);
  await page.waitForTimeout(fb?100:3200);await shot('22-final');s=await state();
  assert.deepEqual(Object.values(s.mastery),[true,true,false]);assert.ok(s.doneAt>0);
  // Işık bahçesi: canlı ışık, sürükleyerek çözüm, yeni kristal, saraya dönüş. Kayda dokunmaz.
  const kept=JSON.stringify((await state()).mastery);await page.getByRole('button',{name:'Işık bahçesi'}).tap();
  for(let k=1,g=null;k<=3;k++){
   const seed=(await state()).seed;g=await page.evaluate(([seed,g])=>GAME_RULES.garden(seed,g),[seed,g]);
   if(k===2&&!fb)await shot('23-bahce');
   const P=await page.evaluate(()=>GAME_RULES.GARDEN);
   if(fb||k>1){await page.getByRole('button',{name:'Fener '+(g.sol.aim+1)}).tap();
    for(const i of [0,1,2]){if(!await page.getByRole('button',{name:'Ayna '+(i+1)}).isVisible())break;await page.getByRole('button',{name:'Ayna '+(i+1)}).tap();const from=g.set[i],to=g.sol.set[i];
     for(let v=from;v!==to;v+=5*Math.sign(to-from)){const b=page.getByRole('button',{name:to>from?'Sağa':'Sola'});if(!await b.isVisible())break;await b.tap();}}
   }else{
    if(g.sol.aim!==g.aim)await drag(await spot(g.lamp[0],.92,g.lamp[1]),await spot(P[g.sol.aim][0],.92,P[g.sol.aim][1]));
    await drag(await polar(P[g.sol.aim],g.set[g.sol.aim],1.45,.3),await polar(P[g.sol.aim],g.sol.set[g.sol.aim],3));drags.push('bahçe');
   }
   await page.getByRole('button',{name:'Sıradaki kristal'}).waitFor({timeout:8000});if(!fb&&k===3){await page.waitForTimeout(700);await shot('24-bahce-uyandi');}
   // Oyundaki düzeni birebir sürdürmek için son durum sahneden okunur.
   g={...g,...await page.evaluate(()=>window.__GARDEN__())};
   if(k<3)await page.getByRole('button',{name:'Sıradaki kristal'}).tap();
  }
  await page.getByRole('button',{name:'Saraya dön'}).tap();assert.equal(JSON.stringify((await state()).mastery),kept);
  // Gecikmeli ölçüm düğmesi yeni soru düzeniyle sınavı açar
  await page.getByRole('button',{name:'Hatırlama turu'}).tap();s=await state();assert.equal(s.li,8);assert.equal(s.recall,true);
  assert.deepEqual(errors,[]);
  const r={name,width,height,first,errors,drags,sound,maxCalls:Math.max(0,...metrics.map(x=>x.calls)),maxTriangles:Math.max(0,...metrics.map(x=>x.triangles))};
  if(!fb){assert.ok(r.maxCalls<=150);
   // iki parmak yakınlaştırma ve bağlam kaybında 2D'ye geçiş
   await c.setOffline(false);await page.goto(url+'?seed=1');await page.waitForFunction(()=>window.__GA__&&document.querySelector('#loading').hidden);r.second=await page.evaluate(()=>Math.round(performance.now()));
   const fingers=(x,y)=>[{id:1,x,y:170},{id:2,x:y,y:170}];const cd=await c.newCDPSession(page);
   for(const [type,p] of [['touchStart',fingers(220,490)],['touchMove',fingers(200,535)],['touchEnd',[]]])await cd.send('Input.dispatchTouchEvent',{type,touchPoints:p});
   assert.ok(await page.evaluate(()=>window.__VIEW3D__.camera().zoom)>1);
   await page.evaluate(()=>document.querySelector('#scene').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
   await page.waitForFunction(()=>document.documentElement.dataset.view==='2d');await tap('wind');await tap('right');assert.equal((await state()).trace,5);r.contextLoss='2d devam etti';
  }
  results.push(r);console.log(JSON.stringify(r));await browser.close();
 }
 writeFileSync(join(import.meta.dirname,'smoke.json'),JSON.stringify(results,null,2)+'\n');
}finally{await browser?.close();server.closeAllConnections();server.close();}
