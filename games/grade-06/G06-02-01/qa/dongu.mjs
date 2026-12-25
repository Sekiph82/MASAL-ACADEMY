// Bölümler arası geçişte sızıntı ölçümü: görev → L01 → müze → sonraki, 10 tur.
// `node qa/dongu.mjs <commit>` view3d.js’in o commit’teki halini sunar (düzeltme öncesi: 861775d).
import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFileSync,existsSync} from 'node:fs';
import {execSync} from 'node:child_process';
import {resolve,extname,sep} from 'node:path';
const base=resolve(import.meta.dirname,'..','game'),old=process.argv[2];
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.glb':'model/gltf-binary','.ogg':'audio/ogg','.webp':'image/webp'};
const before=old?execSync('git show '+old+':games/grade-06/G06-02-01/game/view3d.js',{cwd:base}).toString().replace('textures:renderer.info.memory.textures,','textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries,programs:renderer.info.programs?.length,'):null;
const server=createServer((req,res)=>{
 const f=resolve(base,'.'+new URL(req.url,'http://x').pathname);
 if(!f.startsWith(base+sep)||!existsSync(f)||!mime[extname(f)]){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',mime[extname(f)]);res.end(old&&f.endsWith('view3d.js')?before:readFileSync(f));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--expose-gc']});
const errors=[];
try{
 const context=await browser.newContext({viewport:{width:1400,height:876},hasTouch:true,locale:'tr-TR'});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('crash',()=>errors.push('CRASH'));
 const cdp=await context.newCDPSession(page);
 await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1&mute`);
 await page.waitForFunction(()=>document.documentElement.dataset.view==='3d');
 const settle=()=>page.waitForTimeout(350);
 const go=async li=>{await page.evaluate(li=>{const s=__GA__.snapshot();s.far=10;s.unlocked=6;__GA__.restore(s);const R=GAME_RULES,t=__GA__.snapshot();R.jumpTo(t,li);__GA__.restore(t);__GA__.step('listen');},li);await settle();};
 const solve=async()=>{for(let i=0;i<60;i++){const a=await page.evaluate(()=>[...GAME_RULES.goodActions(__GA__.state())][0]);if(!a)return;await page.evaluate(a=>__GA__.step(a),a);await page.waitForTimeout(60);if(a==='next')return;}};
 const museum=await page.evaluate(()=>{for(let li=1;li<7;li++){const t=__GA__.snapshot();t.far=10;t.unlocked=6;if(GAME_RULES.jumpTo(t,li)&&GAME_RULES.task(t).metric==='size')return li;}return 4;});
 async function measure(tag){
   await cdp.send('HeapProfiler.collectGarbage');
   const heap=await cdp.send('Runtime.getHeapUsage');
   const dom=await cdp.send('Memory.getDOMCounters');
   const d=await page.evaluate(()=>({anims:document.getAnimations().length,...__VIEW3D__.scene()}));
   const line={tag,heapMB:+(heap.usedSize/1e6).toFixed(1),nodes:dom.nodes,listeners:dom.jsEventListeners,anims:d.anims,geometries:d.geometries,textures:d.textures,programs:d.programs};
   console.log(JSON.stringify(line));return line;
 }
 for(let round=1;round<=10;round++){
   for(const li of [7,8,9,10]){await go(li);await solve();await settle();}
   await go(0);await go(museum);await solve();await settle();await go(7);
   await measure('tur '+round);
 }
 await context.close();
}finally{await browser.close();server.close();}
console.log('HATA',errors.length,errors);
