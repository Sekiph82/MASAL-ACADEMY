// Kuvvet Arenası v2 — ortak dünya geometrisi (3D görünüm, 2D yedek ve DOM tutamaçları aynı noktaları kullanır). Saf, three yok.
export const GEOM = {
  LANE_Z: 0.9, CRANE_Z: -7.4, SX: 0.2, SY: 0.08, KID: 16, GHOST_DZ: -0.95,
  crate: { x: { c: [0, 0.5, 0.9], h: 0.5 }, y: { c: [0, 4.0, -7.4], h: 0.45 } },
  PHYS_K: 0.12, PHYS_KY: 0.038, PHYS_T: 2.6, LIM_X: 6.5, LIM_Y: [-2.6, 2.75], CRANE_TOP: 8.85, WEIGHT: 4,
};
export const COL = { pos: '#2f7fe0', neg: '#f0801c', net: '#8b3fd9', gone: '#dfe5ec', glow: '#ffd23f', bad: '#e23b2e' };
/** Dünya noktası (bağımsız fonksiyon: 2D yedek de aynı geometriyi kullanır). kind: app|tip|net|netbase|crate|gauge|kid */
export function worldPoint(m, kind, i = 0, v = null, d = 0) {
  const ax = m.axis; const C = GEOM.crate[ax]; const S = ax === 'x' ? GEOM.SX : GEOM.SY;
  const c = [C.c[0] + (ax === 'x' ? d : 0), C.c[1] + (ax === 'y' ? d : 0), C.c[2]];
  const sgn = (f) => Math.sign(f) || 1;
  if (kind === 'crate') return c;
  if (kind === 'weight') return [c[0] + 0.78, c[1], c[2] + 0.45]; // dikey: dengedeki gri ağırlık/destek okları
  if (kind === 'app' || kind === 'tip' || kind === 'gauge') {
    const s = sgn(m.forces[i].sign); const val = v ?? m.forces[i].val;
    const app = ax === 'x' ? [c[0] + s * C.h, c[1] + 0.12, c[2]] : [c[0], c[1] + s * C.h, c[2]];
    if (kind === 'app') return app;
    if (kind === 'gauge') return ax === 'x' ? [c[0] + s * (C.h + GEOM.KID * S + 0.35), 1.55, c[2]] : [c[0] + 0.62, c[1] + s * (C.h + 0.28), c[2] + 0.2]; // dikeyde etiket halatın bağlandığı noktanın hemen yanında
    return ax === 'x' ? [app[0] + s * val * S, app[1], app[2]] : [app[0], app[1] + s * val * S, app[2]];
  }
  if (kind === 'netbase' || kind === 'net') {
    const base = ax === 'x' ? [c[0], c[1] + C.h + 0.55, c[2]] : [c[0] - 0.85, c[1], c[2] + 0.2];
    if (kind === 'netbase') return base;
    const n = v ?? m.net;
    return ax === 'x' ? [base[0] + n * S, base[1], base[2]] : [base[0], base[1] + n * S, base[2]];
  }
  return c;
}

