// İyilik Şehri — işlerin arasındaki oyun: olta, böcek filesi, dikip sulama, çiçek toplama, kayıp eşyayı sahibine götürme.
// Düzen mintdotgg/mint-playground “boulder-cove” (MIT, 6d6f979d) oyunundan uyarlandı; lisans: THIRD_PARTY/. Öğrenme kanıtı değildir.
const FISHING = [[9.4, 8, 1, 0], [-3, 29, 0, 1]]; // durulan yer ve suyun yönü
const FLOWERS = [[-23, -11], [-2, -19], [19, 18], [-22, 14], [6, 19]];
const PLOTS = [[-6.6, 13.2], [-4.6, 15.4], [-7, 17]];
const LOST = { gozluk: [-20, 9], oyuncak: [5.5, -19], atki: [22, 10.5] };
const BUGS = { kelebek: [-9, 9], ugurbocegi: [7, -10], cekirge: [-18, 3] };

export function makePlay(x) {
  const { THREE, W, scene, player, K, t, esc, dist, gicon } = x;
  const group = (px, pz) => { const g = new THREE.Group(); g.position.set(px, 0, pz); scene.add(g); return g; };
  // Olta: iskele, şamandıra.
  for (const [px, pz, dx, dz] of FISHING) { const g = group(px, pz); W.box(dz ? 1.6 : 2, 0.12, dz ? 2 : 1.6, W.mat(0xc58f5c), dx * 0.3, 0.07, dz * 0.3, g); W.cyl(0.07, 0.07, 0.7, W.mat(0x8a5f3e), dz ? 0.7 : 0.9, 0.35, dz ? 0.8 : 0.7, g, 8); }
  const float = group(0, 0); W.ball(0.13, W.mat(0xe4573f), 0, 0.12, 0, float, 10); W.ball(0.08, W.mat(0xfff4e0), 0, 0.24, 0, float, 8); float.visible = false;
  let cast = null; // { at, bite, i }
  const flowers = FLOWERS.map(([px, pz]) => { const g = group(px, pz); for (let i = 0; i < 5; i++) { const a = i * 1.3, fx = Math.cos(a) * 0.35, fz = Math.sin(a) * 0.35; W.cyl(0.02, 0.02, 0.35, W.mat(0x66bb4e), fx, 0.18, fz, g, 5); W.ball(0.1, W.mat([0xf2708f, 0xffd25c, 0x9db4ff][i % 3]), fx, 0.4, fz, g, 7); } W.mergeStatic(g, new Set()); return { g, x: px, z: pz, back: 0 }; });
  // Dikim yerleri.
  const beds = PLOTS.map(([px, pz]) => { const g = group(px, pz); W.box(1.5, 0.06, 1.1, W.mat(0x6e4a30), 0, 0.03, 0, g); for (const s of [-1, 1]) { W.box(1.66, 0.18, 0.1, W.mat(0xc08a5a), 0, 0.09, s * 0.58, g); W.box(0.1, 0.18, 1.1, W.mat(0xc08a5a), s * 0.78, 0.09, 0, g); } for (let i = 0; i < 14; i++) W.ball(0.07 + (i % 3) * 0.02, W.mat(i % 2 ? 0x5a3a26 : 0x8a5f3e), -0.6 + (i % 7) * 0.2, 0.08, -0.32 + Math.floor(i / 7) * 0.62 + (i % 2) * 0.08, g, 6); for (const [x, z] of [[-0.4, 0], [0.05, 0.12], [0.45, -0.06]]) for (const s of [-1, 1]) { const leaf = W.ball(0.09, W.mat(0x66bb4e), x + s * 0.07, 0.17, z, g, 6); leaf.scale.set(1, 0.35, 0.55); leaf.rotation.z = s * 0.5; } const plant = new THREE.Group(); g.add(plant); return { g, plant, key: '', x: px, z: pz }; });
  function drawBed(b, state, now) {
    const key = state ? `${state.kind}${state.water}` : '';
    if (key === b.key) return;
    b.key = key; b.plant.clear();
    if (!state) return;
    const s = [0.35, 0.65, 1][state.water];
    W.cyl(0.06 * s, 0.1 * s, 1.4 * s, W.mat(0x9a6a46), 0, 0.7 * s, 0, b.plant, 7); W.ball(0.65 * s, W.mat(0x5aa84a), 0, 1.6 * s, 0, b.plant, 10);
    if (state.water >= 2) for (const [fx, fz] of [[0.5, 0.3], [-0.45, 0.35], [0.05, 0.62]]) { const f = W.goods(state.kind); f.position.set(fx, 1.5, fz); b.plant.add(f); }
  }
  // Kayıp eşyalar.
  const things = Object.entries(LOST).map(([k, [px, pz]]) => {
    const g = group(px, pz);
    // Gözlük: iki cam, köprü ve iki sap.
    if (k === 'gozluk') { const frame = W.mat(0x5a2f1e); for (const s of [-0.21, 0.21]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 8, 22), frame); r.position.set(s, 0.24, 0); g.add(r); const lens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), W.mat(0xbfe6f5, { side: THREE.DoubleSide, roughness: 0.15 })); lens.position.set(s, 0.24, 0); g.add(lens); W.box(0.035, 0.035, 0.42, frame, s * 1.75, 0.27, -0.21, g); W.box(0.035, 0.11, 0.035, frame, s * 1.75, 0.22, -0.42, g); } W.box(0.13, 0.035, 0.035, frame, 0, 0.28, 0, g); }
    else if (k === 'oyuncak') { W.ball(0.2, W.mat(0xc08a5a), 0, 0.22, 0, g, 10); W.ball(0.14, W.mat(0xc08a5a), 0, 0.48, 0, g, 10); for (const s of [-0.1, 0.1]) W.ball(0.055, W.mat(0xc08a5a), s, 0.6, 0, g, 7); }
    else { W.box(0.7, 0.07, 0.24, W.mat(0xd9534a), 0, 0.05, 0, g); W.box(0.24, 0.07, 0.6, W.mat(0xd9534a), 0.3, 0.06, 0.2, g); }
    W.mergeStatic(g, new Set());
    return { k, g, x: px, z: pz };
  });
  // Böcekler.
  const bugs = Object.entries(BUGS).map(([k, [px, pz]]) => {
    const g = group(px, pz), body = new THREE.Group(); g.add(body);
    if (k === 'kelebek') { W.cyl(0.03, 0.03, 0.3, W.mat(0x33261c), 0, 0, 0, body, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), W.mat(0xf2a23c, { side: THREE.DoubleSide })); w.rotation.x = -Math.PI / 2; w.position.x = s * 0.18; body.add(w); } }
    else if (k === 'ugurbocegi') { W.ball(0.17, W.mat(0xd9342b), 0, 0, 0, body, 10).scale.y = 0.7; W.ball(0.08, W.mat(0x1d1a18), 0, 0, 0.16, body, 8); for (const s of [-0.07, 0.07]) W.ball(0.04, W.mat(0x1d1a18), s, 0.11, -0.02, body, 6); W.ball(0.5, W.mat(0x56a046), 0, -0.35, 0, body, 10); }
    else { W.ball(0.14, W.mat(0x7cb342), 0, 0, 0, body, 8).scale.set(0.8, 0.8, 1.8); for (const s of [-0.14, 0.14]) { const l = W.cyl(0.02, 0.02, 0.35, W.mat(0x5a8a2c), s, 0.04, -0.1, body, 5); l.rotation.x = 0.9; } }
    return { k, g, body, x: px, z: pz, back: 0 };
  });

  function stopCast() { cast = null; float.visible = false; }
  return {
    markers(S, legal) {
      const out = [];
      FISHING.forEach(([px, pz, dx, dz], i) => {
        if (dist(px, pz) > 6 || S.pocket.fish >= 6) return;
        const bite = cast?.i === i && x.clock() >= cast.bite;
        const html = `${gicon('fish')}<span>${esc(t(bite ? 'ui.pull' : cast?.i === i ? 'ui.waiting' : 'ui.cast'))}</span>`;
        out.push({ id: 'fish', key: `fish${i}`, x: px, z: pz, y: 1.9, cls: `tree${bite ? ' cue' : ''}`, html, stand: 0.6, act: t(bite ? 'act.pull' : 'act.cast'), run: () => {
          if (cast?.i !== i) { cast = { i, at: x.clock(), bite: x.clock() + 1.6 + Math.random() * 2 }; float.position.set(px + dx * 2.4, 0, pz + dz * 2.4); float.visible = true; x.play('drop'); player.root.rotation.y = Math.atan2(dx, dz); return; }
          if (x.clock() < cast.bite) return;
          stopCast(); if (K.api.step('get-fish')) x.toast(t('toast.fish'));
        } });
      });
      flowers.forEach((f, i) => { if (!f.back && dist(f.x, f.z) < 6 && legal.has('get-flower')) out.push({ id: 'get-flower', key: `flower${i}`, x: f.x, z: f.z, y: 0.9, cls: 'tree', html: `${gicon('flower')}<span>${esc(t('good.flower'))}</span>`, stand: 0.3, shell: true }); });
      beds.forEach((b, i) => {
        if (dist(b.x, b.z) > 6) return;
        const s = S.garden[i];
        const add = (id, label, y, more) => out.push({ id, x: b.x, z: b.z, y, cls: 'tree', html: `<span>${esc(label)}</span>`, stand: 1.2, ...more });
        if (!s) { for (const g of ['apple', 'fig']) if (legal.has(`plant-${i}-${g}`)) add(`plant-${i}-${g}`, t('ui.plant', { what: t(`good.${g}`) }), g === 'apple' ? 0.6 : 1.6, { act: t('act.plant') }); if (!S.pocket.apple && !S.pocket.fig && dist(b.x, b.z) < 3) add(`bed${i}`, t('ui.soil'), 0.7, { run: () => x.toast(t('toast.soil')) }); }
        else if (s.water < 2) add(`water-${i}`, t('ui.water'), 2.2, { act: t('act.water') });
        else if (legal.has(`get-${s.kind}`)) add(`get-${s.kind}`, t('ui.shake'), 2.4, { key: `bed${i}`, act: t('act.shake') });
      });
      for (const b of bugs) if (!b.back && dist(b.x, b.z) < 5) out.push({ id: `bug-${b.k}`, x: b.x, z: b.z, y: 1.9, cls: 'tree', html: `<span>${esc(t('ui.net'))}</span>`, stand: 1.3, act: t('act.net'), run: () => {
        K.api.step(`bug-${b.k}`); b.back = x.clock() + 25; x.play('reveal'); x.say(t(`bug.${b.k}`), t(`bug.${b.k}.fact`)); x.toast(t('toast.bug', { n: K.S.bugs.length }));
      } });
      return out;
    },
    onStep(a) {
      if (a.type === 'plant' || a.type === 'water') { x.play('drop'); x.toast(t(a.type === 'plant' ? 'toast.planted' : 'toast.watered')); }
      else if (a.type === 'find') { x.play('pop'); x.toast(t('toast.found', { what: t(`lost.${a.id.slice(5)}`), who: x.NAME[x.R.LOST[a.id.slice(5)]] })); }
      else if (a.type === 'return') { const who = x.R.LOST[a.id.slice(7)]; x.play('level-complete'); x.say(x.NAME[who], t('talk.return')); }
    },
    update(now, dt) {
      const S = K.S, moving = x.moving();
      if (cast) {
        const bite = now >= cast.bite;
        float.position.y = bite ? -0.12 + Math.sin(now * 16) * 0.05 : Math.sin(now * 3) * 0.04;
        if (moving) stopCast(); else if (now > cast.bite + 2.2) { stopCast(); x.toast(t('toast.nofish')); }
      }
      for (const f of flowers) { if (f.back) { if (now > f.back) { f.back = 0; f.g.visible = true; } continue; } if (dist(f.x, f.z) < 1 && S.pocket.flower < 6 && K.api.step('get-flower')) { f.back = now + 30; f.g.visible = false; } }
      beds.forEach((b, i) => drawBed(b, S.garden[i], now));
      for (const thing of things) {
        const st = S.lost[thing.k];
        thing.g.visible = !st;
        thing.g.rotation.y = now;
        if (!st && moving && dist(thing.x, thing.z) < 1) K.api.step(`find-${thing.k}`);
        if (st === 1 && !x.R.busy(K.S, x.R.LOST[thing.k])) { const q = x.folk[x.R.LOST[thing.k]].root.position; if (dist(q.x, q.z) < 1.8) K.api.step(`return-${thing.k}`); }
      }
      bugs.forEach((b, i) => {
        if (b.back && now > b.back) b.back = 0;
        b.g.visible = !b.back;
        if (b.k === 'kelebek') { b.body.position.set(Math.sin(now * 0.9) * 0.8, 1.1 + Math.sin(now * 3) * 0.2, Math.cos(now * 0.7) * 0.6); b.body.children.forEach((w, j) => { if (j) w.rotation.y = (j === 1 ? 1 : -1) * Math.sin(now * 14) * 0.9; }); }
        else if (b.k === 'ugurbocegi') b.body.position.set(0, 0.55, 0);
        else b.body.position.set(Math.sin(now * 0.5 + i) * 0.5, 0.2 + Math.max(0, Math.sin(now * 2.2)) * 0.5, 0);
      });
    },
  };
}
