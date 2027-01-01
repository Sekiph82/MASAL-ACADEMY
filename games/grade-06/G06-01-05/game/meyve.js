// Elma ve erik; sırttaki sallanan kule gerçek cisimlerden oluşur (yay + çarpışma), devrilince yere saçılır.
import * as THREE from './assets/three/three.module.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';

export const RAD = { a: 0.115, p: 0.1 };
const paint = (geo, fn) => {
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { fn(c, p.getX(i), p.getY(i), p.getZ(i)); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
};
const solid = (geo, hex) => paint(geo, (c) => c.set(hex));
function stem(h, lean) {
  const s = solid(new THREE.CylinderGeometry(0.008, 0.011, 0.07, 5), '#6a4422'); s.rotateZ(lean); s.translate(0.008, h, 0);
  const leaf = solid(new THREE.SphereGeometry(0.035, 6, 4), '#4f9a37'); leaf.scale(1, 0.18, 0.55); leaf.rotateZ(0.5); leaf.translate(0.05, h + 0.012, 0);
  return [s, leaf];
}
export function appleGeometry() {
  const r = RAD.a, g = new THREE.SphereGeometry(r, 13, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ny = y / r;
    const dimple = Math.exp(-Math.pow((1 - Math.abs(ny)) / 0.16, 2)) * (ny > 0 ? 0.2 : 0.12);
    const wide = 1 + 0.08 * ny;
    p.setXYZ(i, x * wide, y * (0.93 - dimple), z * wide);
  }
  g.computeVertexNormals();
  const red = new THREE.Color('#d11f1c'), dark = new THREE.Color('#8e0f1e'), yellow = new THREE.Color('#f7b733');
  paint(g, (c, x, y, z) => {
    const a = Math.atan2(z, x);
    c.copy(red).lerp(dark, Math.max(0, -y / r) * 0.7 + 0.18 * Math.max(0, Math.sin(a * 17 + y * 40)));
    c.lerp(yellow, Math.max(0, Math.sin(a + 0.7)) ** 3 * Math.max(0, 0.4 + y / r) * 0.75);
  });
  return mergeGeometries([g.toNonIndexed(), ...stem(r * 0.86, -0.25).map((s) => s.toNonIndexed())]);
}
export function plumGeometry() {
  const r = RAD.p, g = new THREE.SphereGeometry(r, 13, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const crease = 1 - 0.09 * Math.exp(-Math.pow(x / (r * 0.16), 2)) * (z > 0 ? 1 : 0);
    p.setXYZ(i, x * 0.92 * crease, y * 1.12, z * 0.92 * crease);
  }
  g.computeVertexNormals();
  const deep = new THREE.Color('#4a1a78'), blue = new THREE.Color('#5b62c8'), pink = new THREE.Color('#a0306e');
  paint(g, (c, x, y, z) => {
    c.copy(deep).lerp(blue, Math.max(0, (y / r) * 0.5 + 0.35 + 0.3 * Math.sin(x * 70) * Math.sin(z * 60)) * 0.8);
    c.lerp(pink, Math.max(0, -y / r) * 0.5);
  });
  return mergeGeometries([g.toNonIndexed(), ...stem(r * 1.08, 0.3).map((s) => s.toNonIndexed())]);
}

/** Bütün görünen meyveler iki örneklenmiş çizimde. */
export function fruitPool(scene, max = 240) {
  const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.18, envMapIntensity: 1.3 });
  mat.emissive = new THREE.Color('#ffffff'); mat.emissiveIntensity = 0.0;
  // Güneşe karşı meyve kararmasın: kendi renginden hafif ışık.
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.16;');
  };
  const geos = { a: appleGeometry(), p: plumGeometry() }, meshes = {};
  for (const k of ['a', 'p']) {
    const m = new THREE.InstancedMesh(geos[k], mat, max); m.count = 0; m.castShadow = true; m.frustumCulled = false; m.layers.set(1); scene.add(m); meshes[k] = m;
  }
  const m4 = new THREE.Matrix4(), s = new THREE.Vector3(), q0 = new THREE.Quaternion();
  return {
    meshes,
    begin() { meshes.a.count = 0; meshes.p.count = 0; },
    add(kind, pos, quat = q0, scale = 1) {
      const m = meshes[kind]; if (m.count >= max) return;
      m.setMatrixAt(m.count++, m4.compose(pos, quat, s.setScalar(scale)));
    },
    end() { meshes.a.instanceMatrix.needsUpdate = true; meshes.p.instanceMatrix.needsUpdate = true; },
    triangles: { a: geos.a.attributes.position.count / 3, p: geos.p.attributes.position.count / 3 },
  };
}

// Sepette dizilis: her katta 5 yer, katlar döndürülmüş.
function slot(i) {
  const layer = Math.floor(i / 5), k = i % 5, turn = layer * 0.65;
  const r = k === 0 ? 0 : 0.19 - Math.min(0.045, layer * 0.005);
  const a = turn + ((k - 1) * Math.PI) / 2;
  return new THREE.Vector3(Math.cos(a) * r, 0.03 + layer * 0.168 + (k === 0 ? 0.07 : 0), Math.sin(a) * r * 0.9);
}

export function tower() {
  const bodies = [];
  let lean = 0, leanV = 0, pitch = 0, pitchV = 0, free = false;
  const last = new THREE.Vector3(), vel = new THREE.Vector3(), prevVel = new THREE.Vector3(), tmp = new THREE.Vector3();
  let started = false;
  const api = {
    bodies,
    get free() { return free; },
    clear() { bodies.length = 0; lean = leanV = pitch = pitchV = 0; free = false; started = false; },
    /** kule, kural dizisiyle aynı sayıda ve sırada tutulur; yeni meyve geldiği yerden uçarak konur. */
    sync(pile, anchor, from) {
      if (free) return;
      while (bodies.length > pile.length) bodies.pop();
      while (bodies.length < pile.length) {
        const i = bodies.length;
        const p = from ? from.clone() : anchor.clone().add(slot(i));
        bodies.push({ kind: pile[i], p: p.sub(anchor), v: new THREE.Vector3(0, from ? 2.5 : 0, 0), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(i * 7) * 0.5, i * 1.7, Math.cos(i * 5) * 0.5)), w: new THREE.Vector3(), age: 0 });
      }
    },
    /** anchor: sepetin dünya yeri; slide: karın üstünde kayarken kule geriye yatar. */
    step(dt, anchor, { slide = false } = {}) {
      if (free) return;
      if (!started) { last.copy(anchor); prevVel.set(0, 0, 0); started = true; }
      vel.copy(anchor).sub(last).divideScalar(dt); last.copy(anchor);
      const ax = THREE.MathUtils.clamp((vel.x - prevVel.x) / dt, -60, 60), ay = THREE.MathUtils.clamp((vel.y - prevVel.y) / dt, -60, 60);
      prevVel.copy(vel);
      const h = Math.max(0.6, slot(Math.max(0, bodies.length - 1)).y);
      // Yüksek kule daha yavaş ve daha geniş sallanır.
      const k = 46 / (0.6 + h);
      leanV += (-k * lean - 2.6 * leanV - ax * 0.07) * dt; lean += leanV * dt; lean = THREE.MathUtils.clamp(lean, -0.55, 0.55);
      const wantPitch = slide ? 1.15 : 0.05;
      pitchV += ((wantPitch - pitch) * 90 - 11 * pitchV + ay * 0.02) * dt; pitch += pitchV * dt;
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i], s = slot(i), f = (s.y / Math.max(1.2, h)) ** 0.6;
        const a = lean * f, c = pitch * Math.min(1, 0.4 + f);
        const y = s.y;
        tmp.set(s.x + Math.sin(a) * y, Math.cos(a) * Math.cos(c) * y + 0.02, s.z + Math.sin(c) * y);
        const stiff = 260 - Math.min(150, s.y * 90);
        b.v.x += ((tmp.x - b.p.x) * stiff - b.v.x * 17) * dt;
        b.v.y += ((tmp.y - b.p.y) * stiff * 1.4 - b.v.y * 22 - ay * 0.25) * dt;
        b.v.z += ((tmp.z - b.p.z) * stiff - b.v.z * 17) * dt;
        b.p.addScaledVector(b.v, dt);
        b.age += dt;
      }
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        for (let j = Math.max(0, i - 11); j < i; j++) {
          const o = bodies[j], min = (RAD[b.kind] + RAD[o.kind]) * 0.86;
          tmp.copy(b.p).sub(o.p);
          const d = tmp.length();
          if (d > 1e-4 && d < min) { tmp.multiplyScalar(((min - d) / d) * 0.5); b.p.add(tmp); o.p.sub(tmp); }
        }
      }
    },
    /** Kule devrilir: her meyve kendi hızıyla serbest cisim olur (dünya koordinatı). */
    collapse(anchor, forward) {
      if (free) return;
      free = true;
      bodies.forEach((b, i) => {
        const up = b.p.y;
        b.p.add(anchor);
        b.v.set(Math.sin(i * 12.9) * 1.6, 0.8 + up * 0.9, Math.cos(i * 7.7) * 1.2).addScaledVector(forward, 1.5 + up * 1.7);
        b.w.set(Math.sin(i * 3.1), Math.cos(i * 5.3), Math.sin(i * 1.7)).multiplyScalar(6);
      });
    },
    fall(dt, floorAt) {
      const dq = new THREE.Quaternion();
      for (const b of bodies) {
        b.v.y -= 12 * dt; b.p.addScaledVector(b.v, dt);
        const r = RAD[b.kind], floor = floorAt(b.p) + r;
        if (b.p.y < floor) {
          b.p.y = floor;
          if (b.v.y < -0.8) b.v.y = -b.v.y * 0.42; else b.v.y = 0;
          b.v.x *= 0.975; b.v.z *= 0.975;
          b.w.set(b.v.z / r, 0, -b.v.x / r);
        }
        const w = b.w.length();
        if (w > 0.01) b.q.premultiply(dq.setFromAxisAngle(tmp.copy(b.w).divideScalar(w), w * dt));
      }
      for (let i = 0; i < bodies.length; i++) for (let j = 0; j < i; j++) {
        const a = bodies[i], b = bodies[j], min = RAD[a.kind] + RAD[b.kind];
        tmp.copy(a.p).sub(b.p);
        const d2 = tmp.lengthSq();
        if (d2 > min * min || d2 < 1e-8) continue;
        const d = Math.sqrt(d2); tmp.divideScalar(d);
        a.p.addScaledVector(tmp, (min - d) * 0.5); b.p.addScaledVector(tmp, -(min - d) * 0.5);
        const rel = (a.v.x - b.v.x) * tmp.x + (a.v.y - b.v.y) * tmp.y + (a.v.z - b.v.z) * tmp.z;
        if (rel < 0) { a.v.addScaledVector(tmp, -rel * 0.65); b.v.addScaledVector(tmp, rel * 0.65); }
      }
    },
    draw(pool, anchor) {
      const out = new THREE.Vector3();
      for (const b of bodies) pool.add(b.kind, free ? b.p : out.copy(anchor).add(b.p), b.q);
    },
    top() { return bodies.length ? slot(bodies.length - 1).y : 0; },
  };
  return api;
}
