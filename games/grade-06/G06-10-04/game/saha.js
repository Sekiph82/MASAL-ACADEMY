// Takım Menajeri (G06-10-04) — saha benzetimi. DOM yok, belirlenimci: aynı tohum + aynı girdiler = aynı maç.
// Birim metre ve saniye. x: kale çizgisinden kale çizgisine (turkuaz +x yönüne oynar), z: derinlik (+z kameraya yakın).
(() => {
  'use strict';
  const L = 20, W = 11, GOAL = 3, BAR = 2.3, DT = 1 / 60;
  const MATCH_SECONDS = 90, TARGET_GOALS = 3;
  // Rakibin gücü. Takım arkadaşları her zaman "orta" oynar.
  const LEVEL = {
    kolay: { speed: 0.8, steal: 0.35, think: 0.55, reach: 0.75, keeperDelay: 0.34, pressGap: 2.4, aim: 1.1 },
    orta: { speed: 1.0, steal: 1.6, think: 0.18, reach: 1.22, keeperDelay: 0.13, pressGap: 0.3, aim: 0.32 },
    zor: { speed: 1.07, steal: 2.0, think: 0.14, reach: 1.38, keeperDelay: 0.09, pressGap: 0.2, aim: 0.25 },
  };
  const MATE = { speed: 0.95, steal: 0.95, think: 0.25, reach: 1.0, keeperDelay: 0.2, pressGap: 0.8, aim: 0.55 };
  const RUN = 5.2, BURST = 8.4, FRICTION = 4.2, G = 12;
  // Şut göstergesi: GOLD_A'ya dek dolar, GOLD_A–GOLD_B arası altın, sonrası geç kalınmış.
  const GOLD_A = 0.7, GOLD_B = 1.45;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const dir = (s) => (s === 0 ? 1 : -1); // takımın hücum yönü

  function rand(w) {
    w.rng = (w.rng + 0x6d2b79f5) >>> 0;
    let t = w.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const DRILL_KEEPER = { ...LEVEL.kolay, keeperDelay: 0.24, reach: 0.85 };
  const lv = (w, team) => (team === 0 ? MATE : w.drill ? DRILL_KEEPER : LEVEL[w.strength]);

  function player(id, team, keeper, x, z, kid, slot = 0) {
    return { id, slot, team, keeper, x, z, vx: 0, vz: 0, fx: dir(team), fz: 0, act: 'idle', t: 0, cd: 0, think: 0, burst: 0, burstCd: 0, kid, tx: x, tz: z };
  }
  function empty(seed, strength) {
    return {
      size: 4, practice: false,
      rng: (Math.imul(seed >>> 0 || 1, 2654435761) >>> 0), strength, t: 0, clock: MATCH_SECONDS, score: [0, 0], mode: 'play', modeT: 0,
      players: [], ball: { x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, owner: null, last: null, lock: null, lockT: 0, to: null, lift: 0 },
      ctl: null, charge: -1, aim: { z: 0, y: 1 }, prev: {}, fx: [], drill: null, stats: { passes: [0, 0], shots: [0, 0], steals: [0, 0] },
    };
  }

  // ------------------------------------------------------------------ kurulumlar
  // Dizilişler: 2'ye 2, 3'e 3, 4'e 4. İlk oyuncu kaleci, sonuncu başlama vuruşunu yapar.
  const SHAPES = { 2: [[-19, 0], [-3, 0]], 3: [[-19, 0], [-8, -4], [-3, 1]], 4: [[-19, 0], [-8, -5], [-8, 5], [-3, 0]] };
  const HOME = SHAPES[4];
  const homeOf = (w, p) => SHAPES[w.size][p.slot];
  /** o: {practice:true} rakipsiz serbest çalışma (yalnız karşı kaleci). */
  function match(seed, strength, size = 4, o = {}) {
    const w = empty(seed, strength);
    w.size = size; w.practice = !!o.practice;
    for (let team = 0; team < 2; team++) {
      for (let i = 0; i < size; i++) {
        if (w.practice && team === 1 && i > 0) continue;
        const h = SHAPES[size][i];
        w.players.push(player(w.players.length, team, i === 0, h[0] * dir(team), h[1], (i + team * 2) % 4, i));
      }
    }
    w.ctl = size - 1;
    if (w.practice) w.clock = null;
    kickoff(w, 0);
    return w;
  }
  function kickoff(w, team) {
    for (const p of w.players) {
      const h = homeOf(w, p);
      Object.assign(p, { x: h[0] * dir(p.team), z: h[1], vx: 0, vz: 0, fx: dir(p.team), fz: 0, act: 'idle', t: 0, cd: 0, think: 0.6, burst: 0, dv: null });
      delete p.met; delete p.sv;
    }
    const taker = w.practice ? w.players[w.size - 1] : w.players[team * w.size + w.size - 1];
    taker.x = -0.7 * dir(team); taker.z = 0;
    Object.assign(w.ball, { x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, owner: taker.id, last: taker.id, lock: null, lockT: 0, to: null, lift: 0 });
    w.mode = 'play'; w.modeT = 0; w.charge = -1;
    if (w.ctl !== null) w.ctl = team === 0 ? taker.id : w.size - 1;
  }

  // Alıştırmalar. Her tur farklı bir yer / farklı bir durum: aynı görevin kopyası değil.
  const TOUCH_ROUNDS = [
    { from: [-4, 0], mark: [0.5, 0] },
    { from: [2, 3], mark: [5.5, -2] },
    { from: [-2, -3], mark: [-5.5, 2.5], cone: [-3.8, -0.4] },
    { from: [4, -2], mark: [8, 2.5], cone: [6, 0.2] },
    { from: [0, 4], mark: [-4, -1.5], cone: [-2, 1.2] },
  ];
  const SHOT_ROUNDS = [
    { from: [11, 0], keeper: -1.5 },
    { from: [12, 4], keeper: 1.6 },
    { from: [10, -4.5], keeper: -1.3, sway: 0.7 },
    { from: [12.5, 2], keeper: 1.2, sway: 0.9 },
    { from: [9.5, -2], keeper: -1.7 },
  ];
  function drill(seed, id, round) {
    const w = empty(seed + id * 97 + round, 'kolay');
    if (id === 1) {
      const R = TOUCH_ROUNDS[round % TOUCH_ROUNDS.length];
      const me = player(0, 0, false, R.from[0], R.from[1], round % 4);
      me.fx = Math.sign(R.mark[0] - R.from[0]) || 1;
      w.players = [me];
      w.drill = { id, round, stage: 'git', mark: { x: R.mark[0], z: R.mark[1] }, cone: R.cone ? { x: R.cone[0], z: R.cone[1] } : null, result: null, code: null, t: 0 };
    } else {
      const R = SHOT_ROUNDS[round % SHOT_ROUNDS.length];
      const me = player(0, 0, false, R.from[0], R.from[1], round % 4);
      const k = player(1, 1, true, L - 0.9, R.keeper, 2);
      w.players = [me, k];
      w.drill = { id, round, stage: 'nisan', keeper: R.keeper, sway: R.sway || 0, result: null, code: null, t: 0 };
    }
    w.ctl = 0;
    const me = w.players[0];
    Object.assign(w.ball, { x: me.x + me.fx * 0.7, z: me.z, owner: 0, last: 0 });
    w.clock = null;
    return w;
  }

  // ------------------------------------------------------------------ top ve vuruşlar
  function release(w, p, vx, vz, vy, to) {
    const b = w.ball;
    b.owner = null; b.last = p.id; b.lock = p.id; b.lockT = 0.45; b.to = to ?? null;
    b.x = p.x + p.fx * 0.6; b.z = p.z + p.fz * 0.6; b.y = 0.05;
    b.vx = vx; b.vz = vz; b.vy = vy || 0; b.lift = vy > 2 ? 1 : 0;
    p.act = 'kick'; p.t = 0.28;
    w.fx.push({ k: 'kick', x: p.x, z: p.z, s: Math.hypot(vx, vz) });
  }
  /** Noktaya giden hız: yerde sürtünmeyle yavaşlayan top hedefe `end` hızıyla varsın. */
  const groundSpeed = (d, end) => Math.min(19, Math.sqrt(end * end + 2 * FRICTION * d));

  const mates = (w, p) => w.players.filter((q) => q.team === p.team && q.id !== p.id && !q.keeper);
  const foes = (w, team) => w.players.filter((q) => q.team !== team);
  /** (ax,az)-(bx,bz) yolunun rakiplere en yakın mesafesi. */
  function lane(w, team, ax, az, bx, bz) {
    let best = 9;
    const dx = bx - ax, dz = bz - az, len2 = dx * dx + dz * dz || 1;
    for (const q of foes(w, team)) {
      const k = clamp(((q.x - ax) * dx + (q.z - az) * dz) / len2, 0, 1);
      if (k < 0.08) continue;
      best = Math.min(best, Math.hypot(q.x - ax - dx * k, q.z - az - dz * k));
    }
    return best;
  }
  const space = (w, team, x, z) => foes(w, team).reduce((m, q) => Math.min(m, Math.hypot(q.x - x, q.z - z)), 9);

  /** Pas alacak arkadaş: çubuğun gösterdiği yöne en yakın ve yolu en açık olan. */
  function pickMate(w, p, sx, sz) {
    const aimed = Math.hypot(sx, sz) > 0.3;
    const ux = aimed ? sx : p.fx, uz = aimed ? sz : p.fz, ul = Math.hypot(ux, uz) || 1;
    let best = null, score = -1e9;
    for (const q of mates(w, p)) {
      const d = dist(p, q); if (d < 1) continue;
      const cos = ((q.x - p.x) * ux + (q.z - p.z) * uz) / (d * ul);
      const s = cos * (aimed ? 8 : 2) + lane(w, p.team, p.x, p.z, q.x, q.z) * 1.3 + (q.x - p.x) * dir(p.team) * 0.12 - d * 0.08;
      if (s > score) { score = s; best = q; }
    }
    return best;
  }
  function pass(w, p, kind, sx, sz) {
    const q = pickMate(w, p, sx, sz);
    w.stats.passes[p.team]++;
    if (!q) return release(w, p, p.fx * 9, p.fz * 9, 0);
    let tx = q.x + q.vx * 0.35, tz = q.z + q.vz * 0.35;
    if (kind === 'ara') { tx = clamp(q.x + dir(p.team) * 5.5, -L + 2, L - 2); tz = clamp(q.z + q.vz * 0.6, -W + 1, W - 1); }
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1;
    p.fx = dx / d; p.fz = dz / d;
    if (kind === 'havadan') {
      const T = 0.45 + d * 0.045;
      release(w, p, (dx / d) * (d / T), (dz / d) * (d / T), G * T / 2, q.id);
    } else {
      const v = groundSpeed(d, kind === 'ara' ? 2.5 : 5);
      release(w, p, (dx / d) * v, (dz / d) * v, 0, q.id);
      p.act = 'pass';
    }
    q.tx = tx; q.tz = tz;
    w.fx.push({ k: 'ring', x: tx, z: tz });
    if (w.ctl !== null && p.team === 0) w.ctl = q.id;
  }
  /** Şut: gx kale çizgisi; aim.z direk seçimi, aim.y yükseklik; power göstergenin dolduğu süre. */
  function shoot(w, p, aimZ, aimY, held) {
    const gx = L * dir(p.team);
    let speed = 19, z = aimZ, y = aimY, timing = 'gold';
    if (held < GOLD_A) { timing = 'early'; speed = 5.5 + held * 4; y = 0.15; }
    else if (held > GOLD_B) { timing = 'late'; y = aimY + 2.4; z = aimZ * 1.25 + (rand(w) - 0.5) * 2; speed = 20; }
    z += (rand(w) - 0.5) * lv(w, p.team).aim * (p.team === 0 && w.ctl === p.id ? 0.35 : 1);
    const dx = gx - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1;
    const T = d / speed;
    p.fx = dx / d; p.fz = dz / d;
    release(w, p, (dx / d) * speed * 1.04, (dz / d) * speed * 1.04, clamp(y / T + G * T / 2, 0, 11), null);
    w.ball.shot = { team: p.team, timing, t: 0 };
    w.stats.shots[p.team]++;
  }

  /** Taç: top elle, baş üstünden bir arkadaşa atılır. */
  function throwIn(w, p, sx, sz) {
    const q = pickMate(w, p, sx, sz);
    const tx = q ? q.x + q.vx * 0.3 : p.x + p.fx * 5, tz = q ? q.z + q.vz * 0.3 : p.z - Math.sign(p.z) * 4;
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1, T = 0.4 + d * 0.045;
    p.fx = dx / d; p.fz = dz / d; w.hands = null; w.stats.passes[p.team]++;
    release(w, p, (dx / d) * (d / T), (dz / d) * (d / T), G * T / 2 - 1.6 / T, q?.id);
    w.ball.y = 1.6; p.act = 'pass'; p.t = 0.35;
    if (q) { q.tx = tx; q.tz = tz; if (w.ctl !== null && p.team === 0) w.ctl = q.id; }
    w.fx.push({ k: 'throw', x: p.x, z: p.z });
  }
  const inArea = (team, x, z) => (x + L * dir(team)) * dir(team) < 5 && Math.abs(z) < 5.5; // team'in kendi ceza alanı

  // ------------------------------------------------------------------ havadaki top
  /** Oyuncunun yetişebileceği havadaki boş top varsa vuruşun adı: rövaşata, kafa ya da vole. */
  function aerialKind(w, p) {
    const b = w.ball;
    if (b.owner !== null || b.y < 0.45 || b.y > 2.3 || b.lock === p.id || p.keeper) return null;
    if (Math.hypot(b.x - p.x, b.z - p.z) > 1.45 || p.act === 'down' || p.act === 'slide') return null;
    const gx = L * dir(p.team), goalD = Math.hypot(gx - p.x, p.z);
    if (p.fx * dir(p.team) < -0.15 && goalD < 14) return 'rovasata'; // sırtı kaleye dönük: rövaşata
    return b.y > 1.15 ? 'kafa' : 'vole';
  }
  function aerial(w, p, kind, aimZ) {
    const b = w.ball, gx = L * dir(p.team);
    const dx = gx - b.x, dz = aimZ - b.z, d = Math.hypot(dx, dz) || 1;
    const speed = kind === 'kafa' ? 14 : kind === 'vole' ? 18 : 19;
    const T = d / speed;
    b.lock = p.id; b.lockT = 0.45; b.last = p.id; b.to = null; b.lift = 1;
    b.vx = (dx / d) * speed; b.vz = (dz / d) * speed; b.vy = clamp((0.9 - b.y) / T + G * T / 2, -3, 9);
    b.shot = { team: p.team, timing: 'gold', t: 0, kind };
    p.act = kind; p.t = kind === 'rovasata' ? 0.7 : 0.45; p.fx = kind === 'rovasata' ? -dir(p.team) : dx / d; p.fz = kind === 'rovasata' ? 0 : dz / d;
    p.vx *= 0.3; p.vz *= 0.3;
    w.stats.shots[p.team]++;
    w.stats.aerial = (w.stats.aerial || 0) + 1;
    w.fx.push({ k: 'kick', x: p.x, z: p.z, s: speed }, { k: kind, x: p.x, z: p.z });
  }

  // ------------------------------------------------------------------ yapay zekâ
  function moveTo(p, x, z, speed) {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.25) { p.vx *= 0.7; p.vz *= 0.7; return; }
    const s = Math.min(speed, d * 3.2);
    p.vx += ((dx / d) * s - p.vx) * 0.16; p.vz += ((dz / d) * s - p.vz) * 0.16;
  }
  /** Boştaki topun kestirilen yeri. */
  function future(b, t) {
    const v = Math.hypot(b.vx, b.vz);
    const stop = v / FRICTION, k = Math.min(t, stop);
    const d = v * k - FRICTION * k * k / 2;
    return { x: clamp(b.x + (v ? b.vx / v : 0) * d, -L, L), z: clamp(b.z + (v ? b.vz / v : 0) * d, -W, W) };
  }
  function intercept(p, b, speed) {
    for (let t = 0; t <= 2; t += 0.1) { const at = future(b, t); if (Math.hypot(at.x - p.x, at.z - p.z) <= speed * t + 0.5) return { at, t }; }
    const at = future(b, 2); return { at, t: 2 + Math.hypot(at.x - p.x, at.z - p.z) / speed };
  }

  /** Topu olan bilgisayar oyuncusu: şut, pas ya da sürme. */
  function carrier(w, p) {
    const d = dir(p.team), skill = lv(w, p.team);
    if (w.hands?.id === p.id) { p.vx = 0; p.vz = 0; if (w.hands.t > 0.9) throwIn(w, p, d, -p.z / W); return; }
    if (w.pen?.id === p.id) { p.vx = 0; p.vz = 0; if (w.pen.t > 1.2) shoot(w, p, (rand(w) < 0.5 ? -1 : 1) * (1.6 + rand(w)), 0.5 + rand(w), GOLD_A + 0.1); return; }
    const gx = L * d, goalD = Math.hypot(gx - p.x, p.z);
    const keeper = w.players.find((q) => q.team !== p.team && q.keeper);
    const pressure = space(w, p.team, p.x, p.z);
    p.hold = (p.hold || 0) + DT;
    // Topu fazla tutan ya da köşeye sıkışan oyuncu mutlaka bir şey yapar; oyun kilitlenmez.
    if (p.hold > 2.6) {
      p.hold = 0;
      if (goalD < 14) shoot(w, p, (rand(w) - 0.5) * 4, 0.5 + rand(w), GOLD_A + 0.1);
      else pass(w, p, 'pas', d, -p.z / W);
      return;
    }
    if (p.think <= 0) {
      p.think = skill.think + rand(w) * 0.2;
      const open = lane(w, p.team, p.x, p.z, gx, 0);
      if (goalD < 9.5 || (goalD < 13.5 && open > 1.2 && rand(w) < 0.55)) {
        const side = keeper ? (keeper.z > 0 ? -1 : 1) : (rand(w) < 0.5 ? -1 : 1);
        shoot(w, p, side * (1.3 + rand(w) * 1.3), 0.5 + rand(w) * 1.1, GOLD_A + 0.1);
        return;
      }
      const q = pickMate(w, p, 0, 0);
      if (q) {
        const gain = (q.x - p.x) * d, free = space(w, p.team, q.x, q.z), road = lane(w, p.team, p.x, p.z, q.x, q.z);
        if (road > 0.9 && free > 1.6 && (pressure < 2.6 || (gain > 4 && rand(w) < 0.45))) {
          pass(w, p, gain > 3 && rand(w) < 0.35 ? 'ara' : 'pas', (q.x - p.x) / 10, (q.z - p.z) / 10);
          return;
        }
        if (pressure < 1.8 && free > 2.5) { pass(w, p, 'havadan', (q.x - p.x) / 10, (q.z - p.z) / 10); return; }
      }
    }
    // Kaleye doğru sür, en yakın rakipten kaç.
    let tx = gx - d * 6, tz = p.z * 0.35;
    for (const o of foes(w, p.team)) {
      const dx = o.x - p.x, dz = o.z - p.z, od = Math.hypot(dx, dz);
      if (od < 4 && dx * d > -0.5) tz += (dz > 0 ? -1 : 1) * (4 - od) * 1.8;
    }
    moveTo(p, clamp(tx, -L + 1, L - 1), clamp(tz, -W + 0.8, W - 0.8), RUN * skill.speed * 0.9);
  }

  /** Topu olan takımın boştakileri: genişliğe açıl, ileri koş, pas yolu aç. */
  function support(w, p, holder) {
    if (holder.keeper) { const h = homeOf(w, p); moveTo(p, (h[0] + 2) * dir(p.team), h[1] * 1.3, RUN * lv(w, p.team).speed); return; }
    const d = dir(p.team), b = w.ball;
    const rank = mates(w, holder).sort((a, c) => a.z - c.z).findIndex((q) => q.id === p.id);
    const slots = [[6, -6.5], [6, 6.5], [-5, 0]];
    const s = slots[(rank < 0 ? 2 : rank) % 3];
    if (p.think <= 0) {
      p.think = 0.45 + rand(w) * 0.3;
      let best = null, score = -1e9;
      for (let i = 0; i < 7; i++) {
        const x = clamp(b.x + d * s[0] + (i ? (rand(w) - 0.5) * 8 : 0), -L + 2.5, L - 3.5);
        const z = clamp(s[1] + (i ? (rand(w) - 0.5) * 6 : 0), -W + 1, W - 1);
        const v = Math.min(space(w, p.team, x, z), 5) + Math.min(lane(w, p.team, b.x, b.z, x, z), 3) * 1.4 - Math.hypot(x - p.x, z - p.z) * 0.1;
        if (v > score) { score = v; best = [x, z]; }
      }
      p.tx = best[0]; p.tz = best[1];
    }
    moveTo(p, p.tx, p.tz, RUN * lv(w, p.team).speed);
  }

  /** Savunan takım: en yakın oyuncu basar, diğerleri adam tutar (kale tarafında durur). */
  function defend(w, p, holder) {
    const skill = lv(w, p.team), own = -L * dir(p.team);
    if (holder.keeper) { const h = homeOf(w, p); moveTo(p, h[0] * dir(p.team) * 0.8, h[1], RUN * skill.speed); return; }
    const field = w.players.filter((q) => q.team === p.team && !q.keeper);
    const presser = field.filter((q) => q.id !== w.ctl).sort((a, c) => dist(a, holder) - dist(c, holder))[0];
    if (p === presser) {
      const gap = skill.pressGap;
      const gx = own - holder.x, gz = -holder.z, gl = Math.hypot(gx, gz) || 1;
      // Uzaktayken yolunu keser, yanına gelince topa uzanır.
      if (dist(p, holder) < gap + 1.2 && p.cd <= 0) moveTo(p, w.ball.x, w.ball.z, RUN * skill.speed);
      else moveTo(p, holder.x + (gx / gl) * gap, holder.z + (gz / gl) * gap, RUN * skill.speed * (dist(p, holder) > 3 ? 1.08 : 0.9));
      return;
    }
    const others = w.players.filter((q) => q.team !== p.team && !q.keeper && q.id !== holder.id);
    const rank = field.filter((q) => q !== presser).indexOf(p);
    const man = others.sort((a, c) => Math.abs(a.x - own) - Math.abs(c.x - own))[rank];
    if (man) moveTo(p, man.x + (own - man.x) * 0.2, man.z * 0.82 + w.ball.z * 0.08, RUN * skill.speed);
    else moveTo(p, (holder.x + own) / 2, holder.z / 2, RUN * skill.speed);
  }

  // Kalecinin gövdesi direklerin arasında kalır; köşeye kolları uzanır.
  const KEEP = GOAL - 0.8;
  // Kaleci kale çizgisinin en çok 0,3 m önünde durur; şutu bu düzlemde, eliyle karşılar.
  const PLANE = 0.3;
  const corner = (z) => clamp(z, -GOAL + 0.15, GOAL - 0.15);
  const hold = (p) => { if (p.keeper) p.z = clamp(p.z, -KEEP, KEEP); };
  /** YALNIZ GÖRÜNTÜ (p.sv): şut çıkar çıkmaz kaleci havalanır, top çizgiye vardığında tam uzanmış olur. Kurallar
   *  (hareket, yetişme, kurtarma şansı) p.dv ve p.z ile eskisi gibi işler; bu alanı hiç okumaz.
   *  left: topun kaleci çizgisine kalan süresi, z/y: oradaki yeri, reach: kalecinin yetiştiği uzaklık (0: yetişmiyor). */
  function showDive(w, p, left, z, y, saved) {
    const dz = z - p.z;
    if (Math.abs(dz) <= 0.45 && y <= 1.2) { p.sv = null; return; } // ayakta tutuş: havalanmaz
    const side = Math.sign(dz) || 1;
    // yetişemeyeceği topta eller topun biraz gerisinde kalır
    p.sv = { at: w.t, T: left, side, high: y > 0.9, hy: clamp(y, 0.3, BAR - 0.3), hz: corner(saved ? z : z - side * 0.7) };
  }
  function keeperAI(w, p) {
    const b = w.ball, skill = lv(w, p.team), own = -L * dir(p.team), line = own + dir(p.team) * PLANE;
    if (b.owner === p.id) {
      p.vx = 0; p.vz = 0; p.fx = dir(p.team); p.fz = 0;
      if (p.think <= 0 && !w.drill) { pass(w, p, rand(w) < 0.5 ? 'havadan' : 'pas', dir(p.team), rand(w) - 0.5); }
      return;
    }
    if (w.drill) { // alıştırmada kaleci söylenen yerde durur / hafif sallanır
      const tz = w.drill.keeper + Math.sin(w.t * 2.1) * w.drill.sway;
      if (!b.shot) { moveTo(p, line, tz, 3); return; }
    }
    const coming = b.owner === null && b.vx * -dir(p.team) > 6 && Math.abs(b.x - own) < 17;
    const t = coming ? Math.max(0, (line - b.x) / b.vx) : 0, z = b.z + b.vz * t;
    if (coming && b.shot && Math.abs(z) <= GOAL + 0.2 && (!p.sv || w.t - p.sv.at > b.shot.t + 0.05)) { // bu şut için ilk bakış
      const travel = Math.min(Math.abs(clamp(z, -KEEP, KEEP) - p.z), 6.4 * skill.reach * Math.max(0, t - Math.max(0, skill.keeperDelay - b.shot.t)));
      showDive(w, p, t, z, b.y + b.vy * t - (G / 2) * t * t, Math.abs(z - p.z) - travel < 0.95 * skill.reach);
    }
    if (coming && b.shot && b.shot.t > skill.keeperDelay && Math.abs(z) <= GOAL + 0.2) { // dışarı giden topa atlamaz
      const dz = clamp(z, -KEEP, KEEP) - p.z;
      const v = 6.4 * skill.reach;
      p.vz = clamp(dz / DT, -v, v); p.vx = 0;
      if (Math.abs(dz) > 0.6) {
        p.act = 'dive'; p.t = 0.2;
        // uzanışın resmi: hangi yana, alçak mı yüksek mi (topun çizgideki tahmini yüksekliği)
        const y = clamp(b.y + b.vy * t - (G / 2) * t * t, 0.3, BAR - 0.3);
        if (!p.dv || w.t - p.dv.at > 1.2) p.dv = { at: w.t, side: Math.sign(dz), high: y > 0.9, hy: y, hz: corner(z) };
      }
      return;
    }
    if (p.dv && w.t - p.dv.at < 0.95) { p.vx = 0; p.vz = 0; return; } // uzanıştan sonra yerden kalkar
    if (b.owner === null && Math.abs(b.x - own) < 5 && Math.abs(b.z) < GOAL && Math.hypot(b.vx, b.vz) < 5) { moveTo(p, b.x, b.z, 5); return; }
    moveTo(p, line, clamp(b.z * 0.42, -GOAL + 0.6, GOAL - 0.6), 3.4 * skill.speed);
  }

  function think(w) {
    const b = w.ball, holder = b.owner === null ? null : w.players[b.owner];
    let chasers = [];
    if (!holder) {
      for (const team of [0, 1]) {
        const field = w.players.filter((p) => p.team === team && !p.keeper);
        if (!field.length) continue;
        if (b.to !== null && w.players[b.to].team === team) chasers.push(b.to);
        else chasers.push(field.map((p) => ({ p, t: intercept(p, b, RUN).t })).sort((a, c) => a.t - c.t)[0].p.id);
      }
    }
    for (const p of w.players) {
      if (p.think > 0) p.think -= DT;
      if (p.id === w.ctl || p.act === 'slide' || p.act === 'down') continue;
      if (w.pen && p.id !== w.pen.id && !p.keeper) { p.vx *= 0.7; p.vz *= 0.7; continue; } // penaltıda herkes bekler
      // Kaleye yakın havadaki topa bilgisayar oyuncusu gelişine vurur.
      if (!holder && !w.drill && Math.abs(L * dir(p.team) - p.x) < 12) { const kind = aerialKind(w, p); if (kind) { aerial(w, p, kind, (rand(w) - 0.5) * 4); continue; } }
      if (p.keeper) { keeperAI(w, p); continue; }
      if (holder === p) carrier(w, p);
      else if (holder) (holder.team === p.team ? support : defend)(w, p, holder);
      else if (chasers.includes(p.id)) { const i = intercept(p, b, RUN * lv(w, p.team).speed); moveTo(p, i.at.x, i.at.z, RUN * lv(w, p.team).speed); }
      else {
        const lead = b.last === null ? 0 : w.players[b.last].team;
        const h = homeOf(w, p);
        const x = clamp(b.x + dir(p.team) * (p.team === lead ? 3 + h[1] * 0.2 : -5), -L + 2, L - 2);
        moveTo(p, x, h[1] + b.z * 0.25, RUN * lv(w, p.team).speed * 0.85);
      }
    }
  }

  // ------------------------------------------------------------------ çocuğun oyuncusu
  /** girdi: {x, z, pas, ara, havadan, sut, hiz} — basılı tutulan düğmeler true. */
  function control(w, input) {
    if (w.ctl === null) return;
    const p = w.players[w.ctl], b = w.ball, prev = w.prev;
    const down = (k) => !!input[k] && !prev[k];
    let sx = input.x || 0, sz = input.z || 0;
    const sl = Math.hypot(sx, sz); if (sl > 1) { sx /= sl; sz /= sl; }
    const mine = b.owner === p.id;
    if (down('sut') && !mine && !w.drill) { const kind = aerialKind(w, p); if (kind) return aerial(w, p, kind, clamp(sz * 2.4, -GOAL + 0.5, GOAL - 0.5)); }
    const teamHasBall = b.owner !== null && w.players[b.owner].team === 0;
    if (p.act === 'slide' || p.act === 'down') return;
    if (w.hands?.id === p.id) { // taçta elindeyken yalnız atılır
      p.vx = 0; p.vz = 0;
      if (down('pas') || down('ara') || down('havadan') || down('sut') || w.hands.t > 6) throwIn(w, p, sx, sz);
      return;
    }
    if (w.pen?.id === p.id) { p.vx = 0; p.vz = 0; if (w.charge < 0) { if (down('sut')) { w.charge = 0; w.aim = { z: 0, y: 1 }; } else if (w.pen.t > 6) shoot(w, p, 1.8, 1, GOLD_A + 0.1); if (w.charge < 0) return; } }
    if (w.charge >= 0) {
      if (!mine) w.charge = -1;
      else {
        w.charge += DT * (w.drill ? 0.85 : 1);
        w.aim.z = clamp(w.aim.z + sz * DT * 6, -GOAL + 0.35, GOAL - 0.35);
        w.aim.y = clamp(w.aim.y + sx * dir(0) * DT * 2.5, 0.35, 1.9);
        p.vx *= 0.85; p.vz *= 0.85;
        const gz = w.aim.z - p.z, gx = L - p.x, gl = Math.hypot(gx, gz) || 1; p.fx = gx / gl; p.fz = gz / gl;
        if (!input.sut) { shoot(w, p, w.aim.z, w.aim.y, w.charge); w.charge = -1; }
        return;
      }
    }
    const speed = p.burst > 0 ? BURST : RUN * (mine ? 0.93 : 1);
    if (sl > 0.15) { p.vx += (sx * speed - p.vx) * 0.22; p.vz += (sz * speed - p.vz) * 0.22; }
    else if (p.burst > 0) { p.vx += (p.fx * speed - p.vx) * 0.22; p.vz += (p.fz * speed - p.vz) * 0.22; } // çubuk bırakılsa da atak baktığı yöne sürer
    else {
      p.vx *= 0.8; p.vz *= 0.8;
      // Sana pas geliyorsa ve çubuğa dokunmuyorsan oyuncun topa kendisi gider.
      if (b.owner === null && b.to === p.id) { const i = intercept(p, b, RUN); moveTo(p, i.at.x, i.at.z, RUN * 0.9); }
    }
    if (down('hiz') && p.burstCd <= 0) { p.burst = 0.75; p.burstCd = 1.6; w.fx.push({ k: 'burst', x: p.x, z: p.z, ball: mine }); }
    if (mine) {
      if (down('pas')) pass(w, p, 'pas', sx, sz);
      else if (down('ara')) pass(w, p, 'ara', sx, sz);
      else if (down('havadan')) pass(w, p, 'havadan', sx, sz);
      else if (down('sut') && !(w.drill && w.drill.id === 1)) { w.charge = 0; w.aim = { z: 0, y: 1 }; }
    } else if (!teamHasBall) {
      const target = b.owner !== null ? w.players[b.owner] : b;
      if (input.pas) moveTo(p, target.x, target.z, RUN); // baskı: basılı tutunca topa yaklaş
      if (down('ara')) slide(w, p, sl > 0.15 ? sx : target.x - p.x, sl > 0.15 ? sz : target.z - p.z);
      if (down('sut') && b.owner !== null && dist(p, target) < 1.7 && p.cd <= 0) { // ayak uzat
        p.cd = 0.9; p.act = 'kick'; p.t = 0.25;
        if (rand(w) < 0.55) loose(w, target, p);
      }
      if (down('havadan')) switchPlayer(w);
    } else if (down('havadan')) switchPlayer(w);
  }
  function switchPlayer(w) {
    const list = w.players.filter((p) => p.team === 0 && !p.keeper && p.id !== w.ctl).sort((a, c) => dist(a, w.ball) - dist(c, w.ball));
    if (list.length) w.ctl = list[0].id;
  }
  function slide(w, p, dx, dz) {
    const d = Math.hypot(dx, dz) || 1;
    p.fx = dx / d; p.fz = dz / d; p.vx = p.fx * 10; p.vz = p.fz * 10; p.act = 'slide'; p.t = 0.42; p.hit = false;
    w.fx.push({ k: 'slide', x: p.x, z: p.z });
  }
  function loose(w, from, by) {
    const b = w.ball;
    b.owner = null; b.to = null; b.last = by.id; b.lock = from.id; b.lockT = 0.5; b.shot = null;
    const a = Math.atan2(by.fz, by.fx) + (rand(w) - 0.5);
    b.vx = Math.cos(a) * 6; b.vz = Math.sin(a) * 6; b.y = 0.05; b.vy = 0;
    w.stats.steals[by.team]++;
    w.fx.push({ k: 'tackle', x: from.x, z: from.z });
  }

  // ------------------------------------------------------------------ fizik
  function physics(w) {
    const b = w.ball;
    for (const p of w.players) {
      if (p.burst > 0) p.burst -= DT;
      if (p.burstCd > 0) p.burstCd -= DT;
      if (p.cd > 0) p.cd -= DT;
      if (p.t > 0) p.t -= DT;
      if (p.t <= 0 && p.act !== 'idle' && p.act !== 'run') {
        if (p.act === 'slide') { p.act = 'down'; p.t = 0.35; p.vx = 0; p.vz = 0; } else p.act = 'idle';
      }
      // Şut alıştırmasında kaleye altı adımdan fazla yaklaşılmaz: gol şutla atılır.
      p.x = clamp(p.x + p.vx * DT, -L - 0.8, w.drill?.id === 4 && !p.keeper ? L - 6 : L + 0.8); p.z = clamp(p.z + p.vz * DT, -W - 0.6, W + 0.6);
      const v = Math.hypot(p.vx, p.vz);
      if (p.act === 'idle' || p.act === 'run') {
        p.act = v > 0.7 ? 'run' : 'idle';
        if (v > 0.7 && !(w.charge >= 0 && p.id === w.ctl)) { p.fx = p.vx / v; p.fz = p.vz / v; }
      }
    }
    // Oyuncular iç içe geçmesin.
    for (let i = 0; i < w.players.length; i++) for (let j = i + 1; j < w.players.length; j++) {
      const a = w.players[i], c = w.players[j], dx = c.x - a.x, dz = c.z - a.z, d = Math.hypot(dx, dz);
      const gap = w.ball.owner === a.id || w.ball.owner === c.id ? 0.8 : 1.15;
      if (d < gap && d > 0.001) { const k = (gap - d) / 2 / d; a.x -= dx * k; a.z -= dz * k; c.x += dx * k; c.z += dz * k; }
    }
    w.players.forEach(hold);
    // taçı atan ya da penaltıyı kullanan top elinden çıkana kadar korunur
    if (w.hands) { if (b.owner !== w.hands.id) w.hands = null; else w.hands.t += DT; }
    if (w.pen) { if (b.owner !== w.pen.id) w.pen = null; else w.pen.t += DT; }
    // Kayarak müdahale: önce topa gelirse temiz, önce rakibe gelirse faul.
    for (const p of w.players) {
      if (p.act !== 'slide' || p.hit) continue;
      if (b.y < 0.6 && Math.hypot(b.x - p.x, b.z - p.z) < 1.0) {
        p.hit = true;
        const holder = b.owner === null ? null : w.players[b.owner];
        if (!holder || holder.team !== p.team) loose(w, holder || p, p);
        continue;
      }
      const foe = foes(w, p.team).find((q) => dist(p, q) < 0.8);
      if (foe) { p.hit = true; foul(w, p, foe); }
    }
    if (b.lockT > 0) { b.lockT -= DT; if (b.lockT <= 0) b.lock = null; }
    if (b.shot) b.shot.t += DT;
    if (b.owner !== null) {
      const p = w.players[b.owner];
      const v = Math.hypot(p.vx, p.vz);
      const reach = 0.55 + (v > 1 ? Math.abs(Math.sin(w.t * 9)) * (p.burst > 0 ? 0.45 : 0.2) : 0);
      const tx = p.x + p.fx * reach, tz = p.z + p.fz * reach;
      b.x += (tx - b.x) * 0.45; b.z += (tz - b.z) * 0.45; b.y = 0; b.vx = p.vx; b.vz = p.vz; b.vy = 0; b.shot = null;
      // Rakip yakınsa topu kapabilir.
      // Kalecinin elindeki top alınmaz.
      if (w.hands) { b.x = p.x; b.z = p.z + 0.03; b.y = 1.6; b.vx = 0; b.vz = 0; }
      for (const q of p.keeper || w.hands || w.pen ? [] : foes(w, p.team)) {
        if (q.keeper || q.act === 'down' || q.act === 'slide' || q.cd > 0 || q.id === w.ctl) continue;
        if (Math.hypot(q.x - b.x, q.z - b.z) < 0.85) {
          const chance = lv(w, q.team).steal * DT * (p.burst > 0 ? 0.3 : 1);
          if (rand(w) < chance) { q.cd = 1; q.fx = (b.x - q.x) || q.fx; const l = Math.hypot(q.fx, q.fz) || 1; q.fx /= l; q.fz /= l; loose(w, p, q); break; }
        }
      }
    } else {
      b.x += b.vx * DT; b.z += b.vz * DT;
      if (b.y > 0 || b.vy > 0) {
        b.vy -= G * DT; b.y += b.vy * DT;
        if (b.y <= 0) { b.y = 0; if (b.vy < -2.5) { b.vy = -b.vy * 0.42; b.vx *= 0.75; b.vz *= 0.75; w.fx.push({ k: 'bounce', x: b.x, z: b.z }); } else b.vy = 0; }
      } else {
        const v = Math.hypot(b.vx, b.vz), nv = Math.max(0, v - FRICTION * DT);
        if (v > 0) { b.vx *= nv / v; b.vz *= nv / v; }
      }
      // Topu al.
      let got = null, near = 9;
      for (const p of w.players) {
        if (p.id === b.lock || p.act === 'down' || p.act === 'slide') continue;
        const save = p.keeper && b.shot;
        if (save && (b.x - (-L + PLANE) * dir(p.team)) * dir(p.team) > 0.2) continue; // top daha kalecinin düzlemine gelmedi
        const d = save ? Math.abs(p.z - b.z) : Math.hypot(p.x - b.x, p.z - b.z);
        const reach = save ? 0.95 * lv(w, p.team).reach : p.id === b.to ? 1.05 : 0.8;
        const height = p.keeper ? BAR - 0.1 : p.id === b.to ? 1.5 : 0.9;
        if (d < reach && b.y < height && d < near) { near = d; got = p; }
      }
      if (got) {
        const fast = Math.hypot(b.vx, b.vz);
        if (got.keeper && b.shot) { // eldivenler topun olduğu yere gider
          const dz = b.z - got.z, dive = Math.abs(dz) > 0.45 || b.y > 1.2, old = got.dv && w.t - got.dv.at < 0.9 ? got.dv : null;
          got.dv = dive || old ? { at: old ? old.at : w.t - 0.1, side: old ? old.side : Math.sign(dz) || 1, high: b.y > 0.9, hy: b.y, hz: corner(b.z), met: w.t } : null;
          got.met = w.t;
          if (got.sv && w.t - got.sv.at < 1.5) { got.sv.met = w.t; got.sv.hz = corner(b.z); } // havalandıysa o uzanışla tutar
        }
        if (got.keeper && b.shot && fast > 17 && rand(w) < 0.4) { // çeler
          b.vx = -b.vx * 0.3; b.vz = (b.z - got.z >= 0 ? 1 : -1) * 7; b.vy = 3; b.lock = got.id; b.lockT = 0.5; b.last = got.id;
          if (got.sv) delete got.sv.met; // çelinen top kucakta çizilmez
          w.fx.push({ k: 'save', x: got.x, z: got.z }); b.shot.saved = true;
        } else if (!got.keeper && b.shot && fast > 14 && rand(w) < 0.5) { // bloklar
          b.vx = -b.vx * 0.25; b.vz = (rand(w) - 0.5) * 6; b.lock = got.id; b.lockT = 0.4; b.last = got.id; b.shot = null;
        } else {
          if (b.shot && got.keeper) { w.fx.push({ k: 'save', x: got.x, z: got.z }); got.think = 1.1; if (w.drill) w.drill.saved = true; }
          b.owner = got.id; b.last = got.id; b.to = null; b.shot = null; b.y = 0; got.hold = 0;
          if (!got.keeper && fast > 2) { got.act = 'receive'; got.t = 0.2; }
          if (got.keeper) got.think = 1.1; else got.think = Math.max(got.think, lv(w, got.team).think);
          if (w.ctl !== null && got.team === 0 && !got.keeper) w.ctl = got.id;
          if (w.ctl !== null && got.team === 1 && !w.drill) switchPlayerToNearest(w);
          w.fx.push({ k: 'trap', x: got.x, z: got.z });
        }
      }
    }
  }
  function switchPlayerToNearest(w) {
    const list = w.players.filter((p) => p.team === 0 && !p.keeper).sort((a, c) => dist(a, w.ball) - dist(c, w.ball));
    if (list.length && dist(w.players[w.ctl], w.ball) > dist(list[0], w.ball) + 3) w.ctl = list[0].id;
  }
  function foul(w, by, on) {
    w.fx.push({ k: 'foul', x: on.x, z: on.z });
    on.act = 'down'; on.t = 0.8; on.vx = 0; on.vz = 0;
    dead(w, on.team, on.x, on.z, inArea(by.team, on.x, on.z) ? 'penalti' : 'faul');
  }
  /** Top oyun dışı / faul: kısa bir duraklama, sonra `team` kullanır. */
  function dead(w, team, x, z, why) {
    if (w.mode !== 'play') return;
    w.mode = why; w.modeT = 1.0; w.charge = -1;
    w.restart = why === 'penalti' ? { team, x: dir(team) * (L - 4), z: 0, why } : { team, x: clamp(x, -L + 0.3, L - 0.3), z: clamp(z, -W + 0.2, W - 0.2), why };
    w.hands = null; w.pen = null;
    Object.assign(w.ball, { owner: null, vx: 0, vz: 0, vy: 0, y: 0, to: null, shot: null });
  }
  function restart(w) {
    const r = w.restart, b = w.ball;
    let taker;
    if (r.why === 'kale') taker = w.players.find((p) => p.team === r.team && p.keeper);
    else taker = w.players.filter((p) => p.team === r.team && !p.keeper).sort((a, c) => dist(a, r) - dist(c, r))[0];
    // serbest çalışmada karşı takımda yalnız kaleci vardır
    taker ??= w.players.find((p) => p.team === r.team);
    taker.x = r.x; taker.z = r.z; taker.vx = 0; taker.vz = 0; taker.act = 'idle'; taker.think = 0.9;
    for (const q of foes(w, r.team)) { const d = dist(q, r); if (d < 3.5) { q.x = clamp(r.x + (q.x - r.x || 0.1) / (d || 1) * 3.5, -L, L); q.z = clamp(r.z + (q.z - r.z) / (d || 1) * 3.5, -W, W); } }
    Object.assign(b, { x: r.x, z: r.z, y: 0, owner: taker.id, last: taker.id, lock: null });
    if (r.why === 'tac') { w.hands = { id: taker.id, t: 0 }; b.y = 1.6; }
    if (r.why === 'penalti') { // kaleci çizgide, öbür herkes ceza alanının dışında ve topun gerisinde
      w.pen = { id: taker.id, t: 0 }; taker.x = r.x - dir(r.team) * 0.7; taker.fx = dir(r.team); taker.fz = 0;
      for (const q of w.players) {
        if (q.id === taker.id) continue;
        if (q.keeper) { if (q.team !== r.team) { q.x = dir(r.team) * (L - PLANE); q.z = 0; q.dv = null; q.sv = null; } continue; }
        q.x = dir(r.team) * Math.min(q.x * dir(r.team), L - 7); q.vx = 0; q.vz = 0; q.act = 'idle';
      }
    }
    w.mode = 'play'; w.restart = null;
    if (w.ctl !== null && r.team === 0 && !taker.keeper) w.ctl = taker.id;
  }
  function bounds(w) {
    const b = w.ball;
    if (w.mode !== 'play' || w.hands) return; // taçta atan oyuncu çizgide durur: top elindeyken dışarı sayılmaz
    const lastTeam = b.last === null ? 0 : w.players[b.last].team;
    if (Math.abs(b.x) > L) {
      const side = Math.sign(b.x), scorer = side > 0 ? 0 : 1;
      if (Math.abs(b.z) < GOAL && b.y < BAR) {
        w.score[scorer]++; w.mode = 'gol'; w.modeT = 2.6; w.scorer = scorer;
        b.owner = null; b.shot = null; b.x = side * (L + 0.9); b.vx = 0; b.vz = 0; b.vy = 0;
        w.fx.push({ k: 'goal', x: b.x, z: b.z, team: scorer });
        for (const k of w.players) {
          if (!k.keeper || k.team === scorer) continue;
          k.act = 'beaten'; k.vx = 0; k.vz = 0; // yerde, topa bakar
          const v = k.dv;
          if (v && Math.abs(b.z - v.hz) < 1.1) { v.hz = corner(b.z - v.side * 1.3); v.hy = Math.min(v.hy, 0.5); } // eller topu belli biçimde kaçırır
          if (v) v.met = undefined;
          if (k.sv) delete k.sv.met;
        }
        return;
      }
      const defending = side > 0 ? 1 : 0;
      if (lastTeam === defending) dead(w, 1 - defending, side * (L - 0.4), Math.sign(b.z || 1) * (W - 0.3), 'korner');
      else dead(w, defending, side * (L - 3), 0, 'kale');
    } else if (Math.abs(b.z) > W) dead(w, 1 - lastTeam, b.x, b.z, 'tac');
  }

  // ------------------------------------------------------------------ alıştırma koşulları
  function judge(w) {
    const D = w.drill, me = w.players[0], b = w.ball;
    if (D.result) return;
    D.t += DT;
    const done = (result, code) => { D.result = result; D.code = code || null; w.charge = -1; };
    if (D.id === 1) {
      if (Math.abs(b.z) > W || Math.abs(b.x) > L || (b.owner === null && Math.hypot(me.x - b.x, me.z - b.z) > 3.5)) return done('fail', 'E_TOP_KACTI');
      if (D.cone && Math.hypot(b.x - D.cone.x, b.z - D.cone.z) < 0.75) return done('fail', 'E_KONI');
      if (D.stage === 'git' && b.owner === me.id && Math.hypot(me.x - D.mark.x, me.z - D.mark.z) < 1.3) { D.stage = 'hiz'; w.fx.push({ k: 'mark', x: D.mark.x, z: D.mark.z }); }
      else if (D.stage === 'hiz' && b.owner === me.id && me.burst > 0 && Math.hypot(me.vx, me.vz) > RUN * 1.15) done('ok');
    } else {
      if (D.stage === 'nisan' && w.mode !== 'play') return done('fail', 'E_SUT_AUT');
      if (D.stage === 'nisan' && b.shot) { D.stage = 'ucus'; D.timing = b.shot.timing; D.aimZ = w.aim.z; D.flight = 0; }
      if (D.stage === 'ucus') {
        D.flight += DT;
        const late = () => (D.timing === 'late' ? 'E_SUT_GEC' : D.timing === 'early' ? 'E_SUT_ERKEN' : null);
        if (w.mode === 'gol') return done('ok');
        if (D.saved || b.shot?.saved) return done('fail', late() || 'E_SUT_KALECI');
        if (w.mode !== 'play') return done('fail', late() || 'E_SUT_AUT');
        if (D.flight > 2.2) return done('fail', late() || 'E_SUT_AUT');
      }
    }
  }

  /** Bir adım (1/60 sn). girdi boş bırakılırsa oyuncu yerinde durur. */
  function tick(w, input = {}) {
    w.t += DT;
    if (w.fx.length > 40) w.fx.splice(0, w.fx.length - 40);
    if (w.mode === 'son') return;
    if (w.mode !== 'play') {
      w.modeT -= DT;
      for (const p of w.players) {
        p.vx *= 0.85; p.vz *= 0.85;
        if (w.mode === 'gol' && p.team === w.scorer) { p.act = 'joy'; p.t = 0.3; }
        p.x += p.vx * DT; p.z += p.vz * DT;
        hold(p);
      }
      if (w.mode === 'gol') { // top fileden aşağı düşer; maçta sonra ağır ağır dışarı yuvarlanır
        const b = w.ball, side = Math.sign(b.x) || 1;
        if (b.y > 0 || b.vy > 0) {
          b.vy -= G * DT; b.y = Math.max(0, b.y + b.vy * DT);
          if (b.y === 0) { if (b.vy < -2) { b.vy *= -0.4; w.fx.push({ k: 'bounce', x: b.x, z: b.z }); } else b.vy = 0; }
        } else if (!w.drill && w.modeT < 1.2) b.vx = Math.abs(b.x) > L - 1.6 ? -side * 1.5 * Math.min(1, w.modeT) : 0;
        b.x += b.vx * DT;
      }
      if (w.drill) judge(w);
      else {
        if (w.clock !== null && w.mode !== 'gol') w.clock -= DT;
        if (w.modeT <= 0) {
          if (w.mode === 'gol') {
            if (!w.practice && (w.score[w.scorer] >= TARGET_GOALS || w.clock <= 0)) w.mode = 'son';
            else kickoff(w, 1 - w.scorer);
          } else restart(w);
        }
      }
      w.prev = { ...input };
      return;
    }
    if (w.clock !== null) { w.clock -= DT; if (w.clock <= 0) { w.clock = 0; w.mode = 'son'; return; } }
    if (w.drill?.result) { for (const p of w.players) { p.vx *= 0.8; p.vz *= 0.8; } }
    else { control(w, input); think(w); }
    physics(w);
    bounds(w);
    if (w.drill) judge(w);
    w.prev = { ...input };
  }

  window.SAHA = { showDive, SHAPES, aerialKind, L, W, GOAL, BAR, DT, GOLD_A, GOLD_B, MATCH_SECONDS, TARGET_GOALS, match, drill, tick, pickMate, lane, space };
})();
