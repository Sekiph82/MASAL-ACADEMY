// Ek düzen üretici: her iz için kurala göre (konum, açı, sıra) aday kurar, denetler ve game/layouts.js'e yazar.
// Kullanım: node design/make-layouts.cjs
// Denetim: çözülmüş başlamaz · eylem adımlarıyla çözülür · bütün parçalar doğru · nesneler tahtada ve birbirinden ayrı.
const fs = require('fs'), path = require('path');
const GAME = path.join(__dirname, '..', 'game');
const win = {};
for (const f of ['optics.js', 'cases.js']) new Function('window', fs.readFileSync(path.join(GAME, f), 'utf8'))(win);
const O = win.ISIK_OPTICS, C = win.ISIK_CASES;
const PER_SIT = 5;

let seed = 20261231;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const range = (a, b, s = 1) => Array.from({ length: Math.floor((b - a) / s + 1e-9) + 1 }, (_, i) => +(a + i * s).toFixed(2));
const along = (p, a, d) => [+(p[0] + O.vec(a).x * d).toFixed(3), +(p[1] + O.vec(a).y * d).toFixed(3)];
const clone = (x) => JSON.parse(JSON.stringify(x));
const onBoard = (p, m = 0) => p[0] >= -0.3 + m && p[0] <= 7.3 - m && p[1] >= -0.35 + m && p[1] <= 5.2 - m;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Sahnedeki nesneler üst üste gelmesin (aynı nokta = aynı nesne sayılır). */
function clear(sc) {
  const pts = [];
  for (const l of sc.lamps) pts.push([l.x, l.y]);
  for (const t of sc.tiles) if (t.id !== 'long' && !t.water) pts.push([t.x, t.y]);
  for (const it of sc.items) if (it.p && it.kind !== 'spotmark' && it.kind !== 'badge') pts.push(it.p);
  for (let i = 0; i < pts.length; i++) {
    if (!onBoard(pts[i])) return false;
    for (let j = i + 1; j < pts.length; j++) { const d = dist(pts[i], pts[j]); if (d > 0.05 && d < 0.95) return false; }
  }
  return true;
}
function valid(k, v) {
  const c = clone(k.init(v));
  if (!clear(k.scene(v, c))) return false;
  if (C.ready(k, v, c) && k.judge(v, c).parts.every((p) => p.ok)) return false;
  for (let n = 0; n < 200; n++) {
    const id = C.next(k, v, c);
    if (id === 'light') break;
    if (!C.actions(k, v, c).includes(id)) return false;
    C.act(k, v, c, id);
    if (n === 199) return false;
  }
  if (!C.ready(k, v, c) || !k.judge(v, c).parts.every((p) => p.ok)) return false;
  return clear(k.scene(v, c));
}

// ------------------------------------------------------------ iz iz üreticiler (her "say" cümlesinin anlattığı durum korunur)
const PERI_Y = [1, 2, 3, 4];
const GEN = {
  back(sit) {
    const out = sit === 'g' ? pick([40, 50, 70, 110, 130, 140]) : sit === 'a' ? pick([30, 40, 50, 60]) : pick([120, 130, 140, 150]);
    const H = [pick(range(2.5, 4.5, 0.5)), pick([3.6, 4])];
    const v = { sit, H, theta: 0, out };
    if (sit !== 'g') v.M = [sit === 'a' ? 0.5 : 6.5, pick([2, 2.5, 3])];
    if (!onBoard(along(H, out, 2.6), 0.3)) return null;
    return v;
  },
  gap(sit) {
    const left = sit !== 'b', y = sit === 'g' ? pick([3.6, 4]) : pick([1, 4]);
    const lamp = left ? [pick([0, 0.5]), y, 0] : [pick([7, 6.5]), y, 180];
    const H = [pick(range(2.5, 4.5, 0.5)), y];
    const a1 = pick(y < 2 ? (left ? [105, 120, 135, 150] : [30, 45, 60, 75]) : (left ? [30, 45, 60, 75] : [105, 120, 135, 150]));
    let dir = lamp[2], out = O.reflect(dir, a1), last = H;
    const m = [[H, a1]];
    if (sit !== 'g') {
      const H2 = along(H, out, pick([2.4, 2.6, 3])), a2 = pick(range(0, 165, 15));
      if (!onBoard(H2, 0.3) || O.incidence(out, a2) > 75) return null;
      m.push([H2, a2]); dir = out; out = O.reflect(out, a2); last = H2;
    }
    const inLast = sit === 'g' ? lamp[2] : dir, aLast = m[m.length - 1][1];
    const i = O.incidence(inLast, aLast), nrm = O.facingNormal(inLast, aLast);
    if (i < 15 || i > 75) return null;
    // Yanılgılar: yüzeyle açı, ışığın düz devam etmesi, geldiği yana eşit sapma, komşu açılar.
    const flip = O.norm(2 * nrm - out);
    const wrong = shuffle([O.norm(nrm + (O.diff(O.norm(nrm + 90 - i), out) < 5 ? -(90 - i) : 90 - i)), inLast, flip, O.norm(out + 45), O.norm(out - 45), O.norm(nrm + (90 - i)), O.norm(nrm - (90 - i))]);
    const d = pick([2.4, 2.6, 3]), good = along(last, out, d), w = [good];
    if (!onBoard(good, 0.25)) return null;
    for (const q of wrong) {
      if (w.length === 4) break;
      if (O.diff(q, out) < 20) continue;
      for (const len of [d, 2, 3.2]) {
        const p = along(last, q, len);
        if (onBoard(p, 0.25) && w.every((z) => dist(z, p) >= 1.3) && m.every(([z]) => dist(z, p) >= 1.3)) { w.push(p); break; }
      }
    }
    if (w.length < 4) return null;
    const order = shuffle([0, 1, 2, 3]), v = { sit, lamp, m, w: order.map((k) => w[k]), sol: order.indexOf(0) };
    // Yalnız doğru pencere yanmalı.
    const got = C.lit(C.CASES.gap.scene(v, {})).lit;
    return got.length === 1 && got[0] === `w${v.sol}` ? v : null;
  },
  chalk(sit) {
    const H = [[pick([1.3, 1.5, 1.7]), 4], [pick([3.8, 4, 4.2]), pick([1.9, 2.1])], [pick([5.8, 6.05]), 4]];
    const bad = sit === 'g' ? [pick([0, 1, 2])] : sit === 'a' ? shuffle([0, 1, 2]).slice(0, 2).sort() : pick([[], [0], [1], [2], []]);
    const kind = sit === 'a' ? 'unequal' : 'surface';
    const items = H.map((p, i) => {
      const n = pick([75, 90, 105]), ang = pick([25, 30, 35, 55, 60, 65]), s = pick([1, -1]);
      const a = O.norm(n + s * ang), out = O.norm(n - s * ang);
      const wrong = kind === 'surface' ? O.norm(n - s * (90 - ang)) : O.norm(n - s * (ang > 40 ? ang - 22 : ang + 22));
      return { H: p, normal: n, theta: O.norm(n - 90) % 180, i: ang, in: O.norm(a + 180), out, claim: bad.includes(i) ? wrong : out };
    });
    return { sit, bad, items };
  },
  note(sit) {
    const theta = sit === 'g' ? pick([0, 15, 165]) : pick([0, 15, 30, 150, 165]), s = pick([20, 30, 40, 50, 60]);
    const H = [pick([3, 3.6, 4, 4.6]), pick([2.8, 3.2, 3.6, 4])], normal = O.norm(theta + 90);
    const lamp = O.norm(sit === 'g' ? theta + s : sit === 'a' ? theta + 180 - s : normal + s);
    const l = (lamp - normal + 80 + 360) % 360;
    if (l % 5 || l > 160 || !onBoard(along(H, lamp, 2.6)) || !onBoard(along(H, O.reflect(lamp + 180, theta), 2.3))) return null;
    return { sit, theta, s, H, normal, lamp, red: sit === 'a' ? O.norm(theta + 180) : theta };
  },
  pair(sit) {
    const theta = pick([0, 15, 30, 60, 90, 120, 150, 165]), H = [pick([3.5, 4, 4.5]), pick([2.6, 3, 3.4])];
    const ys = sit === 'a' ? [2, 3, 4] : null;
    if (ys) H[1] = pick(ys);
    const d1 = pick(range(0, 345, 15)), d2 = pick(range(0, 345, 15));
    const n1 = O.facingNormal(d1, theta), n2 = O.facingNormal(d2, theta);
    if (O.diff(n1, n2) > 1 || O.diff(d1, d2) < 45 || O.incidence(d1, theta) > 65 || O.incidence(d2, theta) > 65) return null;
    const lamps = [d1, d2].map((d) => along(H, d + 180, 2.7)), windows = [d1, d2].map((d) => along(H, O.reflect(d, theta), 1.6));
    if (![...lamps, ...windows].every((p) => onBoard(p, 0.15))) return null;
    const v = { sit, H, theta, dirs: [d1, d2], ys, start: (theta + pick([30, 45, 60, 120, 135, 150])) % 180, lamps, windows };
    if (sit === 'b') v.one = true;
    return v;
  },
  rail(sit) {
    const AIMS = [315, 330, 345, 0, 15, 30, 45];
    const pos = Math.floor(rnd() * 5), aim = Math.floor(rnd() * 7);
    const H = along([0, pos], AIMS[aim], pick(range(2.5, 5, 0.5)));
    const a = sit === 'a' ? 0 : pick(range(0, 165, 15));
    const out = O.reflect(AIMS[aim], a);
    let m = [[H, a]], w = [], t = along(H, out, pick([2, 2.5, 3]));
    if (sit === 'b') {
      const H2 = along(H, out, pick([2, 2.5, 3])), a2 = pick(range(0, 165, 15));
      if (dist(H, H2) < 1.5) return null;
      m = [[H, a], [H2, a2]]; t = along(H2, O.reflect(out, a2), pick([2, 2.5, 3]));
    }
    if (![...m.map((q) => q[0]), t].every((p) => onBoard(p, 0.15) && p[0] > 1.6)) return null;
    if (sit === 'a') { w = [[pick([2.5, 3, 3.5]), +((H[1] + t[1]) / 2).toFixed(1)]]; }
    const start = { pos: (pos + 2) % 5, aim: (aim + 2) % 7 };
    const v = { sit, m, t, w, sol: { pos, aim }, start };
    let ways = 0;
    for (let p = 0; p < 5; p++) for (let q = 0; q < 7; q++) if (C.CASES.rail.judge(v, { pos: p, aim: q }).parts.every((x) => x.ok)) ways++;
    return ways >= 1 && ways <= (sit === 'a' ? 3 : 2) ? v : null;
  },
  peri(sit) {
    const x = pick([2, 2.5, 3, 3.5]), y1 = sit === 'g' ? pick([0, 1]) : sit === 'a' ? 0 : pick([4, 5]);
    const y = sit === 'b' ? pick([0, 1]) : pick(sit === 'a' ? [1, 2, 3] : [2, 3]);
    const y2 = PERI_Y[y], m = y2 > y1 ? 135 : 45;
    if (Math.abs(y2 - y1) < 2) return null;
    const tx = pick([5, 5.5, 6, 6.5, 7]);
    if (tx - x < 2) return null;
    const w = [[+(x + pick([1.5, 2])).toFixed(1), y1]];
    const wrong = shuffle([0, 45, 90, 135].filter((q) => q !== m));
    return { sit, y1, lx: 0, x, t: [tx, y2], w, sol: { m1: m, y, m2: m }, start: { m1: wrong[0], y: (y + 2) % 4, m2: wrong[1] } };
  },
  path(sit) {
    if (sit === 'a') return { sit, in: pick([210, 215, 220, 225, 230]), H: [pick([3.6, 4, 4.4, 4.8]), pick([3.8, 4])], a1: 0, M: [0.5, pick([2, 2.5])], a2: 90 };
    const v = { sit, in: pick([310, 315, 320, 330, 335]), H: [pick([2, 2.4, 2.8, 3.2]), pick([3.8, 4])], a1: 0, M: [pick([6, 6.5]), pick([2, 2.5])], a2: sit === 'b' ? pick([75, 105, 120]) : 90 };
    const first = O.reflect(v.in, 0);
    const tr = O.trace({ cols: 8, rows: 6, lamp: { x: v.H[0], y: v.H[1], dir: first }, tiles: [{ type: 'mirror', id: 'long', x: v.M[0], y: v.M[1], angle: v.a2, half: 2.7 }] });
    if (!tr.bounces[0] || !onBoard([tr.bounces[0].at.x, tr.bounces[0].at.y], 0.3)) return null;
    return v;
  },
  repair(sit) {
    let lamp, m, t;
    if (sit === 'a') {
      const x1 = pick([1.5, 2, 2.5, 3]), x2 = x1 + pick([2, 2.5, 3]), lo = pick([4, 5]), hi = pick([0.5, 1, 1.5]);
      lamp = [0, lo, 0]; m = [[[x1, lo], 45], [[x1, hi], 45], [[x2, hi], 135]]; t = [x2, lo];
    } else {
      const x = pick([2, 2.5, 3, 3.5, 4]), y1 = pick([0.5, 1, 1.5]), y2 = y1 + pick([2.5, 3]), tx = pick([5.5, 6, 6.5, 7]);
      lamp = [0, y1, 0]; m = [[[x, y1], 135], [[x, y2], 135]]; t = [tx, y2];
      if (tx - x < 2) return null;
      if (sit === 'b') { lamp = [7, y1, 180]; m = m.map(([p, a]) => [[7 - p[0], p[1]], 180 - a]); t = [7 - t[0], t[1]]; }
    }
    const bad = Math.floor(rnd() * m.length);
    return { sit, lamp, m, t, bad, was: (m[bad][1] + pick([30, 45, 60, 120, 135, 150])) % 180 };
  },
  witness(sit) {
    let M, a, into, pts;
    if (sit === 'b') {
      a = 90; M = [pick([0.5, 1, 1.5]), pick([1.5, 2, 2.5])]; into = pick([150, 160, 200, 210, 220]);
      const x = pick([4.5, 5, 5.5]), o = O.reflect(into, a), d = O.vec(o), len = (x - M[0]) / d.x, y = M[1] + d.y * len;
      if (len <= 0 || y < -0.1 || y > 4.9) return null;
      const sol = Math.floor(y - 0.001 >= 0 ? Math.min(4, Math.floor(y)) : 0), base = y - sol;
      pts = range(0, 4).map((i) => [x, +(base + i).toFixed(3)]);
      return finish(M, a, into, pts, sol);
    }
    a = 0; into = sit === 'g' ? pick([30, 45, 60]) : pick([120, 135, 150]);
    M = [sit === 'g' ? pick([1.5, 2, 2.5, 3, 3.5]) : pick([3.5, 4, 4.5, 5, 5.5]), pick([1, 1.5])];
    const y = 4, o = O.reflect(into, a), d = O.vec(o), len = (y - M[1]) / d.y, x = M[0] + d.x * len;
    if (len <= 0 || x < 0 || x > 7) return null;
    const sol = Math.floor(x), base = x - sol;
    pts = range(0, 6).map((i) => [+(base + i).toFixed(3), y]);
    return finish(M, a, into, pts, sol);
    function finish(M2, a2, in2, line, solIndex) {
      if (!onBoard(along(M2, in2 + 180, 2.6)) || !line.every((p) => onBoard(p))) return null;
      return { sit, M: M2, a: a2, in: in2, line, sol: solIndex, start: (solIndex + 3) % line.length };
    }
  },
  data(sit) {
    return { sit, need: sit === 'g' ? 3 : 4, p: pick([15, 25, 35, 55, 65, 75]), back: sit === 'b', M2: [pick([5.2, 5.6, 6]), pick([3.6, 4])] };
  },
  fair(sit) {
    return { sit, s: pick([20, 30, 40, 50, 60, 70]), diffThing: sit === 'g' ? 'size' : sit === 'a' ? 'bright' : 'far' };
  },
  foil(sit) {
    if (sit === 'b') {
      const out = pick([60, 120]), flat = ((270 + out) / 2) % 180;
      const a = [0, 1, 2].map(() => pick([15, 30, 45, 60, 120, 135, 150, 165].filter((q) => Math.abs(q - flat) >= 30)));
      return new Set(a).size === 3 ? { sit, a, mode: 'flat', out } : null;
    }
    const a = [0, 1, 2].map(() => pick([0, 15, 20, 25, 30, 150, 155, 160, 165]));
    if (new Set(a).size !== 3) return null;
    const v = { sit, a, mode: 'match' };
    const spots = C.CASES.foil.scene(v, C.CASES.foil.init(v)).items.filter((q) => q.kind === 'spotmark').map((q) => q.p);
    // Üç leke birbirinden ayrı seçilebilmeli.
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (dist(spots[i], spots[j]) < 1.1 || Math.abs(spots[i][0] - spots[j][0]) < 0.5) return null;
    return v;
  },
  water(sit) {
    const x0 = pick(range(1.1, 1.7, 0.1)), step = pick([1, 1.1, 1.2]);
    const wx = [x0, +(x0 + step).toFixed(1), +(x0 + 2 * step).toFixed(1)];
    if (wx[2] > 3.7) return null;
    const waves = sit === 'g' ? [0, 0, 0] : sit === 'a' ? [pick([30, 15, 0, 165]), pick([0, 15, 165]), pick([0, 15, 30])] : [pick([25, 15, 165]), pick([10, 0, 30]), pick([5, 20, 160])];
    if (sit === 'a' && new Set(waves).size < 3) return null;
    const v = { sit, waves, sluice: sit === 'b', wx };
    const a = v.sluice ? [0, 0, 0] : waves;
    const xs = wx.map((x, i) => { const d = O.vec(O.reflect(315, a[i])); return x + d.x * (3.6 / -d.y); });
    if (xs.some((x) => x < -0.1 || x > 7.1)) return null;
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (Math.abs(xs[i] - xs[j]) < 0.8) return null;
    return v;
  },
  guards(sit) {
    const S = [pick(sit === 'b' ? [3, 3.5] : [3, 3.5, 4]), 1.4];
    if (sit === 'g') return { sit, in: pick([315, 330, 210, 225]), only: null, S };
    if (sit === 'a') return { sit, in: pick([325, 330, 335, 355, 0, 5]), only: 2, S };
    return { sit, in: pick([205, 210, 215]), only: 0, S };
  },
  glare(sit) {
    const W = [pick([3.3, 3.8, 4.3]), 1.8];
    if (sit === 'a') {
      const into = pick([240, 250, 260, 280, 290, 300]);
      const walkers = shuffle([200, 215, 235, 255, 270, 285, 305, 325, 340]).slice(0, 3).sort((p, q) => p - q);
      if (walkers[1] - walkers[0] < 30 || walkers[2] - walkers[1] < 30) return null;
      const a0 = pick([0, 15, 30, 45, 135, 150, 165]);
      // Parlak cam en az bir kişinin gözünü almalı; yoksa parlak cam da doğru cevap olurdu.
      if (!walkers.some((d) => O.diff(O.reflect(into, a0), d) <= 22)) return null;
      return { sit, in: into, walkers, a0, fixed: true, W };
    }
    const into = sit === 'g' ? pick([225, 240, 250, 260]) : pick([280, 290, 300, 315]);
    const a0 = sit === 'g' ? pick([30, 45, 60]) : pick([120, 135, 150]);
    const d = O.reflect(into, a0);
    if (O.vec(d).y > -0.05 && Math.abs(O.vec(d).x) < 0.3) return null;
    if (d < 190 || d > 350) return null;
    return { sit, in: into, walkers: [d], a0, fixed: false, W };
  },
  hunt(sit) {
    const smooth = Object.keys(C.SMOOTH).filter((k) => C.SMOOTH[k]), rough = Object.keys(C.SMOOTH).filter((k) => !C.SMOOTH[k]);
    return { sit, items: shuffle([...shuffle(smooth).slice(0, 2), ...shuffle(rough).slice(0, 2)]) };
  },
  casefile(sit) {
    const who = pick([0, 1, 2]);
    let spots = [pick([1.8, 2, 2.2]), pick([3.8, 4]), pick([5.4, 5.6, 5.8])].map((x) => [[x, pick([3.4, 3.6, 3.8, 4])], pick([0, 0, 15, 165]), false]);
    let lampAt = [0.3, pick([0.8, 1, 1.2, 1.4])];
    if (sit === 'a') spots[who][2] = true;
    else spots[pick([0, 1, 2].filter((i) => i !== who))][2] = true;
    if (sit === 'b') { lampAt = [6.7, lampAt[1]]; spots = spots.map(([p, a, r]) => [[+(7 - p[0]).toFixed(2), p[1]], (180 - a) % 180, r]); }
    const v = { sit, lampAt, spots, win: sit === 'a' ? 'wide' : null, who };
    const wins = C.CASES.casefile.window(v);
    if (!wins.every((w) => onBoard(w, 0.2))) return null;
    // Yanlış düz aday da aynı vitrine yollamasın.
    if (sit !== 'a') for (let i = 0; i < 3; i++) if (i !== who && !spots[i][2]) {
      const out = O.reflect(C.CASES.casefile.inDir(v, i), spots[i][1]), to = O.angleOf(wins[0][0] - spots[i][0][0], wins[0][1] - spots[i][0][1]);
      if (O.diff(out, to) < 20) return null;
    }
    return v;
  },
  lab(sit) {
    const v = { sit, two: sit === 'a', wall: sit === 'b' };
    const t = pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    v.start = { t, x: Math.floor(rnd() * 5), m1: pick([0, 90, 150]), m2: pick([0, 90, 150]), wx: pick([0, 6]) };
    return v;
  },
};

/** Denetimden geçen, birbirinden farklı düzenler. */
function make(name, sit, n, have) {
  const k = C.CASES[name], seen = new Set(have.map((v) => sig(v))), out = [];
  for (let tries = 0; out.length < n && tries < 500000; tries++) {
    const v = GEN[name](sit);
    if (!v || seen.has(sig(v))) continue;
    let ok = false;
    try { ok = valid(k, v); } catch { ok = false; }
    if (!ok) continue;
    seen.add(sig(v)); out.push(v);
  }
  if (out.length < n) console.warn(`${name} ${sit}: yalnız ${out.length}/${n}`);
  return out;
}
const sig = (v) => JSON.stringify(v);

const layouts = {};
for (const k of C.LIST) {
  layouts[k.name] = [];
  for (const sit of ['g', 'a', 'b']) {
    const have = k.variants.filter((v) => v.sit === sit);
    layouts[k.name].push(...make(k.name, sit, PER_SIT - have.length, [...have, ...layouts[k.name]]));
  }
}

// ------------------------------------------------------------ 1. izin çizim ve kurma düzenleri: aynalama ile
const single = (dirIn, i, s, H) => {
  const normal = O.norm(dirIn + 180 + s * i);
  return { in: dirIn, i, theta: O.norm(normal - 90) % 180, normal, out: O.norm(dirIn + 180 + 2 * s * i), H };
};
for (const [name, n] of [['tahmin', 8], ['normal', 8]]) {
  layouts[name] = [];
  const seen = new Set();
  for (let tries = 0; layouts[name].length < n && tries < 5000; tries++) {
    const v = single(pick([0, 90, 180, 270]), pick([20, 25, 30, 35, 55, 60, 65, 70]), pick([1, -1]), [pick([2.5, 3, 3.5, 4, 4.5]), pick([1.5, 2, 2.5, 3, 3.5])]);
    if (!onBoard(along(v.H, v.in + 180, 2.6)) || !onBoard(along(v.H, v.out, 2.2))) continue;
    if (dist(along(v.H, v.in + 180, 2.6), along(v.H, v.out, 2.2)) < 1.4 || seen.has(sig(v))) continue;
    seen.add(sig(v)); layouts[name].push(v);
  }
}
const R0 = {};
new Function('window', fs.readFileSync(path.join(GAME, 'rules.js'), 'utf8'))(Object.assign(R0, win, { ISIK_LAYOUTS: {} }));
const flip = (v, fx, fy) => {
  const p = ([x, y]) => [+(fx ? 7 - x : x).toFixed(2), +(fy ? 5 - y : y).toFixed(2)];
  const ang = (a) => (fx !== fy ? (180 - a) % 180 : a);
  const dir = (d) => { let r = fx ? (540 - d) % 360 : d; if (fy) r = (360 - r) % 360; return r; };
  return { lamps: v.lamps.map(([x, y, d]) => [...p([x, y]), dir(d)]), m: v.m.map(p), targets: v.targets.map(p), walls: v.walls.map(p), sol: v.sol.map(ang), start: v.start.map(ang) };
};
layouts.kur = R0.GAME_RULES.VARIANTS.kur.slice(0, 4).flatMap((v) => [flip(v, true, false), flip(v, false, true), flip(v, true, true)]);

const head = `// Işık Dedektifi — kurala göre üretilmiş ek düzenler. ÜRETİLEN DOSYA: design/make-layouts.cjs (elle değiştirme).
// Her düzen üretimde denetlendi: çözülmüş başlamaz, eylem adımlarıyla çözülür, parçalar tahtada ve ayrıktır.`;
const body = Object.entries(layouts).map(([k, list]) => `  ${k}: [\n${list.map((v) => `    ${JSON.stringify(v)},`).join('\n')}\n  ],`).join('\n');
fs.writeFileSync(path.join(GAME, 'layouts.js'), `${head}
window.ISIK_LAYOUTS = {
${body}
};
for (const k of window.ISIK_CASES.LIST) k.variants.push(...(window.ISIK_LAYOUTS[k.name] || []));
`);
console.log(Object.entries(layouts).map(([k, l]) => `${k}:${l.length}`).join(' '));
