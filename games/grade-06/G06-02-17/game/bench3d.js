// Tezgâh istasyonları (L08–L11): kesme, kasalara ayırma, sıvı kulesi, iddia parçaları. Yalnız görünüm; karar rules.js’tedir.
import * as T from 'three';
import { createJobs3d } from './jobs3d.js';

const PI = Math.PI;
const TINT = { 'Çam': 0xc9864a, 'Meşe': 0x8a5a30, 'Mum': 0xf1dfa8, 'Plastik': 0x5a8fd0, 'Kil': 0xc0704a, 'Cam': 0x8fd3e8, 'Alüminyum': 0xc3ccd3, 'Demir': 0x5d646c };

export function createBench(env) {
  const { scene, mesh, rim, lathe, material, group, buoyancy, stepSim, settle, reduce, BENCH, TOP, MID, FLOOR, CX, CZ } = env;
  const P = window.SINK_BENCH, R = window.GAME_RULES;
  const root = group(scene); root.visible = false;
  let station = null, built = '', state = null, q = null, sim = null, sinker = null, since = 0, stamp = '';

  function label(text, w, h, ink = '#10364b', paper = '#fffced') {
    const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w);
    const g = c.getContext('2d'); g.fillStyle = paper; g.beginPath(); g.roundRect(4, 4, c.width - 8, c.height - 8, 30); g.fill();
    g.fillStyle = ink; g.font = `900 ${Math.round(c.height * .66)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 4);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true }));
  }
  const tag = (parent, text, w, h, x, y, z) => { const m = label(text, w, h); m.position.set(x, y, z); parent.add(m); return m; };
  const pick = (o, id) => { o.traverse(m => { m.userData.act = id; }); o.userData.act = id; return o; };
  // Sahneden kalkan her nesnenin ekran kartındaki kopyası da silinir; yoksa her görevde birikir.
  const scrap = node => {
    node.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } });
    node.clear();
  };
  const slide = (o, x, y, z) => { o.userData.to = new T.Vector3(x, y, z); if (!o.userData.seen || reduce.matches) { o.position.set(x, y, z); o.userData.seen = true; } };

  // ---- kesme: on dilimli çubuk ve testere
  function buildCut() {
    const g = group(root), color = new T.Color(q.color), dark = color.clone().multiplyScalar(.72);
    const slices = Array.from({ length: 10 }, (_, i) => {
      const s = group(g);
      mesh(s, new T.BoxGeometry(.41, .42, .7), material(i % 2 ? color : color.clone().multiplyScalar(.9)), 0, .21, 0, true);
      mesh(s, new T.BoxGeometry(.012, .43, .71), material(dark), -.205, .212, 0);
      return pick(s, 'saw');
    });
    const saw = group(g);
    mesh(saw, new T.BoxGeometry(.035, .5, .95), material(0xd7e2e8, 1, { metalness: .35, roughness: .35 }), 0, .25, 0, true);
    for (let i = 0; i < 9; i++) mesh(saw, new T.ConeGeometry(.04, .09, 4), 0xc4d2da, 0, -.03, -.42 + i * .105).rotation.x = PI;
    rim(saw, 0, .5, -.1, .11, .14, .6, 0xe8542f, .05); pick(saw, 'saw');
    // hacim cetveli: çubuğun önünde, her çizginin altındaki sayı düğmededir
    for (let i = 0; i <= 10; i++) mesh(g, new T.BoxGeometry(.02, .02, .2), 0x10364b, -4 + i * .42, BENCH + .015, .48);
    return { g, slices, saw, piece: null };
  }
  function updateCut() {
    const s = state, st = station, open = s.step === 'saw', at = open ? (s.mark || (s.err ? s.gone : null)) : s.gone;
    const shown = s.err && open && !s.mark;
    st.slices.forEach((m, i) => { const left = i < (s.gone || 0) && (!open || shown); slide(m, -3.79 + i * .42 - (left && at ? .18 : 0), BENCH, 0); m.visible = open || i >= s.gone; });
    st.saw.visible = open; slide(st.saw, at ? -4 + at * .42 - (shown ? .09 : 0) : -4 - .25, at && !shown ? BENCH + .02 : BENCH + .52, 0);
    if (!open) {
      // kesilen parça tanka gider: boyu dilim sayısıyla orantılı, tanka sığacak biçimde küçülür
      const len = s.gone * .36, k = Math.min(1, 1.9 / len), h = .62 * k;
      if (!st.piece) { st.piece = group(st.g); mesh(st.piece, new T.BoxGeometry(len * k, h, .7), material(new T.Color(q.color)), 0, h / 2, 0, true); for (let i = 1; i < s.gone; i++) mesh(st.piece, new T.BoxGeometry(.012, h + .006, .71), material(new T.Color(q.color).multiplyScalar(.7)), -len * k / 2 + i * len * k / s.gone, h / 2, 0); st.piece.position.set(-4 + s.gone * .21, BENCH, 0); st.h = h; }
      inTank(st.piece, st.h, q.d, s.step === 'observe' || s.err === 'E_PIECE');
    }
  }
  function inTank(o, h, d, drop) {
    if (drop) {
      if (sinker !== o) { sinker = o; sim = buoyancy(d, h, 'box'); if (reduce.matches) settle(sim); o.position.set(CX, sim.y, CZ); }
      o.userData.to = null;
    } else { sinker = null; sim = null; slide(o, CX, 3.15, CZ); }
  }

  // ---- kasalar ve boyalı paketler
  function buildSort() {
    const g = group(root);
    const bins = q.bins.map((b, i) => {
      const c = group(g), [x] = P['bin' + i];
      rim(c, 0, 0, 0, 1.12, .1, .82, 0x8a5a30, .08);
      for (const [w, d, px, pz] of [[1.12, .09, 0, -.38], [1.12, .09, 0, .38], [.09, .82, -.52, 0], [.09, .82, .52, 0]]) rim(c, px, .08, pz, w, .46, d, 0xc9915a, .03);
      mesh(c, new T.BoxGeometry(.34, .34, .06), material(TINT[b.name]), 0, .3, .43);
      c.position.set(x, BENCH, -.95); return pick(c, 'bin-' + i);
    });
    const parcels = q.parcels.map((x, i) => {
      const c = group(g), side = .36 + Math.cbrt(x.v) * .05;
      const body = mesh(c, new T.BoxGeometry(side, side, side), material(0x8c6fd0), 0, side / 2, 0, true);
      const strap = mesh(c, new T.BoxGeometry(side + .02, .08, side + .02), material(0xffc13a), 0, side / 2, 0);
      tag(c, String(i + 1), .3, .3, 0, side / 2 + .001, side / 2 + .012);
      c.userData.body = body; c.userData.strap = strap; return pick(c, 'parcel-' + i);
    });
    return { g, bins, parcels };
  }
  function updateSort() {
    const s = state;
    station.parcels.forEach((p, i) => {
      const bin = s.placed[i], home = P['parcel' + i][0], clean = bin !== null;
      p.userData.body.material.color.setHex(clean ? TINT[q.bins[bin].name] : 0x8c6fd0); p.userData.strap.visible = !clean;
      const bounce = s.err && s.gone && s.gone[0] === i && performance.now() - since < 900;
      if (clean) slide(p, P['bin' + bin][0], BENCH + .2, -.95);
      else if (bounce) slide(p, P['bin' + s.gone[1]][0], BENCH + .7, -.95);
      else slide(p, home, BENCH + (s.sel === i ? .22 : 0), .48);
    });
  }

  // ---- sıvı kulesi
  const H = .8, BASE = BENCH + .1, TX = -.1, TZ = -.2;
  function buildLayer() {
    const g = group(root);
    rim(g, TX, BENCH, TZ, 1.5, .1, 1.3, 0x103d55, .12);
    const glass = lathe(g, TX, BASE, TZ, [[0, 0], [.6, 0], [.6, 2.52], [.66, 2.6]], material(0xd8fbff, .2)); glass.renderOrder = 7;
    for (let i = 0; i <= 3; i++) { const ring = mesh(g, new T.TorusGeometry(.61, .012, 6, 48), 0xffffff, TX, BASE + i * H, TZ); ring.rotation.x = PI / 2; }
    const columns = q.liquids.map(x => { const m = mesh(g, new T.CylinderGeometry(.57, .57, H - .015, 40), material(x.color, .8), TX, 0, TZ); m.visible = false; m.renderOrder = 5; return m; });
    const cups = q.liquids.map((x, i) => {
      const c = group(g), fill = .28 + x.v / 130;
      lathe(c, 0, 0, 0, [[0, 0], [.3, 0], [.33, .86], [.36, .9]], material(0xd8fbff, .28)).renderOrder = 7;
      mesh(c, new T.CylinderGeometry(.3, .28, fill, 28), material(x.color, .88), 0, fill / 2 + .02, 0).renderOrder = 5;
      c.position.set(P['cup' + i][0], BENCH, .5); return pick(c, 'liq-' + i);
    });
    const slots = [0, 1, 2].map(i => pick(mesh(g, new T.CylinderGeometry(.68, .68, H, 24, 1, true), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }), TX, BASE + (2.5 - i) * H, TZ), 'slot-' + i));
    const bead = group(g); mesh(bead, new T.SphereGeometry(.19, 24, 16), material(q.bead.color, 1, { roughness: .25 }), 0, 0, 0, true); bead.renderOrder = 6;
    tag(bead, q.bead.name.replace(' boncuğu', '').replace(' boncuk', '').replace(' bilye', '').slice(0, 1).toUpperCase(), .22, .22, 0, 0, .2);
    return { g, columns, cups, slots, bead };
  }
  const yOf = slot => BASE + (2.5 - slot) * H;
  const restY = n => n === 0 ? BASE + 3 * H + .06 : n === 3 ? BASE + .2 : BASE + (3 - n) * H + .02;
  function updateLayer() {
    const s = state, st = station, poured = s.step !== 'layer' || (s.err && s.gone);
    st.columns.forEach((m, i) => {
      const chosen = s.slots.indexOf(i), truth = q.order.indexOf(i);
      if (poured) {
        const from = s.gone ? s.gone.indexOf(i) : truth;
        if (!m.visible || !m.userData.poured) m.position.y = yOf(reduce.matches ? truth : from);
        m.visible = true; m.userData.poured = true; m.userData.hold = performance.now() + 900; slide(m, TX, yOf(truth), TZ); m.material.opacity = .82;
      } else { m.userData.poured = false; m.userData.seen = false; m.visible = chosen >= 0; m.material.opacity = .42; if (chosen >= 0) slide(m, TX, yOf(chosen), TZ); }
    });
    st.cups.forEach((c, i) => { c.position.y = BENCH + (s.sel === i ? .22 : 0); c.visible = s.step === 'layer'; });
    const n = s.step === 'observe' ? q.rest : s.err && s.step === 'bead' ? s.rest : null;
    st.bead.visible = s.step !== 'layer';
    if (s.step !== 'layer') {
      if (n === null) slide(st.bead, TX, BASE + 3 * H + .55, TZ);
      else slide(st.bead, TX, restY(s.step === 'bead' ? q.rest : n), TZ); // yanlış seçimde de boncuk gerçek yerine iner
    }
  }

  // ---- iddia parçaları
  function buildProof() {
    const g = group(root);
    const parts = q.samples.map((x, i) => {
      const c = group(g), side = .24 + Math.cbrt(x.v) * .085;
      mesh(c, new T.BoxGeometry(side, side, side), material([0x2f9e8f, 0xd9754c, 0x6f78c9, 0xc9a13b, 0xb35c8d][i]), 0, side / 2, 0, true);
      tag(c, x.letter, side * .72, side * .72, 0, side / 2, side / 2 + .006);
      c.userData.side = side; return pick(c, 'sample-' + i);
    });
    return { g, parts };
  }
  function updateProof() {
    const s = state, out = s.sample !== null && (s.step !== 'proof' || s.err);
    station.parts.forEach((c, i) => {
      const home = P['sample' + i][0];
      if (out && i === s.sample) inTank(c, c.userData.side, q.samples[i].d, s.step === 'observe' || !!s.err);
      else { if (sinker === c) sinker = null, sim = null; slide(c, home, BENCH, .46); }
    });
  }

  const jobs = createJobs3d({ reduce, mesh, rim, lathe, material, group, tag, pick, slide, scrap, root, P, BENCH, TOP, MID, FLOOR, CX, CZ });
  const BUILD = { cut: buildCut, sort: buildSort, layer: buildLayer, proof: buildProof, ...Object.fromEntries(Object.entries(jobs.BUILD).map(([k, f]) => [k, () => f(q)])) };
  const UPDATE = { cut: updateCut, sort: updateSort, layer: updateLayer, proof: updateProof, ...Object.fromEntries(Object.entries(jobs.UPDATE).map(([k, f]) => [k, () => f(station, state, q)])) };
  const S = (x, y, z, w, h, p, a) => ({ x, y, z, w, h, p, a });
  function pose(s, task) {
    if (task.kind === 'cut') return s.step === 'saw' ? S(-1.9, 1.3, .1, 5.3, 3, .5, 0) : S(3.3, 2.1, 0, 8, 5.6, .2, .04);
    if (task.kind === 'sort') return S(-1.7, 1.25, -.1, 5.9, 3.5, .62, 0);
    // Banyoda sıvı dökülünce ve üçüncü cisimde bakış tanka gider.
    if (task.kind === 'bath' && (s.step !== 'bath' || s.job.wrong)) return S(3.3, 1.85, 0, 5.2, 3.9, .12, 0);
    if (task.kind === 'meb') return S(.2, 1.7, 0, 9, 5.4, .3, 0);
    if (task.kind === 'box' || task.kind === 'sieve') return S(-1.55, 1.38, .2, 6.4, 3.9, .42, 0); // ön raf kısa ekranda da görünür
    if (jobs.BUILD[task.kind]) return S(-1.55, 1.8, .1, 6.2, 3.7, .34, 0);
    if (task.kind === 'layer') return S(-1.35, 2.15, 0, 8.3, 4.3, .2, 0);
    return s.step === 'proof' ? S(-.1, 1.5, .2, 10, 5.4, .42, .05) : S(2.9, 2.1, 0, 8.6, 6, .2, .04);
  }
  function update(s, task) {
    const on = !s.done && !s.port && !!BUILD[task.kind];
    root.visible = on;
    if (!on) { built = ''; station = null; sim = null; sinker = null; scrap(root); return false; }
    const key = task.id + ':' + s.ti + ':' + s.li;
    state = s; q = task;
    if (built !== key) { scrap(root); sim = null; sinker = null; built = key; station = BUILD[q.kind](); }
    const next = s.step + s.turn;
    if (next !== stamp) { stamp = next; since = performance.now(); if (s.err) { sinker = null; } }
    UPDATE[q.kind]();
    return true;
  }
  function tick(now, dt) {
    if (!station) return;
    if (q.kind === 'sort' && state.err && now - since > 900) updateSort();
    const k = reduce.matches ? 1 : 1 - Math.exp(-dt * 7);
    station.animate?.(now, Math.min(.1, dt));
    root.traverse(o => { if (o.userData.to && !(o.userData.hold > now)) o.position.lerp(o.userData.to, k); });
    if (sim && sinker) {
      if (!reduce.matches) for (let i = 0; i < 6; i++) stepSim(sim, Math.min(.05, dt) / 6);
      sinker.position.set(CX, sim.y, CZ);
    }
  }
  // Dokunulan nesnenin eylemi; testere sürüklenirken çubuk boyunca en yakın çizgi.
  // Elle taşıma: tutulan nesne parmağı izler; bırakıldığı yer eylemi belirler.
  let grip = null;
  const onPlane = (ray, z) => ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), -z), new T.Vector3());
  function carry(ray) {
    if (!grip) return;
    const p = onPlane(ray, grip.mesh.position.z);
    if (p) { grip.mesh.userData.hold = Infinity; const at = grip.mesh.parent.worldToLocal(new T.Vector3(p.x, Math.max(BENCH, p.y - .2), grip.mesh.position.z)); grip.mesh.position.x = at.x; grip.mesh.position.y = at.y; }
  }
  // Nesnenin düğmesinden başlayan sürükleme: aynı eylemin nesnesi tutulur.
  function take(act) { grip = station?.carry?.find(c => c.act === act && c.on) || null; return !!grip; }
  // still: yerinden oynatmadan dokunuş.
  function release(ray, still) {
    if (!grip) return null;
    const c = grip, o = c.over, p = still ? null : onPlane(ray, o.z); grip = null; c.mesh.userData.hold = 0; c.mesh.userData.to = c.home.clone(); if (reduce.matches) c.mesh.position.copy(c.home);
    if (still) return c.act;
    const inside = !!p && Math.abs(p.x - o.x) <= o.w && p.y >= o.y0 && p.y <= o.y1;
    return inside === c.inside ? c.act : null;
  }
  function hit(ray) {
    if (!station) return null;
    grip = null;
    if (station.carry) {
      // Görünen parça, komşusunun geniş dokunma alanından önce gelir.
      const found = station.carry.filter(c => c.on).map(c => { const hits = ray.intersectObject(c.mesh, true).filter(h => h.object.visible && h.object.isMesh), solid = hits.find(h => !h.object.userData.pad); return { c, pad: !solid, at: solid || hits[0] }; }).filter(x => x.at).sort((a, b) => a.pad - b.pad || a.at.distance - b.at.distance)[0];
      if (found) { grip = found.c; return 'carry'; }
    }
    if (q.kind === 'site') return /^s\d$/.test(state.step) && !state.job.shown && ray.intersectObjects([station.things[Number(state.step[1])], station.area], true).length ? 'thing' : null;
    const found = ray.intersectObject(root, true).find(h => h.object.visible && h.object.userData.act);
    return found?.object.userData.act || null;
  }
  function markAt(ray) {
    const p = new T.Vector3();
    if (q.kind === 'site') { // kavanozun düzlemi: parmağın yüksekliği yüzeye, ortaya ya da dibe denk gelir
      if (!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), -station.z), p) || Math.abs(p.x - station.x) > 1.25 || p.y < BENCH - .2 || p.y > station.base + station.H + .5) return null;
      return 'flag-' + (p.y > station.base + station.H * .7 ? 'float' : p.y < station.base + station.H * .25 ? 'sink' : 'stay');
    }
    if (!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -(BENCH + .3)), p)) return null;
    return 'mark-' + Math.min(9, Math.max(1, Math.round((p.x + 4) / .42)));
  }
  /* sıradaki cismin ekrandaki yeri için (denetim betikleri) */
  const held = () => q?.kind === 'site' && /^s\d$/.test(state.step) ? station.things[Number(state.step[1])] : null;
  return { update, tick, pose, hit, markAt, held, carry, release, take, anchor: act => station?.carry?.find(c => c.act === act && c.on) || null, get on() { return root.visible; } };
}
