// Baş Editör (G06-03-17) — saf kurallar (DOM yok). GAME_CONTRACT v1. İçerik content.js'ten gelir.
// Her iş ya “dizgi yerleri” (slots: seçenekli yerler) ya da “dizme” (seq: parçaları sırayla) sorusudur.
(() => {
  const C = window.BE_CONTENT;
  const GAME = 'G06-03-17';
  const PHASE = (n) => (n <= 4 ? 'guided' : n <= 16 ? 'partial' : n <= 19 ? 'independent' : 'transfer');
  const LEVELS = C.LEVELS.map((l) => ({ id: l.id, n: l.n, phase: l.phase || PHASE(l.n), title: l.title }));
  const ERROR_TO_LEVEL = {};
  for (const l of C.LEVELS) for (const it of l.items) for (const s of it.slots || [{ c: l.code }]) if (!ERROR_TO_LEVEL[s.c]) ERROR_TO_LEVEL[s.c] = l.id;
  const CODES = Object.keys(ERROR_TO_LEVEL);
  const VERSION = 4;
  const isCut = (l) => l.view === 'slice';
  /** Boşluğun gireceği yer: uçan yazı ile doğrusunun ilk ayrıldığı harf. */
  const cutOf = (it) => { const a = Array.from(it.t), b = Array.from(it.a); return a.findIndex((c, i) => c !== b[i]); };

  // Üreteç durumda tutulur: sonradan eklenen tekrarlar da kayıtla aynı kalır.
  const rnd = (S) => { S.r2 = (S.r2 + 0x6d2b79f5) >>> 0; let v = S.r2; v = Math.imul(v ^ (v >>> 15), v | 1); v ^= v + Math.imul(v ^ (v >>> 7), v | 61); return ((v ^ (v >>> 14)) >>> 0) / 4294967296; };
  const int = (S, n) => Math.floor(rnd(S) * n);
  const shuffle = (S, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = int(S, i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };

  const level = (S) => C.LEVELS[S.li];
  const item = (S) => {
    if (!isCut(level(S))) return level(S).items.find((it) => it.k === S.queue[S.i].k);
    // Kesme işinde “o anki madde” son kesilen şerittir.
    return byKey(S.li, S.last || S.queue[S.i].words[0]);
  };
  const byKey = (li, k) => C.LEVELS[li].items.find((it) => it.k === k);
  /** Basılacak yazı. Seçilmemiş yer “…” görünür. */
  function textOf(it, val) {
    if (it.seq) return val.map((i) => it.seq.keys[i]).join(it.seq.words ? ' ' : '');
    return it.line.map((p) => (typeof p === 'number' ? (val[p] < 0 ? '…' : it.slots[p].o[val[p]]) : p)).join('');
  }
  const text = (S) => textOf(item(S), S.val);
  const answer = (it) => (it.seq ? it.seq.ans : textOf(it, it.slots.map((s) => s.a)));
  const wrongSlots = (it, val) => (it.seq ? [] : it.slots.map((_, i) => i).filter((i) => val[i] !== it.slots[i].a));
  const ready = (S) => (isCut(level(S)) ? false : item(S).seq ? S.val.length > 0 : !S.val.includes(-1));
  const emit = (S, type, payload) => S.events.push({ type, payload });
  const taskId = (S) => `${level(S).id}-${S.queue[S.i].k}`;

  /** İşin açılış dizilişi. Doğru baskı açılıştan anlaşılmasın: boş ya da her yeri ayrı ayrı rastgele. */
  function startOf(S, l, it, wrong) {
    if (it.seq) return [];
    if (l.start === 'unset') return it.slots.map(() => -1);
    const val = it.slots.map((s) => s.a);
    const flip = (i) => { val[i] = 1 - val[i]; };
    if (l.view === 'tray') { if (wrong) flip(it.daAt - 1); return val; }
    if (l.start === 'two') { for (const i of shuffle(S, val.map((_, i) => i)).slice(0, 2)) flip(i); return val; }
    return val.map(() => int(S, 2));
  }
  /** Düzen: yazıda her tuşun sırası da karışır (görünüm için); doğru seçenek hep aynı yerde durmaz. */
  const entry = (S, l, it, wrong, guided) => ({ k: it.k, guided, start: startOf(S, l, it, wrong), order: shuffle(S, (it.seq ? it.seq.keys : [0, 1, 2, 3, 4, 5]).map((_, i) => i)) });

  /** Havaya atılacak şeritler: en az görülenlerden; kaçı kesilecek her dalgada değişebilir. */
  function wave(S, guided) {
    const l = level(S), seen = (k) => S.queue.reduce((n, e) => n + e.words.filter((w) => w === k).length, 0);
    const take = (bad, n) => shuffle(S, l.items.filter((it) => !!it.a === bad)).sort((a, b) => seen(a.k) - seen(b.k)).slice(0, n);
    const bad = guided ? 1 : 2 + int(S, 2);
    const words = shuffle(S, [...take(true, bad), ...take(false, guided ? 1 : 5 - bad)]).map((it) => it.k);
    return { k: `w${S.queue.length + 1}`, guided, words, start: words.map(() => 0), order: [] };
  }
  function plan(S) {
    if (isCut(level(S))) { const out = []; S.queue = out; for (let i = 0; i < 3; i++) out.push(wave(S, i === 0)); return out; }
    const l = level(S), groups = l.n === 1 ? [1, 2, 3] : [1, 2];
    const of = (g) => l.items.filter((it) => it.g === g);
    const pick = (g) => { const a = of(g); return a[int(S, a.length)]; };
    const wrongs = shuffle(S, [1, 1, 0]);
    const first = entry(S, l, pick(0), 1, true);
    const rest = shuffle(S, groups.filter((g) => of(g).length).map(pick));
    return [first, ...rest.map((it, i) => entry(S, l, it, wrongs[i % 3], false))];
  }
  /** Yardımsız çözülene kadar gelen yeni örnek: en az görülmüş iş, az önceki değil. */
  function extra(S) {
    if (isCut(level(S))) return wave(S, false);
    const l = level(S), seen = (k) => S.queue.filter((e) => e.k === k).length;
    const pool = l.items.filter((it) => it.k !== S.queue[S.i].k);
    const min = Math.min(...pool.map((it) => seen(it.k)));
    const least = pool.filter((it) => seen(it.k) === min);
    const wrong = rnd(S) < 0.67 ? 1 : 0;
    return entry(S, l, least[int(S, least.length)], wrong, false);
  }

  function open(S) {
    Object.assign(S, { stage: 'work', last: null, val: S.queue[S.i].start.slice(), hint: 0, wrong: 0, fb: { key: S.queue[S.i].guided ? 'fb.guided' : 'fb.work', tone: 'info' } });
  }
  function openLevel(S) {
    Object.assign(S, { i: 0, queue: [], streak: 0, rows: [], count: { total: 0, correct: 0, independent: 0 } });
    S.queue = plan(S);
    open(S);
    emit(S, 'level_started', { levelId: level(S).id, phase: LEVELS[S.li].phase });
  }

  function codeOf(l, it, val) {
    if (it.seq) return l.code;
    const w = wrongSlots(it, val);
    if (l.view === 'tray' && w.length > 1) return 'E_SINIR';
    return it.slots[w[0]].c;
  }
  function submit(S) {
    const l = level(S), it = item(S), q = S.queue[S.i], out = text(S);
    const right = out === answer(it);
    const code = right ? null : codeOf(l, it, S.val);
    emit(S, 'attempt', { levelId: l.id, taskId: taskId(S), stepId: 'press', correct: right, errorCode: code, hintLevel: q.guided ? 1 : Math.min(3, S.hint), response: out.slice(0, 40) });
    if (!right) {
      S.wrong += 1; S.streak = 0; S.errors[code] = (S.errors[code] || 0) + 1;
      Object.assign(S, { stage: 'misprint', fb: { key: `fb.${code}`, tone: 'warn' } });
      return;
    }
    complete(S, [{ k: q.k, text: out }]);
  }
  /** İş (ya da dalga) doğru bitti: sayaçlar, sayfa satırları ve gerekiyorsa yeni örnek. */
  function complete(S, rows) {
    const l = level(S), q = S.queue[S.i];
    const clean = !q.guided && S.hint === 0 && S.wrong === 0;
    for (const t of [S.total, S.count]) { t.total += 1; if (S.wrong === 0) t.correct += 1; if (clean) t.independent += 1; }
    S.streak = clean ? S.streak + 1 : 0;
    S.rows.push(...rows);
    Object.assign(S, { stage: 'printed', fb: { key: 'fb.ok', tone: 'ok' } });
    if (q.guided && S.li === 0) emit(S, 'tutorial_completed', { levelId: l.id });
    if (S.i < S.queue.length - 1) return;
    // Sayfa, son işler yardımsız ve ilk baskıda doğru çıkınca kapanır.
    if (S.streak >= l.need) emit(S, 'level_completed', { levelId: l.id, phase: LEVELS[S.li].phase, tasksTotal: S.count.total, tasksCorrect: S.count.correct, tasksIndependentCorrect: S.count.independent });
    else S.queue.push(extra(S));
  }

  /** Parmak slot numaralı şeridi k yerinden kesti. Doğru yazıyı kesmek can götürmez; dalga temiz sayılmaz. */
  function cut(S, slot, k) {
    const l = level(S), q = S.queue[S.i], it = byKey(S.li, q.words[slot]);
    const right = !!it.a && k === cutOf(it);
    const code = right ? null : it.a ? 'E_SINIR' : it.c;
    const c = Array.from(it.t);
    emit(S, 'attempt', { levelId: l.id, taskId: `${taskId(S)}-${it.k}`, stepId: 'cut', correct: right, errorCode: code, hintLevel: q.guided ? 1 : Math.min(3, S.hint), response: `${c.slice(0, k).join('')} ${c.slice(k).join('')}`.slice(0, 40) });
    S.last = it.k; S.miss = !right && it.a ? { k: it.k, at: k } : null;
    if (right) { S.val[slot] = 1; S.fb = { key: 'fb.ok', tone: 'ok' }; }
    else {
      S.wrong += 1; S.streak = 0; S.errors[code] = (S.errors[code] || 0) + 1;
      if (!it.a) S.val[slot] = -1;
      S.fb = { key: it.a ? 'fb.kesYer' : 'fb.kesDogru', tone: 'warn' };
    }
    const all = q.words.map((w) => byKey(S.li, w));
    if (all.some((w, i) => w.a && S.val[i] !== 1)) return;
    complete(S, all.map((w) => ({ k: w.k, text: w.a || w.t })));
    S.fb = { key: right ? 'fb.ok' : S.fb.key, tone: 'ok' };
  }

  function init(seed) {
    const S = { v: VERSION, seed, r2: (seed >>> 0) || 1, li: 0, pages: [], errors: {}, total: { total: 0, correct: 0, independent: 0 }, events: [] };
    openLevel(S);
    return S;
  }
  /** Kayıt: sürüm ve içerik uyuyorsa aynen; uymuyorsa null (baştan başlanır). */
  /** Kayıttaki her alan beklenen biçimde mi? Değilse oyun baştan, güvenle başlar. */
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const ints = (a) => Array.isArray(a) && a.every((v) => Number.isInteger(v));
  const nums = (o, keys) => isObj(o) && keys.every((k) => Number.isFinite(o[k]));
  function sound(s) {
    if (!isObj(s) || s.v !== VERSION || !nums(s, ['seed', 'r2', 'li', 'i', 'hint', 'wrong', 'streak']) || !isObj(s.errors) || !isObj(s.fb) || typeof s.fb.key !== 'string') return false;
    if (!nums(s.total, ['total', 'correct', 'independent']) || !nums(s.count, ['total', 'correct', 'independent']) || !['work', 'misprint', 'printed', 'page', 'done'].includes(s.stage)) return false;
    const l = C.LEVELS[s.li];
    if (!l || !Array.isArray(s.queue) || !Array.isArray(s.rows) || !Array.isArray(s.pages) || !ints(s.val)) return false;
    const has = (li, k) => !!byKey(li, k);
    const entryOk = (e) => isObj(e) && ints(e.start) && ints(e.order) && (isCut(l) ? Array.isArray(e.words) && e.words.length > 0 && e.words.every((k) => has(s.li, k)) && e.start.length === e.words.length : has(s.li, e.k));
    if (!s.queue.every(entryOk) || !isObj(s.queue[s.i])) return false;
    const it = isCut(l) ? null : byKey(s.li, s.queue[s.i].k);
    if (isCut(l) ? s.val.length !== s.queue[s.i].words.length : it.seq ? !s.val.every((v) => v >= 0 && v < it.seq.keys.length) : s.val.length !== it.slots.length || !s.val.every((v, n) => v >= -1 && v < it.slots[n].o.length)) return false;
    const rowsOk = (li, rows) => Array.isArray(rows) && rows.every((r) => isObj(r) && has(li, r.k) && typeof r.text === 'string');
    return rowsOk(s.li, s.rows) && s.pages.every((p) => isObj(p) && !!C.LEVELS[p.li] && rowsOk(p.li, p.rows) && p.rows.length > 0);
  }
  function migrate(save) {
    let old = save;
    // Sürüm 3: kesme işleri yoktu; işler sıra numarasıyla tutuluyordu. Yeni sıraya taşınır.
    if (isObj(old) && old.v === 3 && Array.isArray(old.pages)) {
      const at = (n) => C.LEVELS.findIndex((l) => l.n === n);
      old = { ...old, v: VERSION, last: null, li: at(old.li + 1), pages: old.pages.map((p, i) => (isObj(p) ? { li: at(i + 1), rows: p.rows } : p)) };
      // Gazeteyi bitirmiş olan da atlanan kesme işlerine geçebilsin.
      if (old.stage === 'done') old.stage = 'page';
    }
    if (!sound(old)) return null;
    return { ...JSON.parse(JSON.stringify(old)), events: [] };
  }

  /** Dizmede sıradaki doğru adım. */
  function nextKey(it, val) {
    const now = textOf(it, val), { keys, ans, words } = it.seq;
    if (now === ans) return 'go';
    if (words) {
      const want = ans.split(' ');
      if (val.some((i, n) => keys[i] !== want[n])) return 'back';
      return `add-${keys.indexOf(want[val.length])}`;
    }
    if (!ans.startsWith(now)) return 'back';
    const rest = ans.slice(now.length);
    const i = keys.map((_, k) => k).filter((k) => rest.startsWith(keys[k])).sort((a, b) => keys[b].length - keys[a].length)[0];
    return i === undefined ? 'back' : `add-${i}`;
  }
  /** Son okumada yanlış duran satırlar, ekrandaki sırayla (satır numarası 1’den). */
  function wrongLines(S) {
    const it = item(S), shown = S.queue[S.i].order.filter((i) => i < it.slots.length);
    return shown.map((slot, n) => ({ line: n + 1, slot: it.slots[slot], bad: S.val[slot] !== it.slots[slot].a })).filter((x) => x.bad);
  }
  /** Balondaki söz: anahtar ve boşlukları. Ekrandaki duruma uymayan hiçbir şey söylemez. */
  function message(S) {
    const l = level(S), key = S.fb.key, it = item(S);
    if (l.view === 'front' && (key.startsWith('hint.') || key === 'fb.E_SON' || key === 'fb.again')) {
      const bad = wrongLines(S), guided = S.queue[S.i].guided;
      // İlk işte İpucu düğmesi kapalıdır: söz ona yollamaz, yanlış satırı nedeniyle gösterir.
      // Yanlış baskının sahnesi içerikteki ilk yanlış satırı gösterir; söz de o satırı anlatır.
      const first = () => { const x = [...bad].sort((p, q) => it.slots.indexOf(p.slot) - it.slots.indexOf(q.slot))[0]; return { n: bad.length, line: x.line, why: x.slot.why }; };
      if (key === 'fb.E_SON') return guided ? { key: 'fb.E_SON.first', vars: first() } : { key, vars: { n: bad.length, rules: [...new Set(bad.map((x) => x.slot.rule))].join(', ') } };
      if (key === 'fb.again') return !bad.length ? { key: 'hint.frontOk', vars: {} } : guided ? { key: 'fb.again.first', vars: first() } : { key: 'fb.again.front', vars: {} };
      if (!bad.length) return { key: 'hint.frontOk', vars: {} };
      if (key === 'hint.1') return { key: 'hint.front1', vars: { n: bad.length } };
      if (key === 'hint.2') return { key: 'hint.front2', vars: { rules: [...new Set(bad.map((x) => x.slot.rule))].join(', ') } };
      return { key: 'hint.front3', vars: { line: bad[0].line, why: bad[0].slot.why } };
    }
    if (isCut(l) && key === 'hint.2') return { key: 'hint.kes2', vars: { n: S.queue[S.i].words.filter((w, i) => byKey(S.li, w).a && S.val[i] === 0).length } };
    if (key === 'fb.kesYer' && S.miss) {
      const m = byKey(S.li, S.miss.k), c = Array.from(m.t), letter = (ch) => /\p{L}/u.test(ch || '');
      let from = S.miss.at, to = S.miss.at;
      while (from > 0 && letter(c[from - 1])) from -= 1;
      while (to < c.length && letter(c[to])) to += 1;
      return { key, vars: { left: c.slice(from, S.miss.at).join(''), right: c.slice(S.miss.at, to).join(''), what: m.what } };
    }
    if (key === 'fb.ok' || key === 'hint.2') return { key, vars: { say: it.ok } };
    if (key === 'hint.1') return { key, vars: { say: l.ask } };
    return { key, vars: { means: it.means } };
  }
  function goodActions(S) {
    const one = { misprint: 'fix', printed: 'next', page: 'turn' }[S.stage];
    if (one) return new Set([one]);
    if (S.stage !== 'work') return new Set();
    if (isCut(level(S))) {
      const slot = S.queue[S.i].words.findIndex((w, i) => byKey(S.li, w).a && S.val[i] === 0);
      return new Set([`cut-${slot}-${cutOf(byKey(S.li, S.queue[S.i].words[slot]))}`]);
    }
    const it = item(S);
    if (it.seq) return new Set([nextKey(it, S.val)]);
    const w = wrongSlots(it, S.val);
    return new Set(w.length ? w.map((i) => `s-${i}-${it.slots[i].a}`) : ['go']);
  }

  const RULES = {
    LEVELS, CODES, ERROR_TO_LEVEL, VERSION, level, item, byKey, text, textOf, answer, ready, init, migrate, goodActions,
    actions(S) {
      const a = [];
      if (S.stage === 'work') {
        const it = item(S);
        if (isCut(level(S))) {
          S.queue[S.i].words.forEach((w, i) => { if (S.val[i] === 0) window.KESME.gaps(byKey(S.li, w).t).forEach((k) => a.push({ id: `cut-${i}-${k}`, type: 'cut' })); });
        } else if (it.seq) {
          if (S.val.length < it.seq.ans.split(it.seq.words ? ' ' : '').length + 2) it.seq.keys.forEach((k, i) => { if (!it.seq.words || !S.val.includes(i)) a.push({ id: `add-${i}`, type: 'add' }); });
          if (S.val.length) a.push({ id: 'back', type: 'back' });
        } else it.slots.forEach((s, i) => s.o.forEach((_, o) => { if (S.val[i] !== o) a.push({ id: `s-${i}-${o}`, type: 'set' }); }));
        if (ready(S)) a.push({ id: 'go', type: 'go' });
        // İkinci ipucu cevabı açar; ancak bir yanlış baskıdan sonra gelir.
        if (!S.queue[S.i].guided && S.hint < (S.wrong ? (level(S).view === 'front' ? 3 : 2) : 1)) a.push({ id: 'hint', type: 'hint' });
      } else if (S.stage === 'misprint') a.push({ id: 'fix', type: 'fix' });
      else if (S.stage === 'printed') a.push({ id: 'next', type: 'next' });
      else if (S.stage === 'page') a.push({ id: 'turn', type: 'turn' });
      a.push({ id: 'look', idle: true });
      return a;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (!RULES.actions(S).some((x) => x.id === id) || id === 'look') return;
      if (id === 'go') return submit(S);
      if (id.startsWith('cut-')) { const [, slot, k] = id.split('-').map(Number); return cut(S, slot, k); }
      if (id === 'fix') { S.stage = 'work'; S.fb = { key: 'fb.again', tone: 'info' }; return; }
      if (id === 'next') {
        if (S.i < S.queue.length - 1) { S.i += 1; open(S); return; }
        S.pages.push({ li: S.li, rows: S.rows });
        Object.assign(S, { stage: 'page', fb: { key: 'fb.page', tone: 'ok' } });
        return;
      }
      if (id === 'turn') {
        const next = C.LEVELS.findIndex((_, i) => !S.pages.some((p) => p.li === i));
        if (next < 0) { Object.assign(S, { stage: 'done', fb: { key: 'fb.page', tone: 'ok' } }); return; }
        S.li = next; openLevel(S); return;
      }
      if (id === 'hint') {
        S.hint += 1;
        emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: S.hint });
        S.fb = { key: `hint.${S.hint}`, tone: 'hint' };
        return;
      }
      if (id === 'back') S.val.pop();
      else if (id.startsWith('add-')) S.val.push(Number(id.slice(4)));
      else { const [, slot, opt] = id.split('-').map(Number); S.val[slot] = opt; }
      S.fb = { key: S.queue[S.i].guided ? 'fb.guided' : 'fb.set', tone: 'info' };
    },
    status(S) { return S.stage === 'done' ? 'won' : 'playing'; },
    phase(S) { return S.stage === 'done' ? 'done' : S.stage !== 'page' && S.queue[S.i].guided ? 'guided' : LEVELS[S.li].phase; },
    progress(S) { return S.stage === 'done' ? 1 : Math.min(0.99, (S.pages.length + (S.stage === 'page' ? 0 : S.i / S.queue.length)) / C.LEVELS.length); },
    tags(S, a) {
      if (a.id === 'look') return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    solve(S0, limit = 4000) {
      const S = JSON.parse(JSON.stringify(S0)); const out = [];
      while (S.stage !== 'done' && out.length < limit) { const a = [...goodActions(S)][0]; if (!a) break; RULES.apply(S, { id: a }); out.push(a); }
      return out;
    },
  };
  window.GAME_RULES = RULES;
  Object.assign(RULES, { cutOf, message });
})();
