// Basketbol Koçu canlı sürüm: bölüm sırası, ilerleme, kayıt ve GAKernel tanımı. Sahadaki her karar saha.js'te.
(() => {
  'use strict';
  const S = () => window.BKSAHA;
  const G = 'G06-10-02', GAME = 'bk-canli', VERSION = 1, STEP = 6;
  // Çıktılar aday eşlemedir (G6-BES-14..17 = BES.6.5.1–6.5.4), beden eğitimi öğretmeni onaylamadı.
  const level = (no, id, phase, outcomeIds, errors, buttons) => ({ no, id: `${G}-C${String(no).padStart(2, '0')}`, key: `${G}-C${String(no).padStart(2, '0')}`, drill: id, phase, outcomeIds, errors, buttons });
  const ATIS = ['E_ATIS_ERKEN', 'E_ATIS_GEC'];
  const PASLAR = ['E_PAS_ARADA', 'E_PAS_GOGUS', 'E_PAS_SEKTIR'];
  const LEVELS = [
    level(1, 'pas', 'guided', ['G6-BES-16', 'G6-BES-17'], PASLAR, ['sektir', 'gogus']),
    level(2, 'sur', 'guided', ['G6-BES-16'], ['E_SUR_YAKIN', 'E_SUR_CAPRAZ', 'E_CIFT_SURME', 'E_SUR_ERKEN_TUT', 'E_SUR_CIZGI'], ['degistir', 'tut']),
    level(3, 'pivot', 'guided', ['G6-BES-16'], ['E_PIVOT_YAN', 'E_PIVOT_ALCAK', 'E_PIVOT_BLOK', 'E_PIVOT_FOOT'], ['bas', 'gogus']),
    level(4, 'turnike', 'guided', ['G6-BES-16'], [...ATIS, 'E_TURNIKE_ALTI'], ['turnike']),
    level(5, 'sut', 'partial', ['G6-BES-16'], [...ATIS, 'E_SUT_CIZGI'], ['sut']),
    level(6, 'perde', 'partial', ['G6-BES-15', 'G6-BES-16'], ['E_PERDE_HAREKET', 'E_PERDE_TERS', 'E_PERDE_UZAK', 'E_PERDE_YOK'], ['perde']),
    level(7, 'iki', 'independent', ['G6-BES-17'], ['E_IKI_ERKEN_PAS', 'E_IKI_TUTULAN', 'E_IKI_ZORLA', 'E_IKI_USTUNE', 'E_IKI_BLOK', ...PASLAR, ...ATIS, 'E_TURNIKE_ALTI'], ['sektir', 'gogus', 'turnike']),
    level(8, 'verkac', 'independent', ['G6-BES-15', 'G6-BES-17'], ['E_VK_ONDE', 'E_VK_ERKEN', 'E_VK_DUR', 'E_VK_BLOK', ...PASLAR, ...ATIS, 'E_TURNIKE_ALTI'], ['sektir', 'gogus', 'iste', 'turnike']),
  ];
  const ERROR_TO_LEVEL = {};
  for (const l of LEVELS) for (const c of l.errors) ERROR_TO_LEVEL[c] ??= l.key;

  const emit = (st, type, payload) => { st.events.push({ type, payload }); if (st.events.length > 40) st.events.shift(); };
  const current = (st) => LEVELS[st.li];
  function init(seed) {
    return { game: GAME, v: VERSION, screen: 'menu', li: 0, open: LEVELS.map((_, i) => i === 0), bitti: LEVELS.map(() => false), w: null, mute: false, fails: 0, stats: { tasks: 0, ok: 0, alone: 0 }, eski: null, seedNo: seed >>> 0 || 1, plays: 0, events: [], finished: false };
  }
  /** Kaçıncı yardım: ilk iki doğruya kadar ve art arda iki yanlıştan sonra "nasıl" satırı açık kalır. */
  const help = (st) => (st.w && (st.w.wins < 2 || st.fails >= 2) ? 1 : 0);
  function openLevel(st, li) { st.li = li; st.screen = 'intro'; st.w = null; }
  function startLevel(st) {
    const l = current(st);
    st.plays += 1; st.screen = 'play'; st.fails = 0; st.stats = { tasks: 0, ok: 0, alone: 0 };
    st.w = S().make(l.drill, st.seedNo + st.plays * 7 + st.li);
    emit(st, 'level_started', { levelId: l.key, phase: l.phase });
  }
  /** Sahadaki sonucu bir kez işler. */
  function settle(st) {
    const w = st.w, l = current(st);
    for (const e of w.fx) {
      if (e.seen || (e.k !== 'iyi' && e.k !== 'kayip')) continue;
      e.seen = true;
      const ok = e.k === 'iyi', hint = help(st);
      emit(st, 'attempt', { levelId: l.key, taskId: `${l.key}-T${w.tries}`, stepId: l.drill, correct: ok, errorCode: ok ? null : e.code, hintLevel: hint, response: ok ? 'dogru-oyun' : e.code });
      st.stats.tasks += 1;
      if (ok) { st.stats.ok += 1; if (!hint) st.stats.alone += 1; if (w.wins === 1) emit(st, 'tutorial_completed', { levelId: l.key }); st.fails = 0; }
      else st.fails += 1;
    }
  }
  /** Son sahne de görüldükten sonra bölüm biter. */
  function close(st) {
    const l = current(st);
    st.bitti[st.li] = true;
    if (st.li + 1 < LEVELS.length) st.open[st.li + 1] = true;
    emit(st, 'level_completed', { levelId: l.key, phase: l.phase, tasksTotal: st.stats.tasks, tasksCorrect: st.stats.ok, tasksIndependentCorrect: st.stats.alone });
    st.screen = 'done'; st.w = null;
    st.finished = st.bitti.every(Boolean);
  }
  function tik(st, input) {
    if (st.screen !== 'play') return;
    const w = st.w;
    S().tick(w, input);
    settle(st);
    if (w.done && w.pt >= 1.4) close(st);
  }

  const MOVES = { 'git-sol': { x: -1 }, 'git-sag': { x: 1 }, 'git-yukari': { z: -1 }, 'git-asagi': { z: 1 } };
  const DIRS = [...Object.keys(MOVES), 'bekle'];
  function ids(st) {
    if (st.screen === 'menu') return [...LEVELS.map((_, i) => (st.open[i] ? `level-${i + 1}` : null)).filter(Boolean), 'bekle'];
    if (st.screen === 'intro') return ['hazir', 'geri', 'bekle'];
    if (st.screen === 'done') return [...(st.li + 1 < LEVELS.length ? ['sonraki'] : []), 'tekrar', 'geri', 'bekle'];
    return [...DIRS, ...current(st).buttons, ...(st.w.phase === 'turnike' ? ['birak'] : []), 'geri'];
  }
  const actions = (st) => ids(st).map((id) => (id === 'bekle' ? { id, idle: true } : { id }));
  function apply(st, action) {
    const id = action.id;
    if (id.startsWith('level-')) { const li = Number(id.slice(6)) - 1; if (st.open[li]) openLevel(st, li); return; }
    if (id === 'hazir') return startLevel(st);
    if (id === 'geri') { st.screen = 'menu'; st.w = null; return; }
    if (id === 'sonraki') return openLevel(st, st.li + 1);
    if (id === 'tekrar') return openLevel(st, st.li);
    if (st.screen !== 'play') return;
    const w = st.w;
    // atış hazırlığında düğme basılı sayılır; 'birak' elini kaldırmaktır
    const hold = w.phase === 'turnike' && id !== 'birak' ? { [w.shot.kind]: true } : {};
    const press = MOVES[id] || (id === 'bekle' || id === 'birak' ? {} : { [id]: true });
    for (let i = 0; i < STEP && st.screen === 'play'; i++) tik(st, { ...hold, ...press });
    if (st.screen === 'play' && !MOVES[id] && id !== 'bekle' && w.phase !== 'turnike') tik(st, {}); // düğme yeniden basılabilsin
  }

  /** Doğru oyuncunun sıradaki eylemi: yalnız ekranda görüneni kullanır. */
  function bot(st) {
    if (st.screen === 'menu') { const i = st.bitti.indexOf(false); return `level-${(i < 0 ? 0 : i) + 1}`; }
    if (st.screen === 'intro') return 'hazir';
    if (st.screen === 'done') return st.li + 1 < LEVELS.length ? 'sonraki' : 'geri';
    const input = S().bot(st.w);
    if (st.w.phase === 'turnike') return input.turnike || input.sut ? 'bekle' : 'birak';
    const button = current(st).buttons.find((b) => input[b]);
    if (button) return button;
    const x = input.x || 0, z = input.z || 0;
    if (Math.abs(x) < 0.15 && Math.abs(z) < 0.15) return 'bekle';
    // iki yön birden gerekiyorsa sırayla
    const useX = Math.abs(x) >= 0.15 && (Math.abs(z) < 0.15 || Math.floor(st.w.t * 10) % 2 === 0);
    return useX ? (x > 0 ? 'git-sag' : 'git-sol') : z > 0 ? 'git-asagi' : 'git-yukari';
  }

  /**
   * Dışarıdan gelen kayıt. Bu sürümün kaydı: ilerleme taşınır, menüden sürer. Yayındaki eski sürümün kaydı (ver 2–7 ya da
   * version 1): açılır, ses seçimi ve eski bölüm listesi saklanır; eski sorular başka oyun olduğundan bölüm bitmiş sayılmaz.
   */
  function restored(s) {
    if (!s || typeof s !== 'object') return null;
    const out = init(Number.isInteger(s.seedNo) ? s.seedNo : Number.isInteger(s.seed) ? s.seed : 1);
    if (s.game === GAME) {
      if (!Array.isArray(s.bitti)) return null;
      LEVELS.forEach((_, i) => { out.bitti[i] = s.bitti[i] === true; out.open[i] = i === 0 || s.open?.[i] === true || s.bitti[i - 1] === true; });
      out.li = Number.isInteger(s.li) && LEVELS[s.li] ? s.li : 0;
      out.mute = s.mute === true; out.plays = Number.isInteger(s.plays) ? s.plays : 0; out.eski = s.eski ?? null;
      out.finished = out.bitti.every(Boolean);
      return out;
    }
    const oldBoard = s.game && Number.isInteger(s.ver) && s.ver >= 2 && s.ver <= 7;
    const oldFirst = s.version === 1 && s.gameId === G && typeof s.levelId === 'string';
    if (!oldBoard && !oldFirst) return null;
    const levels = oldBoard ? Object.keys(s.completed || {}) : [...new Set([...(s.completedLevelIds || []), s.levelId])];
    out.eski = { surum: oldBoard ? s.ver : 1, bolumler: levels.filter((x) => typeof x === 'string' && x.startsWith(`${G}-L`)) };
    out.mute = s.mute === true;
    return out;
  }

  const RULES = {
    id: G, LEVELS, ERROR_TO_LEVEL, STEP,
    init, actions, apply, tik, bot, restored, help,
    status: (st) => (st.finished ? 'won' : 'playing'),
    progress: (st) => (st.bitti.filter(Boolean).length + (st.screen === 'play' && !st.bitti[st.li] ? Math.min(0.9, st.w.streak / S().target(st.w)) : 0)) / LEVELS.length,
    phase: (st) => current(st).key,
    level: current,
    step: (st) => ({ kind: st.screen === 'play' ? 'move' : 'menu' }),
    jumpTo: (st, li) => { openLevel(st, li); startLevel(st); return true; },
    goodActions: (st) => new Set([bot(st)]),
    tags: () => [],
    /** Verilen tohumla sekiz bölümü baştan sona bitiren doğru eylem dizisi. */
    structureWitness() {
      const seed = 1, H = window.GAKernel(RULES);
      H.api.reset(seed);
      const route = [];
      for (let i = 0; i < 60000 && H.api.status() === 'playing'; i++) { const a = bot(H.S); route.push(a); H.api.step(a); }
      return { version: 1, fill: G, routes: [{ seed, actions: route }] };
    },
  };
  window.GAME_RULES = RULES;
})();
