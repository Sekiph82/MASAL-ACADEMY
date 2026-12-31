// Gölge Atölyesi (G06-08-05) — saf kurallar (DOM yok). Gölge doğruluğu shapes.js'teki ışık geometrisinden hesaplanır.
(() => {
  const G = window.GOLGE_SHAPES;
  const ID = 'G06-08-05-L01';
  const STEP = 4;        // bir çevirme adımı (derece)
  const THRESH = 0.8;    // gölgenin hedefle örtüşmesi bu değere ulaşınca yerine oturur
  const DOTS = [0.45, 0.54, 0.63, 0.72, THRESH];
  const LEVELS = [{ id: ID, phase: 'guided' }];
  const ERROR_TO_LEVEL = {}; // çevirmek keşiftir; parmak kayması hata sayılmaz
  // Temel görevler: örnek → yardımla → tek başına → yeni durum (yukarı-aşağı eksen).
  const BASE = [
    { kind: 'model', shape: 'elma', axis: 'y' },
    { kind: 'guided', shape: 'testi', axis: 'y' },
    { kind: 'solo', shape: 'sise', axis: 'y' },
    { kind: 'new', shape: 'armut', axis: 'x' },
  ];
  // Yardımla çözülen tek başına / yeni durum görevi, yeni bir nesneyle hemen tekrar gelir.
  const POOL = { solo: ['caydanlik', 'vazo', 'mum'], new: ['fincan', 'mum', 'vazo'] };
  const SOLO = new Set(['solo', 'new']);

  const task = (S) => S.queue[S.ti];
  const off = (angle) => ((((angle + 180) % 360) + 360) % 360) - 180; // hedefe uzaklık, −180…180
  const score = (S) => G.score(task(S).shape, task(S).axis, S.angle);
  const dots = (value) => DOTS.filter((d) => value >= d).length;
  const near = (S) => score(S) >= THRESH;
  const maxHint = (S) => (SOLO.has(task(S).kind) ? 1 : 2);
  const startAngle = (t) => (t.chance(0.5) ? 1 : -1) * STEP * t.int(22, 38);

  function open(S) {
    S.angle = task(S).start;
    S.hint = 0;
    S.msg = { key: `say.${task(S).kind}.${task(S).axis}`, tone: 'info' };
  }

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, STEP, THRESH, DOTS,
    init(seed, t) {
      const queue = BASE.map((b) => ({ ...b, start: startAngle(t) }));
      const S = { v: 1, stage: 'intro', queue, ti: 0, angle: 0, hint: 0, records: [], extra: { solo: t.int(0, 2), new: t.int(0, 2) }, starts: Array.from({ length: 12 }, () => startAngle(t)), used: 0, msg: null, events: [] };
      open(S);
      S.events = [{ type: 'level_started', payload: { levelId: ID, phase: 'guided' } }];
      return S;
    },
    actions(S) {
      const acts = [];
      if (S.stage === 'intro') acts.push({ id: 'start', type: 'go' });
      if (S.stage === 'play') {
        acts.push({ id: 'turn-l', type: 'turn' }, { id: 'turn-r', type: 'turn' }, { id: 'settle', type: 'settle' });
        if (S.hint < maxHint(S)) acts.push({ id: 'hint', type: 'hint' });
      }
      if (S.stage === 'found') acts.push({ id: 'next', type: 'go' });
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (id === 'listen') return;
      if (id === 'start' && S.stage === 'intro') { S.stage = 'play'; return; }
      if (S.stage === 'play') {
        if (id === 'turn-l' || id === 'turn-r') {
          S.angle = off(S.angle + (id === 'turn-r' ? STEP : -STEP));
          if (S.msg.key.startsWith('far.')) S.msg = { key: `say.${task(S).kind}.${task(S).axis}`, tone: 'info' };
          return;
        }
        if (id === 'hint') {
          S.hint += 1;
          S.msg = { key: S.hint === 1 ? `hint.${task(S).axis}.${off(S.angle) > 0 ? 'back' : 'on'}` : 'hint.ghost', tone: 'hint' };
          S.events.push({ type: 'hint_used', payload: { levelId: ID, taskId: `${ID}-T${S.ti + 1}`, hintLevel: S.hint } });
          return;
        }
        if (id === 'settle') {
          const s = score(S);
          if (s < THRESH) { S.msg = { key: `far.${dots(s) >= 3 ? 'close' : 'no'}`, tone: 'info' }; return; }
          const now = task(S);
          S.records.push({ shape: now.shape, kind: now.kind, axis: now.axis, hint: S.hint });
          S.events.push({ type: 'attempt', payload: { levelId: ID, taskId: `${ID}-T${S.ti + 1}`, stepId: `golge-${now.axis}`, correct: true, errorCode: null, hintLevel: S.hint, response: `${now.shape} ${off(S.angle)}°` } });
          S.angle = 0;
          S.stage = 'found';
          S.msg = { key: `found.${now.shape}`, tone: 'ok' };
          return;
        }
      }
      if (id === 'next' && S.stage === 'found') {
        const last = S.records[S.records.length - 1];
        if (SOLO.has(last.kind) && last.hint > 0) {
          const pool = POOL[last.kind];
          const shape = pool[S.extra[last.kind] % pool.length];
          S.extra[last.kind] += 1;
          S.queue.splice(S.ti + 1, 0, { kind: last.kind, shape, axis: last.axis, start: S.starts[S.used++ % S.starts.length] });
        }
        if (S.ti + 1 < S.queue.length) { S.ti += 1; S.stage = 'play'; open(S); return; }
        S.stage = 'done';
        S.msg = { key: 'end.say', tone: 'ok' };
        S.events.push({ type: 'level_completed', payload: { levelId: ID, phase: 'guided', tasksTotal: S.records.length, tasksCorrect: S.records.length, tasksIndependentCorrect: S.records.filter((r) => SOLO.has(r.kind) && r.hint === 0).length } });
        S.events.push({ type: 'tutorial_completed', payload: { levelId: ID } });
      }
    },
    status(S) { return S.stage === 'done' ? 'won' : 'playing'; },
    phase() { return 'unit-1'; },
    progress(S) { return S.stage === 'done' ? 1 : Math.min(0.99, S.records.length / S.queue.length); },
    tags(S, a) {
      if (a.type === 'turn') return [`K1:${this.goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
      if (a.type === 'settle') return [`K1:${near(S) ? 'follow' : 'violate'}`];
      return [];
    },
    goodActions(S) {
      if (S.stage === 'intro') return new Set(['start']);
      if (S.stage === 'found') return new Set(['next']);
      if (S.stage !== 'play') return new Set();
      // Tanık tam hedefe kadar çevirir, sonra bakar.
      if (off(S.angle) === 0) return new Set(['settle']);
      return new Set([off(S.angle) > 0 ? 'turn-l' : 'turn-r']);
    },
    solve(S0, limit = 3000) {
      const S = JSON.parse(JSON.stringify(S0));
      const out = [];
      while (S.stage !== 'done' && out.length < limit) {
        const good = this.goodActions(S);
        const a = this.actions(S).find((x) => good.has(x.id));
        if (!a) break;
        this.apply(S, a); out.push(a.id);
      }
      return out;
    },
    task, off, score, dots, near, maxHint,
    restorable: (s) => !!s && s.v === 1 && Array.isArray(s.queue) && !!s.queue[s.ti] && Array.isArray(s.records) && ['intro', 'play', 'found', 'done'].includes(s.stage) && s.queue.every((q) => G.SILHOUETTES[q.shape]),
    /** Eski kayıt biçimi yok: tanınmayan kayıt yok sayılır, oyun baştan açılır. */
    migrate(s) { return RULES.restorable(s) ? { ...s, events: [] } : null; },
    cleanNickname: (v) => (typeof v === 'string' ? v.replace(/[<>{}]/g, '').trim().slice(0, 24) : ''),
  };
  window.GAME_RULES = RULES;
})();
