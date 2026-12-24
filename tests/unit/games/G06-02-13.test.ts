import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gamesDir,root,loadRules} from '../helpers/game-rules';

const id='G06-02-13',dir=join(gamesDir,id),R=loadRules(id);
const read=(file:string)=>readFileSync(join(dir,file),'utf8');
const manifest=JSON.parse(read('masal.json')),tr=JSON.parse(read('game/i18n/tr.json'));
const tasks=JSON.parse(readFileSync(join(root,'content/v9/science/mirror-palace/tasks.json'),'utf8')).tasks;
const O:any=(()=>{const w:any={};new Function('window',read('game/optics.js'))(w);return w.PALACE_OPTICS;})();
const legal=(s:any)=>R.actions(s).map((a:any)=>a.id);
const go=(s:any,...ids:string[])=>{for(const id of ids){if(!legal(s).includes(id))throw Error([s.li,s.ti,s.step,id].join(' / '));R.apply(s,{id});}};
const until=(s:any,fn:(s:any)=>boolean)=>{for(let n=0;n<900&&!fn(s)&&!s.done;n++)go(s,R.expected(s));expect(fn(s)).toBe(true);};
const at=(li:number,seed=1)=>{const s=R.init(seed);s.unlocked=R.LEVELS.length-1;R.jumpTo(s,li);return s;};
const routes=tasks.flatMap((t:any,li:number)=>t.items.flatMap((it:any,ti:number)=>['route','fix'].includes(it.kind||t.kind)?Array.from({length:it.pool.length*2},(_,v)=>R.item({},li,ti,v)):[]));
const shine=(q:any,set:any,aim=q.sol.aim,pillars=q.pillars)=>O.trace({lamp:q.lamp,aim:O.bearing(q.lamp,q.sockets[aim]),pillars,gem:q.gem,mirrors:Object.keys(set).map(i=>({i:+i,at:q.sockets[i as any],nu:set[i]}))});
const lawful=(h:any)=>{
 expect(h.facing).toBeLessThan(0); // ışın camın ön yüzüne gelir: gelen · normal < 0
 expect(h.outgoing).toBeCloseTo(h.incoming,5);
 expect(Math.abs(O.wrap(h.from-h.nu))).toBeCloseTo(h.incoming,5);
 expect(O.wrap(h.to-h.nu)).toBeCloseTo(-O.wrap(h.from-h.nu),6);
 expect(h.incoming).toBeLessThan(90);
};

describe(id,()=>{
 it('içerik, manifest ve üç kazanım birbirine bağlı',()=>{
  const w:any={};new Function('window',read('game/content-v9.js'))(w);expect(w.PALACE_TASKS).toEqual(tasks);
  expect(manifest.errorToLevel).toEqual(R.ERROR_TO_LEVEL);
  expect(new Set(tasks.at(-1).items.map((i:any)=>i.outcome||tasks.at(-1).outcome))).toEqual(new Set(['G6-FEN-17','G6-FEN-18','G6-FEN-19']));
  for(const [i,q] of tasks.entries())expect(manifest.levels[i].outcomeIds).toContain(q.outcome);
  for(const code of Object.keys(R.ERROR_TO_LEVEL))expect(tr[code],code).toBeTruthy();
 });
 it('yansıma kanunu: açılar normalden ölçülür, ışın yalnız ön yüzden yansır',()=>{
  for(let nu=-80;nu<=80;nu+=5)for(let src=nu-85;src<=nu+85;src+=5){
   const lamp=O.go([0,0],src,3),r=O.trace({lamp,aim:O.bearing(lamp,[0,0]),mirrors:[{i:0,at:[0,0],nu}]});
   expect(r.hits).toHaveLength(1);lawful(r.hits[0]);
   expect(O.wrap(r.hits[0].to-O.reflect(src,nu))).toBeCloseTo(0,6);
  }
  const lamp=O.go([0,0],180,3),back=O.trace({lamp,aim:0,mirrors:[{i:0,at:[0,0],nu:0}]});
  expect(back.end).toBe('back');expect(back.hits).toHaveLength(0);
 });
 it('her bulmaca çözülür; fener ve kristal camın önünde, cam kameraya dönük',()=>{
  expect(routes.length).toBeGreaterThanOrEqual(30);
  for(const q of routes){
   const r=shine(q,q.sol.set);expect(r.end,q.id).toBe('gem');expect(r.hits.length,q.id).toBe(q.budget);
   for(const h of r.hits){lawful(h);expect(Math.cos(h.nu*Math.PI/180),q.id).toBeGreaterThan(0);}
   for(const v of Object.values(q.sol.set) as number[])expect(Math.abs(v%5)).toBe(0);
   expect(q.budget===1||q.pillars.length>0||q.kind==='fix').toBe(true);
   if(q.kind==='fix')expect(shine(q,q.start).end,q.id).not.toBe('gem');
  }
  const caught=tasks.flatMap((t:any)=>t.items.filter((i:any)=>(i.kind||t.kind)==='catch').flatMap((i:any)=>i.pool));
  for(const [src,nu] of caught){expect(Math.abs(nu)).toBeLessThan(45);expect(Math.abs(O.reflect(src,nu))).toBeLessThanOrEqual(80);expect(O.reflect(src,nu)).not.toBe(src);}
 });
 it('iki aynalı bulmacalarda tek sekmelik kestirme yok',()=>{
  for(const q of routes.filter((q:any)=>q.budget===2&&q.kind==='route'))for(const a in q.sockets)for(let nu=-80;nu<=80;nu+=5)expect(shine(q,{[a]:nu},+a).end,q.id).not.toBe('gem');
 });
 it('buruşuk folyoda her parça kanuna uyar ama ışınlar düzensiz dağılır; düz folyoda paralel kalır',()=>{
  const out=(k:number)=>R.foilNormals(k).map((nu:number)=>{const lamp=O.go([0,0],R.FOIL_LAMP,3),r=O.trace({lamp,aim:O.bearing(lamp,[0,0]),mirrors:[{i:0,at:[0,0],nu}]});lawful(r.hits[0]);return r.hits[0].to;});
  expect(new Set(out(0).map((x:number)=>x.toFixed(6))).size).toBe(1);
  for(const k of [0,1,2])for(const to of out(k))expect(Math.abs(to),'ışın folyonun arkasına geçmez').toBeLessThanOrEqual(80);
  const wild=out(2);expect(new Set(wild).size).toBe(wild.length);expect(Math.max(...wild)-Math.min(...wild)).toBeGreaterThan(80);
  const steps=wild.slice(1).map((v:number,i:number)=>v-wild[i]);expect(steps.some((d:number)=>d>0)&&steps.some((d:number)=>d<0)).toBe(true);
 });
 it('çizilen ışın, yay ve etiket aynı hesaptan gelir',()=>{
  for(const li of [0,1,2,4,5]){
   const s=at(li);until(s,x=>x.li!==li||x.step==='observe');
   const f=R.figure(s);expect(f.beam.length).toBeGreaterThan(2);
   for(let i=0;i<f.arcs.length;i+=2){
    const [a,b]=[f.arcs[i],f.arcs[i+1]],p=f.beam.findIndex((x:any)=>x===a.at||Math.hypot(x[0]-a.at[0],x[1]-a.at[1])<1e-9);
    expect(a.text).toBe(b.text);expect(parseInt(a.text)).toBeCloseTo(Math.abs(O.wrap(a.to-a.from)),0);
    expect(O.wrap(O.bearing(f.beam[p],f.beam[p-1])-a.to)).toBeCloseTo(0,5);
    expect(O.wrap(O.bearing(f.beam[p],f.beam[p+1])-b.to)).toBeCloseTo(0,5);
   }
  }
 });
 it('cevap ışık yanmadan görünmez',()=>{
  for(const li of [0,1,2,4,5]){const s=at(li),f=R.figure(s);expect(f.beam).toBeNull();expect(f.lit).toBe(false);expect(f.lines.some((l:any)=>l.c==='normal')).toBe(li===0);}
  const s=at(1);expect(s.trace).not.toBe(O.reflect(R.task(s).src,R.task(s).nu));expect(s.normal).not.toBe(R.task(s).nu);
  for(let li=2;li<6;li+=3)for(let seed=1;seed<5;seed++){const s=at(li,seed);if(R.task(s).kind==='route')expect(R.result(s).end).not.toBe('gem');}
  // doğru seçenek hep aynı sırada durmaz
  const spots:number[]=[];for(let seed=1;seed<=6;seed++){const x=at(8,seed);until(x,v=>v.step==='quiz');R.slots(x).forEach((r:any,i:number)=>spots.push(R.order(x,i).indexOf(r.good)));}
  expect(new Set(spots).size).toBe(3);
 });
 it('tur belirlenimcidir; üç ustalık yalnız temiz ve farklı görevlerle gelir',()=>{
  for(let seed=1;seed<=6;seed++){
   const s=R.init(seed),route=R.solve(s);expect(route).toEqual(R.solve(R.init(seed)));
   const events:any[]=[];for(const a of route){go(s,a);events.push(...s.events);}
   expect(s.done).toBe(true);expect(s.history.every((x:any)=>!x.err)).toBe(true);
   expect(Object.entries(s.mastery)).toEqual([5,7,8].map(i=>[R.LEVELS[i].id,true]));
   expect(events.filter(e=>e.type==='level_completed')).toHaveLength(9);
   expect(s.board.every((x:any)=>x.incoming===x.outgoing)).toBe(true);expect(Object.keys(s.lab)).toHaveLength(3);
  }
 });
 it('defter öğrencinin ölçümüdür, yanlış ölçüm yazılmaz',()=>{
  const s=at(1);until(s,x=>x.step==='gauge');go(s,'right','close');expect(s.step).toBe('gauge');expect(s.board).toEqual([]);
  expect(s.events[0].payload).toMatchObject({stepId:'measure',correct:false,errorCode:'E_ANGLE'});
  until(s,x=>x.measured);expect(s.step,'ölçüm cevaptan önce').toBe('trace');expect(s.board).toEqual([]);
  until(s,x=>x.step==='observe');expect(s.err).toBeNull();expect(s.board).toHaveLength(1);expect(legal(s)).toContain('next');
 });
 it('yanılgılar ayrı ayrı tanınır',()=>{
  const check=(li:number,ti:number,setup:(s:any,q:any)=>void,code:string,submit='test')=>{
   const s=at(li);until(s,x=>x.ti===ti);const q=R.task(s);s.touched=true;setup(s,q);go(s,submit);
   const got=s.step==='report'||li===8?s.results.at(-1).err:s.err;expect(got,code).toBe(code);expect(manifest.levels[li].errorCodes,code+' '+li).toContain(code);
  };
  check(1,0,(s,q)=>Object.assign(s,{step:'trace',normal:q.nu,trace:q.src}),'E_RETURN');
  check(1,0,(s,q)=>Object.assign(s,{step:'trace',normal:q.nu+90,trace:O.reflect(q.src,q.nu)}),'E_SURFACE');
  check(1,0,(s,q)=>Object.assign(s,{step:'trace',normal:q.nu+30,trace:O.reflect(q.src,q.nu)}),'E_NORMAL');
  check(1,0,(s,q)=>Object.assign(s,{step:'trace',normal:q.nu,trace:0}),'E_PATH');
  check(2,1,(s,q)=>{s.set={[q.sol.aim]:q.sol.set[q.sol.aim]+15};s.aim=q.sol.aim;},'E_TARGET');
  check(2,1,(s,q)=>{s.set={[q.sol.aim]:0};s.aim=1-q.sol.aim;},'E_EMPTY');
  check(3,1,s=>Object.assign(s,{step:'foil',rough:2,pick:{0:1,1:2}}),'E_NO_REFLECTION');
  check(3,1,s=>Object.assign(s,{step:'foil',rough:2,pick:{0:0,1:1}}),'E_IMAGE');
  check(3,1,s=>Object.assign(s,{step:'foil',rough:0,pick:{0:0,1:0}}),'E_SCATTER');
  check(7,0,s=>Object.assign(s,{step:'lens',bend:-1,pick:{0:0,1:1,2:0}}),'E_BEND');
  check(7,0,s=>Object.assign(s,{step:'lens',bend:1,pick:{0:2,1:0,2:2}}),'E_SIZE');
  check(7,0,s=>Object.assign(s,{step:'lens',bend:1,pick:{0:0,1:1,2:2}}),'E_FLIP');
  check(7,0,s=>Object.assign(s,{step:'lens',bend:1,pick:{0:0,1:0,2:0}}),'E_VIEW');
  check(8,0,(s,q)=>Object.assign(s,{trace:q.angle,input:String(90-q.angle)}),'E_SURFACE','check');
  check(8,0,(s,q)=>Object.assign(s,{trace:-q.angle,input:String(q.angle)}),'E_RETURN','check');
  check(8,0,(s,q)=>Object.assign(s,{trace:q.angle,input:'11'}),'E_ANGLE','check');
  const blocked=routes.find((q:any)=>shine(q,{},0).end==='pillar'||shine(q,{},q.sockets.length-1).end==='pillar');expect(blocked).toBeTruthy();
 });
 it('ayna türleri nitel ve uzaklığa bağlı',()=>{
  expect([R.image(0,false),R.image(0,true)].map((m:any)=>[m.size,m.flip,m.scale])).toEqual([[1,0,1],[1,0,1]]);
  for(const far of [false,true])expect(R.image(1,far)).toMatchObject({size:0,flip:0,view:2});
  expect(R.image(-1,false)).toMatchObject({size:2,flip:0});expect(R.image(-1,true)).toMatchObject({size:0,flip:1});
  const s=at(6);expect(legal(s)).not.toContain('test');until(s,x=>x.step==='observe');expect(s.seen).toEqual([true,true]);
 });
 it('Lâl’in düzeninde yalnız bir ayna çevrilebilir',()=>{
  const s=at(4);until(s,x=>x.ti===1&&x.step==='build');const q=R.task(s),other=1-q.bad;
  go(s,'pick-'+other,'left','pick-'+q.bad);expect(legal(s)).not.toContain('left');expect(legal(s)).not.toContain('right');
  go(s,'back');expect(s.set).toEqual(q.start);until(s,x=>x.step==='observe');expect(s.err).toBeNull();
 });
 it('hata, öğretildiği salona götürür ve yeni düzenle geri getirir',()=>{
  const s=at(7),old=R.task(s).id;until(s,x=>x.step==='lens'&&R.slots(x).every((r:any,i:number)=>x.pick[i]===r.good));
  go(s,'c0-2','test');expect(s.err).toBe('E_SIZE');go(s,'review');
  expect(R.phase(s)).toBe(R.ERROR_TO_LEVEL.E_SIZE);expect(s.events.some((e:any)=>e.type==='level_started')).toBe(true);
  until(s,x=>!x.ret);expect(s.li).toBe(7);expect(R.task(s).id).not.toBe(old);
  until(s,x=>x.li!==7);expect(s.mastery[R.LEVELS[7].id]).toBe(false);
 });
 it('sınav sonucu sonda açıklar, eksiği çalıştırır ve başka sorularla yeniden ölçer',()=>{
  const s=at(8),first=[R.task(s).id];until(s,x=>legal(x).includes('check'));s.input='11';go(s,'check');
  expect(s.ti).toBe(1);expect(s.step).toBe('quiz');until(s,x=>x.step==='report');first.push(...s.results.map((r:any)=>r.id));
  expect(legal(s)).toContain('review');expect(legal(s)).not.toContain('next');
  go(s,'review');until(s,x=>!x.ret);expect(s.li).toBe(8);until(s,x=>x.step==='report');
  for(const r of s.results)expect(first).not.toContain(r.id);
  go(s,'next');expect(s.done).toBe(true);expect(s.mastery[R.LEVELS[8].id]).toBe(false);
 });
 it('hatırlama sonucu yalnız hatırlama turunda yazılır',()=>{
  const s=at(8);until(s,x=>x.done);expect(s.recalled).toBeUndefined();
  s.done=false;R.jumpTo(s,8);s.recall=true;until(s,x=>x.done);expect(s.recalled).toBe(4);
 });
 it('folyo ışınları Lâl’in içinden geçmez, gelen demet fenerden folyoya engelsiz ulaşır',()=>{
  const gap=(p:number[],a:number[],b:number[])=>{const d=[b[0]-a[0],b[1]-a[1]],t=Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/(d[0]**2+d[1]**2)));return Math.hypot(p[0]-a[0]-t*d[0],p[1]-a[1]-t*d[1]);};
  for(const rough of [0,1,2]){
   const s=at(3);s.rough=rough;
   for(const b of R.figure(s).foil){expect(gap(R.VIEWER,b.from,b.at)).toBeGreaterThan(.6);expect(gap(R.VIEWER,b.at,b.to)).toBeGreaterThan(.44);
    expect(O.wrap(O.bearing(b.at,b.from)-b.nu)).toBeCloseTo(-O.wrap(O.bearing(b.at,b.to)-b.nu),5);}
  }
 });
 it('ışık bahçesi hep çözülür, eksik sekmeyle uyanmaz ve çizim ile sayılar aynı hesaptandır',()=>{
  for(let seed=1;seed<=12;seed++){let g:any=null;
   for(let n=1;n<=6;n++){
    g=R.garden(seed,g);const start=g.set.slice();expect(R.gardenLit(g)).toBe(false);
    expect(g.need).toBe(n===1?1:n%4===0?3:2);
    const won={...g,...g.sol},t=R.gardenTrace(won);expect(t.end).toBe('gem');expect(t.hits.length).toBe(g.need);t.hits.forEach(lawful);expect(R.gardenLit(won)).toBe(true);expect(R.gardenLit({...won,need:g.need+1})).toBe(false);
    const f=R.gardenFigure(won);t.hits.forEach((h:any,i:number)=>{const [a,b]=[f.arcs[2*i],f.arcs[2*i+1]];
     expect(a.text).toBe(b.text);expect(O.wrap(O.bearing(h.at,t.points[i])-a.to)).toBeCloseTo(0,4);expect(O.wrap(O.bearing(h.at,t.points[i+2])-b.to)).toBeCloseTo(0,4);});
    expect(g.set).toEqual(start);g=won;
   }}
 });
 it('ipucu ve rastgele dokunuş ustalık vermez',()=>{
  for(const li of [5,7]){const h=at(li);go(h,'hint');until(h,x=>x.li!==li);expect(h.mastery[R.LEVELS[li].id]).toBe(false);}
  expect(legal(at(8))).not.toContain('hint');
  let n=13;
  for(let trial=0;trial<60;trial++){const s=at([5,7,8][trial%3],trial+1);
   for(let k=0;k<400&&!s.done;k++){const a=R.actions(s).filter((x:any)=>!x.idle&&x.id!=='hint');n=(Math.imul(n,1664525)+1013904223)>>>0;R.apply(s,a[Math.floor(n/2**32*a.length)]);}
   expect(Object.values(s.mastery).some(Boolean)).toBe(false);}
 });
 it('yerel varlıklar özetli ve bütçede',()=>{
  const assets=JSON.parse(read('game/assets/manifest.json')).assets;let models=0,audio=0;
  for(const a of assets){
   const bytes=readFileSync(join(dir,'game/assets',a.path));expect(createHash('sha256').update(bytes).digest('hex')).toBe(a.source.sha256);
   if(a.kind==='model'){expect(bytes.toString('ascii',0,4)).toBe('glTF');expect(a.source.license).toBe('CC0-1.0');models+=bytes.length;}
   if(a.kind==='audio')audio+=bytes.length;
  }
  expect(models).toBeGreaterThan(150000);expect(models).toBeLessThan(3000000);expect(audio).toBeLessThan(1500000);
 });
});
