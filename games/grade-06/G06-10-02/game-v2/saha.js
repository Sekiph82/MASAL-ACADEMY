// Basketbol Koçu canlı sürüm (G06-10-02, game-v2): saha benzetimi. DOM yok, belirlenimci: aynı tohum + aynı girdiler = aynı oyun.
// Birim metre ve saniye. x: orta çizgiden dip çizgiye (pota +x), z: derinlik (+z kameraya yakın), y: yükseklik.
(() => {
  'use strict';
  const DT = 1 / 60, G = 9.8;
  const COURT = { x0: 0, x1: 14, z: 3.1 }; // oyun alanı derinliği: herkes kartın ve düğmelerin altında kalmadan görünür
  const HOOP = { x: 12.45, y: 2.6, z: 0, r: 0.3, board: 12.85 }; // mini basket yüksekliği 2,60 m
  const BALL = 0.14;
  const RUN = 3.2;
  // Savunmacının kapattığı yükseklikler. Göğüs pası 1,05 m'den geçer; sektirme savunmacının hizasında yere yakındır.
  const BODY = 0.42, REACH = 1.15, ZONE = { yukari: [0.74, 2.2], asagi: [0, 0.74] };
  const CHEST = 1.05;
  // Turnike: düğmeye basınca iki adım + zıplama. Bırakma anı zıplamanın tepesine denk gelmeli.
  const LAYUP = { takeoff: 0.46, top: 0.8, window: 0.12, last: 1.02, land: 1.18, range: 3.4 };
  const PAS_HEDEF = 6, IKI_HEDEF = 3;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function rand(w) {
    w.rng = (w.rng + 0x6d2b79f5) >>> 0;
    let t = w.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Alıştırma durumları: her biri başka bir yer. o: savunmacının pas yolundan sapması (0: tam arada, önce yana adım gerekir).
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
  // İkiye bir durumları: hangi kanattan başlandığı ve arkadaşın yeri.
  const IKI = [
    { me: [3.2, 1.6], mate: [3.8, -2.4] },
    { me: [3.0, -1.6], mate: [3.6, 2.4] },
    { me: [2.4, 2.2], mate: [4.2, -1.8] },
    { me: [2.6, -2.2], mate: [4.4, 1.8] },
  ];

  function player(id, team, kid, x, z) {
    return { id, team, kid, x, z, y: 0, vx: 0, vz: 0, face: team === 0 ? 1 : -1, act: 'bekle', t: 0, guard: null };
  }
  function make(level, seed = 1) {
    const w = { level, seed, rng: Math.imul(seed >>> 0 || 1, 2654435761) >>> 0, t: 0, tries: 0, wins: 0, losses: 0, streak: 0, lossRun: 0, done: false, code: null, fx: [], prev: {}, players: [], ball: null, order: 0 };
    // Savunmacının el duruşları: karışık ama her dört denemede ikisi yukarıda, ikisi aşağıda.
    w.bag = [];
    setup(w);
    return w;
  }
  function draw(w) {
    if (!w.bag.length) {
      w.bag = ['yukari', 'yukari', 'asagi', 'asagi'];
      for (let i = w.bag.length - 1; i > 0; i--) { const j = Math.floor(rand(w) * (i + 1)); [w.bag[i], w.bag[j]] = [w.bag[j], w.bag[i]]; }
    }
    return w.bag.pop();
  }
  function setup(w) {
    const n = w.order++;
    w.phase = 'oyun'; w.pt = 0; w.flight = null; w.layup = null; w.thief = null; w.prevHeld = null;
    const guard = draw(w);
    if (w.level === 'pas') {
      const R = PAS[(n + w.seed) % PAS.length];
      const me = player(0, 0, 'a', R.me[0], R.me[1]), mate = player(1, 0, 'b', R.mate[0], R.mate[1]);
      mate.face = -1;
      const d = player(2, 1, 'c', 0, 0);
      d.guard = guard; d.f = R.f; d.o = R.o;
      const at = lanePoint(me, mate, d.f, d.o);
      d.z0 = at.z; // yana en çok bir karış kayar: açılan yol kapanmaz
      d.x = at.x; d.z = at.z;
      w.players = [me, mate, d];
      w.home = { x: me.x, z: me.z };
    } else {
      const R = IKI[(n + w.seed) % IKI.length];
      const me = player(0, 0, 'a', R.me[0], R.me[1]), mate = player(1, 0, 'b', R.mate[0], R.mate[1]);
      const d = player(2, 1, 'c', 8.6, 0);
      d.guard = guard; d.mode = null; d.wait = 0;
      // Savunmacının kararı: ilk iki denemede ikisi de görülür, sonrası karışık.
      d.plan = w.tries < 2 ? ((w.tries + w.seed) % 2 ? 'topa' : 'adama') : rand(w) < 0.5 ? 'topa' : 'adama';
      w.players = [me, mate, d];
      w.wing = mate.z >= 0 ? 1 : -1; // boştaki arkadaşın kanadı; pas verilince değişir
    }
    w.ctl = 0;
    const me = w.players[0];
    w.ball = { x: me.x + 0.4, y: 0.7, z: me.z, owner: 0, spin: 0 };
    w.fx.push({ k: 'hazir' });
  }
  /** Pas yolunun f oranındaki noktası, yoldan o metre yana. */
  function lanePoint(a, b, f, o) {
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
    return { x: a.x + dx * f - (dz / l) * o, z: a.z + dz * f + (dx / l) * o };
  }
  function moveTo(p, x, z, speed) {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.06) { p.vx = 0; p.vz = 0; return; }
    const s = Math.min(speed, d * 5);
    p.vx = (dx / d) * s; p.vz = (dz / d) * s;
  }

  // ------------------------------------------------------------------ topun uçuşu
  // Uçuş parçaları: yay (parabol), halka (çemberde dönme). Bitince top serbest düşer.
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
    if (segs[0]?.fx) w.fx.push({ k: segs[0].fx });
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
        if (next?.fx) w.fx.push({ k: next.fx, x: b.x, y: b.y, z: b.z });
        if (!next) { const end = f.end; f.end = null; if (end) end(); }
      }
    } else { // serbest top: yere düşer, seker, yuvarlanır
      f.v.y -= G * DT;
      b.x += f.v.x * DT; b.y += f.v.y * DT; b.z += f.v.z * DT;
      if (b.y < BALL) {
        b.y = BALL;
        if (f.v.y < -1.2) { f.v.y *= -0.55; f.v.x *= 0.75; f.v.z *= 0.75; w.fx.push({ k: 'sekme', x: b.x, z: b.z }); } else f.v.y = 0;
        f.v.x *= 0.985; f.v.z *= 0.985;
      }
    }
    b.spin += Math.hypot(b.x - px, b.z - pz) * 3 * Math.sign(b.x - px || 1);
  }
  /** Top elde: sürerken yere vurur, dururken göğüste/kalçada. */
  function carry(w, p) {
    const b = w.ball, v = Math.hypot(p.vx, p.vz);
    const f = p.face;
    // elin yeri çocuk resimlerinden ölçüldü (ileri, yukarı; metre)
    if (p.act === 'turnike') {
      const L = w.layup, up = clamp((L.t - 0.2) / (LAYUP.top - 0.2), 0, 1);
      b.x = p.x + f * (0.08 + up * 0.36); b.z = p.z + 0.03; b.y = p.y + 0.72 + up * 0.88;
    } else if (v > 0.4) {
      const k = Math.abs(Math.cos(w.t * 7.5));
      b.x = p.x + f * 0.52; b.z = p.z + 0.03; b.y = BALL + k * 0.34;
      if (k < 0.13 && !w.bounced) { w.fx.push({ k: 'sekme', x: b.x, z: b.z }); w.bounced = true; }
      if (k > 0.5) w.bounced = false;
    } else { b.x = p.x + f * 0.35; b.z = p.z + 0.03; b.y = 0.91; }
  }

  // ------------------------------------------------------------------ pas
  function pass(w, kind) {
    const p = w.players[w.ctl], q = w.players[1 - w.ctl], d = w.players[2];
    const dir = q.x >= p.x ? 1 : -1;
    p.face = dir; q.face = -dir; p.vx = p.vz = q.vx = q.vz = 0;
    const from = { x: p.x + dir * 0.4, y: kind === 'gogus' ? CHEST : 0.95, z: p.z };
    // arkadaş koşuyorsa biraz önüne
    const to = { x: q.x - dir * 0.5, y: kind === 'gogus' ? CHEST : 0.8, z: q.z };
    const len = Math.hypot(to.x - from.x, to.z - from.z);
    let segs;
    if (kind === 'gogus') segs = [arc(from, to, len / 8.5, 0.07, 'pas')];
    else {
      const k = 0.7, mid = { x: from.x + (to.x - from.x) * k, y: BALL, z: from.z + (to.z - from.z) * k };
      segs = [arc(from, mid, (len * k) / 8, 0.04, 'pas'), arc(mid, to, (len * (1 - k)) / 7, 0.12, 'sekme')];
    }
    p.act = kind === 'gogus' ? 'pasGogus' : 'pasSektir'; p.t = 0.45;
    q.act = 'tut'; q.t = 1;
    w.pass = { kind, from, to, passed: false, mode: d.mode, guard: d.guard };
    w.phase = 'pas';
    if (w.level === 'iki') w.pass.wing = p.z >= q.z ? 1 : -1;
    fly(w, segs, () => {
      w.ball.owner = q.id; w.flight = null; w.ctl = q.id; q.act = 'tut'; q.t = 0.25;
      w.fx.push({ k: 'tutus', x: q.x, z: q.z });
      if (w.level === 'pas') win(w, 'pas');
      else { w.phase = 'oyun'; w.wing = w.pass.wing; q.face = 1; d.mode = 'topa'; d.wait = 0.6; w.passed = true; }
    });
  }
  /** Top savunmacının hizasından geçerken: gövde her pası keser; eller yalnız kapattığı yükseklikteki pası keser. */
  function interceptCheck(w) {
    const P = w.pass, b = w.ball, d = w.players[2];
    if (w.phase !== 'pas' || !P || P.passed) return;
    const ux = P.to.x - P.from.x, uz = P.to.z - P.from.z, l = Math.hypot(ux, uz) || 1;
    const along = ((b.x - d.x) * ux + (b.z - d.z) * uz) / l;
    if (along < 0) return;
    P.passed = true;
    const side = Math.abs((b.x - d.x) * uz - (b.z - d.z) * ux) / l;
    const behind = ((d.x - P.from.x) * ux + (d.z - P.from.z) * uz) / l < 0.2; // pasın gerisinde kalan savunmacı yetişemez
    if (behind || side > REACH) return;
    const [lo, hi] = ZONE[d.guard];
    let code = null;
    if (w.level === 'iki' && d.mode === 'adama') code = 'E_IKI_TUTULAN'; // arkadaşın önünde bekleyen her pası alır
    else if (side < BODY) code = 'E_PAS_ARADA';
    else if (b.y >= lo && b.y <= hi) code = d.guard === 'yukari' ? 'E_PAS_GOGUS' : 'E_PAS_SEKTIR';
    if (!code) return;
    w.flight = null;
    steal(w, code);
  }
  function steal(w, code) {
    const d = w.players[2];
    w.ball.owner = 2; w.flight = null;
    d.act = 'kap'; d.t = 0.4; d.y = 0;
    for (const p of w.players) if (p.team === 0) { p.vx = 0; p.vz = 0; p.act = 'bekle'; }
    lose(w, code, 'calma');
  }
  function win(w, kind) {
    w.phase = 'kazanc'; w.pt = 0; w.wins++; w.tries++; w.streak++; w.lossRun = 0; w.code = null;
    w.fx.push({ k: 'iyi', what: kind });
    if (w.streak >= target(w)) w.done = true;
  }
  function lose(w, code, kind) {
    w.phase = 'kayip'; w.pt = 0; w.losses++; w.tries++; w.streak = 0; w.lossRun++; w.code = code;
    w.fx.push({ k: 'kayip', what: kind, code });
  }
  const target = (w) => (w.level === 'pas' ? PAS_HEDEF : IKI_HEDEF);

  // ------------------------------------------------------------------ turnike
  function startLayup(w) {
    const p = w.players[w.ctl];
    // iki adım: basıldığı yerden potanın yanındaki sıçrama noktasına
    const side = p.z >= 0 ? 1 : -1;
    const take = { x: Math.min(HOOP.x - 0.85, Math.max(p.x + 0.5, HOOP.x - 1.15)), z: side * Math.min(0.85, Math.max(0.35, Math.abs(p.z))) };
    p.act = 'turnike'; p.t = LAYUP.land; p.face = 1; p.vx = p.vz = 0;
    w.layup = { t: 0, from: { x: p.x, z: p.z }, take, released: false, err: null };
    w.phase = 'turnike';
    w.fx.push({ k: 'adim' });
  }
  function layupStep(w, held) {
    const L = w.layup, p = w.players[w.ctl];
    L.t += DT;
    const k = Math.min(1, L.t / LAYUP.takeoff);
    if (L.t <= LAYUP.takeoff) { p.x = L.from.x + (L.take.x - L.from.x) * k; p.z = L.from.z + (L.take.z - L.from.z) * k; }
    else {
      const a = clamp((L.t - LAYUP.takeoff) / (LAYUP.land - LAYUP.takeoff), 0, 1);
      p.y = 0.75 * 4 * a * (1 - a);
      p.x = L.take.x + a * 0.55;
    }
    if (!L.released) {
      carry(w, p);
      if ((!held && L.t > 0.1) || L.t >= LAYUP.last) release(w);
    }
    if (L.t >= LAYUP.land) { p.y = 0; p.act = 'bekle'; }
  }
  function release(w) {
    const L = w.layup, p = w.players[w.ctl], d = w.players[2], b = w.ball;
    L.released = true;
    L.err = L.t - LAYUP.top;
    const from = { x: b.x, y: b.y, z: b.z }, side = p.z >= 0 ? 1 : -1;
    const blocking = dist(p, d) < 0.95 && d.x > p.x - 0.15;
    if (blocking) {
      d.act = 'blok'; d.t = 0.6;
      fly(w, [arc(from, { x: d.x, y: 1.9, z: d.z }, 0.18, 0, 'carp'), arc({ x: d.x, y: 1.9, z: d.z }, { x: d.x - 1.4, y: 0.9, z: d.z + side * 0.8 }, 0.45, 0.35)], null);
      return lose(w, 'E_IKI_BLOK', 'blok');
    }
    const q = Math.abs(L.err) <= LAYUP.window ? 'iyi' : L.err < 0 ? 'erken' : 'gec';
    const board = { x: HOOP.board - BALL, y: 3.05, z: side * 0.16 };
    const a0 = side * 2.5;
    if (q === 'iyi') {
      // panoya, oradan çembere; çemberin üstünde döner ve içinden düşer
      const on = rimPoint(a0, HOOP.r, HOOP.y + BALL * 0.8);
      const a1 = a0 + side * 5.2;
      fly(w, [
        arc(from, board, 0.4, 0.3, 'at'),
        arc(board, on, 0.2, 0.06, 'pano'),
        roll(a0, a1, HOOP.r, 0.08, HOOP.y + BALL * 0.8, HOOP.y + 0.02, 0.85, 'cember'),
        arc(rimPoint(a1, 0.08, HOOP.y + 0.02), { x: HOOP.x, y: HOOP.y - 0.75, z: 0 }, 0.3, 0, 'file'),
      ], null);
      w.pending = { at: w.t + 1.75 };
    } else if (q === 'erken') {
      const front = { x: HOOP.x - HOOP.r - 0.05, y: HOOP.y + 0.04, z: side * 0.08 };
      fly(w, [
        arc(from, front, 0.46, 0.22, 'at'),
        arc(front, { x: HOOP.x - 1.5, y: 1.9, z: side * 0.6 }, 0.45, 0.55, 'demir'),
      ], null);
      w.pending = { at: w.t + 0.95 };
    } else {
      const high = { x: HOOP.board - BALL, y: 3.35, z: side * 0.28 };
      const back = rimPoint(0.5 * side, HOOP.r, HOOP.y + BALL * 0.8);
      const a1 = 0.5 * side + side * 2.6;
      fly(w, [
        arc(from, high, 0.34, 0.15, 'at'),
        arc(high, back, 0.26, 0.05, 'pano'),
        roll(0.5 * side, a1, HOOP.r, HOOP.r + 0.08, back.y, back.y, 0.5, 'demir'),
        arc(rimPoint(a1, HOOP.r + 0.08, back.y), { x: HOOP.x - 0.8, y: 1.7, z: side * 1.3 }, 0.45, 0.25),
      ], null);
      w.pending = { at: w.t + 1.6 };
    }
    w.pending.q = q;
    w.phase = 'sut';
  }
  function pendingStep(w) {
    const P = w.pending;
    if (!P || w.t < P.at) return;
    w.pending = null;
    if (P.q === 'iyi') { for (const p of w.players) if (p.team === 0) { p.act = 'sevinc'; p.t = 2; p.y = 0; } win(w, 'basket'); }
    else lose(w, P.q === 'erken' ? 'E_TURNIKE_ERKEN' : 'E_TURNIKE_GEC', 'kacti');
  }

  // ------------------------------------------------------------------ kontrol ve savunma
  function control(w, input) {
    const p = w.players[w.ctl];
    const down = (k) => !!input[k] && !w.prev[k];
    let sx = clamp(input.x || 0, -1, 1), sz = clamp(input.z || 0, -1, 1);
    const l = Math.hypot(sx, sz); if (l > 1) { sx /= l; sz /= l; }
    if (w.level === 'pas') { // alıştırmada bir adımlık yer değiştirme: yana açıl
      p.vx = sx * 2.2; p.vz = sz * 2.2;
      p.x = clamp(p.x + p.vx * DT, w.home.x - 0.6, w.home.x + 0.8); p.z = clamp(p.z + p.vz * DT, w.home.z - 1.4, w.home.z + 1.4);
    } else {
      p.vx = sx * RUN; p.vz = sz * RUN;
      p.x = clamp(p.x + p.vx * DT, 0.6, HOOP.x - 0.2); p.z = clamp(p.z + p.vz * DT, -COURT.z, COURT.z);
    }
    if (Math.abs(p.vx) > 0.6) p.face = Math.sign(p.vx);
    if (w.level === 'pas') p.face = 1;
    p.act = Math.hypot(p.vx, p.vz) > 0.3 ? 'sur' : 'bekle';
    carry(w, p);
    if (down('gogus')) return pass(w, 'gogus');
    if (down('sektir')) return pass(w, 'sektir');
    if (w.level === 'iki' && down('turnike')) {
      if (dist(p, HOOP) <= LAYUP.range && p.x < HOOP.x - 0.25) startLayup(w);
      else w.fx.push({ k: 'uzak' });
    }
  }
  function defend(w) {
    const d = w.players[2];
    if (w.phase === 'kayip' || w.phase === 'kazanc') return;
    if (d.wait > 0) { d.wait -= DT; d.vx = d.vz = 0; return; }
    if (w.level === 'pas') {
      if (w.phase !== 'oyun') { d.vx = d.vz = 0; return; }
      const at = lanePoint(w.players[0], w.players[1], d.f, d.o);
      moveTo(d, at.x, clamp(at.z, d.z0 - 0.15, d.z0 + 0.15), 0.55);
    } else {
      const p = w.players[w.ctl], q = w.players[1 - w.ctl];
      d.face = p.x <= d.x + 0.2 ? -1 : 1;
      if (!d.mode) { // top süren yaklaşana kadar geride bekler
        moveTo(d, 8.6, clamp(p.z * 0.35, -1.2, 1.2), 1.6);
        if (p.x > 5.4 && w.phase === 'oyun') { d.mode = d.plan; d.wait = 0.15; w.fx.push({ k: 'karar', what: d.mode }); }
      } else if (w.phase === 'oyun' || w.phase === 'pas') {
        if (w.phase === 'pas') { d.vx = d.vz = 0; return; }
        if (d.mode === 'topa' && w.passed) { // pasla geçildi: arkadan kovalar, yetişemez
          moveTo(d, p.x - 1.4, p.z, 2.4);
        } else if (d.mode === 'topa') { // topla pota arasında kalır, pas yoluna doğru yarım adım kayar
          const hx = HOOP.x - p.x, hz = HOOP.z - p.z, hl = Math.hypot(hx, hz) || 1;
          const mx = q.x - p.x, mz = q.z - p.z, ml = Math.hypot(mx, mz) || 1;
          const near = 0.4, lead = 0.08;
          moveTo(d, p.x + (hx / hl) * near + (mx / ml) * 0.35 + p.vx * lead, p.z + (hz / hl) * near + (mz / ml) * 0.35 + p.vz * lead, 3);
        } else { // arkadaşın pas yolunda, onunla birlikte gider
          const dx = p.x - q.x, dz = p.z - q.z, l = Math.hypot(dx, dz) || 1;
          moveTo(d, Math.min(q.x + (dx / l) * 1.6, q.x - 1.1), q.z + (dz / l) * 1.8, 4); d.face = -1;
        }
      } else if (w.phase === 'turnike' || w.phase === 'sut') {
        d.vx *= 0.9; d.vz *= 0.9;
        if (d.mode === 'adama') { d.vx *= 0.5; d.vz *= 0.5; }
      }
    }
    d.x = clamp(d.x + d.vx * DT, 0.5, HOOP.x - 0.3); d.z = clamp(d.z + d.vz * DT, -COURT.z, COURT.z);
  }
  /** Boştaki arkadaş: öteki kanatta, topun biraz önünde koşar. */
  function support(w) {
    if (w.level !== 'iki' || w.phase === 'kayip' || w.phase === 'kazanc') return;
    const p = w.players[w.ctl], q = w.players[1 - w.ctl];
    if (w.phase === 'pas') return;
    const lane = w.wing * 2.8;
    const x = w.passed ? clamp(p.x - 5, 2, HOOP.x - 4) : clamp(p.x + 2.2, 3.2, HOOP.x - 0.7);
    moveTo(q, x, lane, 3);
    q.x += q.vx * DT; q.z += q.vz * DT;
    q.face = 1;
    q.act = Math.hypot(q.vx, q.vz) > 0.4 ? 'kos' : 'bekle';
  }
  /** Oyuncular üst üste durmaz ve birbirini örtmez: derinlikte yakınlarsa yanda en az bu kadar açıklık. */
  function separate(w) {
    const ps = w.players;
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], c = ps[j];
      if (a.act === 'turnike' || c.act === 'turnike') continue;
      const dx = c.x - a.x, dz = c.z - a.z;
      const duel = (a.id === 2 && w.ball.owner === c.id) || (c.id === 2 && w.ball.owner === a.id); // topu süren ile savunmacı değebilir
      const k = duel ? Math.hypot(dx / 0.82, dz / 1.05) : Math.hypot(dx / 0.95, dz / 1.5);
      if (k >= 1 || k < 1e-3) continue;
      const push = (1 - k) * 0.5;
      const sx = (dx || 0.01) / k - dx, sz = dz / k - dz;
      // elindeki topla duran oyuncu itilmez
      const wa = w.ball.owner === a.id ? 0 : w.ball.owner === c.id ? 1 : 0.5;
      a.x -= sx * wa * push * 2; a.z -= sz * wa * push * 2; c.x += sx * (1 - wa) * push * 2; c.z += sz * (1 - wa) * push * 2;
    }
  }

  function tick(w, input = {}) {
    w.t += DT;
    if (w.fx.length > 60) w.fx.splice(0, w.fx.length - 60);
    for (const p of w.players) if (p.t > 0) { p.t -= DT; if (p.t <= 0 && p.act !== 'turnike') p.act = 'bekle'; }
    const d = w.players[2];
    if (w.phase === 'oyun') {
      control(w, input);
      if (w.phase === 'oyun' && w.level === 'iki' && Math.hypot((w.players[w.ctl].x - d.x) / 0.9, (w.players[w.ctl].z - d.z) / 1.15) < 1 && d.wait <= 0) steal(w, d.mode === 'adama' ? 'E_IKI_USTUNE' : 'E_IKI_ZORLA');
    } else if (w.phase === 'turnike') layupStep(w, input.turnike);
    else if (w.phase === 'sut') { if (w.layup && w.layup.t < LAYUP.land) layupStep(w, false); }
    else if (w.phase === 'kayip') {
      w.pt += DT;
      const p = w.players[w.ctl];
      if (w.layup && w.layup.t < LAYUP.land) layupStep(w, false);
      if (w.ball.owner === 2) { // çalan oyuncu topla uzaklaşır
        if (w.pt > 0.45) { d.face = -1; d.x = Math.max(0.6, d.x - 2.6 * DT); d.vx = -2.6; d.act = 'sur'; carry(w, d); }
        else { w.ball.x += (d.x + d.face * 0.5 - w.ball.x) * 0.4; w.ball.y += (1.05 - w.ball.y) * 0.4; w.ball.z += (d.z + 0.1 - w.ball.z) * 0.4; }
      }
      if (p && p.act !== 'turnike') p.y = 0;
      if (w.pt >= 1.7 && !input.gogus && !input.sektir && !input.turnike) { w.passed = false; setup(w); }
    } else if (w.phase === 'kazanc') {
      w.pt += DT;
      if (w.layup && w.layup.t < LAYUP.land) layupStep(w, false);
      if (w.ball.owner !== null) carry(w, w.players[w.ball.owner]);
      if (!w.done && w.pt >= 1.15) { w.passed = false; setup(w); }
    }
    defend(w);
    support(w);
    if (w.phase !== 'kayip') separate(w);
    ballStep(w);
    interceptCheck(w);
    pendingStep(w);
    w.prev = { ...input };
  }

  /** Görünüm için turnike göstergesi: 0..1 dolum ve altın aralık. */
  function meter(w) {
    if (w.phase !== 'turnike') return null;
    return { k: w.layup.t / LAYUP.last, a: (LAYUP.top - LAYUP.window) / LAYUP.last, b: (LAYUP.top + LAYUP.window) / LAYUP.last };
  }
  const inRange = (w) => w.level === 'iki' && w.phase === 'oyun' && dist(w.players[w.ctl], HOOP) <= LAYUP.range && w.players[w.ctl].x < HOOP.x - 0.25;

  window.BKSAHA = { make, tick, meter, inRange, target, lanePoint, HOOP, COURT, LAYUP, BALL, DT, PAS, IKI, BODY, REACH, ZONE };
})();
