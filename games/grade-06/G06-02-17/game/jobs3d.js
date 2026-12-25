// L12–L17 istasyonlarının görünümü. Yalnız çizim; karar rules.js ve jobs.js’tedir.
import * as T from 'three';

const PI = Math.PI;
// L24 kavanozunun yeri; ekran düğmeleri ve dokunuş aynı yükseklikleri kullanır (bench: .64).
const SITE = { x: -2.6, z: -.25, H: 1.7, base: .14 };
const MAT = { 'Çam': 0xc9864a, 'Meşe': 0x8a5a30, 'Mum': 0xf1dfa8, 'Kauçuk': 0x3d4650, 'Kil': 0xc0704a, 'Cam': 0x8fd3e8, 'Alüminyum': 0xc3ccd3, 'Demir': 0x5d646c };
const PAINT = [0x2f9e8f, 0xd9754c, 0x6f78c9, 0xc9a13b, 0xb35c8d];

const zones = bench => ({ float: bench + SITE.base + SITE.H - .02, stay: bench + SITE.base + SITE.H * .46, sink: bench + SITE.base + .04 });

export function createJobs3d(h) {
  const { piece, doubled, beadsOf } = window.SINK_JOBS;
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

  const BUILD = {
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
