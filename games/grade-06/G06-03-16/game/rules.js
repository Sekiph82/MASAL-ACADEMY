// Kelime Fabrikası (G06-03-16) — saf kurallar (DOM yok). GAME_CONTRACT v1. İçerik content.js'ten gelir.
(() => {
  const C = window.KF_CONTENT;
  const GAME = 'G06-03-16';
  const lid = (i) => `${GAME}-L${String(i + 1).padStart(2, '0')}`;
  const phaseOf = (t) => (t.shift === 1 ? 'guided' : t.shift === 5 ? 'transfer' : 'independent');
  const LEVELS = C.TASKS.map((t, i) => ({ id: lid(i), n: i + 1, phase: phaseOf(t), title: t.title, task: t.id, shift: t.shift }));
  // Her hata kodu ilk öğretildiği seviyeye döner.
  const CODE_TASK = {
    E_KOK_PARCALANDI: 'kes', E_EK_PARCALANDI: 'kes', E_ANLAM: 'kur', E_UYUM: 'kur', E_BOLUNMEZ: 'butun', E_EK_VAR: 'butun',
    E_YAPIM_CEKIM: 'aile', E_SIRA: 'sira', E_AKRABA: 'yabanci', E_UNLU_NITELIK: 'unlu', E_UNSUZ_NITELIK: 'unsuz', E_PEKISTIRME: 'pekistir',
    E_KAYNASTIRMA: 'kaynas', E_YUMUSAMA: 'yumusa', E_UNLU_DUSMESI: 'dusme', E_BENZESME: 'benzes',
  };
  const CODES = Object.keys(CODE_TASK);
  const ERROR_TO_LEVEL = Object.fromEntries(CODES.map((c) => [c, lid(C.TASKS.findIndex((t) => t.id === CODE_TASK[c]))]));

  const shuffle = (t, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  // Sonradan eklenen tekrarların kasa sırası: üreteç durumda tutulur, kayıtla birlikte aynı kalır.
  const ownRand = (S) => ({ rand: () => { S.r2 = (S.r2 + 0x6d2b79f5) >>> 0; let v = S.r2; v = Math.imul(v ^ (v >>> 15), v | 1); v ^= v + Math.imul(v ^ (v >>> 7), v | 61); return ((v ^ (v >>> 14)) >>> 0) / 4294967296; } });
  const item = (S) => C.ITEMS[S.queue[S.i].key];
  const task = (S) => C.TASKS[S.queue[S.i].t];
  const letters = (S) => Array.from(item(S).word);
  const chars = (s) => Array.from(s);

  /** Ekrandaki kasalar (yoksa null). */
  function crateList(it, step) {
    if (it.kind === 'crates' || it.kind === 'wish' || it.kind === 'twin') return it.crates;
    if (it.kind === 'repair') return step ? it.crates : null;
    if (it.kind === 'letter') return step ? it.crates.map((s) => ({ s, ok: s === it.to })) : null;
    return null;
  }
  const modeOf = (it) => (it.kind === 'crates' ? it.mode : 'one');
  const cratesAt = (S) => crateList(item(S), S.step);
  const entry = (r, key, t, guided, demo = false) => {
    const it = C.ITEMS[key], n = (it.crates || []).length;
    // Ses kapısının çarkı yanlış bir konumda başlar.
    const gate0 = it.kind === 'gate' ? (gateOf(it) + 1 + Math.floor(r.rand() * (C.GATES.length - 1))) % C.GATES.length : 0;
    return { key, t, guided, demo, gate0, order: n ? shuffle(r, Array.from({ length: n }, (_, i) => i)) : null };
  };
  /** Ses kapısında doğru konum: 0 = değişmez. */
  function gateOf(it) { return it.change < 0 ? 0 : C.GATES.indexOf(`${[...it.root][it.change]} → ${it.to}`); }
  /** Çarkın bu konumunda kapıdan çıkan kelime. */
  function gated(it, pos) {
    const w = chars(it.root);
    if (pos) { const [from, to] = C.GATES[pos].split(' → '); if (w.at(-1) === from) w[w.length - 1] = to; }
    return w.join('') + it.suffix;
  }
  /** Sökme işinde şu an asılı kelime (kalan parçalar). */
  const stemParts = (S) => item(S).parts.slice(0, item(S).parts.length - S.peel);
  /** Ekranda asılı duran kelimenin görünümü (sökme işinde kalan gövde). */
  function view(S) {
    const it = item(S);
    if (it.kind !== 'peel') return it;
    const parts = stemParts(S), w = parts.join('');
    return { ...it, kind: 'word', peel: true, word: w, cuts: parts.length > 1 ? [chars(w).length - chars(parts.at(-1)).length] : [], traps: {} };
  }
  /** İpucunun parlattığı harf sayısı: her zaman istenen kesimin solunda kalan parça. */
  function glowLen(S) { const it = view(S); return it.cuts?.length ? Math.min(...it.cuts) : 0; }
  /** Kasaların kurduğu kelime: yuvadaki harfler + inen kasalar. */
  function made(it, list, picks) {
    const parts = picks.map((i) => list[i].s);
    return `${it.head || ''}${it.head ? parts.join('') : ''}${it.row || (it.kind === 'repair' ? it.root : '')}${it.head ? '' : parts.join('')}${it.tail || ''}`;
  }

  function emit(S, type, payload) { S.events.push({ type, payload }); }
  function openItem(S) {
    const q = S.queue[S.i], it = item(S);
    Object.assign(S, { stage: 'work', step: 0, cuts: [], ropes: [true, true], sel: [], done_: [], picked: null, hint: 0, wrong: 0, bad: null, dim: null, mark: null, held: null, peel: 0, fed: [], gate: q.gate0, probe: false });
    S.order = q.order;
    S.fb = { key: it.rope ? `fb.rope${it.rope}` : q.demo ? 'fb.demo' : q.guided ? 'fb.guided' : `fb.${it.family ? 'family' : it.sign ? 'sign' : it.kind === 'crates' ? it.mode : it.kind === 'word' ? (it.machine ? 'judge' : 'work') : it.kind}`, tone: 'info' };
  }
  /** Kelimede ek var mı? “Ek var mı” ve “sökme” işinde ustalık, ekli bir kelimeyi de yardımsız çözmeyi ister. */
  const suffixed = (k) => { const x = C.ITEMS[k]; return x.kind === 'peel' ? x.parts.length > 1 : x.cuts?.length > 0; };
  const NEED = { butun: [true, false], iki: [true] };
  function openTask(S) { S.run = { total: 0, correct: 0, independent: 0, extra: 0, streak: 0, seen: [] }; emit(S, 'level_started', { levelId: LEVELS[S.queue[S.i].t].id, phase: LEVELS[S.queue[S.i].t].phase }); }

  function record(S, stepId, correct, code, response) {
    if (!correct) { S.wrong += 1; S.errors[code] = (S.errors[code] || 0) + 1; }
    const q = S.queue[S.i], L = LEVELS[q.t];
    emit(S, 'attempt', { levelId: L.id, taskId: `${L.id}-${q.key}`, stepId, correct, errorCode: correct ? null : code, hintLevel: q.guided ? 1 : Math.min(3, S.hint), response: String(response).slice(0, 40) });
  }
  function solved(S) {
    const q = S.queue[S.i], it = item(S), L = LEVELS[q.t];
    const clean = !q.guided && S.hint === 0 && S.wrong === 0 && !S.probe;
    S.stage = 'solved';
    S.run.total += 1; if (S.wrong === 0) { S.run.correct += 1; if (clean) S.run.independent += 1; }
    S.served += 1; S.total.total += 1; if (clean) S.total.independent += 1;
    for (const w of it.made.split(', ')) if (!S.made.includes(w)) S.made.push(w);
    S.run.streak = clean ? (S.run.streak || 0) + 1 : 0;
    if (clean) (S.run.seen ||= []).push(suffixed(q.key));
    emit(S, 'served', null);
    S.fb = { key: 'fb.solved', tone: 'ok' };
    const next = S.queue[S.i + 1];
    if (next && next.t === q.t) return;
    const need = NEED[C.TASKS[q.t].id];
    const missing = need ? need.filter((x) => !(S.run.seen || []).includes(x)) : [];
    // Ustalık: yardımsız ve yanlışsız art arda iki ayrı örnek. “Ek var mı” işlerinde her türden çözüm aranır (hep aynı düğme yetmez).
    if (clean && !missing.length && S.run.total - S.run.correct <= 1 && S.run.streak >= (C.TASKS[q.t].streak || 2) + (S.run.total - S.run.correct)) { // yanlışlı işte bir temiz örnek daha istenir
      S.mastered[q.t] = true;
      emit(S, 'level_completed', { levelId: L.id, phase: L.phase, tasksTotal: S.run.total, tasksCorrect: S.run.correct, tasksIndependentCorrect: S.run.independent });
      if (q.t === 0) emit(S, 'tutorial_completed', { levelId: L.id });
      return;
    }
    // İşin son örneği yardımsız ve hatasız değilse aynı işin başka örneği hemen arkasına eklenir.
    const task_ = C.TASKS[q.t];
    const used = S.queue.filter((e) => e.t === q.t).map((e) => e.key);
    const free = task_.pool.filter((k) => !used.includes(k));
    const pick = free.find((k) => missing.includes(suffixed(k))) || free[0];
    // Yeni kelime kalmadıysa aynı kelime yeniden sorulmaz: iş ustalık vermeden kapanır (hata, seviyesine döner).
    if (!pick || S.run.extra >= 3) return;
    S.run.extra += 1;
    S.queue.splice(S.i + 1, 0, entry(ownRand(S), pick, q.t, false));
  }
  /** Makinenin örneği: çözülmüş hâli gösterilir; sayılmaz, ustalık vermez. */
  function show(S) {
    const it = item(S), list = it.crates;
    if (it.kind === 'peel') S.peel = it.parts.length - 1;
    else if (it.kind === 'wish') S.done_ = [list.findIndex((c) => c.ok)];
    else if (it.kind === 'twin') S.fed = [0, 1];
    else if (it.kind === 'gate') S.gate = gateOf(it);
    else if (it.kind === 'repair') { S.cuts = it.cuts.slice(); S.step = 1; S.done_ = [list.findIndex((c) => c.ok)]; }
    else if (it.kind === 'letter') { S.picked = it.change < 0 ? null : it.change; }
    else if (it.kind === 'stamp') S.sel = stamped(it);
    else if (it.kind === 'word') { S.step = 1; S.cuts = it.cuts.slice(); if (!it.cuts.length) S.ropes = [false, false]; }
    else if (modeOf(it) === 'set') S.sel = list.map((c, i) => i).filter((i) => list[i].ok);
    else if (modeOf(it) === 'belt') S.step = list.length;
    else S.done_ = list.map((c, i) => ({ c, i })).filter(({ c }) => c.ok).sort((a, b) => a.c.n - b.c.n).map(({ i }) => i);
    S.mark = null; S.held = null;
    S.stage = 'solved';
    S.fb = { key: 'fb.shown', tone: 'ok' };
  }
  /** Damga işi: istenen sınıftaki ünsüzlerin yerleri. */
  const HARD = 'çfhkpsşt';
  const stamped = (it) => chars(it.word).map((c, i) => i).filter((i) => { const c = chars(it.word)[i]; return !VOWEL(c) && HARD.includes(c) === it.hard; });
  /** Üç yanlıştan sonra makineden yardım istenebilir. */
  const STUCK = 3;
  function finish(S) {
    S.done = true; S.stage = 'done';
    S.fb = { key: 'ending.won', tone: 'ok' };
  }
  function advance(S) {
    const q = S.queue[S.i], next = S.queue[S.i + 1];
    if (S.stage === 'shift') { S.made = []; S.i += 1; openItem(S); openTask(S); return; }
    if (!next) return finish(S);
    if (next.t !== q.t && C.TASKS[next.t].shift !== C.TASKS[q.t].shift) { S.stage = 'shift'; S.fb = { key: 'shift.end', tone: 'ok' }; return; }
    S.i += 1; openItem(S);
    if (next.t !== q.t) openTask(S);
  }

  /** Doğru yoldaki eylemler (tags, doğrulama tanığı, testler). */
  function goodActions(S) {
    const g = new Set();
    if (S.done) return g;
    if (S.stage !== 'work') { g.add('next'); return g; }
    if (S.queue[S.i].demo) { g.add('show'); return g; }
    const it = view(S), list = cratesAt(S);
    const slot = (i) => S.order.indexOf(i);
    if (it.machine && !S.step) { g.add(it.cuts.includes(it.machine) ? 'accept' : 'glue'); return g; }
    if (it.kind === 'stamp') {
      const want = stamped(it), extra = S.sel.filter((i) => !want.includes(i)), miss = want.filter((i) => !S.sel.includes(i));
      if (extra.length) extra.forEach((i) => g.add(`pick-${i}`)); else if (miss.length) miss.forEach((i) => g.add(`pick-${i}`)); else g.add('send');
      return g;
    }
    if (it.kind === 'crates' && it.mode === 'belt') { g.add(list[S.order[S.step]].ok ? 'sort-new' : 'sort-same'); return g; }
    if (it.kind === 'gate') { g.add(S.gate === gateOf(it) ? 'run' : 'turn'); return g; }
    if (it.kind === 'wish') { const i = list.findIndex((c) => c.ok); g.add(S.held === i ? 'side-R' : `take-${slot(i)}`); return g; }
    if (it.kind === 'twin') {
      const i = S.held !== null && list[S.held].ok ? S.held : list.findIndex((c, j) => c.ok && !S.fed.includes(j));
      g.add(S.held === i ? `feed-${list[i].to}` : `take-${slot(i)}`); return g;
    }
    if (it.kind === 'letter' && !S.step) { g.add(it.change < 0 ? 'keep' : `pick-${it.change}`); return g; }
    if (list) {
      const mode = modeOf(it);
      if (mode === 'set') {
        const wrong = S.sel.filter((i) => !list[i].ok);
        const missing = list.map((_, i) => i).filter((i) => list[i].ok && !S.sel.includes(i));
        if (wrong.length) wrong.forEach((i) => g.add(`hang-${slot(i)}`));
        else if (missing.length) missing.forEach((i) => g.add(`drop-${slot(i)}`));
        else g.add('send');
        return g;
      }
      const want = list.map((c, i) => ({ c, i })).filter(({ c }) => c.ok && (mode !== 'seq' || c.n === S.done_.length));
      if (want.length) g.add(`drop-${slot(want[0].i)}`);
      return g;
    }
    if (it.peel && !it.cuts.length) { g.add(S.mark === 'root' ? 'confirm' : 'root'); return g; }
    if (it.cuts.length && !(S.ropes[0] && S.ropes[1])) { g.add('retie'); return g; }
    const want = it.cuts.length ? it.cuts.filter((k) => !S.cuts.includes(k)).map((k) => `cut-${k}`) : ['rope-L', 'rope-R'].filter((_, i) => S.ropes[i]);
    if (want.includes(S.mark)) g.add('confirm'); else want.forEach((a) => g.add(a));
    return g;
  }

  const VOWEL = (c) => C.VOWELS.includes(c);
  const RULES = {
    LEVELS, ERROR_TO_LEVEL, CODES, item, task, letters, cratesAt, modeOf, view, glowLen, gateOf, gated, stemParts, stamped, STUCK,
    /** Eski kayıt: artık olmayan kelimeler atlanır, sonradan eklenen işler sona eklenir. */
    migrate(S) {
      if (!Array.isArray(S.queue)) return false;
      if (!S.mastered || typeof S.mastered !== 'object') S.mastered = {}; // yarım kalmış kayıt oyunu durdurmasın
      if (!S.run || typeof S.run !== 'object') S.run = { total: 0, correct: 0, independent: 0, extra: 0, streak: 0, seen: [] };
      const known = (e) => e && C.ITEMS[e.key] && C.TASKS[e.t] && [C.TASKS[e.t].demo, C.TASKS[e.t].first, ...C.TASKS[e.t].pool].includes(e.key);
      const cur = S.queue[S.i], kept = S.queue.filter(known);
      const before = S.queue.slice(0, S.i).filter(known).length;
      const added = [];
      C.TASKS.forEach((tk, ti) => { if (!kept.some((e) => e.t === ti) && ti > (cur?.t ?? 0)) added.push(entry(ownRand(S), tk.first, ti, true)); });
      const gone = !known(cur);
      S.queue = kept.concat(added);
      if (!S.queue.length) return false;
      // Kasa sayısı değişen işlerde (ip bölümleri) eski sıra geçersizdir: yeniden karıştırılır.
      let reshuffled = false;
      for (const e of S.queue) {
        const n = (C.ITEMS[e.key].crates || []).length;
        if (n && e.order?.length !== n) { e.order = shuffle(ownRand(S), Array.from({ length: n }, (_, i) => i)); if (e === cur) reshuffled = true; }
      }
      S.i = Math.min(before, S.queue.length - 1);
      // Bitmiş eski kayıt: yapılanlar kalır, sonradan eklenen işler vardiya sonu ekranından açılır.
      if (S.done && added.length) { S.done = false; S.i = kept.length - 1; S.stage = 'shift'; S.fb = { key: 'shift.end', tone: 'ok' }; return true; }
      if (gone) { if (S.stage === 'shift') S.i = Math.max(0, S.i - 1); else if (!S.done) openItem(S); }
      else if (reshuffled && S.stage === 'work') openItem(S);
      return true;
    },
    /** Denetim araçları için: verilen işin ilk siparişine geçer. */
    jumpTo(S, li) {
      const at = S.queue.findIndex((e) => e.t === li);
      if (at < 0) return false;
      S.i = at; S.done = false; S.made = []; openItem(S); openTask(S);
      return true;
    },
    init(seed, t) {
      const S = { i: 0, queue: [], served: 0, errors: {}, mastered: {}, done: false, events: [], hintsUsed: 0, made: [], total: { total: 0, independent: 0 }, run: null, r2: (seed >>> 0) || 1 };
      C.TASKS.forEach((tk, ti) => {
        // Yeni kavram: makinenin örneği, yardımlı, yalnız, yeni bir cümlede.
        if (tk.demo) S.queue.push(entry(t, tk.demo, ti, false, true));
        S.queue.push(entry(t, tk.first, ti, !tk.rope)); // ip bölümünde yardımsız başlanır: tek temiz teslim yeter
        let picks = tk.planned.map((list) => list[Math.floor(t.rand() * list.length)]);
        if (picks.length > 1 && !tk.steps) picks = shuffle(t, picks);
        for (const k of picks) S.queue.push(entry(t, k, ti, false));
      });
      openItem(S); openTask(S);
      return S;
    },
    actions(S) {
      const a = [];
      if (!S.done) {
        if (S.stage !== 'work') a.push({ id: 'next', type: 'next' });
        else if (S.queue[S.i].demo) a.push({ id: 'show', type: 'show' });
        else {
          const it = view(S), list = cratesAt(S);
          if (it.machine && !S.step) a.push({ id: 'accept', type: 'accept' }, { id: 'glue', type: 'glue' });
          else if (it.kind === 'stamp') { chars(it.word).forEach((_, i) => a.push({ id: `pick-${i}`, type: 'pick' })); if (S.sel.length) a.push({ id: 'send', type: 'send' }); }
          else if (it.kind === 'crates' && it.mode === 'belt') a.push({ id: 'sort-new', type: 'sort' }, { id: 'sort-same', type: 'sort' });
          else if (it.kind === 'gate') a.push({ id: 'turn', type: 'turn' }, { id: 'run', type: 'run' });
          else if (it.kind === 'wish' || it.kind === 'twin') {
            list.forEach((_, slot) => { const i = S.order[slot]; if (S.dim !== i && !S.fed.includes(i)) a.push({ id: `take-${slot}`, type: 'take' }); });
            if (S.held !== null) a.push(...(it.kind === 'wish' ? [{ id: 'side-L', type: 'side' }, { id: 'side-R', type: 'side' }] : [{ id: 'feed-a', type: 'feed' }, { id: 'feed-b', type: 'feed' }]));
          } else if (list) {
            for (let slot = 0; slot < list.length; slot++) {
              const i = S.order[slot];
              if (S.dim === i || S.done_.includes(i)) continue;
              if (S.sel.includes(i)) a.push({ id: `hang-${slot}`, type: 'hang' }); else a.push({ id: `drop-${slot}`, type: 'drop' });
            }
            if (modeOf(it) === 'set' && S.sel.length) a.push({ id: 'send', type: 'send' });
          } else if (it.kind === 'letter') {
            chars(it.root).forEach((_, i) => a.push({ id: `pick-${i}`, type: 'pick' }));
            a.push({ id: 'keep', type: 'keep' });
          } else {
            // Tek ip kesikken kelime sallanır; bağ kesmek için önce ip bağlanır.
            if (S.ropes[0] && S.ropes[1]) for (let k = 1; k < chars(it.word).length; k++) if (!S.cuts.includes(k)) a.push({ id: `cut-${k}`, type: 'cut' });
            if (it.peel) a.push({ id: 'root', type: 'root' });
            if (it.kind === 'word' && !it.peel) {
              if (S.ropes[0]) a.push({ id: 'rope-L', type: 'rope' });
              if (S.ropes[1]) a.push({ id: 'rope-R', type: 'rope' });
              if (!S.ropes[0] || !S.ropes[1]) a.push({ id: 'retie', type: 'retie' });
            }
          }
          if (S.mark) a.push({ id: 'confirm', type: 'confirm' });
          if (S.hint < (S.queue[S.i].guided ? 0 : 2)) a.push({ id: 'hint', type: 'hint' });
          if (S.wrong >= STUCK) a.push({ id: 'show', type: 'show' });
        }
      }
      a.push({ id: 'look', idle: true });
      return a;
    },
    apply(S, a) {
      S.events = [];
      let id = a.id;
      if (id === 'look' || S.done) return;
      if (id === 'next') { if (S.stage !== 'work') advance(S); return; }
      if (S.stage !== 'work') return;
      if (id === 'show') {
        if (S.queue[S.i].demo) return show(S);
        if (S.wrong < STUCK) return;
        show(S); solved(S); S.fb = { key: 'fb.shown', tone: 'ok' }; return;
      }
      if (S.queue[S.i].demo) return;
      const it = view(S), list = cratesAt(S);
      let [verb, raw] = id.split('-'), num = Number(raw);
      // Kesme iki adımlıdır: önce işaret (hiçbir şeye sayılmaz), sonra “Kes”. Parmak kayması dil yanlışı olmaz.
      if (id === 'root' && !it.peel) return;
      if (verb === 'cut' || verb === 'rope' || id === 'root') {
        if (list || it.kind === 'letter' || it.kind === 'gate' || it.kind === 'stamp' || (it.machine && !S.step)) return;
        if (verb === 'cut' && (!S.ropes[0] || !S.ropes[1] || S.cuts.includes(num) || !(num >= 1 && num < chars(it.word).length))) return;
        if (verb === 'rope' && (it.kind !== 'word' || it.peel || !S.ropes[raw === 'L' ? 0 : 1])) return;
        if (S.mark === id) { S.mark = null; S.fb = { key: 'fb.unmarked', tone: 'info' }; return; }
        S.mark = id; S.fb = { key: 'fb.marked', tone: 'info' }; return;
      }
      if (id === 'confirm') { if (!S.mark) return; id = S.mark; S.mark = null; [verb, raw] = id.split('-'); num = Number(raw); }
      if (id === 'accept' || id === 'glue') {
        if (!it.machine || S.step) return;
        const good = it.cuts.includes(it.machine), w = chars(it.word);
        const right = id === 'accept' ? good : !good;
        const code = !it.cuts.length ? 'E_BOLUNMEZ' : id === 'glue' ? 'E_EK_VAR' : it.machine < chars(it.root).length ? 'E_KOK_PARCALANDI' : 'E_EK_PARCALANDI';
        record(S, id, right, code, `${w.slice(0, it.machine).join('')}|${w.slice(it.machine).join('')}`);
        if (!right) {
          S.bad = { judge: id, n: S.wrong };
          const trap = it.traps[it.machine];
          S.fb = id === 'glue' ? { key: 'fb.goodCut', tone: 'warn' } : trap ? { key: 'fb.trap', tone: 'warn', vars: { say: trap.say }, pic: trap.pic } : { key: `fb.${code}`, tone: 'warn', vars: { left: w.slice(0, it.machine).join(''), right: w.slice(it.machine).join('') } };
          return;
        }
        if (id === 'accept' || !it.cuts.length) { S.step = 1; S.cuts = it.cuts.slice(); if (!it.cuts.length) S.ropes = [false, false]; return solved(S); }
        S.step = 1; S.fb = { key: 'fb.glued', tone: 'ok' }; return;
      }
      if (verb === 'sort') {
        if (it.kind !== 'crates' || it.mode !== 'belt') return;
        const c = list[S.order[S.step]], right = c.ok === (raw === 'new');
        record(S, 'sort', right, 'E_YAPIM_CEKIM', `${c.s}>${raw}`);
        if (!right) { S.bad = { sort: raw, n: S.wrong }; S.fb = c.ok ? { key: 'fb.isNew', tone: 'warn', vars: { s: c.s }, screen: `“${c.s}” yeni bir kelime.` } : { key: 'fb.wrongSort', tone: 'warn', vars: { say: c.say }, screen: c.say }; return; }
        S.step += 1;
        if (S.step === list.length) return solved(S);
        S.fb = { key: c.ok ? 'fb.sortedNew' : 'fb.sortedSame', tone: 'ok', vars: { s: c.s } }; return;
      }
      if (it.kind === 'stamp' && verb === 'pick') {
        if (!(num >= 0 && num < chars(it.word).length)) return;
        const on = S.sel.includes(num); S.sel = on ? S.sel.filter((x) => x !== num) : [...S.sel, num];
        S.fb = { key: on ? 'fb.unstamped' : 'fb.stamped', tone: 'info', vars: { ch: chars(it.word)[num] } }; return;
      }
      if (it.kind === 'stamp' && id === 'send') {
        if (!S.sel.length) return;
        const w = chars(it.word), want = stamped(it), extra = S.sel.find((i) => !want.includes(i)), right = extra === undefined && want.every((i) => S.sel.includes(i));
        record(S, 'send', right, 'E_UNSUZ_NITELIK', S.sel.map((i) => w[i]).join(''));
        if (right) return solved(S);
        S.sel = []; S.bad = { send: true, n: S.wrong };
        S.fb = extra === undefined ? { key: 'fb.stampMissing', tone: 'warn' } : { key: VOWEL(w[extra]) ? 'fb.stampVowel' : it.hard ? 'fb.stampSoft' : 'fb.stampHard', tone: 'warn', vars: { ch: w[extra] } };
        return;
      }
      if (id === 'hint') {
        if (S.hint >= (S.queue[S.i].guided ? 0 : 2)) return;
        S.hint += 1; S.hintsUsed += 1;
        const L = LEVELS[S.queue[S.i].t];
        emit(S, 'hint_used', { levelId: L.id, taskId: `${L.id}-${S.queue[S.i].key}`, hintLevel: S.hint });
        if (S.hint === 1) S.fb = { key: 'hint.clue', tone: 'hint', vars: { say: task(S).clue } };
        else if (it.kind === 'gate') S.fb = { key: 'hint.gate', tone: 'hint' };
        else if (it.kind === 'stamp') S.fb = { key: 'hint.stamps', tone: 'hint', vars: { n: stamped(it).length } };
        else if (it.machine && !S.step) S.fb = { key: 'hint.judge', tone: 'hint' };
        else if (list && modeOf(it) === 'belt') S.fb = { key: 'hint.belt', tone: 'hint' };
        else if (list && modeOf(it) === 'set') S.fb = { key: 'hint.count', tone: 'hint', vars: { n: list.filter((c) => c.ok).length } };
        else if (list) {
          const wrong = list.map((c, i) => i).filter((i) => !list[i].ok && !S.done_.includes(i));
          S.dim = wrong.length ? wrong[Math.floor(ownRand(S).rand() * wrong.length)] : null;
          S.fb = { key: S.dim === null ? 'hint.order' : it.rope ? 'hint.dimRope' : 'hint.dim', tone: 'hint' };
        } else if (it.kind === 'letter') S.fb = { key: it.code === 'E_UNLU_DUSMESI' ? 'hint.fall' : 'hint.soft', tone: 'hint' };
        else S.fb = { key: glowLen(S) ? 'hint.glow' : 'hint.whole', tone: 'hint' };
        return;
      }
      if (id === 'retie') { if (it.kind !== 'word' || (S.ropes[0] && S.ropes[1])) return; S.ropes = [true, true]; S.fb = { key: 'fb.retied', tone: 'info' }; return; }
      if (verb === 'rope') {
        const side = raw === 'L' ? 0 : 1;
        S.ropes[side] = false;
        if (S.ropes[0] || S.ropes[1]) { S.fb = { key: 'fb.oneRope', tone: 'info' }; return; }
        if (!it.cuts.length) { record(S, 'drop', true, null, it.word); solved(S); return; }
        record(S, 'drop', false, 'E_EK_VAR', it.word);
        S.ropes = [true, true]; S.cuts = []; S.bad = { drop: true, n: S.wrong };
        S.fb = { key: 'fb.ekVar', tone: 'warn' };
        return;
      }
      if (verb === 'cut') {
        const w = chars(it.word);
        const left = w.slice(0, num).join(''), right = w.slice(num).join('');
        if (it.peel && it.cuts.includes(num)) {
          record(S, 'cut', true, null, `${left}|${right}`);
          S.peel += 1; S.fb = { key: 'fb.peeled', tone: 'ok', vars: { left, right } }; return;
        }
        if (it.cuts.includes(num)) {
          S.cuts.push(num); record(S, 'cut', true, null, `${left}|${right}`);
          if (it.cuts.every((c) => S.cuts.includes(c))) {
            if (it.kind === 'repair') { S.step = 1; S.fb = { key: 'fb.repair2', tone: 'ok', vars: { say: it.say } }; return; }
            return solved(S);
          }
          S.fb = { key: 'fb.more', tone: 'ok' }; return;
        }
        const code = it.wrong || (!it.cuts.length ? (it.peel && num >= chars(it.root).length ? 'E_EK_PARCALANDI' : it.peel ? 'E_KOK_PARCALANDI' : 'E_BOLUNMEZ') : num < chars(it.root).length ? 'E_KOK_PARCALANDI' : 'E_EK_PARCALANDI');
        record(S, 'cut', false, code, `${left}|${right}`);
        S.bad = { cut: num, n: S.wrong };
        const trap = it.traps[num];
        S.fb = trap ? { key: 'fb.trap', tone: 'warn', vars: { say: trap.say }, pic: trap.pic }
          : { key: `fb.${code}`, tone: 'warn', vars: { left, right } };
        return;
      }
      if (id === 'root') {
        if (!it.peel) return;
        const right = !it.cuts.length;
        record(S, 'root', right, 'E_EK_VAR', it.word);
        if (right) return solved(S);
        S.fb = { key: 'fb.notRoot', tone: 'warn', vars: { word: it.word }, screen: item(S).means[item(S).parts.length - 1 - S.peel] };
        return;
      }
      if (id === 'turn') { if (it.kind !== 'gate') return; S.gate = (S.gate + 1) % C.GATES.length; S.fb = { key: 'fb.turned', tone: 'info', vars: { g: C.GATES[S.gate] } }; return; }
      if (id === 'run') {
        if (it.kind !== 'gate') return;
        const out = gated(it, S.gate), right = S.gate === gateOf(it);
        if (!right && out === it.made) {
          // Kelime doğru çıktı ama seçilen kural bu kelimeye uymuyor: yanlış sayılmaz, ustalık da vermez.
          S.probe = true; S.fb = { key: 'fb.gateIdle', tone: 'info', vars: { out, g: C.GATES[S.gate], last: chars(it.root).at(-1) }, screen: `“${out}” doğru söylenir.` };
          return;
        }
        record(S, 'run', right, 'E_YUMUSAMA', out);
        if (right) return solved(S);
        S.bad = { gate: true, n: S.wrong };
        S.fb = { key: 'fb.gateWrong', tone: 'warn', vars: { out }, screen: `“${out}” diye söylenmez.` };
        return;
      }
      if (verb === 'take') {
        const i = S.order?.[num];
        if (!(it.kind === 'wish' || it.kind === 'twin') || i === undefined || S.dim === i || S.fed.includes(i)) return;
        S.held = S.held === i ? null : i; S.fb = { key: S.held === null ? 'fb.hung' : `fb.held_${it.kind}`, tone: 'info', vars: { s: list[i].s } }; return;
      }
      if (verb === 'side') {
        if (it.kind !== 'wish' || S.held === null) return;
        const i = S.held, c = list[i]; S.held = null;
        const word = raw === 'L' ? c.s + it.root : it.root + c.s;
        const right = raw === 'R' && c.ok;
        record(S, 'side', right, raw === 'L' ? 'E_SIRA' : c.err, word);
        if (right) { S.done_ = [i]; return solved(S); }
        S.bad = { side: raw, i, n: S.wrong };
        S.fb = raw === 'L' ? { key: 'fb.front', tone: 'warn', vars: { word }, screen: `“${word}” diye bir kelime yok.` } : { key: 'fb.wrongCrate', tone: 'warn', vars: { say: c.say }, screen: c.say };
        return;
      }
      if (verb === 'feed') {
        if (it.kind !== 'twin' || S.held === null) return;
        const i = S.held, c = list[i]; S.held = null;
        const right = c.to === raw;
        record(S, 'feed', right, c.ok ? 'E_YAPIM_CEKIM' : 'E_UYUM', `${c.s}>${raw}`);
        if (!right) {
          const key = !c.ok ? 'fb.junk' : raw === 'a' ? 'fb.notNew' : 'fb.isNew';
          S.bad = { feed: raw, i, n: S.wrong }; S.fb = { key, tone: 'warn', vars: { s: c.s, root: it.root }, screen: !c.ok ? `“${it.root}${c.s}”: ek köke uymadı.` : raw === 'a' ? `“${it.root}${c.s}” yine ${it.root}.` : `“${it.root}${c.s}” yeni bir kelime.` };
          return;
        }
        S.fed.push(i);
        if (S.fed.length === 2) return solved(S);
        S.fb = { key: c.to === 'a' ? 'fb.madeNew' : 'fb.changed', tone: 'ok' }; return;
      }
      if (verb === 'pick' || id === 'keep') {
        if (it.kind !== 'letter' || S.step) return;
        const w = chars(it.root);
        const right = id === 'keep' ? it.change < 0 : it.change === num;
        record(S, 'letter', right, it.code, id === 'keep' ? 'keep' : w[num]);
        if (!right) {
          S.bad = { pick: id === 'keep' ? -1 : num, n: S.wrong };
          const key = id === 'keep' ? 'fb.notKeep' : it.change < 0 ? 'fb.noChange' : !VOWEL(w[num]) && it.code === 'E_UNLU_DUSMESI' ? 'fb.notVowel' : it.code === 'E_UNLU_DUSMESI' ? 'fb.otherVowel' : 'fb.otherLetter';
          S.fb = { key, tone: 'warn', vars: { ch: id === 'keep' ? '' : w[num], made: it.made } };
          return;
        }
        S.picked = id === 'keep' ? null : num;
        if (it.change >= 0 && it.to) { S.step = 1; S.fb = { key: 'fb.newLetter', tone: 'ok', vars: { ch: w[num] } }; return; }
        return solved(S);
      }
      if (verb === 'hang') {
        const i = S.order?.[num];
        if (!S.sel.includes(i)) return;
        S.sel = S.sel.filter((x) => x !== i); S.fb = { key: 'fb.hung', tone: 'info' }; return;
      }
      if (id === 'send') {
        if (!list || modeOf(it) !== 'set' || !S.sel.length) return;
        const bad = S.sel.find((i) => !list[i].ok);
        const missing = list.map((_, i) => i).filter((i) => list[i].ok && !S.sel.includes(i));
        const resp = S.sel.map((i) => list[i].s).join(',');
        if (bad === undefined && !missing.length) { record(S, 'send', true, null, resp); return solved(S); }
        const code = bad !== undefined ? list[bad].err : it.crates.find((c) => !c.ok).err;
        record(S, 'send', false, code, resp);
        S.sel = []; S.bad = { send: true, n: S.wrong };
        S.fb = bad !== undefined ? { key: 'fb.setWrong', tone: 'warn', vars: { say: list[bad].say }, screen: list[bad].say } : { key: 'fb.setMissing', tone: 'warn' };
        return;
      }
      if (verb === 'drop') {
        if (!list) return;
        const i = S.order[num], c = list[i];
        if (!c || S.dim === i || S.sel.includes(i) || S.done_.includes(i)) return;
        const mode = modeOf(it);
        if (mode === 'set') { S.sel.push(i); S.fb = { key: 'fb.basket', tone: 'info', vars: { s: c.s } }; return; }
        const word = made(it, list, [...S.done_, i]);
        const right = c.ok && (mode !== 'seq' || c.n === S.done_.length);
        if (right) {
          record(S, 'drop', true, null, word); S.done_.push(i);
          if (mode === 'seq' && S.done_.length < list.filter((x) => x.ok).length) { S.fb = { key: 'fb.next', tone: 'ok' }; return; }
          return solved(S);
        }
        const code = c.ok ? 'E_SIRA' : c.err || (it.kind === 'letter' ? it.code : 'E_ANLAM');
        record(S, 'drop', false, code, word);
        S.bad = { slot: num, n: S.wrong };
        S.fb = c.ok ? { key: 'fb.order', tone: 'warn', vars: { made: c.s } }
          : it.kind === 'letter' ? { key: 'fb.wrongLetter', tone: 'warn', vars: { made: c.s } }
            : { key: 'fb.wrongCrate', tone: 'warn', vars: { say: c.say }, screen: c.say };
      }
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return S.done ? 'done' : `shift-${task(S).shift}`; },
    progress(S) { return S.done ? 1 : Math.min(0.99, S.served / Math.max(S.queue.length, 1)); },
    tags(S, a) {
      const kind = a.type || a.id.split('-')[0];
      if (!['cut', 'rope', 'drop', 'hang', 'pick', 'keep', 'send', 'confirm', 'root', 'run', 'turn', 'take', 'side', 'feed', 'show', 'accept', 'glue', 'sort'].includes(kind)) return [];
      return [`K${task(S).shift}:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    goodActions,
    solve(S0, limit = 2000) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (!S.done && out.length < limit) { const g = goodActions(S); const a = RULES.actions(S).find((x) => g.has(x.id)); if (!a) break; RULES.apply(S, a); out.push(a.id); }
      return out;
    },
  };
  window.GAME_RULES = RULES;
})();
