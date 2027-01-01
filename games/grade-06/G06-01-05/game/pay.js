// Rıhtımda paylaşım: kayıklar, meyve tepsileri ve tek tek dağıtma. Yalnız görünüm.
import * as THREE from './assets/three/three.module.js';
import { END } from './dunya.js';
import { RAD } from './meyve.js';

const std = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });

/** Küçük sandal: üstten bakınca iki bölmesi (elma | erik) ve numaralı bayrağı görünür. */
export function rowboat(number, color = '#c2452f') {
  const g = new THREE.Group();
  const L = 16, W = 10, pos = [], idx = [];
  // Gövde: iki kat (dış boya, iç tahta) olarak kesitlerden örülür.
  const ring = (u, v, inset) => {
    const z = (u - 0.5) * 3.2, half = (0.98 - inset) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u - 0.45) * 1.9, 3.2)), 0.6) + 0.03;
    const a = Math.PI * v;
    return [-Math.cos(a) * half, 0.42 - Math.sin(a) ** 0.6 * (0.55 - inset), z * (1 - inset * 0.25)];
  };
  const shell = (inset, flip) => {
    const base = pos.length / 3;
    for (let i = 0; i <= L; i++) for (let j = 0; j <= W; j++) pos.push(...ring(i / L, j / W, inset));
    for (let i = 0; i < L; i++) for (let j = 0; j < W; j++) {
      const a = base + i * (W + 1) + j, b = a + W + 1;
      if (flip) idx.push(a, b, a + 1, a + 1, b, b + 1); else idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  };
  const make = (inset, flip, mat) => {
    pos.length = 0; idx.length = 0; shell(inset, flip);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...pos], 3)); geo.setIndex([...idx]); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m);
  };
  make(0, false, std(color, 0.45, { side: THREE.DoubleSide }));
  make(0.07, true, std('#c99255', 0.75, { side: THREE.DoubleSide }));
  for (const sx of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= L; i++) { const p = ring(i / L, sx < 0 ? 0 : 1, 0.02); pts.push(new THREE.Vector3(p[0], p[1] + 0.02, p[2])); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.055, 6), std('#f4e2b8', 0.6)));
  }
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.07, 2.2), std('#e0b877', 0.8)); floor.position.y = 0.06; floor.receiveShadow = true; g.add(floor);
  const divider = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 2.2), std('#7a4a28', 0.8)); divider.position.y = 0.15; g.add(divider);
  if (number) {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const x = c.getContext('2d');
    x.fillStyle = '#fff6df'; x.beginPath(); x.arc(48, 48, 45, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = color; x.stroke();
    x.fillStyle = '#4a2616'; x.font = '700 56px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(number), 48, 52);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.34, 28), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    disc.position.set(0, 0.56, 1.5); disc.rotation.x = -0.85; g.add(disc);
  }
  return g;
}

// Az kayık varsa kayıklar büyür ve ortalanır: içindeki meyve tane tane seçilsin.
const perRow = (n) => (n <= 6 ? n : Math.ceil(n / 2));
const size = (n) => Math.min(1.65, 12.6 / (perRow(n) * 2.08));
function boatSpot(i, n) {
  const row = Math.floor(i / perRow(n)), count = row ? n - perRow(n) : perRow(n), k = size(n);
  return new THREE.Vector3(((i % perRow(n)) - (count - 1) / 2) * 2.08 * k, -0.5, -(END + 0.7 + 1.75 * k + row * 3.45 * k));
}
// Tepsiler onlu sıralarla dizilir: sayılabilir, ama doğru bölen sayısını ele vermez.
const TRAY = { a: new THREE.Vector3(-2.75, 0.1, -(END - 2.5)), p: new THREE.Vector3(2.75, 0.1, -(END - 2.5)) };
const STEP = 0.31;
const traySpot = (kind, i, total, out) => out.set(TRAY[kind].x + ((i % 10) - 4.5) * STEP, TRAY[kind].y + RAD[kind], TRAY[kind].z + (Math.floor(i / 10) - (Math.ceil(total / 10) - 1) / 2) * STEP);
/** Kayıktaki yer: elmalar solda, erikler sağda; üçlü sıralar. */
function holdSpot(boat, kind, i, k, out) {
  const col = i % 3, row = Math.floor(i / 3) % 6, layer = Math.floor(i / 18);
  return out.set(boat.x + ((kind === 'a' ? -0.42 : 0.42) + (col - 1) * 0.26) * k, boat.y + (0.24 + layer * 0.21) * k, boat.z + ((row - 2.5) * 0.31 - 0.05) * k);
}

export function createShare(scene) {
  const root = new THREE.Group(); scene.add(root);
  const boats = [];
  for (let i = 0; i < 12; i++) {
    const b = rowboat(i + 1, ['#c2452f', '#1f7f86', '#d89028'][i % 3]); b.position.copy(boatSpot(i, 6)); b.visible = false; root.add(b);
    boats.push({ mesh: b, t: 0 });
  }
  const trays = [];
  for (const kind of ['a', 'p']) {
    const tray = new THREE.Group(); tray.position.set(TRAY[kind].x, 0.05, TRAY[kind].z);
    const wood = std('#8a5a30', 0.75);
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.07, 1.45), std('#f1dcae', 0.85)); base.receiveShadow = true; tray.add(base);
    for (const [w, d, x, z] of [[3.3, 0.09, 0, 0.76], [3.3, 0.09, 0, -0.76], [0.09, 1.52, 1.62, 0], [0.09, 1.52, -1.62, 0]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), wood); m.position.set(x, 0.05, z); m.castShadow = true; tray.add(m);
    }
    root.add(tray); trays.push(tray);
  }
  const state = { fleet: null, k: 1, n: 0, time: 0, moves: [], ea: 0, ep: 0, left: false, sent: null, eaten: false };
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const clear = () => { state.moves = []; state.ea = 0; state.ep = 0; state.sent = null; state.eaten = false; state.left = false; };

  return {
    root, boats, trays, state,
    // İki samur tepsilerin solunda, kaz sağında: uzatışları, sevinçleri ve telaşları görünür.
    GOOSE: new THREE.Vector3(4.3, 0, -(END - 0.5)),
    HERO: new THREE.Vector3(-5.6, 0, -(END - 2.6)),
    FRIEND: new THREE.Vector3(5.6, 0, -(END - 2.6)),
    SIZE: 1.75,
    /** Görünen köşe noktaları: kamera bunları ekranın boş alanına sığdırır. */
    corners() {
      const n = Math.max(2, state.n), k = size(n);
      const far = boatSpot(n - 1, n).z - 1.4 * k, near = -(END - 3.4), w = Math.max(6.5, perRow(n) * 1.04 * k + 0.1);
      return [[-w, 0.9 * k, far], [w, 0.9 * k, far], [-6.4, 0.1, near], [6.4, 0.1, near], [-6.4, 3.0, -(END - 2.6)], [6.4, 3.0, -(END - 2.6)]].map((p) => new THREE.Vector3(...p));
    },
    /** Tepsinin dört köşesi: dokunma alanı bunun ekrandaki izdüşümüdür. */
    trayCorners(kind) {
      const t = TRAY[kind];
      return [[-1.7, -0.8], [1.7, -0.8], [-1.7, 0.8], [1.7, 0.8]].map(([x, z]) => new THREE.Vector3(t.x + x, 0.25, t.z + z));
    },
    /** Kural durumunu sahneye yansıtır: yeni her tur için her kayığa bir meyve uçar. */
    sync(fleet, n, ea, ep) {
      if (state.fleet !== fleet || state.n !== n || ea < state.ea || ep < state.ep) clear();
      state.fleet = fleet;
      for (let i = 0; i < 12; i++) {
        const on = i < n;
        if (on && !boats[i].mesh.visible) boats[i].t = 0;
        boats[i].mesh.visible = on;
      }
      state.n = n; state.k = size(n);
      const gap = Math.min(0.045, 0.3 / n);
      for (const [kind, key, rounds] of [['a', 'ea', ea], ['p', 'ep', ep]]) {
        for (let r = state[key]; r < rounds; r++) for (let i = 0; i < n; i++) state.moves.push({ kind, index: r * n + i, boat: i, slot: r, at: state.time + i * gap });
        state[key] = rounds;
      }
      // Tur yetmiyorsa tepside kalan meyve zıplayıp kendini gösterir.
      state.left = fleet.a - ea * n < n && fleet.p - ep * n < n && (fleet.a - ea * n > 0 || fleet.p - ep * n > 0);
    },
    reset() { clear(); state.fleet = null; state.time = 0; },
    /** Filo yola çıkar; artan varsa kaz kapar. Sonuç yazısının görüneceği saniyeyi verir. */
    send(result) {
      const leftover = result.leftA + result.leftP;
      state.sent = { at: state.time, leftover, ok: result.ok, show: leftover ? 2.5 : 1.1 };
      return state.sent.show;
    },
    /** Sonuç görünme zamanı geldi mi? */
    dealt() { return !state.sent || state.time - state.sent.at >= state.sent.show; },
    rolling() { return !!state.sent && state.sent.leftover > 0; },
    draw(pool, dt, clock, onLand) {
      const f = state.fleet;
      if (!f) return;
      state.time += dt;
      const sent = state.sent, since = sent ? state.time - sent.at : 0;
      boats.forEach((bt, i) => {
        bt.t = Math.min(1, bt.t + dt * 2.6);
        const e = 1 - (1 - bt.t) ** 3;
        bt.mesh.position.copy(boatSpot(i, Math.max(state.n, i + 1))); bt.mesh.position.z -= (1 - e) * 3.5; bt.mesh.scale.setScalar(state.k); bt.mesh.position.y += Math.sin(clock * 1.7 + i * 1.3) * 0.028;
        if (sent?.ok) bt.mesh.position.z -= 0.7 * Math.min(1, since / 1.6) ** 2;
        bt.mesh.rotation.z = Math.sin(clock * 1.2 + i) * 0.015;
      });
      const moved = { a: new Map(), p: new Map() };
      for (const m of state.moves) moved[m.kind].set(m.index, m);
      for (const kind of ['a', 'p']) {
        const total = f[kind];
        for (let i = 0; i < total; i++) {
          // En son dizilenler önce gider: kalanlar tepsinin başında toplu görünür.
          const m = moved[kind].get(total - 1 - i);
          traySpot(kind, i, total, a);
          if (!m) {
            v.copy(a);
            if (sent?.leftover) {
              // Artanlar kaza doğru yuvarlanır.
              const u = Math.max(0, since - 0.5 - i * 0.03);
              if (u > 0) {
                b.copy(this.GOOSE); b.x -= 0.95; b.y = RAD[kind];
                const k = Math.min(1, u / 0.9);
                v.lerpVectors(a, b, k); v.y = RAD[kind] + Math.abs(Math.sin(k * 11)) * 0.25 * (1 - k);
                if (k >= 1) { state.eaten = true; if (since > 1.9) continue; }
              }
            } else if (state.left) v.y += Math.abs(Math.sin(clock * 5 + i)) * 0.16;
            pool.add(kind, v, undefined, 1.18);
            continue;
          }
          const u = (state.time - m.at) / 0.42;
          if (u <= 0) { pool.add(kind, a, undefined, 1.18); continue; }
          holdSpot(boats[m.boat].mesh.position, kind, m.slot, state.k, b);
          if (u >= 1) { if (!m.landed) { m.landed = true; onLand?.(m); } pool.add(kind, b, undefined, 1.08 * state.k); continue; }
          v.lerpVectors(a, b, u); v.y += Math.sin(u * Math.PI) * 1.7;
          pool.add(kind, v, undefined, 1.12);
        }
      }
    },
  };
}
