import {it,expect,describe} from 'vitest';
import {readFileSync} from 'node:fs';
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
   expect(R.LEVELS.map((l:any)=>l.phase)).toEqual(['model','guided','partial','diagnostic','independent','transfer','exam']);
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
       if(s.li>=4)expect(R.actions(s).map((a:any)=>a.id)).not.toContain('hint');
       if(s.li<=4)expect(s.mastery).toEqual({});
       const copy=JSON.parse(JSON.stringify(s));
       move(s,id);move(copy,id);expect(copy).toEqual(s);
       for(const e of s.events)if(e.type==='attempt')expect(e.payload.correct).toBe(true);
     }
     expect(s.done).toBe(true);expect(s.network.length).toBe(8);
     expect(s.mastery).toEqual({[lev(4)]:true});
     expect(s.records.length).toBe(10);expect(s.cleanEvidence[lev(4)].length).toBe(2);
   }
 });
 it('requires a prediction, locks the old evidence and accepts either comparison direction',()=>{
   const s=start(1);R.apply(s,{id:'launch'});expect(s.prediction).toBeNull();
   move(s,'body-1');move(s,'body-0');move(s,'tool-moon');move(s,'launch');
   expect(s.err).toBeNull();move(s,'body-1');expect(s.prediction.route).toEqual([1,0]);move(s,'body-1');
   move(s,'wire');move(s,'body-3');move(s,'body-1');move(s,'confirm');expect(s.step).toBe('linked');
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
 it('rejects correct arrangement with irrelevant evidence or a same-group pair',()=>{
   for(const code of ['E_METHOD','E_PAIR']){
     const s=start(4);ready(s);
     if(code==='E_METHOD'){move(s,'tool-ring');move(s,'launch');}
     else {move(s,'launch');move(s,'wire');for(const i of s.route)move(s,'body-'+i);move(s,'confirm');}
     expect(s.err).toBe(code);expect(s.repair.levelId).toBe(manifest.errorToLevel[code]);
     until(s,x=>x.li===5);expect(s.mastery).toEqual({});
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
