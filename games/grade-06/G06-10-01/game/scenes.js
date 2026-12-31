// Spor Hakemi — T05–T20 sahneleri: hentbol salonu, frizbi sahası, eşyalar ve canlandırmalar. Kural yok; yalnız durumu gösterir.
export function createScenes({ THREE, scene, people, balls, disc, yardEnv, mesh, box, mat, flat }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ramp = (m, a, b) => Math.max(0, Math.min(1, (m - a) / (b - a)));
  const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
  const group = (parent = scene) => { const g = new THREE.Group(); parent.add(g); return g; };
  const cyl = (rt, rb, h, color, x, y, z, parent, seg = 16) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color), x, y, z, parent);
  const torus = (r, tube, color, x, y, z, parent, flatten = true) => { const m = mesh(new THREE.TorusGeometry(r, tube, 8, 28), mat(color, 0.5), x, y, z, parent); if (flatten) m.rotation.x = Math.PI / 2; return m; };
  const floor = (w, d, color, x, z, parent, y = 0.008) => flat(new THREE.PlaneGeometry(w, d), mat(color, 0.9), x, y, z, parent);
  const WHITE = 0xf6f3e6;

  // ——— hentbol salonu ———
  const hall = group();
  floor(30, 24, 0xc98f55, 0, 0, hall, -0.005);
  floor(19.2, 13.2, 0xd9a566, 0, 0, hall, 0.002);
  const lineH = (w, d, x, z) => floor(w, d, WHITE, x, z, hall, 0.012);
  lineH(18, 0.09, 0, -6); lineH(18, 0.09, 0, 6); lineH(0.09, 12, -9, 0); lineH(0.09, 12, 9, 0); lineH(0.09, 12, 0, 0);
  for (const sx of [-1, 1]) {
    // Kale alanı: yarım daire ve 9 metre çizgisi hentbola özgüdür.
    for (const [r, color] of [[3, 0x3d7ec4], [4.2, null]]) {
      if (color) flat(new THREE.CircleGeometry(r, 40, sx < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), mat(color, 0.9), sx * 9, 0.006, 0, hall);
      flat(new THREE.RingGeometry(r - 0.07, r + 0.02, 48, 1, sx < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), mat(WHITE), sx * 9, 0.014, 0, hall);
    }
    for (const z of [-1.1, 1.1]) for (let i = 0; i < 6; i++) cyl(0.08, 0.08, 0.32, i % 2 ? 0xffffff : 0xd23b2f, sx * 9, 0.16 + i * 0.32, z, hall);
    for (let i = 0; i < 7; i++) { const m = cyl(0.08, 0.08, 0.32, i % 2 ? 0xffffff : 0xd23b2f, sx * 9, 1.92, -0.96 + i * 0.32, hall); m.rotation.x = Math.PI / 2; }
  }
  box(30, 6, 0.3, 0xe8ddc4, 0, 3, -9.6, hall, false); box(0.3, 6, 24, 0xddd0b3, -13.5, 3, 0, hall, false); box(0.3, 6, 24, 0xddd0b3, 13.5, 3, 0, hall, false);
  box(30, 1.2, 0.1, 0x4a6fa8, 0, 0.6, -9.4, hall, false);
  for (let x = -10; x <= 10; x += 5) box(2.6, 1.3, 0.1, 0xa9d8f5, x, 4.6, -9.4, hall, false);
  // Tribün, seyirciler ve flamalar: arka duvar ile iki yan duvar boyunca (bir kez kurulur).
  const CROWD = [0xe4574c, 0x3f7fd0, 0xf2b134, 0x8e5ab8, 0x2f9e8f, 0xf08a3c];
  const fan = (x, y, z, i) => {
    mesh(new THREE.CapsuleGeometry(0.23, 0.36, 4, 10), mat(CROWD[i % 6]), x, y + 0.42, z, hall);
    mesh(new THREE.SphereGeometry(0.19, 14, 10), mat([0xe2ac84, 0xb87a52, 0xf0c3a0][i % 3]), x, y + 1.02, z, hall);
    mesh(new THREE.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), mat([0x3b2316, 0x17100b, 0x6b3f1f, 0xc9a35f][i % 4]), x, y + 1.06, z - 0.02, hall);
  };
  for (const [row, y, z] of [[0, 0.45, -7.9], [1, 0.95, -8.7]]) {
    box(22, y, 0.75, row ? 0x8a93a8 : 0xa7afc2, 0, y / 2, z, hall, false);
    for (let i = 0; i < 17; i++) fan(-10 + i * 1.25 + row * 0.6, y, z, i + row * 2);
  }
  for (const sx of [-1, 1]) {
    box(0.75, 0.6, 12, 0x8a93a8, sx * 12.6, 0.3, -1, hall, false);
    for (let i = 0; i < 9; i++) fan(sx * 12.6, 0.6, -6.4 + i * 1.35, i + 3);
  }
  for (let x = -10, i = 0; x <= 10; x += 2.5, i++) {
    box(1.6, 0.9, 0.06, CROWD[i % 6], x, 3.1, -9.36, hall, false);
    const tip = mesh(new THREE.ConeGeometry(0.8, 0.5, 4), mat(CROWD[i % 6]), x, 2.4, -9.36, hall, false); tip.rotation.set(Math.PI, Math.PI / 4, 0); tip.scale.z = 0.08;
    box(1.1, 0.14, 0.02, 0xffffff, x, 3.2, -9.31, hall, false);
  }
  box(21, 0.05, 0.05, 0x45506a, 0, 3.6, -9.36, hall, false);

  // ——— frizbi sahası ———
  const field = group();
  floor(44, 36, 0x6fae4c, 0, 0, field, -0.005);
  floor(19.2, 13.2, 0x7fbd58, 0, 0, field, 0.002);
  for (const sx of [-1, 1]) { floor(3, 12, 0x5f9c41, sx * 7.5, 0, field, 0.006); }
  for (const [x, z] of [[-14, -11], [14, -10], [-15, 9], [15, 10]]) { cyl(0.22, 0.3, 2, 0x7a5230, x, 1, z, field); mesh(new THREE.IcosahedronGeometry(1.5, 1), mat(0x3f7f35), x, 2.9, z, field); }

  // Frizbi sahasının kendi arka planı: tepeler, ağaç sırası, seyirciler, banklar (bir kez kurulur).
  for (const [x, z, r, c] of [[-13, -17, 7, 0x5d9a55], [1, -19, 9, 0x6aa85f], [15, -16, 6.5, 0x55904e]]) { const h = mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(c, 1), x, -0.4, z, field, false); h.scale.y = 0.45; }
  for (let i = 0; i < 9; i++) { const x = -16 + i * 4 + (i % 2), z = -11.5 - (i % 3); cyl(0.16, 0.22, 1.5, 0x7a5230, x, 0.75, z, field, 8); mesh(new THREE.ConeGeometry(1.1, 2.6, 9), mat(i % 2 ? 0x2f6e3b : 0x3f8440), x, 2.6, z, field); }
  for (let x = -11; x <= 11; x += 1.1) box(0.09, 0.62, 0.09, 0xe9e2cf, x, 0.31, -8.4, field);
  box(22.2, 0.09, 0.07, 0xe9e2cf, 0, 0.55, -8.4, field);
  const SHIRTS = [0xe4574c, 0x3f7fd0, 0xf2b134, 0x8e5ab8, 0x2f9e8f, 0xf08a3c];
  for (let i = 0; i < 14; i++) {
    const x = -9.8 + i * 1.5 + (i % 3) * 0.12, z = -9 - (i % 2) * 0.55;
    mesh(new THREE.CapsuleGeometry(0.24, 0.4, 4, 10), mat(SHIRTS[i % 6]), x, 0.62, z, field);
    mesh(new THREE.SphereGeometry(0.2, 14, 10), mat([0xe2ac84, 0xb87a52, 0xf0c3a0][i % 3]), x, 1.25, z, field);
    mesh(new THREE.SphereGeometry(0.21, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), mat([0x3b2316, 0x17100b, 0x6b3f1f, 0xc9a35f][i % 4]), x, 1.29, z - 0.02, field);
  }

  // Hentbol topu: futbol topundan küçük, elde taşınır.
  const handball = () => { const g = group(); mesh(new THREE.SphereGeometry(0.15, 18, 12), mat(0xf28c28, 0.6), 0, 0, 0, g); torus(0.152, 0.018, 0x1f4f9c, 0, 0, 0, g); torus(0.152, 0.018, 0x1f4f9c, 0, 0, 0, g, false); g.visible = false; return g; };
  const hb = [handball(), handball()];
  const hand = new THREE.Vector3();
  const hold = (i, p) => { hb[i].visible = true; p.kid.hand(hand); hb[i].position.copy(hand); };

  const themes = { yard: yardEnv, hall, frisbee: field };

  // ——— eşyalar ———
  const builders = {
    zone(g, t) {
      const color = { kuru: 0x8fbf5a, nemli: 0x4f8a43, islak: 0x3f8fd8, camur: 0x7a5530 }[t.state];
      g.userData.floor = floor(3.4, 3, color, 0, 0, g, 0.014);
      if (t.state === 'islak') for (const [x, z, r] of [[-0.6, 0.2, 0.7], [0.7, -0.4, 0.5], [0.4, 0.7, 0.35]]) flat(new THREE.CircleGeometry(r, 24), mat(0x9fd4ff, 0.1), x, 0.02, z, g);
      if (t.state === 'camur') for (let i = 0; i < 9; i++) mesh(new THREE.DodecahedronGeometry(0.14), mat(0x5d3f20), Math.cos(i * 2.3) * 1.1, 0.06, Math.sin(i * 1.7) * 0.9, g);
      if (t.state === 'nemli') for (let i = 0; i < 14; i++) mesh(new THREE.SphereGeometry(0.035, 8, 6), mat(0xcfe9ff, 0.1), Math.cos(i * 2.4) * 1.3, 0.03, Math.sin(i * 3.1) * 1.1, g);
    },
    station(g, t) {
      floor(2.2, 2.2, [0xf2b134, 0x46a5d9, 0xb06ac4, 0xe8734a, 0x57b06b][t.color], 0, 0, g, 0.012);
      if (t.id === 'jog') for (const x of [-0.6, 0, 0.6]) cyl(0.02, 0.14, 0.32, 0xff7a1a, x, 0.16, 0, g);
      if (t.id === 'joint') for (const x of [-0.45, 0.45]) torus(0.36, 0.04, 0xfff06a, x, 0.06, 0, g);
      if (t.id === 'stretch') { box(1.5, 0.1, 0.7, 0x2f5fb0, 0, 0.06, 0, g); torus(0.18, 0.06, 0xff6f91, 0.4, 0.17, 0, g); }
      if (t.id === 'ballwork') for (const [x, z] of [[-0.3, 0.1], [0.35, -0.2]]) mesh(new THREE.SphereGeometry(0.24, 18, 12), mat(0xffffff, 0.4), x, 0.24, z, g);
      if (t.id === 'sprint') for (let i = 0; i < 4; i++) floor(1.8, 0.14, WHITE, 0, -0.7 + i * 0.45, g, 0.02);
      if (t.id === 'longjump') { box(1.6, 0.12, 1.2, 0xe5cf91, 0, 0.06, -0.2, g); box(0.9, 0.06, 0.25, 0xffffff, 0, 0.14, 0.7, g); }
    },
    part_base(g, t) {
      const goal = group(g); g.userData.tilt = goal;
      for (const x of [-0.8, 0.8]) cyl(0.06, 0.06, 1.3, 0xffffff, x, 0.65, 0, goal);
      const bar = cyl(0.06, 0.06, 1.7, 0xd23b2f, 0, 1.3, 0, goal); bar.rotation.z = Math.PI / 2;
      for (const x of [-0.8, 0.8]) box(0.14, 0.08, 0.8, 0x8a93a8, x, 0.05, -0.3, goal);
      g.userData.loose = t.loose !== false;
    },
    part_net(g) {
      for (const x of [-0.8, 0.8]) cyl(0.06, 0.06, 1.3, 0xffffff, x, 0.65, 0, g);
      const bar = cyl(0.06, 0.06, 1.7, 0xd23b2f, 0, 1.3, 0, g); bar.rotation.z = Math.PI / 2;
      for (let i = 0; i <= 8; i++) if (i < 3 || i > 5) box(0.025, 1.3, 0.025, 0xe8eef8, -0.8 + i * 0.2, 0.65, -0.25, g);
      for (let j = 1; j < 6; j++) for (const x of [-0.55, 0.55]) box(0.5, 0.025, 0.025, 0xe8eef8, x, j * 0.22, -0.25, g);
      const torn = box(0.04, 0.6, 0.02, 0xe8eef8, -0.1, 0.35, -0.2, g); torn.rotation.z = 0.7;
    },
    part_hook(g) {
      cyl(0.09, 0.12, 1.8, 0x6b7690, 0, 0.9, 0, g);
      const hook = torus(0.16, 0.035, 0xff4438, 0.24, 1.1, 0, g, false); hook.scale.set(1, 1, 1);
      cyl(0.03, 0.001, 0.2, 0xff4438, 0.38, 1.02, 0, g);
    },
    part_post(g) {
      cyl(0.11, 0.11, 1.9, 0x9aa3b5, 0, 0.95, 0, g);
      for (const y of [0.3, 1.4]) box(0.32, 0.07, 0.32, 0x3a4050, 0, y, 0, g);
    },
    card(g) { box(0.72, 0.08, 0.5, 0xfff2c4, 0, 0.05, 0, g); box(0.5, 0.02, 0.06, 0x4a6fa8, 0, 0.1, -0.08, g); box(0.4, 0.02, 0.06, 0x4a6fa8, -0.05, 0.1, 0.08, g); },
    basket(g, t) { floor(3.4, 1.8, t.id === 'yap' ? 0x3f9a4c : 0xc0453c, 0, 0, g, 0.018); if (t.id === 'yap') { const a = floor(0.18, 0.55, WHITE, -0.22, 0, g, 0.03); a.rotation.z = 0.8; const b = floor(0.18, 0.95, WHITE, 0.2, -0.05, g, 0.03); b.rotation.z = -0.65; } else for (const r of [-0.78, 0.78]) { const m = floor(0.18, 1, WHITE, 0, 0, g, 0.03); m.rotation.z = r; } },
    phone(g) {
      // Uzaktan seçilecek kadar iri, hafif kalkık bir telefon.
      const p = group(g); p.position.y = 0.3; p.rotation.x = 0.5;
      box(0.85, 0.12, 1.5, 0x1b1f2e, 0, 0, 0, p); box(0.73, 0.02, 0.6, 0x7fd0f0, 0, 0.075, -0.34, p); box(0.22, 0.02, 0.05, 0x1b1f2e, 0, 0.09, -0.66, p);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) box(0.16, 0.03, 0.13, 0xf2f4f8, -0.22 + c * 0.22, 0.075, 0.14 + r * 0.19, p);
    },
    sign(g) { cyl(0.05, 0.05, 0.7, 0x8a93a8, 0, 0.35, 0, g); box(0.9, 0.5, 0.08, 0xfff2c4, 0, 0.9, 0, g); },
    tool_sandbag(g) { for (const x of [-0.25, 0.25]) { const m = mesh(new THREE.CapsuleGeometry(0.16, 0.34, 4, 12), mat(0xc9a35f), x, 0.17, 0, g); m.rotation.x = Math.PI / 2; } },
    tool_netfix(g) { torus(0.28, 0.07, 0xf2f2f2, 0, 0.08, 0, g); torus(0.16, 0.05, 0xd23b2f, 0, 0.16, 0, g); },
    tool_padding(g) { cyl(0.22, 0.22, 0.8, 0x2465cf, 0, 0.4, 0, g); cyl(0.09, 0.09, 0.82, 0x16233b, 0, 0.41, 0, g); },
    tool_broom(g) { const s = cyl(0.035, 0.035, 1.3, 0xb5793f, 0, 0.6, 0, g); s.rotation.z = 0.25; box(0.55, 0.2, 0.2, 0xd8b04a, 0.17, 0.1, 0, g); },
    cone(g) { cyl(0.04, 0.24, 0.55, 0xff7a1a, 0, 0.28, 0, g); box(0.52, 0.05, 0.52, 0xff7a1a, 0, 0.03, 0, g); torus(0.13, 0.04, 0xffffff, 0, 0.3, 0, g); },
    mark(g) { flat(new THREE.RingGeometry(0.34, 0.5, 30), mat(0xfff06a), 0, 0.02, 0, g); },
    spot(g) { flat(new THREE.RingGeometry(0.45, 0.66, 30), mat(0xffd21f), 0, 0.025, 0, g); },
    ob_wall(g) { box(2.4, 1.2, 0.35, 0xa8543c, 0, 0.6, 0, g); for (let y = 0.3; y < 1.2; y += 0.3) box(2.42, 0.03, 0.37, 0xe6d3bd, 0, y, 0, g); },
    ob_pole(g) { cyl(0.14, 0.2, 3.2, 0x5a6275, 0, 1.6, 0, g); box(0.7, 0.2, 0.4, 0xfff3b0, 0, 3.2, 0, g); },
    ob_road(g) { floor(3.2, 1.8, 0x3b3f4a, 0, 0, g, 0.015); floor(1, 0.1, WHITE, 0, 0, g, 0.022); box(1.3, 0.35, 0.7, 0xd23b2f, 0, 0.38, 0, g); box(0.7, 0.3, 0.66, 0xbfe2f5, 0, 0.68, 0, g); for (const x of [-0.45, 0.45]) for (const z of [-0.36, 0.36]) { const w = cyl(0.17, 0.17, 0.1, 0x16181f, x, 0.18, z, g); w.rotation.x = Math.PI / 2; } },
    ob_bench(g) { box(2.2, 0.12, 0.5, 0xb5793f, 0, 0.55, 0, g); box(2.2, 0.25, 0.1, 0xc98a4b, 0, 0.95, -0.24, g); for (const x of [-0.95, 0.95]) box(0.12, 0.55, 0.45, 0x45506a, x, 0.27, 0, g); },
    jacket(g) { box(0.7, 0.14, 0.55, 0x2f9e8f, 0, 0.08, 0, g); box(0.22, 0.1, 0.6, 0x24796e, 0.42, 0.07, 0.1, g); box(0.04, 0.02, 0.55, 0xffffff, 0, 0.16, 0, g); },
    bag(g) { box(0.72, 0.42, 0.42, 0xd32f2f, 0, 0.22, 0, g); box(0.3, 0.09, 0.02, 0xffffff, 0, 0.26, 0.22, g); box(0.09, 0.3, 0.02, 0xffffff, 0, 0.26, 0.22, g); },
    panel(g, t) {
      floor(5.4, 4.4, t.id === 'sideA' ? 0x4a6fb8 : 0x8a5ab8, 0, -1.7, g, 0.016);
      for (let i = 0; i < (t.id === 'sideA' ? 1 : 2); i++) box(0.16, 0.06, 0.7, 0xffffff, -0.15 + i * 0.3, 0.05, 0, g);
    },
  };

  // Uygulanan yardım ve düzeltmeler dünyada görünür.
  const fx = {
    water: (g) => { cyl(0.09, 0.09, 0.36, 0x5ec3f0, 0.5, 0.18, 0.4, g); },
    gauze: (g) => { box(0.22, 0.05, 0.22, 0xffffff, 0.13, 0.62, 0.45, g); },
    bandage: (g) => { torus(0.11, 0.04, 0xf7e9d2, 0.13, 0.58, 0.45, g); torus(0.11, 0.04, 0xf7e9d2, 0.13, 0.5, 0.45, g); },
    cold: (g) => { box(0.28, 0.14, 0.2, 0xf4f1e8, 0.1, 0.55, 0.55, g); box(0.29, 0.06, 0.12, 0x58b7e8, 0.1, 0.62, 0.55, g); },
    blanket: (g) => { box(0.75, 0.14, 0.8, 0x2f9e8f, 0, 0.3, 0.5, g); },
    dry: (g) => { floor(3.4, 3, 0x9ccb66, 0, 0, g, 0.03); },
    sand: (g) => { for (const x of [-0.8, 0.8]) { const m = mesh(new THREE.CapsuleGeometry(0.17, 0.36, 4, 12), mat(0xc9a35f), x, 0.2, -0.6, g); m.rotation.x = Math.PI / 2; } },
  };

  // Kurulan her grup, kaldırılırken geometrisini bırakır; kare başına yeni geometri üretilmez.
  const drop = (g) => { g.traverse((o) => o.geometry?.dispose()); scene.remove(g); };
  const extras = new Map();
  let built = [], used = new Set(), builtKey = '', stepKey = '', stepFrom = 0, walker = null;
  // Aynı adlı ek parça bir kez kurulur; bu karede istenmeyen kaldırılır.
  function extra(key, build, x, z, ry = 0, y = 0) {
    let g = extras.get(key);
    if (!g) { g = group(); build(g); extras.set(key, g); }
    g.position.set(x, y, z); g.rotation.y = ry; used.add(key);
    return g;
  }
  const clear = () => { [...built, ...extras.values()].forEach(drop); built = []; extras.clear(); builtKey = ''; hb.forEach((b) => { b.visible = false; }); };
  const hide = () => { clear(); Object.entries(themes).forEach(([k, g]) => { g.visible = k === 'yard'; }); };

  // Bir çocuğun üstündeki eksik/fazla ekipman; uzaktan görülecek kadar iri çizilir.
  function wear(g, kind) {
    if (kind !== 'shin') for (const x of [-0.09, 0.09]) box(0.11, 0.2, 0.05, 0xffffff, x, 0.24, 0.09, g);
    if (kind === 'lace') for (const [x, z, a] of [[0.24, 0.22, 0.8], [0.34, 0.1, -0.5], [0.18, 0.34, -0.2]]) { const m = box(0.32, 0.025, 0.045, 0xffef5e, x, 0.02, z, g); m.rotation.y = a; }
    if (kind === 'watch') { torus(0.075, 0.028, 0x10131c, 0.25, 0.52, 0.03, g); box(0.09, 0.09, 0.04, 0x6fe0ff, 0.25, 0.52, 0.1, g); }
    if (kind === 'chain') { const c = torus(0.14, 0.018, 0xffc531, 0, 0.93, 0.13, g, false); c.scale.set(1, 1.2, 1); mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(0xffc531, 0.2), 0, 0.76, 0.15, g); }
  }

  const POSE_FOR = { sit: 'sit', lie: 'lie', sad: 'sad', open: 'open', dizzy: 'dizzy', drink: 'drink', ready: 'ready', idle: 'idle', kneel: 'kneel' };
  const person = (who) => people[who];
  function place(p, x, z, pose, face) { p.at(x, z, face); p.play(pose); }

  // Sahneyi kur (görev ve tur başına bir kez), sonra her karede durumu yansıt.
  function frame({ S, task, m, moving, stageT, first, dt, anchors, cam, reducedMotion, rings }) {
    const def = window.GAME_RULES.DEF[task], sc = S.sc;
    Object.entries(themes).forEach(([k, g]) => { g.visible = k === def.theme; });
    const step = sc.steps[Math.min(S.si, sc.steps.length - 1)], playing = S.step === 'gen';
    // “Önceki hâl” düğmesi ilk denetimdeki sahneyi gösterir.
    const peek = S.peek && playing && step.before;
    const key = `${task}:${S.round}:${S.records.length}:${peek}`;
    if (key !== builtKey) {
      clear(); builtKey = key;
      for (const t of sc.things) {
        if (t.who) continue;
        const g = group(); g.name = t.id; g.position.set(t.at[0], 0, t.at[1]);
        builders[t.prop]?.(g, peek ? { ...t, state: 'kuru', loose: false } : t); built.push(g);
      }
    }
    used = new Set(); hb.forEach((b) => { b.visible = false; });
    const sk = `${key}:${S.si}`;
    if (sk !== stepKey) { stepKey = sk; stepFrom = stageT; }
    const thing = (id) => sc.things.find((t) => t.id === id);
    const prop = (id) => built.find((g) => g.name === id);
    const where = {};
    for (const t of sc.things) where[t.id] = V(t.at[0], 0, t.at[1]);

    // Kişiler: varsayılan yer ve duruş.
    for (const t of sc.things) {
      if (!t.who) continue;
      const p = person(t.who);
      place(p, t.at[0], t.at[1], POSE_FOR[t.pose] || (t.who === 'ref' ? 'ready' : 'idle'), t.face ?? 0);
      if (t.pose === 'sit' || t.pose === 'lie') p.disc.visible = false;
      if (t.wear) { const kind = peek || S.did.includes(`${t.id}.${{ lace: 'tie', watch: 'nowatch', chain: 'nochain', shin: 'shinon' }[t.wear]}`) ? 'ready' : t.wear; extra(`wear:${t.id}:${kind}`, (g) => wear(g, kind), t.at[0], t.at[1]); }
      if (t.scrape) extra('scrape', (g) => { mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(0xc4332b), 0.13, 0.55, 0.45, g); }, t.at[0], t.at[1]);
    }

    // Gerektiğinde sahnedeki kurgu: canlandırmalar. Her klip adımı kendi canlandırmasını taşır.
    const play = step.play || sc.play, caught = play && (S.step === 'result' || S.step === 'gen' && step.type !== 'clip' && S.si > 0);
    const done = caught ? (play.none ? 11 : S.call ?? 11) : null;
    let camSet = false;
    const look = (lx, ly, lz, px, py, pz) => { cam.wantLook.set(lx, ly, lz); cam.wantPos.set(px, py, pz); camSet = true; };
    if (play?.kind === 'defend') {
      const d = play.dir, att = person(thing('att').who), def2 = person(thing('def').who), mate = person(thing('mate').who), ref = people.ref;
      const set = S.si > 0 || !playing, sealed = !playing;
      // Kurulan savunmada hücumcu koşar ve savunmacının önünde durur; aralarında yalnız bükülü kollar kadar yer kalır.
      const ax = sealed ? lerp(-2.6 * d, 0.95 * d, reducedMotion ? 1 : ramp(stageT - stepFrom, 0, 2.2)) : -0.2 * d;
      place(att, ax, 0, 'carry', Math.PI / 2 * d);
      if (set) place(def2, 1.7 * d, 0, 'ready', -Math.PI / 2 * d);
      place(mate, -4 * d, -2.4, 'ready', Math.PI / 2 * d);
      ref.at(-4.6, 3.4); ref.face(0, 0); ref.play(sealed ? 'point' : 'ready');
      hold(0, att);
      for (const t of sc.things.filter((x) => x.prop === 'spot')) prop(t.id).visible = step.type === 'pick' && playing;
      look(0, 0.6, 0, 0, 5.2, 9.2);
    } else if (play?.kind === 'guide') {
      const q = sc.steps.find((x) => x.type === 'walk'), cell = S.cell || (playing ? q.start : q.goal), little = people.little;
      const cx = (c) => -6 + c * 3, cz = (r) => 3.6 + r * 2.1;
      const a = person(thing('a').who), b = person(thing('b').who), stopped = S.si > 0 || !playing;
      const bx = stopped ? 0 : Math.sin(stageT * 1.4) * 1.8;
      place(a, bx - 2, -0.8, stopped ? 'ready' : 'dribble', Math.PI / 2);
      place(b, bx + 2, 0.2, stopped ? 'ready' : 'run', -Math.PI / 2);
      balls.play.visible = true; balls.play.position.set(stopped ? 0 : bx - 1.4, 0.22, -0.6);
      for (let c = 0; c < q.cols; c++) for (let r = 0; r < q.rows; r++) {
        const onPitch = q.pitch.some((x) => x[0] === c && x[1] === r), goal = c === q.goal[0] && r === q.goal[1];
        extra(`kare:${c}:${r}`, (g) => { floor(2.75, 1.9, onPitch ? 0x3f8f45 : goal ? 0xffd21f : 0xe9dcb8, 0, 0, g, 0.015); }, cx(c), cz(r));
      }
      q.block.forEach(([c, r], i) => extra(`engel:${i}`, (g) => { builders[i ? 'ob_bench' : 'bag'](g); g.scale.setScalar(i ? 1 : 1.4); }, cx(c), cz(r)));
      // Küçük çocuk kareden kareye yürür; hakem yanında yürür.
      // Varsayılan yerleştirme her karede çocuğu başa alır; yürüyüşün yeri ayrıca tutulur.
      const lx = cx(cell[0]), lz = cz(cell[1]), from = walker?.key === key ? walker : { x: cx(q.start[0]), z: cz(q.start[1]) };
      const dx = lx - from.x, dz = lz - from.z, far = Math.hypot(dx, dz), stride = first || reducedMotion || far < 0.05 ? far : Math.min(far, 5 * dt);
      const nx = far ? from.x + dx / far * stride : lx, nz = far ? from.z + dz / far * stride : lz;
      walker = { key, x: nx, z: nz };
      little.root.visible = true; place(little, nx, nz, far > 0.06 ? 'walk' : 'idle', far > 0.06 ? Math.atan2(dx, dz) : 0);
      if (S.si > 0 || !playing) { people.ref.at(nx - 0.8, nz - 0.3); people.ref.play(far > 0.06 ? 'walk' : 'ready'); people.ref.face(nx, nz); }
      const t = thing('teacher'); people.hoca.at(t.at[0], t.at[1]); people.hoca.face(lx, lz); people.hoca.play(playing ? 'wave' : 'open');
      look(0, 0.2, 4.6, 0, 10.6, 14.8);
      where.little = V(nx, 0, nz);
    } else if (play?.kind === 'compare') {
      const clock = reducedMotion ? 7.5 : (stageT * 3.2) % 12;
      ['A', 'B'].forEach((s, i) => {
        const foul = play.foul === s, cx = s === 'A' ? -3.4 : 3.4, a = person(thing(`${s}1`).who), b = person(thing(`${s}2`).who);
        // Kurallı savunma: rakip karşıda durur, gövdesiyle yeri kapatır; hücumcu önünde durur.
        // Yandan görünsün diye koşu soldan sağadır: aradaki boşluk ve kolların yeri okunur.
        const x = foul ? lerp(cx - 2.2, cx - 0.1, ramp(clock, 0, 6)) : lerp(cx - 2.2, cx - 0.45, ramp(clock, 0, 8)), side = Math.PI / 2;
        place(a, x, -1, foul && clock > 6.4 ? 'trip' : clock < 8 ? 'carry' : 'ready', side);
        if (!foul) place(b, cx + 0.45, -1, 'ready', -side);
        else if (play.how === 'push') place(b, Math.min(x - 0.68, lerp(cx - 3.4, cx - 0.75, ramp(clock, 0, 6))), -1, clock > 5 && clock < 9 ? 'push' : 'run', side);
        else place(b, x - 0.15, -1.45, clock > 5 ? 'hug' : 'run', clock > 5 ? 0.35 : side);
        if (!(foul && clock > 6.4)) hold(i, a);
        else { hb[i].visible = true; hb[i].position.set(cx + 1.5, 0.16, -0.5); }
      });
      people.ref.at(0, 4.4, Math.PI); people.ref.play('ready');
      look(0, 0.6, -0.6, 0, 4.6, 8.8);
    } else if (play?.kind === 'sky') {
      // Nerede buluşacaklar? İki oyuncu koşar, yarı yolda görüntü donar; ayak izleri yönü gösterir.
      const a = person(thing('a').who), b = person(thing('b').who), d = play.dir;
      const k = caught ? 1 : Math.min(0.5, (stageT - stepFrom) / 3.2), run = !caught && !reducedMotion && k < 0.5;
      const paths = play.none
        ? [[V(-6.4, 0, 2.1 * d), V(6.4, 0, 2.1 * d)], [V(6.4, 0, -2.1 * d), V(-6.4, 0, -2.1 * d)]]
        : [[V(-6.4, 0, 2.6 * d), V(play.at - 0.25, 0, 0)], [V(6.4, 0, -2.6 * d), V(play.at + 0.25, 0, 0)]];
      const kk = reducedMotion && !caught ? 0.5 : k;
      [a, b].forEach((p, i) => {
        const [from, to] = paths[i], x = lerp(from.x, to.x, kk), z = lerp(from.z, to.z, kk);
        place(p, x, z, run ? 'runup' : caught && !play.none ? 'ready' : 'runup', Math.atan2(to.x - from.x, to.z - from.z));
        for (let n = 1; n <= 4; n++) {
          const q = kk * n / 5;
          extra(`iz:${i}:${n}`, (g) => { flat(new THREE.CircleGeometry(0.11, 12), mat(i ? 0x2465cf : 0xd23b2f), 0, 0.03, 0, g); }, lerp(from.x, to.x, q), lerp(from.z, to.z, q));
        }
      });
      disc.visible = true; disc.position.set(0, 3.1, -2.4); disc.rotation.y = stageT * 2;
      people.ref.at(5.5, 3.6); people.ref.face(0, 0); people.ref.play(caught ? 'whistle' : 'ready');
      for (const t of sc.things.filter((x) => x.prop === 'spot' || x.prop === 'sign')) prop(t.id).visible = step.type === 'pick' && playing;
      look(0, 0.3, 0.2, 0, 8.6, 10.6);
    }

    // Denetlenen arkadaş: yaptığı iş dünyada görülür.
    if (step.type === 'watch') {
      const h = thing('hurt'), helper = person(thing('friends').who), now = playing ? step.items[S.wi] : null;
      const shown = { wash: 'water', press: 'gauze', bandage: 'bandage', earlybandage: 'bandage' };
      if (now?.id === 'touchblood') extra('el', (g) => { mesh(new THREE.SphereGeometry(0.11, 10, 8), mat(0xe2ac84), 0.13, 0.62, 0.5, g); mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0xc4332b), 0.16, 0.7, 0.52, g); }, h.at[0], h.at[1], h.face || 0);
      for (const id of [...S.did, ...(now ? [now.id] : [])]) {
        const real = shown[id] ? id : null;
        if (real) extra(`fx:${shown[real]}`, fx[shown[real]], h.at[0], h.at[1], h.face || 0);
      }
      if (now?.id === 'dirtyshirt') extra('kirli', (g) => { box(0.34, 0.09, 0.28, 0xd23b2f, 0.13, 0.62, 0.45, g); box(0.1, 0.1, 0.1, 0x6b4a2a, 0.05, 0.66, 0.45, g); }, h.at[0], h.at[1], h.face || 0);
      if (now?.id === 'rubdirt') extra('toprak', (g) => { for (let i = 0; i < 7; i++) mesh(new THREE.DodecahedronGeometry(0.05), mat(0x5d3f20), 0.13 + Math.cos(i * 2.3) * 0.14, 0.6, 0.45 + Math.sin(i * 2.3) * 0.1, g); }, h.at[0], h.at[1], h.face || 0);
      if (now?.id === 'walkoff') place(helper, h.at[0] - 3.4, h.at[1] + 1.6, 'walk', -Math.PI / 2);
      else if (now?.id === 'calladult') place(helper, thing('teacher').at[0] + 1, thing('teacher').at[1] + 0.3, 'ready', -Math.PI / 2);
      else place(helper, h.at[0] - 1.1, h.at[1] + 0.35, 'kneel', Math.PI / 2);
    }
    if (def.theme === 'yard' && sc.things.some((t) => t.id === 'staff' && !t.who) && !peek) people.hoca.root.visible = false;
    if (peek && thing('staff') && !thing('staff').who) { const t = thing('staff'); place(people.hoca, t.at[0], t.at[1], 'idle', 0); prop('staff').visible = false; }

    // Yerleştirilenler, seçilenler, işaretliler.
    let ring = 0;
    const circle = (v, s = 1) => { const r = rings[ring++]; if (!r) return; r.visible = true; r.position.set(v.x, 0.03, v.z); r.scale.setScalar(s); };
    if (step.type === 'sort' || S.step === 'result' && sc.steps.some((q) => q.type === 'sort')) {
      // Dağıtılan kart, gittiği yerin yanında küçük durur.
      const count = {};
      for (const t of sc.things) if (!t.who && prop(t.id)) { prop(t.id).position.set(t.at[0], 0, t.at[1]); prop(t.id).scale.setScalar(1); }
      for (const [from, to] of Object.entries(S.placed)) {
        const g = prop(from), at = where[to], i = count[to] = (count[to] ?? -1) + 1;
        if (g && at) { g.position.set(at.x - 0.6 + i * 0.55, 0.03 + i * 0.01, at.z + 0.55); g.scale.setScalar(0.6); }
      }
      if (S.held && prop(S.held)) circle(prop(S.held).position, 0.75);
      const h = thing('hurt');
      if (h && S.placed.jwarm) extra('fx:blanket', fx.blanket, h.at[0], h.at[1], h.face || 0);
    } else if (step.type === 'pair' || S.step === 'result') {
      for (const t of sc.things) if (!t.who && prop(t.id)) prop(t.id).position.set(t.at[0], 0, t.at[1]);
      for (const [to, from] of Object.entries(S.placed)) {
        const g = prop(from), at = where[to];
        if (g && at) g.position.set(at.x + (from.startsWith('cone') ? 0 : 0.9), 0, at.z + (from.startsWith('cone') ? 0 : 0.35));
      }
      if (S.held && prop(S.held)) circle(prop(S.held).position, 0.9);
    }
    for (const id of S.marks) if (step.type === 'mark' && playing) circle(where[id], thing(id).prop === 'zone' ? 2.3 : 0.85);
    for (const g of built) if (g.userData.tilt) g.userData.tilt.rotation.x = g.userData.loose && !S.placed[g.name] ? Math.sin(stageT * 2.6) * 0.09 : 0;
    // Yardım nesneleri yaralı arkadaşın yanında belirir.
    const hurt = thing('hurt');
    for (const id of S.did) {
      const kind = step.show?.[id];
      if (kind && fx[kind] && hurt) extra(`fx:${kind}`, fx[kind], hurt.at[0], hurt.at[1], hurt.face || 0);
    }
    for (const [k, g] of extras) if (!used.has(k)) { drop(g); extras.delete(k); }

    // Seçilebilir şeylerin düğme yerleri.
    const TOP = { ref: 1.75, hoca: 2.15 };
    const above = (id) => {
      const t = thing(id);
      if (t.who) { const p = people[t.who].pos; return V(p.x, t.pose === 'sit' ? 1.15 : t.pose === 'lie' ? 0.7 : TOP[t.who] ?? (t.who === 'little' ? 1 : 1.55), p.z); }
      const g = prop(id), at = g ? g.position : where[id];
      return V(at.x, { card: 0.25, basket: 0.25, phone: 0.3, sign: 1.15, zone: 0.5, station: 0.8, mark: 0.3, spot: 0.7, panel: 0.3, cone: 0.7, bag: 0.75, jacket: 0.45, part_base: 1.6, part_net: 1.6, part_hook: 2, part_post: 2.1 }[t.prop] ?? 1, at.z);
    };
    if (playing) {
      for (const a of window.GAME_RULES.actions(S)) {
        if (!a.id.startsWith('pick-')) continue;
        anchors[a.id] = above(a.id.slice(5));
      }
      if (step.type === 'menu' && S.focus) anchors.menu = above(S.focus);
      if (step.type === 'clip' && step.whistle) anchors.whistle = V(people.ref.pos.x, 1, people.ref.pos.z);
    }
    if (hurt) anchors.hurt = V(hurt.at[0], 1.4, hurt.at[1]);

    // Telefon kartları yalnız bilgi verme adımında ortadadır.
    const tucked = (t) => t.prop === 'card' && sc.steps.some((q) => q.type === 'dial') && step.type !== 'order';
    for (const t of sc.things) if (t.prop === 'card' && prop(t.id)) prop(t.id).visible = !tucked(t);
    if (!camSet) {
      const shown = sc.things.filter((t) => !tucked(t));
      const xs = shown.map((t) => t.at[0]), zs = shown.map((t) => t.at[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
      const span = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...zs) - Math.min(...zs)) * 1.7, 6);
      const d = span * 0.62 + 3;
      const high = def.theme === 'frisbee' && step.type === 'pair' ? 1 : sc.things.some((t) => t.prop === 'zone' || t.prop === 'station') ? 0.62 : 0.42;
      look(cx, 0.6, cz + 0.2, cx, 0.6 + d * high, cz + d);
    }
  }
  return { frame, hide };
}
