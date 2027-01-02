// Wildlife Explorer: ormanı (Out on a limb) kurar, kuralları (rules.js) ormandaki eylemlere bağlar.
// Ormanın ışığı, hareketi ve pençeler kaynaktan; görevler, nesneler, ses yönergeleri ve kayıt MASAL'a ait.
import * as THREE from './vendor/three.module.js';
import { loadAll } from './forest/load.js';
import { makeShared, build } from './forest/build.js';
import { World, groundZ, limbAxis, landAxis } from './forest/world.js';
import { Squirrel } from './forest/squirrel.js';
import { TREES, mouth, route, line, PATHS, onPath } from './course.js';
import { Jay } from './forest/jay.js';
import { Human } from './forest/human.js';
import { Paws } from './forest/paws.js';
import { Wings } from './forest/wings.js';
import { Post } from './forest/post.js';
import { Sound } from './forest/sound.js';
import { Guide } from './forest/guide.js';
import { Pick } from './forest/pick.js';
import { propKit, particles, onGround } from './props.js';
import { feeders, BAR, RIM } from './forest/feeders.js';
import { stream } from './water.js';
import { buildStep, problem, nearSuggestions, courseProps, YAW, HUNT_START, CHICK_HOME } from './stages.js';
import { SITES, MORE_SITES, LITTER_AT, BIN_VIEW, FIRST_SPOTS, onLimb, treeSpot, logPoint, SQUIRREL_SPOTS, arenaPoint, riverY, guideArea, glowArea } from './places.js';
import { mapView } from './map.js';
import { createHunt, isHunt, THREATS } from './hunt.js';
import { gestureFor, gesture } from './action.js';
import { makeShow } from './show.js';
import * as ERA from './era-graphics.js';

const $ = (id) => document.getElementById(id);
const R = window.GAME_RULES;
const K = window.GAKernel(R);
const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
const params = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
const sun = (az, el) => { const r = Math.PI / 180; return new THREE.Vector3(Math.cos(el * r) * Math.cos(az * r), Math.cos(el * r) * Math.sin(az * r), Math.sin(el * r)); };
// Gündüz, sis ve ay ışığı: kaynaktaki üç havanın değerleri (Out on a limb, js/main.js MODES).
const MODES = {
  day: { sun: sun(35, 27), sunCol: [4.6, 3.75, 2.7], sky: [.225, .275, .31], ground: [.085, .060, .028], beta: .0075, haze: [.150, .195, .235], warm: [1, .87, .68], shaft: 1.25, top: [.55, 1.05, 2.1], hor: [2.0, 2.3, 2.5], cloud: [3.4, 3.4, 3.4], cloudy: .75, exposure: 1.20, bloom: .10, sat: 1.12, night: 0 },
  fog: { sun: sun(35, 11), sunCol: [4.4, 2.5, 1.3], sky: [.24, .25, .31], ground: [.085, .06, .04], beta: .046, haze: [.33, .32, .375], warm: [1, .58, .28], shaft: 3.4, top: [.55, .60, .80], hor: [1.0, .85, .72], cloud: [1.1, .95, .85], cloudy: .5, exposure: 1.12, bloom: .17, sat: 1.10, night: 0 },
  night: { sun: sun(48, 34), sunCol: [.55, .74, 1.10], sky: [.026, .042, .078], ground: [.020, .022, .030], beta: .016, haze: [.026, .042, .078], warm: [.42, .62, 1], shaft: 1.0, top: [.010, .020, .055], hor: [.05, .085, .16], cloud: [.10, .14, .22], cloudy: .5, exposure: 2.9, bloom: .16, sat: .86, night: 1 },
};
const HUNT_LOOK = () => heading(HUNT_START.at, HUNT_START.look);
const DEADLY = 6; // kaynaktaki sınır: bundan yüksekten düşen sincap yuvadan başlar
const WHO = {
  squirrel: { near: .006, fov: 74, idle: -.03, map: 22, stray: 13, climb: 1.7, tall: 99 },
  jay: { near: .012, fov: 76, idle: -.05, map: 34, stray: 14, climb: 1, tall: 99 },
  human: { near: .04, fov: 62, idle: .13, map: 34, stray: 14, climb: 1, tall: 99 },
};

let t = null, nickname = '', muted = params.has('mute');
// kabuğun ses ayarı ve çocuğun seçimi: seçim oyun kaydında tutulur; kayıt gelmeden (init) hiçbir şey kaydedilmez
let hostMuted = false, childMute = null, known = false;
let engine = null;                       // orman yüklenince dolar
const A = { queue: [] };

// ------------------------------------------------------------ kalite
const SHELL = new THREE.Box3(), BOXMID = new THREE.Vector3(), BOXSIZE = new THREE.Vector3();
function profileFor(renderer) {
  const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
  const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
  const software = /swiftshader|llvmpipe|software|basic render/i.test(name);
  // yazılımla çizen tarayıcı (GPU yok): küçük görüntü, gölge çizimi yok; düğmeler yine hemen yanıt verir
  const p = software
    ? { name: 'yazilim', leaf: .03, litter: .03, tufts: 0, lodNear: 3, width: 320, samples: 0, shafts: false, canopy: 256, near: 256, noShadow: true }
    : { name: 'hafif', leaf: .25, litter: .35, tufts: .45, lodNear: 8, width: 1050, samples: 0, shafts: true, canopy: 2048, near: 1024 };
  // ölçüm için: ?q=yaprak,döküntü,genişlik,msaa,ışınlar,gölge,yakınGölge
  const q = (params.get('q') || '').split(',').filter((x) => x !== '').map(Number);
  if (q.length === 7) Object.assign(p, { name: 'olcum', leaf: q[0], litter: q[1], width: q[2], samples: q[3], shafts: !!q[4], canopy: q[5], near: q[6] });
  return p;
}

// ------------------------------------------------------------ orman
async function boot() {
  const canvas = $('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
  renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x000000, 1); renderer.info.autoReset = false;
  const Q = profileFor(renderer);
  const assets = await loadAll((p) => { $('bar').style.transform = `scaleX(${p})`; });
  THREE.Object3D.DEFAULT_UP.set(0, 0, 1);
  const { data: D, img, steps } = assets, U = Object.assign(makeShared(), { uTidy: { value: new THREE.Vector3() }, uSightFrom: { value: new THREE.Vector4() }, uSight: { value: [0, 1, 2].map(() => new THREE.Vector3()) } }), B = build(D, img, U, { litter: Q.litter, tufts: Q.tufts, lodNear: Q.lodNear, clear: CLEAR }), world = new World(D, B);
  const animals = { squirrel: new Squirrel(world, calm), jay: new Jay(world, calm), human: new Human(world, calm) };
  // çatalda sıkışan sincap en yakın dal yoluna alınır
  const trailsOf = (parts) => Object.values(PATHS).flatMap((p) => parts.flatMap((k) => line(p[k], .06, .06).p)), allTrails = trailsOf(['near', 'far']), farTrails = trailsOf(['far']);
  animals.squirrel.trails = allTrails;
  /** Süzülme bölümünde yaşlı meşeden ağaçlara giden dallar yoktur: boşluk gerçektir, yürüyerek geçilmez. */
  function setPaths(on) {
    if (!world.noPaths === on) return;
    world.noPaths = !on; for (const o of B.paths) { o.visible = on; for (const s of o.userData.twins || []) s.visible = on; }
    animals.squirrel.trails = on ? allTrails : farTrails; drawCanopy();
  }
  Object.assign(animals.jay, { max: 4.5, edge: 19 }); // bütün sorun yerleri (en uzağı yuvadan ~16 m) sınırın içinde
  const paws = new Paws(D, U, B.scene, world, calm), wings = new Wings(U, B.scene), post = new Post(renderer, U, { samples: Q.samples, shafts: Q.shafts }), sound = new Sound(steps);
  const camera = new THREE.PerspectiveCamera(74, 1, .006, 420);
  const pick = new Pick(U, B.scene), guide = new Guide($('guide')), kit = propKit(B, U, { bark: img.bark }), fx = particles(B);
  U.uQuality.value = Q.leaf;

  let who = 'squirrel', player = animals[who], me = WHO[who];
  const depthTarget = (n) => { const d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return new THREE.WebGLRenderTarget(n, n, { depthTexture: d, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); };
  const canT = depthTarget(Q.canopy), nearT = depthTarget(Q.near), canCam = new THREE.OrthographicCamera(-22, 22, 22, -22, .1, 100), nearCam = new THREE.OrthographicCamera(-2.6, 2.6, 2.6, -2.6, .1, 14);
  U.uCan.value = canT.depthTexture; U.uNear.value = nearT.depthTexture;
  const nearAt = new THREE.Vector3(1e9, 0, 0), tmp = new THREE.Vector3(), canAt = new THREE.Vector3(3.4, 0, 4);
  const aim = (cam, at, dist, M) => { cam.up.set(0, 0, 1); cam.position.copy(at).addScaledVector(U.uSun.value, dist); cam.lookAt(at); cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); };
  function drawCanopy(at) {
    if (at) canAt.set(at.x, at.y, 4);
    const half = me.map, S = U.uSun.value, step = half * 2 / Q.canopy; canCam.left = canCam.bottom = -half; canCam.right = canCam.top = half; U.uCanSpan.value = half * 2;
    const x = new THREE.Vector3(0, 0, 1).cross(S).normalize(), y = new THREE.Vector3().crossVectors(S, x), a = canAt.dot(x), b = canAt.dot(y);
    tmp.copy(canAt).addScaledVector(x, Math.round(a / step) * step - a).addScaledVector(y, Math.round(b / step) * step - b); aim(canCam, tmp, 45, U.uCanM.value);
    U.uLod.value = 9; B.selectForShadow(canCam, 9); renderer.setRenderTarget(canT); renderer.clear(); if (!Q.noShadow) renderer.render(B.canopy, canCam); U.uLod.value = 0; nearAt.x = 1e9;
  }
  function drawNear() { nearAt.copy(U.uEye.value); const w = who === 'human' ? 6 : 2.6; U.uNearSpan.value = w * 2; nearCam.left = nearCam.bottom = -w; nearCam.right = nearCam.top = w; B.sortFerns(); aim(nearCam, nearAt, 7, U.uNearM.value); renderer.setRenderTarget(nearT); renderer.clear(); if (!Q.noShadow) renderer.render(B.near, nearCam); }
  let mode = MODES.day, modeName = 'day';
  function setMode(name) {
    modeName = name; mode = MODES[name] || MODES.day;
    const k = mode, set = (u, a) => u.value.setRGB(...a), F = post.final.uniforms;
    U.uSun.value.copy(k.sun).normalize(); set(U.uSunCol, k.sunCol); set(U.uSky, k.sky); set(U.uGroundCol, k.ground); set(U.uHaze, k.haze); U.uBeta.value = k.beta; U.uNight.value = k.night;
    set(B.skyU.uTop, k.top); set(B.skyU.uHor, k.hor); set(B.skyU.uCloud, k.cloud); B.skyU.uCloudy.value = k.cloudy;
    set(post.shaft.uniforms.uWarm, k.warm); post.shaft.uniforms.uShaft.value = k.shaft; F.uBloom.value = k.bloom; F.uSat.value = k.sat; F.uExposure.value = k.exposure;
    sound.setMode(name); document.documentElement.dataset.mode = name;
  }
  // yemlikler (kaynaktan): kuş konup yer; her bölümde ormanda asılı durur
  const houses = feeders(U, B, world), emptied = new Set(); houses.lay(emptied, -1);
  world.tables = houses.house.map((h) => ({ ...h, bar: BAR, rail: RIM + .0025 }));
  const water = stream(B, U);
  setMode('day');

  // çözünürlük: sabit bir piksel genişliği; yavaşsa bir adım küçülür, hızlıysa geri büyür
  let scale = 1, slowFor = 0, fastFor = 0, avg = 16, lens = 74;
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    const r = Math.min(devicePixelRatio || 1, 1.5, Q.width / w) * scale;
    renderer.setPixelRatio(1); renderer.setSize(Math.round(w * r), Math.round(h * r), false); camera.aspect = w / h;
    lens = w / h < 1 ? me.fov + 14 : me.fov; camera.fov = lens; camera.userData.fov = lens; camera.near = me.near; camera.updateProjectionMatrix(); post.size(w * r, h * r);
    const s = h * r / (2 * Math.tan(camera.fov * Math.PI / 360)); B.motes.material.uniforms.uScale.value = s; paws.px.value = .42 / s;
  }
  addEventListener('resize', resize);

  // ---------------------------------------------------------- oyuncu girişi (kaynaktaki dokunma düzeni)
  const input = { x: 0, y: 0, run: false, jump: false, up: false }, keys = new Set();
  const MOVE = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  const read = () => { input.x = 0; input.y = 0; for (const k of keys) if (MOVE[k]) { input.x += MOVE[k][0]; input.y += MOVE[k][1]; } input.run = keys.has('ShiftLeft') || keys.has('ShiftRight'); };
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'Space') { if (document.activeElement?.tagName === 'BUTTON') return; if (!e.repeat) input.jump = true; input.up = true; e.preventDefault(); } if (MOVE[e.code] || e.code.startsWith('Shift')) { engine?.release?.(); foldCard(); keys.add(e.code); read(); if (e.code.startsWith('Arrow')) e.preventDefault(); } if (e.code === 'KeyF') $('speed').hidden = !$('speed').hidden; });
  addEventListener('keyup', (e) => { keys.delete(e.code); if (e.code === 'Space') input.up = false; read(); });
  const letGo = () => { keys.clear(); input.x = input.y = 0; input.run = input.up = false; fingers.clear(); $('stick').classList.remove('on'); };
  addEventListener('blur', () => letGo());
  const turn = (dx, dy, k) => player.look(Math.max(-90, Math.min(90, dx)) * k, Math.max(-90, Math.min(90, dy)) * k);
  let drag = null;
  canvas.addEventListener('mousedown', (e) => { if (!touch) drag = [e.clientX, e.clientY]; }); addEventListener('mouseup', () => { drag = null; });
  addEventListener('mousemove', (e) => { if (drag) { turn(e.clientX - drag[0], e.clientY - drag[1], .0042); drag = [e.clientX, e.clientY]; } });
  const fingers = new Map(), stick = $('stick'), knob = $('knob');
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); engine?.release?.(); foldCard(); for (const f of e.changedTouches) { const left = f.clientX < innerWidth * .45 && ![...fingers.values()].some((g) => g.left); fingers.set(f.identifier, { left, x0: f.clientX, y0: f.clientY, x: f.clientX, y: f.clientY, at: performance.now(), far: 0 }); if (left) { stick.style.left = f.clientX + 'px'; stick.style.top = f.clientY + 'px'; stick.classList.add('on'); knob.style.transform = ''; } } }, { passive: false });
  canvas.addEventListener('touchmove', (e) => { e.preventDefault(); for (const c of e.changedTouches) { const f = fingers.get(c.identifier); if (!f) continue; if (f.left) { let x = (c.clientX - f.x0) / 52, y = (c.clientY - f.y0) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.x = x; input.y = -y; input.run = l > 1.15; knob.style.transform = `translate(${x * 34}px, ${y * 34}px)`; } else { f.far += Math.abs(c.clientX - f.x) + Math.abs(c.clientY - f.y); turn(c.clientX - f.x, c.clientY - f.y, .0062); } f.x = c.clientX; f.y = c.clientY; } }, { passive: false });
  const lift = (e) => { for (const c of e.changedTouches) { const f = fingers.get(c.identifier); fingers.delete(c.identifier); if (!f) continue; if (f.left) { input.x = input.y = 0; input.run = false; stick.classList.remove('on'); } else if (performance.now() - f.at < 260 && f.far < 14) input.jump = true; } };
  canvas.addEventListener('touchend', lift); canvas.addEventListener('touchcancel', lift);
  $('leap').addEventListener('pointerdown', (e) => { e.preventDefault(); engine?.release?.(); input.jump = input.up = true; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('leap').addEventListener(n, () => { input.up = false; });

  function become(next) { who = next; me = WHO[who]; player = animals[who]; world.extra = who === 'jay' ? houses.segs : null; B.floorFor(who); if (who !== 'squirrel') paws.hide(); if (who !== 'jay') wings.hide(); pick.stop(); pick.ready(who); letGo(); input.jump = false; paws.grip = null; resize(); }
  function place(c, f, pitch) { engine?.unfocus?.(); if (c) player.place(c, f); else player.home(); if (pitch !== undefined) player.pitch = pitch; player.update(.016, { x: 0, y: 0 }); paws.fresh(); drawCanopy(player.c); nearAt.x = 1e9; }

  // ---------------------------------------------------------- kare
  let T = 0, idle = 0, expo = 1, last = performance.now();
  const frames = [];
  function tick(real) {
    T += real * player.slow; U.uTime.value = T;
    const moving = engine.live && !engine.cine;
    if (engine.cine) { input.jump = false; player.speed = 0; }
    else if (!moving) { idle += real; player.speed = 0; if (who !== 'jay') player.update(real, { x: 0, y: 0 }); }
    else if (!engine.hover) player.update(real, input);
    else { input.jump = false; player.speed = 0; } // kuş gösterdiği yerin başında asılı durur
    camera.position.copy(player.eye); camera.quaternion.copy(player.quat); engine.lens?.(camera, real);
    // kuş evinin ve kovuğun dibine gelince kamera bakış yönünde geri çekilir: kutu görüntüyü kaplamaz, bütünü görünür
    if (!player.den) for (const [id, it] of kit.items) {
      if (!/^(birdbox|knot)$/.test(it.kind)) continue; const pts = kit.corners(id); if (!pts?.length) continue;
      SHELL.setFromPoints(pts); SHELL.getCenter(BOXMID); const gap = SHELL.getSize(BOXSIZE).length() / 2 + .22; if (camera.position.distanceTo(BOXMID) >= gap) continue;
      BOXSIZE.set(0, 0, 1).applyQuaternion(camera.quaternion); for (let i = 0; i < 24 && camera.position.distanceTo(BOXMID) < gap; i++) camera.position.addScaledVector(BOXSIZE, .025);
    }
    // genel koruma: kamera hiçbir karede dalın ya da gövdenin içine girmez (yuva kovuğu oyunun başlangıcıdır)
    if (!player.den) for (let i = 0; i < 3; i++) { const h = world.query(camera.position, .02), gap = me.near + .012; if (h.d >= gap) break; camera.position.addScaledVector(h.n, gap - h.d); }
    // bekleme ve cevap ekranında kamera yuvanın, kuş evinin, kovuğun ya da çadırın içinde kalmaz
    if (!engine.live) for (const [id, it] of kit.items) { if (!/^(nest|birdbox|knot|tent)$/.test(it.kind)) continue; const pts = kit.corners(id); if (!pts?.length) continue; SHELL.setFromPoints(pts).expandByScalar(me.near); if (SHELL.containsPoint(camera.position)) camera.position.z = SHELL.max.z + .01; }
    U.uEye.value.copy(camera.position); if (Math.hypot(player.c.x - canAt.x, player.c.y - canAt.y) > me.stray) drawCanopy(player.c);
    const inside = player.den ? 1 - THREE.MathUtils.smoothstep(player.eye.x, .20, .33) : 0; U.uIndoor.value += (inside - U.uIndoor.value) * (1 - Math.exp(-real * 9));
    camera.updateMatrixWorld(true); kit.face(camera);
    // yemliğe konan kuş fıstık yer
    if (who === 'jay' && !pick.busy && player.table?.ready && !emptied.has(player.table.i)) { const i = player.table.i; emptied.add(i); engine.feeding = i; pick.start(i, 'jay', houses.laid[i], houses.put, { what: 'peanut', nut: (n, M) => M.copy(houses.nut[i][n * 6]) }); }
    if (pick.busy && pick.update(real, camera, player, paws, () => sound.play('nut' + pick.i % 3, .7), (i, bites) => houses.fill(i, bites))) engine.picked?.();
    if (who === 'squirrel') { if (player.tumble > 0 || engine.cine) paws.hide(); else paws.update(Math.min(real, .05) * player.slow, player); } // takla atarken kendi gövdesi görüntüyü kapatmasın
    else if (who === 'jay') { if (engine.hover) wings.hide(); else wings.update(real, player); }
    for (const e of player.events) sound.event(e, player.slow); sound.frame(player, real);
    engine.frame?.(real, T);
    fx.update(T, camera.position);
    expo += ((1 + 1.5 * U.uIndoor.value) - expo) * (1 - Math.exp(-real * 1.8)); post.final.uniforms.uExposure.value = mode.exposure * expo;
    B.cull(); if (nearAt.distanceTo(U.uEye.value) > (who === 'squirrel' ? .45 : 1)) drawNear(); B.selectTrees(camera); renderer.info.reset(); post.render(B.scene, camera);
  }
  let drawn = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const real = Math.min(.1, (now - last) / 1000); if (now - last > 0) { frames.push(now - last); if (frames.length > 600) frames.shift(); } last = now;
    if (document.hidden || engine.hold || engine.mapOpen) return; // harita açıkken dünya bekler
    // hareket yokken (panel açık) kare seyrek çizilir: pil, ısı ve dokunma tepkisi
    if (!engine.live && now - drawn < (Q.name === 'yazilim' ? 5000 : 45)) return;
    const step = engine.live ? real : Math.min(.1, (now - drawn) / 1000);
    tick(step); drawn = performance.now();
    if (!engine.live) return;
    avg += (real * 1000 - avg) * .05;
    if (avg > 27) { slowFor += real; fastFor = 0; } else if (avg < 17.5) { fastFor += real; slowFor = 0; } else slowFor = fastFor = 0;
    if (slowFor > 1.5 && scale > .72) { scale = Math.max(.72, scale * .88); slowFor = 0; resize(); } else if (fastFor > 10 && scale < 1) { scale = Math.min(1, scale * 1.08); fastFor = -20; resize(); }
  }

  const map = mapView({ el: $('map'), trees: B.trees, log: D.placed.log[1], say, t });
  $('map').querySelector('h2').textContent = t('map.title'); $('map').querySelector('.map-clue button').textContent = t('ui.listen'); $('map').querySelector('.name-card button').textContent = t('ui.slow');
  engine = { map, mapOpen: false, THREE, renderer, camera, U, B, D, world, animals, kit, fx, pick, guide, sound, paws, input, Q, live: false, cine: false, hold: false, frame: null, picked: null,
    become, place, tick, letGo, setMode, setPaths, unfocus, release, hover: false, water, get mode() { return modeName; }, get who() { return who; }, get player() { return player; },
    frames: () => ERA.summarizeFrameTimes(frames), resetFrames: () => { frames.length = 0; }, info: () => ({ profile: Q.name, scale, width: canvas.width, height: canvas.height, tris: renderer.info.render.triangles, calls: renderer.info.render.calls }) };
  become('squirrel'); place(null); resize();
  $('loading').hidden = true;
  syncMute();
  setupWorld(engine);
  tick(.016);
  requestAnimationFrame((n) => { last = n; loop(n); });
  setInterval(() => { if (!$('speed').hidden) $('speed').textContent = `${Math.round(1000 / avg)} fps · ${Math.round(scale * 100)}%`; }, 500);
  document.documentElement.dataset.view = 'orman';
}

// ------------------------------------------------------------ görevlerin ormandaki yeri
// insanın başladığı yer: sorunun 3,4 m berisinde, yüzü soruna dönük
const START = { litter: [2.0, -.9], fire: [-.9, .4], stumps: [4.2, .6] };
// eğreltisiz bırakılan açıklıklar: kütük, yerdeki eşyalar, dört sorun yeri ve insanın yürüdüğü yol
const CLEAR = [...Object.values(LITTER_AT).map(([x, y]) => [x, y, 1.6]), ...Object.values(TREES).map((t) => [...t.at, 2.2]), ...SQUIRREL_SPOTS.map(([x, y]) => [x, y, .75]), [2.4, -.2, 2.2], ...[0, 1.2, 2.4, 3.6].flatMap((f) => [-1.6, 0, 1.6].map((s) => [...arenaPoint(f, s), 1.3])), ...Array.from({ length: 34 }, (_, i) => [-9 + i * .68, riverY(-9 + i * .68), .85]), [2.0, .4, 1.7], [2.9, -.3, 1.3], [2.9, -1.3, 1.0], [3.5, 1.0, 1.0], ...Object.values(SITES).map(([x, y]) => [x, y, 1.9]), [3.2, -1.9, 1.4], [-2.0, 1.3, 1.4], [5.3, 1.6, 1.4]];
const TOOL_KIND = { bag: 'bag', bucket: 'bucket', sapling: 'youngTree', torch: 'torch' };

function heading(from, to) { const x = to[0] - from[0], y = to[1] - from[1], l = Math.hypot(x, y) || 1; return [x / l, y / l, 0]; }

let scene = { key: '', cands: [], labels: [], guide: [], fxList: [] };
let near = null, walked = 0;

function setupWorld(E) {
  E.frame = (real, T) => frame(E, real, T);
  E.lens = lens;
  arrange(true);
}

/** Kural durumuna göre nesneleri ve oyuncuyu yerleştirir. */
function arrange(first) {
  const E = engine; if (!E || !K.S) return;
  if (scene.glide) endGlide(E);
  const S = K.S, v = R.variant(S), lay = R.layout(S);
  const key = `${S.li}:${S.vi}:${S.round}`;
  const newRound = key !== scene.key && !(scene.key.startsWith(`${S.li}:${S.vi}:`) && ['find', 'tool'].includes(S.stage));
  const sameScene = scene.key.startsWith(`${S.li}:${S.vi}:`);
  if (R.level(S).task && S.stage !== 'done') return arrangeTask(E, S, key, sameScene);
  if (sameScene) { scene.key = key; updateWorld(); return; }
  if (S.stage === 'done') { updateWorld(); return; }
  const again = scene.key.startsWith('0:') && S.li === 0; // birinci bölümün sonraki turu
  scene = { key, cands: [], labels: [], guide: [], fxList: [], newRound };
  E.kit.clear(); E.fx.clear(); near = null;
  E.setPaths(true);
  E.water.clear(); E.water.setDirty(0); E.setMode(R.level(S).mode);
  // çevre sorunları her bölümde ormanda durur (kuş ve insan bölümlerinde görev yeri)
  const site = (name) => SITES[name] || MORE_SITES[name];
  if (S.li >= 2) {
    const show = S.li === 2 ? R.PROBLEMS : [v];
    for (const name of show) buildProblem(E, name, site(name));
  }
  if (S.li === 0) {
    E.become('squirrel'); courseProps(E);
    lay.log.forEach((thing, i) => {
      const [tree, inside] = FIRST_SPOTS[i], pos = treeSpot(tree, inside), m = mouth(tree), along = Math.atan2(m.dir[1], m.dir[0]);
      // olta dal boyunca yatar; öteki eşyalar dala yan durur ki yüzleri gelene görünsün
      E.kit.add(thing, thing, pos, thing === 'rod' ? along + 1.15 : along + 1.3, { gloss: .5, scale: (thing === 'rod' ? .44 : .15) / E.kit.size(thing), blob: false });
      scene.cands.push({ id: thing, item: thing, at: [pos[0], pos[1], pos[2] + .03] });
    });
    // sonraki turlar sincabın durduğu yerden başlar: yuvadan aynı yürüyüş yinelenmez
    if (!again) { E.place(null); E.player.pitch = -.28; }
    scene.guide = [TREES[FIRST_SPOTS[lay.log.indexOf(v)][0]].at];
  } else if (S.li === 2) {
    E.become('jay');
    for (const name of R.PROBLEMS) scene.cands.push({ id: name, at: onGround(...site(name), .3), reach: 2.6, air: 3.4, look: [`p-${name}`, `p-${name}-0`, `p-${name}-1`, `p-${name}-2`] });
    E.place([1.6, 2.2, 3.0], heading([1.6, 2.2], [1.2, -.6]), -.3); // meşenin yanında, gövdeye çarpmadan havalanır
    scene.guide = scene.cands.map((c) => c.at);
  } else {
    E.become('human');
    const from = START[v], to = site(v), straight = heading(from, to), far = Math.hypot(to[0] - from[0], to[1] - from[1]);
    // doğru yer her turda sağda, ortada ya da solda kalır: bakış yönü cevabı söylemez
    const SPREAD = [-.62, 0, .62], spin = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), 0];
    const slot = (S.vi + R.SITE_DECOYS.indexOf(v) + S.round) % 3, h = spin(straight, -SPREAD[slot]), side = [-h[1], h[0]];
    const pt = (f, s, lift = 0) => onGround(from[0] + h[0] * f + side[0] * s, from[1] + h[1] * f + side[1] * s, lift);
    const others = R.SITE_DECOYS.filter((p) => p !== v);
    scene.spots = { [v]: to };
    SPREAD.filter((_, i) => i !== slot).forEach((a, i) => { const d = spin(h, a), p = others[i], at = [from[0] + d[0] * Math.min(far, 7), from[1] + d[1] * Math.min(far, 7)]; scene.spots[p] = at; buildProblem(E, p, at); });
    if (v !== 'stumps') [[-.2, -1.0], [.85, -.55], [1.3, .35]].forEach(([dx, dy], i) => E.kit.add(`soil-${i + 1}`, 'soil', onGround(scene.spots.stumps[0] + dx, scene.spots.stumps[1] + dy), 0, { scale: 1.3 }));
    // araçlar kampın çevresine dağınık durur, sıraya dizilmez
    lay.tools.forEach((tool, i) => { const [f, s] = [[2.5, -1.2], [3.0, -.42], [3.0, .42], [2.5, 1.2]][i], pos = pt(f, s); E.kit.add(`tool-${tool}`, TOOL_KIND[tool], pos, Math.atan2(h[1], h[0]) + Math.PI, { gloss: .5, scale: 1.35 }); scene.cands.push({ id: tool, item: `tool-${tool}`, at: pos, reach: .95, label: `obj.${tool}`, dim: .45 }); });
    scene.h = h; scene.side = side; scene.pt = pt; scene.site = to; scene.from3 = [from[0], from[1], 0];
    if (v === 'litter') {
      courseProps(E);
      // dört çöp ormanın dört ayrı köşesinde; yerlerini ipucundaki yer sözleri söyler
      const logTop = logPoint(E.D.placed.log[1], 1.2);
      const where = { bottle: onGround(...LITTER_AT.bottle, .01), can: onGround(...LITTER_AT.can, .01), newspaper: onGround(...LITTER_AT.paper, .01), jar: [logTop[0], logTop[1], logTop[2] + .05] };
      const kind = { bottle: 'litterBottle', can: 'litterCan', newspaper: 'newspaper', jar: 'jar' };
      R.LITTER.forEach((thing, i) => E.kit.add(`collect-${i + 1}`, kind[thing], where[thing], 1.1 + i * 1.9, { gloss: .5, scale: thing === 'newspaper' || thing === 'jar' ? 1.3 : 1.2, blob: thing !== 'jar' }));
      const bh = heading(BIN_VIEW.from, BIN_VIEW.to), bs = [-bh[1], bh[0]];
      lay.bins.forEach((b, i) => { const k = (i - 1.5) * .62; E.kit.recycleBin(`bin-${b}`, b, onGround(BIN_VIEW.to[0] + bs[0] * k, BIN_VIEW.to[1] + bs[1] * k), Math.atan2(bh[1], bh[0]) + Math.PI); });
    }
    if (v === 'stumps') [[-.2, -1.0], [.85, -.55], [1.3, .35]].forEach(([dx, dy], i) => E.kit.add(`plant-${i + 1}`, 'soil', onGround(to[0] + dx, to[1] + dy, .0), 0, { scale: 1.3 }));
    E.place([from[0], from[1], 0], h, -.46);
    scene.guide = [pt(2.2, 0)]; scene.from = [from[0], from[1], 0]; scene.v = v;
  }
  updateWorld();
}

function buildProblem(E, name, at) { problem(E, scene.fxList, name, at); }

/** L05+: her adımın seçenekleri ve kimin gözünden oynandığı kuraldan gelir. */
function arrangeTask(E, S, key, sameScene) {
  const step = R.step(S), who = R.whoOf(S), n = R.level(S).n;
  E.setPaths(n !== 2);
  if (!sameScene || S.stage === 'intro') { scene = { key, cands: [], fxList: [], group: '' }; E.kit.clear(); E.fx.clear(); near = null; E.water.clear(); E.water.setDirty(0); E.setMode(R.level(S).mode); }
  scene.key = key;
  E.U.uTidy.value.set(2.3, -.55, R.whoOf(S) === 'squirrel' ? 1.9 : 0);
  // yalnız söyleme adımı (kayıttan dönünce de) bir önceki seçim adımının sahnesinde geçer
  const built0 = step.opts ? step : R.steps(S).slice(0, S.step + 1).reverse().find((x) => x.opts);
  const group = who === 'human' ? 'human' : built0?.opts ? `${who}:${built0.opts.join()}` : scene.group;
  if (scene.group !== group) {
    E.kit.clear(); E.fx.clear(); E.water.clear(); E.water.setDirty(0); scene.fxList = []; near = null;
    E.become(who);
    if (who === 'squirrel' && /^(at_|br_|note_|camp_)/.test(built0?.opts?.[0] || '')) courseProps(E, n === 2 ? 1.9 : 1);
    const built = buildStep(E, { n, who, opts: built0?.opts ? R.layout(S).opts[built0.opts.join()] : null, variantIndex: S.vi, steps: R.steps(S), layout: R.layout(S).opts, fx: scene.fxList });
    // dal yolunda görev ilerlerken sincap yuvaya ışınlanmaz: gittiği yerden devam eder
    const goOn = who === 'squirrel' && S.step > 0 && scene.who === 'squirrel';
    scene.group = group; scene.who = who; scene.all = built.cands || null; scene.byId = built.all || null;
    if (!goOn) { E.place(built.start.at, built.start.look, built.start.pitch); scene.startPose = [built.start.at, built.start.look, built.start.pitch]; }
    // süzülme bölümü kovukta değil, dalın üstünde başlar: ağaca dönünce «Süzül» çıkar
    if (!goOn && n === 2) E.place(onLimb(1.25), [1, 0, 0], -.12);
  }
  if (who === 'human') {
    applyWork(E, S);
    const layout = R.layout(S).opts;
    scene.cands = step.opts ? (layout[step.opts.join()] || step.opts).filter((o) => !S.done_work.includes(o)).map((o) => scene.byId[o]).filter(Boolean) : [];
  } else {
    // seçilmiş olan artık aday değil (sincap topladığını yanına alır)
    for (const c of scene.all || []) if (S.done_work.includes(c.id) && c.item && who !== 'jay' && !/^(feature-|camp_|h_)/.test(c.item)) E.kit.remove(c.item);
    scene.cands = step.opts ? (scene.all || []).filter((c) => step.keep || !S.done_work.includes(c.id)) : [];
  }
  scene.guide = scene.cands.map((c) => c.at);
}

/** Yapılan işlerin ormanda bıraktığı izler (kayıttan dönüşte de aynı sahne kurulur). */
function applyWork(E, S) {
  const steps = R.steps(S);
  let carried = null;
  scene.applied ||= new Set();
  S.done_work.forEach((id, i) => {
    const step = steps[i];
    if (step.carry) { carried = id; return; }
    if (!step.put && !id.startsWith('use_')) return;
    const item = carried; carried = null;
    if (scene.applied.has(i)) return; scene.applied.add(i);
    const c = scene.byId[id];
    if (step.put) {
      const p = c.at, flat = [p[0], p[1], groundZ(p[0], p[1])];
      const kind = E.kit.get(item)?.kind;
      if (kind === 'sign') E.kit.pose(item, id.startsWith('board_') ? flat : [flat[0] - .12, flat[1] - .12, flat[2]], YAW, id.startsWith('board_') ? .75 : 1.0);
      else { const top = E.kit.get(id); E.kit.pose(item, [p[0], p[1], flat[2] + (top ? top.top * top.o.scale.x - .06 : .3)], .5, 1.3); }
      if (id.startsWith('board_')) E.kit.remove(id);
      return;
    }
    const target = id.slice(4), drop = (...ids) => { for (const f of scene.fxList.slice()) if (ids.includes(f.id)) { E.fx.remove(f.e); scene.fxList.splice(scene.fxList.indexOf(f), 1); } };
    const at = c.at, ground = [at[0], at[1], groundZ(at[0], at[1])];
    if (item) E.kit.remove(item);
    if (target === 'tap') { drop('drip'); E.water.clear(); }
    if (target === 'fire') drop('flame', 'smoke');
    if (target === 'litter') E.kit.remove('p-litter');
    if (target === 'stumps') [[-.3, .25], [.3, -.1], [.05, .4]].forEach(([dx, dy], k) => E.kit.add(`new-${k}`, 'sapling', [ground[0] + dx, ground[1] + dy, ground[2]], k, { scale: .9 }));
    if (target === 'radio') drop('noise');
    if (target === 'lamp') { drop('glow'); E.kit.remove('lamp'); E.kit.add('lamp', 'lampOff', ground, 0, { scale: 1.6 }); }
    if (target === 'balloons') E.kit.remove('balloons');
    E.sound.play('rustle', .5);
  });
  if (R.level(S).n === 19 && S.done_work.includes('board_1') && !scene.forward) { scene.forward = true; nearSuggestions(E, scene.byId, S.done_work); }
  // eldeki eşya
  scene.carried = carried;
}
const HAND = new THREE.Vector3();
const LITTER_KIND = { bottle: 'litterBottle', can: 'litterCan', newspaper: 'newspaper', jar: 'jar' };
/** Ayırma adımı: istenen çöp insanın elindedir; kutuları örtmesin diye küçük ve aşağıda-sağda durur. */
function holdLitter(E) {
  const S = K.S, on = S.li === 3 && R.variant(S) === 'litter' && (S.stage === 'bin' || (S.stage === 'wrong' && S.back === 'bin'));
  if (!on) { if (E.kit.get('held')) { E.kit.remove('held'); handUnder(E, false); } return; }
  const piece = R.litterNow(S), kind = LITTER_KIND[piece];
  if (E.kit.get('held')?.kind !== kind) E.kit.add('held', kind, [0, 0, -9], 0, { gloss: .6, blob: false });
  // kartın altında kalmaz: ekranda sağ alt üçte birde, kameraya göre sabit
  const wide = E.camera.aspect > 1.9;
  HAND.set(wide ? .36 : .27, wide ? -.17 : -.19, -.62).applyMatrix4(E.camera.matrixWorld);
  E.kit.pose('held', [HAND.x, HAND.y, HAND.z], Math.atan2(E.camera.position.y - HAND.y, E.camera.position.x - HAND.x) + .6, .17 / E.kit.size(kind));
  handUnder(E, true, wide ? .36 : .27, wide ? -.17 : -.19, -.62);
}
/** Taşınan şey boşlukta durmaz: altında onu tutan el görünür. */
function handUnder(E, on, x, y, z) {
  let it = E.kit.get('hand');
  if (!on) { if (it) E.kit.remove('hand'); return; }
  if (!it) it = E.kit.add('hand', 'hand', [0, 0, -9], 0, { gloss: .18, blob: false });
  HAND.set(x, y - .004, z).applyMatrix4(E.camera.matrixWorld);
  E.kit.pose('hand', [HAND.x, HAND.y, HAND.z], 0, 1.05);
  it.o.quaternion.copy(E.camera.quaternion); it.s.quaternion.copy(E.camera.quaternion);
}
function holdCarried(E) {
  const it = scene.carried && E.kit.get(scene.carried); if (!it) return handUnder(E, false);
  const sign = it.kind === 'sign', s = sign ? .34 : .55;
  HAND.set(.24, sign ? -.34 : -.26, -.66).applyMatrix4(E.camera.matrixWorld);
  E.kit.pose(scene.carried, [HAND.x, HAND.y, HAND.z], Math.atan2(E.camera.position.y - HAND.y, E.camera.position.x - HAND.x), s);
  handUnder(E, true, .24, sign ? -.34 : -.26, -.66);
}

/** Aynı turda ilerleyen iş: toplanan çöp, dökülen su, dikilen fidan, çözülen sorun. */
function updateWorld() {
  const E = engine, S = K.S; if (!E) return;
  if (R.level(S).task || S.li !== 3) return;
  const v = R.variant(S);
  if (!['intro', 'tool'].includes(S.stage) && !(S.stage === 'wrong' && S.back === 'tool')) for (const k of R.TOOLS) E.kit.remove(`tool-${k}`);
  if (v === 'litter') {
    for (const w of S.done_work) if (!(E.pick.busy && scene.picking === w)) E.kit.remove(w);
    // ayırma zamanı: dört kutu karşıda, adları görünür
    if (S.stage === 'bin' && !scene.atBins) { scene.atBins = true; E.place(onGround(...BIN_VIEW.from), heading(BIN_VIEW.from, BIN_VIEW.to), -.38); }
  }
  // kayıttan dönüşte de ateş sönük, odunlar kara ve ıslak
  if (v === 'fire' && S.done_work.includes('pour') && !scene.pouring) {
    for (const f of scene.fxList.slice()) if (f.id === 'flame' || f.id === 'smoke') { E.fx.remove(f.e); scene.fxList.splice(scene.fxList.indexOf(f), 1); }
    const it = E.kit.get('p-fire'); if (it && it.kind !== 'fireOut') { const at = it.pos.toArray(), scale = it.o.scale.x; E.kit.remove('p-fire'); E.kit.add('p-fire', 'fireOut', at, 0, { scale, gloss: .85 }); }
    wisp(E);
  }
  if (v === 'stumps') for (const w of S.done_work) { const spot = E.kit.get(w); if (spot && spot.kind === 'soil') { const p = spot.pos.toArray(); E.kit.add(w, 'sapling', p, 0, { scale: .4 }); scene.grow = (scene.grow || []).concat(w); } }
}

// ------------------------------------------------------------ her kare: yakınlık, etiketler, yol gösterici
const V3 = new THREE.Vector3();
/** Sönmüş ateş ıslaktır ve tüter: ince, ak bir duman sürer. */
function wisp(E) {
  const it = E.kit.get('p-fire'); if (!it || scene.fxList.some((f) => f.id === 'wisp')) return;
  const p = it.pos.toArray(); scene.fxList.push({ id: 'wisp', e: E.fx.add('wisp', [p[0], p[1], p[2] + .06]) });
}
/** Yanına gidilip seçilebilecek şeyler (doğrusu yanlışı belli değil). */
function pickables() {
  const E = engine, S = K.S, stage = S.stage;
  if (stage === 'find') return scene.cands.map((x) => ({ action: `take-${x.id}`, at: x.at, item: E.kit.get(x.item) ? x.item : E.kit.get(`p-${x.id}`) ? `p-${x.id}` : E.kit.get(`p-${x.id}-0`) ? `p-${x.id}-0` : null, air: x.air, look: x.look }));
  if (stage === 'tool') return scene.cands.map((x) => ({ action: `tool-${x.id}`, at: x.at, item: x.item }));
  if (stage === 'do') {
    const v = R.variant(S);
    const own = R.FIX[v].works.filter((w) => !S.done_work.includes(w)).map((w) => [w, w === 'pour' ? 'p-fire' : w]);
    const decoys = S.done_work.length ? [] : R.SITE_DECOYS.filter((p) => p !== v).map((p) => [`try-${p}`, `p-${p}`]);
    return own.concat(decoys).map(([action, item]) => { const it = E.kit.get(item); return it && { action, at: it.pos.toArray(), item }; }).filter(Boolean);
  }
  if (stage === 'bin') return R.BINS.map((b) => ({ action: `bin-${b}`, at: E.kit.get(`bin-${b}`).pos.toArray(), item: `bin-${b}` }));
  return [];
}
/** Nesnenin köşeleri; kit nesnesi olmayan yer (kuşun gördüğü alan) için yarım metrelik bir kutu. */
function cornersOf(x) {
  const c = x.item && engine.kit.corners(x.item);
  if (c?.length) return c;
  return [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [0, .5].map((h) => new THREE.Vector3(x.at[0] + a * .4, x.at[1] + b * .4, x.at[2] + h))));
}
/** Bakış noktası bir nesnenin (çadır, kutu) içinde ya da ardında mı? */
const BOX = new THREE.Box3();
function inThing(p, except) {
  for (const id of engine.kit.items.keys()) {
    if (id === except || id !== 'tent') continue; // yalnız çadır görüşü kapatacak kadar büyük ve içi dolu
    const c = engine.kit.corners(id);
    if (c?.length && BOX.setFromPoints(c).expandByScalar(.04).containsPoint(p)) return true;
  }
  return false;
}
function blocked(from, to, except) {
  const p = new THREE.Vector3();
  for (let i = 0; i < 8; i++) { p.copy(from).lerp(to, i / 10); if (engine.world.query(p, .02).d < -.015 || (i % 2 === 0 && inThing(p, except))) return true; }
  return false;
}
const UI_BOXES = ['card', 'tools', 'map-btn', 'leap', 'mute'];
/**
 * «Bunu al» ancak nesnenin tamamı görünürken çıkar: ekran kutusu genişliğin %8–45'i, bütünü ekranın içinde,
 * kartın ve düğmelerin altında değil, arkada bir gövdenin gerisinde değil.
 */
function screenBox(x) {
  const E = engine, W = innerWidth, H = innerHeight;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const mid = new THREE.Vector3(), pts = cornersOf(x);
  for (const p of pts) {
    mid.add(p);
    const v = V3.copy(p).project(E.camera);
    if (v.z > 1) return null;
    const px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H;
    x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
  }
  const w = (x1 - x0) / W;
  screenBox.why = { w: +w.toFixed(3), box: [x0, y0, x1, y1].map(Math.round) };
  // kuş üstünden bakınca büyük bir yer ekrana sığmaz: ortası görünüyorsa bildirebilir
  if (E.who === 'jay') {
    mid.divideScalar(pts.length);
    const v = V3.copy(mid).project(E.camera), px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H;
    if (v.z > 1 || w < .08 || px < W * .1 || px > W * .9 || py < H * .12 || py > H * .92) return null;
    const card = $('card').getBoundingClientRect();
    if ((px < card.right && py < card.bottom) || blocked(E.camera.position, mid, x.item)) return null;
    return { w, x0, y0, x1, y1, off: Math.abs(px / W * 2 - 1) + .3 * Math.abs(py / H * 2 - 1) };
  }
  if (w < .08 || w > .45 || x0 < 4 || y0 < 4 || x1 > W - 4 || y1 > H - 4) return null;
  const rects = UI_BOXES.map((id) => $(id)?.getBoundingClientRect()).filter((r) => r && r.width);
  rects.push({ left: W / 2 - 190, right: W / 2 + 190, top: H - 108, bottom: H }); // iş düğmesinin yeri
  if (rects.some((r) => x0 < r.right && x1 > r.left && y0 < r.bottom && y1 > r.top)) return null;
  mid.divideScalar(pts.length);
  if (blocked(E.camera.position, mid, x.item)) return null;
  return { w, x0, y0, x1, y1, off: Math.abs((x0 + x1) / W - 1) + .3 * Math.abs((y0 + y1) / H - 1) };
}
const FAR = { squirrel: .8, human: 5, jay: 4.2 };
// yanındaki şeyden bu kadar daha uzaktaki şey seçilemez: bakış biraz kaydı diye düğme başka eşyaya geçmez
const BESIDE = { squirrel: .15, human: .22, jay: 9 };
function reachTarget() {
  const E = engine; if (!E.live || E.hold) return null;
  // kovuğun içinden seçilmez: sincap dala çıkar
  if (E.who === 'squirrel' && E.player.den) return null;
  const c = E.player.c;
  const within = [];
  for (const x of pickables()) {
    const flat = Math.hypot(c.x - x.at[0], c.y - x.at[1]), d = E.who === 'squirrel' ? c.distanceTo(V3.fromArray(x.at)) : flat;
    // kutuya atmak için o kutunun başına gidilir: başlangıçta hiçbiri işaretli değildir
    if (d > (K.S.stage === 'bin' ? 1.25 : FAR[E.who])) continue;
    // kuş alçakta ve yüzü o yere dönükse bildirebilir: gördüğünü bildirir
    if (E.who === 'jay' && focus.on !== x.action && !(c.z - x.at[2] < (x.air ?? 3.4) && ((x.at[0] - c.x) * E.player.f.x + (x.at[1] - c.y) * E.player.f.y) / (flat || 1) > .35)) continue;
    if (x.action === focus.shun && E.who === 'jay' && performance.now() < focus.until) continue;
    within.push([x, d]);
  }
  const closest = Math.min(...within.map((w) => w[1]));
  let best = null;
  for (const [x, d] of within) {
    if (d > closest + BESIDE[E.who]) continue;
    // bakış nesneye döndüyse düğme onunladır
    const held = focus.on === x.action && focus.clear && focus.k > .85;
    // kampçıya not: dalın üstüne gelince düğme çıkar (kampçı aşağıda, ekranda olmayabilir)
    const over = x.look && E.who === 'squirrel' && d < .55;
    const box = screenBox(x) || (held || over ? { off: 0 } : null); if (!box) continue;
    // düğmede duran eşya, belirgin biçimde daha yakını çıkmadıkça düğmede kalır
    x.box = box; x.score = box.off + 2 * d - (near?.action === x.action ? .6 : 0);
    if (!best || x.score < best.score) best = x;
  }
  return best;
}
/** Alınacak şeyin üstünde duran işaret: düğme hangisini alacağını dünyada gösterir. */
const TOP = new THREE.Vector3();
function markPick(E) {
  const el = $('pick');
  if (!near || !E.live || E.hold || E.pick.busy) { el.hidden = true; return; }
  const pts = cornersOf(near);
  TOP.set(0, 0, 0); let z = -1e9;
  for (const p of pts) { TOP.add(p); z = Math.max(z, p.z); }
  TOP.divideScalar(pts.length); TOP.z = E.who === 'jay' ? TOP.z : z;
  TOP.project(E.camera);
  const x = (TOP.x + 1) / 2 * innerWidth, y = (1 - TOP.y) / 2 * innerHeight;
  el.hidden = !(TOP.z < 1 && x > 20 && x < innerWidth - 20 && y > 30 && y < innerHeight - 20);
  if (!el.hidden) el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

// ------------------------------------------------------------ bakış: yanında durunca geri çekilip nesneye bakar
const focus = { k: 0, on: null, f0: new THREE.Vector3(), pitch0: 0, clear: false, pos: new THREE.Vector3(), at: new THREE.Vector3(), seen: new THREE.Vector3(), pitch: 0, rest: 0, shun: null, until: 0, cut: null };
const LOOK = new THREE.Matrix4(), LOOKQ = new THREE.Quaternion(), camUp = new THREE.Vector3(0, 0, 1);
const STAY = { squirrel: .8, human: 2.2 };
function unfocus() { focus.roll = 0; focus.on = null; focus.k = 0; focus.clear = false; focus.shun = null; focus.cut = null; if (engine) engine.hover = false; }
/** Yeni dokunuş: asılı kuş yoluna devam eder, aynı yer birkaç saniye geri çağırmaz. */
function release() {
  if (!engine?.hover) return;
  focus.shun = focus.on; focus.until = performance.now() + 6000; focus.on = null; engine.hover = false;
  near = null; engine.kit.rim(null); renderActions();
}
/** Nesnenin (ya da sorun yerinin) bütünü kartın ve düğmenin dışındaki boş ortaya oturur. */
function frameOn(E, x) {
  const pts = (x.look || [x.item]).flatMap((id) => (id && E.kit.corners(id)) || []);
  if (!pts.length) pts.push(...cornersOf(x));
  const lo = pts[0].clone(), hi = pts[0].clone();
  for (const p of pts) { lo.min(p); hi.max(p); }
  const mid = lo.clone().add(hi).multiplyScalar(.5);
  const radius = Math.max(...pts.map((p) => p.distanceTo(mid)));
  const tanV = Math.tan(E.camera.fov * Math.PI / 360), tanH = tanV * E.camera.aspect;
  // genişliğe göre yaklaş (ince uzun fidan küçük kalmasın), boyu da ekrana sığsın
  const wide = Math.max(...pts.map((p) => Math.hypot(p.x - mid.x, p.y - mid.y)));
  const dist = x.look ? Math.min(5.5, Math.max(1.0, radius / (tanV * .46), radius / (tanH * .36)))
    : Math.min(2.4, Math.max(E.who === 'squirrel' ? .22 : .5, wide / (tanH * .18), radius / (tanV * .55)));
  const dir = new THREE.Vector3().copy(E.player.eye).sub(mid);
  dir.z = 0; dir.normalize();
  // ince uzun nesneye (olta, fener) ucundan değil yanından bakılır
  let xx = 0, yy = 0, xy = 0;
  for (const p of pts) { const dx = p.x - mid.x, dy = p.y - mid.y; xx += dx * dx; yy += dy * dy; xy += dx * dy; }
  if (!x.look && Math.hypot(xx - yy, 2 * xy) > .5 * (xx + yy)) {
    const along = .5 * Math.atan2(2 * xy, xx - yy), side = new THREE.Vector3(-Math.sin(along), Math.cos(along), 0);
    dir.copy(side.multiplyScalar(side.dot(dir) < 0 ? -1 : 1));
  }
  // çadırın ya da gövdenin içine düşen bakış yerine yana dönülür
  focus.clear = false;
  for (const turn of [0, .5, -.5, .9, -.9, 1.8, -1.8, 3.14]) {
    const side = dir.clone().applyAxisAngle(camUp, turn);
    side.z = E.who === 'squirrel' ? .75 : E.who === 'jay' ? .6 : .95; side.normalize();
    focus.pos.copy(mid).addScaledVector(side, dist);
    for (let n = 0; n < 6 && E.world.query(focus.pos, .02).d < .03; n++) focus.pos.z += .05;
    if (!blocked(focus.pos, mid, x.item)) { focus.clear = true; break; }
  }
  // hiçbir yandan açık görünmüyorsa oyuncunun kendi gözünden bakılır (gövdenin içine girilmez)
  if (!focus.clear) { focus.pos.copy(E.player.eye).addScaledVector(camUp, .06); focus.clear = E.who === 'jay'; }
  aim(E, mid, .10, .10);
}
const show = makeShow({ focus, aim, blocked, camUp, $ });
/** Nesne ekranda ortanın biraz sağında ve üstünde (ox, oy: -1…1). */
function aim(E, mid, ox, oy) {
  const fwd = mid.clone().sub(focus.pos), d = fwd.length(); fwd.divideScalar(d);
  const right = fwd.clone().cross(camUp).normalize(), up = right.clone().cross(fwd);
  const tanV = Math.tan(E.camera.fov * Math.PI / 360);
  focus.at.copy(mid).addScaledVector(right, -ox * d * tanV * E.camera.aspect).addScaledVector(up, -oy * d * tanV);
}
function chooseFocus(E, real) {
  const c = E.player.c, f = E.player.f, i = E.input;
  // pano açıkken bakış olduğu yerde kalır (geri dönerken dalın içinden geçmez)
  if (!E.live) { E.hover = false; return; }
  focus.cut = null;
  // oyuncu yürürken, zıplarken ya da bakışı çevirirken kamera karışmaz; bakışını çeviren aynı şeye geri çekilmez
  if (focus.seen.distanceTo(f) > .02 || Math.abs(E.player.pitch - focus.pitch) > .02) {
    // bir şeye bakarken küçük sürükleme bakışı ondan koparmaz; belirgin çevirme koparır
    if (!focus.on || E.who === 'jay') focus.rest = .35;
    else if (focus.f0.angleTo(f) > .4 || Math.abs(E.player.pitch - focus.pitch0) > .35) { focus.shun = focus.on; focus.on = null; focus.rest = .35; }
  }
  focus.seen.copy(f); focus.pitch = E.player.pitch;
  focus.rest -= real;
  if (E.who === 'jay') {
    // bildir düğmesi çıkınca kuş havada asılı durur ve yeri baştan sona gösterir
    const x = near && pickables().find((p) => p.action === near.action);
    if (!x || E.pick.busy) { focus.on = null; E.hover = false; return; }
    focus.on = x.action; E.hover = true; frameOn(E, x); return;
  }
  E.hover = false;
  if (i.x || i.y || i.jump) focus.shun = null;
  if (i.x || i.y || i.jump || E.player.grounded === false || focus.rest > 0 || E.pick.busy || (E.who === 'squirrel' && E.player.den)) { focus.on = null; return; }
  const reach = STAY[E.who];
  let best = null, bd = 1e9;
  const all = pickables(), span = (x) => (E.who === 'squirrel' ? c.distanceTo(V3.fromArray(x.at)) : Math.hypot(x.at[0] - c.x, x.at[1] - c.y)), closest = Math.min(...all.map(span));
  for (const x of all) {
    if (span(x) > closest + BESIDE[E.who]) continue;
    const dx = x.at[0] - c.x, dy = x.at[1] - c.y, flat = Math.hypot(dx, dy), d = E.who === 'squirrel' ? c.distanceTo(V3.fromArray(x.at)) : flat;
    if (d > (focus.on === x.action ? reach * 1.3 : reach) || focus.shun === x.action) continue;
    // en yakın değil, bakılan yöndeki en yakın; yanından geçip gittiyse de bakış yumuşakça ona döner
    const score = d * (2 - (dx * f.x + dy * f.y) / (flat || 1));
    if (score < bd) { bd = score; best = x; }
  }
  if (best && focus.on !== best.action) { focus.f0.copy(f); focus.pitch0 = E.player.pitch; }
  focus.on = best?.action || null; if (best) frameOn(E, best);
}
function lens(camera, real) {
  focus.k += ((focus.on ? 1 : 0) - focus.k) * Math.min(1, real * 6);
  // gözcü bakışında uzaktaki ağaç yaklaşır
  const base = camera.userData.fov || camera.fov, fov = focus.zoom ? base + (56 - base) * focus.k : base;
  if (Math.abs(camera.fov - fov) > .05) { camera.fov = fov; camera.updateProjectionMatrix(); }
  if (focus.k < .002) return;
  camera.position.lerp(focus.pos, focus.k);
  camera.quaternion.slerp(LOOKQ.setFromRotationMatrix(LOOK.lookAt(focus.pos, focus.at, camera.up)), focus.k);
  if (focus.roll) camera.rotateZ(focus.roll);
}

// ------------------------------------------------------------ haber: kampçı notu okur, söyleneni yapar
const KEPT = { a: 'matchbox', b: 'litterCan', c: 'snack' };
function delivery(E, S, real) {
  const camp = S.li === 4 && ['tell', 'right', 'wrong'].includes(S.stage) && S.done_work.find((w) => w.startsWith('camp_'));
  if (!camp) { if (scene.cut) { E.kit.remove('kept'); E.kit.remove('kept-bag'); scene.cut = null; } return; }
  const who = (scene.all || []).find((c) => c.id === camp); if (!who) return;
  if (!scene.cut || scene.cut.id !== camp) {
    const [x, y, z] = who.ground, face = heading([x, y], who.at), yaw = Math.atan2(face[1], face[0]), side = [-face[1], face[0]];
    E.kit.remove(camp); E.kit.person(camp, camp === 'camp_tent' ? 'camper_read' : 'camper2_read', [x, y, z], { yaw });
    const put = (f, s) => { const px = x + face[0] * f + side[0] * s, py = y + face[1] * f + side[1] * s; return [px, py, groundZ(px, py)]; };
    const from = put(.55, .42), to = put(.05, -.55), variant = R.variant(S);
    E.kit.add('kept-bag', 'bag', to, yaw, { scale: 1.5 });
    E.kit.add('kept', KEPT[variant] || 'snack', from, yaw, { scale: 1.5, blob: false });
    scene.cut = { id: camp, from, to, t: 0, yaw };
  }
  const cut = scene.cut;
  if (S.stage === 'right') cut.t += real;
  const u = Math.max(0, Math.min(1, (cut.t - .5) / 1.6));
  E.kit.pose('kept', [0, 1, 2].map((k) => cut.from[k] + (cut.to[k] - cut.from[k]) * u + (k === 2 ? Math.sin(Math.PI * u) * .75 + u * .42 : 0)), cut.yaw, 1.5 * (1 - .75 * Math.max(0, u - .7) / .3));
  // yakın çekim: kampçı sincaba (kameraya) dönük, panonun üstündeki boşlukta
  const [x, y, z] = who.ground, face = heading([x, y], who.at);
  show.frameAbove(E, new THREE.Vector3(x, y, z + .95), 1.15, new THREE.Vector3(face[0], face[1], 0), { lift: .22, except: camp });
}

// ------------------------------------------------------------ sonuç görüntüsü: yapılan iş gözün önünde
/** Sonuç ekranında karşıda duracak nesneler. */
function subjects(E, S) {
  const lv = R.level(S);
  if (lv.task) {
    const id = (S.stage === 'wrong' && S.last?.vars?.pick) || S.done_work.at(-1); if (!id) return [];
    // büyük orman günü biterken temizlenecek dere görünür
    if (lv.n === 20 && E.who === 'human') { const r = ['p-fire', 'p-litter', 'p-stumps'].filter((x) => E.kit.get(x)); if (r.length) return r; }
    const c = scene.byId?.[id] || (scene.all || []).find((x) => x.id === id);
    if (lv.n === 9 && S.stage !== 'wrong') return ['chick'].filter((x) => E.kit.get(x));
    if (S.stage === 'wrong' && E.kit.get('seen-me')) return ['seen-me', 'hawk-seen'];
    return [c?.item, id].filter((x) => x && E.kit.get(x)).slice(0, 1);
  }
  if (S.li === 0) return [S.last?.vars?.got || S.last?.vars?.want || R.target(S)].filter((x) => E.kit.get(x));
  if (S.li === 2) { const p = S.last?.vars?.here || S.last?.vars?.want; return [`p-${p}`, `p-${p}-0`, `p-${p}-1`, `p-${p}-2`].filter((x) => E.kit.get(x)); }
  if (S.li !== 3) return [];
  const v = R.variant(S);
  if (S.stage === 'wrong' && S.back === 'tool') return [`tool-${S.last.vars.got || S.last.vars.item}`].filter((x) => E.kit.get(x));
  if (S.stage === 'wrong' && S.last?.vars?.here) return [`p-${S.last.vars.here}`];
  if (v === 'litter') return R.BINS.map((b) => `bin-${b}`);
  return v === 'fire' ? ['p-fire'] : R.FIX.stumps.works;
}
function resultView(E, S, real) {
  for (const a of (scene.anims || []).slice()) { a.t += real; a.run(a.t); if (a.t >= a.dur) scene.anims.splice(scene.anims.indexOf(a), 1); }
  if (scene.hold > 0) scene.hold -= real;
  const root = document.documentElement;
  if (scene.hold > 0) root.dataset.result = '1'; else delete root.dataset.result;
  if (!['tell', 'right', 'wrong'].includes(S.stage) || (S.li === 4 && scene.cut) || (S.li === 2 && S.stage === 'tell') || (S.stage === 'tell' && (S.li === 5 || S.li === 7))) { scene.framed = null; return; }
  const ids = subjects(E, S); if (!ids.length) { scene.framed = null; return; }
  const key = `${S.stage}.${S.step}.${ids.join()}.${innerWidth}x${innerHeight}.${Math.round($('panel').getBoundingClientRect().top)}`;
  if (scene.framed?.key !== key) {
    // fidanlar kamera kurulurken henüz küçüktür: kadraj büyümüş boylarına göre hesaplanır
    const grown = ids.flatMap((id) => { const it = E.kit.get(id); if (it?.kind !== 'sapling') return []; const k = 1.85 / it.o.scale.x; return E.kit.corners(id).map((p) => p.clone().sub(it.pos).multiplyScalar(k).add(it.pos).toArray()); });
    const box = show.around(E, ids, grown); if (!box) return;
    const from = S.li === 3 && scene.from ? new THREE.Vector3(...scene.from) : E.player.eye.clone();
    show.frameAbove(E, box.mid, box.radius, from.sub(box.mid), { except: ids[0], ...(S.li === 3 && R.variant(S) === 'stumps' ? { max: 3.6, lift: .62 } : {}), ...(E.kit.get('seen-me') ? { max: .95, lift: .4 } : R.level(S).n === 9 ? { max: .8, lift: .95 } : {}), min: S.li === 3 ? (R.variant(S) === 'stumps' ? 2.7 : 1.9) : E.who === 'jay' ? 2.6 : R.level(S).n === 9 && S.stage !== 'wrong' ? .62 : E.kit.get('seen-me') ? .8 : E.who === 'squirrel' ? .45 : 1.2 });
    scene.framed = { key, pos: focus.pos.clone(), at: focus.at.clone() };
  }
  focus.pos.copy(scene.framed.pos); focus.at.copy(scene.framed.at); focus.on = 'cut'; focus.k = 1;
}
const animate = (dur, run) => (scene.anims ||= []).push({ t: 0, dur, run });

// ------------------------------------------------------------ süzülme (ikinci bölüm)
/** Gözcü bakışı: süzülmeden önce konulacak ağaç ve yanındaki belirti (dere, çadır, yaşlı meşe) yukarıdan görünür.
 *  Yapraklar yalnız o bakış çizgilerinden açılır. İşaret her ağaçta aynıdır: doğrusunu söylemez. */
/** Gözcü kameraları: ağacın ağzına göre yer; `mix` bakış noktasını belirtiye doğru kaydırır. */
const SCOUT = { river: { from: [-2.2, 5.6, 9.3], mix: .34, oy: .05 }, tent: { from: [-2.7, -3.7, 8.7], mix: .34, oy: .05 }, oak: { at: [3.6, 3.4, 9.0], mix: .45, oy: 0 } };
const NEAR_SIZE = [['feature-river', 1.35], ['feature-oak', 1.25], ['feature-tent', 1.6]];
const LAND = new THREE.Vector3(), MARKS = { river: () => [8.0, riverY(8.0), .1], tent: () => [...LITTER_AT.tent, .7], oak: () => [0, 0, 6.2] };
function glideView(E, S) {
  const on = R.level(S).n === 2 && S.stage === 'find' && E.live && E.who === 'squirrel';
  const from = E.player.c, seen = E.U.uSight.value, mark = $('landing');
  const key = on && !scene.glide ? scene.aim : null;
  focus.zoom = !!key;
  // kuş evi, kovuk ve yuva yalnız uzaktan bakışta büyür; yanına konunca gerçek boyundadır (dev kutu olmaz)
  if (R.level(S).n === 2) for (const [id, near1] of NEAR_SIZE) { const it = E.kit.get(id); if (!it) continue; it.big ??= it.o.scale.x; it.o.scale.setScalar(key ? it.big : near1); }
  if (!key) {
    // henüz bir ağaca dönmedi: üç ağaca giden çizgiler açık durur
    E.U.uSightFrom.value.set(from.x, from.y, from.z + 1.4, on ? 2.1 : 0);
    if (on) Object.keys(TREES).forEach((k, i) => { const at = onPath(k, .95); seen[i].set(at[0], at[1], at[2] + .2); });
    mark.hidden = true; return;
  }
  // yakından gözcü bakışı: ağacın ağzındaki şey (kuş evi, kovuk, yuva) büyük, yanındaki belirti aynı karede
  const m = mouth(key), at = onPath(key, .95), lm = MARKS[key](), view = SCOUT[key];
  LAND.set(m.at[0] + m.dir[0] * .15, m.at[1] + m.dir[1] * .15, m.at[2] + .12);
  if (view.at) focus.pos.set(...view.at); else focus.pos.set(m.at[0] + view.from[0], m.at[1] + view.from[1], view.from[2]); // meşe: kamera yaşlı meşenin ardında
  TOP.set(LAND.x + (lm[0] - LAND.x) * view.mix, LAND.y + (lm[1] - LAND.y) * view.mix, LAND.z + (lm[2] - LAND.z) * view.mix);
  aim(E, TOP, .2, view.oy); focus.on = 'cut';
  E.U.uSightFrom.value.set(focus.pos.x, focus.pos.y, focus.pos.z, 2.6);
  seen[0].copy(LAND); seen[1].set(lm[0], lm[1], lm[2]); seen[2].set(at[0], at[1], key === 'oak' ? 6.0 : 3.5);
  foldCard(false); // İngilizce ipucu nişan alırken açık kalır
  V3.copy(LAND).project(E.camera);
  const x = (V3.x + 1) / 2 * innerWidth, y = (1 - V3.y) / 2 * innerHeight;
  mark.hidden = !(focus.k > .9 && V3.z < 1 && x > 0 && x < innerWidth && y > 0 && y < innerHeight);
  if (!mark.hidden) { mark.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; mark.lastElementChild.textContent = t('glide.mark'); }
}
function beginGlide() {
  const E = engine, key = scene.aim; if (!E || !key || scene.glide) return;
  focus.zoom = false;
  scene.glide = show.startGlide(E, key); scene.glide.steer = 0; E.cine = true; E.letGo(); near = null; E.kit.rim(null);
  E.sound.play('rustle', .6); $('do').replaceChildren(); $('balance').hidden = false; $('balance').querySelector('span').textContent = t('glide.balance');
}
/** Kaçan süzülüş: sincap takla atarak yaprakların arasından düşer, kart yere inince gelir. */
function tumble(E, g, real) {
  const f = g.fall; f.t += real;
  const a = f.t * 6, ground = show.groundZ(f.p.x, f.p.y) + .25;
  focus.pos.set(f.p.x + f.dir.x * f.t * .8, f.p.y + f.dir.y * f.t * .8, Math.max(ground + .7, f.p.z - 4.2 * f.t * f.t));
  focus.at.set(focus.pos.x + Math.cos(a) * 1.5, focus.pos.y + Math.sin(a) * 1.5, focus.pos.z - .6 - .9 * Math.sin(a * .7));
  focus.roll = Math.sin(a * 1.1) * 1.7; focus.on = 'cut'; focus.k = 1;
  if (f.t < 1.5) return;
  // kart, düz duran bir orman tabanı karesinin üstüne gelir (görüntü kartla donar)
  if (!f.flat) { f.flat = true; focus.roll = 0; focus.at.set(focus.pos.x + f.dir.x * 2, focus.pos.y + f.dir.y * 2, focus.pos.z - .5); return; }
  focus.roll = 0; endGlide(E); E.sound.play('land', .9, .7);
  showFell(E, { text: 'fell.glide', button: 'fell.glideGo', go: () => {} });
}
function glideFrame(E, real) {
  if (scene.glide.fall) return tumble(E, scene.glide, real);
  const g = scene.glide, state = show.glide(E, g, real, -E.input.x * real * 1.4 - g.steer); g.steer = 0;
  $('balance').querySelector('b').style.left = `${50 - Math.max(-1, Math.min(1, g.off)) * 46}%`;
  $('balance').classList.toggle('danger', Math.abs(g.off) > .6);
  if (state === 'fly') return;
  if (state === 'fall') { g.fall = { t: 0, p: focus.pos.clone(), dir: g.to.clone().sub(g.from).setZ(0).normalize() }; $('balance').hidden = true; E.sound.play('rustle', .9); chime([196, 147]); return; }
  endGlide(E);
  E.place(g.land.at, g.land.face, -.12); E.sound.play('land', .6); render();
}
function endGlide(E) { scene.glide = null; scene.aim = null; E.cine = false; unfocus(); $('balance').hidden = true; }
let dragX = null;
addEventListener('pointerdown', (e) => { dragX = e.clientX; });
addEventListener('pointermove', (e) => { if (scene.glide && dragX !== null) { scene.glide.steer += (e.clientX - dragX) / (innerWidth * .28); dragX = e.clientX; } });
addEventListener('pointerup', () => { dragX = null; });

// ------------------------------------------------------------ rüzgâr (beşinci bölüm): not ağızdayken dur
function windFrame(E, S, real) {
  const box = $('wind');
  const on = R.level(S).n === 5 && S.stage === 'find' && S.step === 1 && E.live && E.who === 'squirrel' && !E.player.den && $('fell').hidden;
  if (!on) { if (!box.hidden) { box.hidden = true; $('whirl').classList.remove('gust'); } scene.windT = 0; scene.wind = null; return; }
  scene.windT = (scene.windT || 0) + real;
  const state = show.windState(scene.windT);
  box.hidden = state === 'calm'; box.className = state; if (!box.hidden) box.textContent = t(state === 'warn' ? 'wind.warn' : 'wind.stop');
  $('whirl').classList.toggle('gust', state === 'gust');
  if (state === 'gust' && scene.wind !== 'gust') E.sound.play('rustle', .9, .6);
  scene.wind = state;
  if (state === 'gust' && (E.input.x || E.input.y || E.input.jump || !E.player.grounded)) {
    const note = S.done_work.find((w) => w.startsWith('note_')); box.hidden = true; $('whirl').classList.remove('gust'); scene.windT = 0;
    chime([196, 147]); E.letGo();
    showFell(E, { title: 'wind.lost.title', text: 'wind.lost.text', button: 'wind.lost.go', go: () => { const key = note.slice(5), at = treeSpot(key, false), m = mouth(key); E.place(at, [m.at[0] - at[0], m.at[1] - at[1], 0], -.15); } });
  }
}

const labelEls = new Map();
function label(E, id, pos, text, lift, pin) {
  let el = labelEls.get(id);
  if (!el) { el = document.createElement('span'); el.className = 'tag'; el.lang = 'en'; $('tags').append(el); labelEls.set(id, el); }
  if (el.textContent !== text) el.textContent = text;
  V3.set(pos[0], pos[1], pos[2] + lift).project(E.camera);
  const w = innerWidth, h = innerHeight;
  let x = (V3.x + 1) / 2 * w, y = (1 - V3.y) / 2 * h;
  const card = $('card').getBoundingClientRect();
  // sabitlenen ad ekrandan taşmaz ve kartın altında kalmaz
  if (pin) { x = Math.min(w - 90, Math.max(90, x)); y = Math.min(h - 120, Math.max(64, y)); if (x < card.right + 60 && y < card.bottom + 24) x = card.right + 70; }
  const under = $('do').firstElementChild?.getBoundingClientRect();
  const show = V3.z < 1 && x > 40 && x < w - 40 && y > 40 && y < h - 8 && !(x < card.right + 50 && y < card.bottom + 20) && !(under && x > under.left - 40 && x < under.right + 40 && y > under.top - 4);
  el.hidden = !show;
  if (show) el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
  return el;
}

function frame(E, real) {
  const S = K.S;
  if (R.level(S).task && E.who === 'human') holdCarried(E);
  holdLitter(E);
  stalk(E, real);
  // sincap kovuğun dibinde ya da ormanın çok uzağında kaybolursa göreve döner
  if (scene.glide) { glideFrame(E, real); for (const el of labelEls.values()) el.hidden = true; $('pick').hidden = true; $('landing').hidden = true; return; }
  chooseFocus(E, real); delivery(E, S, real); resultView(E, S, real); windFrame(E, S, real);
  const aimed = R.level(S).n === 2 && S.stage === 'find' && E.live && E.who === 'squirrel' && !E.player.den && E.player.grounded && !E.pick.busy ? show.aimedTree(E) : null; // alma hareketi sürerken nişan açılmaz
  if (aimed !== (scene.aim || null)) { scene.aim = aimed; renderActions(); }
  glideView(E, S);
  let found = E.hover ? near : reachTarget();
  // kuş süzülürken durmaz: gördüğü yerin düğmesi birkaç saniye kalır
  if (E.who === 'jay') {
    if (found) found.seen = performance.now();
    else if (near && E.live && !E.hold && performance.now() - near.seen < 3000 && Math.hypot(E.player.c.x - near.at[0], E.player.c.y - near.at[1]) < FAR.jay + 2) found = near;
  }
  const id = found?.action || null;
  if (id !== (near?.action || null)) { near = found; E.kit.rim(found?.item || null); renderActions(); }
  else if (found) near = found;
  const used = new Set();
  const want = (key, pos, text, lift, pin) => { used.add(key); label(E, key, pos, text, lift, pin); };
  if (E.live && S.li === 3 && S.stage === 'bin') for (const b of R.BINS) {
    const pos = E.kit.get(`bin-${b}`).pos;
    if (Math.hypot(E.player.c.x - pos.x, E.player.c.y - pos.y) < 9) want(`bin-${b}`, pos.toArray(), t(`en.bin.${b}`), .72);
  }
  // meşeye nişan alırken yaşlı meşe belirtisi gövdesinden tanınır (hedef, arkasındaki ağaçtır)
  if (R.level(S).n === 2 && S.stage === 'find' && scene.aim === 'oak' && !scene.glide) want('old-oak', [0, 0, 8.4], 'the old oak', 0, true);
  // bakıldıktan sonra yerin İngilizce adı görünür (önce değil)
  if (R.level(S).n === 2 && ['right', 'wrong'].includes(S.stage)) { const id = subjects(E, S)[0], it = id && E.kit.get(id); if (it) want('seen', it.pos.toArray(), id.startsWith('br_') ? 'the feather' : t(`name.at_${id.split('-')[1]}`), .3); }
  for (const [key, el] of labelEls) if (!used.has(key)) el.hidden = true;
  markPick(E);
  if (scene.grow?.length) for (const w of scene.grow.slice()) { const it = E.kit.get(w); if (!it) { scene.grow.splice(scene.grow.indexOf(w), 1); continue; } const s = Math.min(1.85, it.o.scale.x + real * 2); it.o.scale.setScalar(s); it.s.scale.setScalar(s); if (s >= 1.85) scene.grow.splice(scene.grow.indexOf(w), 1); }
  // kaynaktaki kural: yüksekten düşen sincap yuvadan yeniden başlar (görev durumu korunur)
  $('whirl').hidden = !(E.live && E.who === 'squirrel' && E.player.tumble > 0);
  if (downed) return;
  if (E.live && E.who === 'squirrel' && $('fell').hidden) for (const e of E.player.events) if (e.type === 'land' && e.fall > DEADLY) return fallen(E);
  // yol göstergesi: görevde yalnız aranacak alanın yönü (nesne ya da uzaklık değil)
  if (free) { E.guide.quiet = false; return seekAcorns(E); }
  let left = [];
  if (S.stage === 'tool') left = scene.guide.map((p) => [p[0], p[1]]);
  else if (S.stage === 'bin') left = R.BINS.map((bin) => E.kit.get(`bin-${bin}`).pos.toArray());
  else if (S.stage === 'do' && !S.done_work.length) left = Object.values(scene.spots || {}); // ok üç yerin ortasını gösterir, doğruyu değil
  else if (S.stage === 'do' && R.variant(S) !== 'litter') left = R.FIX[R.variant(S)].works.filter((w) => !S.done_work.includes(w)).map((w) => (w === 'pour' ? E.kit.get('p-fire') : E.kit.get(w))?.pos.toArray()).filter(Boolean);
  let area = E.live && !R.level(S).task ? guideArea(E.D.placed.log[1], S.li, S.stage, left) : null;
  if (E.live && R.level(S).task && scene.guide.length) { const at = [0, 1].map((k) => scene.guide.reduce((s, p) => s + p[k], 0) / scene.guide.length); area = { at, r: Math.max(2, ...scene.guide.map((p) => Math.hypot(p[0] - at[0], p[1] - at[1]))) + 1 }; }
  E.guide.quiet = true;
  const far = area && Math.hypot(E.player.c.x - area.at[0], E.player.c.y - area.at[1]) > area.r * .8;
  E.guide.update(real, E.camera, E.player, far ? [[area.at[0], area.at[1], E.player.c.z]] : [], new Set(), !!far && !near, WHO[E.who]);
}

/** L6–L10: avcı yalnız sincap açıkta yürürken yaklaşır; yakalarsa sincap başlangıca döner, cevaplar silinmez. */
let hunter = null;
function stalk(E, real) {
  const S = K.S; if (!S) return;
  hunter ||= createHunt({ el: $('hunt'), chime, caught: (night) => {
    const n = R.level(K.S).n, T = THREATS[n];
    E.letGo(); near = null; E.kit.rim(null); $('do').replaceChildren(); $('gesture').hidden = true; chime([196, 147]); E.sound.play('land', .9, .7);
    showFell(E, { title: T ? `threat.title.${n}` : night ? 'hawk.title.owl' : 'hawk.title', text: T ? `threat.text.${n}` : 'hawk.text', button: 'hawk.go',
      go: () => (T ? scene.startPose && E.place(...scene.startPose) : E.place(onGround(...HUNT_START.at), HUNT_LOOK(), -.22)) });
  } });
  const n = R.level(S).n, T = THREATS[n];
  chickWalk(E, S, real);
  hideView(E, S);
  seenByHawk(E, S, real);
  const busy = !$('gesture').hidden || !$('note').hidden;
  const on = !free && (isHunt(n) || !!T) && E.live && (isHunt(n) ? S.stage === 'find' && E.who === 'squirrel' : ['find', 'do', 'tool', 'bin'].includes(S.stage)) && $('fell').hidden;
  const owl = n === 7 || T?.predator === 'night', clock = !!T && (!!T.time && !(T.move && E.who === 'squirrel'));
  hunter.update(E, busy ? 0 : real, { on, night: owl, label: t(T ? `threat.${n}` : n === 7 ? 'hawk.owl' : 'hawk.near'), key: `${S.li}.${S.vi}.${S.step}.${S.stage}`,
    reach: T ? (clock ? T.time : T.move || T.time) : undefined, predator: T ? !!T.predator && E.who !== 'human' : true, clock });
  pressure(E, S, on ? hunter.near : 0, T);
}
/** Sıkıştıran şey dünyada da görünür: gezgin çiçeklere yürür; ateş ve gürültü büyür. */
function pressure(E, S, p, T) {
  if (T?.walker && ['find', 'do'].includes(S.stage)) {
    const from = arenaPoint(6.4, -2.6), to = arenaPoint(3.4, -1.25), x = from[0] + (to[0] - from[0]) * p, y = from[1] + (to[1] - from[1]) * p;
    if (!E.kit.get('walker')) E.kit.person('walker', 'hiker', onGround(x, y));
    E.kit.pose('walker', onGround(x, y, Math.abs(Math.sin(performance.now() / 160)) * .02), Math.atan2(to[1] - from[1], to[0] - from[0]), 1);
  } else if (E.kit.get('walker')) E.kit.remove('walker');
  if (T?.grow) for (const f of scene.fxList || []) if (['flame', 'smoke', 'noise'].includes(f.id) && f.e.g) f.e.g.scale.setScalar(1 + p * 1.4);
}

/** Yanlış yere saklanınca: sincap orada görünür, avcı üstüne süzülür. */
function seenByHawk(E, S, real) {
  const pick = S.stage === 'wrong' && isHunt(R.level(S).n) && S.last?.vars?.pick, spot = pick && pick.startsWith('h_') && E.kit.get(pick);
  if (!spot) { for (const id of ['hawk-seen', 'seen-me']) if (E.kit.get(id)) E.kit.remove(id); scene.swoop = 0; return; }
  const u = heading([spot.pos.x, spot.pos.y], HUNT_START.at), x = spot.pos.x + u[0] * .2, y = spot.pos.y + u[1] * .2;
  if (!E.kit.get('seen-me')) { E.kit.add('seen-me', R.level(S).n === 9 ? 'chickHurt' : 'squirrel', [x, y, groundZ(x, y)], Math.atan2(-u[0], u[1]), { scale: 1.25, blob: false }); E.kit.add('hawk-seen', 'hawk', [x, y, groundZ(x, y) + .6], 0, { gloss: .25, blob: false }); chime(R.level(S).n === 7 ? [330, 262] : [1200, 880]); }
  scene.swoop = Math.min(1, (scene.swoop || 0) + real / 1.6);
  const k = 1 - scene.swoop, side = [-u[1], u[0]];
  E.kit.pose('hawk-seen', [x + side[0] * (.22 + k * .35) + u[0] * -.14, y + side[1] * (.22 + k * .35) + u[1] * -.14, groundZ(x, y) + .34 + k * .3], Math.atan2(-side[1], -side[0]), .85);
}

/** L9: cümle doğru kurulunca civciv gösterilen yere yürür. */
function chickWalk(E, S, real) {
  const chick = E.kit.get('chick'); if (!chick || R.level(S).n !== 9) return;
  const home = CHICK_HOME, spot = S.stage === 'right' && E.kit.get(S.done_work[0]);
  // yaprağın altına, mantarın arkasına, kütüğün ağzına: saklandığı yerde durur
  const u = spot ? heading([spot.pos.x, spot.pos.y], HUNT_START.at) : null, off = spot ? { h_under: .05, h_behind: -.24, h_in: .2 }[S.done_work[0]] ?? 0 : 0;
  const to = spot ? [spot.pos.x + u[0] * off, spot.pos.y + u[1] * off] : home, dx = to[0] - chick.pos.x, dy = to[1] - chick.pos.y, far = Math.hypot(dx, dy);
  if (spot) {
    // anne tavuk yanına gelir
    const side = [-u[1], u[0]], mx = to[0] + u[0] * .1 + side[0] * .2, my = to[1] + u[1] * .1 + side[1] * .2;
    if (!E.kit.get('hen')) E.kit.add('hen', 'hen', [mx + side[0] * .5, my + side[1] * .5, groundZ(mx, my)], 0, { scale: 1.2 });
    const h = E.kit.get('hen'), hx = mx - h.pos.x, hy = my - h.pos.y, hf = Math.hypot(hx, hy);
    if (hf > .02) { const s = Math.min(hf, real * .45), nx = h.pos.x + hx / hf * s, ny = h.pos.y + hy / hf * s; E.kit.pose('hen', [nx, ny, groundZ(nx, ny)], Math.atan2(hy, hx), 1.2); }
    else E.kit.pose('hen', [mx, my, groundZ(mx, my)], Math.atan2(to[1] - my, to[0] - mx), 1.2);
  } else if (E.kit.get('hen')) E.kit.remove('hen');
  if (far < .02) return;
  const step = Math.min(far, real * (spot ? .55 : 9)), x = chick.pos.x + dx / far * step, y = chick.pos.y + dy / far * step;
  E.kit.pose('chick', [x, y, groundZ(x, y) + Math.abs(Math.sin(performance.now() / 70)) * .018], Math.atan2(dy, dx), 1.15);
}

/** Saklanınca sincap saklandığı yerden bakar: yaprağın altı, mantarın arkası, kütüğün içi. */
const HIDE_AT = { h_under: [-.32, .0, .12], h_behind: [-.34, -.06, .17], h_between: [-.16, -.04], h_in: [.02, -.02], h_rocks: [-.72, -.08, .24], h_saplings: [-.12, -.08], h_water: [-.45, -.2] };
function hideView(E, S) {
  const n = R.level(S).n, key = `${S.li}.${S.vi}`;
  if (free || (n !== 6 && n !== 8) || S.stage !== 'tell' || scene.hid === key) return;
  const id = S.done_work[0], it = id && E.kit.get(id), at = it && HIDE_AT[id]; if (!at) return;
  scene.hid = key;
  const two = E.kit.get(`${id}-2`), cx = two ? (it.pos.x + two.pos.x) / 2 : it.pos.x, cy = two ? (it.pos.y + two.pos.y) / 2 : it.pos.y;
  const u = heading([cx, cy], HUNT_START.at), side = at[2] || 0;
  E.place(onGround(cx + u[0] * at[0] - u[1] * side, cy + u[1] * at[0] + u[0] * side, .03), u, at[1]);
}

// yuvarlanma sürerken yapraklar savrulur; yere varınca önce yer görülür, sonra pano altta açılır
let downed = null;
function fallen(E) {
  E.letGo(); near = null; E.kit.rim(null); $('do').replaceChildren(); E.player.pitch = -.8; chime([196, 147]); E.sound.play('land', .9, .7);
  downed = setTimeout(() => showFell(E), 1300);
}
let fellGo = null;
function showFell(E, own) {
  downed = null; E.hold = true; $('fell').hidden = false; fellGo = own?.go || null;
  $('fell').querySelector('h2').textContent = t(own?.title || 'fell.title'); $('fell').querySelector('p').textContent = t(own?.text || 'fell.text'); $('fell').querySelector('button').textContent = t(own?.button || 'fell.go');
}
function backToNest() {
  const E = engine; $('fell').hidden = true; E.hold = false;
  if (fellGo) { const go = fellGo; fellGo = null; go(); E.tick(.016); return; } E.place(null); E.player.pitch = -.28; E.fell = (E.fell || 0) + 1; E.tick(.016);
}

// ------------------------------------------------------------ serbest oyun: palamut avı (kaynaktaki iş)
let free = null;
function startFree() {
  const E = engine; if (!E) return;
  E.kit.clear(); E.fx.clear(); E.water.clear(); E.water.setDirty(0); E.U.uTidy.value.z = 0; E.setPaths(true); E.setMode('day'); E.become('squirrel'); E.place(null);
  const g = (x, y) => [x, y, groundZ(x, y) + .014], l = limbAxis(2.95), n = landAxis(2.1), lg = new THREE.Vector3(...landAxis(1.9)).applyMatrix4(E.B.log);
  const spots = [[l[0], l[1], l[2] + .075], [n[0], n[1], n[2] + .062], g(2.78, 1.92), [lg.x, lg.y, lg.z + .055], g(1.15, -1.35), g(-2.1, 1.6), g(5.6, -2.4), g(7.9, 3.6), g(-1.2, -3.4), g(11.4, 1.5), g(3.2, 5.8)];
  const nuts = engine.nuts || (engine.nuts = E.B.acorns(spots.length));
  const laid = spots.map((p, i) => new THREE.Matrix4().makeRotationZ(i * 2.3).multiply(new THREE.Matrix4().makeRotationX(1.35 + .3 * Math.sin(i * 7))).setPosition(...p));
  spots.forEach((_, i) => nuts.set(i, laid[i]));
  free = { spots, laid, nuts, found: new Set() };
  E.picked = () => { const i = free?.taking; if (i !== undefined) free.nuts.set(i, E.B.hoard[free.found.size - 1]); };
  E.live = true; render();
}
function seekAcorns(E) {
  if (!E.pick.busy) for (let i = 0; i < free.spots.length; i++) {
    if (free.found.has(i) || E.player.c.distanceTo(V3.fromArray(free.spots[i])) > .16) continue;
    free.found.add(i); free.taking = i; E.pick.start(i, 'squirrel', free.laid[i], free.nuts.set, {}); $('free-count').textContent = t('hud.acorns', { n: free.found.size }); break;
  }
  E.guide.update(1 / 60, E.camera, E.player, free.spots, free.found, true, WHO.squirrel);
}

// ------------------------------------------------------------ ses
function say(text, rate = .92) {
  if (muted) return;
  try {
    if (!A.voice) A.voice = speechSynthesis.getVoices().find((v) => /^en/i.test(v.lang)) || null;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = rate; if (A.voice) try { u.voice = A.voice; } catch { /* cihaz sesi atanamadı: varsayılan */ } speechSynthesis.speak(u);
  } catch { /* ses yoksa yazı yeter */ }
}
const noVoice = () => muted || !window.speechSynthesis || !speechSynthesis.getVoices().some((v) => /^en/i.test(v.lang));
function syncMute() {
  const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t ? t(muted ? 'ui.soundOff' : 'ui.soundOn') : '';
  if (engine?.sound.ctx && engine.sound.on === muted) engine.sound.toggle();
  if (muted) try { speechSynthesis.cancel(); } catch { /* yok */ }
}
/** Ses yalnız ilk dokunuştan sonra başlar. */
function wake() { if (engine && !muted && !engine.sound.ctx) engine.sound.start().catch(() => {}); }

// ------------------------------------------------------------ bekçinin notu: alınca açılır, istenince yeniden açılır
const noteText = () => t(`note.L5.${R.variant(K.S)}`);
function openNote() {
  const el = $('note'); el.hidden = false; if (engine) { engine.hold = true; engine.letGo(); }
  el.querySelector('h2').textContent = t('note.title'); el.querySelector('p').textContent = noteText();
  el.querySelector('.listen').textContent = t('ui.listen'); el.querySelector('.go').textContent = t('ui.noteClose');
  say(noteText(), .85);
}
function closeNote() { const el = $('note'); if (el.hidden) return; el.hidden = true; if (engine) engine.hold = !$('fell').hidden; }
const hasNote = (S) => R.level(S).n === 5 && ['find', 'tell'].includes(S.stage) && S.done_work.some((w) => w.startsWith('note_'));

// ------------------------------------------------------------ paneller
function sentenceFor(S) {
  const v = R.variant(S), n = S.li + 1;
  if (S.li === 0) return `${t(`clue.L1.${v}`)} ${t(`clue.at.${FIRST_SPOTS[R.layout(S).log.indexOf(v)][0]}`)}`;
  if (n === 2 || n === 5) return t(`clue.L${n}.${v}.${Math.min(2, S.step)}`);
  if (n === 4 && S.alt) return t(`clue.alt.${v}`);
  return t(n === 20 ? `clue.L20.${v}.${S.step}` : `clue.L${n}.${v}`);
}
const helpFor = (S) => {
  const n = S.li + 1;
  // ilk bölümde önce yalnız yer sözü, istenirse eşya sözü
  if (n === 1) return S.asked > 1 ? `${t('help.L1.place')} ${t(`help.L1.${R.variant(S)}`)}` : t('help.L1.place');
  return t(n === 4 && S.stage === 'tell' ? `help.tell.${R.variant(S)}` : n === 3 || n === 4 ? `help.L${n}.${R.variant(S)}` : `help.L${n}`);
};
const wordName = (k) => t(`word.${k}`);
function vars(v = {}) {
  const o = { ...v };
  if (v.got) { o.gotTr = wordName(v.got); o.gotEn = t(`en.${v.got}`); o.gotUse = t(`use.${v.got}`); }
  if (v.want && !v.here) { o.wantTr = wordName(v.want); o.wantEn = t(`en.${v.want}`); }
  if (v.at) o.atTr = wordName(v.at); if (v.wantAt) { o.wantAtTr = wordName(v.wantAt); o.wantAtEn = t(`en.${v.wantAt}`); }
  if (v.here) o.hereEn = t(`en.problem.${v.here}`);
  if (v.problem) o.problemTr = t(`word.${v.problem}`);
  if (v.bin) o.binEn = t(`en.bin.${v.bin}`);
  if (v.pick) o.pickTr = wordName(v.pick);
  if (v.item) { o.itemTr = wordName(v.item); o.itemEn = t(`en.${v.item}`); o.binTr = t(`bin.${v.bin}`); }
  return o;
}
function btn(action, cls, text, into) {
  const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text;
  if (action) b.dataset.gaAction = action;
  into.append(b); return b;
}
let lastAction = null;

/** Düğme alacağı şeyi Türkçe adıyla söyler (bildirme ve kutuya atmada ad verilmez: cevabı söylerdi). */
const NAMED = /^take-(binoculars|compass|torch|rod|tent|bucket|paper_map|flask|rope|at_oak|at_river|at_tent|br_oak|br_river|br_tent)$/;
function named(a) {
  if (NAMED.test(a)) return `btn.${a.slice(5)}`;
  if (/^tool-(bag|bucket|sapling|torch)$/.test(a)) return `btn.use.${a.slice(5)}`;
  const m = /^collect-(\d)$/.exec(a);
  return m ? `btn.collect.${R.LITTER[m[1] - 1]}` : null;
}
/** Ekranın altındaki iş düğmeleri: yanına gidilen şeye göre. */
function renderActions() {
  const S = K.S; if (!t || !S) return;
  const box = $('do'); box.replaceChildren();
  if (['intro', 'right', 'wrong'].includes(S.stage) && !free) {
    const id = S.stage === 'intro' ? 'ready' : S.stage === 'right' ? 'next' : 'again';
    const text = S.stage === 'intro' ? t(`intro.go.${R.level(S).who}`) : t(S.stage === 'right' ? (S.more ? 'ui.alone' : R.drills(S) ? 'ui.next' : S.hint > 0 ? 'ui.alone' : S.clean < R.need(S) ? 'ui.oneMore' : 'ui.next') : 'ui.tryNew');
    btn(id, 'btn go ga-button', text, box).dataset.gaPrompt = id;
  } else if (near && ['find', 'tool', 'do', 'bin'].includes(S.stage)) {
    const a = near.action;
    const key = S.stage === 'find' ? (R.level(S).task ? R.step(S).verb || (engine.who === 'jay' ? 'ui.report' : engine.who === 'squirrel' ? 'ui.take' : 'ui.this') : S.li === 2 ? 'ui.report' : 'ui.take') : S.stage === 'tool' ? 'ui.use' : S.stage === 'bin' ? 'ui.drop' : a === 'pour' ? 'ui.pour' : a.startsWith('plant') ? 'ui.plant' : 'ui.pickUp';
    btn(a, 'btn go ga-button', S.stage === 'bin' ? t('ui.dropIn', { bin: t(`en.bin.${a.slice(4)}`) }) : t(named(a) || key), box);
  } else if (scene.aim && S.stage === 'find' && !scene.glide) { const b = btn(null, 'btn go', t('ui.glide'), box); b.id = 'b-glide'; b.addEventListener('click', beginGlide); }
  // düğme ekrandayken İngilizce ipucu kapanmaz
  if (box.childElementCount) $('card').classList.remove('folded');
}
// alçak ekranda ipucu kartı okunduktan sonra (çocuk yürümeye başlayınca) tek satıra iner; dokununca açılır
let foldKey = '';
const canFold = () => innerHeight <= 650 && engine?.live && !free && !$('do').childElementCount;
function foldCard(force) { const card = $('card'); if (canFold()) card.classList.toggle('folded', force ?? true); }
$('card').addEventListener('click', () => { if (canFold()) foldCard(!$('card').classList.contains('folded')); });

function render() {
  const S = K.S; if (!t || !S) return;
  const key = `${S.li}.${S.stage}.${S.step}.${S.vi}.${S.hint}`; if (key !== foldKey) { foldKey = key; $('card').classList.remove('folded'); }
  $('card').dataset.more = t('ui.cardMore');
  const ids = new Set(R.actions(S).map((a) => a.id)), stage = S.stage, lv = R.level(S);
  const eye = lv.task && !free ? R.whoOf(S) : lv.who;
  document.documentElement.dataset.stage = stage; document.documentElement.dataset.who = engine?.who || eye; document.documentElement.dataset.level = S.li + 1;
  const live = !!free || ['find', 'tool', 'do', 'bin'].includes(stage);
  if (engine) { engine.live = live; if (!live) engine.letGo(); }
  $('level').textContent = free ? t('hud.free') : t('hud.level', { n: S.li + 1, total: R.LEVELS.length });
  $('who').textContent = t(`who.${free ? 'squirrel' : eye}`);
  const goalKey = free ? 'goal.free' : stage === 'find' ? (lv.task ? `goal.L${lv.n}.${eye}` : `goal.L${lv.n}`) : stage === 'do' ? `goal.do.${R.variant(S)}` : `goal.${stage}`;
  $('goal').textContent = t(goalKey, goalKey === 'goal.bin' ? { item: t(`en.${R.litterNow(S)}`) } : undefined);
  if (lastAction === 'ready' && live) $('goal').dataset.gaConfirmed = 'ready'; else delete $('goal').dataset.gaConfirmed;
  const clueOn = !free && ['find', 'tool', 'do'] /* kutu adımında kart kısa kalır: kutuların adları altında kalmasın */.includes(stage);
  // duyuru bölümünde yazı saklıdır: dinlenir; «Yazıyı göster» ya da sessizde yazı gelir
  const secret = clueOn && lv.hidden && !S.reading && !(S.hint > 0);
  // ses kapalıysa ya da aygıtta İngilizce ses yoksa duyuru okunur; bu yardım sayılmaz
  if (ids.has('nosound')) setTimeout(() => { if (noVoice() && K.api.legalActions().some((a) => a.id === 'nosound')) K.api.step('nosound'); }, muted ? 0 : 1500);
  $('clue').hidden = !clueOn || secret; $('clue').textContent = clueOn ? sentenceFor(S) : '';
  $('clue-kind').hidden = !clueOn; $('clue-kind').textContent = clueOn ? t(secret ? 'hud.announcement' : 'hud.clue') : '';
  progress(S, lv, !free && ['find', 'tool', 'do', 'bin', 'tell'].includes(stage));
  const now = $('now'), step = lv.task && !free && stage === 'find' ? R.step(S) : null;
  now.hidden = !step || lv.n === 20; now.textContent = now.hidden ? '' : lv.n === 2 ? t(landed() && !looked(S) ? 'now.landed' : 'now.glide') : t(`now.${step.verb ? step.verb.slice(3) : eye === 'jay' ? 'report' : eye === 'squirrel' ? 'take' : 'this'}`);
  const plan = $('plan'); plan.replaceChildren(); plan.hidden = !(lv.n === 20 && clueOn);
  if (!plan.hidden) [0, 1, 2].forEach((i) => { const li = document.createElement('li'); li.textContent = t(`plan.L20.${i}`); li.className = i < S.step ? 'full' : i === S.step ? 'now' : ''; plan.append(li); });
  const help = $('help-text');
  help.hidden = !(S.asked > 0 && lv.phase !== 'independent' && ['find', 'tool', 'do', 'bin', 'tell'].includes(stage));
  help.textContent = help.hidden ? '' : helpFor(S);
  const tools = $('tools'); tools.replaceChildren();
  if (clueOn) { btn('listen', 'tool ga-button', t('ui.listen'), tools); btn('slow', 'tool ga-button', t('ui.slow'), tools); }
  if (hasNote(S) && stage === 'find') btn(null, 'tool', t('ui.note'), tools).dataset.note = 'open';
  if (ids.has('help') && stage !== 'tell') btn('help', 'tool ga-button', t(lv.hidden ? 'ui.showText' : S.asked ? 'ui.helpMore' : 'ui.help'), tools);

  const panel = $('panel'); panel.replaceChildren(); panel.hidden = true;
  const card = (cls) => { panel.hidden = false; panel.className = cls; };
  const p = (text, cls, into = panel) => { const e = document.createElement('p'); e.className = cls || ''; e.textContent = text; into.append(e); return e; };
  if (free) { card('mini'); const c = p(t('hud.acorns', { n: free.found.size })); c.id = 'free-count'; const b = btn(null, 'btn', t('ui.again'), panel); b.dataset.gaRestart = ''; b.dataset.gaUi = 'restart'; }
  else if (stage === 'intro') {
    card('middle over');
    const h = document.createElement('h2'); h.textContent = t(`intro.title.L${lv.n}`); panel.append(h);
    p((S.li === 0 && nickname ? t('greet.start', { name: nickname }) + ' ' : '') + t(`intro.L${lv.n}`)).dataset.gaGoal = 'intro';
    if (lv.n === 4) p(t('intro.eg.L4'), 'how');
    p(t(`intro.how.${lv.n === 2 ? 'L2' : lv.who}`), 'how');
  } else if (stage === 'right' || stage === 'wrong') {
    card(`middle over ${stage}`);
    const h = document.createElement('h2'); h.textContent = t(stage === 'right' ? 'fb.title.right' : 'fb.title.wrong'); panel.append(h);
    const msg = p(t(S.last.key, vars(S.last.vars))); if (lastAction) msg.dataset.gaConfirmed = lastAction;
    // geri bildirim «aşağıdaki ipucu» der: İngilizce cümle yanlış ekranında açık kalır
    if (stage === 'wrong' && S.back !== 'bin') { p(t('hud.clue'), 'how'); p(sentenceFor(S), 'said-clue').lang = 'en'; }
    // son görev yardımsızdır: yanlışın çalışıldığı görevi söyler
    if (stage === 'wrong' && S.li === R.LEVELS.length - 1) p(t('back.level', { n: Number(R.ERROR_TO_LEVEL[S.last.code].slice(-2)) }), 'how');
    if (stage === 'right' && lv.n === 9) p(t('mother.L9'), 'camper').lang = 'en';
    if (stage === 'right' && lv.n === 5 && /^fb\.ok\.L5\./.test(S.last.key)) p(t(`camper.done.${R.variant(S)}`), 'camper').lang = 'en';
    if (stage === 'right' && !lv.task && !S.more && S.clean < R.need(S)) p(t(S.hint > 0 ? 'fb.oneMore' : 'fb.oneMoreAlone'), 'how');
  } else if (stage === 'tell') {
    card('tell');
    if (lv.n === 5) p(t('camper.ask'), 'camper').lang = 'en';
    p(t(lv.task ? `tell.L${lv.n}` : S.alt ? 'tell.alt' : `tell.${R.variant(S)}`), 'task');
    p(sentenceFor(S), 'said-clue').lang = 'en';
    const words = R.sentence(S).words;
    const line = document.createElement('div'); line.className = 'line'; line.lang = 'en';
    line.textContent = S.said.length ? `${R.sentenceText(words, S.said)}${S.said.length === R.sentence(S).answer.length ? '.' : ' …'}` : '…'; panel.append(line);
    const row = document.createElement('div'); row.className = 'row'; panel.append(row);
    for (const i of lv.task ? R.layout(S).words[S.step] : R.layout(S).words) { const b = btn(`word-${i}`, 'btn word ga-button', words[i], row); b.lang = 'en'; if (S.said.includes(i)) b.remove(); }
    const row2 = document.createElement('div'); row2.className = 'row'; panel.append(row2);
    if (ids.has('undo')) btn('undo', 'btn ga-button', t('ui.undo'), row2);
    if (ids.has('say')) { const b = btn('say', 'btn go ga-button', t('ui.say'), row2); b.dataset.gaPrompt = 'say'; }
    if (ids.has('help')) btn('help', 'btn ga-button', t('ui.help'), row2);
    if (hasNote(S)) btn(null, 'btn', t('ui.note'), row2).dataset.note = 'open';
    if (help.textContent) p(help.textContent, 'how');
  } else if (stage === 'done') {
    card('middle');
    const h = document.createElement('h2'); h.textContent = t('ending.title'); panel.append(h);
    p((nickname ? t('greet.end', { name: nickname }) + ' ' : '') + t('ending.won'));
    const row = document.createElement('div'); row.className = 'row'; panel.append(row);
    const f = btn(null, 'btn go', t('ui.freePlay'), row); f.id = 'b-free'; f.addEventListener('click', startFree);
    const b = btn(null, 'btn', t('ui.again'), row); b.dataset.gaRestart = ''; b.dataset.gaUi = 'restart';
  }
  $('map-btn').hidden = !(engine && live); $('map-btn').textContent = t(engine?.mapOpen ? 'map.close' : 'map.open');
  if (engine?.mapOpen && !live) showMap(false);
  $('leap').hidden = !(live && engine?.who !== 'human'); $('leap').textContent = t(engine?.who === 'jay' ? 'ui.fly' : 'ui.jump');
  renderActions();
}

/** Sincap süzülüp bir ağaca kondu mu (hangisi olduğu sorulmaz: yönerge cevabı söylemez). */
/** Üstünde durulan ağaca bu turda zaten bakıldı mı? Bakıldıysa kart «buradaki eşya» demez. */
const looked = (S) => { const c = engine?.player.c, k = c && Object.keys(TREES).find((x) => { const m = mouth(x).at; return Math.hypot(m[0] - c.x, m[1] - c.y, m[2] - c.z) < 1.6; }); return !!k && R.steps(S).slice(0, S.step).some((x) => x.ans[0].endsWith(`_${k}`)); };
const landed = () => { const c = engine?.player.c; return !!c && Object.keys(TREES).some((k) => { const m = mouth(k).at; return Math.hypot(m[0] - c.x, m[1] - c.y, m[2] - c.z) < 1.6; }); };

// ------------------------------------------------------------ yapılan / kalan
function progress(S, lv, on) {
  const box = $('steps'); box.hidden = !on; box.replaceChildren(); if (!on) return;
  let done = 0, total = 1;
  if (lv.task) { total = R.steps(S).length; done = S.step; }
  else if (S.li !== 3) { total = R.need(S); done = Math.min(total, S.clean); } // yardımsız doğru turlar
  else if (S.li === 3) { const v = R.variant(S), w = R.FIX[v].works.length, bin = v === 'litter' ? R.LITTER.length : 0; total = 2 + w + bin; done = S.stage === 'tool' ? 0 : S.stage === 'do' ? 1 + S.done_work.length : S.stage === 'bin' ? 1 + w + S.sorted : total - 1; }
  // çöp işinde sayaç parçaları sayar: önce kaç çöp toplandı, sonra kaçı kutuda
  let key = 'hud.steps', left = total - done;
  if (!lv.task && S.li === 3 && R.variant(S) === 'litter' && S.stage !== 'tool') { key = S.stage === 'do' ? 'hud.litter' : 'hud.bins'; done = S.stage === 'do' ? S.done_work.length : S.stage === 'bin' ? S.sorted : R.LITTER.length; total = R.LITTER.length; left = total - done; }
  const label = document.createElement('span'); label.textContent = t(key, { done, left, total }); box.append(label);
  for (let i = 0; i < total; i++) { const d = document.createElement('i'); d.className = i < done ? 'full' : i === done ? 'now' : ''; box.append(d); }
}

// ------------------------------------------------------------ harita
function mapState() {
  const E = engine, S = K.S, c = E.player.c, f = E.player.f;
  return { you: [c.x, c.y], dir: [f.x, f.y], gaps: !free && R.level(S).n === 2,
    clue: !free && ['find', 'tool', 'do', 'bin'].includes(S.stage) && !(R.level(S).hidden && !S.reading && !(S.hint > 0)) ? sentenceFor(S) : '',
    glow: !free && S.stage === 'find' && !R.level(S).task ? glowArea(E.D.placed.log[1], S.li, R.target(S), S.glow) : null,
    acorns: free ? free.spots.filter((_, i) => !free.found.has(i)).map((p) => [p[0], p[1]]) : null };
}
function showMap(open) {
  const E = engine; if (!E) return;
  E.mapOpen = open; E.letGo(); document.documentElement.toggleAttribute('data-map', open);
  if (open) E.map.open(mapState()); else E.map.close();
  $('map-btn').textContent = t(open ? 'map.close' : 'map.open');
}
addEventListener('resize', () => { if (engine?.mapOpen) engine.map.draw(mapState()); });
addEventListener('keydown', (e) => { if (e.code === 'Escape' && engine?.mapOpen) showMap(false); });

// ------------------------------------------------------------ köprü ve kayıt
const relay = (events) => { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); };
let saveTimer = null;
const saved = () => ({ ...K.api.snapshot(), ...(childMute === null ? {} : { mute: childMute }) });
function save() { if (!bridge.embedded || !known) return; clearTimeout(saveTimer); saveTimer = setTimeout(() => bridge.emit('save', { snapshot: saved() }), 250); }
function onStep(action) {
  const S = K.S, id = action.id;
  if (id === 'nosound') { render(); save(); return; }
  if (id === 'listen' || id === 'slow') { if (['find', 'tool', 'do', 'bin'].includes(S.stage)) say(sentenceFor(S), id === 'slow' ? .62 : .92); return; }
  lastAction = id;
  const E = engine;
  // ad seçmeden önce yazmaz; alınınca İngilizcesi duyulur
  const took = /^(take|tool)-(.+)$/.exec(id)?.[2];
  if (took && /^(binoculars|compass|torch|rod|bag|bucket|sapling)$/.test(took)) say(t(`en.${took}`), .85);
  if (E) {
    if (id.startsWith('collect-')) { const it = E.kit.get(id); if (it) { E.pick.stop(); scene.picking = id; it.o.matrixAutoUpdate = false; it.o.updateMatrix(); E.B.near.remove(it.s); E.pick.start(0, 'human', it.o.matrix.clone(), (_, m) => { it.o.matrix.copy(m); it.o.matrixWorldNeedsUpdate = true; }, { what: 'litter', size: .7 }); E.picked = () => E.kit.remove(id); } E.sound.play('rustle', .5); }
    else if (id === 'pour') { E.sound.whoosh?.(.4); E.sound.play('rustle', .5, .6); }
    else if (id.startsWith('plant-')) E.sound.play('land', .5, .8);
    else if (id.startsWith('take-') || id.startsWith('tool-') || id.startsWith('bin-')) E.sound.play('nut1', .6);
  }
  if (S.stage === 'right') { chime([523.25, 659.25, 783.99]); if (!R.level(S).task && R.FIX[R.variant(S)] && id === 'say') say(S.done_work.length ? t(`en.done.${R.variant(S)}`) : '', .9); }
  else if (S.stage === 'wrong') chime([233, 196]);
  relay(S.events); save();
  near = null; E?.kit.rim(null);
  const piece = E && S.li === 3 && id.startsWith('bin-') && S.stage !== 'wrong' ? R.layout(S).sort[S.sorted - 1] : null;
  if (E && S.li === 3 && id === 'pour') scene.pouring = true;
  arrange(); render();
  if (/^take-note_/.test(id) && S.done_work.includes(id.slice(5))) openNote(); else closeNote();
  if (E && S.li === 3) {
    if (id === 'pour') { const run = show.pourAnim(E, scene.fxList); if (run) animate(3.6, (x) => { run(x); if (x >= 3.6) { scene.pouring = false; wisp(E); for (const f of scene.fxList.slice()) if (f.id === 'steam') { E.fx.remove(f.e); scene.fxList.splice(scene.fxList.indexOf(f), 1); } } }); }
    if (piece) { const bin = E.kit.get(`bin-${id.slice(4)}`), held = E.kit.get('held'); if (bin) animate(1.25, show.dropAnim(E, LITTER_KIND[piece], bin.pos.toArray(), held?.pos.toArray())); }
    // iş bitince sonuç iki saniye yalnız kalır, sonra cümle panosu gelir
    if (S.stage === 'tell' && (id === 'pour' || id.startsWith('plant-') || piece)) { scene.hold = id === 'pour' ? 2.4 : 1.8; document.documentElement.dataset.result = '1'; }
  }
  if (S.stage === 'right' && R.level(S).n === 5 && id === 'say') say(t(`camper.done.${R.variant(S)}`), .88);
  if (S.stage === 'right' && R.level(S).n === 9 && id === 'say') say(t('mother.L9'), .88);
  if (['find', 'tool'].includes(S.stage) && (id === 'ready' || id === 'again' || id === 'next')) say(sentenceFor(S));
}
function chime(notes) {
  const c = engine?.sound.ctx; if (!c || muted) return;
  notes.forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), at = c.currentTime + i * .11; o.frequency.value = f; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(.12, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + .5); o.connect(g).connect(engine.sound.master); o.start(at); o.stop(at + .55); });
}

document.addEventListener('click', (e) => {
  wake();
  if (e.target.closest('#mute')) { muted = !muted; childMute = muted; syncMute(); if (!muted) wake(); save(); return; }
  if (e.target.closest('#fell button')) { backToNest(); return; }
  if (e.target.closest('#note .listen')) { say(noteText(), .75); return; }
  if (e.target.closest('#note .go')) { closeNote(); return; }
  if (e.target.closest('[data-note]')) { openNote(); return; }
  if (e.target.closest('#map-btn')) { showMap(!engine?.mapOpen); return; }
  if (e.target.id === 'map') { showMap(false); return; } // kâğıdın dışı
  if (e.target.closest('[data-ga-restart]')) { free = null; if (engine) engine.picked = null; scene.key = ''; K.api.reset(Number(params.get('seed')) || 1); return; }
  const b = e.target.closest('[data-ga-action]');
  if (b && !b.disabled) {
    b.blur();
    const act = b.dataset.gaAction, kind = gestureFor(K.S.li + 1, act, engine?.who);
    if (kind) { engine.letGo(); gesture($('gesture'), kind, t(`gesture.${kind}`), () => { if (K.api.legalActions().some((a) => a.id === act)) K.api.step(act); }); return; }
    K.api.step(act);
  }
});

window.GAI18n.then((table) => {
  t = table;
  let queued = false;
  K.on((ev, action) => {
    if (ev === 'step') onStep(action);
    else { if (queued) return; queued = true; queueMicrotask(() => { queued = false; lastAction = null; near = null; scene.key = ''; arrange(); render(); if (ev === 'reset') relay(K.S.events); }); }
  });
  K.api.structureWitness = () => {
    const seed = K.S.seed; const H = window.GAKernel(R); H.api.reset(seed);
    return { version: 1, fill: 'G06-04-16', routes: [{ seed, actions: R.solve(H.S) }] };
  };
  bridge.on('init', (p) => {
    hostMuted = !!p.muted; known = true; childMute = typeof p.savedSnapshot?.mute === 'boolean' ? p.savedSnapshot.mute : null;
    muted = hostMuted || childMute === true; nickname = typeof p.profile?.nickname === 'string' ? p.profile.nickname.trim().slice(0, 24) : '';
    if (p.savedSnapshot) { try { const { mute: _m, ...snap } = p.savedSnapshot; const ok = R.restoreState(snap, K.api.snapshot()); if (ok) K.api.restore(ok); } catch { /* bozuk kayıt: baştan */ } }
    syncMute(); render();
  });
  // kabuk «ready»den hemen sonra init ile aynı değeri yeniden yollar: değişmeyen değer çocuğun seçimini ezmez
  bridge.on('set_muted', (p) => { if (!!p.muted === hostMuted) return; hostMuted = muted = childMute = !!p.muted; syncMute(); save(); });
  bridge.on('pause', () => { if (bridge.embedded && known) bridge.emit('save', { snapshot: saved() }); });
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  K.api.reset(Number(params.get('seed')) || 1);
  render(); syncMute();
  window.__WX__ = { course: { TREES, route, mouth }, mapState: () => mapState(), get engine() { return engine; }, get near() { return near; }, get focus() { return focus; }, pickables, screenBox, get scene() { return scene; }, get free() { return free; } };
  // oyun API'si orman hazır olunca açılır: yükleme ekranı düğmeleri örterken oynanabilir görünmez
  return boot().then(() => { scene.key = ''; arrange(); render(); window.__GA__ = K.api; });
}).catch((e) => { console.error(e); $('loadnote').textContent = 'Orman açılamadı. Sayfayı yenile.'; });
