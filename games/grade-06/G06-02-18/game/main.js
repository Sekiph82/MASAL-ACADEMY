// Termal Mühendis (G06-02-18) — görünüm ve girdi. Kurallar rules.js, sürüş surus.js, yamaç dunya.js.
import * as THREE from './assets/three/three.module.js';
import * as ERA from './era-graphics.js';
import { createWorld } from './sahne.js';
import { loadTextures } from './manzara.js';
import { createRider, createRagdoll } from './surucu.js';
import { particles, track, ashCloud, bombs, flames, fountain } from './efekt.js';

(async () => {
  const t = await window.GAI18n;
  const R = window.GAME_RULES, D = window.DUNYA, SU = window.SURUS, SES = window.SES;
  const K = window.GAKernel(R);
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast'), AUTO = params.has('oto');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const settings = ERA.profile(params.get('kalite') || 'HIGH', { reducedMotion: reduced });
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; parent?.append(e); return e; };
  const clamp = D.clamp, DT = SU.DT;

  // ------------------------------------------------------------------ yükleme ekranı
  const loading = $('loading'), bar = $('loadbar'), lmute = $('lmute');
  const ICON = {
    on: '<path d="M5 14h7l9-8v26l-9-8H5z" fill="#fff"/><path d="M26 12q6 7 0 14M30 7q11 12 0 24" stroke="#fff" stroke-width="3" fill="none"/>',
    off: '<path d="M5 14h7l9-8v26l-9-8H5z" fill="#fff"/><path d="M25 13l11 12M36 13L25 25" stroke="#ff8a4a" stroke-width="4"/>',
    menu: '<path d="M8 11h22M8 19h22M8 27h22" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  };
  const icon = (n) => `<svg viewBox="0 0 40 38" width="28" height="26" aria-hidden="true">${ICON[n]}</svg>`;
  const muteFace = (b) => { b.innerHTML = icon(SES.muted ? 'off' : 'on'); b.setAttribute('aria-label', t(SES.muted ? 'ui.soundOff' : 'ui.soundOn')); b.setAttribute('aria-pressed', String(SES.muted)); };
  lmute.addEventListener('click', () => { SES.set(!SES.muted); muteFace(lmute); renderHud(); });
  muteFace(lmute);
  const progress = (p) => { bar.style.width = `${p}%`; bar.parentElement.setAttribute('aria-valuenow', String(p)); return new Promise((ok) => setTimeout(ok, 0)); };
  await progress(10);

  // ------------------------------------------------------------------ sahne
  const canvas = $('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  ERA.configureRenderer(THREE, renderer, { quality: settings.name, devicePixelRatio: Math.min(1.25, devicePixelRatio), exposure: 1.08 });
  // Ekran kartı yoksa (yazılımla çizim) kareler saniyeleri bulur ve düğmeler yanıt vermez: çözünürlük ve gölge düşer.
  const dbg = renderer.getContext().getExtension('WEBGL_debug_renderer_info');
  const software = !!dbg && /swiftshader|llvmpipe|software/i.test(renderer.getContext().getParameter(dbg.UNMASKED_RENDERER_WEBGL));
  let drawnAt = -1e9;
  if (software) { renderer.setPixelRatio(0.4); renderer.shadowMap.enabled = false; }
  const tex = await loadTextures();
  const world = createWorld(ERA, settings, tex);
  const scene = world.scene;
  const camera = new THREE.PerspectiveCamera(62, 1.6, 0.15, 2600);
  await progress(35);
  const rider = createRider(tex);
  const outer = new THREE.Group(), pivot = new THREE.Group(), inner = new THREE.Group();
  pivot.position.y = 0.72; inner.position.y = -0.72; outer.add(pivot); pivot.add(inner); inner.add(rider.root); scene.add(outer);
  const doll = createRagdoll(rider);
  const cloud = ashCloud(120); scene.add(cloud.mesh);
  const dust = particles(700, { gravity: -3.5, drag: 1.8 }), fire = particles(320, { additive: true, gravity: 2.5, drag: 2 }), sparks = particles(500, { additive: true, gravity: -4, drag: 0.6, soft: 0.6 });
  scene.add(dust.points, fire.points, sparks.points);
  const trail = track(); scene.add(trail.mesh);
  const blaze = flames(); outer.add(blaze.mesh);
  const geyser = fountain(); scene.add(geyser.points);
  const bomb = bombs(scene);
  // Lavdan ve alevden yolcuya vuran sıcak ışık.
  const glow = new THREE.PointLight(0xff5a14, 0, 9, 1.6); scene.add(glow);
  // Arkayı gösteren küçük ayna.
  const rt = new THREE.WebGLRenderTarget(400, 180, { type: THREE.HalfFloatType });
  const mirrorCam = new THREE.PerspectiveCamera(52, 400 / 180, 0.5, 900);
  const hudScene = new THREE.Scene(), hudCam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x120a16, depthTest: false, toneMapped: false }));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: rt.texture, depthTest: false }));
  frame.renderOrder = 0; glass.renderOrder = 1; hudScene.add(frame, glass);
  await progress(55);

  let W = 1400, H = 876;
  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    hudCam.right = W; hudCam.top = H; hudCam.updateProjectionMatrix();
    for (const p of [dust, fire, sparks, geyser]) p.points.material.uniforms.scale.value = H * renderer.getPixelRatio() * 0.8;
  }
  addEventListener('resize', () => { resize(); shown = null; });

  // ------------------------------------------------------------------ görünen durum
  let courseId = null, lastW = null, prevPose = null, acc = 0, shown = null, driven = -1e9, nickname = '';
  let crashAt = 0, panelReady = true, swingT = 0, swingCool = 0, intro = 0, bridgeHeat = 0, particleRaf = 0, clock = 0, mirrorTick = 0, landKick = 0, hotBoard = 0;
  const cam = { x: 0, yaw: 0, fov: 62, off: 0, pos: new THREE.Vector3(), aim: new THREE.Vector3(), snap: true };
  // Kareler sık sık gecikiyorsa çözünürlük basamak basamak düşer (1,25 → 1 → 0,85); akıcılık keskinlikten önce gelir.
  let checkedAt = performance.now() + 4000;
  function adapt(now) {
    if (software || now < checkedAt) return;
    checkedAt = now + 2500;
    const last = times.slice(-120), ratio = renderer.getPixelRatio(), next = [1, 0.85].find((r) => r < ratio - 0.01);
    if (next && last.length >= 100 && last.filter((t) => t > 25).length > last.length * 0.05) { renderer.setPixelRatio(next); resize(); times.length = 0; }
  }
  const times = [], opts = { mirror: true };

  function course(id) {
    if (courseId === id) return;
    courseId = id; world.load(id); if (compiled) { world.stream(16, true); renderer.compile(scene, camera); } trail.clear(); bomb.clear(); dust.clear(); fire.clear(); sparks.clear(); cam.snap = true;
  }
  const poseState = () => { const S = K.S, w = S.w; if (w) return w; return null; };
  /** Sürüş yokken (menü, sığınak) yolcunun durduğu yer. */
  function parked(s, side = 0) {
    const w = SU.make(courseId, { s, v: 4, gap: 30 });
    w.x += side; w.y = D.surface(D.COURSES[courseId], w.x, s); return w;
  }

  function place(w, alpha, time, dt) {
    const p = prevPose && prevPose.ref === w ? prevPose : w;
    const L = (k) => p[k] + (w[k] - p[k]) * alpha;
    const s = L('s'), x = L('x'), y = L('y'), C = D.COURSES[w.c];
    if (!doll.on) {
      outer.position.set(x, y, -s);
      const dhds = (D.surface(C, x, s + 0.7) - D.surface(C, x, Math.max(0, s - 0.7))) / 1.4;
      const pitch = w.air ? clamp(Math.atan2(w.vy, Math.max(6, w.v)) * 0.55, -0.6, 0.35) : w.rail >= 0 ? -0.345 : clamp(Math.atan(dhds), -0.75, 0.4);
      outer.rotation.set(pitch, -(L('head') + L('spin')), 0, 'YXZ');
      outer.rotateZ(-w.steer * (w.air ? 0.1 : 0.36) + Math.sin(time * 19) * w.wobble * 0.22);
      pivot.rotation.x = -L('flip');
      rider.pose(w, time, dt, landKick); landKick = 0;
    }
    return { s, x, y };
  }

  function events(w) {
    for (const e of w.ev.splice(0)) {
      const x = w.x, z = -w.s, y = w.y;
      if (e.k === 'jump') { SES.play('jump'); puff(x, y, z, 26, w); }
      else if (e.k === 'land') { SES.play('land'); landKick = e.impact; puff(x, y, z, 30 + Math.min(50, e.impact * 5), w); }
      else if (e.k === 'grind') SES.play('grind');
      else if (e.k === 'boost') { SES.play('boost'); toast(t('ui.boost'), 900); }
      else if (e.k === 'bonus') { SES.play('bonus'); toast(t(`hud.bonus.${e.key}`), 1100); }
      else if (e.k === 'bombWarn') { SES.play('bombWarn'); toast(t('hud.bomb'), 1300); }
      else if (e.k === 'boom') {
        SES.play('boom');
        const C = D.COURSES[w.c], bx = D.centre(C, e.s) + e.x, by = D.surface(C, bx, e.s);
        for (let i = 0; i < 70; i++) sparks.emit({ x: bx, y: by + 0.3, z: -e.s }, { x: (Math.random() - 0.5) * 14, y: Math.random() * 11, z: (Math.random() - 0.5) * 14 }, col.spark, 1, 0.16 + Math.random() * 0.2, 0.7 + Math.random() * 0.6);
        for (let i = 0; i < 24; i++) dust.emit({ x: bx + (Math.random() - 0.5) * 2, y: by + 0.4, z: -e.s + (Math.random() - 0.5) * 2 }, { x: (Math.random() - 0.5) * 6, y: Math.random() * 6, z: (Math.random() - 0.5) * 6 }, col.smoke, 0.55, 1.2, 1.4, 2);
      } else if (e.k === 'ashIn') SES.play('thunder');
      else if (e.k === 'crash') {
        SES.play('crash');
        const v = new THREE.Vector3(Math.sin(w.head) * w.v, 0, -Math.cos(w.head) * w.v).multiplyScalar(e.why === 'kaya' ? 0.45 : 0.8);
        v.y = w.air ? w.vy * 0.3 : -0.36 * w.v;
        doll.start(v, e.why === 'bukuldu' ? 8 : e.why === 'aralik' ? 4.5 : e.why === 'sert' ? 2 : 4, scene);
        puff(x, y, z, 70, w);
      } else if (e.k === 'finish' || e.k === 'ship') SES.play('ok');
    }
  }
  const col = { dust: new THREE.Color(0.04, 0.035, 0.046), lit: new THREE.Color(0.11, 0.07, 0.065), smoke: new THREE.Color(0.07, 0.055, 0.068), redSmoke: new THREE.Color(0.26, 0.035, 0.018), spark: new THREE.Color(1.9, 0.45, 0.05), flame: new THREE.Color(0.85, 0.2, 0.012), flame2: new THREE.Color(0.55, 0.05, 0.004), ember: new THREE.Color(2, 0.55, 0.08) };
  function puff(x, y, z, n, w) {
    for (let i = 0; i < n; i++) dust.emit({ x: x + (Math.random() - 0.5), y: y + 0.1, z: z + (Math.random() - 0.5) }, { x: (Math.random() - 0.5) * 5, y: Math.random() * 3.4, z: -w.v * 0.4 + (Math.random() - 0.5) * 5 }, Math.random() > 0.6 ? col.lit : col.dust, 0.7, 0.3 + Math.random() * 0.4, 0.7 + Math.random() * 0.6, 3);
  }

  function effects(w, pos, dt, time) {
    const C = D.COURSES[w.c];
    const fx = -Math.sin(w.head), fz = Math.cos(w.head); // geriye doğru birim vektör
    if (!doll.on) {
      trail.add(pos.x, D.surface(C, pos.x, pos.s), -pos.s, !w.air && w.rail < 0 && !w.onLava);
      const carve = Math.abs(w.steer);
      if (!w.air && w.rail < 0 && w.v > 6) {
        const n = Math.floor((w.v * 0.09 + carve * carve * 14) * (dt * 60) * (Math.random() * 0.6 + 0.7));
        const side = -Math.sign(w.steer || 1);
        for (let i = 0; i < n; i++) {
          const o = Math.random() * 1.1 - 0.2;
          dust.emit({ x: pos.x + fx * o + side * 0.16, y: pos.y + 0.08, z: -pos.s + fz * o },
            { x: side * (0.6 + carve * 6 * Math.random()) + (Math.random() - 0.5), y: 0.5 + Math.random() * (1 + carve * 3.4), z: -w.v * 0.55 },
            Math.random() > 0.72 ? col.lit : col.dust, 0.4 + carve * 0.3, 0.05 + Math.random() * 0.1, 0.35 + Math.random() * 0.4, 2.2);
        }
      }
      if (w.rail >= 0) for (let i = 0; i < 4; i++) sparks.emit({ x: pos.x, y: pos.y, z: -pos.s + (Math.random() - 0.5) * 1.2 }, { x: (Math.random() - 0.5) * 6, y: Math.random() * 3, z: -w.v * 0.5 + Math.random() * 5 }, col.spark, 1, 0.07, 0.35);
      // Lavın üstünde ve yanarken tahtadan alev çıkar.
      const burning = w.burn > 0.25 || w.onLava;
      if (burning) {
        const n = Math.ceil((2 + w.burn * 5) * dt * 60);
        for (let i = 0; i < n; i++) {
          const o = (Math.random() - 0.5) * 1.5;
          fire.emit({ x: pos.x + fx * o + (Math.random() - 0.5) * 0.25, y: pos.y + 0.1, z: -pos.s + fz * o }, { x: (Math.random() - 0.5) * 0.8, y: 0.8 + Math.random() * 2.2, z: -w.v * 0.86 }, Math.random() > 0.5 ? col.flame : col.flame2, 0.35 + w.burn * 0.1, 0.07 + w.burn * 0.05 * Math.random(), 0.3 + Math.random() * 0.4);
        }
        if (w.burn > 0.5 && Math.random() < 0.6) dust.emit({ x: pos.x + (Math.random() - 0.5) * 0.5, y: pos.y + 0.35, z: -pos.s + 0.7 }, { x: (Math.random() - 0.5), y: 1.3, z: -w.v * 0.62 }, col.redSmoke, 0.3, 0.28, 0.9, 2.4);
      }
      if (w.boost > 0) for (let i = 0; i < 5; i++) sparks.emit({ x: pos.x + fx * 0.8, y: pos.y + 0.12, z: -pos.s + fz * 0.8 }, { x: (Math.random() - 0.5) * 3, y: Math.random() * 1.6, z: -w.v * 0.4 }, col.ember, 0.9, 0.12, 0.4);
    }
    // Havada uçuşan korlar.
    for (let i = 0; i < 2; i++) if (Math.random() < 0.7) sparks.emit({ x: pos.x + (Math.random() - 0.5) * 36, y: pos.y + Math.random() * 7 - 1, z: -pos.s - 6 - Math.random() * 32 }, { x: -1.5 + Math.random(), y: 3.8 + Math.random() * 2, z: 2 * Math.random() }, col.ember, 0.85, 0.045 + Math.random() * 0.05, 1.6);
    geyser.update(time, (world.group.userData.fountains || []).filter((f) => Math.abs(f.z + pos.s) < 260));
    hotBoard += ((w.burn > 0.3 ? Math.min(1, w.burn / 2) : w.boost > 0 ? 0.5 : 0) - hotBoard) * Math.min(1, dt * 6);
    rider.board.userData.ply.emissiveIntensity = hotBoard * 0.7;
    rider.board.userData.edge.emissiveIntensity = 0.12 + hotBoard * 2.4;
    // Düşüşte alev savrulan tahtayla birlikte gider.
    const host = doll.on ? rider.board : outer;
    if (blaze.mesh.parent !== host) host.add(blaze.mesh);
    blaze.set(time, doll.on ? Math.max(0.35, hotBoard) : hotBoard);
    glow.position.set(pos.x + 0.3, pos.y + 0.35, -pos.s + 0.2);
    glow.intensity = hotBoard * 9 + (w.onLava ? 14 : 0) + (D.lavaAt(C, pos.x - 3, pos.s) || D.lavaAt(C, pos.x + 3, pos.s) ? 6 : 0);
  }

  // ------------------------------------------------------------------ kamera
  const want = new THREE.Vector3(), aim = new THREE.Vector3();
  function chase(w, pos, dt, mode) {
    const C = D.COURSES[w.c];
    const gap = w.s - w.ash;
    swingCool -= dt;
    // Omuz üstünden bakış: inişin başında ve kül ilk kez dibine geldiğinde.
    if (mode === 'ride' && swingT <= 0 && swingCool <= 0 && gap < 15 && !w.crash) { swingT = 1.5; swingCool = 14; }
    let orbit = 0;
    if (intro > 0) { intro -= dt; orbit = Math.PI * 0.93 * D.smooth(clamp(intro / 1.3, 0, 1)); }
    else if (swingT > 0) { swingT -= dt; orbit = Math.PI * 0.9 * Math.sin(clamp(swingT / 1.5, 0, 1) * Math.PI) ** 0.5; }
    cam.orbit = reduced ? 0 : orbit;
    const yaw = -w.head * 0.55 + cam.orbit;
    const back = 2.55 + Math.min(0.8, w.v / 45) + (w.boost > 0 ? 0.55 : 0) + 2.4 * clamp(cam.orbit / 2.8, 0, 1), up = 1.55 + (w.air ? 0.3 : 0) - w.crouch * 0.22;
    want.set(pos.x + Math.sin(yaw) * back - w.steer * 0.5, pos.y + up, -pos.s + Math.cos(yaw) * back);
    want.y = Math.max(want.y, D.surface(C, clamp(want.x, -60, 60), Math.max(0, -want.z)) + 1.35);
    // Geriye bakarken nişan yolcuya yaklaşır: yolcu kadrajda kalır, arkasında kül görünür.
    const o = clamp(cam.orbit / 2.8, 0, 1), far = 11 - 8.4 * o;
    aim.set(pos.x - Math.sin(yaw) * far + w.steer * 1.2, pos.y - 2.45 * (1 - o) + 1.2 * o, -pos.s - Math.cos(yaw) * far);
    if (cam.snap) { cam.pos.copy(want); cam.aim.copy(aim); cam.snap = false; }
    else {
      const k = 1 - Math.exp(-dt * 9);
      cam.pos.x += (want.x - cam.pos.x) * k; cam.aim.x += (aim.x - cam.aim.x) * k;
      cam.pos.z += (want.z - cam.pos.z) * Math.min(1, k * 4); cam.pos.y += (want.y - cam.pos.y) * Math.min(1, k * 5);
      cam.aim.z += (aim.z - cam.aim.z) * Math.min(1, k * 4); cam.aim.y += (aim.y - cam.aim.y) * Math.min(1, k * 5);
      cam.pos.z = want.z + clamp(cam.pos.z - want.z, -0.6, 0.6);
    }
    camera.position.copy(cam.pos);
    const shake = (w.inAsh ? 0.09 : gap < 14 ? 0.025 : 0) + (w.boost > 0 ? 0.02 : 0);
    if (shake && !reduced) camera.position.add(want.set((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake, 0));
    camera.lookAt(cam.aim);
    camera.rotateZ(reduced ? 0 : -w.steer * 0.085);
    cam.fov += (56 + Math.max(0, w.v - 16) * 0.75 + (w.boost > 0 ? 9 : 0) - cam.fov) * Math.min(1, dt * 5);
    camera.fov = cam.fov; camera.clearViewOffset();
  }
  function fixedCam(px, py, pz, lx, ly, lz, fov, offset, dt) {
    want.set(px, py, pz); aim.set(lx, ly, lz);
    if (cam.snap) { cam.pos.copy(want); cam.aim.copy(aim); cam.snap = false; }
    else { const k = 1 - Math.exp(-dt * 4); cam.pos.lerp(want, k); cam.aim.lerp(aim, k); }
    camera.position.copy(cam.pos); camera.lookAt(cam.aim); camera.fov = fov;
    camera.setViewOffset(W, H, offset, 0, W, H);
  }

  // ------------------------------------------------------------------ kare
  let last = performance.now();
  function draw(now, dt) {
    const S = K.S;
    const free = S.screen === 'free' || S.screen === 'freeOver' || (S.screen === 'menu' && false);
    course(free ? 'serbest' : 'ders');
    const C = D.COURSES[courseId];
    let w = S.w || lastW, mode = S.screen;
    if (S.screen === 'menu') { w = menuW || (menuW = parked(16, 1.5)); }
    else if (S.screen === 'shelter') { if (!shelterW) shelterW = parked(C.shelter + 3, -4.5); w = shelterW; }
    else if (S.screen === 'done' || S.screen === 'passed') { if (!endW) endW = parked(C.bridge.b + 24, 2); w = endW; }
    if (!w) w = parked(2);
    if (doll.on && S.screen !== 'crash' && !(S.screen === 'freeOver' && S.why)) { doll.stop(); trail.clear(); cam.snap = true; }
    if (S.screen !== 'crash' && S.screen !== 'freeOver') clock += dt;
    const time = clock;
    const alpha = S.w && (mode === 'ride' || mode === 'free') ? clamp(acc / DT, 0, 1) : 1;
    events(w);
    world.stream(Math.max(0, w.s), cam.snap);
    const pos = place(w, alpha, time, Math.min(dt, 0.033));
    outer.visible = true;

    // Köprü: kurulurken soğuk (seçilen aralık görünür), yola çıkınca ısınıp uzar.
    const br = world.group.userData.bridge;
    if (br) {
      if (S.screen === 'shelter') { bridgeHeat = 0; br.userData.set(S.gap, 0, 0); }
      else if (S.built) { bridgeHeat = clamp((w.s - 208) / 24, 0, 1); br.userData.set(S.built.built, S.built.need, S.screen === 'passed' || S.screen === 'done' ? 1 : bridgeHeat); }
      else br.userData.set(5, 0, 0);
    }

    if (doll.on) {
      crashAt += dt;
      doll.step(Math.min(dt, 0.033), (x, s) => D.surface(C, x, s));
      const c = doll.centre;
      const deck = C.bridge && -c.z > C.bridge.a - 6 && -c.z < C.bridge.b + 6 ? D.deckY(C, clamp(-c.z, C.bridge.a, C.bridge.b)) : -Infinity;
      // Yolcu panelin sağında, yakından görünür; kamera köprü tabliyesinin altına inmez.
      fixedCam(c.x + 2.4, Math.max(c.y + 2.6, deck + 2.6), c.z + 3.6, c.x, c.y - 0.1, c.z - 0.6, 52, -W * 0.2, dt);
      if (crashAt < 1.6 && Math.random() < 0.7) dust.emit({ x: rider.board.position.x, y: rider.board.position.y + 0.25, z: rider.board.position.z }, { x: (Math.random() - 0.5), y: 1.1, z: (Math.random() - 0.5) }, col.redSmoke, 0.4, 0.4, 1.1, 2.6);
    } else {
      crashAt = 0;
      if (mode === 'menu') {
        const x = pos.x, y = pos.y, z = -pos.s;
        fixedCam(x + 3.5, y + 0.95, z - 1.7, x, y + 0.95, z + 0.1, 46, -W * 0.19, dt);
      } else if (mode === 'shelter') {
        const off = Math.min(440, W * 0.36) / 2;
        if (S.step !== stage) { stage = S.step; if (S.step !== 'deney') cam.snap = true; }
        outer.visible = false;
        if (S.step === 'ayar') {
          // Köprünün yakın kenarına yandan, yakından bakılır; tabliye ekranda düz durur.
          const s = C.bridge.b - 1.55, y = D.deckY(C, s), x = C.bridge.hw;
          fixedCam(x + 8.6, y + 2.7, -s, x, y - 0.35, -s, 38, off, dt);
          camera.rotateZ(-Math.atan(D.SLOPE));
        } else {
          const r = world.group.userData.rig.group.position;
          fixedCam(r.x + 0.6, r.y + 1.7, r.z + 9.6, r.x + 0.2, r.y - 0.35, r.z, 40, off, dt);
        }
      } else if (mode === 'passed' || mode === 'done') {
        fixedCam(pos.x + 4, pos.y + 4.6, -pos.s - 8, pos.x - 2, pos.y + 2, -pos.s + 22, 56, 0, dt);
      } else chase(w, pos, dt, mode);
    }
    const far = world.group.userData.abutment;
    if (far) { far.ruler.visible = mode === 'shelter' && S.step === 'ayar'; far.set(S.gap); br?.userData.rails(!far.ruler.visible); }
    world.group.userData.rig?.update(mode === 'shelter' ? S.sample / 10 : 0, time);
    if (pins.length) { camera.updateMatrixWorld(); placePins(); }
    effects(w, pos, dt, time);
    bomb.update(mode === 'ride' || mode === 'free' ? w.bombs : [], (b) => { const x = D.centre(C, b.s) + b.x; return { x, y: D.surface(C, x, b.s), z: -b.s }; }, time);
    dust.step(dt); fire.step(dt); sparks.step(dt);

    // Kül: ekrandaki duvar yolcunun hemen gerisinde kalır ki yolcu seçilsin; yaklaştıkça yanlardan sarar.
    const gap = w.s - (mode === 'menu' ? w.s - 46 : w.ash);
    const front = w.s - Math.max(7.5, gap);
    const near = clamp(1 - (gap - 4) / 42, 0, 1);
    cloud.update(time, front, D.centre(C, w.s), (x, s) => -0.36 * s, near, camera);
    cloud.mesh.visible = mode !== 'shelter' && mode !== 'passed' && mode !== 'done' && !(free && !w.c);
    const veil = $('veil');
    const inAsh = (mode === 'ride' || mode === 'free' || mode === 'crash') && (w.inAsh > 0 || w.crash === 'kul');
    veil.className = w.burn > 0.6 && !inAsh ? 'burn' : '';
    veil.style.opacity = inAsh ? String(Math.min(0.92, 0.45 + w.inAsh * 0.3)) : w.burn > 0.6 && (mode === 'ride' || mode === 'free') ? String(Math.min(0.85, w.burn / 3.2)) : '0';
    veil.style.visibility = veil.style.opacity === '0' ? 'hidden' : 'visible';
    scene.fog.color.setHex(0x5d6586).lerp(ashFog, near * 0.65); scene.fog.density = 0.0042 + near * 0.004;
    if (inAsh) for (let i = 0; i < 6; i++) dust.emit({ x: pos.x + (Math.random() - 0.5) * 9, y: pos.y + Math.random() * 4, z: -pos.s - 8 - Math.random() * 7 }, { x: (Math.random() - 0.5) * 4, y: (Math.random() - 0.3) * 3, z: 16 + Math.random() * 10 }, col.smoke, 0.5, 0.7, 0.8, 2);

    world.follow(camera, outer.position.lengthSq() ? (doll.on ? doll.centre : outer.position) : camera.position, time);
    renderer.setScissorTest(false);
    renderer.setRenderTarget(null);
    // Yazılımla çizimde sahne seyrek çizilir; arada düğmeler yanıt verir.
    const draw = !software || now - drawnAt > 2500;
    if (draw) { renderer.render(scene, camera); drawnAt = now; }

    // Ayna: kül arkada görünsün.
    const mirror = !software && opts.mirror && (mode === 'ride' || mode === 'free') && !doll.on && !(cam.orbit > 0.4) && gap < 40;
    if (mirror) {
      if (mirrorTick++ % 6 === 0) {
        mirrorCam.position.set(pos.x, pos.y + 3.4, -pos.s - 1.5);
        mirrorCam.lookAt(pos.x, pos.y + 8.5, -pos.s + 30);
        outer.visible = false; trail.mesh.visible = false;
        world.follow(mirrorCam, outer.position, time);
        const real = cloud.mesh.visible; cloud.update(time, w.s - clamp(gap * 0.75, 6, 55), D.centre(C, w.s), (x, s) => -0.36 * s, near, mirrorCam);
        renderer.shadowMap.autoUpdate = false;
        renderer.setRenderTarget(rt); renderer.render(scene, mirrorCam); renderer.setRenderTarget(null);
        renderer.shadowMap.autoUpdate = true;
        cloud.update(time, front, D.centre(C, w.s), (x, s) => -0.36 * s, near, camera); cloud.mesh.visible = real;
        outer.visible = true; trail.mesh.visible = true;
        world.follow(camera, outer.position, time);
      }
      const mw = Math.min(210, W * 0.15), mh = mw * 0.45;
      glass.position.set(W - mw / 2 - 18, H - 64 - mh / 2, 0); glass.scale.set(mw, mh, 1);
      frame.position.copy(glass.position); frame.scale.set(mw + 8, mh + 8, 1);
      frame.material.color.setHex(gap < 22 ? 0xff5a20 : 0x120a16);
      renderer.autoClear = false; renderer.render(hudScene, hudCam); renderer.autoClear = true;
    }
    SES.frame(dt, { speed: w.v, near: mode === 'ride' || mode === 'free' ? near : 0, ground: !w.air, lava: mode === 'ride' || mode === 'free' ? w.onLava : 0, riding: (mode === 'ride' || mode === 'free') && !doll.on });
    hudFrame(S, w, gap, mirror);
  }
  const ashFog = new THREE.Color(0x3a1c18);
  let menuW = null, shelterW = null, endW = null, stage = null, dragging = false;
  var compiled = false; // eslint-disable-line no-var

  function loop(now) {
    const raw = now - last; last = now;
    const dt = Math.min(0.05, raw / 1000);
    if (times.length > 1200) times.shift();
    times.push(raw);
    const S = K.S;
    if ((S.screen === 'ride' || S.screen === 'free') && now - driven > 1200) {
      acc = Math.min(0.1, acc + dt);
      while (acc >= DT && S.w && (S.screen === 'ride' || S.screen === 'free')) {
        const w = S.w;
        prevPose = { ref: w, s: w.s, x: w.x, y: w.y, head: w.head, spin: w.spin, flip: w.flip };
        lastW = w;
        R.tik(S, input(w));
        acc -= DT;
      }
    } else acc = 0;
    if (K.S.w) lastW = K.S.w;
    const sig = signature();
    if (sig !== shown && !dragging) { const was = shown; shown = sig; changed(was); }
    if (!panelReady && performance.now() >= panelAt) { panelReady = true; render(); }
    adapt(now);
    draw(now, dt);
    if (toastUntil && now > toastUntil) { toastUntil = 0; $('toast').classList.remove('show'); }
  }

  // ------------------------------------------------------------------ girdi
  const held = { sol: false, sag: false, egil: false, zipla: false, hiz: false, tut: false };
  let dragX = null;
  function input(w) {
    if (AUTO) return SU.pilot(w);
    let x = dragX ?? (held.sag ? 1 : 0) - (held.sol ? 1 : 0);
    if (cam.orbit > Math.PI / 2) x = -x; // geriye bakarken parmak yönü ekranla aynı kalır
    const out = { x, egil: held.egil, zipla: held.zipla, hiz: held.hiz, tut: held.tut };
    held.hiz = false;
    if (held.once) { out.zipla = true; if (--held.once <= 0) delete held.once; }
    return out;
  }
  const pad = $('pad'), acts = $('acts'), btn = {};
  function control(parent, id, mark, label, cls) {
    const b = el('button', cls, null, parent); b.type = 'button'; b.dataset.gaAction = id; b.setAttribute('aria-label', t(label));
    b.setAttribute('aria-keyshortcuts', { sol: 'ArrowLeft', sag: 'ArrowRight', egil: 'ArrowDown', zipla: 'Space', hiz: 'Shift', tut: 'X', bekle: 'Escape' }[id] || 'Enter');
    if (mark) el('b', '', mark, b);
    if (parent === acts) el('span', '', t(label), b);
    btn[id] = b; return b;
  }
  control(pad, 'sol', '◀', 'ui.left'); control(pad, 'bekle', '', 'ui.mid', 'knob'); control(pad, 'sag', '▶', 'ui.right');
  control(acts, 'hiz', '»', 'ui.boost', 'boost'); control(acts, 'tut', '✊', 'ui.grab'); control(acts, 'egil', '▼', 'ui.crouch'); control(acts, 'zipla', '▲', 'ui.jump');
  for (const id of ['egil', 'zipla', 'hiz', 'tut']) {
    const b = btn[id];
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); SES.unlock(); b.setPointerCapture?.(e.pointerId); held[id] = true; if (id === 'zipla') held.once = 1; b.classList.add('on'); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { if (id !== 'hiz') held[id] = false; b.classList.remove('on'); });
  }
  // Yön: tuşa dokun ya da parmağını yana sürükle (ne kadar sürüklersen o kadar döner).
  let drag = null;
  const steerDown = (e) => {
    if (e.button > 0) return; e.preventDefault(); SES.unlock();
    const hit = e.target.closest('button')?.dataset.gaAction;
    drag = { id: e.pointerId, x0: e.clientX, side: hit === 'sol' ? -1 : hit === 'sag' ? 1 : 0 };
    dragX = drag.side || 0; e.currentTarget.setPointerCapture?.(e.pointerId);
    btn.sol.classList.toggle('on', drag.side < 0); btn.sag.classList.toggle('on', drag.side > 0);
  };
  const steerMove = (e) => { if (!drag || e.pointerId !== drag.id) return; const d = e.clientX - drag.x0; if (Math.abs(d) > 14) dragX = clamp(d / 90, -1, 1); else dragX = drag.side; };
  const steerUp = (e) => { if (drag && e.pointerId === drag.id) { drag = null; dragX = null; btn.sol.classList.remove('on'); btn.sag.classList.remove('on'); } };
  for (const z of [pad, canvas]) { z.addEventListener('pointerdown', steerDown); z.addEventListener('pointermove', steerMove); z.addEventListener('pointerup', steerUp); z.addEventListener('pointercancel', steerUp); }
  const KEYS = { ArrowLeft: 'sol', a: 'sol', ArrowRight: 'sag', d: 'sag', ArrowDown: 'egil', s: 'egil', ArrowUp: 'zipla', ' ': 'zipla', w: 'zipla', Shift: 'hiz', e: 'hiz', q: 'tut' };
  addEventListener('keydown', (e) => { const k = KEYS[e.key]; if (k) { e.preventDefault(); if (k !== 'hiz' || !e.repeat) held[k] = true; } });
  addEventListener('keyup', (e) => { const k = KEYS[e.key]; if (k && k !== 'hiz') held[k] = false; });
  const clearHeld = () => { for (const k in held) held[k] = false; delete held.once; dragX = null; drag = null; };
  addEventListener('blur', clearHeld);

  // ------------------------------------------------------------------ HUD
  const hud = $('hud'), warn = $('warn');
  let goalChip = null, scoreEl = null, ashEl = null, timeEl = null, warnText = '', toastUntil = 0;
  // Ses düğmesi hep aynı öğedir: ekran yenilense de dokunuş boşa gitmez.
  const muteBtn = el('button', 'round'); muteBtn.id = 'mute'; muteBtn.type = 'button';
  muteBtn.addEventListener('click', () => { SES.set(!SES.muted); muteFace(muteBtn); muteFace(lmute); });
  function renderHud() {
    hud.replaceChildren();
    const S = K.S;
    if (S.screen !== 'menu') { const b = el('button', 'round', null, hud); b.type = 'button'; b.dataset.gaAction = 'geri'; b.innerHTML = icon('menu'); b.setAttribute('aria-label', t('ui.menu')); b.addEventListener('click', () => act('geri')); }
    hud.append(muteBtn); muteFace(muteBtn);
    const riding = S.screen === 'ride' || S.screen === 'free';
    ashEl = riding ? el('span', 'chip', '', hud) : null;
    timeEl = S.screen === 'free' ? el('span', 'chip', '', hud) : null;
    // Sürerken çocuk neye gittiğini görür.
    goalChip = riding ? el('span', 'chip goal', t(S.screen === 'free' ? 'hud.goal.free' : S.built ? 'hud.goal.bridge' : 'hud.goal.shelter'), hud) : null;
    if (goalChip) goalChip.dataset.gaGoal = '';
    scoreEl = riding ? el('div', '', null, hud) : null;
    if (scoreEl) scoreEl.id = 'score';
  }
  function hudFrame(S, w, gap, mirror) {
    const riding = S.screen === 'ride' || S.screen === 'free';
    let msg = '', hot = false;
    if (riding) {
      if (scoreEl) scoreEl.textContent = String(Math.round(w.score));
      if (ashEl) { ashEl.textContent = t('hud.ash', { m: Math.max(0, Math.round(gap)) }); ashEl.classList.toggle('near', gap < 20); }
      if (timeEl) timeEl.textContent = t('hud.time', { m: `${Math.floor(S.free / 60)}:${String(Math.floor(S.free % 60)).padStart(2, '0')}` });
      btn.hiz.style.setProperty('--heat', String(Math.min(100, w.heat * 100)));
      btn.hiz.classList.toggle('ready', w.heat >= 1);
      if (w.inAsh > 0) msg = t('hud.ashIn');
      else if (w.burn > 1.3) msg = t('hud.burn');
      else if (S.built && w.s < 236) { msg = t('hud.bridge'); hot = true; }
      else if (w.heat >= 1 && gap < 30) { msg = t('hud.boostReady'); hot = true; }
    }
    if (msg !== warnText) { warnText = msg; warn.textContent = msg; }
    warn.className = hot ? 'hot' : '';
    warn.style.top = '84px';
  }
  function toast(text, ms = 1200) { const e = $('toast'); e.textContent = text; e.classList.add('show'); toastUntil = performance.now() + ms; }

  // ------------------------------------------------------------------ ekranlar
  const screenEl = $('screen');
  let panelAt = 0, lastAction = null;
  const signature = () => { const S = K.S; return [S.screen, S.step, S.gap, S.sample, S.round, S.q, S.fails, S.done[0], S.finished].join('|'); };
  function act(id) { SES.unlock(); SES.play('tap'); K.api.step(id); driven = -1e9; }
  function button(parent, id, text, cls) {
    const b = el('button', cls, text, parent); b.type = 'button'; b.dataset.gaAction = id;
    b.addEventListener('click', () => act(id)); return b;
  }
  const idle = (node) => { node.dataset.gaAction = 'bekle'; return node; };

  function changed(was) {
    const S = K.S, from = was?.split('|')[0], to = S.screen;
    if (from !== to) {
      clearHeld();
      if (to === 'menu') { menuW = null; cam.snap = true; prevPose = null; }
      if (to === 'shelter') { shelterW = null; cam.snap = true; }
      if (to === 'passed' || to === 'done') { endW = null; cam.snap = true; SES.play('ok'); }
      if (to === 'ride' || to === 'free') {
        cam.snap = true; trail.clear(); dust.clear(); fire.clear(); acc = 0; prevPose = null; swingT = 0; swingCool = 5; landKick = 0; rider.reset();
        intro = S.w && S.w.s < 5 && !FAST ? 2.1 : 0;
      }
      if (to === 'crash' || (to === 'freeOver' && S.why)) { panelReady = FAST; panelAt = performance.now() + 2300; SES.play('no'); } else panelReady = true;
    }
    if (to === 'free' && courseId !== 'serbest') cam.snap = true;
    render();
  }

  function steps(parent, at) {
    const ul = el('ol', 'steps', null, parent);
    ['ui.step1', 'ui.step2', 'ui.step3', 'ui.step4'].forEach((k, i) => el('li', i === at ? 'now' : i < at ? 'ok' : '', `${i < at ? '✓ ' : `${i + 1} `}${t(k)}`, ul));
  }

  // Sahnedeki yazılar ve tutamaçlar: dünya noktasının ekrandaki yerine iliştirilir.
  let pins = [];
  const spot = new THREE.Vector3(), spot2 = new THREE.Vector3();
  function pin(node, at, dx = 0, dy = 0) { screenEl.append(node); pins.push({ node, at, dx, dy }); return node; }
  function onScreen(v) { spot.copy(v).project(camera); return { x: (spot.x * 0.5 + 0.5) * W, y: (0.5 - spot.y * 0.5) * H }; }
  function placePins() {
    for (const p of pins) {
      const v = p.at(); if (!v) continue;
      const q = onScreen(v), bw = p.node.offsetWidth / 2, bh = p.node.offsetHeight / 2;
      p.node.style.left = `${clamp(q.x + p.dx, bw + 8, W - bw - 8)}px`; p.node.style.top = `${clamp(q.y + p.dy, bh + 62, H - bh - 8)}px`;
    }
  }
  const rigAt = (x, y, z = 0.4) => () => { const rig = world.group.userData.rig; return rig ? spot2.copy(rig.group.position).add({ x: typeof x === 'function' ? x(rig) : x, y, z }) : null; };
  const deckAt = (x, y, s) => () => { const C = D.COURSES.ders, at = typeof s === 'function' ? s() : s; return spot2.set(x, D.deckY(C, Math.min(C.bridge.b, at)) + y, -at); };
  const tag = (text, at, dx, dy, cls = '') => pin(el('span', `tag ${cls}`, text), at, dx, dy);

  function shelterPanel(S) {
    pins = [];
    const p = el('div', 'panel', null, screenEl);
    idle(el('h2', '', t('ui.shelter'), p));
    const at = S.step === 'tahmin' ? 0 : S.step === 'deney' ? 1 : 2;
    steps(p, at);
    const C = D.COURSES.ders, B = C.bridge;
    if (at < 2) {
      // Deneme düzeneği: sol uç mengenede, sağ uç cetvelin üstünde.
      tag(t('ui.fixed'), rigAt(-3.0, 1.0), 0, -22);
      tag(t('ui.freeEnd'), rigAt((r) => r.END + (S.sample / 10) * r.UNIT, 0.55), 0, -26, 'hot');
      for (let i = 0; i <= 2; i++) tag(`${i} cm`, rigAt((r) => r.END + i * r.UNIT, -0.52), 0, 14, 'tick');
      tag(t('ui.sample'), rigAt(-0.6, 0.5), 0, -20, 'soft');
    }
    if (S.step === 'tahmin') {
      el('p', '', t('ui.bridgeIntro'), p);
      el('p', 'q', t('prompt.predict'), p).dataset.gaGoal = '';
      // Tahmin cetvelin üstünde işaretlenir: ucun nereye geleceği.
      for (const [id, dx, side] of [['kisalir', -1, -190], ['ayni', 0, 0], ['uzar', 1, 190]]) {
        const b = button(screenEl, `tahmin-${id}`, t(`predict.${id}`), 'mark');
        pin(b, rigAt((r) => r.END + dx * r.UNIT * 0.5, -0.5), side, 92);
      }
    } else if (S.step === 'deney') {
      el('p', 'note', t(S.guess === 'uzar' ? 'predict.right' : 'predict.wrong'), p);
      el('p', 'q', t('prompt.test'), p).dataset.gaGoal = '';
      if (S.sample) el('p', 'seen', t('ui.obs', { t: S.sample, cm: S.sample / 10 }), p);
      button(p, 'isit', t('ui.heat'), 'big').addEventListener('click', () => SES.play('heat'));
    } else {
      el('p', 'note', t('explain.genlesme'), p);
      for (const d of [10, 20]) el('p', 'seen', t('ui.obs', { t: d, cm: d / 10 }), p);
      el('p', 'q', t('prompt.gap', { t: R.dT(S) }), p).dataset.gaGoal = '';
      const end = () => B.b - K.S.gap * 0.3;
      tag(`◀ ${t('ui.fixedFar')}`, deckAt(0, 0.6, B.b - 9), 0, -48, 'soft');
      tag(t('ui.freeEnd'), deckAt(B.hw + 0.4, 0.45, end), -66, -30, 'hot');
      tag(t('ui.rock'), deckAt(B.hw + 0.9, 1.15, B.b + 0.5), -6, -30);
      for (let i = 0; i <= 12; i += 2) tag(String(i), deckAt(B.hw + 0.45, -0.9, B.b - i * 0.3), 0, 16, 'tick');
      const out = tag(t('ui.gapNow', { cm: S.gap }), deckAt(B.hw + 0.45, -0.9, () => B.b - K.S.gap * 0.15), 0, 62, 'gap');
      out.setAttribute('role', 'status');
      const grip = el('div', 'grip', '⇆'); grip.setAttribute('role', 'slider'); grip.setAttribute('aria-label', t('ui.drag'));
      grip.setAttribute('aria-valuemin', '0'); grip.setAttribute('aria-valuemax', '12'); grip.setAttribute('aria-valuenow', String(S.gap));
      grip.addEventListener('pointerdown', dragBeam);
      pin(grip, deckAt(B.hw + 0.3, 0.05, end), -40, 0);
      el('p', 'note', t('ui.drag'), p);
      const st = el('div', 'stepper', null, p);
      const minus = button(st, 'aralik-eksi', '−', ''); minus.setAttribute('aria-label', t('ui.less')); minus.disabled = S.gap <= 0;
      el('output', '', `${S.gap} cm`, st);
      const plus = button(st, 'aralik-arti', '+', ''); plus.setAttribute('aria-label', t('ui.more')); plus.disabled = S.gap >= 12;
      el('p', 'note', R.help(S) > 1 ? t('ui.help', { t: R.dT(S) }) : t('ui.gapHint'), p);
      button(p, 'yola-cik', t('ui.go'), 'big');
    }
  }
  /** Gerçek kirişin ucunu parmakla çek: kayadan uzaklık santimetre olarak adımlanır. */
  function dragBeam(e) {
    e.preventDefault(); SES.unlock();
    const B = D.COURSES.ders.bridge, rockX = onScreen(deckAt(B.hw + 0.3, 0.05, B.b)()).x, cmPx = rockX - onScreen(deckAt(B.hw + 0.3, 0.05, B.b - 0.3)()).x;
    const id = e.pointerId, offset = e.clientX - (rockX - K.S.gap * cmPx);
    const move = (ev) => {
      if (ev.pointerId !== id || K.S.screen !== 'shelter') return;
      const want = clamp(Math.round((rockX - (ev.clientX - offset)) / cmPx), 0, 12);
      if (want === K.S.gap) return;
      for (let i = 0; i < 12 && K.S.gap !== want; i++) act(K.S.gap < want ? 'aralik-arti' : 'aralik-eksi');
      // Sürükleme sürerken ekran yeniden kurulmaz (parmağın altındaki öğe kaybolmasın); yalnız yazılar yenilenir.
      for (const n of screenEl.querySelectorAll('.stepper output')) n.textContent = `${K.S.gap} cm`;
      for (const n of screenEl.querySelectorAll('.tag.gap')) n.textContent = t('ui.gapNow', { cm: K.S.gap });
      for (const n of screenEl.querySelectorAll('.grip')) n.setAttribute('aria-valuenow', String(K.S.gap));
    };
    dragging = true;
    const up = (ev) => { if (ev.pointerId !== id) return; removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); setTimeout(() => { dragging = false; }, 0); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  function particleCanvas(parent) {
    const c = el('canvas', '', null, parent); c.width = 640; c.height = 190;
    const g = c.getContext('2d');
    const draw = (now) => {
      if (!c.isConnected) return;
      const time = now / 1000;
      g.clearRect(0, 0, 640, 190);
      [[0, t('why.coldP'), '#8fc4ff', 27, 1.3, 7], [320, t('why.hotP'), '#ff9a5a', 33, 4.6, 13]].forEach(([ox, label, color, step, amp, freq]) => {
        g.fillStyle = '#fdf3e8'; g.font = '700 20px system-ui'; g.textAlign = 'center'; g.fillText(label, ox + 160, 26);
        const w = step * 7, x0 = ox + 160 - w / 2;
        for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) {
          const k = i * 7 + j * 13;
          const x = x0 + i * step + Math.sin(time * freq + k) * amp, y = 54 + j * step + Math.cos(time * freq * 1.3 + k * 2) * amp;
          g.beginPath(); g.arc(x, y, 9, 0, 7); g.fillStyle = color; g.fill();
        }
      });
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(320, 12); g.lineTo(320, 178); g.stroke();
      particleRaf = requestAnimationFrame(draw);
    };
    cancelAnimationFrame(particleRaf); particleRaf = requestAnimationFrame(draw);
  }

  function center(title) { const d = el('div', 'center', null, screenEl); idle(el('h2', '', title, d)); return d; }

  function render() {
    const S = K.S;
    screenEl.replaceChildren();
    pins = [];
    const riding = S.screen === 'ride' || S.screen === 'free';
    pad.hidden = acts.hidden = !riding;
    // Bir eylem kimliği yalnız tek yerde durur: sürüş tuşları yalnız sürüşte işaretlidir.
    for (const id in btn) { if (riding) btn[id].dataset.gaAction = id; else delete btn[id].dataset.gaAction; }
    renderHud();
    if (S.finished) { const d = center(t('ui.finished')); el('p', '', nickname ? t('ui.bye', { name: nickname }) : t('ui.byePlain'), d); el('p', '', t('ui.credit'), d); return; }
    if (S.screen === 'menu') {
      const m = el('div', 'menu', null, screenEl);
      idle(el('h1', '', t('title'), m));
      el('p', '', `${nickname ? t('ui.hello', { name: nickname }) : t('ui.helloPlain')} ${t('ui.sub')}`, m).dataset.gaGoal = '';
      button(m, 'level-1', t('ui.level1'), 'big').dataset.gaPrompt = 'level-1';
      if (S.done[0]) { button(m, 'serbest', t('ui.free'), 'ghost'); button(m, 'bitir', t('ui.finish'), 'ghost'); }
      else el('p', 'small', t('ui.freeLocked'), m);
      el('p', 'small', t('ui.controls'), m);
      el('p', 'small', t('ui.credit'), m);
    } else if (S.screen === 'shelter') shelterPanel(S);
    else if (S.screen === 'crash' && panelReady) {
      const why = S.why, bridgeWhy = why === 'bukuldu' || why === 'aralik';
      const d = center(t(`why.${why}.title`)); d.classList.add('side');
      el('p', '', t(`why.${why}`, bridgeWhy ? { need: S.built.need, built: S.built.built } : {}), d);
      if (bridgeWhy) { particleCanvas(d); el('p', '', t('why.particles'), d); }
      else if (S.built) el('p', '', t('why.kept'), d);
      button(d, 'devam', t(bridgeWhy ? 'why.back' : 'why.again'), 'big');
    } else if (S.screen === 'passed') {
      const d = center(t('ui.passTitle'));
      if (S.note === 'sayildi') el('p', '', t('ui.counted'), d); else el('p', '', t('ui.passText', { cm: S.built.need }), d);
      el('p', '', t('ui.passNext'), d);
      button(d, 'devam', t('ui.next'), 'big');
    } else if (S.screen === 'done') {
      const d = center(t('ui.doneTitle'));
      el('p', '', t('ui.doneText'), d); el('p', '', t('ui.doneFree'), d);
      el('p', '', nickname ? t('ui.bye', { name: nickname }) : t('ui.byePlain'), d);
      const row = el('div', 'row', null, d);
      button(row, 'serbest', t('ui.free'), 'big');
    } else if (S.screen === 'freeOver' && panelReady) {
      const why = S.why, d = center(why ? t(`why.${why}.title`) : t(S.free > 0 ? 'ui.endShip' : 'ui.endRun'));
      if (why) d.classList.add('side');
      if (why) el('p', '', t(`why.${why}`), d);
      el('p', '', t('ui.result', { p: Math.round(lastW?.score || 0), b: S.best }), d);
      if (S.free > 0) button(d, 'serbest', t('ui.again'), 'big'); else el('p', '', t('ui.timeUp'), d);
    }
    const tt = goalChip && goalChip.isConnected ? goalChip : $('toast'); if (lastAction) tt.dataset.gaConfirmed = lastAction; else delete tt.dataset.gaConfirmed;
  }

  // ------------------------------------------------------------------ olaylar ve kayıt
  function relay() { const ev = K.S.events || []; for (const e of ev) bridge.emit(e.type, e.payload); ev.length = 0; }
  let saved = '';
  function save(force) {
    if (!bridge.embedded) return;
    const S = K.S, sig = `${S.screen}|${S.round}|${S.q}|${S.done}|${S.step}`;
    if (!force && sig === saved) return;
    saved = sig; bridge.emit('save', { snapshot: K.api.snapshot() });
  }
  setInterval(() => { relay(); save(); }, 300);
  K.on((ev, action) => {
    lastAction = ev === 'step' ? action.id : null;
    if (ev === 'step') driven = performance.now();
    else { shown = null; lastW = null; prevPose = null; cam.snap = true; panelReady = true; }
    relay(); save();
  });
  bridge.on('init', (p) => {
    if (p.muted !== undefined) SES.set(p.muted);
    nickname = String(p.profile?.nickname || '').slice(0, 24);
    if (p.savedSnapshot && R.migrate(p.savedSnapshot)) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
    if (p.startLevelId && R.LEVELS.some((l) => l.id === p.startLevelId) && K.S.screen === 'menu') { const snap = K.api.snapshot(); R.jumpTo(snap); K.api.restore(snap); relay(); }
    render();
  });
  bridge.on('set_muted', (p) => { SES.set(p.muted); renderHud(); });
  bridge.on('pause', () => { paused = true; SES.pause(); save(true); });
  bridge.on('resume', () => { paused = false; SES.resume(); last = performance.now(); });
  let paused = false;

  K.api.structureWitness = () => R.structureWitness();
  // Doğrulayıcı api.step ile sürerken canlı saat bekler.
  window.__GA__ = { ...K.api, step: (id) => { driven = performance.now(); return K.api.step(id); } };
  resize();
  K.api.reset(Number(params.get('seed')) || (FAST ? 1 : 1 + (Date.now() % 100000)));
  if (params.has('serbest')) { K.S.done = [true]; K.api.step('serbest'); driven = -1e9; }
  await progress(75);
  course('ders'); world.stream(16, true); renderer.compile(scene, camera); compiled = true;
  await progress(100);
  shown = signature(); changed('');
  loading.hidden = true;
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  // Ölçüm ve ekran görüntüsü için.
  window.__TM = { K, times, renderer, camera, scene, rider, doll, cloud, opts, get paused() { return paused; }, live() { driven = -1e9; } };
  const tickLoop = (now) => { if (paused) last = now; else loop(now); requestAnimationFrame(tickLoop); };
  requestAnimationFrame(tickLoop);
})();
