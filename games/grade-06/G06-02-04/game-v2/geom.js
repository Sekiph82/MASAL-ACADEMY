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
  const ax = m.axis; const C = GEOM.crate[ax]; const S = ax === 'x' ? GEOM.SX : GEOM.SY;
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
    if (kind === 'gauge') return ax === 'x' ? [c[0] + s * (C.h + GEOM.KID * S + 0.35 + j * GEOM.MEMBER), 1.55, c[2]] : [c[0] + 0.62 + j * 1.05, c[1] + s * (C.h + 0.28), c[2] + 0.2];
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
