// Bulut deneyi: bulut denizden karaya ilerler; yükseldiği yerde yağmur bırakır, küçülür ve ağarır.
// Geçtiği yerde toprak ve bitki örtüsü üç basamakta değişir: kuru sarı, orta, gür yeşil. Yalnız 14. bölümde kullanılır.
import { BufferAttribute, BufferGeometry, Color, DataTexture, DoubleSide, DynamicDrawUsage, Group, InstancedMesh, LinearFilter, LinearSRGBColorSpace, Matrix4, Mesh, MeshBasicMaterial, Quaternion, RGBAFormat, RingGeometry, ShaderMaterial, SphereGeometry, Vector2, Vector3 } from 'three';
const { min, max, sqrt, sin, abs, floor } = Math;
const SIZE = 256, HALF = 600, TEXEL = (HALF * 2) / SIZE, WIDE = 46, DROPS = 240, SPLASH = 26, PLANTS = 1400;
const rnd = (n) => { const u = sin(n * 91.7 + 1.3) * 43758.5; return u - floor(u); };
const LEVEL = { az: 0, orta: 0.5, bol: 1 };

const puffVS = 'varying vec3 N,V;void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);N=normalize(mat3(m)*normal);V=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
// kenarı yumuşak; kameraya çok yaklaşınca erir: kuş içinden geçerken ekran kapanmaz
const puffFS = 'uniform vec3 top,under;uniform float size;varying vec3 N,V;void main(){vec3 n=normalize(N);float d=length(V),rim=abs(dot(n,V/d));float a=smoothstep(.02,.75,rim)*.9*smoothstep(size*1.3,size*3.6,d);if(a<.02)discard;vec3 c=mix(under,top,smoothstep(-.55,.75,n.y));gl_FragColor=vec4(c,a);}';
const rainVS = `attribute vec3 seed;attribute vec2 corner;uniform vec3 mid;uniform vec2 slant;uniform float time,radius,ground,amount;varying float A;
void main(){
 float f=fract(time*1.25+seed.y);
 vec3 p=vec3(mid.x+(seed.x-.5)*radius*1.6+(f-.5)*slant.x*26.,mix(mid.y-radius*.35,ground,f),mid.z+(seed.z-.5)*radius*1.6+(f-.5)*slant.y*26.);
 vec3 dir=normalize(vec3(slant.x*.45,-1.,slant.y*.45));vec3 toCam=cameraPosition-p;float dist=length(toCam);
 vec3 side=normalize(cross(dir,toCam));
 p+=side*corner.x*.42+dir*corner.y*9.;
 A=.78*smoothstep(14.,45.,dist)*(1.-corner.y*.75)*smoothstep(0.,.08,f)*step(fract(seed.x*7.31+seed.z*3.7),amount);
 gl_Position=A>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);
}`;
const rainFS = 'varying float A;void main(){gl_FragColor=vec4(.82,.91,1.,A);}';

// Ağaç, çalı ve kuru ot: tek geometri, gölgesi köşe rengine pişirilmiş.
function plantGeometry(parts) {
  const pos = [], col = [], c = new Color(), tri = (a, b, d, hex) => { const nx = (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), ny = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), nz = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]), l = Math.hypot(nx, ny, nz) || 1, lit = 0.62 + 0.5 * max(0, (nx * 0.5 + ny * 0.7 - nz * 0.3) / l); c.setHex(hex, LinearSRGBColorSpace); for (const p of [a, b, d]) { pos.push(...p); col.push(c.r * lit, c.g * lit, c.b * lit); } };
  for (const [r0, y0, r1, y1, hex, sides] of parts) for (let i = 0; i < sides; i++) {
    const a = (i / sides) * 6.2832, b = ((i + 1) / sides) * 6.2832, p = (t, r, y) => [Math.cos(t) * r, y, -Math.sin(t) * r];
    tri(p(a, r0, y0), p(b, r0, y0), p(b, r1, y1), hex); if (r1 > 0) tri(p(a, r0, y0), p(b, r1, y1), p(a, r1, y1), hex);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3)); return g;
}

export function createWeather(stage, land, L, uniforms) {
  const group = new Group(); stage.add(group);
  const data = new Uint8Array(SIZE * SIZE * 4), near = new Float32Array(SIZE * SIZE), tex = new DataTexture(data, SIZE, SIZE, RGBAFormat);
  tex.minFilter = tex.magFilter = LinearFilter; uniforms.rainMap.value = tex;
  const ball = new SphereGeometry(1, 16, 11), ring = new RingGeometry(0.55, 1, 12).rotateX(-Math.PI / 2);
  const ringMat = new MeshBasicMaterial({ color: 0xdff0ff, transparent: true, opacity: 0.6, depthWrite: false, side: DoubleSide });
  const plantMat = new MeshBasicMaterial({ vertexColors: true });
  const kinds = {
    tree: plantGeometry([[0.35, 0, 0.3, 2.2, 0x6b4526, 5], [2.3, 1.6, 0, 6.6, 0x35933a, 8], [1.7, 3.8, 0, 8.4, 0x4bac44, 8]]),
    bush: plantGeometry([[1.5, 0, 1.1, 1.1, 0x55812c, 6], [1.1, 1.1, 0, 2.4, 0x6a9433, 6]]),
    tuft: plantGeometry([[0.9, 0, 0, 0.9, 0xb8923c, 4]]),
  };
  const plants = {}; for (const [k, g] of Object.entries(kinds)) { const m = new InstancedMesh(g, plantMat, PLANTS); m.count = 0; m.frustumCulled = false; group.add(m); plants[k] = m; }
  const live = [], open = [], m4 = new Matrix4(), at = new Vector3(), q4 = new Quaternion(), size = new Vector3();
  const top = (x, z) => max(0, land.y(x, z));
  const wetRiver = (x, z) => L.WORLDS[land.w].rivers.some((r) => { const n = L.near(r.line, x, z); return n.d < n.w + 3; });

  // Toprağın izi kuraldaki yağışın kendisidir (path[i].rain): her noktanın çevresi boyanır, en yakın nokta kazanır.
  function paint(o, upto) {
    for (let i = o.done + 1; i <= upto; i++) {
      const p = o.path[i]; if (p.h <= 0) continue;
      const level = LEVEL[L.rainWord(p.rain)] * 255, shine = min(1, p.drop / 0.025) * 255;
      for (let r = max(0, ((p.z - WIDE + HALF) / TEXEL) | 0); r <= min(SIZE - 1, ((p.z + WIDE + HALF) / TEXEL) | 0); r++) for (let c = max(0, ((p.x - WIDE + HALF) / TEXEL) | 0); c <= min(SIZE - 1, ((p.x + WIDE + HALF) / TEXEL) | 0); c++) {
        const d = Math.hypot((c + 0.5) * TEXEL - HALF - p.x, (r + 0.5) * TEXEL - HALF - p.z), k = r * SIZE + c; if (d > WIDE || (data[k * 4 + 1] && d > near[k])) continue;
        near[k] = d; data[k * 4] = level; data[k * 4 + 1] = 255 * min(1, (WIDE - d) / 20); data[k * 4 + 2] = shine; data[k * 4 + 3] = 255;
      }
      grow(p, i, o.dir);
    }
    if (upto > o.done) { o.done = upto; tex.needsUpdate = true; }
  }
  function put(mesh, x, z, s) { if (mesh.count >= PLANTS) return; mesh.setMatrixAt(mesh.count++, m4.compose(at.set(x, top(x, z) - 0.2, z), q4, size.set(s, s, s))); mesh.instanceMatrix.needsUpdate = true; }
  function grow(p, i, [dx, dz]) { // gür: sık ve boylu ağaç; orta: seyrek çalı; kuru: çıplak toprakta tek tük sarı ot
    const word = L.rainWord(p.rain), count = word === 'bol' ? 8 : word === 'orta' ? (i % 2 ? 2 : 0) : (i % 2 ? 0 : 1);
    for (let k = 0; k < count; k++) {
      const s = i * 17 + k * 5 + p.x, across = (rnd(s) - 0.5) * 70, along = (rnd(s + 2) - 0.5) * 8, x = p.x + dz * across + dx * along, z = p.z - dx * across + dz * along;
      if (open.some(([a, b, r = 34]) => (x - a) ** 2 + (z - b) ** 2 < r * r) || land.y(x, z) < 1.5 || land.slope(x, z) > 0.75 || wetRiver(x, z)) continue;
      put(word === 'bol' ? plants.tree : word === 'orta' ? plants.bush : plants.tuft, x, z, 0.7 + 0.6 * rnd(s + 4));
    }
  }

  // Yıllar geçer: rüzgârın yönünde ilerleyen bir çizgiyle bütün bölge kendi yağışının rengini alır (yamaç yeşerir, dağ ardı sararır).
  let years = null, woods = [], age = 0;
  // Görünen bölgede ağaçlar gözle görülür biçimde büyür (üç boy), yağışsız yanda kuru ot kalır.
  function sprout(level, [cx, cz], make) {
    const list = [];
    for (let gx = -150; gx <= 150; gx += 10) for (let gz = -150; gz <= 150; gz += 10) {
      const s = gx * 7 + gz * 13, x = cx + gx + (rnd(s) - 0.5) * 9, z = cz + gz + (rnd(s + 3) - 0.5) * 9, c = ((x + HALF) / TEXEL) | 0, r = ((z + HALF) / TEXEL) | 0, lv = c >= 0 && r >= 0 && c < SIZE && r < SIZE ? level[r * SIZE + c] : -1;
      if (lv < 0 || open.some(([a, b, q = 34]) => (x - a) ** 2 + (z - b) ** 2 < q * q) || land.y(x, z) < 1.5 || land.slope(x, z) > 0.75 || wetRiver(x, z)) continue;
      if (lv === 1) list.push([x, z, 7 + 4 * rnd(s + 5), 0.8 + 0.3 * rnd(s + 6)]); else if (lv === 0 && rnd(s + 8) < 0.45) put(plants.tuft, x, z, 1.5 + rnd(s + 9));
    }
    woods = [0.35, 0.65, 1].map((k) => { const g = new Group(); make(g, list.map(([x, z, size, tint]) => [x, top(x, z) + size * k * 0.3, z, size * k, tint, 0])); g.visible = false; group.add(g); return g; });
  }
  const stageOf = (i) => woods.forEach((g, k) => { g.visible = k === i; });
  const fell = () => { for (const g of woods) { g.traverse((o) => o.geometry?.dispose()); group.remove(g); } woods = []; };
  function season(w, wind, now, centre, make) {
    const [dx, dz] = L.heading(w, wind), level = new Float32Array(SIZE * SIZE).fill(-1);
    for (let line = 0; line < SIZE; line++) { const across = (line + 0.5) * TEXEL - HALF, path = L.cloud(w, dx ? dx * HALF : across, dz ? dz * HALF : across, wind).path;
      for (let k = 0; k < SIZE; k++) { const c = dx ? k : line, r = dx ? line : k, x = (c + 0.5) * TEXEL - HALF, z = (r + 0.5) * TEXEL - HALF, p = path[Math.round((x * dx + z * dz + 560) / 6)]; if (p && p.h > 0) level[r * SIZE + c] = LEVEL[L.rainWord(p.rain)]; } }
    fell(); sprout(level, centre, make); age = now ? 99 : 0; stageOf(now ? 2 : 0);
    years = { level, dx, dz, front: centre[0] * dx + centre[1] * dz - 200 }; if (now) { spread(HALF); years = null; }
  }
  function spread(front) {
    const { level, dx, dz } = years;
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) { const k = r * SIZE + c; if (level[k] < 0 || ((c + 0.5) * TEXEL - HALF) * dx + ((r + 0.5) * TEXEL - HALF) * dz > front) continue; data[k * 4] = level[k] * 255; data[k * 4 + 1] = 255; data[k * 4 + 2] = 0; data[k * 4 + 3] = 255; near[k] = 0; }
    tex.needsUpdate = true;
  }
  function send(x, z, w, wind, speed, instant, span) {
    const { path, here, dir } = L.cloud(w, x, z, wind), puffs = [[0, 0, 0, 1], [-0.85, -0.12, 0.25, 0.72], [0.9, -0.1, -0.15, 0.76], [0.3, 0.42, 0.45, 0.62], [-0.4, 0.4, -0.3, 0.66], [-0.15, -0.14, -0.8, 0.62], [0.2, -0.16, 0.85, 0.6], [1.5, -0.24, 0.2, 0.46], [-1.5, -0.26, -0.1, 0.48], [0.1, 0.62, -0.1, 0.5], [-1.1, 0.14, -0.4, 0.52], [1.15, 0.18, 0.4, 0.5], [-0.6, -0.2, 0.7, 0.5], [0.75, -0.2, -0.7, 0.52], [1.95, -0.34, -0.15, 0.28], [-1.95, -0.36, 0.15, 0.3]];
    const u = { top: { value: new Color() }, under: { value: new Color() }, size: { value: 20 } };
    const cloud = new InstancedMesh(ball, new ShaderMaterial({ uniforms: u, vertexShader: puffVS, fragmentShader: puffFS, transparent: true, depthWrite: false }), puffs.length);
    puffs.forEach(([dx, dy, dz, r], i) => cloud.setMatrixAt(i, m4.compose(at.set(dx, dy, dz), q4, size.set(r, r * 0.68, r)))); cloud.frustumCulled = false; cloud.renderOrder = 70;
    const seed = new Float32Array(DROPS * 12), corner = new Float32Array(DROPS * 8), idx = [];
    for (let n = 0; n < DROPS; n++) { for (let v = 0; v < 4; v++) { seed.set([rnd(n * 3 + 1), rnd(n * 3 + 2), rnd(n * 3 + 3)], (n * 4 + v) * 3); corner.set([v % 2 ? 1 : -1, v < 2 ? 0 : 1], (n * 4 + v) * 2); } idx.push(n * 4, n * 4 + 2, n * 4 + 1, n * 4 + 1, n * 4 + 2, n * 4 + 3); }
    const rg = new BufferGeometry(); rg.setAttribute('position', new BufferAttribute(new Float32Array(DROPS * 12), 3)); rg.setAttribute('seed', new BufferAttribute(seed, 3)); rg.setAttribute('corner', new BufferAttribute(corner, 2)); rg.setIndex(idx);
    const ru = { mid: { value: new Vector3() }, time: { value: 0 }, radius: { value: 10 }, ground: { value: 0 }, amount: { value: 0 }, slant: { value: new Vector2(...dir) } };
    const rain = new Mesh(rg, new ShaderMaterial({ uniforms: ru, vertexShader: rainVS, fragmentShader: rainFS, transparent: true, depthWrite: false, side: DoubleSide })); rain.frustumCulled = false; rain.renderOrder = 71;
    const splash = new InstancedMesh(ring, ringMat, SPLASH); splash.instanceMatrix.setUsage(DynamicDrawUsage); splash.frustumCulled = false; splash.count = 0;
    group.add(cloud, rain, splash);
    // bulut tepelerin üstünden geçer: yüksekliği çevresindeki en yüksek noktaya göre yumuşar
    const high = path.map((_, i) => { let h = 0; for (let k = max(0, i - 8); k <= min(path.length - 1, i + 8); k++) h = max(h, top(path[k].x, path[k].z) - abs(k - i) * 2.5); return h + 46; });
    const sea = path.findIndex((p) => p.h > 0); let start = max(0, sea - 10, here - 60), end = min(path.length - 1, here + 30);
    if (span) { start = min(start, span.from); end = max(end, span.to); speed = (end - start) * 6 / span.seconds; } // tahmin uçuşu hep aynı sürede biter
    const o = { path, here, dir, start, end, cloud, mesh: rain, splash, u, ru, high, speed, t: instant ? 1e4 : 0, done: start - 1, k: start, over: false };
    live.push(o); tick(o, 0); return o;
  }
  const raw = (hex) => new Color().setHex(hex, LinearSRGBColorSpace), full = raw(0xaebbd0), empty = raw(0xffffff), fullUnder = raw(0x6f7e98), emptyUnder = raw(0xdde7f4);
  function tick(o, dt) {
    o.t += dt;
    const step = 6, k = min(o.end, o.start + o.t * o.speed / step), i = k | 0, j = min(o.path.length - 1, i + 1), f = k - i, a = o.path[i], b = o.path[j];
    const water = a.water + (b.water - a.water) * f, r = 6 + 17 * sqrt(water), y = o.high[i] + (o.high[j] - o.high[i]) * f, x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f, over = k >= o.end;
    o.k = k; o.over = over; o.water = water;
    paint(o, i);
    o.cloud.visible = o.mesh.visible = o.splash.visible = !over; if (over) return;
    o.cloud.position.set(x, y, z); o.cloud.scale.setScalar(r); o.u.size.value = r;
    o.u.top.value.lerpColors(empty, full, water); o.u.under.value.lerpColors(emptyUnder, fullUnder, water);
    const wet = a.h > 0 ? min(1, a.drop / 0.028) : 0, ground = top(x, z);
    o.ru.mid.value.set(x, y, z); o.ru.radius.value = r; o.ru.ground.value = ground; o.ru.amount.value = wet; o.ru.time.value = o.t;
    const count = Math.round(SPLASH * wet); o.splash.count = count;
    for (let n = 0; n < count; n++) {
      const life = o.t * 2.2 + n * 0.381, cycle = floor(life), px = x + (rnd(n * 7 + cycle) - 0.5) * r * 1.8, pz = z + (rnd(n * 13 + cycle) - 0.5) * r * 1.2, s = 0.4 + 2.2 * (life - cycle);
      o.splash.setMatrixAt(n, m4.compose(at.set(px, top(px, pz) + 0.7, pz), q4, size.set(s, 1, s)));
    }
    o.splash.instanceMatrix.needsUpdate = true;
  }
  function drop(o) { group.remove(o.cloud, o.mesh, o.splash); o.cloud.material.dispose(); o.cloud.dispose(); o.mesh.geometry.dispose(); o.mesh.material.dispose(); o.splash.dispose(); }
  return {
    keep: (spots) => open.push(...spots), // işin yerlerine ve kameranın görüş yoluna ağaç dikilmez
    season,
    send, tick: (dt) => { live.forEach((o) => tick(o, dt)); if (woods.length && age < 4) { age += dt; stageOf(age < 1.4 ? 0 : age < 2.8 ? 1 : 2); } if (years) { years.front += dt * 90; spread(years.front); if (years.front > HALF) years = null; } },
    clear() { years = null; fell(); open.length = 0; for (const o of live.splice(0)) drop(o); data.fill(0); near.fill(0); tex.needsUpdate = true; for (const m of Object.values(plants)) m.count = 0; },
    dispose() { this.clear(); stage.remove(group); ball.dispose(); ring.dispose(); ringMat.dispose(); plantMat.dispose(); tex.dispose(); for (const [k, g] of Object.entries(kinds)) { g.dispose(); plants[k].dispose(); } },
  };
}
