// G06-01-24 Matematik Adası — saf kurallar (DOM yok). GAME_CONTRACT v1.
// Dünya (main.js + js/stage.js) bu durumu okur; öğrenme kararı yalnız burada verilir. Koşma, zıplama, düşme, can kural değildir.
// Eylemler dünyadaki işlerdir: take-i (al), put (hedefe koy), drop (yere bırak), back (hedeften geri al),
// check (kolu çek), hit-i (sandığı kır/kapat), pick-i (taşa zıpla / o kolu çek).
(() => {
  const C = window.MA_CONTENT;
  const GAME = 'G06-01-24';
  const LV = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const LEVELS = C.TASKS.flatMap((t, i) => ['guided', 'independent'].map((phase, p) => ({
    id: LV(i * 2 + p + 1), n: i * 2 + p + 1, task: t.id, t: i, phase, title: p ? `${t.title}: tek başına` : t.title, island: i < 10 ? 0 : 1,
  })));
  const ERROR_TO_LEVEL = {};
  C.TASKS.forEach((t, i) => { for (const c of C.ERROR_CODES[t.id]) ERROR_TO_LEVEL[`E_${t.id}_${c}`] = LV(i * 2 + 1); });

  const level = (S) => LEVELS[S.li];
  const task = (S) => C.TASKS[level(S).t];
  const independent = (S) => level(S).phase !== 'guided';
  /** İlk rehberli görev örnektir: Dot doğru parçaları parlatır, hesap dünyada büyür; o çözüm yardımlı sayılır. */
  const modeled = (S) => level(S).phase === 'guided' && S.rep === 0;
  const emit = (S, e) => S.events.push(e);
  const taskId = (S) => `${GAME}-${level(S).task}-v${S.vi + 1}`;
  const stepOf = (S) => S.item[S.step];
  const stepId = (S) => `s${S.step + 1}`;

  function openStep(S) {
    const st = stepOf(S);
    Object.assign(S, { bag: [], hold: null });
    // Parçalar her seferinde başka yerde durur; ilk görevin ilk parçası hep başta (ilk dokunuş).
    const order = st.items.map((_, i) => i);
    S.order = S.served === 0 && S.step === 0 ? order : C.shuffle(C.rnd((S.seed ^ (S.served + 1) * 2654435761 ^ S.step * 977) >>> 0), order);
  }
  function open(S) {
    const t = task(S);
    S.vi = S.used[t.id] || 0; S.used[t.id] = S.vi + 1;
    S.item = t.make(S.vi % t.variants, S.seed);
    Object.assign(S, { step: 0, hint: 0, wrong: 0, result: null });
    openStep(S);
  }
  function startLevel(S, li) {
    S.li = li; S.rep = 0; S.run = { total: 0, correct: 0, independent: 0 };
    open(S);
    S.say = null;
    emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } });
  }

  function attempt(S, correct, code, response) {
    if (!correct) { S.errors[code] = (S.errors[code] || 0) + 1; S.wrong += 1; }
    emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: taskId(S), stepId: stepId(S), correct, errorCode: correct ? null : code, hintLevel: modeled(S) ? 3 : Math.min(3, S.hint), response: String(response).slice(0, 60) } });
  }

  /** Bir görev bitti: rehberli seviye iki görevdir; tek başına seviye, yardımsız doğru çözülene kadar art arda sürer. */
  function finishItem(S) {
    const clean = S.wrong === 0 && S.hint === 0 && !modeled(S);
    S.run.total += 1; if (S.wrong === 0) S.run.correct += 1; if (clean) S.run.independent += 1;
    S.served += 1;
    const lv = level(S);
    const done = lv.phase === 'guided' ? S.rep >= 1 : clean;
    if (!done) { S.rep += 1; open(S); S.say = { tone: 'ok', text: independent(S) ? 'Güzel! Yeni sayılarla, yardımsız bir tane daha.' : 'Sıra sende. Takılırsan ampule bas.' }; return; }
    S.completed[lv.id] = true;
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: S.run.total, tasksCorrect: S.run.correct, tasksIndependentCorrect: S.run.independent } });
    if (lv.phase === 'guided') emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    if (S.li + 1 < LEVELS.length) { startLevel(S, S.li + 1); if (level(S).task === lv.task) S.say = { tone: 'ok', text: 'Harika! Artık tek başınasın.' }; }
    else { S.done = true; S.say = { tone: 'ok', text: 'Bütün görevler tamam!' }; }
  }

  function judge(S, correct, chosen) {
    const st = stepOf(S), response = Array.isArray(chosen) ? chosen.map((i) => st.items[i].label).join(' ') : st.items[chosen].label;
    if (!correct) {
      const d = C.diagnose(level(S).task, S.step, st, chosen);
      attempt(S, false, d.code, response);
      S.say = { tone: 'warn', text: d.text };
      S.result = { ok: false, code: d.code, value: st.way === 'carry' ? C.value(st, chosen) : null, chosen };
      if (st.way === 'carry' || st.way === 'smash') { S.bag = []; S.hold = null; }
      return;
    }
    attempt(S, true, null, response);
    const value = st.way === 'carry' ? st.want : null;
    if (S.step + 1 < S.item.length) { S.step += 1; openStep(S); S.result = { ok: true, value, chosen }; S.say = { tone: 'ok', text: 'Doğru! Sıradaki adım.' }; return; }
    finishItem(S);
    S.result = { ok: true, value, chosen, final: true };
  }

  const right = (st, bag) => {
    if (st.way === 'smash') return bag.length === st.solution.length && st.solution.every((i) => bag.includes(i));
    if (C.value(st, bag) !== st.want) return false;
    // asal parçalar: bileşik küple kurulan çarpım sayılmaz
    return st.mode !== 'product' || bag.every((i) => st.items[i].v !== 4 && st.items[i].v !== 6);
  };
  const MAX_BAG = 24;

  const RULES = {
    LEVELS, ERROR_TO_LEVEL,
    init(seed) {
      const S = { v: 2, seed: seed >>> 0 || 1, li: 0, rep: 0, used: {}, served: 0, errors: {}, completed: {}, done: false, events: [] };
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    migrate(old) {
      if (!old || old.v !== 2 || !(old.li >= 0 && old.li < LEVELS.length) || !Array.isArray(old.item) || !old.used || !old.completed) return null;
      const S = JSON.parse(JSON.stringify(old)); delete S.world; S.events = [];
      return S;
    },
    actions(S) {
      const acts = [];
      if (!S.done) {
        const st = stepOf(S);
        if (st.way === 'carry') {
          if (S.hold === null) {
            if (S.bag.length < Math.min(st.max || MAX_BAG, MAX_BAG)) for (const i of S.order) { if (st.items[i].inf || !S.bag.includes(i)) acts.push({ id: `take-${i}`, type: 'take' }); }
            if (S.bag.length) { acts.push({ id: 'back', type: 'back' }); acts.push({ id: 'check', type: 'check' }); }
          } else { acts.push({ id: 'put', type: 'put' }); acts.push({ id: 'drop', type: 'drop' }); }
        }
        if (st.way === 'smash') { for (const i of S.order) acts.push({ id: `hit-${i}`, type: 'hit' }); if (S.bag.length) acts.push({ id: 'check', type: 'check' }); }
        if (st.way === 'jump' || st.way === 'lever') for (const i of S.order) acts.push({ id: `pick-${i}`, type: 'check' });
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
        S.say = { tone: 'hint', text: task(S).hint };
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: taskId(S), hintLevel: S.hint } });
        return;
      }
      S.say = null;
      const st = stepOf(S), i = Number(id.split('-')[1]);
      if (id.startsWith('take-')) { S.hold = i; return; }
      if (id === 'put') { S.bag.push(S.hold); S.hold = null; return; }
      if (id === 'drop') { S.hold = null; return; }
      if (id === 'back') { S.bag.pop(); return; }
      if (id.startsWith('hit-')) { const k = S.bag.indexOf(i); if (k < 0) S.bag.push(i); else S.bag.splice(k, 1); return; }
      if (id.startsWith('pick-')) { judge(S, i === st.answer, i); return; }
      if (id === 'check') judge(S, right(st, S.bag), S.bag.slice());
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return level(S).task; },
    progress(S) { return S.done ? 1 : (S.li + Math.min(0.9, S.rep * 0.3 + S.step * 0.2)) / LEVELS.length; },
    tags(S, a) {
      if (a.type !== 'check') return [];
      return [`K${level(S).t + 1}:${this.goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    /** Doğru çözüme götüren eylem (doğrulama tanığı, örnek görev parlaması ve testler). */
    goodActions(S) {
      const good = new Set();
      if (S.done) return good;
      const st = stepOf(S);
      if (st.way === 'jump' || st.way === 'lever') { good.add(`pick-${st.answer}`); return good; }
      if (st.way === 'smash') {
        const wrong = S.bag.find((i) => !st.solution.includes(i)), missing = st.solution.find((i) => !S.bag.includes(i));
        good.add(wrong !== undefined ? `hit-${wrong}` : missing !== undefined ? `hit-${missing}` : 'check'); return good;
      }
      const need = st.solution.slice();
      let extra = false;
      for (const i of S.bag) { const k = need.indexOf(i); if (k < 0) extra = true; else need.splice(k, 1); }
      if (S.hold !== null) good.add(!extra && need.includes(S.hold) ? 'put' : 'drop');
      else good.add(extra ? 'back' : need.length ? `take-${need[0]}` : 'check');
      return good;
    },
    solve(S0, limit = 4000) {
      const S = JSON.parse(JSON.stringify(S0)), out = [];
      while (!S.done && out.length < limit) {
        const good = this.goodActions(S), a = this.actions(S).find((x) => good.has(x.id));
        if (!a) break;
        this.apply(S, a); out.push(a.id);
      }
      return out;
    },
    jumpTo(S, li) { if (!(li >= 0 && li < LEVELS.length) || (li > 0 && !S.completed[LEVELS[li - 1].id])) return false; S.events = []; S.done = false; startLevel(S, li); return true; },
    level, task, independent, modeled, stepOf, stepId, taskId,
  };
  window.GAME_RULES = RULES;
})();
