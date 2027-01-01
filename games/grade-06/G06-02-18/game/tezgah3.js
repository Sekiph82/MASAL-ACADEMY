// Termal Mühendis — 15–20. seviyelerin tezgâhları: yaz derzini sürükleyip çizmek, yanlış onarımı bulup sökmek,
// meşaleyi ya da buz spreyini parçada basılı tutmak, dayanağı gece ve gündüz için sürmek, kanıt iliştirmek,
// her parçanın ucunun gideceği yönü göstermek. Yerel eksen tezgah.js ile aynı: x sağa, y yukarı, kameraya +z.
import * as THREE from './assets/three/three.module.js';
import { flames } from './efekt.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const ease = (from, to, dt, k = 3) => from + (to - from) * Math.min(1, dt * k);
const heatTint = (m, h) => m.emissive.setRGB(0.55 * h, 0.12 * h * h, 0);
const coldTint = (m, h) => m.emissive.setRGB(0, 0.08 * h, 0.35 * h);
const RED = 0xff3b30, GREEN = 0x37e08a;
const dig = (v, base, n) => window.ISLER.digits(v, base, n);

function ringMark(K, g) {
  const m = new THREE.MeshBasicMaterial({ color: RED, transparent: true, depthTest: false });
  const o = K.add(g, new THREE.TorusGeometry(0.3, 0.028, 8, 40), m, 0, 0, 0); o.castShadow = false; o.renderOrder = 6; o.visible = false;
  return (ok, x, y, z, time, s = 1) => { o.visible = ok !== null; if (ok === null) return; m.color.setHex(ok ? GREEN : RED); o.position.set(x, y, z); o.scale.setScalar(s * (1 + Math.sin(time * 6) * 0.08)); };
}
const post = (K, g, x, y0, y1, z = -0.35) => K.box(g, 0.16, y1 - y0, 0.16, K.M.wood, x, (y0 + y1) / 2, z);

// ------------------------------------------------------------------ 15: tramvay derzi — iki ray ucunu yazdaki yerine sürükle
function jointBench(K) {
  const g = new THREE.Group(), U = 0.36, Y = 0.1;
  K.table(g, 0, -2.25, 8.4);
  // Traversler, iki ray; orta yerdeki derz kışın g santimetre.
  for (let i = -7; i <= 7; i++) K.box(g, 0.28, 0.16, 1.3, K.M.wood, i * 0.52, Y - 0.34, 0);
  for (const x of [-3.2, 0, 3.2]) { K.box(g, 0.35, 1.5, 0.9, K.M.stone, x, -1.3, -0.1); }
  const rails = [0, 1].map(() => { const m = K.M.steel.clone(); return { m, body: K.box(g, 1, 0.3, 0.34, m, 0, Y, 0.1), head: K.box(g, 1, 0.1, 0.5, m, 0, Y + 0.18, 0.1), ghost: K.box(g, 0.05, 0.95, 0.5, K.M.mark, 0, Y + 0.1, 0.15) }; });
  // Kış ucu: ince beyaz çizgi, sürüklenen yaz ucu bununla karşılaştırılır.
  const winter = [0, 1].map(() => K.box(g, 0.03, 0.75, 0.05, K.M.ice, 0, Y + 0.05, 0.55));
  const sun = K.ball(g, 0.3, new THREE.MeshBasicMaterial({ color: 0xffd23a }), 0, 2.15, -0.4); sun.castShadow = false;
  post(K, g, -3.9, -2.25, 2.6); post(K, g, 3.9, -2.25, 2.6); K.box(g, 7.9, 0.12, 0.12, K.M.wood, 0, 2.55, -0.35);
  K.cyl(g, 0.012, 0.4, K.M.dark, 0, 2.35, -0.38, 6);
  const marks = [ringMark(K, g), ringMark(K, g)];
  let heat = 0;
  const pos = [0, 0], ends = [0, 0];
  return {
    group: g,
    parts: () => ({ left: rails[0].head, right: rails[1].head }),
    anchors: { end: (i) => V(ends[i], Y + 0.25, 0.7), handle: (i) => V(ends[i] + (i ? 0.5 : -0.5), Y - 0.75, 0.8), name: () => V(0, 1.4, 0.6), rail: (i) => V(i ? 2.4 : -2.4, Y + 0.85, 0.4), gap: () => V((ends[0] + ends[1]) / 2, Y - 1.5, 0.8), ask: () => V(0, -2.5, 0.9), x: (i, n) => V((i ? 1 : -1) * (pos[2] - n) * U, Y, 0.6) },
    update({ step, v, cond, dt, time, opened }) {
      const result = step === 'kanit', half = cond.g / 2;
      pos[2] = half;
      heat = ease(heat, result && opened ? 1 : 0, dt, 1.5);
      const d = dig(v, 16, 2).map((x) => x - 4), grow = cond.len.map((m) => (m / 80) * (cond.dT / 10));
      rails.forEach((r, i) => {
        const dir = i ? 1 : -1, w = dir * half * U;
        // Sığınakta ray ucu çocuğun çizdiği yerdedir; sonuçta güneşte gerçekten uzayacağı yere gider.
        const shown = result ? d[i] * (1 - heat) + grow[i] * heat : d[i];
        pos[i] = ease(pos[i], shown, dt, 10);
        const end = w - dir * pos[i] * U, far = dir * 4.0, len = Math.abs(far - end);
        ends[i] = end;
        r.body.scale.x = r.head.scale.x = len; r.body.position.x = r.head.position.x = (far + end) / 2;
        heatTint(r.m, heat * 0.6);
        winter[i].position.x = w;
        r.ghost.visible = result && opened; r.ghost.position.x = w - dir * d[i] * U;
        marks[i](result && opened && heat > 0.9 ? d[i] === grow[i] : null, w - dir * d[i] * U, Y + 0.15, 0.75, time, 0.9);
      });
      sun.scale.setScalar(0.6 + 0.6 * heat);
    },
  };
}

// ------------------------------------------------------------------ 16: yanlış onarım — altı yerden genleşmeye yer bırakmayanları bul
function repairBench(K) {
  const g = new THREE.Group();
  const AT = [V(-2.9, 0.9, 0.2), V(-1.0, 0.9, 0.2), V(0.9, 1.0, 0.2), V(2.8, 1.0, 0.2), V(-2.0, -1.0, 0.4), V(1.7, -1.0, 0.4)];
  K.table(g, 0, -2.25, 8.4);
  post(K, g, -3.8, -2.25, 2.1); post(K, g, -0.05, -2.25, 2.1); post(K, g, 3.75, -2.25, 2.1);
  const fix = [0, 0, 0, 0, 0, 0];
  const groups = [];
  const stations = AT.map((at, i) => {
    const s = new THREE.Group(); s.position.copy(at); g.add(s); groups.push(s);
    if (i < 2) {
      // Yol derzi: iki kiriş ucu. Taş dolu ya da boş.
      for (const x of [-0.52, 0.52]) K.box(s, 0.72, 0.34, 0.7, K.M.steel, x, 0, 0);
      K.box(s, 1.75, 0.16, 0.8, K.M.stone, 0, -0.26, 0);
      const fill = [[-0.1, 0.16, 0.38], [0.12, 0.3, 0.36], [-0.04, 0.46, 0.3], [0.02, 0.06, 0.4]].map(([x, y, z], n) => { const o = K.ball(s, 0.19, K.M.dark, x, y, z); o.scale.set(1, 0.8 + n * 0.1, 1); return o; });
      return { set(bad) { fill.forEach((o, n) => { o.visible = bad > 0.5; o.position.y = [0.16, 0.3, 0.46, 0.06][n] + (1 - bad) * 1.2; }); } };
    }
    if (i < 4) {
      // Tel: iki direk arasında; gergin (dümdüz) ya da hafif sarkık.
      for (const x of [-0.7, 0.7]) K.box(s, 0.14, 1.5, 0.14, K.M.wood, x, -0.6, 0);
      const m = K.M.brass, N = 14, seg = Array.from({ length: N }, () => K.box(s, 1.4 / N + 0.02, 0.07, 0.07, m, 0, 0, 0.1));
      return { set(bad) { const sag = (1 - bad) * 0.42; seg.forEach((o, n) => { const u = (n + 0.5) / N - 0.5, y = 0.12 - sag * (1 - 4 * u * u); o.position.set(u * 1.4, y, 0.1); o.rotation.z = Math.atan(8 * sag * u / 1.4); }); } };
    }
    // Yakıt bidonu: ağzına kadar dolu ya da hava payı var.
    const glass = K.std({ color: 0xbfe6ff, transparent: true, opacity: 0.22, roughness: 0.1 });
    K.cyl(s, 0.56, 1.5, glass, 0, 0, 0);
    for (const y of [-0.75, 0.75]) K.cyl(s, 0.6, 0.12, K.M.paint, 0, y, 0);
    const fuel = K.cyl(s, 0.5, 1, K.std({ color: 0xffb13a, emissive: 0x5a3000, roughness: 0.3 }), 0, 0, 0);
    K.box(s, 0.5, 0.1, 0.3, K.M.wood, 0, -0.9, 0);
    return { set(bad) { const h = 1.0 + 0.4 * bad; fuel.scale.y = h; fuel.position.y = -0.7 + h / 2; } };
  });
  const marks = AT.map(() => ringMark(K, g));
  return {
    group: g,
    parts: () => Object.fromEntries(groups.map((o, i) => [`spot${i}`, o])),
    anchors: { spot: (i) => V(AT[i].x, AT[i].y + (i < 4 ? -0.05 : 0), 0.9), label: (i) => V(AT[i].x, AT[i].y - (i < 4 ? 0.85 : 1.15), 0.9), name: () => V(0, 2.3, 0.6), ask: () => V(0, -2.5, 0.9) },
    update({ step, v, cond, dt, time, opened }) {
      const result = step === 'kanit', d = dig(v, 2, 6);
      stations.forEach((s, i) => {
        const broken = cond.bad.includes(i);
        fix[i] = ease(fix[i], d[i] ? 1 : 0, dt, 3);
        // Bozuk yer onarılınca boşalır; sağlam yere dokunulursa bozulur (yanlış sökülen şey eksik kalır).
        s.set(broken ? 1 - fix[i] : fix[i] * 0.999);
        marks[i](result && opened && (broken || d[i]) ? broken === !!d[i] : null, AT[i].x, AT[i].y + 0.1, 1.0, time, 1.0);
      });
    },
  };
}

// ------------------------------------------------------------------ 17: sıkışan halka ve tapa — meşaleyi ya da spreyi basılı tut
function torchBench(K) {
  const g = new THREE.Group(), AT = [V(-2.3, 0.2, 0.1), V(1.3, 0.2, 0.1)];
  K.table(g, 0, -2.25, 8.4);
  post(K, g, -4.1, -2.25, 1.9); post(K, g, 3.1, -2.25, 1.9); K.box(g, 7.4, 0.14, 0.14, K.M.wood, -0.5, 1.85, -0.35);
  const units = AT.map((at) => {
    const s = new THREE.Group(); s.position.copy(at); g.add(s);
    const outer = K.M.brass.clone(), inner = K.M.steel.clone();
    // Halka bir milde; tapa bir levhanın deliğinde. İçteki parça: mil ya da tapa. Dıştaki: halka ya da delikli levha.
    const ring = new THREE.Group(), plate = new THREE.Group(); s.add(ring, plate);
    K.tor(ring, 0.62, 0.22, outer, 0, 0, 0.15);
    K.tor(plate, 0.62, 0.16, outer, 0, 0, 0.15); for (const [x, y, w, h] of [[0, 0.98, 2.2, 0.42], [0, -0.98, 2.2, 0.42], [-0.93, 0, 0.34, 1.55], [0.93, 0, 0.34, 1.55]]) K.box(plate, w, h, 0.28, outer, x, y, 0.1);
    const shaft = K.cyl(s, 0.4, 1.5, inner, 0, 0, 0.1); shaft.rotation.x = Math.PI / 2;
    const cap = K.cyl(s, 0.43, 0.14, inner, 0, 0, 0.9); cap.rotation.x = Math.PI / 2;
    K.box(s, 0.2, 1.4, 0.2, K.M.dark, 0, -1.35, -0.5);
    const fire = flames(); fire.mesh.scale.set(0.45, 0.65, 0.5); fire.mesh.rotation.y = Math.PI / 2; s.add(fire.mesh);
    const torch = K.cyl(s, 0.13, 0.9, K.M.paint, 0, 0, 1.0);
    const spray = K.cyl(s, 0.2, 0.6, K.M.ice, 0, 0, 1.0);
    const puff = Array.from({ length: 6 }, () => { const o = K.ball(s, 0.09, K.M.ice, 0, 0, 1.0); o.castShadow = false; return o; });
    return { s, ring, plate, shaft, cap, outer, inner, fire, torch, spray, puff, grow: 0, shrink: 0, free: 0 };
  });
  const marks = [ringMark(K, g), ringMark(K, g)];
  // Masada duran iki araç: meşale ve buz spreyi (düğmeleri üstlerinde).
  const torchProp = new THREE.Group(), sprayProp = new THREE.Group(); g.add(torchProp, sprayProp);
  K.cyl(torchProp, 0.11, 0.62, K.M.paint, -1.25, -1.94, 1.0); K.cyl(torchProp, 0.16, 0.12, K.M.dark, -1.25, -1.58, 1.0);
  const pilot = flames(); pilot.mesh.position.set(-1.25, -1.5, 1.0); pilot.mesh.scale.set(0.28, 0.4, 0.3); pilot.mesh.rotation.y = Math.PI / 2; torchProp.add(pilot.mesh);
  K.cyl(sprayProp, 0.2, 0.56, K.M.ice, 0.25, -1.96, 1.0); K.cyl(sprayProp, 0.09, 0.14, K.M.dark, 0.25, -1.61, 1.0); K.box(sprayProp, 0.22, 0.08, 0.1, K.M.dark, 0.34, -1.52, 1.0);
  return {
    group: g,
    parts: () => ({ left: units[0].shaft, right: units[1].shaft }),
    anchors: { outer: (i) => V(AT[i].x, AT[i].y + 0.92, 0.9), inner: (i) => V(AT[i].x, AT[i].y, 1.1), name: (i) => V(AT[i].x, 2.15, 0.6), state: (i) => V(AT[i].x, -2.05, 0.9), tool: (k) => V(-0.5 + (k ? 0.75 : -0.75), -1.1, 1.0), ask: () => V(0, -2.5, 0.9) },
    update({ step, v, cond, dt, time, opened }) {
      const result = step === 'kanit', d = dig(v, 13, 2);
      [torchProp, sprayProp].forEach((p, n) => (p.visible = !result && cond.items.some((x) => x.only === undefined || x.only === n)));
      pilot.set(time, 0.5);
      units.forEach((u, i) => {
        const c = cond.items[i], o = d[i] ? d[i] - 1 : -1, target = o < 0 ? -1 : Math.floor(o / 6), tool = o < 0 ? -1 : Math.floor(o / 3) % 2, secs = o < 0 ? 0 : (o % 3) + 1;
        u.ring.visible = c.kind === 'ring'; u.plate.visible = c.kind === 'plug';
        const size = (t) => (target === t && secs ? (tool ? -1 : 1) * secs * 0.07 : 0);
        u.grow = ease(u.grow, size(0), dt, 4); u.shrink = ease(u.shrink, size(1), dt, 4);
        const os = 1 + u.grow, is = 1 + u.shrink;
        u.ring.scale.set(os, os, 1); u.plate.scale.set(os, os, 1); u.shaft.scale.set(is, 1, is); u.cap.scale.set(is, 1, is);
        heatTint(u.outer, Math.max(0, u.grow) * 3); if (u.grow < 0) coldTint(u.outer, -u.grow * 4);
        heatTint(u.inner, Math.max(0, u.shrink) * 3); if (u.shrink < 0) coldTint(u.inner, -u.shrink * 4);
        const y = target === 0 ? 1.1 : 0.0, use = !result && target >= 0;
        u.fire.mesh.visible = u.torch.visible = use && tool === 0; u.spray.visible = use && tool === 1;
        u.torch.position.set(-0.75, y - 0.55, 1.05); u.torch.rotation.z = -0.8; u.fire.mesh.position.set(-0.35, y - 0.25, 1.05); u.fire.set(time, 0.5 + secs * 0.25); u.fire.mesh.visible = use && tool === 0;
        u.spray.position.set(-0.85, y - 0.4, 1.05); u.puff.forEach((p, k) => { const f = (time * 1.4 + k / 6) % 1; p.visible = u.spray.visible; p.position.set(-0.75 + f * 0.75, y - 0.25 + f * 0.25 + Math.sin(k * 7) * 0.08, 1.1); p.scale.setScalar(0.5 + f); });
        // Doğruysa parça kurtulur ve dışarı kayar; yanlışsa sıkışık kalır.
        const ok = window.ISLER.JOBS.find((j) => j.id === 'mesale').good(c, d[i]);
        u.free = ease(u.free, result && opened && ok ? 1 : 0, dt, 1.8);
        if (c.kind === 'ring') u.ring.position.set(u.free * 0.35, 0, u.free * 1.3); else u.ring.position.set(0, 0, 0);
        const slide = c.kind === 'plug' ? u.free * 1.4 : 0; u.shaft.position.set(0, 0, 0.1 + slide); u.cap.position.set(0, 0, 0.9 + slide);
        marks[i](result && opened ? ok : null, AT[i].x, AT[i].y, 1.7, time, 1.65);
      });
    },
  };
}

// ------------------------------------------------------------------ 18: gece ve gündüz — tek aralık, iki sınav
function dayBench(K) {
  const g = new THREE.Group(), U = 0.34;
  const ROWS = [{ y: 0.75, len: 80, from: -1.7 }, { y: -0.85, len: 160, from: -3.8 }]; // 160 m'lik kiriş iki kat uzun çizilir
  K.table(g, 0, -2.25, 8.4);
  const sky = K.ball(g, 0.34, new THREE.MeshBasicMaterial({ color: 0xffd23a }), 0, 2.2, -0.3); sky.castShadow = false;
  const rows = ROWS.map((r) => {
    const m = K.M.steel.clone(), beam = K.box(g, 1, 0.42, 0.7, m, 0, r.y, 0), lip = K.box(g, 1, 0.1, 0.8, K.M.paint, 0, r.y + 0.28, 0);
    K.box(g, 0.4, 1.0, 0.9, K.M.dark, r.from - 0.2, r.y, 0);
    const plate = K.box(g, 1, 0.08, 0.72, K.M.brass, 0, r.y + 0.42, 0.02);
    const rock = K.box(g, 1.0, 1.0, 1.0, K.M.stone, 0, r.y - 0.05, 0), pit = K.box(g, 1, 0.08, 0.6, K.M.ink, 0, r.y - 0.24, 0.1);
    return { m, beam, lip, rock, pit, plate, gap: 0, dl: 0 };
  });
  const marks = [ringMark(K, g), ringMark(K, g)];
  let heat = 0;
  const NOON = 0.6, LIMIT = [0, 0];
  const pts = [0, 0];
  return {
    group: g,
    parts: () => ({ rock0: rows[0].rock, rock1: rows[1].rock }),
    anchors: { rock: (i) => V(pts[i] + 0.5, ROWS[i].y - 0.05, 0.9), gap: (i) => V(pts[i] - 0.4, ROWS[i].y + 0.75, 0.8), beam: (i) => V(-0.8, ROWS[i].y, 0.6), step: (i) => V(-3.0, ROWS[i].y, 0.9), plate: (i) => V(pts[i] + 0.35, ROWS[i].y + 0.72, 0.8), name: () => V(-1.5, 2.25, 0.6), ask: () => V(0, -2.5, 0.9), x: (i, n) => V(NOON + n * U + 0.5, ROWS[i].y, 0.6) },
    update({ step, v, cond, dt, time, opened, tried }) {
      const result = step === 'kanit', d = dig(v, 12, 2);
      // Denemede ve sonuçta: önce öğle (uzar), sonra gece (büzülür).
      const noon = result ? opened && (time % 6) < 3 : (tried & 3) === 1, night = result ? opened && (time % 6) >= 3 : (tried & 3) === 2;
      heat = ease(heat, noon ? 1 : night ? -1 : 0, dt, 2.5);
      rows.forEach((r, i) => {
        const a = (cond.up / 10) * (i + 1), b = (cond.down / 10) * (i + 1);
        r.gap = ease(r.gap, d[i], dt, 10);
        const grow = heat > 0 ? a * heat : b * heat, end = NOON + grow * U, rock = NOON + r.gap * U;
        const stop = Math.min(end, rock);
        const from = ROWS[i].from; r.beam.scale.x = stop - from; r.beam.position.x = (stop + from) / 2;
        // Yer yetmezse kiriş ortasından kabarır.
        const jam = Math.max(0, end - rock);
        r.beam.position.y = ROWS[i].y + Math.min(0.5, jam * 0.8); r.beam.rotation.z = jam ? Math.sin(time * 14) * 0.02 : 0;
        r.lip.scale.x = r.beam.scale.x; r.lip.position.set(r.beam.position.x, r.beam.position.y + 0.28, 0); r.lip.rotation.z = r.beam.rotation.z;
        r.rock.position.x = pts[i] = rock; r.rock.position.x += 0.5;
        // Levha kayaya bağlıdır; boyu öğle uzaması ile gece kısalmasının toplamı kadardır.
        r.plate.scale.x = (a + b) * U; r.plate.position.x = rock - ((a + b) * U) / 2;
        r.pit.visible = rock - stop > 0.05; r.pit.scale.x = Math.max(0.01, rock - stop); r.pit.position.x = (rock + stop) / 2;
        if (heat > 0) heatTint(r.m, heat * 0.5); else coldTint(r.m, -heat * 0.5);
        marks[i](result && opened && Math.abs(heat) > 0.9 ? d[i] === a : null, rock, ROWS[i].y, 1.0, time, 1.0);
      });
      sky.material.color.setHex(heat < -0.2 ? 0xcfe0ff : 0xffd23a); sky.scale.setScalar(1 + Math.max(0, heat) * 0.4);
    },
  };
}

// ------------------------------------------------------------------ 19: kanıtını seç — pano
function proofBench(K) {
  const g = new THREE.Group();
  const AT = [V(-2.5, 0.75, 0.15), V(-0.35, 0.75, 0.15), V(1.8, 0.75, 0.15), V(-2.5, -0.85, 0.15), V(-0.35, -0.85, 0.15), V(1.8, -0.85, 0.15)];
  K.table(g, 0, -2.25, 8.4);
  K.box(g, 6.7, 3.5, 0.16, K.M.wood, -0.35, -0.05, -0.15);
  for (const x of [-3.75, 3.05]) post(K, g, x, -2.25, 1.9, -0.2);
  const paper = () => K.std({ color: 0xf3e9cf, roughness: 0.9, emissive: 0x4a4434 });
  const cards = AT.map((p) => { const m = paper(); const o = K.box(g, 1.95, 1.4, 0.06, m, p.x, p.y, 0); return { o, m, pin: K.ball(g, 0.13, K.M.paint, p.x, p.y + 0.62, 0.2) }; });
  const marks = AT.map(() => ringMark(K, g));
  return {
    group: g,
    parts: () => Object.fromEntries(cards.map((c, i) => [`card${i}`, c.o])),
    anchors: { card: (i) => V(AT[i].x, AT[i].y, 0.3), name: () => V(-0.35, 2.15, 0.4), ask: () => V(0, -2.5, 0.9) },
    update({ step, v, cond, dt, time, opened }) {
      const result = step === 'kanit', d = dig(v, 2, 6);
      cards.forEach((c, i) => {
        c.pin.visible = !!d[i];
        const ok = cond.right.includes(i);
        c.m.color.setHex(d[i] ? 0xffe08a : 0xf3e9cf);
        marks[i](result && opened && d[i] ? ok : null, AT[i].x, AT[i].y + 0.62, 0.4, time, 0.65);
      });
    },
  };
}

// ------------------------------------------------------------------ 20: son köprü — her parçanın ucu nereye gider
function lastBench(K) {
  const g = new THREE.Group(), AT = [V(-1.7, 1.05, 0.1), V(1.9, 1.05, 0.1), V(-1.7, -1.0, 0.1), V(1.9, -1.0, 0.1)];
  K.table(g, 0, -2.25, 8.4);
  post(K, g, -3.5, -2.25, 1.9); post(K, g, 0.1, -2.25, 1.9); post(K, g, 3.7, -2.25, 1.9);
  const slots = AT.map((p) => {
    const s = new THREE.Group(); s.position.copy(p); g.add(s);
    K.box(s, 3.0, 0.12, 0.6, K.M.wood, 0, -0.62, 0);
    const beam = new THREE.Group(), pipe = new THREE.Group(), drum = new THREE.Group(), balloon = new THREE.Group(); s.add(beam, pipe, drum, balloon);
    const bm = K.M.steel.clone(); K.box(beam, 2.0, 0.34, 0.5, bm, 0, 0, 0); for (const y of [-0.2, 0.2]) K.box(beam, 2.0, 0.08, 0.6, bm, 0, y, 0);
    const pm = K.M.brass.clone(); const tube = K.cyl(pipe, 0.22, 2.0, pm, 0, 0, 0); tube.rotation.z = Math.PI / 2; for (const x of [-0.9, 0, 0.9]) { const c = K.cyl(pipe, 0.28, 0.14, K.M.dark, x, 0, 0); c.rotation.z = Math.PI / 2; }
    const glass = K.std({ color: 0xbfe6ff, transparent: true, opacity: 0.22, roughness: 0.1 }); K.box(drum, 1.5, 1.1, 0.7, glass, 0, 0, 0);
    const fuel = K.box(drum, 1.4, 0.6, 0.6, K.std({ color: 0xffb13a, emissive: 0x5a3000, roughness: 0.3 }), 0, -0.22, 0);
    const lm = K.std({ color: 0x17a0b4, roughness: 0.3, emissive: 0x06343c }); const air = K.ball(balloon, 0.55, lm, 0, 0, 0); K.cyl(balloon, 0.08, 0.2, lm, 0, -0.6, 0);
    const heatM = new THREE.MeshBasicMaterial({ color: 0xff7a30, transparent: true, opacity: 0.9 });
    const badge = K.ball(s, 0.16, heatM, -1.35, 0.45, 0.4); badge.castShadow = false;
    return { s, beam, pipe, drum, balloon, fuel, air, heatM, k: 0 };
  });
  const marks = AT.map(() => ringMark(K, g));
  return {
    group: g,
    parts: () => Object.fromEntries(slots.map((c, i) => [`part${i}`, c.s])),
    anchors: { part: (i) => V(AT[i].x, AT[i].y, 0.6), label: (i) => V(AT[i].x, AT[i].y + 0.62, 0.6), pick: (i, d) => V(AT[i].x + (d - 2) * 1.05, AT[i].y - 0.86, 0.9), name: () => V(-0.5, 2.25, 0.6), ask: () => V(0, -2.5, 0.9) },
    update({ step, v, cond, dt, time, opened }) {
      const result = step === 'kanit', d = dig(v, 4, 4);
      slots.forEach((c, i) => {
        const x = cond.parts[i];
        for (const kind of ['beam', 'pipe', 'drum', 'balloon']) c[kind].visible = x.kind === kind;
        c.heatM.color.setHex(x.t > 0 ? 0xff7a30 : x.t < 0 ? 0x7fd8ff : 0xb9b2c4);
        // Sonuçta parça gerçekten değişir (büyütülerek).
        c.k = ease(c.k, result && opened ? x.t : 0, dt, 1.6);
        c.beam.scale.x = c.pipe.scale.x = 1 + c.k * 0.3;
        const h = 0.6 * (1 + c.k * 0.45); c.fuel.scale.y = h / 0.6; c.fuel.position.y = -0.52 + h / 2;
        c.air.scale.setScalar(1 + c.k * 0.35);
        const right = x.t > 0 ? 1 : x.t < 0 ? 2 : 3;
        // Halka yalnız değişen yerde durur: çubuk ve borunun serbest ucu, yakıtın yüzü, balonun çevresi.
        const end = x.kind === 'beam' || x.kind === 'pipe';
        marks[i](result && opened ? d[i] === right : null, AT[i].x + (end ? 1 + c.k * 0.3 : 0), AT[i].y + (x.kind === 'drum' ? -0.52 + c.fuel.scale.y * 0.6 : 0), x.kind === 'balloon' ? 0.15 : 0.75, time, x.kind === 'balloon' ? 2.2 * (1 + c.k * 0.35) : x.kind === 'drum' ? 0.65 : 0.9);
      });
    },
  };
}

export const EXTRA3 = { derz: jointBench, onar: repairBench, mesale: torchBench, tek: dayBench, kanit: proofBench, son: lastBench };
