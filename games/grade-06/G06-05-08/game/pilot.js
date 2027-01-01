// Pilot (kanat tulum), kırmızı paket ve paraşüt. Hepsi bu oyun için kodla kuruldu.
import * as THREE from './assets/three/three.module.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });

export function createPilot(envMap) {
  const suit = std('#214b8c', { roughness: 0.5, emissive: '#0a1a36' }), panel = std('#e9e4d8', { roughness: 0.6 }), dark = std('#1d2230', { roughness: 0.65 }), strap = std('#2b2f36'),
    glove = std('#23262c', { roughness: 0.45 }), boot = std('#4a3a2c', { roughness: 0.8 }), buckle = std('#c9ced6', { metalness: 0.9, roughness: 0.25 }),
    shell = new THREE.MeshPhysicalMaterial({ color: '#e8edf2', roughness: 0.25, clearcoat: 1 }),
    visor = new THREE.MeshPhysicalMaterial({ color: '#8fc3ff', metalness: 1, roughness: 0.06, envMap, envMapIntensity: 1.5 });
  const mesh = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const limb = (r0, r1, len, m, parent) => { // üstten aşağı uzanan, ucu yuvarlak kemik
    const pts = [new THREE.Vector2(0.001, r0 * 0.7), new THREE.Vector2(r0 * 0.8, r0 * 0.45), new THREE.Vector2(r0, -r0 * 0.2), new THREE.Vector2((r0 + r1) * 0.52, -len * 0.5), new THREE.Vector2(r1, -len + r1 * 0.3), new THREE.Vector2(r1 * 0.7, -len - r1 * 0.45), new THREE.Vector2(0.001, -len - r1 * 0.6)].reverse();
    return mesh(new THREE.LatheGeometry(pts, 16), m, parent);
  };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  // Gövde: kalçadan omza tek parça, önden arkaya yassı.
  const torsoPts = [[0.001, -0.14], [0.13, -0.11], [0.175, 0], [0.15, 0.13], [0.165, 0.27], [0.215, 0.43], [0.205, 0.52], [0.12, 0.6], [0.06, 0.63], [0.001, 0.64]].map(([x, y]) => new THREE.Vector2(x, y));
  const torso = mesh(new THREE.LatheGeometry(torsoPts, 24), suit, body); torso.scale.z = 0.66;
  // Sırtta boş koşum: askılar ve açık tokalar — eksik paket ilk bakışta görünsün.
  const harness = new THREE.Group(); body.add(harness);
  for (const s of [-1, 1]) {
    const band = mesh(new THREE.BoxGeometry(0.055, 0.46, 0.03), strap, harness, s * 0.085, 0.31, -0.138); band.rotation.z = s * 0.08;
    mesh(new THREE.BoxGeometry(0.075, 0.05, 0.035), buckle, harness, s * 0.105, 0.085, -0.135);
    const loose = mesh(new THREE.BoxGeometry(0.045, 0.16, 0.018), strap, harness, s * 0.14, 0.0, -0.15); loose.rotation.z = s * 0.5;
    mesh(new THREE.BoxGeometry(0.05, 0.6, 0.02), panel, body, s * 0.168, 0.24, -0.045).rotation.z = s * 0.1;
  }
  mesh(new THREE.BoxGeometry(0.22, 0.045, 0.032), strap, harness, 0, 0.4, -0.142);
  mesh(new THREE.BoxGeometry(0.29, 0.06, 0.036), strap, harness, 0, 0.09, -0.12);
  // Baş ve kask
  const head = new THREE.Group(); head.position.y = 0.72; body.add(head);
  mesh(new THREE.CylinderGeometry(0.062, 0.07, 0.09, 12), dark, head, 0, -0.08, 0);
  const skull = mesh(new THREE.SphereGeometry(0.13, 28, 22), shell, head, 0, 0.03, 0); skull.scale.set(1, 1.02, 1.08);
  const vis = mesh(new THREE.SphereGeometry(0.133, 28, 18, Math.PI * 0.08, Math.PI * 0.84, Math.PI * 0.3, Math.PI * 0.36), visor, head, 0, 0.03, 0.006); vis.scale.set(1.01, 1.03, 1.1);
  const stripe = mesh(new THREE.TorusGeometry(0.133, 0.012, 8, 40, Math.PI), std('#e23a24'), head, 0, 0.03, 0); stripe.rotation.y = Math.PI / 2; stripe.scale.x = 1.08;
  // Kollar ve eller (beş parmak)
  const arms = [-1, 1].map((s) => {
    const shoulder = new THREE.Group(); shoulder.position.set(s * 0.21, 0.47, 0); body.add(shoulder);
    limb(0.082, 0.056, 0.3, suit, shoulder);
    const elbow = new THREE.Group(); elbow.position.y = -0.3; shoulder.add(elbow);
    limb(0.058, 0.042, 0.28, panel, elbow);
    const hand = new THREE.Group(); hand.position.y = -0.31; elbow.add(hand);
    const palm = mesh(new THREE.SphereGeometry(0.05, 14, 10), glove, hand, 0, -0.03, 0); palm.scale.set(1, 1.15, 0.6);
    const fingers = [];
    for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set((i - 1.5) * 0.023, -0.07, 0); hand.add(f); mesh(new THREE.CapsuleGeometry(0.0115, 0.045, 3, 8), glove, f, 0, -0.026, 0); fingers.push(f); }
    const thumb = new THREE.Group(); thumb.position.set(-s * 0.045, -0.025, 0.01); thumb.rotation.z = -s * 0.8; hand.add(thumb); mesh(new THREE.CapsuleGeometry(0.014, 0.035, 3, 8), glove, thumb, 0, -0.024, 0); fingers.push(thumb);
    return { s, shoulder, elbow, hand, fingers };
  });
  const legs = [-1, 1].map((s) => {
    const hip = new THREE.Group(); hip.position.set(s * 0.095, -0.06, 0); body.add(hip);
    limb(0.105, 0.07, 0.42, suit, hip);
    const knee = new THREE.Group(); knee.position.y = -0.42; hip.add(knee);
    limb(0.074, 0.055, 0.38, dark, knee);
    const foot = new THREE.Group(); foot.position.y = -0.42; knee.add(foot);
    const b = mesh(new THREE.CapsuleGeometry(0.062, 0.12, 4, 12), boot, foot, 0, -0.01, 0.055); b.rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.135, 0.028, 0.25), dark, foot, 0, -0.07, 0.055);
    return { s, hip, knee, foot };
  });

  // Kanat kumaşları: her karede eklemlerden yeniden gerilir, arka kenar titrer.
  const N = 8, M = 7;
  const cloth = (color) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * (M + 1) * 3), 3));
    const idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    g.setIndex(idx);
    const col = new Float32Array((N + 1) * (M + 1) * 3), c1 = new THREE.Color(color), c2 = new THREE.Color('#e9e4d8'), c3 = new THREE.Color('#d8452c');
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) (j >= M - 1 ? c3 : i >= N - 2 ? c2 : c1).toArray(col, (i * (M + 1) + j) * 3);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.6 })); o.frustumCulled = false; o.castShadow = true; body.add(o);
    return o;
  };
  const wings = [cloth('#1d4074'), cloth('#1d4074'), cloth('#17335f')];
  const a = V(), b = V(), c = V(), d = V(), p = V(), q = V(), inv = new THREE.Matrix4();
  const local = (obj, v, out) => out.copy(v).applyMatrix4(obj.matrixWorld).applyMatrix4(inv);
  const ZERO = V(0, 0, 0);
  function stretch(w, front, back, time, amp) {
    const pos = w.geometry.attributes.position;
    for (let i = 0; i <= N; i++) {
      const s = i / N; front(s, p); back(s, q);
      for (let j = 0; j <= M; j++) {
        const t = j / M, k = (i * (M + 1) + j) * 3;
        const flap = Math.sin(time * 38 + s * 11 + t * 6) * amp * t * t * Math.sin(Math.PI * Math.min(1, s * 0.9 + 0.05));
        pos.array[k] = p.x + (q.x - p.x) * t; pos.array[k + 1] = p.y + (q.y - p.y) * t; pos.array[k + 2] = p.z + (q.z - p.z) * t + flap;
      }
    }
    pos.needsUpdate = true; w.geometry.computeVertexNormals();
  }
  function dress(time, amp, open) {
    root.updateMatrixWorld(true); inv.copy(body.matrixWorld).invert();
    arms.forEach((arm, n) => {
      const leg = legs[n], s = arm.s;
      wings[n].visible = open;
      if (!open) return;
      a.set(s * 0.17, 0.42, 0); local(arm.elbow, ZERO, b); local(arm.hand, ZERO, c); local(leg.knee, ZERO, d);
      const knee = d.clone(), A = a.clone(), E = b.clone(), W = c.clone();
      stretch(wings[n], (u, out) => (u < 0.55 ? out.copy(A).lerp(E, u / 0.55) : out.copy(E).lerp(W, (u - 0.55) / 0.45)),
        (u, out) => { out.set(s * 0.14, -0.05, 0).lerp(knee, Math.sin(u * Math.PI) * 0.35).lerp(W, u * u); }, time + n, amp);
    });
    wings[2].visible = open;
    const k0 = local(legs[0].foot, ZERO, V()), k1 = local(legs[1].foot, ZERO, V());
    stretch(wings[2], (u, out) => out.set(-0.1 + 0.2 * u, -0.1, 0), (u, out) => { out.copy(k0).lerp(k1, u); out.y += Math.sin(u * Math.PI) * 0.14; }, time, amp * 0.7);
  }

  // Yumuşak duruş: hedef açılar her karede yaylanarak yaklaşır.
  const cur = { arm: [0.2, 0.2], armX: [0, 0], elbow: [0.15, 0.15], leg: 0.06, knee: 0.04, head: 0, pitch: 0, roll: 0, curl: [0.3, 0.3] };
  const POSES = {
    dur: { arm: [0.28, 0.28], armX: [0, 0], elbow: [0.18, 0.18], leg: 0.09, knee: 0.05, head: 0, pitch: 0.06 },
    kapi: { arm: [1.35, 1.9], armX: [-0.35, -0.9], elbow: [0.35, 0.12], leg: 0.22, knee: 0.55, head: -0.2, pitch: 0.46 },
    ucus: { arm: [1.28, 1.28], armX: [0.16, 0.16], elbow: [0.25, 0.25], leg: 0.27, knee: 0.14, head: -0.75, pitch: 1.42 },
    dal: { arm: [0.5, 0.5], armX: [0.3, 0.3], elbow: [0.06, 0.06], leg: 0.09, knee: 0.02, head: -0.9, pitch: 1.82 },
    kaldir: { arm: [1.75, 1.75], armX: [-0.1, -0.1], elbow: [0.45, 0.45], leg: 0.38, knee: 0.35, head: -0.5, pitch: 1.05 },
    uzan: { arm: [1.28, 2.75], armX: [0.16, -0.25], elbow: [0.25, 0.02], leg: 0.24, knee: 0.18, head: -0.85, pitch: 1.5 },
    parasut: { arm: [2.65, 2.65], armX: [-0.2, -0.2], elbow: [0.5, 0.5], leg: 0.08, knee: 0.3, head: 0.15, pitch: 0.12 },
    kos: { arm: [0.5, 0.5], armX: [0, 0], elbow: [0.7, 0.7], leg: 0.06, knee: 0.1, head: 0, pitch: 0.18 },
    sevinc: { arm: [2.7, 2.7], armX: [0, 0], elbow: [0.2, 0.2], leg: 0.14, knee: 0.05, head: 0.1, pitch: 0 },
  };
  function pose(name, dt, time, { bank = 0, snap = false, amp = 0, run = 0, curl = 0.25 } = {}) {
    const P = POSES[name], k = snap ? 1 : 1 - Math.exp(-7 * dt), mix = (x, y) => x + (y - x) * k;
    for (let i = 0; i < 2; i++) { cur.arm[i] = mix(cur.arm[i], P.arm[i]); cur.armX[i] = mix(cur.armX[i], P.armX[i]); cur.elbow[i] = mix(cur.elbow[i], P.elbow[i]); cur.curl[i] = mix(cur.curl[i], curl); }
    for (const key of ['leg', 'knee', 'head', 'pitch']) cur[key] = mix(cur[key], P[key]);
    cur.roll = mix(cur.roll, bank);
    body.rotation.x = cur.pitch;
    root.rotation.z = -cur.roll * 0.6;
    const breathe = Math.sin(time * 2.2) * 0.008;
    arms.forEach((arm, i) => {
      const s = arm.s, j = s < 0 ? 1 : 0; // j=1: ekranda sağ el (kuzeye bakan pilotun -x yanı)
      const swing = run ? Math.sin(time * 11 + i * Math.PI) * 0.7 * run : 0;
      arm.shoulder.rotation.set(cur.armX[j] + swing + breathe, 0, s * cur.arm[j]);
      arm.elbow.rotation.z = s * -cur.elbow[j] * 0.4; arm.elbow.rotation.x = -cur.elbow[j] * 0.8;
      for (const f of arm.fingers) f.rotation.x = -cur.curl[j] * 1.4;
    });
    legs.forEach((leg, i) => {
      const swing = run ? Math.sin(time * 11 + i * Math.PI) * 0.85 * run : 0;
      leg.hip.rotation.set(swing + (amp ? Math.sin(time * 5 + i) * 0.02 : 0), 0, leg.s * cur.leg);
      leg.knee.rotation.x = cur.knee + (run ? Math.max(0, -Math.cos(time * 11 + i * Math.PI)) * 0.9 * run : 0);
      leg.foot.rotation.x = cur.pitch > 0.8 ? 0.7 : 0;
    });
    head.rotation.x = cur.head; head.rotation.z = cur.roll * 0.35; head.rotation.y = -cur.roll * 0.4;
    dress(time, amp, name !== 'dur' && name !== 'kos' && name !== 'parasut' && name !== 'sevinc');
  }
  return { root, body, head, harness, arms, legs, pose };
}

/** Kırmızı paket: sahnedeki tek saf kırmızı şey; ışığı yanıp söner, uzun kurdelesi vardır. */
export function createPack(glowTex) {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: '#ff1a10', emissive: '#8a0500', emissiveIntensity: 0.65, roughness: 0.45 });
  const white = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#777777', roughness: 0.5 });
  const rounded = (w, h, d, r) => {
    const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
    s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, r, 1.5 * Math.PI, 2 * Math.PI);
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: r * 0.5, bevelThickness: r * 0.5, bevelSegments: 3, curveSegments: 10 }); geo.translate(0, 0, -d / 2); return geo;
  };
  const box = new THREE.Group(); g.add(box);
  const main = new THREE.Mesh(rounded(0.38, 0.48, 0.14, 0.08), red); main.castShadow = true; box.add(main);
  const flap = new THREE.Mesh(rounded(0.3, 0.2, 0.05, 0.05), red); flap.position.set(0, -0.09, -0.12); box.add(flap);
  for (const s of [-1, 1]) { const chev = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.02), white); chev.position.set(s * 0.055, 0.1, -0.135); chev.rotation.z = -s * 0.65; box.add(chev); }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 20, Math.PI), new THREE.MeshStandardMaterial({ color: '#222', roughness: 0.5 })); handle.position.y = 0.3; box.add(handle);
  const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffef9a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  lamp.position.set(0.15, 0.24, -0.16); box.add(lamp);
  // Kurdele: paketin geçtiği yerleri izleyen şerit.
  const n = 34, rpos = new Float32Array(n * 2 * 3), ridx = [];
  for (let i = 0; i < n - 1; i++) ridx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rpos, 3)); rg.setIndex(ridx);
  const ribbon = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: '#ff2a14', side: THREE.DoubleSide, transparent: true, opacity: 0.92 })); ribbon.frustumCulled = false;
  const from = new THREE.Vector3();
  function trail(time, dir, len, width) {
    from.copy(g.position);
    const side = new THREE.Vector3(-dir.z, 0, dir.x).normalize(); if (!side.lengthSq()) side.set(1, 0, 0);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), wave = Math.sin(time * 9 - u * 12) * u * len * 0.07;
      const x = from.x + dir.x * u * len + side.x * wave, y = from.y + dir.y * u * len + Math.cos(time * 7 - u * 9) * u * len * 0.05, z = from.z + dir.z * u * len + side.z * wave;
      const w = width * (1 - u * 0.75);
      rpos.set([x - side.x * w, y, z - side.z * w, x + side.x * w, y, z + side.z * w], i * 6);
    }
    rg.attributes.position.needsUpdate = true;
  }
  return { group: g, box, lamp, ribbon, trail, light(time, far) { const on = Math.sin(time * (far > 40 ? 8 : 16)) > 0.2; lamp.material.opacity = on ? 1 : 0.15; lamp.scale.setScalar(0.35 + Math.min(1.8, far * 0.018)); } };
}

/** Kırmızı-beyaz paraşüt: hücre hücre yarım saniyeden kısa sürede açılır. */
export function createCanopy() {
  const g = new THREE.Group(), cells = [];
  const red = new THREE.MeshStandardMaterial({ color: '#e52a18', emissive: '#6a1006', side: THREE.DoubleSide, roughness: 0.6 });
  const white = new THREE.MeshStandardMaterial({ color: '#f8f4ec', emissive: '#55504a', side: THREE.DoubleSide, roughness: 0.6 });
  const R = 3.6, span = 1.5, count = 11;
  const pts = [];
  for (let i = 0; i < count; i++) {
    const a0 = -span / 2 + (span * i) / count, a1 = a0 + span / count;
    const geo = new THREE.PlaneGeometry(1, 1, 5, 8), pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const u = pos.getX(k) + 0.5, v = pos.getY(k) + 0.5, a = a0 + (a1 - a0) * u;
      const puff = Math.sin(u * Math.PI) * 0.1 + Math.sin(v * Math.PI) * 0.34 * (1 - 0.25 * Math.abs(a));
      const r = R + puff;
      pos.setXYZ(k, Math.sin(a) * r, Math.cos(a) * r - R + 4.3, (v - 0.5) * 1.5 * (1 - 0.35 * Math.abs(a)));
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, i % 2 ? white : red); m.castShadow = true; g.add(m); cells.push(m);
  }
  for (let i = 0; i <= count; i += 1) {
    const a = -span / 2 + (span * i) / count, x = Math.sin(a) * R, y = Math.cos(a) * R - R + 4.3;
    for (const z of [-0.35, 0.35]) pts.push(x, y, z, (a < 0 ? -0.17 : 0.17), 0.55, 0);
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#3a3f4a', transparent: true, opacity: 0.8 })); g.add(lines);
  return {
    group: g,
    /** t: açılıştan beri saniye; fold: 0 açık, 1 yere serilmiş. */
    set(t, fold = 0) {
      cells.forEach((m, i) => {
        const delay = (Math.abs(i - (count - 1) / 2) / count) * 0.45;
        const k = Math.max(0.02, Math.min(1, (t - delay) / 0.2));
        m.scale.set(0.2 + 0.8 * k, 0.15 + 0.85 * k, k);
      });
      lines.visible = fold < 0.4;
      g.scale.set(1, 1 - 0.85 * fold, 1);
    },
  };
}
