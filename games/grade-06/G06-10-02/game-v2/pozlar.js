// Çizim kareleri: hangi eylemde hangi sayfanın hangi karesi. Sayfalar: kid (temel), move (hareket), act (eylem); 4×4, hücre 256.
// ANCHOR: topun durduğu el noktası (hücre pikseli, sağa bakarken). Resimlerden gözle ölçüldü.
export const FRAME = {
  ready: ['kid', 4], chest: ['kid', 5], bounce: ['kid', 6], catch: ['kid', 7], gather: ['kid', 8], takeoff: ['kid', 9], top: ['kid', 10], land: ['kid', 11], high: ['kid', 12], low: ['kid', 13], front: ['kid', 14], joy: ['kid', 15],
  run: ['move', 0], drib0: ['move', 4], lowSlide: ['move', 8], lunge: ['move', 12], block: ['move', 13], fooled: ['move', 14], screen: ['move', 15],
  chestWind: ['act', 0], bounceWind: ['act', 1], overWind: ['act', 2], overThrow: ['act', 3], relax: ['act', 4], secure: ['act', 5], pivot: ['act', 6], pivotStep: ['act', 7],
  dip: ['act', 8], raise: ['act', 9], release: ['act', 10], follow: ['act', 11], step1: ['act', 12], step2: ['act', 13], reboundJump: ['act', 14], reboundLand: ['act', 15],
};
const F = FRAME;
const at = (frame, n) => [frame[0], frame[1] + n];

export function frameOf(w, p) {
  const S = window.BKSAHA;
  const moving = Math.hypot(p.vx, p.vz);
  const has = w.ball.owner === p.id;
  const cycle = (hz, n) => Math.floor(w.t * hz) % n;
  switch (p.act) {
    case 'turnike': { const t = w.shot.t; return t < 0.2 ? F.step1 : t < S.LAYUP.takeoff ? F.step2 : t < 0.66 ? F.takeoff : t < 0.98 ? F.top : F.land; }
    case 'sut': { const t = w.shot.t; return t < 0.28 ? F.dip : t < 0.55 ? F.raise : F.release; }
    case 'in': return w.shot?.kind === 'sut' ? F.follow : F.land;
    case 'kurGogus': return F.chestWind;
    case 'kurSektir': return F.bounceWind;
    case 'kurBas': return F.overWind;
    case 'atGogus': return F.chest;
    case 'atSektir': return F.bounce;
    case 'atBas': return F.overThrow;
    case 'topar': case 'uzgun': return F.relax;
    case 'al': return F.secure;
    case 'iste': return F.catch;
    case 'tutar': return has ? F.ready : F.catch;
    case 'sevinc': return F.joy;
    case 'zipla': case 'blok': return F.block;
    case 'kap': return F.secure;
    case 'hamle': return F.lunge;
    case 'yanildi': return F.fooled;
    case 'perde': return F.screen;
    case 'pivot': return F.pivot;
    case 'don': case 'adim': return F.pivotStep;
    case 'sur': return at(F.drib0, [0, 1, 2, 2, 3, 0][Math.floor(S.dribblePhase(w) * 6) % 6]);
    case 'kos': return at(F.run, cycle(moving > 2.6 ? 11 : 8, 4));
    case 'yan': return cycle(6, 2) ? F.pivot : F.ready;
    case 'kayar': return at(F.lowSlide, (p.guard === 'yukari' || p.guard === 'zipla' ? 2 : 0) + cycle(7, 2));
    default: break;
  }
  if (p.team === 1) return p.guard === 'yukari' ? F.high : p.guard === 'orta' ? at(F.lowSlide, 1) : F.low;
  if (has) return w.level === 'pivot' ? F.pivot : F.ready;
  return moving > 0.35 ? at(F.run, cycle(8, 4)) : F.relax;
}

const A = {
  kid4: [172, 150], kid9: [165, 70], kid10: [180, 45], kid8: [160, 170],
  move4: [175, 165], move5: [180, 180], move6: [182, 200], move7: [178, 180],
  act0: [150, 135], act1: [140, 175], act2: [110, 55], act5: [160, 135], act6: [105, 165], act7: [100, 165], act8: [160, 150], act9: [150, 70], act12: [150, 165], act13: [165, 135],
};
export const ANCHOR = { a: A, b: {}, c: {} };
