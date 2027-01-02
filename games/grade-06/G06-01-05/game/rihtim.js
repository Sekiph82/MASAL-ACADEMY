// Kırık rıhtım: Tarçın koşarken önündeki iki boşluğu yerden aldığı tahta demetiyle kapatır.
// Çocuk düşünürken zaman yavaşlar (tehlike bekler, kaybolmaz). Kurallar gorev.js'te; burada yalnız çizim.
import * as THREE from './assets/three/three.module.js';
import { place, curve } from './dunya.js';

const G = window.GOREV;
const U = 0.11;            // 1 dm kaç metre
const LEDGE = 1.6;         // iki boşluk arası sağlam taş
const LANE = 1.7;
const AT = (i) => 40 + i * 34;       // i. geçişin ilk boşluğu (yol metresi)
const BUNDLE_BACK = 9;               // demetler boşluktan bu kadar önce durur
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** Boşluk: koyu su, dipte gölge, iki kenarda kırık taş. */
function holeTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#04161f'); g.addColorStop(0.35, '#0b4a63'); g.addColorStop(0.75, '#1583a0'); g.addColorStop(1, '#0a3444');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(190,240,255,.5)'; x.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const px = (i * 97) % 240, py = 60 + ((i * 53) % 170); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 9, py - 5, px + 18, py); x.stroke(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createQuay(scene, { t, say, play, splash, sign, board }) {
  const root = new THREE.Group(); scene.add(root);
  const water = new THREE.MeshBasicMaterial({ map: holeTexture(), fog: true, polygonOffset: true, polygonOffsetFactor: -4 });
  const stone = new THREE.MeshStandardMaterial({ color: '#cbb7a2', roughness: 0.8 });
  const woods = ['#d79a55', '#c0823f', '#e4ac66'].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, emissive: color, emissiveIntensity: 0.08 }));
  const rope = new THREE.MeshStandardMaterial({ color: '#f3e0b0', roughness: 0.9 });
  const plankGeo = new THREE.BoxGeometry(1, 0.14, 1), rockGeo = new THREE.BoxGeometry(1, 1, 1);
  const v = { key: '', list: [], s: 0, x: 0, y: 0, t: 0, act: null, seen: null, wait: 0, carry: null, done: false, count: 0, phase: 0, gap: 3.4, mode: 'run' };
  const angle = (s) => -Math.atan((curve(s + 1) - curve(s - 1)) / 2);
  const put = (o, s, x, y) => { place(s, x, y, o.position); o.rotation.y = angle(s); root.add(o); return o; };

  /** Demet: üç tahta, iple bağlı; boyu yazdığı uzunlukla orantılı. */
  function bundle(d) {
    const g = new THREE.Group(), len = clamp(d * U * 1.4, 0.5, 2.2);
    for (const [x, y] of [[-0.26, 0.08], [0.26, 0.08], [0, 0.22]]) { const m = new THREE.Mesh(plankGeo, woods[1]); m.scale.set(0.46, 1, len); m.position.set(x, y, 0); m.castShadow = true; g.add(m); }
    for (const z of [-len * 0.28, len * 0.28]) { const m = new THREE.Mesh(rockGeo, rope); m.scale.set(1.06, 0.36, 0.08); m.position.set(0, 0.15, z); g.add(m); }
    g.scale.set(1.35, 1.5, 1.2);
    return g;
  }
  function hole(from, len) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(6.6, len), water); m.rotation.x = -Math.PI / 2;
    const g = new THREE.Group(); g.add(m); put(g, from + len / 2, 0, 0.03);
    // Kırık kenar taşları: boşluk yakından da uzaktan da "yol bitti" diye okunur.
    const rim = new THREE.InstancedMesh(rockGeo, stone, 22), r = new THREE.Object3D(); rim.castShadow = rim.receiveShadow = true; g.add(rim);
    let n = 0;
    for (const end of [-len / 2, len / 2]) for (let i = 0; i < 11; i++) {
      const h = (i * 7) % 5;
      r.scale.set(0.46 + h * 0.04, 0.14 + h * 0.025, 0.24 + ((i * 3) % 4) * 0.06);
      r.position.set(-3 + i * 0.6, 0.06, end + (end < 0 ? -0.12 : 0.12) + (h - 2) * 0.03); r.rotation.y = (h - 2) * 0.12; r.updateMatrix(); rim.setMatrixAt(n++, r.matrix);
    }
  }
  function build(S) {
    for (const o of [...root.children]) { root.remove(o); o.traverse((m) => { if (m.geometry !== plankGeo && m.geometry !== rockGeo) m.geometry?.dispose(); if (m.material?.map && m.material !== water) m.material.map.dispose(); }); }
    const r = G.roundOf(S), ex = S.stage === 'example';
    v.list = r.forks.map((f, i) => {
      const at = AT(i), a = { from: at, len: f.x * U }, b = { from: at + f.x * U + LEDGE, len: f.y * U };
      const gaps = [a, b].map((gap, k) => {
        hole(gap.from, gap.len);
        const n = k ? f.y : f.x;
        const tag = sign(2.1, 0.8, board(`${n} dm`, '#c2452f')); tag.userData.write();
        put(tag, gap.from + gap.len / 2, k ? 2.9 : -3.0, k ? 2.35 : 1.5);
        return { ...gap, n };
      });
      const bundles = f.nums.map((d, k) => {
        const g = bundle(d); put(g, at - BUNDLE_BACK, (k - 1) * LANE, 0); g.userData.s = at - BUNDLE_BACK;
        return { g, d, k };
      });
      return { i, f, gaps, bundles, end: b.from + b.len, planks: [] };
    });
    root.traverse((o) => { o.layers.set(1); });
    v.act = null; v.seen = null; v.x = 0; v.y = 0; v.gap = 2.6; v.done = false; v.mode = 'run'; v.played = false; v.again = 0;
    v.s = AT(S.fork) - BUNDLE_BACK - (ex ? 9 : 14);
    v.wait = ex ? 0 : 1.6; v.count = 0;
    if (v.carry) { v.carry = null; }
  }

  /** Seçilen demetin tahtaları: sığdığı kadar tam tahta; kalan yer açık kalır. */
  function lay(c, k, d) {
    const code = G.plankError(c.f, d), x = (k - 1) * LANE;
    const out = [];
    let stop = null;
    for (const gap of c.gaps) {
      const n = Math.floor(gap.n / d), len = d * U;
      for (let j = 0; j < n; j++) out.push({ s: gap.from + (j + 0.5) * len, len, x, mat: woods[j % 3] });
      if (gap.n % d || code === 'E_KISA_TAHTA') { stop = code === 'E_KISA_TAHTA' ? gap.from + gap.len * 0.55 : gap.from + n * len; break; }
    }
    if (code === 'E_KISA_TAHTA') for (let j = out.length - 1; j >= 0; j--) if (out[j].s > stop) out.splice(j, 1);
    return { code, planks: out, stop, x };
  }
  function start(S, c, choice) {
    const plan = lay(c, choice.k, choice.d);
    v.act = { c, ...choice, ...plan, t: 0, laid: 0, fall: 0, wet: false, result: S.screen === 'result' };
    v.wait = 0;
    play('lane');
  }

  function run(S, dt, clock) {
    v.t += dt;
    const ex = S.stage === 'example', res = S.screen === 'result' ? S.result : null;
    // Kuralların yeni seçimi: koşu onu canlandırır.
    const mark = S.last ? `${S.last.fork}.${S.last.k}` : '';
    if (mark && mark !== v.seen) {
      if (v.act) finish();
      v.seen = mark; start(S, v.list[S.last.fork], S.last);
    }
    // Örnekte Köpük doğru demeti gösterir; koşu döner durur.
    if (ex && v.played) { v.again += dt; if (v.again > 3.5) build(S); } // gösterim bir kez oynar, sonra baştan
    if (ex && !v.act && !v.played && v.s >= v.list[0].gaps[0].from - BUNDLE_BACK - 4) {
      v.played = true;
      const c = v.list[0], k = c.f.nums.findIndex((d) => !G.plankError(c.f, d));
      start(S, c, { k, d: c.f.nums[k] });
    }
    let speed = 0;
    const a = v.act;
    if (v.wait > 0) {
      v.wait -= dt;
      const n = Math.ceil(v.wait / 0.5);
      if (n !== v.count && n > 0) { v.count = n; say(String(Math.min(3, n)), 'hazir'); play('tap'); }
      if (v.wait <= 0) say(t('g.quay.go'), 'hazir');
      v.mode = 'idle';
    } else if (a) {
      const bundleAt = a.c.gaps[0].from - BUNDLE_BACK;
      speed = 10;
      a.t += dt;
      const B = a.c.bundles[a.k];
      v.x += clamp(a.x - v.x, -9 * dt, 9 * dt);
      if (B.g.visible && v.s >= bundleAt - 0.3) { B.g.visible = false; v.carry = a; play('pick'); }
      // Tahtalar koşarken önüne sıralanır.
      while (a.laid < a.planks.length && v.s >= a.planks[a.laid].s - a.planks[a.laid].len / 2 - 4.5) {
        const p = a.planks[a.laid++], m = new THREE.Mesh(plankGeo, p.mat);
        m.scale.set(1.5, 1, Math.max(0.1, p.len - 0.05)); m.castShadow = m.receiveShadow = true;
        put(m, p.s, p.x, 1.4); m.layers.set(1);
        a.c.planks.push({ m, t: 0 }); play('tap');
      }
      if (a.code) {
        const edge = a.stop - 0.25;
        if (v.s < edge) v.s = Math.min(edge, v.s + speed * dt);
        else {
          speed = 0; a.fall += dt;
          const last = a.c.planks[a.c.planks.length - 1];
          if (last && last.m.position.z < -a.c.gaps[0].from + 0.1) { last.m.rotation.x = Math.min(0.9, a.fall * 4); last.m.position.y = 0.08 - Math.max(0, a.fall - 0.2) * 1.6; }
          v.y = -Math.min(0.85, Math.max(0, a.fall - 0.15) * 3);
          if (!a.wet && v.y < -0.3) { a.wet = true; splash(place(v.s + 0.3, v.x, -0.2, new THREE.Vector3())); play('plop'); play('bad'); play('honk'); say(t('g.quay.fell'), 'tahta'); }
        }
        v.mode = v.y < -0.05 ? 'sad' : speed ? 'run' : 'idle';
      } else {
        v.s += speed * dt;
        v.mode = 'run';
        if (v.s >= a.c.end + 2.5) { play('good'); if (a.result) v.done = true; v.act = null; v.carry = null; }
      }
      v.gap += ((a.code ? 1.2 : 3) - v.gap) * Math.min(1, dt * (a.code ? 2.4 : 1.4));
    } else if (ex && v.played) {
      v.mode = 'happy';
    } else if (res) {
      // Son geçiş bitti: koşup uzaklaşır, kaz geride kalır.
      if (res.ok && v.s < v.list[S.fork].end + 9) { speed = 7; v.s += speed * dt; v.mode = 'run'; v.gap += (7 - v.gap) * Math.min(1, dt); }
      else v.mode = res.ok ? 'happy' : 'sad';
    } else {
      // Demetlere yaklaşır; karar anında zaman yavaşlar, hiç varmaz ve hiç durmaz.
      const line = v.list[S.fork].gaps[0].from - BUNDLE_BACK, near = line - 3;
      if (v.s < near) { speed = 9; v.s = Math.min(near, v.s + speed * dt); v.gap += (2.6 - v.gap) * Math.min(1, dt); }
      else { speed = Math.max(0, line - 1.8 - v.s) * 0.12 + 0.04; v.s = Math.min(line - 1.8, v.s + speed * dt); speed = 1.8; v.gap = Math.max(1.4, v.gap - dt * 0.1); }
      v.x += clamp(-v.x, -5 * dt, 5 * dt); v.y = 0; v.mode = 'run';
    }
    for (const c of v.list) for (const p of c.planks) if (p.t < 1 && !(v.act?.fall > 0)) { p.t = Math.min(1, p.t + dt * 7); p.m.position.y = 0.08 + (1 - p.t) * (1 - p.t) * 1.3; }
    v.phase += dt * speed * 1.35;
    const waiting = !v.act && !res && v.wait <= 0 && v.s >= v.list[S.fork].gaps[0].from - BUNDLE_BACK - 3.1;
    // Karar anında kamera durur (düğmeler oynamaz); Tarçın ve kaz ağır çekimde ilerler.
    const camS = !v.act && !res ? Math.min(v.s, v.list[S.fork].gaps[0].from - BUNDLE_BACK - 3) : v.s;
    return { camS, s: v.s, x: v.x, y: v.y, speed, phase: v.phase, mode: v.mode, gap: v.gap, slow: waiting, caught: !!res && !res.ok && v.y < -0.3, carry: v.carry?.d ?? 0 };
  }
  /** Yarıda kalan geçişi bir anda tamamlar (doğrulayıcı hızlı oynarken). */
  function finish() {
    const a = v.act;
    if (!a) return;
    a.c.bundles[a.k].g.visible = false;
    for (const p of a.planks.slice(a.laid)) { const m = new THREE.Mesh(plankGeo, p.mat); m.scale.set(1.5, 1, Math.max(0.1, p.len - 0.05)); put(m, p.s, p.x, 0.08); m.layers.set(1); a.c.planks.push({ m, t: 1 }); }
    v.s = a.c.end + 2.5; v.act = null; v.carry = null;
  }

  return {
    sync(S, on) {
      root.visible = on;
      if (!on) { v.key = ''; return; }
      const key = G.viewKey(S);
      if (key !== v.key) { v.key = key; build(S); }
    },
    run,
    busy: () => !!v.act && !(v.act.code && v.act.fall > 1.2),
    shown(S) {
      const c = v.list[S.fork];
      return c ? { x: c.gaps[0].n, y: c.gaps[1].n, nums: c.bundles.map((b) => b.d) } : null;
    },
    /** Demet düğmeleri: yazısı demetin boyu; yalnız karar anında dokunulur. */
    spots(S) {
      if (S.screen !== 'task' || S.stage === 'example') return [];
      const c = v.list[S.fork];
      // Geri sayımda ve uzaktayken düğmeler üst üste binerdi: yaklaşınca belirir.
      if (!c || v.act || v.wait > 0 || v.s < c.gaps[0].from - BUNDLE_BACK - 4.5) return [];
      const ready = v.s >= c.gaps[0].from - BUNDLE_BACK - 3.1;
      return c.bundles.map((b) => ({ id: ready ? `tahta${b.k}` : '', p: place(b.g.userData.s, (b.k - 1) * LANE * 1.4, 0.95, new THREE.Vector3()), cls: 'bundle', text: `${b.d} dm`, name: '' }));
    },
  };
}
