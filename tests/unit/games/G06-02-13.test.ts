import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gamesDir,root,loadRules} from '../helpers/game-rules';

const id='G06-02-13',dir=join(gamesDir,id),R=loadRules(id);
const read=(file:string)=>readFileSync(join(dir,file),'utf8');
const manifest=JSON.parse(read('masal.json'));
const go=(s:any,id:string)=>{
 const a=R.actions(s).find((x:any)=>x.id===id);
 if(!a)throw Error(s.li+' / '+s.step+' / '+id);
 R.apply(s,a);
};
const until=(s:any,fn:(s:any)=>boolean)=>{
 for(let n=0;n<350&&!fn(s)&&!s.done;n++)go(s,R.expected(s));
 expect(fn(s)).toBe(true);
};
const at=(li:number,seed=1)=>{const s=R.init(seed);s.unlocked=li;R.jumpTo(s,li);return s;};
describe(id,()=>{
 it('binds six original scenes and the separate exam to the curriculum',()=>{
  const tasks=JSON.parse(readFileSync(join(root,'content/v9/science/mirror-palace/tasks.json'),'utf8')).tasks;
  const w:any={};new Function('window',read('game/content-v9.js'))(w);
  expect(w.PALACE_TASKS).toEqual(tasks);
  expect(R.LEVELS.map((l:any)=>l.phase)).toEqual(['model','guided','partial','diagnostic','independent','transfer','exam']);
  expect(manifest.errorToLevel).toEqual(R.ERROR_TO_LEVEL);
  for(const [i,q] of tasks.entries())expect(manifest.levels[i].outcomeIds).toEqual([q.outcome]);
 });
 it('is deterministic and awards mastery only for clean distinct independent tasks',()=>{
  for(let seed=1;seed<=6;seed++){
   const s=R.init(seed),route=R.solve(s);
   expect(route).toEqual(R.solve(R.init(seed)));
   const events:any[]=[];
   for(const a of route){go(s,a);events.push(...s.events);}
   expect(s.done).toBe(true);expect(s.history.every((x:any)=>!x.err)).toBe(true);
   expect(new Set(s.history.map((x:any)=>x.id)).size).toBe(s.history.length);
   expect(Object.keys(s.mastery)).toEqual(R.LEVELS.slice(4).map((l:any)=>l.id));
   expect(events.filter(e=>e.type==='level_completed')).toHaveLength(7);
   expect(s.board[0].incoming).not.toBe(s.board[1].incoming);
   expect(s.board.every((x:any)=>x.incoming===x.outgoing)).toBe(true);
  }
 });
 it('uses reflected world angles, including perpendicular incidence and return reversal',()=>{
  for(let n=-20;n<=20;n+=5)for(let a=-65;a<=65;a+=5){
   const reflected=R.reflect(a,n);expect(reflected-n).toBe(n-a);expect(R.reflect(reflected,n)).toBe(a);
   expect(reflected===a).toBe(n===a);
  }
  expect(R.image(-2,true)).toBeLessThan(0);expect(R.image(0)).toBe(3);expect(R.image(2)).toBeLessThan(3);
 });
 it('requires a prediction and a constructed reference before seeing evidence',()=>{
  const s=R.init(1);
  go(s,'wind');expect(s.board).toEqual([]);expect(R.actions(s).some((a:any)=>a.id==='test')).toBe(false);
  until(s,x=>x.step==='reason');expect(s.board).toEqual([]);
  go(s,'left');go(s,'test');expect(s.err).toBe('E_NORMAL');expect(s.events[0].payload.correct).toBe(true);
  expect(s.events[1].payload.correct).toBe(false);expect(s.board).toHaveLength(1);
  go(s,'measure');for(let i=0;i<10;i++)go(s,'right');
  expect(s.probe).toBe(50);go(s,'close');expect(s.err).toBe('E_NORMAL');
  const src=R.task(s).src;go(s,'repair');expect(R.task(s).src).toBe(-src);
 });
 it('routes every misconception and emits evidence for each critical action',()=>{
  const cases:[number,any,string][]=[
   [0,{trace:-50,normal:0},'E_RETURN'],[0,{trace:50,normal:90},'E_SURFACE'],
   [0,{trace:50,normal:-30},'E_NORMAL'],[0,{trace:25,normal:0},'E_PATH'],
   [1,{mirror:0,trace:55,normal:0},'E_TARGET'],
   [2,{rough:2,fan:-5},'E_NO_REFLECTION'],[2,{rough:0,fan:0},'E_SCATTER'],[2,{rough:2,fan:5},'E_FAN'],
   [5,{bend:2,size:5},'E_CONVEX'],[5,{bend:0,size:3},'E_BEND'],[5,{bend:2,size:3},'E_SIZE'],
   [6,{input:'13',ref:'normal'},'E_ANGLE'],[6,{input:'50',ref:'normal'},'E_SURFACE']
  ];
  for(const [li,data,err] of cases){
   const s=at(li);Object.assign(s,data,{touched:true,step:li===6?'exam':li===2?'fan':li===5?'size':'reason'});
   go(s,li===6?'check':'test');expect(s.err).toBe(err);
   expect(manifest.levels[li].errorCodes).toContain(err);expect(s.lastError.levelId).toBe(R.ERROR_TO_LEVEL[err]);
   expect(JSON.parse(read('game/i18n/tr.json'))[err]).toBeTruthy();
  }
  expect(new Set(cases.map(c=>c[2]))).toEqual(new Set(Object.keys(R.ERROR_TO_LEVEL)));
 });
 it('keeps retries novel and denies credit for wrong or assisted work',()=>{
  for(const li of [4,5,6]){
   const s=at(li),q=R.task(s),key=R.phase(s);
   until(s,x=>R.actions(x).some((a:any)=>['check','test'].includes(a.id)));
   if(li===6)go(s,'ref-surface');else go(s,s.step==='size'?'right':'left');
   go(s,li===6?'check':'test');expect(s.err).toBeTruthy();go(s,'repair');expect(R.task(s).id).not.toBe(q.id);
   until(s,x=>x.done||x.li!==li);expect(s.mastery[key]).toBeFalsy();
   const h=at(li);if(li===6){expect(R.actions(h).some((a:any)=>a.id==='hint')).toBe(false);continue;}
   go(h,'hint');until(h,x=>x.li!==li);expect(h.mastery[key]).toBeFalsy();
  }
 });
 it('does not award mastery from random touches',()=>{
  let n=13;
  for(let trial=0;trial<100;trial++){
   const s=at(4,trial+1);
   for(let k=0;k<160&&!s.done;k++){
    const a=R.actions(s).filter((x:any)=>!x.idle&&x.id!=='hint');
    n=(Math.imul(n,1664525)+1013904223)>>>0;R.apply(s,a[Math.floor(n/2**32*a.length)]);
   }
   expect(Object.values(s.mastery).some(Boolean)).toBe(false);
  }
 });
 it('hashes local assets and checks package budgets',()=>{
  const assets=JSON.parse(read('game/assets/manifest.json')).assets;let models=0,audio=0;
  for(const a of assets){
   const bytes=readFileSync(join(dir,'game/assets',a.path));
   expect(createHash('sha256').update(bytes).digest('hex')).toBe(a.source.sha256);
   if(a.kind==='model'){expect(bytes.toString('ascii',0,4)).toBe('glTF');expect(a.source.license).toBe('CC0-1.0');models+=bytes.length;}
   if(a.kind==='audio')audio+=bytes.length;
  }
  expect(models).toBeGreaterThan(150000);expect(models).toBeLessThan(3000000);expect(audio).toBeLessThan(1500000);
 });
});