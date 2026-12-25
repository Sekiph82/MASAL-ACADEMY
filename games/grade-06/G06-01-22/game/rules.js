// Takım Menajeri (G06-01-22) — saf kurallar, DOM yok.
// Atış benzetimi Mint Hoops'tan uyarlandı (mintdotgg/mint-playground @6d6f979, experiences/mint-hoops/src/game/
// Physics.js ve Scoring.js; MIT). Lisans metni: game/LICENSE-mint-playground.txt
(() => {
  'use strict';
  const G = 'G06-01-22';
  const LV = (n) => `${G}-L0${n}`;

  // ------------------------------------------------------------------ atış benzetimi (Mint Hoops'tan uyarlama)
  const COURT = { floorY: 646, hoop: { rimY: 294, rimLeft: 979, rimRight: 1109, rimRadius: 9, backboard: { x: 1109, y: 142, width: 18, height: 212 } } };
  const BALL = { radius: 24, gravity: 1020, floorRestitution: 0.46, rimRestitution: 0.6, boardRestitution: 0.8, horizontalDamping: 0.985, airDamping: 0.09, step: 1 / 120, maxSeconds: 4 };
  // Her oyuncunun kendine özgü atış düzeni: çıkış noktası, açı, dağılım (spread) ve güç ölçeği (v0).
  const PLAYERS = {
    diken: { name: 'Diken', x: 235, y: 450, angle: 52, v0: 0, spread: 0.010 },
    sirik: { name: 'Sırık', x: 250, y: 400, angle: 48, v0: 0, spread: 0.007 },
    komur: { name: 'Kömür', x: 225, y: 430, angle: 60, v0: 0, spread: 0.013 },
    zipir: { name: 'Zıpır', x: 240, y: 478, angle: 46, v0: 0, spread: 0.016 },
  };
  const IDS = Object.keys(PLAYERS);
  const PULLS = 9, PULL_STEP = 0.032;

  function collideCircle(b, c, e) {
    const dx = b.x - c.x, dy = b.y - c.y, min = BALL.radius + c.r, d2 = dx * dx + dy * dy;
    if (d2 >= min * min) return false;
    const d = Math.sqrt(d2) || 0.0001, nx = dx / d, ny = dy / d;
    b.x += nx * (min - d); b.y += ny * (min - d);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; }
    return Math.abs(vn) > 28;
  }
  function collideRect(b, r, e) {
    const cx = Math.max(r.x, Math.min(b.x, r.x + r.width)), cy = Math.max(r.y, Math.min(b.y, r.y + r.height));
    const dx = b.x - cx, dy = b.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= BALL.radius * BALL.radius) return false;
    let d = Math.sqrt(d2), nx, ny;
    if (d < 0.0001) { nx = -1; ny = 0; d = 0; } else { nx = dx / d; ny = dy / d; }
    b.x += nx * (BALL.radius - d); b.y += ny * (BALL.radius - d);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; }
    return Math.abs(vn) > 28;
  }
  /** Sepet: top çember düzlemini yukarıdan aşağı, iki çember ucunun arasından geçer (Scoring.js uyarlaması). */
  function crossed(b, px, py) {
    const h = COURT.hoop;
    if (py > h.rimY || b.y <= h.rimY || b.vy <= 0 || b.y - py <= 0) return false;
    const x = px + (b.x - px) * ((h.rimY - py) / (b.y - py));
    const clear = BALL.radius + h.rimRadius - 4;
    return x > h.rimLeft + clear && x < h.rimRight - clear;
  }
  /** Belirlenimci benzetim. Döner: { made, path: [[x,y]…] (1/60 sn), events: [[örnek, tür]] } */
  function fly(x, y, angleDeg, speed) {
    const a = angleDeg * Math.PI / 180, h = COURT.hoop;
    const b = { x, y, vx: Math.cos(a) * speed, vy: -Math.sin(a) * speed };
    const path = [[Math.round(x), Math.round(y)]], events = [];
    let made = false, floor = 0;
    const damp = Math.exp(-BALL.airDamping * BALL.step);
    for (let i = 1; i <= BALL.maxSeconds / BALL.step; i++) {
      const px = b.x, py = b.y;
      b.vx *= damp; b.vy = b.vy * damp + BALL.gravity * BALL.step;
      b.x += b.vx * BALL.step; b.y += b.vy * BALL.step;
      const rim = collideCircle(b, { x: h.rimLeft, y: h.rimY, r: h.rimRadius }, BALL.rimRestitution) | collideCircle(b, { x: h.rimRight, y: h.rimY, r: h.rimRadius }, BALL.rimRestitution);
      const board = collideRect(b, h.backboard, BALL.boardRestitution);
      if (rim) events.push([path.length, 'rim']); else if (board) events.push([path.length, 'board']);
      if (!made && crossed(b, px, py)) { made = true; events.push([path.length, 'net']); b.vx *= 0.25; b.vy *= 0.5; }
      if (b.y + BALL.radius >= COURT.floorY && b.vy > 0) {
        b.y = COURT.floorY - BALL.radius; b.vy *= -BALL.floorRestitution; b.vx *= BALL.horizontalDamping;
        events.push([path.length, 'floor']); floor += 1;
      }
      if (i % 2 === 0) path.push([Math.round(b.x), Math.round(b.y)]);
      if (floor >= 2 || b.x > 1340 || b.x < -60) break;
    }
    return { made, path, events };
  }
  // Her oyuncu için temiz giren hız, açılışta bir kez aranır (en geniş giriş aralığının ortası).
  for (const id of IDS) {
    const p = PLAYERS[id];
    let best = [0, 0], start = null;
    for (let v = 700; v <= 1500; v += 2) {
      const r = fly(p.x, p.y, p.angle, v);
      const clean = r.made && !r.events.some((e) => e[1] !== 'net' && e[1] !== 'floor' && e[0] < r.events.find((q) => q[1] === 'net')[0]);
      if (clean && start === null) start = v;
      if (!clean && start !== null) { if (v - start > best[1] - best[0]) best = [start, v]; start = null; }
    }
    p.v0 = (best[0] + best[1]) / 2;
    p.mid = { diken: 6, sirik: 4, komur: 5, zipir: 7 }[id];
  }
  const speedOf = (id, pull, wobble = 0) => PLAYERS[id].v0 * (1 + (pull - PLAYERS[id].mid) * PULL_STEP + wobble);
  const simulate = (id, pull, wobble = 0) => { const p = PLAYERS[id]; return fly(p.x, p.y, p.angle, speedOf(id, pull, wobble)); };

  // ------------------------------------------------------------------ yardımcılar
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (list) => list.reduce((a, b) => a * b / gcd(a, b), 1);
  const fmt = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  function rnd(S) {
    S.rs = (S.rs + 0x6d2b79f5) >>> 0;
    let t = S.rs;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const int = (S, a, b) => a + Math.floor(rnd(S) * (b - a + 1));
  const pickOne = (S, a) => a[Math.floor(rnd(S) * a.length)];
  function shuffle(S, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /** h isabet, n atışlık kayıt şeridi (1 = isabet). */
  const strip = (S, h, n) => shuffle(S, Array.from({ length: n }, (_, i) => (i < h ? 1 : 0)));

  // ------------------------------------------------------------------ seviyeler ve görevler
  const LEVELS = [
    { n: 1, phase: 'model', count: 3 },
    { n: 2, phase: 'guided', count: 3 },
    { n: 3, phase: 'guided', count: 3 },
    { n: 4, phase: 'independent', count: 2 },
  ].map((l) => ({ ...l, id: LV(l.n) }));

  const ERROR_TO_LEVEL = {
    E_RECORD: LV(1), E_COUNT: LV(1), E_LESS: LV(1), E_TIE: LV(1),
    E_UNEQUAL: LV(2), E_RAW_HITS: LV(2), E_SCALE_PICK: LV(2), E_BASE: LV(2), E_CONVERT_ADD: LV(2), E_CONVERT: LV(2),
    E_TALLY: LV(3), E_UNLEVEL: LV(3), E_MEAN_TOTAL: LV(3), E_MEAN_MAX: LV(3), E_MEAN_COUNT: LV(3), E_MEAN: LV(3), E_MEAN_PICK: LV(3),
    E_ATTEMPTS: LV(4), E_LAST_SHOT: LV(4), E_ONE_SHOT: LV(4), E_SURE: LV(4), E_AUDIT: LV(4),
  };

  // Görev üreticileri: görev, veri ve adımlar. Her yeniden kuruluşta yeni sayılar gelir (deneme yanılma işlemez).
  const TASKS = {
    // L01: at, sonucu gördüğün gibi yaz, say.
    record(S) {
      return { kind: 'record', rows: [{ p: 'diken', shots: [] }], steps: [{ k: 'shoot', p: 'diken', n: 4, record: 'each' }, { k: 'count', p: 'diken' }] };
    },
    duel(S, prev) {
      const first = prev ? prev.slice() : strip(S, int(S, 1, 3), 4);
      return { kind: 'duel', rows: [{ p: 'diken', shots: first }, { p: 'sirik', shots: [] }], steps: [{ k: 'shoot', p: 'sirik', n: 4, record: 'each' }, { k: 'compare', p: ['diken', 'sirik'] }] };
    },
    read(S) {
      // Eşit atış (8); isabet farklı ya da üçte bir olasılıkla eşit.
      const a = int(S, 3, 6), tie = rnd(S) < 0.34;
      const b = tie ? a : pickOne(S, [a - 2, a - 1, a + 1, a + 2].filter((x) => x >= 1 && x <= 7));
      const [p, q] = shuffle(S, ['komur', 'zipir']);
      return { kind: 'read', rows: [{ p, shots: strip(S, a, 8) }, { p: q, shots: strip(S, b, 8) }], steps: [{ k: 'compare', p: [p, q] }] };
    },
    // L02: atış sayıları farklı. Sayfayı çoğaltarak ortak atış sayısına getir.
    pagesTrap(S) {
      // Daha az isabetli olan aslında daha yüksek oranlı.
      const set = pickOne(S, [{ a: [10, 7], b: [8, 6] }, { a: [10, 6], b: [4, 3] }, { a: [12, 7], b: [8, 5] }, { a: [15, 8], b: [10, 6] }, { a: [6, 4], b: [4, 3] }]);
      const liveP = 'diken';
      return { kind: 'pagesTrap', rows: [{ p: liveP, shots: [], total: set.a }, { p: 'sirik', shots: strip(S, set.b[1], set.b[0]), total: set.b }],
        steps: [{ k: 'shoot', p: liveP, n: 2, record: 'each', fill: true }, { k: 'pages', p: [liveP, 'sirik'] }, { k: 'compare', p: [liveP, 'sirik'], scaled: true }] };
    },
    pagesFair(S) {
      // Çok isabetli olan gerçekten daha iyi: "az isabet daha iyidir" diye bir kural yok.
      const set = pickOne(S, [{ a: [10, 8], b: [5, 3] }, { a: [8, 6], b: [4, 2] }, { a: [12, 9], b: [6, 4] }, { a: [10, 7], b: [4, 2] }, { a: [9, 6], b: [6, 3] }]);
      const [p, q] = shuffle(S, ['komur', 'zipir']);
      return { kind: 'pagesFair', rows: [{ p, shots: strip(S, set.a[1], set.a[0]) }, { p: q, shots: strip(S, set.b[1], set.b[0]) }],
        steps: [{ k: 'pages', p: [p, q] }, { k: 'compare', p: [p, q], scaled: true }] };
    },
    pagesTie(S) {
      const set = pickOne(S, [{ a: [5, 3], b: [10, 6] }, { a: [4, 3], b: [8, 6] }, { a: [6, 4], b: [9, 6] }, { a: [10, 4], b: [5, 2] }]);
      const [p, q] = shuffle(S, ['diken', 'zipir']);
      return { kind: 'pagesTie', rows: [{ p, shots: strip(S, set.a[1], set.a[0]) }, { p: q, shots: strip(S, set.b[1], set.b[0]) }],
        steps: [{ k: 'pages', p: [p, q] }, { k: 'compare', p: [p, q], scaled: true }] };
    },
    // L03: 5 atışlık seriler; eşit paylaşım = aritmetik ortalama.
    meanLive(S) {
      return { kind: 'meanLive', rows: [{ p: 'komur', series: [] }], steps: [{ k: 'shoot', p: 'komur', n: 5, record: 'count' }, { k: 'level', p: 'komur' }, { k: 'mean', p: 'komur' }] };
    },
    meanHalf(S) {
      const list = shuffle(S, pickOne(S, [[1, 4, 2, 3], [5, 2, 4, 3], [5, 1, 3, 1], [4, 1, 5, 4], [2, 0, 5, 3]]));
      return { kind: 'meanHalf', rows: [{ p: 'zipir', series: list }], steps: [{ k: 'level', p: 'zipir' }, { k: 'mean', p: 'zipir' }] };
    },
    meanDuel(S) {
      // Çok seri atanın toplamı büyük, seri başına ortalaması küçük.
      const set = pickOne(S, [{ a: [4, 3, 5], b: [3, 2, 4, 3, 3] }, { a: [5, 3, 4], b: [2, 4, 3, 4, 2] }, { a: [4, 4], b: [3, 2, 4, 3] }, { a: [5, 4, 3], b: [3, 3, 4, 2, 3, 3] }]);
      return { kind: 'meanDuel', rows: [{ p: 'sirik', series: shuffle(S, set.a) }, { p: 'diken', series: shuffle(S, set.b) }],
        steps: [{ k: 'table', mode: 'mean', fields: ['sirik', 'diken'] }, { k: 'compare', p: ['sirik', 'diken'], mean: true }] };
    },
    // L04: bağımsız karar. Dört oyuncu, farklı atış sayıları.
    lastBuild(S) { return lastTask(S, false); },
    lastAudit(S) { return lastTask(S, true); },
  };
  function lastTask(S, audit) {
    // [atış, isabet] takımları. En çok isabetli olan hiçbir zaman en yüksek oranlı değildir.
    const sets = audit
      ? [[[8, 6], [10, 7], [5, 3], [20, 13]], [[8, 5], [10, 8], [5, 3], [20, 14]], [[8, 7], [10, 8], [5, 4], [20, 15]], [[8, 6], [10, 6], [5, 4], [20, 14]]]
      : [[[5, 4], [10, 7], [20, 13], [4, 2]], [[5, 3], [10, 7], [20, 12], [4, 3]], [[5, 4], [10, 9], [20, 15], [4, 3]], [[5, 3], [10, 8], [20, 14], [4, 2]]];
    const set = pickOne(S, sets), who = shuffle(S, IDS);
    const rows = set.map(([n, h], i) => ({ p: who[i], shots: strip(S, h, n) }));
    rows.sort((a, b) => IDS.indexOf(a.p) - IDS.indexOf(b.p));
    const best = rows.reduce((m, r) => (rate(r) > rate(m) ? r : m));
    const steps = [];
    const t = { kind: audit ? 'lastAudit' : 'lastBuild', rows };
    if (audit) {
      const base = lcm(rows.map((r) => r.shots.length));
      const bad = pickOne(S, rows.filter((r) => r.shots.length < base));
      const filled = {};
      for (const r of rows) filled[r.p] = hits(r) * base / r.shots.length;
      // Tipik iki hata: farkı eklemek (büyük çıkar) ya da bir kat eksik çarpmak (küçük çıkar). Böylece yanlış satır hep en büyük değildir.
      filled[bad.p] = rnd(S) < 0.5 ? hits(bad) + (base - bad.shots.length) : hits(bad) * (base / bad.shots.length - 1);
      Object.assign(t, { base, filled, bad: bad.p });
      steps.push({ k: 'audit' }, { k: 'table', mode: 'fix', fields: [bad.p] });
    } else steps.push({ k: 'table', mode: 'base', fields: ['base', ...rows.map((r) => r.p)] });
    steps.push({ k: 'line', best: best.p }, { k: 'proof' }, { k: 'last' }, { k: 'say' });
    t.steps = steps; t.best = best.p;
    t.proofs = shuffle(S, ['rate', 'hits', 'shots', 'last']);
    t.says = shuffle(S, ['ok', 'one', 'sure']);
    return t;
  }
  const PLAN = { [LV(1)]: ['record', 'duel', 'read'], [LV(2)]: ['pagesTrap', 'pagesFair', 'pagesTie'], [LV(3)]: ['meanLive', 'meanHalf', 'meanDuel'], [LV(4)]: ['lastBuild', 'lastAudit'] };

  // ------------------------------------------------------------------ durum yardımcıları
  const hits = (r) => sum(r.shots);
  const rate = (r) => sum(r.shots) / r.shots.length;
  const level = (S) => LEVELS[S.li];
  const step = (S) => S.task.steps[S.si];
  const row = (S, p) => S.task.rows.find((r) => r.p === p);
  const INDEPENDENT = new Set(['independent', 'transfer', 'exam', 'assessment']);
  const independent = (S) => INDEPENDENT.has(level(S).phase);
  const maxHint = (S) => (independent(S) ? 1 : 3);
  const meanOf = (r) => sum(r.series) / r.series.length;
  const taskId = (S) => `${level(S).id}-T${S.ti + 1}-v${S.variant}`;
  function emit(S, type, payload) { S.events.push({ type, payload }); }

  function say(S, key, tone = 'info', vars) { S.feedback = { key, tone, vars: vars || {} }; }

  function buildTask(S) {
    const name = PLAN[level(S).id][S.ti];
    const prev = name === 'duel' ? S.carry : null;
    S.variant += 1;
    S.task = TASKS[name](S, prev);
    S.taskHint = 0; S.taskWrong = false;
    startTask(S);
  }
  function startTask(S) { S.si = 0; resetStep(S); }
  function resetStep(S) {
    const st = step(S);
    S.sub = null; S.values = {}; S.fieldOk = {}; S.focus = null; S.held = null; S.unit = 2;
    if (st.k === 'shoot') { S.sub = 'aim'; S.shotsDone = 0; S.seriesNow = []; }
    if (st.k === 'last') S.sub = 'aim';
    if (st.k === 'table') S.focus = st.fields[0];
    if (st.k === 'pages') S.copies = Object.fromEntries(st.p.map((p) => [p, 1]));
    if (st.k === 'level') S.cols = row(S, st.p).series.map((x) => x * 2); // yarım top birimi
    if (st.k === 'audit') S.picked = null;
  }
  function startLevel(S, li) {
    S.li = li; S.ti = 0; S.run = { total: 0, correct: 0, independent: 0 }; S.carry = null;
    buildTask(S);
    say(S, `intro.${level(S).id.slice(-3)}`);
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase });
  }
  function attempt(S, stepId, correct, code, response) {
    if (!correct) { S.errors[code] = (S.errors[code] || 0) + 1; S.taskWrong = true; }
    emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId, correct, errorCode: correct ? null : code, hintLevel: Math.min(3, S.taskHint), response: String(response).slice(0, 40) });
  }
  /** Seçmeli adımda yanlış: aynı seçenekler elenemesin diye görev yeni sayılarla baştan kurulur (atış adımı olan görev hariç). */
  function retryFresh(S, key, vars) {
    const keep = { hint: S.taskHint };
    if (!S.task.steps.some((s) => s.k === 'shoot' || s.k === 'last')) {
      const name = PLAN[level(S).id][S.ti];
      S.variant += 1; S.task = TASKS[name](S, null); startTask(S);
      S.fresh = (S.fresh || 0) + 1;
      say(S, key, 'warn', { ...vars, again: 1 });
    } else say(S, key, 'warn', vars);
    S.taskHint = keep.hint; S.taskWrong = true;
  }
  function finishTask(S) {
    const run = S.run;
    run.total += 1;
    if (!S.taskWrong) { run.correct += 1; if (S.taskHint === 0) run.independent += 1; }
    S.served += 1;
    emit(S, 'served', null);
    if (S.task.kind === 'record') S.carry = row(S, 'diken').shots.slice();
    const lv = level(S);
    if (S.ti + 1 < lv.count) { S.ti += 1; buildTask(S); return; }
    S.completed[lv.id] = true;
    S.mastery[lv.id] = S.mastery[lv.id] || run.independent === run.total;
    emit(S, 'level_completed', { levelId: lv.id, phase: lv.phase, tasksTotal: run.total, tasksCorrect: run.correct, tasksIndependentCorrect: run.independent });
    if (lv.phase === 'model' || lv.phase === 'guided') emit(S, 'tutorial_completed', { levelId: lv.id });
    if (S.li + 1 < LEVELS.length) { S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); }
    else { S.done = true; say(S, S.mastery[lv.id] ? 'ending.mastered' : 'ending.done', 'ok'); }
  }
  function next(S, key, vars) {
    if (key) say(S, key, 'ok', vars);
    if (S.si + 1 < S.task.steps.length) { S.si += 1; resetStep(S); return; }
    finishTask(S);
    if (key && !S.done && S.ti > 0) S.feedback = { key, tone: 'ok', vars: vars || {} };
  }

  // ------------------------------------------------------------------ doğru cevaplar
  const pageTotals = (S) => step(S).p.map((p) => row(S, p).shots.length * S.copies[p]);
  function compareInfo(S) {
    const st = step(S), [p, q] = st.p, a = row(S, p), b = row(S, q);
    const va = st.mean ? meanOf(a) : rate(a), vb = st.mean ? meanOf(b) : rate(b);
    const best = Math.abs(va - vb) < 1e-9 ? 'tie' : va > vb ? p : q;
    return { p, q, a, b, va, vb, best };
  }
  /** Ortak atış sayısı: öğrencinin eşitlediği sayı (sayfa adımından), yoksa en küçük ortak kat. */
  const commonShots = (S) => S.common || lcm(step(S).p.map((p) => row(S, p).shots.length));
  function fieldExpect(S, f) {
    const st = step(S);
    if (st.mode === 'mean') return meanOf(row(S, f));
    const base = st.mode === 'fix' ? S.task.base : Number(S.values.base);
    return hits(row(S, f)) * base / row(S, f).shots.length;
  }
  const parse = (v) => (/^\d+(,\d+)?$/.test(v || '') ? Number(v.replace(',', '.')) : NaN);
  const baseOk = (S, v) => { const n = parse(v); return Number.isInteger(n) && n > 0 && n <= 200 && S.task.rows.every((r) => n % r.shots.length === 0); };
  function goodValue(S, f) {
    if (f === 'base') return baseOk(S, S.values.base) ? S.values.base : String(lcm(S.task.rows.map((r) => r.shots.length)));
    return fmt(fieldExpect(S, f));
  }
  const fieldRight = (S, f) => (f === 'base' ? baseOk(S, S.values.base) : parse(S.values[f]) === Math.round(fieldExpect(S, f) * 100) / 100);
  const levelled = (S) => S.cols.every((c) => c === S.cols[0]);

  function goodActions(S) {
    const good = new Set();
    if (S.done) return good;
    const st = step(S);
    if (st.k === 'shoot') {
      if (S.sub === 'aim') good.add(`pull-${PLAYERS[st.p].mid}`);
      else if (S.sub === 'mark') good.add(S.lastShot.made ? 'mark-hit' : 'mark-miss');
      else good.add(`count-${sum(S.seriesNow)}`);
    } else if (st.k === 'count') good.add(`count-${hits(row(S, st.p))}`);
    else if (st.k === 'compare') good.add(`pick-${compareInfo(S).best}`);
    else if (st.k === 'pages') {
      const target = lcm(st.p.map((p) => row(S, p).shots.length)), totals = pageTotals(S);
      if (totals[0] === totals[1]) good.add('check');
      else {
        const over = st.p.find((p, i) => totals[i] > target);
        good.add(over ? `unpage-${over}` : `page-${st.p[totals[0] < totals[1] ? 0 : 1]}`);
      }
    } else if (st.k === 'level') {
      if (S.held !== null) good.add(`put-${S.cols.indexOf(Math.min(...S.cols))}`);
      else if (levelled(S)) good.add('check');
      else if (S.unit === 2 && sum(S.cols) % (S.cols.length * 2)) good.add('unit');
      else good.add(`take-${S.cols.indexOf(Math.max(...S.cols))}`);
    } else if (st.k === 'mean' || st.k === 'table') {
      const list = st.k === 'mean' ? ['mean'] : st.fields.filter((f) => !S.fieldOk[f]);
      const want = (f) => (f === 'mean' ? fmt(meanOf(row(S, st.p))) : goodValue(S, f));
      const cur = S.focus || (st.k === 'mean' ? 'mean' : null);
      const ready = (f) => (f === 'base' ? baseOk(S, S.values.base) : (S.values[f] || '') === want(f));
      const needBase = list.includes('base') && !ready('base'); // ortak sayı yazılmadan dönüşüm hesaplanamaz
      if (cur && list.includes(cur) && !ready(cur) && (!needBase || cur === 'base')) {
        const v = S.values[cur] || '', w = want(cur);
        good.add(w.startsWith(v) && v !== w ? (w[v.length] === ',' ? 'key-comma' : `key-${w[v.length]}`) : 'key-del');
      } else {
        const todo = list.find((f) => !ready(f));
        good.add(todo ? `focus-${todo}` : 'check');
      }
    } else if (st.k === 'audit') good.add(`row-${S.task.bad}`);
    else if (st.k === 'line') good.add(`line-${S.task.best}`);
    else if (st.k === 'proof') good.add('proof-rate');
    else if (st.k === 'last') good.add(`pull-${PLAYERS[S.chosen].mid}`);
    else if (st.k === 'say') good.add('say-ok');
    return good;
  }

  function actions(S) {
    const out = [];
    const add = (id, extra) => out.push({ id, type: id.split('-')[0], ...extra });
    if (!S.done) {
      const st = step(S);
      const pulls = () => { for (let k = 1; k <= PULLS; k++) add(`pull-${k}`); };
      const keys = () => { for (let k = 0; k <= 9; k++) add(`key-${k}`); add('key-comma'); add('key-del'); add('check'); };
      if (st.k === 'shoot') {
        if (S.sub === 'aim') pulls();
        else if (S.sub === 'mark') { add('mark-hit'); add('mark-miss'); }
        else for (let k = 0; k <= st.n; k++) add(`count-${k}`);
      } else if (st.k === 'count') for (let k = 0; k <= row(S, st.p).shots.length; k++) add(`count-${k}`);
      else if (st.k === 'compare') { for (const p of st.p) add(`pick-${p}`); add('pick-tie'); }
      else if (st.k === 'pages') {
        for (const p of st.p) {
          if (row(S, p).shots.length * (S.copies[p] + 1) <= 60) add(`page-${p}`);
          if (S.copies[p] > 1) add(`unpage-${p}`);
        }
        add('check');
      } else if (st.k === 'level') {
        S.cols.forEach((c, i) => {
          if (S.held === null) { if (c >= S.unit) add(`take-${i}`); }
          else add(`put-${i}`);
        });
        if (S.held === null) { add('unit'); add('check'); }
      } else if (st.k === 'mean') keys();
      else if (st.k === 'table') { for (const f of st.fields) if (f !== S.focus && !S.fieldOk[f]) add(`focus-${f}`); keys(); }
      else if (st.k === 'audit') for (const r of S.task.rows) add(`row-${r.p}`);
      else if (st.k === 'line') for (const r of S.task.rows) add(`line-${r.p}`);
      else if (st.k === 'proof') for (const k of S.task.proofs) add(`proof-${k}`);
      else if (st.k === 'last') pulls();
      else if (st.k === 'say') for (const k of S.task.says) add(`say-${k}`);
      if (S.taskHint < maxHint(S)) add('hint');
    }
    out.push({ id: 'listen', idle: true });
    return out;
  }

  function hintKey(S) {
    const st = step(S), n = Math.max(1, Math.min(S.taskHint, 3));
    const k = st.k === 'shoot' ? (S.sub === 'aim' ? 'aim' : S.sub === 'mark' ? 'mark' : 'count')
      : st.k === 'table' ? `table.${st.mode}` : st.k;
    return `hint.${k}.${n}`;
  }

  function takeShot(S, p, pull) {
    const pl = PLAYERS[p];
    const wobble = (rnd(S) + rnd(S) - 1) * pl.spread * 1.6;
    const made = simulate(p, pull, wobble).made;
    S.shotSeq = (S.shotSeq || 0) + 1;
    S.lastShot = { seq: S.shotSeq, p, pull, wobble, made };
  }
  /** Maç atışı: sonuç oyuncunun kayıttaki oranıyla çekilir; yörünge o sonuca uyan bir atıştır. */
  function matchShot(S, p, pull) {
    const made = rnd(S) < rate(row(S, p));
    const mid = PLAYERS[p].mid;
    const tries = [[pull, 0], [mid, 0], [mid, 0.008], [mid, -0.008], [mid - 1, 0], [mid + 1, 0], [mid - 2, 0], [mid + 2, 0], [1, 0], [9, 0]];
    const hit = tries.find(([k, w]) => simulate(p, k, w).made === made) || [pull, 0];
    S.shotSeq = (S.shotSeq || 0) + 1;
    S.lastShot = { seq: S.shotSeq, p, pull: hit[0], wobble: hit[1], made, match: true };
  }
  /** Sayfa tamamlanınca: atışlar + defterdeki eski atışlar, hedef toplamı tutturacak biçimde. */
  function fillNotebook(S, st) {
    const r = row(S, st.p), live = r.shots.slice(), [n, h] = r.total;
    const liveHits = sum(live);
    const oldN = n - live.length;
    const oldH = Math.max(0, Math.min(oldN, h - liveHits));
    r.shots = [...strip(S, oldH, oldN), ...live];
    r.old = oldN;
  }

  function apply(S, a) {
    S.events = [];
    const id = a.id;
    if (id === 'listen') { say(S, 'fb.listen'); return; }
    if (S.done) return;
    const st = step(S);
    if (id === 'hint') {
      S.taskHint += 1;
      emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: Math.min(3, S.taskHint) });
      say(S, hintKey(S), 'hint');
      return;
    }
    const arg = id.slice(id.indexOf('-') + 1);
    if (st.k === 'shoot') {
      const name = PLAYERS[st.p].name;
      if (id.startsWith('pull-')) { takeShot(S, st.p, Number(arg)); S.sub = 'mark'; if (st.record === 'each') say(S, 'fb.watch', 'info', { name }); else { S.sub = 'aim'; S.seriesNow.push(S.lastShot.made ? 1 : 0); S.shotsDone += 1; say(S, 'fb.seriesShot', 'info', { left: st.n - S.shotsDone }); if (S.shotsDone >= st.n) { S.sub = 'count'; say(S, 'fb.countSeries', 'info', { name }); } } return; }
      if (id.startsWith('mark-')) {
        const want = S.lastShot.made ? 'hit' : 'miss';
        if (arg !== want) { attempt(S, 'record', false, 'E_RECORD', arg); S.replay = (S.replay || 0) + 1; say(S, `why.E_RECORD.${want}`, 'warn'); return; }
        attempt(S, 'record', true, null, arg);
        row(S, st.p).shots.push(S.lastShot.made ? 1 : 0);
        S.shotsDone += 1;
        if (S.shotsDone < st.n) { S.sub = 'aim'; say(S, want === 'hit' ? 'fb.markedHit' : 'fb.markedMiss', 'ok', { left: st.n - S.shotsDone }); return; }
        if (st.fill) fillNotebook(S, st);
        return next(S, 'fb.recorded', { name });
      }
      if (id.startsWith('count-')) {
        const k = Number(arg), real = sum(S.seriesNow);
        attempt(S, 'tally', k === real, 'E_TALLY', k);
        if (k !== real) { say(S, 'why.E_TALLY', 'warn', { real: st.n }); return; }
        row(S, st.p).series.push(k);
        // Defterdeki iki seri, bugünküyle birlikte üçe tam bölünecek biçimde yazılır.
        const pairs = [];
        for (let x = 0; x <= 5; x++) for (let y = 0; y <= 5; y++) if ((x + y + k) % 3 === 0 && Math.max(x, y, k) - Math.min(x, y, k) >= 2) pairs.push([x, y]);
        row(S, st.p).series.unshift(...pickOne(S, pairs));
        return next(S, 'fb.seriesSaved', { name });
      }
    }
    if (st.k === 'count') {
      const r = row(S, st.p), k = Number(arg), real = hits(r);
      attempt(S, 'count', k === real, 'E_COUNT', k);
      if (k !== real) { say(S, 'why.E_COUNT', 'warn'); return; }
      return next(S, 'fb.counted', { name: PLAYERS[st.p].name, h: real, n: r.shots.length });
    }
    if (st.k === 'compare') {
      const c = compareInfo(S), correct = arg === c.best;
      let code = null;
      if (!correct) {
        if (arg === 'tie' || c.best === 'tie') code = st.scaled ? 'E_SCALE_PICK' : st.mean ? 'E_MEAN_PICK' : 'E_TIE';
        else if (st.mean) code = 'E_MEAN_PICK';
        else if (st.scaled) code = hits(row(S, arg)) > hits(row(S, c.best)) ? 'E_RAW_HITS' : 'E_SCALE_PICK';
        else code = 'E_LESS';
      }
      attempt(S, 'compare', correct, code, arg);
      const n = st.scaled ? commonShots(S) : c.a.shots?.length;
      const vars = st.mean
        ? { a: PLAYERS[c.p].name, x: fmt(c.va), b: PLAYERS[c.q].name, y: fmt(c.vb) }
        : { a: PLAYERS[c.p].name, x: fmt(c.va * n), b: PLAYERS[c.q].name, y: fmt(c.vb * n), n };
      // doğru cevap "eşit" iken bir oyuncu seçildiyse açıklama ters yönde olmalı
      if (!correct) return retryFresh(S, code === 'E_TIE' && c.best === 'tie' ? 'why.E_TIE.missed' : `why.${code}`, vars);
      S.common = 0;
      return next(S, st.mean ? 'fb.meanPick' : c.best === 'tie' ? 'fb.tie' : 'fb.pick', { ...vars, w: c.best === 'tie' ? '' : PLAYERS[c.best].name });
    }
    if (st.k === 'pages') {
      if (id.startsWith('page-')) { S.copies[arg] += 1; say(S, 'fb.page', 'info', pageVars(S, arg)); return; }
      if (id.startsWith('unpage-')) { S.copies[arg] -= 1; say(S, 'fb.page', 'info', pageVars(S, arg)); return; }
      const [x, y] = pageTotals(S), ok = x === y;
      attempt(S, 'pages', ok, 'E_UNEQUAL', `${x}-${y}`);
      if (!ok) { say(S, 'why.E_UNEQUAL', 'warn', { x, y }); return; }
      S.common = x;
      const copies = { ...S.copies };
      next(S, 'fb.equal', { n: x });
      S.copies = copies;
      return;
    }
    if (st.k === 'level') {
      if (id === 'unit') { S.unit = S.unit === 2 ? 1 : 2; say(S, S.unit === 1 ? 'fb.halfOn' : 'fb.halfOff'); return; }
      if (id.startsWith('take-')) { const i = Number(arg); S.cols[i] -= S.unit; S.held = i; say(S, 'fb.held'); return; }
      if (id.startsWith('put-')) { const i = Number(arg); S.cols[i] += S.unit; S.held = null; say(S, levelled(S) ? 'fb.level' : 'fb.moved'); return; }
      const ok = levelled(S);
      attempt(S, 'level', ok, 'E_UNLEVEL', S.cols.join('-'));
      if (!ok) { say(S, sum(S.cols) % (S.cols.length * 2) ? 'why.E_UNLEVEL.half' : 'why.E_UNLEVEL', 'warn'); return; }
      return next(S, 'fb.levelled', { m: fmt(S.cols[0] / 2), c: S.cols.length });
    }
    if (st.k === 'mean' || st.k === 'table') {
      if (id.startsWith('focus-')) { S.focus = arg; return; }
      const f = st.k === 'mean' ? 'mean' : S.focus;
      if (id.startsWith('key-')) {
        if (!f) return;
        const cur = S.values[f] || '';
        S.values[f] = arg === 'del' ? cur.slice(0, -1) : arg === 'comma' ? (cur && !cur.includes(',') ? cur + ',' : cur) : (cur + arg).slice(0, 4);
        return;
      }
      if (st.k === 'mean') {
        const r = row(S, st.p), v = parse(S.values.mean), m = meanOf(r);
        if (Number.isNaN(v)) { say(S, 'fb.empty', 'warn'); return; }
        const code = v === m ? null : v === sum(r.series) ? 'E_MEAN_TOTAL' : v === Math.max(...r.series) ? 'E_MEAN_MAX' : v === r.series.length ? 'E_MEAN_COUNT' : 'E_MEAN';
        attempt(S, 'mean', !code, code, S.values.mean);
        if (code) { say(S, `why.${code}`, 'warn', { t: sum(r.series), c: r.series.length }); return; }
        return next(S, 'fb.mean', { name: PLAYERS[st.p].name, m: fmt(m), t: sum(r.series), c: r.series.length });
      }
      for (const g of st.fields) {
        if (S.fieldOk[g]) continue;
        const raw = S.values[g] || '';
        if (Number.isNaN(parse(raw))) { S.focus = g; say(S, 'fb.empty', 'warn'); return; }
        if (fieldRight(S, g)) { S.fieldOk[g] = true; attempt(S, `${st.mode}-${g}`, true, null, raw); continue; }
        let code, vars;
        if (g === 'base') { code = 'E_BASE'; vars = { n: raw }; }
        else {
          const r = row(S, g), v = parse(raw);
          if (st.mode === 'mean') code = v === sum(r.series) ? 'E_MEAN_TOTAL' : v === Math.max(...r.series) ? 'E_MEAN_MAX' : v === r.series.length ? 'E_MEAN_COUNT' : 'E_MEAN';
          else {
            const base = st.mode === 'fix' ? S.task.base : parse(S.values.base);
            code = v === hits(r) + base - r.shots.length ? 'E_CONVERT_ADD' : 'E_CONVERT';
          }
          vars = st.mode === 'mean' ? { t: sum(r.series), c: r.series.length, name: PLAYERS[g].name }
            : { name: PLAYERS[g].name, h: hits(r), n: r.shots.length, base: st.mode === 'fix' ? S.task.base : S.values.base };
        }
        attempt(S, `${st.mode}-${g}`, false, code, raw);
        S.focus = g; say(S, `why.${code}`, 'warn', vars);
        return;
      }
      if (st.mode !== 'mean') {
        if (st.mode === 'base') S.task.base = Number(S.values.base);
        S.task.filled = Object.fromEntries(S.task.rows.map((r) => [r.p, hits(r) * S.task.base / r.shots.length]));
      }
      return next(S, st.mode === 'mean' ? 'fb.means' : 'fb.table');
    }
    if (st.k === 'audit') {
      const ok = arg === S.task.bad;
      attempt(S, 'audit', ok, 'E_AUDIT', arg);
      if (!ok) { const r = row(S, arg); say(S, 'why.E_AUDIT', 'warn', { name: PLAYERS[arg].name, h: hits(r), n: r.shots.length, k: S.task.base / r.shots.length, v: S.task.filled[arg] }); return; }
      return next(S, 'fb.audit', { name: PLAYERS[arg].name });
    }
    if (st.k === 'line') {
      const ok = arg === S.task.best;
      const r = row(S, arg), most = Math.max(...S.task.rows.map(hits)), shots = Math.max(...S.task.rows.map((x) => x.shots.length));
      const code = ok ? null : hits(r) === most ? 'E_RAW_HITS' : r.shots.length === shots ? 'E_ATTEMPTS' : r.shots[r.shots.length - 1] ? 'E_LAST_SHOT' : 'E_SCALE_PICK';
      attempt(S, 'line', ok, code, arg);
      if (!ok) { say(S, `why.line.${code}`, 'warn', { name: PLAYERS[arg].name }); return; }
      S.chosen = arg;
      return next(S, 'fb.line', { name: PLAYERS[arg].name });
    }
    if (st.k === 'proof') {
      const code = { rate: null, hits: 'E_RAW_HITS', shots: 'E_ATTEMPTS', last: 'E_LAST_SHOT' }[arg];
      attempt(S, 'proof', !code, code, arg);
      if (code) { S.task.proofs = shuffle(S, S.task.proofs); say(S, `why.${code}`, 'warn', { name: PLAYERS[S.chosen].name }); return; }
      return next(S, 'fb.proof', { name: PLAYERS[S.chosen].name });
    }
    if (st.k === 'last') {
      matchShot(S, S.chosen, Number(arg));
      const made = S.lastShot.made, r = row(S, S.chosen);
      S.match = { p: S.chosen, made, h: hits(r), n: r.shots.length };
      return next(S, made ? 'fb.lastIn' : 'fb.lastOut', { name: PLAYERS[S.chosen].name });
    }
    if (st.k === 'say') {
      const code = { ok: null, one: 'E_ONE_SHOT', sure: 'E_SURE' }[arg];
      attempt(S, 'say', !code, code, arg);
      const m = S.match;
      if (code) { S.task.says = shuffle(S, S.task.says); say(S, `why.${code}`, 'warn', { name: PLAYERS[m.p].name, h: m.h, n: m.n, x: m.n - m.h }); return; }
      return next(S, 'fb.say', { name: PLAYERS[m.p].name, h: m.h, n: m.n, x: m.n - m.h });
    }
  }
  function pageVars(S, p) { const r = row(S, p); return { name: PLAYERS[p].name, c: S.copies[p], n: r.shots.length * S.copies[p], h: hits(r) * S.copies[p] }; }

  const DECISIVE = new Set(['mark', 'count', 'pick', 'page', 'unpage', 'check', 'take', 'put', 'unit', 'key', 'focus', 'row', 'line', 'proof', 'say']);

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, PLAYERS, IDS, PULLS, COURT, BALL,
    simulate, fly, speedOf, fmt, lcm,
    level, step, row, hits, rate, meanOf, independent, maxHint, hintKey, goodActions, pageTotals, compareInfo, taskId,
    ORDER: LEVELS.map((l) => l.id),
    init(seed, t) {
      const S = { rs: (t.int(0, 0x7fffffff) ^ Math.imul(seed, 2654435761)) >>> 0, li: 0, ti: 0, si: 0, unlocked: 0, served: 0, variant: 0, errors: {}, completed: {}, mastery: {}, done: false, events: [] };
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    actions,
    apply,
    status: (S) => (S.done ? 'won' : 'playing'),
    phase: (S) => level(S).id.slice(-3),
    progress(S) {
      const total = LEVELS.reduce((n, l) => n + l.count, 0);
      const part = S.done ? 0 : Math.min(0.99, S.si / Math.max(1, S.task.steps.length));
      return Math.min(1, (S.served + part) / total);
    },
    tags(S, a) {
      const kind = a.type || a.id.split('-')[0];
      if (!DECISIVE.has(kind)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    solve(S0, limit = 5000) {
      const S = JSON.parse(JSON.stringify(S0)), out = [];
      while (!S.done && out.length < limit) {
        const good = goodActions(S);
        const a = actions(S).find((x) => good.has(x.id));
        if (!a) break;
        apply(S, a); out.push(a.id);
      }
      return out;
    },
    jumpTo(S, li) {
      if (!(li >= 0 && li < LEVELS.length) || li > S.unlocked) return false;
      S.events = []; S.done = false; startLevel(S, li); return true;
    },
    structureWitness() {
      const K = window.GAKernel?.(this);
      if (!K) return { version: 1, fill: [], routes: [] };
      return { version: 1, fill: [], routes: [1, 7].map((seed) => { K.api.reset(seed); return { seed, actions: this.solve(K.S) }; }) };
    },
  };
})();
