// L12–L17 istasyonlarının görünümü. Yalnız çizim; karar rules.js ve jobs.js’tedir.
import * as T from 'three';

const PI = Math.PI;
const MAT = { 'Çam': 0xc9864a, 'Meşe': 0x8a5a30, 'Mum': 0xf1dfa8, 'Kauçuk': 0x3d4650, 'Kil': 0xc0704a, 'Cam': 0x8fd3e8, 'Alüminyum': 0xc3ccd3, 'Demir': 0x5d646c };
const PAINT = [0x2f9e8f, 0xd9754c, 0x6f78c9, 0xc9a13b, 0xb35c8d];

export function createJobs3d(h) {
  const { mesh, rim, lathe, material, group, tag, pick, slide, root, P, BENCH, TOP, MID, FLOOR, CX, CZ } = h;
  const glass = () => material(0xd8fbff, .26);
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
      return { g, things, book };
    },
    crane(q) {
      const g = group(root);
      const arm = group(g);
      mesh(arm, new T.CylinderGeometry(.08, .1, 2.4, 12), material(0x103d55), -4.3, BENCH + 1.2, -.7, true);
      mesh(arm, new T.BoxGeometry(2.9, .12, .14), material(0xffc13a), -2.95, BENCH + 2.42, -.7, true);
      const load = group(g); load.position.set(-1.7, BENCH, -.55);
      rim(load, 0, .05, 0, 1.7, .1, 1, q.ask === 'v' ? 0x8a5a30 : 0x6b7d8c, .04);
      const rope = mesh(g, new T.CylinderGeometry(.015, .015, 1, 6), material(0x10364b), -1.7, BENCH + 2, -.55);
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
        rim(c, 0, -.02, 0, 1.02, .08, 1.02, 0x103d55, .05); return c;
      });
      const tags = cups.map(() => null);
      return { g, cups, tags };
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
    rank(q) {
      const g = group(root), x = -1.7, H = .72, base = BENCH + .12, z = -.35;
      rim(g, x, BENCH + .04, z, 1.6, .1, 1.3, 0x103d55, .1);
      const jar = lathe(g, x, base, z, [[0, 0], [.66, 0], [.66, H * 3 + .1], [.72, H * 3 + .18]], material(0xd8fbff, .2)); jar.renderOrder = 7;
      q.liquids.forEach((l, i) => {
        const m = mesh(g, new T.CylinderGeometry(.63, .63, H - .015, 40), material(l.color, .62), x, base + (2.5 - i) * H, z); m.renderOrder = 4;
        tag(g, l.name, 1.05, .28, x - 1.35, base + (2.5 - i) * H, z + .2);
      });
      const y = [base + 3 * H + .06, base + 2 * H, base + H, base + .2];
      const beads = q.beads.map((b, i) => {
        const r = b.size === 1 ? .12 : b.size === 2 ? .17 : .22, m = group(g);
        ball(m, r, b.color, 0, 0, 0); tag(m, i ? 'B' : 'K', r * 1.2, r * 1.2, 0, 0, r + .01);
        m.position.set(x - .22 + i * .44, y[b.rest], z + .45); m.renderOrder = 6; return pick(m, 'item-' + (3 + i));
      });
      return { g, beads };
    }
  };

  const UPDATE = {
    tool(st, s, q) {
      const chosen = s.job.vessel, water = s.job.water, dipped = s.step === 'tread' || s.step === 'observe';
      st.vessels.forEach((v, i) => {
        const mine = chosen === i && s.step !== 'tvessel';
        v.visible = s.step === 'tvessel' || mine;
        v.userData.level(mine && water !== null && water !== undefined ? (q.waters[water] + (dipped ? q.v : 0)) / q.vessels[i].cap : 0);
      });
      st.jugs.forEach(j => { j.visible = s.step === 'twater'; });
      const x = P['vessel' + (chosen ?? q.vessel)][0], v = st.vessels[chosen ?? q.vessel];
      st.thing.visible = true; st.rod.visible = dipped && s.job.dip === 'rod'; st.string.visible = dipped && s.job.dip === 'string';
      if (dipped) slide(st.thing, x, BENCH + .3, -.1);
      else if (s.step === 'tdip') slide(st.thing, x, BENCH + v.userData.height + .45, -.1);
      else if (s.err === 'E_TOOL_DIP') slide(st.thing, x, BENCH + v.userData.height * .7, -.1);
      else slide(st.thing, .75, BENCH + .34, .5);
    },
    audit(st, s) {
      st.things.forEach((c, i) => { c.position.y = BENCH + (s.job.row === i && s.step !== 'arow' ? .3 : 0); });
    },
    crane(st, s, q) {
      const blocks = s.job.blocks || [], up = s.step === 'observe';
      const key = blocks.join();
      if (st.n !== key) {
        st.n = key; st.pile.clear();
        blocks.forEach((b, i) => { const side = .18 + Math.cbrt(b) * .045; block(st.pile, side, q.ask === 'v' ? MAT[q.material] : 0xc9a13b, -.6 + (i % 4) * .4, .1 + Math.floor(i / 4) * .36, 0); });
      }
      slide(st.load, -1.7, BENCH + (up ? .9 : 0), -.55);
      st.rope.scale.y = up ? .9 : 1.7; st.rope.position.y = BENCH + 2.4 - st.rope.scale.y / 2;
      st.supply.forEach(c => { c.visible = !up; });
    },
    equal(st, s, q) {
      const f = s.job.fill || [0, 0, 0], done = s.step !== 'fill';
      st.cups.forEach((c, i) => {
        const twice = q.liquids[q.double] === q.liquids[i] && (s.step === 'edouble' || s.step === 'observe');
        c.userData.level((done ? q.line * (twice ? 2 : 1) : f[i]) / 100);
      });
    },
    bath(st, s, q) {
      const poured = s.step !== 'bath' || (s.job.poured !== null && s.job.poured !== undefined), l = q.liquids[s.job.poured ?? q.answer];
      st.tint.visible = poured; if (poured) st.tint.material.color.set(l.color);
      st.cans.forEach((c, i) => { c.position.y = BENCH + (s.sel === i && s.step === 'bath' ? .25 : 0); c.visible = s.step === 'bath'; });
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
    rank() {}
  };
  return { BUILD, UPDATE };
}
