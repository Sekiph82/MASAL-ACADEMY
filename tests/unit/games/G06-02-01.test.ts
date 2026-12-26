import {it,expect,describe} from 'vitest';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gamesDir,root,loadRules} from '../helpers/game-rules';
import {validateManifest} from '../../../packages/game-sdk/src/manifest';

const gid='G06-02-01',base=join(gamesDir,gid),R=loadRules(gid);
const json=(file:string)=>JSON.parse(readFileSync(join(base,file),'utf8'));
const data=json('../../../content/v9/science/solar-captain/tasks.json');
const manifest=json('masal.json');
const lev=(i:number)=>R.LEVELS[i].id;
function start(li=0,seed=1){
 const s=R.init(seed);
 if(li){s.unlocked=li;expect(R.jumpTo(s,li)).toBe(true);}
 return s;
}
function move(s:any,id:string){
 const a=R.actions(s).find((v:any)=>v.id===id);
 if(!a)throw Error(id+' / '+R.task(s).id+' / '+s.step);
 R.apply(s,a);
}
function until(s:any,p:(s:any)=>boolean){
 for(let i=0;i<500&&!p(s);i++)move(s,[...R.goodActions(s)][0]);
 expect(p(s)).toBe(true);
}
function ready(s:any){
 until(s,u=>R.goodActions(u).has('launch'));
}
describe('Uzay Kaptanı',()=>{
 it('uses the verified TYMM IDs and exact source tasks',()=>{
   expect(validateManifest(manifest)).toEqual([]);
   expect(R.ERROR_TO_LEVEL).toEqual(manifest.errorToLevel);
   expect(manifest.outcomeIds).toEqual(['G6-FEN-1','G6-FEN-2']);
   const fen=JSON.parse(readFileSync(join(root,'curriculum/grade-06/outcomes/FEN.json'),'utf8'));
   expect(fen.slice(0,2).map((x:any)=>[x.outcome_id,x.page,x.school_year])).toEqual(manifest.outcomeIds.map((i:string)=>[i,112,'2026-2027']));
   const w:any={};new Function('window',readFileSync(join(base,'game/content-v9.js'),'utf8'))(w);
   expect(data.tasks).toEqual(w.ORBIT_DATA.tasks);
   expect(data.planets).toEqual(R.planets);
   expect(new Set(data.tasks.map((q:any)=>q.id)).size).toBe(data.tasks.length);
   expect(R.LEVELS.slice(0,7).map((l:any)=>l.phase)).toEqual(['model','guided','partial','diagnostic','independent','transfer','exam']);
 });
 it('checks every group, distance and relative volume against an independent ordering',()=>{
   const names=['Merkür','Venüs','Dünya','Mars','Jüpiter','Satürn','Uranüs','Neptün'];
   const volume=[0,3,1,2,7,6,5,4];
   expect(R.planets.map((p:any)=>p.name)).toEqual(names);
   for(const [i,p] of R.planets.entries()){
     expect(p.distance).toBe(i+1);expect(p.size).toBe(volume.indexOf(i)+1);
     expect(p.moon).toBe(i<2?'Uydusuz':'Uydulu');expect(p.surface).toBe(i<4?'Karasal':'Gazsal');
     expect(p.ring).toBe(i<4?'Halkasız':'Halkalı');
   }
   // The measured evidence must give the same order as the ranks it replaces on screen.
   const by=(k:string)=>[...R.planets.keys()].sort((a:number,b:number)=>R.planets[a][k]-R.planets[b][k]);
   expect(by('light')).toEqual([0,1,2,3,4,5,6,7]);expect(by('diameter')).toEqual(volume);
   const au=[.387,.723,1,1.524,5.203,9.58,19.2,30.07],km=[4879,12104,12756,6792,142984,120536,51118,49528];
   R.planets.forEach((p:any,i:number)=>{
     expect(Math.abs(p.light/(au[i]!*8.317)-1)).toBeLessThan(.08);expect(Math.abs(p.diameter/km[i]!-1)).toBeLessThan(.01);
   });
   for(const q of data.tasks){
     const ids=q.planets.slice();
     expect(new Set(ids).size).toBe(3);
     const expected=q.group?ids.filter((i:number)=>R.planets[i][q.metric]===q.group):
      ids.sort((a:number,b:number)=>q.metric==='size'?volume.indexOf(a)-volume.indexOf(b):a-b);
     expect(q.answer).toEqual(expected);
     expect(q.answer.length).toBeGreaterThan(0);
     if(q.group)expect(q.answer.length).toBeLessThan(3);
     else expect(q.planets).not.toEqual(expected);
   }
 });
 it('can replay every seed variant, including a restored mid-flight state',()=>{
   for(const seed of [1,2,3,8,14,55]){
     const s=R.init(seed),route=R.solve(s);
     expect(R.solve(s)).toEqual(route);
     for(const id of route){
       if(s.step==='plan')expect(s.prediction).toBeNull();
       if(s.li>=4&&s.li<7)expect(R.actions(s).map((a:any)=>a.id)).not.toContain('hint');
       if(s.li<=4)expect(s.mastery).toEqual({});
       const copy=JSON.parse(JSON.stringify(s));
       move(s,id);move(copy,id);expect(copy).toEqual(s);
       for(const e of s.events)if(e.type==='attempt')expect(e.payload.correct).toBe(true);
     }
     expect(s.done).toBe(true);expect(s.network.length).toBe(8);
     expect(s.mastery).toEqual({[lev(4)]:true});
     expect(s.records.length).toBe(32);expect(s.cleanEvidence[lev(4)].length).toBe(2);
   }
 });
 it('requires a prediction, locks the old evidence and accepts either comparison direction',()=>{
   const s=start(1);R.apply(s,{id:'launch'});expect(s.prediction).toBeNull();
   move(s,'body-1');move(s,'body-0');move(s,'tool-moon');move(s,'launch');
   expect(s.err).toBeNull();move(s,'body-1');expect(s.prediction.route).toEqual([1,0]);move(s,'body-1');
   expect(R.actions(s).map((a:any)=>a.id)).not.toContain('wire');move(s,'confirm');expect(s.step).toBe('linked');expect(s.pair).toEqual([0,3]);
 });
 it('detects each wrong product and schedules a fresh measurement',()=>{
   for(const [li,err] of [[1,'E_MOON'],[2,'E_RING'],[3,'E_DISTANCE'],[4,'E_SURFACE'],[5,'E_SIZE']] as const){
     const s=start(li);ready(s);const q=R.task(s);
     if(q.group)move(s,'body-'+q.planets.find((i:number)=>!q.answer.includes(i)));
     else {move(s,'body-'+s.order[0]);move(s,'body-'+s.order[1]);}
     move(s,'launch');expect(s.err).toBe(err);expect(s.repair.levelId).toBe(manifest.errorToLevel[err]);
     expect(s.events.find((e:any)=>e.payload.errorCode).payload.errorCode).toBe(err);
     until(s,x=>x.li!==li);expect(s.mastery).toEqual({});
     const replay=s.records.at(-1);
     expect(replay.id).not.toBe(q.id);
     expect(data.tasks.find((v:any)=>v.id===replay.id).planets).not.toEqual(q.planets);
   }
 });
 it('rejects correct arrangement measured with an unrelated tool',()=>{
   for(const code of ['E_METHOD']){
     const s=start(4);ready(s);
     move(s,'tool-ring');move(s,'launch');
     expect(s.err).toBe(code);expect(s.repair.levelId).toBe(manifest.errorToLevel[code]);
     until(s,x=>x.li!==4);expect(s.mastery).toEqual({});
   }
 });
 it('names the planet or pair that contradicts the model, and reports an unrelated tool first',()=>{
   const s=start(1);move(s,'body-3');move(s,'body-0');move(s,'tool-moon');move(s,'launch');
   expect(R.clue(s)).toEqual({p:3,chosen:true});
   const w=start(1);move(w,'body-3');move(w,'tool-ring');move(w,'launch');expect(w.err).toBe('E_METHOD');
   const d=start(3);move(d,'body-'+d.order[0]);move(d,'body-'+d.order[2]);move(d,'tool-distance');move(d,'launch');
   const c=R.clue(d);expect(R.planets[c.a].light).toBeGreaterThan(R.planets[c.b].light);
   until(d,x=>x.step==='linked');expect(R.clue(d)).toBeNull();
 });
 it('fills the captain log from repaired relays only, all eight on the first voyage',()=>{
   const s=R.init(1);until(s,x=>x.li===6);expect([...s.log].sort()).toEqual([0,1,2,3,4,5,6,7]);
   until(s,x=>x.done);expect(s.log).toHaveLength(8);
   for(const p of R.planets)expect(p.fact.length).toBeGreaterThan(20);
 });
 it('hint use does not count as independent and exam corrections do not erase errors',()=>{
   const s=start(2);move(s,'hint');until(s,x=>x.ti===1);
   expect(s.records[0].independent).toBe(false);expect(s.records[0].clean).toBe(false);
   const e=start(6);until(e,x=>R.goodActions(x).has('confirm'));move(e,'tool-size');move(e,'confirm');
   expect(e.err).toBe('E_METHOD');until(e,x=>x.done);expect(e.mastery).toEqual({});expect(e.round).toHaveLength(3);
 });
 it('does not grant mastery for blind taps in 200 seeded runs',()=>{
   let r=771;
   for(let i=1;i<=200;i++){
     const s=start(4,i);
     for(let j=0;j<180&&s.li===4;j++){
       const a=R.actions(s);r=(Math.imul(r,1664525)+1013904223)>>>0;
       R.apply(s,a[Math.floor(r/4294967296*a.length)]);
     }
     expect(s.mastery).toEqual({});
   }
 });
 // ---- Dört yeni bölüm
 const w:any={};
 for(const f of ['content-v9.js','route.js','missions.js'])new Function('window',readFileSync(join(base,'game',f),'utf8'))(w);
 const X=w.ORBIT_MISSIONS,all=[0,1,2,3,4,5,6,7];
 const run=(id:string,k=0)=>{const m=X.start(id,k);let res:any;for(let i=0;i<60&&!m.solved;i++){const a=X.expected(m);expect(X.actions(m),id+' '+a).toContain(a);res=X.apply(m,a);if(res)expect(res.code,id+' '+a).toBeNull();}expect(m.solved,id).toBe(true);return m;};
 it('keeps play order separate from ids and solves every new task',()=>{
   expect(R.ORDER.map((i:number)=>R.LEVELS[i].id.slice(-3))).toEqual(['L01','L02','L03','L08','L04','L09','L10','L12','L05','L11','L06','L07']);
   expect(new Set(data.missions.map((q:any)=>q.id)).size).toBe(data.missions.length);
   for(const n of [8,9,10,11])expect(data.missions.filter((q:any)=>q.levelId===lev(n-1)).length).toBeGreaterThanOrEqual(8);
   for(const q of data.missions)run(q.id);
   expect(data.missions).toEqual(w.ORBIT_DATA.missions);
 });
 it('rules: truth follows the planet table and the wording never names the counterexample',()=>{
   const refute=data.missions.filter((q:any)=>q.kind==='refute');
   expect(refute.filter((q:any)=>X.counters(q).length===0).length).toBeGreaterThanOrEqual(6);
   for(const q of refute){
     for(const i of X.counters(q))expect(q.claim,q.id).not.toContain(R.planets[i].name);
     for(const p of all){
       const m=X.start(q.id,2);X.apply(m,'body-'+p);const res=X.apply(m,'fire');
       expect(!res.code).toBe(X.counters(q).includes(p));
       expect(m.solved,'bir örnek tek başına yetmez: nedeni de gerekir').toBe(false);
       if(!res.code){
         const chips=X.whyChips(q,p);expect(chips.filter((c:any)=>c.ok)).toHaveLength(1);expect(new Set(chips.map((c:any)=>c.key)).size).toBe(4);
       }
     }
     const members=all.filter(i=>X.has(i,q.who)),m=X.start(q.id,2);
     for(const i of members)X.apply(m,'body-'+i);
     if(members.length>1)expect(!X.apply(m,'holds').code).toBe(X.counters(q).length===0);
     if(!X.counters(q).length){
       const short=X.start(q.id,2);for(const i of members.slice(1))X.apply(short,'body-'+i);
       if(members.length>2)expect(X.apply(short,'holds').code).toBe('E_RULE');
     }
   }
 });
 it('model: each flaw leaves a wrong part, a wrong move changes nothing, and saying sound is refused',()=>{
   const parts=['center','s0','s1','s2','s3','s4','s5','s6','s7','belt','moon'];
   for(const q of data.missions.filter((q:any)=>q.kind==='model')){
     const m=X.start(q.id,2);
     if(q.fix.length){
       expect(parts.some(p=>!X.partOk(m.model,p))||m.model.slots.length>8,q.id).toBe(true);
       expect(X.apply(m,'sound').code).toBe('E_MODEL');
       const before=JSON.stringify(m.model);X.apply(m,'verb-remove');
       const right=q.fix.filter((f:string[])=>f[0]==='remove').map((f:string[])=>f[1]);
       if(!right.includes('s0')){expect(X.apply(m,'part-s0').code).toBe('E_MODEL');expect(JSON.stringify(m.model)).toBe(before);}
     }
     const done=run(q.id);
     expect(parts.filter(p=>!X.partOk(done.model,p)),q.id).toEqual([]);expect(done.model.slots).toHaveLength(8);
   }
 });
 it('venn: only one pair of names fits, and a misplaced planet is rejected',()=>{
   for(const q of data.missions.filter((q:any)=>q.kind==='venn')){
     if(q.mode==='label'){
       const fit:string[]=[];
       for(const a of q.options)for(const b of q.options)if(a!==b&&q.planets.every((i:number)=>X.region(q,i,a,b)===X.region(q,i)))fit.push(a+'+'+b);
       expect(fit,q.id).toEqual([q.a+'+'+q.b]);
     }else{
       const m=X.start(q.id,2);
       for(const p of q.planets){X.apply(m,'body-'+p);X.apply(m,'zone-'+X.region(q,p));}
       const p=q.planets[0];X.apply(m,'body-'+p);X.apply(m,'zone-'+(X.region(q,p)==='a'?'b':'a'));
       expect(X.apply(m,'lock').code).toBe('E_GROUP');expect(m.msg.p).toBe(p);
     }
   }
 });
 it('mystery: a lucky send without evidence is refused and the scan budget is enough',()=>{
   for(const q of data.missions.filter((q:any)=>q.kind==='mystery')){
     const m=X.start(q.id,2);
     for(const i of all)if(i!==q.target)X.apply(m,'out-'+i);
     expect(X.apply(m,'send').code).toBe('E_CLUE');expect(m.solved).toBe(false);
     for(const off of q.off)expect(X.actions(X.start(q.id,2))).not.toContain('scan-'+off);
     expect(run(q.id).reads.length).toBeLessThanOrEqual(q.scans);
   }
 });
 it('fades help and needs three first-try tasks to leave a new level',()=>{
   const s=start(7);
   expect(s.hint).toBe(2);expect(R.actions(s).map((a:any)=>a.id)).not.toContain('hint');
   const solveTask=()=>until(s,x=>x.step==='linked');
   solveTask();move(s,'next');expect(R.actions(s).map((a:any)=>a.id)).toContain('log');
   move(s,'log');solveTask();move(s,'next');expect(s.hint).toBe(0);expect(R.actions(s).map((a:any)=>a.id)).not.toContain('log');
   const miss=()=>{const q=X.byId(s.m.id),p=all.find(i=>!X.counters(q).includes(i))!;for(const i of [...s.m.picks])move(s,'body-'+i);move(s,'body-'+p);move(s,'fire');};
   miss();expect(s.err).toBe('E_RULE');expect(s.repair.levelId).toBe(lev(7));
   const first=[...s.queue];
   solveTask();move(s,'next');miss();solveTask();move(s,'next');
   expect(s.li).toBe(7);expect(s.again).toBe(true);expect(s.queue.filter((id:string)=>first.includes(id))).toEqual([]);
   for(let i=0;i<4;i++){until(s,x=>x.step==='linked');move(s,'next');}
   expect(s.li).toBe(3);expect(s.passed[lev(7)]).toBe(true);
 });
 it('random tapping does not pass any new level (it is only flagged after one repeat)',()=>{
   let r=913;const rand=(n:number)=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return Math.floor(r/4294967296*n);};
   for(const li of [7,8,9,10])for(let seed=1;seed<=40;seed++){
     const s=start(li,seed);
     for(let j=0;j<400&&s.li===li;j++){const a=R.actions(s).filter((x:any)=>!x.idle);R.apply(s,a[rand(a.length)]);}
     expect(s.passed[lev(li)],'bölüm '+li+' tohum '+seed).toBeUndefined();
   }
 },30000);
 it('opens new levels for an old save without moving its progress',()=>{
   const old=start(4);for(const k of ['far','seen','passed','m'])delete old[k];
   R.upgrade(old);
   expect([7,3,8,9,4].every(i=>R.open(old,i))).toBe(true);expect(R.open(old,10)).toBe(false);expect(old.li).toBe(4);
   const end=R.init(1);until(end,x=>x.done);for(const k of ['far','seen','passed','m'])delete end[k];end.unlocked=6;
   R.upgrade(end);expect([7,8,9,10].every(i=>R.open(end,i))).toBe(true);
 });
 it('pins every distributed asset to its actual digest and respects model and sound budgets',()=>{
   let bytes=0,sound=0,count=0;
   for(const a of json('game/assets/manifest.json').assets){
     const b=readFileSync(join(base,'game/assets',a.path));
     expect(createHash('sha256').update(b).digest('hex')).toBe(a.source.sha256);
     if(a.path.endsWith('.glb')){bytes+=b.length;count++;expect(a.source.license).toBe('CC0-1.0');expect(b.toString('ascii',0,4)).toBe('glTF');}
     if(a.path.endsWith('.ogg'))sound+=b.length;
   }
   expect(count).toBe(4);expect(bytes).toBeLessThan(3000000);expect(sound).toBeGreaterThan(0);expect(sound).toBeLessThan(1500000);
 });
});
describe('Uzay Kaptanı kanıt kartları',()=>{
 it('never compares a planet with itself and always offers one correct fact',()=>{
   const w:any={};for(const f of ['content-v9.js','missions.js'])new Function('window',readFileSync(join(base,'game',f),'utf8'))(w);
   const X=w.ORBIT_MISSIONS;
   for(const q of data.missions.filter((q:any)=>q.kind==='refute'))for(const p of X.counters(q)){
     const chips=X.whyChips(q,p);expect(chips).toHaveLength(4);
     expect(chips.filter((c:any)=>c.ok)).toEqual([{key:'not-'+q.must,ok:true}]);
     if(p===2)for(const c of chips)expect(c.key).not.toMatch(/-(far|near|big|small)$/);
   }
 });
});
describe('Uzay Kaptanı inceleme düzeltmeleri',()=>{
 const w:any={};for(const f of ['content-v9.js','missions.js'])new Function('window',readFileSync(join(base,'game',f),'utf8'))(w);
 const X=w.ORBIT_MISSIONS;
 const tap=(m:any,...ids:string[])=>ids.map(id=>X.apply(m,id)).at(-1);
 it('accepts every repair path that reaches the same model and never drops a planet',()=>{
   for(const path of [['part-t-neptune','part-s7'],['verb-remove','part-s7','verb-swap','part-t-neptune','part-s7']]){
     const m=X.start('UK-917',2);
     for(const id of path){const res=X.apply(m,id);if(res)expect(res.code,id).toBeNull();}
     expect(m.solved,path.join()).toBe(true);expect(X.faults(m.model)).toBe(0);
   }
   const m=X.start('UK-901',2);expect(tap(m,'verb-remove','part-s0').code).toBe('E_MODEL');expect(m.model.slots).toHaveLength(8);
 });
 it('never identifies a planet by an equal reading and never compares the Earth with itself',()=>{
   for(const t of [0,2,7])for(const tool of ['distance','size'])expect(X.answerFor(t,tool,t)).toBe('notmore');
   for(const q of data.missions.filter((q:any)=>q.kind==='venn'))
     if([q.a,q.b,...(q.options||[])].some((c:string)=>['far','near','big','small'].includes(c)))expect(q.planets,q.id).not.toContain(2);
   const rules=data.missions.filter((q:any)=>q.kind==='refute');
   expect(rules.filter((q:any)=>!X.counters(q).length).length/rules.length).toBeLessThan(.4);
 });
 it('repeats a guided level only when no task in it was solved without a mistake',()=>{
   const s=start(1);move(s,'tool-ring');move(s,'body-0');move(s,'launch');
   for(let n=0;n<2;n++){until(s,x=>x.step==='linked');if(n===0){move(s,'next');move(s,'tool-ring');move(s,'body-0');move(s,'launch');}}
   move(s,'next');expect(s.li).toBe(1);expect(s.again).toBe(true);
   until(s,x=>x.li!==1);expect(s.li).toBe(2);expect(s.again).toBe(false);
 });
});

describe('Uzay Kaptanı ikinci inceleme',()=>{
 const wrongPrediction=(s:any)=>{ // Doğru aletle yanlış tahmin, sonra ölçüme göre düzeltme.
   const q=R.task(s);move(s,'tool-'+q.metric);
   const wrong=()=>R.actions(s).some((a:any)=>a.id==='launch')&&!R.goodActions(s).has('launch');
   for(const p of q.planets){if(wrong())break;move(s,'body-'+p);}
   expect(wrong()).toBe(true);move(s,'launch');expect(s.err).not.toBeNull();
   until(s,x=>x.step==='linked');move(s,'next');
 };
 it('does not repeat a level because of a wrong prediction made before measuring',()=>{
   const s=start(1);
   while(s.li===1)wrongPrediction(s);
   expect(s.li).toBe(2);expect(s.again).toBe(false);expect(s.passed[lev(1)]).toBe(true);
   expect(s.records.every((r:any)=>!r.clean&&!r.wrong)).toBe(true);
 });
 it('repeats a level at most once, then marks it for review without passing or mastery',()=>{
   const s=start(7),fail=()=>{ // dört görevi de ipucuyla geç: hiçbiri ilk denemede sayılmaz
     for(let n=0;n<4;n++){if(R.actions(s).some((a:any)=>a.id==='log'))move(s,'log');else s.m.wrong++;until(s,x=>x.step==='linked');move(s,'next');}
   };
   fail();expect(s.li).toBe(7);expect(s.again).toBe(true);
   fail();expect(s.li).not.toBe(7);expect(s.review[lev(7)]).toBe(true);expect(s.passed[lev(7)]).toBeUndefined();
   expect(s.marked).toBe(R.LEVELS[7].title);expect(s.mastery[lev(7)]).toBeUndefined();
 });
 it('records opening the logbook as a hint and offers no free rule-hunt answer',()=>{
   for(const li of [7,9]){
     const s=start(li);expect(R.actions(s).map((a:any)=>a.id)).toContain('log');
     move(s,'log');expect(s.m.help).toBe(true);expect(s.events.map((e:any)=>e.type)).toContain('hint_used');
     expect(R.actions(s).map((a:any)=>a.id)).not.toContain('log');
     until(s,x=>x.step==='linked');move(s,'next');expect(s.records.at(-1).clean).toBe(false);
   }
 });
 it('gives random tapping no mastery and no passed mission level',()=>{
   let done=0,taps=0;const passed:Record<string,number>={},review:Record<string,number>={};
   for(let seed=1;seed<=200;seed++){
     let n=seed*2654435761>>>0;const rnd=(k:number)=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*k);};
     const s=R.init(seed);
     for(let i=0;i<2000&&!s.done;i++,taps++){const a=R.actions(s).filter((x:any)=>x.id!=='listen');R.apply(s,a[rnd(a.length)]);}
     expect(Object.keys(s.mastery),'seed '+seed).toEqual([]);
     for(const k in s.passed)passed[k]=(passed[k]||0)+1;for(const k in s.review)review[k]=(review[k]||0)+1;
     if(s.done)done++;
     for(const [i,l] of R.LEVELS.entries()){if(l.kind)expect(s.passed[l.id],'seed '+seed+' '+l.id).toBeUndefined();expect((s.visits[i]||0)).toBeLessThanOrEqual(2);}
   }
   // Her bölümden ayrı ayrı başlatıp: bölümü “geçti” sayılma oranı ve ustalık.
   const rate:Record<string,number>={};
   for(const li of [1,2,3,4,7,8,9,10])for(let seed=1;seed<=200;seed++){
     let n=(seed*40503+li)>>>0;const rnd=(k:number)=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*k);};
     const s=start(li,seed);
     for(let i=0;i<2000&&s.li===li&&!s.done;i++){const a=R.actions(s).filter((x:any)=>x.id!=='listen');R.apply(s,a[rnd(a.length)]);}
     expect(Object.keys(s.mastery),li+' '+seed).toEqual([]);
     rate['L'+li]=(rate['L'+li]||0)+(s.passed[lev(li)]?1:0);
   }
   for(const li of [7,8,9,10])expect(rate['L'+li]).toBe(0);
   for(const li of [1,2,3])expect(rate['L'+li]).toBeLessThan(40); // 200 oyuncunun beşte birinden azı
   console.log(JSON.stringify({done,taps,passed,review,rate}));
 },90000);
});

describe('Uzay Kaptanı üçüncü tur',()=>{
 const finishRound=(s:any,taint:(s:any)=>void)=>{const li=s.li,v=s.visits[li];
   for(let n=0;n<8&&!s.done&&s.li===li&&s.visits[li]===v;n++){taint(s);until(s,x=>x.step==='linked');move(s,'next');}};
 const spoil=(s:any)=>{s.dirty=true;s.slip=true;if(s.m)s.m.wrong++;};
 it('never starts a repeat with a task whose answer was just shown',()=>{
   for(let seed=1;seed<=300;seed++)for(const li of [1,2,3,4,5,6,7,8,9,10]){
     const s=start(li,seed);finishRound(s,spoil);
     const solved=s.records.map((r:any)=>r.id);
     expect(s.li,li+' '+seed).toBe(li);expect(s.again).toBe(true);
     expect(solved,li+' '+seed+' '+s.queue).not.toContain(s.queue[0]);
     if(li>=4&&li<7)expect(solved).not.toContain(s.queue[1]);
   }
 });
 it('repeats L05–L07 once without a clean solution, then marks the level',()=>{
   for(const li of [4,5,6]){
     const s=start(li);finishRound(s,spoil);expect(s.li).toBe(li);
     finishRound(s,spoil);expect(s.li===li&&!s.done).toBe(false);
     expect(s.review[lev(li)]).toBe(true);expect(s.passed[lev(li)]).toBeUndefined();expect(s.mastery[lev(li)]).toBeUndefined();
   }
   const s=start(4);finishRound(s,()=>{});expect(s.passed[lev(4)]).toBe(true);expect(s.mastery[lev(4)]).toBe(true);
 });
 it('does not repeat L08 and L10 when the last two tasks are clean',()=>{
   for(const li of [7,9]){
     const s=start(li);let n=0;finishRound(s,x=>{if(n++<2)move(x,'log');});
     expect(s.li).not.toBe(li);expect(s.passed[lev(li)]).toBe(true);expect(s.mastery[lev(li)]).toBeUndefined();
   }
 });
 it('marks a guided level passed only by correcting',()=>{
   const s=start(1);finishRound(s,x=>{x.dirty=true;});expect(s.passed[lev(1)]).toBe(true);expect(s.shaky[lev(1)]).toBe(true);
 });
 it('records no independent evidence in the lost probe level',()=>{
   const s=start(10),events:any[]=[];
   for(let n=0;n<300&&s.li===10;n++){move(s,[...R.goodActions(s)][0]);events.push(...s.events);}
   expect(events.filter(e=>e.type==='attempt').every(e=>e.payload.hintLevel>=1)).toBe(true);
   expect(events.find(e=>e.type==='level_completed').payload.tasksIndependentCorrect).toBe(0);
 });
});

describe('Uzay Kaptanı Kargo seferi',()=>{
 const W=()=>{const w:any={};for(const f of ['content-v9.js','route.js','missions.js'])new Function('window',readFileSync(join(base,'game',f),'utf8'))(w);return w;};
 const P=R.planets,X=W(),RT=X.ORBIT_ROUTE,M=X.ORBIT_MISSIONS,all=[0,1,2,3,4,5,6,7];
 const missions=data.missions.filter((q:any)=>q.kind==='route');
 // İhtiyaçlar gezegen tablosundan bağımsız olarak yeniden yazılır (kaynak: design/BUYUTME_PLANI.md).
 const rocky=(p:number)=>p!==2&&P[p].surface==='Karasal',moon=(p:number)=>p>2,size=all.slice().sort((a,b)=>P[b].diameter-P[a].diameter);
 const need:Record<string,(p:number)=>boolean>={solid:rocky,gas:p=>P[p].surface==='Gazsal',moon,nomoon:p=>p<2,ring:p=>p>3,icering:p=>p===5,
  sunniest:p=>p===0,hottest:p=>p===1,farthest:p=>p===7,biggest:p=>p===size[0],second:p=>p===size[1],smallest:p=>p===size.at(-1),beltnext:p=>p===4,observer:p=>rocky(p)&&moon(p)};
 it('matches every need to the sourced planet facts',()=>{
   for(const [rule,f] of Object.entries(RT.RULES) as [string,(p:number)=>boolean][])for(const p of all.filter(p=>p!==2))expect(f(p),rule+' '+p).toBe(need[rule]!(p));
   for(const q of missions)for(const V of q.variants)for(const c of V.crates)for(const n of P.map((x:any)=>x.name).filter((n:string)=>n!=='Dünya'))expect(c.need).not.toContain(n);
 });
 it('changes the needs and the fitting planets between layouts, not only the positions',()=>{
   expect(missions.length).toBe(6);expect(new Set(missions.map((q:any)=>q.title)).size).toBe(6);
   const fit=(V:any)=>V.crates.map((c:any)=>(c.pick??'')+':'+c.rules.join('+')).sort().join(' ');
   for(const q of missions){
     expect(q.variants.length).toBe(3);expect(new Set(q.variants.map(fit)).size,q.id).toBe(3);
     const bests=q.variants.map((_:any,v:number)=>RT.best(q,v));
     bests.forEach((b:any,v:number)=>{
       expect(b,q.id+' '+v).toBeTruthy();expect(b.cost,q.id+' '+v).toBeLessThanOrEqual(q.variants[v].budget);
       expect(RT.fly(q,v,b.plan).solved,q.id+' '+v).toBe(true);
       expect(RT.fly(q,(v+1)%3,b.plan).solved,q.id+' plan '+v+' sonraki düzende').toBe(false);
     });
   }
   const sunny=missions.filter((q:any)=>q.variants[0].crates.some((c:any)=>c.rules.includes('sunniest')));
   expect(sunny.length).toBeLessThanOrEqual(1);
 });
 it('lets the child build and change a plan and judges it only after departure',()=>{
   const m=M.start('UK-1201',0),q=missions[0];
   expect(M.actions(m)).not.toContain('depart');
   M.apply(m,'crate-0');M.apply(m,'body-7');expect(m.fail).toBeNull();expect(m.wrong).toBe(0);
   M.apply(m,'crate-1');M.apply(m,'body-0');expect(M.actions(m)).toContain('depart');
   const seen=RT.view(q,0,m.legs);expect(seen.map((l:any)=>l.after)).toEqual([q.variants[0].budget-seen[0].cost,q.variants[0].budget-seen[0].cost-seen[1].cost]);
   M.apply(m,'undo');expect(m.legs.length).toBe(1);M.apply(m,'crate-0');expect(m.legs.length).toBe(0);expect(m.sel).toBe(0);
 });
 it('really flies home when the mission asks for the return',()=>{
   const q=missions.find((x:any)=>x.twist==='return');
   q.variants.forEach((_:any,v:number)=>{
     const b=RT.best(q,v),r=RT.fly(q,v,b.plan);
     expect(r.events.at(-1)).toMatchObject({k:'home',p:2,ok:true});expect(RT.view(q,v,b.plan).at(-1).back).toBe(true);
   });
 });
 it('explains a failed flight with a text for it, and gives a new situation',()=>{
   const tr=json('game/i18n/tr.json'),kinds=new Set<string>();
   for(const q of missions)q.variants.forEach((V:any,v:number)=>{
     const walk=(legs:any[])=>{
       if(legs.length){const r=RT.fly(q,v,legs);if(r.fail){const f=r.fail;kinds.add(f.k);expect(tr[f.k==='bad'?RT.why(f.rule,f.p).key:'lost-'+f.k],f.k+' '+f.rule).toBeTruthy();if(f.k==='bad')expect(need[f.rule]!(f.p)).toBe(false);return;}}
       if(legs.length>=4)return;
       V.crates.forEach((c:any,k:number)=>{if(RT.count(legs,k)===RT.need(c))return;for(const p of all)if(p!==2&&p!==(legs.length?legs.at(-1).p:2))walk([...legs,{c:k,p}]);});
     };walk([]);
   });
   expect([...kinds].sort()).toEqual(['bad','fuel','home','melt','pad','permit']);
   const q=missions[0],p=[4,5,6,7].find(p=>RT.fly(q,0,[{c:0,p}]).fail.k==='bad');const m=M.start('UK-1201',0);M.apply(m,'crate-0');M.apply(m,'body-'+p);M.apply(m,'crate-1');M.apply(m,'body-0');
   const res=M.apply(m,'depart');expect(res.code).toBe('E_ROUTE');expect(M.actions(m)).toEqual(['retry']);
   M.apply(m,'retry');expect(m.v).toBe(1);expect(m.legs).toEqual([]);expect(m.wrong).toBe(1);
 });
 it('gives a true reason from the planet’s own data for every wrong planet, without naming the answer',()=>{
   const tr=json('game/i18n/tr.json'),P=R.planets,names=P.map((p:any)=>p.name),used=new Set<string>();
   const bigger=(p:number)=>P.filter((x:any)=>x.diameter>P[p].diameter).length+1;
   // Her cümlenin söylediği olgu, metinden bağımsız olarak veriden sınanır.
   const truth:Record<string,(p:number)=>boolean>={
     'why-solid':p=>P[p].surface==='Gazsal','why-gas':p=>P[p].surface==='Karasal','why-moon':p=>P[p].moon==='Uydusuz','why-nomoon':p=>P[p].moon==='Uydulu',
     'why-ring':p=>P[p].ring==='Halkasız','why-icering-none':p=>P[p].ring==='Halkasız','why-icering-faint':p=>P[p].ring==='Halkalı'&&p!==5,
     'why-sunniest':p=>P[p].distance>1,'why-hottest':p=>P[p].distance>2,'why-hottest-first':p=>p===0,'why-farthest':p=>P[p].distance<8,
     'why-biggest':p=>bigger(p)>1,'why-second':p=>bigger(p)!==2,'why-smallest':p=>P.some((x:any)=>x.diameter<P[p].diameter),
     'why-beltnext-in':p=>p<4,'why-beltnext-out':p=>p>4,
     'why-observer-nomoon':p=>P[p].surface==='Karasal'&&P[p].moon==='Uydusuz','why-observer-gas':p=>P[p].surface==='Gazsal'&&P[p].moon==='Uydulu'};
   for(const rule of Object.keys(RT.RULES))for(const p of all){
     if(p===2||RT.RULES[rule](p))continue;
     const w=RT.why(rule,p),at=rule+' '+names[p];used.add(w.key);
     expect(truth[w.key]!(p),at+' '+w.key).toBe(true);
     if(tr[w.key].includes('{n}'))expect(w.vars.n,at).toBe(P[p].distance);
     if(tr[w.key].includes('{rank}'))expect(w.vars.rank,at).toBe(bigger(p));
     const text=tr[w.key].replace('{p}','').replace('{n}',String(w.vars.n)).replace('{rank}',String(w.vars.rank));
     for(const n of names.filter((n:string)=>n!=='Dünya'))expect(text,at).not.toContain(n);
   }
   expect(Object.keys(tr).filter(k=>k.startsWith('why-')).sort()).toEqual([...used].sort());
 });
 it('shows a scene that matches what happened, for every plan of every mission and layout',()=>{
   const tr=json('game/i18n/tr.json'),fates=new Set<string>(),arts=new Set<string>();
   for(const q of missions)q.variants.forEach((V:any,v:number)=>{
     const check=(legs:any[])=>{
       const r=RT.fly(q,v,legs);
       r.events.forEach((e:any,i:number)=>{
         const sc=RT.scene(q,v,e),say=tr[sc.say],at=q.id+' '+v+' '+sc.fate+' '+sc.art+' '+sc.where;
         fates.add(sc.fate);arts.add(sc.art);
         expect(tr[sc.title],at).toBeTruthy();expect(say,at).toBeTruthy();
         if(say.includes('{c}'))expect(sc.vars.c,at).toBeTruthy();
         const failed=i===r.events.length-1&&!!r.fail;
         expect(['ok','delivered','sample','return'].includes(sc.fate),at).toBe(!failed);
         if(e.k==='home')expect(sc.fate).toBe(failed?'homefail':'return');
         if(e.k==='landed')expect(sc.fate).toBe(V.crates[e.c].pick?'delivered':'ok');
         if(e.k==='picked'){expect(sc.fate).toBe('sample');if(V.crates[e.c].pick==='icering')expect(sc.place,at).toBe('ring');}
         if(sc.fate==='melt')expect(sc.vars.c,at).toBe(V.crates.find((c:any)=>c.ice).title);
         // Tekerlekli araç hiçbir zaman sert zemini olmayan bir gezegenin üstünde durmaz.
         if(sc.place==='ground')expect(sc.gas,at).toBe(false);
         if(RT.WHEELED.includes(sc.art)&&sc.gas)expect(['sink','pad'],at).toContain(sc.fate);
         if(failed&&e.k==='bad'){expect(sc.say,at).toBe('say-bad');expect(tr[sc.why!],at).toBeTruthy();}
       });
       // Yanlış gezegen, yakıt yetmese de kendi nedenini söyler.
       const free=RT.fly({...q,variants:{[v]:{...V,budget:1e9}}},v,legs);
       if(free.fail)expect([r.fail.k,r.fail.rule]).toEqual([free.fail.k,free.fail.rule]);
     };
     const walk=(legs:any[])=>{
       if(RT.complete(V,legs)){check(legs);return;}
       V.crates.forEach((c:any,k:number)=>{if(RT.count(legs,k)===RT.need(c))return;for(const p of all)if(p!==2&&p!==(legs.length?legs.at(-1).p:2))walk([...legs,{c:k,p}]);});
     };walk([]);
   });
   expect([...fates].sort()).toEqual(['cool','crash','delivered','dim','drift','fuel','glare','homefail','melt','near','nosample','ok','pad','permit','return','sample','sink','size']);
   expect([...arts].filter(a=>a!=='ship').every(a=>existsSync(join(base,'game/assets/art',a+'.webp')))).toBe(true);
 },180000);
 it('warns before a plan that lacks fuel, without counting a mistake',()=>{
   const q=missions[0];
   let plan:any[]|null=null;
   const right=(l:any[])=>!RT.fly({...q,variants:[{...q.variants[0],budget:1e9}]},0,l).fail;
   for(const a of all)for(const b of all)for(const c of [0,1]){if(a===2||b===2||a===b||plan)continue;const l=[{c,p:a},{c:1-c,p:b}];if(right(l)&&RT.view(q,0,l).some((x:any)=>x.after<0))plan=l;}
   expect(plan).toBeTruthy();
   const m=M.start(q.id,0);m.legs=plan!.slice();
   expect(M.apply(m,'depart')).toBeNull();expect(m.msg.k).toBe('c-short');expect(m.wrong).toBe(0);expect(m.fail).toBeNull();
   expect(M.apply(m,'depart').code).toBeTruthy();expect(m.wrong).toBe(1);
 });
 it('brings the next layout of every mission when the level is repeated',()=>{
   const s=start(11,3),first=s.m.v;R.jumpTo(s,10);R.jumpTo(s,11);
   expect(first).toBe(0);expect(s.m.v).toBe(1);R.jumpTo(s,10);R.jumpTo(s,11);expect(s.m.v).toBe(2);
 });
 it('cannot be cleared by habit bots or by random taps',()=>{
   // Her bot altı görevin üç düzeninde (18 durum) tam bir plan kurar.
   const x=(q:any,v:number,p:number)=>RT.at(q.variants[v].angles,p).x,d=(q:any,v:number,a:number,b:number)=>RT.leg(q.variants[v].angles,a,b);
   const fits=(c:any,legs:any[],k:number,p:number)=>c.pick&&RT.count(legs,k)===0?need[c.pick]!(p):c.rules.every((r:string)=>need[r]!(p));
   type Key=(q:any,v:number,from:number,p:number)=>number;
   const bot=(key:Key,knows:boolean)=>(q:any,v:number)=>{
     const V=q.variants[v],legs:any[]=[];
     while(!RT.complete(V,legs)){
       const from=legs.length?legs.at(-1).p:2,list:number[][]=[];
       V.crates.forEach((c:any,k:number)=>{if(RT.count(legs,k)===RT.need(c))return;for(const p of all)if(p!==2&&p!==from&&!legs.some(l=>l.p===p&&!V.crates[l.c].pick)&&(!knows||fits(c,legs,k,p)))list.push([k,p]);});
       if(!list.length)return false;
       if(!knows){const k=list[0]![0];list.splice(0,list.length,...list.filter(a=>a[0]===k));}
       list.sort((a,b)=>key(q,v,from,a[1]!)-key(q,v,from,b[1]!));legs.push({c:list[0]![0],p:list[0]![1]});
     }
     return RT.fly(q,v,legs).solved;
   };
   const keys:Record<string,Key>={'en yakın':(q,v,f,p)=>d(q,v,f,p),'soldan sağa':(q,v,_,p)=>x(q,v,p),'sağdan sola':(q,v,_,p)=>-x(q,v,p),'içten dışa':(_,__,___,p)=>p,'dıştan içe':(_,__,___,p)=>-p};
   const rates:Record<string,number>={};
   for(const knows of [false,true])for(const [name,key] of Object.entries(keys))
     rates[(knows?'ihtiyacı bilen, ':'')+name]=missions.reduce((n:number,q:any)=>n+[0,1,2].filter(v=>bot(key,knows)(q,v)).length,0);
   for(const [name,n] of Object.entries(rates))expect(n,name).toBeLessThanOrEqual(name.startsWith('ihtiyacı')?10:2);
   let seed=7,passed=0,clean=0,total=0;const rand=(n:number)=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return Math.floor(seed/2**32*n);};
   for(let game=1;game<=1000;game++){
     const s=start(11,game);
     for(let k=0;k<3000&&!s.done&&s.li===11;k++){const a=R.actions(s).filter((y:any)=>!y.idle&&y.id!=='log'&&y.id!=='hint');R.apply(s,a[rand(a.length)]);}
     total+=s.records.length;clean+=s.records.filter((r:any)=>r.clean).length;
     if(s.passed[lev(11)])passed++;
   }
   console.log(JSON.stringify({botsOf18:rates,randomCleanTask:clean+'/'+total,randomLevelPass:passed+'/1000'}));
   expect(passed).toBeLessThanOrEqual(3);expect(clean/total).toBeLessThan(.08);
 },180000);
 it('gives every mission in one visit and plays through',()=>{
   const s=start(11,5);expect(s.queue).toEqual(missions.map((q:any)=>q.id));
   move(s,'log');until(s,u=>u.step==='linked');move(s,'next');expect(s.records.at(-1).clean).toBe(false);
   until(s,u=>u.li!==11||u.done);expect(s.records.length).toBeGreaterThanOrEqual(6);expect(s.passed[lev(11)]).toBe(true);
   const old=R.init(1);delete old.ov;old.far=7;old.unlocked=4;R.upgrade(old);expect(old.far).toBe(8);expect(R.open(old,4)).toBe(true);
 });
 it('restarts a mission saved in an unpublished older form',()=>{
   for(const m of [{id:'UK-1208',drops:[1]},{id:'UK-1203',v:0,legs:[]},{id:'UK-1201',v:1,done:{},at:2,fuel:3}]){
     const s=start(11);s.queue=[m.id];s.m={...m,wrong:0,help:false,k:0,msg:null,solved:false};R.upgrade(s);
     expect(s.m.legs).toEqual([]);expect(s.queue.length).toBe(6);
   }
 });
});
