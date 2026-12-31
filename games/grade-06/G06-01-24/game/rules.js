// G06-01-24 Matematik Adası — saf kurallar (DOM yok). GAME_CONTRACT v1.
// Dünya (main.js + js/stage.js) bu durumu okur; öğrenme kararı yalnız burada verilir. Koşma, zıplama, düşme kural değildir.
(() => {
  const C = window.MA_CONTENT;
  const GAME = 'G06-01-24';
  const LV = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const LEVELS = [
    ['T01', 'guided', 'Köprü: metreyle santimetre'], ['T01', 'independent', 'Köprü: tek başına'],
    ['T02', 'guided', 'Obur: en küçük ortak kat'], ['T02', 'independent', 'Obur: tek başına'],
    ['T03', 'guided', 'Taşlar: 6 ile bölünme'], ['T03', 'independent', 'Taşlar: tek başına'],
    ['T04', 'guided', 'Sepetler: en büyük ortak bölen'], ['T04', 'independent', 'Sepetler: tek başına'],
    ['T05', 'transfer', 'Yarım köprü: yeni durum'],
  ].map(([task, phase, title], i) => ({ id: LV(i + 1), n: i + 1, task, phase, title, room: ['T01', 'T02', 'T03', 'T04', 'T05'].indexOf(task) }));
  const ERROR_TO_LEVEL = {
    E_BIRIM: LV(1), E_KISA: LV(1), E_UZUN: LV(1),
    E_KAT_DEGIL: LV(3), E_KAT_KUCUK_DEGIL: LV(3),
    E_BOL_UC: LV(5), E_BOL_IKI: LV(5), E_BOL_HIC: LV(5),
    E_BOL_DEGIL: LV(7), E_BOL_BUYUK_DEGIL: LV(7), E_SEPET_ICI: LV(7),
    E_KALAN: LV(9),
  };
  const BANK = { T01: C.T01, T02: C.T02, T04: C.T04, T05: C.T05 };
  const KIND = { T01: 'bridge', T02: 'obur', T03: 'stones', T04: 'obur', T05: 'bridge' };

  const level = (S) => LEVELS[S.li];
  const independent = (S) => level(S).phase !== 'guided';
  /** İlk rehberli görev örnektir: Dot adımları gösterir; o çözüm yardımlı sayılır. */
  const modeled = (S) => level(S).phase === 'guided' && S.rep === 0;
  const emit = (S, e) => S.events.push(e);
  const taskId = (S) => `${GAME}-${level(S).task}-v${S.vi + 1}`;
  const steps = (S) => (level(S).task === 'T04' ? ['sepet', 'icerik'] : level(S).task === 'T03' ? ['sira1', 'sira2'] : ['kur']);
  const stepId = (S) => steps(S)[S.step];

  function itemOf(S) {
    const t = level(S).task;
    if (t === 'T03') return C.stonesItem((S.seed + S.used.T03 * 7919) >>> 0);
    return BANK[t][S.used[t] % BANK[t].length];
  }
  const item = (S) => S.item;
  function open(S) {
    const t = level(S).task;
    S.vi = S.used[t]; S.item = itemOf(S); S.used[t] += 1;
    Object.assign(S, { bag: [], step: 0, hint: 0, wrong: 0, result: null });
    // Kalaslar ve taşlar her seferinde başka yerde durur.
    S.order = KIND[t] === 'bridge' ? C.shuffle(C.rnd((S.seed ^ (S.vi + 1) * 2654435761 ^ S.li) >>> 0), S.item.planks.map((_, i) => i)) : [];
  }
  function startLevel(S, li) {
    S.li = li; S.rep = 0; S.run = { total: 0, correct: 0, independent: 0 };
    open(S);
    S.say = { tone: 'info', key: 'intro' };
    emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } });
  }

  const sum = (S) => (KIND[level(S).task] === 'bridge' ? S.bag.reduce((n, i) => n + S.item.planks[i][0], 0) : S.bag.reduce((n, v) => n + v, 0));
  const target = (S) => {
    const t = level(S).task, it = S.item;
    if (t === 'T01' || t === 'T05') return it.gap;
    if (t === 'T02') return it.answer;
    if (t === 'T04') return S.step ? it.each : it.answer;
    return it.rows[S.step].find((n) => n % 6 === 0);
  };

  /** Yanlışın adı ve nedeni. Sayılar çocuğun kurduğu şeyden gelir. */
  function diagnose(S, value) {
    const t = level(S).task, it = S.item, want = target(S);
    if (t === 'T01' || t === 'T05') {
      // Birimi çevirmeden toplamak: yazan sayılar (virgül atılmadan) boşluğun yazan sayısına yakın sanılır.
      const raw = S.bag.reduce((n, i) => n + Number(it.planks[i][1].split(' ')[0].replace(',', '.')), 0);
      const rawWant = Number((t === 'T01' ? it.label : it.total).split(' ')[0].replace(',', '.'));
      const code = t === 'T05' ? 'E_KALAN' : Math.abs(raw - rawWant) < 0.001 ? 'E_BIRIM' : value < want ? 'E_KISA' : 'E_UZUN';
      const parts = S.bag.map((i) => `${it.planks[i][0]} cm`).join(' + ');
      const diff = Math.abs(want - value);
      return { code, text: `Kalasların santimetresi: ${parts} = ${value} cm. Boşluk bundan ${diff} cm ${value < want ? 'daha uzun' : 'daha kısa'}.` };
    }
    if (t === 'T02') {
      if (value && value % it.a === 0 && value % it.b === 0) return { code: 'E_KAT_KUCUK_DEGIL', text: `${value} meyve iki sepete de tam sığıyor, ama bundan küçük bir sayı da sığıyor.` };
      const bad = value % it.a ? it.a : it.b;
      return { code: 'E_KAT_DEGIL', text: `${value} meyveyi ${bad}’erli ayırınca ${value % bad} meyve artıyor.`.replace('’erli', ' meyvelik sepetlere') };
    }
    if (t === 'T04' && S.step === 0) {
      if (value && it.a % value === 0 && it.b % value === 0) return { code: 'E_BOL_BUYUK_DEGIL', text: `${value} sepet oluyor, hiç artmıyor. Ama daha çok sepete de paylaştırabilirsin.` };
      const [f, n] = value && it.a % value === 0 ? ['armut', it.b] : ['elma', it.a];
      return { code: 'E_BOL_DEGIL', text: value ? `${n} ${f}, ${value} sepete eşit paylaşılmıyor: ${n % value} tane artıyor.` : 'Henüz sepet koymadın.' };
    }
    if (t === 'T04') return { code: 'E_SEPET_ICI', text: `${it.answer} sepete ${it.a} elma ve ${it.b} armut eşit dağılacak. Bir sepette elmalarla armutların toplamını bul.` };
    const digits = String(value).split('').reduce((n, d) => n + Number(d), 0);
    if (value % 2 === 0) return { code: 'E_BOL_UC', text: `${value} çifttir ama rakamları toplamı ${digits}; 3’e bölünmediği için 6’ya da bölünmez.` };
    if (value % 3 === 0) return { code: 'E_BOL_IKI', text: `${value} sayısı 3’e bölünür ama tektir; 2’ye bölünmediği için 6’ya da bölünmez.` };
    return { code: 'E_BOL_HIC', text: `${value} tektir ve rakamları toplamı ${digits}: ne 2’ye ne 3’e bölünür.` };
  }

  function attempt(S, correct, code, response) {
    if (!correct) { S.errors[code] = (S.errors[code] || 0) + 1; S.wrong += 1; }
    emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: taskId(S), stepId: stepId(S), correct, errorCode: correct ? null : code, hintLevel: modeled(S) ? 3 : Math.min(3, S.hint), response: String(response).slice(0, 60) } });
  }

  /** Bir görev bitti: rehberli seviye iki görevdir; tek başına ve yeni durum, yardımsız doğru çözülene kadar sürer. */
  function finishItem(S) {
    const clean = S.wrong === 0 && S.hint === 0 && !modeled(S);
    S.run.total += 1; if (S.wrong === 0) S.run.correct += 1; if (clean) S.run.independent += 1;
    S.served += 1;
    const lv = level(S);
    const done = lv.phase === 'guided' ? S.rep >= 1 : clean;
    if (!done) { S.rep += 1; open(S); S.say = { tone: 'ok', key: independent(S) ? 'again' : 'your' }; return; }
    S.completed[lv.id] = true;
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: S.run.total, tasksCorrect: S.run.correct, tasksIndependentCorrect: S.run.independent } });
    if (lv.phase === 'guided') emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    if (S.li + 1 < LEVELS.length) { startLevel(S, S.li + 1); if (level(S).task === lv.task) S.say = { tone: 'ok', key: 'alone' }; }
    else { S.done = true; S.say = { tone: 'ok', key: 'won' }; }
  }

  function check(S, value) {
    const want = target(S);
    if (value !== want) {
      const d = diagnose(S, value);
      attempt(S, false, d.code, value);
      S.say = { tone: 'warn', text: d.text };
      S.result = { ok: false, value };
      if (KIND[level(S).task] === 'obur') S.bag = [];
      return;
    }
    attempt(S, true, null, value);
    if (S.step + 1 < steps(S).length) { S.step += 1; S.bag = []; S.result = { ok: true, value }; S.say = { tone: 'ok', key: 'next' }; return; }
    finishItem(S);
    S.result = { ok: true, value, final: true };
  }

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, KIND,
    init(seed) {
      const S = { v: 1, seed: seed >>> 0 || 1, li: 0, rep: 0, used: { T01: 0, T02: 0, T03: 0, T04: 0, T05: 0 }, served: 0, errors: {}, completed: {}, done: false, events: [] };
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    migrate(old) {
      if (!old || old.v !== 1 || !(old.li >= 0 && old.li < LEVELS.length) || !old.item || !old.used || !old.completed) return null;
      const S = JSON.parse(JSON.stringify(old)); delete S.world; S.events = [];
      return S;
    },
    actions(S) {
      const acts = [];
      if (!S.done) {
        const k = KIND[level(S).task];
        if (k === 'bridge') { for (const i of S.order) if (!S.bag.includes(i)) acts.push({ id: `add-${i}`, type: 'add' }); }
        if (k === 'obur') { acts.push({ id: 'feed-10', type: 'add' }); acts.push({ id: 'feed-1', type: 'add' }); }
        if (k === 'stones') for (let i = 0; i < 4; i++) acts.push({ id: `hop-${i}`, type: 'check' });
        if (k !== 'stones' && S.bag.length) { acts.push({ id: 'undo', type: 'undo' }); acts.push({ id: 'check', type: 'check' }); }
        if (S.hint < (independent(S) ? 1 : 2)) acts.push({ id: 'hint', type: 'hint' });
      }
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = []; S.result = null;
      const id = a.id;
      if (id === 'listen' || S.done) return;
      if (id === 'hint') {
        S.hint += 1;
        const t = level(S).task;
        S.say = { tone: 'hint', text: C.TEXT[t === 'T01' ? 'hintBridge' : t === 'T05' ? 'hintBridge5' : t === 'T02' ? 'hintKat' : t === 'T03' ? 'hintStones' : S.step ? 'hintEach' : 'hintBol'] };
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: taskId(S), hintLevel: S.hint } });
        return;
      }
      if (id === 'undo') { S.bag.pop(); S.say = { tone: 'info', key: 'intro' }; return; }
      if (id.startsWith('add-')) { const i = Number(id.slice(4)); if (!S.bag.includes(i)) S.bag.push(i); S.say = { tone: 'info', key: 'intro' }; return; }
      if (id.startsWith('feed-')) { if (sum(S) < 200) S.bag.push(Number(id.slice(5))); S.say = { tone: 'info', key: 'intro' }; return; }
      if (id.startsWith('hop-')) { check(S, S.item.rows[S.step][Number(id.slice(4))]); return; }
      if (id === 'check') check(S, sum(S));
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return `room-${level(S).room + 1}`; },
    progress(S) { return S.done ? 1 : (S.li + Math.min(0.9, S.rep * 0.3)) / LEVELS.length; },
    tags(S, a) {
      if (a.type !== 'check') return [];
      return [`K${level(S).room + 1}:${this.goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    /** Doğru çözüme götüren eylemler (doğrulama tanığı ve testler). */
    goodActions(S) {
      const good = new Set();
      if (S.done) return good;
      const k = KIND[level(S).task];
      if (k === 'stones') { good.add(`hop-${S.item.rows[S.step].findIndex((n) => n % 6 === 0)}`); return good; }
      const want = target(S), have = sum(S);
      if (have === want) good.add('check');
      else if (k === 'obur') good.add(have > want ? 'undo' : want - have >= 10 ? 'feed-10' : 'feed-1');
      else {
        const s = S.item.solution;
        if (S.bag.some((i) => !s.includes(i))) good.add('undo'); else good.add(`add-${s.find((i) => !S.bag.includes(i))}`);
      }
      return good;
    },
    solve(S0, limit = 2000) {
      const S = JSON.parse(JSON.stringify(S0)), out = [];
      while (!S.done && out.length < limit) {
        const good = this.goodActions(S), a = this.actions(S).find((x) => good.has(x.id));
        if (!a) break;
        this.apply(S, a); out.push(a.id);
      }
      return out;
    },
    jumpTo(S, li) { if (!(li >= 0 && li < LEVELS.length) || (li > 0 && !S.completed[LEVELS[li - 1].id])) return false; S.events = []; S.done = false; startLevel(S, li); return true; },
    level, item, sum, target, independent, modeled, stepId, taskId, steps,
  };
  window.GAME_RULES = RULES;
})();
