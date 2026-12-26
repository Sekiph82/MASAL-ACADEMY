// L12–L17 istasyonlarının görünümü. Yalnız çizim; karar rules.js ve jobs.js’tedir.
import * as T from 'three';

const PI = Math.PI;
// L24 kavanozunun yeri; ekran düğmeleri ve dokunuş aynı yükseklikleri kullanır (bench: .64).
const SITE = { x: -2.6, z: -.25, H: 1.7, base: .14 };
const MAT = { 'Çam': 0xc9864a, 'Meşe': 0x8a5a30, 'Mum': 0xf1dfa8, 'Kauçuk': 0x3d4650, 'Kil': 0xc0704a, 'Cam': 0x8fd3e8, 'Alüminyum': 0xc3ccd3, 'Demir': 0x5d646c };
const PAINT = [0x2f9e8f, 0xd9754c, 0x6f78c9, 0xc9a13b, 0xb35c8d];

const zones = bench => ({ float: bench + SITE.base + SITE.H - .02, stay: bench + SITE.base + SITE.H * .46, sink: bench + SITE.base + .04 });

export function createJobs3d(h) {
  const { piece, doubled, beadsOf, boxOf, sieveLiquid, left, floating, planOf, askOf, layout, wide } = window.SINK_JOBS;
  const { mesh, rim, lathe, material, group, tag, pick, slide, scrap, root, P, BENCH, TOP, MID, FLOOR, CX, CZ } = h;
  const glass = () => material(0xd8fbff, .26);
  const yourPlace = window.SINK_TEXT?.('yourPlace') || 'Senin yerin';
  window.SINK_SITE = { x: SITE.x, z: SITE.z, zones: zones(BENCH) };
  // Camlı silindir: içindeki sıvı tabandan ölçeklenir.
  function cylinder(g, x, z, r, height, color = 0x37bfe0) {
    const c = group(g); c.position.set(x, BENCH, z);
    lathe(c, 0, 0, 0, [[0, 0], [r, 0], [r, height], [r + .05, height + .06]], glass()).renderOrder = 7;
    const liquid = mesh(c, new T.CylinderGeometry(r - .03, r - .03, 1, 32), material(color, .85), 0, 0, 0); liquid.renderOrder = 5;
    for (let i = 1; i < 8; i++) mesh(c, new T.BoxGeometry(.16, .012, .02), 0x10364b, 0, i * height / 8, r + .005);
    c.userData = { height, level(f) { const y = Math.max(.001, f * height); liquid.visible = f > 0; liquid.scale.y = y; liquid.position.y = y / 2; } };
    c.userData.level(0); return c;
  }
  const block = (g, side, color, x, y, z) => mesh(g, new T.BoxGeometry(side, side, side), material(color), x, y + side / 2, z, true);
  const ball = (g, r, color, x, y, z) => mesh(g, new T.SphereGeometry(r, 24, 16), material(color, 1, { roughness: .3 }), x, y, z, true);

  const paint = hex => parseInt(hex.slice(1), 16);
  // Elle taşınan nesne: act = bırakılınca (ya da dokununca) olan eylem, over = bırakılacak yer (düzlem z, x aralığı, y aralığı).
  const held = (mesh, act, over, inside = true) => ({ mesh, act, over, inside, on: false, home: mesh.position.clone() });
  // ---- L18 ve L19: sayılar parçaların üstünde okunur
  // Çok satırlı etiket: [satır, satır]; dot verilirse solda maddenin rengi.
  function plate(g, lines, w, h, x, y, z, dot) {
    const c = document.createElement('canvas'); c.width = Math.round(w * 400); c.height = Math.round(h * 400);
    const k = c.getContext('2d'); k.fillStyle = '#fffced'; k.beginPath(); k.roundRect(2, 2, c.width - 4, c.height - 4, 18); k.fill(); k.lineWidth = 4; k.strokeStyle = '#10364b'; k.stroke();
    const left = dot ? 34 : 0; if (dot) { k.fillStyle = dot; k.fillRect(10, 12, 24, c.height - 24); k.strokeRect(10, 12, 24, c.height - 24); }
    k.fillStyle = '#10364b'; k.textAlign = 'center'; k.textBaseline = 'middle';
    const step = (c.height - 10) / lines.length;
    lines.forEach((t, i) => { let size = Math.min(step * .86, 66); k.font = `900 ${size}px system-ui`; const wide = k.measureText(t).width, room = c.width - left - 16; if (wide > room) k.font = `900 ${size * room / wide}px system-ui`; k.fillText(t, left + (c.width - left) / 2, 7 + step * (i + .5)); });
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true }));
    m.position.set(x, y, z); m.renderOrder = 9; g.add(m); return m;
  }
  // Madde dokuları: tahta damarlı, mantar açık ve benekli, kum torbası dokuma, çakıl taneli.
  const skins = {};
  function skin(mat) {
    if (skins[mat]) return skins[mat];
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const k = c.getContext('2d'), rnd = (() => { let a = 7; return n => (a = (a * 48271) % 2147483647) % n; })();
    const base = { wood: '#c9894a', cork: '#ecd3a2', sand: '#d9b36a', gravel: '#9a9ca1' }[mat];
    k.fillStyle = base; k.fillRect(0, 0, 128, 128);
    if (mat === 'wood') { k.strokeStyle = '#6e3f18'; for (let y = 8; y < 128; y += 17) { k.lineWidth = 3 + rnd(4); k.beginPath(); k.moveTo(0, y); k.bezierCurveTo(40, y - 9 + rnd(18), 90, y - 9 + rnd(18), 128, y); k.stroke(); } k.beginPath(); k.ellipse(82, 62, 12, 7, 0, 0, 7); k.stroke(); }
    if (mat === 'cork') for (let i = 0; i < 150; i++) { k.fillStyle = i % 3 ? '#a5763f' : '#fff0cc'; k.fillRect(rnd(126), rnd(126), 3 + rnd(5), 2 + rnd(4)); }
    if (mat === 'sand') { k.strokeStyle = '#a8823f'; k.lineWidth = 2; for (let i = 0; i < 128; i += 9) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i, 128); k.moveTo(0, i); k.lineTo(128, i); k.stroke(); } }
    if (mat === 'gravel') for (let i = 0; i < 90; i++) { k.fillStyle = ['#6d7076', '#c8c9cc', '#81766b'][i % 3]; k.beginPath(); k.arc(rnd(128), rnd(128), 3 + rnd(7), 0, 7); k.fill(); }
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    return (skins[mat] = tex);
  }
  // Modülün eni hacmiyle orantılı (jobs.js wide). Su dozu hacim eklemez, ince bir doz olarak görünür.
  function module(g, p) {
    const c = group(g), w = wide(p) - .02, h = .34, d = .42, box = (mat, y = h / 2) => mesh(c, new T.BoxGeometry(w, h, d), mat, 0, y, 0, true);
    const edges = color => { const e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w, h, d)), new T.LineBasicMaterial({ color })); e.position.y = h / 2; c.add(e); };
    if (skinned.includes(p.mat)) { const m = new T.MeshStandardMaterial({ map: skin(p.mat).clone(), roughness: p.mat === 'wood' ? .5 : .9 }); m.map.needsUpdate = true; box(m); edges(0x6e4a22); }
    else if (p.mat === 'iron') { box(material(0x3f464f, 1, { metalness: .85, roughness: .28 })); for (const x of [-w * .3, w * .3]) mesh(c, new T.CylinderGeometry(.035, .035, .03, 12), material(0x9aa4ad, 1, { metalness: .8 }), x, h + .015, 0); edges(0x1c2127); }
    else if (p.mat === 'air') { box(material(0xe9fbff, .34)).renderOrder = 6; edges(0x2b8fb0); mesh(c, new T.CylinderGeometry(.045, .045, .07, 12), material(0x2b8fb0), 0, h + .035, 0); }
    else if (p.mat === 'water') { box(material(0x2f8fe0, .85)); edges(0x0d3f6e); }
    else if (p.mat === 'frame') { box(material(0xc3ccd3, .22)).renderOrder = 6; edges(0x40505c); for (const x of [-w / 2 + .03, w / 2 - .03]) mesh(c, new T.BoxGeometry(.05, h, d), material(0x8d9aa4), x, h / 2, 0); }
    else box(material(paint(p.color), 1, { roughness: .35 }));
    return c;
  }
  const skinned = ['wood', 'cork', 'sand', 'gravel'];
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const between = (a, b, f) => new T.Vector3(...a).lerp(new T.Vector3(...b), clamp01(f));
  const BOX_HOME = [-3.0, BENCH, -.75], TANK_H = 1.5;
  // Cam tank: sıvı kendi rengiyle, yüzeyi belirgin.
  function tank(g, l, x, w, side) {
    const base = BENCH + .1, z = -.3, d = .95;
    rim(g, x, BENCH, z, w + .14, .1, d + .14, 0x103d55, .05);
    mesh(g, new T.BoxGeometry(w + .06, 1.3, .04), 0xf2fbff, x, base + .65, z - d / 2 - .06);
    mesh(g, new T.BoxGeometry(w - .06, 1.2, d - .06), material(paint(l.color), .66), x, base + .6, z).renderOrder = 4;
    mesh(g, new T.BoxGeometry(w - .06, .03, d - .06), material(paint(l.color), .72), x, base + 1.2, z).renderOrder = 5;
    for (const dx of [-w / 2, w / 2]) for (const dz of [-d / 2, d / 2]) mesh(g, new T.BoxGeometry(.04, TANK_H, .04), 0x103d55, x + dx, base + TANK_H / 2, z + dz);
    for (const dz of [-d / 2, d / 2]) mesh(g, new T.BoxGeometry(w, .035, .035), 0x103d55, x, base + TANK_H, z + dz);
    // Tek tankta etiket tankın solunda: ekranın köşesindeki düğmeler ve yüzen kutu onu kapatmaz.
    if (side) plate(g, [l.name, `${l.m} g · ${l.v} cm³`], 1.0, .36, x - w / 2 - .52, base + 1.25, z);
    else plate(g, [l.name, `${l.m} g · ${l.v} cm³`], Math.min(1.2, w - .1), .38, x, BENCH + .2, z + d / 2 + .65); // tankın önünde: üst düğmeler, çerçeve ve yüzen kutu onu kesmez
    return { x, z, base, surface: base + 1.2 };
  }
  // Kutunun sıvıdaki tabanı: yüzen yarı dışarıda, askıdaki ortada, batan dipte.
  const rest = (t, r, scale) => ({ float: t.surface - .3 * scale, stay: t.base + .42, sink: t.base + .02 })[r];
  const away = st => st.crate.position.distanceTo(new T.Vector3(...BOX_HOME)) > .08;
  // Dar modüller de tutulabilsin: görünmeyen, modülden sığ bir dokunma payı (gerçek yüzey hep önde kalır).
  function padded(m, w) { const pad = mesh(m, new T.BoxGeometry(Math.max(w, .32), .5, .2), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }), 0, .2, 0); pad.userData.pad = true; return m; }
  // Kutunun içi ve yeri her karede tazelenir; yanlış denemeden sonra 3 saniye sıvıda kalır.
  function fillBox(st, q) {
    // Dönüş yolundaki kutu eski içeriğini taşır; yeni içerik tezgâha varınca görünür.
    const show = !!st.shown && (!st.home || st.shown.keep || away(st)), list = show ? st.shown.list : st.now.list, sealed = show || st.now.sealed;
    const key = JSON.stringify([list, sealed, !!show]);
    if (key === st.drawn) return;
    st.drawn = key;
    const c = st.crate; scrap(c); st.carry = [];
    const W = 2.0;
    rim(c, 0, 0, 0, W, .1, .6, 0x8a5a30, .05);
    plate(c, [(q.cargo ? 'gövde + kamera ' : 'gövde ') + (q.base.m + (q.cargo?.m || 0)) + ' g · ' + (q.base.v + (q.cargo?.v || 0)) + ' cm³'], 1.5, .2, 0, .11, .36);
    if (q.cargo) { mesh(c, new T.BoxGeometry(.34, .2, .2), 0x10364b, -.75, .56, -.22); mesh(c, new T.SphereGeometry(.07, 16, 12), 0x8fd3e8, -.75, .56, -.1); }
    // Aynı modüller yan yana dizilir ve tek etiket taşır.
    const groups = layout(q, list);
    groups.forEach((g, n) => {
      const p = q.parts[g.i], w = wide(p), times = g.n > 1 ? g.n + '×' : '';
      for (let k = 0; k < g.n; k++) {
        const one = module(c, p); one.position.set(g.from + w * (k + .5), .1, 0);
        if (st.acts.has('take-' + g.i) && !show) st.carry.push(Object.assign(held(padded(one, w), 'take-' + g.i, { x: BOX_HOME[0], w: 1.15, y0: BENCH + .02, y1: BENCH + 1.3, z: BOX_HOME[2] }, false), { on: true }));
      }
      plate(c, [times + p.m + ' g', times + p.v + ' cm³'], Math.max(.42, Math.min(.66, g.to - g.from)), .32, (g.from + g.to) / 2, .98 + (n % 2 ? .34 : 0), .1);
    });
    if (sealed) { // kapak: kapanırken yukarıdan iner
      const lid = group(c);
      mesh(lid, new T.BoxGeometry(W, .05, .58), material(0xc9a36a, .42), 0, .48, 0).renderOrder = 6;
      for (const x2 of [-W / 2 + .03, W / 2 - .03]) for (const z2 of [-.27, .27]) mesh(lid, new T.BoxGeometry(.05, .4, .05), 0x6e4a22, x2, .28, z2);
      for (const z2 of [-.27, .27]) mesh(lid, new T.BoxGeometry(W, .05, .05), 0x6e4a22, 0, .48, z2);
      if (!st.sealedBefore && !show && !h.reduce.matches) { lid.position.y = .55; lid.userData.to = new T.Vector3(0, 0, 0); }
    }
    st.sealedBefore = sealed;
    if (!show && !st.now.sealed) st.shelf.forEach(({ m }, i) => { if (st.acts.has('part-' + i)) st.carry.push(Object.assign(held(m, 'part-' + i, { x: BOX_HOME[0], w: 1.15, y0: BENCH - .1, y1: BENCH + 1.3, z: BOX_HOME[2] }), { on: true })); });
    else st.shelf.forEach(({ m }) => { m.userData.to = null; });
    if (st.twin) { scrap(st.twin); if (show) for (const o of c.children) st.twin.add(o.clone()); }
  }
  function moveBox(st, now, dt) {
    // Bekleme kutu sıvıya VARINCA başlar; çocuk bir şeye dokunursa kutu hemen döner.
    if (st.shown && !st.shown.keep && st.arrived && now - st.arrived > 3000) st.home = true;
    fillBox(st, st.q);
    document.getElementById('hot').classList.toggle('boxaway', !!st.shown && (!st.home || away(st)));
    const show = st.shown && !(st.home && !st.shown.keep), two = !!st.twin, scale = two ? .6 : 1, still = h.reduce.matches;
    [st.crate, st.twin].forEach((c, i) => {
      if (!c) return;
      const r = show && (i ? st.shown.r2 : st.shown.r), t = st.tanks[i];
      const to = r ? new T.Vector3(t.x, rest(t, r, scale), t.z) : new T.Vector3(...BOX_HOME);
      // Tankın camından geçmez: önce üstüne kalkar, sonra iner.
      const above = r && (Math.abs(c.position.x - t.x) > .12 && c.position.y < t.base + TANK_H + .15);
      const over = r && Math.abs(c.position.x - t.x) > .12;
      const high = st.tanks[0].base + TANK_H + .3, leaving = !r && c.position.x > -1.9 && c.position.y < high - .15;
      const aim = over ? new T.Vector3(above ? c.position.x : t.x, t.base + TANK_H + .3, above ? c.position.z : t.z) : leaving ? new T.Vector3(c.position.x, high, c.position.z) : to;
      if (still) c.position.copy(to); else c.position.lerp(aim, 1 - Math.exp(-dt * 6));
      if (!i && r && !st.arrived && c.position.distanceTo(to) < .08) st.arrived = now;
      c.scale.setScalar(r ? scale : 1); c.visible = i === 0 || !!r;
    });
  }
  // Döküm: sürahi kalkar, eğilir, seviye yükselir. Kepçe: girer, yüzenleri alır, tekneye götürür.
  function playSieve(st, now) {
    const a = st.anim, p = clamp01((now - a.t0) / (a.kind === 'pour' ? (a.from ? 2700 : 1700) : 2100));
    const top = st.base + st.H, set = (c, v) => c.position.copy(v);
    if (a.kind === 'pour') {
      const cut = a.from ? .36 : 0;
      if (p < cut) { // eski sıvı boşaltılır: seviye iner, yüzenler onunla çöker
        const level = 1 - p / cut, s0 = st.base + st.H * level;
        st.juice.color.set(a.from); st.skinTop.color.set(a.from); st.stream.visible = false; if (st.tag) st.tag.visible = false; // eski sıvı boşalırken yeni ad görünmez
        st.liquid.scale.y = Math.max(.01, level); st.liquid.position.y = st.base + st.H * level / 2; st.surface.position.y = st.ring.position.y = s0;
        st.pieces.forEach((list, i) => list.forEach((c, n) => c.position.y = a.ys[i][n] > st.base + .1 ? Math.min(a.ys[i][n], Math.max(st.base + .03, s0 - .12)) : a.ys[i][n]));
        return;
      }
      const t = (p - cut) / (1 - cut);
      if (st.tag) st.tag.visible = true;
      st.juice.color.set(a.to); st.skinTop.color.set(a.to);
      const j = st.jugs[a.jug], home = j && j.userData.home, lip = new T.Vector3(st.x - st.r - .05, top + .55, st.z + .1);
      if (j) j.userData.to = null;
      const f = t < .25 ? t / .25 : t > .8 ? (1 - t) / .2 : 1;
      if (j && !a.salt) { j.position.copy(home).lerp(lip, f); j.rotation.z = -1.75 * clamp01((f - .5) * 2); }
      const level = a.salt ? 1 : clamp01((t - .25) / .55);
      st.stream.visible = !a.salt && t > .25 && t < .8;
      const s0 = st.base + st.H * level; st.stream.scale.y = top + .45 - s0; st.stream.position.set(st.x - st.r * .55, (top + .45 + s0) / 2, st.z + .1);
      st.liquid.scale.y = Math.max(.01, level); st.liquid.position.y = st.base + st.H * level / 2; st.surface.position.y = st.ring.position.y = st.base + st.H * level;
      st.pieces.forEach((list, i) => list.forEach((c, n) => { const g = st.goal[i][n], y = g[1] > st.base + .1 && g[0] < st.x + st.r ? Math.min(g[1], Math.max(st.base + .03, s0 - .12)) : g[1]; set(c, new T.Vector3(g[0], y, g[2])); }));
      if (p >= 1 && j) { j.position.copy(home); j.rotation.z = 0; }
    } else {
      const tub = st.tubs[a.up[0] ?? 0], L = st.LADLE, mid = [st.x, top + .5, st.z], dip = [st.x, top - .32, st.z], lift = [st.x, top + .65, st.z], to = [tub[0], tub[2] + .7, tub[1]], back = [st.x, top - .2, st.z];
      const at = p < .2 ? between(L, mid, p / .2) : p < .35 ? between(mid, dip, (p - .2) / .15) : p < .5 ? between(dip, lift, (p - .35) / .15) : p < .75 ? between(lift, a.ok ? to : back, (p - .5) / .25) : between(a.ok ? to : back, L, (p - .75) / .25);
      st.ladle.position.copy(at);
      const inside = p >= .35 && p < .75;
      st.pieces.forEach((list, i) => list.forEach((c, n) => {
        const g = st.goal[i][n];
        if (!a.up.includes(i)) return set(c, new T.Vector3(...g));
        // Kaldırılan parçalar kepçeyle gider; iki tür birden geldiyse kovaya geri dökülür.
        if (p < .35) return set(c, new T.Vector3(st.x + (n - 1) * .3 + (a.up.indexOf(i) - .5) * .2, top - .1, st.z + (i % 2) * .2 - .1));
        if (inside) return set(c, st.ladle.position.clone().add(new T.Vector3((n - 1) * .17, .04 + a.up.indexOf(i) * .14, (i % 2) * .08 - .04)));
        set(c, between(c.position.toArray(), g, (p - .75) / .25));
      }));
      if (p >= 1) st.ladle.position.set(...L);
    }
    if (p >= 1) { st.anim = null; st.stream.visible = false; st.settle(); st.after?.(); }
  }

  // L21 donma tezgâhı. Seçim yapılınca su/kap değişir; “kışı getirince” (s.job.seen) madde gerçek yerine donar.
  const COLD_Y = BENCH + .1;
  function vessel(g, x, z, r, H, max, level, color, ice) {
    const c = cylinder(g, x, z, r, H, color); c.position.y = COLD_Y; c.userData.level(level / max);
    if (ice) c.children[1].material = material(0xeaf6ff, .93);
    rim(g, x, BENCH, z, r * 2 + .12, .1, r * 2 + .1, 0x103d55, .04);
    return c;
  }
  const mark = (g, x, z, r, y, color = 0xe0562b) => { const m = mesh(g, new T.TorusGeometry(r + .06, .025, 8, 40), color, x, y, z); m.rotation.x = PI / 2; return m; };
  function drawCold(st, s, q) {
    const seen = s.job.seen, pick = seen ? seen.pick : null, now = seen ? pick : window.SINK_JOBS.coldPick(s, q), ice = window.SINK_JOBS.ICE;
    const g = st.now; scrap(g);
    const at = k => window.SINK_JOBS.coldSpot(q, k);
    // Seçenek düğmesinden kaptaki gerçek yüksekliğe ince bir çizgi.
    const lead = (x, r, H, max) => q.opts.forEach((v, i) => {
      const [bx, by, bz] = at(i), from = new T.Vector3(x + r, COLD_Y + v / max * H, -.2), to = new T.Vector3(bx - .28, by, bz), d = to.clone().sub(from);
      const line = mesh(g, new T.CylinderGeometry(.009, .009, d.length(), 6), 0x10364b, 0, 0, 0);
      line.position.copy(from).addScaledVector(d, .5); line.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      mesh(g, new T.BoxGeometry(.22, .016, .02), 0x10364b, x + r - .1, from.y, -.2 + r);
    });
    if (q.ask === 'fill' || q.ask === 'mark' || q.ask === 'melt') {
      const x = -2.3, r = .55, H = 1.9, max = q.ask === 'fill' ? q.cap : q.ask === 'mark' ? 120 : 180;
      const water = q.ask === 'fill' ? (now === null ? 0 : q.opts[now]) : q.water;
      const level = q.ask === 'melt' ? (seen ? q.ice * ice : q.ice) : seen ? water / ice : water;
      vessel(g, x, -.2, r, H, max, level, 0x37bfe0, q.ask === 'melt' ? !seen : !!seen);
      if (now !== null) mark(g, x, -.2, r, COLD_Y + q.opts[now] / max * H);
      lead(x, r, H, max);
      if (q.ask === 'fill') {
        mark(g, x, -.2, r, COLD_Y + H + .02, 0x10364b);
        plate(g, ['şişe ' + q.cap + ' cm³'], 1.0, .24, x - 1.25, COLD_Y + H, 0);
        if (seen && water / ice > q.cap + .5) { const lid = mesh(g, new T.CylinderGeometry(r + .05, r + .05, .09, 32), 0xc9563a, x + .45, COLD_Y + water / ice / max * H + .2, -.2); lid.rotation.z = .5; }
        plate(g, [now === null ? 'boş' : (seen ? 'buz' : 'su ' + water + ' cm³')], .9, .24, x, BENCH + .2, .6);
      } else plate(g, [q.ask === 'mark' ? (seen ? 'buz' : 'su ' + q.water + ' cm³') : (seen ? 'su' : 'buz ' + q.ice + ' cm³')], .95, .26, x, BENCH + .2, .6);
    } else if (q.ask === 'mass') {
      // Terazi: solda şişe, sağda kefe. Donduktan sonra kol gerçek farka göre yatar.
      const tilt = seen ? Math.max(-.14, Math.min(.14, (q.answer - pick) * .02)) : 0, cx = -2.3, y = COLD_Y + .5;
      mesh(g, new T.CylinderGeometry(.09, .2, .5, 20), 0x103d55, cx, BENCH + .25, -.2, true);
      const beam = group(g); beam.position.set(cx, y, -.2); beam.rotation.z = tilt;
      mesh(beam, new T.BoxGeometry(2.6, .07, .12), 0x103d55, 0, 0, 0);
      const dy = 1.1 * Math.sin(tilt);
      for (const side of [-1, 1]) mesh(g, new T.CylinderGeometry(.55, .5, .07, 32), 0x8aa0b0, cx + side * 1.1, y + .08 + side * dy, -.2, true);
      const c = cylinder(g, cx - 1.1, -.2, .3, 1.2, 0x37bfe0); c.position.y = y + .12 - dy; c.userData.level((seen ? q.water / ice : q.water) / 60);
      if (seen) c.children[1].material = material(0xeaf6ff, .93);
      (s.job.blocks || []).concat(seen ? splitG(pick, q.blocks) : []).forEach((b, i) => block(g, .16 + b * .004, 0xc9a13b, cx + .86 + (i % 3) * .24, y + .12 + dy + Math.floor(i / 3) * .25, -.2));
      plate(g, [seen ? 'buz' : 'su ' + q.water + ' g'], .8, .24, cx - 1.1, BENCH + .18, .45);
      plate(g, [(seen ? pick : (now ?? 0)) + ' g'], .6, .24, cx + 1.1, BENCH + .18, .45);
    } else if (q.ask === 'tank') {
      const x = -2.9, r = .42, H = 1.6, need = q.water / ice - q.water, chosen = now === null ? null : q.opts[now];
      vessel(g, x, -.2, r, H, q.water, q.water, 0x37bfe0, !!seen);
      plate(g, ['boru ' + q.water + ' cm³', seen ? 'buz' : 'su ' + q.water + ' g'], 1.0, .4, x - .98, COLD_Y + .8, 0);
      if (chosen !== null) {
        const h2 = .14 + chosen * .022, y = COLD_Y + H + .04, t2 = cylinder(g, x, -.2, .34, h2, 0x37bfe0); t2.position.y = y;
        t2.userData.level(seen ? Math.min(1, need / chosen) : 0);
        if (seen) { t2.children[1].material = material(0xeaf6ff, .93); if (chosen < need) { block(g, .26, 0xeaf6ff, x + .2, y + h2 + .05, -.2); block(g, .18, 0xeaf6ff, x - .25, y + h2 + .12, -.1); } }
      }
      q.opts.forEach((v, i) => { if (now === i) return; const [bx] = at(i), c = cylinder(g, bx, .1, .24, .14 + v * .022, 0x37bfe0); c.position.y = BENCH + .42; });
    } else if (q.ask === 'jars' || q.ask === 'nets') {
      q.jars.forEach((j, i) => {
        const jars = q.ask === 'jars', x = jars ? -3.6 + i * 1.35 : -3.9 + i * 1.75, r = jars ? .4 : .5, H = 1.45, color = paint(j.color), grows = j.solid < j.liquid;
        const scooped = jars && (now || []).includes(i), fill = jars ? (scooped ? .84 : 1) : .92;
        const frozen = jars && !!seen;
        const c = vessel(g, x, -.2, r, H, 1, frozen ? fill * j.liquid / j.solid : fill, color, false);
        if (frozen) { c.children[1].material = material(color, .96); if (fill * j.liquid / j.solid > 1.02) for (const dx of [-r, r]) block(g, .14, color, x + dx, COLD_Y + H - .05, .1); }
        plate(g, [j.name], jars ? 1.0 : 1.1, .26, x, BENCH + (jars ? 1.8 : 1.9), 0, j.color);
        if (scooped) { mesh(g, new T.SphereGeometry(.14, 16, 10), material(color), x + .42, COLD_Y + H + .2, -.1); mesh(g, new T.CylinderGeometry(.025, .025, .5, 8), 0x103d55, x + .6, COLD_Y + H + .36, -.1).rotation.z = -.85; }
        if (!jars) {
          const at2 = (now === null ? s.job.net : seen ? pick : s.job.net)?.[i];
          c.children[1].material = material(color, .5);
          if (at2 !== undefined) { const y = COLD_Y + (at2 === 0 ? H * .9 : .14); mark(g, x, -.2, r, y, 0xe0562b); for (const a of [-.6, 0, .6]) mesh(g, new T.BoxGeometry(.02, .02, r * 1.9), 0xe0562b, x, y, -.2).rotation.y = a; }
          if (seen) for (let n = 0; n < 4; n++) block(g, .17, 0xfff6de, x - .27 + n * .18, COLD_Y + (grows ? H * fill - .1 : .02) + (n % 2) * .04, -.2 + (n % 2) * .16);
        }
      });
    } else {
      // Göl kesiti: buz seçilen katmana (dondurunca hep yüzeye), balık seçilen derinliğe.
      const x = -1.65, w = 3.5, H = 2.0, ys = [COLD_Y + H - .14, COLD_Y + H * .52, COLD_Y + .22], j = s.job;
      mesh(g, new T.BoxGeometry(w + .1, .1, 1.1), 0x8a5a30, x, BENCH + .05, -.3);
      mesh(g, new T.BoxGeometry(w, H, .9), material(0x2f8fe0, .5), x, COLD_Y + H / 2, -.3).renderOrder = 4;
      const slab = seen ? 0 : j.ice, fish = seen ? pick[1] : j.fish;
      if (slab !== undefined) mesh(g, new T.BoxGeometry(w + .04, .28, .94), material(0xeaf6ff, seen ? .96 : .7), x, ys[slab], -.3).renderOrder = 6;
      if (fish !== undefined) {
        const f = group(g); f.position.set(x + .5, ys[fish], .25);
        mesh(f, new T.SphereGeometry(.22, 20, 14), 0xf08a2a, 0, 0, 0).scale.set(1.5, .85, .6);
        mesh(f, new T.ConeGeometry(.17, .28, 4), 0xf08a2a, -.42, 0, 0).rotation.z = -PI / 2;
        mesh(f, new T.SphereGeometry(.035, 8, 8), 0x10364b, .2, .05, .15);
      }
    }
  }
  // Donduktan sonra kefede hangi ağırlıklar var: yanlış denemede de aynı gramla görünür.
  const splitG = (total, list) => { const out = []; for (const b of list) while (total >= b) { out.push(b); total -= b; } return out; };

  const BUILD = {
    cold(q) {
      const g = group(root), now = group(g);
      // Kış bulutu: parmakla kapların üstüne indirilir ya da dokunulur.
      const cloud = group(g); cloud.position.set(-1.25, 3.25, .5);
      for (const [dx, dy, r] of [[-.3, 0, .2], [0, .1, .28], [.32, 0, .21]]) mesh(cloud, new T.SphereGeometry(r, 20, 14), material(0xeef7ff, 1), dx, dy, 0);
      plate(cloud, ['kış ❄'], .62, .22, 0, -.06, .32);
      const st = { g, now, cloud, key: '', carry: [held(cloud, 'chill', { x: -1.9, w: 2.0, y0: BENCH - .2, y1: 2.9, z: .5 })] };
      return st;
    },
    box(q) {
      const g = group(root);
      const two = !!q.also, liquids = [q.liquid, ...(two ? [q.also.liquid] : [])];
      const tanks = liquids.map((l, i) => tank(g, l, two ? -.86 + i * 1.36 : .02, two ? 1.28 : 2.25, !two));
      const crate = group(g); crate.position.set(...BOX_HOME);
      const twin = two ? group(g) : null;
      const shelf = q.way === 'bpredict' ? [] : q.parts.map((p, i) => {
        const x = -4.05 + i * 1.05, m = padded(module(g, p), wide(p)); m.position.set(x, BENCH, .75);
        const note = plate(g, [p.m + ' g', p.v + ' cm³'], .6, .34, x, BENCH + .19, 1.12);
        return { m, note };
      });
      const st = { g, crate, twin, shelf, tanks, carry: [], key: '', drawn: '', shown: null, q, arrived: 0, home: false, sealedBefore: true, now: { list: [], sealed: false }, acts: new Set() };
      st.fill = () => fillBox(st, q); st.animate = (now, dt) => moveBox(st, now, dt);
      return st;
    },
    sieve(q) {
      const g = group(root), x = -.72, z = -.3, r = .95, H = 1.3, base = BENCH + .1;
      rim(g, x, BENCH, z, r * 2 + .16, .1, r * 2, 0x103d55, .05);
      lathe(g, x, base, z, [[0, 0], [r, 0], [r, H + .3], [r + .06, H + .37]], glass()).renderOrder = 7;
      mesh(g, new T.BoxGeometry(r * 2 + .1, H + .12, .05), 0xf2fbff, x, base + H / 2, z - r - .1);
      const juice = material(0x2f8fe0, .62), liquid = mesh(g, new T.CylinderGeometry(r - .03, r - .03, H, 40), juice, x, base + H / 2, z); liquid.renderOrder = 3; liquid.visible = false;
      const skinTop = material(0x2f8fe0, .82), surface = mesh(g, new T.CircleGeometry(r - .04, 40), skinTop, x, base + H, z); surface.rotation.x = -PI / 2; surface.renderOrder = 4; surface.visible = false;
      const ring = mesh(g, new T.TorusGeometry(r - .04, .03, 8, 48), material(0x10364b), x, base + H, z); ring.rotation.x = PI / 2; ring.visible = false;
      // Parçalar sıvının boyasına bulanmaz: sıvıdan sonra çizilir.
      const clear = o => { o.traverse(m => { if (m.isMesh || m.isLineSegments) { m.material.transparent = true; m.renderOrder = 8; } }); return o; };
      const shape = (parent, k, i, s = .25) => {
        const c = group(parent), m = material(paint(k.color), 1, { roughness: .4 });
        if (i === 1) mesh(c, new T.SphereGeometry(s * .58, 18, 12), m, 0, s / 2, 0, true); else if (i === 2) mesh(c, new T.OctahedronGeometry(s * .72), m, 0, s * .55, 0, true); else mesh(c, new T.BoxGeometry(s, s, s), m, 0, s / 2, 0, true);
        const e = new T.LineSegments(new T.EdgesGeometry(c.children[0].geometry, 25), new T.LineBasicMaterial({ color: 0x10364b })); e.position.copy(c.children[0].position); c.add(e);
        return clear(c);
      };
      const pieces = q.kinds.map((k, i) => [...Array(k.n).keys()].map(j => { const c = shape(g, k, i); c.position.set(x, base, z); c.rotation.y = j * 1.1 + i; return pick(c, 'kind-' + i); }));
      // Her türün adı ve sayıları kendi teknesinin önünde.
      const tubs = q.kinds.map((k, i) => { const tx = .66, tz = -.95 + i * .9, y = BENCH + (q.kinds.length - 1 - i) * .58; if (y > BENCH + .01) mesh(g, new T.BoxGeometry(.8, y - BENCH, .5), 0x8a5a30, tx, (BENCH + y) / 2, tz); rim(g, tx, y, tz, .86, .2, .55, 0xfffced, .07); plate(g, [k.name, `${k.m} g · ${k.v} cm³`], .82, .34, tx, y + .12, tz + .36, k.color); return [tx, tz, y]; });
      // Sürahiler solda: arkadakiler yüksek rafta; kova görünür kalır.
      const plan = q.way === 'splan', ask = q.way === 'spick';
      const spots = plan ? [[-3.7, 0, .5], [-2.9, 0, .5], [-2.1, 0, .5]] : ask ? [[-3.5, 0, -.3]] : [[-3.9, 0, .5], [-3.25, 0, .5], [-2.6, 0, .5], [-1.95, 0, .5]];
      const jug = (l, pos) => {
        const j = group(g); j.position.set(pos[0], BENCH + pos[1], pos[2]); j.userData.home = j.position.clone();
        const body = group(j);
        lathe(body, 0, 0, 0, [[0, 0], [.29, 0], [.33, .5], [.18, .64], [.22, .76]], glass()).renderOrder = 7;
        mesh(body, new T.CylinderGeometry(.28, .26, .46, 24), material(paint(l.color), .88), 0, .24, 0).renderOrder = 5;
        plate(body, [...(ask ? [l.name] : []), l.m + ' g', l.v + ' cm³'], ask ? .74 : .52, ask ? .46 : .36, 0, .26, .36);
        return j;
      };
      const jugs = ask ? [] : (plan ? [] : q.liquids.map((l, i) => jug(l, spots[i])));
      const stream = mesh(g, new T.CylinderGeometry(.055, .075, 1, 12), material(0x2f8fe0, .9), x, base, z); stream.visible = false; stream.renderOrder = 6;
      const ladle = group(g), LADLE = [-.72, BENCH + .05, 1.2]; ladle.position.set(...LADLE);
      mesh(ladle, new T.TorusGeometry(.3, .045, 8, 32), material(0x103d55), 0, .03, 0).rotation.x = PI / 2;
      mesh(ladle, new T.CircleGeometry(.29, 24), material(0x8aa0b0, .55), 0, .02, 0).rotation.x = -PI / 2;
      mesh(ladle, new T.CylinderGeometry(.055, .055, .5, 10), material(0x103d55), .54, .08, 0).rotation.z = PI / 2;
      if (ask || plan) ladle.visible = false; else clear(ladle);
      // Doymuş suya atılan tuz dipte beyaz bir yığın kalır.
      const heap = group(g); heap.visible = false; if (q.salt) for (let i = 0; i < 14; i++) block(heap, .09, 0xffffff, x + .35 + Math.cos(i * 2.4) * .22 * (i % 3), base + (i % 2) * .04, z + .3 + Math.sin(i * 2.4) * .14 * (i % 3));
      const salt = group(g); if (q.salt) { salt.position.set(-2.0, BENCH, 1.3); mesh(salt, new T.CylinderGeometry(.22, .26, .36, 20), material(0xfffced), 0, .18, 0, true); plate(salt, ['tuz'], .36, .2, 0, .2, .28); }
      const over = { x, w: r + .2, y0: BENCH - .1, y1: base + H + 1.2, z };
      // “Dökmeden bil”: her türden bir örnek; yukarı kaldırılan “yüzecek” demektir.
      const samples = ask ? q.kinds.map((k, i) => { const c = shape(g, k, i, .34); c.position.set(-3.95 + i * 1.1, BENCH, .95); return c; }) : [];
      const carry = [...jugs.map((j, i) => held(j, 'jug-' + i, over)), ...(ask || plan ? [] : [held(ladle, 'skim', over)]), ...(q.salt ? [held(salt, 'salt', over)] : []),
        ...samples.map((c, i) => held(c, 'kind-' + i, { x, w: r + .5, y0: base + .6, y1: base + H + 1.8, z }))];
      const st = { g, liquid, surface, ring, juice, skinTop, heap, last: null, pieces, tubs, jugs, jug, spots, stream, ladle, LADLE, samples, carry, x, z, r, H, base, used: '', tried: 0, askName: '', inside: '', tag: null, anim: null, goal: [] };
      st.settle = () => {
        liquid.scale.y = 1; liquid.position.y = base + H / 2; surface.position.y = ring.position.y = base + H; stream.visible = false; if (st.tag) st.tag.visible = true;
        st.pieces.forEach((list, i) => list.forEach((c, n) => slide(c, ...st.goal[i][n])));
        for (const j of st.jugs) if (j.userData.home) { j.position.copy(j.userData.home); j.rotation.z = 0; }
      };
      st.animate = now => { if (st.anim) playSieve(st, now); };
      return st;
    },
    tool(q) {
      const g = group(root);
      const vessels = q.vessels.map((v, i) => pick(cylinder(g, P['vessel' + i][0], -.1, .18 + v.width * .055, .5 + v.cap / 250), 'vessel-' + i));
      const jugs = q.waters.map((w, i) => {
        const j = group(g), [x] = P['water' + i]; j.position.set(x, BENCH, .8);
        lathe(j, 0, 0, 0, [[0, 0], [.26, 0], [.3, .4], [.16, .5], [.19, .58]], glass()).renderOrder = 7;
        mesh(j, new T.CylinderGeometry(.24, .22, .12 + w / 600, 24), material(0x37bfe0, .85), 0, (.12 + w / 600) / 2 + .01, 0);
        return pick(j, 'water-' + i);
      });
      const thing = group(g); ball(thing, Math.min(.34, .1 + q.width * .035), q.result === 'float' ? 0xc9864a : 0x6b6f78, 0, 0, 0);
      const rod = mesh(thing, new T.CylinderGeometry(.025, .025, .9, 8), material(0x8a5a30), 0, .55, 0);
      const string = mesh(thing, new T.CylinderGeometry(.008, .008, .9, 6), material(0x10364b), 0, .55, 0);
      return { g, vessels, jugs, thing, rod, string };
    },
    audit(q) {
      const g = group(root);
      const things = q.rows.map((r, i) => {
        const c = group(g), [x] = P['row' + i];
        rim(c, 0, .04, 0, .9, .08, .7, 0xfff3d6, .03);
        block(c, .22 + Math.cbrt(r.after - r.before) * .08, PAINT[i], 0, .08, 0);
        tag(c, String(i + 1), .26, .26, 0, .22, .38);
        c.position.set(x, BENCH, .45); return pick(c, 'row-' + i);
      });
      const book = group(g); book.position.set(-1.8, BENCH, -.75);
      for (const s of [-1, 1]) { const page = rim(book, s * .62, .06, 0, 1.2, .06, .9, 0xfffced, .02); page.rotation.z = -s * .06; for (let i = 0; i < 4; i++) mesh(book, new T.BoxGeometry(.9, .01, .04), 0x8aa0b0, s * .62, .11, -.27 + i * .18); }
      // Deneme düzeneği: yazılan değer burada sınanır.
      const rig = group(g), can = cylinder(rig, 0, 0, .55, 2.1); can.position.y = 0;
      rig.position.set(-1.7, BENCH + .02, .45); rig.visible = false;
      const juice = material(0x7a2f9c, .5), water = material(0x37bfe0, .85);
      const liquid = can.children.find(c => c.isMesh && c.geometry.type === 'CylinderGeometry'); liquid.material.dispose(); liquid.material = water;
      const thing = block(rig, .44, PAINT[q.row], 0, 0, 0);
      const ring = mesh(rig, new T.TorusGeometry(.62, .04, 8, 40), material(0xffc13a), 0, 0, 0); ring.rotation.x = PI / 2;
      const note = tag(rig, 'beklenen', .8, .28, 1.12, 0, .2);
      return { g, things, book, rig, can, liquid, juice, water, thing, ring, note };
    },
    crane(q) {
      // Yük bir teknede terazilenir: solda etiketteki yük, sağda çocuğun kurduğu. Uyuşmazsa tekne yan yatar.
      const g = group(root);
      const arm = group(g);
      mesh(arm, new T.CylinderGeometry(.08, .1, 2.4, 12), material(0x103d55), -4.3, BENCH + 1.2, -.7, true);
      mesh(arm, new T.BoxGeometry(2.9, .12, .14), material(0xffc13a), -2.95, BENCH + 2.42, -.7, true);
      mesh(g, new T.ConeGeometry(.3, .34, 4), material(0x103d55), -1.7, BENCH + .17, -.5, true);
      const load = group(g); load.position.set(-1.7, BENCH + .42, -.5);
      rim(load, 0, 0, 0, 3.1, .14, .9, 0x8a5a30, .05);
      for (const x of [-1.52, 1.52]) rim(load, x, .12, 0, .1, .2, .9, 0x6b4423, .03);
      block(load, .62, 0x6f78c9, -.95, .07, 0); tag(load, 'etiket', .6, .24, -.95, .38, .32);
      const rope = mesh(g, new T.CylinderGeometry(.015, .015, 1, 6), material(0x10364b), -1.7, BENCH + 2, -.5);
      const supply = q.blocks.map((b, i) => {
        const c = group(g), side = .2 + Math.cbrt(b) * .07;
        if (q.ask === 'v') block(c, side, MAT[q.material], 0, 0, 0);
        else mesh(c, new T.CylinderGeometry(side * .5, side * .6, side, 20), material(0xc9a13b, 1, { metalness: .4 }), 0, side / 2, 0, true);
        c.position.set(P['add' + i][0], BENCH, .62); return pick(c, 'add-' + b);
      });
      return { g, load, rope, supply, pile: group(load), n: -1 };
    },
    equal(q) {
      const g = group(root);
      const cups = q.liquids.map((x, i) => {
        const c = cylinder(g, P['cyl' + i][0], -.05, .42, 1.6, x.color);
        rim(c, 0, -.02, 0, 1.02, .08, 1.02, 0x103d55, .05); tag(c, x.name, .94, .25, 0, .2, .52); return c;
      });
      return { g, cups };
    },
    bath(q) {
      const g = group(root);
      const cans = q.liquids.map((x, i) => {
        const c = group(g), [px] = P['can' + i];
        rim(c, 0, .38, 0, .62, .72, .46, parseInt(x.color.slice(1), 16), .12);
        mesh(c, new T.CylinderGeometry(.09, .11, .14, 16), material(0x103d55), .14, .8, 0);
        tag(c, String.fromCharCode(65 + i), .3, .3, 0, .4, .245);
        c.position.set(px, BENCH, .2); return pick(c, 'bath-' + i);
      });
      const tint = mesh(g, new T.BoxGeometry(1.9, TOP - FLOOR, 1.15), material(0x37bfe0, .28), CX, (TOP + FLOOR) / 2, CZ); tint.renderOrder = 4;
      const things = [q.a, q.b, q.c].map((o, i) => {
        const c = group(g), s = .34;
        block(c, s, PAINT[i], 0, 0, 0); tag(c, ['1', '2', '3'][i], .24, .24, 0, s / 2, s / 2 + .006);
        c.userData.s = s; return c;
      });
      return { g, cans, tint, things };
    },
    site(q) {
      const g = group(root), x = SITE.x, z = SITE.z, H = SITE.H, base = BENCH + SITE.base;
      // Görünmeyen dokunma alanı: kavanozun kendisi ve az çevresi.
      const area = mesh(g, new T.CylinderGeometry(1.12, 1.12, H + .7, 16), material(0xffffff), x, base + H / 2, z); area.visible = false;
      rim(g, x, BENCH + .04, z, 2.2, .1, 1.5, 0x103d55, .1);
      lathe(g, x, base, z, [[0, 0], [.92, 0], [.92, H + .25], [.98, H + .33]], material(0xd8fbff, .2)).renderOrder = 7;
      mesh(g, new T.CylinderGeometry(.89, .89, H, 40), material(q.liquid.color, .46), x, base + H / 2, z).renderOrder = 4;
      mesh(g, new T.TorusGeometry(.9, .022, 8, 56), material(0x10364b), x, base + H, z).rotation.x = PI / 2; // sıvı yüzeyi
      tag(g, q.liquid.name, 1.4, .34, x, base + H + .62, z);
      const things = q.objects.map((o, i) => {
        const c = group(g), side = .2 + Math.cbrt(o.v) * .05;
        block(c, side, PAINT[i], 0, 0, 0); tag(c, String(i + 1), .24, .24, 0, side / 2, side / 2 + .006);
        return c;
      });
      const ghost = group(g); const shade = block(ghost, .34, 0xffffff, 0, 0, 0); shade.material = material(0xffffff, .8); shade.renderOrder = 8; tag(ghost, yourPlace, .9, .24, -.62, .17, .2); ghost.visible = false;
      return { g, things, area, ghost, x, z, base, H };
    },
    drop(q) {
      const g = group(root), x = -1.7, H = .72, base = BENCH + .12, z = -.35;
      rim(g, x, BENCH + .04, z, 1.6, .1, 1.3, 0x103d55, .1);
      const jar = lathe(g, x, base, z, [[0, 0], [.66, 0], [.66, H * 3 + .1], [.72, H * 3 + .18]], material(0xd8fbff, .2)); jar.renderOrder = 7;
      q.liquids.forEach((l, i) => {
        const m = mesh(g, new T.CylinderGeometry(.63, .63, H - .015, 40), material(l.color, .8), x, base + (2.5 - i) * H, z); m.renderOrder = 4;
        tag(g, l.name, 1.05, .28, x - 1.35, base + (2.5 - i) * H, z + .2);
      });
      const y = [base + 3 * H + .06, base + 2 * H, base + H, base + .2];
      const ring = mesh(g, new T.TorusGeometry(.7, .045, 8, 48), material(0xffc13a), x, y[q.targets[0]], z); ring.rotation.x = PI / 2;
      // Sınır çizgisi: katmanlar yalnız renkle ayrılmaz.
      for (const k of [1, 2, 3]) { const line = mesh(g, new T.TorusGeometry(.645, .022, 8, 48), material(0x10364b), x, base + k * H, z); line.rotation.x = PI / 2; }
      const fell = group(g); ball(fell, .17, 0xffffff, 0, 0, 0); fell.visible = false;
      const beads = q.beads.map((b, i) => {
        const m = group(g); ball(m, .17, b.color, 0, 0, 0);
        m.position.set(P['item' + i][0], BENCH + .2, .45); m.renderOrder = 6; return pick(m, 'bead-' + i);
      });
      return { g, beads, fell, ring, x, z, y };
    }
  };

  const UPDATE = {
    cold(st, s, q) {
      const legalNow = window.__GA__.legalActions().some(a => a.id === 'chill');
      st.carry[0].on = legalNow; st.cloud.visible = legalNow;
      const key = JSON.stringify([s.step, s.job]);
      if (key !== st.key) { st.key = key; drawCold(st, s, q); }
    },
    box(st, s, q) {
      const list = boxOf(s, q), acts = new Set(window.__GA__.legalActions().map(a => a.id)), test = s.job.test, seen = q.way === 'bpredict' && s.job.seen;
      const passed = s.step === 'observe';
      // Yanlış denemede kutu bir süre sıvıda kalır (ne olduğu görülsün), sonra tezgâha döner.
      const tried = passed || seen || (test && s.step === 'bbuild');
      st.shown = tried ? { list: seen ? seen.box : list, r: seen ? seen.r : test ? test.r : null, r2: test && test.r2, keep: passed } : null;
      const key = JSON.stringify([s.step, list, s.job.test || s.job.seen || 0]);
      if (key !== st.key) { st.key = key; st.home = false; st.arrived = 0; if (!st.shown) { st.crate.position.set(...BOX_HOME); st.crate.scale.setScalar(1); if (st.twin) st.twin.visible = false; document.getElementById('hot').classList.remove('boxaway'); } }
      st.now = { list, sealed: s.step !== 'bbuild' };
      st.acts = acts;
      st.fill();
      st.shelf.forEach(({ m, note }, i) => { m.visible = note.visible = list.filter(x => x === i).length < q.parts[i].n; });
    },
    sieve(st, s, q) {
      const acts = new Set(window.__GA__.legalActions().map(a => a.id)), all = q.kinds.map((k, i) => i), now = performance.now(), still = h.reduce.matches;
      let l = sieveLiquid(s, q), rest = left(s, q), picked = [];
      if (q.way === 'spick') {
        const view = s.step === 'observe' || s.job.seen ? s.job.seen : null;
        l = view ? q.liquids[view.set % q.liquids.length] : null;
        picked = view ? view.picked : s.job.picked || [];
      }
      if (q.way === 'splan') {
        const view = s.job.seen;
        // Yanlış cevaptan sonra planın bozulduğu döküm yapılır.
        l = view ? q.liquids[view.plan[view.fail === 'ok' ? view.plan.length - 1 : view.fail]] : null;
        rest = all;
        if (view) for (let n = 0; n < (view.fail === 'ok' ? view.plan.length - 1 : view.fail); n++) rest = rest.filter(i => !floating(q, rest, q.liquids[view.plan[n]]).includes(i));
      }
      const up = l ? floating(q, rest, l) : [], out = s.job.out || [], was = st.last;
      // Az önce ne yapıldı: döküm mü, kepçe mi
      const used = q.way === 'spick' || q.way === 'splan' ? (s.job.seen ? 'v' + s.job.seen.set : '') : s.job.pours ? 'p' + s.job.pours : '';
      const fresh = !still && !!l && !!used && used !== st.used;
      if (!used && st.anim?.kind === 'pour') { st.anim = null; st.stream.visible = false; }
      if (q.way === 'spick' || q.way === 'splan') {
        // Sürahiler dökülen sorununkidir; döküm bitince sıradaki sorunun sürahileri gelir.
        const jugsOf = set => q.way === 'spick' ? [q.liquids[set % q.liquids.length]] : q.plans[set % q.plans.length].map(li => q.liquids[li]);
        const show = set => { const list = jugsOf(set), key = list.map(x => x.name).join(); if (st.askName === key) return; st.askName = key; st.jugs.forEach(j => { st.g.remove(j); scrap(j); }); st.jugs.length = 0; list.forEach((x, n) => st.jugs.push(st.jug(x, st.spots[n]))); };
        const now2 = s.job.set || 0;
        st.after = () => show(now2);
        show(s.job.seen && (s.step === 'observe' || fresh || st.anim?.kind === 'pour') ? s.job.seen.set : now2);
      }
      st.liquid.visible = st.surface.visible = st.ring.visible = !!l;
      // Kovada ne olduğu kovanın üstünde de yazar.
      const inside = l ? l.name : '';
      if (inside !== st.inside) { st.inside = inside; if (st.tag) { st.g.remove(st.tag); scrap(st.tag); st.tag = null; } if (l) { const t = group(st.g); plate(t, [l.name], .9, .26, st.x, st.base + .14, st.z + st.r + .04, l.color); st.tag = t; } }
      if (l) { st.juice.color.set(l.color); st.skinTop.color.set(l.color); st.stream.material.color.set(l.color); }
      // Her parçanın duracağı yer
      st.goal = st.pieces.map((list, i) => list.map((c, j) => {
        const done = out.indexOf(i);
        if (done >= 0 && q.way !== 'splan') { const [tx, tz, ty] = st.tubs[i]; return [tx - .25 + j * .25, ty + .2, tz]; }
        const a = (i * 3 + j) / (q.kinds.length * 3) * 2 * PI + .5, d = st.r * (j % 2 ? .66 : .38), k = q.kinds[i];
        const same = l && k.m * l.v === l.m * k.v, away = q.way === 'splan' && !rest.includes(i);
        if (away) { const [tx, tz, ty] = st.tubs[i]; return [tx - .25 + j * .25, ty + .2, tz]; }
        let y = up.includes(i) ? st.base + st.H - .1 : same ? st.base + st.H * .45 + j * .06 : st.base + .03;
        if (q.way === 'spick' && !l && picked.includes(i)) y = st.base + st.H + .34;
      if (s.job.next && (s.job.mark || []).includes(i)) y = st.base + st.H + .34; // yüzecek diye işaretlenen
        return [st.x + Math.cos(a) * d, y, st.z + Math.sin(a) * d * .8];
      }));
      st.samples.forEach((c, i) => c.position.set(-3.95 + i * 1.1, BENCH + (picked.includes(i) && !l ? .42 : 0), .95));
    const tries = s.job.tried?.n || 0;
      st.heap.visible = !!s.job.full;
      if (fresh) st.anim = { kind: 'pour', t0: now, jug: q.way === 'splan' ? (s.job.seen.fail === 'ok' ? s.job.seen.plan.length - 1 : s.job.seen.fail) : q.way === 'spick' ? 0 : s.job.liq, salt: !!s.job.salt,
        to: l.color, from: was && was !== l.color && !s.job.salt ? was : null, ys: st.pieces.map(list => list.map(c => c.position.y)) };
      if (l) st.last = l.color;
      if (!still && tries > st.tried) st.anim = { kind: 'skim', t0: now, up: s.job.tried.up, ok: s.job.tried.ok };
      st.used = used; st.tried = tries;
      for (const c of st.carry) { c.on = acts.has(c.act); c.mesh.userData.to = null; }
      if (!st.anim) st.settle();
    },
    tool(st, s, base) {
      const q = piece(s, base);
      const skin = st.thing.children[0]; skin.material.color.setHex(q.result === 'float' ? 0xc9864a : 0x6b6f78); skin.scale.setScalar(Math.min(.34, .1 + q.width * .035) / Math.min(.34, .1 + base.width * .035));
      const chosen = s.job.vessel, water = s.job.water, dipped = ['tpush', 'tread', 'observe'].includes(s.step);
      const rod = s.job.push === 'rod' || s.err === 'E_TOOL_ROD', floating = q.result === 'float' && !rod;
      const w = water === null || water === undefined ? 0 : q.waters[water];
      const level = dipped ? w + (floating ? q.m : q.v) + (s.err === 'E_TOOL_ROD' ? 10 : 0) : w;
      const at = chosen ?? q.vessel;
      st.vessels.forEach((v, i) => {
        const mine = chosen === i && s.step !== 'tvessel';
        v.visible = s.step === 'tvessel' || mine;
        v.userData.level(mine ? level / q.vessels[i].cap : 0);
      });
      st.jugs.forEach(j => { j.visible = s.step === 'twater'; });
      const x = P['vessel' + at][0], v = st.vessels[at];
      st.rod.visible = dipped && rod; st.string.visible = dipped && !rod;
      if (dipped) slide(st.thing, x, floating ? BENCH + Math.min(1, level / q.vessels[at].cap) * v.userData.height + .06 : BENCH + .3, -.1);
      else if (s.step === 'tdip') slide(st.thing, x, BENCH + v.userData.height + .45, -.1);
      else slide(st.thing, .75, BENCH + .34, .5);
    },
    audit(st, s, q) {
      const trial = s.step === 'atest' || s.step === 'observe';
      st.things.forEach((c, i) => { c.visible = !trial; c.position.y = BENCH + (s.job.row === i && s.step !== 'arow' ? .3 : 0); });
      st.rig.visible = trial; if (!trial) return;
      const r = q.rows[q.row], done = s.step === 'observe', tested = done || !!s.job.tested, said = done ? q.fix : s.job.fix, H = 2.1;
      const top = Math.max(r.after, r.before + (q.cell === 'v' ? Number(said) || 0 : 0)) * 1.15;
      const seat = { float: H * .78, stay: H * .42, sink: .22 };
      let level, y, mark;
      if (q.cell === 'v') { level = (tested ? r.after : r.before) / top; mark = (r.before + Number(said)) / top * H; y = tested ? .24 : H + .35; }
      else {
        level = .78;
        const go = q.cell === 'place' ? q.result : said > q.d ? 'float' : said < q.d ? 'sink' : 'stay';
        y = tested && !(q.cell === 'place' && !done) ? seat[go] : H + .35; mark = seat[q.cell === 'place' ? said : 'stay'];
      }
      st.liquid.material = q.cell === 'd' ? st.juice : st.water;
      st.can.userData.level(level);
      st.ring.position.y = mark; st.note.position.y = mark;
      slide(st.thing, 0, y, 0);
    },
    crane(st, s, q) {
      const blocks = s.job.blocks || [], up = s.step === 'observe' || !!s.job.lifted;
      const key = blocks.join();
      if (st.n !== key) {
        st.n = key; scrap(st.pile);
        blocks.forEach((b, i) => { const side = .18 + Math.cbrt(b) * .045; block(st.pile, side, q.ask === 'v' ? MAT[q.material] : 0xc9a13b, .35 + (i % 3) * .42, .07 + Math.floor(i / 3) * .36, 0); });
      }
      // Ağır gelen taraf aşağı iner.
      st.load.rotation.z = s.job.lifted ? (s.job.got > q.answer ? -.3 : .3) : 0;
      st.load.position.y = BENCH + (up ? 1.05 : .42);
      st.rope.scale.y = up ? 1.3 : 1.95; st.rope.position.y = BENCH + 2.4 - st.rope.scale.y / 2;
      st.supply.forEach(c => { c.visible = !up; });
    },
    equal(st, s, q) {
      const f = s.job.fill || [0, 0, 0], done = s.step !== 'fill', d = doubled(s, q), shelf = s.step === 'eplace' || s.step === 'observe';
      const others = q.order.filter(i => i !== d);
      st.cups.forEach((c, i) => {
        c.userData.level((done ? q.line * (i === d && shelf ? 2 : 1) : f[i]) / 100);
        // Rafta: diğer ikisi yoğundan az yoğuna durur; ikiye katlanan elde bekler, doğru yere konunca araya girer.
        if (!shelf) slide(c, P['cyl' + i][0], BENCH, -.05);
        else if (i !== d) slide(c, [-2.75, -.45][others.indexOf(i)], BENCH, .1);
        else if (s.step === 'eplace') slide(c, -1.6, BENCH + .9, -1.2);
        else slide(c, -3.9 + q.order.indexOf(d) * 2.3, BENCH, .1);
      });
    },
    bath(st, s, q) {
      const poured = s.step !== 'bath' || (s.job.poured !== null && s.job.poured !== undefined), l = q.liquids[s.job.poured ?? q.answer];
      st.tint.visible = poured; if (poured) st.tint.material.color.set(l.color);
      st.cans.forEach((c, i) => { c.position.y = BENCH + (s.sel === i && s.step === 'bath' ? .25 : 0); c.visible = s.step === 'bath' && !s.job.wrong; });
      st.things.forEach((c, i) => {
        const o = [q.a, q.b, q.c][i], size = c.userData.s, shown = poured && (i < 2 || s.step !== 'bath');
        const answered = i < 2 || s.step === 'observe' || s.err === 'E_BATH_THIRD';
        c.visible = true;
        if (!shown) return slide(c, -3.2 + i * 1.1, BENCH, .95);
        const ratio = o.d / l.d;
        const y = !answered ? TOP + .35 : ratio < 1 ? TOP - size * ratio : ratio === 1 ? MID - size / 2 : FLOOR;
        slide(c, CX - .55 + i * .55, y, CZ);
      });
    },
    drop(st, s, q) {
      st.ring.position.y = st.y[q.targets[s.step === 'drop' ? 0 : 1]];
      st.ring.visible = s.step !== 'observe';
      const set = beadsOf(s, q), size = b => Math.cbrt(b.v / 20); // boncuğun büyüklüğü hacmiyle orantılı
      st.beads.forEach((m, i) => {
        const b = set[i], skin = m.children[0]; skin.material.color.set(b.color); skin.scale.setScalar(size(b));
        if ((s.job.placed || []).includes(i)) slide(m, st.x - .33 + i * .22, st.y[b.rest], st.z + .45);
        else slide(m, P['item' + i][0], BENCH + .2, .45);
      });
      // Yanlış bırakılan boncuk gittiği gerçek yerde kalır: yeni veri olarak görülür.
      const gone = s.job.fell;
      st.fell.visible = !!gone && s.step === 'drop';
      if (gone) { st.fell.children[0].material.color.set(gone.color); st.fell.children[0].scale.setScalar(size(gone)); st.fell.position.set(st.x + .4, st.y[gone.rest], st.z + .45); }
    },
    site(st, s, q) {
      const done = s.step === 'observe', at = zones(BENCH), n = Number(s.step[1]);
      st.ghost.visible = false;
      st.things.forEach((c, i) => {
        if (done) return slide(c, st.x - .5 + i * .5, at[q.objects[i].result], st.z);
        // Sıradaki cisim: konduysa kavanozda o yükseklikte, bırakıldıysa gerçek yerinde; diğerleri tezgâhta.
        if (i === n && s.job.shown) return slide(c, st.x + .2, at[q.objects[i].result], st.z);
        if (i === n && s.flag) return slide(c, st.x, at[s.flag], st.z);
        slide(c, -.95 + i * .72, BENCH + (i === n ? .26 : 0), .55);
      });
      if (!done && s.job.shown && s.job.given[n] !== q.objects[n].result) { st.ghost.visible = true; st.ghost.position.set(st.x - .35, at[s.job.given[n]], st.z); }
    }
  };
  return { BUILD, UPDATE };
}
