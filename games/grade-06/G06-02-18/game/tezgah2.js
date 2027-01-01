// Termal Mühendis — 9–14. seviyelerin tezgâhları. Her seviyede çocuğun eli başka bir iş yapar:
// testereyle keser, ağır kirişi yuvasına koyar, parçayı ocağa ya da buza götürüp çekiçler,
// sürgü yuvasına çubuk koyup ocak yakar, boru parçası döşer, termometreye bayrak diker.
// Yerel eksen tezgah.js ile aynı: x sağa, y yukarı, kameraya +z.
import * as THREE from './assets/three/three.module.js';
import { flames } from './efekt.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const ease = (from, to, dt, k = 3) => from + (to - from) * Math.min(1, dt * k);
const heatTint = (m, h) => m.emissive.setRGB(0.55 * h, 0.12 * h * h, 0);
const coldTint = (m, h) => m.emissive.setRGB(0, 0.08 * h, 0.35 * h);
const RED = 0xff3b30, GREEN = 0x37e08a;

/** Yanlış yeri gösteren kırmızı, doğruyu gösteren yeşil halka. */
function ringMark(K, g) {
  const m = new THREE.MeshBasicMaterial({ color: RED, transparent: true, depthTest: false });
  const o = K.add(g, new THREE.TorusGeometry(0.3, 0.028, 8, 40), m, 0, 0, 0); o.castShadow = false; o.renderOrder = 6; o.visible = false;
  return (ok, x, y, z, time, s = 1) => { o.visible = ok !== null; if (ok === null) return; m.color.setHex(ok ? GREEN : RED); o.position.set(x, y, z); o.scale.setScalar(s * (1 + Math.sin(time * 6) * 0.08)); };
}

// ------------------------------------------------------------------ 9: gece köprüsü levhası
function coverBench(K) {
  const g = new THREE.Group(), U = 0.58, X0 = -3.5, UG = 0.52, WALL = 2.4;
  K.table(g, 0, -2.25, 8.2);
  // Üstte: sol ucu sabit çelik kiriş ve sağda karşı kaya. Öğlen değer; gece ucunda boşluk açılır.
  const steel = K.M.steel.clone(), beam = K.box(g, 1, 0.5, 0.7, steel, 0, 0.55, 0);
  K.box(g, 0.45, 1.1, 0.9, K.M.dark, -3.65, 0.55, 0);
  K.box(g, 1.1, 1.3, 1.0, K.M.stone, WALL + 0.55, 0.45, 0);
  const pit = K.box(g, 1, 0.08, 0.6, K.M.ink, 0, 0.32, 0.06);
  // Altta: uzun levha ve santimetre çentikleri; testere seçilen çizgide durur.
  const stock = K.M.alu.clone();
  const cut = K.box(g, 1, 0.16, 0.8, stock, 0, -1.25, 0.2), rest = K.box(g, 1, 0.16, 0.8, K.M.alu, 0, -1.25, 0.2);
  const ticks = Array.from({ length: 13 }, (_, n) => K.box(g, 0.035, n % 2 ? 0.2 : 0.34, 0.05, K.M.ink, X0 + n * U, -1.62, 0.55));
  const ruler = K.box(g, 12 * U + 0.3, 0.42, 0.08, K.M.yellow, X0 + 6 * U, -1.62, 0.48);
  const saw = new THREE.Group(); g.add(saw);
  K.box(saw, 0.07, 0.9, 1.05, K.M.steel, 0, 0, 0); K.box(saw, 0.16, 0.22, 0.5, K.M.paint, 0, 0.55, 0.2);
  for (let i = 0; i < 6; i++) K.add(saw, new THREE.ConeGeometry(0.05, 0.12, 4), K.M.steel, 0, -0.5, -0.42 + i * 0.17).rotation.x = Math.PI;
  const mark = ringMark(K, g);
  let open = 0, lay = 0, sx = X0;
  const end = () => WALL - open * UG;
  return {
    group: g,
    parts: () => ({ beam, plate: cut, saw }),
    anchors: {
      tick: (n) => V(X0 + n * U, -1.25, 0.7), ruler: (n) => V(X0 + n * U, -1.62, 0.6), saw: () => V(sx, -0.62, 0.4), stock: () => V(X0 + 9.5 * U, -0.9, 0.4),
      end: () => V(end(), 1.0, 0.5), zone: () => V(WALL - 0.6, 1.15, 0.5), rock: () => V(WALL + 0.6, 1.35, 0.5), fixed: () => V(-3.4, 1.35, 0.4),
      gapMid: () => V((end() + WALL) / 2, 0.15, 0.7), name: () => V(-0.8, -0.05, 0.9), ask: () => V(-0.2, -2.6, 0.9),
    },
    update({ step, sample, v, cond, dt, time, opened }) {
      const observing = step === 'tahmin' || step === 'deney', result = step === 'kanit';
      // Gece: kiriş büzülür, karşı kayayla arasında boşluk açılır.
      const need = observing ? sample / 10 : result && opened ? cond.dT / 10 : 0;
      open = ease(open, need, dt, 1.8);
      const e = end(); beam.scale.x = e + 3.45; beam.position.x = (e - 3.45) / 2;
      coldTint(steel, observing ? sample / 30 : open / 6);
      pit.visible = open > 0.05; pit.scale.x = Math.max(0.01, open * UG); pit.position.x = (e + WALL) / 2;
      for (const o of [cut, rest, ruler, saw, ...ticks]) o.visible = !observing;
      sx = ease(sx, X0 + v * U, dt, 9); saw.position.set(sx, -1.05, 0.25); saw.visible = !observing && !result && v > 0;
      lay = ease(lay, result && opened ? 1 : 0, dt, 2.2);
      const L = Math.max(0.001, v * (U + (UG - U) * lay));
      cut.scale.x = L; rest.visible = !observing && !result; ruler.visible = !observing && !result; ticks.forEach((t) => { t.visible = ruler.visible; });
      rest.scale.x = Math.max(0.001, (12 - v) * U); rest.position.x = X0 + (v + (12 - v) / 2) * U + 0.03;
      // Kesilen parça boşluğa taşınır: kısa kalırsa delik görünür, uzun olursa ucu kayaya biner ve havaya kalkar.
      const over = Math.max(0, v - cond.dT / 10) * UG * lay;
      cut.position.set((X0 + (v * U) / 2) * (1 - lay) + (e + L / 2) * lay, -1.25 * (1 - lay) + (0.9 + over * 0.25) * lay, 0.2);
      cut.rotation.z = over ? Math.min(0.5, over * 0.35) : 0;
      cut.visible = !observing && v > 0;
      const done = result && opened && lay > 0.9, ok = v === cond.dT / 10;
      mark(done ? ok : null, ok ? WALL - 0.3 : v < cond.dT / 10 ? WALL - 0.15 : WALL + 0.2, 0.9, 0.75, time, ok ? 0.8 : 1);
    },
  };
}

// ------------------------------------------------------------------ 10: uzun kiriş, kısa kiriş
function lengthBench(K) {
  const g = new THREE.Group(), U = 0.16, LEN = [1.3, 2.0, 2.9], ROW = [1.45, 0.5, -0.45], BAY = [1.6, 0.65, -0.3, -1.25], WALL = 3.35, LEFT = -3.2;
  K.table(g, 0, -2.3, 8.2);
  const beams = [0, 1, 2].map((i) => { const m = K.M.steel.clone(); const o = K.box(g, 1, 0.4, 0.55, m, 0, 0, 0.2); const tag = K.box(g, 0.12, 0.46, 0.6, [K.M.mark, K.M.yellow, K.M.rubber][i], 0, 0, 0.2); return { o, m, tag, x: LEFT + LEN[i] / 2, y: ROW[i] }; });
  // Dört yuva: solda sabit dayanak, sağda karşı taş.
  const bays = new THREE.Group(); g.add(bays);
  BAY.forEach((y) => { K.box(bays, 0.4, 0.62, 0.8, K.M.stone, WALL + 0.2, y, 0); K.box(bays, 2.9, 0.08, 0.7, K.M.dark, WALL - 1.45, y - 0.27, 0); });
  // Deney: aynı çelikten 40 m ve 80 m, yan yana ısıtılır.
  const demo = new THREE.Group(); demo.position.x = 0.4; g.add(demo);
  const pair = [[1.2, 2.4], [-0.4, 4.8]].map(([y, len]) => { const m = K.M.steel.clone(); const o = K.box(demo, 1, 0.5, 0.6, m, 0, y, 0.2); K.box(demo, 0.4, 0.9, 0.8, K.M.dark, -3.65, y, 0.2); const tip = K.box(demo, 0.06, 0.75, 0.65, K.M.mark, 0, y, 0.2); const old = K.box(demo, 0.04, 0.9, 0.05, K.M.yellow, -3.45 + len, y, 0.6); return { o, m, tip, old, y, len }; });
  const fire = [flames(), flames()]; fire.forEach((f, i) => { f.mesh.position.set(-2.2, pair[i].y - 0.55, 0.45); f.mesh.rotation.y = Math.PI / 2; f.mesh.scale.set(0.45, 0.6, 1.4); demo.add(f.mesh); });
  const marks = [0, 1, 2].map(() => ringMark(K, g));
  let grow = 0, heat = 0;
  const slot = (v, i) => Math.floor(v / 5 ** i) % 5;
  return {
    group: g,
    parts: () => ({ beam0: beams[0].o, beam1: beams[1].o, beam2: beams[2].o }),
    anchors: {
      beam: (i) => V(beams[i].x, beams[i].y, 0.6), bay: (k) => V(WALL - 0.55, BAY[k], 0.7), gap: (k) => V(WALL + 0.25, BAY[k] + 0.3, 0.7),
      demoName: (i) => V(-2.2, pair[i].y + 0.5, 0.5), demoEnd: (i) => V(-3.05 + pair[i].len + heat * U * 4 * (i + 1) * 0.5, pair[i].y - 0.1, 0.6), ask: () => V(0, -2.0, 0.9), name: () => V(0.5, -1.4, 0.9),
    },
    update({ step, sample, v, cond, digits, dt, time, opened, tried }) {
      const observing = step === 'tahmin' || step === 'deney', result = step === 'kanit';
      demo.visible = observing; bays.visible = !observing;
      beams.forEach((b) => { b.o.visible = b.tag.visible = !observing; });
      grow = ease(grow, result && opened ? 1 : 0, dt, 1.6); heat = ease(heat, observing ? sample / 10 : 0, dt, 1.8);
      pair.forEach((p, i) => { const len = p.len + heat * U * 4 * (i + 1) * 0.5; p.o.scale.x = len; p.o.position.x = -3.45 + len / 2; p.tip.position.x = -3.45 + len; heatTint(p.m, heat / 3); });
      fire.forEach((f) => f.set(time, sample > 0 ? 0.6 : 0));
      const grows = window.ISLER.JOBS.find((j) => j.id === 'kiris').grows;
      const held = window.__TM?.K?.S.hand;
      beams.forEach((b, i) => {
        const k = slot(v, i), placed = k < 4 && !observing;
        let len = LEN[i], x = LEFT + LEN[i] / 2, y = ROW[i];
        let bend = 0;
        if (placed) {
          const gap = cond.gaps[k] * U, want = grows(cond.dT, i) * U, over = Math.max(0, want - gap) * grow;
          // Yuvadaki kiriş: ucu karşı taştan boşluk kadar geride durur, ısınınca uzar; sığmazsa bükülür.
          len = LEN[i] - gap + Math.min(want, gap) * grow + over * 0.4; x = WALL - LEN[i] + len / 2; y = BAY[k]; bend = over * 0.55;
        }
        b.x = ease(b.x, x, dt, 7); b.y = ease(b.y, y + bend * 0.3 + (held === i && !placed ? 0.12 : 0), dt, 7);
        b.o.scale.x = len; b.o.position.set(b.x, b.y, 0.2); b.o.rotation.z = Math.min(0.4, bend);
        b.tag.position.set(b.x - len / 2 + 0.1, b.y, 0.22);
        heatTint(b.m, (cond.dT / 60) * grow);
        const done = placed && result && opened && grow > 0.9, ok = placed && cond.gaps[k] === grows(cond.dT, i);
        marks[i](done ? ok : null, WALL - 0.1, BAY[k] ?? 0, 0.75, time, 0.75);
      });
      void tried; void digits;
    },
  };
}

// ------------------------------------------------------------------ 11: perçin ustası
function rivetBench(K) {
  const g = new THREE.Group(), HOME = [V(-2.5, 0.85, 0.2), V(1.4, 0.85, 0.2)], AT = [V(-2.6, -1.0, 0.4), V(0, -1.0, 0.4), V(2.6, -1.0, 0.4)];
  K.table(g, 0, -2.2, 8.2);
  // Üç yer: ocak, buz kovası, örs (olduğu gibi).
  K.box(g, 1.7, 0.5, 1.2, K.M.stone, AT[0].x, -1.75, 0.2); K.box(g, 1.2, 0.12, 0.8, K.M.ink, AT[0].x, -1.47, 0.25);
  const fire = flames(); fire.mesh.position.set(AT[0].x, -1.45, 0.35); fire.mesh.rotation.y = Math.PI / 2; fire.mesh.scale.set(0.5, 0.75, 0.9); g.add(fire.mesh);
  K.cyl(g, 0.72, 0.62, K.M.alu, AT[1].x, -1.72, 0.2);
  for (const [a, b] of [[-0.35, 0.1], [0.05, -0.2], [0.35, 0.18], [-0.05, 0.3]]) K.box(g, 0.34, 0.3, 0.34, K.M.ice, AT[1].x + a, -1.42 + b * 0.25, 0.25 + b).rotation.set(a * 2, b * 3, a + b);
  K.box(g, 1.5, 0.28, 1.0, K.M.dark, AT[2].x, -1.55, 0.2); K.box(g, 0.8, 0.5, 0.7, K.M.dark, AT[2].x, -1.85, 0.2);
  const hammer = new THREE.Group(); g.add(hammer);
  const handle = K.cyl(hammer, 0.09, 1.5, K.M.wood, 0, -0.55, 0); handle.rotation.z = 0; K.box(hammer, 0.75, 0.4, 0.4, K.M.dark, 0, 0.25, 0);
  // Dört parça ve her birinin yuvası.
  const build = (id) => {
    const part = new THREE.Group(), seat = new THREE.Group(); g.add(seat, part);
    const m = (id === 'takoz' ? K.M.wood : K.M.steel).clone();
    if (id === 'percin') {
      K.cyl(part, 0.2, 0.85, m, 0, 0, 0); K.add(part, new THREE.SphereGeometry(0.34, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0.4, 0);
      for (const y of [-0.12, 0.12]) { const half = K.box(seat, 1.5, 0.2, 0.8, K.M.paint, 0, y - 0.12, 0); half.position.z = -0.1; }
    } else if (id === 'cember') {
      K.tor(part, 0.56, 0.12, m, 0, 0, 0.1);
      const disc = K.cyl(seat, 0.54, 0.24, K.M.wood, 0, 0, 0); disc.rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) K.box(seat, 0.9, 0.08, 0.06, K.M.dark, 0, 0, 0.15).rotation.z = (i * Math.PI) / 4;
    } else if (id === 'pim') {
      K.cyl(part, 0.25, 0.9, m, 0, 0, 0); K.cyl(part, 0.31, 0.1, K.M.brass, 0, 0.45, 0);
      K.box(seat, 1.3, 0.55, 0.8, K.M.brass, 0, -0.25, -0.05); K.cyl(seat, 0.23, 0.04, K.M.ink, 0, 0.04, -0.05);
    } else {
      K.box(part, 0.5, 0.7, 0.5, m, 0, 0, 0);
      for (const x of [-0.5, 0.5]) K.box(seat, 0.45, 0.6, 0.7, K.M.stone, x, -0.15, 0);
    }
    return { part, seat, m };
  };
  const all = Object.fromEntries(['percin', 'cember', 'pim', 'takoz'].map((id) => [id, build(id)]));
  const NEED = { percin: 0, cember: 0, pim: 1, takoz: 2 };
  const marks = [ringMark(K, g), ringMark(K, g)];
  const pos = [HOME[0].clone(), HOME[1].clone()];
  let swing = 0, last = 0, fit = 0;
  return {
    group: g,
    parts: () => ({ item0: pos[0], percin: all.percin.part, cember: all.cember.part, pim: all.pim.part, takoz: all.takoz.part }),
    anchors: { item: (i) => V(pos[i].x, pos[i].y + 0.1, 0.8), home: (i) => V(HOME[i].x, 1.85, 0.5), station: (k) => V(AT[k].x, -2.15, 1.0), hammer: () => V(AT[2].x + 1.15, -0.2, 0.8), seat: (i) => V(HOME[i].x, 0.25, 0.8), ask: () => V(0, -2.5, 0.9), name: () => V(0, 2.1, 0.9) },
    update({ step, sample, v, cond, dt, time, opened, set }) {
      const observing = step === 'tahmin' || step === 'deney', result = step === 'kanit';
      fire.set(time, 0.6);
      fit = ease(fit, result && opened ? 1 : 0, dt, 1.7);
      const parts = observing ? ['percin'] : cond.parts;
      for (const [id, o] of Object.entries(all)) { o.part.visible = o.seat.visible = parts.includes(id); }
      const hits = set ?? 0;
      if (hits !== last) { if (hits > last) swing = 1; last = hits; }
      swing = Math.max(0, swing - dt * 3.2);
      hammer.visible = !observing;
      // Beklerken başı masaya basar, sapı yukarıda durur; vururken havaya kalkar.
      hammer.position.set(swing ? 1.35 : 3.75, swing ? 0.15 - 0.3 * swing : -1.75, 0.8); hammer.rotation.z = swing ? 0.55 - 1.4 * swing : Math.PI + 0.12;
      parts.forEach((id, i) => {
        const o = all[id];
        if (observing) {
          // Deney: perçin ocakta kızar ve büyür (büyüteçle), sonra suya alınmadan havada soğuyunca küçülür.
          const h = sample >= 10 ? 1 : 0, c = sample >= 20 ? 1 : 0;
          o.seat.position.set(0, 0, 0); o.part.position.set(c ? 1.2 : h ? AT[0].x : -1.4, c ? 0.5 : h ? -0.75 : 0.6, 0.4);
          o.part.scale.set(1 + 0.28 * h - 0.28 * c, 1, 1 + 0.28 * h - 0.28 * c); heatTint(o.m, h - c);
          return;
        }
        const k = Math.floor(v / 4 ** i) % 4, right = NEED[id];
        const target = result && opened ? V(HOME[i].x, id === 'percin' ? 0.9 : id === 'pim' ? 0.95 : id === 'takoz' ? 0.8 : 0.85, id === 'cember' ? 0.1 : 0) : k < 3 ? V(AT[k].x + (v % 4 === Math.floor(v / 4) ? (i ? 0.35 : -0.35) : 0), -0.85, 0.5) : HOME[i];
        pos[i].x = ease(pos[i].x, target.x, dt, 6); pos[i].y = ease(pos[i].y, target.y, dt, 6); pos[i].z = ease(pos[i].z, target.z, dt, 6);
        o.seat.position.set(HOME[i].x, 0.55, 0);
        o.part.position.copy(pos[i]);
        // Isınan büyür, soğuyan küçülür (büyütülerek).
        const size = k === 0 ? 1.18 : k === 1 ? 0.84 : 1, ok = k === right;
        const settle = result ? fit : 0;
        // Yerine oturunca: doğru sıcaklık işlemi parçayı sıkıca tutar; yanlışında boşluk kalır, parça oynar.
        const s = size + ((ok ? 1 : right === 0 ? 0.74 : right === 1 ? 1.24 : 1.2) - size) * settle;
        o.part.scale.set(s, id === 'cember' ? s : 1, id === 'takoz' ? s : id === 'cember' ? 1 : s);
        o.part.rotation.z = settle > 0.9 && !ok ? Math.sin(time * 9) * 0.22 : 0;
        if (!ok && settle > 0.5 && right !== 1) o.part.position.y -= (settle - 0.5) * 0.35;
        heatTint(o.m, k === 0 ? 1 - settle : 0); if (k === 1) coldTint(o.m, 1 - settle);
        marks[i](result && opened && fit > 0.9 ? ok : null, HOME[i].x, 0.7, 1.0, time, 1.7);
      });
      for (let i = parts.length; i < 2; i++) marks[i](null);
    },
  };
}

// ------------------------------------------------------------------ 12: krater mandalı
function latchBench(K) {
  const g = new THREE.Group(), UMM = 0.22, ROD = [K.M.alu, K.std({ color: 0xaab6cc, metalness: 0.45, roughness: 0.4, emissive: 0x161a24 }), K.M.wood];
  K.table(g, 0, -2.35, 8.2);
  // İki yuva: solda sabit dayanak, çubuk sağdaki sürgüyü iter; yeşil çentik gereken yer.
  const slots = [0, 1].map((k) => {
    const y = 1.2 - k * 1.35, x0 = -2.95;
    K.box(g, 0.4, 0.75, 0.9, K.M.dark, x0 - 0.2, y, 0); K.box(g, 6.6, 0.12, 0.8, K.M.stone, x0 + 3.1, y - 0.36, 0);
    const empty = K.box(g, 3.6, 0.3, 0.4, K.std({ color: 0xfff2c8, transparent: true, opacity: 0.22, emissive: 0x4a3a10 }), x0 + 1.8, y, -0.15); empty.castShadow = false;
    const m = K.M.steel.clone(), rod = K.box(g, 1, 0.34, 0.45, m, x0 + 1.8, y, 0.1);
    const bolt = K.box(g, 0.55, 0.52, 0.6, K.M.brass.clone(), 0, y, 0.1);
    const notch = K.box(g, 0.14, 0.95, 0.2, new THREE.MeshBasicMaterial({ color: GREEN }), 0, y + 0.1, -0.35);
    const ticks = Array.from({ length: 10 }, (_, n) => K.box(g, 0.03, n % 5 ? 0.14 : 0.26, 0.04, K.M.yellow, x0 + 3.6 + 0.55 + n * UMM, y - 0.25, 0.5));
    const pots = [0, 1, 2].map((n) => { const p = new THREE.Group(); g.add(p); K.cyl(p, 0.2, 0.18, K.M.dark, x0 + 0.6 + n * 1.05, y - 0.66, 0.55); K.cyl(p, 0.24, 0.05, K.M.brass, x0 + 0.6 + n * 1.05, y - 0.56, 0.55); return p; });
    const burners = [0, 1, 2].map((n) => { const f = flames(); f.mesh.position.set(x0 + 0.6 + n * 1.05, y - 0.55, 0.55); f.mesh.rotation.y = Math.PI / 2; f.mesh.scale.set(0.4, 0.55, 0.45); g.add(f.mesh); return f; });
    return { y, x0, empty, rod, m, bolt, notch, ticks, burners, pots };
  });
  const rack = [0, 1, 2].map((r) => { const x = -2.5 + r * 2.1; K.box(g, 1.75, 0.2, 0.6, K.M.dark, x, -2.05, 0.35); const o = K.box(g, 1.6, 0.3, 0.4, ROD[r], x, -1.82, 0.35); return { o, x }; });
  // Deney: üç çubuk tek ocakla ısıtılır, uçları cetvele karşı izlenir.
  const demo = new THREE.Group(); g.add(demo);
  const test = [0, 1, 2].map((r) => { const y = 1.35 - r * 1.15; K.box(demo, 0.4, 0.7, 0.8, K.M.dark, -3.5, y, 0.2); const o = K.box(demo, 1, 0.34, 0.45, ROD[r].clone(), 0, y, 0.2); const tip = K.box(demo, 0.06, 0.6, 0.5, K.M.mark, 0, y, 0.2); K.box(demo, 2.2, 0.2, 0.06, K.M.yellow, 1.6, y - 0.36, 0.35); for (let n = 0; n <= 6; n++) K.box(demo, 0.025, 0.16, 0.02, K.M.ink, 1.0 + n * UMM, y - 0.34, 0.4); const f = flames(); f.mesh.position.set(-1.6, y - 0.45, 0.45); f.mesh.rotation.y = Math.PI / 2; f.mesh.scale.set(0.4, 0.5, 1.3); demo.add(f.mesh); return { o, tip, y, f }; });
  const work = new THREE.Group();
  const marks = [ringMark(K, g), ringMark(K, g)];
  let push = 0, heat = 0;
  return {
    group: g,
    parts: () => ({ rod0: rack[0].o, rod1: rack[1].o, rod2: rack[2].o, slot0: slots[0].rod, slot1: slots[1].rod, bolt0: slots[0].bolt, bolt1: slots[1].bolt, work }),
    anchors: { rack: (r) => V(rack[r].x, -1.8, 0.8), slot: (k) => V(slots[k].x0 + 1.8, slots[k].y, 0.7), notch: (k) => V(slots[k].notch.position.x, slots[k].y + 0.62, 0), burner: (n) => V(slots[1].x0 + 0.6 + (n - 1) * 1.05, -0.95, 0.9), name: (k) => V(-2.9, slots[k].y + 0.45, 0.4), demoName: (r) => V(-2.3, test[r].y + 0.36, 0.5), demoEnd: (r) => V(1.5, test[r].y + 0.3, 0.5), ask: () => V(0, -2.6, 0.9) },
    update({ step, sample, v, cond, dt, time, opened }) {
      const observing = step === 'tahmin' || step === 'deney', result = step === 'kanit';
      const [a, b, n] = [v % 4, Math.floor(v / 4) % 4, Math.floor(v / 16)];
      demo.visible = observing;
      heat = ease(heat, observing ? sample / 10 : 0, dt, 1.7);
      test.forEach((t, r) => { const end = 1.0 + heat * [2, 1, 0][r] * UMM; t.o.scale.x = end + 3.3; t.o.position.x = (end - 3.3) / 2; t.tip.position.x = end; t.f.set(time, sample > 0 ? 0.6 : 0); });
      rack.forEach((r, i) => { r.o.visible = !observing && !result; r.o.position.y = -1.82 + (window.__TM?.K?.S.hand === i ? 0.18 : 0); });
      push = ease(push, result && opened ? 1 : 0, dt, 1.4);
      const PUSH = [2, 1, 0];
      slots.forEach((s, k) => {
        const which = k ? b : a, mm = which < 3 ? PUSH[which] * n : 0, need = cond.need[k];
        for (const o of [s.empty, s.bolt, s.notch, ...s.ticks, ...s.pots]) o.visible = !observing;
        s.rod.visible = !observing && which < 3;
        const len = 3.6 + mm * UMM * push;
        if (which < 3) { s.rod.material = ROD[which]; s.rod.scale.x = len; s.rod.position.x = s.x0 + len / 2; }
        s.bolt.position.x = s.x0 + (which < 3 ? len : 3.6) + 0.29;
        s.notch.position.x = s.x0 + 3.6 + need * UMM + 0.55;
        s.burners.forEach((f, i) => f.set(time + i, !observing && i < n ? 0.6 : 0));
        // Sonuç: sürgünün çentiğe göre yeri; eksikse kırmızı, tamsa yeşil.
        marks[k](result && opened && push > 0.9 ? mm === need : null, s.bolt.position.x, s.y, 0.8, time, 0.9);
      });
    },
  };
}

// ------------------------------------------------------------------ 13: dirsekli boru
function pipeBench(K) {
  const g = new THREE.Group(), ROW = [0.95, -0.95], SX = (i) => -2.25 + i * 1.5, SEG = 1.5;
  K.table(g, 0, -2.4, 8.2);
  for (const x of [-3.35, 3.35]) K.box(g, 0.6, 3.9, 1.0, K.M.stone, x, -0.05, -0.1);
  const pipes = ROW.map((y, r) => {
    const m = K.std({ color: r ? 0x7fb6d8 : 0xd98a4a, metalness: 0.7, roughness: 0.32 });
    const tube = (parent, len, x, dy, flat) => { const o = K.cyl(parent, 0.13, len, m, x, dy, 0, 18); if (flat) o.rotation.z = Math.PI / 2; return o; };
    const slots = [0, 1, 2, 3].map((i) => {
      const at = new THREE.Group(); at.position.set(SX(i), y, 0.15); g.add(at);
      const shapes = [0, 1, 2].map((p) => {
        const s = new THREE.Group(); at.add(s);
        if (!p) tube(s, SEG, 0, 0, true);
        else { const h = p === 1 ? 0.42 : 0.8, w = p === 1 ? 0.5 : 0.8; tube(s, (SEG - w) / 2, -(SEG + w) / 4, 0, true); tube(s, (SEG - w) / 2, (SEG + w) / 4, 0, true); tube(s, h, -w / 2, h / 2, false); tube(s, h, w / 2, h / 2, false); tube(s, w, 0, h, true); for (const [a, b] of [[-w / 2, 0], [w / 2, 0], [-w / 2, h], [w / 2, h]]) K.ball(s, 0.14, m, a, b, 0); }
        return s;
      });
      K.box(at, 0.1, 0.34, 0.34, K.M.dark, -SEG / 2, 0, 0);
      return { at, shapes };
    });
    return { m, y, slots };
  });
  const puffs = ROW.map(() => Array.from({ length: 9 }, () => { const o = K.ball(g, 0.16, K.std({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }), 0, 0, 0.5); o.castShadow = false; o.visible = false; return o; }));
  const marks = ROW.map(() => ringMark(K, g));
  // Deney: tek parça düz boru iki duvar arasında ısıtılınca bükülür; dirsekli boru düz kalır.
  const demo = new THREE.Group(); g.add(demo);
  const straight = Array.from({ length: 24 }, () => { const o = K.box(demo, 0.27, 0.26, 0.26, K.std({ color: 0xd98a4a, metalness: 0.7, roughness: 0.3 }), 0, 0.95, 0.15); return o; });
  const bent = new THREE.Group(); bent.position.set(0, -0.95, 0.15); demo.add(bent);
  const bm = K.std({ color: 0xd98a4a, metalness: 0.7, roughness: 0.3 });
  const arm = [-1, 1].map((d) => { const o = K.cyl(bent, 0.13, 1, bm, 0, 0, 0, 18); o.rotation.z = Math.PI / 2; return { o, d }; });
  const post = [-1, 1].map(() => K.cyl(bent, 0.13, 0.8, bm, 0, 0.4, 0, 18)); const top = K.cyl(bent, 0.13, 1, bm, 0, 0.8, 0, 18); top.rotation.z = Math.PI / 2;
  let heat = 0, run = 0;
  const piece = (v, i) => Math.floor(v / 3 ** i) % 3;
  return {
    group: g,
    parts: () => Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`slot${i}`, pipes[i >> 2].slots[i % 4].at])),
    anchors: { slot: (i) => V(SX(i % 4), ROW[i >> 2] - 0.05, 0.7), name: (r) => V(-3.1, ROW[r] + 1.15, 0.6), demoName: (r) => V(0, ROW[r] + (r ? 1.25 : 0.85), 0.5), mid: (r) => V(0, ROW[r], 0.6), ask: () => V(0, -2.3, 0.9) },
    update({ step, sample, v, cond, dt, time, opened }) {
      const observing = step === 'tahmin' || step === 'deney', result = step === 'kanit';
      demo.visible = observing; pipes.forEach((p) => p.slots.forEach((s) => { s.at.visible = !observing; }));
      heat = ease(heat, observing ? sample / 20 : 0, dt, 1.8); run = ease(run, result && opened ? 1 : 0, dt, 1.4);
      straight.forEach((o, i) => { const u = (i + 0.5) / 24, y = (x) => 0.95 + heat * 0.55 * Math.sin(Math.PI * x); o.position.set(-3.05 + u * 6.1, y(u), 0.15); o.rotation.z = Math.atan2(y(u + 0.02) - y(u - 0.02), 0.244); heatTint(o.material, heat * 0.7); });
      // Dirsek yer verir: iki kol uzar, dirsek daralır.
      const w = 1.3 - heat * 0.45, len = 3.05 - w / 2;
      arm.forEach(({ o, d }) => { o.scale.y = len; o.position.x = d * (w / 2 + len / 2); });
      post.forEach((o, i) => { o.position.x = (i ? 1 : -1) * w / 2; }); top.scale.y = w; heatTint(bm, heat * 0.7);
      pipes.forEach((p, r) => {
        const need = cond.dT[r] / 10;
        let room = 0;
        p.slots.forEach((s, i) => { const q = piece(v, r * 4 + i); room += [0, 1, 3][q]; s.shapes.forEach((sh, k) => { sh.visible = k === q; }); });
        const short = Math.max(0, need - room) * run, extra = Math.max(0, room - need) * run;
        heatTint(p.m, run * Math.min(1, cond.dT[r] / 50));
        p.slots.forEach((s, i) => {
          // Yer yetmezse boru kabarır; fazla dirsek varsa boru sarkıp titrer.
          s.at.position.y = p.y + short * 0.14 * Math.sin((Math.PI * (i + 0.5)) / 4) - extra * 0.05 * Math.sin((Math.PI * (i + 0.5)) / 4);
          s.at.rotation.z = short * 0.07 * (1.5 - i) + (extra ? Math.sin(time * 7 + i) * 0.02 : 0);
        });
        puffs[r].forEach((o, i) => { const k = (time * 0.8 + i / 9) % 1; o.visible = short > 0.2; o.position.set(-0.4 + (i % 3) * 0.4, p.y + 0.5 + k * 1.1, 0.6); o.scale.setScalar(0.5 + k * 1.6); o.material.opacity = 0.55 * (1 - k); });
        marks[r](result && opened && run > 0.9 ? room === need : null, 0, p.y + 0.15, 0.8, time, 1.2);
      });
    },
  };
}

// ------------------------------------------------------------------ 14: termometreni yap
function gaugeBench(K) {
  // Termometre dik durur: hazne altta, sıvı yükselir; çizgiler aşağıdan yukarı sayılır.
  const g = new THREE.Group(), U = 0.25, Y0 = -1.4, X = -1.5, at = (n) => Y0 + n * U;
  K.table(g, 0.1, -2.3, 8.4);
  K.box(g, 2.3, 4.75, 0.2, K.std({ color: 0xf3e6c8, roughness: 0.8, emissive: 0x3a3428 }), X, 0.35, -0.3);
  K.cyl(g, 0.15, 4.3, K.M.glass, X, Y0 + 2.05, 0.05, 24);
  const red = K.std({ color: 0xe0311f, emissive: 0x5a0a04, roughness: 0.35 });
  K.ball(g, 0.34, red, X, Y0 - 0.28, 0.05);
  const column = K.box(g, 0.13, 1, 0.13, red, X, Y0, 0.05);
  for (let n = 0; n <= 16; n++) K.box(g, n === 2 || n === 12 ? 1.5 : n % 2 ? 0.6 : 0.9, n === 2 || n === 12 ? 0.05 : 0.03, 0.03, K.M.ink, X, at(n), -0.16);
  const flag = new THREE.Group(); g.add(flag);
  K.box(flag, 1.5, 0.06, 0.06, K.M.dark, 0.75, 0, 0.22); K.box(flag, 0.42, 0.3, 0.05, K.M.mark, 1.42, 0.16, 0.22);
  // Kap: buzlu su ya da sıcak su; termometrenin haznesi onun içine girer.
  const cup = new THREE.Group(); cup.position.set(X, Y0 - 0.38, 0.12); g.add(cup);
  const water = K.std({ color: 0x6fc8f0, transparent: true, opacity: 0.5, depthWrite: false }), hot = K.std({ color: 0xff8a4a, transparent: true, opacity: 0.55, depthWrite: false });
  const liquid = K.cyl(cup, 0.62, 0.62, water, 0, -0.16, 0); K.cyl(cup, 0.68, 0.78, K.M.glass, 0, -0.1, 0);
  const ice = [[-0.4, 0.06], [0.4, -0.02], [0.24, 0.16]].map(([a, b]) => K.box(cup, 0.22, 0.2, 0.22, K.M.ice, a, b, 0.25));
  const steam = Array.from({ length: 5 }, (_, i) => { const o = K.ball(cup, 0.08 + i * 0.01, K.std({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0, 0.3); o.castShadow = false; return o; });
  const mark = ringMark(K, g);
  let level = 2, fy = at(8);
  return {
    group: g,
    parts: () => ({ column, flag, cup }),
    anchors: { tick: (n) => V(X + (n % 2 ? -0.62 : 0.62), at(n), 0.4), flag: () => V(X + 1.75, fy + 0.5, 0.4), cup: () => V(X + 1.75, Y0 - 0.5, 0.5), zero: () => V(X - 2.1, at(2), 0.4), fifty: () => V(X - 2.1, at(12), 0.4), top: () => V(X + 2.5, at(level), 0.4), ask: () => V(1.4, -1.5, 0.9), name: () => V(1.2, -1.2, 0.9) },
    update({ step, sample, v, cond, dt, time, opened }) {
      const observing = step === 'tahmin' || step === 'deney', result = step === 'kanit';
      const T = observing ? (sample >= 20 ? 50 : 0) : result && opened ? cond.T : 0;
      level = ease(level, 2 + T / 5, dt, 1.4);
      const h = at(level) - Y0 + 0.2; column.scale.y = h; column.position.y = Y0 - 0.2 + h / 2;
      const warm = (observing && sample >= 20) || (result && opened);
      liquid.material = warm ? hot : water;
      ice.forEach((o) => { o.visible = !warm; }); steam.forEach((o, i) => { const k = (time * 0.6 + i / 5) % 1; o.visible = warm; o.position.set(0.45 + Math.sin(i * 2 + time) * 0.15, 0.2 + k * 0.8, 0.35); });
      flag.visible = !observing && v > 0; fy = ease(fy, at(v || 8), dt, 10); flag.position.set(X, fy, 0);
      mark(result && opened && Math.abs(level - (2 + cond.T / 5)) < 0.15 ? v === 2 + cond.T / 5 : null, X, at(v), 0.4, time, 0.6);
    },
  };
}

export const EXTRA = { levha: coverBench, kiris: lengthBench, percin: rivetBench, mandal: latchBench, boru: pipeBench, termo: gaugeBench };
