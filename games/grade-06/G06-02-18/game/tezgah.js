// Termal Mühendis — sığınaktaki iş tezgâhları. Her işin nesnesi burada kurulur; cevap nesnenin üstünde görünür.
// Yerel eksen: x sağa, y yukarı, kameraya +z. Kullanılabilir alan yaklaşık x -3.6..3.8, y -2.6..2.4.
import * as THREE from './assets/three/three.module.js';
import { flames } from './efekt.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

function kit(tex) {
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const M = {
    stone: std({ map: tex.rock, bumpMap: tex.rock, bumpScale: 3, color: 0x8a8496, roughness: 0.95 }),
    dark: std({ color: 0x2a2630, metalness: 0.7, roughness: 0.5 }),
    steel: std({ color: 0xc4cede, metalness: 0.45, roughness: 0.34, emissive: 0x0c0e14 }),
    brass: std({ color: 0xd59a3c, metalness: 0.6, roughness: 0.38, emissive: 0x241302 }),
    glass: std({ color: 0x9fd8e8, transparent: true, opacity: 0.3, roughness: 0.08, metalness: 0.2, depthWrite: false }),
    fuel: std({ color: 0xff8a1e, emissive: 0x7a2c00, roughness: 0.3 }),
    rubber: std({ color: 0x18a0a0, roughness: 0.45, emissive: 0x043030 }),
    yellow: std({ color: 0xffd34a, emissive: 0x5a3e00, roughness: 0.55 }),
    wood: std({ color: 0x6b4a32, roughness: 0.9 }),
    ice: std({ color: 0xbfe8ff, emissive: 0x0e3a5a, roughness: 0.15, metalness: 0.1 }),
    ink: new THREE.MeshBasicMaterial({ color: 0x1a1008 }),
    mark: new THREE.MeshBasicMaterial({ color: 0xff7a22 }),
  };
  const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const box = (g, w, h, d, m, x, y, z) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (g, r, h, m, x, y, z, seg = 32) => add(g, new THREE.CylinderGeometry(r, r, h, seg), m, x, y, z);
  const tor = (g, r, t, m, x, y, z) => add(g, new THREE.TorusGeometry(r, t, 14, 48), m, x, y, z);
  const ball = (g, r, m, x, y, z) => add(g, new THREE.SphereGeometry(r, 40, 28), m, x, y, z);
  /** Kesme taştan tezgâh ayağı ve tablası. */
  const table = (g, x, y, w) => { box(g, w, 0.22, 1.5, M.stone, x, y, 0); for (const s of [-1, 1]) { const leg = add(g, new THREE.CylinderGeometry(0.26, 0.4, 2.6, 7), M.stone, x + s * (w / 2 - 0.35), y - 1.4, 0); leg.rotation.y = s; } };
  /** Sıcak su ibriği ya da buz torbası: seçilen parçanın üstünde durur. */
  const tool = (g) => {
    const hot = new THREE.Group(), cold = new THREE.Group();
    const hm = std({ color: 0xc23b22, metalness: 0.5, roughness: 0.35, emissive: 0x561204 });
    cyl(hot, 0.26, 0.34, hm, 0, 0, 0); const spout = cyl(hot, 0.06, 0.4, hm, -0.33, 0.02, 0); spout.rotation.z = 1.0;
    tor(hot, 0.17, 0.04, M.dark, 0.05, 0.22, 0);
    for (let i = 0; i < 5; i++) ball(hot, 0.05 + i * 0.008, std({ color: 0xffffff, transparent: true, opacity: 0.35 }), -0.5 - i * 0.03, 0.3 + i * 0.13, 0);
    for (const [a, b] of [[-0.14, 0], [0.14, 0.02], [0, 0.2]]) box(cold, 0.24, 0.24, 0.24, M.ice, a, b, 0).rotation.set(a * 3, b * 4, a + b);
    g.add(hot, cold); hot.visible = cold.visible = false;
    return (kind, x, y, z = 0.55) => { hot.visible = kind === 'hot'; cold.visible = kind === 'cold'; for (const o of [hot, cold]) o.position.set(x, y, z); };
  };
  return { M, std, add, box, cyl, tor, ball, table, tool };
}
const ease = (from, to, dt, k = 3) => from + (to - from) * Math.min(1, dt * k);

// ------------------------------------------------------------------ 2: ray derzleri
function rayBench(K) {
  const g = new THREE.Group(), LEN = 1.9, X = [-2.55, -0.45, 1.65, 3.55];
  K.table(g, 0.4, -0.9, 7.8);
  for (let i = 0; i < 24; i++) K.box(g, 0.14, 0.1, 1.1, K.M.wood, -3.3 + i * 0.32, -0.74, 0);
  const seg = [0, 1, 2].map(() => { const m = K.M.steel.clone(); const o = K.box(g, 1, 0.3, 0.34, m, 0, -0.52, 0.2); return { o, m }; });
  const stop = K.box(g, 0.5, 0.6, 0.8, K.M.stone, 3.75, -0.5, 0.2);
  const flag = [0, 1, 2].map(() => K.box(g, 0.05, 0.75, 0.42, K.M.mark, 0, -0.3, 0.2));
  let shown = [0, 0, 0];
  return {
    group: g,
    anchors: { piece: (i) => V(X[i] + LEN / 2, 0.1, 0.2), joint: (i) => V(X[i] + LEN, -0.55, 0.5) },
    update({ v, cond, digits, dt, time }) {
      const d = digits(v, 5, 3);
      shown = shown.map((s, i) => ease(s, d[i], dt, 8));
      seg.forEach(({ o, m }, i) => {
        // Parça kendi yerinden başlar; ek yerindeki boşluk seçilen santimetre kadar açılır.
        const len = LEN - shown[i] * 0.11;
        o.scale.x = len; o.position.x = X[i] + len / 2 + 0.02;
        flag[i].position.x = X[i] + len + 0.04; flag[i].visible = true;
        // Çok ısınacak parça daha kor: koyu kızıldan turuncuya.
        const heat = cond.heat[i] / 40;
        m.color.setRGB(0.55 - heat * 0.45, 0.6 - heat * 0.55, 0.7 - heat * 0.66);
        m.emissive.setRGB(0.75 * heat * heat + 0.08 * heat, 0.16 * heat * heat * heat, 0); m.emissiveIntensity = 0.9 + Math.sin(time * 3 + i) * 0.1;
      });
      stop.visible = true;
    },
  };
}

// ------------------------------------------------------------------ 3: sıkışan kapak ve somun
function jarBench(K) {
  const g = new THREE.Group();
  K.table(g, 0.1, -1.55, 7.4);
  // Deney: aynı boyda metal ve cam şerit, alevin üstünde, cetvele karşı.
  const test = new THREE.Group(); g.add(test);
  const strips = [{ m: K.M.steel.clone(), y: 0.15, k: 2 }, { m: K.M.glass.clone(), y: -0.75, k: 1 }];
  strips[1].m.opacity = 0.55;
  for (const s of strips) {
    s.o = K.box(test, 1, 0.34, 0.5, s.m, 0, s.y, 0);
    K.box(test, 0.35, 0.75, 0.8, K.M.dark, -2.85, s.y, 0);
    K.box(test, 2.6, 0.3, 0.06, K.M.yellow, 2.0, s.y - 0.34, 0.3);
    for (let i = 0; i <= 8; i++) K.box(test, 0.03, i % 2 ? 0.12 : 0.22, 0.02, K.M.ink, 1.2 + i * 0.22, s.y - 0.26, 0.35);
    s.tip = K.box(test, 0.05, 0.7, 0.56, K.M.mark, 0, s.y, 0);
  }
  const fire = flames(); fire.mesh.position.set(-0.6, -1.4, 0); fire.mesh.rotation.y = Math.PI / 2; fire.mesh.scale.set(0.6, 0.8, 2.4); test.add(fire.mesh);
  // İş: kavanoz (dışta metal kapak, içte cam ağız) ve cıvata (dışta somun, içte cıvata).
  const work = new THREE.Group(); g.add(work);
  const jarX = -1.7, boltX = 1.9;
  K.cyl(work, 0.78, 1.5, K.M.glass, jarX, -0.7, 0);
  K.cyl(work, 0.66, 0.7, K.M.fuel, jarX, -1.08, 0);
  const neck = K.cyl(work, 0.52, 0.4, K.M.glass, jarX, 0.2, 0);
  const lidM = K.M.brass.clone(); const lid = new THREE.Group(); work.add(lid);
  K.cyl(lid, 0.64, 0.3, lidM, 0, 0, 0); for (let i = 0; i < 18; i++) K.box(lid, 0.07, 0.3, 0.07, K.M.dark, Math.cos(i / 18 * 6.283) * 0.64, 0, Math.sin(i / 18 * 6.283) * 0.64);
  const boltM = K.M.steel.clone(), nutM = K.M.brass.clone();
  const bolt = K.cyl(work, 0.3, 1.9, boltM, boltX, -0.55, 0);
  for (let i = 0; i < 11; i++) K.tor(work, 0.31, 0.035, boltM, boltX, -1.3 + i * 0.16, 0).rotation.x = Math.PI / 2;
  K.cyl(work, 0.62, 0.25, K.M.dark, boltX, -1.32, 0, 6);
  const nut = new THREE.Group(); work.add(nut); K.cyl(nut, 0.6, 0.42, nutM, 0, 0, 0, 6);
  const tools = [K.tool(work), K.tool(work)];
  let lift = 0, spin = 0, grow = 0;
  return {
    group: g,
    anchors: { a: () => V(-2.9, 0.75), b: () => V(-2.9, -0.15), item: (i) => V(i ? boltX : jarX, -1.75, 0.8), top: (i) => V(i ? boltX : jarX, 1.25) },
    update({ step, sample, v, digits, dt, time, opened }) {
      const observing = step === 'tahmin' || step === 'deney';
      test.visible = observing; work.visible = !observing;
      grow = ease(grow, sample / 10, dt, 1.6);
      for (const s of strips) {
        const end = 1.2 + grow * s.k * 0.22;
        s.o.scale.x = end + 2.7; s.o.position.x = (end - 2.7) / 2; s.tip.position.x = end;
      }
      fire.set(time, sample > 0 ? 0.6 : 0);
      strips[0].m.emissive.setRGB(sample ? 0.22 : 0.01, sample ? 0.03 : 0.01, 0.01);
      const d = digits(v, 5, 2);
      d.forEach((o, i) => {
        const x = i ? boltX : jarX, outer = o === 0 || o === 2, top = i ? 0.35 : 0.75;
        tools[i](o > 3 ? null : o < 2 ? 'hot' : 'cold', x + (outer ? 0.95 : 0.1), top + (outer ? 0 : 0.35), outer ? 0.3 : 0.5);
      });
      // Seçimin etkisi hemen parçada görünür: ısınan büyür, soğuyan küçülür.
      const size = (o, part) => (o === (part === 'out' ? 0 : 1) ? 1.09 : o === (part === 'out' ? 2 : 3) ? 0.92 : 1);
      lid.scale.x = lid.scale.z = ease(lid.scale.x, size(d[0], 'out'), dt); neck.scale.x = neck.scale.z = ease(neck.scale.x, size(d[0], 'in'), dt);
      nut.scale.x = nut.scale.z = ease(nut.scale.x, size(d[1], 'out'), dt); bolt.scale.x = bolt.scale.z = ease(bolt.scale.x, size(d[1], 'in'), dt);
      const heat = (m, o, part) => m.emissive.setRGB(o === (part === 'out' ? 0 : 1) ? 0.35 : 0.04, 0.03, o === (part === 'out' ? 2 : 3) ? 0.3 : 0.02);
      heat(lidM, d[0], 'out'); heat(nutM, d[1], 'out'); heat(boltM, d[1], 'in');
      lift = ease(lift, opened ? 1 : 0, dt, 2); spin += opened ? dt * 4 : 0;
      lid.position.set(jarX, 0.42 + lift * 0.75, 0); lid.rotation.y = spin;
      nut.position.set(boltX, -0.1 + lift * 0.8, 0); nut.rotation.y = spin;
    },
  };
}

// ------------------------------------------------------------------ 4: top ve halka
function ringBench(K) {
  const g = new THREE.Group();
  K.table(g, 0.1, -2.15, 7.4);
  const station = (x) => {
    const s = new THREE.Group(); s.position.x = x; g.add(s);
    K.box(s, 0.18, 3.9, 0.18, K.M.dark, -1.25, -0.1, -0.2); K.box(s, 1.5, 0.16, 0.16, K.M.dark, -0.55, 1.78, -0.2);
    K.box(s, 0.62, 0.1, 0.1, K.M.dark, -0.96, -0.6, 0);
    const ringM = K.M.brass.clone(), ringR = new THREE.Group(); ringR.position.set(0, -0.6, 0); s.add(ringR);
    K.tor(ringR, 0.65, 0.11, ringM, 0, 0, 0).rotation.x = Math.PI / 2 - 0.32;
    const ballM = K.M.steel.clone(), ball = K.ball(s, 0.5, ballM, 0, 0.9, 0);
    const chain = K.cyl(s, 0.03, 1, K.M.dark, 0, 1.3, 0, 8);
    const tool = K.tool(s);
    return { x, ringR, ringM, ball, ballM, chain, tool, y: 0.9, br: 1, rr: 1 };
  };
  const A = station(-1.55), B = station(2.1);
  const set = (S, ballSize, ringSize, ballHot, ringHot, dt, time, released) => {
    S.br = ease(S.br, ballSize, dt); S.rr = ease(S.rr, ringSize, dt);
    const passes = S.br * 0.5 < S.rr * 0.54 - 0.005;
    const goal = !released ? 0.9 : passes ? -1.45 : -0.6 + Math.sqrt(Math.max(0, (S.br * 0.5) ** 2 - (S.rr * 0.54) ** 2)) + 0.12;
    S.y = ease(S.y, goal, dt, 4);
    S.ball.scale.setScalar(S.br); S.ball.position.y = S.y; S.ringR.scale.set(S.rr, 1, S.rr);
    S.chain.scale.y = Math.max(0.05, 1.78 - S.y - 0.5 * S.br); S.chain.position.y = (1.78 + S.y + 0.5 * S.br) / 2;
    const glow = (m, h) => m.emissive.setRGB(h > 0 ? 0.55 + Math.sin(time * 5) * 0.06 : 0.04, h > 0 ? 0.08 : 0.03, h < 0 ? 0.35 : 0.02);
    glow(S.ballM, ballHot); glow(S.ringM, ringHot);
  };
  const place = (S, o) => S.tool(o > 3 ? null : o < 2 ? 'hot' : 'cold', 1.05, o % 2 ? -0.35 : 1.0, 0.45);
  return {
    group: g,
    anchors: { a: () => V(-1.55, 2.25), b: () => V(2.1, 2.25), item: (i) => V(i ? B.x : A.x, -1.7, 0.9), top: (i) => V(i ? B.x : A.x, 2.25) },
    update({ step, sample, v, digits, dt, time, opened }) {
      if (step === 'tahmin' || step === 'deney') {
        // Deney: solda top ısıtılır (geçemez), sağda halka ısıtılır (ısıtılmış top bile geçer).
        set(A, sample >= 10 ? 1.22 : 0.96, 1, sample >= 10 ? 1 : 0, 0, dt, time, true);
        set(B, sample >= 20 ? 1.22 : 0.96, sample >= 20 ? 1.45 : 1, sample >= 20 ? 1 : 0, sample >= 20 ? 1 : 0, dt, time, sample >= 20);
        place(A, sample >= 10 ? 0 : 4); place(B, sample >= 20 ? 1 : 4);
        return;
      }
      const d = digits(v, 5, 2);
      // Sol: ısınmış top halkada kaldı (geçmeli). Sağ: top geçiyor (halkada kalmalı).
      const size = (o, part) => (o === (part === 'ball' ? 0 : 1) ? 1.2 : o === (part === 'ball' ? 2 : 3) ? 0.84 : 1);
      const heat = (o, part) => (o === (part === 'ball' ? 0 : 1) ? 1 : o === (part === 'ball' ? 2 : 3) ? -1 : 0);
      set(A, 1.2 * size(d[0], 'ball'), size(d[0], 'ring'), d[0] === 2 ? 0 : 1, heat(d[0], 'ring'), dt, time, true);
      set(B, 0.98 * size(d[1], 'ball'), size(d[1], 'ring'), heat(d[1], 'ball'), heat(d[1], 'ring'), dt, time, opened || v % 25 !== 0 ? d[1] < 4 : false);
      place(A, d[0]); place(B, d[1]);
    },
  };
}

// ------------------------------------------------------------------ 5 ve 8: sıvı
function drum(K, parent, x, y, h) {
  const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g);
  K.cyl(g, 0.72, h, K.M.glass, 0, h / 2, 0);
  const liquid = K.cyl(g, 0.66, 1, K.M.fuel, 0, 0, 0);
  for (const at of [0, h]) K.tor(g, 0.73, 0.05, K.M.dark, 0, at, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i <= 12; i++) K.box(g, i % 2 ? 0.14 : 0.3, 0.035, 0.03, K.M.yellow, 0.56, (i / 12) * h, 0.74);
  const lid = K.cyl(g, 0.76, 0.12, K.M.dark, 0, h + 0.08, 0);
  const drops = Array.from({ length: 9 }, (_, i) => K.ball(g, 0.09, K.M.fuel, Math.cos(i * 2.4) * 0.78, h, 0.3 + Math.sin(i * 2.4) * 0.5));
  let level = 0;
  return {
    at: (v) => V(x, y + (v / 12) * h, 0.8),
    set(v, dt, time, spill, closed) {
      level = ease(level, v, dt, 7);
      const tall = Math.max(0.01, (Math.min(12, level) / 12) * h);
      liquid.scale.y = tall; liquid.position.y = tall / 2;
      lid.visible = closed; lid.position.y = h + 0.08 + (spill ? 0.35 + Math.sin(time * 9) * 0.06 : 0);
      drops.forEach((d, i) => { d.visible = spill; const f = (time * 0.9 + i / 9) % 1; d.position.y = h - f * h; });
    },
  };
}
function fuelBench(K) {
  const g = new THREE.Group();
  K.table(g, 0.1, -2.15, 6.4);
  // Deney: ince borulu kap ısıtılır, sıvı borudan yükselir.
  const test = new THREE.Group(); g.add(test);
  K.ball(test, 0.62, K.M.glass, -0.3, -1.4, 0); K.ball(test, 0.55, K.M.fuel, -0.3, -1.42, 0);
  K.cyl(test, 0.13, 3.3, K.M.glass, -0.3, 0.75, 0); const col = K.cyl(test, 0.09, 1, K.M.fuel, -0.3, 0, 0);
  for (let i = 0; i <= 8; i++) K.box(test, i % 2 ? 0.16 : 0.32, 0.03, 0.03, K.M.yellow, 0.02, -0.1 + i * 0.22, 0.1);
  const fire = flames(); fire.mesh.position.set(-0.3, -2.05, 0.2); fire.mesh.rotation.y = Math.PI / 2; fire.mesh.scale.set(0.5, 0.7, 0.8); test.add(fire.mesh);
  const D = drum(K, g, 0.4, -2.02, 3.6);
  let grow = 0;
  return {
    group: g,
    anchors: { at: D.at, mark: (i) => V(0.55, -0.1 + i * 0.44, 0.1), name: () => V(-0.3, 2.65), top: () => V(0.4, 2.1) },
    update({ step, sample, v, cond, dt, time, wrong, opened }) {
      const observing = step === 'tahmin' || step === 'deney';
      test.visible = observing;
      g.children[g.children.length - 1].visible = !observing;
      grow = ease(grow, sample / 10, dt, 1.6);
      const h = 0.9 + grow * 0.44;
      col.scale.y = h; col.position.y = -1.0 + h / 2; fire.set(time, sample > 0 ? 0.6 : 0);
      // Güneşte ısınınca sıvı yükselir: yanlışta taşar ya da eksik kaldığı görülür.
      D.set(wrong || opened ? v + cond.dT / 10 : v, dt, time, wrong === 'E_SIVI_TASTI', true);
    },
  };
}

// ------------------------------------------------------------------ 6 ve 8: gaz
function balloonBench(K) {
  const g = new THREE.Group(), CM = 0.14, Y = -0.35;
  K.table(g, 0.1, -2.35, 6.8);
  const skin = K.M.rubber.clone(); skin.transparent = true;
  const balloon = K.ball(g, 0.5, skin, 0, Y, 0);
  const knot = K.cyl(g, 0.09, 0.25, K.M.rubber, 0, Y, 0);
  const walls = [-1, 1].map((s) => K.box(g, 0.45, 3.6, 1.1, K.M.stone, s * 2, Y, -0.1));
  const marks = [-1, 1].map(() => K.box(g, 0.05, 3.7, 0.05, K.M.mark, 0, Y, 0.55));
  const strip = K.box(g, 1, 0.3, 0.06, K.M.yellow, 0, -1.98, 0.75);
  const stone = K.box(g, 2.2, 0.4, 1.3, K.M.stone.clone(), 0, -2.05, 0);
  const shards = Array.from({ length: 14 }, (_, i) => K.box(g, 0.22, 0.14, 0.04, K.M.rubber, 0, Y, 0));
  let size = 10, grow = 0;
  return {
    group: g,
    anchors: { edge: (v) => V((v * CM) / 2, Y, 0.3), half: (w) => V((w * CM) / 2, 1.75, 0.55), name: () => V(0, 2.3), ruler: () => V(0, -1.95, 0.9) },
    update({ step, sample, v, cond, dt, time, wrong, opened }) {
      const observing = step === 'tahmin' || step === 'deney';
      grow = ease(grow, sample / 10, dt, 1.6);
      size = ease(size, observing ? 14 + grow : wrong || opened ? v + cond.dT / 10 : v, dt, 4);
      const burst = wrong === 'E_COK_SIS' && size > cond.delik + 0.5;
      balloon.visible = knot.visible = !burst;
      balloon.scale.set(size * CM, size * CM * 0.92, size * CM * 0.8);
      knot.position.y = Y - size * CM * 0.47;
      const hole = observing ? 0 : cond.delik * CM;
      walls.forEach((w, i) => { w.visible = !observing; w.position.x = (i ? 1 : -1) * (hole / 2 + 0.23); });
      marks.forEach((m, i) => { m.visible = !observing; m.position.x = (i ? 1 : -1) * (hole / 2); });
      strip.visible = !observing; strip.scale.x = 24 * CM;
      stone.visible = observing || wrong !== null || opened;
      stone.material.color.setHex(0x5a4a52);
      stone.material.emissive.setRGB(observing && !sample ? 0.05 : 0.5 + Math.sin(time * 4) * 0.06, 0.06, 0.01);
      shards.forEach((s, i) => { s.visible = burst; const a = i * 0.449, r = 1 + (time * 2 + i * 0.13) % 1.2; s.position.set(Math.cos(a) * r * 1.3, Y + Math.sin(a) * r, 0.5); s.rotation.set(a, time * 3, a); });
    },
  };
}

// ------------------------------------------------------------------ 7: kışlık tel
function wireBench(K) {
  const g = new THREE.Group();
  const posts = [-1, 1].map(() => K.box(g, 0.26, 4.4, 0.26, K.M.dark, 0, -0.9, 0));
  const ins = [-1, 1].map(() => K.ball(g, 0.19, K.M.ice, 0, 1.3, 0));
  const N = 24, seg = Array.from({ length: N }, () => K.box(g, 1, 0.09, 0.09, K.M.brass, 0, 0, 0));
  K.box(g, 8, 0.3, 1.6, K.M.stone, 0.2, -3.1, 0);
  let sag = 0;
  const half = (kat) => (kat > 1 ? 3.0 : 1.6);
  return {
    group: g,
    anchors: { mid: (v) => V(0.1, 1.3 - v * 0.2, 0.3), name: () => V(0.1, 2.1), post: (i, kat) => V(0.1 + (i ? 1 : -1) * half(kat), -1.6, 0.4) },
    update({ v, cond, dt, time, wrong }) {
      sag = ease(sag, v, dt, 7);
      const w = half(cond.kat), need = (cond.dT / 10) * cond.kat;
      // Yanlışta gece olmuş gibi: tel büzülür; kısaysa kopar, uzunsa sarkık kalır.
      const drop = wrong ? Math.max(0, sag - need) : sag;
      const snapped = wrong === 'E_TEL_GERGIN';
      posts.forEach((p, i) => { p.position.x = 0.1 + (i ? 1 : -1) * w; }); ins.forEach((p, i) => { p.position.x = 0.1 + (i ? 1 : -1) * w; });
      seg.forEach((s, i) => {
        const at = (u) => { const x = -w + 2 * w * u; let y = 1.3 - drop * 0.2 * (1 - (2 * u - 1) ** 2); if (snapped) y = 1.3 - (u < 0.5 ? u : 1 - u) * 5; return [0.1 + x * (snapped ? 1 : 1), y]; };
        const [x0, y0] = at(i / N), [x1, y1] = at((i + 1) / N);
        s.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); s.scale.x = Math.hypot(x1 - x0, y1 - y0); s.rotation.z = Math.atan2(y1 - y0, x1 - x0);
        s.visible = !(snapped && (i === N / 2 || i === N / 2 - 1));
      });
    },
  };
}

export function createBench(id, tex) {
  const K = kit(tex);
  const make = { ray: rayBench, kavanoz: jarBench, halka: ringBench, bidon: fuelBench, balon: balloonBench, kablo: wireBench }[id];
  if (!make) return null;
  const b = make(K);
  return b;
}
