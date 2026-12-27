// Bulut bölümünün sonucu: bahçe büyür ya da kurur; harman kuru kalır ya da çamur olur; sulanan tarla arkıyla yeşerir ya da su basar.
// Her parça kendi zemin yüksekliğine oturur: yamaçta havada kalan bir tabla yoktur.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, LinearSRGBColorSpace, Mesh, MeshBasicMaterial } from 'three';
import { Builder } from './aerie/aerie-core.js';
const { sin, cos, max, min, abs, hypot } = Math;

// garden: 2 dolgun, 1 cılız, 0 kurumuş. floor ve canal: 'dry' | 'mud' | 'slope'.
export function createOutcome(stage, land, mat, items, still, make) {
  const root = new Group(); stage.add(root); const moving = [], flatMat = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const mesh = (b, parent) => b.mesh(parent, mat);
  let t = 0; if (!still) for (const it of items) it.delay = 1e9; // büyüme, sahnesi gösterilince başlar
  for (const [i, it] of items.entries()) {
    const [x, z] = it.at, S = it.scale ?? 1.4, g = new Group(); g.position.set(x, 0, z); root.add(g);
    const wild = (px, pz) => max(0, land.y(x + px * S, z + pz * S));
    // Her sahne düz bir seki üstündedir: eğimde toprak havada asılı kalmaz, yırtılmaz; altını taş duvar tutar.
    const R = it.kind === 'garden' ? 17.5 : 16.5, rim = [];
    if (it.kind === 'canal') { const c = [[-20.5, -18.5], [18, -18.5], [18, 18.5], [-20.5, 18.5]]; for (let e = 0; e < 4; e++) for (let k = 0; k < 12; k++) { const a = c[e], b = c[(e + 1) % 4]; rim.push([a[0] + (b[0] - a[0]) * k / 12, a[1] + (b[1] - a[1]) * k / 12]); } }
    else for (let k = 0; k < 40; k++) rim.push([cos(k * Math.PI / 20) * R, sin(k * Math.PI / 20) * R]);
    let level = wild(0, 0); for (const [px, pz] of rim) for (const q of [1, 0.66, 0.33]) level = max(level, wild(px * q, pz * q));
    const ground = () => level;
    // toprağa serili yamalar (toprak, su): araziyi izler
    const pos = [], col = [], c = new Color();
    const vertex = (px, pz, lift) => { const y = ground(px, pz), shade = max(0.62, min(1.12, 1 - (ground(px + 1.5, pz + 1.5) - y) * 0.14)); pos.push(px * S, y + lift, pz * S); col.push(c.r * shade, c.g * shade, c.b * shade); };
    const quad = (a, b, d, e, lift, hex) => { c.setHex(hex, LinearSRGBColorSpace); for (const [px, pz] of [a, b, d, a, d, e]) vertex(px, pz, lift); };
    const disc = (cx, cz, r, hex, lift, squash = 1) => { for (let k = 0; k < 6; k++) for (let n = 0; n < 24; n++) { const p = (rr, a) => [cx + cos(a) * rr, cz + sin(a) * rr * squash], r0 = (r * k) / 6, r1 = (r * (k + 1)) / 6, a0 = (n * Math.PI) / 12, a1 = ((n + 1) * Math.PI) / 12; quad(p(r0, a0), p(r1, a0), p(r1, a1), p(r0, a1), lift, hex); } };
    const strip = (x0, z0, x1, z1, w, hex, lift) => { const len = hypot(x1 - x0, z1 - z0), n = max(1, Math.ceil(len / 2)), nx = (-(z1 - z0) / len) * w / 2, nz = ((x1 - x0) / len) * w / 2; for (let k = 0; k < n; k++) { const p = (t, s) => [x0 + ((x1 - x0) * t) / n + nx * s, z0 + ((z1 - z0) * t) / n + nz * s]; quad(p(k, -1), p(k + 1, -1), p(k + 1, 1), p(k, 1), lift, hex); } };
    const base = new Builder(), crop = new Builder(), crops = new Group(); g.add(crops);
    // bir noktanın zeminine oturan çizim araçları
    const at = (b, px, pz) => { const y = ground(px, pz), P = (q) => [(px + q[0]) * S, y + q[1] * S, (pz + q[2]) * S]; return {
      rod: (a, d, r0, color, seg, r1) => b.rod(P(a), P(d), r0 * S, color, seg, r1 == null ? undefined : r1 * S),
      ball: (dx, dy, dz, rx, ry, rz, color, su, sv) => b.ball(...P([dx, dy, dz]), rx * S, ry * S, rz * S, color, su, sv) }; };
    const good = it.kind === 'garden' ? it.state === 2 : it.state === 'dry';
    const top = good ? 0x5d9a3c : 0xc2a066;
    rim.forEach((a, k) => { const b = rim[(k + 1) % rim.length]; c.setHex(top, LinearSRGBColorSpace); vertex(0, 0, 0.2); vertex(a[0], a[1], 0.2); vertex(b[0], b[1], 0.2);
      const foot = (p) => { const k = 1 + min(0.9, (level - wild(p[0], p[1])) / (R * 1.1)); return [p[0] * k, p[1] * k]; }, v = (p, y, hex) => { c.setHex(hex, LinearSRGBColorSpace); pos.push(p[0] * S, y, p[1] * S); col.push(c.r, c.g, c.b); };
      const fa = foot(a), fb = foot(b), ya = wild(fa[0], fa[1]) - 1.5, yb = wild(fb[0], fb[1]) - 1.5, high = good ? 0x4f7f35 : 0xa8885a, deep = good ? 0x3d5f2c : 0x86693f;
      v(a, level + 0.3, high); v(b, level + 0.3, high); v(fb, yb, deep); v(a, level + 0.3, high); v(fb, yb, deep); v(fa, ya, deep); });
    if (it.kind === 'garden') {
      disc(0, 0, 16, it.state === 2 ? 0x6b4526 : it.state === 1 ? 0x8a6a40 : 0xc9a86a, 0.5);
      for (let k = 0; k < 18; k++) { const a = k * 0.349; at(base, cos(a) * 16, sin(a) * 16).rod([0, -1, 0], [0, 3, 0], 0.45, 0x8a5a2e, 5); }
      const leafy = [];
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if (abs(a) + abs(b) > 3 || (b > 0 && a === 2)) continue; const o = at(crop, a * 5.4, b * 5.4);
        if (it.state === 2) { leafy.push([a * 5.4 * S, level + 2.7 * S, b * 5.4 * S, 8.4, 0.9 + ((a + b) & 1) * 0.18, 0]); for (let f = 0; f < 3; f++) { const t = f * 2.1 + a + b; o.ball(cos(t) * 1.7, 4.6 + 0.8 * sin(f * 2), sin(t) * 1.7, 0.55, 0.55, 0.55, 0xe0352b, 6, 5); } } // öteki bölümlerin ağaçları
        else if (it.state === 1) { o.ball(0, 1.4, 0, 1.4, 1.3, 1.4, 0x8d9b3c, 7, 5); if ((a + b) & 1) o.ball(1, 1.8, 0.8, 0.45, 0.45, 0.45, 0xd9872b, 5, 4); }
        else { o.rod([0, 0, 0], [0.5, 4.2, 0], 0.5, 0x5a3a1c, 5); o.rod([0.5, 4.2, 0], [2.4, 2.4, 0.4], 0.32, 0x5a3a1c, 4); o.rod([0.3, 2.8, 0], [-1.6, 3.6, -0.5], 0.25, 0x5a3a1c, 4); o.ball(2.5, 2, 0.4, 1, 0.45, 1, 0xa8772f, 5, 4); } }
      if (leafy.length) make(crops, leafy);
    } else if (it.kind === 'floor') {
      const mud = it.state === 'mud';
      disc(0, 0, 15, mud ? 0x4a3524 : 0xd9ccab, 0.5);
      for (let k = 0; k < 22; k++) { const a = k * 0.2856; at(base, cos(a) * 15, sin(a) * 15).ball(0, 0.7, 0, 1.4, 0.8, 1.4, 0x9a907c, 6, 4); }
      if (mud) for (const [px, pz, r] of [[-5, 3, 5], [6, -4, 4], [3, 7, 3.4], [-6, -7, 3]]) disc(px, pz, r, 0x5d7f99, 0.8, 0.8);
      for (let k = 0; k < 7; k++) { const a = k * 0.9, r = k ? 8 : 0, px = cos(a) * r, pz = sin(a) * r, o = at(crop, px, pz);
        if (it.state === 'dry') { o.rod([0, 0.5, 0], [0, 5.4, 0], 2.1, 0xe8b53c, 9, 0.6); o.rod([0, 2.6, 0], [0, 3.3, 0], 1.55, 0x9a5a1c, 9, 1.45); o.ball(0, 5.8, 0, 1.3, 0.8, 1.3, 0xf6d570, 7, 5); }
        else if (mud) o.rod([-2.4 * cos(a * 2), 1, -2.4 * sin(a * 2)], [2.4 * cos(a * 2), 1.2, 2.4 * sin(a * 2)], 1.1, 0x8b7a54, 7, 0.7);
        else { const hx = wild(8, 0) < wild(-8, 0) ? 1 : -1; at(crop, px * 0.5 + hx * k * 2.6, pz).rod([0, 1.2, 0], [hx * 4, 0.9, 1], 1.2, 0xd8a83a, 7, 0.6); } }
    } else { // sulanan tarla: ana ark, sıralar arasında küçük arklar, sıra sıra ürün
      const flood = it.state === 'mud', down = wild(10, 0) < wild(-10, 0) ? 1 : -1;
      strip(0, -15, 0, 15, 30, flood ? 0x4a3524 : 0x7a5634, 0.5);
      strip(-17, -17, -17, 17, 4.2, 0x3fa0d8, 0.95); strip(-18.9, -17, -18.9, 17, 1, 0xb9a98a, 1.2); strip(-15.1, -17, -15.1, 17, 1, 0xb9a98a, 1.2);
      for (let row = -2; row <= 2; row++) { const pz = row * 6.4; strip(-15, pz + 3.2, 14, pz + 3.2, 1.3, 0x3fa0d8, 0.85);
        for (let k = 0; k < 7; k++) { const px = -12 + k * 4.4, o = at(crop, px, pz);
          if (it.state === 'dry') { o.ball(0, 1.6, 0, 1.5, 1.6, 1.5, 0x3f9a2e, 7, 5); o.ball(0, 3.2, 0, 0.8, 0.9, 0.8, 0x8cc63f, 6, 4); }
          else if (flood) o.rod([-1.4, 0.8, 0], [1.4, 0.9, 0.5], 0.5, 0x9a8a48, 5);
          else if ((k + row) % 3 === 0) o.ball(0, 0.9, 0, 0.9, 0.8, 0.9, 0x8d9b3c, 6, 4); } }
      if (flood) for (const [px, pz, r] of [[-6, 2, 8], [7, -6, 6], [5, 8, 5]]) disc(px, pz, r, 0x6b8ea6, 1.1, 0.75);
      if (it.state === 'slope') strip(-15, 0, down * 24, 6, 3, 0x3fa0d8, 1.3);
    }
    const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('color', new BufferAttribute(new Float32Array(col), 3)); g.add(new Mesh(geo, flatMat));
    mesh(base, g); mesh(crop, crops);
    // çiftçi: 9 birim boyunda, kameraya bakan tarafta durur
    const man = new Group(), body = new Builder(), arms = new Group(), arm = new Builder(), head = new Group(), hb = new Builder(), mx = -8 * it.side, mz = 14 * it.side, foot = ground(mx, mz) + 0.5; man.position.set(mx * S, foot, mz * S); man.scale.setScalar(S); g.add(man);
    for (const s of [-0.7, 0.7]) body.rod([s, 0, 0], [s, 3, 0], 0.55, 0x2f4560, 6); body.rod([0, 2.8, 0], [0, 6.4, 0], 1.5, i ? 0x2f7f9c : 0xc4412b, 10, 1.15);
    hb.ball(0, 0, 0, 1.15, 1.2, 1.15, 0xe2aa7e, 10, 8); hb.rod([0, 0.7, 0], [0, 0.95, 0], 2.1, 0xd9b253, 12, 2.1); hb.rod([0, 0.9, 0], [0, 2, 0], 1.1, 0xd9b253, 10, 0.8); head.position.set(0, 7.5, 0);
    for (const s of [-1, 1]) arm.rod([s * 1.2, 0, 0], good ? [s * 3.4, 2.8, 0] : [s * 1.8, -3, 0.5 * it.side], 0.42, 0xe2aa7e, 6); arms.position.set(0, 6, 0);
    mesh(body, man); mesh(arm, arms); mesh(hb, head); man.add(arms, head);
    if (!good) { head.position.set(0, 7, 0.9 * it.side); head.rotation.x = 0.45 * it.side; man.rotation.x = 0.1 * it.side; }
    moving.push((now) => { const t = now - (it.delay || 0), grow = still ? 1 : min(1, max(0.02, (t - 0.2) / 2.4)); crops.position.y = (grow - 1) * 8; if (still || t < 0) return;
      if (good) { man.position.y = foot + abs(sin(t * 4 + i)) * 1.6; arms.rotation.z = 0.12 * sin(t * 8); } else { head.rotation.y = 0.45 * sin(t * 3); } });
  }
  const tick = (dt) => { t += dt; for (const f of moving) f(t); }; tick(0);
  return { tick, replay() { for (const it of items) it.delay = t; }, show(i) { if (items[i] && items[i].delay > t) items[i].delay = t; }, dispose() { stage.remove(root); root.traverse((o) => o.geometry?.dispose()); flatMat.dispose(); } };
}
