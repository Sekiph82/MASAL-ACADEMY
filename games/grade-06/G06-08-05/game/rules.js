// Gölge Atölyesi (G06-08-05) — saf kurallar (DOM yok). Gölge doğruluğu shapes.js'teki ışık geometrisinden,
// kompozisyon kuralı buradaki ölçülerden hesaplanır. Seviye verisi levels.js'te.
(() => {
  const G = window.GOLGE_SHAPES, D = window.GOLGE_LEVELS;
  const STEP = 4;          // bir çevirme adımı (derece)
  const MOVE = 0.08;       // duvarda bir kaydırma adımı
  const THRESH = 0.76;     // tek parçanın gölgesi hedefle bu kadar örtüşünce duruşu doğru
  const DOTS = [0.42, 0.52, 0.6, 0.68, THRESH];
  const SPOT = 0.17;       // yeri belli parçalarda kabul payı (duvar birimi)
  const XMAX = 1.6;        // masanın yarı eni
  const SOLO = new Set(['solo', 'new']);
  const AXES = { y: 'yaw', p: 'pitch', r: 'roll' };
  const LEVELS = D.LEVELS.map((l, i) => ({ id: l.id, phase: i < 5 ? 'guided' : i < 10 ? 'transfer' : 'independent' }));
  const L = (n) => D.LEVELS[n - 1].id;
  const ERROR_TO_LEVEL = {
    E_TEPE: L(11), E_ARALIK: L(12), E_SAYI: L(12), E_CAKISMA: L(12), E_DENGE: L(13), E_AYNI: L(14), E_ORAN: L(16),
    E_EKSEN: L(17), E_ESIT: L(18), E_ODAK: L(19), E_BICIM: L(9), E_ISIK: L(7), E_GALERI: L(20),
  };

  const r2 = (v) => Math.round(v * 100) / 100;
  const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
  const task = (S) => S.task;
  const def = (S) => D.LEVELS[S.lv];
  const id = (S) => def(S).id;
  const maxHint = (S) => (SOLO.has(task(S).kind) ? 1 : 2);

  // ---- kompozisyon: simetrik üçgen (tepe ortada, iki yanda birer nesne, eşit uzaklık)
  function size(shape) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const poly of G.SILHOUETTES[shape]) for (const [x, y] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return [y1 - y0, x1 - x0];
  }
  function judge(list, rule = {}, axisX = 0, prev = null) {
    // list: [{ id, shape, x, h, w, lift, s }]
    if (list.length !== 3) return 'E_SAYI';
    const l = [...list].sort((a, b) => a.x - b.x);
    for (let i = 0; i < 2; i++) if (l[i + 1].x - l[i].x < (l[i].w * (l[i].s || 1) + l[i + 1].w * (l[i + 1].s || 1)) / 2 - 0.04) return 'E_CAKISMA';
    const top = (o) => o.h * (o.s || 1) + (o.lift || 0);
    const byTop = [...list].sort((a, b) => top(b) - top(a)), apex = byTop[0];
    if (rule.focus && apex.shape !== rule.focus) return rule.platformFocus ? 'E_TEPE' : 'E_ODAK';
    if (top(apex) - top(byTop[1]) < 0.1 || Math.abs(apex.x) > 0.15) return 'E_TEPE';
    const sides = list.filter((o) => o !== apex);
    if (sides[0].x * sides[1].x >= 0 || (sides[0].x - apex.x) * (sides[1].x - apex.x) >= 0) return 'E_DENGE';
    if (Math.abs(Math.abs(sides[0].x - apex.x) - Math.abs(sides[1].x - apex.x)) > 0.22) return 'E_ARALIK';
    if (rule.twins && sides[0].shape !== sides[1].shape) return 'E_ESIT';
    if (rule.ratio) {
      const unit = apex.s || 1;
      for (const o of list) if (Math.abs((o.s || 1) / unit / (rule.ratio[o.id] / rule.ratio[apex.id]) - 1) > 0.11) return 'E_ORAN';
    }
    if (rule.axis && Math.abs(axisX - apex.x) > 0.1) return 'E_EKSEN';
    if (rule.differ && prev && apex.shape === prev) return 'E_AYNI';
    return null;
  }
  // Masadaki nesneler (yükselti altındaysa boyu eklenir).
  function table(S) {
    const t = task(S);
    return t.items.filter((o) => S.x[o.id] !== null).map((o) => {
      const [h, w] = D.ITEM[o.shape], x = S.x[o.id];
      const under = (t.platforms || []).find((q) => S.px[q.id] !== null && Math.abs(S.px[q.id] - x) <= 0.2);
      return { id: o.id, shape: o.shape, x, h, w, lift: under ? under.h : 0, s: S.size[o.id] || 1 };
    });
  }
  // Duvardaki parçalar (kurallı gölge görevleri).
  const wallList = (S) => task(S).pieces.map((q, i) => {
    const [h, w] = size(q.shape), o = S.pose[i];
    return { id: String(i), shape: q.shape, x: r2(q.at[0] + o.u), h: h * q.k, w: w * q.k * 0.8, lift: q.at[1] + o.v + 0 };
  });
  // Duvarda taban yüksekliği: parçanın alt kenarı.
  const wallJudge = (S) => judge(wallList(S).map((o, i) => ({ ...o, lift: o.lift - o.h / 2 + 1 })), task(S).rule);

  // ---- gölge ölçüleri
  const axesOf = (q) => [...q.axes].map((c) => AXES[c]);
  const posed = (S, i) => {
    const q = task(S).pieces[i], o = S.pose[i];
    if (!axesOf(q).length) return true;
    return G.pose(q, o) >= THRESH || (axesOf(q).every((a) => Math.abs(o[a]) <= 8) && G.pose(q, o) >= THRESH - 0.06);
  };
  const spotted = (S, i) => Math.hypot(S.pose[i].u, S.pose[i].v) <= SPOT;
  const lightError = (S) => {
    const t = task(S), l = S.lamp, a = t.aim;
    return (t.params.includes('x') ? Math.max(Math.abs(l.x - a.x), Math.abs(l.y - a.y)) : 0) <= 1 && (t.params.includes('d') ? Math.abs(l.d - a.d) : 0) <= 1 ? null : 'E_ISIK';
  };
  /** Şimdiki durum hedefi tutuyor mu? null = tuttu, yoksa neden. */
  function verdict(S) {
    const t = task(S);
    if (t.mech === 'light') return lightError(S);
    if (t.mech === 'place') return judge(table(S), t.rule || {}, S.axis, S.prevApex) || (t.gallery && !(S.gallery.light && S.gallery.frame) ? 'E_GALERI' : null);
    if (t.choose && S.pick !== t.pieces[0].shape) return 'E_BICIM';
    for (let i = 0; i < t.pieces.length; i++) if (!posed(S, i)) return 'E_BICIM';
    if (t.rule) return wallJudge(S);
    for (let i = 0; i < t.pieces.length; i++) if (t.pieces[i].move && !spotted(S, i)) return 'E_BICIM';
    return null;
  }
  const near = (S) => verdict(S) === null;
  // Beş ışık: en uzak parçaya göre.
  function score(S) {
    const t = task(S);
    if (near(S)) return 1;
    if (t.mech === 'light') {
      const l = S.lamp, a = t.aim, far = (t.params.includes('x') ? Math.abs(l.x - a.x) + Math.abs(l.y - a.y) : 0) + (t.params.includes('d') ? Math.abs(l.d - a.d) : 0);
      return Math.max(0, THRESH - 0.01 - far * 0.045);
    }
    if (t.mech === 'place') return 0;
    let worst = 1;
    t.pieces.forEach((q, i) => {
      let s = axesOf(q).length ? G.pose(q, S.pose[i]) : 1;
      if (q.move && !t.rule) s *= Math.max(0.3, 1 - Math.hypot(S.pose[i].u, S.pose[i].v) * 0.45);
      worst = Math.min(worst, s);
    });
    return Math.min(worst, THRESH - 0.01);
  }
  const dots = (v) => DOTS.filter((d) => v >= d).length;
  // Yardımsız görevde ışıklar ancak ipucuyla ya da birkaç denemeden sonra görünür.
  const lit = (S) => !SOLO.has(task(S).kind) || S.hint > 0 || S.releases >= 5;
  // Kurallı görevde oyuncu "Bak" der; tek gölgede bırakıp beklemek yeter.
  const needsLook = (t) => t.mech === 'place' || !!t.rule;

  // ---- görev kurma (tohumlu)
  const far = (t) => (t.chance(0.5) ? 1 : -1) * STEP * t.int(16, 34);
  function solution(S, t) {
    const q = S.task;
    if (q.mech !== 'place') return;
    const ids = q.items.map((o) => o.id), rule = q.rule || {};
    const plats = q.platforms || [];
    const tall = (o) => D.ITEM[o.shape][0];
    let pool = [...q.items].sort((a, b) => tall(b) - tall(a));
    let three, lift = null;
    if (rule.twins) {
      const two = q.items.filter((o) => q.items.filter((x) => x.shape === o.shape).length === 2);
      const apex = pool.find((o) => !two.includes(o) && tall(o) - tall(two[0]) > 0.1);
      three = [apex, ...two];
    } else if (rule.focus) {
      const apex = q.items.find((o) => o.shape === rule.focus);
      const others = [...pool].reverse().filter((o) => o !== apex);
      three = [apex, others[0], others[1]];
      if (plats.length && tall(apex) - Math.max(tall(others[0]), tall(others[1])) < 0.12) lift = plats[plats.length - 1];
    } else if (rule.differ) {
      const apex = q.items.find((o) => o.shape !== S.prevApex && o.shape !== 'mum') || q.items[1];
      three = [apex, ...q.items.filter((o) => o !== apex)];
      lift = plats[0];
    } else if (q.fixed) {
      const apex = q.items.find((o) => o.id === q.fixed[0]);
      three = [apex, ...q.items.filter((o) => o !== apex)];
    } else {
      three = [pool[0], pool[1], pool[2]];
      if (tall(pool[0]) - tall(pool[1]) < 0.1) lift = plats[0];
    }
    const sol = { x: {}, px: {}, size: {}, axis: 0 };
    for (const i of ids) sol.x[i] = null;
    const side = q.fixed ? Math.abs(q.items.find((o) => o.id === q.fixed[1]).at) : 0.8;
    const spots = [0, -side, side];
    three.forEach((o, i) => { sol.x[o.id] = q.fixed && o.id === q.fixed[1] ? o.at : q.fixed && i > 0 ? -q.items.find((x) => x.id === q.fixed[1]).at : spots[i]; });
    for (const p of plats) sol.px[p.id] = null;
    if (lift) sol.px[lift.id] = 0;
    if (rule.ratio) for (const i of ids) sol.size[i] = rule.ratio[i];
    q.solution = sol;
  }
  function open(S, t) {
    const q = JSON.parse(JSON.stringify(def(S).tasks[S.ti]));
    S.task = q; S.hint = 0; S.releases = 0; S.pick = null; S.gallery = { light: 0, frame: 0 };
    S.pose = []; S.lamp = null; S.x = {}; S.px = {}; S.size = {}; S.axis = 0;
    if (q.mech === 'turn') {
      const slots = t.chance(0.5) ? [[-0.9, 0.45], [0.9, 0.45], [0, -0.7]] : [[0.9, -0.55], [-0.9, -0.55], [0, 0.65]];
      S.pose = q.pieces.map((pc, i) => {
        const o = { yaw: 0, pitch: 0, roll: 0, u: 0, v: 0 };
        for (const a of axesOf(pc)) o[a] = a === 'roll' ? (t.chance(0.5) ? 1 : -1) * STEP * t.int(8, 20) : far(t);
        if (pc.move) { const [sx, sy] = slots[i % 3]; o.u = r2(Math.round((sx - pc.at[0]) / MOVE) * MOVE); o.v = r2(Math.round((sy - pc.at[1]) / MOVE) * MOVE); if (Math.hypot(o.u, o.v) < 0.4) o.u = r2(o.u + 8 * MOVE); }
        return o;
      });
    } else if (q.mech === 'light') {
      const one = () => (t.chance(0.5) ? 1 : -1) * t.int(3, 5);
      q.aim = { x: q.params.includes('x') ? one() : 0, y: q.params.includes('x') ? t.int(-2, 4) : 0, d: q.params.includes('d') ? one() : 0 };
      S.lamp = { x: 0, y: 0, d: 0 };
    } else {
      const free = q.items.filter((o) => o.at === undefined);
      q.items.forEach((o) => { S.x[o.id] = o.at !== undefined ? o.at : null; S.size[o.id] = 1; });
      if (!q.choose) {
        const places = t.chance(0.5) ? [-1.4, -0.7, 0.9] : [1.4, 0.7, -0.9];
        free.forEach((o, i) => { S.x[o.id] = q.fixed ? (S.x[q.fixed[1]] > 0 ? 1.4 : -1.4) : places[i % 3]; });
      }
      for (const p of q.platforms || []) S.px[p.id] = null;
      if (q.rule?.axis) S.axis = t.chance(0.5) ? 1 : -1;
      if (q.rule?.focus && q.platforms) q.rule.platformFocus = q.platforms[0].id === 'ortu';
      solution(S, t);
    }
    S.msg = { key: `say.L${S.lv + 1}.${q.kind === 'solo' || q.kind === 'new' ? 'solo' : q.kind}`, tone: 'info' };
  }
  function enter(S, lv, t) {
    S.lv = lv; S.ti = 0; S.stage = 'intro'; S.records = []; S.prevApex = null;
    open(S, t);
    S.events.push({ type: 'level_started', payload: { levelId: id(S), phase: LEVELS[lv].phase } });
  }

  // ---- tanığın bir sonraki doğru hamlesi (ipucu yönü de buradan)
  function nextMove(S) {
    const t = task(S);
    if (t.mech === 'light') {
      for (const k of ['x', 'y', 'd']) if (S.lamp[k] !== t.aim[k]) return `l${k}${t.aim[k] > S.lamp[k] ? '+' : '-'}`;
    } else if (t.mech === 'turn') {
      if (t.choose && S.pick !== t.pieces[0].shape) return `pick:${t.pieces[0].shape}`;
      for (let i = 0; i < t.pieces.length; i++) {
        const q = t.pieces[i], o = S.pose[i];
        for (const c of q.axes) if (wrap(o[AXES[c]]) !== 0) return `${c}${wrap(o[AXES[c]]) > 0 ? '-' : '+'}:${i}`;
        if (q.move) { if (Math.abs(o.u) > MOVE / 2) return `m${o.u > 0 ? 'l' : 'r'}:${i}`; if (Math.abs(o.v) > MOVE / 2) return `m${o.v > 0 ? 'd' : 'u'}:${i}`; }
      }
    } else {
      const sol = t.solution;
      for (const p of t.platforms || []) if (S.px[p.id] !== sol.px[p.id]) return sol.px[p.id] === null ? `off:${p.id}` : S.px[p.id] === null ? `on:${p.id}` : `${sol.px[p.id] > S.px[p.id] ? 'R' : 'L'}:${p.id}`;
      for (const o of t.items) {
        if ((t.fixed || []).includes(o.id)) continue;
        const want = sol.x[o.id], have = S.x[o.id];
        if (want === null) { if (have !== null) return `off:${o.id}`; continue; }
        if (have === null) return `on:${o.id}`;
        if (Math.abs(want - have) > 0.05) return `${want > have ? 'R' : 'L'}:${o.id}`;
        const s = sol.size[o.id] || 1;
        if (Math.abs(S.size[o.id] - s) > 0.05) return `${s > S.size[o.id] ? 'big' : 'small'}:${o.id}`;
      }
      if (t.rule?.axis && Math.abs(S.axis - sol.axis) > 0.05) return `axis${sol.axis > S.axis ? '+' : '-'}`;
      if (t.gallery) { if (!S.gallery.light) return 'isik:1'; if (!S.gallery.frame) return 'cerceve:1'; }
    }
    return needsLook(t) ? 'bak' : 'settle';
  }

  function solved(S) {
    const t = task(S);
    const independent = SOLO.has(t.kind) && S.hint === 0;
    S.records.push({ kind: t.kind, mech: t.mech, hint: S.hint, errors: S.errors, shapes: t.mech === 'place' ? table(S).map((o) => o.shape) : t.mech === 'light' ? t.shapes : t.pieces.map((q) => q.shape), independent: independent && !S.errors });
    S.events.push({ type: 'attempt', payload: { levelId: id(S), taskId: `${id(S)}-T${S.ti + 1}`, stepId: t.mech, correct: true, errorCode: null, hintLevel: S.hint, response: t.mech === 'place' ? table(S).map((o) => `${o.shape}@${o.x}`).join(' ') : t.mech } });
    if (t.mech === 'place') { const l = table(S); S.prevApex = l.sort((a, b) => b.h * b.s + b.lift - (a.h * a.s + a.lift))[0].shape; }
    if (t.mech === 'turn') S.pose.forEach((o) => { o.yaw = 0; o.pitch = 0; o.roll = 0; if (!t.rule) { o.u = 0; o.v = 0; } });
    S.stage = 'found';
    S.msg = { key: `found.L${S.lv + 1}`, tone: 'ok' };
  }

  function step(S, a) {
    const t = task(S);
    const [verb, arg] = a.split(':');
    if (t.mech === 'turn') {
      if (verb === 'pick') {
        S.pick = arg;
        if (arg !== t.pieces[0].shape) {
          S.errors += 1;
          S.events.push({ type: 'attempt', payload: { levelId: id(S), taskId: `${id(S)}-T${S.ti + 1}`, stepId: 'sec', correct: false, errorCode: 'E_BICIM', hintLevel: S.hint, response: arg } });
          S.msg = { key: 'why.E_BICIM', tone: 'warn' };
        } else S.msg = { key: 'say.picked', tone: 'info' };
        return true;
      }
      const o = S.pose[+arg];
      if (!o) return false;
      if (AXES[verb[0]]) o[AXES[verb[0]]] = wrap(o[AXES[verb[0]]] + (verb[1] === '+' ? STEP : -STEP));
      else if (verb[0] === 'm') { const d = verb[1]; if (d === 'l' || d === 'r') o.u = r2(Math.max(-2.4, Math.min(2.4, o.u + (d === 'r' ? MOVE : -MOVE)))); else o.v = r2(Math.max(-1.6, Math.min(1.6, o.v + (d === 'u' ? MOVE : -MOVE)))); }
      else return false;
      return true;
    }
    if (t.mech === 'light') {
      const m = /^l([xyd])([+-])$/.exec(a);
      if (!m) return false;
      S.lamp[m[1]] = Math.max(-10, Math.min(10, S.lamp[m[1]] + (m[2] === '+' ? 1 : -1)));
      return true;
    }
    if (verb === 'axis+' || verb === 'axis-') { S.axis = r2(Math.max(-XMAX, Math.min(XMAX, S.axis + (verb === 'axis+' ? 0.1 : -0.1)))); return true; }
    if (verb === 'isik') { S.gallery.light = +arg; return true; }
    if (verb === 'cerceve') { S.gallery.frame = +arg; return true; }
    const box = arg in S.x ? S.x : arg in S.px ? S.px : null;
    if (!box) return false;
    if (verb === 'on') box[arg] = 0;
    else if (verb === 'off') box[arg] = null;
    else if ((verb === 'L' || verb === 'R') && box[arg] !== null) box[arg] = r2(Math.max(-XMAX, Math.min(XMAX, box[arg] + (verb === 'R' ? 0.1 : -0.1))));
    else if (verb === 'big' || verb === 'small') S.size[arg] = r2(Math.max(0.5, Math.min(1.75, S.size[arg] + (verb === 'big' ? 0.25 : -0.25))));
    else return false;
    return true;
  }

  function moves(S) {
    const t = task(S), out = [];
    const add = (ids) => ids.forEach((i) => out.push({ id: i, type: 'move' }));
    if (t.mech === 'light') for (const k of ['x', 'y', 'd']) { if (t.params.includes(k) || (k === 'y' && t.params.includes('x'))) add([`l${k}+`, `l${k}-`]); }
    else if (t.mech === 'turn') {
      if (t.choose) add(t.choose.map((c) => `pick:${c}`));
      if (!t.choose || S.pick === t.pieces[0].shape) t.pieces.forEach((q, i) => {
        for (const c of q.axes) add([`${c}+:${i}`, `${c}-:${i}`]);
        if (q.move) add([`ml:${i}`, `mr:${i}`, `mu:${i}`, `md:${i}`]);
      });
    } else {
      const movable = [...t.items.filter((o) => !(t.fixed || []).includes(o.id)), ...(t.platforms || [])];
      for (const o of movable) {
        const where = o.id in S.x ? S.x[o.id] : S.px[o.id];
        if (where === null) add([`on:${o.id}`]);
        else {
          add([`L:${o.id}`, `R:${o.id}`]);
          if (t.choose || (t.platforms || []).includes(o)) add([`off:${o.id}`]);
          if (t.rule?.ratio && o.id in S.x) add([`big:${o.id}`, `small:${o.id}`]);
        }
      }
      if (t.rule?.axis) add(['axis+', 'axis-']);
      if (t.gallery) add(['isik:1', 'isik:2', 'isik:3', 'cerceve:1', 'cerceve:2', 'cerceve:3']);
    }
    return out;
  }

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, STEP, MOVE, THRESH, DOTS, XMAX,
    init(seed, t) {
      const S = { v: 2, lv: 0, ti: 0, stage: 'intro', task: null, records: [], done: [], errors: 0, gallery: { light: 0, frame: 0 }, msg: null, events: [] };
      S.seedlings = Array.from({ length: 400 }, () => t.int(0, 1e9));
      S.used = 0;
      enter(S, 0, dice(S));
      return S;
    },
    actions(S) {
      const acts = [];
      if (S.stage === 'intro') { acts.push({ id: 'start', type: 'go' }); for (const n of S.done) if (n !== S.lv) acts.push({ id: `go:${n}`, type: 'go', idle: true }); }
      if (S.stage === 'play') {
        acts.push(...moves(S));
        acts.push(needsLook(task(S)) ? { id: 'bak', type: 'settle' } : { id: 'settle', type: 'settle' });
        if (S.hint < maxHint(S)) acts.push({ id: 'hint', type: 'hint' });
      }
      if (S.stage === 'found' || S.stage === 'levelDone') acts.push({ id: 'next', type: 'go' });
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const act = a.id;
      if (act === 'listen') return;
      if (S.stage === 'intro') {
        if (act === 'start') S.stage = 'play';
        else if (act.startsWith('go:')) enter(S, +act.slice(3), dice(S));
        return;
      }
      if (S.stage === 'play') {
        if (act === 'hint') {
          S.hint += 1;
          const move = nextMove(S);
          S.msg = { key: S.hint === 1 ? `hint.${move.split(':')[0].replace(/[+-]$/, '')}${/[+-]$/.test(move.split(':')[0]) ? (move.split(':')[0].endsWith('+') ? '.on' : '.back') : ''}` : `hint2.${task(S).mech}`, tone: 'hint' };
          S.events.push({ type: 'hint_used', payload: { levelId: id(S), taskId: `${id(S)}-T${S.ti + 1}`, hintLevel: S.hint } });
          return;
        }
        if (act === 'settle' || act === 'bak') {
          S.releases += 1;
          const why = verdict(S);
          if (!why) { solved(S); return; }
          if (act === 'settle') { S.msg = { key: `far.${dots(score(S)) >= 3 ? 'close' : 'no'}`, tone: 'info' }; return; } // parmak kayması hata sayılmaz
          // "Bak" bilinçli bir cevaptır: neden gösterilir.
          S.errors += 1;
          S.events.push({ type: 'attempt', payload: { levelId: id(S), taskId: `${id(S)}-T${S.ti + 1}`, stepId: 'bak', correct: false, errorCode: why, hintLevel: S.hint, response: why } });
          S.msg = { key: `why.${why}`, tone: 'warn' };
          return;
        }
        if (step(S, act) && !act.startsWith('pick') && /^(far|why|hint)/.test(S.msg.key)) S.msg = { key: `say.L${S.lv + 1}.${SOLO.has(task(S).kind) ? 'solo' : task(S).kind}`, tone: 'info' };
        return;
      }
      if (act !== 'next') return;
      if (S.stage === 'found') {
        if (S.ti + 1 < def(S).tasks.length) { S.ti += 1; S.stage = 'play'; open(S, dice(S)); return; }
        S.stage = 'levelDone';
        if (!S.done.includes(S.lv)) S.done.push(S.lv);
        S.msg = { key: `end.L${S.lv + 1}`, tone: 'ok' };
        const r = S.records;
        S.events.push({ type: 'level_completed', payload: { levelId: id(S), phase: LEVELS[S.lv].phase, tasksTotal: r.length, tasksCorrect: r.length, tasksIndependentCorrect: r.filter((x) => x.independent).length } });
        if (S.lv === 0) S.events.push({ type: 'tutorial_completed', payload: { levelId: id(S) } });
        return;
      }
      if (S.stage === 'levelDone') {
        if (S.lv + 1 < D.LEVELS.length) { S.errors = 0; enter(S, S.lv + 1, dice(S)); }
        else S.stage = 'done';
      }
    },
    status(S) { return S.stage === 'done' ? 'won' : 'playing'; },
    phase(S) { return `unit-${Math.floor(S.lv / 5) + 1}`; },
    progress(S) { return S.stage === 'done' ? 1 : Math.min(0.99, (S.lv + (S.stage === 'levelDone' ? 1 : S.ti / D.LEVELS[S.lv].tasks.length)) / D.LEVELS.length); },
    tags(S, a) {
      if (S.stage !== 'play' || a.type === 'hint') return [];
      const k = `K${Math.floor(S.lv / 5) + 1}`;
      if (a.type === 'settle') return [`${k}:${near(S) ? 'follow' : 'violate'}`];
      return a.type === 'move' ? [`${k}:${this.goodActions(S).has(a.id) ? 'follow' : 'violate'}`] : [];
    },
    goodActions(S) {
      if (S.stage === 'intro') return new Set(['start']);
      if (S.stage === 'found' || S.stage === 'levelDone') return new Set(['next']);
      return S.stage === 'play' ? new Set([nextMove(S)]) : new Set();
    },
    solve(S0, limit = 9000) {
      const S = JSON.parse(JSON.stringify(S0));
      const out = [];
      while (S.stage !== 'done' && out.length < limit) {
        const [good] = this.goodActions(S);
        const a = this.actions(S).find((x) => x.id === good);
        if (!a) break;
        this.apply(S, a); out.push(a.id);
      }
      return out;
    },
    task, def, score, dots, lit, near, verdict, maxHint, nextMove, needsLook, table, judge, wallList, posed, spotted, open,
    restorable: (s) => !!s && s.v === 2 && !!D.LEVELS[s.lv] && !!s.task && Array.isArray(s.records) && Array.isArray(s.done) && Array.isArray(s.seedlings) && ['intro', 'play', 'found', 'levelDone', 'done'].includes(s.stage) && (!s.task.pieces || s.task.pieces.every((q) => G.SILHOUETTES[q.shape])),
    /** Eski (v1) kayıt yalnız ilk odanın yarım hâlidir; yok sayılır, oyun baştan açılır. */
    migrate(s) { return RULES.restorable(s) ? { ...s, events: [] } : null; },
    cleanNickname: (v) => (typeof v === 'string' ? v.replace(/[<>{}]/g, '').trim().slice(0, 24) : ''),
  };
  // Tohumdan türeyen küçük zar: görev kurulumu kayıttan sonra da aynı kalır.
  function dice(S) {
    let n = (S.seedlings[S.used++ % S.seedlings.length] ^ (S.used * 2654435761)) >>> 0;
    const rand = () => { n = (n + 0x6d2b79f5) >>> 0; let x = Math.imul(n ^ (n >>> 15), n | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    return { int: (a, b) => a + Math.floor(rand() * (b - a + 1)), chance: (p) => rand() < p };
  }
  window.GAME_RULES = RULES;
})();
