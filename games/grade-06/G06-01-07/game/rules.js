// Pizza İmparatorluğu — saf kurallar (DOM yok, Math.random yok, Date yok).
// Game-Anything kernel sözleşmesi: init/actions/apply/status/progress/phase/tags/env.
// V9 çalışma fişleri design/tasks.json kaynağıyla test edilir.
// Öğrenme mekaniğin içindedir: dilim kesme/seçme işlemin anlamını, defter adımları yöntemi ölçer.
(() => {
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => (a * b) / gcd(a, b);
  const GAME = 'G06-01-07';
  const LV = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;

  // Seviye tablosu: birim, aşama (DEEP_LEARNING.md), görev sayısı, yardım politikası.
  const LEVELS = [
    { n: 1, unit: 1, phase: 'model', count: 6 },
    { n: 2, unit: 1, phase: 'guided', count: 6 },
    { n: 3, unit: 1, phase: 'guided', count: 6 },
    { n: 4, unit: 2, phase: 'guided', count: 6 },
    { n: 5, unit: 2, phase: 'model', count: 6 },
    { n: 6, unit: 2, phase: 'guided', count: 6 },
    { n: 7, unit: 3, phase: 'guided', count: 6 },
    { n: 8, unit: 3, phase: 'guided', count: 6 },
    { n: 9, unit: 3, phase: 'guided', count: 6 },
    { n: 10, unit: 3, phase: 'guided', count: 6 },
    { n: 11, unit: 3, phase: 'guided', count: 6 },
    { n: 12, unit: 4, phase: 'guided', count: 6 },
    { n: 13, unit: 4, phase: 'guided', count: 6 },
    { n: 14, unit: 4, phase: 'guided', count: 6 },
    { n: 15, unit: 5, phase: 'guided', count: 6 },
    { n: 16, unit: 5, phase: 'partial', count: 6 },
    { n: 17, unit: 5, phase: 'partial', count: 6 },
    { n: 18, unit: 6, phase: 'guided', count: 6 },
    { n: 19, unit: 6, phase: 'guided', count: 6 },
    { n: 20, unit: 6, phase: 'guided', count: 6 },
    { n: 21, unit: 7, phase: 'partial', count: 6 },
    { n: 22, unit: 7, phase: 'partial', count: 6 },
    { n: 23, unit: 7, phase: 'partial', count: 6 },
    { n: 24, unit: 7, phase: 'partial', count: 6 },
  ].map((l) => ({ ...l, id: LV(l.n) }));

  // Hata kodu → öğretici seviye (ACADEMIC_TRANSFER.md §10). masal.json ile aynı tutulur.
  const ERROR_TO_LEVEL = {
    E_SHARE: LV(21), E_MEASURE: LV(22), E_RECIP: LV(23), E_ZERO: LV(24),
    E_AREA: LV(19), E_REPEAT: LV(18), E_PRODUCT: LV(20),
    E_DEN_COUNT: LV(2), E_NUM_COUNT: LV(2), E_SWAP: LV(2), E_CONCEPT_DEN: LV(1),
    E_WHOLE: LV(15), E_MIXED: LV(16), E_BORROW: LV(17),
    E_INVERSE: LV(10), E_REMOVE: LV(11),
    E_ORDER: LV(7), E_MATCH: LV(8), E_MARK: LV(9),
    E_UNEQUAL: LV(1), E_PARTWHOLE: LV(3),
    E_NOT_EQUIV: LV(4), E_CONCEPT_EQ: LV(4), E_NOT_COMMON: LV(6), E_REDUCE: LV(6), E_REDUCE_NUM_ONLY: LV(6),
    E_DEN_SUM: LV(11), E_ADD_NUM: LV(10), E_CONCEPT_ADD: LV(9),
    E_UNLIKE_PARTS: LV(13), E_LCM: LV(12), E_NOT_MULTIPLE: LV(12), E_SCALE_DEN: LV(12), E_SCALE_NUM: LV(12), E_METHOD: LV(14),
  };

  const CUTS = [2, 3, 4, 5, 6, 8, 9, 10, 12];

  // ---------------------------------------------------------------- görev üretimi
  // Her görev: { id, unit, kind, rep ('round'|'tray'), data, steps[] }.
  // Adım türleri: cut, select, field, choice, blame, judge.
  function fr(a, b) { return { a, b }; }

  function u1Fractions(t, n) {
    const pool = [];
    for (const b of [2, 3, 4, 5, 6, 8, 10, 12]) for (let a = 1; a < b; a++) pool.push(fr(a, b));
    return shuffle(t, pool).slice(0, n);
  }
  function shuffle(t, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = t.int(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function cutStep(pizza, b) { return { kind: 'cut', id: 'cut', pizza, expect: b }; }
  function selectStep(pizza, a) { return { kind: 'select', id: 'select', pizza, expect: a }; }
  function field(id, expect, label, extra = {}) { return { kind: 'field', id, expect: String(expect), label, ...extra }; }
  function choice(id, options, prompt) { return { kind: 'choice', id, options, prompt }; }

  function taskU1(level, f, i, t) {
    const rep = level.phase === 'independent' && i % 2 ? 'tray' : 'round';
    const base = { id: `${level.id}-T${i + 1}`, unit: 1, rep, data: { order: [f] } };
    if (level.phase === 'model') {
      return { ...base, kind: 'concept', steps: [
        choice('predict', shuffle(t, [
          { id: 'big', text: 'predict.fewer', correct: true },
          { id: 'small', text: 'predict.more', correct: false, error: 'E_CONCEPT_DEN' },
        ]), { key: 'prompt.predict', vars: { b: f.b, b2: f.b * 2 > 12 ? f.b + 1 : f.b * 2 } }),
        cutStep(0, f.b), selectStep(0, f.a),
        choice('explain', shuffle(t, [
          { id: 'ok', text: 'explain.u1.ok', correct: true },
          { id: 'den', text: 'explain.u1.den', correct: false, error: 'E_CONCEPT_DEN' },
          { id: 'size', text: 'explain.u1.size', correct: false, error: 'E_UNEQUAL' },
        ]), { key: 'prompt.explain' }),
      ] };
    }
    if (level.phase === 'diagnostic') {
      // i=0: eş olmayan kesim; i=1: pay/bütün karışıklığı; i=2: eş kesim (doğru iddia)
      if (i === 1) {
        const rest = f.b - f.a;
        return { ...base, kind: 'blame', data: { order: [f], apprentice: { a: f.a, b: rest } }, steps: [
          { kind: 'blame', id: 'blame', lines: [
            { id: 'cut', text: 'blame.u1.cut', vars: { b: f.b }, wrong: false },
            { id: 'pick', text: 'blame.u1.pick', vars: { a: f.a }, wrong: false },
            { id: 'write', text: 'blame.u1.write', vars: { a: f.a, r: rest }, wrong: true, error: 'E_PARTWHOLE' },
          ] },
          field('den', f.b, 'field.den'),
        ] };
      }
      const equal = i === 2;
      return { ...base, kind: 'judge', rep: 'round', data: { order: [f], unequal: !equal }, steps: [
        { kind: 'judge', id: 'judge', expect: equal ? 'yes' : 'no', error: 'E_UNEQUAL', claim: { a: 1, b: f.b } },
        choice('why', shuffle(t, equal ? [
          { id: 'same', text: 'why.same', correct: true },
          { id: 'count', text: 'why.count', correct: false, error: 'E_UNEQUAL' },
        ] : [
          { id: 'size', text: 'why.size', correct: true },
          { id: 'count', text: 'why.count', correct: false, error: 'E_UNEQUAL' },
        ]), { key: 'prompt.why' }),
      ] };
    }
    // guided / independent
    return { ...base, kind: 'make', steps: [cutStep(0, f.b), selectStep(0, f.a), field('num', f.a, 'field.num'), field('den', f.b, 'field.den')] };
  }

  function u2Pairs(t, n) {
    const pool = [];
    for (const b of [4, 6, 8, 9, 10, 12]) for (let a = 1; a < b; a++) {
      const g = gcd(a, b);
      if (g > 1) pool.push({ a, b, k: g, sa: a / g, sb: b / g });
    }
    return shuffle(t, pool).slice(0, n);
  }
  function taskU2(level, p, i, t) {
    const base = { id: `${level.id}-T${i + 1}`, unit: 2, rep: level.phase === 'independent' && i % 2 ? 'tray' : 'round', data: { order: [fr(p.a, p.b)], target: fr(p.sa, p.sb) } };
    if (level.phase === 'model') {
      return { ...base, kind: 'equiv', steps: [
        cutStep(1, p.sb), selectStep(1, p.sa),
        choice('explain', shuffle(t, [
          { id: 'ok', text: 'explain.u2.ok', correct: true },
          { id: 'big', text: 'explain.u2.big', correct: false, error: 'E_CONCEPT_EQ' },
          { id: 'sub', text: 'explain.u2.sub', correct: false, error: 'E_NOT_EQUIV' },
        ]), { key: 'prompt.explain' }),
      ] };
    }
    if (level.phase === 'diagnostic') {
      const wrongNum = p.sa === p.a ? p.a : p.a / p.k; // yalnız payı bölme
      return { ...base, kind: 'blame', data: { ...base.data, apprentice: { a: wrongNum, b: p.b } }, steps: [
        { kind: 'blame', id: 'blame', lines: [
          { id: 'factor', text: 'blame.u2.factor', vars: { k: p.k }, wrong: false },
          { id: 'num', text: 'blame.u2.num', vars: { a: p.a, k: p.k, r: p.a / p.k }, wrong: false },
          { id: 'den', text: 'blame.u2.den', vars: { b: p.b }, wrong: true, error: 'E_REDUCE_NUM_ONLY' },
        ] },
        field('sden', p.sb, 'field.sden'),
      ] };
    }
    const steps = level.phase === 'guided'
      ? [field('factor', p.k, 'field.factor', { factorOf: [p.a, p.b] }), field('snum', p.sa, 'field.snum'), field('sden', p.sb, 'field.sden'), cutStep(1, p.sb), selectStep(1, p.sa)]
      : [field('factor', p.k, 'field.factor', { factorOf: [p.a, p.b], anyCommon: true }), field('snum', p.sa, 'field.snum'), field('sden', p.sb, 'field.sden')];
    return { ...base, kind: 'reduce', steps };
  }

  function u3Pairs(t, n) {
    const pool = [];
    for (const b of [3, 4, 5, 6, 7, 8, 9, 10, 12]) for (let a = 1; a < b; a++) for (let c = 1; a + c <= b; c++) pool.push({ b, a, c });
    return shuffle(t, pool).slice(0, n);
  }
  function taskU3(level, p, i, t) {
    const base = { id: `${level.id}-T${i + 1}`, unit: 3, rep: level.phase === 'independent' && i % 2 ? 'tray' : 'round', data: { order: [fr(p.a, p.b), fr(p.c, p.b)] } };
    if (level.phase === 'model') {
      return { ...base, kind: 'combine', steps: [
        selectStep(0, p.a + p.c),
        choice('explain', shuffle(t, [
          { id: 'ok', text: 'explain.u3.ok', correct: true },
          { id: 'den', text: 'explain.u3.den', correct: false, error: 'E_CONCEPT_ADD' },
        ]), { key: 'prompt.explain' }),
      ] };
    }
    if (level.phase === 'diagnostic') {
      return { ...base, kind: 'blame', data: { ...base.data, apprentice: { a: p.a + p.c, b: p.b * 2 } }, steps: [
        { kind: 'blame', id: 'blame', lines: [
          { id: 'num', text: 'blame.u3.num', vars: { a: p.a, c: p.c, s: p.a + p.c }, wrong: false },
          { id: 'den', text: 'blame.u3.den', vars: { b: p.b, d: p.b * 2 }, wrong: true, error: 'E_DEN_SUM' },
        ] },
        field('rden', p.b, 'field.rden'),
      ] };
    }
    return { ...base, kind: 'addsame', steps: [field('rnum', p.a + p.c, 'field.rnum'), field('rden', p.b, 'field.rden', { denSum: p.b * 2 })] };
  }

  function u4Pairs(t, n) {
    const pool = [];
    const D = [2, 3, 4, 5, 6, 8, 9, 10, 12];
    for (const b of D) for (const d of D) {
      if (b >= d) continue;
      const L = lcm(b, d);
      // Pizza yalnız bıçak sırasındaki sayılara kesilebilir; dokunma alanları 48 px altına düşmesin diye L ≤ 12.
      // L === d (ör. 1/2 + 1/4) tek tarafı genişletme durumudur; EKOK yine paydalardan büyük olanıdır.
      if (L > 12 || !CUTS.includes(L)) continue;
      for (let a = 1; a < b; a++) for (let c = 1; c < d; c++) {
        if (gcd(a, b) !== 1 || gcd(c, d) !== 1) continue;
        if (a * d + c * b > b * d) continue; // toplam ≤ 1 (1'i aşan sonuç birim 6)
        pool.push({ a, b, c, d, L });
      }
    }
    return shuffle(t, pool).slice(0, n);
  }
  function taskU4(level, p, i, t) {
    const { a, b, c, d, L } = p;
    const n1 = a * (L / b), n2 = c * (L / d), s = n1 + n2, g = gcd(s, L);
    const base = { id: `${level.id}-T${i + 1}`, unit: 4, rep: level.phase === 'independent' && i % 2 ? 'tray' : 'round', data: { order: [fr(a, b), fr(c, d)], L, n1, n2, sum: fr(s, L), simple: fr(s / g, L / g) } };
    if (level.phase === 'model') {
      return { ...base, kind: 'unlike', steps: [
        choice('canadd', shuffle(t, [
          { id: 'no', text: 'canadd.no', correct: true },
          { id: 'yes', text: 'canadd.yes', correct: false, error: 'E_UNLIKE_PARTS' },
        ]), { key: 'prompt.canadd' }),
        cutStep(2, L),
        choice('explain', shuffle(t, [
          { id: 'ok', text: 'explain.u4.ok', correct: true },
          { id: 'sum', text: 'explain.u4.sum', correct: false, error: 'E_DEN_SUM' },
          { id: 'any', text: 'explain.u4.any', correct: false, error: 'E_UNLIKE_PARTS' },
        ]), { key: 'prompt.explain' }),
      ] };
    }
    if (level.phase === 'diagnostic') {
      const kind = i % 3; // 0: payda toplama, 1: pay genişletilmemiş, 2: payları toplama hatası
      const lines = kind === 0 ? [
        { id: 'den', text: 'blame.u4.densum', vars: { b, d, x: b + d }, wrong: true, error: 'E_DEN_SUM' },
        { id: 'num', text: 'blame.u4.numsum', vars: { a, c, x: a + c }, wrong: false },
      ] : kind === 1 ? [
        { id: 'lcm', text: 'blame.u4.lcm', vars: { b, d, L }, wrong: false },
        { id: 'scale', text: 'blame.u4.noscale', vars: { a, b, L, n2 }, wrong: true, error: 'E_SCALE_NUM' },
        { id: 'add', text: 'blame.u4.add', vars: { x: a + n2, L }, wrong: false },
      ] : [
        { id: 'lcm', text: 'blame.u4.lcm', vars: { b, d, L }, wrong: false },
        { id: 'scale', text: 'blame.u4.scale', vars: { a, b, n1, c, d, n2, L }, wrong: false },
        { id: 'add', text: 'blame.u4.badadd', vars: { x: n1 + n2 + 1, L }, wrong: true, error: 'E_ADD_NUM' },
      ];
      return { ...base, kind: 'blame', steps: [{ kind: 'blame', id: 'blame', lines }, field('rnum', s, 'field.rnum', { scaled: true }), field('rden', L, 'field.rden')] };
    }
    if (level.phase === 'guided') {
      return { ...base, kind: 'adddiff', steps: [
        field('lcm', L, 'field.lcm', { lcmOf: [b, d], least: true }),
        field('k1', L / b, 'field.k1', { vars: { b } }), field('k2', L / d, 'field.k2', { vars: { d } }),
        field('n1', n1, 'field.n1', { vars: { a } , origNum: a }), field('n2', n2, 'field.n2', { vars: { c }, origNum: c }),
        field('rnum', s, 'field.rnum'), field('rden', L, 'field.rden', { denSum: b + d }),
        cutStep(2, L), selectStep(2, s),
      ] };
    }
    // bağımsız: boş defter; her ortak kat kabul, yöntem tutarlılığı denetlenir
    return { ...base, kind: 'adddiff-free', steps: [
      field('lcm', L, 'field.common', { lcmOf: [b, d], least: false }),
      field('n1', n1, 'field.n1free', { dep: 'lcm', num: a, den: b }), field('n2', n2, 'field.n2free', { dep: 'lcm', num: c, den: d }),
      field('rnum', s, 'field.rnum', { dep: 'sum' }), field('rden', L, 'field.rden', { dep: 'lcm', denSum: b + d }),
      // sonuç her zaman en sade hâliyle de yazılır: öğrenci sadeleşip sadeleşmediğine kendisi karar verir
      field('fnum', s / g, 'field.fnum', { dep: 'simple' }), field('fden', L / g, 'field.fden', { dep: 'simple' }),
    ] };
  }

  // V9. Kesimler servis edilen miktardan ayrı ölçülür. Aynı model farklı bir amaçla
  // kullanılabilir (008 malzeme, 010 çırağın hatasını düzeltme).
  function openingOrders(t) {
    const fraction = (a,b) => [field('num',a,'field.num'),field('den',b,'field.den')];
    const portion = (a,b,p=0) => [cutStep(p,b), selectStep(p,a)];
    const reason = (name, error) => choice(name, shuffle(t, [
      {id:'left', text:name+'A', correct:true},
      {id:'right', text:name+'B', correct:false, error}
    ]), {key:name+'Q'});
    const order = (id,a,b,steps,data={}) => ({
      id, unit:1, rep:'round', kind:'concept', v9:true,
      data:{order:[fr(a,b)], ...data}, steps
    });
    // Sol pizza siparişin değişmeyen büyüklüğünü gösterir.
    // Sağ pizza öğrencinin çarpanına göre yeniden kesilir.
    const transform = (id,a,b,k) => {
      const reduce = Number(id)>=31;
      const factor = reduce ? 1/k : k;
      const c = Math.round(a*factor), d = Math.round(b*factor);
      const steps = [];
      if (id==='029' || id==='035') steps.push(reason('both','E_REDUCE_NUM_ONLY'));
      if (id==='036') steps.push(field('midN',12,'field.midN'),field('midD',18,'field.midD'),field('nextDiv',6,'field.nextDiv'));
      if (Number(id)>=25) steps.push(field(reduce?'group':'split', k, reduce?'field.group':'field.split'));
      else steps.push(cutStep(1,d));
      steps.push(field('newD',d,'field.newD'),field('newN',c,'field.newN'));
      if(d>12) steps.push(field('packs',a,'field.packs'),field('singles',0,'field.singles'));
      else steps.push(selectStep(1,c));
      if (['019','022','023'].includes(id)) steps.push(reason('sameArea','E_CONCEPT_EQ'));
      return { ...order(id,a,b,steps,{target:fr(c,d),change:true,reduce,k}), unit:2 };
    };
    function sortPlates(id, pairs, descending=false) {
      const order = pairs.map(([n,d])=>fr(n,d));
      const ranked = order.map((_,i)=>i).sort((i,j)=>
        (order[i].a*order[j].b-order[j].a*order[i].b)*(descending?-1:1));
      const steps=[];
      if(+id>=43){
        const common=order.reduce((v,f)=>lcm(v,f.b),1);
        steps.push(field('common',common,'field.common'));
        order.forEach((f,i)=>steps.push(field('scaled'+i,f.a*common/f.b,['field.scaled0','field.scaled1','field.scaled2'][i])));
      }
      for(let rank=0;rank<ranked.length-1;rank++){
        const options=ranked.slice(rank).sort((a,b)=>a-b).map(i=>({
          id:String(i),correct:i===ranked[rank],error:'E_ORDER',text:'plate'
        }));
        steps.push({...choice('rank'+rank,options,{key:descending?'largest':'smallest'}),rank});
      }
      if(id==='042') steps.push(reason('sizeRule','E_ORDER'));
      return {id,unit:3,rep:'round',kind:'sort',v9:true,data:{order,descending},steps};
    }
    function ruler(id, divisions, marks, end=1) {
      const steps=marks.map(([label,tick],i)=>({
        ...choice('mark'+i,Array.from({length:divisions*end+1},(_,j)=>({
          id:String(j),text:'tick',correct:tick===j,error:'E_MARK'
        })),{key:'place'}), label
      }));
      if(id==='051') steps.push(reason('samePoint','E_MARK'));
      if(id==='052') steps.push(field('fullUnits',1,'field.fullUnits'),field('extraTicks',3,'field.extraTicks'));
      if(id==='054') steps.push(field('betweenN',5,'field.betweenN'),field('betweenD',8,'field.betweenD'));
      return {id,unit:3,rep:'round',kind:'ruler',v9:true,data:{order:[],divisions,end},steps};
    }
    function ledger(id,b,start,changes,extra={}) {
      let amount=start;
      const steps=[];
      if(extra.diagnose) steps.push(reason('keepSize','E_DEN_SUM'));
      if(extra.inverse) steps.push(reason(extra.inverse,'E_INVERSE'));
      for (const [i,delta] of changes.entries()) {
        amount+=delta;
        steps.push({...selectStep(0,amount),id:'move'+i,delta});
      }
      steps.push(field('balance',amount,'field.balance'),field('base',b,'field.base'));
      const k=gcd(amount,b);
      if(k>1) steps.push(field('reducedN',amount/k,'field.reducedN'),field('reducedD',b/k,'field.reducedD'));
      if(id==='055'||id==='061') steps.push(reason('keepSize','E_DEN_SUM'));
      return {id,unit:3,kind:'ledger',v9:true,rep:'round',steps,
        data:{order:[fr(start,b)],changes,...extra}};
    }
    function assemble(id,pairs,op) {
      const order=pairs.map(([a,b])=>fr(a,b));
      const L=order.reduce((v,f)=>lcm(v,f.b),1);
      const nums=order.map(f=>f.a*(L/f.b));
      const steps=[];
      if(id==='072'||id==='078')steps.push(reason('multiples','E_DEN_SUM'));
      steps.push(field('lcm',L,id==='069'?'field.lcm':'field.anyCommon',{lcmOf:order.map(f=>f.b),least:id==='069'}));
      order.forEach((f,i)=>{
        const pos=i+1;
        steps.push(field('k'+pos,L/f.b,'field.factorAt',{vars:{pos,base:f.b}}));
        steps.push(field('n'+pos,nums[i],'field.nAt',{vars:{pos,top:f.a},origNum:f.a}));
      });
      const data={order,L,nums,op};
      if(op){
        const amount=nums.slice(1).reduce((a,n)=>a+op*n,nums[0]);
        const divisor=gcd(amount,L);
        data.sum=fr(amount,L);data.simple=fr(amount/divisor,L/divisor);
        steps.push(field('rnum',amount,'field.rnum'),field('rden',L,'field.rden'));
        steps.push(field('fnum',amount/divisor,'field.fnum',{dep:'simple'}),field('fden',L/divisor,'field.fden',{dep:'simple'}));
        steps.push(selectStep(0,amount));
      }else steps.push(reason('unitSize','E_UNLIKE_PARTS'));
      return {id,unit:4,kind:'assemble',v9:true,rep:'round',data,steps};
    }
    function batch(id,pairs,op=1){
      const order=pairs.map(([a,b])=>fr(a,b));
      const L=order.reduce((v,f)=>lcm(v,f.b),1);
      const nums=order.map(f=>f.a*(L/f.b));
      const amount=nums.slice(1).reduce((v,x)=>v+op*x,nums[0]);
      const g=gcd(amount,L),whole=Math.floor(amount/L),rest=amount%L;
      const steps=[];
      if(id==='102')steps.push(reason('borrow','E_BORROW'));
      order.forEach(({a,b},i)=>{
        if(a>b && b!==1 && id!=='089')steps.push(field('improper'+i,a,'field.improper',{vars:{i:i+1,b}}));
      });
      if(order.length>1){
        steps.push(field('lcm',L,'field.lcm',{lcmOf:order.map(f=>f.b),least:true}));
        nums.forEach((n,i)=>steps.push(field('n'+(i+1),n,'field.nAt',{vars:{pos:i+1,top:order[i].a}})));
        steps.push(field('rnum',amount,'field.rnum'),field('rden',L,'field.rden'));
      }
      if(id==='096')steps.push(field('wholeSum',3,'field.wholeSum'),field('partsSum',13,'field.partsSum'));
      steps.push(field('trays',whole,'field.trays'),field('leftover',rest,'field.leftover'));
      if(g>1)steps.push(field('fnum',amount/g,'field.fnum',{dep:'simple'}),field('fden',L/g,'field.fden',{dep:'simple'}));
      if(id==='085')steps.push(field('capacity',Math.ceil(amount/L),'field.capacity'));
      steps.push({...selectStep(0,whole),id:'box'});
      if(rest)steps.push({...selectStep(1,rest),id:'portion'});
      return {id,unit:5,v9:true,kind:'batch',rep:'round',data:{order,L,op,nums,whole,rest,sum:fr(amount,L)},steps};
    }
    function product(id,a,b,c,d) {
      const repeat=d===1, bulk=b===1, steps=[];
      const kind=repeat?'repeat':bulk?'bulk':'area';
      const add=(key,n)=>steps.push(field(key,n,'field.'+key));
      if(id==='108')steps.push(reason('copySize','E_REPEAT'));
      if(id==='114')steps.push(reason('overlap','E_AREA'));
      if(id==='120')steps.push(reason('estimate','E_AREA'));
      if(id==='115'){add('cancelSeven',7);add('cancelFour',4);}
      if(a>b && !bulk)add('convertTop',a);
      if(bulk)add('inGroup',a/d);
      const cut=repeat?Array(c).fill(Math.max(a,b)):bulk?[d]:[Math.max(a,b),d];
      const picks=repeat?Array(c).fill(a):bulk?[c]:[a,c];
      picks.forEach((n,p)=>steps.push({...selectStep(p,n),id:kind+p}));
      let top=a*c,bot=b*d;
      add('productTop',top);
      if(!bulk)add('productBottom',bot);
      if(id==='119'){add('halfCells',top/2);top/=2;}
      const g=gcd(top,bot);
      if(g>1){add('reducedTop',top/g);add('reducedBottom',bot/g);}
      if(id==='105'){add('fullCount',Math.floor(top/bot));add('extraCount',(top%bot)/g);}
      return {id,unit:6,v9:true,kind,rep:'tray',data:{order:[fr(a,b),fr(c,d)],cut,top,bot},steps};
    }
    function divide(id,a,b,c,d){
      const share=+id<=126;
      const steps=[],add=(k,n)=>steps.push(field(k,n,'field.'+k));
      const L=share?b*c:lcm(b,d), stock=a*L/b, size=share?a:c*L/d;
      const full=size?Math.floor(stock/size):0;
      const rest=size?stock%size:stock;
      const top=a*d,bot=b*c,g=gcd(top,bot);
      if(id==='126')steps.push(reason('halfWrong','E_SHARE'));
      if(id==='132')steps.push(reason('smallUnit','E_MEASURE'));
      if(id==='138')steps.push(reason('flipWrong','E_RECIP'));
      if(id==='142'||id==='125')add('convertTop',a);
      if(id==='140'){add('fourTop',3);add('fourBottom',2);}
      if(id==='143'){add('oneTop',3);add('oneBottom',4);}
      if(!size){
        steps.push(reason('emptyScoop','E_ZERO'),reason('reverseZero','E_ZERO'));
      }else if(share){
        add('subdivide',L);
        for(let p=0;p<c;p++)steps.push({...selectStep(p,a),id:'guest'+p});
      }else{
        add('stockUnits',stock);add('perPack',size);
        steps.push({...selectStep(0,full),id:'pack'});
        if(rest)add('restStock',rest);
        if(id==='139'||id==='138'){add('flipTop',d);add('flipBottom',c);}
      }
      if(size){
        add('quotTop',top/g);add('quotBottom',bot/g);
        if(id==='143')steps.push(reason('sameUnit','E_MEASURE'));
      }
      return {id,unit:7,v9:true,kind:share?'share':'measure',rep:'tray',steps,
        data:{order:[fr(a,b),fr(c,d)],stock,L,size,full,rest,top,bot,cut:share?Array(c).fill(a+1):[Math.max(full+1,4)]}};
    }
    const predict = taskU1(LEVELS[0],fr(1,2),0,t).steps[0];
    const rest = n => field('rest',n,'field.rest');
    const trays = (id,a,b) => {
      const whole = Math.floor(a/b);
      const steps = [field('trays',whole,'field.trays')];
      const orderList = [];
      for(let i=0;i<=whole;i++){
        const n = i===whole ? a%b : b;
        orderList.push(fr(n,b));
        steps.push(...portion(n,b,i));
      }
      steps.push(field('total',a,'field.total'),field('den',b,'field.den'),field('leftover',a%b,'field.leftover'));
      return order(id,a,b,steps,{order:orderList,mixed:true});
    };
    return [
      order('001',1,2,[predict,...portion(1,2),...fraction(1,2),reason('share','E_UNEQUAL')]),
      order('002',1,4,[...portion(1,4),...fraction(1,4)]),
      order('003',1,6,[...portion(1,6),...fraction(1,6)]),
      order('004',1,4,[{kind:'judge',id:'judge',expect:'no',error:'E_UNEQUAL',claim:fr(1,4)},cutStep(0,4),selectStep(0,1),reason('equal','E_UNEQUAL')],{unequal:true}),
      order('005',8,8,[...portion(8,8),...fraction(8,8),field('whole',1,'field.whole')]),
      order('006',1,4,[...portion(1,4),...portion(1,8,1),reason('compare','E_CONCEPT_DEN')],{order:[fr(1,4),fr(1,8)]}),
      order('007',3,4,[...portion(3,4),...fraction(3,4)]),
      order('008',5,8,[...portion(5,8),...fraction(5,8)],{topping:'mushroom'}),
      order('009',2,6,[...portion(2,6),...fraction(2,6),rest(4),field('restDen',6,'field.restDen')],{topping:'cheese'}),
      order('010',5,8,[reason('apprentice','E_SWAP'),...portion(5,8),...fraction(5,8)],{initial:5}),
      order('011',7,12,[...portion(7,12),...fraction(7,12),rest(5),field('restDen',12,'field.restDen')]),
      order('012',0,6,[...portion(0,6),...fraction(0,6),reason('zero','E_PARTWHOLE')]),
      order('013',3,5,[...portion(3,5),reason('less','E_PARTWHOLE')]),
      order('014',5,5,[...portion(5,5),field('whole',1,'field.whole')]),
      trays('015',7,4),trays('016',5,2),
      order('017',3,8,[...portion(3,8),reason('under','E_PARTWHOLE'),...portion(8,8,1),reason('exact','E_PARTWHOLE'),...portion(3,8,2),reason('over','E_PARTWHOLE')],{order:[fr(3,8),fr(8,8),fr(3,8)],classify:true}),
      trays('018',17,6),
      transform('019',1,2,2),transform('020',1,2,4),transform('021',2,3,2),
      transform('022',3,4,2),transform('023',2,5,2),
      order('024',1,3,[choice('odd',shuffle(t,[3,6,9,10].map((d,i)=>({
        id:String(d),text:'odd'+d,correct:d===10,error:'E_NOT_EQUIV'
      }))),{key:'oddQ'}),field('proof',12,'field.proof')],{odd:true}),
      transform('025',2,3,3),transform('026',3,5,4),transform('027',5,6,3),
      transform('028',4,7,4),transform('029',2,3,4),transform('030',3,4,5),
      transform('031',6,8,2),transform('032',8,12,4),transform('033',6,18,6),
      transform('034',15,25,5),transform('035',12,18,6),transform('036',24,36,12),
      sortPlates('037',[[3,8],[5,8]],true),sortPlates('038',[[2,7],[6,7],[4,7]]),
      sortPlates('039',[[1,3],[1,6]],true),sortPlates('040',[[3,4],[3,8]],true),
      sortPlates('041',[[2,3],[2,5],[2,9]],true),sortPlates('042',[[1,10],[1,4]],true),
      sortPlates('043',[[3,4],[2,3]],true),sortPlates('044',[[5,6],[7,9]],true),
      sortPlates('045',[[3,5],[7,10]],true),sortPlates('046',[[4,7],[2,3]],true),
      sortPlates('047',[[1,2],[3,4],[2,3]]),sortPlates('048',[[5,8],[1,2]],true),
      ruler('049',4,[['1/4',1]]),ruler('050',5,[['3/5',3]]),
      ruler('051',4,[['1/2',2],['2/4',2]]),ruler('052',4,[['7/4',7]],2),
      ruler('053',6,[['1/3',2],['1/2',3],['5/6',5]]),
      ruler('054',8,[['1/2',4],['3/4',6],['?',5]]),
      ledger('055',5,2,[1]),ledger('056',8,3,[2]),ledger('057',6,1,[2,3]),
      ledger('058',7,0,[2,3],{ingredients:true}),ledger('059',5,2,[1],{diagnose:true}),
      ledger('060',9,7,[-4],{inverse:'findPart'}),
      ledger('061',8,5,[-2]),ledger('062',10,7,[-3]),ledger('063',6,6,[-4]),
      ledger('064',12,11,[-3,-5]),ledger('065',9,7,[-2],{diagnose:true}),
      ledger('066',7,3,[2],{inverse:'findStart'}),
      assemble('067',[[1,2],[1,4]],0),assemble('068',[[2,3],[1,6]],0),
      assemble('069',[[3,4],[1,6]],0),assemble('070',[[2,5],[3,7]],0),
      assemble('071',[[1,3],[1,4],[1,6]],0),assemble('072',[[1,4],[1,6]],0),
      assemble('073',[[1,2],[1,4]],1),assemble('074',[[2,3],[1,6]],1),
      assemble('075',[[3,4],[1,6]],1),assemble('076',[[2,5],[1,3]],1),
      assemble('077',[[1,2],[1,3],[1,6]],1),assemble('078',[[2,3],[1,4]],1),
      assemble('079',[[3,4],[1,2]],-1),assemble('080',[[5,6],[1,4]],-1),
      assemble('081',[[7,8],[1,3]],-1),assemble('082',[[1,1],[5,12]],-1),
      assemble('083',[[4,5],[1,2]],-1),assemble('084',[[5,6],[3,4]],-1),
      batch('085',[[3,4],[2,3]]),batch('086',[[5,6],[3,4]]),
      batch('087',[[1,2],[3,4],[2,3]]),batch('088',[[7,8],[5,8]]),
      batch('089',[[11,6]]),batch('090',[[2,1],[5,6],[3,4]],-1),
      batch('091',[[5,4],[10,4]]),batch('092',[[3,2],[11,4]]),
      batch('093',[[8,3],[11,6]]),batch('094',[[3,2],[7,3],[1,6]]),
      batch('095',[[8,5],[14,5]]),batch('096',[[7,3],[7,4]]),
      batch('097',[[15,4],[5,4]],-1),batch('098',[[13,3],[8,3]],-1),
      batch('099',[[5,1],[19,8]],-1),batch('100',[[7,2],[7,4]],-1),
      batch('101',[[25,6],[3,2],[3,4]],-1),batch('102',[[13,4],[7,4]],-1),
      product('103',1,4,3,1),
      product('104',2,3,4,1),
      product('105',3,8,6,1),
      product('106',8,1,3,4),
      product('107',12,1,2,3),
      product('108',2,3,5,1),
      product('109',1,2,1,2),
      product('110',3,4,2,3),
      product('111',5,6,3,5),
      product('112',2,3,3,4),
      product('113',4,5,2,7),
      product('114',2,3,3,4),
      product('115',7,8,4,7),
      product('116',9,10,5,6),
      product('117',5,2,3,5),
      product('118',5,4,3,1),
      product('119',3,4,2,3),
      product('120',5,6,2,3),
      divide('121',1,2,2,1),
      divide('122',3,4,3,1),
      divide('123',5,6,2,1),
      divide('124',2,3,4,1),
      divide('125',3,2,6,1),
      divide('126',3,4,2,1),
      divide('127',1,1,1,2),
      divide('128',2,1,1,4),
      divide('129',3,1,3,4),
      divide('130',5,1,5,8),
      divide('131',4,1,2,3),
      divide('132',2,1,1,4),
      divide('133',3,4,1,8),
      divide('134',2,3,1,6),
      divide('135',5,6,1,3),
      divide('136',7,8,1,4),
      divide('137',3,5,2,5),
      divide('138',3,4,1,8),
      divide('139',2,3,1,4),
      divide('140',3,2,3,8),
      divide('141',5,6,2,3),
      divide('142',9,4,3,8),
      divide('143',3,4,3,4),
      divide('144',2,3,0,1),
    ];
  }

  function buildTasks(t) {
    const tasks = {};
    const orders = openingOrders(t);
    for(let i=0;i<LEVELS.length;i++) tasks[LV(i+1)] = orders.slice(i*6,i*6+6);
    return tasks;
  }

  // ---------------------------------------------------------------- durum yardımcıları
  const level = (S) => LEVELS[S.li];
  const task = (S) => S.tasks[level(S).id][S.done ? S.ti - 1 : S.ti];
  const step = (S) => task(S).steps[S.done ? S.si - 1 : S.si];
  const independent = (S) => level(S).phase === 'independent';
  const fieldSteps = (S) => task(S).steps.filter((s) => s.kind === 'field');

  function freshTaskState(S) {
    S.si = 0;
    S.cut = [0, 0, 0];
    S.sel = [[], [], []];
    S.values = {};
    S.fieldOk = {};
    S.focus = null;
    S.blamed = null;
    S.taskHint = 0;
    // Hazır kesilmiş gösterim pizzaları (öğrenci yalnız hedef pizzada keser/seçer)
    const T = task(S);
    const o = T.data.order;
    const range = (k) => Array.from({ length: k }, (_, i) => i);
    S.unequal = !!T.data.unequal;
    if (T.data.initial) S.cut[0] = T.data.initial;
    if (T.kind === 'judge' || S.unequal) S.cut[0] = o[0].b;
    if (T.data.odd) { S.cut=[3,6,9,10]; S.sel=[[0],[0,1],[0,1,2],[0,1,2,3]]; }
    if (T.unit === 2) { S.cut[0] = o[0].b; S.sel[0] = range(o[0].a); }
    S.placed=[];
    S.transfers=[];
    if(T.data.cut){S.cut=T.data.cut.slice();S.sel=S.cut.map(()=>[]);}
    if(T.kind==='batch') S.cut=[5,T.data.L,0];
    if(T.kind==='ledger'){S.cut[0]=o[0].b;S.sel[0]=range(o[0].a);}
    if (T.kind==='sort') {
      S.cut=o.map(f=>f.b); S.sel=o.map(f=>range(f.a));
    } else if (T.unit === 3 && !T.v9) { S.cut[0] = o[0].b; S.sel[0] = range(o[0].a); S.cut[1] = o[1].b; S.sel[1] = range(o[1].a); }
    if (T.kind==='assemble') {
      S.cut=o.map(f=>f.b);S.sel=o.map(f=>range(f.a));
    } else if (T.unit === 4) { S.cut[0] = o[0].b; S.sel[0] = range(o[0].a); S.cut[1] = o[1].b; S.sel[1] = range(o[1].a); }
    S.feedback = { key: T.data.change ? (T.data.reduce ? 'intro.merge' : 'intro.split') : T.data.mixed ? 'intro.trays' : independent(S) ? 'fb.independentStart' : `intro.${T.kind}`, tone: 'info', vars: orderVars(T) };
    const firstField = task(S).steps.find((s) => s.kind === 'field');
    if (firstField && (independent(S) || step(S).kind === 'field')) S.focus = step(S).kind === 'field' ? step(S).id : firstField.id;
  }

  function emit(S, ev) { S.events.push(ev); }

  function attempt(S, stepId, correct, errorCode, response) {
    S.attempts += 1;
    if (correct) S.correct += 1;
    emit(S, { type: 'attempt', payload: {
      levelId: level(S).id, taskId: task(S).id, stepId, correct, errorCode: correct ? null : errorCode,
      hintLevel: S.taskHint, response: String(response).slice(0, 200),
    } });
    if (!correct && errorCode) S.errors[errorCode] = (S.errors[errorCode] || 0) + 1;
  }

  function advanceStep(S) {
    S.si += 1;
    if (S.si >= task(S).steps.length) return finishTask(S);
    const st = step(S);
    S.focus = st.kind === 'field' ? st.id : null;
  }

  function finishTask(S) {
    const lv = level(S);
    const r = S.levelRun;
    r.total += 1;
    if (!S.taskWrong) r.correct += 1;
    if ((!task(S).v9 || independent(S)) && !S.taskWrong && S.taskHint === 0) r.independent += 1;
    if (task(S).v9) {
      S.receipts ??= {};
      S.receipts[task(S).id] = { hints:S.taskHint, corrected:S.taskWrong, values:{...S.values} };
    }
    S.served += 1;
    S.taskWrong = false;
    S.ti += 1;
    emit(S, { type: 'served', at: task0id(S) });
    if (S.ti >= S.tasks[lv.id].length) {
      emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: r.total, tasksCorrect: r.correct, tasksIndependentCorrect: r.independent } });
      S.completed[lv.id] = { correct: r.correct, total: r.total, independent: r.independent };
      if (S.li + 1 >= LEVELS.length) { S.done = true; return; }
      startLevel(S, S.li + 1);
      return;
    }
    freshTaskState(S);
  }
  function task0id(S) { return `${level(S).id}`; }

  function startLevel(S, li) {
    S.taskWrong = false;
    S.li = li;
    S.ti = 0;
    S.levelRun = { total: 0, correct: 0, independent: 0 };
    S.unlocked = Math.max(S.unlocked, li);
    emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } });
    freshTaskState(S);
  }

  // ---------------------------------------------------------------- alan doğrulama
  function checkField(S, st, raw) {
    const v = raw === '' ? NaN : Number(raw);
    const T = task(S);
    if (!Number.isFinite(v)) return { ok: false, error: null, key: 'fb.empty' };
    const exp = Number(wantOf(S,st));
    // Bağımsız serbest defter: tutarlılık denetimi
    if (st.dep === 'lcm' && st.num !== undefined) {
      const C = Number(S.values.lcm);
      if (!(C > 0) || C % st.den) return { ok: false, error: 'E_NOT_MULTIPLE', key: 'fb.needCommon' };
      const want = st.num * (C / st.den);
      if (v === want) return { ok: true };
      if (v === st.num) return { ok: false, error: 'E_SCALE_NUM', key: 'fb.scaleNum' };
      return { ok: false, error: 'E_SCALE_NUM', key: 'fb.scaleNumGen' };
    }
    if (st.dep === 'sum') {
      const want = Number(S.values.n1) + Number(S.values.n2);
      return v === want ? { ok: true } : { ok: false, error: 'E_ADD_NUM', key: 'fb.addNum' };
    }
    if (st.dep === 'simple') {
      if (v === exp) return { ok: true };
      return { ok: false, error: 'E_REDUCE', key: 'fb.reduceFinal', vars: { r: `${S.values.rnum || '?'}/${S.values.rden || '?'}` } };
    }
    if (st.dep === 'lcm' && st.id === 'rden') {
      const C = Number(S.values.lcm);
      if (v === C) return { ok: true };
      if (v === st.denSum || v === 2 * C) return { ok: false, error: 'E_DEN_SUM', key: 'fb.denSum' };
      return { ok: false, error: 'E_SCALE_DEN', key: 'fb.rdenSame' };
    }
    if (st.lcmOf && st.lcmOf.length>2 && !st.lcmOf.every(d=>v>0 && v%d===0))
      return {ok:false,error:'E_NOT_MULTIPLE',key:'fb.common'};
    if (st.lcmOf) {
      const [b, d] = st.lcmOf;
      if (v > 0 && v % b === 0 && v % d === 0) {
        if (st.least && v !== exp) return { ok: false, error: 'E_LCM', key: 'fb.notLeast', vars: { v, L: exp } };
        return { ok: true };
      }
      if (v === b + d) return { ok: false, error: 'E_DEN_SUM', key: 'fb.denSum' };
      return { ok: false, error: 'E_NOT_MULTIPLE', key: 'fb.notMultiple', vars: { v, b, d } };
    }
    if (st.factorOf) {
      const [a, b] = st.factorOf;
      if (st.anyCommon && v > 1 && a % v === 0 && b % v === 0) {
        // farklı ortak bölen de geçerli: sonraki alanların beklenenini çağıran günceller (saf kalır)
        return { ok: true, update: { snum: String(a / v), sden: String(b / v) } };
      }
      if (v === exp) return { ok: true };
      if (v === 1) return { ok: false, error: 'E_NOT_COMMON', key: 'fb.factorOne' };
      return { ok: false, error: 'E_NOT_COMMON', key: 'fb.notCommon', vars: { v, a, b } };
    }
    if (v === exp) return { ok: true };
    if(T.unit===7)return {ok:false,error:st.id==='convertTop'?'E_MIXED':st.id.startsWith('flip')?'E_RECIP':T.kind==='share'?'E_SHARE':'E_MEASURE',key:st.id==='convertTop'?'fb.improper':'fb.'+st.id};
    if(T.unit===6){
      const key=st.id==='inGroup'?'groupSize':st.id==='productBottom'?'denProduct':/^(cancel|reduced)/.test(st.id)?'simplifyProduct':st.id==='convertTop'?'improper':'multiply';
      return {ok:false,error:st.id==='convertTop'?'E_MIXED':T.kind==='area'?'E_PRODUCT':'E_REPEAT',key:'fb.'+key};
    }
    if(T.kind==='batch'){
      if(st.id.startsWith('improper'))return {ok:false,error:'E_MIXED',key:'fb.improper'};
      if(st.id.startsWith('n'))return {ok:false,error:'E_SCALE_NUM',key:'fb.scaleNumGen'};
      if(st.id==='rnum') return T.data.op===1 ? {ok:false,error:'E_ADD_NUM',key:'fb.addNum'} : {ok:false,error:'E_BORROW',key:'fb.subtract'};
      if(st.id==='rden')return {ok:false,error:'E_DEN_SUM',key:'fb.rdenSame'};
      return {ok:false,error:'E_WHOLE',key:'fb.'+st.id};
    }
    if (T.kind==='assemble'){
      if(st.id==='rnum' && T.data.op<0)return {ok:false,error:'E_REMOVE',key:'fb.subtract'};
      if(st.id==='k3')return {ok:false,error:'E_SCALE_DEN',key:'fb.factorK'};
      if(st.id==='n3')return {ok:false,error:'E_SCALE_NUM',key:'fb.scaleNumGen'};
    }
    if (T.kind==='ledger') {
      if(st.id==='base') return {ok:false,error:'E_DEN_SUM',key:'fb.base'};
      if(st.id==='balance') return {ok:false,error:T.data.changes[0]<0?'E_REMOVE':'E_ADD_NUM',key:'fb.balance'};
      return {ok:false,error:'E_REDUCE',key:'fb.simplify'};
    }
    if (T.kind==='sort') return {ok:false,error:'E_MATCH',key:st.id==='common'?'fb.common':'fb.scaled'};
    if (T.kind==='ruler') return {ok:false,error:'E_MARK',key:'fb.tick'};
    if (T.data.change || T.data.odd) {
      const error = ['group','nextDiv'].includes(st.id) ? 'E_NOT_COMMON'
        : (st.id==='split' ? 'E_SCALE_DEN' : 'E_NOT_EQUIV');
      return {ok:false,error,key:'fb.'+st.id};
    }
    if (st.id === 'rest') return {ok:false,error:'E_PARTWHOLE',key:'fb.rest'};
    if (['trays','total','leftover'].includes(st.id)) return {ok:false,error:'E_PARTWHOLE',key:'fb.'+st.id};
    if (st.id === 'whole') return {ok:false,error:'E_PARTWHOLE',key:'fb.whole'};
    // bağlama özgü yanlışlar
    if (st.id === 'den' && T.data.mixed) return {ok:false,error:'E_DEN_COUNT',key:'fb.denCount'};
    if (st.id === 'num' && T.data.order[0] && v === T.data.order[0].b) return { ok: false, error: 'E_SWAP', key: 'fb.swap' };
    if (st.id === 'den' && T.data.order[0] && v === T.data.order[0].a) return { ok: false, error: 'E_SWAP', key: 'fb.swap' };
    if (st.id === 'den' && T.data.order[0] && v === T.data.order[0].b - T.data.order[0].a) return { ok: false, error: 'E_PARTWHOLE', key: 'fb.partWhole' };
    if (st.id === 'snum' || st.id === 'sden') {
      const f = T.data.order[0];
      if (st.id === 'sden' && v === f.b) return { ok: false, error: 'E_REDUCE_NUM_ONLY', key: 'fb.numOnly' };
      return { ok: false, error: 'E_NOT_EQUIV', key: 'fb.notEquiv' };
    }
    if (st.denSum !== undefined && v === st.denSum) return { ok: false, error: 'E_DEN_SUM', key: 'fb.denSum' };
    if (st.id === 'rden') return { ok: false, error: 'E_DEN_SUM', key: 'fb.rdenSame' };
    if (st.origNum !== undefined && v === st.origNum) return { ok: false, error: 'E_SCALE_NUM', key: 'fb.scaleNum' };
    if (st.id === 'k1' || st.id === 'k2') return { ok: false, error: 'E_SCALE_DEN', key: 'fb.factorK' };
    if (st.id === 'n1' || st.id === 'n2') return { ok: false, error: 'E_SCALE_NUM', key: 'fb.scaleNumGen' };
    if (st.id === 'rnum') return { ok: false, error: 'E_ADD_NUM', key: 'fb.addNum' };
    if (st.id === 'num') return { ok: false, error: 'E_NUM_COUNT', key: 'fb.numCount' };
    return { ok: false, error: 'E_DEN_COUNT', key: 'fb.denCount' };
  }

  // ---------------------------------------------------------------- GA kernel tanımı
  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, CUTS, gcd, lcm,
    init(seed, t) {
      const S = {
        tasks: buildTasks(t), li: 0, ti: 0, si: 0, unlocked: 0, served: 0, attempts: 0, correct: 0,
        errors: {}, completed: {}, done: false, events: [], listens: 0, taskWrong: false, hintsUsed: 0,
        levelRun: { total: 0, correct: 0, independent: 0 },
      };
      S.events = [];
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    actions(S) {
      const st = step(S);
      const acts = [];
      const T = task(S);
      if (st.kind === 'cut') for (const n of CUTS) acts.push({ id: `cut-${n}`, type: 'cut', at: `pizza-${st.pizza}` });
      if (st.kind === 'select') {
        const n = S.cut[st.pizza] || 0;
        for (let i = 0; i < n; i++) {
          if(T.kind==='ledger'){
            const before=S.transfers.at(-1);
            const wasSelected=before ? before.includes(i) : i<T.data.order[0].a;
            if(st.delta>0 ? wasSelected : !wasSelected) continue;
          }
          acts.push({id:'slice-'+st.pizza+'-'+i,type:'slice',at:'pizza-'+st.pizza});
        }
        acts.push({ id: 'serve', type: 'serve' });
      }
      if (st.kind === 'choice') for (const o of st.options) acts.push({ id: `pick-${o.id}`, type: 'pick' });
      if (st.kind === 'judge') { acts.push({ id: 'judge-yes', type: 'judge' }); acts.push({ id: 'judge-no', type: 'judge' }); }
      if (st.kind === 'blame') for (const l of st.lines) acts.push({ id: `blame-${l.id}`, type: 'blame' });
      if (st.kind === 'field' || (independent(S) && T.steps.every((x) => x.kind === 'field'))) {
        const visible = independent(S) && T.steps.every((x) => x.kind === 'field') ? fieldSteps(S) : [st];
        for (const f of visible) if (f.id !== S.focus && !S.fieldOk[f.id]) acts.push({ id: `focus-${f.id}`, type: 'focus' });
        if (S.focus) {
          for (let k = 0; k <= 9; k++) acts.push({ id: `key-${k}`, type: 'key' });
          acts.push({ id: 'key-del', type: 'key' });
        }
        acts.push({ id: 'check', type: 'check' });
      }
      if (!independent(S) && S.taskHint < 3) acts.push({ id: 'hint', type: 'hint' });
      if (independent(S) && S.taskHint < 1) acts.push({ id: 'hint', type: 'hint' });
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const st = step(S);
      const T = task(S);
      const id = a.id;
      if (id === 'listen') { S.listens += 1; S.feedback = { key: 'fb.listen', tone: 'info', vars: orderVars(T) }; return; }
      if (id === 'hint') {
        S.taskHint += 1; S.hintsUsed += 1;
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: T.id, hintLevel: S.taskHint } });
        S.feedback = { key: hintKey(S), tone: 'hint', vars: hintVars(S) };
        return;
      }
      if (id.startsWith('cut-')) {
        const n = Number(id.slice(4));
        S.unequal = false; S.cut[st.pizza] = n; S.sel[st.pizza] = [];
        const ok = n === st.expect;
        attempt(S, st.pizza && T.v9 ? 'cut'+(st.pizza+1) : 'cut', ok, 'E_DEN_COUNT', n);
        if (ok) { S.feedback = { key: 'fb.cutOk', tone: 'ok', vars: { n } }; advanceStep(S); }
        else { S.taskWrong = true; S.feedback = { key: T.unit === 4 ? 'fb.cutCommon' : 'fb.cutWrong', tone: 'warn', vars: { n, ...orderVars(T), ...(T.v9 ? T.data.order[st.pizza] ?? T.data.target : {}) } }; }
        return;
      }
      if (id.startsWith('slice-')) {
        const [, p, i] = id.split('-').map(Number);
        const set = S.sel[p];
        const k = set.indexOf(i);
        if (k >= 0) set.splice(k, 1); else set.push(i);
        set.sort((x, y) => x - y);
        S.feedback = { key: T.data.cut?'fb.cover':T.kind==='batch' && p===0?'fb.boxed':'fb.selected', tone: 'info', vars: { k: set.length, n: S.cut[p] } };
        return;
      }
      if (id === 'serve') {
        const k = S.sel[st.pizza].length;
        const ok = k === st.expect;
        if(T.data.cut){
          attempt(S,st.id,ok,({area:'E_AREA',bulk:'E_REPEAT',repeat:'E_REPEAT',share:'E_SHARE',measure:'E_MEASURE'})[T.kind],k);
          S.feedback={tone:ok?'ok':'warn',key:ok?'fb.stepOk':'fb.'+T.kind};
          if(ok)advanceStep(S);else S.taskWrong=true;
          return;
        }
        if(T.kind==='batch'){
          attempt(S,st.id,ok,st.pizza?'E_NUM_COUNT':'E_WHOLE',k);
          if(ok){S.feedback={tone:'ok',key:'fb.stepOk'};advanceStep(S);}
          else{S.taskWrong=true; S.feedback={tone:'warn',key:st.pizza?'fb.leftover':'fb.trays'};}
          return;
        }
        if(T.kind==='ledger'){
          attempt(S,st.id,ok,st.delta<0?'E_REMOVE':'E_ADD_NUM',k);
          if(!ok){
            S.taskWrong=true;
            S.feedback={tone:'warn',key:st.delta<0?'fb.remove':'fb.combine',vars:{from:st.expect-st.delta,delta:Math.abs(st.delta),k}};
          }else{
            S.transfers.push([...S.sel[0]]);
            S.feedback={tone:'ok',key:'fb.selectOk',vars:{k,n:S.cut[0]}};
            advanceStep(S);
          }
          return;
        }
        attempt(S, st.pizza && T.v9 ? 'select'+(st.pizza+1) : 'select', ok, 'E_NUM_COUNT', k);
        if (ok) { if(T.data.change) S.sel[st.pizza]=Array.from({length:k},(_,i)=>i); S.feedback = { key: 'fb.selectOk', tone: 'ok', vars: { k, n: S.cut[st.pizza] } }; advanceStep(S); }
        else { S.taskWrong = true; S.feedback = { key: 'fb.selectWrong', tone: 'warn', vars: { k, e: st.expect } }; }
        return;
      }
      if (id.startsWith('pick-')) {
        const o = st.options.find((x) => `pick-${x.id}` === id);
        attempt(S, st.id, !!o.correct, o.error, o.id);
        if (st.rank!==undefined || st.label){
          const key=st.label?'tick':'plate';
          if(o.correct){
            S.placed.push({index:Number(o.id),label:st.label||''});
            S.feedback={key:'fb.'+key+'Ok',tone:'ok'};
            advanceStep(S);
          }else{
            S.taskWrong=true;
            S.feedback={key:'fb.'+key,tone:'warn',vars:{i:o.id,d:T.data.divisions}};
          }
          return;
        }
        if (o.correct) { S.feedback = { key: `${o.text}.why`, tone: 'ok' }; advanceStep(S); }
        else { S.taskWrong = true; S.feedback = { key: `${o.text}.why`, tone: 'warn' }; }
        return;
      }
      if (id.startsWith('judge-')) {
        const ans = id.slice(6);
        const ok = ans === st.expect;
        attempt(S, 'judge', ok, st.error, ans);
        if (ok) { S.feedback = { key: st.expect === 'yes' ? 'fb.judgeEqual' : 'fb.judgeUnequal', tone: 'ok' }; advanceStep(S); }
        else { S.taskWrong = true; S.feedback = { key: st.expect === 'yes' ? 'fb.judgeMissEqual' : 'fb.judgeMissUnequal', tone: 'warn' }; }
        return;
      }
      if (id.startsWith('blame-')) {
        const line = st.lines.find((l) => `blame-${l.id}` === id);
        S.blamed = line.id;
        attempt(S, 'blame', line.wrong, line.wrong ? null : wrongLine(st).error, line.id);
        if (line.wrong) { S.feedback = { key: `${line.text}.why`, tone: 'ok', vars: line.vars }; advanceStep(S); }
        else { S.taskWrong = true; S.feedback = { key: 'fb.blameNot', tone: 'warn', vars: line.vars }; }
        return;
      }
      if (id.startsWith('focus-')) { S.focus = id.slice(6); return; }
      if (id.startsWith('key-')) {
        const cur = S.values[S.focus] || '';
        S.values[S.focus] = id === 'key-del' ? cur.slice(0, -1) : (cur + id.slice(4)).slice(0, 3);
        return;
      }
      if (id === 'check') {
        const list = independent(S) && T.steps.every((x) => x.kind === 'field') ? fieldSteps(S) : [st];
        let firstWrong = null;
        for (const f of list) {
          if (S.fieldOk[f.id]) continue;
          const r = checkField(S, f, S.values[f.id] || '');
          if (r.ok) {
            S.fieldOk[f.id] = true;
            if(T.kind==='assemble' && /^n[123]$/.test(f.id)){
              const i=Number(f.id[1])-1;
              S.cut[i]=T.data.L;
              S.sel[i]=Array.from({length:T.data.nums[i]},(_,j)=>j);
            }
            if (T.kind==='sort' && f.id.startsWith('scaled')){
              const i=Number(f.id.slice(-1));
              S.cut[i]=Number(S.values.common);
              S.sel[i]=Array.from({length:Number(S.values[f.id])},(_,j)=>j);
            }
            if (T.data.change) {
              if (f.id==='group'||f.id==='split') S.cut[1]=T.data.target.b;
              if (f.id==='packs') S.sel[1]=Array.from({length:T.data.k*Number(S.values.packs)},(_,i)=>i);
            }
            if (r.update) for (const x of fieldSteps(S)) if (x.id in r.update) x.expect = r.update[x.id];
            attempt(S, f.id, true, null, S.values[f.id]);
            continue;
          }
          if (r.error) attempt(S, f.id, false, r.error, S.values[f.id] || '');
          if (!firstWrong) firstWrong = { f, r };
          if (!independent(S)) break;
        }
        if (firstWrong) {
          if (firstWrong.r.error) S.taskWrong = true;
          S.focus = firstWrong.f.id;
          // Bağımsız modda çözüm gösterilmez; yalnız hangi satırın tutmadığı ve neden
          S.feedback = { key: independent(S) ? `${firstWrong.r.key}` : firstWrong.r.key, tone: 'warn', vars: { ...(firstWrong.r.vars || {}), ...orderVars(T) }, field: firstWrong.f.id };
          return;
        }
        if (independent(S) && list.length > 1) {
          S.feedback = { key: 'fb.taskOk', tone: 'ok', vars: { r: `${S.values.rnum}/${S.values.rden}` } };
          S.si = T.steps.length - 1;
          return advanceStep(S);
        }
        S.feedback = { key: 'fb.stepOk', tone: 'ok' };
        return advanceStep(S);
      }
      if (id.startsWith('goto-')) {
        const li = Number(id.slice(5));
        if (li <= S.unlocked) startLevel(S, li);
      }
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return `unit-${level(S).unit}`; },
    progress(S) {
      const total = LEVELS.reduce((t, l) => t + l.count, 0);
      const T = task(S);
      const part = T && !S.done ? Math.min(0.99, S.si / Math.max(1, T.steps.length)) : 0;
      return Math.min(1, (S.served + part) / total);
    },
    // Her karar eylemi, doğru çözüme götürüp götürmediğine göre K1/K2 kuralına uyar ya da onu çiğner.
    // (Yanlış rakam, yanlış bıçak, yanlış seçenek = kural ihlali.) İpucu, dinle ve harita etiketsizdir.
    tags(S, a) {
      const kind = a.type || a.id.split('-')[0];
      if (!DECISIVE.has(kind)) return [];
      const rule = kind === 'cut' || kind === 'slice' || kind === 'serve' || task(S).unit === 1 ? 'K1' : 'K2';
      return [`${rule}:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    goodActions,
    /** Doğrulama tanığı: verilen durumdan oyun sonuna kadar doğru eylem dizisi (durumu değiştirmez). */
    solve(S0, limit = 5000) {
      const S = JSON.parse(JSON.stringify(S0));
      const out = [];
      while (!S.done && out.length < limit) {
        const good = goodActions(S);
        const a = this.actions(S).find((x) => good.has(x.id));
        if (!a) break;
        this.apply(S, a);
        out.push(a.id);
      }
      return out;
    },
    env: {
      observe(S) {
        const T = task(S); const st = step(S);
        return { level: S.li, task: S.ti, step: S.si, stepKind: st.kind, served: S.served, order: T.data.order, focus: S.focus, values: S.values };
      },
      task({ difficulty }) { return { startLevel: [0, 4, 12][difficulty - 1] }; },
      setup(S, { spec }) { S.unlocked = spec.startLevel; S.events = []; startLevel(S, spec.startLevel); S.events = []; },
      verify(S) { const outcome = S.done ? 'won' : 'playing'; return { success: S.done, outcome, score: S.served }; },
    },
    // Sürüm değiştiğinde kayıtlı görev listesini çalıştırma. Yeni katalogdan
    // yeniden kur, yalnız kimliği ve adım sırası değişmeyen fişi devam ettir.
    migrate(saved,fresh) {
      const merged=JSON.parse(JSON.stringify(fresh));
      if(!saved?.tasks?.[LV(1)]?.[0]?.v9){
        merged.legacyPilot=saved;
        return merged;
      }
      const prior=saved.tasks[LV(saved.li+1)]?.[saved.ti];
      const current=merged.tasks[LV(saved.li+1)]?.[saved.ti];
      const same=prior?.v9 && current?.id===prior.id &&
        JSON.stringify(current.steps)===JSON.stringify(prior.steps);
      if(same) return {...saved,tasks:merged.tasks};
      merged.receipts=saved.receipts||{};
      for(const l of LEVELS){
        const tickets=merged.tasks[l.id];
        const missing=tickets.findIndex(t=>!merged.receipts[t.id]);
        startLevel(merged,l.n-1);
        if(missing>=0){
          merged.ti=missing;merged.levelRun.total=missing;
          freshTaskState(merged);
          break;
        }
        merged.completed[l.id]=saved.completed?.[l.id]||{total:tickets.length,correct:0,independent:0};
        if(l===LEVELS.at(-1)){
          merged.done=true;merged.ti=tickets.length;merged.si=tickets.at(-1).steps.length;
        }
      }
      merged.served=Object.keys(merged.receipts).length;
      merged.events=[];
      return merged;
    },
    /** Menü/yönlendirme: açık bir seviyeye atla (kabuk startLevelId veya seviye haritası). Snapshot kopyası üzerinde çalışır. */
    jumpTo(S, li) {
      if (!(li >= 0 && li < LEVELS.length) || li > S.unlocked) return false;
      S.events = []; S.done = false; startLevel(S, li); return true;
    },
    // görünüm yardımcıları
    level, task, step, independent, fieldSteps,
  };

  const DECISIVE = new Set(['cut', 'slice', 'serve', 'pick', 'judge', 'blame', 'focus', 'key', 'check']);
  /** Bir alan için şu anki doğru cevap (serbest defterde öğrencinin seçtiği ortak paydaya göre). */
  function wantOf(S, f) {
    const C = Number(S.values.lcm);
    // Teknik servis modeli küçük eş gruplarda kalır. Defter öğrencinin seçtiği
    // ortak paydayı izler, sadeleştirme ise bu seçimden bağımsızdır.
    if(task(S).kind==='assemble' && S.fieldOk.lcm && /^(k[123]|n[123]|rnum|rden)$/.test(f.id))
      return Number(f.expect)*(C/task(S).data.L);
    const okC = (b, d) => C > 0 && C % b === 0 && C % d === 0;
    if (f.dep === 'lcm' && f.num !== undefined) return okC(f.den, f.den) && S.fieldOk.lcm ? f.num * (C / f.den) : f.expect;
    if (f.dep === 'lcm' && f.id === 'rden') return S.fieldOk.lcm ? C : f.expect;
    if (f.dep === 'sum' && S.fieldOk.n1 && S.fieldOk.n2) return Number(S.values.n1) + Number(S.values.n2);
    return f.expect;
  }
  /** Şu anki durumda doğru çözüme götüren eylemler. */
  function goodActions(S) {
    const good = new Set();
    if (S.done) return good;
    const st = step(S); const T = task(S);
    if (st.kind === 'cut') good.add(`cut-${st.expect}`);
    else if (st.kind === 'select') {
      const sel = S.sel[st.pizza] || [];
      const n = S.cut[st.pizza] || 0;
      if (sel.length === st.expect) good.add('serve');
      for (let i = 0; i < n; i++) {
        const on = sel.includes(i);
        if ((on && sel.length > st.expect) || (!on && sel.length < st.expect)) good.add(`slice-${st.pizza}-${i}`);
      }
    } else if (st.kind === 'choice') good.add(`pick-${st.options.find((o) => o.correct).id}`);
    else if (st.kind === 'judge') good.add(`judge-${st.expect}`);
    else if (st.kind === 'blame') good.add(`blame-${wrongLine(st).id}`);
    if (st.kind === 'field' || (independent(S) && T.steps.every((x) => x.kind === 'field'))) {
      const list = (independent(S) && T.steps.every((x) => x.kind === 'field') ? fieldSteps(S) : [st]).filter((f) => !S.fieldOk[f.id]);
      const ready = (f) => String(S.values[f.id] || '') === String(wantOf(S, f));
      const F = list.find((f) => f.id === S.focus);
      if (F && !ready(F)) {
        const v = String(S.values[F.id] || ''); const w = String(wantOf(S, F));
        if (w.startsWith(v)) good.add(`key-${w[v.length]}`); else good.add('key-del');
      } else {
        const next = list.find((f) => !ready(f));
        if (next) good.add(`focus-${next.id}`);
        else good.add('check');
      }
    }
    return good;
  }
  function wrongLine(st) { return st.lines.find((l) => l.wrong); }
  function orderVars(T) {
    const o = T.data.order;
    return { a: o[0]?.a, b: o[0]?.b, c: o[1]?.a, d: o[1]?.b };
  }
  function hintKey(S) {
    const st = step(S);
    const T = task(S);
    const lvl = Math.min(S.taskHint, 3);
    if(T.unit===7 && st.kind==='field' && st.id!=='convertTop')return 'hint.'+st.id+'.'+lvl;
    if(T.data.cut)return 'hint.'+T.kind+'.'+lvl;
    if(T.kind==='batch') return 'hint.batch.'+lvl;
    if(T.kind==='assemble') return 'hint.assemble.'+lvl;
    if(T.kind==='ledger') return 'hint.ledger.'+lvl;
    if(T.kind==='ruler'||T.kind==='sort') return 'hint.'+T.kind+'.'+lvl;
    if(T.data.change && ['cut','select'].includes(st.kind)) return 'hint.recut.'+lvl;
    if (st.kind === 'field') return `hint.${S.focus || st.id}.${lvl}`;
    return `hint.${st.kind}${T.unit}.${lvl}`;
  }
  function hintVars(S) {
    const T = task(S);
    return { ...orderVars(T), ...(T.v9 ? T.data.order[step(S).pizza || 0] : {}), L: T.data.L, n1: T.data.n1, n2: T.data.n2, k: T.data.order[0] && T.data.target ? T.data.order[0].a / T.data.target.a : undefined };
  }
})();
