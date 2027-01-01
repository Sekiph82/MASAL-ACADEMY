// Termal Mühendis — sığınaktaki iş tezgâhları. Her işin nesnesi burada kurulur; cevap nesnenin üstünde görünür.
// Yerel eksen: x sağa, y yukarı, kameraya +z. Kullanılabilir alan yaklaşık x -3.6..3.8, y -2.6..2.4.
import * as THREE from './assets/three/three.module.js';
import { flames } from './efekt.js';
import { rockGeometry } from './manzara.js';
import { EXTRA } from './tezgah2.js';
import { EXTRA3 } from './tezgah3.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

function kit(tex) {
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const M = {
    stone: std({ map: tex.rock, bumpMap: tex.rock, bumpScale: 3, color: 0xbcb4c6, roughness: 0.95, emissive: 0x241e28 }),
    dark: std({ color: 0x75707f, metalness: 0.4, roughness: 0.45, emissive: 0x1c1a22 }),
    steel: std({ color: 0xc4cede, metalness: 0.45, roughness: 0.34, emissive: 0x0c0e14 }),
    brass: std({ map: tex.brass, bumpMap: tex.brass, bumpScale: 1.5, color: 0xffe0a0, metalness: 0.65, roughness: 0.32, emissive: 0x1c0f02 }),
    paint: std({ map: tex.drum, bumpMap: tex.drum, bumpScale: 2, color: 0xffd8c8, metalness: 0.4, roughness: 0.5, emissive: 0x200604, side: THREE.DoubleSide }),
    alu: std({ color: 0xd8dce4, metalness: 0.7, roughness: 0.28, emissive: 0x14161c }),
    glass: std({ color: 0x9fd8e8, transparent: true, opacity: 0.3, roughness: 0.08, metalness: 0.2, depthWrite: false }),
    fuel: std({ color: 0xff8a1e, emissive: 0x7a2c00, roughness: 0.3 }),
    rubber: std({ color: 0x18a0a0, roughness: 0.45, emissive: 0x043030 }),
    yellow: std({ color: 0xffd34a, emissive: 0x5a3e00, roughness: 0.55 }),
    wood: std({ map: tex.plank, color: 0xffd9a8, roughness: 0.85, emissive: 0x2a170a }),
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
  /** Döner yüzey (kavanoz, bidon, balon): [yarıçap, yükseklik] noktaları. */
  const lathe = (g, points, m, x = 0, y = 0, z = 0, from = 0, len = Math.PI * 2) => add(g, new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r, h)), 40, from, len), m, x, y, z);
  /** Bakla bakla zincir: (x, y0) ile (x, y1) arası. */
  const chain = (g, x) => { const links = Array.from({ length: 22 }, (_, i) => { const l = tor(g, 0.085, 0.024, M.dark, x, 0, 0); l.rotation.y = i % 2 ? Math.PI / 2 : 0; l.scale.y = 1.35; return l; }); return (y0, y1) => links.forEach((l, i) => { const y = y0 - i * 0.17; l.visible = y > y1; l.position.y = y; }); };
  /** Elle alınan iki araç (ibrik, buz), rafta; parmakla sürüklenirken parmağı izler. */
  const hands = (g, at) => {
    const shelf = [tool(g), tool(g)], held = tool(g);
    shelf[0]('hot', at[0].x, at[0].y, at[0].z); shelf[1]('cold', at[1].x, at[1].y, at[1].z);
    return { hold: (kind, p) => { held(p ? kind : null, p ? p.x : 0, p ? p.y : 0, p ? p.z + 0.2 : 0); }, shelf: (on, only) => { shelf[0](on && only !== 1 ? 'hot' : null, at[0].x, at[0].y, at[0].z); shelf[1](on && only !== 0 ? 'cold' : null, at[1].x, at[1].y, at[1].z); } };
  };
  /** Büyütülerek gösterilen yerin üstüne çizilen büyüteç. */
  const magnifier = (g, x, y, z, r) => {
    const m = new THREE.Group(); m.position.set(x, y, z); g.add(m);
    tor(m, r, 0.05, M.brass, 0, 0, 0).castShadow = false;
    const lens = add(m, new THREE.CircleGeometry(r, 40), std({ color: 0xbfe8ff, transparent: true, opacity: 0.1, depthWrite: false }), 0, 0, 0); lens.castShadow = false;
    const grip = cyl(m, 0.07, r * 0.9, M.wood, r * 1.02, -r * 1.02, 0); grip.rotation.z = Math.PI / 4;
    return m;
  };
  return { M, std, add, box, cyl, tor, ball, table, tool, lathe, chain, hands, magnifier };
}
const ease = (from, to, dt, k = 3) => from + (to - from) * Math.min(1, dt * k);

// ------------------------------------------------------------------ 2: ray ek yerleri
/**
 * Üç ray parçası ve ek yerleri; 1 cm sahnede U birimdir (büyütülmüş). Güneş: parçanın üstündeki küre sayısı.
 * Deneyde (ve yönlendirmeli adımda) tek bir ek yeri büyük gösterilir: parça uzar, boşluk kapanır.
 */
function rayBench(K) {
  const g = new THREE.Group(), X = [-3.5, -1.4, 0.7], SPAN = 2.1, U = 0.24, UD = 0.6;
  K.table(g, 0.2, -0.9, 8.2);
  for (let i = 0; i < 26; i++) K.box(g, 0.14, 0.1, 1.1, K.M.wood, -3.6 + i * 0.3, -0.74, 0);
  const steel = () => K.M.steel.clone();
  const sunM = new THREE.MeshBasicMaterial({ color: 0xffd23a });
  const sun = (parent, x, y) => { const o = K.ball(parent, 0.16, sunM, x, y, 0.1); o.castShadow = false; K.cyl(parent, 0.012, 1.9 - y, K.M.dark, x, (y + 1.9) / 2, 0.06, 6).castShadow = false; return o; };
  // Güneş göstergeleri boşta durmaz: iki direğe oturan askı kirişinden sarkar.
  K.box(g, 7.9, 0.1, 0.12, K.M.wood, 0, 1.92, 0.06); for (const sx of [-1, 1]) K.box(g, 0.14, 4.3, 0.14, K.M.wood, sx * 3.9, -0.2, -0.1);
  // Üç ek yeri; üçüncüsü de taşa değil, bir ray parçasına bakar.
  const work = new THREE.Group(); g.add(work);
  const seg = [0, 1, 2].map(() => { const m = steel(); return { o: K.box(work, 1, 0.3, 0.34, m, 0, -0.52, 0.2), m }; });
  K.box(work, 0.7, 0.3, 0.34, steel(), X[2] + SPAN + 0.35, -0.52, 0.2);
  K.box(work, 0.4, 0.6, 0.8, K.M.stone, X[2] + SPAN + 1.1, -0.5, 0.2);
  const suns = [0, 1, 2].map((i) => [0, 1, 2].map((n) => sun(work, X[i] + 0.45 + n * 0.42, 0.95)));
  const flag = [0, 1, 2].map(() => K.box(work, 0.07, 0.8, 0.42, K.M.mark, 0, -0.3, 0.2));
  // Ek yeri işareti: boşluğu alttan gösteren sarı ok.
  const joint = (parent, x, y, k = 1) => { const o = K.add(parent, new THREE.ConeGeometry(0.17 * k, 0.34 * k, 4), K.M.yellow, x, y, 0.95); o.castShadow = false; return o; };
  [0, 1, 2].forEach((i) => joint(work, X[i] + SPAN - 0.2, -1.0));
  // Tek ek yeri: solda sabit uçlu parça, sağda komşu parça, aralarında boşluk.
  const demo = new THREE.Group(); g.add(demo);
  const grower = { m: steel() }; grower.o = K.box(demo, 1, 0.46, 0.5, grower.m, 0, -0.4, 0.2);
  K.box(demo, 0.4, 1, 0.8, K.M.dark, -3.2, -0.4, 0.2);
  const next = K.box(demo, 2.2, 0.46, 0.5, steel(), 0, -0.4, 0.2);
  const demoMark = joint(demo, 0.9, -1.12, 1.6);
  const demoSuns = [0, 1, 2].map((n) => sun(demo, -2.2 + n * 0.5, 0.65));
  const END = 1.5; // komşu parçanın başı
  let grow = 0, extra = 2, last = null;
  return {
    group: g,
    parts: () => ({ piece0: seg[0].o, piece1: seg[1].o, piece2: seg[2].o, demo: grower.o }),
    anchors: {
      piece: (i) => V(X[i] + 0.95, 1.35, 0.2), joint: (i) => V(X[i] + SPAN - 0.25, -0.55, 0.6),
      gapMid: (i) => V(X[i] + SPAN - ((last?.gap[i] || 1) * U) / 2, -0.02, 0.6),
      demoFixed: () => V(-3.2, 0.35, 0.4), demoGap: () => V(END - 0.6, 0.15, 0.9), demoEnd: () => V(END - (last?.demoGap || 2) * UD, -0.4, 0.6), name: () => V(-1.2, -1.35, 0.9), ask: () => V(0, -1.3, 0.9),
    },
    update({ step, sample, v, cond, dt, time, opened }) {
      const single = step === 'tahmin' || step === 'deney' || step === 'rehber';
      demo.visible = single; work.visible = !single;
      grow = ease(grow, opened ? 1 : 0, dt, 2.6);
      if (single) {
        const guide = step === 'rehber';
        const gapCm = guide ? cond.gap : 2, want = guide ? cond.sun : sample / 10;
        last = { gap: [1, 1, 1], demoGap: gapCm };
        extra = ease(extra, guide ? 0 : want, dt, 1.8);
        const end = END - gapCm * UD + Math.min(extra, gapCm) * UD;
        grower.o.scale.x = end + 3; grower.o.position.x = (end - 3) / 2;
        next.position.x = END + 1.1;
        demoMark.position.x = END - gapCm * UD / 2;
        const heat = Math.min(1, extra / 2);
        grower.m.color.setRGB(0.55 - heat * 0.2, 0.6 - heat * 0.45, 0.7 - heat * 0.6); grower.m.emissive.setRGB(0.5 * heat * heat, 0.08 * heat, 0);
        demoSuns.forEach((s, n) => { s.visible = n < (guide ? cond.sun : Math.round(sample / 10)); });
        return;
      }
      last = cond;
      seg.forEach(({ o, m }, i) => {
        const chosen = v === i;
        // Seçilen ek yerine yedek boşluk açılır; yola çıkınca gereken kadarı dolar ve uçlar tam buluşur.
        const spare = !chosen ? 0 : (opened ? Math.max(0, cond.sun[i] - cond.gap[i]) : 2) * U;
        const space = cond.gap[i] * U + spare, want = cond.sun[i] * U;
        const len = SPAN - cond.gap[i] * U - spare + Math.min(want, space) * grow, over = Math.max(0, want - space) * grow;
        o.scale.x = len + over * 0.6;
        // Sığmayan boy parçayı yukarı büker.
        o.position.set(X[i] + len / 2, -0.52 + over * 1.6, 0.2); o.rotation.z = over * 1.1;
        const heat = (cond.sun[i] / 3) * grow;
        m.color.setRGB(0.55 - heat * 0.2, 0.6 - heat * 0.45, 0.7 - heat * 0.6); m.emissive.setRGB(0.5 * heat * heat, 0.08 * heat, 0); m.emissiveIntensity = 0.9 + Math.sin(time * 3 + i) * 0.1;
        suns[i].forEach((s, n) => { s.visible = n < cond.sun[i]; s.scale.setScalar(1 + Math.sin(time * 2 + n) * 0.08); });
        flag[i].visible = chosen && !opened; flag[i].position.x = X[i] + SPAN - 0.2;
      });
    },
  };
}

// ------------------------------------------------------------------ 3: sıkışan kapak ve somun
function jarBench(K) {
  const g = new THREE.Group();
  K.table(g, 0.1, -1.55, 7.4);
  // Deney: aynı boyda alüminyum ve cam şerit, alevin üstünde, cetvele karşı (büyüteçle gösterilir).
  const test = new THREE.Group(); g.add(test);
  const strips = [{ m: K.M.alu.clone(), y: 0.15, k: 2.5 }, { m: K.M.glass.clone(), y: -0.75, k: 1 }];
  strips[1].m.opacity = 0.55;
  for (const s of strips) {
    s.o = K.box(test, 1, 0.34, 0.5, s.m, 0, s.y, 0);
    K.box(test, 0.35, 0.75, 0.8, K.M.dark, -2.85, s.y, 0);
    K.box(test, 2.6, 0.3, 0.06, K.M.yellow, 2.0, s.y - 0.34, 0.3);
    for (let i = 0; i <= 8; i++) K.box(test, 0.03, i % 2 ? 0.12 : 0.22, 0.02, K.M.ink, 1.2 + i * 0.22, s.y - 0.26, 0.35);
    s.tip = K.box(test, 0.05, 0.7, 0.56, K.M.mark, 0, s.y, 0);
  }
  for (const s of strips) K.magnifier(test, 1.95, s.y - 0.08, 0.55, 0.45);
  const fire = flames(); fire.mesh.position.set(-0.6, -1.4, 0); fire.mesh.rotation.y = Math.PI / 2; fire.mesh.scale.set(0.6, 0.8, 2.4); test.add(fire.mesh);
  // İş: cam kavanoz (dışta alüminyum kapak, içte cam ağız) ve cıvata (dışta somun, içte cıvata).
  const work = new THREE.Group(); g.add(work);
  const jar = new THREE.Group(), screw = new THREE.Group(); work.add(jar, screw);
  K.lathe(jar, [[0.001, 0], [0.62, 0], [0.74, 0.08], [0.78, 0.25], [0.78, 1.05], [0.7, 1.28], [0.5, 1.42]], K.M.glass, 0, -1.45, 0);
  K.lathe(jar, [[0.001, 0.05], [0.6, 0.05], [0.7, 0.14], [0.71, 0.7], [0.001, 0.7]], K.M.fuel, 0, -1.45, 0);
  const neck = K.lathe(jar, [[0.48, 0], [0.48, 0.34], [0.54, 0.38], [0.48, 0.44]], K.M.glass, 0, -0.03, 0);
  const lidM = K.M.alu.clone(); const lid = new THREE.Group(); jar.add(lid);
  K.lathe(lid, [[0.62, -0.16], [0.63, 0.12], [0.56, 0.17], [0.001, 0.18]], lidM);
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; K.cyl(lid, 0.025, 0.24, lidM, Math.cos(a) * 0.635, -0.02, Math.sin(a) * 0.635, 6); }
  const boltM = K.M.alu.clone(), nutM = K.M.brass.clone();
  const bolt = new THREE.Group(); screw.add(bolt);
  K.cyl(bolt, 0.26, 2.2, boltM, 0, -0.3, 0);
  for (let i = 0; i < 15; i++) K.tor(bolt, 0.27, 0.035, boltM, 0, -1.3 + i * 0.15, 0).rotation.x = Math.PI / 2 + 0.06;
  K.cyl(screw, 0.62, 0.3, K.M.dark, 0, -1.32, 0, 6);
  const nut = new THREE.Group(); screw.add(nut); K.cyl(nut, 0.6, 0.4, nutM, 0, 0, 0, 6); K.tor(nut, 0.42, 0.05, K.M.dark, 0, 0.21, 0).rotation.x = Math.PI / 2;
  const lantern = new THREE.Group(); lantern.position.set(0.15, -0.62, -0.4); work.add(lantern);
  const flameM = K.std({ color: 0x3a3038, emissive: 0x000000, roughness: 0.4 });
  K.cyl(lantern, 0.34, 0.12, K.M.brass, 0, -0.55, 0); K.cyl(lantern, 0.3, 0.12, K.M.brass, 0, 0.42, 0); K.tor(lantern, 0.22, 0.035, K.M.dark, 0, 0.62, 0);
  for (const a of [0.5, 2.1, 3.7, 5.3]) K.cyl(lantern, 0.022, 0.9, K.M.dark, Math.cos(a) * 0.28, -0.06, Math.sin(a) * 0.28, 8);
  K.cyl(lantern, 0.27, 0.82, K.M.glass, 0, -0.06, 0);
  const wick = K.ball(lantern, 0.13, flameM, 0, -0.18, 0); wick.scale.y = 1.7;
  const halo = K.ball(lantern, 0.62, new THREE.MeshBasicMaterial({ color: 0xffb84a, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }), 0, -0.1, 0); halo.castShadow = false;
  const hands = K.hands(work, [V(-0.35, -1.2, 0.75), V(0.6, -1.2, 0.75)]);
  const applied = [K.tool(work), K.tool(work)];
  let lift = 0, spin = 0, grow = 0, swap = 0;
  const X = (i) => ((i === 0) !== !!swap ? -1.9 : 2.1);
  const partY = [[0.62, 0.08], [-0.1, 0.8]], zoneY = [[0.98, -0.12], [-0.5, 0.98]];
  return {
    group: g,
    hold: hands.hold,
    parts: () => ({ a: strips[0].o, b: strips[1].o, part00: lid, part01: neck, part10: nut, part11: bolt }),
    anchors: {
      lantern: () => V(0.15, 0.15, -0.1), a: () => V(-1.5, 0.15, 0.3), b: () => V(-1.5, -0.75, 0.3), ask: () => V(0.4, -1.45, 0.5),
      item: (i) => V(X(i), -1.75, 0.8), top: (i) => V(X(i), 1.25), part: (i, p) => (i === 1 && p === 0 ? V(X(i) - 1.02, -0.1, 0.8) : V(X(i), zoneY[i][p], 0.8)), tool: (k) => V(k ? 0.6 : -0.35, -1.2, 0.75),
    },
    update({ step, sample, v, cond, digits, dt, time, opened }) {
      const observing = step === 'tahmin' || step === 'deney';
      hands.shelf(!observing, cond.only);
      test.visible = observing; work.visible = !observing;
      swap = cond.swap; jar.position.x = X(0); screw.position.x = X(1);
      grow = ease(grow, sample / 10, dt, 1.6);
      for (const s of strips) {
        const end = 1.2 + grow * s.k * 0.14;
        s.o.scale.x = end + 2.7; s.o.position.x = (end - 2.7) / 2; s.tip.position.x = end;
      }
      fire.set(time, sample > 0 ? 0.6 : 0);
      strips[0].m.emissive.setRGB(sample ? 0.22 : 0.02, sample ? 0.03 : 0.02, 0.02);
      const d = digits(v, 5, 2);
      d.forEach((o, i) => applied[i](o > 3 ? null : o < 2 ? 'hot' : 'cold', X(i) + 0.82, partY[i][o % 2] + 0.12, 0.45));
      // Seçerken yalnız sıcak/soğuk rengi görünür; büyüme ve küçülme "Uygula"dan sonra gösterilir.
      const size = (o, p) => (!opened ? 1 : o === p ? 1.17 : o === p + 2 ? 0.85 : 1);
      lid.scale.x = lid.scale.z = ease(lid.scale.x, size(d[0], 0), dt); neck.scale.x = neck.scale.z = ease(neck.scale.x, size(d[0], 1), dt);
      nut.scale.x = nut.scale.z = ease(nut.scale.x, size(d[1], 0), dt); bolt.scale.x = bolt.scale.z = ease(bolt.scale.x, size(d[1], 1), dt);
      const heat = (m, o, p) => m.emissive.setRGB(o === p ? 0.4 : 0.05, 0.03, o === p + 2 ? 0.35 : 0.03);
      heat(lidM, d[0], 0); heat(nutM, d[1], 0); heat(boltM, d[1], 1);
      // Gevşeyen parça döner ve kalkar; sıkışan yerinde titrer.
      const free = [0, 1].map((i) => d[i] === 0 || d[i] === 3);
      const lit = !!opened && free[0];
      flameM.emissive.setHex(lit ? 0xffa526 : 0x000000); halo.visible = lit; if (lit) wick.scale.setScalar(1 + Math.sin(time * 17) * 0.08);
      lift = ease(lift, opened ? 1 : 0, dt, 2); spin += opened ? dt * 4 : 0;
      const shake = opened ? Math.sin(time * 30) * 0.05 : 0;
      lid.position.set(free[0] ? 0 : shake, 0.45 + (free[0] ? lift * 0.75 : 0), 0); lid.rotation.y = free[0] ? spin : shake * 2;
      nut.position.set(free[1] ? 0 : shake, -0.1 + (free[1] ? lift * 0.6 : 0), 0); nut.rotation.y = free[1] ? spin : shake * 2;
    },
  };
}

// ------------------------------------------------------------------ 4: top ve halka
function ringBench(K) {
  const g = new THREE.Group();
  K.table(g, 0.1, -2.15, 7.4);
  const SX = [-1.75, 2.15];
  const station = (x) => {
    const s = new THREE.Group(); s.position.x = x; g.add(s);
    K.cyl(s, 0.09, 3.9, K.M.dark, -1.25, -0.1, -0.2); K.box(s, 1.5, 0.16, 0.16, K.M.dark, -0.55, 1.82, -0.2);
    K.box(s, 0.62, 0.1, 0.1, K.M.dark, -0.96, -0.6, 0);
    const ringM = K.M.brass.clone(), ringR = new THREE.Group(); ringR.position.set(0, -0.6, 0); s.add(ringR);
    K.tor(ringR, 0.65, 0.12, ringM, 0, 0, 0).rotation.x = Math.PI / 2 - 0.32;
    const ballM = K.M.brass.clone(), ball = new THREE.Group(); s.add(ball);
    K.ball(ball, 0.5, ballM, 0, 0, 0); K.tor(ball, 0.11, 0.035, K.M.dark, 0, 0.57, 0);
    // Eski boy: topun ısıtılmadan/soğutulmadan önceki dış çizgisi (kesik çizgili).
    const ghost = new THREE.Group(); s.add(ghost);
    const line = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthTest: false });
    for (let i = 0; i < 20; i++) { const arc = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.016, 6, 6, Math.PI / 16), line); arc.rotation.z = (i / 20) * Math.PI * 2; arc.renderOrder = 5; ghost.add(arc); }
    return { x, ringR, ringM, ball, ballM, ghost, chain: K.chain(s, 0), y: 0.9, br: 1, rr: 1 };
  };
  const A = station(SX[0]), B = station(SX[1]), both = [A, B];
  const loupe = SX.map((x) => K.magnifier(g, x, -0.6, 0.85, 1.05));
  const hands = K.hands(g, [V(-0.3, -1.75, 0.8), V(0.75, -1.75, 0.8)]);
  const applied = [K.tool(g), K.tool(g)];
  const set = (S, ballSize, ringSize, ballHot, ringHot, dt, time, released) => {
    S.br = ease(S.br, ballSize, dt); S.rr = ease(S.rr, ringSize, dt);
    const passes = S.br * 0.5 < S.rr * 0.54 - 0.005;
    const goal = !released ? 0.55 : passes ? -1.45 : -0.6 + Math.sqrt(Math.max(0, (S.br * 0.5) ** 2 - (S.rr * 0.54) ** 2)) + 0.12;
    S.y = ease(S.y, goal, dt, 4);
    S.ball.scale.setScalar(S.br); S.ball.position.y = S.y; S.ringR.scale.set(S.rr, 1, S.rr);
    S.ghost.position.set(0, S.y, 0);
    S.chain(1.78, S.y + 0.62 * S.br);
    const glow = (m, h) => m.emissive.setRGB(h > 0 ? 0.5 + Math.sin(time * 5) * 0.06 : 0.09, h > 0 ? 0.07 : 0.05, h < 0 ? 0.4 : 0.01);
    glow(S.ballM, ballHot); glow(S.ringM, ringHot);
  };
  return {
    group: g,
    hold: hands.hold,
    parts: () => ({ a: A.ball, b: B.ringR, part00: A.ball, part01: A.ringR, part10: B.ball, part11: B.ringR, ball0: A.ball, ball1: B.ball }),
    anchors: {
      a: () => V(SX[0], 2.25), b: () => V(SX[1], 2.25), ask: () => V(0.2, -1.8, 0.6),
      ghost: (i) => V(SX[i] + 0.55, both[i].y + 0.45, 0.4), item: (i) => V(SX[i], -1.7, 0.9), top: (i) => V(SX[i], 2.25), part: (i, p) => (p ? V(SX[i] - 1.0, -0.6, 0.7) : V(SX[i], 0.55, 0.7)), tool: (k) => V(k ? 0.75 : -0.3, -1.75, 0.8),
    },
    update({ step, sample, v, cond, digits, dt, time, opened }) {
      const observing = step === 'tahmin' || step === 'deney';
      hands.shelf(!observing);
      loupe[0].visible = observing && sample > 0; loupe[1].visible = observing && sample >= 20;
      if (observing) {
        // Deney: solda top ısıtılır (geçemez), sağda halka ısıtılır (ısıtılmış top bile geçer).
        set(A, sample >= 10 ? 1.2 : 0.98, 1, sample >= 10 ? 1 : 0, 0, dt, time, true);
        set(B, sample >= 20 ? 1.2 : 0.98, sample >= 20 ? 1.4 : 1, sample >= 20 ? 1 : 0, sample >= 20 ? 1 : 0, dt, time, sample >= 20);
        applied[0](sample >= 10 ? 'hot' : null, SX[0] + 0.95, 0.2, 0.45); applied[1](sample >= 20 ? 'hot' : null, SX[1] + 0.95, -0.4, 0.45);
        A.ghost.visible = sample >= 10; B.ghost.visible = sample >= 20; A.ghost.scale.setScalar(0.98); B.ghost.scale.setScalar(0.98);
        return;
      }
      const d = digits(v, 5, 2);
      both.forEach((S, i) => {
        const o = d[i], pass = !!cond.want[i];
        // Geçmesi gereken top halkada takılıdır; kalması gereken top ise halkadan geçecek kadar küçüktür.
        // Seçerken yalnız renk değişir; boyut ve düşme "Zinciri bırak"tan sonra görülür.
        const base = pass ? 1.18 : 1.0, bs = base * (!opened ? 1 : o === 0 ? 1.22 : o === 2 ? 0.8 : 1);
        const rs = !opened ? 1 : o === 1 ? 1.22 : o === 3 ? 0.82 : 1;
        // Bırakmadan önce renk de değişmez: hazır olan yalnız üstündeki ibrik ya da buzdan bellidir.
        set(S, bs, rs, !opened ? 0 : o === 0 ? 1 : o === 2 ? -1 : 0, !opened ? 0 : o === 1 ? 1 : o === 3 ? -1 : 0, dt, time, !!opened);
        S.ghost.visible = true; S.ghost.scale.setScalar(base);
        applied[i](o > 3 ? null : o < 2 ? 'hot' : 'cold', SX[i] + 0.95, o % 2 ? -0.4 : 0.6, 0.45);
      });
    },
  };
}

// ------------------------------------------------------------------ 5 ve 8: sıvı
/**
 * Ezik yakıt bidonu; önündeki büyüteçli seviye camı 200 litrelik bidonun en üst 24 litresini gösterir (176–200 L).
 * v: 0..12 → 176 + 2v litre.
 */
function drum(K, parent, x, y, h) {
  const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g);
  const gap = 1.1, pts = [[0.74, 0]];
  for (let i = 1; i <= 24; i++) { const u = i / 24, rib = Math.abs(u - 0.33) < 0.03 || Math.abs(u - 0.66) < 0.03 ? 0.06 : 0; pts.push([0.72 + rib, u * h]); }
  const body = K.lathe(g, pts, K.M.paint, 0, 0, 0, gap / 2, Math.PI * 2 - gap);
  // Ezikler: iki yerde içe göçmüş sac.
  const p = body.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let k = 1;
    for (const [dx, dy, dz, r, depth] of [[-0.6, 0.55, 0.4, 0.6, 0.13], [0.62, 0.22, -0.3, 0.55, 0.1]]) { const q = Math.hypot(p.getX(i) - dx, (p.getY(i) / h - dy) * h * 0.6, p.getZ(i) - dz) / r; if (q < 1) k -= depth * (1 - q * q); }
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
  }
  body.geometry.computeVertexNormals();
  for (const at of [0.02, h - 0.02]) K.tor(g, 0.75, 0.055, K.M.dark, 0, at, 0).rotation.x = Math.PI / 2;
  K.cyl(g, 0.72, 0.06, K.M.paint, 0, 0.03, 0);
  const liquid = K.cyl(g, 0.62, 1, K.M.fuel, 0, 0, 0);
  K.lathe(g, [[0.73, 0.06], [0.73, h - 0.06]], K.M.glass, 0, 0, 0, -gap / 2, gap);
  for (let i = 0; i <= 12; i++) K.box(g, i % 3 ? 0.14 : 0.3, 0.035, 0.03, K.M.yellow, 0.3, 0.12 + (i / 12) * (h - 0.24), 0.73);
  const mark = (v, color) => { const o = K.box(g, 0.62, 0.05, 0.04, new THREE.MeshBasicMaterial({ color }), 0.05, 0.12 + (v / 12) * (h - 0.24), 0.75); o.castShadow = false; return o; };
  const lines = { safe: mark(10, 0xff2a2a), night: mark(5, 0x35e06a) };
  const lid = new THREE.Group(); g.add(lid); K.cyl(lid, 0.76, 0.1, K.M.paint, 0, 0, 0); K.cyl(lid, 0.16, 0.14, K.M.brass, 0.3, 0.1, 0.1);
  const drops = Array.from({ length: 9 }, (_, i) => K.ball(g, 0.09, K.M.fuel, Math.cos(i * 2.4) * 0.8, h, 0.35 + Math.sin(i * 2.4) * 0.5));
  let level = 0;
  return {
    at: (v) => V(x, y + 0.12 + (v / 12) * (h - 0.24), 0.82),
    lines,
    set(v, dt, time, spill) {
      level = ease(level, v, dt, 7);
      const tall = 0.12 + (Math.max(0, Math.min(12, level)) / 12) * (h - 0.24);
      liquid.scale.y = tall; liquid.position.y = tall / 2;
      lid.position.y = h + 0.06 + (spill ? 0.35 + Math.sin(time * 9) * 0.06 : 0);
      drops.forEach((d, i) => { d.visible = spill; const f = (time * 0.9 + i / 9) % 1; d.position.y = h - f * h; });
    },
  };
}
function fuelBench(K) {
  const g = new THREE.Group();
  K.table(g, 0.1, -2.15, 6.4);
  const D = drum(K, g, 0.1, -2.02, 3.7);
  D.lines.night.visible = false;
  const fire = flames(); fire.mesh.position.set(0.1, -2.1, 0.9); fire.mesh.rotation.y = Math.PI / 2; fire.mesh.scale.set(0.5, 0.5, 0.8); g.add(fire.mesh);
  let grow = 0;
  return {
    group: g,
    anchors: { at: D.at, mark: D.at, name: () => V(0.1, 2.3), top: () => V(0.1, 2.0), ask: () => V(-1.7, D.at(2.5).y, 0.8) },
    update({ step, sample, v, cond, dt, time, wrong, opened }) {
      const observing = step === 'tahmin' || step === 'deney';
      grow = ease(grow, sample / 10, dt, 1.6);
      fire.set(time, observing && sample > 0 ? 0.6 : 0);
      // Deney aynı boyda bidonla: 180 litreden başlar, her 10 °C'de 2 litre yükselir.
      D.set(observing ? 2 + grow : wrong || opened ? v + cond.dT / 10 : v, dt, time, wrong === 'E_SIVI_TASTI');
    },
  };
}

// ------------------------------------------------------------------ 6 ve 8: gaz
/** Yaklaşık 90 cm'lik balonun sahnedeki yarıçapı: santimetre farkları büyüteçle (büyütülmüş) gösterilir. */
const radius = (cm) => 1.15 + (cm - 88) * 0.07;
function balloonShape(K, parent, mat) {
  const g = new THREE.Group(); parent.add(g);
  const pts = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + (i / 20) * Math.PI; pts.push([Math.max(0.001, Math.cos(a) * (1 - 0.06 * Math.max(0, -Math.sin(a)))), Math.sin(a) * 0.96]); }
  K.lathe(g, pts, mat);
  const knot = K.add(parent, new THREE.ConeGeometry(0.13, 0.2, 14), mat);
  K.ball(g, 0.11, new THREE.MeshBasicMaterial({ color: 0xdffcff, transparent: true, opacity: 0.55 }), -0.4, 0.45, 0.78).scale.set(1, 1.7, 0.4);
  return { g, knot, set(x, y, r) { g.position.set(x, y, 0); g.scale.setScalar(r); knot.position.set(x, y - r * 0.96 - 0.08, 0); } };
}
/** Sağda taş baca ve delik ölçüsü; solda üç balon (küçük, tam, büyük). Seçilen balon bacaya konur. */
function balloonBench(K) {
  const g = new THREE.Group(), Y = -0.35, HOLE = 0.78, CX = 2.6, SLOT = [-3.1, -1.35, 0.35];
  K.table(g, 0.1, -2.35, 7.2);
  const geos = [5, 11, 23].map((n) => rockGeometry(n, 3, 0.55));
  const rockM = K.std({ map: K.M.stone.map, color: 0x8a7a88, roughness: 0.95, emissive: 0x2a1a22 });
  const sides = [-1, 1].map((side) => {
    const s = new THREE.Group(); s.position.x = CX; g.add(s);
    for (let i = 0; i < 6; i++) { const o = new THREE.Mesh(geos[i % 3], rockM); o.position.set(side * (1.3 + (i % 2) * 0.08), -1.75 + i * 0.6, -0.35); o.scale.set(0.3, 0.42, 0.45); o.rotation.set(i, i * 2.3, i * 0.7); o.castShadow = true; s.add(o); }
    return s;
  });
  // Baca deliği: ortası yuvarlak açık taş levha; arkası karanlık, ağzı turuncu çizgili.
  const wallShape = new THREE.Shape(); wallShape.moveTo(-1.15, -1.45); wallShape.lineTo(1.15, -1.45); wallShape.lineTo(1.15, 1.45); wallShape.lineTo(-1.15, 1.45); wallShape.closePath();
  const holePath = new THREE.Path(); holePath.absarc(0, 0, HOLE, 0, Math.PI * 2, true); wallShape.holes.push(holePath);
  const wall = new THREE.Group(); wall.position.set(CX, Y, 0); g.add(wall);
  const slabM = new THREE.Mesh(new THREE.ExtrudeGeometry(wallShape, { depth: 0.3, bevelEnabled: false, curveSegments: 40 }), K.std({ color: 0x8a7f8e, roughness: 0.95, emissive: 0x17101c })); slabM.position.z = -0.32; slabM.castShadow = true; wall.add(slabM);
  K.add(wall, new THREE.CircleGeometry(HOLE, 48), new THREE.MeshBasicMaterial({ color: 0x07040a }), 0, 0, -0.3);
  K.tor(wall, HOLE, 0.045, K.M.mark, 0, 0, 0.02);
  const stone = K.box(g, 2.2, 0.4, 1.3, K.M.stone.clone(), CX, -2.05, 0);
  const ice = new THREE.Group(); g.add(ice);
  for (let i = 0; i < 5; i++) K.box(ice, 0.34, 0.3, 0.34, K.M.ice, CX - 0.8 + i * 0.4, -1.75, 0.6).rotation.set(i, i * 2, 0);
  const skin = K.M.rubber.clone();
  const stands = SLOT.map((x) => K.cyl(g, 0.45, 0.2, K.M.wood, x, -2.0, 0));
  const balls = [0, 1, 2].map(() => balloonShape(K, g, skin));
  const test = balloonShape(K, g, skin);
  const smoke = Array.from({ length: 16 }, () => K.ball(g, 0.2, K.std({ color: 0x4a3c44, transparent: true, opacity: 0.6, depthWrite: false }), CX, Y, 0));
  let grow = 0, swell = 0, at = [null, null, null], order = 0, last = 0;
  /** Balonların raftaki yeri turla döner: doğru olan hep aynı yerde durmaz. */
  const slot = (k) => (k + order) % 3;
  return {
    group: g,
    parts: () => ({ b0: balls[0].g, b1: balls[1].g, b2: balls[2].g, plug: balls[Math.max(0, last)].g }),
    anchors: { item: (k) => V(SLOT[slot(k)], -1.95, 0.9), hole: () => V(CX, 1.4, 0.6), name: () => V(CX, 1.75, 0.6), ask: () => V(0, -1.9, 0.9) },
    update({ step, sample, v, cond, dt, time, wrong, opened }) {
      const observing = step === 'tahmin' || step === 'deney', guide = step === 'rehber';
      order = ['hot', 'cold', 'same'].indexOf(cond.env) + 1;
      if (v < 3) last = v;
      grow = ease(grow, sample / 10, dt, 1.6);
      const change = cond.env === 'hot' ? 1 : cond.env === 'cold' ? -1 : 0;
      swell = ease(swell, opened ? change : 0, dt, 2.5);
      // Deneyde balon levhanın yanında serbest durur; yönlendirmeli adımda deliğin önünde.
      test.g.visible = test.knot.visible = observing || guide;
      test.set(observing ? 0.3 : CX, Y, observing ? HOLE * (0.92 + grow * 0.09) : HOLE * 0.9);
      let total = 0;
      balls.forEach((b, k) => {
        b.g.visible = b.knot.visible = !observing && !guide;
        const chosen = v === k, x = chosen ? CX : SLOT[slot(k)];
        at[k] = at[k] === null ? x : ease(at[k], x, dt, 6);
        const size = k - 1 + (chosen ? swell : 0), r = HOLE + size * 0.19;
        if (chosen) total = k - 1 + (opened ? change : 0);
        const up = chosen && opened && k - 1 + swell > 0.4 ? 0.85 + Math.sin(time * 6) * 0.05 : 0;
        b.set(at[k], (chosen ? Y : -1.9 + r) + up, r);
      });
      stands.forEach((s) => (s.visible = !observing && !guide));
      sides.forEach((s) => (s.visible = !observing));
      wall.visible = !observing;
      const hot = !observing && cond.env === 'hot';
      ice.visible = !observing && cond.env === 'cold';
      stone.material.color.setHex(cond.env === 'cold' && !observing ? 0x7a90b0 : 0x5a4a52);
      stone.material.emissive.setRGB(hot || (observing && sample) ? 0.55 + Math.sin(time * 4) * 0.06 : 0.03, hot || (observing && sample) ? 0.07 : 0.03, 0.02);
      const leak = opened && !!wrong && total < 0, stuck = opened && !!wrong && total > 0;
      smoke.forEach((o, i) => { o.visible = leak || stuck; const f = (time * 0.7 + i / 16) % 1, side = i % 2 ? 1 : -1; o.position.set(CX + side * (HOLE - 0.1) + Math.sin(i * 5 + time * 3) * 0.18 * f, -1.7 + f * 3.8, 0.4); o.scale.setScalar(0.5 + f); });
    },
  };
}

// ------------------------------------------------------------------ 8: gece limanı
/** İskelede üç ayrı yer: kapak levhası, yakıt bidonu, şamandıra balonu. Yer numarası 0, 1, 2. */
// Yerler sığınak yapısının sağında dizilir; kameranın önünü hiçbir şey kapatmaz.
export const DOCK = [0, 6.5, 13];
function harbourBench(K) {
  const g = new THREE.Group(), FLOOR = -2.3, U = 0.2;
  // İskele: tahtalar, kazıklar, halat ve fenerler.
  for (let i = 0; i < 48; i++) K.box(g, 0.46, 0.18, 4.6, K.M.wood, -4.6 + i * 0.48, FLOOR - 0.09, 0);
  for (let x = -4; x <= 17; x += 3.25) { K.cyl(g, 0.16, 3.4, K.M.wood, x, FLOOR - 1.4, -2.2); K.cyl(g, 0.11, 1, K.M.wood, x, FLOOR + 0.5, -2.2); }
  for (const h of [0.55, 0.9]) K.box(g, 21.5, 0.05, 0.05, K.M.dark, 6.5, FLOOR + h, -2.2);
  const lamps = new THREE.MeshBasicMaterial({ color: 0xffc36a });
  for (const x of [-3, 3.2, 9.8, 16]) { K.cyl(g, 0.07, 2.6, K.M.dark, x, FLOOR + 1.3, -2.1); K.ball(g, 0.17, lamps, x, FLOOR + 2.7, -2.1); }
  // 1: iskele kirişi ve kapak levhası.
  const A = new THREE.Group(); A.position.x = DOCK[0]; g.add(A);
  K.box(A, 1.5, 1.9, 1.5, K.M.stone, 2.0, FLOOR + 0.95, 0);
  K.box(A, 0.6, 1.5, 1.2, K.M.stone, -2.6, FLOOR + 0.75, 0);
  const beam = K.box(A, 1, 0.36, 0.9, K.M.steel, 0, FLOOR + 1.68, 0);
  const plate = K.box(A, 1, 0.1, 1.0, K.M.yellow, 0, FLOOR + 1.96, 0);
  const BEAM = 1.25;
  const ink = new THREE.MeshBasicMaterial({ color: 0xffe08a });
  for (let i = 0; i <= 12; i++) K.box(A, 0.035, i % 4 ? 0.14 : 0.3, 0.03, ink, BEAM - i * U, FLOOR + 1.33 - (i % 4 ? 0 : 0.08), 0.52).castShadow = false;
  // Boşluğun açılacağı yer baştan işaretli (ne kadar açılacağı gösterilmez).
  const dash = new THREE.MeshBasicMaterial({ color: 0x66f0ff });
  for (let i = 0; i < 6; i++) K.box(A, 0.06, 0.12, 0.06, dash, BEAM, FLOOR + 1.35 + i * 0.22, 0.56).castShadow = false;
  // Yedek levha: henüz konmadıysa güvertede durur.
  const spare = new THREE.Group(); spare.position.set(-1.2, FLOOR + 0.95, 1.7); A.add(spare);
  K.box(spare, 0.9, 0.8, 0.5, K.M.wood, 0, -0.47, 0);
  K.box(spare, 1.6, 0.14, 0.8, K.M.yellow, 0, 0, 0);
  // 2: yakıt bidonu.
  const D = drum(K, g, DOCK[1], FLOOR + 0.02, 3.4);
  D.lines.safe.visible = false;
  // 3: suda yüzen şamandıra: balon, hedef halkası.
  const C = new THREE.Group(); C.position.x = DOCK[2]; g.add(C);
  K.lathe(C, [[0.001, 0], [1.1, 0], [1.3, 0.4], [1.25, 0.55], [0.9, 0.55]], K.M.paint, 0, FLOOR, 0);
  K.tor(C, 1.2, 0.12, K.M.yellow, 0, FLOOR + 0.58, 0).rotation.x = Math.PI / 2;
  const skin = K.M.rubber.clone(), BY = FLOOR + 1.85;
  const balloon = balloonShape(K, C, skin);
  const ring = K.tor(C, radius(90), 0.05, new THREE.MeshBasicMaterial({ color: 0xffe08a, depthTest: false, transparent: true }), 0, BY, 0);
  ring.renderOrder = 6;
  let plateLen = 0, level = 0, size = 80, pulse = [0, 0, 0], seen = 0;
  return {
    group: g,
    parts: () => ({ beam, plate, balloon: balloon.g }),
    anchors: {
      spare: () => V(DOCK[0] - 1.2, FLOOR + 1.05, 2.1), gapZone: () => V(DOCK[0] + BEAM, FLOOR + 2.75, 0.6),
      value: (i) => V(DOCK[i], [FLOOR + 3.4, D.at(6).y, FLOOR + 3.6][i], 0.9), at: (v) => D.at(v),
      edge: (v) => V(DOCK[2] + radius(70 + v), BY, 0.3), plateEnd: (v) => V(DOCK[0] + BEAM - v * U, FLOOR + 1.96, 0.6),
      ruler: (i) => V(DOCK[0] + BEAM - i * U, FLOOR + 1.0, 0.55), ring: () => V(DOCK[2], BY + radius(90) + 0.12, 0.2), line: () => V(DOCK[1] + 0.05, D.at(5).y, 0.85),
      dene: (i) => V(DOCK[i], FLOOR - 0.25, 1.9), sign: (i) => V(DOCK[i], FLOOR + 1.2, 1.2),
    },
    update({ v, cond, digits, dt, time, opened, tried }) {
      const d = digits(v, 32, 3), done = [0, 1, 2].map((i) => !!opened && (opened === true || (opened >> i & 1) === 1));
      for (let i = 0; i < 3; i++) { if (tried >> i & 1 && !(seen >> i & 1)) pulse[i] = 3; pulse[i] = Math.max(0, pulse[i] - dt); }
      seen = tried;
      // Deneme: nesne 10 derecelik değişimi bir kez gösterip geri döner.
      const shake = pulse.map((p) => (p > 0 ? Math.min(1, Math.sin((p / 3) * Math.PI) * 1.6) : 0));
      plateLen = ease(plateLen, d[0], dt, 8);
      const need = done[0] ? cond.t[0] / 10 : shake[0];
      spare.visible = d[0] === 0;
      const end = BEAM - need * U;
      beam.scale.x = end + 2.9; beam.position.x = (end - 2.9) / 2;
      plate.scale.x = Math.max(0.02, plateLen * U); plate.position.x = BEAM - (plateLen * U) / 2; plate.visible = d[0] > 0;
      level = ease(level, d[1] - (done[1] ? cond.t[1] / 10 : shake[1]), dt, 3);
      D.set(level, dt, time, false);
      size = ease(size, 70 + d[2] - (done[2] ? cond.t[2] / 10 : shake[2]), dt, 2.5);
      balloon.set(0, BY + Math.sin(time * 1.4) * 0.03, radius(size));
      ring.position.y = BY;
    },
  };
}

// ------------------------------------------------------------------ 7: tel seçimi
const METAL = { alu: 0xdde2ea, bakir: 0xc86a3c, celik: 0x737d92, cam: 0x9fd8e8 };
const GROWTH = { alu: 23, bakir: 17, celik: 12, cam: 9 };
/** Deneyde dört şerit soğutulur ve cetvele karşı kısalır; sonra üç tel örneği sıralanır. */
function wireBench(K) {
  const g = new THREE.Group();
  K.table(g, 0.1, -2.35, 7.6);
  const mat = (name) => K.std({ color: METAL[name], metalness: name === 'cam' ? 0.2 : 0.65, roughness: 0.3, transparent: name === 'cam', opacity: name === 'cam' ? 0.55 : 1, emissive: 0x000000 });
  const test = new THREE.Group(); g.add(test);
  const strips = ['alu', 'bakir', 'celik', 'cam'].map((name, i) => {
    const y = 1.2 - i * 0.85, o = K.box(test, 1, 0.26, 0.5, mat(name), 0, y, 0);
    K.box(test, 0.35, 0.55, 0.8, K.M.dark, -2.85, y, 0);
    K.box(test, 2.0, 0.22, 0.06, K.M.yellow, 1.7, y - 0.28, 0.3);
    for (let n = 0; n <= 8; n++) K.box(test, 0.03, n % 2 ? 0.1 : 0.18, 0.02, K.M.ink, 0.9 + n * 0.2, y - 0.22, 0.35);
    return { name, o, y, tip: K.box(test, 0.05, 0.5, 0.56, K.M.mark, 0, y, 0) };
  });
  const work = new THREE.Group(); g.add(work);
  const rods = [0, 1, 2].map((i) => {
    const x = -2.3 + i * 2.3;
    K.box(work, 1.5, 0.16, 0.3, K.M.dark, x, 1.55, 0);
    if (!i) { K.box(work, 7.2, 0.14, 0.2, K.M.wood, 0, 1.72, -0.05); for (const sx of [-1, 1]) K.box(work, 0.16, 4.1, 0.16, K.M.wood, sx * 3.55, -0.3, -0.25); }
    return { x, o: K.cyl(work, 0.11, 1, K.std({ metalness: 0.65, roughness: 0.3 }), x, 0, 0), tip: K.ball(work, 0.2, K.M.brass, x, 0, 0) };
  });
  // Sonuç görünümü: iki direk arasında üç tel.
  const span = new THREE.Group(); g.add(span);
  for (const sx of [-1, 1]) { K.box(span, 0.3, 3.9, 0.3, K.M.yellow, sx * 3.1, -0.35, 0); K.box(span, 0.7, 0.2, 0.7, K.M.stone, sx * 3.1, -2.2, 0); }
  const N = 30, wires = [0, 1, 2].map((i) => { const m = K.std({ metalness: 0.6, roughness: 0.3 }); return { y: 1.02 - i * 1.08, m, parts: Array.from({ length: N }, () => K.box(span, 1, 0.11, 0.11, m, 0, 0, 0.1)) }; });
  let grow = 0, shrink = 0, tight = 0;
  return {
    group: g,
    parts: () => ({ wire0: wires[0].parts[15], wire1: wires[1].parts[15], wire2: wires[2].parts[15], rod0: rods[0].o, rod1: rods[1].o, rod2: rods[2].o, alu: strips[0].o, bakir: strips[1].o, celik: strips[2].o, cam: strips[3].o }),
    anchors: { strip: (i) => V(-1.4, strips[i].y, 0.4), rod: (i) => V(rods[i].x, -1.25, 0.5), wire: (i) => V(-1.7, wires[i].y + 0.22, 0.4), ask: () => V(0.2, -2.0, 0.8) },
    update({ step, sample, v, cond, digits, dt, time, opened, wrong }) {
      const observing = step === 'tahmin' || step === 'deney';
      // Yanlış sıralanan tel kızarıp titrer.
      const mine = digits(v || 0, 4, 3), want = [0, 1, 2].sort((a, b) => (cond.dir === 'artan' ? 1 : -1) * (GROWTH[cond.set[a]] - GROWTH[cond.set[b]]));
      test.visible = observing; work.visible = !observing && step !== 'kanit'; span.visible = step === 'kanit';
      tight = ease(tight, opened ? 1 : 0, dt, 2);
      wires.forEach((w, i) => {
        const name = cond.set[i], sag = 0.72 - tight * GROWTH[name] * 0.027;
        w.m.color.setHex(METAL[name]); w.m.transparent = name === 'cam'; w.m.opacity = name === 'cam' ? 0.75 : 1;
        const bad = step === 'kanit' && wrong && mine.indexOf(i + 1) !== want.indexOf(i);
        w.m.emissive.setRGB(bad ? 0.6 + 0.35 * Math.sin(time * 9) : 0, 0, 0);
        const pt = (k) => { const u = k / N; return [-2.95 + u * 5.9, w.y - sag * 4 * u * (1 - u)]; };
        w.parts.forEach((seg, k) => { const [x0, y0] = pt(k), [x1, y1] = pt(k + 1); seg.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.1); seg.scale.x = Math.hypot(x1 - x0, y1 - y0) + 0.02; seg.rotation.z = Math.atan2(y1 - y0, x1 - x0); });
      });
      grow = ease(grow, sample / 10, dt, 1.6); shrink = ease(shrink, opened ? 1 : 0, dt, 1.8);
      for (const s of strips) {
        const end = 2.5 - grow * GROWTH[s.name] * 0.018;
        s.o.scale.x = end + 2.7; s.o.position.x = (end - 2.7) / 2; s.tip.position.x = end;
        s.o.material.emissive.setRGB(0, 0, sample ? 0.12 : 0);
      }
      rods.forEach((r, i) => {
        const name = cond.set[i], len = 2.4 - shrink * GROWTH[name] * 0.03;
        r.o.material.color.setHex(METAL[name]); r.o.material.transparent = name === 'cam'; r.o.material.opacity = name === 'cam' ? 0.6 : 1;
        r.o.scale.y = len; r.o.position.y = 1.5 - len / 2; r.tip.position.y = 1.5 - len - 0.1;
      });
    },
  };
}

export function createBench(id, tex) {
  const K = kit(tex);
  const make = { ray: rayBench, kavanoz: jarBench, halka: ringBench, bidon: fuelBench, balon: balloonBench, kablo: wireBench, liman: harbourBench, ...EXTRA, ...EXTRA3 }[id];
  if (!make) return null;
  const b = make(K);
  return b;
}
