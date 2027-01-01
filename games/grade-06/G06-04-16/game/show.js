// Sonuç görüntüsü, süzülme ve rüzgâr: çocuğun yaptığı işin sonucu gözünün önünde kalır.
import * as THREE from './vendor/three.module.js';
import { groundZ } from './forest/world.js';
import { TREES, mouth, onPath } from './course.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function makeShow({ focus, aim, blocked, camUp, $ }) {
  /** Nesne(ler) panonun üstünde kalan boşluğun ortasında, bütünüyle görünür. */
  function frameAbove(E, mid, radius, dir, opts = {}) {
    const H = innerHeight, panel = $('panel'), r = panel.hidden ? null : panel.getBoundingClientRect();
    const free = clamp((r && r.height ? r.top : H * .82) / H, .3, .85);
    const tanV = Math.tan(E.camera.fov * Math.PI / 360);
    const dist = clamp(Math.max(radius / (tanV * free * .78), radius / (tanV * E.camera.aspect * .5)), opts.min ?? 1.2, opts.max ?? 7);
    for (const turn of [0, .35, -.35, .7, -.7, 1.2, -1.2, 2.2, -2.2, 3.14]) {
      const v = dir.clone().setZ(0).normalize().applyAxisAngle(camUp, turn);
      v.z = opts.lift ?? .55; v.normalize();
      focus.pos.copy(mid).addScaledVector(v, dist);
      for (let n = 0; n < 8 && E.world.query(focus.pos, .02).d < .04; n++) focus.pos.z += .06;
      if (!blocked(focus.pos, mid, opts.except)) break;
    }
    aim(E, mid, 0, 1 - free);
    focus.on = 'cut'; focus.k = 1;
  }

  /** Verilen nesnelerin (ve noktaların) ortası ve yarıçapı. */
  function around(E, ids, points = []) {
    const box = new THREE.Box3();
    for (const id of ids) for (const p of E.kit.corners(id) || []) box.expandByPoint(p);
    for (const p of points) box.expandByPoint(new THREE.Vector3(...p));
    if (box.isEmpty()) return null;
    const mid = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    return { mid, radius: Math.max(.08, size.length() / 2) };
  }

  /** Söndürme: üstten su dökülür, alev küçülür, buhar yükselir, odunlar kara ve ıslak kalır. */
  function pourAnim(E, fxList) {
    const it = E.kit.get('p-fire'); if (!it) return null;
    const [x, y, z] = it.pos.toArray(), scale = it.o.scale.x;
    const water = E.fx.add('stream', [x, y, z + .08], .95), splash = E.fx.add('splash', [x, y, z + .1]);
    E.kit.add('res-bucket', 'bucket', [x, y, z + 1.0], 0, { scale: 1.9, gloss: .6, blob: false });
    let out = false, steam = null, poured = true;
    const drop = (e) => { if (e) E.fx.remove(e); };
    return (t) => {
      for (const f of fxList) if (f.id === 'flame' || f.id === 'smoke') f.e.g.scale.setScalar(clamp(1 - (t - .25) / .8, .05, 1));
      if (t > 1.05 && !out) {
        out = true;
        for (const f of fxList.slice()) if (f.id === 'flame' || f.id === 'smoke') { E.fx.remove(f.e); fxList.splice(fxList.indexOf(f), 1); }
        E.kit.remove('p-fire'); E.kit.add('p-fire', 'fireOut', [x, y, z], 0, { scale, gloss: .85 });
        steam = E.fx.add('steam', [x, y, z + .05]); fxList.push({ id: 'steam', e: steam });
      }
      if (t > 1.5 && poured) { poured = false; drop(water); drop(splash); E.kit.remove('res-bucket'); }
    };
  }

  /** Ayrılan çöp kutusunun içine düşer. */
  // elden kutunun üstüne yay çizer, sonra kapaktan içeri kayar: her parçanın girdiği görülür
  function dropAnim(E, kind, at, hand) {
    const [x, y, z] = at, top = [x, y, z + .86], a = hand || [x, y, z + 1.25], big = 1.45, small = .17 / E.kit.size(kind);
    E.kit.add('res-drop', kind, a, 0, { scale: small, gloss: .5, blob: false });
    return (t) => {
      if (t >= 1.25) { E.kit.remove('res-drop'); return; }
      const u = clamp(t / .75), w = clamp((t - .75) / .5), pos = [0, 1, 2].map((k) => a[k] + (top[k] - a[k]) * u + (k === 2 ? Math.sin(Math.PI * u) * .25 - .42 * w * w : 0));
      E.kit.pose('res-drop', pos, u * 4, (small + (big - small) * u) * (1 - .5 * w));
    };
  }

  // ------------------------------------------------------------ süzülme
  /** Baktığın yöndeki ağaç (kalktığın ağaç sayılmaz). */
  function aimedTree(E) {
    const c = E.player.c, f = E.player.f;
    let best = null, most = .86;
    for (const key of Object.keys(TREES)) {
      const at = onPath(key, .95), dx = at[0] - c.x, dy = at[1] - c.y, d = Math.hypot(dx, dy);
      if (d < 2.2) continue;
      const cos = (dx * f.x + dy * f.y) / (d * (Math.hypot(f.x, f.y) || 1));
      if (cos > most) { most = cos; best = key; }
    }
    return best;
  }
  /** Süzülme başlar: kuş bakışı bir yay; rüzgâr yana iter, parmak ters yöne sürükleyerek dengeler. */
  function startGlide(E, key) {
    const at = onPath(key, .95), m = mouth(key), from = E.player.eye.clone(), to = new THREE.Vector3(at[0], at[1], at[2] + .12);
    const dist = from.distanceTo(to), mid = from.clone().lerp(to, .5); mid.z = Math.max(from.z, to.z) + .9;
    const side = new THREE.Vector3(-(to.y - from.y), to.x - from.x, 0).normalize();
    // yol yaşlı meşenin gövdesinden geçecekse yanından dolanır
    const dx = to.x - from.x, dy = to.y - from.y, k = clamp(-(from.x * dx + from.y * dy) / (dx * dx + dy * dy)), near = new THREE.Vector3(from.x + dx * k, from.y + dy * k, 0);
    const clear = Math.hypot(near.x, near.y);
    if (clear < 1.6) { const way = near.x * side.x + near.y * side.y >= 0 ? 1 : -1; mid.addScaledVector(side, way * (1.6 - clear) * 2.4); }
    const land = { at, face: [m.at[0] - at[0], m.at[1] - at[1], 0] };
    return { key, from, mid, to, side, land, t: 0, dur: clamp(dist / 3.2, 2.8, 5), off: 0, sign: Math.random() < .5 ? -1 : 1 };
  }
  /** Bir kare: 'fly', 'land' ya da 'fall'. `steer`: bu karede parmağın (ve tuşların) yana itişi. */
  function glide(E, g, real, steer) {
    g.t += real;
    const u = clamp(g.t / g.dur), w = 1 - u;
    // rüzgâr yarım saniye sonra başlar, konmaya yakın diner
    const blow = g.t > .5 && u < .9 ? g.sign * (.52 + .3 * Math.sin(g.t * 2.3)) : -g.off * 1.5;
    g.off += blow * real + steer;
    const p = g.from.clone().multiplyScalar(w * w).addScaledVector(g.mid, 2 * w * u).addScaledVector(g.to, u * u);
    p.addScaledVector(g.side, g.off * .9 * Math.sin(Math.PI * u));
    const ahead = g.to.clone().sub(g.from).setZ(0).normalize();
    focus.pos.copy(p); focus.at.copy(p).addScaledVector(ahead, 2).add(new THREE.Vector3(0, 0, -.55 - .5 * Math.sin(Math.PI * u)));
    focus.on = 'cut'; focus.k = 1;
    return Math.abs(g.off) >= 1 ? 'fall' : u >= 1 ? 'land' : 'fly';
  }

  // ------------------------------------------------------------ rüzgâr: not ağızdayken dur
  const WIND = { calm: 4.5, warn: 1.4, gust: 2.2 };
  function windState(t) {
    const u = t % (WIND.calm + WIND.warn + WIND.gust);
    return u < WIND.calm ? 'calm' : u < WIND.calm + WIND.warn ? 'warn' : u - WIND.calm - WIND.warn < .35 ? 'warn' : 'gust';
  }

  return { frameAbove, around, pourAnim, dropAnim, aimedTree, startGlide, glide, windState, groundZ };
}
