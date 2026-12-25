// Dövüş motorunu sahte WebGL ile node'da çalıştırır: çalışma hatası, denge, karanlıkta dalganın geçilememesi. Otomatik oyuncu; öğrenci ölçümü değildir.
const fs=require('fs');const G=require('path').join(__dirname,'../game/');
// Çizime giden parlak ışık tanelerini sayar (malzeme 10, tel üstündeki iki tane rengi): açık yolda sıfır olmalıdır.
let grains=null;const RENK=[[0xff,0xe9,0xa8],[0x9f,0xc4,0xff]].map(c=>c.map(v=>v/255));
function take(d,len){ if(!grains)return;for(let i=0;i<len;i+=16)if((Math.floor(d[i+15])&31)===10&&RENK.some(c=>c.every((v,j)=>Math.abs(d[i+12+j]-v)<.01)))grains.n++; }
let now=0;const raf=[];const num=n=>n;
const gl=new Proxy({},{get:(o,k)=>{ if(k in o)return o[k]; if(typeof k==='string'&&/^[A-Z_0-9]+$/.test(k))return k.length; return (...a)=>{ if(k==='bufferData'&&a[1]&&a[1].BYTES_PER_ELEMENT&&a[4])take(a[1],a[4]); if(k==='getParameter')return 'sim'; if(k==='getExtension')return {UNMASKED_RENDERER_WEBGL:1}; if(k==='getShaderParameter'||k==='getProgramParameter')return a[1]===gl.ACTIVE_UNIFORMS?0:true; if(k==='checkFramebufferStatus')return gl.FRAMEBUFFER_COMPLETE; if(k==='getError')return 0; if(/Info(Log)?$/.test(k))return ''; return {} } },set:(o,k,v)=>{o[k]=v;return true}});
const [W,H]=[1400,876];
global.window=global;global.innerWidth=W;global.innerHeight=H;global.devicePixelRatio=1;global.matchMedia=()=>({matches:false,addEventListener(){}});
global.requestAnimationFrame=f=>raf.push(f);global.addEventListener=()=>{};global.document={hidden:false,addEventListener(){},createElement:()=>canvas};
const ctx2=new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true});
const canvas={clientWidth:W,clientHeight:H,width:0,height:0,getContext:k=>k==='webgl2'?gl:ctx2,addEventListener(){}};
Object.defineProperty(global,'performance',{value:{now:()=>now},configurable:true});
const timers=[];global.setTimeout=(f,ms)=>{timers.push([now+(ms||0),f]);return timers.length};global.clearTimeout=()=>{};
(0,eval)(fs.readFileSync(G+'dunya.js','utf8'));(0,eval)(fs.readFileSync(G+'rules.js','utf8'));
const w=makeDunya(canvas);w.start('hafif');w.sound(false);
const tick=ms=>{for(let e=now+ms;now<e;){now+=33;for(const f of raf.splice(0))f(now);for(const t of timers.filter(t=>t[0]<=now)){timers.splice(timers.indexOf(t),1);t[1]()}}};
/** Yolu açık ve kapalı sahnede tel üstündeki ışık tanelerini sayar. */
function akim(){ const say=(o)=>{w.power(o);tick(3000);grains={n:0};tick(1500);const n=grains.n;grains=null;return n};
  w.stop();return {acik:say({lamp:false,all:false,lit:[],open:[0,1,2,3]}),yalnizFener:say({lamp:true,all:false,lit:[],open:[0,1,2,3]}),kapali:say({lamp:true,all:true,lit:[0,1,2,3],open:[]})}; }
module.exports={w,tick,now:()=>now,W,H};
function play(li,o){ // o: easy, skill ('iyi'|'zayif'|'hic')
  const l=GAME_RULES.LEVELS[li];w.stop();w.easy(o.easy);let ev=[];const t0=now;w.onTear=()=>{ev.push(['kopma',((now-t0)/1000).toFixed(0)]);tick2=1};w.onDim=()=>{end='sönüş'};w.onClear=()=>{end='temiz'};w.onStall=()=>ev.push(['tıkanma',((now-t0)/1000).toFixed(0)]);
  let end='',tick2=0,anka=0,minhp=100;const lit=li?[1,3,2,0].slice(0,li):[];const P=(on)=>w.power({lamp:on,all:on,lit,open:[],freed:3});P(!o.dark);
  w.fight({...l.wave,first:li<2,signs:li,sun:li>=1,sky:li>=2,call:true,tear:!!l.cut,tearPad:l.cut&&typeof l.cut.pad==='number'?l.cut.pad:null,tearStyle:l.cut&&l.cut!==true?l.cut.type||'cutter':null});
  for(let i=0;i<9000&&!end&&now-t0<240000;i++){ tick(o.skill==='iyi'?130:330); if(tick2){tick2=0;P(false);tick(4000);P(true);}
    const v=w.hud(),e=w.lead();minhp=Math.min(minhp,v.hp);if(o.skill==='hic')continue;
    if(v.sign&&v.sign.near&&v.sign.hot&&o.skill==='iyi')w.spin();else if(v.focus>=100&&li>=2){w.tails();anka++}else if(!v.sign&&v.sun<=0&&li)w.sun();else if(!v.sign&&v.spin<=0&&!(o.skill==='iyi'&&v.chief&&li))w.spin();else if(e&&i%3===0){w.down(...e);w.up()} }
  const st=w.stats();console.log(`B${li+1}`,JSON.stringify(o),end||'SÜRE',((now-t0)/1000).toFixed(0)+'s','enaz ışık',minhp.toFixed(0),'karşı',st.parries,'yenen',st.received,'anka',anka,'kalan',w.hud().left,JSON.stringify(ev));w.stop();tick(300);return end||'süre'}
if(process.argv[2]==='test'){ const r={...akim(),rahatBos:play(9,{easy:true,skill:'hic'}),rahatZayif:play(9,{easy:true,skill:'zayif'})};console.log('SONUC '+JSON.stringify(r));process.exit(0)}
if(require.main===module){ if(play(0,{dark:1,skill:'iyi'})!=='süre'){console.log('HATA: karanlıkta dalga geçildi');process.exit(1)} for(const li of GAME_RULES.LEVELS.keys())for(const [easy,skill] of [[false,'iyi'],[false,'zayif'],[false,'hic'],[true,'zayif'],[true,'hic']]){const r=play(li,{easy,skill});if(easy&&skill==='hic'&&r==='temiz'){console.log('HATA: dalga dokunmadan kazanıldı');process.exit(1)}} w.dawn(true);tick(2000);console.log('şafak tamam');process.exit(0)}
