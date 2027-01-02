// Basketbol Koçu canlı sürüm (G06-10-02, game-v2): saha benzetimi, sekiz bölüm. DOM yok, belirlenimci: aynı tohum + aynı
// girdiler = aynı oyun. Dünya tümüyle JSON'dur (kayıt ve GAKernel için). Birim metre ve saniye.
// x: orta çizgiden dip çizgiye (pota +x), z: derinlik (+z kameraya yakın), y: yükseklik.
(() => {
  'use strict';
  const DT = 1 / 60, G = 9.8;
  const COURT = { x0: 0, x1: 14, z: 3.1 };
  const HOOP = { x: 12.45, y: 2.6, z: 0, r: 0.3, board: 12.85 }; // mini basket yüksekliği 2,60 m
  const BALL = 0.14, RUN = 3.2, CHEST = 1.05;
  // Savunmacının kapattığı yükseklikler (ellerinin durduğu yer).
  const BODY = 0.42, REACH = 1.15, ZONE = { yukari: [0.74, 2.2], asagi: [0, 0.74], orta: [0.5, 1.5], zipla: [0.9, 2.9] };
  const WINDUP = 0.16;
  // Atış: düğmeye basınca hazırlık. Bırakma anı sıçramanın tepesine denk gelmeli.
  const LAYUP = { takeoff: 0.46, top: 0.8, window: 0.12, last: 1.02, land: 1.18, range: 3.4 };
  const SET = { takeoff: 0.4, top: 0.72, window: 0.11, last: 0.98, land: 1.1 };

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function rand(w) {
    w.rng = (w.rng + 0x6d2b79f5) >>> 0;
    let t = w.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const between = (w, a, b) => a + rand(w) * (b - a);

  function player(id, team, kid, x, z) {
    return { id, team, kid, x, z, y: 0, vx: 0, vz: 0, face: team === 0 ? 1 : -1, act: 'bekle', at: 0, t: 0, guard: null };
  }
  /** Oyuncunun görünen eylemi; süre dolunca 'bekle'ye döner (dur = 0: bir sonraki eyleme dek). */
  function act(p, name, dur = 0) { if (p.act !== name) p.at = 0; p.act = name; p.t = dur; }
  const me = (w) => w.players[w.ctl];
  const foe = (w) => w.players.find((p) => p.team === 1) || null;
  const emit = (w, k, more) => w.fx.push({ k, ...more });

  function make(level, seed = 1) {
    const w = { level, seed, rng: Math.imul(seed >>> 0 || 1, 2654435761) >>> 0, t: 0, tries: 0, wins: 0, losses: 0, streak: 0, done: false, code: null, fx: [], prev: {}, players: [], ball: null, order: 0, bag: [] };
    setup(w);
    return w;
  }
  function hands(w) { // karışık ama her dört denemede ikisi yukarıda, ikisi aşağıda
    if (!w.bag.length) {
      w.bag = ['yukari', 'yukari', 'asagi', 'asagi'];
      for (let i = w.bag.length - 1; i > 0; i--) { const j = Math.floor(rand(w) * (i + 1)); [w.bag[i], w.bag[j]] = [w.bag[j], w.bag[i]]; }
    }
    return w.bag.pop();
  }
  function setup(w) {
    const n = w.order++;
    Object.assign(w, { phase: 'oyun', pt: 0, flight: null, shot: null, pending: null, pass: null, ctl: 0, held: false, cross: 0, travel: 0, screen: null, clock: 0, msg: null });
    const L = LEVELS[w.level];
    L.setup(w, (n + w.seed) % 8, n);
    const p = me(w);
    w.ball = { x: p.x + 0.35, y: 0.91, z: p.z, owner: p.id, spin: 0, bounced: false };
    carry(w, p);
    emit(w, 'hazir');
  }
  /** Pas yolunun f oranındaki noktası, yoldan o metre yana. */
  function lanePoint(a, b, f, o) {
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
    return { x: a.x + dx * f - (dz / l) * o, z: a.z + dz * f + (dx / l) * o };
  }
  function moveTo(p, x, z, speed) {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.06) { p.vx = 0; p.vz = 0; return true; }
    const s = Math.min(speed, d * 6);
    p.vx = (dx / d) * s; p.vz = (dz / d) * s;
    return false;
  }
  function integrate(p) {
    p.x = clamp(p.x + p.vx * DT, 0.5, HOOP.x - 0.25); p.z = clamp(p.z + p.vz * DT, -COURT.z, COURT.z);
  }
  /** Yön çubuğuyla koşu. */
  function steer(w, input, speed) {
    const p = me(w);
    let x = clamp(input.x || 0, -1, 1), z = clamp(input.z || 0, -1, 1);
    const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
    p.vx = x * speed; p.vz = z * speed;
    if (Math.abs(p.vx) > 0.6) p.face = Math.sign(p.vx);
    integrate(p);
  }
  const locomotion = (p, ball) => { if (!p.t && !['turnike', 'sut', 'perde'].includes(p.act)) act(p, Math.hypot(p.vx, p.vz) > 0.35 ? (ball ? 'sur' : 'kos') : 'bekle'); };

  // ------------------------------------------------------------------ topun uçuşu
  const arc = (from, to, dur, lift, fx) => ({ kind: 'yay', from, to, dur, lift, fx });
  const roll = (a0, a1, r0, r1, y0, y1, dur, fx) => ({ kind: 'halka', a0, a1, r0, r1, y0, y1, dur, fx });
  const rimPoint = (a, r, y) => ({ x: HOOP.x + Math.cos(a) * r, y, z: HOOP.z + Math.sin(a) * r });
  function segAt(s, k) {
    if (s.kind === 'halka') return rimPoint(s.a0 + (s.a1 - s.a0) * k, s.r0 + (s.r1 - s.r0) * k, s.y0 + (s.y1 - s.y0) * k);
    return { x: s.from.x + (s.to.x - s.from.x) * k, y: s.from.y + (s.to.y - s.from.y) * k + 4 * s.lift * k * (1 - k), z: s.from.z + (s.to.z - s.from.z) * k };
  }
  function fly(w, segs, end) {
    w.ball.owner = null;
    w.flight = { segs, i: 0, t: 0, end, v: { x: 0, y: 0, z: 0 } };
    if (segs[0]?.fx) emit(w, segs[0].fx);
  }
  function ballStep(w) {
    const b = w.ball, f = w.flight;
    if (!f) return;
    const px = b.x, py = b.y, pz = b.z;
    const s = f.segs[f.i];
    if (s) {
      f.t += DT;
      const k = Math.min(1, f.t / s.dur), p = segAt(s, k);
      b.x = p.x; b.y = p.y; b.z = p.z;
      f.v = { x: (b.x - px) / DT, y: (b.y - py) / DT, z: (b.z - pz) / DT };
      if (k >= 1) {
        f.i++; f.t = 0;
        const next = f.segs[f.i];
        if (next?.fx) emit(w, next.fx, { x: b.x, y: b.y, z: b.z });
        if (!next) { const end = f.end; f.end = null; if (end === 'tutus') arrive(w); }
      }
    } else { // serbest top: yere düşer, seker, yuvarlanır
      f.v.y -= G * DT;
      b.x += f.v.x * DT; b.y += f.v.y * DT; b.z += f.v.z * DT;
      if (b.y < BALL) {
        b.y = BALL;
        if (f.v.y < -1.2) { f.v.y *= -0.55; f.v.x *= 0.75; f.v.z *= 0.75; emit(w, 'sekme', { x: b.x, z: b.z }); } else f.v.y = 0;
        f.v.x *= 0.985; f.v.z *= 0.985;
      }
    }
    b.spin += Math.hypot(b.x - px, b.z - pz) * 3 * Math.sign(b.x - px || 1);
  }
  /** Sürerken topun evresi: 0 elde, 0.5 yerde. */
  const dribblePhase = (w) => ((w.t * 7.5) / Math.PI) % 1;
  /** Top elde: el sürerken topla birlikte iner, dururken göğüste/kalçada. */
  function carry(w, p) {
    const b = w.ball, f = p.face;
    const side = w.level === 'sur' || w.level === 'pivot' ? (w.hand || 1) * 0.42 : 0.04;
    if (p.act === 'turnike' || p.act === 'sut') {
      const up = clamp((w.shot.t - 0.2) / ((w.shot.kind === 'turnike' ? LAYUP.top : SET.top) - 0.2), 0, 1);
      b.x = p.x + f * (0.1 + up * 0.3); b.z = p.z + 0.03; b.y = p.y + 0.85 + up * 0.85;
    } else if (w.held) { b.x = p.x + f * 0.3; b.z = p.z + 0.04; b.y = 0.95; }
    else if (p.act === 'sur' || w.level === 'sur') {
      const k = Math.abs(Math.cos(dribblePhase(w) * Math.PI));
      b.x = p.x + f * 0.5; b.z = p.z + side; b.y = BALL + k * 0.55;
      if (k < 0.15 && !b.bounced) { emit(w, 'sekme', { x: b.x, z: b.z }); b.bounced = true; }
      if (k > 0.5) b.bounced = false;
    } else if (p.act === 'kurBas') { b.x = p.x - f * 0.05; b.z = p.z; b.y = 1.72; }
    else if (p.act === 'kurSektir') { b.x = p.x + f * 0.25; b.z = p.z; b.y = 0.7; }
    else if (w.level === 'pivot') { b.x = p.x - (w.hand === foeSide(w) ? -f * 0.35 : f * 0.15); b.z = p.z + side; b.y = 0.85; }
    else { b.x = p.x + f * 0.35; b.z = p.z + side; b.y = 0.91; }
  }
  const foeSide = (w) => foe(w)?.side || 0;

  // ------------------------------------------------------------------ pas
  /** Önce kısa hazırlık (kolları geri alır), sonra top çıkar. */
  function pass(w, kind, fromId, toId) {
    const p = w.players[fromId], q = w.players[toId];
    const dir = q.x >= p.x ? 1 : -1;
    p.face = dir; q.face = -dir; p.vx = p.vz = q.vx = q.vz = 0;
    w.phase = 'pas';
    w.pass = { kind, fromId, toId, t: 0, thrown: false, passed: false };
    act(p, kind === 'gogus' ? 'kurGogus' : kind === 'sektir' ? 'kurSektir' : 'kurBas', WINDUP);
    act(q, 'iste');
    carry(w, p);
  }
  function throwBall(w) {
    const P = w.pass, p = w.players[P.fromId], q = w.players[P.toId], d = foe(w);
    P.thrown = true;
    const dir = p.face;
    const from = { x: p.x + dir * 0.4, y: P.kind === 'gogus' ? CHEST : P.kind === 'bas' ? 1.8 : 0.95, z: p.z + (w.level === 'pivot' ? (w.hand || 1) * 0.3 : 0) };
    const to = { x: q.x - dir * 0.45, y: P.kind === 'sektir' ? 0.8 : P.kind === 'bas' ? 1.3 : CHEST, z: q.z };
    const len = Math.hypot(to.x - from.x, to.z - from.z);
    let segs;
    if (P.kind === 'gogus') segs = [arc(from, to, len / 8.5, 0.07, 'pas')];
    else if (P.kind === 'bas') segs = [arc(from, to, len / 7.5, 0.45, 'pas')];
    else {
      const k = 0.7, mid = { x: from.x + (to.x - from.x) * k, y: BALL, z: from.z + (to.z - from.z) * k };
      segs = [arc(from, mid, (len * k) / 8, 0.04, 'pas'), arc(mid, to, (len * (1 - k)) / 7, 0.12, 'sekme')];
    }
    P.from = from; P.to = to;
    act(p, P.kind === 'gogus' ? 'atGogus' : P.kind === 'sektir' ? 'atSektir' : 'atBas', 0.28);
    p.after = 'topar';
    if (d) P.guard = d.guard;
    fly(w, segs, 'tutus');
  }
  function arrive(w) {
    const q = w.players[w.pass.toId];
    w.ball.owner = q.id; w.flight = null; w.ctl = q.id;
    act(q, 'al', 0.3);
    emit(w, 'tutus', { x: q.x, z: q.z });
    w.phase = 'oyun';
    LEVELS[w.level].caught?.(w, q);
    carry(w, q);
  }
  /** Top savunmacının hizasından geçerken bölümün kuralı sorulur. */
  function interceptCheck(w) {
    const P = w.pass, b = w.ball, d = foe(w);
    if (w.phase !== 'pas' || !P?.thrown || P.passed || !d) return;
    const ux = P.to.x - P.from.x, uz = P.to.z - P.from.z, l = Math.hypot(ux, uz) || 1;
    if (((b.x - d.x) * ux + (b.z - d.z) * uz) / l < 0) return;
    P.passed = true;
    const side = Math.abs((b.x - d.x) * uz - (b.z - d.z) * ux) / l;
    const behind = ((d.x - P.from.x) * ux + (d.z - P.from.z) * uz) / l < 0.2;
    const code = LEVELS[w.level].intercept?.(w, { d, b, side, behind, zone: ZONE[d.guard] }) ?? null;
    if (code) steal(w, code);
  }
  /** Pas yolundaki savunmacı: gövde her pası keser, eller kapattığı yükseklikteki pası. */
  function handsRule(w, { d, b, side, behind, zone }) {
    if (behind || side > REACH) return null;
    if (side < BODY) return 'E_PAS_ARADA';
    if (zone && b.y >= zone[0] && b.y <= zone[1]) return d.guard === 'yukari' ? 'E_PAS_GOGUS' : 'E_PAS_SEKTIR';
    return null;
  }
  function steal(w, code) {
    const d = foe(w);
    w.flight = null; w.ball.owner = d.id; w.held = false;
    act(d, 'kap', 0.5); d.y = 0;
    for (const p of w.players) if (p.team === 0) { p.vx = 0; p.vz = 0; p.y = 0; act(p, 'uzgun'); }
    lose(w, code, 'calma');
  }
  function violation(w, code) {
    for (const p of w.players) { p.vx = 0; p.vz = 0; if (p.team === 0) act(p, 'uzgun'); }
    emit(w, 'duduk');
    lose(w, code, 'ihlal');
  }
  function win(w, kind) {
    w.phase = 'kazanc'; w.pt = 0; w.wins++; w.tries++; w.streak++; w.code = null;
    emit(w, 'iyi', { what: kind });
    if (w.streak >= LEVELS[w.level].need) w.done = true;
  }
  function lose(w, code, kind) {
    w.phase = 'kayip'; w.pt = 0; w.losses++; w.tries++; w.streak = 0; w.code = code;
    emit(w, 'kayip', { what: kind, code });
  }

  // ------------------------------------------------------------------ atış
  function startShot(w, kind) {
    const p = me(w);
    let take = { x: p.x, z: p.z };
    if (kind === 'turnike') {
      const side = p.z >= 0 ? 1 : -1;
      take = { x: Math.min(HOOP.x - 0.95, Math.max(p.x + 0.5, HOOP.x - 1.25)), z: side * Math.min(0.9, Math.max(0.35, Math.abs(p.z))) };
    }
    p.face = 1; p.vx = p.vz = 0;
    act(p, kind, (kind === 'turnike' ? LAYUP : SET).land);
    w.shot = { kind, t: 0, from: { x: p.x, z: p.z }, take, released: false, err: null, deep: kind === 'turnike' && p.x > HOOP.x - 0.9 };
    w.phase = 'turnike';
    emit(w, 'adim');
  }
  function shotStep(w, held) {
    const S = w.shot, p = me(w), T = S.kind === 'turnike' ? LAYUP : SET;
    S.t += DT;
    if (S.kind === 'turnike' && S.t <= T.takeoff) {
      const k = S.t / T.takeoff;
      p.x = S.from.x + (S.take.x - S.from.x) * k; p.z = S.from.z + (S.take.z - S.from.z) * k;
    } else if (S.t > T.takeoff) {
      const a = clamp((S.t - T.takeoff) / (T.land - T.takeoff), 0, 1);
      p.y = (S.kind === 'turnike' ? 0.75 : 0.35) * 4 * a * (1 - a);
      if (S.kind === 'turnike') p.x = S.take.x + a * 0.5;
    }
    if (!S.released) {
      carry(w, p);
      if ((!held && S.t > 0.1) || S.t >= T.last) release(w);
    }
    if (S.t >= T.land) { p.y = 0; if (p.act === S.kind) act(p, 'in', 0.35); }
  }
  function release(w) {
    const S = w.shot, p = me(w), d = foe(w), b = w.ball, T = S.kind === 'turnike' ? LAYUP : SET;
    S.released = true;
    S.err = S.t - T.top;
    const from = { x: b.x, y: b.y, z: b.z }, side = p.z >= 0 ? 1 : -1;
    if (d && dist(p, d) < 1.0 && d.x > p.x - 0.2) {
      act(d, 'zipla', 0.7);
      fly(w, [arc(from, { x: d.x, y: 2.0, z: d.z }, 0.18, 0, 'carp'), arc({ x: d.x, y: 2.0, z: d.z }, { x: d.x - 1.4, y: 0.9, z: d.z + side * 0.8 }, 0.45, 0.35)], null);
      return lose(w, w.level === 'verkac' ? 'E_VK_BLOK' : 'E_IKI_BLOK', 'blok');
    }
    const q = S.deep ? 'alt' : Math.abs(S.err) <= T.window ? 'iyi' : S.err < 0 ? 'erken' : 'gec';
    const far = Math.max(0, HOOP.x - p.x - 2); // uzaktan şut daha yüksek uçar
    const board = { x: HOOP.board - BALL, y: 3.05, z: side * 0.16 };
    if (q === 'iyi') {
      const a0 = side * 2.5, on = rimPoint(a0, HOOP.r, HOOP.y + BALL * 0.8), a1 = a0 + side * 5.2;
      const first = S.kind === 'turnike' ? [arc(from, board, 0.4, 0.3, 'at'), arc(board, on, 0.2, 0.06, 'pano')] : [arc(from, on, 0.62 + far * 0.07, 0.9 + far * 0.2, 'at')];
      fly(w, [...first,
        roll(a0, a1, HOOP.r, 0.08, HOOP.y + BALL * 0.8, HOOP.y + 0.02, 0.85, 'cember'),
        arc(rimPoint(a1, 0.08, HOOP.y + 0.02), { x: HOOP.x, y: HOOP.y - 0.75, z: 0 }, 0.3, 0, 'file')], null);
      w.pending = { at: w.t + 1.75 + far * 0.07, q };
    } else if (q === 'erken') {
      const front = { x: HOOP.x - HOOP.r - 0.05, y: HOOP.y + 0.04, z: side * 0.08 };
      fly(w, [arc(from, front, 0.46 + far * 0.07, 0.22 + far * 0.25, 'at'), arc(front, { x: HOOP.x - 1.5, y: 1.9, z: side * 0.6 }, 0.45, 0.55, 'demir')], null);
      w.pending = { at: w.t + 0.95, q };
    } else if (q === 'alt') {
      const under = { x: HOOP.x - 0.1, y: HOOP.y - 0.12, z: side * 0.2 };
      fly(w, [arc(from, under, 0.28, 0.05, 'at'), arc(under, { x: HOOP.x - 1.2, y: 1.2, z: side * 0.8 }, 0.5, 0.15, 'demir')], null);
      w.pending = { at: w.t + 0.85, q };
    } else {
      const high = { x: HOOP.board - BALL, y: 3.35, z: side * 0.28 };
      const back = rimPoint(0.5 * side, HOOP.r, HOOP.y + BALL * 0.8), a1 = 0.5 * side + side * 2.6;
      fly(w, [arc(from, high, 0.34 + far * 0.07, 0.15 + far * 0.25, 'at'), arc(high, back, 0.26, 0.05, 'pano'),
        roll(0.5 * side, a1, HOOP.r, HOOP.r + 0.08, back.y, back.y, 0.5, 'demir'),
        arc(rimPoint(a1, HOOP.r + 0.08, back.y), { x: HOOP.x - 0.8, y: 1.7, z: side * 1.3 }, 0.45, 0.25)], null);
      w.pending = { at: w.t + 1.6, q };
    }
    w.phase = 'sut';
  }
  function pendingStep(w) {
    const P = w.pending;
    if (!P || w.t < P.at) return;
    w.pending = null;
    if (P.q === 'iyi') { for (const p of w.players) if (p.team === 0) { act(p, 'sevinc', 2); p.y = 0; } win(w, 'basket'); }
    else lose(w, P.q === 'erken' ? 'E_ATIS_ERKEN' : P.q === 'gec' ? 'E_ATIS_GEC' : 'E_TURNIKE_ALTI', 'kacti');
  }
  const inRange = (w) => w.phase === 'oyun' && dist(me(w), HOOP) <= LAYUP.range && me(w).x < HOOP.x - 0.25;
  function tryLayup(w) { if (inRange(w)) startShot(w, 'turnike'); else emit(w, 'uzak'); }

  // ------------------------------------------------------------------ bölümler
  // Her bölüm: need (art arda gereken), setup, play(w, input, down), caught, intercept, bot(w).
  const toward = (p, x, z, slack = 0.12) => ({ x: Math.abs(x - p.x) < slack ? 0 : clamp((x - p.x) * 3, -1, 1), z: Math.abs(z - p.z) < slack ? 0 : clamp((z - p.z) * 3, -1, 1) });
  const rightPass = (guard) => (guard === 'yukari' ? 'sektir' : 'gogus');
  const holdShot = (w) => { const T = w.shot.kind === 'turnike' ? LAYUP : SET; return w.shot.t < T.top - 0.02 ? { [w.shot.kind]: true } : {}; };

  // 1 · Rakibin yanından pas. o: savunmacının pas yolundan sapması (0: tam üstünde, önce yana adım).
  const PAS = [
    { me: [3.4, 0.2], mate: [9.0, 0.2], f: 0.52, o: 0.75 },
    { me: [3.2, 1.4], mate: [8.8, -0.6], f: 0.5, o: -0.75 },
    { me: [4.0, -0.9], mate: [9.4, 1.1], f: 0.55, o: 0.75 },
    { me: [3.0, 0.9], mate: [8.4, 1.3], f: 0.48, o: 0 },
    { me: [4.2, -1.3], mate: [9.6, -0.9], f: 0.52, o: -0.75 },
    { me: [3.6, 0.4], mate: [9.2, -1.4], f: 0.5, o: 0 },
    { me: [3.1, -0.4], mate: [8.6, 1.0], f: 0.54, o: 0.75 },
    { me: [4.4, 1.2], mate: [9.8, 0.4], f: 0.5, o: -0.75 },
  ];
  const pas = {
    need: 6,
    setup(w, v) {
      const R = PAS[v], a = player(0, 0, 'a', R.me[0], R.me[1]), b = player(1, 0, 'b', R.mate[0], R.mate[1]), d = player(2, 1, 'c', 0, 0);
      b.face = -1; d.guard = hands(w); d.f = R.f; d.o = R.o;
      const at = lanePoint(a, b, d.f, d.o);
      d.x = at.x; d.z = at.z; d.z0 = at.z;
      w.players = [a, b, d];
      w.home = { x: a.x, z: a.z };
    },
    play(w, input, down) {
      const p = me(w), d = foe(w);
      steer(w, input, 2.2); // alıştırmada bir adımlık yer değiştirme: yana açıl
      p.x = clamp(p.x, w.home.x - 0.6, w.home.x + 0.8); p.z = clamp(p.z, w.home.z - 1.4, w.home.z + 1.4); p.face = 1;
      locomotion(p, false);
      if (p.act === 'kos') act(p, 'yan');
      carry(w, p);
      const at = lanePoint(p, w.players[1], d.f, d.o);
      moveTo(d, at.x, clamp(at.z, d.z0 - 0.15, d.z0 + 0.15), 0.55); // yana en çok bir karış kayar: açılan yol kapanmaz
      integrate(d);
      if (down('gogus')) pass(w, 'gogus', 0, 1);
      else if (down('sektir')) pass(w, 'sektir', 0, 1);
    },
    intercept: handsRule,
    caught(w) { win(w, 'pas'); },
    bot(w) {
      const p = me(w), d = foe(w), q = w.players[1];
      const ux = q.x - p.x, uz = q.z - p.z, l = Math.hypot(ux, uz) || 1;
      const side = Math.abs((d.x - p.x) * uz - (d.z - p.z) * ux) / l;
      if (side < BODY + 0.05) return { z: w.home.z > d.z0 - 0.01 ? 1 : -1 };
      return { [rightPass(d.guard)]: true };
    },
  };

  // 2 · Topu uzak elde sür.
  const LINE = { x0: 8.4, x1: 9.9 };
  const sur = {
    need: 4,
    setup(w, v) {
      const a = player(0, 0, 'a', 1.6 + (v % 3) * 0.3, [-0.6, 0.5, 0][v % 3]), d = player(2, 1, 'c', a.x + 1, 0);
      d.side = v % 2 ? 1 : -1; d.z = a.z + d.side * 0.9; d.guard = 'asagi'; d.next = between(w, 0.8, 1.2); d.reach = 0;
      w.hand = v % 4 < 2 ? 1 : -1;
      w.players = [a, d];
    },
    play(w, input, down) {
      const p = me(w), d = foe(w);
      if (w.cross > 0) w.cross -= DT;
      if (down('tut') && !w.held) { w.held = true; p.vx = p.vz = 0; act(p, 'tutar'); emit(w, 'tutus'); }
      if (w.held) {
        w.clock += DT;
        if (Math.hypot(input.x || 0, input.z || 0) > 0.4) { steer(w, input, 1.4); act(p, 'kos'); carry(w, p); return violation(w, 'E_CIFT_SURME'); }
        carry(w, p);
        if (p.x >= LINE.x0 && w.clock > 0.35) { act(p, 'sevinc', 2); return win(w, 'cizgi'); }
        if (w.clock > 2.2) return violation(w, 'E_SUR_ERKEN_TUT');
      } else {
        steer(w, input, 2.0);
        p.face = 1; p.z = clamp(p.z, -1.3, 1.3);
        act(p, 'sur');
        if (down('degistir')) { w.hand = -w.hand; w.cross = 0.22; emit(w, 'sekme'); }
        carry(w, p);
        if (p.x > LINE.x1) return violation(w, 'E_SUR_CIZGI');
      }
      // savunmacı yanında gider, uzanır, öteki yana geçer
      if (d.reach > 0) {
        const before = d.reach; d.reach -= DT;
        act(d, 'hamle');
        moveTo(d, p.x + 0.75, p.z + d.side * 0.55, 3.4);
        if (before > 0.22 && d.reach <= 0.22 && Math.abs(d.x - p.x) < 1.6 && !w.held) {
          if (w.cross > 0) return steal(w, 'E_SUR_CAPRAZ');
          if (w.hand === d.side) return steal(w, 'E_SUR_YAKIN');
        }
        if (d.reach <= 0) { act(d, 'bekle'); d.next = between(w, 0.45, 0.8); }
      } else {
        moveTo(d, p.x + 1.0, p.z + d.side * 0.95, 2.9);
        d.next -= DT;
        if (d.next <= 0 && !w.held) {
          if (rand(w) < 0.4) { d.side = -d.side; d.next = between(w, 0.75, 1.0); } else d.reach = 0.55;
        }
      }
      integrate(d); d.face = -1;
    },
    bot(w) {
      const p = me(w), d = foe(w);
      if (w.held) return {};
      if (p.x >= LINE.x0 + 0.15) return { tut: true };
      if (w.hand === d.side && d.reach <= 0 && !w.prev.degistir) return { x: 1, degistir: true };
      return { x: 1 };
    },
  };

  // 3 · Sabit ayak ve baş üstü pas.
  const pivot = {
    need: 5,
    setup(w, v) {
      const a = player(0, 0, 'a', 4.6 + (v % 3) * 0.3, [0, 0.5, -0.5][v % 3]);
      const b = player(1, 0, 'b', 9.0 - (v % 2) * 0.5, [-1.5, 1.4, 1.0, -1.0][v % 4]);
      const d = player(2, 1, 'c', a.x + 1.05, a.z);
      b.face = -1; d.side = v % 2 ? 1 : -1; d.guard = 'orta'; d.next = between(w, 0.15, 0.3); d.reach = 0; d.jump = 0;
      w.hand = d.side; // top başta onun tarafında: önce dönmek gerekir
      w.home = { x: a.x, z: a.z };
      w.players = [a, b, d];
      d.z = a.z + d.side * 0.3;
    },
    play(w, input, down) {
      const p = me(w), d = foe(w);
      const z = input.z || 0, x = input.x || 0;
      if (Math.abs(z) > 0.5 && w.hand !== Math.sign(z)) { w.hand = Math.sign(z); act(p, 'don', 0.22); emit(w, 'adim'); }
      if (Math.abs(x) > 0.6) { // boş ayakla uzun adım: ısrar edersen sabit ayak da kalkar
        w.travel += DT;
        p.x = clamp(p.x + x * 1.6 * DT, w.home.x - 0.6, w.home.x + 0.9); p.vx = x * 1.6;
        if (w.travel > 0.5) { act(p, 'kos'); carry(w, p); return violation(w, 'E_PIVOT_FOOT'); }
        act(p, 'adim');
      } else { w.travel = Math.max(0, w.travel - DT * 2); p.vx = 0; p.x += (w.home.x - p.x) * 0.15; if (!p.t) act(p, 'pivot'); }
      p.face = w.hand === d.side ? 1 : -1; // topu onun tarafından alınca sırtını döner
      carry(w, p);
      // savunmacı: bekler, uzanır, sıçrar ya da öteki yana geçer
      if (d.reach > 0) {
        const before = d.reach; d.reach -= DT; d.guard = 'asagi'; act(d, 'hamle');
        if (before > 0.2 && d.reach <= 0.2 && w.hand === d.side) return steal(w, 'E_PIVOT_YAN');
        if (d.reach <= 0) { d.guard = 'orta'; act(d, 'bekle'); d.next = between(w, 0.5, 1.0); }
      } else if (d.jump > 0) {
        d.jump -= DT; d.guard = 'zipla'; act(d, 'zipla'); d.y = Math.max(0, 0.35 * Math.sin((d.jump / 0.9) * Math.PI));
        if (d.jump <= 0) { d.guard = 'orta'; d.y = 0; act(d, 'bekle'); d.next = between(w, 0.5, 1.0); }
      } else {
        d.next -= DT;
        if (d.next <= 0) {
          const r = rand(w);
          if (r < 0.34) d.reach = 0.6; else if (r < 0.62) d.jump = 0.9; else { d.side = -d.side; d.next = between(w, 0.8, 1.1); }
        }
      }
      moveTo(d, w.home.x + 1.05, p.z + d.side * 0.35, 1.6); integrate(d); d.face = -1;
      if (down('bas')) pass(w, 'bas', 0, 1);
      else if (down('gogus')) pass(w, 'gogus', 0, 1);
    },
    intercept(w, { d, b }) {
      if (w.hand === d.side) return 'E_PIVOT_YAN';
      const zone = d.guard === 'zipla' || d.jump > 0 ? ZONE.zipla : d.guard === 'asagi' ? ZONE.asagi : ZONE.orta;
      if (b.y < zone[0] || b.y > zone[1]) return null;
      return w.pass.kind === 'bas' ? 'E_PIVOT_BLOK' : 'E_PIVOT_ALCAK';
    },
    caught(w) { win(w, 'pas'); },
    bot(w) {
      const d = foe(w);
      if (w.hand === d.side) return { z: -d.side };
      if (d.jump > 0 || d.next < 0.35 && d.reach <= 0) return {};
      return d.reach > 0.15 || d.next >= 0.35 ? { bas: true } : {};
    },
  };

  // 4 · Turnike (savunmacı yok).
  const turnike = {
    need: 5,
    setup(w, v) {
      const side = v % 2 ? 1 : -1;
      w.players = [player(0, 0, 'a', 6.2 + (v % 4) * 0.35, side * (1.5 + (v % 3) * 0.35))];
    },
    play(w, input, down) {
      steer(w, input, RUN); const p = me(w); locomotion(p, true); carry(w, p);
      if (down('turnike')) tryLayup(w);
    },
    bot(w) {
      const p = me(w), side = p.z >= 0 ? 1 : -1;
      if (inRange(w) && p.x > HOOP.x - 3.0 && p.x < HOOP.x - 1.2) return { turnike: true };
      return toward(p, HOOP.x - 2.3, side * 1.0, 0.1);
    },
  };

  // 5 · Durarak şut ve serbest atış.
  const SPOTS = [[3.6, 0], [3.0, 1.4], [4.2, -1.2], [3.4, -1.8], [3.9, 1.0], [2.9, -1.0], [4.0, 1.7], [3.2, 0.5]];
  const sut = {
    need: 5,
    setup(w, v) {
      const [far, z] = SPOTS[v];
      w.spot = { x: HOOP.x - far, z, free: far === 3.6 && z === 0 };
      w.players = [player(0, 0, 'a', w.spot.x - 1.1, z + (v % 2 ? 0.6 : -0.6))];
    },
    onSpot: (w) => dist(me(w), w.spot) < 0.35,
    play(w, input, down) {
      steer(w, input, 2.4); const p = me(w); locomotion(p, false); if (p.act === 'kos') act(p, 'sur'); carry(w, p);
      if (p.x > w.spot.x + 0.45) return violation(w, 'E_SUT_CIZGI');
      if (down('sut')) { if (this.onSpot(w)) { p.x = w.spot.x; p.z = w.spot.z; startShot(w, 'sut'); } else emit(w, 'uzak'); }
    },
    during(w, input) { if ((input.x || 0) > 0.6 && !w.shot.released) { w.shot = null; const p = me(w); p.x += 0.4; p.y = 0; act(p, 'kos'); violation(w, 'E_SUT_CIZGI'); } },
    bot(w) {
      if (this.onSpot(w)) return { sut: true };
      return toward(me(w), w.spot.x - 0.05, w.spot.z, 0.06);
    },
  };

  // 6 · Perde ve geçiş.
  const perde = {
    need: 4,
    setup(w, v) {
      const z = [0.6, -0.6, 0.2, -0.2][v % 4];
      const a = player(0, 0, 'a', 3.0 + (v % 3) * 0.4, z), b = player(1, 0, 'b', 4.2, z > 0 ? -2.6 : 2.6), d = player(2, 1, 'c', a.x + 1.9, z);
      d.guard = 'asagi';
      w.players = [a, b, d];
    },
    play(w, input, down) {
      const p = me(w), q = w.players[1], d = foe(w);
      steer(w, input, 2.6); act(p, 'sur'); carry(w, p);
      if (down('perde') && !w.screen) {
        const side = Math.abs(input.z || 0) > 0.4 ? Math.sign(input.z) : p.z > 0 ? -1 : 1;
        w.screen = { side, x: Math.max(d.x - 0.9, p.x + 1.4), z: clamp(d.z + side * 1.0, -2.2, 2.2), set: false };
        emit(w, 'karar', { what: 'perde' });
      }
      const S = w.screen;
      if (S && !S.set) {
        if (moveTo(q, S.x, S.z, 3.0)) { S.set = true; act(q, 'perde'); emit(w, 'hazirPerde'); }
        else { integrate(q); act(q, 'kos'); q.face = q.vx >= 0 ? 1 : -1; }
        if (p.x > S.x - 0.8 && Math.abs(p.z - S.z) < 1.4) return violation(w, 'E_PERDE_HAREKET');
        moveTo(d, S.x + 1.0, S.z - S.side * 1.0, 2.0); integrate(d);
        if (p.x > d.x - 0.7 && Math.abs(p.z - d.z) < 0.9) return steal(w, 'E_PERDE_HAREKET');
      } else if (S) {
        q.vx = q.vz = 0; q.face = -1;
        moveTo(d, S.x + 1.0, clamp(p.z, S.z - S.side * 1.3, S.z - S.side * 0.8), 2.4); integrate(d);
        if (p.x >= S.x - 0.1) {
          const off = (p.z - S.z) * S.side;
          if (off < 0.3) return steal(w, 'E_PERDE_TERS');
          if (off > 1.35) { d.z = p.z; return steal(w, 'E_PERDE_UZAK'); }
          d.vx = d.vz = 0; act(d, 'yanildi', 2); act(p, 'sevinc', 2); w.ball.y = 0.9;
          return win(w, 'perde');
        }
      } else { // perde yokken savunmacı önünden ayrılmaz
        moveTo(d, clamp(p.x + 1.9, 4.5, 9.5), p.z, 3.6); integrate(d);
        act(d, Math.abs(d.vz) > 0.5 ? 'kayar' : 'bekle');
        if (p.x > d.x - 0.9 && Math.abs(p.z - d.z) < 1.0) return steal(w, 'E_PERDE_YOK');
      }
      d.face = -1;
    },
    bot(w) {
      const p = me(w), S = w.screen;
      if (!S) return w.prev.perde ? {} : { perde: true, z: p.z > 0 ? -1 : 1 };
      const lane = S.z + S.side * 0.8;
      if (!S.set) return toward(p, Math.min(p.x, S.x - 2), lane, 0.1);
      if (Math.abs(p.z - lane) > 0.35) return toward(p, Math.min(p.x, S.x - 1.4), lane, 0.08);
      return { x: 1, z: clamp((lane - p.z) * 3, -0.5, 0.5) };
    },
  };

  // 7 · İkiye bir. Savunmacı geri geri kayar, bazen aldatır, sonra birine gider; geçilince geri döner.
  const IKI = [
    { me: [2.8, 1.7], mate: [3.6, -2.4] },
    { me: [2.6, -1.7], mate: [3.4, 2.4] },
    { me: [2.2, 2.2], mate: [4.0, -1.9] },
    { me: [2.4, -2.2], mate: [4.2, 1.9] },
  ];
  const iki = {
    need: 4,
    setup(w, v) {
      const R = IKI[v % 4];
      const a = player(0, 0, 'a', R.me[0], R.me[1]), b = player(1, 0, 'b', R.mate[0], R.mate[1]), d = player(2, 1, 'c', 8.6, 0);
      d.guard = hands(w); d.st = 'bekle'; d.wait = 0; d.clock = 0;
      d.plan = w.tries < 2 ? ((w.tries + w.seed) % 2 ? 'topa' : 'adama') : rand(w) < 0.5 ? 'topa' : 'adama';
      d.feint = w.tries >= 1 && (w.tries % 2 === 1 || rand(w) < 0.4);
      w.wing = b.z >= 0 ? 1 : -1;
      w.players = [a, b, d];
    },
    play(w, input, down) {
      steer(w, input, RUN); const p = me(w); locomotion(p, true); carry(w, p);
      if (down('gogus')) pass(w, 'gogus', w.ctl, 1 - w.ctl);
      else if (down('sektir')) pass(w, 'sektir', w.ctl, 1 - w.ctl);
      else if (down('turnike')) tryLayup(w);
      const d = foe(w), c = me(w);
      if (w.phase === 'oyun' && Math.hypot((c.x - d.x) / 0.85, (c.z - d.z) / 1.1) < 1 && d.wait <= 0) steal(w, d.st === 'adama' ? 'E_IKI_USTUNE' : 'E_IKI_ZORLA');
    },
    world(w) { // savunma ve boştaki arkadaş, pas uçarken de sürer
      const d = foe(w), p = me(w), q = w.players[1 - w.ctl];
      if (w.phase !== 'kazanc' && w.phase !== 'kayip') {
        if (w.phase !== 'pas') {
          const x = w.passed ? clamp(p.x - 3.6, 2.2, 6.4) : p.x + 1.4 > HOOP.x - 0.9 ? p.x - 1.8 : clamp(p.x + 2.2, 3.4, HOOP.x - 0.9); // ilerisi dipse arkada bekler
          moveTo(q, x, w.wing * 2.5, 3.0); integrate(q); q.face = 1; locomotion(q, false);
        }
        if (d.wait > 0) { d.wait -= DT; d.vx *= 0.9; d.vz *= 0.9; }
        else defendIki(w, d, p, q);
        integrate(d);
        d.face = p.x <= d.x + 0.2 && d.st !== 'adama' ? -1 : d.st === 'adama' ? (q.x < d.x ? -1 : 1) : -1;
        const speed = Math.hypot(d.vx, d.vz);
        if (!d.t) act(d, d.st === 'donus' ? (speed > 1 ? 'kos' : 'bekle') : d.st === 'topa' && dist(d, p) < 1.5 ? 'hamle' : speed > 0.4 ? 'kayar' : 'bekle');
        if (d.st === 'donus') d.face = d.vx >= 0 ? 1 : -1;
      }
    },
    intercept(w, info) {
      const d = info.d;
      if (d.st === 'bekle' || d.st === 'aldat') return 'E_IKI_ERKEN_PAS';
      if (d.st === 'adama') return 'E_IKI_TUTULAN';
      return handsRule(w, info);
    },
    thrown(w) {
      const d = foe(w), P = w.pass;
      if (d.st === 'bekle' || d.st === 'aldat') { const at = lanePoint(P.from, P.to, 0.5, 0); d.x += (at.x - d.x) * 0.9; d.z += (at.z - d.z) * 0.9; act(d, 'hamle', 0.5); }
      P.wing = w.players[P.fromId].z >= w.players[P.toId].z ? 1 : -1;
    },
    caught(w) { const d = foe(w); w.passed = true; w.wing = w.pass.wing; if (d.st !== 'donus') { d.st = 'donus'; d.wait = 0.4; act(d, 'yanildi', 0.4); } },
    bot(w) {
      const p = me(w), d = foe(w);
      const goal = { x: HOOP.x - 2.1, z: (p.z >= 0 ? 1 : -1) * 1.1 };
      const shoot = () => (inRange(w) && p.x > HOOP.x - 3.1 && p.x < HOOP.x - 1.2 ? { turnike: true } : toward(p, goal.x, goal.z, 0.1));
      if (w.passed) return shoot();
      if (d.st === 'bekle' || d.st === 'aldat') return p.x < 6.4 ? { x: 1 } : {};
      if (d.st === 'topa') return { [rightPass(d.guard)]: true };
      const away = p.z >= d.z ? 1 : -1; // savunmacı arkadaşta: uzağından sür
      if (inRange(w) && p.x < HOOP.x - 1.2 && (p.x > HOOP.x - 3.1 || dist(p, d) < 1.4)) return { turnike: true };
      return { x: 1, z: clamp((away * 1.6 - p.z) * 2, -1, 1) };
    },
  };
  function defendIki(w, d, p, q) {
    d.clock += DT;
    if (d.st === 'bekle') {
      moveTo(d, clamp(Math.max(p.x + 2.4, 8.0), 8.0, 9.4), p.z * 0.35, 1.8);
      if (d.feint && p.x > 4.6 && w.phase === 'oyun') { d.st = 'aldat'; d.clock = 0; d.feint = false; emit(w, 'adim'); }
      else if (p.x > 5.7 && w.phase === 'oyun') { d.st = d.plan; d.clock = 0; d.wait = 0.12; emit(w, 'karar', { what: d.plan }); }
    } else if (d.st === 'aldat') { // gideceği yerin tersine bir adım, sonra geri
      if (d.clock < 0.4) moveTo(d, d.plan === 'topa' ? lanePoint(p, q, 0.55, 0).x : d.x - 1.0, d.plan === 'topa' ? lanePoint(p, q, 0.55, 0).z : p.z * 0.9, 3.4);
      else moveTo(d, Math.max(p.x + 2.2, 7.8), p.z * 0.25, 3.4);
      if (d.clock > 0.8) { d.st = 'bekle'; d.clock = 0; }
    } else if (d.st === 'topa') {
      const hx = HOOP.x - p.x, hz = HOOP.z - p.z, hl = Math.hypot(hx, hz) || 1;
      const mx = q.x - p.x, mz = q.z - p.z, ml = Math.hypot(mx, mz) || 1;
      moveTo(d, p.x + (hx / hl) * 0.4 + (mx / ml) * 0.35 + p.vx * 0.08, p.z + (hz / hl) * 0.4 + (mz / ml) * 0.35 + p.vz * 0.08, 3.1);
    } else if (d.st === 'adama') {
      const dx = p.x - q.x, dz = p.z - q.z, l = Math.hypot(dx, dz) || 1;
      moveTo(d, Math.min(q.x + (dx / l) * 1.6, q.x - 1.0), q.z + (dz / l) * 1.8, 4);
      if (d.clock > 1.7 && w.phase === 'oyun') { d.st = 'donus'; d.wait = 0.25; }
    } else { // donus: geçildi, potayla topun arasına yetişmeye çalışır
      const at = w.phase === 'oyun' || w.phase === 'pas' ? { x: Math.min(HOOP.x - 1.3, p.x + 0.7), z: p.z * 0.6 } : { x: d.x, z: d.z };
      moveTo(d, at.x, at.z, 2.7);
    }
  }

  // 8 · Ver-kaç.
  const verkac = {
    need: 4,
    setup(w, v) {
      const z = v % 2 ? 1 : -1;
      const a = player(0, 0, 'a', 4.4 + (v % 3) * 0.35, z * 1.8), b = player(1, 0, 'b', 7.0 + (v % 4) * 0.2, -z * 2.3), d = player(2, 1, 'c', 0, 0);
      b.face = -1; d.guard = hands(w); d.st = 'seni'; d.clock = 0; d.look = 0;
      const at = lanePoint(a, b, 0.32, z * 0.7);
      d.x = at.x; d.z = at.z;
      w.players = [a, b, d];
      w.cut = { given: false, back: false, side: z };
    },
    play(w, input, down) {
      const C = w.cut, p = me(w), d = foe(w);
      if (!C.given) {
        steer(w, input, 1.8); p.x = clamp(p.x, 3, 5.6); p.face = 1; locomotion(p, false); if (p.act === 'kos') act(p, 'yan'); carry(w, p);
        if (down('gogus')) pass(w, 'gogus', 0, 1);
        else if (down('sektir')) pass(w, 'sektir', 0, 1);
      } else if (!C.back) { // topsuz koşu: w.ctl hâlâ sensin, top arkadaşında
        steer(w, input, RUN); locomotion(p, false);
        if (down('iste')) {
          if (d.st !== 'top') { C.early = 'E_VK_ONDE'; } else if (p.x < d.x + 0.4) C.early = 'E_VK_ERKEN'; else C.early = null;
          pass(w, 'sektir', 1, 0);
        }
      } else {
        steer(w, input, RUN); locomotion(p, true); carry(w, p);
        if (down('turnike')) tryLayup(w);
      }
    },
    thrown() {},
    caught(w, q) {
      const C = w.cut;
      if (!C.given) { C.given = true; w.ctl = 0; w.ball.owner = 1; const d = foe(w); d.look = between(w, 0.5, 1.3); d.clock = 0; }
      else { C.back = true; q.face = 1; const d = foe(w); d.st = 'donus'; d.wait = 0.45; act(d, 'yanildi', 0.45); }
    },
    world(w) {
      const C = w.cut, d = foe(w), p = w.players[0], q = w.players[1];
      if (w.phase === 'kazanc' || w.phase === 'kayip') return;
      if (w.ball.owner === 1) carry(w, q);
      if (d.st === 'donus') {
        if (d.wait > 0) d.wait -= DT; else moveTo(d, Math.min(HOOP.x - 1.3, p.x + 0.6), p.z * 0.6, 2.5);
      } else if (!C.given || d.st === 'seni') { // senin önünde, potayla aranda
        if (C.given) {
          d.clock += DT;
          moveTo(d, Math.max(p.x + 0.9, d.x - 0.2), p.z - C.side * 0.2, 3.6);
          if (d.clock >= d.look && w.phase === 'oyun') { d.st = 'top'; d.clock = 0; emit(w, 'karar', { what: 'bakti' }); }
        } else { const at = lanePoint(p, q, 0.32, C.side * 0.7); moveTo(d, at.x, at.z, 0.7); }
      } else if (w.phase === 'oyun') { // topa bakıyor: arkasından koşabilirsin
        d.clock += DT;
        moveTo(d, d.x, d.z - C.side * 0.01, 0.4);
        const past = p.x > d.x + 0.4;
        if (!past && d.clock > 2.4) { const at = { x: q.x - 0.7, z: q.z + C.side * 0.3 }; d.x = at.x; d.z = at.z; return steal(w, 'E_VK_DUR'); }
        if (past && d.clock > 3.4) { d.st = 'seni'; d.clock = 0; d.look = 9; }
      }
      integrate(d);
      d.face = d.st === 'top' ? (q.x < d.x ? -1 : 1) : d.st === 'donus' ? (d.vx >= 0 ? 1 : -1) : -1;
      const speed = Math.hypot(d.vx, d.vz);
      if (!d.t) act(d, d.st === 'top' ? 'bakar' : d.st === 'donus' ? (speed > 1 ? 'kos' : 'bekle') : speed > 0.4 ? 'kayar' : 'bekle');
      if (C.given && !C.back && w.phase !== 'pas') { q.face = p.x < q.x ? -1 : 1; if (!q.t) act(q, 'tutar'); }
    },
    intercept(w, info) {
      const C = w.cut;
      if (!C.given) return handsRule(w, info);
      if (!C.early) return null;
      const d = info.d, at = lanePoint(w.pass.from, w.pass.to, 0.6, 0);
      d.x = at.x; d.z = at.z;
      return C.early;
    },
    bot(w) {
      const C = w.cut, p = me(w), d = foe(w);
      if (!C.given) return { [rightPass(d.guard)]: true };
      if (!C.back) {
        if (d.st !== 'top') return {};
        if (p.x > d.x + 0.9) return { iste: true };
        return { x: 1, z: clamp((C.side * 2.2 - p.z) * 2, -1, 1) };
      }
      if (inRange(w) && p.x > HOOP.x - 3.1 && p.x < HOOP.x - 1.2) return { turnike: true };
      return toward(p, HOOP.x - 2.1, C.side * 1.0, 0.1);
    },
  };

  const LEVELS = { pas, sur, pivot, turnike, sut, perde, iki, verkac };
  const ORDER = ['pas', 'sur', 'pivot', 'turnike', 'sut', 'perde', 'iki', 'verkac'];

  /** Oyuncular üst üste durmaz: ekranda birbirini örtmemeleri için yan yana açıklık gerekir (derinlik farkı az görünür). */
  function separate(w) {
    const ps = w.players;
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], c = ps[j];
      const after = w.phase === 'sut' || w.phase === 'kazanc'; // oyun bitti: herkes açılır
      const air = a.act === 'turnike' ? 0 : c.act === 'turnike' ? 1 : null; // havadaki oyuncu yerinden oynamaz, öteki açılır
      if ((air !== null && !after) || (!after && w.level === 'perde' && w.screen)) continue;
      const duel = a.team !== c.team; // rakipler yanından geçebilir
      if (duel && w.level === 'verkac' && (a.st === 'top' || c.st === 'top')) continue; // sana bakmayan savunmacı itilmez
      const dx = c.x - a.x, dz = Math.abs(c.z - a.z);
      const min = after ? (dz < 3.4 ? 1 : 0) : duel ? (dz < 1.1 ? 0.7 : 0) : dz < 3 ? 0.9 : 0;
      if (Math.abs(dx) >= min) continue;
      const push = Math.min(min - Math.abs(dx), after ? 0.08 : duel ? 0.025 : 0.06) * (dx >= 0 ? 1 : -1);
      const wa = air === 0 ? 0 : air === 1 ? 1 : w.ball.owner === a.id || a.id === w.ctl ? 0 : w.ball.owner === c.id || c.id === w.ctl ? 1 : 0.5;
      a.x = clamp(a.x - push * wa, 0.5, HOOP.x - 0.25); c.x = clamp(c.x + push * (1 - wa), 0.5, HOOP.x - 0.25);
    }
  }

  function tick(w, input = {}) {
    w.t += DT;
    if (w.fx.length > 60) w.fx.splice(0, w.fx.length - 60);
    for (const p of w.players) {
      p.at += DT;
      if (p.t > 0) { p.t -= DT; if (p.t <= 0) { p.t = 0; if (p.act !== 'turnike' && p.act !== 'sut') { const next = p.after || 'bekle'; p.after = null; act(p, next, next === 'topar' ? 0.35 : 0); } } }
    }
    const L = LEVELS[w.level];
    const down = (k) => !!input[k] && !w.prev[k];
    if (w.phase === 'oyun') L.play(w, input, down);
    else if (w.phase === 'pas') {
      const P = w.pass;
      if (!P.thrown) { P.t += DT; carry(w, w.players[P.fromId]); if (P.t >= WINDUP) { throwBall(w); L.thrown?.(w); } }
    } else if (w.phase === 'turnike') { shotStep(w, input[w.shot.kind]); if (w.shot) L.during?.(w, input); }
    else if (w.phase === 'sut') { const T = w.shot.kind === 'turnike' ? LAYUP : SET; if (w.shot.t < T.land) shotStep(w, false); }
    else if (w.phase === 'kayip') {
      w.pt += DT;
      if (w.shot && w.shot.t < (w.shot.kind === 'turnike' ? LAYUP : SET).land) shotStep(w, false);
      const d = foe(w);
      if (d && w.ball.owner === d.id) { // çalan oyuncu topla uzaklaşır
        d.z = clamp(d.z + (d.z >= me(w).z ? 2.2 : -2.2) * DT, -2.6, 2.6); // topu alan yana açılır, kaptıranın üstünden geçmez
        if (w.pt > 0.55) { d.face = -1; d.x = Math.max(0.6, d.x - 2.6 * DT); d.vx = -2.6; d.y = 0; act(d, 'sur'); w.held = false; carry(w, d); }
        else { w.ball.x += (d.x + d.face * 0.45 - w.ball.x) * 0.4; w.ball.y += (1.05 - w.ball.y) * 0.4; w.ball.z += (d.z + 0.1 - w.ball.z) * 0.4; }
      }
      if (w.pt >= 1.8 && !['gogus', 'sektir', 'bas', 'turnike', 'sut', 'degistir', 'tut', 'perde', 'iste'].some((k) => input[k])) { w.passed = false; setup(w); w.prev = { ...input }; return; }
    } else if (w.phase === 'kazanc') {
      w.pt += DT;
      if (w.shot && w.shot.t < (w.shot.kind === 'turnike' ? LAYUP : SET).land) shotStep(w, false);
      if (w.ball.owner !== null) carry(w, w.players[w.ball.owner]);
      if (!w.done && w.pt >= 1.2) { w.passed = false; setup(w); w.prev = { ...input }; return; }
    }
    L.world?.(w);
    if (w.phase !== 'kayip') separate(w);
    ballStep(w);
    interceptCheck(w);
    pendingStep(w);
    w.prev = { ...input };
  }

  /** Doğru oyuncu: yalnız ekranda görünene bakar. Örnek oynatışı, testler ve doğrulayıcı aynısını kullanır. */
  function bot(w) {
    if (w.phase === 'turnike') return holdShot(w);
    if (w.phase !== 'oyun') return {};
    return LEVELS[w.level].bot(w);
  }
  /** Görünüm için atış göstergesi: 0..1 dolum ve altın aralık. */
  function meter(w) {
    if (w.phase !== 'turnike') return null;
    const T = w.shot.kind === 'turnike' ? LAYUP : SET;
    return { k: w.shot.t / T.last, a: (T.top - T.window) / T.last, b: (T.top + T.window) / T.last };
  }
  const target = (w) => LEVELS[w.level].need;

  window.BKSAHA = { make, tick, bot, meter, inRange, target, lanePoint, dribblePhase, ORDER, LEVELS, LINE, HOOP, COURT, LAYUP, SET, BALL, DT, BODY, REACH, ZONE, PAS, IKI };
})();
