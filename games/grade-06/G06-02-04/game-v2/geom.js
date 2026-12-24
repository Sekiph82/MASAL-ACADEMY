// Kuvvet Arenası v2 — ortak dünya geometrisi (3D görünüm, 2D yedek ve DOM tutamaçları aynı noktaları kullanır). Saf, three yok.
// Aynı yöndeki kuvvetler uç uca dizilir (bir yönün ilk kuvveti sandık yüzünden başlar, sonraki öncekinin ucundan).
export const GEOM = {
  LANE_Z: 0.9, CRANE_Z: -7.4, SX: 0.2, SY: 0.08, KID: 18, GHOST_DZ: -0.95, MEMBER: 0.85,
  crate: { x: { c: [0, 0.5, 0.9], h: 0.5 }, y: { c: [0, 4.0, -7.4], h: 0.45 } },
  PHYS_K: 0.12, PHYS_KY: 0.038, PHYS_T: 2.6, LIM_X: 6.5, LIM_Y: [-2.6, 2.75], CRANE_TOP: 8.85, WEIGHT: 4,
};
export const COL = { pos: '#2f7fe0', pos2: '#7fb2f2', neg: '#f0801c', neg2: '#f7b26a', net: '#8b3fd9', target: '#d9c6f4', gone: '#dfe5ec', glow: '#ffd23f', bad: '#e23b2e' };
const sgn = (f) => Math.sign(f) || 1;
/** i. kuvvetin yönündeki sırası (aynı yöndeki önceki kuvvet sayısı) ve uç uca başlangıç uzaklığı (blok). */
export function slot(m, i, s = sgn(m.forces[i].sign)) {
  let j = 0, off = 0;
  for (let k = 0; k < i; k++) if (sgn(m.forces[k].sign) === s && (m.forces[k].val > 0 || !m.forces[k].free)) { j++; off += m.forces[k].val; }
  return { j, off };
}
/** Dünya noktası (bağımsız fonksiyon: 2D yedek de aynı geometriyi kullanır).
 *  kind: app|tip|gauge|side|net|netbase|target|targetbase|crate|weight. v: tip/net/target için değer (serbest yönlü kuvvette işaretli). */
export function worldPoint(m, kind, i = 0, v = null, d = 0) {
  if (kind.startsWith('b.')) return basicPoint(m, kind, i, v);
  const ax = m.axis === 'b' ? 'x' : m.axis; const C = GEOM.crate[ax]; const S = ax === 'x' ? GEOM.SX : GEOM.SY;
  const c = [C.c[0] + (ax === 'x' ? d : 0), C.c[1] + (ax === 'y' ? d : 0), C.c[2]];
  const along = (p, s, n) => (ax === 'x' ? [p[0] + s * n * S, p[1], p[2]] : [p[0], p[1] + s * n * S, p[2]]);
  const face = (s) => (ax === 'x' ? [c[0] + s * C.h, c[1] + 0.12, c[2]] : [c[0], c[1] + s * C.h, c[2]]);
  if (kind === 'crate') return c;
  if (kind === 'weight') return [c[0] + 0.42, c[1], c[2] + 0.45]; // dikey: dengedeki ince gri ağırlık/destek okları (sandığın ön sağı)
  if (kind === 'side') return along(face(i ? -1 : 1), i ? -1 : 1, v ?? 0); // i: 0 olumlu yön, 1 olumsuz yön; v: yüzden blok sayısı
  if (kind === 'app' || kind === 'tip' || kind === 'gauge') {
    const f = m.forces[i]; let s = sgn(f.sign); let val = v ?? f.val;
    if (f.free && v != null) { s = Math.sign(v) || s; val = Math.abs(v); }
    const { j, off } = slot(m, i, s);
    if (kind === 'gauge') return ax === 'x' ? [c[0] + s * Math.min(C.h + GEOM.KID * S + 0.35 + j * GEOM.MEMBER, 3.9 + j * 0.95), 1.0, c[2] + 0.3] : [c[0] + 0.62 + j * 1.05, c[1] + s * (C.h + 0.28), c[2] + 0.2];
    const app = along(face(s), s, off);
    return kind === 'app' ? app : along(app, s, val);
  }
  if (kind === 'netbase' || kind === 'net' || kind === 'targetbase' || kind === 'target') {
    const tg = kind.startsWith('target');
    const base = ax === 'x' ? [c[0], c[1] + C.h + 0.55 + (tg ? 0.36 : 0), c[2]] : [c[0] - 0.85 - (tg ? 0.4 : 0), c[1], c[2] + 0.2];
    if (kind === 'netbase' || kind === 'targetbase') return base;
    const n = v ?? (tg ? m.target : m.net);
    return along(base, 1, n);
  }
  return c;
}

// ---------------------------------------------------------------- temel seviyeler L01–L08: istasyon geometrisi
// Şema tahtası: pistin arkasında dikey yeşil tahta; ızgara noktası (gx, gy) → dünya. Kare = 1 ölçek birimi.
export const BOARD = { c: [0, 3.3, -1.75], cell: 0.34, cols: 20, rows: 12 };
export const gridPoint = (gx, gy) => [BOARD.c[0] - (BOARD.cols * BOARD.cell) / 2 + gx * BOARD.cell, BOARD.c[1] - (BOARD.rows * BOARD.cell) / 2 + gy * BOARD.cell, BOARD.c[2] + 0.09];
export const DV = { R: [1, 0], L: [-1, 0], U: [0, 1], D: [0, -1] };
/** Tahtada gösterilen okların yerleşimi: kurulacak oklar (arrow adımı) ve gösterim okları (show/sort/words). */
export function boardArrows(s) {
  if (!s) return [];
  if (s.t === 'arrow') {
    const n = s.arrows.length;
    const vert = n === 2 && s.arrows.some((A) => A.fixed) && s.arrows.every((A) => A.ok && 'UD'.includes(A.ok.d)) && s.arrows[0].ok.d !== s.arrows[1].ok.d; // yukarı + aşağı: iki ok aynı cisim noktasından çıkar, tahtada kalır
    return s.arrows.map((A, j) => {
      if (vert && !s.pts) return { start: [10, 6] };
      const row = n === 1 ? 6 : j ? 3 : 9;
      if (s.pts) return { start: null, pts: { L: [8, 6], R: [12, 6] } };
      if (A.init || s.eqopp || A.fixed) return { start: [A.fixed || A.init ? 4 : 10, row] };
      const d = A.ok.d; return { start: d === 'R' ? [3, row] : d === 'L' ? [17, row] : d === 'U' ? [10, 0] : [10, 12] };
    });
  }
  if (s.t === 'count') return [{ start: [2, 7], d: 'R', len: s.n }];
  if (s.t === 'num' && s.board) return [{ start: s.board.d === 'U' ? [10, 1] : [4, 6], d: s.board.d, len: s.board.len }];
  if (s.show) {
    const P = s.show.length === 1 ? [[6, 6]] : s.show.length === 2 ? [[4, 8], [4, 4]] : [[3, 9], [13, 7], [8, 3], [17, 2]];
    return s.show.map((d, j) => ({ start: s.show.length === 2 && !s.lens?.[1] ? P[j] : d === 'L' ? [P[j][0] + 6, P[j][1]] : d === 'D' ? [P[j][0], P[j][1] + 5] : P[j], d, len: (s.lens && s.lens[j]) || 4 }));
  }
  if (s.t === 'sort' && s.arrows) { const P = [[3, 8], [12, 8], [3, 3], [12, 3]]; return s.items.map((d, j) => ({ start: d === 'L' ? [P[j][0] + 5, P[j][1]] : d === 'D' ? [P[j][0] + 2, P[j][1] + 3] : P[j], d, len: 4 })); }
  return [];
}
/** L18–L29 hareket adımları: ok ölçeği (birim/N) ve nesnenin başlangıç x'i (görünüm ve DOM aynı değerleri kullanır) */
const sumA = (a) => (a || []).reduce((x, y) => x + y, 0);
export const mvScale = (s) => Math.min(0.12, 2.4 / Math.max(20, sumA(s.fixR), sumA(s.fixL)));
export const mvX0 = (s) => (s.t === 'plan' ? s.x0 : s.t === 'cut' ? -(Math.sign(s.v0) || 1) * 4.6 : s.v0 ? -Math.sign(s.v0) * 3.2 : 0);
const BENCH_X = [-1.5, 0, 1.5];
const DYN_X = (m) => (m.basic && m.basic.s && m.basic.s.caps ? [-1.3, 0, 1.3] : [0]);
/** 171: seçilen motor vinç ipinin üstüne (ortaya) geçer, ortadaki onun yerine kayar */
export const motorX = (s, st, i) => { const X = [-1.75, 0, 1.75]; const sel = s.opts.indexOf(st && st.m); if (sel < 0 || sel === 1) return X[i]; return i === sel ? 0 : i === 1 ? X[sel] : X[i]; };
export const CREW_X = [2.0, 3.6, 5.2];
/** Temel istasyon noktaları (DOM hedefleri ve 3D aynı noktayı kullanır). */
export function basicPoint(m, kind, i = 0, v = null) {
  const C = GEOM.crate.x; const c = C.c; const h = C.h;
  switch (kind) {
    case 'b.crate': return c;
    case 'b.obj': { const sb = m.basic && m.basic.s; const x = sb && sb.goal === 'start' ? -2 : -(Math.sign(sb && sb.v0) || 1) * 3.2; return [x, 0.6, c[2]]; }
    case 'b.face': return { L: [c[0] - h, c[1], c[2]], R: [c[0] + h, c[1], c[2]], T: [c[0], c[1] + h, c[2]], C: c }[v || 'C'];
    case 'b.rob': return [c[0] + (v === 'L' ? -1 : 1) * (1.6 + i * 0.25), 0.9, c[2] + (i ? 0.5 : 0)];
    case 'b.zone': return [c[0] + (v || 1) * 4.6, 0.05, c[2]];
    case 'b.mvobj': { const sb = m.basic.s; return [sb && ['mv', 'cut', 'plan'].includes(sb.t) ? mvX0(sb) : 0, 1.0, c[2]]; }
    case 'b.mvtip': { // i: 0 sağ, 1 sol; v: kurulacak değer (öğrencinin kısmı) — ok sabit + ayarlı toplamı kadar uzar
      const sb = m.basic.s; const st = m.basic.state; const KBm = window.KA_BASICS; const x0 = mvX0(sb); const sx = i ? -1 : 1;
      const vv = st && st.v ? st.v.slice() : [0, 0]; if (v != null && v !== '') vv[i] = +v; const F = KBm.sides(sb, { v: vv })[i];
      return [x0 + sx * (0.62 + F * mvScale(sb)), 1.1, c[2]];
    }
    case 'b.lane': return [+i, 0.6, c[2] + (+v || 0)]; // pist üstü serbest nokta (x, z kayması): deney tezgâhı kartları
    case 'b.tick': return [window.KA_BASICS.tickX(+(v || i)), 0.05, c[2] + 2.0]; // zaman şeridi: eşit aralıklı çentikler (her biri 0,3 sn)
    case 'b.motor': return [motorX(m.basic.s, m.basic.state, i), 6.7, GEOM.CRANE_Z + 0.35];
    case 'b.load': return [0, 2.55, GEOM.CRANE_Z + 0.35];
    case 'b.crew': return [CREW_X[i], 1.75, c[2] - (m.basic.state.c[i] ? 0 : 1.5)];
    case 'b.bench': return [BENCH_X[i], 1.25, c[2]];
    case 'b.dyn': { const X = DYN_X(m); return [X[i] ?? 0, 6.2, GEOM.CRANE_Z + 0.35]; }
    case 'b.tool': return [-1.8 + i * 1.2, 2.95, GEOM.CRANE_Z + 1.6];
    case 'b.grid': return gridPoint(i, v);
    case 'b.board': return [BOARD.c[0], BOARD.c[1] - (BOARD.rows * BOARD.cell) / 2 - 0.25, BOARD.c[2] + 0.1];
    case 'b.btip': case 'b.bstart': {
      const L = boardArrows(m.basic && m.basic.s)[i]; if (!L) return gridPoint(10, 6);
      const B0 = m.basic.state; const st = B0 && B0.a ? B0.a[i] : null; const start = L.start || (st && st.pt ? L.pts[st.pt] : [10, 6]);
      if (kind === 'b.bstart') return gridPoint(...start);
      const d = v ? v[0] : (st && st.d) || L.d || 'R'; const len = v ? +v.slice(1) : st ? st.len : L.len || 0; const [dx, dy] = DV[d];
      return gridPoint(start[0] + dx * len, start[1] + dy * len);
    }
    default: return c;
  }
}
