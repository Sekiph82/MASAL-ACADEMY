import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { gamesDir, root, loadRules } from '../helpers/game-rules';

const id = 'G06-02-17', R = loadRules(id);
const path = join(gamesDir, id);
const json = (p:string) => JSON.parse(readFileSync(join(path,p),'utf8'));
const manifest = json('masal.json');
const tasks = JSON.parse(readFileSync(join(root,'content/v9/science/sink-float/tasks.json'),'utf8')).tasks;
function doSteps(s:any, ids:string[]) {
  for (const id of ids) {
    const a = R.actions(s).find((x:any) => x.id===id);
    expect(a,id).toBeTruthy();
    R.apply(s,a);
  }
  return s;
}
function reach(step:string, ti=0) {
  const s = R.init(1);
  for (const a of R.solve(s)) {
    if (s.step===step && s.ti===ti) return s;
    doSteps(s,[a]);
  }
  throw Error(step);
}
describe('Batıyor mu? • kıyı deneyleri',()=>{
  it('uses the original six tasks, the measured quotient and all three equilibrium positions',()=>{
    expect(new Set(tasks.map((q:any)=>q.obj)).size).toBe(6);
    tasks.forEach((q:any,ti:number)=>{
      expect(R.task({...R.init(1),ti})).toEqual(q);
      expect(R.density(q.m,q.v)).toBe(q.d);
      expect(R.position(q.m,q.v)).toBe(q.result);
      expect(q.rights).toBe('original');
    });
    expect(R.position(999,1000)).toBe('float');
    expect(R.position(1,1)).toBe('stay');
    expect(R.position(1001,1000)).toBe('sink');
    expect(()=>R.density(10,0)).toThrow();
    expect(()=>R.density(NaN,8)).toThrow();
  });
  it('saves deterministic routes, including reversed independent order, with one idle action',()=>{
    for(const seed of [1,2,7,42]){
      const s=R.init(seed), route=R.solve(s);
      expect(route).toEqual(R.solve(R.init(seed)));
      for(const k of route){
        const legal=R.actions(s);
        expect(legal.filter((a:any)=>a.idle)).toHaveLength(1);
        doSteps(s,[k]);
      }
      expect(R.status(s)).toBe('won');
      expect(R.progress(s)).toBe(1);
      expect(new Set(s.records.map((r:any)=>r.id)).size).toBe(6);
      expect(s.events[0].payload.tasksIndependentCorrect).toBe(2);
    }
  });
  const probes:Record<string,string[]> = {
    E_MASS_ONLY:['compare','use-m'], E_SIZE_ONLY:['compare','use-v'],
    E_READ:['read','key-9','check'], E_DIVIDE_ORDER:['divide','flip','check'],
    E_UNIT:['divide','key-0','key-,','key-5','check'],
    E_CALC:['divide','unit','unit','key-2','check'],
    E_COMPARE:['relate','check'], E_PREDICT:['flag','flag-sink','release']
  };
  it('covers every declared code',()=>expect(Object.keys(probes).sort()).toEqual([...manifest.levels[0].errorCodes].sort()));
  for(const [code,[kind,...actions]] of Object.entries(probes)){
    it(code+' is reachable, explained, has a repair and can be corrected',()=>{
      const s=doSteps(reach(kind!),actions);
      expect(s.err).toBe(code);
      expect(s.events[0].payload).toMatchObject({correct:false,errorCode:code});
      expect(s.repair).toEqual({levelId:manifest.errorToLevel[code],step:kind,code});
      expect(json('game/i18n/tr.json')[code].length).toBeGreaterThan(25);
      doSteps(s,R.solve(s));expect(s.records[0].clean).toBe(false);
      expect(s.done).toBe(true);
    });
  }
  it('accepts equivalent decimals and excludes hints, retries and idle taps from independent evidence',()=>{
    const s=reach('divide',4);
    doSteps(s,['hint','flip','unit','unit','key-1','key-,','key-1','key-0','check']);
    expect(s.step).toEqual('compare');doSteps(s,R.solve(s));
    expect(s.events[0].payload.tasksIndependentCorrect).toBe(1);
    const b=reach('flag',5);
    doSteps(b,['flag-sink','release','retry']);doSteps(b,R.solve(b));
    expect(b.events[0].payload.tasksIndependentCorrect).toBe(1);
    const c=R.init(1);
    doSteps(c,Array(30).fill('listen'));expect(R.progress(c)).toBe(0);
    let seed=19;
    for(let i=0;i<1500 && !c.done;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const a=R.actions(c);R.apply(c,a[seed%a.length]);
    }
    expect(c.records.filter((r:any)=>r.independent)).toHaveLength(0);
  });
  it('ships the actual bytes with source and CC0 grants under the budget',()=>{
    let total=0;
    for(const a of json('game/assets/manifest.json').assets){
      const bytes=readFileSync(join(path,'game/assets',a.path));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(a.source.sha256);
      if(a.kind==='model'){
        total+=bytes.length;
        expect(a.source.licenseText).toContain('CC0');
        expect(a.source.file).toMatch(/^https:\/\/opengameart.org\//);
      }
    }
    expect(total).toBeGreaterThan(0);expect(total).toBeLessThanOrEqual(3000000);
  });
});
