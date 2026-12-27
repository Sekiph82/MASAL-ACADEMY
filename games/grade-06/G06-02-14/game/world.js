// Renk Vadisi: 3B görünüm. Kurallara dokunmaz; durum ve sonucu oynatır.
// Dünya düzeni LinusKon/pip-and-pigment@e1e594f src/world.js dosyasından uyarlandı (MIT, Copyright (c) 2026 Linus).
import { AdditiveBlending, Box3, ConeGeometry, DoubleSide, DynamicDrawUsage, Frustum, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, Quaternion, Scene, Vector2, Vector4, WebGLRenderer } from 'three';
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
const STATIONS = [[44, 98], [150, 184, 218, 252, 286, 320, 354, 388], [436, 486, 540, 596, 652, 702], [806, 842, 878, 914, 950, 986], [524, 560, 596, 632], [1010, 1046, 1082, 1118], [524, 560, 596, 632], [436, 486, 540, 596], [1010, 1046, 1082, 1118]];
const START = [4, 118, 410, 778, 500, 990, 500, 410, 990];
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

export async function createWorld({ canvas, lite = false, reduced = false, onFrame = () => {} }) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.info.autoReset = false;
  const scene = new Scene(), camera = new PerspectiveCamera(51, 1, .13, 204);
  const { uniforms: U, paint, bake, shadows, trail } = paints(renderer, { lite });
  const lens = optics(renderer, camera, U, { lite });
  // Geçit görüşü: kamera ile bir hedefin (taş, kalas, tabela, örtü, Pırıl) arasında kalan manzara parçaları çizilmez.
  // Her hedef için ekran dikdörtgeni, derinlik ve taban yüksekliği verilir; hedefin arkası ve altındaki zemin kalır.
  const HOLES = 24;
  const hole = { holeCount: { value: 0 }, holeAspect: { value: 1 }, holeVP: { value: new Matrix4() }, holeRect: { value: Array.from({ length: HOLES }, () => new Vector4()) }, holeAt: { value: Array.from({ length: HOLES }, () => new Vector2()) } };
  const scenery = (...args) => {
    // Karanlıkta yansıyan ışık daha parlak çizilir; çarpan olduğu için yansıtmayan yüzey yine sıfır (kapkara) kalır.
    const material = paint(args[0], { dim: '.9', ...args[1] });
    material.uniforms = { ...material.uniforms, ...hole };
    material.fragmentShader = material.fragmentShader.replace('void main() {', `uniform int holeCount; uniform float holeAspect; uniform mat4 holeVP; uniform vec4 holeRect[${HOLES}]; uniform vec2 holeAt[${HOLES}];
      void main() {
        if (holeCount>0) {
          vec4 q=holeVP*vec4(P,1.);
          if (q.w>0.) { vec2 at=q.xy/q.w; float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); for (int i=0;i<${HOLES};i++) { if (i>=holeCount) break; if (q.w<holeAt[i].x && P.y>holeAt[i].y) { vec2 out2=max(max(holeRect[i].xy-at,at-holeRect[i].zw),0.)*vec2(holeAspect,1.); if (length(out2)<.16*grain+.001) discard; } } }
        }`);
    return material;
  };
  scenery.lite = paint.lite;
  const pieces = [];
  const sector = (from, to, make) => {
    const group = new Group(), follow = make(group, scenery, from, to);
    group.traverse((m) => { if (m.isMesh && !m.material.transparent && !m.userData.noShadow) m.layers.enable(2); if (m.isMesh && !follow) windowScenery(m); });
    pieces.push({ group, from, to, follow }); scene.add(group);
  };
  for (let from = 0; from < 1140; from += tileLength) sector(from, from + tileLength, buildRibbon);
  sector(-40, 110, buildPass); sector(77, 201, buildForest); sector(145, 390, buildCascades); sector(233, 416, buildVortex); sector(338, 627, buildCoast);
  sector(510, 674, buildBloom); sector(674, 836, buildCaldera); sector(836, 1008, buildHollows); sector(1008, 1170, buildCoral);
  buildCurrents((a, b, make) => { if (a < 1180) sector(a, b, make); }, scenery);
  buildSky(scene, paint);
  const heroFrom = scene.children.length, pose = buildDuo(scene, Object.assign((f, o) => paint(f, { dim: '1.7', ...o }), { lite: paint.lite }), trail), heroParts = scene.children.slice(heroFrom), heroRoot = heroParts.find((o) => o.isGroup), gates = makeGates(paint);
  const cloak = gates.cloak(); scene.add(cloak);
  let donned = -1, duck = 0;
  const jewelMat = paint(glass, { move: transform }), jewels = new InstancedMesh(crystal().mesh(jewelMat).geometry, jewelMat, 48);
  jewels.instanceMatrix.setUsage(DynamicDrawUsage); jewels.frustumCulled = false; jewels.count = 0; scene.add(jewels);

  const run = { s: START[0], x: 0, target: 0, height: 0, seconds: 0, jumpTime: 0, idle: 1, land: 0, flash: 0, pace: 0, charge: 1, shot: null, items: [], course: { hand: Infinity, safeSide: 1 }, impact: null };
  // Geçiş bittikten sonra kamera geniş duruşa çekilir: geçilen bütün taşlar ve Pırıl birlikte görünür.
  const passed = (step) => step === 'crossed' || step === 'report' || step === 'round', widePos = V(), wideQ = new Quaternion();
  let far = 0, farTo = 0, curStep = 'gate';
  // Geçiş sonrası duruş: yol geçidinde gece sonucu yakından, öbür sonuçlar geniş açıdan.
  const result = (step, g) => (passed(step) ? (step === 'crossed' && g.near) || g.wide : null);
  let gate = null, old = null, next = null, leg = null, tween = null, clock = 0, prev = 0, view = 0, viewTo = 0, alive = true, odd = false, lift = 0, liftTo = 0, shift = 0, shiftTo = 0;
  const resolution = new Resolution();
  const q0pos = V(), q0rot = new Quaternion();
  const actor = U.feet.value, a = V(), b = V(), c = V(), d = V(), m = new Matrix4(), q1 = new Quaternion(), camPos = V(), look = V(), gatePos = V(), gateQ = new Quaternion(), focus = V(), eye = V(), eyeQ = new Quaternion();

  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; camera.aspect = w / h;
    const budget = lite ? 620_000 : matchMedia('(pointer:coarse)').matches ? 950_000 : 1_300_000;
    const k = resolution.scale * Math.min(devicePixelRatio, 2, Math.sqrt(budget / (w * h)));
    const pw = Math.max(1, Math.round(w * k)), ph = Math.max(1, Math.round(h * k));
    if (canvas.width !== pw || canvas.height !== ph) renderer.setSize(pw, ph, false);
    lens.resize(pw, ph); if (gate) aim(gate);
  }
  // Alt not kutusu açıkken görüntü yukarı, sonuç paneli yandayken sola kayar; kanıt hiçbir zaman örtülmez.
  const raiseView = () => { if (lift || shift) camera.setViewOffset(canvas.width, canvas.height, shift * canvas.width, lift * canvas.height, canvas.width, canvas.height); else camera.clearViewOffset(); };
  const settled = (step) => step === 'missed' || step === 'crossed';
  const panelWidth = () => Math.max(340, Math.min(420, (canvas.clientWidth || 1) * .3)) + 10;
  // Kısa ekranda yol ve kalas geçitlerinde düğmeler yanda durur; sahne bütün yüksekliği kullanır.
  const aside = (g) => (canvas.clientHeight || 1) <= 700 && ['path', 'prism'].includes(g?.task.kind);
  const shiftFor = (step, g) => (framed(g) ? g.fit?.shift || 0 : step === 'crossed' && g?.near ? g.near.shift : ((!passed(step) && g?.fit?.shift) || 0) + (settled(step) ? panelWidth() / 2 / (canvas.clientWidth || 1) : 0));
  const liftFor = (step, g) => (framed(g) ? g.fit?.lift || 0 : step === 'crossed' && g?.near ? g.near.lift : g?.fit && ['gate', 'missed', 'intro'].includes(step) ? g.fit.lift + (step === 'intro' ? (g.task.kind === 'prism' ? .05 : .12) : 0) : step === 'report' || step === 'round' ? .14 : step === 'intro' ? .12 : step === 'gate' && (g?.task.kind === 'clue' || g?.task.note || g?.task.sneak) ? .1 : 0);
  // Geçtikten sonra Pırıl geçidin öbür ucundadır: görüntü, başlığın altında tam görünecek kadar aşağı alınır.
  function heroLift(step, g) {
    const want = liftFor(step, g); if (framed(g) || !['crossed', 'report', 'round'].includes(step) || !g.len || (step === 'crossed' && g.near)) return want;
    rectsAt(g, 0, shiftFor(step, g), result(step, g)); const top = heroBox(g.st + g.len + 1.5, 0)[1];
    return Math.min(want, (top - 100) / (canvas.clientHeight || 1));
  }
  // ---- geçitler
  // Yeni turda duraklar baştan kullanılır.
  const stationOf = (S, i) => STATIONS[S.li][i % STATIONS[S.li].length];
  const drop = (g) => { if (g) scene.remove(g.group); };
  function raise(S, i) { const t = S.tasks[i]; if (!t) return null; const g = gates.build(t, stationOf(S, i)); g.id = t.id; scene.add(g.group); return g; }
  function cuts() { [old, gate, next].forEach((g, i) => { if (g && g.len) U.gaps.value[i].set(g.st, g.st + g.len); else U.gaps.value[i].set(-1e4, -1e4); }); }
  function aim(g) { // geçide bakan kamera
    const s0 = g.st, len = g.len || 5.5, up = { sign: 1.2, ice: .5, rays: .1 }[g.task.kind] ?? 0, near = { path: -2.4, prism: .4, rays: 1.6, ice: 1.2, sign: -1.8 }[g.task.kind] ?? 0;
    surface(s0 + len * .45, 0, focus); centre(s0 - 6, a); centre(s0 + len + 6, b);
    const dir = c.set(b.x - a.x, 0, b.z - a.z).normalize(), wide = clamp(camera.aspect / 1.6, .8, 1.5);
    gatePos.copy(focus).addScaledVector(dir, -(len / 2 + (len ? 4.3 + len * .17 : 6.6) + near)); surface(s0 - 5, 0, d); gatePos.y = Math.max(d.y, focus.y) + (up ? 3.4 : 5.8 + len * .36) + (wide > 1.3 ? .5 : 0) + (g.task.kind === 'path' ? 9 : g.task.kind === 'prism' ? 5 : 0);
    look.copy(focus); look.y += up - .3; focus.y += .4;
    g.fit = null; g.wide = null; g.near = null; const basePos = gatePos.clone(); g.base = { pos: basePos.clone(), dir: dir.clone() }; g.key = null;
    if (['path', 'prism'].includes(g.task.kind)) fit(g);
    stand(g, dir);
    if (g.fit) { const p = basePos.addScaledVector(dir, -g.stand.back); p.y += g.stand.back * .35; m.lookAt(p, look, d.set(0, 1, 0)); g.wide = { pos: p, rot: new Quaternion().setFromRotationMatrix(m) }; }
    if (g.task.kind === 'path') close(g);
  }
  // Gece sonucu: taşlar ve karşı kıyıdaki Pırıl, panelin yanındaki alanı dolduracak kadar yaklaşılır ve ortalanır.
  function close(g) {
    const W = canvas.clientWidth || 1, H = canvas.clientHeight || 1, goal = document.getElementById('goal'), top = (goal ? goal.offsetTop + goal.offsetHeight : 90) + 8;
    const bottom = H - 16, right = W - panelWidth() - 12, wide = g.wide, from = (wide ? wide.pos : gatePos).clone().sub(look), rot = new Quaternion(), keep = gatePos.clone(), keepQ = gateQ.clone();
    let best = null;
    for (const z of [1.15, 1, .9, .8, .72, .64, .56, .5, .44, .38]) {
      const pos = look.clone().addScaledVector(from, z); m.lookAt(pos, look, d.set(0, 1, 0)); rot.setFromRotationMatrix(m);
      const rects = rectsAt(g, 0, 0, { pos, rot }), box = heroBox(g.st + g.len + 1.5, 0, 1.15);
      for (const [id, o] of Object.entries(rects)) if (id.startsWith('stone')) { box[0] = Math.min(box[0], o.x - o.w / 2); box[1] = Math.min(box[1], o.y - o.h / 2 - 34); box[2] = Math.max(box[2], o.x + o.w / 2); box[3] = Math.max(box[3], o.y + o.h / 2 + 34); }
      if (!best || (box[2] - box[0] <= right - 24 && box[3] - box[1] <= bottom - top)) best = { pos, rot: rot.clone(), box };
    }
    const [x0, y0, x1, y1] = best.box;
    g.near = { pos: best.pos, rot: best.rot, lift: ((y0 + y1) / 2 - (top + bottom) / 2) / H, shift: ((x0 + x1) / 2 - (12 + right) / 2) / W };
    gatePos.copy(keep); gateQ.copy(keepQ);
  }
  // Yol ve kalas geçidi: hedefler başlık ile düğmelerin arasını dolduracak kadar yaklaşılır ve ortalanır.
  function fit(g) {
    const W = canvas.clientWidth || 1, H = canvas.clientHeight || 1, path = g.task.kind === 'path', side = aside(g);
    const goal = document.getElementById('goal'), top = (goal ? goal.offsetTop + goal.offsetHeight : 90) + 6;
    const bottom = H - (side ? 10 : g.task.note || g.task.sneak ? 138 : g.task.mode === 'choose' ? 200 : g.task.kind === 'prism' ? 150 : 90), wide = W - (side ? 274 : 0) - panelWidth() - (path ? 200 : 20);
    const base = gatePos.clone(), from = base.clone().sub(look);
    let best = null;
    for (const z of [...(path ? [] : [1.3, 1.15]), 1, .92, .84, .76, .7, .64, .58, .52, ...(path ? [] : [.46, .4])]) {
      gatePos.copy(look).addScaledVector(from, z); m.lookAt(gatePos, look, d.set(0, 1, 0)); gateQ.setFromRotationMatrix(m);
      const box = [1e9, 1e9, -1e9, -1e9];
      for (const o of Object.entries(rectsAt(g, 0, 0)).filter(([id]) => /^(stone|plank|src)/.test(id)).map(([, v]) => v)) { box[0] = Math.min(box[0], o.x - o.w / 2); box[2] = Math.max(box[2], o.x + o.w / 2); box[1] = Math.min(box[1], o.y - Math.max(o.h, 48) / 2); box[3] = Math.max(box[3], o.y + Math.max(o.h, 48) / 2); }
      const fits = box[3] - box[1] <= bottom - top - 16 && box[2] - box[0] <= wide;
      if (!best || fits) best = { z, box };
    }
    gatePos.copy(look).addScaledVector(from, best.z); m.lookAt(gatePos, look, d.set(0, 1, 0)); gateQ.setFromRotationMatrix(m);
    const [x0, y0, x1, y1] = best.box, right = W - (side ? 274 : 0);
    g.fit = { z: best.z, lift: ((y0 + y1) / 2 - (top + bottom) / 2) / H, shift: ((x0 + x1) / 2 - right / 2) / W };
  }
  // Vitrin ve gece kampı: nesnenin bütünü başlık ile düğmelerin (sonuçta yan panelin) arasında, olabildiğince büyük durur.
  const framed = (g) => !!(g && (g.task.kind === 'window' || g.task.kind === 'camp' || window.GAME_RULES.LABS.includes(g.task.kind)));
  const lab = (g) => window.GAME_RULES.LABS.includes(g?.task.kind), nightly = (g) => g?.task.kind === 'camp' || lab(g); // ay ışığında seçilen geçitler
  function reframe(g, step) {
    const W = canvas.clientWidth || 1, H = canvas.clientHeight || 1, goal = document.getElementById('goal'), dock = document.getElementById('dock'), panel = document.getElementById('panel'), card = document.querySelector('#wish figure');
    const done = step === 'missed' || step === 'crossed' || step === 'report' || step === 'round', side = card ? card.offsetWidth + 18 : 0;
    const top = (goal && goal.offsetHeight ? goal.offsetTop + goal.offsetHeight : 90) + 8, bottom = !done && dock && !dock.hidden && dock.offsetHeight ? dock.offsetTop - 8 : H - 12;
    const left = 10 + side, right = (done && panel && !panel.hidden ? panel.offsetLeft : W) - 10 - (card && g.task.panes?.length > 1 ? side : 0);
    const key = [W, H, top, bottom, left, right, done].join(); if (g.key !== key) {
      const from = g.base.pos.clone().sub(look), boxOf = () => Object.entries(rectsAt(g, 0, 0, pose)).filter(([id]) => id.startsWith('obj-')).reduce((b, [, o]) => [Math.min(b[0], o.x - o.w / 2), Math.min(b[1], o.y - o.h / 2), Math.max(b[2], o.x + o.w / 2), Math.max(b[3], o.y + o.h / 2)], [1e9, 1e9, -1e9, -1e9]);
      let pose, box; m.lookAt(g.base.pos, look, d.set(0, 1, 0)); g.parts.face?.(q1.setFromRotationMatrix(m));
      for (const z of [.5, .58, .66, .74, .82, .9, 1, 1.1, 1.22, 1.35, 1.5, 1.7, 1.95, 2.25, 2.6]) {
        const pos = look.clone().addScaledVector(from, z); m.lookAt(pos, look, d.set(0, 1, 0)); pose = { pos, rot: new Quaternion().setFromRotationMatrix(m) }; box = boxOf();
        if (box[2] - box[0] <= right - left && box[3] - box[1] <= bottom - top) break;
      }
      const fresh = !g.key; g.key = key;
      g.fit = { pos: pose.pos, rot: pose.rot, lift: ((box[1] + box[3]) / 2 - (top + bottom) / 2) / H, shift: ((box[0] + box[2]) / 2 - (left + right) / 2) / W };
      gatePos.copy(g.fit.pos); gateQ.copy(g.fit.rot); if (fresh) { eye.copy(gatePos); eyeQ.copy(gateQ); }
      stand(g, g.base.dir, step);
      if (viewTo === 1 && !leg) place(g.stand.s, g.stand.x);
    }
    gatePos.copy(g.fit.pos); gateQ.copy(g.fit.rot); liftTo = g.fit.lift; shiftTo = g.fit.shift;
  }
  // Pırıl'ın geçitte duracağı yer: tamamı ekranda, hiçbir taşın, örtünün, etiketin ve düğmenin üstünde değil.
  const UI = { path: [220, 90], rays: [600, 250], clue: [930, 200], sign: [1000, 150], lamp: [720, 130], prism: [720, 130], ice: [330, 100], window: [900, 150], camp: [900, 150], test: [900, 150], claim: [900, 150], race: [900, 150] };
  const overlap = (p, q) => Math.max(0, Math.min(p[2], q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[3], q[3]) - Math.max(p[1], q[1]));
  function heroBox(s, x, k = 1) {
    const base = surface(s, x, V()), f = centre(s + 2.6, V()).sub(centre(s - 1.4, V())).setY(0).normalize(), r = V(-f.z, 0, f.x), box = [1e9, 1e9, -1e9, -1e9];
    for (const [side, up, ahead] of [[-.75, 0, 0], [1.2, 0, 0], [-.7, 3.2, 0], [.7, 3.2, 0], [1.2, 1.3, 1], [-.3, .5, -1.7], [-.75, 1.2, 0], [-1.5, .5, -1.3]]) {
      const p = project(b.copy(base).addScaledVector(r, side * k).addScaledVector(f, ahead * k).add(d.set(0, up * k, 0))); box[0] = Math.min(box[0], p.x); box[1] = Math.min(box[1], p.y); box[2] = Math.max(box[2], p.x); box[3] = Math.max(box[3], p.y);
    }
    return box;
  }
  const PLANK_HERO = .65, TABLE_HERO = 1.22, FRAME_HERO = .8; // taş ve kalasların yanında küçük, masa geçitlerinde büyük
  // Masa geçitlerinde nesnenin yanında duran seçim etiketlerinin kapladığı yer: Pırıl oraya da durmaz.
  function tags(g, rects) {
    const list = Object.values(rects), kind = g.task.kind; if (!list.length || !['sign', 'clue', 'rays'].includes(kind)) return [];
    const x0 = Math.min(...list.map((o) => o.x - o.w / 2)), x1 = Math.max(...list.map((o) => o.x + o.w / 2)), y0 = Math.min(...list.map((o) => o.y - o.h / 2)), y1 = Math.max(...list.map((o) => o.y + o.h / 2)), mid = (x0 + x1) / 2;
    if (kind === 'sign') return [[mid - 240, y0 - 30, mid + 240, y1 + 64]];
    if (kind === 'rays') return [[mid - 190, y1 + 10, mid + 190, y1 + 80]];
    return [[x0 - 110, y0 - 50, x1 + 250, y1 + 50]];
  }
  function stand(g, dir, now) {
    const W = canvas.clientWidth || 1, H = canvas.clientHeight || 1, base = gatePos.clone(), side = aside(g), [uw, uh] = g.task.note ? [760, 160] : g.task.sneak ? [900, 180] : UI[g.task.kind], pw = panelWidth(), views = framed(g) ? [now === 'missed' || now === 'crossed' ? 'missed' : 'gate'] : ['gate', 'missed'];
    let best = null;
    // Kalas geçidinde Pırıl küçülür ve iyice yana çekilir: hiçbir kalasın, dokunma çerçevesinin üstüne gelemez.
    const planks = g.task.kind === 'prism', offs = planks ? [-1.35, -.5, .4, 2, 4, 6, 8] : framed(g) ? [-3, -1.35, -.5, .4, 2, 4, 6] : [-1.35, -.5, .4], xs = planks ? [-6.6, -7.4, 4.8, 5.6, 6.4, 7.2] : framed(g) ? [-3.5, -4.3, -5.1, -6, -7, -8, 4.3, 5.1, 6, 7, 8] : [-2.75, -3.5, -4.3, -5.1, 3.4, 4.3, 5.1];
    // Kalas geçidinde kamera geri çekilmez: kalaslar küçülür, dokunma çerçeveleri üst üste biner.
    for (const back of planks || framed(g) ? [0] : [0, 1.5, 3, 4.5]) {
      gatePos.copy(base).addScaledVector(dir, -back); gatePos.y += back * .35; m.lookAt(gatePos, look, d.set(0, 1, 0)); gateQ.setFromRotationMatrix(m);
      const shots = views.map((step) => (step === 'gate' ? { lift: liftFor(step, g), shift: shiftFor(step, g), ui: side ? [W - 274, H - (planks ? 440 : 340), W, H] : [(W - uw) / 2, H - uh, (W + uw) / 2, H], hint: side ? null : [(W - 780) / 2, H - uh - 66, (W + 780) / 2, H - uh] } : { lift: liftFor(step, g), shift: shiftFor(step, g), ui: [W - pw, 70, W, H] }));
      for (const off of offs) for (const x of xs) {
        let cost = back * 500 + Math.abs(x) * 20 + (off + 1.35) * 30 + (x > 0 ? 60 : 0);
        for (const v of shots) {
          const rects = rectsAt(g, v.lift, v.shift), box = heroBox(g.st + off, x, planks ? PLANK_HERO : framed(g) ? FRAME_HERO : g.task.kind === 'path' ? 1 : TABLE_HERO), wide = box[2] - box[0], tall = box[3] - box[1];
          cost += (Math.max(0, 8 - box[0]) + Math.max(0, box[2] - (W - 8))) * tall * 6 + (Math.max(0, 92 - box[1]) + Math.max(0, box[3] - (H - 2))) * wide + overlap(box, v.ui) * (g.task.kind === 'sign' || planks ? 8 : 2) + overlap(box, [0, 0, 250, 118]) * 2 + (v.hint ? overlap(box, v.hint) : 0);
          for (const o of Object.values(rects)) cost += overlap(box, [o.x - Math.max(o.w, 84) / 2 - 4, o.y - o.h / 2 - 4, o.x + Math.max(o.w, 84) / 2 + 4, o.y + o.h / 2 + 20]) * (planks || framed(g) ? 400 : 4);
          for (const q of tags(g, rects)) cost += overlap(box, q) * 8;
          if (framed(g)) for (const e of document.querySelectorAll('#wish figure, #goal')) { const r = e.getBoundingClientRect(); cost += overlap(box, [r.left, r.top, r.right, r.bottom]) * 40; }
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
    const st = gate ? gate.st + 12 : STATIONS[S.li][0];
    [old, gate, next].forEach(drop); old = gate = next = null; cuts(); U.cloak.value = 0; U.capeColor.value.set(.1, .62, .3);
    party = gates.festival(S.lanterns, S.blooms || [], st); scene.add(party); party.userData.st = st;
    place(st - 4.5, 0); surface(st, 0, focus); centre(st - 12, a); centre(st + 6, b); const dir = c.set(b.x - a.x, 0, b.z - a.z).normalize();
    // Sonuç kutusu alttadır: kamera geriden bakar ve görüntü yukarı alınır; fenerler de Pırıl da kutunun üstünde kalır.
    gatePos.copy(focus).addScaledVector(dir, -17); gatePos.y += 6; look.copy(focus); look.y += 1.4; m.lookAt(gatePos, look, d.set(0, 1, 0)); gateQ.setFromRotationMatrix(m);
    view = reduced ? 1 : 0; viewTo = 1; U.lampColor.value.set(1, 1, 1); U.night.value = .25; liftTo = lift = .2; shiftTo = shift = 0;
  }
  function calm() { if (party) { scene.remove(party); party = null; U.night.value = 0; } }
  function show(S) { // durum → sahne (anında)
    if (S.done) return festival(S);
    calm();
    const id = S.tasks[S.ti].id; curStep = S.step;
    if (!gate || gate.id !== id) {
      if (next && next.id === id) { drop(old); old = gate; gate = next; next = null; } else { drop(old); drop(gate); drop(next); old = next = null; gate = raise(S, S.ti); }
      aim(gate); far = 0;
    }
    const after = S.tasks[S.ti + 1];
    if (next && next.id !== after?.id) { drop(next); next = null; }
    if (!next && after) next = raise(S, S.ti + 1);
    cuts(); picks(S); farTo = result(S.step, gate) ? 1 : 0; shiftTo = shiftFor(S.step, gate); liftTo = heroLift(S.step, gate);
  }
  // Yol taşı: basılan taş biraz çöker; isteneni sağlamayan taş yumuşakça aşağı iner.
  function picks(S) {
    const t = S.tasks[S.ti]; if (gate && t.kind === 'prism' && S.step === 'gate') lit(t, false);
    if (gate && t.kind === 'clue' && S.step === 'gate') gate.parts.show(null);
    if (gate && t.kind === 'window' && S.step === 'gate') gate.parts.see(window.GAME_RULES.lampOf(t), t.panes.map((_, i) => window.GAME_RULES.glassOf(t, i)), window.GAME_RULES.blind(t));
    // Kampta cevaptan önce de gecedir (ay ışığı): örtüler kendi renginde seçilir, ısı yalnız fener yanınca ölçülür.
    if (gate && t.kind === 'camp' && S.step === 'gate') { gate.parts.set(window.GAME_RULES.lampOf(t), t.items.map((_, i) => window.GAME_RULES.coverOf(t, i))); gate.parts.heat(null); moonlight(); }
    if (gate && window.GAME_RULES.LABS.includes(t.kind) && S.step === 'gate') { gate.parts.lab(t, false); gate.parts.heat(null); moonlight(); }
    if (gate && t.kind === 'sign' && S.step === 'gate') gate.parts.boards.forEach((o) => { o.day.visible = true; o.lit.visible = false; });
    if (!gate || t.kind !== 'path') return;
    const r = S.result;
    gate.parts.stones.forEach((row, i) => row.forEach((o, k) => { o.userData.y ??= o.position.y; o.userData.up = t.picks[i] === k ? -.04 : !t.sneak && S.step === 'missed' && r && r.row === i && r.col === k ? -.8 : 0; }));
  }
  const stoneAt = (r) => gate.st + 1.7 + r * 2.7;
  const onStone = () => gate?.task.kind === 'path' && !run.jumpTime && Math.abs(run.height) < .05 && gate.task.rows.some((_, r) => Math.abs(run.s - stoneAt(r)) < .5) && LANES.some((x) => Math.abs(run.x - x) < .5);
  // Pırıl taşın yakın kenarında durur; ilerideki sırayı daha az örter.
  // Pelerinliyken taşın ortasında durur: çevresinde taş görünür, karşıtlık okunur.
  const perch = (r) => stoneAt(r) - (gate.task.sneak ? 0 : .55);
  // Pırıl'ın durduğu yer: son tutan taş, geçtiyse karşı kıyı, henüz basmadıysa geçit başı.
  function spotFor(S) {
    const t = S.tasks[S.ti]; if (t.kind !== 'path') return [edge(gate), side(gate)];
    if (S.step === 'crossed' && t.sneak) return [perch(t.rows.length - 1), LANES[t.picks[t.rows.length - 1]]];
    if (['crossed', 'report', 'round'].includes(S.step)) return [gate.st + gate.len + 1.5, 0];
    // Pelerinli geçitte yanlışta Pırıl seçilen taşın üstünde kalır: görünüyor mu, görünmüyor mu, ortada durur.
    if (t.sneak && S.step === 'missed' && S.result) return [perch(S.result.row), LANES[S.result.col]];
    const n = t.picks.filter((v) => v !== null).length; return n ? [perch(n - 1), LANES[t.picks[n - 1]]] : [edge(gate), side(gate)];
  }
  const edge = (g) => g.stand.s, side = (g) => g.stand.x;
  function place(s, x = 0) { Object.assign(run, { s, x, target: x, height: 0, jumpTime: 0, seconds: 0, idle: 1 }); leg = tween = null; }
  const animate = (time, step) => new Promise((done) => { tween = { t: 0, time: reduced ? Math.min(time, .25) : time, step, done }; });
  const wait = (s) => animate(s, () => {});

  // Koşu karanlık geçittir: yalnız Pırıl'ın feneri yanar. Her sırada üç şeritte birer çiçek durur; adı etiketinde yazar.
  // Fener ışığının konisi dışındaki çiçek karanlıktır. Koniye giren, taşlarla aynı kurala (R.seen) göre parlar ya da kara kalır.
  // Parlayacağı önceden bilip şeridine geçen onu toplar; engel ve ceza yok.
  const RUN_NIGHT = .74, FLOWER_LIGHT = 12, FLOWER_SIZE = 1.45, RUN_HERO = .72, BASIC_TONES = ['kirmizi', 'yesil', 'mavi'];
  const cone = new Mesh(new ConeGeometry(3.2, 1, 28, 1, true).translate(0, -.5, 0).rotateX(-Math.PI / 2), new MeshBasicMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, opacity: .14 }));
  cone.visible = false; cone.frustumCulled = false; scene.add(cone);
  let flowers = [];
  const clearFlowers = () => { flowers.forEach((o) => scene.remove(o)); flowers = []; cone.visible = false; };
  function plant(from, to, seed, lamp) {
    const others = BASIC_TONES.filter((c) => c !== lamp).concat('siyah');
    const first = from + 10, rows = clamp(Math.floor((to - 4 - first) / 9) + 1, 2, 3), gap = Math.min(11, (to - 4 - first) / (rows - 1));
    for (let row = 0; row < rows; row++) {
      const s = first + row * gap;
      // Beyaz fenerde yalnız siyah kara kalır: her sırada bir parlayan, iki siyah çiçek vardır.
      const white = lamp === 'beyaz', lane = (seed + row * 2) % 3, good = white ? [...BASIC_TONES, 'beyaz'][(seed + row) % 4] : (seed + row) % 2 ? 'beyaz' : lamp;
      for (let l = 0, k = 0; l < 3; l++) {
        const c = l === lane ? good : white ? 'siyah' : others[(seed + row + k++) % 3], o = gates.flower(c, lamp);
        surface(s, LANES[l], o.position); o.scale.setScalar(FLOWER_SIZE); Object.assign(o.userData, { s, x: LANES[l], row, key: row + '-' + l, shown: false, taken: false, mine: false }); o.visible = true; o.userData.off.visible = false; o.userData.dark.visible = true; scene.add(o); flowers.push(o);
      }
    }
  }
  // Parlama ya da karalık, Pırıl şeridini seçmeden görünmez: seçimle sıranın üçü birden açılır, yalnız seçilen toplanır.
  const WAIT = 8;
  const nextFlower = () => flowers.find((o) => o.userData.s > run.s && !o.userData.shown)?.userData;
  function choose(key) {
    const pick = nextFlower() && flowers.find((o) => o.userData.key === key)?.userData;
    if (!leg || !pick || pick.row !== nextFlower().row || flowers.some((o) => o.userData.shown && o.userData.s > run.s)) return;
    pick.mine = true; run.target = pick.x;
    const fresh = [];
    for (const o of flowers) { const u = o.userData; if (u.row !== pick.row) continue; u.shown = true; u.lit = window.GAME_RULES.seen(u.c, api.runLamp); if (u.lit) { u.dark.visible = false; u.on.visible = true; } fresh.push({ c: u.c, lit: u.lit, mine: u.mine }); }
    api.onReveal?.(fresh);
  }
  function bloom() {
    for (const o of flowers) {
      const u = o.userData;
      if (u.s - run.s < 2.4) o.visible = false; // yanından geçilen çiçek ekranı kapatmasın
      if (u.mine && !u.taken && u.s - run.s < 2.4) { u.taken = true; if (u.lit) o.visible = false; api.onFlower?.(u.c, u.lit); }
    }
  }
  async function travel(S) {
    show(S); clearFlowers(); const to = edge(gate), SIDE = side(gate); tween = null; Object.assign(run, { height: 0, jumpTime: 0, seconds: 0 }); day(); viewTo = 0;
    // Tekrar geçidi: çiçek koşusu yinelenmez; Pırıl değişen sahneye kısa bir yürüyüşle varır.
    if (gate.task.rep && !reduced) { if (run.s > to - 1 || to - run.s > 30) place(to - 12); view = viewTo = 0; await walkTo(to, SIDE); viewTo = 1; await wait(.3); return; }
    if (run.s > to + .5 || to - run.s > 130) place(Math.max(to - 40, START[S.li]));
    if (to - run.s >= 3 && to - run.s < 28) place(to - 28); // en az iki çiçek sırası
    if (reduced || to - run.s < 3) { place(to, SIDE); view = viewTo = 1; day(); return; }
    run.seconds = 0; run.idle = 0;
    U.lampColor.value.set(...COL(api.runLamp)); cone.material.color.setRGB(...COL(api.runLamp)); cone.material.opacity = api.runLamp === 'beyaz' ? .12 : .22;
    await animate(.6, (t) => { U.night.value = RUN_NIGHT * ease(t); });
    // Çiçekler karanlık çökünce belirir: gün ışığında kapkara çiçek görünmez.
    plant(run.s, to, S.ti + S.li, api.runLamp); cone.visible = true;
    await new Promise((done) => { leg = { to, x: SIDE, done }; });
    viewTo = 1; clearFlowers();
    if (gate.task.kind === 'prism') await dusk('beyaz', DUSK); else if (nightly(gate)) { const from = U.night.value; moonlight(); await animate(.6, (t) => { U.night.value = lerp(from, MOON, ease(t)); }); } else await animate(.6, (t) => { U.night.value = RUN_NIGHT * (1 - ease(t)); });
    await wait(.3);
  }
  // Prizma geçidi akşamdır: ışınlar okunur.
  const DUSK = .55, MOON = .74;
  function moonlight() { U.lampColor.value.set(.7, .76, 1); U.night.value = MOON; }
  function day() { U.night.value = 0; gate?.parts.show?.(null); gate?.parts.reset?.(); if (nightly(gate)) moonlight(); if (gate?.task.kind === 'prism') { U.lampColor.value.set(1, 1, 1); U.night.value = DUSK; lit(gate.task, false); } if (gate) { gate.parts.boards?.forEach((o) => { o.day.visible = true; o.lit.visible = false; }); if (gate.parts.owl) { gate.parts.open.visible = false; gate.parts.shut.visible = true; } } }
  const dusk = (lamp, to = 1) => { U.lampColor.value.set(...COL(lamp)); const from = U.night.value; return animate(.8, (t) => { U.night.value = lerp(from, to, ease(t)); }); };
  // Süzgeç geçidinde cam seçilince sahneye konur; ışık yakılınca prizmadan sonrası görünür.
  const lit = (t, on) => { const choose = t.mode === 'choose'; gate.parts.light(t.lamp || 'siyah', choose ? (t.choice && t.choice !== 'yok' ? [t.choice] : []) : t.filters, on, choose && t.choice === 'yok'); };
  async function hopTo(s, x, up = 1.05) {
    const s0 = run.s, x0 = run.x, t0 = run.seconds; run.idle = 0;
    await animate(.5, (t) => { run.s = lerp(s0, s, t); run.x = run.target = lerp(x0, x, ease(t)); run.height = 4 * up * t * (1 - t); run.jumpTime = t < 1 ? flight * (1 - t) : 0; run.seconds = t0 + .001 + t * .5; });
    Object.assign(run, { height: 0, jumpTime: 0, seconds: 0, idle: 1 });
  }
  async function walkTo(s, x) { const s0 = run.s, x0 = run.x, time = Math.max(.5, Math.abs(s - s0) / 6.5); run.idle = 0; await animate(time, (t) => { run.s = lerp(s0, s, t); run.x = run.target = lerp(x0, x, ease(Math.min(1, t * 2))); run.seconds = .001 + t * time * .46; }); Object.assign(run, { seconds: 0, idle: 1 }); }

  // Bir zıplama: fener yanar, Pırıl taşa atlar. Taş ışığı isteneni yapmıyorsa yumuşakça çöker ve Pırıl geri süzülür.
  async function step(S, shine) {
    show(S); viewTo = view = 1; const g = gate, t = S.tasks[S.ti], r = S.result, s = perch(r.row), x = LANES[r.col], out = g.st + g.len + 1.5;
    const from = r.row ? [perch(r.row - 1), LANES[t.picks[r.row - 1]]] : [edge(g), side(g)];
    place(...from);
    const stone = g.parts.stones[r.row][r.col]; if (!r.ok) stone.userData.up = 0;
    await dusk(r.lamp);
    // Fener taşa vurur: yansıdı mı, soğuruldu mu önce görülür, sonra zıplanır.
    if (shine) await shine();
    await hopTo(s, x);
    if (r.ok) { await wait(.35); if (r.hop) { await animate(.45, (k) => { U.night.value = 1 - k; }); } else if (!t.sneak) await hopTo(out, 0); return; }
    if (t.sneak && r.want === 'dark') { g.parts.open.visible = true; g.parts.shut.visible = false; }
    if (t.sneak) { await wait(.6); return; }
    stone.userData.up = -.8; await animate(.5, (k) => { run.height = -.55 * ease(k); }); await hopTo(...from, 1.5);
  }
  // Zıplamaları gece bir kez daha oynatır; devam düğmesi her an keser.
  async function replay(S) {
    const t = S.tasks[S.ti]; if (t.kind !== 'path' || S.step !== 'crossed') return;
    U.night.value = 1; place(edge(gate), side(gate));
    for (let r = 0; r < t.rows.length; r++) { U.lampColor.value.set(...COL(t.lamps[r])); await wait(.5); await hopTo(perch(r), LANES[t.picks[r]]); await wait(.9); }
    await hopTo(gate.st + gate.len + 1.5, 0); U.lampColor.value.set(...COL(S.result.lamp));
  }
  // Gizlen-görün sonucu: r. sıranın feneri yanar, Pırıl o taşa konar.
  async function showRow(S, r) {
    const t = S.tasks[S.ti]; if (t.kind !== 'path') return; show(S); viewTo = view = 1; U.night.value = 1; U.lampColor.value.set(...COL(t.lamps[r]));
    await hopTo(perch(r), LANES[t.picks[r]]); await wait(.3);
  }
  async function reveal(S, compare) {
    show(S); viewTo = view = 1; const g = gate, t = g.task = S.tasks[S.ti], r = S.result, P = g.parts, out = g.st + g.len + 1.5;
    if (Math.abs(run.s - edge(g)) > 1) place(edge(g), side(g));
    if (t.kind === 'clue') {
      // Ortam renksiz alacakaranlıktır; sıraların rengi kendi fenerlerinden gelir.
      await dusk('beyaz', .72); P.show(t.picks); await wait(.4); if (compare) await compare([0, 1]);
      if (r.ok) { for (let i = 0; i < P.stones.length; i++) await hopTo(g.st + 1.7 + i * 2.7, LANES[t.rows[i].stones.indexOf('beyaz')]); await hopTo(out, 0); }
    } else if (t.kind === 'sign') {
      await dusk('beyaz', .72); P.boards.forEach((o, i) => o.light(t.picks[i])); await wait(.5); if (compare) await compare([0, 1]);
      if (r.ok) await hopTo(run.s, run.x);
    } else if (t.kind === 'lamp') {
      await dusk(r.lamp); await wait(.35);
      // Yanlışta Pırıl taşın önünde durur: hiçbir taşı ve etiketi örtmez.
      if (r.ok) { for (let i = 0; i < P.stones.length; i++) if (t.stones[i] !== t.hide) await hopTo(g.st + 1.7 + i * 2.7, 0); await hopTo(out, 0); }
    } else if (t.kind === 'rays') {
      P.ice.forEach((o) => { o.visible = o.userData.c === r.got || (!r.ok && !r.got && o.userData.c === 'taslak'); }); if (!r.ok) await wait(.5);
      if (r.ok) { await hopTo(g.st + 1.8, 0); await hopTo(out, 0); }
    } else if (t.kind === 'prism') {
      U.lampColor.value.set(1, 1, 1); await dusk('beyaz', DUSK); lit(t, true); await wait(1.2);
      if (r.ok) { for (let i = 0; i < 3; i++) if (R.passes(r.lamp, r.filters).includes(R.BASIC[i])) await hopTo(g.st + 1.7 + i * 2.6, 2.1, .8); await hopTo(out, 0, .8); }
    } else if (t.kind === 'window') {
      P.see(r.lamp, r.glasses); await dusk(r.lamp, .5); await wait(.9); if (r.ok) await hopTo(run.s, run.x);
    } else if (t.kind === 'camp') {
      P.set(r.lamp, r.covers); await dusk(r.lamp, .6); const n = r.covers.map((c) => R.heat(c, r.lamp)); await animate(1.4, (k) => P.heat(n.map((v) => v * ease(k)))); if (r.ok) await hopTo(run.s, run.x);
    } else if (window.GAME_RULES.LABS.includes(t.kind)) {
      P.lab(t, true); await dusk(r.lamp, .6); const v = P.values(t); await animate(1.4, (k) => P.heat(v.map((x) => x * ease(k)))); if (r.ok) await hopTo(run.s, run.x);
    } else if (t.kind === 'ice') {
      await dusk(t.lamp, t.lamp === 'beyaz' ? .72 : 1); const amounts = t.options.map((o) => R.amount(o, t.lamp)), max = Math.max(...amounts);
      await animate(1.9, (k) => P.ice.forEach((o, i) => { const melt = .05 + .87 * amounts[i] / max * ease(k); o.scale.set(1 + .06 * melt, 1 - melt, 1 + .06 * melt); o.userData.pool.scale.set(.01 + 1.1 * melt, 1, .01 + 1.1 * melt); }));
      if (r.ok) await hopTo(run.s, run.x); // sevinç zıplaması; örtülerin önünden geçmez
    }
  }
  async function back(S) { const n = U.night.value; show(S); const g = gate; await animate(.45, (t) => { U.night.value = n * (1 - t); }); day(); picks(S); g.parts.ice.forEach((o) => { if (g.task.kind === 'rays') o.visible = o.userData.c === 'taslak'; else { o.scale.set(1, 1, 1); o.userData.pool.scale.set(.01, 1, .01); } }); place(...spotFor(S)); }
  // Kayıttan dönüş, seviye değişimi, az hareket: hedefe doğrudan yerleş.
  function settle(S) { clearFlowers(); show(S); if (S.done) { view = viewTo = 1; return; } day(); place(...spotFor(S)); view = viewTo = 1; if (S.step === 'missed' || S.step === 'crossed') { const r = S.result; if (gate.task.kind === 'prism') lit(S.tasks[S.ti], true); else if (gate.task.kind === 'clue') { U.lampColor.value.set(1, 1, 1); U.night.value = .72; gate.parts.show(S.tasks[S.ti].picks); } else if (gate.task.kind === 'window') { U.lampColor.value.set(...COL(r.lamp)); U.night.value = .5; gate.parts.see(r.lamp, r.glasses); } else if (gate.task.kind === 'camp') { U.lampColor.value.set(...COL(r.lamp)); U.night.value = .6; gate.parts.set(r.lamp, r.covers); gate.parts.heat(r.covers.map((c) => window.GAME_RULES.heat(c, r.lamp))); } else if (lab(gate)) { U.lampColor.value.set(...COL(r.lamp)); U.night.value = .6; gate.parts.lab(S.tasks[S.ti], true); gate.parts.heat(gate.parts.values(S.tasks[S.ti])); } else if (gate.task.kind === 'sign') { U.lampColor.value.set(1, 1, 1); U.night.value = .72; gate.parts.boards.forEach((o, i) => o.light(S.tasks[S.ti].picks[i])); } else if (r?.lamp && gate.task.kind !== 'rays') { U.lampColor.value.set(...COL(r.lamp)); U.night.value = 1; if (gate.parts.owl && !r.ok && r.want === 'dark') { gate.parts.open.visible = true; gate.parts.shut.visible = false; } } } }

  // ---- görüş
  const boxes = new WeakMap(), heroArea = new Box3(), point = V();
  // Geçitteki hedefler: ad, nesne.
  function targets(g) {
    if (!g) return [];
    const P = g.parts, t = g.task, list = [];
    P.stones.forEach((row, r) => row.forEach((o, i) => { if (o.visible) list.push([`stone-${r}-${i}`, o]); }));
    P.planks.forEach((o, i) => list.push([`plank-${i}`, o.on.visible ? o.on : o.off]));
    P.ice.forEach((o, i) => { if (o.visible) list.push([t.kind === 'rays' ? 'stone' : `cloth-${i}`, o]); });
    (P.boards || []).forEach((o, i) => list.push([`sign-${i}`, o.day.parent]));
    if (P.owl) list.push(['owl', P.owl]);
    return list;
  }
  function boxOf(o) { let box = boxes.get(o); if (!box) { o.updateWorldMatrix(true, true); box = new Box3().setFromObject(o); boxes.set(o, box); } return box; }
  function open() {
    let n = 0; hole.holeCount.value = 0; if (view < .6 || leg || !(gate || party)) return;
    hole.holeAspect.value = camera.aspect; hole.holeVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const add = (box, pad) => {
      if (n >= HOLES) return; let x0 = 9, y0 = 9, x1 = -9, y1 = -9, near = 1e9;
      for (let i = 0; i < 8; i++) {
        point.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(camera.matrixWorldInverse); near = Math.min(near, -point.z);
        point.applyMatrix4(camera.projectionMatrix); x0 = Math.min(x0, point.x); x1 = Math.max(x1, point.x); y0 = Math.min(y0, point.y); y1 = Math.max(y1, point.y);
      }
      hole.holeRect.value[n].set(x0 - pad, y0 - pad, x1 + pad, y1 + pad); hole.holeAt.value[n].set(near - .3, box.min.y + .12); n++;
    };
    surface(run.s, run.x, point); heroArea.min.set(point.x - 1.3, point.y + .15, point.z - 1.3); heroArea.max.set(point.x + 1.3, point.y + 3.3, point.z + 1.3);
    add(heroArea, .03);
    if (party) add(boxOf(party), 0); else for (const [, o] of targets(gate)) add(boxOf(o), .03);
    hole.holeCount.value = n;
  }
  // Denetim: her hedefin örnek noktasında hedefi gizleyince piksel değişmiyorsa orası örtülüdür.
  function probe() {
    if (!gate) return [];
    const w = canvas.width, h = canvas.height, gl = renderer.getContext(), px = new Uint8Array(4);
    const night = U.night.value; U.night.value = 0; // örtülme ışıktan bağımsız ölçülür
    const draw = (points) => { renderer.info.reset(); lens.render(scene, 0, 0); return points.map((p) => { const v = a.copy(p).project(camera); if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1) return null; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(Math.min(w - 1, Math.round((v.x * .5 + .5) * w)), Math.min(h - 1, Math.round((v.y * .5 + .5) * h)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [px[0], px[1], px[2]]; }); };
    const same = (p, q) => p && q && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 7;
    const hidden = (objects, points) => { const on = draw(points), was = objects.map((o) => o.visible); objects.forEach((o) => { o.visible = false; }); const off = draw(points); objects.forEach((o, i) => { o.visible = was[i]; }); return points.map((_, i) => on[i] === null || same(on[i], off[i])); };
    const local = (o, list) => { o.updateWorldMatrix(true, false); return list.map(([x, y, z]) => V(x, y, z).applyMatrix4(o.matrixWorld)); };
    const quad = (x, y, z) => [[0, y, 0], [-x, y, -z], [x, y, -z], [-x, y, z], [x, y, z]];
    const shape = (id, o) => (id.startsWith('cloth') ? quad(.5, 1.5, .45) : id.startsWith('plank') ? quad(1, .13, .3) : id.startsWith('sign') ? [[0, 3.35, .1], [-2.8, 4.15, .1], [2.8, 4.15, .1], [-2.8, 2.55, .1], [2.8, 2.55, .1]] : id === 'owl' ? [[0, .6, .2], [0, 1.2, .2]] : id === 'stone' ? quad(.9, .2, .75) : quad(.45, .19, .55));
    const out = targets(gate).map(([id, o]) => {
      const points = local(o, shape(id, o)), lost = hidden([o], points), count = lost.filter(Boolean).length;
      let byHero = 0; if (count) { const bodies = [...heroParts, cloak], was = bodies.map((x) => x.visible); bodies.forEach((x) => { x.visible = false; }); const still = hidden([o], points); bodies.forEach((x, i) => { x.visible = was[i]; }); byHero = lost.filter((v, i) => v && !still[i]).length; }
      return { id, hit: count, byHero, of: points.length };
    });
    surface(run.s, run.x, point); const low = cloak.visible && duck > .5, size = low ? 1 : heroRoot.scale.x, body = (low ? [[0, .32, 0], [0, .24, .5], [-.3, .22, 0], [.3, .22, 0], [0, .24, -.3]] : [[0, 1, 0], [0, 1.6, 0], [0, 2.1, 0], [-.3, 1.2, 0], [.3, 1.2, 0]]).map(([x, y, z]) => (low ? V(x, y, z).applyMatrix4(cloak.matrixWorld) : V(point.x + x * size, point.y + y * size + run.height, point.z + z * size)));
    out.push({ id: 'piril', hit: hidden(cloak.visible ? [cloak] : heroParts, body).filter(Boolean).length, byHero: 0, of: body.length });
    U.night.value = night; draw([]);
    return out;
  }

  // Denetim: karanlıkta pelerinin ve altındaki taşın en parlak bileşeni (0-255) piksellerden ölçülür.
  function contrast(r, i) {
    const stone = gate?.parts.stones[r]?.[i]; if (!stone || !cloak.visible) return null;
    const w = canvas.width, h = canvas.height, gl = renderer.getContext(), night = U.night.value, mat = stone.material;
    const shot = () => { const px = new Uint8Array(w * h * 4); renderer.info.reset(); lens.render(scene, 0, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    const magenta = (px, k) => px[k] > 140 && px[k + 2] > 140 && px[k + 1] < 90;
    U.night.value = 1;
    gates.marked.uniforms.mark.value = 1; const onCloak = shot(); gates.marked.uniforms.mark.value = 0;
    stone.material = gates.marked; cloak.visible = false; gates.marked.uniforms.mark.value = 1; const onStone = shot(); gates.marked.uniforms.mark.value = 0; cloak.visible = true; stone.material = mat;
    const real = shot(), sum = [0, 0], n = [0, 0]; let outside = 0;
    for (let k = 0; k < real.length; k += 4) if (magenta(onCloak, k) && !magenta(onStone, k)) outside++;
    for (let k = 0; k < real.length; k += 4) {
      const v = Math.max(real[k], real[k + 1], real[k + 2]);
      if (magenta(onCloak, k)) { sum[0] += v; n[0]++; } else if (magenta(onStone, k)) { sum[1] += v; n[1]++; }
    }
    U.night.value = night; shot();
    return { cloak: sum[0] / n[0], stone: sum[1] / n[1], pixels: n, outside };
  }

  // ---- kare
  function frame(now) {
    if (!alive) return; requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - prev) / 1000 || .016); if (document.hidden || api.paused) { prev = now; return; }
    if (lite && !leg && !tween && (odd = !odd)) return; prev = now; clock += reduced ? dt * .35 : dt;
    if (leg) {
      // Çiçek sırası beklerken koşu yavaşlar: renge bakıp şerit seçmeye zaman kalır.
      const rem = leg.to - run.s, top = Math.min(speedAt(run.seconds + .05), flowers.some((o) => o.userData.s > run.s) ? 4.5 : Infinity), v = Math.min(top, Math.sqrt(2 * 17 * Math.max(0, rem)) + .8), ahead = nextFlower(), step = Math.min(rem, v * dt, ahead ? Math.max(0, ahead.s - WAIT - run.s) : Infinity);
      run.s += step; run.idle = ahead && !step ? 1 : 0; run.seconds = ahead && !step ? 0 : run.seconds + dt * Math.min(1, v / top); run.x += (run.target - run.x) * -Math.expm1(-9 * dt);
      if (rem < 4) run.target += (leg.x - run.target) * -Math.expm1(-5 * dt);
      if (run.jumpTime) { run.jumpTime = Math.max(0, run.jumpTime - dt); const k = run.jumpTime / flight; run.height = 4 * 1.5 * k * (1 - k); if (!run.jumpTime) run.height = 0; }
      bloom();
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
    heroParts.forEach((o) => { o.visible = true; });
    const nozzle = pose(actor, facing, Math.atan2(b.y - a.y, 4), lean, run, clock, run.height, 0, run.items);
    if (cone.visible) { surface(s + FLOWER_LIGHT, run.x, b); b.y += .9; cone.position.copy(nozzle); cone.scale.set(1, 1, cone.position.distanceTo(b)); cone.lookAt(b); }
    // Yol geçidinde Pırıl küçülür: ilerideki taşları örtmesin.
    heroRoot.scale.setScalar(gate && !party ? 1 + ((gate.task.kind === 'path' ? .85 : gate.task.kind === 'prism' ? PLANK_HERO : framed(gate) ? FRAME_HERO : TABLE_HERO) - 1) * ease(clamp(view, 0, 1)) : 1);
    if (flowers.length) heroRoot.scale.setScalar(RUN_HERO); // çiçekler Pırıl'ın arkasında kalmasın
    // Baykuş'lu yol geçidinde pelerin yukarıdan iner ve Pırıl'ı bütünüyle örter.
    const wear = !!(gate && !party && !leg && gate.task.sneak && view > .5);
    cloak.visible = wear;
    if (wear) {
      if (donned < 0) donned = clock;
      const k = reduced ? 1 : ease(clamp((clock - donned) / .8, 0, 1));
      cloak.position.set(actor.x, actor.y + run.height + (1 - k) * 2.6, actor.z); cloak.rotation.y = Math.atan2(gatePos.x - cloak.position.x, gatePos.z - cloak.position.z);
      if (k > .85) heroParts.forEach((o) => { o.visible = false; });
    } else donned = -1;
    // Taşın üstünde durunca büzülür, zıplayıp ayrılırken doğrulur.
    const low = wear && onStone() ? 1 : 0; duck += (low - duck) * (reduced ? 1 : -Math.expm1(-14 * dt)); if (Math.abs(low - duck) < .01) duck = low;
    const { stand: tall, duck: flat } = cloak.userData; tall.visible = duck < .5; flat.visible = !tall.visible; tall.scale.y = 1 - duck; flat.scale.y = .2 + .8 * duck;
    U.lampPos.value.copy(nozzle); if (gate && view > .5) U.lampPos.value.lerp(focus, .4);
    // koşu kamerası (kaynak oyunun geometrisi), geçitte ikinci kameraya yumuşak geçer
    centre(s, a); centre(s + 14, b); centre(s - 6, c); const turn = Math.atan2(b.x - c.x, c.z - b.z), grade = Math.atan2(b.y - c.y, 20); centre(s + 29, d);
    const yaw = lerp(Math.atan2(d.x - a.x, a.z - d.z), turn, .5), pitch = .2 - .39 * grade, backing = 6.3 - .7 * moving, side = Math.min(1.7, camera.aspect * .95) * (1 - .18 * moving);
    camPos.set(a.x + run.x * .66 + Math.cos(yaw) * side - Math.sin(yaw) * backing, actor.y + backing * Math.tan(pitch + .27) + run.height * .27, a.z + Math.cos(yaw) * backing + Math.sin(yaw) * side);
    camera.rotation.set(-pitch, -yaw, 0, 'YXZ'); view += (viewTo - view) * -Math.expm1(-(viewTo ? 5 : 3.2) * dt); if (Math.abs(viewTo - view) < .002) view = viewTo;
    const k = ease(clamp(view, 0, 1)); far += (farTo - far) * -Math.expm1(-(reduced ? 60 : 4) * dt); if (Math.abs(farTo - far) < .003) far = farTo;
    if (framed(gate)) { const q = reduced ? 1 : -Math.expm1(-10 * dt); widePos.copy(eye.lerp(gatePos, q)); wideQ.copy(eyeQ.slerp(gateQ, q)); } else { widePos.copy(gatePos); wideQ.copy(gateQ); } const to = gate && far ? (curStep === 'crossed' && gate.near) || gate.wide : null; if (to) { widePos.lerp(to.pos, far); wideQ.slerp(to.rot, far); }
    q1.copy(camera.quaternion).slerp(wideQ, k); camera.position.copy(camPos).lerp(widePos, k); camera.quaternion.copy(q1); camera.fov = 51 + 6 * moving * (1 - k); lift += (liftTo * (leg ? 0 : 1) - lift) * -Math.expm1(-14 * dt); if (Math.abs(lift - liftTo) < .001) lift = liftTo; shift += (shiftTo * (leg ? 0 : 1) - shift) * -Math.expm1(-(reduced ? 60 : 8) * dt); if (Math.abs(shift - shiftTo) < .001) shift = shiftTo; raiseView(); camera.updateMatrixWorld();
    U.clock.value = clock; U.canopy.value = woods(s) * (1 - U.night.value); U.shelter.value = shade(s); U.meter.value = s; U.air.value = run.height; U.pace.value = run.pace;
    updateFlow(U, run, run, run.seconds, moving);
    jewels.count = 0;
    if (party) for (let i = 0; i < 40; i++) { const h = ((i * .173 + (reduced ? 0 : clock * .11)) % 1); surface(party.userData.st - 2 + (i % 7) * .9, ((i * 7) % 13 - 6) * .7, a); m.makeRotationY(clock * 2 + i).setPosition(a.x, a.y + .4 + h * 6.5, a.z); jewels.setMatrixAt(jewels.count++, m); }
    jewels.instanceMatrix.needsUpdate = true;
    // Geçitte renkli güneş huzmeleri söner: siyah taş kahverengiye, mavi taş mora kaymaz.
    if (gate && view > 0) { const l = U.skylight.value, v = 1 - view; l.set(l.x * v, l.y * v, l.z * v, lerp(l.w, 1 / .68, view)); }
    gate?.parts.tick?.(clock, reduced); open(); renderer.info.reset(); shadows(scene); lens.render(scene, reduced ? 0 : moving * .55 * (1 - k), 0);
    onFrame({ run, step: pose.step, slide: slideAt(s) * moving, moving: !!leg });
  }
  const project = (p) => { a.copy(p).project(camera); return { x: (a.x * .5 + .5) * canvas.clientWidth, y: (.5 - a.y * .5) * canvas.clientHeight }; };
  // Düğmelerin oturacağı ekran dikdörtgenleri (geçit kamerasına göre).
  const rects = () => { if (framed(gate)) reframe(gate, curStep); return gate ? rectsAt(gate, liftTo, shiftTo, result(curStep, gate)) : {}; };
  // Kamerayı geçit duruşuna alıp ekran dikdörtgenlerini ölçer. Kamera q0pos/q0rot'a geri konur.
  function rectsAt(g, atLift, atShift = 0, pose = null) {
    const out = {}; q0pos.copy(camera.position); q0rot.copy(camera.quaternion); camera.position.copy(pose ? pose.pos : gatePos); camera.quaternion.copy(pose ? pose.rot : gateQ); camera.fov = 51; const l0 = lift, s0 = shift; lift = atLift; shift = atShift; raiseView(); camera.updateMatrixWorld();
    const right = V(1, 0, 0).applyQuaternion(pose ? pose.rot : gateQ);
    for (const [id, o] of Object.entries(g.spots)) { if (o.pts) { const box = [1e9, 1e9, -1e9, -1e9]; for (const p of o.pts) { const q = project(p); box[0] = Math.min(box[0], q.x); box[1] = Math.min(box[1], q.y); box[2] = Math.max(box[2], q.x); box[3] = Math.max(box[3], q.y); } out[id] = { x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, w: box[2] - box[0], h: box[3] - box[1] }; continue; } if (o.yaw !== undefined) { const c = Math.cos(o.yaw), sn = Math.sin(o.yaw), box = [1e9, 1e9, -1e9, -1e9]; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const lx = u * o.w / 2, lz = v * o.d / 2, q = project(b.copy(o.p).add(d.set(lx * c + lz * sn, 0, lz * c - lx * sn))); box[0] = Math.min(box[0], q.x); box[1] = Math.min(box[1], q.y); box[2] = Math.max(box[2], q.x); box[3] = Math.max(box[3], q.y); } out[id] = { x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, w: box[2] - box[0], h: box[3] - box[1] }; continue; } if (o.tall) { const top = project(b.copy(o.p).add(d.set(0, o.tall / 2, 0))), low = project(b.copy(o.p).add(d.set(0, -o.tall / 2, 0))), side = project(b.copy(o.p).addScaledVector(right, o.w / 2)); out[id] = { x: top.x, y: (top.y + low.y) / 2, w: 2 * (side.x - top.x), h: low.y - top.y, c: o.c }; continue; } const l = project(b.copy(o.p).addScaledVector(right, -o.w / 2)), r = project(b.copy(o.p).addScaledVector(right, o.w / 2)), n = project(b.copy(o.p).add(d.set(0, 0, o.d / 2))), f = project(b.copy(o.p).add(d.set(0, 0, -o.d / 2))), w = Math.max(56, r.x - l.x), h = Math.max(id.startsWith('plank') ? 20 : 50, n.y - f.y); out[id] = { x: (l.x + r.x) / 2, y: (n.y + f.y) / 2, w, h, c: o.c, label: o.label }; }
    // Ölçüm kamerası açık kalır (heroBox aynı izdüşümü kullanır); kare döngüsü kamerayı her karede yeniden kurar.
    lift = l0; shift = s0; return out;
  }
  const api = {
    lite, runLamp: 'yesil', paused: false, travel, step, reveal, showRow, replay, flowerSpots: () => flowers.filter((o) => !o.userData.taken && o.userData.s > run.s).map((o) => { const u = o.userData, p = project(b.copy(o.position).add(d.set(0, 2.2 * FLOWER_SIZE + .2, 0))); return { key: u.key, row: u.row, c: u.c, x: u.x, ahead: u.s - run.s, mine: u.mine, shown: u.shown, lit: u.lit, sx: p.x, sy: p.y }; }),
    choose, back, settle, show, picks, rects, resize, place,
    steer: (dx) => { if (flowers.some((o) => o.userData.s > run.s)) return; run.target = clamp(run.target + dx, -2.3, 2.3); }, hop: () => { if (!leg || run.jumpTime) return false; run.jumpTime = flight; return true; },
    hero: () => heroBox(run.s, run.x, framed(gate) ? FRAME_HERO : 1), probe, contrast,
    // Denetim için: Pırıl'ı istenen taşa koyar ve o sıranın fenerini seçer.
    perchOn: (r, i, lamp) => { place(stoneAt(r), LANES[i]); U.lampColor.value.set(...COL(lamp)); },
    stats: () => ({ geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, w: canvas.width, h: canvas.height, scale: resolution.scale, s: run.s }),
    dispose() { alive = false; renderer.dispose(); renderer.forceContextLoss(); },
  };

  resize(); for (const { group } of pieces) group.visible = true; bake(scene); shadows(scene); await lens.prepare(scene); requestAnimationFrame(frame);
  return api;
}
