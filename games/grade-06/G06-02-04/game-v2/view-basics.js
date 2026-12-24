// Kuvvet Arenası v2 — temel seviyeler L01–L08 3D istasyonları (YALNIZ GÖRÜNÜM; doğruluk rules/basics durumundan).
// İstasyonlar: pist (itme/çekme robotları, kızak/top, uygulama noktaları), vinç (dinamometre, araç masası, yükler),
// şema tahtası (ızgaralı yeşil tahta, blok oklar, ölçek çubukları), şekil tezgâhı (sünger, hamur, yay).
// Modeller: Kenney CC0 (arena.glb: crate-strong, vehicle-truck, block-snow-large, poles, flag); diğerleri kodla.
import * as THREE from 'three';
import { GEOM, COL, basicPoint, boardArrows, gridPoint, BOARD, DV, mvScale, mvX0, motorX, CREW_X } from './geom.js';

export function createBasics({ scene, make, chars, play, emit, segment, still }) {
  const root = new THREE.Group(); scene.add(root);
  const L = (c) => new THREE.MeshLambertMaterial({ color: c });
  const UP = new THREE.Vector3(0, 1, 0); const tv = new THREE.Vector3(); const tq = new THREE.Quaternion(); const ts = new THREE.Vector3(); const tm = new THREE.Matrix4(); const tc = new THREE.Color();
  const KB = window.KA_BASICS;
  // ------------------------------------------------ ortak: üstte görünen kuvvet oku (sandığın içinden geçse de görünür)
  const box = new THREE.BoxGeometry(1, 1, 1);
  const ovMat = new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true, opacity: 0.96 });
  const ov = new THREE.InstancedMesh(box, ovMat, 140); ov.count = 0; ov.renderOrder = 20; ov.frustumCulled = false; root.add(ov);
  const coneGeo = new THREE.ConeGeometry(0.17, 0.32, 14); coneGeo.translate(0, 0.16, 0);
  const ovCones = Array.from({ length: 6 }, () => { const c = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({ color: '#fff', depthTest: false, transparent: true })); c.renderOrder = 21; root.add(c); return c; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 8, 20), new THREE.MeshBasicMaterial({ color: '#e23b2e', depthTest: false })); ring.renderOrder = 22; root.add(ring);
  const ring2 = ring.clone(); ring2.material = new THREE.MeshBasicMaterial({ color: '#f0801c', depthTest: false }); root.add(ring2);
  let oi = 0, ci = 0;
  function ovBlock(p, sx, sy, sz, color) { if (oi >= ov.instanceMatrix.count) return; tv.set(...p); tq.identity(); tm.compose(tv, tq, ts.set(sx, sy, sz)); ov.setMatrixAt(oi, tm); ov.setColorAt(oi, tc.set(color)); oi++; }
  /** ok: başlangıç p (dünya), yön d (R/L/U/D/Z), n blok, renk */
  function ovArrow(p, d, n, color, S = 0.2) {
    const v = d === 'Z' ? [0, 0, -1] : [...DV[d], 0];
    for (let k = 0; k < n; k++) ovBlock([p[0] + v[0] * (k + 0.5) * S, p[1] + v[1] * (k + 0.5) * S, p[2] + v[2] * (k + 0.5) * S], v[0] ? S * 0.86 : 0.26, v[1] ? S * 0.86 : 0.26, v[2] ? S * 0.86 : 0.26, color);
    const c = ovCones[ci++]; if (!c) return; c.visible = n > 0; c.position.set(p[0] + v[0] * n * S, p[1] + v[1] * n * S, p[2] + v[2] * n * S); c.quaternion.setFromUnitVectors(UP, new THREE.Vector3(...v)); c.material.color.set(color);
  }
  // ------------------------------------------------ pist öğeleri
  const zone = new THREE.Group(); { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), new THREE.MeshBasicMaterial({ color: COL.target, transparent: true, opacity: 0.55 })); pl.rotation.x = -Math.PI / 2; pl.position.y = 0.02; zone.add(pl); const fl = make('flag'); if (fl) { fl.position.set(0, 0, -1.0); fl.scale.setScalar(1.5); zone.add(fl); } root.add(zone); }
  const zone2 = zone.clone(); root.add(zone2);
  const wall = make('block-snow-large') || new THREE.Mesh(box, L('#eef4f8')); wall.scale.set(0.9, 1.3, 1.6); root.add(wall);
  const post = make('poles') || new THREE.Mesh(box, L('#555')); post.scale.setScalar(1.6); root.add(post);
  const car = make('vehicle-truck') || new THREE.Mesh(box, L('#d33')); { const bb = new THREE.Box3().setFromObject(car); const s = 1.1 / ((bb.max.x - bb.min.x) || 1); car.scale.setScalar(s); car.rotation.y = Math.PI / 2; } root.add(car);
  // L28 günlük hayat araçları: düşük poligonlu, kodla kurulur (lisans gerektirmez); önü −z (araba ile aynı yön kuralı)
  const cyl = (r, h, c) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 10), L(c));
  const bike = (() => { const g = new THREE.Group(); const tire = new THREE.TorusGeometry(0.3, 0.05, 8, 20);
    for (const z of [-0.48, 0.48]) { const w = new THREE.Mesh(tire, L('#222831')); w.rotation.y = Math.PI / 2; w.position.set(0, 0.32, z); g.add(w); const hub = cyl(0.04, 0.12, '#c8ccd2'); hub.rotation.z = Math.PI / 2; hub.position.set(0, 0.32, z); g.add(hub); }
    const bar = (a, b, c = '#e8453c') => { const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b); const m = cyl(0.035, va.distanceTo(vb), c); m.position.copy(va).add(vb).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()); g.add(m); };
    bar([0, 0.32, 0.48], [0, 0.7, 0.05]); bar([0, 0.7, 0.05], [0, 0.72, -0.36]); bar([0, 0.72, -0.36], [0, 0.32, -0.48]); bar([0, 0.32, 0.48], [0, 0.36, 0]); bar([0, 0.36, 0], [0, 0.7, 0.05]); bar([0, 0.36, 0], [0, 0.72, -0.36]);
    bar([0, 0.72, -0.36], [0, 0.9, -0.4], '#555'); bar([-0.22, 0.92, -0.4], [0.22, 0.92, -0.4], '#333');
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.26), L('#333')); seat.position.set(0, 0.78, 0.08); g.add(seat);
    g.traverse((o) => { o.castShadow = true; }); root.add(g); return g; })();
  const cart = (() => { const g = new THREE.Group(); const M = L('#9fb3c8'); const rod = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M); m.position.set(x, y, z); g.add(m); };
    const W = 0.62, D = 0.9, H = 0.45, y0 = 0.42; for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) rod(0.04, H, 0.04, x, y0 + H / 2, z);
    for (const y of [y0, y0 + H / 2, y0 + H]) { rod(W, 0.03, 0.03, 0, y, -D / 2); rod(W, 0.03, 0.03, 0, y, D / 2); rod(0.03, 0.03, D, -W / 2, y, 0); rod(0.03, 0.03, D, W / 2, y, 0); }
    for (let k = 1; k < 5; k++) { rod(0.02, H, 0.02, -W / 2, y0 + H / 2, -D / 2 + k * D / 5); rod(0.02, H, 0.02, W / 2, y0 + H / 2, -D / 2 + k * D / 5); }
    const base = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), L('#7d8fa3')); base.position.set(0, y0, 0); g.add(base);
    const handle = cyl(0.03, W + 0.1, '#2f7fe0'); handle.rotation.z = Math.PI / 2; handle.position.set(0, y0 + H + 0.12, D / 2 + 0.12); g.add(handle); rod(0.03, 0.16, 0.03, -W / 2, y0 + H + 0.05, D / 2 + 0.06); rod(0.03, 0.16, 0.03, W / 2, y0 + H + 0.05, D / 2 + 0.06);
    for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) for (const z of [-D / 2 + 0.05, D / 2 - 0.05]) { const wh = cyl(0.08, 0.05, '#222831'); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.09, z); g.add(wh); rod(0.03, 0.26, 0.03, x, 0.25, z); }
    g.traverse((o) => { o.castShadow = true; }); root.add(g); return g; })();
  const lift = (() => { const g = new THREE.Group(); const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.7, 1.1), L('#c8ccd2')); cab.position.y = 0.85; g.add(cab);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.04), L('#7d8fa3')); door.position.set(0, 0.8, 0.56); g.add(door); const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.4, 0.05), L('#2a3440')); seam.position.set(0, 0.8, 0.58); g.add(seam);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 1.2), L('#e7b400')); top.position.y = 1.76; g.add(top); const cable = cyl(0.03, 3.2, '#333'); cable.position.y = 3.4; g.add(cable);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.03), L('#13324a')); sign.position.set(0, 1.58, 0.58); g.add(sign);
    g.traverse((o) => { o.castShadow = true; }); root.add(g); return g; })();
  const VEH = { car, cart, bike };
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d'); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8453c'; g.fillRect(i * 16, 0, 16, 32); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t }); })()); ball.castShadow = true; root.add(ball);
  const crate = make('crate-strong'); if (crate) { crate.scale.setScalar(1 / 0.6); root.add(crate); }
  const ropeGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 8); ropeGeo.translate(0, 0.5, 0);
  const ropes = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(ropeGeo, L('#c96b1a')); m.castShadow = true; root.add(m); return m; });
  const markGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.03, 12);
  const marks = new THREE.InstancedMesh(markGeo, new THREE.MeshBasicMaterial({ color: '#56606e' }), 30); marks.count = 0; marks.frustumCulled = false; root.add(marks);
  // tahmin/hedef izi (iz kartı, iz dedektifi): gerçek izin yanında ayrı renkte
  const pmarks = new THREE.InstancedMesh(markGeo, new THREE.MeshBasicMaterial({ color: '#ffb703' }), 30); pmarks.count = 0; pmarks.frustumCulled = false; root.add(pmarks);
  const dots = (im, pts) => { pts.forEach((p, n) => { tv.set(...p); tq.identity(); tm.compose(tv, tq, ts.set(1, 1, 1)); im.setMatrixAt(n, tm); }); im.count = pts.length; im.instanceMatrix.needsUpdate = true; };
  const rival = make('crate') || new THREE.Mesh(box, L('#b5773b')); rival.scale.setScalar(1 / 0.6); root.add(rival);
  const lanterns = Array.from({ length: 4 }, () => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.1, 10), L('#3a4652')); p.position.y = 0.55; g.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), new THREE.MeshBasicMaterial({ color: '#6b7785' })); b.position.y = 1.25; g.add(b); const h = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 14), L('#13324a')); h.position.y = 1.48; g.add(h); g.userData.b = b; root.add(g); return g; });
  // L25 düzenek parçaları: dinamometre (halatın üstünde), termometre, cetvel, kütle bloğu
  const partGauge = (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.6, 16), L('#f3f6f9')); b.rotation.z = Math.PI / 2; g.add(b); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.1, 16), L('#d63c3c')); r.rotation.z = Math.PI / 2; r.position.x = 0.22; g.add(r); root.add(g); return g; })();
  const partThermo = (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 12), L('#e9f3fb')); b.position.y = 0.75; g.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 10), L('#d42a2a')); c.position.set(0, 0.6, 0.05); g.add(c); const u = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), L('#d42a2a')); u.position.y = 0.2; g.add(u); root.add(g); return g; })();
  const partRuler = (() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.28), L('#f5d76e')); b.position.y = 0.05; g.add(b); for (let k = 0; k <= 10; k++) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, k % 5 ? 0.1 : 0.18), L('#333')); q.position.set(-0.75 + k * 0.15, 0.055, -0.04); g.add(q); } root.add(g); return g; })();
  // 171 vinç motorları + yük + platform
  const motors = Array.from({ length: 3 }, () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.5), L('#e7b400')); b.castShadow = true; g.add(b); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.34, 18), L('#3a4652')); d.rotation.x = Math.PI / 2; d.position.set(0, -0.32, 0.1); g.add(d); const k = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.36), L('#ffd23f')); k.position.copy(d.position); g.add(k); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#2bb673' })); lamp.position.set(0.28, 0.3, 0.15); g.add(lamp); g.userData = { d, k, lamp }; root.add(g); return g; });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.14, 0.3), L('#5b6b7a')); root.add(rail);
  const cargo = make('crate-strong') || new THREE.Mesh(box, L('#b5773b')); cargo.scale.setScalar(1.5); root.add(cargo);
  const plat = (() => { const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 1.1), L('#9b5d2e')); top.position.y = 2.05; top.castShadow = true; g.add(top); for (const x of [-0.8, 0.8]) for (const z of [-0.45, 0.45]) { const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.12), L('#7a4522')); l2.position.set(x, 1, z); g.add(l2); } root.add(g); return g; })();
  // ------------------------------------------------ vinç: dinamometreler (gövde, yay, kanca, yük) + araç masası
  const springGeo = (() => { const pts = []; for (let k = 0; k <= 160; k++) { const a = k / 160 * Math.PI * 2 * 9; pts.push(new THREE.Vector3(Math.cos(a) * 0.09, -k / 160, Math.sin(a) * 0.09)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.014, 6); })();
  function dynamo(sc = 1) {
    const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 20), L('#f3f6f9')); body.castShadow = true; g.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.12, 20), L('#d63c3c')); band.position.y = 0.35; g.add(band);
    const top = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 16), L('#3a4652')); top.position.y = 0.55; g.add(top);
    const sp = new THREE.Mesh(springGeo, L('#8a96a3')); sp.position.y = -0.45; g.add(sp); g.userData.spring = sp;
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 16, Math.PI * 1.4), L('#3a4652')); g.add(hook); g.userData.hook = hook;
    const load = new THREE.Group(); const lb = make('crate') || new THREE.Mesh(box, L('#b5773b')); lb.scale.setScalar(0.55); lb.position.y = -0.32; load.add(lb); g.add(load); g.userData.load = load;
    g.scale.setScalar(sc); root.add(g); return g;
  }
  const dyns = [dynamo(1.25), dynamo(1), dynamo(1)];
  const craneRope = new THREE.Mesh(ropeGeo, L('#3a4652')); root.add(craneRope);
  const tools = (() => {
    const g = new THREE.Group(); const table = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 1.1), L('#9b5d2e')); table.position.set(-0.0, 2.5, GEOM.CRANE_Z + 1.6); table.castShadow = true; g.add(table);
    for (const x of [-2.4, 2.4]) for (const z of [-0.45, 0.45]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 0.1), L('#7a4522')); lg.position.set(x, 1.25, GEOM.CRANE_Z + 1.6 + z); g.add(lg); }
    const items = [];
    { const r = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.16), L('#f5d76e')); r.add(b); for (let k = 0; k < 10; k++) { const tk = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.045, k % 5 ? 0.05 : 0.09), L('#333')); tk.position.set(-0.42 + k * 0.093, 0.005, -0.05); r.add(tk); } items.push(r); }
    { const r = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 10), new THREE.MeshLambertMaterial({ color: '#e9f3fb', transparent: true, opacity: 0.85 })); b.rotation.z = Math.PI / 2; r.add(b); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), L('#d42a2a')); bulb.position.x = -0.38; r.add(bulb); const col = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.35, 8), L('#d42a2a')); col.rotation.z = Math.PI / 2; col.position.x = -0.2; r.add(col); items.push(r); }
    { const r = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.25, 12), L('#6b7785')); base.position.y = 0.12; r.add(base); const beam = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.03, 0.05), L('#6b7785')); beam.position.y = 0.27; r.add(beam); for (const x of [-0.36, 0.36]) { const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.04, 16), L('#c9ced6')); pan.position.set(x, 0.18, 0); r.add(pan); } items.push(r); }
    { const r = dynamo(0.55); root.remove(r); r.rotation.z = Math.PI / 2; r.userData.load.visible = false; items.push(r); }
    items.forEach((r, i) => { const p = basicPoint({}, 'b.tool', i); r.position.set(p[0], 2.6, p[2]); g.add(r); });
    g.userData.items = items; root.add(g); return g;
  })();
  // ------------------------------------------------ şema tahtası
  const board = (() => {
    const g = new THREE.Group(); const W = BOARD.cols * BOARD.cell, H = BOARD.rows * BOARD.cell;
    const c = document.createElement('canvas'); c.width = 1000; c.height = 600; const x = c.getContext('2d');
    x.fillStyle = '#25543f'; x.fillRect(0, 0, 1000, 600); x.strokeStyle = 'rgba(235,245,235,0.28)'; x.lineWidth = 2;
    for (let i = 0; i <= BOARD.cols; i++) { x.beginPath(); x.moveTo(i * 50, 0); x.lineTo(i * 50, 600); x.stroke(); }
    for (let j = 0; j <= BOARD.rows; j++) { x.beginPath(); x.moveTo(0, j * 50); x.lineTo(1000, j * 50); x.stroke(); }
    for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; x.fillRect(Math.random() * 1000, Math.random() * 600, 3, 2); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map: tex })); face.position.set(...BOARD.c); face.position.z += 0.05; g.add(face);
    const wood = L('#8a5a2b'); const fr = (w, h, px, py) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.18), wood); b.position.set(BOARD.c[0] + px, BOARD.c[1] + py, BOARD.c[2]); b.castShadow = true; g.add(b); };
    fr(W + 0.4, 0.2, 0, H / 2 + 0.1); fr(W + 0.4, 0.2, 0, -H / 2 - 0.1); fr(0.2, H, -W / 2 - 0.1, 0); fr(0.2, H, W / 2 + 0.1, 0);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(W * 0.6, 0.06, 0.3), wood); tray.position.set(BOARD.c[0], BOARD.c[1] - H / 2 - 0.22, BOARD.c[2] + 0.18); g.add(tray);
    for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, BOARD.c[1] - H / 2, 0.16), wood); leg.position.set(BOARD.c[0] + sx * (W / 2 - 0.3), (BOARD.c[1] - H / 2) / 2, BOARD.c[2] - 0.05); g.add(leg); }
    const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), L('#5b3d20')); back.rotation.y = Math.PI; back.position.set(BOARD.c[0], BOARD.c[1], BOARD.c[2] - 0.06); g.add(back);
    root.add(g); return g;
  })();
  const bb = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ color: '#ffffff' }), 220); bb.count = 0; bb.frustumCulled = false; root.add(bb);
  const bCones = Array.from({ length: 8 }, () => { const c = new THREE.Mesh(coneGeo, L('#fff')); root.add(c); return c; });
  const miniBoxes = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(BOARD.cell * 3, BOARD.cell * 3, 0.06), new THREE.MeshBasicMaterial({ color: '#f5efe0', transparent: true, opacity: 0.9 })); root.add(m); return m; });
  let bi = 0, bci = 0;
  function bBlock(p, sx, sy, color) { if (bi >= bb.instanceMatrix.count) return; tv.set(...p); tq.identity(); tm.compose(tv, tq, ts.set(sx, sy, 0.07)); bb.setMatrixAt(bi, tm); bb.setColorAt(bi, tc.set(color)); bi++; }
  function bArrow(start, d, len, color, thick = 1) {
    const S = BOARD.cell; const [dx, dy] = DV[d]; const p0 = gridPoint(...start);
    for (let k = 0; k < len; k++) bBlock([p0[0] + dx * (k + 0.5) * S, p0[1] + dy * (k + 0.5) * S, p0[2]], dx ? S * 0.88 : 0.12 * thick, dy ? S * 0.88 : 0.12 * thick, color);
    const c = bCones[bci++]; if (!c) return; c.visible = len > 0; c.scale.setScalar(0.9); c.position.set(p0[0] + dx * len * S, p0[1] + dy * len * S, p0[2]); c.quaternion.setFromUnitVectors(UP, new THREE.Vector3(dx, dy, 0)); c.material.color.set(color);
  }
  // ------------------------------------------------ şekil tezgâhı: sünger, hamur, yay + baskı plakası
  const bench = (() => {
    const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.2), L('#9b5d2e')); t.position.set(0, 0.85, GEOM.LANE_Z); t.castShadow = true; g.add(t);
    for (const x of [-2.1, 2.1]) for (const z of [-0.45, 0.45]) { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.12), L('#7a4522')); lg.position.set(x, 0.42, GEOM.LANE_Z + z); g.add(lg); }
    const sponge = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.6), L('#f6d14a')); const clay = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), L('#c8643c')); const spr = new THREE.Mesh(springGeo, L('#8a96a3'));
    const items = [sponge, clay, spr]; items.forEach((o, i) => { o.castShadow = true; g.add(o); });
    const plates = items.map(() => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.7), L('#3a4652')); p.castShadow = true; g.add(p); return p; });
    g.userData = { items, plates }; root.add(g); return g;
  })();
  const pressT = {}; // eşya → basılma zamanı

  // ------------------------------------------------ yardımcılar
  const hideAll = () => { for (const o of [zone, zone2, wall, post, car, cart, bike, lift, ball, crate, tools, board, bench, craneRope, ring, ring2, rival, ...lanterns, partGauge, partThermo, partRuler, ...motors, rail, cargo, plat, ...dyns, ...ropes, ...ovCones, ...bCones, ...miniBoxes]) if (o) o.visible = false; ov.count = 0; bb.count = 0; marks.count = 0; pmarks.count = 0; ring.rotation.set(0, 0, 0); ring2.rotation.set(0, 0, 0); };
  hideAll();
  const KIDS = ['b1', 'b2', 'o1', 'o2'];
  function idleKids(except, spot) { let k2 = 0; for (const k of [...KIDS, 'b3', 'o3']) { if (except.includes(k)) continue; const c = chars[k]; if (!c) continue; if (k.endsWith('3')) { c.o.visible = false; continue; } c.o.visible = true; c.o.rotation.set(0, 0.15, 0); c.o.position.set(spot[0] + (k2 % 2) * 0.9 + (k2 > 1 ? 1.9 : 0), 0, spot[2] + (k2 % 2) * 0.3); if (!(c.until > performance.now())) play(c, 'idle'); k2++; } }
  function placeEce(p, rotY) { const e = chars.ece; if (!e) return; e.o.position.set(...p); e.o.rotation.set(0, rotY, 0); }
  const lean = (c, x) => { c.o.rotation.order = 'YXZ'; c.o.rotation.x = x; };
  const robKey = (j) => (j ? 'o1' : 'b1');

  // ------------------------------------------------ hareket benzetimi (pist): itme/çekme ve kuvvetin etkileri
  /** Etki görevi: nesne v0 ile gider; kuvvet tf süre uygulanır (durdurma: duruncaya dek); yana kuvvet z'de. */
  function effPath(s, f, t) {
    const v0 = s.v0, sgn = Math.sign(v0) || 1; const a = 1.3; const x0 = s.goal === 'start' ? -2 : -sgn * 3.2;
    const ax = f === 'R' ? a : f === 'L' ? -a : 0; const az = f === 'Z' ? -1.6 : 0;
    const tf = s.goal === 'stop' ? 99 : s.goal === 'slower' ? 0.9 : s.goal === 'turn' ? 1.0 : 1.3;
    let x = x0, z = 0, vx = v0, vz = 0; const dt = 1 / 60;
    for (let k = 0, n = Math.round(t / dt); k < n; k++) {
      const on = k * dt < tf; let axx = on ? ax : 0;
      if (s.goal === 'stop' && on && Math.sign(vx) !== Math.sign(v0) && f !== (v0 > 0 ? 'R' : 'L')) { vx = 0; axx = 0; }
      vx += axx * dt; vz += (on ? az : 0) * dt; x += vx * dt; z += vz * dt;
      if (Math.abs(x) > 6.2) { x = Math.sign(x) * 6.2; vx = 0; } if (z < -2.6) { z = -2.6; vz = 0; }
    }
    return { x, z, vx, vz };
  }
  const effStart = (s) => (s.goal === 'start' ? -2 : -(Math.sign(s.v0) || 1) * 3.2);
  function ppPath(s, st, t, ok) {
    const dirs = st.r.map((r) => (r.side === s.wall ? 0 : KB.ppDir(r))); const n = dirs.reduce((a, b) => a + b, 0);
    const blocked = s.wall && Math.sign(n) === (s.wall === 'L' ? -1 : 1);
    const x = 0.5 * 0.9 * n * t * t; return Math.max(blocked ? -0.35 : -4.6, Math.min(blocked ? 0.35 : 4.6, x));
  }

  // ------------------------------------------------ çizim
  function frame(m, now, run, tRun) {
    hideAll(); oi = 0; ci = 0; bi = 0; bci = 0;
    const B = m.basic; const s = B.s; const st = B.state; const C = GEOM.crate.x; const c0 = C.c;
    const res = B.result && B.result.si === B.si ? B.result : null; const sh = res && res.snap ? res.snap : st; // koşuda değerlendirilen durum
    const t = run ? tRun : 0;
    for (const k of ['b3', 'o3']) if (chars[k]) chars[k].o.visible = false;
    if (B.station === 'lane') {
      if (s.t === 'pp') {
        const d = run ? ppPath(s, sh, t, res && res.ok) : 0; const cx = c0[0] + d;
        if (crate) { crate.visible = true; crate.position.set(cx, 0, c0[2]); }
        zone.visible = true; zone.position.set(...basicPoint(m, 'b.zone', 0, s.target));
        if (s.wall) { wall.visible = true; wall.position.set(c0[0] + (s.wall === 'L' ? -1 : 1) * 1.05, 0, c0[2]); }
        const used = [];
        sh.r.forEach((r, j) => {
          const k = robKey(j); const c = chars[k]; if (!c) return; used.push(k); c.o.visible = true;
          if (!r.side) { c.o.position.set(-0.9 + j * 1.8, 0, c0[2] + 2.0); c.o.rotation.set(0, Math.PI, 0); play(c, 'idle'); return; }
          const sx = r.side === 'L' ? -1 : 1; const blockedBy = r.side === s.wall;
          const dist = blockedBy ? 1.9 : r.mode === 'push' ? C.h + 0.36 : r.mode === 'pull' ? 2.1 : 1.2;
          const rx = (r.mode === 'push' && !blockedBy ? cx : r.mode === 'pull' ? cx : c0[0]) + sx * dist;
          c.o.position.set(rx, 0, c0[2] + (j && sh.r[0].side === r.side ? 0.45 : 0)); c.o.rotation.set(0, -sx * Math.PI / 2, 0);
          const active = r.mode && !blockedBy; play(c, active ? 'holding-both' : 'idle'); lean(c, active ? (r.mode === 'push' ? 0.28 : -0.2) : 0);
          if (r.mode === 'pull' && !blockedBy) { const rp = ropes[j]; segment(rp, [cx + sx * C.h, 0.55, c0[2]], [rx - sx * 0.25, 0.72, c0[2]]); rp.visible = true; }
          if (active) { const app = [cx + sx * C.h, 0.3, c0[2] + 0.58]; /* sandığın ön yüzünde, bacak hizasında: oyuncunun başını örtmez */ const dir = KB.ppDir(r) > 0 ? 'R' : 'L'; ovArrow(app, dir, 5, j ? COL.neg : COL.pos); const rg = j ? ring2 : ring; rg.visible = true; rg.position.set(app[0], app[1], app[2]); }
        });
        idleKids(used, [-2.4, 0, -4.9]); placeEce([3.4, 0, GEOM.LANE_Z - 3.2], -0.25);
        if (run) trail(run, (tt) => [c0[0] + ppPath(s, sh, tt), 0.02, c0[2] - 0.7], t);
        return;
      }
      if (s.t === 'eff') {
        const obj = B.obj === 'ball' ? ball : car; obj.visible = true; const f = sh.f;
        const p = run ? effPath(s, f, t) : { x: effStart(s), z: 0, vx: s.v0, vz: 0 };
        const y = B.obj === 'ball' ? 0.42 : 0; obj.position.set(p.x, y, c0[2] + p.z);
        if (B.obj === 'ball') { ball.rotation.z = -p.x / 0.42; } else if (Math.hypot(p.vx, p.vz) > 0.05) car.rotation.y = Math.atan2(-p.vx, -p.vz); // modelin önü −z
        else car.rotation.y = Math.PI / 2 * (s.v0 < 0 ? 1 : -1);
        if (s.goal === 'start') { zone.visible = true; zone.position.set(...basicPoint(m, 'b.zone', 0, s.zone)); }
        if (s.goal === 'turn') { zone2.visible = true; zone2.position.set(effStart(s) + Math.sign(s.v0) * 4.6, 0.05, c0[2] - 2.3); }
        // hareket izi (kuvvetten önce): eşit aralıklı noktalar = sabit hız; hız oku yeşil
        if (!run && s.v0) { let n = 0; for (let k = 1; k <= 4; k++) { tv.set(p.x - Math.sign(s.v0) * k * 0.55, 0.02, c0[2] - 0.65); tq.identity(); tm.compose(tv, tq, ts.set(1, 1, 1)); marks.setMatrixAt(n++, tm); } marks.count = n; marks.instanceMatrix.needsUpdate = true; ovArrow([p.x, 1.25, c0[2]], s.v0 > 0 ? 'R' : 'L', Math.round(Math.abs(s.v0) * 3), '#3cb371', 0.18); }
        if (f && !run) ovArrow([p.x + (f === 'R' ? 0.55 : f === 'L' ? -0.55 : 0), 0.55, c0[2] - (f === 'Z' ? 0.5 : 0)], f, 5, COL.pos);
        if (run) trail(run, (tt) => { const q = effPath(s, f, tt); return [q.x, 0.02, c0[2] + q.z - 0.65]; }, t);
        idleKids([], [-2.4, 0, -4.9]); placeEce([3.4, 0, GEOM.LANE_Z - 3.2], -0.25);
        return;
      }
      if (s.t === 'sort' && B.motion) { // L25: rozet kutusuna konan parça düzenekte gerçekten yerine takılır
        const inn = (it) => sh.s[it] === 'use'; const used = []; const isCar = s.items.includes('car');
        if (isCar) {
          if (inn('car')) { car.visible = true; car.position.set(0, 0, c0[2]); car.rotation.y = -Math.PI / 2; }
          if (inn('track')) for (let k = 0; k <= 10; k++) ovBlock([-5 + k, 0.03, c0[2] + 0.8], 0.06, 0.02, k % 5 ? 0.25 : 0.45, '#13324a');
          if (inn('rope')) { const c = chars.b1; if (c) { used.push('b1'); c.o.visible = true; c.o.position.set(2.7, 0, c0[2]); c.o.rotation.set(0, -Math.PI / 2, 0); play(c, 'holding-both'); lean(c, -0.1); } segment(ropes[0], [0.55, 0.55, c0[2]], [2.45, 0.72, c0[2]]); ropes[0].visible = true; }
          if (inn('dyn')) { partGauge.visible = true; partGauge.position.set(1.5, inn('rope') ? 0.63 : 0.15, c0[2]); }
          if (inn('thermo')) { partThermo.visible = true; partThermo.position.set(-2.2, 0, c0[2]); }
          if (inn('ruler2')) { partRuler.visible = true; partRuler.position.set(-2.4, 0, c0[2]); }
        } else { car.visible = true; car.position.set(0, 0, c0[2]); car.rotation.y = -Math.PI / 2; const c = chars.b1; if (c) { used.push('b1'); c.o.visible = true; c.o.position.set(2.3, 0, c0[2]); c.o.rotation.set(0, -Math.PI / 2, 0); play(c, 'holding-both'); lean(c, -0.1); } segment(ropes[0], [C.h, 0.55, c0[2]], [2.05, 0.72, c0[2]]); ropes[0].visible = true; ovArrow([0.9, 1.35, c0[2]], 'R', sh.s.force === 'change' ? 4 + Math.round(2 * Math.sin(now / 500)) : 4, COL.pos, 0.2); }
        idleKids(used, [-2.4, 0, -4.9]); placeEce([3.4, 0, GEOM.LANE_Z - 3.2], -0.25);
        return;
      }
      if (s.t === 'plan') { // kuvvet planı: her an bir net kuvvet; sonra bileşke 0
        car.visible = true; const p = run ? KB.planPath(s, sh.p, t) : { x: s.x0, v: s.v0 }; focusX = run ? p.x * 0.6 : 0;
        car.position.set(p.x, 0, c0[2]); let face = p.v; for (let q = t; q > 0 && Math.abs(face) < 0.05; q -= 0.1) face = KB.planPath(s, sh.p, q).v; if (Math.abs(face) < 0.05) face = s.v0; // duran araba son gittiği yöne bakar
         car.rotation.y = (face < 0 ? 1 : -1) * Math.PI / 2;
        const k = Math.floor(t / KB.SEG); const now1 = run && k < s.n ? sh.p[k] : null;
        if (now1 === 'R' || now1 === 'L') ovArrow([p.x + (now1 === 'R' ? 0.6 : -0.6), 1.35, c0[2]], now1, 6, COL.net, 0.17);
        if (!run) ovArrow([p.x, 1.75, c0[2]], s.v0 > 0 ? 'R' : 'L', 4, '#2bb673', 0.16);
        const at = (P) => (tt) => [KB.planPath(s, P, tt).x, 0.03, c0[2] + 0.95];
        if (s.goal === 'match') { const q = []; for (let i = 0; i <= 9; i++) { const w = at(s.sol)(i * 0.3); q.push([w[0], 0.03, c0[2] + 1.3]); if (i % 3 === 0) ovBlock([w[0], 0.02, c0[2] + 1.3], 0.05, 0.02, 0.7, COL.net); } dots(pmarks, q); } // mor çizgi: an sınırı
        else { zone.visible = true; zone.position.set(KB.planPath(s, s.sol, s.n * KB.SEG).x, 0.02, c0[2]); }
        if (run) trail(run, at(sh.p), t);
        idleKids([], [-2.4, 0, -4.9]); placeEce([3.4, 0, GEOM.LANE_Z - 3.2], -0.25);
        return;
      }
      if (s.t === 'crew') { // kadro: bağlanan oyuncu ipi çeker, bağlanmayan kenarda bekler
        const sumC = KB.crewSum(s, sh); const Lf = s.fixL.reduce((a, b) => a + b, 0); const x = run ? KB.mvPath(s, sumC - Lf, t).x : 0; focusX = x;
        if (crate) { crate.visible = true; crate.position.set(x, 0, c0[2]); }
        const used = []; let ri = 0;
        const pull = (k, wx, sx, dz) => { const c = chars[k]; if (!c) return; c.o.position.set(wx, 0, c0[2] + dz); c.o.rotation.set(0, -sx * Math.PI / 2, 0); play(c, 'holding-both'); lean(c, -0.2); const rp = ropes[ri++]; if (rp) { segment(rp, [x + sx * C.h, 0.55, c0[2] + dz], [wx - sx * 0.25, 0.72, c0[2] + dz]); rp.visible = true; } };
        s.pool.forEach((_, i) => { const k = ['b1', 'b2', 'b3'][i]; const c = chars[k]; if (!c) return; used.push(k); c.o.visible = true; if (sh.c[i]) pull(k, x + CREW_X[i], 1, [0, 0.28, -0.28][i]); else { c.o.position.set(CREW_X[i], 0, c0[2] - 1.5); c.o.rotation.set(0, 0, 0); play(c, 'idle'); lean(c, 0); } });
        s.fixL.forEach((_, i) => { const k = ['o1', 'o2'][i]; used.push(k); if (chars[k]) chars[k].o.visible = true; pull(k, x - 2.3 - i * 0.95, -1, i ? 0.28 : 0); });
        const sc2 = 0.18; let ox = 0.62; s.pool.forEach((n, i) => { if (!sh.c[i]) return; ovArrow([x + ox, 1.25, c0[2]], 'R', n, i % 2 ? COL.pos2 : COL.pos, sc2); ox += n * sc2; }); ox = 0.62; s.fixL.forEach((n, i) => { ovArrow([x - ox, 1.25, c0[2]], 'L', n, i ? COL.neg2 : COL.neg, sc2); ox += n * sc2; });
        if (run) trail(run, (tt) => [KB.mvPath(s, sumC - Lf, tt).x, 0.03, c0[2] + 0.95], t);
        idleKids(used, [-2.4, 0, -4.9]); placeEce([-3.4, 0, GEOM.LANE_Z - 3.2], 0.25);
        return;
      }
      if (s.t === 'mv' || s.t === 'cut' || B.motion) { // L18–L29: hareket deneyi / fren / kayıt adımları (aynı pist)
        const isCar = !!VEH[B.obj]; const veh = VEH[B.obj]; const obj = isCar ? veh : crate; if (obj) obj.visible = true;
        const sc = mvScale(s); const mvx = s.t === 'mv'; const cut = s.t === 'cut';
        const [R, L] = mvx ? KB.sides(s, sh) : cut ? (s.v0 > 0 ? [0, s.f] : [s.f, 0]) : [0, 0];
        const p = mvx ? (run ? KB.mvPath(s, R - L, t) : { x: mvX0(s), v: (s.v0 || 0) * KB.V0 }) : cut ? (run ? KB.cutPath(s, sh.k, t) : { x: mvX0(s), v: s.v0 * KB.VC }) : { x: 0, v: 0 };
        const on = cut ? !run || t < sh.k * KB.TICK : true; // fren kuvveti kesilene dek
        focusX = run && (mvx || cut) ? p.x : 0; // kamera koşudaki cismi izler
        if (obj) { obj.position.set(p.x, 0, c0[2]); if (isCar) veh.rotation.y = ((p.v || s.v0 || 1) < 0 ? 1 : -1) * Math.PI / 2; } // modelin önü −z: sağa giderken −90°
        // takımlar: sağ (mavi) çocuk sağdan, sol (turuncu) çocuk soldan halatla çeker; kuvvet yoksa kenarda bekler
        const used = [];
        const pushMode = B.obj === 'cart' || B.obj === 'bike'; // günlük hayat: ileri kuvvet = arkadan itme, geri kuvvet = direnç (çocuk çekmez, yalnız ok)
        const parts = (j) => { if (cut) return [j ? L : R].filter((n) => n); const fx = (j ? s.fixL : s.fixR) || []; const own = (s.adj || []).includes(j) ? sh.v[j] : 0; return [...fx, own].filter((n) => n > 0); }; // her kuvvetin bir oyuncusu var (4 N + 6 N = iki oyuncu)
        let ri = 0;
        [[R, ['b1', 'b2', 'b3'], 1], [L, ['o1', 'o2', 'o3'], -1]].forEach(([F, ks, sx], j) => {
          if (pushMode && j === 1) return; const ps = parts(j); const k0 = ks[0]; const c = chars[k0]; if (!c) return;
          if (pushMode && F && on) { used.push(k0); c.o.visible = true; const bx = p.x - (B.obj === 'cart' ? 0.95 : 0.85); c.o.position.set(bx, 0, c0[2]); c.o.rotation.set(0, Math.PI / 2, 0); play(c, 'holding-both'); lean(c, 0.25); return; }
          if (s.rival != null && !F) return; // ikinci kulvarda sandık var: boş oyuncu tribünde bekler
          if (!F || !on) { used.push(k0); c.o.visible = true; c.o.position.set(p.x + sx * 2.6, 0, c0[2] - 1.7); c.o.rotation.set(0, 0, 0); play(c, 'idle'); lean(c, 0); return; }
          ps.forEach((_, q) => { const q0 = chars[ks[q]]; if (!q0) return; used.push(ks[q]); q0.o.visible = true; const dz = [0, 0.28, -0.28][q]; const rx = p.x + sx * (2.3 + q * 0.95); q0.o.position.set(rx, 0, c0[2] + dz); q0.o.rotation.set(0, -sx * Math.PI / 2, 0); play(q0, 'holding-both'); lean(q0, -0.2);
            const rp = ropes[ri++]; if (rp) { segment(rp, [p.x + sx * C.h, 0.55, c0[2] + dz], [rx - sx * 0.25, 0.72, c0[2] + dz]); rp.visible = true; } });
        });
        if (on && (mvx || cut)) { const ox = isCar ? 1.0 : 0.62, oy = isCar ? 1.35 : 1.1, S2 = cut ? 0.2 : 0.12; // fren oku arabanın dışında ve üstünde: görünür
          [[R, 'R', 1, COL.pos, COL.pos2], [L, 'L', -1, COL.neg, COL.neg2]].forEach(([F, dr, sx, ca, cb], j) => { if (!F) return; let off = 0; parts(j).forEach((n, q) => { const nb = Math.max(1, Math.round(n * (cut ? 0.2 : sc) / S2)); ovArrow([p.x + sx * (ox + off), oy, c0[2]], dr, nb, q % 2 ? cb : ca, S2); off += nb * S2; }); }); }
        // meydan okumalar: fener ritmi (sabit hız) ve sandık yarışı (rakibin bileşkesi 4 N)
        if (s.chal === 'beat') lanterns.forEach((g, k) => { const tk = (k + 1) * 0.6; g.visible = true; g.position.set(KB.mvPath(s, 0, tk).x, 0, c0[2] - 1.7); const lit = run && t >= tk; g.userData.b.material.color.set(lit ? '#ffd23f' : '#8795a3'); g.userData.b.scale.setScalar(lit ? 1.35 + 0.25 * Math.max(0, 1 - (t - tk) * 3) : 1); });
        if (s.rival != null) { const rx = run ? KB.mvPath(s, s.rival, t).x : 0; rival.visible = true; rival.position.set(rx, 0, c0[2] - 2.1); ovArrow([rx + 0.62, 0.75, c0[2] - 2.1], 'R', s.rival, COL.net, 0.18); if (run) dots(pmarks, Array.from({ length: Math.floor(t / 0.3) }, (_, i) => [KB.mvPath(s, s.rival, (i + 1) * 0.3).x, 0.03, c0[2] - 1.3])); }
        // iz tahmini (L23): seçilen iz kartı pistte sarı noktalarla; koşunca gerçek iz yanında belirir
        if (s.trail && sh.f) { const v = { faster: 5, const: 0, slower: -2.4 }[sh.f]; dots(pmarks, Array.from({ length: sh.f === 'rest' ? 2 : 9 }, (_, i) => { const w = sh.f === 'rest' ? mvX0(s) + s.v0 * 0.18 * (i + 1) : KB.mvPath(s, v * s.v0, (i + 1) * 0.3).x; return [w, 0.03, c0[2] + 1.3]; })); }
        // başlangıç hareketi: eşit aralıklı iz (sabit hız) + yeşil hız oku; koşuda 0,3 sn iz noktaları
        if (!run && s.v0 && (mvx || cut)) { let n = 0; for (let k = 1; k <= 4; k++) { tv.set(p.x - Math.sign(s.v0) * k * (cut ? KB.VC : KB.V0) * KB.TICK, 0.03, c0[2] + 0.95); tq.identity(); tm.compose(tv, tq, ts.set(1, 1, 1)); marks.setMatrixAt(n++, tm); } marks.count = n; marks.instanceMatrix.needsUpdate = true; ovArrow([p.x, 1.75, c0[2]], s.v0 > 0 ? 'R' : 'L', 4, '#2bb673', 0.16); }
        if (cut) { // zaman çentikleri (kesme anı): koşu yolu üzerinde, seçili çentik kırmızı halka
          for (let k = 1; k <= KB.MAXK; k++) ovBlock([KB.tickX(k), 0.06, c0[2] + 2.0], 0.08, 0.05, 0.5, '#13324a'); // zaman şeridi (çentik = 0,3 sn)
          ovBlock([0, 0.04, c0[2] + 2.0], 9.4, 0.02, 0.06, '#13324a');
          if (sh.k) { ring.visible = true; ring.position.set(KB.tickX(sh.k), 0.08, c0[2] + 2.0); ring.rotation.x = Math.PI / 2; }
          if (run) { const k = Math.min(KB.MAXK, t / KB.TICK); ring2.visible = true; ring2.position.set(KB.tickX(Math.max(1, k)), 0.1, c0[2] + 2.0); ring2.rotation.x = Math.PI / 2; } // geçen zaman
          if (s.goal === 'stop') { zone.visible = true; zone.position.set(KB.cutPath(s, s.stopAt, 9).x, 0.02, c0[2]); }
        }
        if (run && (mvx || cut)) trail(run, (tt) => [(mvx ? KB.mvPath(s, R - L, tt) : KB.cutPath(s, sh.k, tt)).x, 0.03, c0[2] + 0.95], t); // iz önde: kamera görür
        idleKids(used, [-2.4, 0, -4.9]); placeEce([s.rival != null ? -4.2 : 3.4, 0, GEOM.LANE_Z - 3.2], s.rival != null ? 0.25 : -0.25);
        return;
      }
      if (s.t === 'pt') {
        const isCar = B.obj === 'car'; if (isCar) { car.visible = true; car.position.set(c0[0], 0, c0[2]); car.rotation.y = Math.PI / 2; } else if (crate) { crate.visible = true; crate.position.set(c0[0], 0, c0[2]); }
        const used = []; const sc = s.scene || '';
        const robot = (k, side, mode, j) => { const c = chars[k]; if (!c) return; used.push(k); c.o.visible = true; const sx = side === 'L' ? -1 : 1; const dist = mode === 'push' ? C.h + 0.36 : 2.1; c.o.position.set(c0[0] + sx * dist, 0, c0[2]); c.o.rotation.set(0, -sx * Math.PI / 2, 0); play(c, 'holding-both'); lean(c, mode === 'push' ? 0.28 : -0.2); if (mode === 'pull') { segment(ropes[j], [c0[0] + sx * C.h, 0.55, c0[2]], [c0[0] + sx * (dist - 0.25), 0.72, c0[2]]); ropes[j].visible = true; } };
        if (sc === 'push') robot('b1', 'L', 'push', 0);
        if (sc === 'rope') robot('b1', s.ok[0], 'pull', 0);
        if (sc === 'two') { robot('b1', 'L', 'push', 0); robot('o1', s.ok[1] === 'T' ? 'R' : 'R', s.dir[1] === 'R' ? 'pull' : 'push', 1); }
        sh.pt.forEach((p, j) => {
          if (!p) return; const fp = basicPoint(m, 'b.face', 0, p); const app = [fp[0], fp[1] + (p === 'C' ? 0 : 0.0), fp[2] - 0.5 * (p === 'T' ? 0 : 1)];
          const rg = j ? ring2 : ring; rg.visible = true; rg.position.set(...app);
          const d = s.dir ? sh.dir[j] : 'R'; if (d) ovArrow(app, d, 5, j ? COL.neg : COL.pos);
        });
        idleKids(used, [-2.4, 0, -4.9]); placeEce([3.4, 0, GEOM.LANE_Z - 3.2], -0.25);
        return;
      }
    }
    if (B.station === 'bench') {
      bench.visible = true; const { items, plates } = bench.userData; const names = ['sponge', 'clay', 'spring'];
      names.forEach((nm, i) => {
        const o = items[i]; o.visible = true; const p = basicPoint(m, 'b.bench', i); const pressed = (sh.p || []).includes(nm) || (B.si > 0);
        if (pressed && !pressT[nm]) pressT[nm] = now; if (!pressed) delete pressT[nm];
        const age = pressT[nm] ? (still() ? 9 : (now - pressT[nm]) / 1000) : 9; const down = pressT[nm] ? (age < 0.5 ? age / 0.5 : age < 1.1 ? 1 : age < 1.6 ? 1 - (age - 1.1) / 0.5 : 0) : 0;
        const keep = nm === 'clay' && pressT[nm] ? Math.min(1, age / 0.5) : 0; const sq = nm === 'clay' ? Math.max(down, keep) : down;
        const baseY = 0.92; const H = nm === 'sponge' ? 0.5 : nm === 'clay' ? 0.64 : 0.6;
        const sy = 1 - 0.55 * sq; const sxz = nm === 'clay' ? 1 + 0.45 * sq : nm === 'sponge' ? 1 + 0.12 * sq : 1;
        if (nm === 'spring') { o.scale.set(1.6, H * sy, 1.6); o.position.set(p[0], baseY + H * sy, p[2]); } else { o.scale.set(sxz, sy, sxz); o.position.set(p[0], baseY + (H * sy) / 2, p[2]); }
        plates[i].visible = true; plates[i].position.set(p[0], baseY + H * (1 - 0.55 * down) + 0.06 + (1 - down) * 0.5, p[2]);
      });
      idleKids([], [-2.4, 0, -4.9]); placeEce([3.2, 0, GEOM.LANE_Z - 0.6], -0.6);
      return;
    }
    if (B.station === 'crane' && s.t === 'lift') { // 171: seçilen motor ipi çeker; yük yalnız motor > ağırlık ise platformdan kalkar
      const z = GEOM.CRANE_Z + 0.35; const h = run ? KB.liftPath(s, sh.m || 0, t) : 0; const y = 2.12 + h; const sel = s.opts.indexOf(sh.m);
      rail.visible = true; rail.position.set(0, 7.05, z); plat.visible = true; plat.position.set(0, 0, z); cargo.visible = true; cargo.position.set(0, y, z);
      motors.forEach((g, i) => { g.visible = true; const strain = run && i === sel && !h ? Math.sin(now / 30) * 0.02 : 0; g.position.set(motorX(s, sh, i) + strain, 6.7, z); g.scale.setScalar(i === sel ? 1.15 : 0.9); g.userData.k.rotation.z = i === sel ? -h * 4 : 0; g.userData.lamp.material.color.set(run && i === sel ? (h ? '#2bb673' : '#e23b2e') : '#8795a3'); });
      if (sel >= 0) { craneRope.visible = true; segment(craneRope, [0, 6.3, z], [0, y + 0.9, z]); ovArrow([0.62, y + 0.5, z + 0.5], 'U', Math.round(sh.m / 10), COL.pos, 0.13); }
      ovArrow([-0.62, y + 0.4, z + 0.5], 'D', Math.round(s.weight / 10), COL.neg, 0.13);
      idleKids([], [1.6, 0, GEOM.CRANE_Z + 1.2]); placeEce([-2.1, 0, GEOM.CRANE_Z + 1.9], 0.4);
      return;
    }
    if (B.station === 'crane') {
      const sc = s.scene || s.t; const caps = s.caps || null; const n = caps ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const g = dyns[i]; g.visible = true; const p = basicPoint(m, 'b.dyn', i); g.position.set(...p);
        const val = readingOf(m, i, run, t); const ext = 0.12 + Math.min(caps ? caps[i] * 1.06 : 30, val) * (caps ? 0.9 / caps[i] : 0.065);
        g.userData.spring.scale.set(1, ext, 1); g.userData.hook.position.y = -0.45 - ext - 0.06; g.userData.load.position.y = -0.45 - ext - 0.12;
        g.userData.load.visible = loadOn(m, i, run, t);
        if (n === 1) { craneRope.visible = true; segment(craneRope, [0, GEOM.CRANE_TOP, GEOM.CRANE_Z + 0.35], [p[0], p[1] + 0.62 * 1.25, p[2]]); }
        if (caps && run && res && i === capIndex(sh) && val >= caps[i] && !still() && Math.floor(now / 160) % 2) g.userData.spring.material.color?.set('#e23b2e'); else g.userData.spring.material.color?.set('#8a96a3');
      }
      if (caps) { craneRope.visible = true; segment(craneRope, [0, GEOM.CRANE_TOP, GEOM.CRANE_Z + 0.35], [0, 7.2, GEOM.CRANE_Z + 0.35]); }
      if (sc === 'tools') { tools.visible = true; tools.userData.items.forEach((it, i) => { const sel = sh.o === s.opts[i]; it.position.y = 2.6 + (sel ? 0.12 + Math.sin(now / 300) * 0.03 : 0); }); }
      idleKids([], [1.2, 0, GEOM.CRANE_Z + 1.2]); placeEce([-2.1, 0, GEOM.CRANE_Z + 1.9], 0.4);
      return;
    }
    if (B.station === 'board') {
      board.visible = true; if (B.obj === 'elevator') { lift.visible = true; lift.position.set(BOARD.c[0] + (BOARD.cols * BOARD.cell) / 2 + 1.2, 0, BOARD.c[2] - 0.2); } /* asansör görevi: kabin tahtanın yanında */ const layout = boardArrows(s);
      if (s.t === 'arrow') sh.a.forEach((a, j) => {
        const Lj = layout[j]; const A = s.arrows[j]; const start = Lj.start || (a.pt ? Lj.pts[a.pt] : null);
        if (s.pts) for (const k of ['L', 'R']) { const q = gridPoint(...Lj.pts[k]); bBlock(q, 0.1, 0.1, a.pt === k ? '#ffd23f' : '#cfd8cf'); }
        if (s.pts) { const mb = miniBoxes[0]; mb.visible = true; const q = gridPoint(10, 6); mb.position.set(q[0], q[1], q[2] - 0.02); mb.scale.set(1.33, 1, 1); }
        if (start && a.d && a.len) bArrow(start, a.d, Math.min(a.len, room(start, a.d)), A.fixed ? '#cfd8cf' : res && !res.ok && run ? COL.bad : j ? COL.neg : COL.pos);
        if (start) bBlock(gridPoint(...start), 0.13, 0.13, '#ffffff');
      });
      for (const [j, Lj] of layout.entries()) if (s.t !== 'arrow' && Lj.d) {
        const focus = s.focus && s.focus - 1 === j; const sel = s.t === 'sort' && sh.s && sh.s[s.items[j]];
        bArrow(Lj.start, Lj.d, Lj.len, focus ? '#ffd23f' : sel ? '#9fb2a4' : s.t === 'count' ? COL.pos : '#f2f2ea', focus ? 1.4 : 1);
        bBlock(gridPoint(...Lj.start), 0.13, 0.13, '#ffffff');
      }
      if (s.t === 'count') { const n = Math.min(sh.v, 5); for (let k = 0; k < n; k++) { const a = gridPoint(2 + k * s.unit, 5.4); for (let q = 0; q < s.unit; q++) bBlock([a[0] + (q + 0.5) * BOARD.cell, a[1], a[2]], BOARD.cell * (q === s.unit - 1 ? 0.7 : 0.95), 0.16, k % 2 ? '#b48be8' : COL.target); } }
      if (s.scene === 'diagrams') ['d1', 'd2', 'd3'].forEach((dname, i) => {
        const cx = 3.5 + i * 6.5, cy = 6; const mb = miniBoxes[i]; mb.visible = true; const q = gridPoint(cx, cy); mb.position.set(q[0], q[1], q[2] - 0.02); mb.scale.set(1, 1, 1);
        bBlock(gridPoint(cx - 1.5, cy), 0.16, 0.16, '#e23b2e'); // robotun eli (temas noktası)
        const st0 = dname === 'd1' ? [cx + 1.5, cy] : dname === 'd2' ? [cx - 1.5, cy] : [cx - 1.5, cy + 3]; bArrow(st0, 'R', 3, sh.o === dname ? '#ffd23f' : '#f2f2ea');
      });
      bb.count = bi; bb.instanceMatrix.needsUpdate = true; if (bb.instanceColor) bb.instanceColor.needsUpdate = true;
      for (let k = bci; k < bCones.length; k++) bCones[k].visible = false;
      // L08: düzeltilen şemaya göre pistteki sandık yeniden koşar
      if (s.t === 'arrow' && s.run && crate) { crate.visible = true; const F = sh.a.reduce((acc, a, j) => acc + (a.d === 'R' ? 1 : a.d === 'L' ? -1 : 0) * a.len * (KB.pers(s, j) || 1), 0); const x = run ? Math.max(-6, Math.min(6, 0.5 * 0.12 * F * t * t)) : 0; crate.position.set(x, 0, c0[2] + 0.4); }
      idleKids([], [-6.6, 0, -4.2]); placeEce(B.obj === 'elevator' ? [-4.3, 0, BOARD.c[2] + 0.8] : [4.3, 0, BOARD.c[2] + 0.8], B.obj === 'elevator' ? 0.5 : -0.5);
    }
    finish();
  }
  const room = (start, d) => { const [dx, dy] = DV[d]; return dx > 0 ? BOARD.cols - start[0] : dx < 0 ? start[0] : dy > 0 ? BOARD.rows - start[1] : start[1]; };
  const capIndex = (st) => (st.o ? ['c5', 'c10', 'c30', 'c20', 'c3'].indexOf(st.o) : -1);
  function readingOf(m, i, run, t) {
    const B = m.basic; const s = B.s; const st = B.result && B.result.snap ? B.result.snap : B.state;
    if (s.t === 'num') return s.div * s.per; // yük: bölme × bir bölmenin değeri (yay boyu gerçek kuvvetle)
    if (s.t === 'zero') return 0;
    if (s.t === 'hang') return st.w || 0;
    if (s.caps) { const k = s.caps.map((c) => `c${c}`).indexOf(st.o); return run && k === i ? Math.min(s.load, s.caps[i] * 1.06) * Math.min(1, t / 0.8) : 0; }
    return (run || B.si > 0 || (s.scene === 'unit')) ? 5 : 0;
  }
  const loadOn = (m, i, run, t) => { const s = m.basic.s; const st = m.basic.result && m.basic.result.snap ? m.basic.result.snap : m.basic.state; if (s.t === 'zero') return false; if (s.t === 'hang') return !!st.w; if (s.caps) return !!run && s.caps.map((c) => `c${c}`).indexOf(st.o) === i; if (s.scene === 'tools') return !!run && st.o === 'dyn'; return true; };
  function trail(run, at, t) { let n = 0; for (let k = 1; k <= 28; k++) { const tk = k * 0.3; if (tk > t + 1e-6) break; tv.set(...at(tk)); tq.identity(); tm.compose(tv, tq, ts.set(1, 1, 1)); marks.setMatrixAt(n++, tm); } marks.count = n; marks.instanceMatrix.needsUpdate = true; }
  function finish() {
    ov.count = oi; ov.instanceMatrix.needsUpdate = true; if (ov.instanceColor) ov.instanceColor.needsUpdate = true;
    for (let k = ci; k < ovCones.length; k++) ovCones[k].visible = false;
  }
  function frameEnd() { finish(); bb.count = bi; bb.instanceMatrix.needsUpdate = true; if (bb.instanceColor) bb.instanceColor.needsUpdate = true; for (let k = bci; k < bCones.length; k++) bCones[k].visible = false; }
  let focusX = 0;
  return { frame: (m, now, run, t) => { focusX = 0; frame(m, now, run, t); frameEnd(); return focusX; }, hide: hideAll, effStart, room };
}
