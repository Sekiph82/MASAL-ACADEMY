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

const boatSpot = (i) => new THREE.Vector3(((i % 6) - 2.5) * 2.08, -0.5, -(END + 2.6 + Math.floor(i / 6) * 3.7));
// Tepsiler onlu sıralarla dizilir: sayılabilir, ama doğru bölen sayısını ele vermez.
const TRAY = { a: new THREE.Vector3(-2.75, 0.1, -(END - 2.5)), p: new THREE.Vector3(2.75, 0.1, -(END - 2.5)) };
const STEP = 0.31;
const traySpot = (kind, i, total, out) => out.set(TRAY[kind].x + ((i % 10) - 4.5) * STEP, TRAY[kind].y + RAD[kind], TRAY[kind].z + (Math.floor(i / 10) - (Math.ceil(total / 10) - 1) / 2) * STEP);
/** Kayıktaki yer: elmalar solda, erikler sağda; üçlü sıralar. */
function holdSpot(boat, kind, i, out) {
  const col = i % 3, row = Math.floor(i / 3) % 6, layer = Math.floor(i / 18);
  return out.set(boat.x + (kind === 'a' ? -0.41 : 0.41) + (col - 1) * 0.25, boat.y + 0.22 + layer * 0.2, boat.z + (row - 2.5) * 0.31 - 0.05);
}

export function createShare(scene) {
  const root = new THREE.Group(); scene.add(root);
  const boats = [];
  for (let i = 0; i < 12; i++) {
    const b = rowboat(i + 1, ['#c2452f', '#1f7f86', '#d89028'][i % 3]); b.position.copy(boatSpot(i)); b.visible = false; root.add(b);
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
  const state = { fleet: null, n: 0, result: null, time: 0, moves: [], eaten: false };
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();

  return {
    root, boats, trays, state,
    GOOSE: new THREE.Vector3(5.7, 0, -(END - 1.6)),
    FRIEND: new THREE.Vector3(-5.5, 0, -(END - 1.4)),
    /** Görünen köşe noktaları: kamera bunları ekranın boş alanına sığdırır. */
    corners() {
      const far = -(END + (state.n > 6 ? 8.0 : 4.6)), near = -(END - 3.4);
      return [[-6.3, 1.9, far], [6.3, 1.9, far], [-6.2, 0.1, near], [6.2, 0.1, near], [-5.5, 1.6, -(END - 1.4)], [5.7, 1.4, -(END - 1.6)]].map((p) => new THREE.Vector3(...p));
    },
    set(fleet, n) {
      if (state.fleet !== fleet) { state.fleet = fleet; state.result = null; state.moves = []; }
      for (let i = 0; i < 12; i++) {
        const on = i < n;
        if (on && !boats[i].mesh.visible) boats[i].t = 0;
        boats[i].mesh.visible = on;
      }
      state.n = n;
    },
    reset() { state.result = null; state.moves = []; state.time = 0; state.eaten = false; },
    /** Sırayla her kayığa bir meyve; tur tamamlanamayacak kadar azsa tepside kalır. */
    deal(result) {
      state.result = result; state.time = 0; state.eaten = false; state.moves = [];
      const rounds = result.eachA + result.eachP, gap = Math.min(0.36, 3.2 / Math.max(1, rounds));
      let t = 0.15;
      for (const [kind, each] of [['a', result.eachA], ['p', result.eachP]]) {
        for (let r = 0; r < each; r++) {
          for (let i = 0; i < result.n; i++) state.moves.push({ kind, index: r * result.n + i, boat: i, slot: r, at: t + (i * gap * 0.6) / result.n });
          t += gap;
        }
      }
      state.length = t + 0.6;
      state.leftover = result.leftA + result.leftP;
      return state.length + (state.leftover ? 2.4 : 0.4);
    },
    /** 0 dağıtım sürüyor, 1 bitti. */
    dealt() { return !state.result || state.time >= state.length; },
    rolling() { return !!state.result && state.leftover > 0 && state.time > state.length; },
    draw(pool, dt, clock, onLand) {
      const f = state.fleet;
      if (!f) return;
      state.time += dt;
      boats.forEach((bt, i) => {
        bt.t = Math.min(1, bt.t + dt * 2.6);
        const e = 1 - (1 - bt.t) ** 3;
        bt.mesh.position.copy(boatSpot(i)); bt.mesh.position.z -= (1 - e) * 3.5; bt.mesh.position.y += Math.sin(clock * 1.7 + i * 1.3) * 0.028;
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
            if (state.result && state.time > state.length) {
              // Artanlar vurgulanır, sonra kaza doğru yuvarlanır.
              const u = Math.max(0, state.time - state.length - 0.9 - i * 0.03);
              if (u > 0) {
                b.copy(this.GOOSE); b.x -= 0.75; b.y = RAD[kind];
                const k = Math.min(1, u / 0.9);
                v.lerpVectors(a, b, k); v.y = RAD[kind] + Math.abs(Math.sin(k * 11)) * 0.25 * (1 - k);
                if (k >= 1) { state.eaten = true; if (state.time > state.length + 2.1) continue; }
              } else { v.copy(a); v.y += Math.abs(Math.sin(state.time * 9)) * 0.16; }
              pool.add(kind, v, undefined, 1.38);
            } else pool.add(kind, a, undefined, 1.38);
            continue;
          }
          const u = (state.time - m.at) / 0.42;
          if (u <= 0) { pool.add(kind, a, undefined, 1.38); continue; }
          holdSpot(boats[m.boat].mesh.position, kind, m.slot, b);
          if (u >= 1) { if (!m.landed) { m.landed = true; onLand?.(m); } pool.add(kind, b, undefined, 1.24); continue; }
          v.lerpVectors(a, b, u); v.y += Math.sin(u * Math.PI) * 1.7;
          pool.add(kind, v, undefined, 1.3);
        }
      }
    },
  };
}
