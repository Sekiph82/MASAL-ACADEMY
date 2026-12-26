// Bulut bölümünün sonucu: bahçe büyür ya da kurur, harman kuru kalır ya da çamur olur; çiftçi sevinir ya da üzülür.
import { Group } from 'three';
import { Builder } from './aerie/aerie-core.js';
const { sin, cos, max, min, abs } = Math;

// garden: 2 dolgun, 1 cılız, 0 kurumuş. floor: 'dry' | 'mud' | 'slope'.
export function createOutcome(stage, land, mat, items, still) {
  const root = new Group(); stage.add(root); const moving = [];
  const mesh = (b, parent) => b.mesh(parent, mat);
  for (const [i, it] of items.entries()) {
    const [x, z] = it.at, y = max(0, land.y(x, z)), g = new Group(), ground = (dx, dz) => max(0, land.y(x + dx, z + dz)) - y; g.position.set(x, y, z); g.scale.setScalar(1.4); root.add(g);
    const base = new Builder(), crop = new Builder(), crops = new Group(); g.add(crops);
    const good = it.kind === 'garden' ? it.state === 2 : it.state === 'dry';
    if (it.kind === 'garden') {
      base.rod([0, -16, 0], [0, 0.5, 0], 10, 0x8f8570, 14, 16.4); base.ball(0, 0.4, 0, 15.8, 0.4, 15.8, it.state === 2 ? 0x6b4526 : it.state === 1 ? 0x8a6a40 : 0xc9a86a, 24, 6);
      for (let k = 0; k < 18; k++) { const a = k * 0.349; base.rod([cos(a) * 16, 0, sin(a) * 16], [cos(a) * 16, 3, sin(a) * 16], 0.45, 0x8a5a2e, 5); }
      for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) { if (abs(a) + abs(c) > 3 || (c > 0 && a === 2)) continue; const px = a * 5.4, pz = c * 5.4;
        if (it.state === 2) { crop.rod([px, 0, pz], [px, 3, pz], 0.35, 0x6b4a2c, 5); crop.ball(px, 4, pz, 2.5, 2.3, 2.5, 0x2e8a2c, 8, 6); for (let f = 0; f < 4; f++) { const t = f * 1.7 + a; crop.ball(px + cos(t) * 2.1, 4 + 0.7 * sin(f * 2), pz + sin(t) * 2.1, 0.7, 0.7, 0.7, 0xe0352b, 6, 5); } }
        else if (it.state === 1) { crop.ball(px, 1.4, pz, 1.4, 1.3, 1.4, 0x8d9b3c, 7, 5); if ((a + c) & 1) crop.ball(px + 1, 1.8, pz + 0.8, 0.45, 0.45, 0.45, 0xd9872b, 5, 4); }
        else { crop.rod([px, 0, pz], [px + 0.5, 4.2, pz], 0.5, 0x5a3a1c, 5); crop.rod([px + 0.5, 4.2, pz], [px + 2.4, 2.4, pz + 0.4], 0.32, 0x5a3a1c, 4); crop.rod([px + 0.3, 2.8, pz], [px - 1.6, 3.6, pz - 0.5], 0.25, 0x5a3a1c, 4); crop.ball(px + 2.5, 2, pz + 0.4, 1, 0.45, 1, 0xa8772f, 5, 4); } }
    } else {
      const mud = it.state === 'mud';
      base.rod([0, -16, 0], [0, 0.5, 0], 9, 0x8f8570, 14, 15.4); base.ball(0, 0.5, 0, 14.8, 0.4, 14.8, mud ? 0x4a3524 : 0xd9ccab, 28, 6);
      for (let k = 0; k < 22; k++) { const a = k * 0.2856; base.ball(cos(a) * 15, 0.7, sin(a) * 15, 1.4, 0.8, 1.4, 0x9a907c, 6, 4); }
      if (mud) for (const [px, pz, r] of [[-5, 3, 5], [6, -4, 4], [3, 7, 3.4], [-6, -7, 3]]) base.ball(px, 0.6, pz, r, 0.35, r * 0.8, 0x5d7f99, 14, 5);
      for (let k = 0; k < 7; k++) { const a = k * 0.9, r = k ? 8 : 0, px = cos(a) * r, pz = sin(a) * r;
        if (it.state === 'dry') { crop.rod([px, 0.5, pz], [px, 5.4, pz], 2.1, 0xe8b53c, 9, 0.6); crop.rod([px, 2.6, pz], [px, 3.3, pz], 1.55, 0x9a5a1c, 9, 1.45); crop.ball(px, 5.8, pz, 1.3, 0.8, 1.3, 0xf6d570, 7, 5); }
        else if (mud) crop.rod([px - 2.4 * cos(a * 2), 1, pz - 2.4 * sin(a * 2)], [px + 2.4 * cos(a * 2), 1.2, pz + 2.4 * sin(a * 2)], 1.1, 0x8b7a54, 7, 0.7);
        else { const slide = k * 2.6, hx = ground(8, 0) < ground(-8, 0) ? 1 : -1; crop.rod([px * 0.5 + hx * slide, 1.4 - slide * 0.25, pz], [px * 0.5 + hx * (slide + 4), 1.2 - slide * 0.3, pz + 1], 1.2, 0xd8a83a, 7, 0.6); } }
    }
    mesh(base, g); mesh(crop, crops);
    // çiftçi: 9 birim boyunda, kameraya bakan tarafta durur
    const man = new Group(), body = new Builder(), arms = new Group(), arm = new Builder(), head = new Group(), hb = new Builder(); man.position.set(-8 * it.side, 0.5, 14 * it.side); g.add(man);
    for (const s of [-0.7, 0.7]) body.rod([s, 0, 0], [s, 3, 0], 0.55, 0x2f4560, 6); body.rod([0, 2.8, 0], [0, 6.4, 0], 1.5, i ? 0x2f7f9c : 0xc4412b, 10, 1.15);
    hb.ball(0, 0, 0, 1.15, 1.2, 1.15, 0xe2aa7e, 10, 8); hb.rod([0, 0.7, 0], [0, 0.95, 0], 2.1, 0xd9b253, 12, 2.1); hb.rod([0, 0.9, 0], [0, 2, 0], 1.1, 0xd9b253, 10, 0.8); head.position.set(0, 7.5, 0);
    for (const s of [-1, 1]) arm.rod([s * 1.2, 0, 0], good ? [s * 3.4, 2.8, 0] : [s * 1.8, -3, 0.5 * it.side], 0.42, 0xe2aa7e, 6); arms.position.set(0, 6, 0);
    mesh(body, man); mesh(arm, arms); mesh(hb, head); man.add(arms, head);
    if (!good) { head.position.set(0, 7, 0.9 * it.side); head.rotation.x = 0.45 * it.side; man.rotation.x = 0.1 * it.side; }
    moving.push((now) => { const t = now - (it.delay || 0), grow = still ? 1 : min(1, max(0.02, (t - 0.2) / 2.4)); crops.scale.y = it.kind === 'garden' ? grow : 1; if (still) return;
      if (good) { man.position.y = 0.5 + abs(sin(t * 4 + i)) * 1.6; arms.rotation.z = 0.12 * sin(t * 8); } else { head.rotation.y = 0.45 * sin(t * 3); } });
  }
  let t = 0; const tick = (dt) => { t += dt; for (const f of moving) f(t); }; tick(0);
  return { tick, dispose() { stage.remove(root); root.traverse((o) => o.geometry?.dispose()); } };
}
