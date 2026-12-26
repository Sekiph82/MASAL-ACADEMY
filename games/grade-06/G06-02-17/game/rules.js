// Batıyor mu? v2 — iddia, dünyada ölçme, yoğunluk, gerekçe, sınama. Saf kurallar, DOM yok.
(() => {
  'use strict';
  const tasks = window.SINK_TASKS;
  const byId = Object.fromEntries(tasks.map(q => [q.id, q]));
  const G = 'G06-02-17-';
  const { JOBS, repairs: jobRepairs, own: jobOwn } = window.SINK_JOBS;
  const LEVELS = [
    { id: G + 'L01', phase: 'model' }, { id: G + 'L02', phase: 'partial' }, { id: G + 'L03', phase: 'guided' },
    { id: G + 'L04', phase: 'independent' }, { id: G + 'L05', phase: 'transfer' }, { id: G + 'L06', phase: 'exam' },
    { id: G + 'L07', phase: 'partial' },
    // Sonradan eklenenler sona yazılır: eski kimliklerin sırası ve anlamı değişmez. Oyun sırası ORDER’dadır.
    { id: G + 'L08', phase: 'partial' }, { id: G + 'L09', phase: 'partial' }, { id: G + 'L10', phase: 'partial' }, { id: G + 'L11', phase: 'partial' },
    ...[12, 13, 14, 15, 16, 17, 23, 24, 18, 19, 21].map(n => ({ id: G + 'L' + n, phase: 'partial' }))
  ].map(l => {
    const pool = tasks.filter(q => q.levelId === l.id).map(q => q.id);
    const measured = ['independent', 'transfer', 'exam'].includes(l.phase);
    const kind = byId[pool[0]].kind, fresh = ['cut', 'sort', 'layer', 'proof'].includes(kind) || !!JOBS[kind]; // 8 görevlik havuz, her gelişte 4 (MEB 5, yeni durum 2)
    const count = measured ? 2 : kind === 'meb' ? 5 : kind === 'site' ? 2 : fresh ? 4 : pool.filter(id => byId[id].set !== 2).length;
    // Yıldız için ilk seferde ve ipucusuz doğru sayısı.
    return { ...l, pool, kind, measured, fresh, count, need: measured ? 2 : Math.ceil(count * .75), n: 1 };
  });
  const ORDER = [1, 2, 8, 9, 12, 3, 10, 11, 4, 5, 6, 13, 14, 15, 16, 17, 24, 18, 19, 21, 23, 7].map(n => G + 'L' + String(n).padStart(2, '0'));
  const at = id => LEVELS.findIndex(l => l.id === id);
  const SEQ = {
    full: ['pick', 'claim', 'weigh', 'balance', 'immerse', 'read', 'density', 'verdict', 'release', 'observe'],
    same: ['pick', 'claim', 'density', 'verdict', 'release', 'observe'],
    tune: ['pick', 'immerse', 'read', 'tune', 'observe'],
    ice: ['pick', 'freeze', 'claim', 'density', 'verdict', 'release', 'winter', 'observe'],
    sheet: ['read', 'density', 'verdict', 'method', 'observe'],
    exam: ['read', 'density', 'verdict'],
    taka: ['pick', 'claim', 'release', 'shape', 'observe'],
    cut: ['saw', 'float', 'observe'],
    sort: ['sort', 'observe'],
    layer: ['layer', 'bead', 'observe'],
    proof: ['proof', 'predict', 'observe'],
    ...Object.fromEntries(Object.entries(JOBS).map(([k, j]) => [k, j.seq]))
  };
  // Aynı hedef, başka iş: her görevde oku-yaz-böl tekrarlanmaz. Yol görev başlarken kayda yazılır; eski kayıtlar eski sırayla biter.
  const WAYS = {
    short: ['pick', 'claim', 'release', 'observe'],
    versus: ['pick', 'claim', 'weigh', 'balance', 'immerse', 'match', 'verdict', 'release', 'observe'],
    vsheet: ['verdict', 'method', 'observe'],
    load: ['load', 'observe'],
    quick: ['read', 'verdict'],
    bpredict: ['bpredict', 'observe'], spick: ['spick', 'observe'], splan: ['splan', 'observe'] // L18–L19: indirmeden ya da dökmeden karar
  };
  const seqOf = s => WAYS[s.way] || SEQ[task(s).kind];
  const BLOCKS = [50, 20, 10, 5, 2], LOAD = [10, 5, 2, 1], CUP = [50, 10], SAND = [20, 10, 5], HULLS = [40, 60, 80, 100, 120];
  // Hata → tekrar kurulacak adım. Seviye eşlemesi ERROR_TO_LEVEL içindedir.
  const repairs = { E_READ: 'read', E_FINAL_READ: 'read', E_DIVIDE_ORDER: 'density', E_UNIT: 'density', E_CALC: 'density',
    E_MASS_ONLY: 'verdict', E_SIZE_ONLY: 'verdict', E_COMPARE: 'verdict', E_PREDICT: 'verdict', E_TUNE: 'tune', E_SHAPE: 'shape',
    E_CUT_GRAM: 'saw', E_CUT_PART: 'saw', E_CUT: 'saw', E_PIECE: 'float', E_SORT_READ: 'sort', E_SORT_MASS: 'sort', E_SORT: 'sort',
    E_LAYER_MASS: 'layer', E_LAYER_FLIP: 'layer', E_LAYER: 'layer', E_BEAD_WATER: 'bead', E_BEAD: 'bead',
    E_PROOF_AGREES: 'proof', E_PROOF_OUT: 'proof', E_PROOF_PLACE: 'predict', ...jobRepairs };
  const OWN = { E_TUNE: 'L02', E_SHAPE: 'L07', E_CUT_GRAM: 'L08', E_CUT_PART: 'L08', E_CUT: 'L08', E_PIECE: 'L08', E_SORT_READ: 'L09', E_SORT_MASS: 'L09', E_SORT: 'L09',
    E_LAYER_MASS: 'L10', E_LAYER_FLIP: 'L10', E_LAYER: 'L10', E_BEAD_WATER: 'L10', E_BEAD: 'L10', E_PROOF_AGREES: 'L11', E_PROOF_OUT: 'L11', E_PROOF_PLACE: 'L11', ...jobOwn };
  // Yöntem cümlesi: her boşlukta ilk seçenek doğrudur, ekranda sıra görevden göreve döner.
  const SAY = [[null, 'E_DIVIDE_ORDER', 'E_CALC'], [null, 'E_MASS_ONLY', 'E_SIZE_ONLY'], [null, 'E_COMPARE', 'E_MASS_ONLY']];
  const MEND = 'SF-02', MEND_ORDER = ['read', 'density', 'verdict']; // onarım: ilk bölümün örneği, takılınan adımdan başlar
  const ERROR_TO_LEVEL = Object.fromEntries(Object.keys(repairs).map(k =>
    [k, G + (OWN[k] || 'L01')]));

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
  const asksUnit = s => measured(s) || /^SF-0[24]/.test(task(s).id);
  // Yeni tezgâhlarda yardım azalır: ilk iki görevde iki kademe, üçüncüde tek, dördüncüde yok.
  const maxHint = s => ['meb', 'site'].includes(task(s).kind) ? 0 : JOBS[task(s).kind] ? [2, 2, 1, 0][Math.min(s.ti, 3)] : 2;
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });
  const sandMass = s => task(s).shell + sum(s.blocks);
  const boatMass = s => task(s).m + (s.lamp ? task(s).lamp : 0);

  function begin(s) {
    const q = task(s);
    s.way = WAYS[q.way] ? q.way : null;
    Object.assign(s, { step: (WAYS[s.way] || SEQ[q.kind])[0], input: '', top: null, unit: null, flag: null, why: null, claim: null, card: null,
      blocks: [], hull: 0, lamp: false, trial: null, sunk: false, err: null, dirty: false, help: false, misses: 0, vIn: null, dIn: null, say: [], gap: null,
      hint: q.phase === 'model' ? 3 : q.phase === 'guided' ? 1 : 0, port: false,
      job: {}, quiz: null, mark: null, sel: null, placed: [null, null, null], slots: [null, null, null], rest: null, sample: null, usedHint: false, gone: null });
    s.seen = s.seen || {};
    s.seen[q.id] = (s.seen[q.id] || 0) + 1;
  }
  // Görülmeyen görev önce gelir; eşit görülenler tohuma göre karışır.
  const mix = (seed, id) => { let h = seed >>> 0; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0; return h; };
  const unseenFirst = (s, ids) => ids.map((id, i) => [id, s.seen?.[id] || 0, mix(s.seed, id), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
  const unseen = (s, li) => LEVELS[li].pool.filter(id => !s.seen?.[id]).length;
  function start(s, li) {
    const l = LEVELS[li];
    s.li = li; s.level = l.id; s.ti = 0; s.levelRecords = []; s.slips = []; s.answers = []; s.mend = null;
    const round = s.round[l.id] || 0;
    if (l.measured) {
      // Dört görevlik havuz iki çifte ayrılır (her çift farklı sonuç ve iki ölçüm yöntemi). Az görülen çift önce gelir.
      const pairs = [l.pool.slice(0, 2), l.pool.slice(2, 4)], times = pairs.map(p => sum(p.map(id => s.seen?.[id] || 0)));
      const half = times[0] === times[1] ? (s.seed + round) % 2 : times[0] < times[1] ? 0 : 1, first = (s.seed >> 1) % 2;
      s.queue = first ? [...pairs[half]].reverse() : [...pairs[half]]; s.spare = [...pairs[1 - half]];
    } else {
      // Tekrar gelişte aynı görevler dönmesin: az görülen takım gelir (eşitse birinci).
      const sets = [1, 2].map(n => l.pool.filter(id => (byId[id].set || 1) === n)).filter(x => x.length);
      sets.sort((a, b) => sum(a.map(id => s.seen?.[id] || 0)) - sum(b.map(id => s.seen?.[id] || 0)));
      // Görülmemiş görev varken görülen geri gelmez: son turda yalnız kalanlar sorulur (tek görev kalırsa iki).
      const rest = unseen(s, li), n = l.fresh && l.kind !== 'meb' && rest && rest < l.count ? Math.max(2, rest) : l.count;
      s.queue = l.fresh ? unseenFirst(s, l.pool).slice(0, n) : [...sets[0]]; s.spare = [];
    }
    s.round[l.id] = round + 1;
    s.unlocked = Math.max(s.unlocked, li);
    begin(s);
    event(s, 'level_started', { phase: l.phase });
  }
  // Hatadan onarıma: takılınan en erken adım birlikte yeniden yapılır, sonra aynı bölüm öbür örneklerle ölçülür.
  const mendStep = s => s.port && measured(s) && !s.mastery[level(s).id] ? MEND_ORDER.find(k => (s.slips || []).includes(k)) : undefined;
  // Sınavda iki bağımsız doğru çıkmadıysa devamdan önce takılınan adım bir kez birlikte yapılır (rastgele dokunuşla geçilmez, ceza da yoktur).
  const mustMend = s => exam(s) && !!mendStep(s) && !s.mended?.[level(s).id];
  function mend(s) {
    const back = s.li, step = mendStep(s);
    s.li = at(byId[MEND].levelId); s.level = LEVELS[s.li].id; s.ti = 0; s.queue = [MEND]; s.spare = []; s.levelRecords = [];
    begin(s); s.step = step; s.blocks = [byId[MEND].m]; s.mend = back;
    event(s, 'level_started', { phase: level(s).phase });
  }
  function init(seed) {
    const s = { v: 3, seed, li: 0, ti: 0, queue: [], spare: [], events: [], done: false, records: [], levelRecords: [], round: {}, mastery: {}, parts: [], unlocked: 0, seen: {}, passed: {} };
    start(s, 0);
    return s;
  }
  // Kayıt kimlikle okunur. 2. sürümde seviye sıra numarasıydı (ilk yedi sıra değişmedi); görülen ve yıldız kayıtlardan çıkarılır.
  function migrate(old) {
    if (!old || ![2, 3].includes(old.v) || !Array.isArray(old.queue) || !old.queue.length || !old.queue.every(id => byId[id]) || typeof old.step !== 'string') return null;
    const s = JSON.parse(JSON.stringify(old));
    const li = s.level ? at(s.level) : s.li;
    if (!LEVELS[li]) return null;
    s.li = li; s.level = LEVELS[li].id; s.job = s.job || {}; s.records = s.records || []; s.parts = s.parts || []; s.mastery = s.mastery || {};
    if (s.v === 2) {
      s.v = 3; s.seen = {}; s.passed = {};
      for (const r of s.records) s.seen[r.id] = (s.seen[r.id] || 0) + 1;
      if (!s.port && !s.done) s.seen[s.queue[s.ti]] = (s.seen[s.queue[s.ti]] || 0) + 1;
      for (const l of LEVELS) if (s.parts.includes(l.id)) {
        const mine = s.records.filter(r => r.level === l.id);
        if (l.measured ? s.mastery[l.id] : mine.filter(r => r.clean).length >= l.need) s.passed[l.id] = true;
      }
      Object.assign(s, { mark: null, sel: null, placed: [null, null, null], slots: [null, null, null], rest: null, sample: null, usedHint: false, gone: null });
    }
    return s;
  }
  const pad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', ','].map(k => 'key-' + k);
  const FLAGS = ['flag-float', 'flag-stay', 'flag-sink'];
  const CARDS = ['card-less', 'card-same', 'card-more', 'card-mass', 'card-size'];
  function actions(s) {
    if (s.done) return [];
    if (s.quiz) return [...[...pad, ...(s.input ? ['check'] : [])].map(id => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
    const add = list => s.blocks.length < 8 ? list.map(b => 'add-' + b) : [];
    let ids;
    const q0 = task(s);
    // Yeni bölümlerde yıldız alınmadan "devam" yoktur: yeni görevlerle yine denenir (harita her zaman açıktır).
    if (s.port && level(s).fresh) ids = [...(s.passed[level(s).id] || level(s).kind === 'meb' ? ['sail'] : []), 'again'];
    else if (s.port) ids = [...(mustMend(s) ? [] : ['sail']), ...(mendStep(s) ? ['mend'] : []), ...(level(s).measured && !s.mastery[level(s).id] ? ['again'] : [])];
    else if (JOBS[q0.kind] && s.step !== 'observe') ids = JOBS[q0.kind].actions(s, q0);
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
      match: () => [...((s.job.cup || []).length < 8 ? CUP.map(b => 'cup-' + b) : []), ...((s.job.cup || []).length ? ['cup-back', 'check'] : [])],
      load: () => [...add(LOAD), ...(s.blocks.length ? ['back'] : []), 'dunk'],
      tune: () => [...add(SAND), ...(s.blocks.length ? ['back'] : []), 'dunk'],
      shape: () => [...(s.hull < HULLS.length - 1 ? ['press'] : []), ...(s.hull ? ['pinch'] : []), 'launch'],
      winter: () => [s.sunk ? 'thaw' : 'whatif'],
      observe: () => ['next'],
      saw: () => [...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => 'mark-' + n), ...(s.mark ? ['cut'] : [])],
      float: () => [...FLAGS],
      sort: () => [...[0, 1, 2].filter(i => s.placed[i] === null).map(i => 'parcel-' + i), ...(s.sel !== null ? [0, 1, 2, 3].map(i => 'bin-' + i) : [])],
      layer: () => [...[0, 1, 2].map(i => 'liq-' + i), ...(s.sel !== null ? [0, 1, 2].map(i => 'slot-' + i) : []), ...(s.slots.every(x => x !== null) ? ['pour'] : [])],
      bead: () => [0, 1, 2, 3].map(i => 'rest-' + i),
      proof: () => q0.samples.map((x, i) => 'sample-' + i),
      predict: () => [...FLAGS]
    }[s.step]();
    if (!s.port && (!s.help || s.err) && !exam(s) && ['read', 'density', 'verdict', 'method', 'tune', 'shape', 'balance', 'match', 'load'].includes(s.step) && task(s).phase !== 'model') ids.push('hint');
    if (!s.port && level(s).fresh && s.step !== 'observe' && maxHint(s) && (s.err || !s.help || s.hint < maxHint(s))) ids.push('hint'); // iki kademeli ipucu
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
    if (!level(s).fresh) s.hint = measured(s) ? 1 : Math.max(1, s.hint);
    s.repair = { levelId: ERROR_TO_LEVEL[code], step: repairs[code], code };
    return false;
  }
  function advance(s) {
    const seq = seqOf(s);
    const i = seq.indexOf(s.step);
    if (i < seq.length - 1) { s.step = seq[i + 1]; s.input = ''; s.help = false; s.misses = 0; return; }
    finishTask(s);
  }
  function finishTask(s, skipped) {
    const q = task(s), l = level(s);
    if (s.mend != null) { s.mended = { ...s.mended, [LEVELS[s.mend].id]: true }; start(s, s.mend); return; }
    const independent = l.measured && !s.dirty && !s.hint;
    if (!skipped) {
    const record = { id: q.id, level: l.id, clean: !s.dirty, independent, claim: s.claim && s.claim.flag === q.result, hinted: s.usedHint };
    if (l.kind === 'meb') record.fresh = (s.seen[q.id] || 0) <= 1;
    s.records.push(record); s.levelRecords.push(record);
    if (q.id.startsWith('SF-02')) event(s, 'tutorial_completed', {});
    // Hatalı veya yardımlı bağımsız görev aynı örnekle değil, havuzdaki başka örnekle yeniden ölçülür.
    if (l.measured && !exam(s) && !independent && s.spare.length) s.queue.push(s.spare.shift());
    if (s.ti < s.queue.length - 1) { s.ti++; begin(s); return; }
    }
    const good = s.levelRecords.filter(r => r.independent).length;
    if (l.measured && good >= 2) s.mastery[l.id] = { clean: good, total: s.levelRecords.length };
    event(s, 'level_completed', { phase: l.phase, tasksTotal: s.levelRecords.length,
      tasksCorrect: s.levelRecords.filter(r => r.clean).length, tasksIndependentCorrect: good });
    if (!s.parts.includes(l.id)) s.parts.push(l.id);
    const starred = l.measured ? good >= 2 : s.levelRecords.filter(r => r.clean && !r.hinted && r.fresh !== false).length >= (l.fresh && s.queue.length < l.count ? Math.ceil(s.queue.length * .75) : l.need);
    if (starred) s.passed[l.id] = true;
    s.port = true; s.err = null; s.help = false;
  }
  // Seçmeli bir işte yanılınca, yeniden seçmeden önce ilgili sayı bulunup yazılır. Ceza değil: nedeni sayıyla görür;
  // rastgele dokunuş da bir bölümü bitiremez, tekrar tekrar gelerek yıldız da toplayamaz.
  function quizOf(s, q, step, k) {
    const of = (o, name) => ({ name: name || o.name, m: o.m, v: o.v });
    const [, arg] = k.split('-'), n = Number(arg);
    switch (step) {
      case 'saw': return q.sample ? of(q.sample, q.sample.name || q.name) : { name: q.name, m: q.barM, v: q.barV };
      case 'float': return { name: q.name, m: q.answer * q.barM / 10, v: q.answer * q.sliceV };
      case 'sort': return of(q.parcels[s.gone[0]], 'paket ' + (s.gone[0] + 1));
      case 'layer': return of(q.liquids[s.gone[0]]);
      case 'bead': return of(q.bead);
      case 'proof': return of(q.samples[n], q.samples[n].letter + ' parçası');
      case 'predict': return of(q.samples[s.sample], q.samples[s.sample].letter + ' parçası');
      case 'drop': case 'drop2': return of(s.job.fell);
      case 'bath': return of(s.err === 'E_BATH_FIRST' ? q.a : q.b);
      case 'third': return of(q.c);
      case 'sieve': case 'spick': case 'splan': return s.job.bad == null ? null : of(q.kinds[s.job.bad]);
      case 'bpredict': return of(window.SINK_JOBS.boxSum(q, s.job.seen.box), 'kutunun tamamı');
      case 'atest': return q.cell === 'place' ? { name: q.rows[q.row].name, m: q.m, v: q.v } : null;
      case 's0': case 's1': case 's2': return { ...of(q.objects[Number(step[1])]), advance: true };
      case 'shape': return { name: q.name, mass: boatMass(s) };
      default: return null;
    }
  }
  // Sayı tutmazsa merdiven: 1) hangi iki sayı birbirine ait, 2) başka bir örnek birlikte çözülür,
  // örnekten sonra da tutmazsa işlem sonucuyla gösterilir. Ceza ve süre yok; kimse bu ekranda kalmaz.
  const EXAMPLES = [[60, 30], [90, 30], [80, 20], [100, 20], [50, 25]], LOADS = [[50, 10], [30, 20], [40, 5]];
  function stuck(s) {
    const z = s.quiz; s.err = 'E_QUIZ';
    if (z.ex) { z.ex = { ...z.ex, shown: true }; return; }
    z.tries = (z.tries || 0) + 1;
    if (z.tries < 2) return;
    if (z.tried) { z.shown = true; return; }
    const list = z.mass ? LOADS : EXAMPLES, at = (s.ti + s.li) % list.length;
    const pair = [...list.slice(at), ...list.slice(0, at)].find(([a, b]) => fmt(z.mass ? a + b : a / b) !== z.goal);
    z.ex = { a: pair[0], b: pair[1], goal: fmt(z.mass ? pair[0] + pair[1] : pair[0] / pair[1]) };
  }
  function ask(s, q, step, k) {
    const x = s.err && level(s).fresh ? quizOf(s, q, step, k) : step === 'shape' && s.err ? quizOf(s, q, step, k) : null;
    if (!x) return;
    s.quiz = { ...x, code: s.err, goal: fmt(x.mass ?? x.m / x.v) };
    s.input = '';
  }
  function apply(s, a) {
    const k = a.id;
    s.events = [];
    if (k === 'listen') return;
    if (k === 'sail') {
      const next = ORDER.indexOf(level(s).id) + 1;
      if (next >= ORDER.length) { s.done = true; return; }
      start(s, at(ORDER[next])); return;
    }
    if (k === 'again') { start(s, s.li); return; }
    if (k === 'mend') { mend(s); return; }
    const q = task(s);
    if (s.quiz) {
      s.err = null;
      if (k.startsWith('key-')) {
        const ch = k.slice(4);
        if (ch === 'del') s.input = s.input.slice(0, -1);
        else if (s.input.length < 6 && !(ch === ',' && s.input.includes(','))) s.input += ch;
      } else if (k === 'check') {
        const right = Math.abs(num(s.input) - num((s.quiz.ex || s.quiz).goal)) < .006;
        s.input = '';
        if (!right) { stuck(s); return; }
        // Örnek birlikte çözüldü: kendi sorusuna döner.
        if (s.quiz.ex) { s.quiz = { ...s.quiz, ex: null, tries: 1, tried: true }; return; }
        const on = s.quiz.advance;
        s.quiz = null;
        if (on) { s.job.shown = false; s.flag = null; advance(s); }
      }
      return;
    }
    if (k === 'hint') {
      s.help = true; s.usedHint = true; s.err = null; s.hint = measured(s) ? 1 : Math.min(level(s).fresh ? maxHint(s) : 3, s.hint + 1);
      event(s, 'hint_used', { taskId: q.id, hintLevel: s.hint }); return;
    }
    s.err = null;
    const step = s.step;
    if (JOBS[q.kind] && step !== 'observe' && JOBS[q.kind].apply(s, q, k, context(s, q))) { ask(s, q, step, k); return; }
    if (level(s).fresh && workshop(s, k)) { ask(s, q, step, k); return; }
    if (k.startsWith('cup-')) {
      s.job.cup = s.job.cup || [];
      if (k === 'cup-back') s.job.cup.pop(); else s.job.cup.push(Number(k.slice(4)));
      return;
    }
    if (k === 'check' && s.step === 'match') {
      const got = sum(s.job.cup || []);
      if (check(s, 'match', got + ' cm³', got === q.v ? null : 'E_READ')) advance(s);
      return;
    }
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
      const m = s.step === 'load' ? q.m + sum(s.blocks) : sandMass(s);
      s.trial = position(m, q.v);
      if (check(s, s.step, m + ' g', s.trial === 'stay' ? null : 'E_TUNE')) { s.flag = 'stay'; advance(s); }
      return;
    }
    if (k === 'press' || k === 'pinch') { s.trial = null; s.hull += k === 'press' ? 1 : -1; return; }
    if (k === 'launch') {
      const m = boatMass(s), v = HULLS[s.hull];
      s.trial = position(m, v);
      s.tests = (s.tests || []).concat({ m, v, r: s.trial }).slice(-3);
      if (!check(s, s.lamp ? 'boat-load' : 'boat', m + ' g / ' + v + ' cm³', m < v ? null : 'E_SHAPE')) { ask(s, q, 'shape', k); return; }
      // lambalı denemeden önce yeni toplam kütleyi çocuk hesaplar
      if (!s.lamp) { s.lamp = true; s.quiz = { name: q.name, mass: boatMass(s), code: null, goal: fmt(boatMass(s)) }; s.input = ''; } else advance(s);
      return;
    }
    if (k === 'whatif') { s.sunk = true; return; }
    if (k === 'thaw') { s.sunk = false; advance(s); return; }
    advance(s); // pick, weigh, immerse, freeze, release, next
  }

  const context = (s, q) => ({
    check: (stepId, response, code) => check(s, stepId, response, code),
    advance: () => advance(s),
    // MEB görseli açılamayınca: soru görülmüş sayılmaz, sonrakine geçilir.
    skip() {
      s.seen[q.id] = Math.max(0, (s.seen[q.id] || 1) - 1);
      if (s.ti < s.queue.length - 1) { s.ti++; begin(s); return; }
      finishTask(s, true);
    }
  });
  // L08–L11: cevap dünyada bir iştir (kes, taşı, dök, seç). Her karar tek tek denetlenir.
  function sawCode(q, mark) {
    if (mark === q.answer) return null;
    if (q.mode !== 'rest' && mark * q.sliceV === q.want) return 'E_CUT_GRAM';
    if (q.mode === 'rest' && mark === 10 - q.answer) return 'E_CUT_PART';
    return 'E_CUT';
  }
  function sortCode(q, i, bin) {
    const p = q.parcels[i];
    if (bin === p.answer) return null;
    const near = x => q.bins.reduce((best, b, j) => Math.abs(b.d - x) < Math.abs(q.bins[best].d - x) ? j : best, 0);
    if (p.initial && near(p.m / (p.initial + p.v)) === bin) return 'E_SORT_READ';
    const heavy = q.parcels.every(o => o.m <= p.m), light = q.parcels.every(o => o.m >= p.m);
    if (heavy && q.bins[bin].d > q.bins[p.answer].d || light && q.bins[bin].d < q.bins[p.answer].d) return 'E_SORT_MASS';
    return 'E_SORT';
  }
  function layerCode(q, slots) {
    if (slots.every((x, i) => x === q.order[i])) return null;
    const byMass = [0, 1, 2].sort((a, b) => q.liquids[a].m - q.liquids[b].m);
    if (slots.every((x, i) => x === q.order[2 - i])) return 'E_LAYER_FLIP';
    if (slots.every((x, i) => x === byMass[i])) return 'E_LAYER_MASS';
    return 'E_LAYER';
  }
  // Suyun altında/üstünde kalır diye yalnız suyla kıyaslayan seçim
  function beadCode(q, rest) {
    if (rest === q.rest) return null;
    return q.bead.d < 1 && rest === 0 || q.bead.d > 1 && rest === 3 ? 'E_BEAD_WATER' : 'E_BEAD';
  }
  function meets(q, x) { const v = x[q.claim.attr]; return q.claim.cmp === '>' ? v > q.claim.x : v < q.claim.x; }
  function proofCode(q, i) {
    if (i === q.answer) return null;
    return meets(q, q.samples[i]) ? 'E_PROOF_AGREES' : 'E_PROOF_OUT';
  }
  function workshop(s, k) {
    const q = task(s), [type, arg] = k.split('-'), n = Number(arg);
    if (type === 'mark') { s.mark = n; return true; }
    if (k === 'cut') {
      s.gone = s.mark;
      if (check(s, 'saw', s.mark + '. çizgi', sawCode(q, s.mark))) advance(s); else s.mark = null;
      return true;
    }
    if (s.step === 'float' && type === 'flag') {
      s.flag = arg;
      if (check(s, 'float', arg, arg === q.result ? null : 'E_PIECE')) advance(s); else s.flag = null;
      return true;
    }
    if (s.step === 'sort' && type === 'parcel') { s.sel = n; return true; }
    if (type === 'bin') {
      s.gone = [s.sel, n];
      const code = sortCode(q, s.sel, n);
      if (check(s, 'sort', 'paket ' + (s.sel + 1) + ' → ' + q.bins[n].name, code)) { s.placed[s.sel] = n; s.sel = null; if (s.placed.every(x => x !== null)) advance(s); }
      else s.missed = s.gone[0];
      return true;
    }
    if (type === 'liq') { s.sel = n; return true; }
    if (type === 'slot') { s.slots = s.slots.map(x => x === s.sel ? null : x); s.slots[n] = s.sel; s.sel = null; s.gone = null; return true; }
    if (k === 'pour') {
      s.gone = [...s.slots];
      const code = layerCode(q, s.slots);
      if (check(s, 'layer', s.slots.map(i => q.liquids[i].name).join(' / '), code)) advance(s); else s.slots = [null, null, null];
      return true;
    }
    if (type === 'rest') {
      s.rest = n;
      if (check(s, 'bead', n, beadCode(q, n))) advance(s);
      return true;
    }
    if (type === 'sample') {
      s.sample = n;
      if (check(s, 'proof', q.samples[n].letter, proofCode(q, n))) advance(s);
      return true;
    }
    if (s.step === 'predict' && type === 'flag') {
      s.flag = arg;
      if (check(s, 'predict', arg, arg === q.result ? null : 'E_PROOF_PLACE')) advance(s); else s.flag = null;
      return true;
    }
    return false;
  }

  // Geçerli bütün doğru eylemler. İddia adımında yanlış yoktur, her bayrak ve kart geçerlidir.
  function goods(s) {
    if (s.done) return [];
    if (s.port) return [level(s).fresh && !s.passed[level(s).id] && level(s).kind !== 'meb' ? 'again' : mustMend(s) ? 'mend' : 'sail'];
    const q = task(s);
    const typed = goal => s.input === goal ? 'check' : goal.startsWith(s.input) ? 'key-' + goal[s.input.length] : 'key-del';
    const fill = (left, list) => left < 0 ? 'back' : 'add-' + list.find(b => b <= left);
    if (s.quiz) return [typed((s.quiz.ex || s.quiz).goal)];
    if (JOBS[q.kind] && s.step !== 'observe') return [JOBS[q.kind].good(s, q)];
    switch (s.step) {
      case 'claim': return !s.flag ? FLAGS : ['why-stuff', 'why-mass', 'why-size'];
      case 'balance': return [fill(q.m - sum(s.blocks), BLOCKS)];
      case 'read': return [num(s.input) === q.v ? 'check' : typed(fmt(q.v))];
      case 'density': return [s.top !== 'm' ? 'top-m' : asksUnit(s) && s.unit !== 'gcm' ? 'unit-gcm' : num(s.input) === q.d ? 'check' : typed(fmt(q.d))];
      case 'verdict': return [s.flag !== q.result ? 'flag-' + q.result : 'card-' + rightCard(q)];
      case 'method': { const bad = s.say.findIndex(x => x); return [bad >= 0 ? 'back' : s.say.length < 3 ? 'say-0' : 'check']; }
      case 'match': { const left = q.v - sum(s.job.cup || []); return [!left ? 'check' : left < 0 ? 'cup-back' : 'cup-' + CUP.find(b => b <= left)]; }
      case 'load': { const left = q.v - q.m - sum(s.blocks); return [!left ? 'dunk' : fill(left, LOAD)]; }
      case 'tune': { const left = q.v - sandMass(s); return [left ? fill(left, SAND) : 'dunk']; }
      case 'shape': return [HULLS[s.hull] > boatMass(s) ? 'launch' : 'press'];
      case 'winter': return [s.sunk ? 'thaw' : 'whatif'];
      case 'observe': return ['next'];
      case 'saw': return [s.mark === q.answer ? 'cut' : 'mark-' + q.answer];
      case 'float': case 'predict': return ['flag-' + q.result];
      case 'sort': { const i = s.placed.indexOf(null); return [s.sel === i ? 'bin-' + q.parcels[i].answer : 'parcel-' + i]; }
      case 'layer': {
        const i = [0, 1, 2].findIndex(j => s.slots[j] !== q.order[j]);
        return [i < 0 ? 'pour' : s.sel === q.order[i] ? 'slot-' + i : 'liq-' + q.order[i]];
      }
      case 'bead': return ['rest-' + q.rest];
      case 'proof': return ['sample-' + q.answer];
      default: return [s.step];
    }
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 3000) {
      const a = goods(s)[0];
      if (!actions(s).some(x => x.id === a)) throw Error(s.step + ' ' + a);
      route.push(a); apply(s, { id: a });
    }
    return route;
  }
  function progress(s) {
    if (s.done) return 1;
    const seq = seqOf(s), inTask = s.port ? 1 : seq.indexOf(s.step) / seq.length;
    return Math.min(.99, (ORDER.indexOf(LEVELS[s.mend ?? s.li].id) + Math.min(s.mend == null ? 1 : 0, (s.ti + inTask) / s.queue.length)) / ORDER.length);
  }
  window.GAME_RULES = { LEVELS, ERROR_TO_LEVEL, SEQ, WAYS, seqOf, maxHint, LOAD, CUP, HULLS, BLOCKS, SAND, repairs, task, fmt, density, position, rightCard, asksUnit, sandMass, boatMass, sum,
    mendStep, mustMend, init, actions, apply, level, solve, progress, measured, exam, ORDER, unseen, migrate, meets,
    step: s => ({ kind: s.port ? 'port' : s.step }),
    phase: s => level(s).id,
    stage: s => level(s).phase,
    jumpTo(s, i) { if (!LEVELS[i]) return false; s.events = []; s.done = false; start(s, i); return true; },
    status: s => s.done ? 'won' : 'playing',
    goodActions: s => new Set(goods(s)),
    tags(s, a) {
      if (a.idle || s.port || s.quiz || s.step === 'claim' || ['hint', 'back', 'key-del', 'pinch', 'skip'].includes(a.id) || /^(add|cup|mark|parcel|liq|slot|fill|drain|bath|item|rank)-/.test(a.id)) return [];
      const key = ['pick', 'weigh', 'immerse', 'read', 'freeze'].includes(s.step) ? 1 : s.step === 'density' ? 2 : 3;
      const probe = JSON.parse(JSON.stringify(s)); apply(probe, a);
      const answer = probe.events.find(e => e.type === 'attempt');
      return ['K' + key + ':' + ((answer ? answer.payload.correct : goods(s).includes(a.id)) ? 'follow' : 'violate')];
    } };
})();
