// Renk Vadisi: 3B görünüm. Kurallara dokunmaz; durum ve sonucu oynatır.
// Dünya düzeni LinusKon/pip-and-pigment@e1e594f src/world.js dosyasından uyarlandı (MIT, Copyright (c) 2026 Linus).
import { Box3, DynamicDrawUsage, Frustum, Group, InstancedMesh, Matrix4, PerspectiveCamera, Quaternion, Scene, WebGLRenderer } from 'three';
import { V } from './assets/pip/forms.js';
import { buildPass, buildRibbon, buildSky, tileLength } from './assets/pip/pass.js';
import { buildForest } from './assets/pip/forest.js';
import { buildCascades } from './assets/pip/cascades.js';
import { buildVortex } from './assets/pip/vortex.js';
import { buildCoast } from './assets/pip/coast.js';
import { buildBloom, buildCaldera } from './assets/pip/bloom.js';
import { buildHollows, buildCoral } from './assets/pip/depths.js';
import { buildCurrents } from './assets/pip/currents.js';
import { updateFlow } from './assets/pip/flow.js';
import { Resolution } from './assets/pip/resolution.js';
import { flight, maxSpeed, speedAt, startSpeed } from './assets/pip/race.js';
import { paints } from './assets/pip/paint.js';
import { optics } from './assets/pip/optics.js';
import { crystal, glass, transform } from './assets/pip/crystals.js';
import { centre, clamp, lerp, shade, slideAt, smoothstep, surface, woods } from './assets/pip/route.js';
import { buildDuo } from './hero.js';
import { GAP, LANES, makeGates } from './gates.js';

const R = window.GAME_RULES;
const STATIONS = [[44, 98], [150, 198, 246, 298, 346, 392], [436, 486, 540, 596, 652, 702], [806, 858, 908, 952, 992]];
const START = [4, 118, 410, 778];
const COL = (c) => R.COLORS[c];
const ease = (t) => t * t * (3 - 2 * t);

// Broad scenery shares a material across a whole valley. Bucket its triangles
// once along the course so each camera can skip the hidden ends in one draw.
// Keep winding, vertex data and shading intact, including at bucket boundaries.
const frustum=new Frustum(), clip=new Matrix4()
function windowScenery(mesh) {
  const g=mesh.geometry, index=g.index
  if (mesh.isInstancedMesh || mesh.material.transparent || !index || index.count<90000) return
  const p=g.attributes.position, src=index.array
  g.computeBoundingBox()
  const end=g.boundingBox.max.z, span=end-g.boundingBox.min.z
  if (span<16) return
  const bins=Array.from({length:1+Math.floor(span/8)},()=>({box:new Box3(),count:0,start:0}))
  const binAt=i=>bins[Math.floor((end-p.getZ(src[i]))/8)]
  for (let i=0;i<src.length;i+=3) binAt(i).count+=3
  let offset=0
  for (const bin of bins) {
    bin.start=offset
    offset+=bin.count
    bin.count=0
  }
  const sorted=new src.constructor(src.length), point=V()
  for (let i=0;i<src.length;i+=3) {
    const bin=binAt(i)
    for (let j=i;j<i+3;j++) {
      bin.box.expandByPoint(point.fromBufferAttribute(p,src[j]))
      sorted[bin.start+bin.count++]=src[j]
    }
  }
  index.array=sorted
  // Include the full gust, petal opening and swell even on the outer bank.
  for (const bin of bins) if (bin.count) bin.box.expandByScalar(6)
  const range=g.drawRange
  mesh.onBeforeRender=(_,scene,view)=>{
    if (g.drawRange!==range) return // The warmup temporarily draws just one triangle.
    if (scene.overrideMaterial) {
      g.setDrawRange(0,index.count)
      return
    }
    clip.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse).multiply(mesh.matrixWorld)
    frustum.setFromProjectionMatrix(clip)
    let first=0, last=bins.length-1
    while (first<=last && (!bins[first].count || !frustum.intersectsBox(bins[first].box))) first++
    if (first>last) {
      g.setDrawRange(0,0)
      return
    }
    while (last>first && (!bins[last].count || !frustum.intersectsBox(bins[last].box))) last--
    const start=bins[first].start
    g.setDrawRange(start,bins[last].start+bins[last].count-start)
  }
}

export async function createWorld({ canvas, lite = false, reduced = false, onGem = () => {}, onFrame = () => {} }) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(51, 1, .13, 204);
  const { uniforms: U, paint, bake, shadows, trail } = paints(renderer, { lite });
  const lens = optics(renderer, camera, U, { lite });
  const pieces = [];
  const sector = (from, to, make) => {
    const group = new Group(), follow = make(group, paint, from, to);
    group.traverse((m) => { if (m.isMesh && !m.material.transparent && !m.userData.noShadow) m.layers.enable(2); if (m.isMesh && !follow) windowScenery(m); });
    pieces.push({ group, from, to, follow }); scene.add(group);
  };
  for (let from = 0; from < 1140; from += tileLength) sector(from, from + tileLength, buildRibbon);
  sector(-40, 110, buildPass); sector(77, 201, buildForest); sector(145, 390, buildCascades); sector(233, 416, buildVortex); sector(338, 627, buildCoast);
  sector(510, 674, buildBloom); sector(674, 836, buildCaldera); sector(836, 1008, buildHollows); sector(1008, 1170, buildCoral);
  buildCurrents((a, b, make) => { if (a < 1180) sector(a, b, make); }, paint);
  buildSky(scene, paint);
  const pose = buildDuo(scene, paint, trail), gates = makeGates(paint);
  const jewelMat = paint(glass, { move: transform }), jewels = new InstancedMesh(crystal().mesh(jewelMat).geometry, jewelMat, 48);
  jewels.instanceMatrix.setUsage(DynamicDrawUsage); jewels.frustumCulled = false; jewels.count = 0; scene.add(jewels);

  const run = { s: START[0], x: 0, target: 0, height: 0, seconds: 0, jumpTime: 0, idle: 1, land: 0, flash: 0, pace: 0, charge: 1, shot: null, items: [], course: { hand: Infinity, safeSide: 1 }, impact: null };
  let gate = null, old = null, next = null, leg = null, tween = null, seeds = [], clock = 0, prev = 0, view = 0, viewTo = 0, alive = true, odd = false, lift = 0, liftTo = 0;
  const resolution = new Resolution();
  const q0pos = V(), q0rot = new Quaternion();
  const actor = U.feet.value, a = V(), b = V(), c = V(), d = V(), m = new Matrix4(), q1 = new Quaternion(), camPos = V(), look = V(), gatePos = V(), gateQ = new Quaternion(), focus = V();

  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; camera.aspect = w / h;
    const budget = lite ? 620_000 : matchMedia('(pointer:coarse)').matches ? 950_000 : 1_300_000;
    const k = resolution.scale * Math.min(devicePixelRatio, 2, Math.sqrt(budget / (w * h)));
    const pw = Math.max(1, Math.round(w * k)), ph = Math.max(1, Math.round(h * k));
    if (canvas.width !== pw || canvas.height !== ph) renderer.setSize(pw, ph, false);
    lens.resize(pw, ph); if (gate) aim(gate);
  }
  // Alt panel açıkken görüntü yukarı kayar; ön taşlar panelin arkasında kalmaz.
  const raiseView = () => { if (lift) camera.setViewOffset(canvas.width, canvas.height, 0, lift * canvas.height, canvas.width, canvas.height); else camera.clearViewOffset(); };
  const lifted = (step, g = gate) => (step === 'gate' || step === 'report' ? (step === 'gate' && ['clue', 'which'].includes(g?.task.kind) ? .1 : 0) : g?.len ? (g.len > 11 ? .17 : .13) : g?.task.kind === 'sign' ? .16 : g?.task.kind === 'ice' ? .07 : 0);
  const liftFor = (step, g) => lifted(step, g) * (step === 'crossed' ? .5 : 1) * (step !== 'gate' && canvas.clientHeight > 700 ? .5 : 1);
  // Geçtikten sonra Pırıl geçidin öbür ucundadır: görüntü, başlığın altında tam görünecek kadar aşağı alınır.
  function heroLift(step, g) {
    const want = liftFor(step, g); if ((step !== 'crossed' && step !== 'report') || !g.len) return want;
    rectsAt(g, 0); const top = heroBox(g.st + g.len + 1.5, 0)[1];
    return Math.min(want, (top - 100) / (canvas.clientHeight || 1));
  }
  // ---- geçitler
  // Yeni turda duraklar baştan kullanılır.
  const stationOf = (S, i) => STATIONS[S.li][i % STATIONS[S.li].length];
  const drop = (g) => { if (g) scene.remove(g.group); };
  function raise(S, i) { const t = S.tasks[i]; if (!t) return null; const g = gates.build(t, stationOf(S, i)); g.id = t.id; scene.add(g.group); return g; }
  function cuts() { [old, gate, next].forEach((g, i) => { if (g && g.len) U.gaps.value[i].set(g.st, g.st + g.len); else U.gaps.value[i].set(-1e4, -1e4); }); }
  function aim(g) { // geçide bakan kamera
    const s0 = g.st, len = g.len || 5.5, up = { sign: 1.2, cape: 1.3, ice: .5, rays: .1 }[g.task.kind] ?? 0, near = { rays: 1.6, ice: 1.2, cape: 1.6, sign: -1.8 }[g.task.kind] ?? 0;
    surface(s0 + len * .45, 0, focus); centre(s0 - 6, a); centre(s0 + len + 6, b);
    const dir = c.set(b.x - a.x, 0, b.z - a.z).normalize(), wide = clamp(camera.aspect / 1.6, .8, 1.5);
    gatePos.copy(focus).addScaledVector(dir, -(len / 2 + (len ? 4.3 + len * .17 : 6.6) + near)); surface(s0 - 5, 0, d); gatePos.y = Math.max(d.y, focus.y) + (up ? 3.4 : 5.8 + len * .36) + (wide > 1.3 ? .5 : 0);
    look.copy(focus); look.y += up - .3; focus.y += .4;
    stand(g, dir);
  }
  // Pırıl'ın geçitte duracağı yer: tamamı ekranda, hiçbir taşın, örtünün, etiketin ve düğmenin üstünde değil.
  const UI = { path: [330, 100], shade: [330, 100], planks: [330, 100], rays: [600, 250], clue: [930, 200], which: [930, 200], sign: [930, 200], lamp: [640, 130], prism: [720, 130], cape: [720, 130], ice: [330, 100] };
  const overlap = (p, q) => Math.max(0, Math.min(p[2], q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[3], q[3]) - Math.max(p[1], q[1]));
  function heroBox(s, x) {
    const base = surface(s, x, V()), f = centre(s + 2.6, V()).sub(centre(s - 1.4, V())).setY(0).normalize(), r = V(-f.z, 0, f.x), box = [1e9, 1e9, -1e9, -1e9];
    for (const [side, up, ahead] of [[-.75, 0, 0], [1.2, 0, 0], [-.7, 3.2, 0], [.7, 3.2, 0], [1.2, 1.3, 1], [-.3, .5, -1.7], [-.75, 1.2, 0], [-1.5, .5, -1.3]]) {
      const p = project(b.copy(base).addScaledVector(r, side).addScaledVector(f, ahead).add(d.set(0, up, 0))); box[0] = Math.min(box[0], p.x); box[1] = Math.min(box[1], p.y); box[2] = Math.max(box[2], p.x); box[3] = Math.max(box[3], p.y);
    }
    return box;
  }
  function stand(g, dir) {
    const W = canvas.clientWidth || 1, H = canvas.clientHeight || 1, base = gatePos.clone(), [uw, uh] = UI[g.task.kind], small = H < 640, views = [['gate', uw, uh], ['missed', 920, small ? 230 : 290]];
    let best = null;
    for (const back of [0, 1.5, 3, 4.5]) {
      gatePos.copy(base).addScaledVector(dir, -back); gatePos.y += back * .35; m.lookAt(gatePos, look, d.set(0, 1, 0)); gateQ.setFromRotationMatrix(m);
      const shots = views.map(([step, w, h]) => ({ lift: liftFor(step, g), ui: [(W - w) / 2, H - h, (W + w) / 2, H], hint: step === 'gate' && [(W - 780) / 2, H - h - 66, (W + 780) / 2, H - h] }));
      for (const off of [-1.35, -.5, .4]) for (const x of [-2.75, -3.5, -4.3, -5.1, 3.4, 4.3, 5.1]) {
        let cost = back * 500 + Math.abs(x) * 20 + (off + 1.35) * 30 + (x > 0 ? 60 : 0);
        for (const v of shots) {
          const rects = rectsAt(g, v.lift), box = heroBox(g.st + off, x), wide = box[2] - box[0], tall = box[3] - box[1];
          cost += (Math.max(0, 4 - box[0]) + Math.max(0, box[2] - (W - 4))) * tall + (Math.max(0, 92 - box[1]) + Math.max(0, box[3] - (H - 2))) * wide + overlap(box, v.ui) * 2 + overlap(box, [0, 0, 250, 118]) * 2 + (v.hint ? overlap(box, v.hint) : 0);
          for (const o of Object.values(rects)) cost += overlap(box, [o.x - Math.max(o.w, 84) / 2 - 4, o.y - o.h / 2 - 4, o.x + Math.max(o.w, 84) / 2 + 4, o.y + o.h / 2 + 20]) * 4;
        }
        if (!best || cost < best.cost) best = { cost, back, s: g.st + off, x };
      }
    }
    gatePos.copy(base).addScaledVector(dir, -best.back); gatePos.y += best.back * .35; m.lookAt(gatePos, look, d.set(0, 1, 0)); gateQ.setFromRotationMatrix(m);
    g.stand = best;
  }
  let party = null;
  // Oyun bitince: yakılan fenerler yolun üstünde asılır, Pırıl şenlikte zıplar.
  function festival(S) {
    if (party) return;
    const st = gate ? gate.st + 12 : STATIONS[3][0];
    [old, gate, next].forEach(drop); old = gate = next = null; cuts(); U.cloak.value = 0; U.capeColor.value.set(.1, .62, .3);
    party = gates.festival(S.lanterns, st); scene.add(party); party.userData.st = st;
    place(st - 4.5, 0); surface(st, 0, focus); centre(st - 12, a); centre(st + 6, b); const dir = c.set(b.x - a.x, 0, b.z - a.z).normalize();
    gatePos.copy(focus).addScaledVector(dir, -12.5); gatePos.y += 4.6; look.copy(focus); look.y += 2.1; m.lookAt(gatePos, look, d.set(0, 1, 0)); gateQ.setFromRotationMatrix(m);
    view = reduced ? 1 : 0; viewTo = 1; U.lampColor.value.set(1, 1, 1); U.night.value = .25; liftTo = lift = .12;
  }
  function calm() { if (party) { scene.remove(party); party = null; U.night.value = 0; } }
  function show(S) { // durum → sahne (anında)
    if (S.done) return festival(S);
    calm();
    const id = S.tasks[S.ti].id;
    if (!gate || gate.id !== id) {
      if (next && next.id === id) { drop(old); old = gate; gate = next; next = null; } else { drop(old); drop(gate); drop(next); old = next = null; gate = raise(S, S.ti); }
      aim(gate);
    }
    const after = S.tasks[S.ti + 1];
    if (next && next.id !== after?.id) { drop(next); next = null; }
    if (!next && after) next = raise(S, S.ti + 1);
    cuts(); picks(S); liftTo = heroLift(S.step, gate);
  }
  function picks(S) {
    const t = S.tasks[S.ti]; if (!gate) return;
    if (t.kind === 'path') gate.parts.stones.forEach((row, r) => row.forEach((o, i) => { o.userData.y ??= o.position.y; o.userData.up = t.picks[r] === i ? .2 : 0; }));
    if (t.kind === 'shade') gate.parts.stones.forEach((row, r) => row.forEach((o, i) => { o.userData.y ??= o.position.y; o.userData.up = t.marks.includes(r + '-' + i) ? .2 : 0; }));
    if (t.kind === 'cape') { const k = t.last ? COL(t.last) : [.1, .62, .3]; U.capeColor.value.set(...k.map((x) => (t.last ? .9 * x : x))); U.cloak.value = t.last ? 1 : 0; }
    else { U.capeColor.value.set(.1, .62, .3); U.cloak.value = 0; }
  }
  const edge = (g) => g.stand.s, side = (g) => g.stand.x;
  function place(s, x = 0) { Object.assign(run, { s, x, target: x, height: 0, jumpTime: 0, seconds: 0, idle: 1 }); leg = tween = null; }
  const animate = (time, step) => new Promise((done) => { tween = { t: 0, time: reduced ? Math.min(time, .25) : time, step, done }; });
  const wait = (s) => animate(s, () => {});

  async function travel(S) {
    show(S); const to = edge(gate), SIDE = side(gate); day(); viewTo = 0;
    if (run.s > to + .5 || to - run.s > 130) place(Math.max(to - 40, START[S.li]));
    if (reduced || to - run.s < 3) { place(to, SIDE); view = viewTo = 1; return; }
    seeds = []; const from = run.s;
    for (let s = from + 9, i = 0; s < to - 8; s += 3.1, i++) { const wave = Math.floor(i / 4) + S.ti; seeds.push({ s, x: LANES[[0, 1, 2, 1][wave % 4]] * .9, y: i % 4 === 1 || i % 4 === 2 ? 1.25 : .85, taken: false }); }
    run.seconds = 0; run.idle = 0;
    await new Promise((done) => { leg = { to, x: SIDE, done }; });
    seeds = []; viewTo = 1; await wait(.55);
  }
  function day() { U.night.value = 0; if (gate) { gate.parts.boards?.forEach((o) => { o.day.visible = true; o.lit.visible = false; }); gate.parts.planks.forEach((o) => { o.on.visible = false; o.off.visible = true; }); gate.parts.beams.forEach((o) => { o.visible = false; }); if (gate.parts.open) gate.parts.open.visible = gate.parts.shut.visible = false; if (gate.parts.owl) { gate.parts.shut.visible = true; } } }
  const dusk = (lamp, to = 1) => { U.lampColor.value.set(...COL(lamp)); const from = U.night.value; return animate(.8, (t) => { U.night.value = lerp(from, to, ease(t)); }); };
  const rainbow = (lamp) => { const on = R.lit(lamp); gate.parts.planks.forEach((o, i) => { o.on.visible = on[i]; o.off.visible = !on[i]; }); gate.parts.beams.forEach((o, i) => { o.visible = on[i]; }); };
  async function hopTo(s, x, up = 1.05) {
    const s0 = run.s, x0 = run.x, t0 = run.seconds; run.idle = 0;
    await animate(.5, (t) => { run.s = lerp(s0, s, t); run.x = run.target = lerp(x0, x, ease(t)); run.height = 4 * up * t * (1 - t); run.jumpTime = t < 1 ? flight * (1 - t) : 0; run.seconds = t0 + .001 + t * .5; });
    Object.assign(run, { height: 0, jumpTime: 0, seconds: 0, idle: 1 });
  }
  async function walkTo(s, x) { const s0 = run.s, x0 = run.x, time = Math.max(.5, Math.abs(s - s0) / 6.5); run.idle = 0; await animate(time, (t) => { run.s = lerp(s0, s, t); run.x = run.target = lerp(x0, x, ease(Math.min(1, t * 2))); run.seconds = .001 + t * time * .46; }); Object.assign(run, { seconds: 0, idle: 1 }); }

  async function reveal(S) {
    show(S); viewTo = view = 1; const g = gate, t = g.task = S.tasks[S.ti], r = S.result, P = g.parts, out = g.st + g.len + 1.5;
    if (Math.abs(run.s - edge(g)) > 1) place(edge(g), side(g));
    if (t.kind === 'shade') {
      await dusk(r.lamp); await wait(.6);
      if (r.ok) { for (let i = 0; i < P.stones.length; i++) await hopTo(g.st + 1.7 + i * 2.7, LANES[t.rows[i].findIndex((x) => R.seen(x, t.lamp))]); await hopTo(out, 0); }
    } else if (t.kind === 'clue') {
      if (!r.ok) { await dusk(r.lamp); await wait(.4); }
      else { for (let i = 0; i < P.stones.length; i++) { await dusk(t.picks[i]); await wait(.3); await hopTo(g.st + 1.7 + i * 2.7, LANES[t.rows[i].stones.indexOf('beyaz')]); } await hopTo(out, 0); }
    } else if (t.kind === 'which') {
      if (!r.ok) await wait(.5);
      else { P.stones.forEach((set, i) => set.forEach((o) => { o.visible = o.userData.c === t.picks[i]; })); await wait(.5); for (let i = 0; i < P.stones.length; i++) await hopTo(g.st + 1.7 + i * 2.7, 0); await hopTo(out, 0); }
    } else if (t.kind === 'sign') {
      if (!r.ok) { await dusk(r.lamp); await wait(.6); }
      else { await dusk('beyaz', .72); P.boards.forEach((o) => { o.day.visible = false; o.lit.visible = true; }); await wait(1.1); await hopTo(run.s, run.x); }
    } else if (t.kind === 'path' || t.kind === 'lamp') {
      await dusk(r.lamp); await wait(.35);
      // Yanlışta Pırıl taşın önünde durur: hiçbir taşı ve etiketi örtmez.
      const last = r.ok ? P.stones.length : 0;
      for (let i = 0; i < last; i++) await hopTo(g.st + 1.7 + i * 2.7, t.kind === 'path' ? LANES[t.picks[i]] : 0);
      if (r.ok) await hopTo(out, 0);
    } else if (t.kind === 'rays') {
      P.ice.forEach((o) => { o.visible = o.userData.c === r.got || (!r.ok && !r.got && o.userData.c === 'taslak'); }); if (!r.ok) await wait(.5);
      if (r.ok) { await hopTo(g.st + 1.8, 0); await hopTo(out, 0); }
    } else if (t.kind === 'prism') { await dusk(r.lamp); rainbow(r.lamp); await wait(.7); if (r.ok) for (let i = 1; i < 7; i += 2) await hopTo(i > 5 ? out : g.st + .95 + i * 1.34, 0, .8); if (r.ok && run.s < out - .5) await hopTo(out, 0, .8); }
    else if (t.kind === 'planks') { await dusk(t.lamp); rainbow(t.lamp); await wait(1.1); if (r.ok) { U.lampColor.value.set(1, 1, 1); rainbow('beyaz'); await wait(.6); for (const i of [1, 3, 5]) await hopTo(g.st + .95 + i * 1.34, 0, .8); await hopTo(out, 0, .8); } }
    else if (t.kind === 'ice') {
      await dusk(t.lamp, t.lamp === 'beyaz' ? .72 : 1); const amounts = t.options.map((o) => R.amount(o, t.lamp)), max = Math.max(...amounts);
      await animate(1.9, (k) => P.ice.forEach((o, i) => { const melt = .05 + .87 * amounts[i] / max * ease(k); o.scale.set(1 + .06 * melt, 1 - melt, 1 + .06 * melt); o.userData.pool.scale.set(.01 + 1.1 * melt, 1, .01 + 1.1 * melt); }));
      if (r.ok) await hopTo(run.s, run.x); // sevinç zıplaması; örtülerin önünden geçmez
    } else if (t.kind === 'cape') { await dusk(t.lamp); P.shut.visible = false; P.open.visible = true; await wait(.7); if (r.ok) { P.open.visible = false; P.shut.visible = true; await walkTo(g.st + 4.6, -1.2); } }
  }
  async function back(S) { const n = U.night.value; show(S); const g = gate; await animate(.45, (t) => { U.night.value = n * (1 - t); }); day(); picks(S); g.parts.ice.forEach((o) => { if (g.task.kind === 'rays') o.visible = o.userData.c === 'taslak'; else { o.scale.set(1, 1, 1); o.userData.pool.scale.set(.01, 1, .01); } }); place(edge(g), side(g)); }
  // Kayıttan dönüş, seviye değişimi, az hareket: hedefe doğrudan yerleş.
  function settle(S) { show(S); if (S.done) { view = viewTo = 1; return; } day(); place(edge(gate), side(gate)); view = viewTo = 1; if (S.step === 'missed' || S.step === 'crossed') { const r = S.result; if (r?.lamp && !['rays', 'which'].includes(gate.task.kind)) { U.lampColor.value.set(...COL(r.lamp)); U.night.value = 1; if (gate.parts.planks.length) rainbow(r.lamp); } } }

  // ---- kare
  function frame(now) {
    if (!alive) return; requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - prev) / 1000 || .016); if (document.hidden || api.paused) { prev = now; return; }
    if (lite && !leg && !tween && (odd = !odd)) return; prev = now; clock += reduced ? dt * .35 : dt;
    if (leg) {
      const rem = leg.to - run.s, top = speedAt(run.seconds + .05), v = Math.min(top, Math.sqrt(2 * 17 * Math.max(0, rem)) + .8), step = Math.min(rem, v * dt);
      run.s += step; run.seconds += dt * Math.min(1, v / top); run.x += (run.target - run.x) * -Math.expm1(-9 * dt);
      if (rem < 9) run.target += (leg.x - run.target) * -Math.expm1(-5 * dt);
      if (run.jumpTime) { run.jumpTime = Math.max(0, run.jumpTime - dt); const k = run.jumpTime / flight; run.height = 4 * 1.5 * k * (1 - k); if (!run.jumpTime) run.height = 0; }
      for (const e of seeds) if (!e.taken && Math.abs(e.s - run.s) < .9 && Math.abs(e.x - run.x) < 1.15) { e.taken = true; onGem(); }
      if (rem < .02) { const { done } = leg; leg = null; Object.assign(run, { s: run.s, height: 0, jumpTime: 0, seconds: 0, idle: 1 }); done(); }
    }
    // Şenlikte sevinç zıplaması.
    if (party && !reduced) { const k = (clock % 1.5) / .5; run.height = k < 1 ? 3.2 * k * (1 - k) : 0; run.idle = run.height ? 0 : 1; run.jumpTime = run.height ? flight * (1 - k) : 0; run.seconds = run.height ? .001 + k * .5 : 0; }
    if (tween) { const w = tween; w.t += dt; w.step(Math.min(1, w.t / w.time)); if (w.t >= w.time) { if (tween === w) tween = null; w.done(); } }
    run.pace = clamp((speedAt(run.seconds) - startSpeed) / (maxSpeed - startSpeed), 0, 1) * (leg ? 1 : 0);
    if (gate) gate.parts.stones.forEach((row) => row.forEach((o) => { if (o.userData.up === undefined) return; const y = o.userData.y + o.userData.up; o.position.y += (y - o.position.y) * -Math.expm1(-14 * dt); }));
    if (leg && resolution.sample(dt)) resize();
    const s = run.s, moving = leg ? smoothstep(run.seconds, 0, .5) : 0;
    for (const p of pieces) { p.group.visible = p.from < s + 190 && p.to > s - 24; if (p.group.visible && p.follow) p.follow(s); }
    if (old && old.st + old.len < s - 14) { drop(old); old = null; cuts(); }
    surface(s, run.x, actor); centre(s - 1.4, a); centre(s + 2.6, b);
    const lean = leg ? clamp(run.target - run.x, -1, 1) : 0, facing = Math.atan2(b.x - a.x, a.z - b.z) + .32 * lean;
    const nozzle = pose(actor, facing, Math.atan2(b.y - a.y, 4), lean, run, clock, run.height, 0, run.items);
    U.lampPos.value.copy(nozzle); if (gate && view > .5) U.lampPos.value.lerp(focus, .4);
    // koşu kamerası (kaynak oyunun geometrisi), geçitte ikinci kameraya yumuşak geçer
    centre(s, a); centre(s + 14, b); centre(s - 6, c); const turn = Math.atan2(b.x - c.x, c.z - b.z), grade = Math.atan2(b.y - c.y, 20); centre(s + 29, d);
    const yaw = lerp(Math.atan2(d.x - a.x, a.z - d.z), turn, .5), pitch = .2 - .39 * grade, backing = 6.3 - .7 * moving, side = Math.min(1.7, camera.aspect * .95) * (1 - .18 * moving);
    camPos.set(a.x + run.x * .66 + Math.cos(yaw) * side - Math.sin(yaw) * backing, actor.y + backing * Math.tan(pitch + .27) + run.height * .27, a.z + Math.cos(yaw) * backing + Math.sin(yaw) * side);
    camera.rotation.set(-pitch, -yaw, 0, 'YXZ'); view += (viewTo - view) * -Math.expm1(-(viewTo ? 5 : 3.2) * dt); if (Math.abs(viewTo - view) < .002) view = viewTo;
    const k = ease(clamp(view, 0, 1)); q1.copy(camera.quaternion).slerp(gateQ, k); camera.position.copy(camPos).lerp(gatePos, k); camera.quaternion.copy(q1); camera.fov = 51 + 6 * moving * (1 - k); lift += (liftTo * (leg ? 0 : 1) - lift) * -Math.expm1(-14 * dt); if (Math.abs(lift - liftTo) < .001) lift = liftTo; raiseView(); camera.updateMatrixWorld();
    U.clock.value = clock; U.canopy.value = woods(s) * (1 - U.night.value); U.shelter.value = shade(s); U.meter.value = s; U.air.value = run.height; U.pace.value = run.pace;
    updateFlow(U, run, run, run.seconds, moving);
    jewels.count = 0; for (const e of seeds) if (!e.taken && e.s > s - 3 && e.s < s + 60) { surface(e.s, e.x, a); m.makeRotationY(clock * 2.4 + e.s).setPosition(a.x, a.y + e.y, a.z); jewels.setMatrixAt(jewels.count++, m); }
    if (party) for (let i = 0; i < 40; i++) { const h = ((i * .173 + (reduced ? 0 : clock * .11)) % 1); surface(party.userData.st - 2 + (i % 7) * .9, ((i * 7) % 13 - 6) * .7, a); m.makeRotationY(clock * 2 + i).setPosition(a.x, a.y + .4 + h * 6.5, a.z); jewels.setMatrixAt(jewels.count++, m); }
    jewels.instanceMatrix.needsUpdate = true;
    renderer.info.reset(); shadows(scene); lens.render(scene, reduced ? 0 : moving * .55 * (1 - k), 0);
    onFrame({ run, step: pose.step, slide: slideAt(s) * moving, moving: !!leg });
  }
  const project = (p) => { a.copy(p).project(camera); return { x: (a.x * .5 + .5) * canvas.clientWidth, y: (.5 - a.y * .5) * canvas.clientHeight }; };
  // Düğmelerin oturacağı ekran dikdörtgenleri (geçit kamerasına göre).
  const rects = () => (gate ? rectsAt(gate, liftTo) : {});
  // Kamerayı geçit duruşuna alıp ekran dikdörtgenlerini ölçer. Kamera q0pos/q0rot'a geri konur.
  function rectsAt(g, atLift) {
    const out = {}; q0pos.copy(camera.position); q0rot.copy(camera.quaternion); camera.position.copy(gatePos); camera.quaternion.copy(gateQ); camera.fov = 51; const l0 = lift; lift = atLift; raiseView(); camera.updateMatrixWorld();
    const right = V(1, 0, 0).applyQuaternion(gateQ);
    for (const [id, o] of Object.entries(g.spots)) { if (o.tall) { const top = project(b.copy(o.p).add(d.set(0, o.tall / 2, 0))), low = project(b.copy(o.p).add(d.set(0, -o.tall / 2, 0))), side = project(b.copy(o.p).addScaledVector(right, o.w / 2)); out[id] = { x: top.x, y: (top.y + low.y) / 2, w: 2 * (side.x - top.x), h: low.y - top.y, c: o.c }; continue; } const l = project(b.copy(o.p).addScaledVector(right, -o.w / 2)), r = project(b.copy(o.p).addScaledVector(right, o.w / 2)), n = project(b.copy(o.p).add(d.set(0, 0, o.d / 2))), f = project(b.copy(o.p).add(d.set(0, 0, -o.d / 2))), w = Math.max(56, r.x - l.x), h = Math.max(id.startsWith('plank') ? 20 : 50, n.y - f.y); out[id] = { x: (l.x + r.x) / 2, y: (n.y + f.y) / 2, w, h, c: o.c, label: o.label }; }
    // Ölçüm kamerası açık kalır (heroBox aynı izdüşümü kullanır); kare döngüsü kamerayı her karede yeniden kurar.
    lift = l0; return out;
  }
  const api = {
    lite, paused: false, travel, reveal, back, settle, show, picks, rects, resize, place,
    steer: (dx) => { run.target = clamp(run.target + dx, -2.3, 2.3); }, hop: () => { if (!leg || run.jumpTime) return false; run.jumpTime = flight; return true; },
    hero: () => heroBox(run.s, run.x),
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, w: canvas.width, h: canvas.height, scale: resolution.scale, s: run.s }),
    dispose() { alive = false; renderer.dispose(); renderer.forceContextLoss(); },
  };

  resize(); for (const { group } of pieces) group.visible = true; bake(scene); shadows(scene); await lens.prepare(scene); requestAnimationFrame(frame);
  return api;
}
