// Batıyor mu? v2 — iddia, dünyada ölçme, yoğunluk, gerekçe, sınama. Saf kurallar, DOM yok.
(() => {
  'use strict';
  const tasks = window.SINK_TASKS;
  const byId = Object.fromEntries(tasks.map(q => [q.id, q]));
  const G = 'G06-02-17-';
  const LEVELS = [
    { id: G + 'L01', phase: 'model' }, { id: G + 'L02', phase: 'partial' }, { id: G + 'L03', phase: 'guided' },
    { id: G + 'L04', phase: 'independent' }, { id: G + 'L05', phase: 'transfer' }, { id: G + 'L06', phase: 'exam' },
    { id: G + 'L07', phase: 'partial' }
  ].map(l => {
    const pool = tasks.filter(q => q.levelId === l.id).map(q => q.id);
    const measured = ['independent', 'transfer', 'exam'].includes(l.phase);
    return { ...l, pool, measured, count: measured ? 2 : pool.length, n: 1 };
  });
  const SEQ = {
    full: ['pick', 'claim', 'weigh', 'balance', 'immerse', 'read', 'density', 'verdict', 'release', 'observe'],
    same: ['pick', 'claim', 'density', 'verdict', 'release', 'observe'],
    tune: ['pick', 'immerse', 'read', 'tune', 'observe'],
    ice: ['pick', 'freeze', 'claim', 'density', 'verdict', 'release', 'winter', 'observe'],
    sheet: ['read', 'density', 'verdict', 'method', 'observe'],
    exam: ['read', 'density', 'verdict'],
    taka: ['pick', 'claim', 'release', 'shape', 'observe']
  };
  const BLOCKS = [50, 20, 10, 5, 2], SAND = [20, 10, 5], HULLS = [40, 60, 80, 100, 120];
  // Hata → tekrar kurulacak adım. Seviye eşlemesi ERROR_TO_LEVEL içindedir.
  const repairs = { E_READ: 'read', E_FINAL_READ: 'read', E_DIVIDE_ORDER: 'density', E_UNIT: 'density', E_CALC: 'density',
    E_MASS_ONLY: 'verdict', E_SIZE_ONLY: 'verdict', E_COMPARE: 'verdict', E_PREDICT: 'verdict', E_TUNE: 'tune', E_SHAPE: 'shape' };
  // Yöntem cümlesi: her boşlukta ilk seçenek doğrudur, ekranda sıra görevden göreve döner.
  const SAY = [[null, 'E_DIVIDE_ORDER', 'E_CALC'], [null, 'E_MASS_ONLY', 'E_SIZE_ONLY'], [null, 'E_COMPARE', 'E_MASS_ONLY']];
  const MEND = 'SF-02', ORDER = ['read', 'density', 'verdict']; // onarım: ilk bölümün örneği, takılınan adımdan başlar
  const ERROR_TO_LEVEL = Object.fromEntries(Object.keys(repairs).map(k =>
    [k, G + ({ E_TUNE: 'L02', E_SHAPE: 'L07' }[k] || 'L01')]));

  const level = s => LEVELS[s.li];
  const task = s => byId[s.queue[s.ti]];
  const sum = a => a.reduce((x, y) => x + y, 0);
  function density(m, v) {
    if (!Number.isFinite(m) || !Number.isFinite(v) || m <= 0 || v <= 0) throw RangeError('Ölçüm');
    return m / v;
  }
  const position = (m, v) => density(m, v) < 1 ? 'float' : m === v ? 'stay' : 'sink';
  const rightCard = q => ({ float: 'less', stay: 'same', sink: 'more' })[q.result];
  const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const num = t => t === '' || t === ',' ? NaN : Number(t.replace(',', '.'));
  const measured = s => level(s).measured;
  const exam = s => level(s).phase === 'exam';
  // Birim damgası, birlikte yapılan ve kısaltılmış görevlerde kesirden kendiliğinden gelir.
  const asksUnit = s => measured(s) || task(s).id === 'SF-02' || task(s).id === 'SF-04';
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });
  const sandMass = s => task(s).shell + sum(s.blocks);
  const boatMass = s => task(s).m + (s.lamp ? task(s).lamp : 0);

  function begin(s) {
    const q = task(s);
    Object.assign(s, { step: SEQ[q.kind][0], input: '', top: null, unit: null, flag: null, why: null, claim: null, card: null,
      blocks: [], hull: 0, lamp: false, trial: null, sunk: false, err: null, dirty: false, help: false, misses: 0, vIn: null, dIn: null, say: [], gap: null,
      hint: q.phase === 'model' ? 3 : q.phase === 'guided' ? 1 : 0, port: false });
  }
  function start(s, li) {
    const l = LEVELS[li];
    s.li = li; s.ti = 0; s.levelRecords = []; s.slips = []; s.answers = []; s.mend = null;
    const round = s.round[l.id] || 0;
    if (l.measured) {
      // Dört görevlik havuz iki çifte ayrılır. Her yeniden ölçüm ve her komşu tohum öbür çifti getirir.
      const half = (s.seed + round) % 2, first = (s.seed >> 1) % 2;
      const pair = l.pool.slice(half * 2, half * 2 + 2), rest = l.pool.slice(2 - half * 2, 4 - half * 2);
      s.queue = first ? pair.reverse() : pair; s.spare = rest;
    } else { s.queue = [...l.pool]; s.spare = []; }
    s.round[l.id] = round + 1;
    s.unlocked = Math.max(s.unlocked, li);
    begin(s);
    event(s, 'level_started', { phase: l.phase });
  }
  // Hatadan onarıma: takılınan en erken adım birlikte yeniden yapılır, sonra aynı bölüm öbür örneklerle ölçülür.
  const mendStep = s => s.port && measured(s) && !s.mastery[level(s).id] ? ORDER.find(k => (s.slips || []).includes(k)) : undefined;
  function mend(s) {
    const back = s.li, step = mendStep(s);
    s.li = LEVELS.findIndex(l => l.id === byId[MEND].levelId); s.ti = 0; s.queue = [MEND]; s.spare = []; s.levelRecords = [];
    begin(s); s.step = step; s.blocks = [byId[MEND].m]; s.mend = back;
    event(s, 'level_started', { phase: level(s).phase });
  }
  function init(seed) {
    const s = { v: 2, seed, li: 0, ti: 0, queue: [], spare: [], events: [], done: false, records: [], levelRecords: [], round: {}, mastery: {}, parts: [], unlocked: 0 };
    start(s, 0);
    return s;
  }
  const pad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', ','].map(k => 'key-' + k);
  const FLAGS = ['flag-float', 'flag-stay', 'flag-sink'];
  const CARDS = ['card-less', 'card-same', 'card-more', 'card-mass', 'card-size'];
  function actions(s) {
    if (s.done) return [];
    const add = list => s.blocks.length < 8 ? list.map(b => 'add-' + b) : [];
    let ids;
    if (s.port) ids = ['sail', ...(mendStep(s) ? ['mend'] : []), ...(level(s).measured && !s.mastery[level(s).id] ? ['again'] : [])];
    else ids = {
      pick: () => ['pick'], weigh: () => ['weigh'], immerse: () => ['immerse'], freeze: () => ['freeze'],
      claim: () => [...FLAGS, 'why-mass', 'why-size', 'why-stuff'],
      balance: () => [...add(BLOCKS), ...(s.blocks.length ? ['back'] : [])],
      read: () => [...pad, ...(s.input ? ['check'] : [])],
      density: () => ['top-m', 'top-v', ...(s.top ? pad : []), ...(s.top && asksUnit(s) ? ['unit-gcm', 'unit-cmg', 'unit-mul'] : []),
        ...(s.top && s.input && (s.unit || !asksUnit(s)) ? ['check'] : [])],
      verdict: () => [...FLAGS, ...(s.flag ? CARDS : [])],
      method: () => [...(s.say.length < 3 ? ['say-0', 'say-1', 'say-2'] : ['check']), ...(s.say.length ? ['back'] : [])],
      release: () => ['release'],
      tune: () => [...add(SAND), ...(s.blocks.length ? ['back'] : []), 'dunk'],
      shape: () => [...(s.hull < HULLS.length - 1 ? ['press'] : []), ...(s.hull ? ['pinch'] : []), 'launch'],
      winter: () => [s.sunk ? 'thaw' : 'whatif'],
      observe: () => ['next']
    }[s.step]();
    if (!s.port && !s.help && !exam(s) && ['read', 'density', 'verdict', 'method', 'tune', 'shape', 'balance'].includes(s.step) && task(s).phase !== 'model') ids.push('hint');
    return [...ids.map(id => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }
  function check(s, stepId, response, code) {
    event(s, 'attempt', { taskId: task(s).id, stepId, response: String(response), correct: !code, errorCode: code || null, hintLevel: s.hint });
    if (exam(s)) (s.answers = s.answers || []).push({ id: task(s).id, step: stepId, response: String(response), code: code || null });
    if (!code) return true;
    s.dirty = true;
    if (measured(s)) (s.slips = s.slips || []).push(repairs[code]);
    s.errors = (s.errors || []).concat({ task: task(s).id, code }).slice(-40);
    if (exam(s)) return true; // sınav: kaydet, sonucu açıklamadan ilerle
    s.err = code; s.misses++;
    s.hint = measured(s) ? 1 : Math.max(1, s.hint);
    s.repair = { levelId: ERROR_TO_LEVEL[code], step: repairs[code], code };
    return false;
  }
  function advance(s) {
    const q = task(s), seq = SEQ[q.kind];
    const i = seq.indexOf(s.step);
    if (i < seq.length - 1) { s.step = seq[i + 1]; s.input = ''; s.help = false; s.misses = 0; return; }
    finishTask(s);
  }
  function finishTask(s) {
    const q = task(s), l = level(s);
    if (s.mend != null) { start(s, s.mend); return; }
    const independent = l.measured && !s.dirty && !s.hint;
    const record = { id: q.id, level: l.id, clean: !s.dirty, independent, claim: s.claim && s.claim.flag === q.result };
    s.records.push(record); s.levelRecords.push(record);
    if (q.id === 'SF-02') event(s, 'tutorial_completed', {});
    // Hatalı veya yardımlı bağımsız görev aynı örnekle değil, havuzdaki başka örnekle yeniden ölçülür.
    if (l.measured && !exam(s) && !independent && s.spare.length) s.queue.push(s.spare.shift());
    if (s.ti < s.queue.length - 1) { s.ti++; begin(s); return; }
    const good = s.levelRecords.filter(r => r.independent).length;
    if (l.measured && good >= 2) s.mastery[l.id] = { clean: good, total: s.levelRecords.length };
    event(s, 'level_completed', { phase: l.phase, tasksTotal: s.levelRecords.length,
      tasksCorrect: s.levelRecords.filter(r => r.clean).length, tasksIndependentCorrect: good });
    if (!s.parts.includes(l.id)) s.parts.push(l.id);
    s.port = true; s.err = null; s.help = false;
  }
  function apply(s, a) {
    const k = a.id;
    s.events = [];
    if (k === 'listen') return;
    if (k === 'sail') {
      if (s.li === LEVELS.length - 1) { s.done = true; return; }
      start(s, s.li + 1); return;
    }
    if (k === 'again') { start(s, s.li); return; }
    if (k === 'mend') { mend(s); return; }
    const q = task(s);
    if (k === 'hint') {
      s.help = true; s.hint = measured(s) ? 1 : Math.min(3, s.hint + 1);
      event(s, 'hint_used', { taskId: q.id, hintLevel: s.hint }); return;
    }
    s.err = null;
    if (k.startsWith('key-')) {
      const ch = k.slice(4);
      if (ch === 'del') s.input = s.input.slice(0, -1);
      else if (s.input.length < 6 && !(ch === ',' && s.input.includes(','))) s.input += ch;
      return;
    }
    if (k.startsWith('add-')) {
      if (s.trial) s.trial = null;
      s.blocks.push(Number(k.slice(4)));
      if (s.step === 'balance' && sum(s.blocks) === q.m) advance(s);
      return;
    }
    if (s.step === 'method') {
      if (k === 'back') { s.say.pop(); return; }
      if (k !== 'check') { s.say.push(Number(k.slice(4))); return; }
      const at = s.say.findIndex((x, i) => SAY[i][x]);
      s.gap = at < 0 ? null : at;
      if (check(s, 'method', s.say.join('-'), at < 0 ? null : SAY[at][s.say[at]])) advance(s); else s.say = s.say.slice(0, at);
      return;
    }
    if (k === 'back') { s.trial = null; s.blocks.pop(); return; }
    if (k.startsWith('top-')) { s.top = k.slice(4); return; }
    if (k.startsWith('unit-')) { s.unit = k.slice(5); return; }
    if (k.startsWith('why-')) s.why = k.slice(4);
    if (k.startsWith('flag-')) s.flag = k.slice(5);
    if (s.step === 'claim') {
      if (s.flag && s.why) { s.claim = { flag: s.flag, why: s.why }; advance(s); }
      return;
    }
    if (k.startsWith('flag-')) return;
    if (k === 'check' && s.step === 'read') {
      const n = num(s.input), code = n === q.v ? null : q.initial && n === q.initial + q.v ? 'E_FINAL_READ' : 'E_READ';
      s.vIn = n > 0 ? n : q.v;
      if (check(s, 'read', s.input, code)) advance(s); else s.input = '';
      return;
    }
    if (k === 'check') {
      const n = num(s.input), v = exam(s) ? s.vIn : q.v; // sınavda sonraki adım öğrencinin kendi okumasıyla değerlendirilir
      const code = s.top === 'v' ? 'E_DIVIDE_ORDER' : asksUnit(s) && s.unit !== 'gcm' ? 'E_UNIT'
        : Math.abs(n - q.d) < 1e-9 || Math.abs(n - density(q.m, v)) < .0051 && v !== q.v ? null : 'E_CALC';
      const unit = { gcm: 'g/cm³', cmg: 'cm³/g', mul: 'g·cm³' }[s.unit || (s.top === 'v' ? 'cmg' : 'gcm')];
      if (check(s, 'density', [s.top === 'v' ? 'V/m' : 'm/V', s.input, unit].join(' '), code)) { s.dIn = n; advance(s); }
      else { if (code !== 'E_UNIT') s.input = ''; if (code === 'E_DIVIDE_ORDER') { s.top = null; s.unit = null; } if (code === 'E_UNIT') s.unit = null; }
      return;
    }
    if (k.startsWith('card-')) {
      const card = k.slice(5);
      const code = card === 'mass' ? 'E_MASS_ONLY' : card === 'size' ? 'E_SIZE_ONLY' : card !== rightCard(q) ? 'E_COMPARE'
        : s.flag !== q.result ? 'E_PREDICT' : null;
      s.card = card;
      if (check(s, 'reason', card + '+' + s.flag, code)) advance(s); else s.card = null;
      return;
    }
    if (k === 'dunk') {
      const m = sandMass(s);
      s.trial = position(m, q.v);
      if (check(s, 'tune', m + ' g', s.trial === 'stay' ? null : 'E_TUNE')) { s.flag = 'stay'; advance(s); }
      return;
    }
    if (k === 'press' || k === 'pinch') { s.trial = null; s.hull += k === 'press' ? 1 : -1; return; }
    if (k === 'launch') {
      const m = boatMass(s), v = HULLS[s.hull];
      s.trial = position(m, v);
      s.tests = (s.tests || []).concat({ m, v, r: s.trial }).slice(-3);
      if (!check(s, s.lamp ? 'boat-load' : 'boat', m + ' g / ' + v + ' cm³', m < v ? null : 'E_SHAPE')) return;
      if (!s.lamp) s.lamp = true; else advance(s);
      return;
    }
    if (k === 'whatif') { s.sunk = true; return; }
    if (k === 'thaw') { s.sunk = false; advance(s); return; }
    advance(s); // pick, weigh, immerse, freeze, release, next
  }

  // Geçerli bütün doğru eylemler. İddia adımında yanlış yoktur, her bayrak ve kart geçerlidir.
  function goods(s) {
    if (s.done) return [];
    if (s.port) return ['sail'];
    const q = task(s);
    const typed = goal => s.input === goal ? 'check' : goal.startsWith(s.input) ? 'key-' + goal[s.input.length] : 'key-del';
    const fill = (left, list) => left < 0 ? 'back' : 'add-' + list.find(b => b <= left);
    switch (s.step) {
      case 'claim': return !s.flag ? FLAGS : ['why-stuff', 'why-mass', 'why-size'];
      case 'balance': return [fill(q.m - sum(s.blocks), BLOCKS)];
      case 'read': return [num(s.input) === q.v ? 'check' : typed(fmt(q.v))];
      case 'density': return [s.top !== 'm' ? 'top-m' : asksUnit(s) && s.unit !== 'gcm' ? 'unit-gcm' : num(s.input) === q.d ? 'check' : typed(fmt(q.d))];
      case 'verdict': return [s.flag !== q.result ? 'flag-' + q.result : 'card-' + rightCard(q)];
      case 'method': { const bad = s.say.findIndex(x => x); return [bad >= 0 ? 'back' : s.say.length < 3 ? 'say-0' : 'check']; }
      case 'tune': { const left = q.v - sandMass(s); return [left ? fill(left, SAND) : 'dunk']; }
      case 'shape': return [HULLS[s.hull] > boatMass(s) ? 'launch' : 'press'];
      case 'winter': return [s.sunk ? 'thaw' : 'whatif'];
      case 'observe': return ['next'];
      default: return [s.step];
    }
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 900) {
      const a = goods(s)[0];
      if (!actions(s).some(x => x.id === a)) throw Error(s.step + ' ' + a);
      route.push(a); apply(s, { id: a });
    }
    return route;
  }
  function progress(s) {
    if (s.done) return 1;
    const seq = SEQ[task(s).kind], inTask = s.port ? 1 : seq.indexOf(s.step) / seq.length;
    return Math.min(.99, ((s.mend ?? s.li) + Math.min(s.mend == null ? 1 : 0, (s.ti + inTask) / s.queue.length)) / LEVELS.length);
  }
  window.GAME_RULES = { LEVELS, ERROR_TO_LEVEL, SEQ, HULLS, BLOCKS, SAND, repairs, task, fmt, density, position, rightCard, asksUnit, sandMass, boatMass, sum,
    mendStep, init, actions, apply, level, solve, progress, measured, exam,
    step: s => ({ kind: s.port ? 'port' : s.step }),
    phase: s => level(s).id,
    stage: s => level(s).phase,
    jumpTo(s, i) { if (!LEVELS[i]) return false; s.events = []; s.done = false; start(s, i); return true; },
    status: s => s.done ? 'won' : 'playing',
    goodActions: s => new Set(goods(s)),
    tags(s, a) {
      if (a.idle || s.port || s.step === 'claim' || ['hint', 'back', 'key-del', 'pinch'].includes(a.id) || a.id.startsWith('add-')) return [];
      const key = ['pick', 'weigh', 'immerse', 'read', 'freeze'].includes(s.step) ? 1 : s.step === 'density' ? 2 : 3;
      const probe = JSON.parse(JSON.stringify(s)); apply(probe, a);
      const answer = probe.events.find(e => e.type === 'attempt');
      return ['K' + key + ':' + ((answer ? answer.payload.correct : goods(s).includes(a.id)) ? 'follow' : 'violate')];
    } };
})();
