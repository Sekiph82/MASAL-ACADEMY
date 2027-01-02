// Liman görevleri 2–5'in sahnesi ve ekran yazıları. Kurallar gorev.js'te; burada yalnız çizim ve dokunma.
import * as THREE from './assets/three/three.module.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';
import { END, place, bake } from './dunya.js';

const G = window.GOREV;
const std = (color, rough = 0.75, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const Z0 = -(END + 6);                       // sahne iskelenin açığında, suyun üstünde
const FORK = (i) => 30 + i * 26;             // kapıların yol yeri (m)
const STOP_BEFORE = 4.6;

const box = (w, h, d, mat, x = 0, y = 0, z = 0, parent, cast = true) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent?.add(m); return m;
};
function sign(w, h, draw, px = 256) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  m.layers.set(1);
  m.userData.write = (...args) => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); draw(x, c.width, c.height, ...args); tex.needsUpdate = true; };
  return m;
}
const board = (text, color) => (x, W, H) => {
  x.fillStyle = '#fff6df'; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 22); x.fill(); x.lineWidth = 9; x.strokeStyle = color; x.stroke();
  x.fillStyle = '#3a2013'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${Math.round(H * 0.6)}px Atkinson, sans-serif`; x.fillText(String(text), W / 2, H * 0.54);
};
/** Ahşap yüzer platform. */
function deck(w, d, parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const n = Math.max(2, Math.round(w / 0.42)), a = std('#b07a44', 0.8), b = std('#9a6636', 0.8);
  for (let i = 0; i < n; i++) box(w / n - 0.03, 0.14, d, i % 2 ? a : b, -w / 2 + (i + 0.5) * (w / n), 0, 0, g);
  for (const px of [-w / 2 + 0.12, w / 2 - 0.12]) for (const pz of [-d / 2 + 0.1, d / 2 - 0.1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.4, 8), std('#5d3a22', 0.75)); pole.position.set(px, -0.55, pz); g.add(pole);
  }
  return g;
}

export function createStage(scene, { t, el, button, panel, cue, say, play, splash }) {
  const $ = (id) => document.getElementById(id);
  const root = new THREE.Group(); root.position.z = Z0; scene.add(root);
  const road = new THREE.Group(); scene.add(road);
  const hot = el('div', '', null, document.body); hot.id = 'spots';
  const view = { key: '', at: 0, type: '', anim: null, gates: [], buttons: [] };

  const clearGroup = (g) => { for (const o of [...g.children]) { g.remove(o); o.traverse((m) => { m.geometry?.dispose(); if (m.material?.map) m.material.map.dispose(); }); } };

  // ---------------------------------------------------------------- köprü tahtaları
  const SPAN = 9.4, PAD = 1.5;
  function planksLayout(r) {
    const u = SPAN / (r.x + r.y), w = [r.x * u, r.y * u];
    const total = w[0] + w[1] + PAD * 3;
    let x = -total / 2;
    const pads = [], gaps = [];
    for (let i = 0; i < 3; i++) { pads.push({ x: x + PAD / 2 }); x += PAD; if (i < 2) { gaps.push({ from: x, w: w[i], len: i ? r.y : r.x }); x += w[i]; } }
    return { u, pads, gaps, half: total / 2 };
  }
  function buildPlanks(r, laid, sample) {
    const L = planksLayout(r);
    for (const p of L.pads) deck(PAD, 2.1, root, p.x, 0);
    const woods = [std('#e3ac62', 0.7), std('#c9874a', 0.7)], red = new THREE.MeshBasicMaterial({ color: '#d8432f' }), beam = std('#6b4229', 0.75);
    for (const g of L.gaps) {
      for (const z of [-0.95, 0.95]) box(g.w, 0.08, 0.1, beam, g.from + g.w / 2, -0.12, z, root);
      const tag = sign(2.3, 0.8, board(`${g.len} dm`, '#1f7f86')); tag.userData.write(); tag.position.set(g.from + g.w / 2, 0.1, 1.75); tag.rotation.x = -0.9; root.add(tag);
      if (!laid) continue;
      const n = Math.floor(g.len / laid), pw = laid * L.u;
      for (let i = 0; i < n; i++) box(pw - 0.06, 0.12, 1.75, woods[i % 2], g.from + (i + 0.5) * pw, 0.02, 0, root);
      const rest = g.w - n * pw;
      if (rest > 1e-6) {
        // Açık kalan parça kırmızı çerçeveyle, sığmayan tahta yan yatık.
        const cx = g.from + g.w - rest / 2;
        for (const z of [-0.9, 0.9]) box(rest, 0.06, 0.08, red, cx, 0.03, z, root, false);
        for (const e of [-rest / 2, rest / 2]) box(0.08, 0.06, 1.88, red, cx + e, 0.03, 0, root, false);
        const extra = box(pw - 0.06, 0.12, 1.75, woods[n % 2], cx + pw / 2 - rest / 2, 0.22, -0.15, root); extra.rotation.z = 0.16; extra.rotation.y = 0.12;
      }
    }
    if (sample) { // Seçilen boyda tek tahta: henüz döşenmedi.
      const s = box(sample * L.u, 0.14, 0.62, woods[0], 0, 0.18, 2.9, root);
      s.userData.sample = true;
      const tag = sign(2.3, 0.8, board(`${sample} dm`, '#c2452f')); tag.userData.write(); tag.position.set(0, 0.75, 2.9); tag.rotation.x = -0.75; root.add(tag);
    }
    view.planks = L;
  }

  // ---------------------------------------------------------------- fener direkleri
  const LONG = 11;
  function lampsLayout(r) { const u = LONG / r.y; return { u, rows: [{ len: r.x, z: -1.6 }, { len: r.y, z: 1.5 }], x0: -LONG / 2 }; }
  function buildLamps(r, d, lamps, lit, few) {
    const L = lampsLayout(r);
    const ringMat = std('#f3c14a', 0.4), post = std('#27434f', 0.55), glass = std('#c9d8de', 0.25), glow = new THREE.MeshBasicMaterial({ color: '#ffd45a' }), red = new THREE.MeshBasicMaterial({ color: '#d8432f' });
    let left = lamps;
    for (const row of L.rows) {
      const len = row.len * L.u;
      deck(len + 0.5, 0.95, root, L.x0 + len / 2, row.z);
      const tag = sign(2.0, 0.8, board(`${row.len} m`, '#1f7f86')); tag.userData.write(); tag.position.set(L.x0 + len + 1.35, 0.45, row.z); tag.rotation.x = -0.6; root.add(tag);
      // İki uç: direk mutlaka tutmalı.
      for (const x of [0, len]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.06, 8, 24), ringMat); ring.rotation.x = Math.PI / 2; ring.position.set(L.x0 + x, 0.11, row.z); root.add(ring); }
      if (!d) continue;
      const poles = [], heads = [], on = [];
      // Tek başına sayarken yalnız ilk iki direk görünür: sayı hesapla bulunur.
      for (let m = 0; m <= row.len && !(few && m > d); m += d) {
        const x = L.x0 + m * L.u;
        poles.push(new THREE.CylinderGeometry(0.05, 0.07, 0.95, 6).translate(x, 0.55, row.z));
        if (lamps == null) continue;
        const has = left > 0; if (has) left -= 1;
        (has && lit ? on : heads).push(new THREE.SphereGeometry(has ? 0.17 : 0.08, 10, 8).translate(x, 1.1, row.z));
      }
      for (const [list, mat] of [[poles, post], [heads, glass], [on, glow]]) if (list.length) { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = true; root.add(m); }
      if (row.len % d) { const from = Math.floor(row.len / d) * d * L.u, w = len - from; box(w, 0.05, 0.16, red, L.x0 + from + w / 2, 0.12, row.z + 0.4, root, false); }
    }
    // Fazla getirilen fenerler yerde kalır.
    if (lamps != null && left > 0) for (let i = 0; i < Math.min(left, 10); i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), glass); s.position.set(-2.4 + i * 0.5, 0.12, 3.0); root.add(s); }
    view.lamps = L;
  }

  // ---------------------------------------------------------------- levha iskeleleri
  const RAFT_X = [-5.15, 5.15, 0];             // 0 yalnız birinci, 1 yalnız ikinci, 2 ikisi (ortada)
  const plateHome = (i, n) => new THREE.Vector3((i - (n - 1) / 2) * Math.min(1.8, 14.4 / n), 0.45, 3.6);
  const plateRaft = (k, j) => new THREE.Vector3(RAFT_X[k] + ((j % 3) - 1) * 1.62, 0.45, -2.15 + Math.floor(j / 3) * 1.92);
  function buildPiers(r) {
    for (let k = 0; k < 3; k++) {
      deck(4.9, 4.7, root, RAFT_X[k], -0.25);
    }
    deck(14.6, 1.15, root, 0, 3.6);
  }

  // ---------------------------------------------------------------- sayı kapıları
  function buildGates(r) {
    const wood = std('#6b4229', 0.75);
    view.gates = r.forks.map((f, i) => {
      const g = new THREE.Group(); place(FORK(i), 0, 0, g.position); road.add(g);
      for (const x of [-2.65, -0.9, 0.9, 2.65]) box(0.18, 2.7, 0.18, wood, x, 1.35, 0, g);
      box(5.5, 0.2, 0.22, wood, 0, 2.72, 0, g);
      const banner = sign(5.2, 1.0, (x, W, H) => {
        board('', '#c2452f')(x, W, H);
        x.font = `800 ${Math.round(H * 0.52)}px Atkinson, sans-serif`; x.fillStyle = '#3a2013';
        x.fillText(t('g.gates.banner', { a: f.a, p: f.p }), W / 2, H * 0.54);
      }, 512);
      banner.userData.write(); banner.position.set(0, 3.38, 0.05); g.add(banner);
      const doors = f.nums.map((n, k) => {
        const door = new THREE.Group(); door.position.x = (k - 1) * 1.75;
        const slat = std('#c99255', 0.8);
        for (const y of [0.35, 0.8, 1.25]) box(1.55, 0.22, 0.1, slat, 0, y, 0, door);
        const plate = sign(1.45, 1.12, board(n, '#1f7f86'), 192); plate.userData.write(); plate.position.set(0, 1.85, 0.12); door.add(plate);
        g.add(door);
        return { door, plate, n };
      });
      return { group: g, doors, open: 0 };
    });
  }

  function spot(id, cls, label) {
    const b = button(label, id, hot, cls);
    return b;
  }

  const api = {
    root, road, view, FORK, Z0,
    /** Sahnede gösterilecek durum: örnekte çözülmüş hali. */
    sync(S, clock) {
      const on = S.lv > 0 && (S.screen === 'task' || S.screen === 'result');
      root.visible = on && G.spec(S).type !== 'gates'; road.visible = on && G.spec(S).type === 'gates';
      if (!on) { hot.textContent = ''; view.buttons = []; view.key = ''; view.type = ''; return; }
      const p = G.spec(S), r = G.roundOf(S), ex = S.stage === 'example', res = S.screen === 'result' ? S.result : null;
      view.type = p.type;
      let args;
      if (p.type === 'planks') args = [ex ? G.gcd(r.x, r.y) : res ? res.d : S.stage === 'guided' ? S.val : 0, !ex && !res && S.stage !== 'guided' ? S.val : 0];
      else if (p.type === 'lamps') {
        const d = ex ? G.gcd(r.x, r.y) : res ? res.d : S.part ? S.d : S.stage === 'guided' ? S.val : 0;
        const lamps = ex ? G.lampCount(r, d) : res?.n ?? (S.part ? S.val : null);
        args = [d, lamps, ex || (res?.ok ?? false), !!S.part && S.stage === 'alone' && !res];
      } else args = [];
      const key = [S.lv, S.stage, S.q, p.type, ...args].join('|');
      if (key !== view.key) {
        const round = [S.lv, S.stage, S.q].join('|');
        if (round !== view.round) { view.round = round; view.at = clock; view.hero = null; }
        view.key = key;
        clearGroup(root);
        view.stale = true;
        if (p.type !== 'gates') clearGroup(road);
        if (p.type === 'planks') buildPlanks(r, ...args);
        else if (p.type === 'lamps') buildLamps(r, ...args);
        else if (p.type === 'piers') buildPiers(r);
        else if (view.gateRound !== round) { view.gateRound = round; clearGroup(road); buildGates(r);
          // Kapı kanatları oynar, geri kalan ahşap tek çizim olur.
          for (const g of view.gates) { for (const d of g.doors) bake(d.door); bake(g.group, { skip: g.doors.map((d) => d.door) }); }
          road.traverse((o) => o.layers.set(1)); view.run = { s: Math.max(2, FORK(S.fork) - STOP_BEFORE - (S.fork ? 0 : 12)), to: FORK(S.fork) - STOP_BEFORE, lane: 0, x: 0, bump: 0, wrongs: S.wrongs, fork: S.fork }; }
      }
      // Sabit parçalar birkaç çizime iner ve aynaya girmez (tablet bütçesi).
      if (view.stale) { view.stale = false; bake(root); root.traverse((o) => o.layers.set(1)); }
    },
    /** Görünmesi gereken köşeler (sahne görevleri). */
    corners(S) {
      const type = view.type;
      const pts = type === 'planks' ? [[-7, 0, -1.2], [7, 0, -1.2], [-6.9, 0, 3.0], [6.9, 0, 2.2], [-5.5, 2.1, 0]]
        : type === 'lamps' ? [[-7.1, 1.5, -2.1], [8.9, 1.5, -1.6], [-7.1, 0, 3.4], [8.9, 0, 3.4]]
          : [[-7.6, 0.8, -3.7], [7.6, 0.8, -3.7], [-7.6, 0, 4.3], [7.6, 0, 4.3]];
      return pts.map(([x, y, z]) => new THREE.Vector3(x, y, z + Z0));
    },
    /** Kahramanın yeri ve hareketi. */
    actor(S, dt, clock) {
      const type = view.type, res = S.screen === 'result' ? S.result : null;
      if (type === 'planks') {
        const L = view.planks, r = G.roundOf(S);
        let x = L.pads[0].x, y = 0.09, mode = 'idle', yaw = -Math.PI * 0.85;
        if (res) {
          if (!view.hero) view.hero = { x, y: 0.09, t: 0, wet: false };
          const h = view.hero; h.t += dt;
          // Doğru döşemede karşıya koşar; açık kalan yerde suya düşer.
          const holes = L.gaps.map((g, i) => ((i ? r.y : r.x) % res.d ? g.from + Math.floor(g.len / res.d) * res.d * L.u + 0.15 : null)).filter((v) => v != null);
          const stop = holes.length ? holes[0] : L.pads[2].x;
          const go = Math.min(stop, L.pads[0].x + Math.max(0, h.t - 0.4) * 4.2);
          x = go; yaw = -Math.PI / 2;
          if (go < stop) mode = 'run';
          else if (holes.length) {
            mode = 'sad'; h.y = Math.max(-0.75, h.y - dt * 3); y = h.y; yaw = -Math.PI * 0.9;
            if (!h.wet && h.y < -0.35) { h.wet = true; splash(new THREE.Vector3(x, -0.3, Z0)); play('plop'); play('bad'); say(t('g.planks.fell'), 'kur'); }
          } else { mode = res.ok ? 'happy' : 'sad'; yaw = -Math.PI * 0.85; if (!h.wet) { h.wet = true; play(res.ok ? 'good' : 'bad'); } }
        } else view.hero = null;
        return { pos: new THREE.Vector3(x, y, Z0), yaw, mode, scale: 1.35, speed: 9 };
      }
      const mode = res ? (res.ok ? 'happy' : 'sad') : 'idle';
      if (res && view.sounded !== view.key) { view.sounded = view.key; play(res.ok ? 'good' : 'bad'); }
      if (!res) view.sounded = '';
      if (type === 'lamps') return { pos: new THREE.Vector3(-6.4, 0.0, Z0 + 0.1), yaw: -Math.PI * 0.72, mode, scale: 1.3 };
      return { pos: new THREE.Vector3(-7.2, 0.0, Z0 + 1.2), yaw: -Math.PI * 0.7, mode, scale: 1.25 };
    },
    friendSpot() {
      return view.type === 'planks' ? new THREE.Vector3(view.planks.pads[2].x + 0.25, 0.09, Z0 - 0.45) : view.type === 'lamps' ? new THREE.Vector3(-6.4, 0, Z0 + 3.0) : new THREE.Vector3(7.2, 0, Z0 + 1.0);
    },
    /** Kovalamaca: koşar, kapıda durur (süre yok), doğru kapı açılınca geçer. */
    chase(S, dt, clock) {
      const v = view.run, res = S.screen === 'result' ? S.result : null;
      if (!v) return null;
      const doneAll = res?.ok;
      const target = doneAll ? FORK(view.gates.length - 1) + 13 : FORK(S.fork) - STOP_BEFORE;
      if (S.fork !== v.fork) { v.fork = S.fork; play('catch'); }
      if (S.wrongs !== v.wrongs) { if (S.wrongs > v.wrongs) { v.bump = 1; play('spill'); play('honk'); if (S.miss) say(t(`g.gates.miss.${S.miss.code}`, S.miss), 'kapi'); } v.wrongs = S.wrongs; }
      v.bump = Math.max(0, v.bump - dt * 0.9);
      const moving = v.s < target - 0.05;
      // Açılan kapıdan geçebilmek için o kapının şeridine yönelir.
      const passed = view.gates.findIndex((g, i) => (i < S.fork || (doneAll && i <= S.fork)) && v.s < FORK(i) + 0.8);
      const want = passed >= 0 ? view.gates[passed].lane ?? 0 : 0;
      v.x += Math.max(-7 * dt, Math.min(7 * dt, want - v.x));
      if (moving) v.s = Math.min(target, v.s + 10.5 * dt);
      view.gates.forEach((g, i) => {
        const isOpen = i < S.fork || (doneAll && i <= S.fork);
        g.open = Math.min(1, g.open + (isOpen ? dt * 4 : 0));
        g.doors.forEach((d) => {
          const chosen = isOpen && d.door.position.x === g.lane;
          d.door.position.y = chosen ? -ease(g.open) * 2.4 : 0; // kapı yere iner: üstteki yazıyı örtmez
          d.plate.visible = !chosen; // açılan kapının levhası üstteki yazıyı örtmesin
        });
        if (i === S.fork && !isOpen) g.doors.forEach((d, k) => { d.door.rotation.z = S.shut.includes(`kapi${k}`) ? 0.14 : 0; });
      });
      const caught = res && !res.ok;
      return {
        s: v.s - v.bump * 0.9, x: v.x, moving, caught, waiting: !moving && !res,
        gap: caught ? 1.1 : doneAll ? 8 : moving ? 3.0 : 2.2 - S.wrongs * 0.8 - v.bump * 0.3,
        mode: caught ? 'sad' : doneAll && !moving ? 'happy' : moving ? 'run' : v.bump > 0.2 ? 'sad' : 'idle',
      };
    },
    /** Dokunulan kapı: kuraldan önce hangi şeritte durulacağı not edilir. */
    choose(S, id) {
      if (!view.gates.length || !id.startsWith('kapi') || S.screen !== 'task') return true;
      const v = view.run, target = FORK(S.fork) - STOP_BEFORE;
      if (v && v.s < target - 0.3) return false;
      const g = view.gates[S.fork]; g.lane = (Number(id.slice(4)) - 1) * 1.75;
      return true;
    },
    /** Levhalar ve kapılar için dokunma yerleri (3B noktanın ekrandaki izdüşümü). */
    spots(S, camera) {
      const on = S.lv > 0 && (S.screen === 'task' || (S.screen === 'result' && view.type === 'piers'));
      const type = view.type, list = [];
      if (on && type === 'piers') {
        const r = G.roundOf(S), ex = S.stage === 'example', count = [0, 0, 0];
        const live = S.screen === 'task' && !ex;
        r.plates.forEach((n, i) => {
          const k = ex ? G.raftOf(r, n) : S.put[i];
          const p = k < 0 ? plateHome(i, r.plates.length) : plateRaft(k, count[k]++);
          p.z += Z0;
          const wrong = S.screen === 'result' && S.result.wrong?.includes(n);
          // Seçili levha yerleştirilirken iskeledeki levhalar iskelenin dokunmasını kesmez.
          const parked = live && S.sel >= 0 && k >= 0 && S.sel !== i;
          list.push({ id: live && !parked ? `lev${i}` : '', pass: parked, p, cls: `plate${S.sel === i && live ? ' sel' : ''}${wrong ? ' bad' : ''}`, text: String(n) });
        });
        // İskelenin adı ekran yazısıdır: küçük ekranda da okunur.
        for (let k = 0; k < 3; k++) list.push({ id: live && S.sel >= 0 ? `isk${k}` : '', p: new THREE.Vector3(RAFT_X[k], 0.1, Z0 - 0.75), cls: 'raft', text: '', name: k === 2 ? t('g.piers.both') : t('g.piers.only', { n: k ? r.y : r.x }), w: 4.8, d: 4.8 });
      }
      if (on && type === 'gates' && S.screen === 'task' && S.stage !== 'example') {
        const g = view.gates[S.fork], v = view.run;
        if (g && v && v.s >= FORK(S.fork) - STOP_BEFORE - 0.3) g.doors.forEach((d, k) => {
          if (S.shut.includes(`kapi${k}`)) return;
          list.push({ id: `kapi${k}`, p: g.group.localToWorld(new THREE.Vector3((k - 1) * 1.75, 1.2, 0.1)), cls: 'door', text: '', w: 1.6, d: 0, h: 2.1 });
        });
      }
      while (view.buttons.length < list.length) view.buttons.push(spot('', '', ''));
      const proj = (v) => { const q = v.clone().project(camera); return [(q.x * 0.5 + 0.5) * innerWidth, (-q.y * 0.5 + 0.5) * innerHeight]; };
      view.buttons.forEach((b, i) => {
        const l = list[i];
        b.hidden = !l;
        if (!l) { delete b.dataset.gaAction; return; }
        if (l.id) b.dataset.gaAction = l.id; else delete b.dataset.gaAction;
        if (b.className !== l.cls) b.className = l.cls;
        if (b.textContent !== l.text) b.textContent = l.text;
        if ((b.dataset.name || '') !== (l.name || '')) b.dataset.name = l.name || '';
        if (b.style.pointerEvents !== (l.pass ? 'none' : '')) b.style.pointerEvents = l.pass ? 'none' : '';
        b.setAttribute('aria-label', l.name || l.text || t(l.cls === 'door' ? 'g.gates.door' : 'g.piers.raft', { n: Number(l.id.slice(-1)) + 1 }));
        const [x, y] = proj(l.p);
        let w = '', h = '';
        if (l.w) {
          const [ax] = proj(l.p.clone().add(new THREE.Vector3(-l.w / 2, 0, 0))), [bx] = proj(l.p.clone().add(new THREE.Vector3(l.w / 2, 0, 0)));
          w = `${Math.max(72, bx - ax)}px`;
          if (l.h) { const [, ay] = proj(l.p.clone().add(new THREE.Vector3(0, l.h / 2, 0))), [, by] = proj(l.p.clone().add(new THREE.Vector3(0, -l.h / 2, 0))); h = `${Math.max(72, by - ay)}px`; }
          else { const [, ay] = proj(l.p.clone().add(new THREE.Vector3(0, 0, -l.d / 2))), [, by] = proj(l.p.clone().add(new THREE.Vector3(0, 0, l.d / 2))); h = `${Math.max(72, by - ay)}px`; }
        }
        Object.assign(b.style, { left: `${x}px`, top: `${y}px`, width: w, height: h });
      });
    },
    /** Soru kartı, alt düğmeler ve sonuç paneli. */
    ui(S) {
      const p = G.spec(S), r = G.roundOf(S), ex = S.stage === 'example', type = p.type;
      const c = $('card'); c.hidden = false; c.textContent = '';
      el('h2', '', t(`g.${type}.title`, { n: S.lv + 1 }), c);
      const v = type === 'gates' ? {} : { x: r.x, y: r.y };
      el('p', '', t(`g.${type}.want`, v), c).dataset.gaGoal = '';
      const chips = el('div', 'have', null, c);
      el('span', 'rule', t(`g.${type}.rule`, v), chips);
      el('span', '', t(`g.stage.${S.stage}`), chips);
      if (type === 'gates' && !ex) el('span', '', t('g.gates.count', { done: Math.min(S.fork, r.forks.length), all: r.forks.length }), chips);
      if (S.stage === 'alone') el('span', '', t(p.need > 1 ? 'share.progress' : 'g.gates.clean', { done: Math.min(S.streak, p.need), need: p.need }), chips);
      let line = '', bad = false;
      if (ex) line = t(`g.${type}.example`, v);
      else if (S.screen === 'task') {
        if (type === 'gates') { if (S.miss) { line = t(`g.gates.miss.${S.miss.code}`, S.miss); bad = true; } else line = t('g.gates.do'); }
        else if (type === 'piers') line = S.put.every((k) => k >= 0) ? t('g.piers.check') : t(S.sel >= 0 ? 'g.piers.place' : 'g.piers.do');
        else if (type === 'lamps') line = t(S.part ? 'g.lamps.count' : 'g.lamps.do', { d: S.d });
        else line = t('g.planks.do');
      }
      if (line) {
        const e = el('p', bad ? 'now bad' : 'now', line, c);
        e.dataset.gaPrompt = ex ? 'anladim' : type === 'gates' ? 'kapi0' : type === 'piers' ? (S.put.every((k) => k >= 0) ? 'kontrol' : S.sel >= 0 ? 'isk2' : 'lev0') : type === 'planks' ? 'kur' : S.part ? 'getir' : 'dik';
      }
      if (S.hint && S.screen === 'task') el('p', 'hint', t(`g.${type}.hint`, type === 'gates' ? r.forks[S.fork] : v), c);

      const bar = $('bar'); bar.textContent = ''; bar.hidden = true;
      if (S.screen !== 'task') return;
      bar.hidden = false;
      if (ex) { button(t('g.got'), 'anladim', bar, 'go'); return; }
      if (type === 'planks' || type === 'lamps') {
        const count = type === 'lamps' && S.part;
        const less = button('−', 'az', bar, 'step'); less.setAttribute('aria-label', t('g.less')); less.disabled = S.val <= 1;
        const box2 = el('div', 'count', null, bar); el('b', '', String(S.val), box2); box2.append(t(count ? 'g.lamps.unitCount' : type === 'planks' ? 'g.planks.unit' : 'g.lamps.unit'));
        const more = button('+', 'cok', bar, 'step'); more.setAttribute('aria-label', t('g.more')); more.disabled = S.val >= 30;
        button(t(type === 'planks' ? 'g.planks.go' : count ? 'g.lamps.bring' : 'g.lamps.go'), type === 'planks' ? 'kur' : count ? 'getir' : 'dik', bar, 'go');
      }
      if (type === 'piers' && S.put.every((k) => k >= 0)) button(t('g.piers.go'), 'kontrol', bar, 'go');
      button(t('ui.hint'), 'ipucu', bar).disabled = S.hint;
    },
    resultText(S) {
      const p = G.spec(S), r = G.roundOf(S), res = S.result, type = p.type;
      if (res.ok) {
        const v = type === 'planks' ? { d: res.d, x: r.x, y: r.y, m: r.x / res.d, n: r.y / res.d } : type === 'lamps' ? { d: res.d, x: r.x, y: r.y, m: r.x / res.d + 1, n: r.y / res.d + 1, all: G.lampCount(r, res.d) }
          : type === 'piers' ? { x: r.x, y: r.y, list: res.list.join(', ') } : { n: res.forks };
        return [t(`g.${type}.good`), t(`g.${type}.why`, v)];
      }
      if (type === 'gates') return [t('g.gates.caught'), t(`g.gates.miss.${res.code}`, res)];
      const v = type === 'piers' ? { x: r.x, y: r.y, list: res.list.join(', '), bad: res.wrong.join(', ') }
        : { d: res.d, x: r.x, y: r.y, n: res.n, rx: r.x % res.d, ry: r.y % res.d, qx: Math.floor(r.x / res.d), qy: Math.floor(r.y / res.d), m: r.x / res.d + 1, k: r.y / res.d + 1 };
      return [t(`g.bad.${res.code}`), t(`g.why.${res.code}`, v)];
    },
    clear() { $('bar').textContent = ''; },
  };
  return api;
}
