// Uçuş, kamera ve çizim. Uçuş duygusu Aerie'den (kanat, hava izi, ışık, rüzgâr sesi); arazi üstünde serbest uçuş bu oyun için yazıldı.
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, CanvasTexture, CylinderGeometry, DoubleSide, Group, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector3, WebGLRenderer, NoToneMapping } from 'three';
import { Builder, damp, flapStep, foliage, materials, postProcess, windAudio, wingAir } from './aerie/aerie-core.js';
import { createBird } from './bird.js';
import { createBuilds } from './build.js';
import { createWeather } from './weather.js';
import { createOutcome } from './outcome.js';
import { createGround, createTrees, loadLand } from './scene.js';
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), { sin, cos, min, max, abs, hypot, PI, atan2 } = Math;
const cl = (x, a = 0, b = 1) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), wrap = (a) => atan2(sin(a), cos(a));
const L = window.GAME_LAND, F = window.GAME_LAND.formOf;

const mark = (n) => performance.mark('kasif-' + n), rest = () => new Promise((r) => setTimeout(r, 0));
export async function createView(canvas, { onReach = () => {}, onArrive = () => {}, onFeather = () => {}, onFrame = () => {}, onTrack = () => {}, onRide = () => {}, onTier = () => {}, reduced = false, fast = false, easy = false, tier: wanted = 'auto' }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.toneMapping = NoToneMapping; renderer.autoClear = true;
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info'), gpu = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : ''), soft = /swiftshader|llvmpipe|software|basic render/i.test(gpu);
  let tier = wanted === 'auto' ? (soft ? 0 : 2) : wanted === 'light' ? 0 : 2, scale = 1, auto = wanted === 'auto';
  const scene = new Scene(), cam = new PerspectiveCamera(56, 1.6, 0.5, 2200), lib = await materials(scene), post = postProcess(scene, lib, renderer), makeTrees = (await rest(), mark('mat'), foliage(lib)), builds = createBuilds(lib);
  await builds.ready;
  mark('agac'); await rest(); const bird = createBird(lib.M), hero = bird.root, heroScale = hero.scale.x; scene.add(hero); hero.traverse((o) => { if (o.isMesh) o.layers.enable(3); });
  mark('kus'); await rest(); const air = wingAir(scene, hero, lib), audio = windAudio();
  const f = { time: 0, phase: 0, amp: 0, bank: 0, land: 0, rush: 0, stroke: 0, sweep: 0, tilt: 0, heave: 0, bob: 0, cooldown: 0, pending: 0, wing: 0, force: 0.8, frequency: 1.1, surge: 0, held: false };
  let W = -1, land = null, ground = null, trees = null, stage = null, live = [], mode = 'tour', site = null, stick = null, flap = 0, t0 = 0, from = null, perch = null, ok = true, high = false, cutTo = 0, busy = null, disposed = false, camSnap = true, camMode = '', tourA = 0, muted = false, gust = 0, left = null;
  let cw = 1, ch = 1, side = 0, casted = false;
  const pos = V(), vel = { yaw: 0, turn: 0, climb: 0, speed: 34 }, look = V(), camPos = V(), lands = [null, null];
  const getLand = (w) => (lands[w] ??= loadLand(w));

  // Işık sütunları ve numaraları: yerin adını ya da türünü söylemez.
  const beamMat = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { clock: lib.u.clock, k: { value: 1 } }, vertexShader: 'varying vec2 U;varying float F;void main(){U=uv;vec4 p=modelViewMatrix*vec4(position,1.);F=smoothstep(26.,80.,-p.z);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float clock,k;varying vec2 U;varying float F;void main(){float a=pow(1.-U.y,1.35)*(.62+.38*sin(U.y*26.-clock*3.));gl_FragColor=vec4(vec3(1.,.80,.42)*a*F*k*.62,1.);}' });
  const dimMat = beamMat.clone(); dimMat.uniforms.clock = lib.u.clock; dimMat.uniforms.k.value = 0.3; // sönük ışık
  const beamGeo = new CylinderGeometry(1.5, 2.6, 84, 18, 1, true).translate(0, 42, 0), discGeo = new PlaneGeometry(1, 1);
  const discTex = (n) => { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); x.beginPath(); x.arc(80, 80, 70, 0, 7); x.fillStyle = '#fff6dc'; x.fill(); x.lineWidth = 9; x.strokeStyle = '#b5521f'; x.stroke(); x.fillStyle = '#4a2415'; x.font = '700 92px "Atkinson Hyperlegible Next", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 80, 86); const t = new CanvasTexture(c); t.anisotropy = 4; return t; };
  const discMat = (n) => new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { m: { value: discTex(n) }, a: { value: 1 } }, vertexShader: 'varying vec2 U;void main(){U=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);float s=max(5.,-p.z*.062);p.xy+=position.xy*s;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform sampler2D m;uniform float a;varying vec2 U;void main(){vec4 c=texture2D(m,U);if(c.a<.02)discard;gl_FragColor=vec4(c.rgb,c.a*a);}' });
  const discs = Array.from({ length: 7 }, (_, i) => discMat(i + 1)), unlit = discMat('?'), letters = { A: discMat('A'), B: discMat('B'), P: discMat('P') }; unlit.uniforms.a.value = 0.6; let marks = [], markGroup = null;
  // Altın tüyler: her biri bir kez rüzgâr verir (gust). Puan ya da şart değildir.
  const fb = new Builder(); fb.grid(6, 12, (u, t) => { const y = u * 2 - 1, w = 0.42 * Math.pow(min(1, (1 - t) * 3), 0.5) * sin(PI * min(1, t * 0.8 + 0.14)); return [V(y * w, (t - 0.5) * 3.2, 0.25 * sin(t * 3) + 0.15 * abs(y)), [1.25, 0.86 + 0.2 * t, 0.36 + 0.3 * t], u, t]; }); fb.rod([0, -2.2, -0.05], [0, 0.6, 0.2], 0.05, [1.3, 1.1, 0.7], 5, 0.02);
  const fGeo = fb.geometry(); let gold = [];

  // ---- işler (5.–12. bölüm): parmakla uçuş, arazide yol ve uçuş izi, rüzgâr, çerçeveli bakış
  const trailMat = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, vertexShader: 'attribute vec3 tint;varying vec3 C;void main(){C=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 C;void main(){gl_FragColor=vec4(C,.92);}' });
  const trailGroup = new Group(), flownGroup = new Group(), tagGroup = new Group(); let frameBox = null, trailKey = '', later = null, weather = null, weatherKey = '', outcome = null, flew = null, shots = [], spotsNow = [], scenes = [], gauges = [], level = null, seated = [];
  // jobFly: iş uçuşu; dest: varılmayı bekleyen yer (uçarak varılır); wind: uçuşu etkileyen hava
  let before = false, jobFly = false, road = false, dest = null, wind = '', flown = [], flownMesh = null, eroded = 0, lastS = null;
  // pts: {x,z,h,steep,water}; renk: dik yer kırmızı, su mavi
  function ribbonMesh(pts, base, warn = true, half = 3.2) {
    const n = pts.length, p = [], c = [], idx = [];
    for (let i = 0; i < n; i++) { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, m = hypot(dx, dz) || 1, q = pts[i], w = half, y = (q.bridge ? max(q.h, land.y(q.x, q.z)) + 1.5 : max(0, land.y(q.x, q.z))) + 2.2, col = q.bridge ? [0.55, 0.36, 0.22] : warn && q.steep > 20 ? [0.95, 0.16, 0.06] : warn && q.sea ? [0.55, 0.86, 0.95] : base;
      p.push(q.x - dz / m * w, y, q.z + dx / m * w, q.x + dz / m * w, y, q.z - dx / m * w); c.push(...col, ...col); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('tint', new Float32BufferAttribute(c, 3)); g.setIndex(idx); const o = new Mesh(g, trailMat); o.renderOrder = 40; o.frustumCulled = false; return o;
  }
  function clearTrail() { for (const o of trailGroup.children.slice()) { trailGroup.remove(o); o.geometry.dispose(); } trailKey = ''; }
  const R = () => window.GAME_RULES;
  // Yol bölümünde hat yolun kendisidir: renkleri (sarı/kırmızı/mavi) ilk görevde anında, sonrakilerde denetimden sonra görünür.
  function drawTrail(S, q) {
    let path = q.job === 'rota' || q.job === 'kervan' ? S.ans.track : q.job === 'akarsu' ? S.ans.path : [], live = S.qi === 0 || S.step === 'landed' || S.demo;
    if (S.step === 'landed' && !S.err && (q.job === 'rota' || q.job === 'kervan')) path = []; // yol kurulunca sarı plan şeridi kalkar
    const key = [W, q.id, path.length, path.at(-1), S.step, live].join();
    if (key === trailKey) return; clearTrail(); trailKey = key; if (path.length < (q.job === 'akarsu' || S.step !== 'fly' ? 2 : 1)) return;
    if (q.job === 'rota' || q.job === 'kervan') { trailGroup.add(ribbonMesh(R().paint(W, L.line(W, path), q.build), [0.98, 0.84, 0.42], live, 2.6));
      if (S.step === 'fly') { const [x, z] = path.at(-1), ring = Array.from({ length: 25 }, (_, i) => ({ x: x + cos(i / 24 * PI * 2) * 9, z: z + sin(i / 24 * PI * 2) * 9, steep: 0 })); trailGroup.add(ribbonMesh(ring, [1, 1, 1], false, 2)); } } // uç halkası: parmak buradan tutar
    else for (let i = 1; i < path.length; i++) trailGroup.add(ribbonMesh(L.straight(W, path[i - 1], path[i]), [0.3, 0.72, 0.92], false));
  }
  // Uçuş izi: geçtiği yerin ölçüsü yere yazılır (sarı: az eğimli, kırmızı: dik, mavi: su).
  function clearFlown() { flown = []; if (flownMesh) { flownGroup.remove(flownMesh); flownMesh.geometry.dispose(); flownMesh = null; } }
  function record() {
    const last = flown.at(-1); if (last && hypot(last.x - pos.x, last.z - pos.z) < 9) return;
    const sx = -sin(vel.yaw) * 6, sz = -cos(vel.yaw) * 6, h1 = max(0, land.y(pos.x + sx, pos.z + sz)), h0 = max(0, land.y(pos.x - sx, pos.z - sz));
    flown.push({ x: pos.x, z: pos.z, steep: atan2(abs(h1 - h0), 12) * 57.3, water: overWater(pos.x, pos.z) }); if (flown.length > 110) flown.shift();
    if (flown.length < 2) return; if (flownMesh) { flownGroup.remove(flownMesh); flownMesh.geometry.dispose(); } flownMesh = ribbonMesh(flown, [0.98, 0.86, 0.45], true, 1.5); flownGroup.add(flownMesh);
  }
  const overWater = (x, z) => land.y(x, z) < 0 || L.WORLDS[W].rivers.some((r) => { const q = L.near(r.line, x, z); return q.d < q.w; });
  // Sırta doğru giderken rüzgâr karşıdan eser (yavaşlatır, yükseltir); güneşli alçak düzlükte sıcak hava taşır.
  function airAt() {
    const g = max(0, land.y(pos.x, pos.z)), ahead = max(0, land.y(pos.x - sin(vel.yaw) * 42, pos.z - cos(vel.yaw) * 42));
    if (ahead - g > 13) return 'sirt'; return g < 60 && land.slope(pos.x, pos.z, 12) < 0.06 && !overWater(pos.x, pos.z) && sin(pos.x * 0.021) + cos(pos.z * 0.024) > 0.7 ? 'sicak' : '';
  }
  // Ölçü etiketi: defter sonucunda yerin üstüne yazılır.
  function spotTag(spot, text) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(64, 64, 56, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = '#b5521f'; x.stroke(); x.fillStyle = '#3a2115'; x.font = '700 76px "Atkinson Hyperlegible Next", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 64, 68);
    const mat = new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { m: { value: new CanvasTexture(c) } }, vertexShader: 'varying vec2 U;void main(){U=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);float s=max(7.,-p.z*.055);p.xy+=position.xy*s;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform sampler2D m;varying vec2 U;void main(){vec4 c=texture2D(m,U);if(c.a<.02)discard;gl_FragColor=c;}' });
    const o = new Mesh(discGeo, mat); o.position.set(spot[0], max(0, land.y(...spot)) + 20, spot[1]); o.renderOrder = 95; o.frustumCulled = false; tagGroup.add(o);
  }
  // Tahmin harfi: üstünde yağmur ölçeği; bulut geçtikçe dolar. Seçilen harf turuncudur.
  function gaugeTag(spot, letter, chosen) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'), tex = new CanvasTexture(c);
    const draw = (level) => { x.clearRect(0, 0, 128, 256);
      x.fillStyle = '#ffffffee'; x.beginPath(); x.roundRect(38, 6, 52, 122, 16); x.fill(); x.save(); x.clip(); x.fillStyle = '#2f8fd8'; x.fillRect(38, 128 - 122 * level, 52, 122 * level); x.restore(); x.lineWidth = 7; x.strokeStyle = '#17303c'; x.beginPath(); x.roundRect(38, 6, 52, 122, 16); x.stroke();
      x.fillStyle = chosen ? '#ffb23f' : '#fff6dc'; x.beginPath(); x.arc(64, 192, 56, 0, 7); x.fill(); x.lineWidth = chosen ? 13 : 9; x.strokeStyle = chosen ? '#7a2d0c' : '#b5521f'; x.stroke(); x.fillStyle = '#3a2115'; x.font = '700 76px "Atkinson Hyperlegible Next", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(letter, 64, 196); tex.needsUpdate = true; };
    draw(0);
    const mat = new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { m: { value: tex } }, vertexShader: 'varying vec2 U;void main(){U=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);float s=max(9.,-p.z*.07);p.xy+=vec2(position.x,position.y*2.+.5)*s;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform sampler2D m;varying vec2 U;void main(){vec4 c=texture2D(m,U);if(c.a<.02)discard;gl_FragColor=c;}' });
    const o = new Mesh(discGeo, mat); o.position.set(spot[0], max(0, land.y(...spot)) + 20, spot[1]); o.renderOrder = 95; o.frustumCulled = false; tagGroup.add(o); return draw;
  }
  function rainGauges() {
    for (const g of gauges) { const level = Math.round(g.full * (flew ? cl((flew.k - g.at + 6) / 10) : g.done ? 1 : 0) * 30) / 30; if (flew && flew.over) g.done = true; if (level !== g.shown) { g.shown = level; g.draw(level); } }
  }
  function clearTags() { gauges = []; for (const o of tagGroup.children.slice()) { tagGroup.remove(o); o.material.uniforms.m.value.dispose(); o.material.dispose(); } }
  function tag(place, text) {
    const c = document.createElement('canvas'); c.width = 420; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#fff6dcf2'; x.beginPath(); x.roundRect(4, 4, 412, 88, 24); x.fill(); x.lineWidth = 7; x.strokeStyle = '#b5521f'; x.stroke(); x.fillStyle = '#3a2115'; x.font = '700 44px "Atkinson Hyperlegible Next", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 210, 50, 390);
    const mat = new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { m: { value: new CanvasTexture(c) } }, vertexShader: 'varying vec2 U;void main(){U=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);float s=max(9.,-p.z*.095);p.xy+=position.xy*vec2(s*3.4,s*.78);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform sampler2D m;varying vec2 U;void main(){vec4 c=texture2D(m,U);if(c.a<.02)discard;gl_FragColor=c;}' });
    const o = new Mesh(discGeo, mat), [px, pz] = L.at(W, place); o.position.set(px, max(0, land.y(px, pz)) + 26, pz); o.renderOrder = 95; o.frustumCulled = false; tagGroup.add(o);
  }
  // Yerleri hepsiyle gösteren bakış: denizden içeri, tepeden.
  function framing(places, tight = false, side = 0) {
    const pts = places.map((p) => (Array.isArray(p) ? p : L.at(W, p))), xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const r = max(tight ? 55 : 90, hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) / 2), D = min(560, r * 1.55 + 25), sea = side || L.WORLDS[W].seaSide;
    const y0 = max(0, land.y(cx, cz)); let top = y0; for (const [x, z] of pts) top = max(top, land.y(x, z));
    return { at: V(cx, y0 * 0.5 + top * 0.3, cz + sea * D * 0.08), from: V(cx + D * 0.12, top + D * 0.82, cz + sea * D * 0.92), bird: [cx, cz + sea * D * 0.25] };
  }
  // Yol çizerken kamera yukarıda ve sabittir: bütün duraklar panellerin arasında görünür, ekrandaki yön haritadaki yöndür.
  // Yol, parmağın yerde çizdiği izdir; Alaz'ın dönüşü hatta karışmaz.
  let roadBox = null, roadKey = '', roadPins = [], pad = { l: 0, t: 0, r: 0, b: 0 }, pen = null;
  const ray = V(), flat = (x, z) => max(0, land.y(x, z));
  function cast(px, py) {
    ray.set(px / cw * 2 - 1, 1 - py / ch * 2, 0.5).unproject(cam).sub(cam.position).normalize(); let a = 0;
    for (let b = 6; b < 2600; a = b, b += 6) { if (cam.position.y + ray.y * b > flat(cam.position.x + ray.x * b, cam.position.z + ray.z * b)) continue; for (let k = 0; k < 8; k++) { const m = (a + b) / 2; if (cam.position.y + ray.y * m > flat(cam.position.x + ray.x * m, cam.position.z + ray.z * m)) a = m; else b = m; } return [cam.position.x + ray.x * b, cam.position.z + ray.z * b]; }
    return null;
  }
  const onScreen = (x, z) => { const v = V(x, flat(x, z), z).project(cam); return [(v.x + 1) / 2 * cw, (1 - v.y) / 2 * ch]; };
  function frameRoad() {
    const pts = roadPins.map((p) => L.at(W, p)), at = V(pts.reduce((a, p) => a + p[0], 0) / pts.length, 0, pts.reduce((a, p) => a + p[1], 0) / pts.length); at.y = flat(at.x, at.z);
    const keep = [cam.position.clone(), cam.quaternion.clone(), cam.fov], rect = { l: pad.l + 46, t: pad.t + 46, r: cw - pad.r - 46, b: ch - pad.b - 34 };
    const place = (D) => { cam.fov = 46; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); cam.position.set(at.x, at.y + D * 0.96, at.z + D * 0.28); cam.lookAt(at); cam.updateMatrixWorld(); };
    const bounds = () => { const s = pts.map(([x, z]) => onScreen(x, z)), xs = s.map((q) => q[0]), ys = s.map((q) => q[1]); return { l: min(...xs), r: max(...xs), t: min(...ys), b: max(...ys) }; };
    let D = 300;
    for (let round = 0; round < 5; round++) {
      let lo = 90, hi = 1500; for (let k = 0; k < 14; k++) { D = (lo + hi) / 2; place(D); const q = bounds(); if (q.r - q.l <= rect.r - rect.l && q.b - q.t <= rect.b - rect.t) hi = D; else lo = D; }
      D = hi; place(D); const q = bounds(), a = cast((q.l + q.r) / 2, (q.t + q.b) / 2), b = cast((rect.l + rect.r) / 2, (rect.t + rect.b) / 2); if (a && b) { at.x += a[0] - b[0]; at.z += a[1] - b[1]; at.y = flat(at.x, at.z); }
    }
    place(D); roadBox = { at: at.clone(), from: cam.position.clone() };
    cam.position.copy(keep[0]); cam.quaternion.copy(keep[1]); cam.fov = keep[2]; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  const drawing = () => road && !dest;
  // Kamerayı bekletmeden yerine koyar (ilk kare ve denemeler).
  function settleRoad() { if (!roadBox) frameRoad(); camPos.copy(roadBox.from); look.copy(roadBox.at); cam.position.copy(camPos); cam.fov = 46; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); cam.lookAt(look); cam.updateMatrixWorld(); }
  // Parmak: uçtaki işaretten ya da çizilmiş hattın üstünden tutulur; sürüklendikçe hat uzar, geri gidince silinir.
  function follow() { // 12 birimlik adımlar; adım suya düşüp ilerlemiyorsa parmağa doğru daha uzağı denenir (karşı kıyıya köprü)
    for (let k = 0; k < 60; k++) { const last = lastS.ans.track.at(-1), d = hypot(pen[0] - last[0], pen[1] - last[1]); if (d < 11) break; const go = (n) => { const s = min(1, n / d); return onTrack(last[0] + (pen[0] - last[0]) * s, last[1] + (pen[1] - last[1]) * s); }; if (![12, 26, 42, 60, 80].some((n) => (n === 12 || n - 14 < d) && go(n))) break; } }
  // Sürükleyemeyen için: hattın ucuna yakın araziye kısa dokunuş, oraya kadar düz bir parça (aynı eğim kuralı)
  function tap(px, py) {
    const hit = cast(px, py), last = lastS?.ans.track.at(-1); if (!hit || !last) return null;
    if (hypot(hit[0] - last[0], hit[1] - last[1]) > 90) return 'far';
    pen = [...hit]; follow(); pen = null; return 'ok';
  }
  function draw(px, py, phase) {
    if (phase === 'cancel') { pen = null; return false; }
    if (!drawing() || !land) { pen = null; return false; }
    const S = lastS, track = S.ans.track; if (!track?.length) return false;
    const hit = cast(px, py);
    if (phase === 'up') { const was = !!pen; if (pen && hit) { pen = [...hit]; follow(); } pen = null; return was; } // parmak kalkınca çizgi parmağın bıraktığı yere yetişir
    if (!hit) return !!pen;
    if (phase === 'down') {
      const d = (p) => { const [u, v] = onScreen(p[0], p[1]); return hypot(u - px, v - py); };
      if (d(track.at(-1)) < 64) pen = [...track.at(-1)];
      else { let best = -1, m = 30; track.forEach((p, i) => { const q = d(p); if (q < m) { m = q; best = i; } }); if (best < 0) return false; onTrack(track[best][0], track[best][1], true); pen = [...lastS.ans.track.at(-1)]; }
      return true;
    }
    if (!pen) return false;
    pen = [pen[0] + (hit[0] - pen[0]) * 0.6, pen[1] + (hit[1] - pen[1]) * 0.6];
    follow();
    return true;
  }
  function free(o) { o.traverse((q) => q.geometry?.dispose()); }
  async function setWorld(w, sites, start = true) {
    const l = await getLand(w); if (disposed) return; W = w; land = l;
    if (stage) { scene.remove(stage); endSkies(); ground.dispose(); trees.dispose(); weather.dispose(); weatherKey = ''; live.forEach((b) => b.dispose()); live = []; trees = null; }
    lib.u.season.value = L.WORLDS[w].season; stage = new Group(); scene.add(stage); ground = createGround(l, lib, tier); stage.add(ground.group); weather = createWeather(stage, land, L, ground.u); mark('zemin'); await rest(); if (W !== w) return;
    const S = L.WORLDS[w].sites; trees = createTrees(l, makeTrees, tier, Object.entries(S).map(([k, [x, z]]) => [x, z, { ova: 60, delta: 56, plato: 52, yamac: 58, dag: 40, koy: 34, vadi: 34 }[F(k)]])); stage.add(trees.group); mark('orman');
    markGroup = null; clearTrail(); clearFlown(); clearTags(); stage.add(trailGroup, flownGroup, tagGroup); placeMarks(sites); const st = L.WORLDS[w].start;
    if (start) { pos.set(st.x, st.y, st.z); vel.yaw = st.yaw; vel.turn = 0; camSnap = true; }
  }
  function placeMarks(sites) {
    const l = land, w = W; if (markGroup) stage.remove(markGroup); markGroup = new Group(); stage.add(markGroup);
    marks = sites.map((s, i) => { const [x, z] = L.at(w, s), g = new Group(), y = max(0, l.y(x, z)); g.position.set(x, y, z); const b = new Mesh(beamGeo, beamMat), d = new Mesh(discGeo, discs[i]); d.position.y = 58; d.renderOrder = 90; d.frustumCulled = false; b.renderOrder = 80; g.add(b, d); markGroup.add(g); return { s, g, b, d, n: i, x, y, z }; });
    gold = []; let q = 11 + w * 5; const rnd = () => (q = (Math.imul(q, 1664525) + 1013904223) >>> 0) / 4294967296;
    const feather = (x, z, up) => { const o = new Mesh(fGeo, lib.M.glow); o.position.set(x, max(4, l.y(x, z)) + up + rnd() * 6, z); o.userData.p = rnd() * 6; markGroup.add(o); gold.push(o); };
    for (const m of marks) for (let k = 0; k < 2; k++) { const t = 0.45 + k * 0.2; feather(mix(20, m.x, t) + 26 * sin(k * 2 + m.x), mix(0, m.z, t) + 26 * cos(k * 2 + m.z), 30); }
    const river = L.WORLDS[w].rivers[0].line; for (let i = 6; i < river.length; i += 7) feather(river[i][0], river[i][1], 27); // akarsu boyunca iz
  }
  const plotsRefresh = () => { const p = ground.u.plots.value, g = ground.u.grow.value; g.fill(0); let i = 0; for (const b of live.slice().reverse()) { b.slot = []; for (const q of b.plots) if (i < 8) { p[i].set(q[0], q[1], q[2], q[3]); g[i] = b.k; b.slot.push(i++); } } };
  const buildKey = (b) => b.key || b.site, buildSig = (b) => [buildKey(b), b.build, b.data?.join('>')].join('~');
  function addBuild(item, instant) { const b = builds.make(item.build, W, land, item.site, item.data, item.cargo); b.k = instant ? 1 : 0; b.sig = buildSig(item); b.road = item.build === 'karayolu' || item.build === 'rayli'; b.at0 = f.time + 0.5; b.group.scale.y = instant ? 1 : 0.001; stage.add(b.group); live.push(b); if (b.cut) trees.cut(b.cut); plotsRefresh(); }

  // Çizim görünümünde durak numaraları yere yakındır (parmak yeri gösterir); eski işlerin yolları yeni cevapla karışmasın diye gizlenir.
  function marksFor(low) { for (const m of marks) { m.d.position.y = low ? 14 : 58; m.b.scale.y = low ? 0.2 : 1; } hero.scale.setScalar(low ? heroScale * 1.5 : heroScale); }
  function hideRoads(S, q) {
    const line = q?.job === 'rota' || q?.job === 'kervan', newest = line && S.step === 'landed' && !S.err && S.built.length ? buildSig(S.built.at(-1)) : null;
    for (const b of live) b.group.visible = !(line && b.road && b.sig !== newest);
  }
  let erodeTo = null, job = false, taskKey = '', last = { w: -1, step: '', at: null, built: '' };
  // Yol döşenince birkaç saniye yol üstünde gidilir (atlanabilir; az hareket seçiliyse hiç başlamaz).
  let ride = null, rideKey = '';
  function stopRide() { if (!ride) return; ride.b.ride(null); ride = null; onRide(false); }
  function rideAlong(S, q) {
    const key = (q?.job === 'rota' || q?.job === 'kervan') && S.step === 'landed' && !S.err && !S.demo && S.built.length ? [q.id, buildSig(S.built.at(-1))].join() : '';
    if (key === rideKey) return; rideKey = key; stopRide(); if (!key || reduced || fast) return;
    const b = live.find((x) => x.sig === buildSig(S.built.at(-1))); if (!b?.ride) return;
    b.k = 1; b.group.scale.y = 1; ride = { b, t: 0, at: b.ride(0) }; onRide(true);
  }
  async function sync(S, instant = false, hidden = () => false) {
    instant ||= fast; last.step = S.step; job = !!window.GAME_RULES.cur(S)?.job; // işlerde sonuç daha geniş açıdan izlenir
    const key = S.sites.join();
    if (S.w !== W) { last.sites = key; busy = setWorld(S.w, S.sites); await busy; busy = null; last.built = ''; if (S.w !== W) return; instant = true; }
    if (last.sites !== key) { last.sites = key; placeMarks(S.sites); }
    const mine = S.built.filter((b) => b.w === W), keep = new Map(mine.map((b) => [buildSig(b), b])), sig = [...keep.keys()].join();
    if (sig !== last.built) { for (const b of live.slice()) if (!keep.has(b.sig)) { stage.remove(b.group); b.dispose(); live.splice(live.indexOf(b), 1); } for (const [k, b] of keep) if (!live.some((q) => q.sig === k)) addBuild(b, instant); plotsRefresh(); last.built = sig; }
    const mk = S.step === 'fly'; for (const m of marks) { m.g.visible = mk; const on = !hidden(m.s); const q2 = window.GAME_RULES.cur(S), end = q2?.ends?.indexOf(m.s) ?? -1, letter = end < 0 ? '' : q2.job === 'kervan' ? (end ? 'P' : '') : 'AB'[end]; m.d.material = on ? letters[letter] || discs[m.n] : unlit; m.b.material = on ? beamMat : dimMat; }
    const q = window.GAME_RULES.cur(S);
    if (q?.job) {
      drawTrail(S, q);
      const key = [W, q.id, S.demo, S.sites.join()].join(), answer = () => q.job === 'rota' || q.job === 'kervan' ? [...q.ends, ...S.ans.track] : q.job === 'akarsu' ? q.seq.length > 1 ? q.seq : [q.seq[0], ...q.pins] : [S.landed, q.site, ...Object.values(S.ans.put)].filter(Boolean);
      const up = q.job === 'rota' || q.job === 'kervan' ? 1 : 0; // yol işinde bakış hep güneyden: kuzey yukarıda
      if (S.step === 'intro') frameBox = framing(S.sites, false, up);
      else if (S.step === 'fly') {
        frameBox = null;
        if (taskKey !== key) { // yeni görev: Alaz başlangıç ucunda ya da yerlerin yakınında, onlara dönük
          const c = framing(S.sites), [cx, cz] = [c.at.x, c.at.z], [bx, bz] = q.job === 'rota' ? L.at(W, q.ends[0]) : c.bird;
          pos.set(bx, max(0, land.y(bx, bz)) + 24, bz); vel.yaw = atan2(bx - cx, bz - cz); vel.turn = 0; site = q.job === 'rota' ? q.ends[0] : null; left = site; mode = 'free'; camSnap = true; clearFlown(); }
      } else {
        frameBox = !S.err ? framing(answer(), true, up) : S.why?.kind === 'line' ? framing([S.why.at, S.why.to], true, up) : null; later = null;
        // yapılan yapı yakından gösterilir; barajda önce göl, sonra toprağı azalan yer
        const mouth = live.findLast((b) => b.look);
        if (!S.err && mouth && S.built.at(-1)?.build === 'tunel') { const [mx, mz, ux, uz] = mouth.look, y = land.y(mx, mz); frameBox = { from: V(mx + ux * 58 + uz * 14, y + 30, mz + uz * 58 - ux * 14), at: V(mx, y + 6, mz) }; } // ağza karşıdan bakış
        if (!S.err && S.built.at(-1)?.build === 'dalgakiran') { const f = live.findLast((b) => b.focus); if (f) frameBox = framing(f.focus, true); }
        if (!S.err && q.build === 'baraj') { frameBox = framing([q.site, S.ans.put['x.gol']], true); later = { t: 4.5, box: framing([S.ans.put['x.azalan']], true) }; } }
      if (q.job !== 'bulut') clearTags();
      if (S.step === 'landed' && q.job === 'defter' && !S.demo) { frameBox.from.sub(frameBox.at).multiplyScalar(1.3).add(frameBox.at); frameBox.at.z -= L.WORLDS[W].seaSide * 34; /* etiketler üst panelin altında kalmasın */ const claim = q.claims[S.err ? S.why.tok : q.on[0]], places = R().claimPins(claim); for (const p of places) { const m = L.measure(W, ...L.at(W, p)); tag(p, `${R().claimPins(claim).length > 1 ? (S.sites.indexOf(p) + 1) + ': ' : ''}${(max(0, Math.round(m.h * 2) * 10)).toLocaleString('tr-TR')} m · ${{ flat: 'düz', gentle: 'az eğimli', steep: 'dik' }[L.slopeWord(m.slope)]}`); } frameBox = framing(places, true); }
      if (S.step !== 'landed') later = null; else clearFlown();
      taskKey = key;
    } else { frameBox = S.step === 'intro' && S.li === 3 ? framing(S.sites) : null; taskKey = ''; clearTrail(); clearFlown(); clearTags(); }
    if (q?.job === 'bulut' && S.step === 'fly' && !R().guessing(S, q) && (S.ans.guess == null || Object.keys(S.ans.put).length)) clearTags(); // A, B, C kart konana dek kalır
    skies(S, q, instant);
    lastS = S; jobFly = !!q?.job && S.step === 'fly'; road = jobFly && (q.job === 'rota' || (q.job === 'kervan' && !!S.ans.load));
    if (road) { const k = [W, q.id, S.demo].join(); if (k !== roadKey) { roadKey = k; roadPins = S.sites.slice(); roadBox = null; pen = null; } } else { roadKey = ''; roadBox = null; pen = null; }
    marksFor(road); hideRoads(S, q); rideAlong(S, q);
    dest = jobFly && S.at && S.there !== S.at ? S.at : null;
    ground.u.mapK.value = road && !dest ? 1 : 0; // yamaç ve düzlük boyaması yalnız çizim görünümünde
    // Toprağı azalan kıyı yavaşça çekilir.
    erodeTo = q?.job === 'etki' && S.step === 'landed' && !S.err && q.put['x.azalan'] ? q.put['x.azalan'][0] : null;
    if (erodeTo) { const [x, z] = L.at(W, erodeTo); ground.u.erode.value.set(x, z + L.WORLDS[W].seaSide * 26, 78, eroded);
      // eski kıyı çizgisi: aşınmadan önce denizin başladığı yer
      const s = L.WORLDS[W].seaSide, shore = []; for (let dx = -78; dx <= 78; dx += 6) { let d = -60; while (d < 110 && L.height(W, x + dx, z + s * d) > 0) d += 2; if (d < 110) shore.push({ x: x + dx, z: z + s * (d - 2), steep: 0, water: false }); }
      if (shore.length > 1) trailGroup.add(ribbonMesh(shore, [1, 1, 1], false, 0.9)); }
    if (jobFly) {
      const jump = (s) => { const m = marks.find((x) => x.s === s); pos.set(m.x + 40, m.y + 24, m.z + 20); vel.yaw = atan2(40, 20); camSnap = true; };
      if (dest) { takeoff(); site = dest; left = null; if (instant) { jump(dest); mode = 'goto'; const at = dest; dest = null; setTimeout(() => onArrive(at), 0); } else if (easy) { if (mode !== 'steer') mode = 'goto'; } else if (mode !== 'steer') mode = 'free'; }
      else if (S.at) { const m = marks.find((x) => x.s === S.at); if (instant && (site !== S.at || hypot(m.x - pos.x, m.z - pos.z) > 90)) jump(S.at); else if (hypot(m.x - pos.x, m.z - pos.z) > 90 && site !== S.at) jump(S.at); site = S.at; if (mode !== 'steer') mode = road ? 'free' : 'goto'; } // yol çizerken Alaz hattın ucunda bekler
      else if (mode !== 'free' && mode !== 'steer') { takeoff(); site = null; mode = 'free'; }
    } else {
    if (S.step === 'landed') { if (mode !== 'land' && mode !== 'perch' || site !== S.landed) landAt(S.landed, !S.err, instant); if (S.why?.kind === 'line') ground.u.cut.value.set(...S.why.at, ...S.why.to); }
    else if (S.step === 'fly') { if (S.at) { if (mode !== 'goto' && mode !== 'steer' || site !== S.at) { takeoff(); site = S.at; mode = 'goto'; if (instant) { const m = marks.find((q) => q.s === site); pos.set(m.x + 52, m.y + 34, m.z); vel.yaw = 0; camSnap = true; } } } else if (mode !== 'free' && mode !== 'steer') { takeoff(); site = null; mode = 'free'; left = marks.find((m) => hypot(m.x - pos.x, m.z - pos.z) < 60)?.s ?? null; } }
    else { takeoff(); site = null; mode = 'tour'; tourA = 0; }
    }
    ground.u.aim.value.w = 0; if (S.step !== 'landed') cutTo = 0;
  }
  // Bulut deneyi (14. bölüm): tahmin işaretleri, tek deneme bulutu (yandan, bulutla birlikte izlenir), sonuçta bütün bulutlar, bahçe ve harman.
  function endSkies() { if (level) { level(); level = null; trees?.reseat(seated); } weather?.clear(); outcome?.dispose(); outcome = null; flew = null; shots = []; if (spotsNow.length) clearTags(); spotsNow = []; scenes = []; if (ground) ground.u.clearK.value = 0; }
  function skies(S, q, instant) {
    const bulut = q?.job === 'bulut' && (S.step === 'fly' || S.step === 'landed'), all = bulut && S.step === 'landed', one = bulut && S.step === 'fly' && S.ans.cloud, guess = bulut && S.step === 'fly' && R().guessing(S, q);
    ground.u.rainK.value = bulut ? 1 : 0;
    const next = bulut ? [W, q.id, S.demo, S.qi, all ? 'all' : one || (guess ? 'guess' : '')].join() : '';
    if (next === weatherKey) return; weatherKey = next; endSkies(); if (!bulut) return;
    const still = instant || reduced || fast, sea = L.WORLDS[W].seaSide, around = q.pins.map((p) => [...L.at(W, p), 36]);
    trees.cut(around); weather.keep(around); // işin yerleri ağaçsızdır: kuş, bahçe ve tarla görünür
    let span = null;
    const probeLine = () => { const p = R().probe(q), order = R().guessOrder(S); spotsNow = order.map((k) => p.spots[k]); clearTags();
      const path = L.cloud(W, ...L.at(W, p.pin), q.wind).path, near = ([x, z]) => path.reduce((b, s, i) => (hypot(s.x - x, s.z - z) < hypot(path[b].x - x, path[b].z - z) ? i : b), 0), ix = p.spots.map(near), most = max(...ix.map((i) => path[i].rain), 0.01);
      span = { from: max(0, ix[0] - 8), to: min(path.length - 1, ix[2] + 8), seconds: 10 };
      gauges = order.map((k, i) => ({ draw: gaugeTag(spotsNow[i], 'ABC'[i], S.ans.guess === k), at: ix[k], full: max(0.08, path[ix[k]].rain / most * 0.94), shown: 0, done: false }));
      return fitted(p.spots, L.heading(W, q.wind)); };
    if (guess) shots = [{ box: probeLine(), until: Infinity }]; // üç nokta yol üstünde; yandan bakılır
    if (one) { // bulut geçerken kamera oynamaz: üç harf de ekranda kalır
      const box = !S.demo && S.ans.guess != null ? probeLine() : null, o = weather.send(...L.at(W, one), W, q.wind, 34, still, box ? span : null);
      if (still) for (const g of gauges) g.done = true;
      if (!still) { flew = o; if (box) shots = [{ box, until: Infinity }]; } else if (box) shots = [{ box, until: Infinity }]; }
    if (all) {
      const wet = 'u.bahce', dry = q.tok.find((t) => t !== wet), at = (tok) => L.at(W, S.ans.put[tok]), rain = (tok) => L.rain(W, ...at(tok), q.wind);
      // Sahne, iğnenin kendisine kurulur: arazi orada seki yapılır. Ancak iğnenin dibi suysa en yakın kuru yere kayar;
      // yeni yer aynı yağış sözünü taşır ve yüksekliği iğneninkine olabildiğince yakındır.
      const seat = ([x, z], r1, taken) => {
        const word = L.rainWord(L.rain(W, x, z, q.wind)), h0 = land.y(x, z); let best = [x, z], score = Infinity;
        for (let d = 0; d <= 180 && d < score; d += 6) for (let k = 0; k < (d ? 24 : 1); k++) {
          const px = x + cos(k * PI / 12) * d, pz = z + sin(k * PI / 12) * d;
          if (max(abs(px), abs(pz)) > 540 || L.WORLDS[W].rivers.some((r) => { const n = L.near(r.line, px, pz); return n.d < n.w + r1; }) || taken.some((o) => hypot(px - o.at[0], pz - o.at[1]) < r1 + o.r1 + 6)) continue;
          const hs = [land.y(px, pz)]; for (const r of [r1 / 2, r1]) for (let i = 0; i < 16; i++) hs.push(land.y(px + cos(i * PI / 8) * r, pz + sin(i * PI / 8) * r));
          if (min(...hs) <= 0.8) continue;
          const v = d + abs(hs[0] - h0) * 4 + max(0, max(...hs) - min(...hs) - 30) * 4 + (L.rainWord(L.rain(W, px, pz, q.wind)) === word ? 0 : 1000);
          if (v < score) { score = v; best = [px, pz]; }
        }
        return best;
      };
      const items = [{ tok: wet, kind: 'garden', side: sea, state: { bol: 2, orta: 1, az: 0 }[L.rainWord(rain(wet))] },
        { tok: dry, kind: dry === 'u.kanal' ? 'canal' : 'floor', side: sea, state: rain(dry) > 0.095 ? 'mud' : L.measure(W, ...at(dry)).slope > 5 ? 'slope' : 'dry' }];
      items.forEach((it, i) => { it.r1 = { garden: 27, floor: 26, canal: 41 }[it.kind]; it.r2 = min(it.r1 * 3, it.r1 + 55); it.at = seat(at(it.tok), it.r1, items.slice(0, i)); it.level = land.y(...it.at); });
      // duvar: sekinin kenarında, arazinin gerçekten alçaldığı yaylarda
      for (const it of items) { const rim = it.r1 + (tier > 0 ? 3.5 : 6.5), n = Math.round(rim * 2 * PI / 2.3); it.wall = [...Array(n).keys()].map((k) => [it.at[0] + cos(k / n * 2 * PI) * rim, it.at[1] + sin(k / n * 2 * PI) * rim]).filter(([px, pz]) => { const out = land.y(it.at[0] + (px - it.at[0]) * 1.3, it.at[1] + (pz - it.at[1]) * 1.3); return it.level - out > 2.5 && land.y(px, pz) > 0.8; }); }
      seated = items.map((it) => [it.at[0], it.at[1], it.r2 + 6]); level = ground.terrace(items.map((it) => ({ x: it.at[0], z: it.at[1], r1: it.r1, r2: it.r2, level: it.level })));
      if (S.why?.tok) items.sort((a, b) => (b.tok === S.why.tok) - (a.tok === S.why.tok)); // yanlış olan önce gösterilir
      const close = ([x, z]) => { const y = max(0, land.y(x, z)), up = max(y, land.y(x, z + sea * 45), land.y(x, z + sea * 80)); return { from: V(x - sea * 13, up + 58, z + sea * 58), at: V(x - sea * 14, y + 2, z) }; };
      // iki sahne sırayla gösterilir; hangi sahnenin göründüğünü kart belirler (show)
      scenes = items.map((it) => ({ tok: it.tok, at: it.at, box: close(it.at), label: S.sites.indexOf(S.ans.put[it.tok]) + 1 }));
      const clearing = scenes.flatMap(({ at: [x, z] }) => [[x, z, 50], [x - sea * 6, z + sea * 26, 34], [x - sea * 13, z + sea * 52, 34]]); // sahne ve kameranın görüş yolu
      trees.cut(clearing); trees.reseat(seated); weather.keep([...items.map((it) => it.at), ...clearing]);
      for (const p of q.pins) weather.send(...L.at(W, p), W, q.wind, 150, still);
      outcome = createOutcome(stage, land, lib.M.plain, items, still, greenTrees); wideScene(q); if (S.err == null && still) yearsView(q, true, S);
    }
  }
  // Bahçe ve "yıllar sonra" ağaçları, sonbahar renkli dünyada da yeşildir.
  const summer = { value: 0 }, greenTrees = (g, list, far) => { makeTrees(g, list, far); g.traverse((o) => { if (!o.material?.uniforms?.season) return; const m = o.material.clone(); m.uniforms = { ...o.material.uniforms, season: summer }; o.material = m; }); };
  const numberTags = (list) => { clearTags(); for (const s of list) spotTag(s.at, String(s.label)); };
  function wideScene(q) { shots = [{ box: wide(q.pins), until: Infinity }]; numberTags(scenes); ground.u.clearK.value = 0; }
  // Yıllar sonra: yeşeren yamaçla sararan ardının sınırına yakından, yandan bakılır; pus kalkar, ağaçlar ve ürün büyür.
  function yearsView(q, now, S = lastS) { // ilk çizimde lastS henüz boştur: kayıt çağırandan gelir
    const put = S.ans.put, path = (tok) => L.cloud(W, ...L.at(W, put[tok]), q.wind), garden = path('u.bahce'), p = garden.path;
    let crest = garden.here; for (let i = garden.here; i < min(p.length, garden.here + 60); i++) { if (p[i].h > p[crest].h) crest = i; if (i > garden.here && L.rainWord(p[i].rain) === 'az') break; }
    let dryAt = -1; for (let i = crest; i < min(p.length, crest + 30) && dryAt < 0; i++) if (L.rainWord(p[i].rain) === 'az') dryAt = i;
    const home = scenes.find((s) => s.tok === 'u.bahce').at, centre = dryAt < 0 ? home : [home[0] * 0.6 + p[dryAt].x * 0.4, home[1] * 0.6 + p[dryAt].z * 0.4], [x, z] = centre, y = max(0, land.y(x, z)), [sx, sz] = viewSide(garden.dir);
    const far = max(1, hypot(home[0] - x, home[1] - z) / 100); ground.u.clearK.value = 1; clearTags(); shots = [{ box: clearView(V(x + sx * 150 * far, y + 105 * far, z + sz * 150 * far), V(x, y * 0.7, z)), until: Infinity, years: true }];
    weather.season(W, q.wind, now, centre, greenTrees); outcome?.replay();
  }
  // Yandan bakış yönü: rüzgâra dik. Denizden gelen bulutta doğudan, yan rüzgârda deniz tarafından bakılır.
  const viewSide = ([dx]) => (dx ? [0, L.WORLDS[W].seaSide] : [1, 0]);
  // A, B, C yandan bakışta panellerin arasındaki boş alana sığacak biçimde ölçülerek yerleştirilir: hiçbir harf örtülmez.
  const probeCam = new PerspectiveCamera(56, 1.6, 0.5, 2200);
  function fitted(spots, dir) {
    const [px, pz] = viewSide(dir), mean = (k) => spots.reduce((a, q) => a + q[k], 0) / 3, x = mean(0), z = mean(1), high = max(...spots.map(([a, b]) => max(0, land.y(a, b))));
    const c = canvas.getBoundingClientRect(), len = max(220, hypot(spots[2][0] - spots[0][0], spots[2][1] - spots[0][1]));
    const { l, t } = freeCorner(c); // altta bulutun kesiti, harflerin üstünde ölçek durur
    return fit(spots, V(px * len * 1.05, len * 0.6 + high * 0.6, pz * len * 1.05), V(x, high * 0.4, z), { l, t: t + 60, r: c.width - (c.width < 1300 ? 380 : 420), b: c.height - 210 });
  }
  // Sonuç görünümü: iki yer küçük haritanın, istek kutusunun ve sağdaki kartın arasında kalır.
  function wide(places) {
    const spots = places.map((p) => L.at(W, p)), b = framing(places), c = canvas.getBoundingClientRect(), { l, t } = freeCorner(c);
    return fit(spots, b.from.clone().sub(b.at), b.at, { l, t, r: c.width - 510, b: c.height - 60 }, 1); // sonuçta görüntü karta yer açmak için kaydırılır
  }
  function freeCorner(c) { const box = (id) => document.getElementById(id)?.getBoundingClientRect(), chart = box('chart'), top = box('request'); return { l: (chart?.width ? chart.right - c.left : 0) + 50, t: (top?.height ? top.bottom - c.top : 130) + 40 }; }
  function fit(spots, dirV, at, { l, t, r, b }, shift = 0) {
    const c = canvas.getBoundingClientRect();
    probeCam.fov = 46; probeCam.aspect = c.width / c.height; probeCam.setViewOffset(c.width, c.height, c.width * 0.11 * shift, c.height * 0.03 * shift, c.width, c.height); let from = at.clone().add(dirV), dist = 1;
    for (let n = 0; n < 14; n++) {
      from = at.clone().addScaledVector(dirV, dist); clearView(from, at); probeCam.position.copy(from); probeCam.lookAt(at); probeCam.updateMatrixWorld();
      const q = spots.map(([a, d]) => V(a, max(0, land.y(a, d)) + 20, d).project(probeCam)).map((p) => [(p.x + 1) / 2 * c.width, (1 - p.y) / 2 * c.height]), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
      const wide = (Math.max(...xs) - Math.min(...xs)) / (r - l), tall = (Math.max(...ys) - Math.min(...ys)) / (b - t), grow = max(wide, tall);
      if (grow > 1) dist *= min(1.35, grow * 1.03); else if (grow < 0.6 && dist > 0.75) dist *= 0.92;
      const focal = c.height / 2 / Math.tan(probeCam.fov * PI / 360), d = from.distanceTo(at), dx = (Math.min(...xs) + Math.max(...xs)) / 2 - (l + r) / 2, dy = (Math.min(...ys) + Math.max(...ys)) / 2 - (t + b) / 2;
      at.addScaledVector(V().setFromMatrixColumn(probeCam.matrixWorld, 0), dx * d / focal).addScaledVector(V().setFromMatrixColumn(probeCam.matrixWorld, 1), -dy * d / focal);
    }
    from = at.clone().addScaledVector(dirV, dist); clearView(from, at); return { from, at };
  }
  // Araya giren tepe görüşü kapatmasın: bakış çizgisi zeminin üstünde kalana dek kamera yükselir.
  function clearView(from, at) { for (let k = 0.15; k <= 1; k += 0.05) { const x = at.x + (from.x - at.x) * k, z = at.z + (from.z - at.z) * k, short = land.y(x, z) + 14 - (at.y + (from.y - at.y) * k); if (short > 0) from.y += short / k; } return { from, at }; }
  // Deneme bulutu yandan, bulutla birlikte ilerleyerek izlenir.
  function skyBox() {
    rainGauges();
    if (!flew && spotsNow.length && lastS?.step === 'fly' && (lastS.at || stick)) shots = []; // öğrenci uçmaya başladı: görüş Alaz'a döner
    if (flew) {
      if (flew.over) { // bulut geçti: bıraktığı iz bir süre yukarıdan gösterilir
        flew.after ??= f.time + 1.5;
        if (spotsNow.length) { if (f.time > flew.after) flew = null; } // harfler, ölçekler ve görüş öğrenci bir yer seçene dek kalır
        else if (f.time > flew.after) { const at = (i) => [flew.path[i].x, flew.path[i].z]; shots = [{ box: framing([at(flew.start), at(min(flew.path.length - 1, flew.here + 16))]), until: f.time + 4.5 }]; flew = null; } }
      if (flew && !shots.length) { const p = flew.cloud.position, g = max(0, land.y(p.x, p.z)), [px, pz] = viewSide(flew.dir); let from = g + 110; for (const d of [40, 80, 120]) from = max(from, land.y(p.x + px * d, p.z + pz * d) + 40); return clearView(V(p.x + px * 175, from, p.z + pz * 175), V(p.x, g * 0.6 + 14, p.z)); }
    }
    return shots.find((s) => f.time < s.until)?.box || null;
  }
  function takeoff() { if (mode !== 'land' && mode !== 'perch') return; flap = 1.4; vel.climb = 9; const c = V().copy(cam.position).sub(pos); vel.yaw = atan2(c.x, c.z) + 0.5; f.surge = 1; }
  function landAt(s, good, instant) { site = s; ok = good; const m = marks.find((q) => q.s === s); perch = V(m.x, land.y(m.x, m.z) + 0.42, m.z); from = { p: pos.clone(), yaw: vel.yaw }; t0 = f.time; mode = 'land'; const c = L.cut(W, s); ground.u.cut.value.set(c.ax, c.az, c.bx, c.bz); ground.u.cutPower.value = 0; cutTo = good ? 0 : 1; if (instant) { mode = 'perch'; pos.copy(perch); f.land = 1; camSnap = true; if (cutTo) ground.u.cutPower.value = 1; } }

  // İniş sonrası kamera yer şeklini en iyi gösteren yönden bakar: vadi boyunca, denizden kıyıya, yamacın aşağısından.
  function bearing(place) { const [x, z] = L.at(W, place), s = F(place), sea = L.WORLDS[W].seaSide; if (s === 'vadi') return 0.2; if (s === 'delta' || s === 'koy') return (sea > 0 ? 0 : PI) + 0.35; if (s === 'yamac' || s === 'dag') return atan2(land.y(x - 14, z) - land.y(x + 14, z), land.y(x, z - 14) - land.y(x, z + 14)) + 0.55; return s === 'plato' ? -0.7 : 0.6; }
  const cruise = (x, z) => { let h = max(0, land.y(x, z)); const a = vel.yaw; for (const d of [18, 40, 70]) h = max(h, land.y(x - sin(a) * d, z - cos(a) * d) - d * 0.12); return h; };
  function fly(dt) {
    if (drawing() && lastS.ans.track.length) { // Alaz kalemin biraz gerisinden gelir: ne hedefi örter ne de hattı etkiler
      const tr = lastS.ans.track, a = tr[max(0, tr.length - 4)], b = tr.at(-1), k = 1 - Math.exp(-4 * dt), tx = a[0], tz = a[1] + (tr.length < 4 ? L.WORLDS[W].seaSide * 34 : 0);
      pos.x += (tx - pos.x) * k; pos.z += (tz - pos.z) * k; pos.y += (flat(pos.x, pos.z) + 16 - pos.y) * k; if (tr.length > 1) vel.yaw += wrap(atan2(tr.at(-2)[0] - b[0], tr.at(-2)[1] - b[1]) - vel.yaw) * k; vel.turn = 0; vel.speed = 0; wind = '';
      f.bank = damp(f.bank, 0, 4, dt); f.tilt = damp(f.tilt, 0, 4, dt); f.rush = damp(f.rush, 0, 3, dt); f.land = damp(f.land, 0, 3, dt); flapStep(f, dt, { flap: false }, 0.2, 0, 0); hero.position.copy(pos); hero.rotation.set(0, vel.yaw, 0, 'YXZ'); return; }
    let want = 0, climb = 0, clear = 30, speed = 34; const g = max(0, land.y(pos.x, pos.z)), top = cruise(pos.x, pos.z), m = site && marks.find((q) => q.s === site), dist = m ? hypot(m.x - pos.x, m.z - pos.z) : 1e9;
    if (jobFly) clear = 22;
    if (stick) { want = -stick.x * (jobFly ? 1.6 : 1.15); climb = -stick.y * 22; speed = jobFly ? 36 : 40; if (pos.y < top + 9) climb = max(climb, (top + 12 - pos.y) * 1.6); }
    else {
      let ty = top + clear;
      if (mode === 'goto' && m) {
        const toward = atan2(pos.x - m.x, pos.z - m.z);
        if (dist > 74 || dest) { want = cl(wrap(toward - vel.yaw) * 1.5, -0.95, 0.95); speed = dist > 170 ? 60 : dist > 74 ? 40 : 25; } /* hedefe varana dek doğrudan uçar; yoksa 50 birimlik halkada sonsuza dek döner */ else { const side = sin(vel.yaw - toward) >= 0 ? 1 : -1, tang = toward + side * (PI / 2 + cl((50 - dist) / 40, -0.7, 0.5)); want = cl(wrap(tang - vel.yaw) * 1.6, -0.9, 0.9); speed = 25; ty = max(top + 14, m.y + 34); }
      } else if (jobFly) { speed = dest ? 27 : road ? 0 : 22; want = dest || road ? 0 : 0.42; if (road && !dest) vel.speed = 0; } // bırakınca düz süzülür; hedef yoksa yavaşça döner
      else { want = 0.075 * sin(f.time * 0.23) + 0.05; if (mode === 'tour') { want = 0.10; ty = top + 48; } }
      climb = cl((ty - pos.y) * 0.75, -15, 18);
    }
    if (hypot(pos.x, pos.z) > 545) want = cl(wrap(atan2(pos.x, pos.z) - vel.yaw) * 1.6, -1, 1);
    wind = jobFly && mode !== 'goto' ? airAt() : '';
    if (wind === 'sirt') { speed *= 0.62; climb += 8; } else if (wind === 'sicak') { speed += 11; climb += 3; }
    if (gust > 0) { gust -= dt; if (!m || dist > 110) speed += 46; } if (flap > 0) { flap -= dt; speed += 22; if (stick) climb += 4; } f.surge = max(0, f.surge - dt * 0.7); speed += f.surge * 26;
    vel.turn = damp(vel.turn, want, 2.4, dt); vel.climb = damp(vel.climb, climb, 2.0, dt); vel.speed = damp(vel.speed, speed, 1.5, dt); vel.yaw += vel.turn * dt;
    pos.x -= sin(vel.yaw) * vel.speed * dt; pos.z -= cos(vel.yaw) * vel.speed * dt; pos.y = cl(pos.y + vel.climb * dt, g + 6, 235);
    f.bank = damp(f.bank, cl(vel.turn * 1.05, -1, 1), 4, dt); f.tilt = damp(f.tilt, cl(vel.climb / 17, -1, 1), 4, dt); f.rush = damp(f.rush, cl((vel.speed - 36) / 28), 2.5, dt); f.land = damp(f.land, 0, 3, dt);
    flapStep(f, dt, { flap: flap > 0.9 }, max(0, vel.climb / 22), vel.speed > 48 ? 0.5 : 0, 0);
    hero.position.copy(pos); hero.rotation.set(f.tilt * 0.42, vel.yaw, f.bank * 0.80, 'YXZ');
    if (jobFly && !road && (mode === 'free' || mode === 'steer')) record();
    if (dest) { const t = marks.find((q) => q.s === dest); if (t && hypot(t.x - pos.x, t.z - pos.z) < 46) { const at = dest; dest = null; onArrive(at); } } // varış yalnız uçarak
    if (mode !== 'tour' && !dest) { if (left) { const q = marks.find((s) => s.s === left); if (!q || hypot(q.x - pos.x, q.z - pos.z) > 70) left = null; } // yeni havalanılan ışık hemen yeniden seçilmez
      for (const s of marks) if (s.s !== site && s.s !== left && hypot(s.x - pos.x, s.z - pos.z) < 46 && (jobFly ? mode === 'steer' && !dest : mode === 'free' || mode === 'steer')) { onReach(s.s); break; }
      for (let i = gold.length; i--;) if (gold[i].position.distanceTo(pos) < 9.5) { markGroup.remove(gold[i]); gold.splice(i, 1); f.surge = 1; onFeather(); audio.event('collect', { streak: 1 + gold.length % 8 }); } }
  }
  function settle(dt) {
    const T = reduced ? 1.2 : 2.7, k = cl((f.time - t0) / T), e = ease(k); if (mode === 'land') { const mid = V(perch.x + sin(from.yaw) * 20, perch.y + 17, perch.z + cos(from.yaw) * 20), a = from.p.clone().lerp(mid, e), b = mid.lerp(perch, e); pos.copy(a.lerp(b, e)); if (k >= 1) { mode = 'perch'; pos.copy(perch); } }
    f.land = damp(f.land, smooth01(0.45, 0.95, k), 5, dt); f.bank = damp(f.bank, 0, 4, dt); f.tilt = damp(f.tilt, k > 0.55 && k < 1 ? 0.75 : 0, 5, dt); f.rush = damp(f.rush, 0, 3, dt); vel.speed = 20; flapStep(f, dt, { flap: k > 0.5 && k < 0.95 }, 0, 0, f.land);
    if (k >= 1) f.amp = damp(f.amp, 0, 6, dt);
    hero.position.copy(pos); hero.rotation.set(f.tilt * 0.42, vel.yaw, f.bank * 0.7, 'YXZ');
  }
  const smooth01 = (a, b, x) => ease(cl((x - a) / (b - a)));
  function camera(dt) {
    const fw = V(-sin(vel.yaw), 0, -cos(vel.yaw)), rt = V(cos(vel.yaw), 0, -sin(vel.yaw)); let cp, lk, rate = 3.4, fov = 56;
    if (drawing() && !roadBox) { frameRoad(); if (reduced || fast) camSnap = true; }
    const sky = skyBox(), box = sky || frameBox || (drawing() ? roadBox : null);
    if (ride) { const p = ride.at, fx = sin(p.yaw), fz = cos(p.yaw); cp = V(p.x - fx * 44 + fz * 10, max(p.y, land.y(p.x - fx * 44, p.z - fz * 44)) + 30, p.z - fz * 44 - fx * 10); lk = V(p.x + fx * 16, p.y + 2, p.z + fz * 16); rate = 3; fov = 52; }
    else if (box) { cp = box.from.clone(); lk = box.at.clone(); rate = sky && flew ? 4 : 2.6; if (box === roadBox) fov = 46; }
    else if (mode === 'land' || mode === 'perch') {
      const c = ground.u.cut.value, k = f.time - t0, still = reduced ? 0 : 1;
      if (!ok) { const len = hypot(c.z - c.x, c.w - c.y) || 1, nx = -(c.w - c.y) / len, nz = (c.z - c.x) / len, h0 = land.y(perch.x + nx * 90, perch.z + nz * 90), h1 = land.y(perch.x - nx * 90, perch.z - nz * 90), s = h0 <= h1 ? 1 : -1, sw = 0.10 * sin(k * 0.22) * still; cp = V(perch.x + (nx * s + sw * nz) * 98, 0, perch.z + (nz * s - sw * nx) * 98); cp.y = max(perch.y + 46, land.y(cp.x, cp.z) + 16); lk = V(perch.x, perch.y + 4, perch.z); }
      else { const far = job ? 1.7 : 1, wide = smooth01(1.0, 4.4, k), turn = wrap(bearing(site) - vel.yaw - 0.5), a = vel.yaw + 0.5 + turn * wide + 0.22 * sin(max(0, k - 4) * 0.16) * still, r = mix(job ? 44 : 13, 60 * far, wide); const sz = site === 'koy' ? L.WORLDS[W].seaSide * 24 * wide : 0; cp = V(perch.x + sin(a) * r, 0, perch.z + cos(a) * r + sz * 1.5); cp.y = max(perch.y + mix(job ? 26 : 5, 31 * far, wide), land.y(cp.x, cp.z) + 9); lk = V(perch.x, perch.y + mix(1, 2, wide), perch.z + sz); }
      rate = 1.9;
    } else if (mode === 'tour') { tourA += dt * (reduced ? 0 : 0.05); const a = vel.yaw + 0.55 + sin(tourA) * 0.5; cp = V(pos.x + sin(a) * 10.5, pos.y + 4.6, pos.z + cos(a) * 10.5); lk = pos.clone().addScaledVector(fw, 5).add(V(0, -0.4, 0)); rate = 6; }
    else {
      const m = site && marks.find((q) => q.s === site), near = m && mode === 'goto' ? smooth01(105, 62, hypot(m.x - pos.x, m.z - pos.z)) : 0, d = high ? 46 : jobFly ? 6.4 : 8.8, u = high ? 44 : jobFly ? 2.7 : 4.2;
      cp = pos.clone().addScaledVector(fw, -d).addScaledVector(rt, vel.turn * 1.6).add(V(0, u - f.tilt * 1.2, 0)); lk = pos.clone().addScaledVector(fw, high ? 18 : 13).add(V(0, high ? -6 : jobFly ? -1.6 + f.tilt * 2.2 : 0.4 + f.tilt * 2.2, 0));
      if (near > 0) { const o = V(pos.x - m.x, 0, pos.z - m.z).normalize(), c2 = pos.clone().addScaledVector(o, high ? 40 : jobFly ? 19 : 21).addScaledVector(fw, -5).add(V(0, high ? 52 : jobFly ? 6 : 8, 0)), l2 = pos.clone().lerp(V(m.x, m.y, m.z), high ? 0.8 : jobFly ? 0.26 : 0.42); if (jobFly) l2.y = max(l2.y, pos.y - 8); cp.lerp(c2, near); lk.lerp(l2, near); }
      rate = 6.5; fov = 56 + (reduced ? 0 : 9 * f.rush);
    }
    cp.y = max(cp.y, max(0, land.y(cp.x, cp.z)) + 2.6);
    if (camSnap) { camPos.copy(cp); look.copy(lk); camSnap = false; } else { const q = 1 - Math.exp(-rate * dt); camPos.lerp(cp, q); look.lerp(lk, min(1, q * 1.25)); }
    camPos.y = max(camPos.y, max(0, land.y(camPos.x, camPos.z)) + 2.2);
    cam.position.copy(camPos); cam.fov = damp(cam.fov, fov, 3, dt); cam.up.set(reduced ? 0 : -cos(vel.yaw) * f.bank * 0.10 * (mode === 'goto' || mode === 'steer' || mode === 'free' ? 1 : 0), 1, 0); cam.lookAt(look); side = damp(side, mode === 'land' || mode === 'perch' || frameBox && job && last.step === 'landed' && !shots[0]?.years ? 1 : 0, camSnap ? 99 : 2, dt); cam.setViewOffset(cw, ch, cw * 0.11 * side, ch * 0.03 * side, cw, ch);
  }

  
  function resize() { roadBox = null; const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; cw = w; ch = h; let dpr = min(window.devicePixelRatio || 1, tier === 2 ? 2 : tier === 1 ? 1.25 : soft ? 0.32 : 0.85); const cap = [0.7e6, 1.5e6, 2.46e6][tier]; dpr = min(dpr, Math.sqrt(cap / (w * h))) * scale; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); post.resize(max(2, Math.round(w * dpr)), max(2, Math.round(h * dpr))); }
  addEventListener('resize', resize);
  // Kare süresi uzarsa önce çözünürlük, sonra kalite düşer; kendiliğinden geri yükselmez.
  let acc = [], bad = 0, warm = 0; const stats = { ms: 0, tier: () => tier };
  function govern(ms) { if (warm++ < 90 || ms > 400) return; acc.push(ms); if (acc.length < 60) return; const avg = acc.sort((a, b) => a - b)[36]; acc = []; stats.ms = avg; if (!auto || avg < 27) { bad = 0; return; } if (++bad < 2) return; bad = 0; if (scale > 0.72) scale -= 0.14; else if (tier > 0) { tier--; scale = 1; onTier(tier); } else return; warm = 10; resize(); }
  let prev = 0, raf = 0, paused = false;
  let gap = 260; const px = new Uint8Array(4);
  function frame(now) {
    raf = requestAnimationFrame(frame); if (paused || !trees) { prev = now; return; } const ms = now - prev; if (soft && ms < gap) return; prev = now; govern(ms); const dt = min(0.05, ms / 1000) || 0.016; f.time += dt;
    if (later && (later.t -= dt) <= 0) { frameBox = later.box; later = null; }
    weather?.tick(dt); outcome?.tick(dt); if (markGroup) markGroup.visible = !flew && !outcome && !spotsNow.length; // bulut ve sonuç izlenirken numaralar önü kapatmaz
    { const goal = erodeTo && !before ? 5.5 : 0; if (abs(eroded - goal) > 0.01) eroded += cl(goal - eroded, -dt * 1.1, dt * 1.1); ground.u.erode.value.w = eroded; }
    lib.u.clock.value = f.time; if (mode === 'land' || mode === 'perch') settle(dt); else fly(dt);
    bird.pose(f, f.time); lib.u.beatState.value.set(f.phase, f.amp, f.bank, 0); lib.u.wind.value = f.rush;
    const u = ground.u, lift = pos.y - max(0, land.y(pos.x, pos.z)), sh = u.heroShade.value; sh.x = pos.x + lift * 0.8 / 0.5 * 0.55; sh.y = pos.z - lift * 0.34 / 0.5 * 0.55; sh.z = 0.5 * (1 - smooth01(14, 60, lift)) + (mode === 'perch' ? 0.12 : 0);
    const cp = u.cutPower; cp.value = damp(cp.value, cutTo && f.time - t0 > 1.6 ? 1 : cutTo ? cp.value : 0, 1.5, dt);
    for (const b of live) { if (b.k < 1 && f.time > b.at0 + 1.6) { b.k = min(1, b.k + dt / (reduced ? 0.5 : 1.9)); const e = 1 - (1 - b.k) ** 3; b.group.scale.y = reduced ? 1 : max(0.001, e * (1 + 0.16 * sin(e * PI))); } for (const i of b.slot || []) u.grow.value[i] = b.k; if (hypot(b.at[0] - camPos.x, b.at[1] - camPos.z) < 420) b.move(reduced ? f.time * 0.5 : f.time, cam.position); }
    for (const g of gold) { g.rotation.y = f.time * 1.6 + g.userData.p; g.position.y += sin(f.time * 1.7 + g.userData.p) * 0.006; }
    const m = site && marks.find((q) => q.s === site); if (m && mode !== 'land' && mode !== 'perch') u.aim.value.set(m.x, m.z, 9, 0.9); else u.aim.value.w = 0;
    if (ride) { ride.t += dt; ride.at = ride.b.ride(min(1, ride.t / 7)); if (ride.t > 7.6) stopRide(); }
    camera(dt); ground.sea.position.set(cam.position.x, 0, cam.position.z); trees.move(cam.position, tier); cam.updateMatrixWorld();
    // Hafif düzeyde de bir kez çizilir: gölge dokusu bağlanmazsa kuş hiç görünmez.
    if (tier > 0 || !casted) { casted = true; lib.cast(renderer, scene, V(pos.x, pos.y + 0.2, pos.z)); }
    if (tier > 1 && mode !== 'perch') air.move(f.time, f.rush, f.amp, f.phase, f.bank, mode !== 'land'); else air.move(f.time, 0, 0, 0, 0, false);
    if (tier > 1) post.render(cam, reduced ? 0 : f.rush * 0.35, 0, 0.8); else { renderer.setRenderTarget(null); renderer.render(scene, cam); }
    // Ekran kartı yoksa çizim işlemciyi tüketir: her kare süresinin iki katı kadar ara verilir ki düğmeler hep yanıt versin.
    if (soft) { const a = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = performance.now() - a; gap = max(260, min(c * 3, max(900, c * 2))); }
    audio.step({ time: f.time, rush: f.rush, phase: f.phase, amp: f.amp, stroke: f.wing ? f.stroke : 0 }); onFrame(state());
  }
  const state = () => ({ x: pos.x, z: pos.z, yaw: vel.yaw, alt: pos.y, mode, site, wind, dest });
  // Dokunulan yerdeki sayı ya da sütun
  function pick(px, py, r = 46) { let best = null, d0 = r; const a = V(), b = V(); for (const m of marks) { if (!m.g.visible) continue; a.set(m.x, m.y + 58, m.z).project(cam); b.set(m.x, m.y, m.z).project(cam); if (a.z > 1 || b.z > 1) continue; const ax = (a.x + 1) / 2 * cw, ay = (1 - a.y) / 2 * ch, bx = (b.x + 1) / 2 * cw, by = (1 - b.y) / 2 * ch, t = cl(((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)), d = hypot(px - ax - (bx - ax) * t, py - ay - (by - ay) * t); if (d < d0) { d0 = d; best = m.s; } } return best; }
  resize(); raf = requestAnimationFrame(frame);
  return {
    sync, skipRide: stopRide, riding: () => !!ride, pick, state, stats, before(v) { before = v; }, draw, tap, roadMode: drawing, settleRoad, toScreen: (x, z) => onScreen(x, z), toGround: cast, pad(v) { if (['l', 't', 'r', 'b'].some((k) => Math.abs(v[k] - pad[k]) > 12)) { pad = v; roadBox = null; } }, trail(S) { lastS = S; const q = R().cur(S); if (W >= 0 && (q?.job === 'rota' || q?.job === 'kervan')) drawTrail(S, q); }, get land() { return land; }, camera: () => cam, scene,
    steer(v) { stick = v; if (v) { if (mode === 'free' || mode === 'goto') mode = 'steer'; } else if (mode === 'steer') { mode = jobFly && ((easy && dest) || (!dest && site && !road)) ? 'goto' : 'free'; } },
    setEasy(v) { easy = v; if (jobFly && dest && mode !== 'steer') mode = v ? 'goto' : 'free'; },
    // Yeniden seçilen ışığa döner; tüy harcanınca uçuş kısa süre hızlanır.
    back() { if (site && (mode === 'free' || mode === 'steer')) { mode = 'goto'; stick = null; } }, gust() { if (!['free', 'goto', 'steer'].includes(mode)) return false; gust = 3; flap = 1.3; f.surge = 1; return true; },
    flap() { if (mode === 'free' || mode === 'goto' || mode === 'steer') { flap = 1.3; f.surge = max(f.surge, 0.5); } }, setHigh(v) { high = v; },
    setTier(v) { auto = v === 'auto'; const n = v === 'light' ? 0 : v === 'full' ? 2 : tier; if (n !== tier) { tier = n; scale = 1; resize(); onTier(tier); } },
    // Sonuç sahneleri: i = 0 ya da 1 o kartın yerine yaklaşır ve yalnız onun numarası görünür; -1 ikisini birlikte, yukarıdan gösterir.
    scenes: () => scenes.map(({ tok, label }) => ({ tok, label })),
    show(i) { const s = scenes[i]; if (!s) { if (lastS) wideScene(R().cur(lastS)); return; } ground.u.clearK.value = 0; shots = [{ box: s.box, until: Infinity }]; numberTags([s]); outcome?.show(i); },
    season() { const q = lastS && R().cur(lastS); if (q && scenes.length) yearsView(q, false); },
    tagPoints() { const c = canvas.getBoundingClientRect(); return tagGroup.children.map((o) => { const p = o.position.clone().project(cam); return [Math.round((p.x + 1) / 2 * c.width + c.left), Math.round((1 - p.y) / 2 * c.height + c.top)]; }); },
    cloud() { return flew && { h: flew.path.slice(flew.start, flew.end + 1).map((p) => p.h), rain: flew.path.slice(flew.start, flew.end + 1).map((p) => p.rain), flip: (flew.dir[0] ? flew.dir[0] * viewSide(flew.dir)[1] : -flew.dir[1]) < 0, i: flew.k - flew.start, water: flew.water }; },
    spot(px, py) { const c = canvas.getBoundingClientRect(); let best = -1, gap = 70; spotsNow.forEach(([x, z], i) => { const p = V(x, max(0, land.y(x, z)) + 26, z).project(cam), d = hypot((p.x + 1) / 2 * c.width + c.left - px, (1 - p.y) / 2 * c.height + c.top - py); if (p.z < 1 && d < gap) { gap = d; best = i; } }); return best; },
    sound: { start() { audio.init(); audio.event('start'); }, set(m) { if (m !== muted) { muted = m; audio.toggle(true); } }, event(e, d = {}) { audio.event(e, d); } },
    pause(v) { paused = v; audio.pause(!v, v); }, reduced(v) { reduced = v; }, debug: { f, renderer, tp(x, z, y, yaw) { pos.set(x, y ?? land.y(x, z) + 30, z); if (yaw !== undefined) vel.yaw = yaw; camSnap = true; } },
  };
}
