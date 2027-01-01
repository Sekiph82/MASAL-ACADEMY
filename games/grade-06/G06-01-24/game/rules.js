// G06-01-24 Matematik Adası — saf kurallar (DOM yok). GAME_CONTRACT v1.
// Dünya (main.js + js/stage.js) bu durumu okur; öğrenme kararı yalnız burada verilir. Koşma, zıplama, düşme, can kural değildir.
// Eylemler dünyadaki işlerdir: take-i (al), put (hedefe koy), drop (yere bırak), back (hedeften geri al),
// check (kolu çek), hit-i (sandığı kır/kapat), pick-i (taşa zıpla / o kolu çek).
(() => {
  const C = window.MA_CONTENT;
  const GAME = 'G06-01-24';
  const LV = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  // Oyun sırası: ada parçası 1 (üç canavar, iki dalga), köprü, sonra diğer görevler. Dalga içinde çocuk istediği canavara gider.
  const IDX = (id) => C.TASKS.findIndex((t) => t.id === id);
  const PHASES = ['guided', 'independent'];
  // Yol: Canavar Meydanı (4) → Futbol → TNT → Batan Taşlar → Kasa → Sandık Avı → Sayı Kulesi (4'er) → Big Burpo (2) = 30 level.
  const STOP_LEVELS = (stop) => C.STOPS[stop].ids.map((id, k) => ({ t: IDX(id), stop, k, help: stop === 'P' ? 0 : [3, 1, 0, 0][k], phase: stop !== 'P' && k < 2 ? 'guided' : 'independent' }));
  const WAVES = [['guided', 'T02'], ['guided', 'T09'], ['independent', 'T04'], ['independent', 'T06']].map(([phase, id], k) => ({ t: IDX(id), phase, wave: phase, k }));
  // Sayı köprüsü bir geçiştir: matematik sorulan tek geçiş; 30 levelin dışında sayılır.
  const BRIDGE = { t: IDX('T01'), phase: 'guided', k: 0, help: 3, crossing: true };
  const PLAN = [...WAVES, ...['F', 'M', 'S', 'V', 'C'].flatMap(STOP_LEVELS), BRIDGE, ...['N', 'P'].flatMap(STOP_LEVELS)];
  const groupOf = (l) => l.stop || (l.wave ? 'W' : 'B');
  const GROUPS = ['W', 'F', 'M', 'S', 'V', 'C', 'N', 'P'];
  const LEVELS = PLAN.map(({ t, phase, wave, stop, help, crossing, k: nth }, k) => ({
    id: LV(k + 1), n: k + 1, task: C.TASKS[t].id, t, phase, wave, stop, help, crossing, title: crossing ? 'Sayı Köprüsü' : `${stop ? C.STOPS[stop].name : 'Canavar Meydanı'} ${nth + 1}: ${C.TASKS[t].title}`, island: 0,
  }));
  const ERROR_TO_LEVEL = {};
  C.TASKS.forEach((t) => { for (const c of C.ERROR_CODES[t.id]) ERROR_TO_LEVEL[`E_${t.id}_${c}`] = LEVELS.find((l) => l.task === t.id).id; });

  const level = (S) => LEVELS[S.li];
  const task = (S) => C.TASKS[level(S).t];
  const independent = (S) => level(S).phase !== 'guided';
  /** İlk rehberli görev örnektir: Dot doğru parçaları parlatır, hesap dünyada büyür; o çözüm yardımlı sayılır. */
  // Canavar dalgasında yalnız ilk canavar örnektir.
  const modeled = (S) => (level(S).stop ? level(S).help === 3 && S.rep === 0 : level(S).phase === 'guided' && S.rep === 0 && S.li === 0);
  /** Bir cevap seçeneğinin (tabela, blok, tuş) görünüşü. Yalnız örnek görevde doğru olan büyür ve halka alır;
   *  öteki bütün görevlerde her seçenek aynı boy, aynı yükseklik, aynı parlaklık, halkasızdır. */
  const look = (S, id) => { const on = modeled(S) && RULES.goodActions(S).has(id); return { scale: 1, lift: 0, ring: on }; };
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
    S.item = level(S).stop ? C.stop(level(S).stop, t.id, S.vi % t.variants) : level(S).wave ? C.monster(t.id, S.vi % t.variants) : t.make(S.vi % t.variants, S.seed);
    Object.assign(S, { step: 0, hint: 0, wrong: 0, result: null, why: null, mini: null });
    openStep(S);
  }
  function startLevel(S, li) {
    S.li = li; S.rep = 0; S.streak = 0; S.run = { total: 0, correct: 0, independent: 0 };
    open(S);
    S.say = null;
    emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } });
  }

  // Dalgada canavar değiştirmek: yarım kalan soru saklanır, geri dönünce sürer.
  const KEEP = ['item', 'step', 'vi', 'rep', 'wrong', 'hint', 'bag', 'hold', 'order', 'run', 'streak', 'why', 'mini'];
  function load(S, li) { S.li = li; for (const k of KEEP) S[k] = S.kept[li][k]; delete S.kept[li]; S.say = null; }
  function meet(S, li) {
    S.kept[S.li] = {}; for (const k of KEEP) S.kept[S.li][k] = S[k];
    if (S.kept[li]) load(S, li); else { startLevel(S, li); }
  }
  const mates = (S) => (level(S).wave ? LEVELS.map((l, i) => i).filter((i) => i !== S.li && LEVELS[i].wave === level(S).wave && !S.completed[LEVELS[i].id]) : []);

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
    // Tek blokla yanıtlanan canavar: iki ayrı sayıyla art arda yanlışsız (rastgele şans 1/36).
    const single = lv.wave && S.item.length === 1 && S.item[0].mode === 'one';
    S.streak = clean ? (S.streak || 0) + 1 : 0;
    const done = lv.phase === 'guided' && (lv.wave || lv.help === 3) ? true : clean && (!single || S.streak >= 2);
    if (!done) {
      const why = modeled(S) ? 'Örneği gördün. Sıra sende: yeni sayılar.' : S.hint > 0 ? 'İpucu aldın: yeni sayılarla bir de ipucusuz çöz.' : S.wrong > 0 ? 'Bir yanlış oldu: yeni sayılarla yanlışsız bir tane daha.' : single ? 'Güzel! Sayılmak için art arda bir tane daha.' : 'Güzel! Yeni sayılarla bir tane daha.';
      S.rep += 1; open(S); S.why = why; S.say = { tone: 'ok', text: why }; return;
    }
    S.completed[lv.id] = true;
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: S.run.total, tasksCorrect: S.run.correct, tasksIndependentCorrect: S.run.independent } });
    if (lv.phase === 'guided') emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    delete S.kept[S.li];
    const next = LEVELS.findIndex((l) => !S.completed[l.id]);
    if (next >= 0) { if (S.kept[next]) load(S, next); else startLevel(S, next); if (level(S).task === lv.task) S.say = { tone: 'ok', text: 'Harika! Artık tek başınasın.' }; }
    else { S.done = true; S.say = { tone: 'ok', text: 'Bütün görevler tamam!' }; }
  }

  function judge(S, correct, chosen) {
    const st = stepOf(S), response = st.way === 'dial' ? chosen.join('') : Array.isArray(chosen) ? chosen.map((i) => st.items[i].label).join(' ') : st.items[chosen].label;
    if (!correct) {
      const d = C.diagnose(level(S).task, S.step, st, chosen);
      attempt(S, false, d.code, response);
      S.say = { tone: 'warn', text: d.text };
      S.result = { ok: false, code: d.code, value: st.way === 'carry' || st.way === 'feed' ? C.value2(st, chosen) : null, chosen, li: S.li };
      if (S.wrong === 2) S.mini = C.mini(st); // ikinci yanlış: tek parçalık küçük bir adım, sonra asıl soru
      if (st.way === 'carry' || st.way === 'smash' || st.way === 'feed') { S.bag = []; S.hold = null; }
      return;
    }
    attempt(S, true, null, response);
    const value = st.way === 'carry' || st.way === 'feed' ? st.want : null;
    const li = S.li;
    if (S.step + 1 < S.item.length) { S.step += 1; openStep(S); S.result = { ok: true, value, chosen, li }; S.say = { tone: 'ok', text: 'Doğru! Sıradaki adım.' }; return; }
    finishItem(S);
    S.result = { ok: true, value, chosen, li, final: true };
  }

  const right = (st, bag) => {
    if (st.way === 'smash') return bag.length === st.solution.length && st.solution.every((i) => bag.includes(i));
    if (C.value(st, bag) !== st.want) return false;
    // asal parçalar: bileşik küple kurulan çarpım sayılmaz
    return st.mode !== 'product' || bag.every((i) => st.items[i].v !== 4 && st.items[i].v !== 6);
  };
  const MAX_BAG = 24;
  const bridge = (st) => st.way === 'carry' && st.target === 'gap';
  /** Canavara giden sayı: doğruysa yutar, taştıysa geri çevirir, eksikse bekler. */
  function eat(S, i) {
    const st = stepOf(S);
    if (st.mode === 'one') { judge(S, st.items[i].v === st.want, [i]); return; }
    S.bag.push(i); S.hold = null;
    const v = C.value2(st, S.bag), prime = S.bag.every((k) => st.items[k].v !== 4 && st.items[k].v !== 6);
    if (v === st.want && prime) judge(S, true, S.bag.slice()); else if (v >= st.want || st.want % v) judge(S, false, S.bag.slice());
  }

  /** Önceki sürümlerdeki level sırası (kayıt aktarmak için). */
  function oldOrder(v) {
    const both = (ids) => ids.flatMap((task) => ['guided', 'independent'].map((phase) => ({ task, phase })));
    const all = C.TASKS.map((t) => t.id);
    if (v === 2) return both(all);
    const wave = ['guided', 'independent'].flatMap((phase) => C.MONSTERS.map((task) => ({ task, phase })));
    return [...wave, ...both(['T01', ...all.filter((id) => id !== 'T01' && !C.MONSTERS.includes(id))])];
  }

  const RULES = {
    LEVELS, ERROR_TO_LEVEL,
    init(seed) {
      const S = { v: 5, seed: seed >>> 0 || 1, li: 0, rep: 0, kept: {}, streak: 0, used: {}, served: 0, errors: {}, completed: {}, done: false, events: [] };
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    migrate(old) {
      if (!old || !old.used || !old.completed || !Array.isArray(old.item)) return null;
      if (old.v === 5) { const whole = (it) => Array.isArray(it) && it.length > 0 && it.every((q) => q && typeof q.way === 'string' && Array.isArray(q.items) && (q.way === 'dial' || q.items.length)); if (!(Number.isInteger(old.li) && old.li >= 0 && old.li < LEVELS.length) || !whole(old.item) || !old.item[old.step] || !old.errors || !old.kept || !Object.values(old.kept).every((x) => whole(x.item))) return null; const S = JSON.parse(JSON.stringify(old)); delete S.world; S.events = []; return S; }
      // v4 kaydındaki sorular eski havuzdandır (yinelenen, bozuk): level ilerlemesi kalır, sorular yeniden üretilir.
      if (old.v === 4) {
        const S = this.init(old.seed); S.used = { ...old.used }; S.errors = { ...(old.errors || {}) }; S.served = old.served | 0;
        for (const l of LEVELS) if (old.completed[l.id]) S.completed[l.id] = true;
        const li = LEVELS.findIndex((l) => !S.completed[l.id]);
        startLevel(S, li < 0 ? 0 : li); S.done = li < 0; S.events = [];
        return S;
      }
      if (old.v !== 2 && old.v !== 3) return null;
      // Eski kayıt açılır: aynı görev tek başına çözülmüşse yeni yolda da tamamdır; yol ilk eksik levelden sürer.
      const was = oldOrder(old.v), solved = new Set(Object.keys(old.completed).map((id) => was[Number(id.slice(-2)) - 1]).filter((x) => x && x.phase === 'independent').map((x) => x.task));
      const S = this.init(old.seed); S.used = { ...old.used }; S.errors = { ...(old.errors || {}) };
      for (const l of LEVELS) if (solved.has(l.task)) S.completed[l.id] = true;
      const li = LEVELS.findIndex((l) => !S.completed[l.id]);
      startLevel(S, li < 0 ? 0 : li); S.done = li < 0; S.events = [];
      return S;
    },
    GROUPS, groupOf,
    actions(S) {
      const acts = [];
      if (!S.done && S.mini) for (let i = 0; i < S.mini.options.length; i++) acts.push({ id: `mini-${i}`, type: 'put' });
      else if (!S.done) {
        const st = stepOf(S);
        for (const li of mates(S)) acts.push({ id: `meet-${li}`, type: 'meet' });
        if (st.way === 'dial') { if (S.bag.length < 3) for (let d = 0; d < 10; d++) acts.push({ id: `dig-${d}`, type: 'put' }); if (S.bag.length) { acts.push({ id: 'back', type: 'back' }); acts.push({ id: 'check', type: 'check' }); } }
        if (st.way === 'feed') {
          // örnek ve rehberli: karttaki cevap blokları; tek başına: adadaki küpler
          if (S.hold === null) for (const i of S.order) acts.push({ id: `take-${i}`, type: 'take' });
          else { acts.push({ id: 'put', type: 'check' }); acts.push({ id: 'drop', type: 'drop' }); for (const i of S.order) if (i !== S.hold) acts.push({ id: `take-${i}`, type: 'take' }); } // eldeyken başka küpe dokunmak değiştirir
        }
        if (st.way === 'carry') {
          if (S.hold === null) {
            if (S.bag.length < Math.min(st.max || MAX_BAG, MAX_BAG)) for (const i of S.order) { if (st.items[i].inf || !S.bag.includes(i)) acts.push({ id: `take-${i}`, type: 'take' }); }
            if (S.bag.length) { acts.push({ id: 'back', type: 'back' }); if (!bridge(st)) acts.push({ id: 'check', type: 'check' }); }
          } else { acts.push({ id: 'put', type: 'put' }); acts.push({ id: 'drop', type: 'drop' }); }
        }
        if (st.way === 'smash') { for (const i of S.order) acts.push({ id: `hit-${i}`, type: 'hit' }); if (S.bag.length) acts.push({ id: 'check', type: 'check' }); }
        if (st.way === 'jump' || st.way === 'lever' || st.way === 'kick') for (const i of S.order) acts.push({ id: `pick-${i}`, type: 'check' });
        if (S.hint < (independent(S) ? 1 : 2)) acts.push({ id: 'hint', type: 'hint' });
      }
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = []; S.result = null;
      const id = a.id;
      // Dünya bitince istenen küçük oyun yeniden oynanır: yalnız onun levelleri açılır.
      if (S.done && id.startsWith('replay-')) { const g = id.slice(7), list = LEVELS.filter((l) => groupOf(l) === g); if (!list.length) return; for (const l of list) delete S.completed[l.id]; S.done = false; S.kept = {}; startLevel(S, list[0].n - 1); return; }
      if (id === 'listen' || S.done) return;
      if (S.mini) {
        if (!id.startsWith('mini-')) return;
        if (Number(id.slice(5)) === S.mini.answer) { S.mini = null; S.say = { tone: 'ok', text: 'Güzel! Şimdi asıl soruya dön.' }; }
        else S.say = { tone: 'warn', text: S.mini.why };
        return;
      }
      if (id === 'hint') {
        S.hint += 1;
        S.say = { tone: 'hint', text: stepOf(S).hint || task(S).hint };
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: taskId(S), hintLevel: S.hint } });
        return;
      }
      S.say = null;
      const st = stepOf(S), i = Number(id.split('-')[1]);
      if (id.startsWith('meet-')) { meet(S, i); return; }
      if (id.startsWith('dig-')) { S.bag.push(i); return; }
      if (id === 'check' && st.way === 'dial') { judge(S, Number(S.bag.join('')) === st.want, S.bag.slice()); if (S.result && !S.result.ok) S.bag = []; return; }
      if (id.startsWith('feed-')) { eat(S, i); return; }
      if (id.startsWith('take-')) { S.hold = i; return; }
      if (id === 'put' && st.way === 'feed') { eat(S, S.hold); return; }
      if (id === 'put') { S.bag.push(S.hold); S.hold = null; if ((bridge(st) && C.value(st, S.bag) >= st.want) || (st.target === 'tower' && C.value(st, S.bag) > st.want)) judge(S, C.value(st, S.bag) === st.want, S.bag.slice()); return; }
      if (id === 'drop') { S.hold = null; return; }
      if (id === 'back') { S.bag.pop(); return; }
      if (id.startsWith('hit-')) { const k = S.bag.indexOf(i); if (k < 0) S.bag.push(i); else S.bag.splice(k, 1); return; }
      if (id.startsWith('pick-')) { judge(S, i === st.answer, i); return; }
      if (id === 'check') judge(S, right(st, S.bag), S.bag.slice());
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return level(S).task; },
    progress(S) { return S.done ? 1 : (Object.keys(S.completed).length + Math.min(0.9, S.rep * 0.3 + S.step * 0.2)) / LEVELS.length; },
    tags(S, a) {
      if (a.type !== 'check') return [];
      return [`K${level(S).t + 1}:${this.goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    /** Doğru çözüme götüren eylem (doğrulama tanığı, örnek görev parlaması ve testler). */
    goodActions(S) {
      const good = new Set();
      if (S.done) return good;
      if (S.mini) { good.add(`mini-${S.mini.answer}`); return good; }
      const st = stepOf(S);
      if (st.way === 'jump' || st.way === 'lever' || st.way === 'kick') { good.add(`pick-${st.answer}`); return good; }
      if (st.way === 'dial') { const want = String(st.want), typed = S.bag.join(''); good.add(!want.startsWith(typed) ? 'back' : typed === want ? 'check' : `dig-${want[typed.length]}`); return good; }
      if (st.way === 'feed') {
        const need = st.solution.slice(); for (const i of S.bag) { const k = need.indexOf(i); if (k >= 0) need.splice(k, 1); }
        if (S.hold === null) good.add(`take-${need[0]}`); else good.add(need.includes(S.hold) ? 'put' : 'drop');
        return good;
      }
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
    jumpTo(S, li) { if (!(li >= 0 && li < LEVELS.length) || (li > 0 && !S.completed[LEVELS[li - 1].id])) return false; S.events = []; S.done = false; S.kept = {}; startLevel(S, li); return true; },
    level, task, independent, modeled, look, stepOf, stepId, taskId,
  };
  window.GAME_RULES = RULES;
})();
