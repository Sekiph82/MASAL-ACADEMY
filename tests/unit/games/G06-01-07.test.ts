import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { games, gamesDir, loadRules, tools } from '../helpers/game-rules';

describe('Pizza İmparatorluğu kuralları', () => {
  if (!games.includes('G06-01-07')) return;
  const R = loadRules('G06-01-07');
  const fresh = (seed = 1) => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });

  it('aynı tohum aynı görevleri üretir (determinizm), farklı tohum farklı', () => {
    expect(JSON.stringify(fresh(3).tasks)).toBe(JSON.stringify(fresh(3).tasks));
    expect(JSON.stringify(fresh(3).tasks)).not.toBe(JSON.stringify(fresh(4).tasks));
  });

  it('V9 içinde tam aynı veri ve adımlar tekrarlanmaz', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const S = fresh(seed);
      for (const unit of [1, 2, 3, 4, 5]) {
        const lvls = R.LEVELS.filter((l: any) => l.unit === unit);
        const keys = lvls.flatMap((l: any) => S.tasks[l.id].map((t: any) => t.v9 ? JSON.stringify([t.data,t.steps]) : JSON.stringify(t.data.order)));
        expect(new Set(keys).size).toBe(keys.length);
      }
    }
  });

  it('birim 4 görevleri matematiksel olarak doğru (EKOK, genişletme, toplam ≤ 1)', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const S = fresh(seed);
      for (const l of R.LEVELS.filter((x: any) => x.unit === 4)) {
        for (const t of S.tasks[l.id]) {
          expect(t.data.L).toBe(t.data.order.reduce((d:number,f:any)=>R.lcm(d,f.b),1));
          t.data.order.forEach((f:any,i:number)=>expect(t.data.nums[i]/t.data.L).toBeCloseTo(f.a/f.b,12));
          if(!t.data.op) continue;
          expect(t.data.sum.a).toBeLessThanOrEqual(t.data.sum.b);
          expect(R.gcd(t.data.simple.a, t.data.simple.b)).toBe(1);
        }
      }
    }
  });

  it('ulaşılabilen her ipucu anahtarı (1-3) tr.json içinde var', () => {
    const tr = JSON.parse(readFileSync(join(gamesDir, 'G06-01-07', 'game', 'i18n', 'tr.json'), 'utf8'));
    const missing = new Set<string>();
    for (let seed = 1; seed <= 10; seed++) {
      const S = fresh(seed);
      for (const l of R.LEVELS) for (const t of S.tasks[l.id]) for (const st of t.steps) for (const n of [1, 2, 3]) {
        const k = st.kind === 'field' ? `hint.${st.id}.${n}` : `hint.${st.kind}${t.unit}.${n}`;
        if (!(k in tr)) missing.add(k);
      }
    }
    expect([...missing]).toEqual([]);
  });

  /** Doğru çözüm yolu: bir görevin her adımını doğru eylemlerle tamamlar. */
  function solveStep(S: any): string[] {
    const st = R.step(S);
    const T = R.task(S);
    if (st.kind === 'cut') return [`cut-${st.expect}`];
    if (st.kind === 'select') {
      const want = st.expect;
      const cur = new Set<number>(S.sel[st.pizza]);
      const acts: string[] = [];
      for (const i of [...cur]) if (cur.size > want) { acts.push(`slice-${st.pizza}-${i}`); cur.delete(i); }
      for (let i = 0; i < S.cut[st.pizza] && cur.size < want; i++) if (!cur.has(i) && R.actions(S).some((a:any)=>a.id==='slice-'+st.pizza+'-'+i)) { acts.push(`slice-${st.pizza}-${i}`); cur.add(i); }
      return [...acts, 'serve'];
    }
    if (st.kind === 'choice') return [`pick-${st.options.find((o: any) => o.correct).id}`];
    if (st.kind === 'judge') return [`judge-${st.expect}`];
    if (st.kind === 'blame') return [`blame-${st.lines.find((l: any) => l.wrong).id}`];
    const fields = R.independent(S) && T.steps.every((x: any) => x.kind === 'field') ? R.fieldSteps(S) : [st];
    const acts: string[] = [];
    for (const f of fields) {
      acts.push(`focus-${f.id}`);
      for (const ch of String(f.expect)) acts.push(`key-${ch}`);
    }
    acts.push('check');
    return acts;
  }
  function play(S: any, id: string) {
    const legal = R.actions(S).map((a: any) => a.id);
    if (!legal.includes(id)) return false;
    R.apply(S, R.actions(S).find((a: any) => a.id === id));
    return true;
  }

  it('V9 001–012 • kaynak, kesim, servis, yanlış deneme ve onarım', () => {
    const path = join(gamesDir,'G06-01-07');
    const source = JSON.parse(readFileSync(join(path,'design/tasks.json'),'utf8'));
    const tr = JSON.parse(readFileSync(join(path,'game/i18n/tr.json'),'utf8'));
    const S = fresh();
    const orders = [[2,1],[4,1],[6,1],[4,1],[8,8],[4,1,8,1],[4,3],[8,5],[6,2],[8,5],[12,7],[6,0]];
    for(const [i,expected] of orders.entries()){
      const t = R.task(S);
      expect(t.id).toBe(source.tasks[i].id);
      expect(tr['ticket'+t.id]).toBe(source.tasks[i].question);
      expect(t.steps.filter((x:any)=>['cut','select'].includes(x.kind)).map((x:any)=>x.expect)).toEqual(expected);
      let count=0;
      while(R.task(S)===t && count++<40){
        const step=R.step(S);
        if(step.kind==='cut'){
          expect(play(S,'cut-3')).toBe(true);
          expect(S.events[0].payload.errorCode).toBe('E_DEN_COUNT');
          expect(R.step(S)).toBe(step);
        }
        for(const a of solveStep(S)) play(S,a);
      }
      expect(S.receipts[t.id].corrected).toBe(true);
      if(![3,5].includes(i)) expect(S.receipts[t.id].values).toMatchObject({num:String(expected[1]),den:String(expected[0])});
    }
    expect(S.receipts['009'].values.rest).toBe('4');
    expect(S.receipts['011'].values.rest).toBe('5');
    expect(S.receipts['005'].values.whole).toBe('1');
  });

  it('013–018 bütün, kalan ve bileşik kesirlerin korunumu',()=>{
    const S=fresh(); S.unlocked=2; R.jumpTo(S,2);
    for(const [i,[n,d]] of [[3,5],[5,5],[7,4],[5,2],[11,8],[17,6]].entries()){
      const t=R.task(S);
      expect(t.id).toBe(String(i+13).padStart(3,'0'));
      const parts=t.data.order.slice(i===4?1:0);
      expect(parts.every((f:any)=>f.b===d && f.a<=d)).toBe(true);
      expect(parts.reduce((a:number,f:any)=>a+f.a,0)).toBe(n);
      for(const id of R.solve(S)){if(R.task(S)!==t)break;expect(play(S,id)).toBe(true);}
      if(t.data.mixed) expect(S.receipts[t.id].values).toEqual({trays:String(Math.floor(n/d)),total:String(n),den:String(d),leftover:String(n%d)});
    }
  });

  it('019–036 seçilen alan sabit kalır, sadeleştirme en küçük paydada biter',()=>{
    const S=fresh();
    for(let li=3;li<6;li++)for(const t of S.tasks[R.LEVELS[li].id]){
      if(t.id==='024'){expect(t.steps[0].options.find((o:any)=>o.correct).id).toBe('10');continue;}
      const {order:[a],target:b,k,reduce}=t.data;
      expect(a.a*b.b).toBe(b.a*a.b);
      expect(reduce ? R.gcd(b.a,b.b) : b.b/a.b).toBe(reduce ? 1 : k);
    }
  });

  it('V9 • her fişte hatalı karar ilerletmez, doğrusu işlem kaydı bırakır',()=>{
    const source = JSON.parse(readFileSync(join(gamesDir,'G06-01-07','design/tasks.json'),'utf8'));
    const tr = JSON.parse(readFileSync(join(gamesDir,'G06-01-07','game/i18n/tr.json'),'utf8'));
    expect(source.levels).toHaveLength(32);
    expect(source.tasks.map((t:any)=>t.id)).toEqual(Array.from({length:200},(_,i)=>String(i+1).padStart(3,'0')));
    expect(source.levels.flatMap((l:any)=>l.taskIds)).toEqual(source.tasks.map((t:any)=>t.id));
    const S=fresh();
    for(const task of source.tasks.slice(0,144)){
      expect(R.task(S).id).toBe(task.id);
      expect(tr['ticket'+task.id]).toBe(task.question);
      expect(R.level(S).n).toBe(task.level);
      const st = R.step(S);
      if(st.kind==='select'){play(S,'serve');}else if(st.kind==='field'){
        play(S,'key-9');play(S,'key-9');play(S,'check');
      }else{
        const wrong=R.actions(S).find((a:any)=>R.tags(S,a).some((x:string)=>x.endsWith(':violate')));
        expect(play(S,wrong.id)).toBe(true);
      }
      expect(S.events.find((e:any)=>e.type==='attempt').payload).toMatchObject({taskId:task.id,correct:false});
      expect(R.step(S)).toBe(st);
      for(const id of R.solve(S)){
        if(R.task(S).id!==task.id)break;
        expect(play(S,id)).toBe(true);
      }
      expect(S.receipts[task.id].corrected).toBe(true);
    }
  });

  it('037–054 tabak sırası ve sıfırdan itibaren işaretler',()=>{
    const S=fresh();
    const paths=[[1],[0,2],[0],[0],[0,1],[1],[0],[0],[1],[1],[0,2],[0],[1],[3],[2,2],[7],[2,3,5],[4,6,5]];
    for(const [i,path] of paths.entries()){
      const t=S.tasks[R.LEVELS[6+Math.floor(i/6)].id][i%6];
      expect(t.steps.filter((x:any)=>x.label&&x.kind==='choice'||x.rank!==undefined)
        .map((x:any)=>Number(x.options.find((o:any)=>o.correct).id))).toEqual(path);
    }
  });

  it('055–066 servis defteri, başlangıca dönüş ve ara stoklar',()=>{
    const S=fresh();
    const paths=[[3],[5],[3,6],[2,5],[3],[3],[3],[4],[2],[8,3],[5],[5]];
    paths.forEach((path,i)=>{
      const t=S.tasks[R.LEVELS[9+Math.floor(i/6)].id][i%6];
      expect(t.steps.filter((x:any)=>x.kind==='select').map((x:any)=>x.expect)).toEqual(path);
      expect(t.steps.find((x:any)=>x.id==='base').expect).toBe(String([5,8,6,7,5,9,8,10,6,12,9,7][i]));
    });
  });

  it('067–084 en küçük ortak payda, genişletme, toplam ve fark',()=>{
    const S=fresh();
    const denominators=[4,6,12,35,12,12,4,6,12,15,6,12,4,12,24,12,10,12];
    const results=[3,5,11,11,6,11,1,7,13,7,3,1];
    denominators.forEach((L,i)=>{
      const t=S.tasks[R.LEVELS[11+Math.floor(i/6)].id][i%6];
      expect(t.data.L).toBe(L);
      t.data.order.forEach((f:any,j:number)=>expect(t.data.nums[j]*f.b).toBe(L*f.a));
      if(i>=6) expect(t.data.sum).toEqual({a:results[i-6],b:L});
    });
  });

  it('V9 kayıtları güncel fişlere taşır, eski pilotu ayrı saklar',()=>{
    const S=fresh();
    play(S,'pick-big');
    delete S.tasks['G06-01-07-L17'];
    const restored=R.migrate(S,fresh());
    expect(restored.si).toBe(1);
    expect(restored.tasks['G06-01-07-L17']).toHaveLength(6);
    expect(R.migrate({old:42},fresh()).legacyPilot).toEqual({old:42});
  });

  it('doğru çözümlerle 17 seviyenin tamamı bitirilebilir ve olaylar tutarlı', () => {
    const S = fresh(7);
    const events: any[] = [];
    let guard = 0;
    while (R.status(S) === 'playing' && guard++ < 5000) {
      for (const a of solveStep(S)) { if (play(S, a)) events.push(...S.events); if (R.status(S) !== 'playing') break; }
    }
    expect(R.status(S)).toBe('won');
    const done = events.filter((e) => e.type === 'level_completed');
    expect(done).toHaveLength(24);
    expect(done.every((e,i) => e.payload.tasksCorrect === e.payload.tasksTotal && e.payload.tasksIndependentCorrect === 0)).toBe(true);
    expect(events.filter((e) => e.type === 'attempt').every((e) => e.payload.correct && e.payload.errorCode === null)).toBe(true);
  });

  it('doğrulama tanığı (solve) oyunu kazanır; izlediği her karar eylemi kurala uyar', () => {
    for (const seed of [1, 3, 7, 42]) {
      const S = fresh(seed);
      const route = R.solve(S);
      expect(route[0]).toBe('pick-big');
      expect(route.length).toBeLessThan(JSON.parse(readFileSync(join(gamesDir,'G06-01-07','ga.json'),'utf8')).playtest.maxSteps);
      for (const id of route) {
        const a = R.actions(S).find((x: any) => x.id === id);
        expect(a, id).toBeTruthy();
        const tags = R.tags(S, a);
        expect(tags.every((t: string) => t.endsWith(':follow')), `${id} ${tags}`).toBe(true);
        R.apply(S, a);
      }
      expect(R.status(S)).toBe('won');
    }
  });

  it('yanlış rakam, yanlış bıçak ve yanlış seçenek kural ihlali olarak etiketlenir', () => {
    const S = fresh(2);
    const wrongPick = R.actions(S).find((a: any) => a.type === 'pick' && !R.goodActions(S).has(a.id));
    expect(R.tags(S, wrongPick)[0]).toMatch(/:violate$/);
    let guard = 0;
    while (R.step(S).kind !== 'cut' && guard++ < 50) R.apply(S, R.actions(S).find((a: any) => R.goodActions(S).has(a.id)));
    const wrongCut = R.actions(S).find((a: any) => a.type === 'cut' && !R.goodActions(S).has(a.id));
    expect(R.tags(S, wrongCut)).toEqual(['K1:violate']);
  });

  it('rastgele oyunda üretilen her hata kodu o seviyenin manifest listesinde', () => {
    const manifest = JSON.parse(readFileSync(join(gamesDir, 'G06-01-07', 'masal.json'), 'utf8'));
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
    const stray = new Set<string>();
    for (let seed = 1; seed <= 6; seed++) {
      const t = tools(seed * 31);
      for (let li = 0; li < R.LEVELS.length; li++) {
        const S = fresh(seed);
        S.unlocked = li; R.jumpTo(S, li);
        for (let n = 0; n < 400 && R.status(S) === 'playing' && S.li === li; n++) {
          const acts = R.actions(S).filter((a: any) => a.id !== 'listen');
          R.apply(S, t.pick(acts));
          for (const e of S.events) if (e.type === 'attempt' && e.payload.errorCode && !declared.get(e.payload.levelId)?.has(e.payload.errorCode)) stray.add(`${e.payload.levelId}:${e.payload.errorCode}`);
        }
      }
    }
    expect([...stray]).toEqual([]);
  });

  it('075 • 24 ortak paydasıyla tutarlı genişletme ve 11/12 servis',()=>{
    const S=fresh(); S.unlocked=12; R.jumpTo(S,12);
    for(const action of R.solve(S)){if(R.task(S).id==='075')break;play(S,action);}
    for(const input of [24,6,18,4,4,22,24,11,12]){
      for(const digit of String(input)) expect(play(S,'key-'+digit)).toBe(true);
      play(S,'check');
      expect(S.events[0].payload.correct).toBe(true);
    }
    expect(R.step(S).expect).toBe(11);
    for(const action of solveStep(S))play(S,action);
    expect(S.receipts['075'].values.rnum).toBe('22');
  });

  it('069: paydaları toplamak E_DEN_SUM, ortak ama en küçük olmayan kat E_LCM verir', () => {
    const S = fresh(5);
    expect(R.jumpTo(S, 0)).toBe(true);
    S.unlocked = 11; R.jumpTo(S, 11);
    for(const action of R.solve(S)){if(R.task(S).id==='069')break;play(S,action);}
    const T = R.task(S);
    const [p, q] = T.data.order;
    play(S, 'focus-lcm');
    for (const ch of String(p.b + q.b)) play(S, `key-${ch}`);
    play(S, 'check');
    expect(S.events.find((e: any) => e.type === 'attempt').payload.errorCode).toBe(p.b + q.b === T.data.L ? null : 'E_DEN_SUM');
    S.values.lcm = String(T.data.L * 2);
    play(S, 'check');
    expect(S.events.find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_LCM');
  });

  it('121–144 bölüm, kalan ve tanımsız durum',()=>{
    const S=fresh();
    const expected=[[1,4],[1,4],[5,12],[1,6],[1,4],[3,8],[2,1],[8,1],[4,1],[8,1],[6,1],[8,1],[6,1],[4,1],[5,2],[7,2],[3,2],[6,1],[8,3],[4,1],[5,4],[6,1],[1,1],[0,0]];
    expected.forEach(([a,b],i)=>{
      const t=S.tasks[R.LEVELS[20+Math.floor(i/6)].id][i%6];
      const {stock,full,size,rest,top,bot}=t.data;
      expect(stock).toBe(full*size+rest);
      if(!b){expect(bot).toBe(0);expect(t.steps.every((s:any)=>s.kind==='choice')).toBe(true);return;}
      expect(top*b).toBe(a*bot);expect(rest).toBeLessThan(size);
    });
  });

  it('103–120 porsiyonları kaynak sonuçlarıyla çapraz çarpar',()=>{
    const S=fresh();
    const expected=[[3,4],[8,3],[9,4],[6,1],[8,1],[10,3],[1,4],[1,2],[1,2],[1,2],[8,35],[1,2],[1,2],[3,4],[3,2],[15,4],[1,4],[5,9]];
    expected.forEach(([a,b],i)=>{
      const {top,bot}=S.tasks[R.LEVELS[17+Math.floor(i/6)].id][i%6].data;
      expect(top*b).toBe(a*bot);
    });
  });

  it('085–102 tam sayılı işlemler ve paketleme',()=>{
    const S=fresh();
    const ratios=[[17,12],[19,12],[23,12],[3,2],[11,6],[5,12],[15,4],[17,4],[9,2],[4,1],[22,5],[49,12],[5,2],[5,3],[21,8],[7,4],[23,12],[3,2]];
    ratios.forEach(([a,b],i)=>{
      const t=S.tasks[R.LEVELS[14+Math.floor(i/6)].id][i%6];
      expect((t.data.whole*t.data.L+t.data.rest)*b).toBe(a*t.data.L);
      expect(t.data.rest).toBeLessThan(t.data.L);
    });
  });

  it('Ölçek hatası ve yardımlı performans ayrı kaydedilir',()=>{
    const S=fresh();S.unlocked=12;R.jumpTo(S,12);
    for(const a of ['hint','key-4','check','key-2','check','key-1','check'])play(S,a);
    expect(S.events[0].payload.errorCode).toBe('E_SCALE_NUM');
    for(const a of R.solve(S)){if(R.task(S).id!=='073')break; play(S,a);}
    expect(S.receipts['073'].hints).toBe(1);
    expect(S.levelRun.independent).toBe(0);
  });

  it('300 rastgele eylemle birim tamamlanmaz', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const S = fresh(seed); S.unlocked = 15; R.jumpTo(S, 15);
      const tl = tools(seed * 97);
      for (let i = 0; i < 300; i++) {
        const acts = R.actions(S);
        R.apply(S, acts[tl.int(0, acts.length - 1)]);
      }
      expect(S.li).toBe(15);
      expect(S.levelRun.independent).toBe(0);
    }
  });
});
