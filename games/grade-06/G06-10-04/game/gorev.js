// Takım Menajeri — 2, 3, 5–20. seviyelerin durumları. DOM yok, belirlenimci.
// Burada sayılan şey KARARdır (kime, nereye, ne zaman, neden); doğru karar verilince hareketi oyun yapar.
// Konumlar: x kaleden kaleye (+x hücum yönü), z derinlik (+z kameraya yakın).
(() => {
  'use strict';
  const DT = 1 / 60, L = 20, W = 11, GOAL = 3;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // ------------------------------------------------------------------ dünya
  // Oyuncu yeri: [x,z] ya da {a:[x,z], b:[x,z], T:saniye, wait:saniye, once:true}
  function body(id, team, spec, kid, keeper = false) {
    const path = Array.isArray(spec) ? null : spec;
    const at = path ? path.a : spec;
    return { id, slot: 0, team, keeper, x: at[0], z: at[1], vx: 0, vz: 0, fx: team === 0 ? 1 : -1, fz: 0, act: 'idle', t: 0, cd: 0, burst: 0, burstCd: 0, kid, path };
  }
  function make(no, round, V) {
    const players = [body(0, 0, V.me, 0)];
    for (const m of V.mates || []) players.push(body(players.length, 0, m, players.length % 4));
    for (const f of V.foes || []) players.push(body(players.length, 1, f, (players.length + 2) % 4));
    if (V.keeper !== undefined) players.push(body(players.length, 1, [L - 0.3, V.keeper], 2, true));
    if (V.keepers) for (const [t, x] of [[0, -L + 0.3], [1, L - 0.3]]) players.push(body(players.length, t, [x, 0], t ? 2 : 0, true));
    const me = players[0];
    return {
      size: 4, practice: false, t: 0, clock: null, score: [0, 0], mode: 'play', modeT: 0, players, ctl: 0, charge: -1, aim: { z: 0, y: 1 }, prev: {}, fx: [], stats: { passes: [0, 0], shots: [0, 0], steals: [0, 0] },
      ball: { x: me.x + 0.7, z: me.z, y: 0, vx: 0, vz: 0, vy: 0, owner: 0, last: 0, lock: null, lockT: 0, to: null, lift: 0 },
      drill: { id: 'g', no, round, step: 0, t: 0, sel: null, result: null, code: null, note: null, flight: null, pathT: 0, V, data: {} },
    };
  }
  const team = (w, t) => w.players.filter((p) => p.team === t && !p.keeper);
  const mates = (w) => team(w, 0).filter((p) => p.id !== w.ball.owner);
  const foes = (w) => team(w, 1);
  const owner = (w) => (w.ball.owner === null ? null : w.players[w.ball.owner]);
  /** a→b yoluna en yakın rakip ve uzaklığı. */
  function block(w, a, b) {
    let best = 9, who = null;
    const dx = b.x - a.x, dz = b.z - a.z, len2 = dx * dx + dz * dz || 1;
    for (const q of foes(w)) {
      const k = clamp(((q.x - a.x) * dx + (q.z - a.z) * dz) / len2, 0, 1);
      if (k < 0.08) continue;
      const d = Math.hypot(q.x - a.x - dx * k, q.z - a.z - dz * k);
      if (d < best) { best = d; who = q; }
    }
    return { d: best, who };
  }
  const OPEN = 1.35; // pas yolu bu kadar açıksa savunmacı yetişemez
  const lane = (w, a, b) => block(w, a, b).d;
  const space = (w, x, z) => foes(w).reduce((m, q) => Math.min(m, Math.hypot(q.x - x, q.z - z)), 9);

  // ------------------------------------------------------------------ devam işleri
  // Uçuş ya da bekleme bitince ne olacağı düz veri olarak tutulur ([ad, ...]); böylece kayıt ortasında da sürer.
  const THEN = {
    ok: (w) => finish(w, true),
    none: () => {},
    step1: (w) => { w.drill.step = 1; },
    l3: (w) => { w.drill.step = 1; w.drill.data.window = 3.2; },
    l13: (w) => { w.drill.step = 1; w.ctl = 0; },
    l19a: (w) => { const d = w.drill; d.step = 1; d.pathT = 0; for (const p of w.players) p.pathStart = 0; const q = w.players[2]; if (q.path) q.path = { ...q.path, wait: 0.8 }; },
    l19b: (w) => { w.drill.step = 2; },
    l15: (w) => deliver(w, w.players[w.drill.data.to], 'pas'),
    l16: (w) => { fx(w, 'whistle', w.ball); w.ball.y = 0; w.drill.step = 1; },
    l16go(w, x, z) { const d = w.drill, p = w.players[d.data.taker]; p.act = 'pass'; p.t = 0.3; fly(w, { x, z }, d.V.type === 'tac' ? 1.4 : 2.2, 9, ['ok']); },
    l20run: (w) => { w.drill.step = 2; },
    l20end: (w) => { w.drill.step = 3; },
    l20shot(w) { strike(w, true, 'E_GEC_SUT'); },
    lose(w, code, hasWho) {
      if (hasWho) { const q = [...foes(w)].sort((a, c) => dist(a, w.ball) - dist(c, w.ball))[0]; if (q && dist(q, w.ball) < 3) give(w, q); }
      finish(w, false, code);
    },
    strike(w, goal, code, then) {
      if (goal) {
        const gk = w.players.find((p) => p.keeper);
        const side = gk && w.ball.z > gk.z ? 1 : -1;
        if (gk) { gk.act = 'beaten'; gk.dv = { at: w.t, side, high: false, hy: 0.4, hz: Math.max(-2.8, Math.min(2.8, w.ball.z - side * 1.4)) }; } // uzandı ama yetişemedi
        w.score[0]++; w.mode = 'gol'; w.scorer = 0; fx(w, 'goal', w.ball, { team: 0 }); THEN[then](w); return;
      }
      const k = w.players.find((p) => p.keeper);
      if (k) {
        const hz = w.ball.z;
        give(w, k); k.act = 'dive'; k.t = 0.4; k.met = w.t; k.dv = { at: w.t - 0.1, side: hz >= k.z ? 1 : -1, high: false, hy: 0.8, hz, met: w.t }; if (k.sv) k.sv.met = w.t; fx(w, 'save', k);
      }
      finish(w, false, code);
    },
    deliver(w, id, x, z, then) { const q = w.players[id]; q.x = x; q.z = z; q.path = null; give(w, q); w.drill.sel = null; THEN[then](w); },
    late9(w) { lose(w, w.players.find((p) => p.keeper), 'E_VURUS_GEC'); },
    whistle(w) { fx(w, 'whistle', w.ball); },
  };
  const run = (w, [name, ...args]) => THEN[name](w, ...args);

  // ------------------------------------------------------------------ top
  const fx = (w, k, p, extra) => w.fx.push({ k, x: p.x, z: p.z, ...extra });
  /** Topu hedefe uçurur; varınca `end` uygulanır. h: yayın yüksekliği. */
  function fly(w, to, h, speed, end) {
    const b = w.ball, p = owner(w);
    if (p) { const d = Math.hypot(to.x - p.x, to.z - p.z) || 1; p.fx = (to.x - p.x) / d; p.fz = (to.z - p.z) / d; p.act = h > 1 ? 'kick' : 'pass'; p.t = 0.3; b.last = p.id; }
    b.owner = null;
    const d = Math.hypot(to.x - b.x, to.z - b.z);
    w.drill.flight = { x0: b.x, z0: b.z, x1: to.x, z1: to.z, y0: b.y, h, t: 0, T: Math.max(0.35, d / speed), end };
    fx(w, 'kick', b, { s: speed });
  }
  function give(w, q) { Object.assign(w.ball, { owner: q.id, last: q.id, y: 0 }); q.act = 'receive'; q.t = 0.25; fx(w, 'trap', q); }
  const finish = (w, ok, code) => { if (!w.drill.result) { w.drill.result = ok ? 'ok' : 'fail'; w.drill.code = ok ? null : code; } };
  /** Yanlış karar: top en yakın rakibe gider (ya da boşa) ve neden söylenir. */
  function lose(w, to, code, h = 0) {
    const { who } = block(w, w.ball, to);
    const aim = who && h < 1 ? who : to;
    fly(w, { x: aim.x, z: aim.z }, h, 13, ['lose', code, !!who]);
  }
  /** Şut: gol ya da kurtarış; hareketi oyun yapar. */
  function strike(w, goal, code, then = 'ok') {
    const k = w.players.find((p) => p.keeper);
    const z = goal ? (k && k.z > 0 ? -2.3 : 2.3) : (k ? k.z + (k.z >= 0 ? 0.9 : -0.9) : 0); // kurtarışta top kalecinin uzandığı köşeye gider
    w.stats.shots[0]++;
    const x = goal ? L + 0.9 : L - 0.3;
    if (k) { // yalnız görüntü: top yoldayken havalanır (alçak yaylı şutta çizgideki yükseklik)
      const T = Math.max(0.35, Math.hypot(x - w.ball.x, z - w.ball.z) / 18), u = Math.max(0, Math.min(1, (L - 0.3 - w.ball.x) / (x - w.ball.x || 1)));
      window.SAHA.showDive(w, k, T * u, w.ball.z + (z - w.ball.z) * u, w.ball.y * (1 - u) + 3.6 * u * (1 - u), !goal);
    }
    fly(w, { x, z }, 0.9, 18, ['strike', goal, code, then]);
  }
  const goalOpen = (w, p) => dist(p, { x: L, z: 0 }) < 10 && lane(w, p, { x: L, z: 0 }) > 1.2;

  // ------------------------------------------------------------------ pas yardımcıları
  /** Basışta kime: kolun gösterdiği arkadaş, yoksa dokunarak seçilen. Seçim yoksa null (deneme sayılmaz). */
  function target(w, input) {
    const p = owner(w), sx = input.x || 0, sz = input.z || 0;
    if (Math.hypot(sx, sz) > 0.3) {
      let best = null, score = 0.8;
      for (const q of mates(w)) { const d = dist(p, q) || 1, c = ((q.x - p.x) * sx + (q.z - p.z) * sz) / (d * Math.hypot(sx, sz)); if (c > score) { score = c; best = q; } }
      if (best) return best;
    }
    return w.drill.sel === null || w.drill.sel === w.ball.owner ? null : w.players[w.drill.sel];
  }
  const ask = (w) => { w.drill.note = 'ui.who'; };
  function deliver(w, q, kind, then = 'ok') {
    const speed = kind === 'havadan' ? 11 : kind === 'ara' ? 11 : 13;
    let to = { x: q.x, z: q.z };
    if (kind === 'ara') to = { x: clamp(q.x + 4.5, -L, L - 3), z: q.z };
    fly(w, to, kind === 'havadan' ? 3.2 : 0, speed, ['deliver', q.id, to.x, to.z, then]);
    if (kind === 'ara') { q.path = { a: [q.x, q.z], b: [to.x, to.z], T: w.drill.flight.T, once: true }; w.drill.pathT = 0; q.pathStart = 0; }
    w.stats.passes[0]++;
  }
  /** Yerden pas yalnız yol açıksa, havadan pas yalnız arada savunmacı varken ve iniş yeri boşken doğrudur. */
  function judgePass(w, q, kind) {
    const p = owner(w), road = lane(w, p, q), land = space(w, q.x, q.z);
    if (land < 1.5) return 'E_PAS_ADAM';
    if (kind === 'pas') return road < OPEN ? 'E_PAS_KESILDI' : null;
    if (kind === 'havadan') return road < OPEN ? null : 'E_PAS_GEREKSIZ_HAVA';
    return 'E_PAS_TUR';
  }
  function playPass(w, q, kind, then) {
    const code = judgePass(w, q, kind);
    if (code) return lose(w, q, code, kind === 'havadan' ? 3.2 : 0);
    deliver(w, q, kind, then);
  }
  /** Bu durumda doğru olan (arkadaş, pas türü) çiftleri. */
  function goodPasses(w) {
    const out = [];
    for (const q of mates(w)) for (const k of ['pas', 'havadan']) if (!judgePass(w, q, k)) out.push([q, k]);
    return out;
  }

  // ------------------------------------------------------------------ çocuğun oyuncusunu yürütme
  function move(w, p, input, speed = 5, edge = null) { // edge: çizgi dışına da çıkılabilen görevler
    let sx = input.x || 0, sz = input.z || 0;
    const l = Math.hypot(sx, sz); if (l > 1) { sx /= l; sz /= l; }
    if (l > 0.15) { p.vx += (sx * speed - p.vx) * 0.25; p.vz += (sz * speed - p.vz) * 0.25; p.fx = sx; p.fz = sz; }
    else { p.vx *= 0.75; p.vz *= 0.75; }
    p.x = clamp(p.x + p.vx * DT, edge ? -L - 0.8 : -L, edge ? L + 0.8 : L - 2); p.z = clamp(p.z + p.vz * DT, -W - (edge ? 1 : 0), W + (edge ? 1 : 0));
  }
  /** Botlar için: hedefe götüren yön eylemi. */
  const toward = (p, tx, tz) => {
    const dx = tx - p.x, dz = tz - p.z;
    return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'git-sag' : 'git-sol') : (dz > 0 ? 'git-asagi' : 'git-yukari');
  };
  /** Top isteme: açık pas yolunda, boş yerde ve makul uzaklıkta mı? */
  function callFor(w, me, extra, then) {
    const p = owner(w), d = dist(p, me);
    const code = lane(w, p, me) < OPEN ? 'E_GOLGE' : space(w, me.x, me.z) < 2.2 ? 'E_DIP_DIBE' : d < 4 ? 'E_YAKIN' : d > 15 ? 'E_UZAK' : extra ? extra(me) : null;
    if (code) { w.drill.note = `why.${code}`; return finish(w, false, code); }
    deliver(w, me, 'pas', then);
  }
  /** İstenen koşulları sağlayan en yakın yer (bot ve gösterme yardımı için). */
  function spot(w, me, extra) {
    const p = owner(w);
    let best = null, score = 1e9;
    for (let x = -14; x <= 17; x += 1) for (let z = -9; z <= 9; z += 1) {
      const q = { x, z }, d = dist(p, q);
      if (d < 4.6 || d > 13.5 || lane(w, p, q) < OPEN + 0.4 || space(w, x, z) < 2.6 || (extra && extra(q))) continue;
      const s = dist(me, q);
      if (s < score) { score = s; best = q; }
    }
    return best;
  }

  // ------------------------------------------------------------------ seviyeler
  // Her seviye: codes (kazanım), btn (hangi düğmeler ve adları), variants (turların farklı durumları),
  // press(w, düğme, input), step(w, input), solve(w) -> bir sonraki doğru eylem, mark(w) -> gösterilecek yer.
  const PASS_BTN = { pas: 'pass', ara: 'through', havadan: 'lob' };
  const G = {};
  const sel = (w, q) => (w.drill.sel === q.id ? null : `sec-${q.id}`);

  G[2] = {
    codes: ['BES.6.5.3'], btn: { pas: 'pass' },
    variants: [
      { me: [0, 0], mates: [[6.2, -3], [6, 5], [8, 0.5]], foes: [[3.5, -2], [4, 0.2]] },
      { me: [-2, -1], mates: [[5, -4], [3.8, 5], [8.2, -0.5]], foes: [[0.5, 2], [2, -0.8]] },
      { me: [3, 2], mates: [[9.2, 3], [5.8, -5], [9.2, 9]], foes: [[6.5, 2], [4.5, 5]] },
      { me: [-4, 0], mates: [[2, 4], [4.5, -6], [4, 0]], foes: [[-1, 2], [0, 0]] },
    ],
    press(w, k, input) { const q = target(w, input); if (!q) return ask(w); playPass(w, q, 'pas'); },
    solve(w) { const [q] = goodPasses(w).find((c) => c[1] === 'pas'); return sel(w, q) || 'pas'; },
  };

  // Ara pası: arkadaş savunmanın arkasına koşunca önüne atılır; sonra kaleci yaklaşmadan şut emri.
  G[3] = {
    codes: ['BES.6.5.2', 'BES.6.5.4'], btn: { ...PASS_BTN, sut: 'shoot' },
    variants: [
      { me: [3, 2], mates: [{ a: [7.2, -5], b: [13.2, -5], T: 2.6, wait: 1.2 }], foes: [[10.2, -1.6]], keeper: 0.8 },
      { me: [2, -3], mates: [{ a: [7, 3], b: [13, 3.5], T: 2.4, wait: 1.5 }], foes: [[10.2, 1.4]], keeper: -0.8 },
      { me: [5.5, 2], mates: [{ a: [8, 4], b: [14.5, 3], T: 2.8, wait: 0.9 }], foes: [[9, 2.2], [12.2, -3]], keeper: 1 },
      { me: [1, 3], mates: [{ a: [7, -2], b: [13, -2.5], T: 2.2, wait: 1.8 }], foes: [[3.3, 2]], keeper: -1 },
    ],
    running(w) { const q = w.players[1]; return q.vx > 1; }, // yalnız ileri koşu; geri dönerken ara pası sayılmaz
    press(w, k, input) {
      const d = w.drill;
      if (d.step === 1) { if (k === 'sut') strike(w, true, 'E_GEC_SUT'); else d.note = 'ui.lv.3.shootNow'; return; }
      if (k === 'sut') return strike(w, false, 'E_UZAK_SUT');
      const q = target(w, input); if (!q) return ask(w);
      if (k === 'pas') return lose(w, q, 'E_AYAGINA');
      if (k === 'havadan') return lose(w, q, 'E_PAS_TUR', 3.2);
      if (!G[3].running(w)) return lose(w, { x: q.x + 5, z: q.z }, 'E_ERKEN_ARA');
      deliver(w, q, 'ara', 'l3');
    },
    step(w) {
      const d = w.drill;
      if (d.step !== 1 || d.flight || d.result) return;
      d.data.window -= DT;
      if (d.data.window <= 0) { const k = w.players.find((p) => p.keeper); lose(w, k, 'E_GEC_SUT'); }
    },
    solve(w) {
      if (w.drill.step === 1) return 'sut';
      const q = w.players[1];
      return sel(w, q) || (G[3].running(w) ? 'ara' : 'bekle');
    },
  };

  // Aşırtma: bazı turlarda yol açıktır; o zaman havadan atmak gereksizdir (tek kural yok).
  G[5] = {
    codes: ['BES.6.5.3'], btn: PASS_BTN,
    variants: [
      { me: [0, 0], mates: [[9, -2], [5, 5], [6, -7]], foes: [[3.7, -1], [4.6, 4.4], [6.5, -6]] },
      { me: [2, -4], mates: [[11.2, 2], [1.3, 3], [10, -5]], foes: [[5.5, -1], [1.5, -1.2], [8.8, -5.2]] },
      { me: [-3, 3], mates: [[5, 3], [0.2, -4], [3, 8]], foes: [[2, -1], [0.7, -3.2], [2.2, 8]] },
      { me: [2.8, 4], mates: [[12.8, -3], [10, 8], [13.8, 2]], foes: [[7, 0.5], [9, 8.2], [13, 2]] },
    ],
    press(w, k, input) { const q = target(w, input); if (!q) return ask(w); playPass(w, q, k); },
    solve(w) { const [q, k] = goodPasses(w)[0]; return sel(w, q) || k; },
  };

  // Değiştir ve bas: topa en yakın arkadaşa geç, basılı tutup topu kazan.
  G[6] = {
    codes: ['BES.6.5.4'], btn: { pas: 'press', havadan: 'switch' }, defend: true,
    variants: [
      { me: [8, 5], mates: [[-5, -1]], foes: [{ a: [-1, -2], b: [-9, -1], T: 11, once: true }] },
      { me: [-6, 3], mates: [[7, -5]], foes: [{ a: [-3, 2], b: [-10, 0], T: 11, once: true }] },
      { me: [6, -6], mates: [[-4, 4], [3, 6]], foes: [{ a: [0, 3], b: [-9, 2], T: 11, once: true }] },
      { me: [-5, -3], mates: [[5, 4], [10.4, -6]], foes: [{ a: [-2, -4], b: [-10, -1], T: 11, once: true }] },
    ],
    init(w) { const f = foes(w)[0]; Object.assign(w.ball, { owner: f.id, last: f.id, x: f.x - 0.6, z: f.z }); f.fx = -1; w.drill.data.hold = 0; },
    nearest: (w) => [...team(w, 0)].sort((a, c) => dist(a, w.ball) - dist(c, w.ball))[0],
    press(w, k) {
      if (k !== 'havadan') return;
      const list = team(w, 0).filter((p) => p.id !== w.ctl).sort((a, c) => dist(a, w.ball) - dist(c, w.ball));
      w.ctl = list[0].id; fx(w, 'ring', list[0]);
      if (G[6].nearest(w).id !== w.ctl) { finish(w, false, 'E_GEREKSIZ_DEGIS'); }
    },
    step(w, input) {
      const d = w.drill, f = foes(w)[0];
      if (d.result) return;
      const p = w.players[w.ctl];
      if (input.pas) {
        if (G[6].nearest(w).id !== p.id && dist(p, w.ball) > 6) return finish(w, false, 'E_UZAKTAN_BASKI');
        const dx = w.ball.x - p.x, dz = w.ball.z - p.z;
        move(w, p, { x: dx, z: dz }, 6);
        if (dist(p, f) < 1.6) d.data.hold += DT;
        if (d.data.hold > 0.55) { give(w, p); f.path = null; finish(w, true); }
      } else { move(w, p, input); d.data.hold = 0; }
      if (f.x < -8.6) finish(w, false, 'E_BASKI_YOK');
    },
    solve(w) { return G[6].nearest(w).id !== w.ctl ? 'havadan' : 'pas'; },
  };

  // Temiz müdahale: kayış yalnız topla aranda rakibin bacağı yokken temizdir.
  G[7] = {
    codes: ['BES.6.5.1'], btn: { ara: 'slide' }, defend: true,
    variants: [
      { me: [3, 0.5], foes: [{ a: [0, 0], b: [-7, 0], T: 16, once: true }] },
      { me: [-4, -3], foes: [{ a: [2, 2], b: [-4, 2], T: 15, once: true }] },
      { me: [4, -4], foes: [{ a: [1, -2], b: [-7, -3], T: 17, once: true }] },
      { me: [-6, 4], foes: [{ a: [1, 1], b: [-6, 4], T: 16, once: true }] },
    ],
    init(w) { const f = foes(w)[0]; Object.assign(w.ball, { owner: f.id, last: f.id, x: f.x - 0.6, z: f.z }); f.fx = -1; },
    /** Şu an kayarsan ne olur? */
    check(w) {
      const me = w.players[0], f = foes(w)[0], b = w.ball;
      const db = dist(me, b), df = dist(me, f);
      if (db > 2.6) return 'E_KAY_UZAK';
      if (db > df - 0.25) return 'E_FAUL';
      return null;
    },
    press(w, k) {
      if (k !== 'ara') return;
      const me = w.players[0], f = foes(w)[0], code = G[7].check(w);
      const dx = w.ball.x - me.x, dz = w.ball.z - me.z, l = Math.hypot(dx, dz) || 1;
      me.act = 'slide'; me.t = 0.6; me.fx = dx / l; me.fz = dz / l; fx(w, 'slide', me);
      f.path = null;
      if (code === 'E_FAUL') { f.act = 'down'; f.t = 1.4; fx(w, 'foul', f); return finish(w, false, code); }
      if (code) return finish(w, false, code);
      me.x += me.fx * Math.min(l, 1.6); me.z += me.fz * Math.min(l, 1.6);
      fx(w, 'tackle', w.ball);
      fly(w, { x: w.ball.x + me.fx * 3, z: w.ball.z + me.fz * 3 }, 0, 9, ['ok']);
    },
    step(w, input) {
      const me = w.players[0], f = foes(w)[0];
      if (w.drill.result || me.act === 'slide') return;
      move(w, me, input);
      // Ayakta rakibin içinden geçilmez.
      const d = dist(me, f); if (d < 1 && d > 0.01) { me.x = f.x + (me.x - f.x) / d; me.z = f.z + (me.z - f.z) / d; }
      if (f.x < -6.4) finish(w, false, 'E_BASKI_YOK');
    },
    solve(w) {
      const me = w.players[0], f = foes(w)[0];
      if (!G[7].check(w)) return 'ara';
      // Rakibin önüne, topun tarafına geç; rakibin üstünden değil yanından dolaş.
      const ahead = me.x < w.ball.x - 0.3;
      if (!ahead && Math.abs(me.z - f.z) < 1.4) return me.z > f.z || f.z < -W + 3 ? 'git-asagi' : 'git-yukari';
      if (!ahead) return 'git-sol';
      return toward(me, w.ball.x - 1.5, w.ball.z);
    },
  };

  // Kanat değiştir: top iki pasla öbür kanada gider; uzun pasla doğrudan gitmeye çalışınca rakip yetişir.
  G[8] = {
    codes: ['BES.6.5.4'], btn: PASS_BTN,
    variants: [
      { me: [-1.5, 8], mates: [[1.8, -1], [5, -7], [6, 6]], foes: [[0.6, 3.6], [9.7, 6.2], [3.5, 1]] },
      { me: [-0.2, -8], mates: [[3.5, 0], [6, 7], [5.8, -6]], foes: [[2.6, -3.4], [6.7, -1.5], [9.2, -2]] },
      { me: [-4.5, 7], mates: [[-1, -0.5], [3.8, -7], [4, 6.5]], foes: [[-2.2, 2.6], [2.7, 3.6], [1, 1.5]] },
      { me: [4.8, -6], mates: [[3, 1], [9, 7], [7.8, -7]], foes: [[3.2, -2.6], [9.5, -2], [8, 1.5]] },
    ],
    init(w) { w.drill.data.side = Math.sign(w.players[0].z); },
    press(w, k, input) {
      const d = w.drill, q = target(w, input); if (!q) return ask(w);
      const side = d.data.side, mid = Math.abs(q.z) < 3, far = q.z * side < -4;
      if (d.step === 0) {
        if (far) return lose(w, q, 'E_UZUN_CEVIRME', k === 'havadan' ? 3.2 : 0);
        if (!mid) return lose(w, q, 'E_SIKISIK_KANAT', k === 'havadan' ? 3.2 : 0);
        return playPass(w, q, k, 'step1');
      }
      if (!far) return lose(w, q, 'E_SIKISIK_KANAT', k === 'havadan' ? 3.2 : 0);
      playPass(w, q, k);
    },
    solve(w) {
      const d = w.drill;
      const c = goodPasses(w).find(([q]) => (d.step === 0 ? Math.abs(q.z) < 3 : q.z * d.data.side < -4));
      return sel(w, c[0]) || c[1];
    },
  };

  // Orta ve gelişine vuruş: boş arkadaşa ortala, top inerken vur.
  G[9] = {
    codes: ['BES.6.5.3'], btn: { pas: 'pass', havadan: 'lob', sut: 'shoot' },
    lift: 1.9,
    variants: [
      { me: [13, -8], mates: [[14.8, 1], [13.5, 4]], foes: [[11.2, -2.5], [16.3, 0.6]], keeper: -1 },
      { me: [11.3, 10], mates: [[18, 2], [15.3, 2.5]], foes: [[10, 5.2], [14.4, 2]], keeper: 1 },
      { me: [11.9, -9], mates: [[12.3, 3], [17.5, -1]], foes: [[15, -3], [16.4, -0.2]], keeper: -0.8 },
      { me: [14, 10], mates: [[18, 2], [12.2, -3]], foes: [[10.1, 3], [11.7, -3]], keeper: 0.8 },
    ],
    press(w, k, input) {
      const d = w.drill, b = w.ball;
      if (d.step === 1) {
        if (k !== 'sut' || !d.flight) return;
        const u = d.flight.t / d.flight.T;
        if (u < 0.6) { d.data.shot = 'early'; const q = w.players[d.data.to]; q.act = 'vole'; q.t = 0.35; d.note = 'why.E_VURUS_ERKEN'; return; }
        const q = w.players[d.data.to];
        q.act = b.y > 1.15 ? 'kafa' : 'vole'; q.t = 0.45; d.step = 2;
        b.owner = null; d.flight = null;
        return strike(w, !d.data.shot, 'E_VURUS_ERKEN');
      }
      if (k === 'sut') return strike(w, false, 'E_ACI_DAR');
      const q = target(w, input); if (!q) return ask(w);
      if (k === 'pas') return lose(w, q, 'E_YERDEN_ORTA');
      if (space(w, q.x, q.z) < 1.8) return lose(w, q, 'E_PAS_ADAM', 3.2);
      d.step = 1; d.data.to = q.id;
      fly(w, { x: q.x + 0.3, z: q.z }, 3.6, 6.5, ['late9']);
      d.flight.h = 3.6; d.flight.drop = true;
    },
    solve(w) {
      const d = w.drill;
      if (d.step === 1) return d.flight && d.flight.t / d.flight.T >= 0.62 ? 'sut' : 'bekle';
      const q = mates(w).sort((a, c) => space(w, c.x, c.z) - space(w, a.x, a.z))[0];
      return sel(w, q) || 'havadan';
    },
  };

  // Boş arkadaşı bul: savunmacılar yürür; yol şu an kimde açık?
  G[10] = {
    codes: ['BES.6.5.4'], btn: { pas: 'pass' },
    variants: [
      { me: [0, 0], mates: [[8, -5], [9, 1], [5, 6]], foes: [{ a: [4, -2.5], b: [4, -0.4], T: 2.6 }, { a: [4.5, 0.5], b: [3, 3], T: 3.1 }, { a: [2.2, 2], b: [2.6, 4.4], T: 2.9 }] },
      { me: [-3, 3], mates: [[4, -3], [6, 3], [1, 8]], foes: [{ a: [-0.9, 0], b: [1, 1.4], T: 2.8 }, { a: [2, 3], b: [-0.6, 5.6], T: 3.4 }, { a: [0, -0.5], b: [2, -2], T: 2.6 }] },
      { me: [3, -3], mates: [[11, -6], [11.8, 0], [6, 4]], foes: [{ a: [7.8, -4.5], b: [7.8, -1.7], T: 3 }, { a: [-1.6, 5], b: [0.4, 3.4], T: 2.5 }, { a: [4.8, 0], b: [5.8, 2.4], T: 3.2 }] },
      { me: [-6, -1], mates: [[2.5, -7], [3, 0], [-1, 6]], foes: [{ a: [-2.5, -3.5], b: [-1, -1], T: 2.7 }, { a: [-3.5, 2.5], b: [-2, 0], T: 3.3 }, { a: [-1.5, -1.5], b: [-2, 1], T: 2.4 }] },
    ],
    press(w, k, input) { const q = target(w, input); if (!q) return ask(w); playPass(w, q, 'pas'); },
    solve(w) { const c = goodPasses(w).find((x) => x[1] === 'pas' && lane(w, w.players[0], x[0]) > OPEN + 0.25); return c ? sel(w, c[0]) || 'pas' : 'bekle'; },
  };

  // Pas yolu aç: topsuz oyuncuyu savunmacının gölgesinden çıkar, sonra topu iste.
  const openVariants = [
    { me: [8, 0], mates: [[0, 0]], foes: [[4, 0]] },
    { me: [6, -5], mates: [[-2, 1]], foes: [[2, -2], [7, 0]] },
    { me: [3, 6], mates: [[-3, -2]], foes: [[0, 2], [6, 2]] },
    { me: [10, 3], mates: [[1, -3]], foes: [[5.5, 0], [7.2, -4]] },
  ];
  G[11] = {
    codes: ['BES.6.5.2'], btn: { pas: 'ask' }, offBall: true, variants: openVariants,
    init(w) { Object.assign(w.ball, { owner: 1, last: 1, x: w.players[1].x + 0.7, z: w.players[1].z }); },
    press(w, k) { if (k === 'pas') callFor(w, w.players[0]); },
    step(w, input) { if (!w.drill.result && !w.drill.flight) move(w, w.players[0], input); },
    solve(w) { const me = w.players[0]; const s = spot(w, me); return Math.hypot(me.x - s.x, me.z - s.z) > 0.9 ? toward(me, s.x, s.z) : 'pas'; },
  };

  // Kalabalığı dağıt: herkes bir yerde; boş kanada açıl.
  const wide = (side) => (q) => (q.z * side < 5.5);
  G[12] = {
    codes: ['BES.6.5.2', 'BES.6.5.4'], btn: { pas: 'ask' }, offBall: true,
    variants: [
      { me: [2, 1], mates: [[0, 2], [5.2, 6], [4, 3]], foes: [[2.5, 2.8], [3.5, 0.5]], side: -1 },
      { me: [4, -1], mates: [[2, -2], [5, -8], [7.4, -3]], foes: [[6, -0.8], [7.1, 2]], side: 1 },
      { me: [-1, 2], mates: [[-3, 1], [-3, 8], [1, 1]], foes: [[1.7, 1], [0, 3.5]], side: -1 },
      { me: [8.2, 0], mates: [[3, -1], [8, -8], [3.8, -1]], foes: [[5, 1], [7.5, 0.5]], side: 1 },
    ],
    init(w) { Object.assign(w.ball, { owner: 1, last: 1, x: w.players[1].x + 0.7, z: w.players[1].z }); },
    press(w, k) {
      if (k !== 'pas') return;
      const side = w.drill.V.side;
      callFor(w, w.players[0], (me) => (me.z * side < -5.5 ? 'E_DOLU_KANAT' : me.z * side < 5.5 ? 'E_KALABALIK' : null));
    },
    step(w, input) { if (!w.drill.result && !w.drill.flight) move(w, w.players[0], input); },
    solve(w) { const me = w.players[0]; const s = spot(w, me, wide(w.drill.V.side)); return Math.hypot(me.x - s.x, me.z - s.z) > 0.9 ? toward(me, s.x, s.z) : 'pas'; },
  };

  // İkiye bir (ver-kaç): savunmacı yaklaşınca ver, arkasına koş, geri iste.
  G[13] = {
    codes: ['BES.6.5.4'], btn: { pas: 'pass', havadan: 'ask' },
    variants: [
      { me: [-0.8, 0], mates: [[4, 5]], foes: [{ a: [7.2, 0], b: [0.1, 0], T: 5.5, once: true }] },
      { me: [-1.2, 1], mates: [[9, -3]], foes: [{ a: [6.8, 1], b: [-0.3, 1], T: 4.9, once: true }] },
      { me: [-7.7, -1], mates: [[-1.4, 3]], foes: [{ a: [0.3, -1.5], b: [-6.8, -1], T: 6.1, once: true }] },
      { me: [3.5, -2], mates: [[11.2, -4]], foes: [{ a: [11.5, -1], b: [4.4, -2], T: 5.1, once: true }] },
    ],
    press(w, k, input) {
      const d = w.drill, f = foes(w)[0];
      if (d.step === 0) {
        if (k !== 'pas') return;
        const me = w.players[0];
        const gap = dist(me, f);
        if (gap > 4.2) { d.note = 'why.E_ERKEN_VER'; return finish(w, false, 'E_ERKEN_VER'); }
        d.data.line = f.x; f.path = null;
        return deliver(w, w.players[1], 'pas', 'l13');
      }
      if (k !== 'havadan' || d.flight) return;
      callFor(w, w.players[0], (me) => (me.x < d.data.line + 1.5 ? 'E_ARKASINA_GECMEDI' : null));
    },
    step(w, input) {
      const d = w.drill;
      if (d.result) return;
      if (!(d.step === 0 && w.ball.owner === 0)) { if (d.step === 1) move(w, w.players[0], input); return; }
      if (dist(w.players[0], foes(w)[0]) < 1.6) { give(w, foes(w)[0]); finish(w, false, 'E_GEC_VER'); }
    },
    solve(w) {
      const d = w.drill, me = w.players[0];
      if (d.step === 0) return dist(me, foes(w)[0]) <= 4 ? sel(w, w.players[1]) || 'pas' : 'bekle';
      if (d.flight) return 'bekle';
      const s = spot(w, me, (q) => q.x < d.data.line + 2);
      return Math.hypot(me.x - s.x, me.z - s.z) > 0.9 ? toward(me, s.x, s.z) : 'havadan';
    },
  };

  // Pas mı, sür mü, şut mu: dört turda dört ayrı doğru cevap.
  G[14] = {
    codes: ['BES.6.5.4'], btn: { pas: 'pass', havadan: 'lob', sut: 'shoot', hiz: 'drive' },
    variants: [
      { me: [13, 1], mates: [[10, -6]], foes: [[11, 4]], keeper: -1.4, best: 'sut' },
      { me: [8.3, -2], mates: [[4.2, 5], [5.2, -5]], foes: [[6.2, 4], [3, -2]], keeper: 0, best: 'hiz' },
      { me: [6, 2], mates: [[11, -3]], foes: [[9, 2], [4, -2]], keeper: 0.6, best: 'pas' },
      { me: [8, 0], mates: [[15, -4]], foes: [[11.5, -2], [10.5, 1]], keeper: 1.2, best: 'havadan' },
    ],
    best(w) {
      const me = w.players[0];
      if (goalOpen(w, me)) return 'sut';
      if (space(w, me.x + 4, me.z) > 3.5 && lane(w, me, { x: me.x + 7, z: me.z }) > 2) return 'hiz';
      return goodPasses(w)[0][1];
    },
    press(w, k, input) {
      const best = G[14].best(w), me = w.players[0];
      if (k === 'sut') return strike(w, best === 'sut', 'E_SUT_YOLU_KAPALI');
      if (k === 'hiz') {
        if (best !== 'hiz') { const f = [...foes(w)].sort((a, c) => dist(a, me) - dist(c, me))[0]; return lose(w, f, best === 'sut' ? 'E_SUT_KACTI' : 'E_ADAMA_SURDU'); }
        me.path = { a: [me.x, me.z], b: [me.x + 7, me.z], T: 1.4, once: true }; w.drill.pathT = 0; me.pathStart = 0; fx(w, 'burst', me, { ball: true });
        w.drill.data.drive = 1.5; return;
      }
      const q = target(w, input); if (!q) return ask(w);
      if (best === 'sut') return lose(w, q, 'E_SUT_KACTI', k === 'havadan' ? 3.2 : 0);
      playPass(w, q, k);
    },
    step(w) { const d = w.drill; if (d.data.drive > 0) { d.data.drive -= DT; if (d.data.drive <= 0) finish(w, true); } },
    solve(w) {
      const best = G[14].best(w);
      if (w.drill.data.drive > 0) return 'bekle';
      if (best === 'sut' || best === 'hiz') return best;
      const [q, k] = goodPasses(w)[0]; return sel(w, q) || k;
    },
  };

  // Kaybedilen atağı düzelt: atak tekrar oynar (birkaç doğru pas, sonra hatalı pas). Hatalı pastan hemen
  // önce Dur, sonra doğrusunu oyna. An, olup bitene bağlıdır: pası verecek olan topu almış, rakip yola giriyor.
  // chain: [saniye, pası alan]; wrong: hatalı pasın gideceği arkadaş; at: hatalı pasın saniyesi.
  G[18] = {
    codes: ['BES.6.5.4'], btn: { hiz: 'stop', pas: 'pass', havadan: 'lob' },
    variants: [
      { me: [0, 0], mates: [[7, -4], [8, 3]], foes: [{ a: [3, 1], b: [4, -2.2], T: 0.7, wait: 1.3, once: true }], chain: [], wrong: 1, at: 2.6 },
      { me: [-6, 2], mates: [[-2.2, 3], [9, -3], [8, 6]], foes: [{ a: [9, 1.5], b: [6.5, -0.9], T: 0.7, wait: 3.5, once: true }], chain: [[1.4, 1]], wrong: 2, at: 4.8 },
      { me: [-9, -3], mates: [[-3, 3], [4, -3], [11, 2], [5.8, -7]], foes: [{ a: [8.5, -3.5], b: [7.5, -0.6], T: 0.7, wait: 5.2, once: true }], chain: [[1.2, 1], [3.4, 2]], wrong: 3, at: 6.5 },
      { me: [-4, 4], mates: [[3, -2], [11, 3], [10, -7]], foes: [{ a: [6, 3], b: [7, 0.5], T: 0.7, wait: 2.5, once: true }], chain: [[0.8, 1]], wrong: 2, at: 3.8 },
    ],
    holder: (V) => (V.chain.length ? V.chain[V.chain.length - 1][1] : 0),
    press(w, k, input) {
      const d = w.drill;
      if (d.step === 0) {
        if (k !== 'hiz') return;
        if (d.t < d.V.at - 0.9 || d.flight || w.ball.owner !== G[18].holder(d.V)) { d.note = 'why.E_ERKEN_DURDUR'; return finish(w, false, 'E_ERKEN_DURDUR'); }
        d.step = 1; d.note = 'ui.lv.18.now'; return;
      }
      if (k === 'hiz' || d.flight) return;
      const q = target(w, input); if (!q) return ask(w);
      playPass(w, q, k);
    },
    step(w) {
      const d = w.drill;
      if (d.step !== 0 || d.result || d.flight) return;
      d.data.i ??= 0;
      const next = d.V.chain[d.data.i];
      if (next && d.t >= next[0]) { d.data.i += 1; return deliver(w, w.players[next[1]], 'pas', 'none'); }
      // pası verecek oyuncu hatalı arkadaşa döner: görülebilen ipucu
      if (!next && d.t >= d.V.at - 0.9) { const p = owner(w), q = w.players[d.V.wrong], l = dist(p, q) || 1; p.fx = (q.x - p.x) / l; p.fz = (q.z - p.z) / l; p.act = 'pass'; p.t = 0.2; }
      if (d.t >= d.V.at) lose(w, w.players[d.V.wrong], 'E_GEC_DURDUR');
    },
    solve(w) {
      const d = w.drill;
      if (d.step === 0) return !d.flight && w.ball.owner === G[18].holder(d.V) && d.t > d.V.at - 0.75 ? 'hiz' : 'bekle';
      if (d.flight) return 'bekle';
      const [q, k] = goodPasses(w)[0]; return sel(w, q) || k;
    },
  };

  // Son dakika: bir gol geridesin; yardımsız üç karar.
  G[19] = {
    codes: ['BES.6.5.2', 'BES.6.5.3', 'BES.6.5.4'], btn: { ...PASS_BTN, sut: 'shoot' },
    variants: [
      { me: [-4, 4], mates: [[3, -1], { a: [10, -5], b: [15, -4], T: 3, wait: 6 }], foes: [[0, 1.5], [9, -1.5]], keeper: 1 },
      { me: [-3.5, -5], mates: [[5, 0], { a: [10.8, 4], b: [15.8, 3], T: 3, wait: 6 }], foes: [[1.5, -2.5], [9.5, 2]], keeper: -1 },
      { me: [-6, 0], mates: [[5.2, 4], { a: [8, -3], b: [14, -3.5], T: 3, wait: 6 }], foes: [[-2.5, 1], [7.2, -1]], keeper: 0.8 },
      { me: [0, 5], mates: [[6, 0], { a: [11, -6], b: [15.5, -5], T: 3, wait: 6 }], foes: [[2, 3.5], [10, -2]], keeper: -0.8 },
    ],
    init(w) { w.score = [0, 1]; },
    press(w, k, input) {
      const d = w.drill;
      if (d.step === 2) { const me = owner(w); if (k === 'sut') return strike(w, true, 'E_GEC_SUT'); d.note = 'ui.lv.3.shootNow'; return; }
      if (k === 'sut') return strike(w, false, 'E_UZAK_SUT');
      const q = target(w, input); if (!q) return ask(w);
      if (d.step === 0) return playPass(w, q, k, 'l19a');
      if (k === 'pas') return lose(w, q, 'E_AYAGINA');
      if (k === 'havadan') return lose(w, q, 'E_PAS_TUR', 3.2);
      if (Math.hypot(q.vx, q.vz) < 1) return lose(w, { x: q.x + 5, z: q.z }, 'E_ERKEN_ARA');
      deliver(w, q, 'ara', 'l19b');
    },
    solve(w) {
      const d = w.drill;
      if (d.step === 2) return 'sut';
      if (d.step === 1) { const q = w.players[2]; return sel(w, q) || (Math.hypot(q.vx, q.vz) > 1 ? 'ara' : 'bekle'); }
      const q = w.players[1]; return sel(w, q) || (judgePass(w, q, 'pas') ? 'havadan' : 'pas');
    },
  };

  // ------------------------------------------------------------------ tahta görevleri (dokunarak yerleştirme)
  // spots: dokunulabilen yerler; items: dokunulabilen eşyalar; picks: düğmeyle seçilenler.
  const later = (w, sec, then) => { w.drill.data.wait = sec; w.drill.data.then = then; };
  function boardStep(w) {
    const d = w.drill;
    if (d.data.then && !d.flight) { d.data.wait -= DT; if (d.data.wait <= 0) { const next = d.data.then; d.data.then = null; run(w, next); } }
  }

  // Başlamadan yerleş: dört ayrı durum, dört ayrı doğru yer. Kurala uyan her diziliş kabul edilir.
  // spots: dokunulabilen halkalar; move: çocuğun yerleştireceği üç oyuncu; plan: botun kullandığı bir çözüm.
  const KICK_SPOTS = [[-15, 0], [-10, -7], [-10, 7], [-4, -2], [-4, 6], [-15, -7], [5, -5], [5, 5], [-2.8, 1.6]]; // sonuncusu orta dairenin içinde
  const wings = (list) => list.some((p) => p.z <= -5) && list.some((p) => p.z >= 5);
  const CHECK = {
    ours: (list) => (list.some((p) => p.x > 0) ? 'E_RAKIP_YARI' : !list.some((p) => Math.hypot(p.x, p.z) < 4.2) ? 'E_PAS_ALACAK_YOK' : !list.some((p) => p.x <= -13) ? 'E_GERIDE_YOK' : !list.some((p) => Math.abs(p.z) >= 5) ? 'E_KANAT_BOS' : null),
    theirs: (list) => (list.some((p) => p.x > 0) ? 'E_RAKIP_YARI' : list.some((p) => Math.hypot(p.x, p.z) < 4.2) ? 'E_DAIRE' : !list.some((p) => p.x <= -13) ? 'E_GERIDE_YOK' : !wings(list) ? 'E_KANAT_BOS' : null),
    attack: (list) => {
      const front = list.filter((p) => p.x > 0);
      return front.length === list.length ? 'E_ARKA_BOS' : front.length < 2 ? 'E_ILERIDE_AZ' : !wings(front) ? 'E_KANAT_BOS' : null;
    },
    defend: (list, w) => {
      const b = w.ball;
      return list.some((p) => p.x > b.x) ? 'E_TOPUN_ONUNDE' : !list.some((p) => Math.hypot(p.x - b.x, p.z - b.z) < 4.5) ? 'E_TOPA_YAKIN_YOK'
        : !list.some((p) => p.x <= -13 && Math.abs(p.z) < 6) ? 'E_KALE_ONU_BOS' : null;
    },
  };
  G[15] = {
    codes: ['BES.6.5.4'], board: true, sides: true, btn: {},
    variants: [
      { kind: 'ours', me: [-1, 0], mates: [[9, -2], [10, 3], [2, 1.5]], foes: [[7.2, -8], [6, 0], [5, 8]], keepers: true, move: [1, 2, 3], spots: KICK_SPOTS, plan: [8, 0, 2] },
      { kind: 'theirs', me: [-6, 2], mates: [[-3, -1.5], [2.8, 3], [-9.8, 1]], foes: [[0.8, 0], [3.8, -6], [6, 6]], keepers: true, move: [0, 1, 2], spots: KICK_SPOTS, plan: [0, 1, 2] },
      { kind: 'attack', me: [-7, -2], mates: [[-4.8, 4], [-2, 1], [6, 2]], foes: [[10, -3], [9.3, 5], [14, 0]], keepers: true, move: [0, 1, 2], holder: 3,
        spots: [[-10, 0], [-4, -7], [-4, 0], [4, 7], [8, -7], [8, 8], [13, 0], [12, -4]], plan: [2, 4, 5] },
      { kind: 'defend', me: [6, -2], mates: [[5, 4], [1, 0], [-5.5, -6]], foes: [[-4.8, 2], [-9, -5], [-2, 6]], keepers: true, move: [0, 1, 2], carrier: 4,
        spots: [[-15, 0], [-9, 3], [-12, -6], [-3, -7], [2, 5], [-4, 6], [-16, 4], [1, -2]], plan: [1, 0, 2] },
    ],
    init(w) {
      const d = w.drill, V = d.V;
      d.spots = V.spots.map((s, i) => ({ id: i, x: s[0], z: s[1] }));
      d.data.movable = V.move;
      if (V.kind === 'ours') Object.assign(w.ball, { owner: null, x: 0, z: 0 });
      else {
        const holder = w.players[V.carrier ?? (V.holder ?? foes(w)[0].id)];
        holder.fx = holder.team ? -1 : 1;
        Object.assign(w.ball, { owner: holder.id, last: holder.id, x: holder.x + holder.fx * 0.7, z: holder.z });
      }
    },
    spot(w, k) {
      const d = w.drill, s = d.spots[k];
      if (d.sel === null || !d.data.movable.includes(d.sel)) { d.note = 'ui.pickPlayer'; return; }
      const other = team(w, 0).find((p) => p.id !== d.sel && Math.hypot(p.x - s.x, p.z - s.z) < 0.5);
      if (other) { d.note = 'ui.spotFull'; return; }
      const p = w.players[d.sel]; p.x = s.x; p.z = s.z; fx(w, 'ring', p); d.sel = null; d.note = null;
    },
    ready(w) {
      const d = w.drill, list = d.data.movable.map((i) => w.players[i]);
      const code = CHECK[d.V.kind](list, w);
      if (code) return finish(w, false, code);
      d.data.done = true; fx(w, 'whistle', w.ball);
      if (d.V.kind === 'ours') { const me = w.players[0]; me.x = -0.7; me.z = 0; give(w, me); d.data.to = list.find((p) => Math.hypot(p.x, p.z) < 4.2).id; later(w, 0.4, ['l15']); }
      else later(w, 1.2, ['ok']);
    },
    solve(w) {
      const d = w.drill;
      for (let i = 0; i < 3; i++) {
        const p = w.players[d.data.movable[i]], s = d.spots[d.V.plan[i]];
        if (Math.hypot(p.x - s.x, p.z - s.z) > 0.5) return d.sel === p.id ? `yer-${d.V.plan[i]}` : `sec-${p.id}`;
      }
      return d.data.done ? 'bekle' : 'hazir';
    },
  };

  // Oyun durdu: top gözünün önünde dışarı çıkar. Çocuk topu alır, atışın kullanılacağı yere taşır, atışın
  // düğmesine basar, sonra kullanacak takımdan bir oyuncuya dokunur.
  const KICK_TYPE = { pas: 'tac', ara: 'korner', sut: 'kale' };
  G[16] = {
    codes: ['BES.6.5.1'], sides: true, close: true, btn: { pas: 'throwin', ara: 'cornerkick', sut: 'goalkick' },
    variants: [
      { me: [6, 3], mates: [[1.5, -1]], foes: [[12, 7]], out: [11, 11], last: 2, type: 'tac', who: 0, keepers: true },
      { me: [9.8, -2], mates: [[11, -4]], foes: [[16.2, -5]], out: [20, -7], last: 2, type: 'korner', who: 0, keepers: true },
      { me: [11.2, 2], mates: [[12.2, 3]], foes: [[13.8, 1]], out: [20, 7], last: 0, type: 'kale', who: 1, keepers: true },
      { me: [-13, 1], mates: [[-16, -2]], foes: [[-6.5, 2]], out: [-20, 7], last: 0, type: 'korner', who: 1, keepers: true },
    ],
    init(w) {
      const d = w.drill, out = d.V.out;
      const from = w.players[d.V.last];
      Object.assign(w.ball, { owner: null, x: from.x, z: from.z, last: from.id });
      from.act = 'kick'; from.t = 0.3;
      fly(w, { x: out[0] + (Math.abs(out[0]) >= L ? Math.sign(out[0]) * 0.8 : 0), z: out[1] + (Math.abs(out[1]) >= W ? Math.sign(out[1]) * 0.8 : 0) }, 0.6, 7, ['l16']);
    },
    /** Atışın doğru yeri (yakınlık koşulu). */
    place(V, p) {
      const [ox, oz] = V.out, end = Math.sign(ox) || 1, side = Math.sign(oz) || 1;
      if (V.type === 'tac') return Math.hypot(p.x - ox, p.z - side * W) < 2.2;
      if (V.type === 'korner') return Math.hypot(p.x - end * L, p.z - side * W) < 2.2;
      return p.x * end >= L - 5.5 && Math.abs(p.z) <= 5.5;
    },
    goal(V) {
      const [ox, oz] = V.out, end = Math.sign(ox) || 1, side = Math.sign(oz) || 1;
      return V.type === 'tac' ? { x: ox, z: side * W } : V.type === 'korner' ? { x: end * L, z: side * W } : { x: end * (L - 3), z: 0 };
    },
    press(w, k) {
      const d = w.drill, p = w.players[0];
      if (d.step !== 2) { if (d.step < 2) d.note = 'ui.lv.16.first'; return; }
      if (KICK_TYPE[k] !== d.V.type) return finish(w, false, 'E_ATIS_TURU');
      if (!G[16].place(d.V, p)) return finish(w, false, 'E_ATIS_YERI');
      const at = G[16].goal(d.V), spot = d.V.type === 'kale' ? { x: p.x, z: p.z } : at;
      d.step = 3; d.data.spot = spot; p.vx = 0; p.vz = 0;
      Object.assign(w.ball, { x: spot.x, z: spot.z, y: 0 }); fx(w, 'ring', spot); d.note = 'ui.lv.16.who';
      // atışı kimin kullanacağını seçtirmek için çocuk toptan biraz geri çekilir
      p.x = clamp(spot.x - Math.sign(spot.x) * 2.2, -L, L); p.z = clamp(spot.z - Math.sign(spot.z || 1) * 2.2, -W, W);
    },
    tap(w, id) {
      const d = w.drill, q = w.players[id];
      if (d.step !== 3 || !q || q.keeper) return;
      if (q.team !== d.V.who) return finish(w, false, 'E_ATIS_TAKIM');
      const s = d.data.spot, inward = { x: s.x - Math.sign(s.x) * 6, z: s.z * 0.3 };
      q.x = s.x; q.z = s.z; q.vx = 0; q.vz = 0; q.fx = Math.sign(inward.x - s.x) || 1;
      d.step = 4; d.data.taker = q.id; w.ball.y = d.V.type === 'tac' ? 1.7 : 0; d.note = null;
      later(w, 0.6, ['l16go', inward.x, inward.z]);
    },
    step(w, input) {
      const d = w.drill, p = w.players[0], b = w.ball;
      if (d.step === 1 || d.step === 2) {
        move(w, p, input, 5, true); // yan ve arka çizginin biraz dışına da çıkılabilir
        if (d.step === 1 && Math.hypot(p.x - b.x, p.z - b.z) < 1.3) { d.step = 2; fx(w, 'trap', p); }
        if (d.step === 2) { b.x = p.x + p.fx * 0.35; b.z = p.z + 0.05; b.y = 1.05; }
      }
    },
    solve(w) {
      const d = w.drill, p = w.players[0], b = w.ball;
      if (d.step === 1) return toward(p, b.x, b.z);
      if (d.step === 2) {
        if (G[16].place(d.V, p)) return Object.keys(KICK_TYPE).find((k) => KICK_TYPE[k] === d.V.type);
        const g = G[16].goal(d.V); return toward(p, g.x, g.z);
      }
      if (d.step === 3) return `sec-${team(w, d.V.who)[0].id}`;
      return 'bekle';
    },
  };

  // Güvenli saha: çizgilerin içinde ya da hemen yanında takılınacak, çarpılacak her şey tehlikelidir.
  // Güvenli olanlar sahadan açıkça uzakta durur.
  const item = (kind, x, z, danger) => ({ kind, x, z, danger });
  G[17] = {
    codes: ['BES.6.5.1'], board: true, btn: {},
    variants: [
      { me: [-6, 8], items: [item('bags', -3, -2, true), item('puddle', 4, 3, true), item('glass', 9, -10, true), item('cone', -9, 11.8, true), item('bench', 2, -14.5, false), item('cone', -8, 14.5, false), item('goal', 13, 0, true)] },
      { me: [6, 8], items: [item('bike', 1, -11.8, true), item('stone', -6, 2, true), item('rug', 8, 8.5, true), item('cone', 23, -4, false), item('bottle', 5, -1, true), item('bench', -5, 14.5, false)] },
      { me: [0, 8], items: [item('rake', -8, -3, true), item('puddle', -2, 4, true), item('bags', 23, 5, false), item('goal', 11, -1, true), item('cone', -10, 11.8, true), item('glass', 3, -6, true), item('bench', -4, -14.5, false)] },
      { me: [-3, 8], items: [item('stone', 7, -2, true), item('bike', -7, -5, true), item('bench', 4, -11.8, true), item('rug', -23, 3, false), item('cone', 10, 14.5, false), item('bags', 0, 1, true)] },
    ],
    init(w) { const d = w.drill; d.items = d.V.items.map((o, i) => ({ ...o, id: i, fixed: false })); Object.assign(w.ball, { owner: null, x: -1, z: 9 }); },
    pick(w, i) {
      const o = w.drill.items[i]; if (!o) return;
      o.fixed = !o.fixed; fx(w, 'ring', o);
      w.drill.note = !o.fixed ? 'ui.back2' : o.kind === 'goal' ? 'ui.anchored' : o.kind === 'rug' ? 'ui.asked' : 'ui.moved';
    },
    ready(w) {
      const d = w.drill;
      const left = d.items.find((o) => o.danger && !o.fixed), extra = d.items.find((o) => !o.danger && o.fixed);
      if (left) {
        d.data.why = { kind: left.kind, where: Math.abs(left.z) > W ? 'beside' : 'inside' };
        return finish(w, false, 'E_TEHLIKE_KALDI');
      }
      if (extra) { d.data.why = { kind: extra.kind, where: 'safe' }; return finish(w, false, 'E_GEREKSIZ_TASIMA'); }
      d.data.done = true; fx(w, 'whistle', w.ball); later(w, 0.8, ['ok']);
    },
    solve(w) { const d = w.drill, o = d.items.find((x) => x.danger && !x.fixed); if (o) return `esya-${o.id}`; return d.data.done ? 'bekle' : 'hazir'; },
  };

  // Menajer maçı: tek, kesintisiz bir an, yardımsız. 0 topu temiz kazan → 1 boş arkadaşa ver →
  // 2 boş yere koşup topu iste → 3 şut ya da pas kararı.
  G[20] = {
    codes: ['BES.6.5.1', 'BES.6.5.2', 'BES.6.5.3', 'BES.6.5.4'], sides: true,
    btn: { ara: 'slide', pas: 'pass', havadan: 'lob', hiz: 'ask', sut: 'shoot' },
    stepBtn: [['ara'], ['pas', 'havadan'], ['hiz'], ['sut', 'pas', 'havadan']],
    variants: [
      { me: [-6.8, 2], mates: [[0, -6], [3.4, 5]], foes: [{ a: [-9, 0], b: [-15, 0], T: 9, once: true }, [-4, -3.5], [8.2, 6]], keeper: 0.8, shoot: true },
      { me: [-5.8, -4], mates: [[1, 6], [4.3, -5]], foes: [{ a: [-8, -1], b: [-14, -1], T: 9, once: true }, [-3, 3], [7.8, -6]], keeper: -0.8, shoot: false },
      { me: [-8.4, 5], mates: [[3, -7], [-2.8, 5]], foes: [{ a: [-6, -1], b: [-12, 0], T: 9, once: true }, [0.5, -4.5], [8, 3]], keeper: -1, shoot: false },
      { me: [-7, -2], mates: [[1.9, 7], [-1.4, -7]], foes: [{ a: [-10, 0], b: [-16, 1], T: 9, once: true }, [-5, 3], [9.2, -5]], keeper: 1, shoot: true },
    ],
    init(w) {
      const f = foes(w)[0]; Object.assign(w.ball, { owner: f.id, last: f.id, x: f.x - 0.6, z: f.z }); f.fx = -1;
    },
    press(w, k, input) {
      const d = w.drill, me = w.players[0];
      if (d.step === 0) {
        const f = foes(w)[0], code = G[7].check(w);
        const dx = w.ball.x - me.x, dz = w.ball.z - me.z, l = Math.hypot(dx, dz) || 1;
        me.act = 'slide'; me.t = 0.6; me.fx = dx / l; me.fz = dz / l; fx(w, 'slide', me);
        f.path = null;
        if (code === 'E_FAUL') { f.act = 'down'; f.t = 1.4; fx(w, 'foul', f); return finish(w, false, code); }
        if (code) return finish(w, false, code);
        me.x += me.fx * Math.min(l, 1.2); me.z += me.fz * Math.min(l, 1.2); fx(w, 'tackle', w.ball);
        give(w, me); me.fx = 1; d.step = 1;
        // kaybeden rakip geride kalır
        f.x = clamp(me.x - 2.5, -L + 2, L); f.act = 'down'; f.t = 1.2;
        return;
      }
      if (d.step === 1) {
        const q = target(w, input); if (!q) return ask(w);
        return playPass(w, q, k, 'l20run');
      }
      if (d.step === 2) return callFor(w, me, (p) => (p.x < 6 ? 'E_KALEDEN_UZAK' : null), 'l20end');
      const open = goalOpen(w, me);
      if (k === 'sut') return strike(w, open, 'E_SUT_YOLU_KAPALI');
      const q = target(w, input); if (!q) return ask(w);
      if (open) return lose(w, q, 'E_SUT_KACTI', k === 'havadan' ? 3.2 : 0);
      const code = judgePass(w, q, k);
      if (code) return lose(w, q, code, k === 'havadan' ? 3.2 : 0);
      deliver(w, q, k, 'l20shot');
    },
    step(w, input) {
      const d = w.drill, me = w.players[0], f = foes(w)[0];
      if (d.result) return;
      if (d.step === 0 && me.act !== 'slide') {
        move(w, me, input);
        const gap = dist(me, f); if (gap < 1 && gap > 0.01) { me.x = f.x + (me.x - f.x) / gap; me.z = f.z + (me.z - f.z) / gap; }
        if (w.ball.owner === f.id && f.x < -13.5) finish(w, false, 'E_BASKI_YOK');
      }
      if (d.step === 2 && !d.flight) move(w, me, input);
    },
    solve(w) {
      const d = w.drill, me = w.players[0];
      if (d.step === 0) return G[7].solve(w);
      if (d.flight) return 'bekle';
      if (d.step === 1) { const [q, k] = goodPasses(w).find(([x]) => x.id !== 0) || goodPasses(w)[0]; return sel(w, q) || k; }
      if (d.step === 2) {
        const want = d.V.shoot ? (q) => q.x < 10.6 || q.x > 17 || Math.abs(q.z) > 4 || lane(w, q, { x: L, z: 0 }) <= 1.5
          : (q) => q.x < 7 || (Math.hypot(q.x - L, q.z) < 10.5 && lane(w, q, { x: L, z: 0 }) > 1);
        const s = spot(w, me, want);
        return s && Math.hypot(me.x - s.x, me.z - s.z) > 0.9 ? toward(me, s.x, s.z) : 'hiz';
      }
      if (goalOpen(w, me)) return 'sut';
      const [q, k] = goodPasses(w)[0]; return sel(w, q) || k;
    },
  };

  for (const [no, lv] of Object.entries(G)) {
    if (!lv.solve) continue;
    const solve = lv.solve;
    lv.solve = (w) => (w.drill.flight && !(Number(no) === 9 && w.drill.step === 1) ? 'bekle' : solve(w));
  }

  window.GOREV = {
    /** Eylem adını dünyaya uygular (dokunma ve doğrulayıcı aynı yoldan). Tanımazsa false. */
    act(w, id) {
      const [k, v] = id.split('-');
      if (k === 'sec') this.select(w, +v); else if (k === 'yer') this.spotAt(w, +v); else if (k === 'esya') this.item(w, +v); else if (id === 'hazir') this.ready(w); else return false;
      return true;
    },
    DT, levels: G, make, goodPasses, judgePass, lane, space, spot, mates, foes, team, dist, OPEN,
    build(no, round) {
      const lv = G[no], n = lv.variants.length;
      let V = lv.variants[round % n];
      // Aynı durum geri gelirse sahanın öbür yanına çevrilir: doğru cevabın yeri değişir.
      if (Math.floor(round / n) % 2) {
        const flip = (s) => (Array.isArray(s) ? [s[0], -s[1]] : { ...s, a: flip(s.a), b: flip(s.b) });
        V = { ...V, me: flip(V.me), mates: (V.mates || []).map(flip), foes: (V.foes || []).map(flip), keeper: V.keeper === undefined ? undefined : -V.keeper, side: V.side === undefined ? undefined : -V.side,
          out: V.out && flip(V.out), items: V.items && V.items.map((o) => ({ ...o, z: -o.z })), spots: V.spots && V.spots.map(flip) };
      }
      const w = make(no, round, V);
      lv.init?.(w);
      // Top havadayken beklenir (orta turunda vuruş anı hariç).
      w.drill.need = no === 6 ? 4 : [2, 5, 7, 10, 14, 15, 16].includes(no) ? 3 : 2;
      return w;
    },
    /** Bir adım (1/60 sn). girdi: {x,z,pas,ara,havadan,sut,hiz}; dokunulan arkadaş select() ile gelir. */
    tick(w, input = {}) {
      const d = w.drill, lv = G[d.no];
      w.t += DT;
      if (w.fx.length > 40) w.fx.splice(0, w.fx.length - 40);
      for (const p of w.players) { if (p.t > 0) { p.t -= DT; if (p.t <= 0 && p.act !== 'run' && p.act !== 'idle') p.act = 'idle'; } }
      if (!d.result) d.t += DT;
      // yazılı yürüyüşler
      d.pathT += DT;
      for (const p of w.players) {
        const q = p.path;
        const px = p.x, pz = p.z;
        if (q && !d.result && !(p.id === w.ctl && lv.offBall)) {
          const t = Math.max(0, d.pathT - (p.pathStart || 0) - (q.wait || 0)) / q.T;
          const u = q.once ? Math.min(1, t) : 1 - Math.abs(1 - (t % 2));
          p.x = q.a[0] + (q.b[0] - q.a[0]) * u; p.z = q.a[1] + (q.b[1] - q.a[1]) * u;
          p.vx = (p.x - px) / DT; p.vz = (p.z - pz) / DT;
        } else if (p.id !== w.ctl) { p.vx *= 0.8; p.vz *= 0.8; }
        if (p.act === 'idle' || p.act === 'run') {
          const v = Math.hypot(p.vx, p.vz);
          p.act = v > 0.7 ? 'run' : 'idle';
          if (v > 0.7) { p.fx = p.vx / v; p.fz = p.vz / v; }
        }
      }
      // düğmeler yalnız basıldığı anda
      if (!d.result) {
        // dokunuş sayısı: yön kolunu her itiş ve her yeni düğme basışı (çok kısa bırakıp yeniden basma sayılmaz)
        const push = (i) => Math.hypot(i.x || 0, i.z || 0) > 0.3;
        if (push(input) && !push(w.prev)) d.taps = (d.taps || 0) + 1;
        for (const k of Object.keys(lv.btn)) {
          if (input[k] && !w.prev[k] && d.t - (d.up?.[k] ?? -1) > 0.1) d.taps = (d.taps || 0) + 1;
          if (!input[k] && w.prev[k]) d.up = { ...d.up, [k]: d.t };
        }
        for (const k of Object.keys(lv.btn)) {
          if (!input[k] || w.prev[k] || d.result) continue;
          if (d.flight && !(d.no === 9 && d.step === 1) && !(d.no === 18 && d.step === 0)) continue;
          if (lv.stepBtn && !lv.stepBtn[d.step]?.includes(k)) continue;
          d.note = null;
          lv.press(w, k, input);
        }
        lv.step?.(w, input);
        boardStep(w);
      }
      // top
      const b = w.ball, f = d.flight;
      if (f) {
        f.t += DT;
        const u = Math.min(1, f.t / f.T);
        b.x = f.x0 + (f.x1 - f.x0) * u; b.z = f.z0 + (f.z1 - f.z0) * u;
        b.y = f.drop ? Math.max(0.7, 4 * f.h * u * (1 - u) + 0.7 * u) : f.y0 * (1 - u) + 4 * f.h * u * (1 - u);
        b.vx = (f.x1 - f.x0) / f.T; b.vz = (f.z1 - f.z0) / f.T;
        if (u >= 1) { d.flight = null; b.vx = 0; b.vz = 0; run(w, f.end); }
      } else if (b.owner !== null) {
        const p = w.players[b.owner];
        const l = Math.hypot(p.fx, p.fz) || 1;
        b.x += (p.x + (p.fx / l) * 0.6 - b.x) * 0.4; b.z += (p.z + (p.fz / l) * 0.6 - b.z) * 0.4; b.y = 0;
      }
      w.prev = { ...input };
    },
    /** Arkadaşa dokunma. */
    spotAt(w, k) { const lv = G[w.drill.no]; if (!w.drill.result && !w.drill.flight && !w.drill.data.done && w.drill.spots?.[k]) lv.spot(w, k); },
    item(w, i) { const lv = G[w.drill.no]; if (!w.drill.result && !w.drill.data.done) lv.pick?.(w, i); },
    ready(w) { if (!w.drill.result && !w.drill.flight && !w.drill.data.done) G[w.drill.no].ready?.(w); },
    select(w, id) {
      const p = w.players[id], before = w.drill.sel;
      if (!w.drill.result && p && id !== before && p.team === 0 && !p.keeper && id !== w.ball.owner) w.drill.taps = (w.drill.taps || 0) + 1;
      if (G[w.drill.no].tap) { if (!w.drill.result) G[w.drill.no].tap(w, id); return; }
      if (w.drill.data.movable) { if (!w.drill.result && w.drill.data.movable.includes(id)) { w.drill.sel = id; w.drill.note = null; } return; }
      if (!w.drill.result && p && p.team === 0 && !p.keeper && id !== w.ball.owner) { w.drill.sel = id; w.drill.note = null; }
    },
  };
})();
