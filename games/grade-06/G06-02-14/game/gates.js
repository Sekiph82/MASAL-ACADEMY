// Karanlık Geçit sahne parçaları: taşlar, prizma köprüsü, buz, baykuş, tabela. Hepsi yerel kodla üretilir.
// Renkler saf bileşenlerdir; karanlıkta görünüş paint.js içindeki "yansıtılan × gelen" çarpımından çıkar.
import { Group, Vector3 } from 'three';
import { Forms, V, tau } from './assets/pip/forms.js';
import { centre, surface } from './assets/pip/route.js';

export const LANES = [-2.06, 0, 2.06];
const HEX = { kirmizi: 0xf20000, yesil: 0x00f200, mavi: 0x0000f2, beyaz: 0xf2f2f2, siyah: 0x050505, sari: 0xf2f200, camgobegi: 0x00f2f2, eflatun: 0xf200f2 };
// Tabelada ok ile zemin aynı ışığı aynı miktarda yansıtmalı: her saf bileşen 0xf2.
const SPECTRUM = [0xff1010, 0xff8000, 0xffe600, 0x10d010, 0x2040ff, 0x9020e0];
const BEAM = [0xff1810, 0x10e020, 0x2858ff];
// Süzgeçten sonraki ışığın rengi: geçen ışıkların karışımı.
const mix = (cs) => (cs.length === 3 ? 0xffffff : cs.reduce((n, c) => n | { kirmizi: 0xff2010, yesil: 0x10ff20, mavi: 0x2040ff }[c], 0));
const rowGap = (t) => t.rows.length * 2.7 + .7;
export const GAP = { path: rowGap, clue: rowGap, lamp: (t) => t.stones.length * 2.7 + .7, rays: () => 3.6, prism: () => 8.6, ice: () => 0, sign: () => 0, window: () => 0, camp: () => 0, test: () => 0, claim: () => 0, race: () => 0 };

const matte = `
  float g=wash(objectP.xz*7.+objectP.y*3.);
  float lam=.5+.34*max(0.,dot(n,sun))+.16*n.y;
  col=ink*lam*(.84+.3*g);
  // Gün ışığında kenar parlar; karanlıkta yalnız yansıyan ışık kalır.
  col+=(1.-night)*(vec3(.2,.22,.28)*pow(1.-clamp(dot(n,V),0.,1.),3.)+vec3(.045));
`;
const wood = `
  float g=brush(vec2(st.x*3.,st.y*6.));
  col=ink*(.55+.3*max(0.,dot(n,sun))+.2*n.y)*(.92+.4*g);
`;
const flat = `
  float g=wash(objectP.xy*5.);
  col=ink*(.8+.22*g);
`;

// Siyah her sahnede kapkara: ışık almaz, yansıtmaz. Kara pelerin ile siyah taş aynı gölgelendiriciyle çizilir.
const inky = `col=vec3(.014)+(1.-night)*vec3(.07)*pow(1.-clamp(dot(n,V),0.,1.),2.);`;
// Pelerinin gündüz görünüşü; gece=1 iken bütün terimler söner, renk siyah taşınkiyle aynı olur.
const woven = `float lit=max(0.,dot(n,sun)); col=vec3(.014)+(1.-night)*(ink*(.55+.55*lit)+vec3(.03)*lit+vec3(.07)*pow(1.-clamp(dot(n,V),0.,1.),2.));`;

export function makeGates(paint) {
  const marked = paint('uniform float mark;', { fog: false, raw: true });
  marked.fragmentShader = marked.fragmentShader.replace('uniform float mark;', `${woven} col=mix(col,vec3(1.,0.,1.),mark);`).replace('void main() {', 'uniform float mark; void main() {');
  marked.uniforms = { ...marked.uniforms, mark: { value: 0 } };
  const M = {
    ...Object.fromEntries(['kirmizi', 'yesil', 'mavi'].map((c) => ['tint-' + c, paint(`col=ink; opacity=.3;`, { fog: false, raw: true, translucent: true })])),
    ...Object.fromEntries(['kirmizi', 'yesil', 'mavi'].map((c) => ['pane-' + c, paint(`col=ink; opacity=.1;`, { fog: false, raw: true, translucent: true })])),
    black: paint(inky, { fog: false, raw: true }),
    shine: paint(`col=ink; opacity=.45;`, { fog: false, raw: true, translucent: true }),
    // dim: karanlık geçitte yansıyan ışığın çarpanı (kaynakta 1.12). Sıfır yansıma sıfır kalır.
    matte: paint(matte, { fog: false, dim: '1.7' }), wood: paint(wood, { fog: false, dim: '1.7' }), flat: paint(flat, { fog: false, dim: '1.7' }),
    glass: paint(`float e=1.-abs(dot(n,V)); col=mix(vec3(.62,.72,.84),vec3(.95,.98,1.),e)*(.6+.25*n.y); opacity=.34+.4*e;`, { fog: false, translucent: true, dim: '.14' }),
    // Köprü kalasları gündüz koyu mavi cam olarak belirgindir; karanlıkta saydamlaşır.
    pane: paint(`float e=1.-abs(dot(n,V)); col=mix(mix(vec3(.16,.34,.62),vec3(.62,.72,.84),night),vec3(.95,.98,1.),e)*(.75+.25*n.y); opacity=mix(.86,.34+.4*e,night);`, { fog: false, translucent: true, dim: '.14' }),
    glow: paint(`float c=1.-abs(2.*st.x-1.); col=ink*(.78+.3*c)+.12*c; `, { fog: false, raw: true }),
    beam: paint(`float c=1.-abs(2.*st.x-1.); col=ink; opacity=.42*c*c;`, { fog: false, raw: true, translucent: true }),
    ice: paint(`float g=wash(objectP.xy*2.+objectP.z); vec3 r=reflect(-V,n); col=mix(vec3(.42,.72,.92),vec3(.93,.99,1.),.35*g+.4*smoothstep(.1,.9,r.y)+.25*n.y); col+=.25*pow(1.-clamp(dot(n,V),0.,1.),2.);`, { fog: false }),
  };
  const bake = new Map();
  const mesh = (key, mat, build) => { if (!bake.has(key)) { const f = new Forms(); build(f); bake.set(key, f.mesh(M[mat]).geometry); } const f = new Forms(); f.point(0, 0, 0, 0, 0); const m = f.mesh(M[mat]); m.geometry.dispose(); m.geometry = bake.get(key); m.userData.noShadow = true; m.frustumCulled = false; return m; };
  // Yassı, köşeleri yuvarlak basamak taşı.
  const slab = (f, w, h, d, tint, pow = 4) => f.grid(36, 12, (u, v) => {
    const a = u * tau, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** pow + Math.abs(s) ** pow) ** (-1 / pow);
    const b = (v - .5) * Math.PI, r = Math.max(0, Math.cos(b)) ** .32, y = Math.sin(b);
    f.point(w * k * s * r, h * Math.sign(y) * Math.abs(y) ** .8, d * k * c * r, u, v, tint);
  }, true);
  const box = (f, x, y, z, w, h, d, tint) => {
    const face = (o, a, b) => f.grid(1, 1, (u, v) => { const p = [0, 1, 2].map((i) => o[i] + (2 * u - 1) * a[i] + (2 * v - 1) * b[i]); f.point(x + p[0] * w, y + p[1] * h, z + p[2] * d, u, v, tint); });
    face([0, 0, 1], [1, 0, 0], [0, 1, 0]); face([0, 0, -1], [-1, 0, 0], [0, 1, 0]); face([1, 0, 0], [0, 0, -1], [0, 1, 0]);
    face([-1, 0, 0], [0, 0, 1], [0, 1, 0]); face([0, 1, 0], [1, 0, 0], [0, 0, -1]); face([0, -1, 0], [1, 0, 0], [0, 0, 1]);
  };
  const skin = (c) => (c === 'siyah' ? 'black' : 'matte');
  const stone = (c) => mesh('stone-' + c, skin(c), (f) => slab(f, .86, .2, 1.02, HEX[c]));
  const p = V();
  const put = (o, s, x, up = 0) => { surface(s, x, p); o.position.set(p.x, p.y + up, p.z); return o; };

  // Prizma düzeneği, soldan sağa: fener, süzgeç camı, prizma, üç kalas. Ekranda düz bir ışık yolu gibi okunur.
  function prism(task, st, g, spot, spots, parts) {
    const R = window.GAME_RULES, mid = st + 4.3, UP = 1.15, X = { lamp: -4.9, prism: -1.9, plank: 2.1 }, HALF = 1.45;
    const at = (s, x, up) => put(new Group(), s, x, up).position.clone();
    const from = centre(st - 6, new Vector3()), to = centre(st + 14, new Vector3()), yaw = Math.atan2(from.x - to.x, from.z - to.z);
    // İki şeritten ışın: biri dik, biri yatık; her açıdan kalın görünür.
    const beam = (a, b, tone, w) => mesh(`ray-${st}-${tone}-${w}-${a.toArray().map((v) => v.toFixed(2))}-${b.toArray().map((v) => v.toFixed(2))}`, 'glow', (f) => {
      const flat = new Vector3(b.z - a.z, 0, a.x - b.x).normalize();
      for (const n of [new Vector3(0, 1, 0), flat]) f.grid(8, 1, (u, v) => f.point(a.x + (b.x - a.x) * u + n.x * (v - .5) * w, a.y + (b.y - a.y) * u + n.y * (v - .5) * w, a.z + (b.z - a.z) * u + n.z * (v - .5) * w, v, u, tone));
    });
    for (let i = 0; i < 3; i++) {
      const s = st + 1.7 + i * 2.6, off = put(mesh('plank', 'pane', (f) => slab(f, HALF, .12, .7, 0xffffff, 8)), s, X.plank, -.08), on = put(mesh('plank-on-' + i, 'glow', (f) => slab(f, HALF, .13, .71, BEAM[i], 8)), s, X.plank, -.08);
      // Beyaz kenar çıtaları gündüz kalasın yerini gösterir; yanan kalasla karışmasın diye ışıkta gizlenir.
      const rim = put(mesh('rim', 'matte', (f) => { for (const e of [-1, 1]) box(f, 0, 0, e * .71, HALF, .09, .05, 0xf2f2f2); for (const e of [-1, 1]) box(f, e * (HALF - .03), 0, 0, .07, .09, .71, 0xf2f2f2); }), s, X.plank, -.06);
      for (const o of [off, on, rim]) o.rotation.y = yaw;
      on.visible = false; g.add(off, on, rim); parts.planks.push({ off, on, rim }); spot('plank-' + i, off, HALF * 2, 1.4, .12); spots['plank-' + i].yaw = yaw;
    }
    const tri = [[0, 1.15], [-1.05, -.65], [1.05, -.65]];
    const body = mesh('prism', 'glass', (f) => { for (const z of [-.35, .35]) { const i = f.positions.length / 3; for (const [x, y] of tri) f.point(x, y, z, .5, .5, 0xffffff); f.indices.push(i, i + 1, i + 2); } tri.forEach((a, k) => { const b = tri[(k + 1) % 3]; f.grid(1, 1, (u, v) => f.point(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, .7 * v - .35, u, v, 0xffffff)); }); });
    const edges = mesh('prism-edge', 'glow', (f) => { for (const z of [-.35, .35]) f.stroke([...tri, tri[0]].map(([x, y]) => [x, y, z, .06]), 0xdcefff, { sides: 8 }); for (const [x, y] of tri) f.stroke([[x, y, -.35, .06], [x, y, .35, .06]], 0xdcefff, { sides: 8 }); });
    const post = (x, h) => put(mesh('post-' + h, 'wood', (f) => f.stroke([[0, -.2, 0, .16], [0, h * .5, 0, .11], [0, h, 0, .13]], 0x9a7350, { sides: 8 })), mid, x, 0);
    for (const o of [body, edges]) { put(o, mid, X.prism, UP); o.rotation.y = yaw; g.add(o); }
    // Fenerin rengi seçilen geçitte değişir: her renk için ayrı gövde; seçilmeden fener sönüktür.
    const bulbs = ['siyah', 'kirmizi', 'yesil', 'mavi', 'beyaz'].map((c) => { const o = put(mesh('source-' + c, 'glow', (f) => { f.oval([0, 0, 0], [.46, .5, .46], c === 'siyah' ? 0x4a4560 : mix(R.passes(c, [])), 0, 20); f.oval([0, .52, 0], [.26, .09, .26], 0xf0c56a, 0, 12); f.oval([0, -.52, 0], [.2, .08, .2], 0xf0c56a, 0, 12); }), mid, X.lamp, UP); o.userData.c = c; g.add(o); return o; });
    g.add(post(X.lamp, .6), post(X.prism, .45));
    spots['src-lamp'] = { p: at(mid - 1.35, X.lamp, .5), w: 1.6, d: .7 }; spots['src-prism'] = { p: at(mid - 1.75, X.prism + .2, .5), w: 1.6, d: .7 };
    const count = task.mode === 'choose' ? 1 : task.filters.length, xs = count > 1 ? [-3.85, -3.05] : [-3.4];
    if (count) spots['src-glass0'] = { p: at(mid + 1.75, -3.45, 1.2), w: 1.6, d: .7 };
    const pane = (c, x) => { const m = put(mesh('pane-' + c, 'glow', (f) => box(f, 0, 0, 0, .07, .85, .5, HEX[c])), mid, x, UP); const frame = put(mesh('frame-' + c, 'glow', (f) => { for (const e of [-1, 1]) { f.stroke([[0, e * .85, -.5, .05], [0, e * .85, .5, .05]], 0xdcefff, { sides: 6 }); f.stroke([[0, -.85, e * .5, .05], [0, .85, e * .5, .05]], 0xdcefff, { sides: 6 }); } f.oval([0, 1.15, 0], [.22, .22, .22], mix([c]), 0, 12); }), mid, x, UP); frame.rotation.y = m.rotation.y = yaw; return [m, frame]; };
    let lights = [];
    // filters: yoldaki camlar; lit: ışık yakıldı mı; open: yakılmadan önce ışık prizmaya kadar görünsün mü.
    parts.light = (source, filters, lit, open = false) => {
      lights.forEach((o) => g.remove(o)); lights = [];
      bulbs.forEach((o) => { o.visible = o.userData.c === source; });
      const slots = [X.lamp + .45, ...filters.map((_, i) => xs[i]), X.prism - .45], upto = lit || open || !filters.length ? slots.length - 1 : 1;
      filters.forEach((c, i) => lights.push(...pane(c, xs[i])));
      for (let i = 0; i < upto; i++) { const cs = R.passes(source, filters.slice(0, i)); if (cs.length) lights.push(beam(at(mid, slots[i], UP), at(mid, slots[i + 1], UP), mix(cs), .26)); }
      const out = lit ? R.passes(source, filters) : [];
      R.BASIC.forEach((c, i) => { const on = out.includes(c), p = parts.planks[i]; p.on.visible = on; p.off.visible = !on; p.rim.visible = !on; if (on) lights.push(beam(at(mid, X.prism + .45, UP), at(st + 1.7 + i * 2.6, X.plank - HALF, .12), BEAM[i], .2)); });
      lights.forEach((o) => g.add(o));
    };
    parts.light(task.lamp || 'siyah', task.filters, false);
  }
  // Tekrar geçitlerinde sahne değişir: fener ipi, kristaller ya da dev mantarlar.
  function decor(n, st, g) {
    for (const e of [-1, 1]) for (let i = 0; i < 3; i++) {
      const tone = SPECTRUM[(i + n + (e > 0 ? 3 : 0)) % SPECTRUM.length], kind = n % 3;
      const m = mesh(`decor-${kind}-${tone}`, 'flat', (f) => {
        if (kind === 0) { f.stroke([[0, -.3, 0, .08], [0, 2.3, 0, .06]], 0x8a6242, { sides: 6 }); f.oval([0, 2.7, 0], [.38, .46, .38], tone, 0, 14); }
        else if (kind === 1) { for (const [x, h] of [[0, 2.4], [.45, 1.5], [-.4, 1.1]]) f.stroke([[x, -.2, 0, .3], [x * 1.3, h * .7, 0, .22], [x * 1.5, h, 0, .01]], tone, { sides: 5 }); }
        else { f.stroke([[0, -.2, 0, .24], [0, 1.4, 0, .18]], 0xf0dfc2, { sides: 9 }); f.oval([0, 1.6, 0], [.85, .42, .85], tone, 0, 20); }
      });
      g.add(put(m, st - .5 + i * 3.1, e * (6.3 + (i % 2) * .6), 0)); m.scale.setScalar(.8);
    }
  }
  // Renkli vitrin: göz (kamera) → cam → taşlar; fener camın arkasında, taşların önünde durur. Cam hiç yer değiştirmez.
  // Taşlar her an camdan görünen rengiyle çizilir: canlı görüntü taşlarla aynı kuraldan (through) çıkar.
  // Bir parçanın dünya köşeleri: yerleşmiş grubun konumundan yana ve yukarı (ölçek K ile).
  const corners = (o, K, x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => new Vector3(o.position.x + x * K, o.position.y + y * K, o.position.z));
  function windowFrame(task, st, g, parts) {
    const R = window.GAME_RULES, n = task.panes.length, K = n === 1 ? 1.3 : 1.35, mid = (i) => (n === 1 ? 0 : i ? 1.55 : -1.55);
    // Vitrin büyük çizilir: ölçek ve yan/yükseklik uzaklıkları birlikte K ile çarpılır.
    const big = (o, s, x, up = 0) => { put(o, s, x * K, up * K).scale.setScalar(K); return o; };
    const cells = task.panes.map((p, i) => {
      const wood = big(mesh(`window-frame-${p.glass && p.glass !== 'yok' ? 'stuck' : 'free'}`, 'wood', (f) => { const c = p.glass && p.glass !== 'yok' ? 0xf0c56a : 0x8a6242; for (const e of [-1.36, 1.36]) f.stroke([[e, -.3, 0, .13], [e, 2.84, 0, .11]], c, { sides: 9 }); for (const y of [.18, 2.84]) f.stroke([[-1.36, y, 0, .11], [1.36, y, 0, .11]], c, { sides: 9 }); }), st + 3.7, mid(i), 0);
      // Taşların arkasındaki koyu levha: kapkara taş da yerinde görünür.
      const back = big(mesh('window-back', 'glow', (f) => box(f, 0, 1.51, 0, 1.3, 1.3, .03, 0x2a2440)), st + 4.15, mid(i), 0);
      g.add(wood, back);
      return p.stones.map((c, k) => { const m = big(mesh('cell-' + c, c === 'siyah' ? 'black' : 'glow', (f) => box(f, 0, 0, 0, .215, .215, .06, HEX[c])), st + 4, mid(i) + (k % 5 - 2) * .5, 2.51 - Math.floor(k / 5) * .5); g.add(m); return m; });
    });
    let panes = [], lamp = null; const shown = task.panes.map((_, i) => R.glassOf(task, i));
    parts.tick = (now, still) => panes.forEach((o) => { const u = o.userData; if (u.from === null) return; if (u.from < 0) u.from = now; const k = still ? 1 : Math.min(1, (now - u.from) / .45); o.position.y = u.y + (1 - k) ** 2 * 1.7 * K; if (k === 1) u.from = null; });
    parts.see = (light, glasses, blind) => {
      panes.forEach((o) => g.remove(o)); panes = [];
      if (lamp) g.remove(lamp);
      lamp = light ? big(mesh('window-bulb-' + light, 'glow', (f) => { f.oval([0, 0, 0], [.34, .38, .34], mix(R.passes(light, [])), 0, 16); f.oval([0, .42, 0], [.2, .08, .2], 0xf0c56a, 0, 10); }), st + 3.85, 0, 3.35) : null; if (lamp) g.add(lamp);
      task.panes.forEach((p, i) => {
        const glass = glasses[i];
        if (glass !== 'yok') { // Renkli cam: saydam levha, parlak kenar, iki ışık çizgisi ve üstte tutamak. Yeni seçilen cam yukarıdan iner.
          const o = new Group();
          o.add(mesh('window-glass-' + glass, 'pane-' + glass, (f) => box(f, 0, 1.51, 0, 1.28, 1.28, .02, HEX[glass])),
            mesh('window-rim-' + glass, 'glow', (f) => { for (const e of [-1.23, 1.23]) box(f, e, 1.51, .05, .06, 1.28, .04, HEX[glass]); for (const y of [.29, 2.73]) box(f, 0, y, .05, 1.28, .06, .04, HEX[glass]); box(f, 0, 2.93, .05, .3, .13, .05, HEX[glass]); }),
            mesh('window-shine', 'shine', (f) => { f.stroke([[-1.05, 1.75, .07, .025], [-.45, 2.55, .07, .085]], 0xffffff, { sides: 4 }); f.stroke([[-.85, 1.35, .07, .012], [-.3, 2.08, .07, .04]], 0xffffff, { sides: 4 }); }));
          big(o, st + 3.7, mid(i), 0); o.userData = { y: o.position.y, from: shown[i] === glass ? null : -1 }; panes.push(o); g.add(o);
        }
        shown[i] = glass;
        p.stones.forEach((c, k) => { const out = blind ? c : R.through(c, light || 'beyaz', glass), from = mesh('cell-' + out, out === 'siyah' ? 'black' : 'glow', (f) => box(f, 0, 0, 0, .215, .215, .06, HEX[out])); cells[i][k].geometry = from.geometry; cells[i][k].material = from.material; });
      });
    };
    parts.at = task.panes.map((_, i) => big(new Group(), st + 4, mid(i), 1.5));
    parts.reset = () => parts.see(R.lampOf(task), task.panes.map((_, i) => R.glassOf(task, i)), R.blind(task));
    // Ekranda tam görünmesi gereken parçaların köşeleri: kamera bunlara göre kurulur, denetim de bunları yansıtır.
    parts.frames = [...task.panes.map((_, i) => ['obj-' + i, corners(big(new Group(), st + 3.7, mid(i), 0), K, -1.47, 1.47, .06, 2.96)]), ['obj-lamp', corners(big(new Group(), st + 3.85, 0, 3.35), K, -.36, .36, -.4, .52)], ...task.panes.map((_, i) => ['obj-cells-' + i, corners(big(new Group(), st + 4, mid(i), 0), K, -1.215, 1.215, .295, 2.725)])];
    parts.reset();
  }
  // Kamp eşyaları: kazan, çadır, sepet (örtü rengiyle).
  const shape = (thing, c) => mesh(`camp-${thing}-${c}`, c === 'siyah' ? 'black' : 'matte', (f) => {
      const tint = HEX[c] ?? 0x8f8c99;
      if (thing === 'cadir') f.grid(40, 8, (u, v) => { const a = u * tau, k = 1 + .07 * Math.cos(a * 8), r = 1.25 * (1 - v) * k + .02; f.point(r * Math.sin(a), 1.9 * v, r * Math.cos(a), u, v, tint); }, true);
      else if (thing === 'kazan') { f.grid(40, 12, (u, v) => { const a = u * tau, r = .35 + .75 * Math.sin(Math.PI * (.12 + .7 * v)); f.point(r * Math.sin(a), .1 + 1.15 * v, r * Math.cos(a), u, v, tint); }, true); f.oval([0, 1.34, 0], [.76, .15, .76], tint, 0, 20); f.oval([0, 1.55, 0], [.13, .12, .13], tint, 0, 10); }
      else { f.grid(36, 6, (u, v) => { const a = u * tau, r = (.7 + .3 * v) * (1 + .04 * Math.cos(a * 18)); f.point(r * Math.sin(a), .1 + .95 * v, r * Math.cos(a), u, v, tint); }, true); f.oval([0, 1.1, 0], [1.02, .26, 1.02], tint, 0, 20); }
    });
  // Gece kampı: çorba kazanı, çadır, sepet. Her birinin yanında ısı çubuğu; altın çentik istenen sıcaklıktır.
  function camp(task, st, g, parts) {
    const R = window.GAME_RULES, K = 1.25, at = (i) => (i - 1) * 3.35, level = (n) => .05 + 2.8 * R.mercury(n);
    const big = (o, s, x, up = 0) => { put(o, s, x * K, up * K).scale.setScalar(K); return o; };
    const bodies = [], stems = [], bars = task.items.map((item, i) => {
      const stem = big(new Group(), st + 2.6, at(i) + 1.5, .25), bar = mesh('thermo-bar', 'glow', (f) => box(f, 0, .5, .08, .08, .5, .03, 0xe0342a));
      stem.add(mesh('thermo-' + item.want, 'glow', (f) => { box(f, 0, 1.45, 0, .16, 1.4, .05, 0xf2f2f2); f.oval([0, 0, .06], [.28, .28, .1], 0xe0342a, 0, 14); for (let n = 0; n < 4; n++) box(f, .26, level(n), .06, .08, .025, .03, 0xd8d4ee); box(f, 0, level(item.want), .14, .42, .09, .05, 0xffd000); for (const e of [-.42, .42]) f.oval([e, level(item.want), .14], [.14, .14, .08], 0xffd000, 0, 10); }), bar);
      g.add(stem); stems.push(stem); return bar;
    });
    let lamp = null;
    parts.set = (light, covers) => {
      bodies.forEach((o) => g.remove(o)); bodies.length = 0;
      task.items.forEach((item, i) => { const o = big(shape(item.thing, covers[i] || 'taslak'), st + 2.6, at(i) - .15, 0); bodies.push(o); g.add(o); });
      if (lamp) g.remove(lamp);
      lamp = light ? big(mesh('camp-light-' + light, 'glow', (f) => f.oval([0, 0, 0], [.42, .42, .42], mix(R.passes(light, [])), 0, 20)), st + 2.6, 0, 3.45) : null; if (lamp) g.add(lamp);
    };
    // which (ters soru): sabah ölçülen sıcaklık seçim boyunca görünür.
    parts.heat = (values) => bars.forEach((bar, i) => { bar.scale.y = level(values ? values[i] : task.mode === 'which' ? task.items[i].want : 0); });
    parts.at = task.items.map((_, i) => { const o = new Group(); return big(o, st + 2.6, at(i)); });
    parts.reset = () => { parts.set(R.lampOf(task), task.items.map((_, i) => R.coverOf(task, i))); parts.heat(null); };
    parts.frames = [...task.items.map((_, i) => ['obj-' + i, [...corners(big(new Group(), st + 2.6, at(i) - .15), K, -1.3, 1.3, 0, 2), ...corners(stems[i], K, -.5, .5, -.3, 2.86)]]), ['obj-lamp', corners(big(new Group(), st + 2.6, 0, 3.45), K, -.45, .45, -.45, .45)]];
    // Termometreler ekrana dik durur (kameraya döner); köşeleri de ona göre yeniden hesaplanır.
    parts.face = (q) => stems.forEach((o, i) => { o.quaternion.copy(q); parts.frames[i][1].slice(4).forEach((p, c) => p.set([-.5, .5][c % 2], [-.3, 2.86][c >> 1], 0).multiplyScalar(K).applyQuaternion(q).add(o.position)); });
    parts.reset();
  }
  // Deney masası, iddia taşı, çorba yarışı. Her eşyanın kendi feneri ve (claim dışında) kendi termometresi vardır.
  function lab(task, st, g, parts) {
    const R = window.GAME_RULES, K = 1.25, n = task.kind === 'test' ? 2 : task.kind === 'race' ? task.pots.length : 1;
    const at = (i) => (n === 1 ? 0 : (i - (n - 1) / 2) * (n === 2 ? 5 : 3.35)), level = (v) => .05 + 2.8 * R.mercury(v);
    const big = (o, s, x, up = 0) => { put(o, s, x * K, up * K).scale.setScalar(K); return o; };
    const bulb = (c, lit) => mesh(`lab-bulb-${c}-${lit}`, lit ? 'glow' : 'matte', (f) => { f.oval([0, 0, 0], [.34, .38, .34], mix(R.passes(c, [])), 0, 16); f.oval([0, .42, 0], [.2, .08, .2], 0xf0c56a, 0, 10); });
    const stems = [], bars = task.kind === 'claim' ? [] : Array.from({ length: n }, (_, i) => {
      const stem = big(new Group(), st + 2.6, at(i) + 1.5, .25), bar = mesh('thermo-bar', 'glow', (f) => box(f, 0, .5, .08, .08, .5, .03, 0xe0342a));
      stem.add(mesh('thermo-plain', 'glow', (f) => { box(f, 0, 1.45, 0, .16, 1.4, .05, 0xf2f2f2); f.oval([0, 0, .06], [.28, .28, .1], 0xe0342a, 0, 14); for (let v = 0; v < 4; v++) box(f, .26, level(v), .06, .08, .025, .03, 0xd8d4ee); }), bar);
      g.add(stem); stems.push(stem); return bar;
    });
    if (task.kind === 'claim') { const base = mesh('plinth', 'wood', (f) => box(f, 0, .3, 0, 1.3, .3, .8, 0x8a6242)); g.add(big(base, st + 2.6, 0)); }
    let made = [];
    const add = (o, s, x, up) => { big(o, s, x, up); made.push(o); g.add(o); };
    parts.values = (t) => (t.kind === 'test' ? [R.warmth(t.a), t.choice.c && t.choice.l && t.choice.d ? R.warmth(t.choice) : 0] : t.kind === 'race' ? t.pots.map((p) => R.heat(p.cover, p.lamp)) : []);
    // lit: fenerler yandı. Yanmadan önce eşyalar ve fenerlerin camı kendi renginde durur.
    parts.lab = (t, lit) => {
      made.forEach((o) => g.remove(o)); made = [];
      if (t.kind === 'claim') {
        const { s, l } = t.choice;
        const shown = !s ? 'taslak' : lit && l ? R.nameOf(R.look(s, l)) : s;
        add(mesh(`claim-stone-${shown}`, skin(shown), (f) => slab(f, 1.1, .7, .9, HEX[shown] ?? 0x8f8c99)), st + 2.6, 0, 1.3);
        if (l) add(bulb(l, lit), st + 2.6, 0, 3.4);
        if (parts.owl) { parts.open.visible = !!(lit && R.fits(t, t.choice)); parts.shut.visible = !parts.open.visible; }
        return;
      }
      const list = t.kind === 'test' ? [{ thing: t.thing, cover: t.a.c, lamp: t.a.l, d: t.a.d }, { thing: t.thing, cover: t.choice.c, lamp: t.choice.l, d: t.choice.d }] : t.pots;
      list.forEach((v, i) => {
        add(shape(v.thing, v.cover || 'taslak'), st + 2.6, at(i) - .15, 0);
        // Uzaktaki fener yukarıda ve küçüktür.
        if (v.lamp) { add(bulb(v.lamp, lit), st + 2.6, at(i) - .15, v.d === 'uzak' ? 3.5 : 2.5); if (v.d === 'uzak') made[made.length - 1].scale.multiplyScalar(.7); }
      });
    };
    parts.heat = (values) => bars.forEach((bar, i) => { bar.scale.y = level(values ? values[i] : 0); });
    parts.at = Array.from({ length: n }, (_, i) => big(new Group(), st + 2.6, at(i)));
    parts.reset = () => { parts.lab(task, false); parts.heat(null); };
    parts.frames = task.kind === 'claim' ? [['obj-0', corners(big(new Group(), st + 2.6, 0), K, -1.5, 1.5, 0, 2.2)], ['obj-lamp', corners(big(new Group(), st + 2.6, 0, 3.4), K, -.45, .45, -.45, .55)]]
      : [...Array.from({ length: n }, (_, i) => ['obj-' + i, [...corners(big(new Group(), st + 2.6, at(i) - .15), K, -1.3, 1.3, 0, 2), ...corners(stems[i], K, -.5, .5, -.3, 2.86)]]), ['obj-lamp', corners(big(new Group(), st + 2.6, 0, 3.5), K, -1, 1, -.4, .9)]];
    parts.face = (q) => stems.forEach((o, i) => { o.quaternion.copy(q); parts.frames[i][1].slice(4).forEach((p, c) => p.set([-.5, .5][c % 2], [-.3, 2.86][c >> 1], 0).multiplyScalar(K).applyQuaternion(q).add(o.position)); });
    parts.reset();
  }
  // Sahneyi kur. Dönen `spots` düğmelerin üstüne oturacağı dünya noktalarıdır: id -> {p, w, d}
  function build(task, st) {
    const g = new Group(), spots = {}, parts = { stones: [], planks: [], ice: [] };
    const spot = (id, o, w, d, up = 0) => { spots[id] = { p: o.position.clone().add(new Vector3(0, up, 0)), w, d }; };
    const len = GAP[task.kind](task);
    // Kıyı taşları: boşluğun iki ucunu kapatır.
    if (len) for (const [s, k] of [[st - .1, 0], [st + len + .1, 1]]) {
      const bank = mesh('bank', 'wood', (f) => { for (let i = 0; i < 9; i++) slabAt(f, (i - 4) * .88, -.34 - .05 * (i % 2), .05 * ((i * 7) % 3), .5, .34, .42, [0x8d86a8, 0x7b7597, 0x9c93b4][i % 3]); });
      g.add(put(bank, s + (k ? .28 : -.28), 0, .02));
    }
    if (task.kind === 'path') task.rows.forEach((row, r) => { parts.stones.push(row.map((c, i) => { const m = put(stone(c), st + 1.7 + r * 2.7, LANES[i], -.12); g.add(m); spot(`stone-${r}-${i}`, m, 1.76, 2.04, .06); return m; })); });
    // Gece notu taşları: her sırada iki not taşı ve bir beyaz basamak.
    if (task.kind === 'clue') task.rows.forEach((row, r) => { parts.stones.push(row.stones.map((c, i) => { const m = put(stone(c), st + 1.7 + r * 2.7, LANES[i], -.12); g.add(m); spots[`name-${r}-${i}`] = { p: m.position.clone(), w: 1.6, d: 1.8, c }; return m; })); });
    // İki gece aynı anda görünür: sahnede tek fener rengi yoktur, her sıranın taşı kendi fenerinde göründüğü renge boyanır.
    if (task.kind === 'clue') parts.show = (picks) => task.rows.forEach((row, r) => row.stones.forEach((c, i) => { const look = picks ? window.GAME_RULES.nameOf(window.GAME_RULES.look(c, picks[r])) : c, from = stone(look), m = parts.stones[r][i]; m.geometry = from.geometry; m.material = from.material; }));
    if (task.kind === 'lamp') task.stones.forEach((c, r) => { const m = put(stone(c), st + 1.7 + r * 2.7, 0, -.12); g.add(m); parts.stones.push([m]); spots['name-' + r] = { p: m.position.clone(), w: 1.7, d: 2, c }; });
    if (task.kind === 'rays') for (const c of ['kirmizi', 'yesil', 'mavi', 'beyaz', 'siyah', 'sari', 'camgobegi', 'eflatun', 'taslak']) {
      if (c === 'taslak') spots['name-stone'] = { p: new Vector3(), w: 2, d: 1.7 };
      const m = mesh('big-' + c, skin(c), (f) => slab(f, 1.7, .26, 1.45, HEX[c] ?? 0x8f8c99)); put(m, st + 1.8, 0, -.15); if (c === 'taslak') spots['name-stone'].p.copy(m.position); m.visible = c === 'taslak'; m.userData.c = c; g.add(m); parts.ice.push(m);
    }
    if (task.kind === 'prism') prism(task, st, g, spot, spots, parts);
    if (task.kind === 'window') windowFrame(task, st, g, parts);
    if (task.kind === 'camp') camp(task, st, g, parts);
    if (window.GAME_RULES.LABS.includes(task.kind)) lab(task, st, g, parts);
    for (const [id, pts] of parts.frames || []) spots[id] = { pts };
    if (task.rep) decor(task.rep, st, g);
    if (task.kind === 'ice') task.options.forEach((c, i) => {
      const m = new Group(), body = mesh('ice', 'ice', (f) => slab(f, .8, .78, .8, 0xffffff, 6)), cloth = mesh('cloth-' + c, skin(c), (f) => f.grid(30, 14, (u, v) => {
        const a = u * tau, k = (Math.abs(Math.cos(a)) ** 6 + Math.abs(Math.sin(a)) ** 6) ** (-1 / 6), t = Math.min(1, v * 1.8), drop = Math.max(0, v - .5) * 2;
        const w = .87 * k * t + .06 * drop * Math.sin(a * 6); f.point(w * Math.sin(a), .86 - drop * (.72 + .1 * Math.sin(a * 5)) - .05 * t, w * Math.cos(a), u, v, HEX[c]);
      }, true));
      body.position.y = .74; cloth.position.y = .74; m.add(body, cloth); put(m, st + 1.6, LANES[i]); g.add(m); parts.ice.push(m); spots['cloth-' + c] = { p: m.position.clone().add(new Vector3(0, .8, 0)), w: 2, tall: 1.9 };
      const pool = mesh('pool', 'ice', (f) => slab(f, 1, .03, .95, 0xffffff, 2.4)); put(pool, st + 1.6, LANES[i], .06); pool.scale.set(.01, 1, .01); g.add(pool); m.userData.pool = pool;
    });
    if (window.GAME_RULES.owl(task)) {
      const perch = mesh('perch', 'wood', (f) => { f.stroke([[0, -.6, 0, .4], [.05, .5, 0, .3], [-.04, 1.5, 0, .27], [0, 1.72, 0, .34]], 0x7d5a40, { sides: 12 }); f.stroke([[0, 1.1, 0, .1], [.5, 1.4, .1, .07], [.8, 1.75, .1, .02]], 0x7d5a40, { sides: 7 }); });
      const owl = mesh('owl', 'flat', (f) => {
        f.oval([0, .62, 0], [.52, .66, .46], 0xb98a62, 0, 22); f.oval([0, .5, .16], [.4, .5, .36], 0xf0dfc2, 0, 18); f.oval([0, 1.2, .02], [.5, .42, .44], 0xc79a70, 0, 22);
        for (const e of [-1, 1]) { f.oval([e * .52, .66, 0], [.14, .46, .32], 0x8e6546, e * .2, 14); f.oval([e * .2, 1.24, .3], [.23, .23, .17], 0xf6ead2, 0, 16); f.stroke([[e * .3, 1.48, .05, .1], [e * .42, 1.72, .02, .01]], 0x8e6546, { sides: 7 }); f.oval([e * .15, .02, .3], [.13, .07, .16], 0xe6a13a, 0, 10); }
        f.stroke([[0, 1.18, .42, .07], [0, 1.08, .52, .045], [0, 1.0, .5, .004]], 0xe6a13a, { sides: 7 });
        for (let i = 0; i < 9; i++) f.oval([-.24 + .24 * (i % 3), .78 - .2 * Math.floor(i / 3), .47 - .04 * Math.floor(i / 3)], [.07, .035, .03], 0xb98a62, 0, 8);
      });
      const open = mesh('eyes', 'flat', (f) => { for (const e of [-1, 1]) { f.oval([e * .2, 1.24, .42], [.13, .13, .07], 0x241a14, 0, 14); f.oval([e * .2 + .04, 1.29, .48], [.035, .035, .02], 0xffffff, 0, 8); } });
      const shut = mesh('lids', 'flat', (f) => { for (const e of [-1, 1]) f.stroke([[e * .2 - .15, 1.25, .45, .012], [e * .2, 1.17, .49, .022], [e * .2 + .15, 1.25, .45, .012]], 0x3a281c, { sides: 5 }); });
      const o = new Group(); o.add(owl, open, shut); o.scale.setScalar(1.35); open.visible = false; const ox = task.kind === 'sign' ? -4.9 : task.kind === 'claim' ? -3.6 : -4.3, os = task.kind === 'sign' ? st + 3 : task.kind === 'claim' ? st + 2.6 : st + len * .62; put(o, os, ox, 1.1); o.rotation.y = .5; perch.scale.set(1, .65, 1); g.add(put(perch, os, ox, 0), o); spots.owl = { p: o.position.clone().add(new Vector3(0, 1.1, 0)), w: 1.6, tall: 2.2 }; Object.assign(parts, { owl: o, open, shut });
    }
    if (task.kind === 'sign') {
      const board = mesh('board', 'wood', (f) => { for (const e of [-1, 1]) f.stroke([[e * 3.3, -.4, -.1, .15], [e * 3.3, 2, -.1, .12], [e * 3.3, 4.6, -.1, .1]], 0x8a6242, { sides: 9 }); });
      const face = mesh('face', 'flat', (f) => box(f, 0, 3.35, 0, 3.1, 1.05, .06, 0xf2f2f2)), o = new Group(); o.add(board, face);
      const arrow = (c, dir) => mesh(`arrow-${c}-${dir}`, 'flat', (f) => { const i = f.positions.length / 3, X = (x) => dir * (.35 + x); for (const [x, y] of [[0, .24], [1.25, .24], [1.25, .62], [2.35, 0], [1.25, -.62], [1.25, -.24], [0, -.24]]) f.point(X(x), 3.35 + y, .075, 0, 0, HEX[c]); f.indices.push(i, i + 1, i + 5, i, i + 5, i + 6, i + 2, i + 3, i + 4); });
     
      // İki tabela yan yana; her birinde iki ok.
      parts.boards = [];
      task.rows.forEach((row, r) => { const sign = r ? o.clone() : o, k = .56, x = r ? 1.95 : -1.95, day = new Group(); day.add(arrow(row.arrows[0], -1), arrow(row.arrows[1], 1)); sign.add(day); sign.scale.setScalar(k); put(sign, st + 4.2, x, 0); g.add(sign);
        // Fener yakılınca her tabela kendi direğindeki fenerin ışığındaki gibi görünür: tabelayla aynı görünen ok yazılmaz (kaybolur).
        const lit = new Group(); lit.visible = false; sign.add(lit);
        const light = (lamp) => {
          const R = window.GAME_RULES, plate = mesh('face-' + lamp, 'flat', (f) => box(f, 0, 3.35, .03, 3.1, 1.05, .06, HEX[lamp]));
          lit.clear(); lit.add(plate);
          row.arrows.forEach((c, i) => { const state = R.signSeen(c, lamp); if (state === 'yok') return; const a = arrow(state === 'kara' ? 'siyah' : c, i ? 1 : -1); a.position.z = .06; lit.add(a); });
          day.visible = false; lit.visible = true;
        };
        parts.boards.push({ day, lit, light });
        row.arrows.forEach((c, i) => { spots[`name-${r}-${i}`] = { p: sign.position.clone().add(new Vector3((i ? 1.9 : -1.9) * k, 4.9 * k, 0)), w: 1.2, d: .8, c }; }); spots[`name-${r}-t`] = { p: sign.position.clone().add(new Vector3(0, 1.75 * k, 0)), w: 1.6, d: .8, label: r + 1 }; });
    }
    return { group: g, spots, parts, st, len, task };
  }
  // Şenlik: yakılan her geçit için bir fener, yolun üstünde ipe dizili.
  // Fenerler: önce çocuğun yaktığı çiçek fenerleri (yaktığı ışığın renginde), ardından geçit fenerleri.
  function festival(count, blooms, st) {
    const own = blooms.slice(-12).map((c) => HEX[c]), g = new Group(), n = Math.max(6, Math.min(24, count + own.length)), per = 8, rows = Math.ceil(n / per);
    for (let r = 0; r < rows; r++) {
      const s = st + r * 2.2, inRow = Math.min(per, n - r * per), y = (i) => 3.5 + r * .95 - .5 * Math.sin(Math.PI * (i + .5) / inRow);
      const line = mesh(`line-${inRow}-${r}`, 'wood', (f) => { f.stroke([[-4.6, -.4, 0, .14], [-4.6, 4.2 + r * .95, 0, .1]], 0x8a6242, { sides: 8 }); f.stroke([[4.6, -.4, 0, .14], [4.6, 4.2 + r * .95, 0, .1]], 0x8a6242, { sides: 8 }); f.stroke([[-4.6, 4.1 + r * .95, 0, .025], [0, 3.4 + r * .95, 0, .025], [4.6, 4.1 + r * .95, 0, .025]], 0x4a3524, { sides: 5 }); });
      g.add(put(line, s, 0, 0));
      for (let i = 0; i < inRow; i++) {
        const at = r * per + i, tone = own[at] ?? SPECTRUM[at % SPECTRUM.length], lamp = mesh('fest-' + tone, 'glow', (f) => { f.oval([0, 0, 0], [.34, .42, .34], tone, 0, 18); f.oval([0, .44, 0], [.18, .07, .18], 0xf0c56a, 0, 10); f.oval([0, -.44, 0], [.14, .06, .14], 0xf0c56a, 0, 10); });
        put(lamp, s, (i - (inRow - 1) / 2) * (8.4 / per), y(i)); g.add(lamp);
      }
    }
    return g;
  }
  function slabAt(f, x, y, z, w, h, d, tint) { const from = f.positions.length; slab(f, w, h, d, tint); for (let i = from; i < f.positions.length; i += 3) { f.positions[i] += x; f.positions[i + 1] += y; f.positions[i + 2] += z; } }
  // Pırıl'ın kara pelerini: kulaklı başlığıyla her yerini örter; hiçbir rengi yansıtmaz.
  // Tek örgü, tek gölgelendirici: karşıtlık ölçümü yüzü ve patileri de pelerin sayar. Yüz +z yönüne bakar.
  function cloak() {
    const f = new Forms(), BODY = 0x3b2f63, TRIM = 0xb49be8, FUR = 0xf4efe8, rings = [[.02, .6], [.12, .63], [.45, .54], [.85, .43], [1.1, .37], [1.24, .29], [1.45, .39], [1.68, .35], [1.86, .2], [1.95, 0]];
    const fold = (j, a) => (j < 5 ? 1 + .1 * (1 - j / 5) * Math.cos(a * 8) : 1);
    f.grid(64, rings.length - 1, (u, v, i, j) => { const [y, r] = rings[j], a = u * tau, w = fold(j, a); f.point(r * w * Math.sin(a), y, r * w * Math.cos(a), u, v, j < 5 && Math.cos(a * 8) < -.3 ? 0x241b40 : BODY); }, true);
    for (const e of [-1, 1]) f.stroke([[e * .16, 1.8, 0, .13], [e * .27, 2.1, 0, .12], [e * .36, 2.4, .02, .08], [e * .4, 2.55, .02, .01]], BODY, { sides: 10 });
    const ball = (x, y, z, rx, ry, rz, color) => f.grid(18, 10, (u, v) => { const a = u * tau, b = (v - .5) * Math.PI; f.point(x + rx * Math.cos(b) * Math.sin(a), y + ry * Math.sin(b), z + rz * Math.cos(b) * Math.cos(a), u, v, color); }, true);
    ball(0, 1.5, .3, .25, .27, .16, FUR);
    for (const e of [-1, 1]) { ball(e * .095, 1.56, .45, .045, .06, .03, 0x14101f); ball(e * .24, .16, .62, .14, .1, .15, FUR); }
    ball(0, 1.45, .46, .04, .032, .03, 0xe88aa0);
    // Kukuleta kenarı ve etek biyesi.
    const loop = (n, at, r) => f.stroke(Array.from({ length: n + 1 }, (_, i) => [...at(i / n * tau), r]), TRIM, { sides: 8 });
    loop(28, (a) => [.29 * Math.sin(a), 1.5 + .31 * Math.cos(a), .38 - .05 * Math.cos(a)], .045);
    loop(48, (a) => [.62 * fold(0, a) * Math.sin(a), .04, .62 * fold(0, a) * Math.cos(a)], .028);
    // Taşa konunca Pırıl pelerinin altında büzülür: alçak bir tümsek, kulaklar sırta yatık.
    // Ölçüleri taşın (yarı en .86, yarı boy 1.02) içinde kalır; kameradan bakınca taşın dışına taşmaz.
    const g = new Forms(), low = [[.02, .56], [.1, .57], [.22, .47], [.3, .3], [.34, 0]];
    g.grid(48, low.length - 1, (u, v, i, j) => { const [y, r] = low[j], a = u * tau; g.point(r * Math.sin(a), y, r * Math.cos(a), u, v, j < 2 && Math.cos(a * 8) < -.3 ? 0x241b40 : BODY); }, true);
    for (const e of [-1, 1]) g.stroke([[e * .12, .33, .12, .07], [e * .2, .34, -.1, .07], [e * .26, .27, -.34, .04], [e * .28, .22, -.44, .01]], BODY, { sides: 8 });
    const bump = (x, y, z, rx, ry, rz, color) => g.grid(14, 8, (u, v) => { const a = u * tau, b = (v - .5) * Math.PI; g.point(x + rx * Math.cos(b) * Math.sin(a), y + ry * Math.sin(b), z + rz * Math.cos(b) * Math.cos(a), u, v, color); }, true);
    bump(0, .16, .48, .19, .14, .11, FUR);
    for (const e of [-1, 1]) { bump(e * .075, .2, .585, .035, .04, .025, 0x14101f); bump(e * .24, .06, .55, .09, .05, .09, FUR); }
    bump(0, .13, .6, .03, .024, .025, 0xe88aa0);
    g.stroke(Array.from({ length: 41 }, (_, i) => [.57 * Math.sin(i / 40 * tau), .04, .57 * Math.cos(i / 40 * tau), .025]), TRIM, { sides: 8 });
    const o = new Group();
    for (const m of [f.mesh(marked), g.mesh(marked)]) { m.userData.noShadow = true; m.frustumCulled = false; o.add(m); }
    o.userData = { stand: o.children[0], duck: o.children[1] }; o.visible = false;
    return o;
  }
  // Yol kıyısındaki fener çiçeği: sönükken boyası, yandığında ışığı görünür.
  function flower(c, lamp) {
    const stem = mesh('stem', 'wood', (f) => f.stroke([[0, -.3, 0, .09], [.12, .7, 0, .06], [0, 1.35, 0, .05]], 0x4f7a3a, { sides: 7 }));
    const head = (name, kind, tone) => mesh(name + tone, kind, (f) => f.grid(36, 14, (u, v) => { const a = u * tau, b = (v - .5) * Math.PI, r = .42 * (1 + .22 * Math.cos(a * 6) * Math.cos(b)); f.point(r * Math.cos(b) * Math.sin(a), 1.7 + .36 * Math.sin(b), r * Math.cos(b) * Math.cos(a), u, v, HEX[tone]); }, true));
    const off = head('bud-', c === 'siyah' ? 'black' : 'matte', c), on = head('lit-', 'glow', window.GAME_RULES.seen(c, lamp) ? window.GAME_RULES.nameOf(window.GAME_RULES.look(c, lamp)) : lamp), dark = head('dim-', 'black', 'siyah'), o = new Group(); on.visible = dark.visible = false; on.scale.set(1.35, 1.35, 1.35); on.position.y = -.6; o.add(stem, off, on, dark);
    o.userData = { c, off, on, dark, tapped: false }; return o;
  }
  return { build, festival, flower, cloak, marked, HEX };
}
