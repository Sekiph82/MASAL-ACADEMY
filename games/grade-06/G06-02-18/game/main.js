// Termal Mühendis (G06-02-18) — görünüm ve girdi. Kurallar rules.js, sürüş surus.js, yamaç dunya.js.
import { DOCK } from './tezgah.js';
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
  renderer.shadowMap.autoUpdate = false;
  let frameNo = 0;
  const tex = await loadTextures();
  const world = createWorld(ERA, settings, tex, renderer, software);
  const scene = world.scene;
  const camera = new THREE.PerspectiveCamera(62, 1.6, 0.15, 2600);
  await progress(35);
  const rider = createRider(tex);
  const outer = new THREE.Group(), pivot = new THREE.Group(), inner = new THREE.Group();
  pivot.position.y = 0.72; inner.position.y = -0.72; outer.add(pivot); pivot.add(inner); inner.add(rider.root); scene.add(outer);
  const doll = createRagdoll(rider);
  const cloud = ashCloud(90); scene.add(cloud.mesh);
  const sideCloud = ashCloud(36); sideCloud.mesh.visible = false; scene.add(sideCloud.mesh);
  // Tünel ve gece için yolcunun başlık feneri.
  const lamp = new THREE.PointLight(0xffe2b0, 0, 26, 1.2); scene.add(lamp);
  const dust = particles(700, { gravity: -3.5, drag: 1.8 }), fire = particles(320, { additive: true, gravity: 2.5, drag: 2, max: 34 }), sparks = particles(500, { additive: true, gravity: -4, drag: 0.6, soft: 0.6, max: 22 });
  scene.add(dust.points, fire.points, sparks.points);
  const trail = track(); scene.add(trail.mesh);
  const blaze = flames(); outer.add(blaze.mesh);
  const wreck = flames(); rider.board.add(wreck.mesh); // düşüşte kopan tahta yanmayı sürdürür
  const geyser = fountain(); scene.add(geyser.points);
  const bomb = bombs(scene);
  // Lavdan ve alevden yolcuya vuran sıcak ışık.
  const glow = new THREE.PointLight(0xff5a14, 0, 9, 1.6); scene.add(glow);
  // Arkayı gösteren küçük ayna.
  const rt = new THREE.WebGLRenderTarget(400, 180, { type: THREE.HalfFloatType });
  const mirrorCam = new THREE.PerspectiveCamera(52, 400 / 180, 0.5, 110); // Ayna yalnız yakını gösterir (gök arka planda kalır): çizim yarıya iner.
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
    if (next && last.length >= 100 && ERA.summarizeFrameTimes(last).p95Ms > 25) { renderer.setPixelRatio(next); resize(); times.length = 0; }
  }
  const times = [], opts = { mirror: true };

  function course(id) {
    if (courseId === id) return;
    shelterW = null; menuW = null; endW = null; prevPose = null;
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
      else if (e.k === 'coachOk') { SES.play('bonus'); toast(t('hud.coachOk'), 1100); }
      else if (e.k === 'coachNo') { SES.play('no'); toast(t('hud.coachNo'), 1500); }
      else if (e.k === 'coachCarry') { SES.play('bonus'); toast(t('hud.coachCarry'), 1600); }
      else if (e.k === 'crossed') { SES.play('cheer'); cheerT = 2.4; cheerEl.textContent = t('hud.cheer'); cheerEl.classList.add('show'); puff(x, y, z, 45, w); }
      else if (e.k === 'boost') { SES.play('boost'); toast(t('ui.boost'), 900); }
      else if (e.k === 'bonus') { SES.play('bonus'); toast(t(`hud.bonus.${e.key}`), 1100); }
      else if (e.k === 'bombWarn') { SES.play('bombWarn'); toast(t('hud.bomb'), 1300); }
      else if (e.k === 'treeWarn') { SES.play('bombWarn'); toast(t('hud.tree'), 1300); }
      else if (e.k === 'waveWarn') { SES.play('bombWarn'); toast(t('hud.wave'), 1300); }
      else if (e.k === 'waveDown') { SES.play('land'); const C = D.COURSES[w.c], tx = D.centre(C, e.s); puff(tx, D.surface(C, tx, e.s), -e.s, 60, w); }
      else if (e.k === 'treeDown') { SES.play('land'); const C = D.COURSES[w.c], tx = D.centre(C, e.s); puff(tx, D.surface(C, tx, e.s), -e.s, 40, w); }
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
  const col = { dust: new THREE.Color(0.04, 0.035, 0.046), lit: new THREE.Color(0.11, 0.07, 0.065), smoke: new THREE.Color(0.07, 0.055, 0.068), redSmoke: new THREE.Color(0.26, 0.035, 0.018), spark: new THREE.Color(1.9, 0.45, 0.05), flame: new THREE.Color(0.85, 0.2, 0.012), flame2: new THREE.Color(0.55, 0.05, 0.004), ember: new THREE.Color(2, 0.55, 0.08), gold: new THREE.Color(2.2, 1.6, 0.25), teal: new THREE.Color(0.2, 1.7, 1.5), steam: new THREE.Color(0.5, 0.4, 0.42) };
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
        const n = Math.ceil((5 + w.burn * 9) * dt * 60);
        for (let i = 0; i < n; i++) {
          const o = (Math.random() - 0.5) * 1.5;
          fire.emit({ x: pos.x + fx * o + (Math.random() - 0.5) * 0.25, y: pos.y + 0.1, z: -pos.s + fz * o }, { x: (Math.random() - 0.5) * 0.8, y: 1.1 + Math.random() * 2.8, z: -w.v * 0.86 }, Math.random() > 0.4 ? col.flame : col.flame2, 0.5 + w.burn * 0.1, 0.13 + (w.burn * 0.08 + 0.05) * Math.random(), 0.35 + Math.random() * 0.45);
        }
        if (w.burn > 0.5 && Math.random() < 0.6) dust.emit({ x: pos.x + (Math.random() - 0.5) * 0.5, y: pos.y + 0.35, z: -pos.s + 0.7 }, { x: (Math.random() - 0.5), y: 1.3, z: -w.v * 0.62 }, col.redSmoke, 0.3, 0.28, 0.9, 2.4);
      }
      if (w.boost > 0) for (let i = 0; i < 5; i++) sparks.emit({ x: pos.x + fx * 0.8, y: pos.y + 0.12, z: -pos.s + fz * 0.8 }, { x: (Math.random() - 0.5) * 3, y: Math.random() * 1.6, z: -w.v * 0.4 }, col.ember, 0.9, 0.12, 0.4);
    }
    // Kutlama: tahtadan renkli kıvılcım ve kar gibi kül serpintisi.
    if (cheerT > 0) { cheerT -= dt; if (cheerT <= 0) cheerEl.classList.remove('show'); for (let i = 0; i < (cheerT > 1 ? 7 : 3); i++) sparks.emit({ x: pos.x + (Math.random() - 0.5) * 1.6, y: pos.y + 0.2, z: -pos.s + 0.6 + Math.random() }, { x: (Math.random() - 0.5) * 9, y: 2 + Math.random() * 6, z: -w.v * 0.55 + Math.random() * 3 }, [col.spark, col.ember, col.gold, col.teal][i % 4], 1, 0.08 + Math.random() * 0.12, 0.6 + Math.random() * 0.6); }
    // Havada uçuşan korlar.
    for (let i = 0; i < 2; i++) if (Math.random() < 0.7) sparks.emit({ x: pos.x + (Math.random() - 0.5) * 36, y: pos.y + Math.random() * 7 - 1, z: -pos.s - 6 - Math.random() * 32 }, { x: -1.5 + Math.random(), y: 3.8 + Math.random() * 2, z: 2 * Math.random() }, col.ember, 0.85, 0.045 + Math.random() * 0.05, 1.6);
    // Yarıklardan buhar: uzaktan da yer belli olur.
    const ahead = D.COURSES[w.c].holes;
    if (ahead && steamTick++ % 5 === 0) for (const [a, b] of ahead) if (b - pos.s > 2 && a - pos.s < 75) dust.emit({ x: D.centre(D.COURSES[w.c], a) + (Math.random() - 0.5) * 8, y: D.surface(D.COURSES[w.c], D.centre(D.COURSES[w.c], a), a - 0.5) - 0.6, z: -(a + Math.random() * (b - a)) }, { x: (Math.random() - 0.5) * 0.5, y: 2.6 + Math.random(), z: 0 }, col.steam, 0.3, 0.8, 1.5, 1.8);
    geyser.update(time, (world.group.userData.fountains || []).filter((f) => -f.z - pos.s > 25 && -f.z - pos.s < 260 && Math.abs(f.x - D.centre(D.COURSES[w.c], -f.z)) > 24));
    hotBoard += ((w.burn > 0.1 || w.onLava ? Math.min(1, 0.6 + w.burn / 2) : w.boost > 0 ? 0.5 : 0) - hotBoard) * Math.min(1, dt * 6);
    rider.board.userData.ply.emissiveIntensity = hotBoard * 0.7;
    rider.board.userData.edge.emissiveIntensity = 0.12 + hotBoard * 2.4;
    // Düşüşte alev savrulan tahtayla birlikte gider.
    const host = doll.on ? rider.board : outer;
    if (blaze.mesh.parent !== host) host.add(blaze.mesh);
    blaze.set(time, doll.on ? 0 : hotBoard);
    wreck.set(time, doll.on && crashAt < 4 && hotBoard > 0.3 ? 1 : 0);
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
    const back = 2.05 + Math.min(0.8, w.v / 45) + (w.boost > 0 ? 0.55 : 0) + (cheerT > 0 ? 0.7 : 0) + 2.4 * clamp(cam.orbit / 2.8, 0, 1);
    // Alçak kirişin altından geçerken kamera da alçalır.
    const under = (C.low || []).some((at) => pos.s > at - 5 && pos.s < at + 4.5);
    const up = under ? 0.85 : 1.18 + (w.air ? 0.3 : 0) - w.crouch * 0.18;
    // Kamera yolcunun biraz yanında durur: duruşu ve tahtanın altındaki ateş görünür.
    const side = 0.95 * (1 - clamp(cam.orbit / 2.8, 0, 1));
    want.set(pos.x + Math.sin(yaw) * back - w.steer * 0.5 + Math.cos(yaw) * side, pos.y + up, -pos.s + Math.cos(yaw) * back - Math.sin(yaw) * side);
    // Tünelde kamera kaya kemerin içine girmez.
    if (C.tunnel && pos.s > C.tunnel[0] - 6 && pos.s < C.tunnel[1] + 4) { const mid = D.centre(C, pos.s), room = D.halfWidth(C, pos.s) - 3; want.x = clamp(want.x, mid - room, mid + room); want.y = Math.min(want.y, D.surface(C, mid, pos.s) + 2.6); }
    want.y = Math.max(want.y, D.surface(C, clamp(want.x, -60, 60), Math.max(0, -want.z)) + 1.02);
    // Geriye bakarken nişan yolcuya yaklaşır: yolcu kadrajda kalır, arkasında kül görünür.
    const o = clamp(cam.orbit / 2.8, 0, 1), far = 11 - 8.4 * o;
    aim.set(pos.x - Math.sin(yaw) * far + w.steer * 1.2 + side * 0.35, pos.y - 2.25 * (1 - o) + 1.2 * o, -pos.s - Math.cos(yaw) * far);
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
    cam.fov += (56 + Math.max(0, w.v - 16) * 0.75 + (w.boost > 0 ? 9 : 0) + (cheerT > 0 ? 8 : 0) - cam.fov) * Math.min(1, dt * 5);
    camera.fov = cam.fov; camera.clearViewOffset();
  }
  function fixedCam(px, py, pz, lx, ly, lz, fov, offset, dt) {
    want.set(px, py, pz); aim.set(lx, ly, lz);
    if (cam.snap) { cam.pos.copy(want); cam.aim.copy(aim); cam.snap = false; }
    else { const k = 1 - Math.exp(-dt * 4); cam.pos.lerp(want, k); cam.aim.lerp(aim, k); }
    camera.position.copy(cam.pos); camera.lookAt(cam.aim); camera.fov = fov;
    camera.setViewOffset(W, H, offset, 0, W, H);
  }

  /** Kolaylaştırılmış sürüşte yere çizilen güvenli yol: yardımcının aynı yamaçta izlediği iz. */
  const guide = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.05, 1.5), new THREE.MeshBasicMaterial({ color: 0x66f0ff, toneMapped: false }), 180);
  guide.frustumCulled = false; guide.visible = false; scene.add(guide);
  const paths = {}, mark = new THREE.Object3D();
  function guideLine(w, on) {
    guide.visible = on;
    if (!on) return;
    let path = paths[w.c];
    if (!path) {
      path = paths[w.c] = [];
      const g = SU.make(w.c, { ease: true, gap: 300 });
      for (let i = 0; i < 9000 && !g.crash && !g.end; i++) { g.ash = g.s - 300; SU.tick(g, SU.pilot(g)); if (g.s >= path.length * 2.5) path.push(g.x); }
    }
    const C = D.COURSES[w.c], from = Math.max(0, Math.floor(w.s / 2.5));
    for (let i = 0; i < guide.count; i++) {
      const k = from + i, s = k * 2.5, x = path[k];
      mark.scale.setScalar(x === undefined || D.holeAt(C, s) || i > 40 ? 0.001 : 1);
      mark.position.set(x || 0, D.surface(C, x || 0, s) + 0.09, -s); mark.rotation.set(-Math.atan(D.SLOPE), 0, 0); mark.updateMatrix(); guide.setMatrixAt(i, mark.matrix);
    }
    guide.instanceMatrix.needsUpdate = true;
  }

  /** Alıştırma engelleri: kaya yığını (yanından geç), kütük (zıpla), kiriş (eğil). Hepsi zararsızdır. */
  const coachProps = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  {
    const stone = new THREE.MeshStandardMaterial({ color: 0x77707f, roughness: 0.95 }), wood = new THREE.MeshStandardMaterial({ color: 0x9a6a3c, roughness: 0.85 }), warn = new THREE.MeshStandardMaterial({ color: 0xffc531, emissive: 0x8a5a00 });
    const put = (g, geo, m, x, y, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, 0); o.rotation.z = rz; o.castShadow = true; g.add(o); return o; };
    for (const [x, y, r] of [[0, 0.7, 1.1], [-1.2, 0.45, 0.7], [1.15, 0.5, 0.75], [0.1, 1.75, 0.55]]) put(coachProps[0], new THREE.DodecahedronGeometry(r, 1), stone, x, y);
    put(coachProps[1], new THREE.CylinderGeometry(0.28, 0.28, 30, 12), wood, 0, 0.3, Math.PI / 2);
    for (let x = -13; x <= 13; x += 4) put(coachProps[1], new THREE.BoxGeometry(0.7, 0.62, 0.62), warn, x, 0.3);
    put(coachProps[2], new THREE.BoxGeometry(30, 0.4, 0.4), warn, 0, 1.62);
    for (let x = -13.5; x <= 13.5; x += 9) put(coachProps[2], new THREE.BoxGeometry(0.3, 1.6, 0.3), wood, x, 0.8);
    for (const g of coachProps) { g.visible = false; scene.add(g); }
  }
  let coachGlow = '';
  function coachShow(w) {
    const q = w?.coach;
    coachProps.forEach((g, i) => {
      g.visible = !!q && q.i === i;
      if (g.visible) { const C = D.COURSES[w.c], x = D.centre(C, q.at); g.position.set(x, D.surface(C, x, q.at), -q.at); }
    });
    const glow = q && q.i < 3 ? ['pad', 'zipla', 'egil'][q.i] : '';
    if (glow !== coachGlow) {
      coachGlow = glow;
      pad.classList.toggle('glow', glow === 'pad'); for (const id of ['zipla', 'egil']) btn[id].classList.toggle('glow', glow === id);
    }
  }

  // ------------------------------------------------------------------ kare
  let last = performance.now();
  function draw(now, dt) {
    const S = K.S;
    const free = S.screen === 'free' || S.screen === 'freeOver' || (S.screen === 'menu' && false);
    const J = R.job(S);
    course(free ? 'serbest' : S.screen === 'menu' ? 'ders' : S.w?.coach ? 'okul' : J.course);
    const C = D.COURSES[courseId];
    let w = S.w || lastW, mode = S.screen;
    const view = viewing();
    if (S.screen === 'menu') { w = menuW || (menuW = parked(16, 1.5)); }
    else if (S.screen === 'shelter') { if (!shelterW) shelterW = parked(C.shelter + 3, -4.5); w = shelterW; }
    else if (S.screen === 'done' || S.screen === 'passed') {
      if (view) { if (!shelterW) shelterW = parked(C.shelter + 3, -4.5); w = shelterW; }
      else { if (!endW) endW = parked(C.bridge ? C.bridge.b + 24 : C.shelter + 60, 2); w = endW; }
    }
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
      // Doğru yapıda ısınma sonuç görünümünde izlenir; inişte köprü hazırdır. Yanlış yapı inişte bozulur.
      bridgeHeat = !S.built ? 0 : view ? clamp((viewT() - 0.7) / 1.6, 0, 1) : S.built.ok ? 1 : clamp((w.s - C.shelter - 3) / 24, 0, 1);
      if (courseId === 'ders') {
        if (S.screen === 'shelter') br.userData.set(S.gap, 0, 0);
        else if (S.built) br.userData.set(S.built.built, R.cond(S).dT / 10, bridgeHeat);
        else br.userData.set(5, 0, 0);
      } else if (C.bridge.kind === 'iskele') br.userData.set(0, S.built && !S.built.ok ? 4 : 0, bridgeHeat);
      else br.userData.set(!S.built || S.built.ok, S.built?.why, bridgeHeat);
    }
    const door = world.group.userData.gate;
    if (door) {
      door.userData.set(S.built?.ok ? clamp((w.s - C.shelter - 1) / 9, 0, 1) : 0);
      // Ormanda güvenlik kapısı yalnız alarm erken çalınca iner.
      door.visible = courseId !== 'orman' || S.built?.why === 'erken';
    }
    world.group.userData.wood?.userData.set(mode === 'shelter' || view ? null : w.trees);
    const broken = world.group.userData.trap;
    if (broken) broken.visible = !!S.built && !S.built.ok && ['delik', 'cikinti', 'cokme'].includes(S.built.why) && mode !== 'shelter' && hold <= 0;

    // Balon bacayı kapattıysa tıkaç görünür; fener yanmadıysa tünel lambaları da fener de sönük.
    const stopper = world.group.userData.plug;
    if (stopper) stopper.visible = !!S.built?.ok;
    const dark = w.fault === 'karanlik';
    world.group.userData.lamp?.color.setHex(dark ? 0x1a1210 : 0xffb35a);

    if (doll.on) {
      crashAt += dt;
      // Kapı kapalıysa yolcu ona çarpıp önünde kalır.
      const wall = S.built && !S.built.ok && world.group.userData.gate?.visible ? world.group.userData.gate.position.z + 0.6 : -Infinity;
      doll.step(Math.min(dt, 0.033), (x, s) => D.surface(C, x, s), wall);
      const c = doll.centre;
      const deck = C.bridge && -c.z > C.bridge.a - 6 && -c.z < C.bridge.b + 6 ? D.deckY(C, clamp(-c.z, C.bridge.a, C.bridge.b)) : -Infinity;
      // Yolcu panelin sağında, yakından görünür; kamera köprü tabliyesinin altına inmez.
      const B = C.bridge;
      if (B && S.built && !S.built.ok && crashAt > 0.5) {
        // Köprü, ray ya da tel: nerede bozulduğu yakından görünür.
        const at = S.built.why === 'ray_genis' || S.built.why === 'aralik' ? B.b - 2 : (B.a + B.b) / 2, y = D.deckY(C, at);
        // Boşluk üstten görünür; bükülme ve sarkma yandan.
        if (S.built.why === 'aralik' || S.built.why === 'ray_genis') fixedCam(B.x + 7, y + 11, -at + 6, B.x, y, -at - 1.5, 46, -W * 0.19, dt);
        else fixedCam(B.x + 9, y + 5, -at + 11, B.x, y - 2.5, -at, 52, -W * 0.19, dt);
      } else fixedCam(c.x + 2.1, Math.max(c.y + 2.4, deck + 2.4), Math.max(c.z + 3, wall + 3.5), c.x, c.y - 0.1, c.z - 0.4, 50, -W * 0.2, dt * (crashAt < 2 ? 3 : 1));
      // Devrilen tahta yanarak savrulur: dil dil alev ve is.
      if (crashAt < 2.4 && hotBoard > 0.05) for (let i = 0; i < 5; i++) { const o = rider.board.position; fire.emit({ x: o.x + (Math.random() - 0.5) * 0.9, y: o.y + 0.05, z: o.z + (Math.random() - 0.5) * 0.9 }, { x: (Math.random() - 0.5) * 1.4, y: 1 + Math.random() * 2.4, z: (Math.random() - 0.5) * 1.4 }, Math.random() > 0.5 ? col.flame : col.flame2, 0.5, 0.09 + Math.random() * 0.14, 0.3 + Math.random() * 0.45); }
      if (crashAt < 1.6 && Math.random() < 0.7) dust.emit({ x: rider.board.position.x, y: rider.board.position.y + 0.25, z: rider.board.position.z }, { x: (Math.random() - 0.5), y: 1.1, z: (Math.random() - 0.5) }, col.redSmoke, 0.4, 0.4, 1.1, 2.6);
    } else {
      crashAt = 0;
      if (mode === 'menu') {
        const x = pos.x, y = pos.y, z = -pos.s;
        fixedCam(x + 3.5, y + 0.95, z - 1.7, x, y + 0.95, z + 0.1, 46, -W * 0.19, dt);
      } else if (mode === 'shelter' || view || hold > 0) {
        const off = Math.min(440, W * 0.36) / 2;
        const stageNow = mode === 'shelter' ? S.step : hold > 0 ? 'kanit' : 'sonuc';
        if (stageNow !== stage) { if (stageNow !== 'deney' && stageNow !== 'yanlis') cam.snap = true; stage = stageNow; }
        outer.visible = false;
        // Geçiş ve bitiş ekranında kart solda durur; nesne sağda kalır.
        const right = hold > 0 ? 0 : -W * 0.21, wide = hold > 0 ? 1 : 1.35;
        if (mode !== 'shelter') {
          if (courseId === 'ders') {
            const s = C.bridge.b - 1.55, y = D.deckY(C, s), x = C.bridge.hw;
            fixedCam(x + 5.4 * wide, y + 2.1 * wide, -s - 0.2, x, y - 0.3, -s - 0.2, 38, right, dt);
            camera.rotateZ(-Math.atan(D.SLOPE));
          } else {
            const r = world.group.userData.rig.group.position;
            if (J.type === 'uc') {
              const i = hold > 0 ? clamp(Math.floor((viewT() - 0.3) / DOCK_T), 0, 2) : -1;
              if (i >= 0) fixedCam(r.x + DOCK[i] + 0.4, r.y + 1.3, r.z + 8.2, r.x + DOCK[i], r.y - 0.4, r.z, 40, 0, dt * 2);
              else fixedCam(r.x + 6.6, r.y + 3, r.z + 27, r.x + 6.6, r.y - 0.5, r.z, 40, right, dt);
            } else { const up = J.id === 'bidon' ? 0.55 : 0; fixedCam(r.x + 0.5, r.y + 1.4 + up, r.z + (hold > 0 ? 9 : 12.4), r.x + 0.2, r.y - 0.45 + up, r.z, 40, right, dt); }
          }
        } else
        if (courseId === 'ders' && stageNow === 'ayar') {
          // Köprünün yakın kenarına yandan, yakından bakılır; tabliye ekranda düz durur.
          const s = C.bridge.b - 1.55, y = D.deckY(C, s), x = C.bridge.hw;
          fixedCam(x + 8.6, y + 2.7, -s, x, y - 0.35, -s, 38, off, dt);
          camera.rotateZ(-Math.atan(D.SLOPE));
        } else {
          const r = world.group.userData.rig.group.position, side = J.type === 'uc' ? DOCK[S.place] : 0;
          r.x += side;
          fixedCam(r.x + 0.6, r.y + 1.7, r.z + (J.id === 'ray' || J.id === 'balon' ? 10.4 : 9.6), r.x + 0.2, r.y - 0.35, r.z, 40, off, dt);
          r.x -= side;
        }
      } else if (mode === 'passed' || mode === 'done') {
        fixedCam(pos.x + 4, pos.y + 4.6, -pos.s - 8, pos.x - 2, pos.y + 2, -pos.s + 22, 56, 0, dt);
      } else chase(w, pos, dt, mode);
    }
    const far = world.group.userData.abutment;
    if (far) { far.ruler.visible = (mode === 'shelter' && S.step === 'ayar') || (view && courseId === 'ders'); far.set(view && S.built.ok ? S.gap * (1 - bridgeHeat) : S.gap); br?.userData.rails(!far.ruler.visible); }
    // Tezgâh: deneyde ya da kurarken işin nesnesi görünür.
    const rig = world.group.userData.rig, bench = world.group.userData.bench;
    if (rig) { rig.group.visible = mode === 'shelter' && J.id === 'kopru'; rig.update(mode === 'shelter' ? S.sample / 10 : 0, time); }
    if (bench) {
      bench.group.visible = mode === 'shelter' || view || hold > 0;
      if (bench.group.visible) bench.update({ step: mode === 'shelter' ? S.step : 'kanit', sample: S.sample, v: S.gap, cond: mode === 'shelter' && S.step === 'rehber' ? R.guideCase(S) : R.cond(S), digits: window.ISLER.digits, dt, time, wrong: view || hold > 0 ? (S.built?.ok ? null : S.built?.code) : S.step === 'yanlis' ? S.wrong : null, opened: view || hold > 0 ? viewOpened() : false, tried: J.type === 'tek' ? S.look : S.tried });
    }
    // Tezgâh kulübenin önünde havada durmaz: kulübe çekilir, işin kendi yeri (duvar, zemin, ışık) görünür.
    {
      const u = world.group.userData, staged = mode === 'shelter' || view || hold > 0;
      if (u.hut) u.hut.visible = !staged;
      if (u.place) u.place.visible = (!!bench && bench.group.visible) || (!!rig && rig.group.visible);
      world.work.intensity = staged && rig ? 16 : 0;
      if (staged && rig) world.work.position.copy(rig.group.position).add(spot2.set(-0.6, 1.5, 4.2));
    }
    // Gece limanı: yolcu iskelede yürüyüp yanına gidilen nesnenin başında durur.
    if (bench && mode === 'shelter' && J.type === 'uc') {
      const r = bench.group.position, goal = DOCK[S.place] - 2.9;
      walk = walk === null || cam.snap ? goal : walk + (goal - walk) * (1 - Math.exp(-dt * 3));
      outer.visible = true; outer.position.set(r.x + walk, r.y - 2.25, r.z + 0.9); outer.rotation.set(0, -Math.PI * (Math.abs(goal - walk) > 0.4 ? (goal > walk ? 0.5 : -0.5) : 0.85), 0);
      pivot.rotation.x = 0;
    } else { walk = null;
    }
    coachShow(mode === 'ride' ? w : null);
    if (pins.length) { camera.updateMatrixWorld(); placePins(); }
    guideLine(w, mode === 'ride' && !!w.ease && !doll.on);
    effects(w, pos, dt, time);
    bomb.update(mode === 'ride' || mode === 'free' ? w.bombs : [], (b) => { const x = D.centre(C, b.s) + b.x; return { x, y: D.surface(C, x, b.s), z: -b.s }; }, time);
    dust.step(dt); fire.step(dt); sparks.step(dt);

    // Kül: ekrandaki duvar yolcunun hemen gerisinde kalır ki yolcu seçilsin; yaklaştıkça yanlardan sarar.
    const gap = w.s - (mode === 'menu' ? w.s - 46 : w.ash);
    const front = w.s - Math.max(7.5, gap);
    const near = clamp(1 - (gap - 4) / 42, 0, 1);
    cloud.update(time, front, D.centre(C, w.s), (x, s) => -0.36 * s, near, camera);
    cloud.mesh.visible = hold <= 0 && mode !== 'shelter' && mode !== 'passed' && mode !== 'done' && !(free && !w.c);
    const side = (mode === 'ride' || mode === 'crash') && !sealed(w, C) && (C.sides || []).find((z) => w.s > z.s0 - 30 && w.s < z.s1);
    sideCloud.mesh.visible = !!side;
    if (side) {
      const at = clamp(w.s + 16, side.s0 + 12, side.s1 - 8), e = D.sideEdge(C, at);
      if (e) sideCloud.update(time, at, D.centre(C, at) + e.dir * e.edge, (x, s) => -0.36 * s, 0, camera, { dir: e.dir });
      else sideCloud.mesh.visible = false;
    }
    const dim = C.theme === 'gece' || C.theme === 'tunel';
    lamp.intensity = dim ? (dark ? 14 : mode === 'shelter' || view ? 60 : 40) : 0;
    if ((mode === 'shelter' || view) && rig) lamp.position.copy(rig.group.position).add({ x: 0, y: 2.6, z: 4 }); else lamp.position.set(pos.x, pos.y + 2.2, -pos.s - 2.5);
    const veil = $('veil');
    const inAsh = (mode === 'ride' || mode === 'free' || mode === 'crash') && (w.inAsh > 0 || w.sideT > 0 || w.crash === 'kul');
    veil.className = w.burn > 0.6 && !inAsh ? 'burn' : '';
    veil.style.opacity = inAsh ? String(Math.min(0.92, 0.45 + Math.max(w.inAsh, w.sideT) * 0.3)) : w.burn > 0.6 && (mode === 'ride' || mode === 'free') ? String(Math.min(0.85, w.burn / 3.2)) : '0';
    veil.style.visibility = veil.style.opacity === '0' ? 'hidden' : 'visible';
    scene.fog.color.copy(world.fogColor).lerp(ashFog, near * 0.65); scene.fog.density = 0.0042 + near * 0.004;
    if (inAsh) for (let i = 0; i < 6; i++) dust.emit({ x: pos.x + (Math.random() - 0.5) * 9, y: pos.y + Math.random() * 4, z: -pos.s - 8 - Math.random() * 7 }, { x: (Math.random() - 0.5) * 4, y: (Math.random() - 0.3) * 3, z: 16 + Math.random() * 10 }, col.smoke, 0.5, 0.7, 0.8, 2);

    world.follow(camera, outer.position.lengthSq() ? (doll.on ? doll.centre : outer.position) : camera.position, time);
    renderer.setScissorTest(false);
    renderer.setRenderTarget(null);
    // Yazılımla çizimde sahne seyrek çizilir; arada düğmeler yanıt verir.
    const draw = !software || now - drawnAt > 2500;
    // Gölge haritası her ikinci karede tazelenir: görünüş aynı, çizim yükü yarıya iner.
    renderer.shadowMap.needsUpdate = (frameNo++ & 1) === 0;
    if (draw) { renderer.render(scene, camera); drawnAt = now; }

    // Büyüteç (gece levhası): ek yeri ayrı bir pencerede büyütülür; 1-2 cm'lik boşluk da görülür.
    const lensOn = J.id === 'levha' && !!bench && bench.group.visible && !doll.on && (mode === 'shelter' || view || hold > 0);
    lensEl.hidden = !lensOn;
    if (lensOn) {
      const h = Math.round(Math.min(216, H * 0.245)), w = Math.round(h * 1.5), left = Math.round(H <= 640 ? W - w - 14 : W / 2 - w / 2), low = 14;
      Object.assign(lensEl.style, { left: `${left}px`, bottom: `${low}px`, width: `${w}px`, height: `${h}px` });
      if (draw) {
        lensCam.aspect = w / h; lensCam.updateProjectionMatrix();
        lensCam.position.copy(bench.group.position).add(spot2.set(1.9, 1.0, 2.9)); lensCam.lookAt(spot2.copy(bench.group.position).add({ x: 1.9, y: 0.65, z: 0 }));
        renderer.setScissorTest(true); renderer.setViewport(left, low, w, h); renderer.setScissor(left, low, w, h);
        renderer.render(scene, lensCam);
        renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
      }
    }

    // Ayna: kül arkada görünsün.
    const mirror = !software && opts.mirror && hold <= 0 && (mode === 'ride' || mode === 'free') && !doll.on && !(cam.orbit > 0.4) && gap < 40;
    if (mirror) {
      if (mirrorTick++ % 6 === 0) {
        mirrorCam.position.set(pos.x, pos.y + 3.4, -pos.s - 1.5);
        mirrorCam.lookAt(pos.x, pos.y + 8.5, -pos.s + 30);
        outer.visible = false; trail.mesh.visible = false;
        world.follow(mirrorCam, outer.position, time);
        const real = cloud.mesh.visible; cloud.update(time, w.s - clamp(gap * 0.75, 6, 55), D.centre(C, w.s), (x, s) => -0.36 * s, near, mirrorCam);
        renderer.setRenderTarget(rt); renderer.render(scene, mirrorCam); renderer.setRenderTarget(null);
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
  // ---- Ortak sonuç görünümü: doğru kurulunca nesne yakından, gerçekten değişirken gösterilir; geçiş ve bitiş ekranında da arkada durur.
  // Yeni seviyeler: tezgâh 'kanit' adımında `opened` ile değişir; gerekirse buraya süre, kamera ve VIEW_TAGS'e etiket eklenir.
  let hold = 0, holdLen = 0, cheerT = 0;
  const HOLD = { kopru: 3.4, liman: 7.2, other: 3.2 }, DOCK_T = 2.2;
  const cheerEl = el('div', 'cheer', '', $('toast').parentElement);
  const lensEl = el('div', 'lens', '', $('toast').parentElement); lensEl.hidden = true; el('span', '', t('ui.lens'), lensEl);
  const lensCam = new THREE.PerspectiveCamera(24, 1.5, 0.1, 400);
  const viewing = () => { const S = K.S; return !!S.built && (hold > 0 || S.screen === 'passed' || S.screen === 'done'); };
  const viewT = () => (hold > 0 ? holdLen - hold : 99);
  /** Değişim ekranda başladı mı (limanda hangi yerlerde: bit maskesi). */
  const viewOpened = () => (R.job(K.S).type === 'uc' ? [0, 1, 2].reduce((m, i) => m | (viewT() > 0.9 + i * DOCK_T ? 1 << i : 0), 0) : viewT() > 0.7);
  const SHUT = new Set(['mandal', 'derz', 'onar', 'mesale', 'tek', 'kanit', 'son']); // yoldaki arızayı kendi sözüyle anlatan işler
  const COOLS = new Set(['kablo', 'levha']); // tanecik resmi "soğuyunca" gösterilen işler
  const viewPhase = () => (hold > 0 ? (R.job(K.S).type === 'uc' ? Math.floor((viewT() - 0.3) / DOCK_T) * 2 + (viewT() > 1.9 + Math.floor((viewT() - 0.3) / DOCK_T) * DOCK_T ? 1 : 0) : viewT() > 2.1 ? 1 : 0) : -9);
  const bench = () => world.group.userData.bench;
  const local = (name, ...args) => () => { const b = bench(); return b ? spot2.copy(b.group.position).add(b.anchors[name](...args)) : null; };
  let menuW = null, shelterW = null, endW = null, stage = null, dragging = false, walk = null, steamTick = 0, frozen = false;
  var compiled = false; // eslint-disable-line no-var

  function loop(now) {
    const raw = now - last; last = now;
    const dt = Math.min(0.05, raw / 1000);
    if (times.length > 1200) times.shift();
    times.push(raw);
    const S = K.S;
    if (hold > 0 && !frozen) { hold -= dt; if (hold <= 0) { cam.snap = true; stage = null; render(); } }
    if (hold <= 0 && (S.screen === 'ride' || S.screen === 'free') && now - driven > 1200) {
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

  /** Balon bacayı kapattıysa sığınaktan sonra yandan kül püskürmez (surus.js ile aynı koşul). */
  const sealed = (w, C) => C.id === 'yan' && w.built && !w.fault && w.s > C.shelter;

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
    goalChip = riding ? el('span', 'chip goal', t(S.screen === 'free' ? 'hud.goal.free' : S.w?.coach ? 'hud.goal.coach' : S.built ? `job.${R.job(S).id}.goal` : 'hud.goal.shelter'), hud) : null;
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
      const C = D.COURSES[w.c], side = sealed(w, C) ? null : D.sideEdge(C, w.s + 30);
      if (w.coach) { if (w.coach.i < 3) { msg = t(`hud.coach${w.coach.i}`); hot = true; } }
      else if (w.inAsh > 0) msg = t('hud.ashIn');
      else if (w.sideT > 0) msg = t(side?.dir < 0 ? 'hud.sideRight' : 'hud.sideLeft');
      else if ((C.low || []).some((at) => at > w.s && at - w.s < 32)) msg = t('hud.duck');
      else if ((C.holes || []).some(([a]) => a > w.s && a - w.s < 26)) { msg = t('hud.hop'); hot = true; }
      else if (w.burn > 1.3) msg = t('hud.burn');
      else if (S.built && R.job(S).inRide && w.s < C.shelter + 30) { msg = t(`job.${R.job(S).id}.${S.built.ok ? 'ridden' : 'ride'}`); hot = true; }
      else if (side && w.s > 20) { msg = t(side.dir < 0 ? 'hud.sideSoonRight' : 'hud.sideSoonLeft'); hot = true; }
      else if (w.heat >= 1 && gap < 30) { msg = t('hud.boostReady'); hot = true; }
    }
    if (hold > 0) msg = '';
    if (msg !== warnText) { warnText = msg; warn.textContent = msg; }
    warn.className = hot ? 'hot' : '';
    warn.style.top = w?.coach && riding ? '136px' : '84px';
  }
  function toast(text, ms = 1200) { const e = $('toast'); e.textContent = text; e.classList.add('show'); toastUntil = performance.now() + ms; }

  // ------------------------------------------------------------------ ekranlar
  const screenEl = $('screen');
  let panelAt = 0, lastAction = null;
  const signature = () => { const S = K.S; return [!!S.w?.coach, S.screen, S.step, S.gap, S.hand, S.place, S.tried, S.asked, S.sample, S.round, S.q, S.fails, S.done[0], S.finished, S.set, S.miss, S.g, viewPhase()].join('|'); };
  function act(id) { SES.unlock(); SES.play('tap'); K.api.step(id); driven = -1e9; }
  function button(parent, id, text, cls) {
    const b = el('button', cls, text, parent); b.type = 'button'; b.dataset.gaAction = id;
    b.addEventListener('click', () => act(id)); return b;
  }
  const idle = (node) => { node.dataset.gaAction = 'bekle'; return node; };

  function changed(was) {
    const S = K.S, from = was?.split('|')[1], to = S.screen;
    if (from !== to) {
      clearHeld();
      if (to === 'menu') { menuW = null; cam.snap = true; prevPose = null; }
      if (to === 'shelter') { shelterW = null; cam.snap = true; }
      if (to === 'passed' || to === 'done') { endW = null; cam.snap = true; SES.play('ok'); }
      // Sığınakta kurulan şey doğruysa: önce nesnede sonucu gör, sonra yola çık.
      // Kanıt anı yalnız sığınaktan yola çıkışta sürer; menüye dönülürse ya da ekran değişirse biter.
      hold = 0;
      if (from === 'shelter' && to === 'ride' && S.built && !FAST) hold = holdLen = S.built.ok ? HOLD[R.job(S).id] || HOLD.other : R.job(S).id === 'liman' ? HOLD.liman : 3.4;
      cheerT = 0; cheerEl.classList.remove('show');
      if (to === 'ride' || to === 'free') {
        cam.snap = true; trail.clear(); dust.clear(); fire.clear(); acc = 0; prevPose = null; swingT = 0; swingCool = 5; landKick = 0; rider.reset();
        intro = S.w && S.w.s < 5 && !FAST && from === 'menu' ? 2.1 : 0;
      }
      if (to === 'crash' || (to === 'freeOver' && S.why)) { panelReady = FAST; panelAt = performance.now() + 1500; SES.play('no'); } else panelReady = true;
    }
    if (to === 'free' && courseId !== 'serbest') cam.snap = true;
    render();
  }

  function steps(parent, at, J) {
    const ul = el('ol', 'steps', null, parent);
    const list = J.observe ? ['ui.step1', 'ui.step2', 'ui.step3', 'ui.step4'] : ['ui.step3', 'ui.step4'];
    const now = J.observe ? at : at - 2;
    list.forEach((key, i) => el('li', i === now ? 'now' : i < now ? 'ok' : '', `${i < now ? '✓' : i + 1} ${t(key)}`, ul));
  }

  // Sahnedeki yazılar ve tutamaçlar: dünya noktasının ekrandaki yerine iliştirilir.
  let pins = [];
  const spot = new THREE.Vector3(), spot2 = new THREE.Vector3();
  function pin(node, at, dx = 0, dy = 0) { screenEl.append(node); pins.push({ node, at, dx, dy }); return node; }
  function onScreen(v) { spot.copy(v).project(camera); return { x: (spot.x * 0.5 + 0.5) * W, y: (0.5 - spot.y * 0.5) * H }; }
  function placePins() {
    // Panelle aynı yükseklikte kalan yazı ve düğmeler panelin soluna itilir; altındakiler serbesttir.
    const panel = screenEl.querySelector('.panel')?.getBoundingClientRect();
    const card = screenEl.querySelector('.center.side')?.getBoundingClientRect();
    // Sonuç yazısının üstüne etiket binmez.
    const under = screenEl.querySelector('.proof')?.getBoundingClientRect().bottom || 0;
    for (const p of pins) {
      const v = p.at(); if (!v) continue;
      const q = onScreen(v), bw = p.node.offsetWidth / 2, bh = p.node.offsetHeight / 2;
      const top = clamp(q.y + p.dy, Math.max(bh + (p.node.classList.contains('rows') && q.x + p.dx > 130 ? 6 : 62), under + bh + 4), H - bh - 8), right = panel && top - bh < panel.bottom + 4 ? panel.left - 4 : W - 8;
      p.node.style.left = `${clamp(q.x + p.dx, bw + (card ? card.right + 6 : 8), right - bw)}px`; p.node.style.top = `${top}px`;
    }
    // Aynı sıradaki iki cevap düğmesi birbirine değmez: arada en az 14 piksel kalır.
    const marks = pins.map((p) => p.node).filter((n) => n.matches('button.mark:not(.round2):not(.zone):not(.tick2)')).map((n) => ({ n, x: parseFloat(n.style.left), y: parseFloat(n.style.top), w: n.offsetWidth, h: n.offsetHeight })).sort((a, b) => a.x - b.x);
    for (let i = 1; i < marks.length; i++) {
      const b = marks[i];
      for (const a of marks.slice(0, i)) if (Math.abs(a.y - b.y) < (a.h + b.h) / 2 + 8 && b.x - a.x < (a.w + b.w) / 2 + 14) b.x = a.x + (a.w + b.w) / 2 + 14;
      b.n.style.left = `${b.x}px`;
    }
  }
  const rigAt = (x, y, z = 0.4) => () => { const rig = world.group.userData.rig; return rig ? spot2.copy(rig.group.position).add({ x: typeof x === 'function' ? x(rig) : x, y, z }) : null; };
  const deckAt = (x, y, s) => () => { const C = D.COURSES.ders, at = typeof s === 'function' ? s() : s; return spot2.set(x, D.deckY(C, Math.min(C.bridge.b, at)) + y, -at); };
  /** Kısa ekran (1280×560): sahne basık kalır, yazı ve düğmeler ayrıca yerleştirilir. */
  const short = () => H <= 640;
  const tag = (text, at, dx, dy, cls = '') => pin(el('span', `tag ${cls}`, text), at, dx, dy);

  const PART = { kopru: 'kati', ray: 'kati', kavanoz: 'kati', halka: 'kati', bidon: 'sivi', balon: 'gaz', kablo: 'kati', levha: 'kati', kiris: 'kati', percin: 'kati', mandal: 'kati', boru: 'kati', termo: 'sivi', derz: 'kati', onar: 'kati', mesale: 'kati', tek: 'kati', kanit: 'kati', son: 'kati' };
  /** Sığınak: panel yalnız işi söyler; cevap nesnenin üstünde verilir. */
  function shelterPanel(S) {
    pins = [];
    const J = R.job(S), k = `job.${J.id}`, c = R.cond(S), exam = J.type === 'uc';
    const p = el('div', 'panel', null, screenEl);
    idle(el('h2', '', t(`${k}.title`), p));
    const at = S.step === 'tahmin' ? 0 : S.step === 'deney' ? 1 : 2;
    if (!exam) steps(p, at, J);
    // Giriş cümlesi işin ilk ekranında durur; yeni sözcükler orada açıklanır.
    if (J.type !== 'uc' && (S.step === 'tahmin' || (!J.predict && S.step !== 'yanlis' && S.step !== 'sor'))) el('p', 'intro', t(`${k}.intro`), p);
    if (S.note === 'tasindi') el('p', 'note', t('ui.carried'), p);
    const observing = !exam && at < 2;
    if (observing && J.id === 'ray') {
      tag(t('ui.fixed'), local('demoFixed'), 0, -10);
      tag(t('ui.freeEnd'), local('demoEnd'), -20, 62, 'hot');
      tag(t('job.ray.gapcm', { n: 2 - S.sample / 10 }), local('demoGap'), 0, -30, 'gap');
      if (S.sample) tag(t('job.ray.grown', { n: S.sample / 10 }), local('name'), 0, -8, 'hot');
      tag(t(`${k}.sample`), local('demoFixed'), 130, -44, 'soft');
    } else if (observing && J.id === 'kopru') {
      // Deneme düzeneği: sol uç mengenede, sağ uç cetvelin üstünde.
      const dir = 1;
      tag(t('ui.fixed'), rigAt(-3.0, 1.0), 0, -22);
      tag(t('ui.freeEnd'), rigAt((r) => r.END + dir * (S.sample / 10) * r.UNIT, 0.55), 0, -26, 'hot');
      for (let i = 0; i <= 2; i++) tag(`${i} cm`, rigAt((r) => r.END + dir * i * r.UNIT, -0.52), 0, 14, 'tick');
      tag(t(`${k}.sample`), rigAt(-0.6, 0.5), 0, -20, 'soft');
    } else if (observing) {
      if (J.id === 'kablo') ['alu', 'bakir', 'celik', 'cam'].forEach((name, i) => tag(t(`mat.${name}`), local('strip', i), 0, 0, 'soft'));
      if (J.id === 'kavanoz' && S.sample) tag(t('ui.magnifier'), local('a'), 330, -56, 'soft');
      if (J.id === 'halka' && S.sample) tag(t('ui.magnifier'), local('ask'), 0, 0, 'soft');
      if (J.id === 'kavanoz') { tag(t('job.kavanoz.metal'), local('a'), 0, -4, 'soft'); tag(t('job.kavanoz.glass'), local('b'), 0, 4, 'soft'); }
      if (J.id === 'halka') { tag(t('job.halka.left'), local('a'), 0, 0, 'soft'); tag(t('job.halka.right'), local('b'), 0, 0, 'soft'); }
      if (J.id === 'bidon') { tag(t('job.bidon.tube'), local('name'), 0, 0, 'soft'); for (let i = 0; i <= 2; i++) tag(`${180 + i * 2} L`, local('mark', 2 + i), 112, 0, 'tick'); }
      if (J.id === 'balon') tag(t('job.balon.sample'), local('name'), 0, 0, 'soft');
      if (J.id === 'levha') { tag(t('ui.fixed'), local('fixed'), 20, -14, 'soft'); tag(t('ui.rock'), local('rock'), 0, -18, 'soft'); tag(t(S.sample ? 'job.ray.gapcm' : 'job.levha.noon', { n: S.sample / 10 }), local('gapMid'), -20, 40, 'gap'); if (S.sample) tag(t('job.levha.cooled', { n: S.sample }), local('name'), 0, 30, 'hot'); }
      if (J.id === 'kiris') [0, 1].forEach((i) => { tag(t(`job.kiris.demo${i}`), local('demoName', i), 0, -14, 'soft'); if (S.sample) tag(t('job.kiris.grown', { n: String((S.sample / 10) * (i + 1) * 0.5).replace('.', ',') }), local('demoEnd', i), 72, 0, 'hot'); });
      if (J.id === 'percin') tag(t(`job.percin.demo${S.sample / 10}`), local('name'), 0, 0, S.sample ? 'hot' : 'soft');
      if (J.id === 'mandal') [0, 1, 2].forEach((i) => { tag(t(`job.mandal.rod${i}`), local('demoName', i), 0, -12, 'soft'); if (S.sample) tag(t('job.mandal.moved', { n: [2, 1, 0][i] * (S.sample / 10) }), local('demoEnd', i), 90, -6, 'hot'); });
      if (J.id === 'boru') [0, 1].forEach((i) => tag(t(`job.boru.demo${i}${S.sample ? 'h' : ''}`), local('demoName', i), 0, -10, S.sample ? 'hot' : 'soft'));
      if (J.id === 'termo') { tag(t(S.sample >= 20 ? 'job.termo.hot' : 'job.termo.ice'), local('cup'), short() ? -230 : -40, 0, 'soft'); for (let n = 0; n <= 16; n += 2) tag(String(n), local('tick', n), 0, 0, 'tick'); if (S.sample) tag(t('job.termo.line', { n: S.sample >= 20 ? 12 : 2 }), local('top'), 0, 0, 'gap'); }
    }
    if (S.step === 'tahmin') {
      el('p', 'q', t(`${k}.predict`), p).dataset.gaGoal = '';
      if (J.id === 'kopru' || J.id === 'ray') el('p', 'term', t('ui.ends'), p);
      // Tahmin nesnenin yanında işaretlenir: ucun, seviyenin ya da kenarın ne olacağı.
      const line = J.id === 'kopru', tall = J.id === 'bidon';
      [['kisalir', -1], ['ayni', 0], ['uzar', 1]].forEach(([id, dx]) => {
        const b = button(screenEl, `tahmin-${id}`, t(`${k}.opt.${id}`), 'mark');
        if (line) pin(b, rigAt((r) => r.END + dx * r.UNIT * 0.5, -0.5), dx * 190, 92);
        else if (J.id === 'ray') pin(b, local('ask'), dx * 190, short() ? 62 : 30);
        else if (tall) pin(b, local('ask'), 0, -dx * 80);
        // Termometrede seçenekler yanda alt alta: yükselir üstte, alçalır altta; kap yazısının üstüne binmez.
        else if (J.id === 'termo') pin(b, local('ask'), 200, -150 - dx * 76);
        else pin(b, local('ask'), dx * 190, 26);
      });
    } else if (S.step === 'deney') {
      el('p', 'q', S.sample ? t(`${k}.obs${S.sample}`) : t(`${k}.test`), p).dataset.gaGoal = '';
      // İlk gözlemde terim tek cümleyle açıklanır ve nesnenin taneciklerine bakılır.
      if (S.sample) { el('p', 'term', t(`${k}.term`), p); particleCanvas(p, PART[J.id], COOLS.has(J.id)); el('p', 'small', t(`part.${PART[J.id]}`), p); }
      if (R.seen(S)) button(p, 'anladim', t('ui.seen'), 'big');
      else button(p, 'isit', t(`${k}.heat`), 'big').addEventListener('click', () => SES.play('heat'));
    } else if (S.step === 'rehber') {
      const x = R.guideCase(S);
      el('p', 'term', t('ui.guide'), p);
      el('p', 'q', t(x.env ? `${k}.guide_${x.env}` : `${k}.guide`, x), p).dataset.gaGoal = '';
      if (S.miss) el('p', 'note', t(`${k}.guideNo`), p);
      const list = el('div', 'choices', null, p);
      for (let i = 0; i < J.guide.n; i++) button(list, `rehber-${i}`, t(`${k}.guide${i}`), '');
      if (x.env) tag(t(`job.balon.env_${x.env}`), local('hole'), 0, -8, 'hot');
      else { tag(t('job.ray.gapcm', { n: x.gap }), local('demoGap'), 0, -30, 'gap'); tag(t('job.ray.will', { n: x.sun }), local('name'), 0, -8, 'hot'); }
    } else if (S.step === 'sor') {
      const form = J.ask.variants ? R.askForm(S) : '';
      el('p', 'q', t(`${k}.ask${form}`, { n: (c.at ?? 0) + 1 }), p).dataset.gaGoal = '';
      const list = el('div', 'choices', null, p);
      for (let i = 0; i < J.ask.n; i++) button(list, `sor-${i}`, t(`${k}.sor${J.ask.keys ? '' : form}${R.askText(S, i)}`), '');
      // Sorunun istediği her sayı ekranda kalır: ek yeri adları, boşluklar ve ısınma.
      if (J.id === 'ray') { facts(c, local); [0, 1, 2].forEach((i) => tag(t('job.ray.joint', { n: i + 1 }), local('joint', i), 0, 58, i === c.at ? 'hot' : 'soft')); }
    } else if (S.step === 'yanlis') {
      el('p', 'q bad', t('ui.askWrong'), p).dataset.gaGoal = '';
      const reason = S.wrongAsk == null ? t(`why.${S.wrong}`, c) : t(`${k}.askWhy${S.wrongAsk}`);
      el('p', '', reason, p);
      // Tanecik resmi gerekçeyle aynı yönü gösterir; sıcaklık değişmediyse resim yoktur.
      if (PART[J.id] && !/^Sıcaklık değiş/.test(reason)) particleCanvas(p, PART[J.id], /^Soğu/.test(reason));
      button(p, 'yeniden', t('why.retryBench'), 'big');
    } else {
      // Yeni işlerin görev cümlesindeki sayılar.
      const own = J.id === 'derz' ? { g: c.g, a: c.len[0], b: c.len[1], t: c.dT } : J.id === 'tek' ? { up: c.up, down: c.down, a: (c.up + c.down) / 10, b: (2 * (c.up + c.down)) / 10 } : J.id === 'mesale' ? { n: c.items[0].need, m: c.items[1].need } : null;
      const values = own || (c.t ? { a: c.t[0], b: c.t[1], c: c.t[2] }
        : J.id === 'percin' ? { a: t(`job.percin.goal_${c.parts[0]}`), b: t(`job.percin.goal_${c.parts[1]}`) }
          : J.id === 'mandal' ? { a: c.need[0], b: c.need[1] }
            : J.id === 'boru' ? { a: c.dT[0], b: c.dT[1] }
              : J.id === 'termo' ? { t: c.T } : { ...c, t: c.dT, m: 80 * (c.kat || 1) });
      if (exam) partList(p, S, J);
      const task = exam ? `${k}.at${S.place}` : J.id === 'halka' ? `${k}.task${c.want.join('')}` : J.id === 'kavanoz' && c.only !== undefined ? `${k}.task${c.only}` : J.id === 'balon' ? `${k}.task_${c.say || c.env}` : J.id === 'kablo' ? `${k}.task_${c.dir}` : J.id === 'kanit' ? `${k}.task_${c.claim}` : `${k}.task`;
      el('p', 'q', t(task, values), p).dataset.gaGoal = '';
      // Kendi denemesinin kaydı; yardım gerekince ipucu onun yerini alır. Sınavda yalnız o yerde yaptığı deneme.
      // 1. tur: deneme kaydı ve ipucu. 2. tur: yalnız hatırlatma. 3. tur: tek başına. Yanlıştan sonra yol gösterilir.
      const help = R.help(S);
      if (exam) { if (help) el('p', 'note', t(`${k}.help`, values), p); else if (S.tried >> S.place & 1) el('p', 'seen', t(`${k}.obs${S.place}`), p); }
      else {
        if (help > 1 && J.observe) el('p', 'seen', t('ui.yourTrial', { x: J.observe.map((n) => t(`${k}.obs${n}`)).join(' · ') }), p);
        else if (help > 1) el('p', 'seen', t(`${k}.facts`, values), p);
        if (help && S.fails) el('p', 'note', t(`${k}.help`, values), p); else if (help) el('p', 'note', t(`${k}.hint`), p);
      }
      controls(S, J, c, p, local);
      if (J.type === 'tek' && J.ready(S.gap) && S.tried !== 3) el('p', 'note', t(`${k}.tryBoth`), p);
      if (R.ready(S)) button(p, 'yola-cik', t(`${k}.go`), 'big');
      else if (J.type === 'uc') {
        // Üçü hazır olmadan limana inilmez; erken dokununca neyin eksik olduğu söylenir.
        button(p, 'eksik', t(`${k}.go`), 'big dim');
        if (S.miss) el('p', 'q bad', t('ui.missing', { list: [0, 1, 2].filter((i) => !(S.set >> i & 1)).map((i) => t(`job.${J.id}.item${i}`)).join(', ') }), p);
      }
    }
  }
  /** Çok işli ekran (ortak): 1/3, 2/3, 3/3; her işin durumu yazılır, sırada olmayana dokunulup gidilir. */
  function partList(parent, S, J) {
    const n = 3, list = el('div', 'parts', null, parent);
    el('p', 'term', t(`job.${J.id}.term`), list);
    for (let i = 0; i < n; i++) {
      const done = S.set >> i & 1, now = S.place === i;
      const text = `${i + 1}/${n} · ${t(`job.${J.id}.item${i}`)}: ${t(done ? 'ui.partDone' : 'ui.partLeft')}${now ? ` · ${t('ui.partHere')}` : ''}`;
      if (now) el('div', `part now${done ? ' ok' : ''}`, text, list);
      else button(list, `git-${i}`, text, `part${done ? ' ok' : ''}`);
    }
  }
  /** Sonuç görünümünde yalnız ekranda görülen değişim yazılır. */
  const VIEW_TAGS = {
    derz: (S, c) => { c.len.forEach((m, i) => tag(t('seen.derz', { m, n: (m / 80) * (c.dT / 10) }), local('rail', i), 0, -18, 'gap')); tag(t('seen.derz_left', { n: c.g - (c.len[0] + c.len[1]) / 80 * (c.dT / 10) }), local('gap'), 0, 0, 'soft'); },
    onar: (S, c) => { c.bad.forEach((i) => tag(t(`seen.onar_${['derz', 'derz', 'tel', 'tel', 'bidon', 'bidon'][i]}`), local('label', i), 0, 0, 'gap')); },
    mesale: (S, c) => { c.items.forEach((x, i) => tag(t(`seen.mesale_${x.kind}`), local('state', i), 0, i * 34, 'gap')); },
    tek: (S, c) => { [0, 1].forEach((i) => tag(t('seen.tek', { n: ((i + 1) * c.up) / 10, m: ((i + 1) * (c.up + c.down)) / 10 }), local('beam', i), 40, -46, 'gap')); },
    kanit: (S, c) => { c.right.forEach((i) => tag(`${t(`job.kanit.card_${c.cards[i]}`)}\n✓ ${t('seen.kanit')}`, local('card', i), 0, 0, 'paper good')); },
    son: (S, c) => { c.parts.forEach((x, i) => tag(t(`seen.son_${x.kind}${x.t > 0 ? 1 : x.t < 0 ? 2 : 3}`), local('label', i), 0, 0, 'gap')); },
    kopru: () => { const C = D.COURSES.ders, B = C.bridge; tag(t('seen.kopru'), deckAt(B.hw + 0.6, 0.8, B.b - 0.6), -40, -40, 'gap'); },
    ray: (S) => { tag(t('seen.ray'), local('joint', S.gap), 0, 90, 'gap'); },
    kavanoz: (S) => { pairTags(S); tag(t('seen.lit'), local('lantern'), 0, -30, 'gap'); },
    halka: (S, c) => { pairTags(S); [0, 1].forEach((i) => tag(t(c.want[i] ? 'seen.passed' : 'seen.stayed'), local('item', i), 0, 20, 'hot')); tag(t('ui.oldSize'), local('ghost', 0), 40, -10, 'soft'); },
    bidon: () => { tag(t('seen.bidon'), local('at', 10), -230, 0, 'gap'); },
    balon: (S, c) => { tag(t(`seen.balon_${c.env}`), local('hole'), 0, 0, 'gap'); },
    kablo: (S, c) => { const d = window.ISLER.digits(S.gap, 4, 3); [0, 1, 2].forEach((i) => tag(`${d.indexOf(i + 1) + 1}. ${t(`mat.${c.set[i]}`)}`, local('wire', i), 0, -16, 'soft')); tag(t('seen.kablo'), local('ask'), 0, -6, 'gap'); },
    levha: (S) => { tag(t('seen.levha', { n: S.gap }), local('gapMid'), 0, -70, 'gap'); },
    kiris: (S, c) => { const J = R.job(S); [0, 1, 2].forEach((i) => tag(t('seen.kiris_fit', { m: J.lengths[i] }), local('bay', window.ISLER.digits(S.gap, 5, 3)[i]), -150, 0, 'gap')); },
    percin: (S, c) => { c.parts.forEach((p, i) => tag(t('seen.percin_ok', { part: t(`job.percin.part_${p}`) }), local('seat', i), 0, 16, 'gap')); },
    mandal: (S, c) => { [0, 1].forEach((i) => tag(t('seen.mandal_ok', { n: c.need[i] }), local('slot', i), 0, -34, 'gap')); },
    boru: (S, c) => { [0, 1].forEach((i) => tag(t('seen.boru_ok', { n: c.dT[i] / 10 }), local('mid', i), 0, i ? 62 : -92, 'gap')); },
    termo: (S) => { tag(t('seen.termo', { n: S.gap }), local('top'), 0, 0, 'gap'); },
    liman: () => { const m = viewOpened(); [0, 1, 2].forEach((i) => { if (hold <= 0 || (m >> i & 1 && viewPhase() === i * 2 + 1)) tag(t(`seen.liman${i}`), local('value', i), 0, -10, 'gap'); }); },
  };
  /** Yanlış kurulan şeyde ne olduğu nesnenin üstünde yazılır. */
  const FAIL_TAGS = {
    derz: (S, c) => { const d = window.ISLER.digits(S.gap, 16, 2).map((x) => x - 4); c.len.forEach((m, i) => { const n = (m / 80) * (c.dT / 10); tag(t(d[i] === n ? 'seen.derz' : d[i] < 0 ? 'fail.derz_ters' : d[i] < n ? 'fail.derz_az' : 'fail.derz_cok', { m, n: d[i] === n ? n : Math.abs(d[i]), k: n }), local('rail', i), 0, -18, d[i] === n ? 'soft' : 'hot'); }); },
    onar: (S, c) => { const d = window.ISLER.digits(S.gap, 2, 6); d.forEach((x, i) => { const kind = ['derz', 'derz', 'tel', 'tel', 'bidon', 'bidon'][i], bad = c.bad.includes(i); if (bad || x) tag(t(bad && x ? `seen.onar_${kind}` : bad ? `fail.onar_${kind}` : 'fail.onar_saglam'), local('label', i), 0, 0, bad && x ? 'soft' : 'hot'); }); },
    mesale: (S, c) => { const d = window.ISLER.digits(S.gap, 13, 2), J = R.job(S); c.items.forEach((x, i) => { const o = d[i] - 1, target = Math.floor(o / 6), tool = Math.floor(o / 3) % 2, secs = (o % 3) + 1, ok = J.good(x, d[i]); tag(t(ok ? `seen.mesale_${x.kind}` : target !== tool ? `fail.mesale_${tool ? 'outer_cold' : 'inner_hot'}` : secs < x.need ? 'fail.mesale_az' : 'fail.mesale_cok', { n: secs, m: x.need }), local('state', i), 0, 0, ok ? 'soft' : 'hot'); }); },
    tek: (S, c) => { const d = window.ISLER.digits(S.gap, 12, 2); d.forEach((x, i) => { const n = ((i + 1) * c.up) / 10; tag(t(x === n ? 'fail.tek_ok' : x < n ? 'fail.tek_dar' : 'fail.tek_genis', { n: x, m: n, l: ((i + 1) * (c.up + c.down)) / 10, g: x + ((i + 1) * c.down) / 10 }), local('beam', i), 40, -46, x === n ? 'soft' : 'hot'); }); },
    kanit: (S, c) => { const d = window.ISLER.digits(S.gap, 2, 6); d.forEach((x, i) => { if (!x) return; const ok = c.right.includes(i); tag(`${t(`job.kanit.card_${c.cards[i]}`)}\n${ok ? '✓' : '✗'} ${t(ok ? 'seen.kanit' : 'fail.kanit')}`, local('card', i), 0, 0, `paper ${ok ? 'good' : 'bad'}`); }); },
    son: (S, c) => { const d = window.ISLER.digits(S.gap, 4, 4); c.parts.forEach((x, i) => { const want = x.t > 0 ? 1 : x.t < 0 ? 2 : 3; tag(t(d[i] === want ? `seen.son_${x.kind}${want}` : `fail.son_${x.kind}${want}`), local('label', i), 0, 0, d[i] === want ? 'soft' : 'hot'); }); },
    kopru: (S, c) => { tag(t(S.gap < c.dT / 10 ? 'fail.kopru_dar' : 'fail.kopru_genis'), deckAt(D.COURSES.ders.bridge.hw + 0.6, 1.1, D.COURSES.ders.bridge.b - 1.6), -40, -50, 'hot'); },
    ray: (S, c) => { const i = window.ISLER.JOBS[1].right(c); tag(t('fail.ray'), local('joint', i), 0, 70, 'hot'); tag(t('fail.rayPick'), local('joint', S.gap), 0, 70, 'soft'); },
    kablo: (S, c) => { const d = window.ISLER.digits(S.gap, 4, 3), want = window.ISLER.digits(R.job(S).right(c), 4, 3); [0, 1, 2].forEach((i) => { const mine = d.indexOf(i + 1), real = want.indexOf(i + 1); tag(t(mine === real ? 'fail.wireOk' : 'fail.wireBad', { mat: t(`mat.${c.set[i]}`), n: mine + 1, m: real + 1 }), local('wire', i), 0, -18, mine === real ? 'soft' : 'hot'); }); },
    levha: (S, c) => { tag(t(S.gap < c.dT / 10 ? 'fail.levha_kisa' : 'fail.levha_uzun'), local('gapMid'), 0, -70, 'hot'); },
    kiris: (S, c) => { const J = R.job(S); [0, 1, 2].forEach((i) => { const k = window.ISLER.digits(S.gap, 5, 3)[i], want = J.grows(c.dT, i); tag(t(c.gaps[k] === want ? 'seen.kiris_fit' : c.gaps[k] < want ? 'fail.kiris_dar' : 'fail.kiris_genis', { m: J.lengths[i] }), local('bay', k), -150, 0, c.gaps[k] === want ? 'soft' : 'hot'); }); },
    percin: (S, c) => { const d = window.ISLER.digits(S.gap, 4, 2), want = window.ISLER.digits(R.job(S).right(c), 4, 2); c.parts.forEach((p, i) => tag(t(d[i] === want[i] ? 'seen.percin_ok' : `fail.percin_${p}`, { part: t(`job.percin.part_${p}`) }), local('seat', i), 0, 16, d[i] === want[i] ? 'soft' : 'hot')); },
    mandal: (S, c) => { const d = window.ISLER.digits(S.gap, 4, 3), push = R.job(S).push; [0, 1].forEach((i) => { const mm = push[d[i]] * d[2]; tag(t(mm === c.need[i] ? 'seen.mandal_ok' : mm < c.need[i] ? 'fail.mandal_az' : 'fail.mandal_cok', { n: mm, m: c.need[i] }), local('slot', i), 0, -34, mm === c.need[i] ? 'soft' : 'hot'); }); },
    boru: (S, c) => { const room = R.job(S).room(S.gap); [0, 1].forEach((i) => { const need = c.dT[i] / 10; tag(t(room[i] === need ? 'seen.boru_ok' : room[i] < need ? 'fail.boru_az' : 'fail.boru_cok', { n: room[i], m: need }), local('mid', i), 0, i ? 62 : -92, room[i] === need ? 'soft' : 'hot'); }); },
    termo: (S, c) => { tag(t('fail.termo', { n: 2 + c.T / 5, m: S.gap }), local('top'), 0, 0, 'hot'); },
  };
  function pairTags(S) {
    const J = R.job(S), d = window.ISLER.digits(S.gap, 5, 2);
    d.forEach((o, i) => { if (o < 4) tag(t(o < 2 ? 'seen.grew' : 'seen.shrank', { x: t(`job.${J.id}.part${i}${o % 2}`) }), local('part', i, o % 2), 0, 0, 'gap'); });
  }
  function viewTags() {
    const S = K.S, J = R.job(S);
    if (!viewing()) return;
    if (!S.built.ok) { if (hold > 0 && viewPhase() > 0) FAIL_TAGS[J.id]?.(S, R.cond(S)); return; }
    if (J.id === 'liman' || hold <= 0 || viewPhase() > 0) VIEW_TAGS[J.id]?.(S, R.cond(S));
    // Köprüde değişimden önce boşluk adıyla gösterilir.
    else if (J.id === 'kopru') tag(t('job.ray.gapcm', { n: S.gap }), deckAt(D.COURSES.ders.bridge.hw + 0.6, 0.8, D.COURSES.ders.bridge.b - 0.4), -40, -40, 'gap');
  }
  function stepper(parent, minus, plus, text, lo, hi) {
    const st = el('div', 'stepper', null, parent);
    const a = button(st, minus, '−', ''); a.setAttribute('aria-label', t('ui.less')); a.disabled = lo;
    el('output', '', text, st);
    const b = button(st, plus, '+', ''); b.setAttribute('aria-label', t('ui.more')); b.disabled = hi;
  }
  /** Cevap nesnenin üstünde verilir: tutup çekilen uç, dokunulan ek yeri, parçaya bırakılan ibrik ya da buz. */
  function controls(S, J, c, p, local) {
    const k = `job.${J.id}`, digits = window.ISLER.digits;
    // Nesnenin yanındaki küçük − + : parmakla çekmenin yanında bir birimlik ince ayar.
    const nudge = (minus, plus, at, dx, dy, gap, lo, hi) => [[minus, '−', -1, lo], [plus, '+', 1, hi]].forEach(([id, mark, side, off]) => {
      const b = button(screenEl, id, mark, 'mark round2'); b.setAttribute('aria-label', t(side < 0 ? 'ui.less' : 'ui.more')); b.disabled = off;
      pin(b, at, dx + (gap.x || 0) * side, dy + (gap.y || 0) * side);
    });
    if (J.type === 'pick') {
      const ray = J.id === 'ray';
      for (let i = 0; i < 3; i++) {
        const b = button(screenEl, `pick-${i}`, ray ? t('job.ray.joint', { n: i + 1 }) : t(`job.balon.b${i}`), `mark${S.gap === i ? ' on' : ''}`);
        b.setAttribute('aria-pressed', String(S.gap === i));
        pin(b, local(ray ? 'joint' : 'item', i), 0, ray ? 72 : 34);
      }
      if (ray) facts(c, local);
      else tag(t(`job.balon.env_${c.say || c.env}`), local('hole'), 0, -8, 'hot');
      return;
    }
    if (J.type === 'order') {
      const d = digits(S.gap, 4, 3);
      for (let i = 0; i < 3; i++) {
        const at = d.indexOf(i + 1), name = t(`mat.${c.set[i]}`);
        const b = button(screenEl, `sira-${i}`, at < 0 ? name : `${at + 1}. ${name}`, `mark${at < 0 ? '' : ' on'}`);
        b.disabled = at >= 0;
        pin(b, local('rod', i), 0, 26);
      }
      if (S.gap) button(p, 'sil', t('ui.clear'), 'ghost');
      return;
    }
    if (J.type === 'sec') {
      const d = digits(S.gap, 5, 2), mark = ['♨', '❄'];
      R.tools(S).forEach((n) => {
        const b = el('button', `mark tool ${n ? 'cold' : 'hot'}${S.hand === n ? ' on' : ''}`, `${mark[n]} ${t(`ui.tool${n}`)}`, screenEl);
        b.type = 'button'; b.dataset.gaAction = `al-${n}`; b.setAttribute('aria-pressed', String(S.hand === n));
        b.addEventListener('click', (e) => { if (!e.detail) act(`al-${n}`); });
        b.addEventListener('pointerdown', (e) => dragTool(e, n));
        pin(b, local('tool', n), n ? 62 : -62, 44);
      });
      if (J.id === 'kavanoz') tag(t('job.kavanoz.lantern'), local('lantern'), 0, -18, 'soft');
      [0, 1].forEach((i) => {
        tag(t(`${k}.item${i}`), local('top', i), 0, -8, 'soft');
        [0, 1].forEach((part) => {
          const done = d[i] < 4 && d[i] % 2 === part, label = `${done ? `${mark[d[i] >> 1]} ` : ''}${t(`${k}.part${i}${part}`)}`;
          if (S.hand < 0) { pin(el('span', `tag zone${done ? ' on' : ''}`, label), local('part', i, part), 0, 0); return; }
          const b = button(screenEl, `sec-${i}-${part + 2 * S.hand}`, label, `mark zone${done ? ' on' : ''}`);
          b.dataset.zone = '1'; pin(b, local('part', i, part), 0, 0);
        });
      });
      return;
    }
    if (J.type === 'uc') return harbourControls(S, J, c, local, nudge);
    if (J.type === 'nokta') return spotControls(S, J, c, p, local);
    if (J.type === 'esle') {
      const where = digits(S.gap, 5, 3);
      for (let i = 0; i < 3; i++) {
        const b = button(screenEl, `al-${i}`, t('job.kiris.beam', { m: J.lengths[i] }), `mark small${S.hand === i ? ' on' : ''}`);
        b.setAttribute('aria-pressed', String(S.hand === i)); pin(b, local('beam', i), where[i] < 4 ? -60 : 0, 0);
      }
      for (let k = 0; k < 4; k++) {
        const label = t('job.ray.gapcm', { n: c.gaps[k] });
        if (S.hand < 0) tag(label, local('gap', k), 20, 0, 'gap'); else pin(button(screenEl, `koy-${k}`, label, 'mark zone'), local('gap', k), -10, 0);
      }
      return;
    }
    if (J.type === 'istasyon') {
      const where = digits(S.gap, 4, 2);
      c.parts.forEach((name, i) => {
        const b = button(screenEl, `al-${i}`, t(`job.percin.part_${name}`), `mark small${S.hand === i ? ' on' : ''}`);
        b.setAttribute('aria-pressed', String(S.hand === i)); pin(b, local('item', i), 0, -70);
        tag(t(`job.percin.goal_${name}`), local(short() ? 'seat' : 'home', i), 0, short() ? 34 : 0, 'soft');
      });
      for (let k = 0; k < 3; k++) {
        const label = t(`job.percin.station${k}`);
        if (S.hand < 0) tag(label, local('station', k), 0, 0, 'hot'); else pin(button(screenEl, `koy-${k}`, label, 'mark zone'), local('station', k), 0, 0);
      }
      if (J.ready(S.gap) && S.set < J.hits) pin(button(screenEl, 'cak', t('job.percin.hit', { n: S.set, m: J.hits }), 'mark on'), local('hammer'), 0, 0);
      else if (where.some((x) => x < 3)) tag(t('job.percin.hit', { n: S.set, m: J.hits }), local('hammer'), 0, 0, 'soft');
      return;
    }
    if (J.type === 'ocak') {
      const d = digits(S.gap, 4, 3);
      for (let r = 0; r < 3; r++) { const b = button(screenEl, `al-${r}`, t(`job.mandal.rod${r}`), `mark small${S.hand === r ? ' on' : ''}`); b.setAttribute('aria-pressed', String(S.hand === r)); pin(b, local('rack', r), 0, 46); }
      [0, 1].forEach((k) => {
        const label = t(d[k] < 3 ? `job.mandal.rod${d[k]}` : `job.mandal.empty${k}`);
        if (S.hand < 0) tag(label, local('slot', k), -40, 0, 'soft'); else pin(button(screenEl, `koy-${k}`, t(`job.mandal.put${k}`), 'mark zone'), local('slot', k), -40, 0);
        tag(t('job.mandal.need', { n: c.need[k] }), local('notch', k), 0, -14, 'gap');
      });
      for (let n = 1; n <= 3; n++) { const b = button(screenEl, `ocak-${n}`, t('job.mandal.fire', { n }), `mark small${d[2] === n ? ' on' : ''}`); b.setAttribute('aria-pressed', String(d[2] === n)); pin(b, local('burner', n), 0, 0); }
      return;
    }
    if (J.type === 'boru') {
      const d = digits(S.gap, 3, 8);
      d.forEach((piece, i) => { const b = button(screenEl, `parca-${i}`, t(`job.boru.piece${piece}`), `mark zone small${piece ? ' on' : ''}`); pin(b, local('slot', i), 0, 40); });
      [0, 1].forEach((r) => tag(t(`job.boru.pipe${r}`, { n: c.dT[r] }), local(r && short() ? 'mid' : 'name', r), r && short() ? 0 : 120, r && short() ? 92 : 0, r ? 'soft' : 'hot'));
      return;
    }
    if (J.type === 'ciz') {
      const d = digits(S.gap, 16, 2).map((x) => x - 4);
      [0, 1].forEach((i) => {
        tag(t(`${k}.rail${i}`, { m: c.len[i] }), local('rail', i), 0, -18, 'soft');
        tag(d[i] ? t(d[i] > 0 ? `${k}.val` : `${k}.inward`, { n: Math.abs(d[i]) }) : t(`${k}.drag`), local('handle', i), i ? 70 : -70, 66, 'gap').setAttribute('role', 'status');
        nudge(`uz-${i}-eksi`, `uz-${i}-arti`, local('handle', i), i ? 70 : -70, 16, { x: 38 }, d[i] <= J.lo, d[i] >= J.hi);
        const g = el('div', 'grip', '⇆'); g.setAttribute('role', 'slider'); g.setAttribute('aria-label', t(`${k}.grip${i}`)); g.setAttribute('aria-valuenow', String(d[i]));
        g.addEventListener('pointerdown', (e) => {
          e.preventDefault(); SES.unlock();
          // Parmağın yatay yolu, rayın ekrandaki santimetresine çevrilir; içeri doğru çekiş ucu uzatır.
          const unit = Math.abs(onScreen(local('x', i, 1)()).x - onScreen(local('x', i, 0)()).x) || 40, from = d[i];
          follow(e, (ev) => { const want = clamp(from + Math.round(((ev.clientX - e.clientX) * (i ? -1 : 1)) / unit), J.lo, J.hi); for (let n = 0; n < 12; n++) { const now = digits(K.S.gap, 16, 2)[i] - 4; if (now === want) break; act(`uz-${i}-${now < want ? 'arti' : 'eksi'}`); } });
        });
        pin(g, local('end', i), i ? 30 : -30, 0);
      });
      tag(t(`${k}.winter`, { n: c.g }), local('name'), 0, -6, 'hot');
      return;
    }
    if (J.type === 'onar') {
      const d = digits(S.gap, 2, 6);
      for (let i = 0; i < 6; i++) {
        const kind = ['derz', 'derz', 'tel', 'tel', 'bidon', 'bidon'][i];
        const b = button(screenEl, `onar-${i}`, t(`${k}.${d[i] ? 'done' : 'do'}_${kind}`), `mark small${d[i] ? ' on' : ''}`);
        b.setAttribute('aria-pressed', String(!!d[i])); pin(b, local('label', i), 0, 0);
      }
      return;
    }
    if (J.type === 'mesale') {
      const d = digits(S.gap, 13, 2), icon = ['🔥', '❄'];
      [0, 1].filter((n) => c.items.some((x) => x.only === undefined || x.only === n)).forEach((n) => {
        const b = button(screenEl, `al-${n}`, `${icon[n]} ${t(`${k}.tool${n}`)}`, `mark tool ${n ? 'cold' : 'hot'}${S.hand === n ? ' on' : ''}`);
        b.setAttribute('aria-pressed', String(S.hand === n)); pin(b, local('tool', n), 0, 0);
      });
      c.items.forEach((item, i) => {
        tag(t(`${k}.${item.kind}${item.only === undefined ? '' : item.only}`, { n: item.need }), local('name', i), 0, 0, 'hot');
        const o = d[i] ? d[i] - 1 : -1;
        tag(o < 0 ? t(`${k}.untouched`) : t(`${k}.held${Math.floor(o / 3) % 2}`, { n: (o % 3) + 1, x: t(`${k}.${item.kind}_part${Math.floor(o / 6)}`) }), local('state', i), 0, 0, 'gap').setAttribute('role', 'status');
        if (S.hand < 0 || (item.only !== undefined && item.only !== S.hand)) return;
        [0, 1].forEach((part) => {
          const id = `isla-${i}-${part}`, b = el('button', 'mark zone small', t(`${k}.${item.kind}_part${part}`)); b.type = 'button'; b.dataset.gaAction = id;
          b.addEventListener('click', (e) => { if (!e.detail) act(id); });
          b.addEventListener('pointerdown', (e) => {
            e.preventDefault(); SES.unlock(); b.classList.add('on'); act(id);
            // Basılı kaldıkça saniye sayılır; üçte durur (parmak kalkmadan başa dönmez).
            const timer = setInterval(() => { const now = digits(K.S.gap, 13, 2)[i] - 1; if (now >= 0 && now % 3 < 2) act(id); }, 900);
            follow(e, () => {}, () => { clearInterval(timer); b.classList.remove('on'); });
          });
          pin(b, local(part ? 'inner' : 'outer', i), 0, 0);
        });
      });
      return;
    }
    if (J.type === 'tek') {
      const d = digits(S.gap, 12, 2);
      [0, 1].forEach((i) => {
        tag(t(`${k}.beam${i}`), local('beam', i), 0, 0, 'soft');
        tag(t('job.ray.gapcm', { n: d[i] }), local('gap', i), -110, 8, 'gap').setAttribute('role', 'status');
        nudge(`ara-${i}-eksi`, `ara-${i}-arti`, local('step', i), 0, 0, { x: 36 }, d[i] <= 0, d[i] >= J.hi);
        const g = el('div', 'grip', '⇆'); g.setAttribute('role', 'slider'); g.setAttribute('aria-label', t(`${k}.grip${i}`)); g.setAttribute('aria-valuenow', String(d[i]));
        g.addEventListener('pointerdown', (e) => {
          e.preventDefault(); SES.unlock();
          const unit = Math.abs(onScreen(local('x', i, 1)()).x - onScreen(local('x', i, 0)()).x) || 40, from = d[i];
          follow(e, (ev) => { const want = clamp(from + Math.round((ev.clientX - e.clientX) / unit), 0, J.hi); for (let n = 0; n < 14; n++) { const now = digits(K.S.gap, 12, 2)[i]; if (now === want) break; act(`ara-${i}-${now < want ? 'arti' : 'eksi'}`); } });
        });
        pin(g, local('rock', i), 0, 0);
      });
      tag(t(`${k}.plate`), local('plate', 0), 20, -6, 'soft');
      [0, 1].forEach((n) => { const b = button(screenEl, `bak-${n}`, `${n ? '🌙' : '☀'} ${t(`${k}.look${n}`)}`, `mark tool ${n ? 'cold' : 'hot'}${S.look === n + 1 ? ' on' : ''}`); b.setAttribute('aria-pressed', String(S.look === n + 1)); pin(b, local('name'), n ? 190 : -30, 0); });
      return;
    }
    if (J.type === 'kanit') {
      const d = digits(S.gap, 2, 6);
      c.cards.forEach((card, i) => {
        const b = button(screenEl, `kart-${i}`, t(`${k}.card_${card}`), `mark card${d[i] ? ' on' : ''}`);
        b.setAttribute('aria-pressed', String(!!d[i])); b.disabled = !d[i] && d.reduce((a, x) => a + x, 0) >= 2; pin(b, local('card', i), 0, 0);
      });
      tag(t(`${k}.count`, { n: d.reduce((a, x) => a + x, 0) }), local('name'), 0, 0, 'gap').setAttribute('role', 'status');
      return;
    }
    if (J.type === 'son') {
      const d = digits(S.gap, 4, 4);
      c.parts.forEach((part, i) => {
        tag(t(`${k}.part_${part.kind}${part.t > 0 ? 'h' : part.t < 0 ? 'c' : 's'}`), local('label', i), 0, short() && i > 1 ? 12 : 0, part.t > 0 ? 'hot' : 'soft');
        [1, 2, 3].forEach((n) => {
          const b = button(screenEl, `yon-${i}-${n}`, t(`${k}.dir_${part.kind}${n}`), `mark zone small${d[i] === n ? ' on' : ''}`);
          b.setAttribute('aria-pressed', String(d[i] === n)); pin(b, local('pick', i, n), 0, short() && i < 2 ? -10 : 0);
        });
      });
      return;
    }
    const v = S.gap, shown = J.shown ? J.shown(v) : v, off = [v <= J.min, v >= J.max];
    const value = (text, at, dx, dy) => tag(text, at, dx, dy, 'gap').setAttribute('role', 'status');
    if (J.id === 'kopru') {
      const C = D.COURSES.ders, B = C.bridge, end = () => B.b - K.S.gap * 0.3;
      tag(`◀ ${t('ui.fixedFar')}`, deckAt(0, 0.6, B.b - 9), 0, -48, 'soft');
      tag(t('ui.freeEnd'), deckAt(B.hw + 0.4, 0.45, end), -66, -30, 'hot');
      tag(t('ui.rock'), deckAt(B.hw + 0.9, 1.15, B.b + 0.5), -6, -30);
      for (let i = 0; i <= 12; i += 2) tag(String(i), deckAt(B.hw + 0.45, -0.9, B.b - i * 0.3), 0, 16, 'tick');
      const at = deckAt(B.hw + 0.45, -0.9, () => B.b - K.S.gap * 0.15);
      value(t('ui.gapNow', { cm: v }), at, 0, 70);
      nudge('aralik-eksi', 'aralik-arti', at, 0, 70, { x: 132 }, ...off);
      grip(J, deckAt(B.hw + 0.3, 0.05, end), (x) => deckAt(B.hw + 0.3, 0.05, B.b - x * 0.3)(), -40);
    } else if (J.id === 'bidon') {
      for (const i of [0, 3, 6, 12]) tag(`${176 + 2 * i} L`, local('at', i), 112, 0, 'tick');
      tag(t('ui.safeLine'), local('at', 10), 130, 0, 'soft');
      tag(t('job.bidon.lid'), local('top'), 0, -6, 'soft');
      value(t('job.bidon.val', { n: shown }), local('at', v), -200, 0);
      nudge('aralik-eksi', 'aralik-arti', local('at', v), -200, 0, { y: -70 }, ...off);
      grip(J, local('at', v), (x) => local('at', x)(), -52, '⇅');
    }
  }
  /** Testere ya da bayrak: çizgiye dokunulur ya da parmak sürüklenir. */
  function spotControls(S, J, c, p, local) {
    const k = `job.${J.id}`, first = 1;
    const nearest = (ev) => { let best = null, d = 1e9; for (const b of screenEl.querySelectorAll('[data-tick]')) { const r = b.getBoundingClientRect(), q = J.id === 'termo' ? Math.hypot(ev.clientX - (r.x + r.width / 2), ev.clientY - (r.y + r.height / 2)) : Math.abs(ev.clientX - (r.x + r.width / 2)); if (q < d) { d = q; best = Number(b.dataset.tick); } } return best; };
    for (let n = first; n <= J.max; n++) {
      const b = button(screenEl, `yer-${n}`, String(n), `mark tick2${J.id === 'termo' ? ' rows' : ''}${S.gap === n ? ' on' : ''}`);
      b.dataset.tick = n; b.setAttribute('aria-label', t(`${k}.tick`, { n }));
      b.addEventListener('pointerdown', (e) => follow(e, (ev) => { const m = nearest(ev); if (m && m !== K.S.gap && m !== n) act(`yer-${m}`); }));
      pin(b, local(J.id === 'levha' ? 'ruler' : 'tick', n), 0, J.id === 'levha' && short() ? (n % 2 ? -30 : 30) : 0);
    }
    tag(S.gap ? t(`${k}.val`, { n: S.gap }) : t(`${k}.drag`), local(J.id === 'levha' ? 'stock' : 'name'), 0, J.id === 'levha' && short() ? -46 : 0, 'gap').setAttribute('role', 'status');
    if (J.id === 'levha') { tag(t('ui.fixed'), local('fixed'), 20, -14, 'soft'); tag(t('job.levha.zone'), local('zone'), -30, -14, 'soft'); }
    else { tag(t('job.termo.mark0'), local('zero'), 0, 0, 'soft'); tag(t('job.termo.mark50'), local('fifty'), 0, 0, 'soft'); if (S.gap > 0) tag(t('job.termo.flag'), local('flag'), 0, 0, 'hot'); }
  }
  /** Ray işinin sayıları: her parçanın ısınması ve yanındaki boşluk. */
  function facts(c, local) {
    for (let i = 0; i < 3; i++) { tag(t(`job.ray.sun${c.sun[i]}`), local('piece', i), 0, -14, 'hot'); tag(t('job.ray.gapcm', { n: c.gap[i] }), local('gapMid', i), 0, -22, 'gap'); }
  }
  /** Gece limanı: yanında durulan nesne ayarlanır ve denenir; öbür yerlerin tabelasına dokununca oraya gidilir. */
  function harbourControls(S, J, c, local, nudge) {
    const i = S.place, v = window.ISLER.digits(S.gap, 32, 3)[i], [lo, hi] = J.limits[i];
    const shown = i === 0 ? v : i === 1 ? 176 + 2 * v : 70 + v;
    if (i === 0) {
      for (const n of [0, 4, 8, 12]) tag(`${n} cm`, local('ruler', n), 0, 16, 'tick');
      tag(t('job.liman.gapZone'), local('gapZone'), 60, -6, 'soft');
      tag(t('job.liman.plate'), v ? local('plateEnd', v) : local('spare'), v ? -70 : 0, v ? -34 : short() ? 26 : -8, 'hot');
    }
    if (i === 1) tag(t('ui.nightLine'), local('line'), 120, 0, 'soft');
    if (i === 2) tag(t('ui.ring'), local('ring'), 0, -12, 'soft');
    tag(t(`job.liman.val${i}`, { n: shown }), local('value', i), 0, -10, 'gap').setAttribute('role', 'status');
    nudge(`uc-${i}-eksi`, `uc-${i}-arti`, local('value', i), 0, -10, { x: 128 }, v <= lo, v >= hi);
    if (!(S.tried >> i & 1)) pin(button(screenEl, 'dene', t(`job.liman.try${i}`), 'mark'), local('dene', i), 0, 0);
    const set = (x) => { for (let n = 0; n < 40; n++) { const now = window.ISLER.digits(K.S.gap, 32, 3)[i]; if (now === x) break; act(`uc-${i}-${now < x ? 'arti' : 'eksi'}`); } };
    const name = i === 0 ? 'plateEnd' : i === 1 ? 'at' : 'edge';
    const g = el('div', 'grip', i === 1 ? '⇅' : '⇆'); g.setAttribute('role', 'slider'); g.setAttribute('aria-label', t(`job.liman.item${i}`));
    g.setAttribute('aria-valuemin', String(lo)); g.setAttribute('aria-valuemax', String(hi)); g.setAttribute('aria-valuenow', String(v));
    g.addEventListener('pointerdown', (e) => {
      e.preventDefault(); SES.unlock();
      const a = onScreen(local(name, lo)()), b = onScreen(local(name, hi)());
      const ux = (b.x - a.x) / (hi - lo), uy = (b.y - a.y) / (hi - lo), len = ux * ux + uy * uy || 1;
      follow(e, (ev) => set(clamp(Math.round(v + ((ev.clientX - e.clientX) * ux + (ev.clientY - e.clientY) * uy) / len), lo, hi)));
    });
    pin(g, local(name, v), i === 1 ? -58 : 0, i === 0 ? 62 : 0);
  }
  /** Parmak kalkana kadar izle (ekran yeniden kurulsa da). */
  function follow(e, move, end) {
    const id = e.pointerId;
    const onMove = (ev) => { if (ev.pointerId === id && K.S.screen === 'shelter') move(ev); };
    const onUp = (ev) => {
      if (ev.pointerId !== id) return;
      removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
      end?.(ev); setTimeout(() => { dragging = false; }, 0);
    };
    dragging = true;
    addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  }
  /** İbriği ya da buzu parçaya taşı: araç parmağın altında gider, bırakılan yere en yakın parçaya uygulanır. */
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
  function dragTool(e, n) {
    e.preventDefault(); SES.unlock(); act(`al-${n}`);
    const zoneAt = (ev) => {
      let best = null, d = 90;
      for (const z of screenEl.querySelectorAll('[data-zone]')) { const r = z.getBoundingClientRect(), q = Math.hypot(ev.clientX - (r.x + r.width / 2), ev.clientY - (r.y + r.height / 2)); if (q < d) { d = q; best = z; } }
      return best;
    };
    follow(e, (ev) => {
      const b = world.group.userData.bench; if (!b?.hold) return;
      ray.setFromCamera({ x: (ev.clientX / W) * 2 - 1, y: 1 - (ev.clientY / H) * 2 }, camera);
      plane.constant = -(b.group.position.z + 0.8);
      if (ray.ray.intersectPlane(plane, hit)) b.hold(n ? 'cold' : 'hot', hit.sub(b.group.position));
      const near = zoneAt(ev);
      for (const z of screenEl.querySelectorAll('[data-zone]')) z.classList.toggle('aim', z === near);
    }, (ev) => {
      world.group.userData.bench?.hold?.(null);
      const z = zoneAt(ev); if (z) act(z.dataset.gaAction);
    });
  }
  function grip(J, at, where, dx, mark = '⇆') {
    const g = el('div', 'grip', mark); g.setAttribute('role', 'slider'); g.setAttribute('aria-label', t(`job.${J.id}.drag`));
    g.setAttribute('aria-valuemin', String(J.min)); g.setAttribute('aria-valuemax', String(J.max)); g.setAttribute('aria-valuenow', String(K.S.gap));
    g.addEventListener('pointerdown', (e) => dragValue(e, J, where));
    pin(g, at, dx, 0);
  }
  /** Ucu parmakla çek: parmağın izi, nesnedeki iki değerin ekrandaki yönüne düşürülür. */
  function dragValue(e, J, where) {
    e.preventDefault(); SES.unlock();
    const a = onScreen(where(J.min)), b = onScreen(where(J.max));
    const ux = (b.x - a.x) / (J.max - J.min), uy = (b.y - a.y) / (J.max - J.min), len = ux * ux + uy * uy || 1;
    const id = e.pointerId, x0 = e.clientX, y0 = e.clientY, v0 = K.S.gap;
    const move = (ev) => {
      if (ev.pointerId !== id || K.S.screen !== 'shelter') return;
      const want = clamp(Math.round(v0 + ((ev.clientX - x0) * ux + (ev.clientY - y0) * uy) / len), J.min, J.max);
      if (want === K.S.gap) return;
      for (let i = 0; i < 30 && K.S.gap !== want; i++) act(K.S.gap < want ? 'aralik-arti' : 'aralik-eksi');
      // Sürükleme sürerken ekran yeniden kurulmaz (parmağın altındaki öğe kaybolmasın); yalnız yazılar yenilenir.
      for (const n of screenEl.querySelectorAll('.tag.gap')) n.textContent = J.id === 'kopru' ? t('ui.gapNow', { cm: K.S.gap }) : t(`job.${J.id}.val`, { n: J.shown ? J.shown(K.S.gap) : K.S.gap });
      for (const n of screenEl.querySelectorAll('.grip')) n.setAttribute('aria-valuenow', String(K.S.gap));
    };
    dragging = true;
    const up = (ev) => { if (ev.pointerId !== id) return; removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); setTimeout(() => { dragging = false; }, 0); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  /** Tanecik resmi: solda önceki durum, sağda ısınmış (ya da soğumuş) durum. Tanecik sayısı ve boyu aynı kalır. */
  function particleCanvas(parent, state = 'kati', cooling = false) {
    const c = el('canvas', 'particles', null, parent); c.width = 640; c.height = 190; c.setAttribute('role', 'img'); c.setAttribute('aria-label', t(`part.${state}`));
    const g = c.getContext('2d');
    const draw = (now) => {
      if (!c.isConnected) return;
      const time = now / 1000;
      g.clearRect(0, 0, 640, 190);
      // Katı: düzenli dizili; sıvı: yakın ama dağınık; gaz: seyrek ve hızlı.
      const S0 = state === 'gaz' ? [44, 5, 6, 3, 3] : state === 'sivi' ? [26, 3, 9, 4, 8] : [27, 1.3, 7, 4, 8];
      const near = [t('why.p.before'), '#d8c8ff', S0[0], S0[1], S0[2]], cold = [t('why.p.cold'), '#8fc4ff', S0[0] * 0.86, S0[1] * 0.45, S0[2] * 0.6], hot = [t('why.p.hot'), '#ff9a5a', S0[0] * 1.2, S0[1] * 2.6, S0[2] * 1.8];
      [[0, ...near], [320, ...(cooling ? cold : hot)]].forEach(([ox, label, color, step, amp, freq]) => {
        g.fillStyle = '#fdf3e8'; g.font = '700 30px system-ui'; g.textAlign = 'center'; g.fillText(label, ox + 160, 30);
        const cols = S0[4], rows = S0[3], x0 = ox + 160 - (step * (cols - 1)) / 2, y0 = 112 - (step * (rows - 1)) / 2;
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const k = i * 7 + j * 13, loose = state === 'kati' ? 0 : Math.sin(k * 1.7) * step * 0.22;
          const x = x0 + i * step + loose + Math.sin(time * freq + k) * amp, y = y0 + j * step + loose + Math.cos(time * freq * 1.3 + k * 2) * amp;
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
    const riding = (S.screen === 'ride' || S.screen === 'free') && hold <= 0;
    pad.hidden = acts.hidden = !riding;
    // Bir eylem kimliği yalnız tek yerde durur: sürüş tuşları yalnız sürüşte işaretlidir.
    for (const id in btn) { if (riding) btn[id].dataset.gaAction = id; else delete btn[id].dataset.gaAction; }
    renderHud();
    if (hold > 0 && S.screen === 'ride') { const b = el('div', `proof${S.built.ok ? '' : ' bad'}`, null, screenEl); el('h2', '', t(S.built.ok ? `job.${R.job(S).id}.proof` : `why.${S.built.code}.title`), b); viewTags(); return; }
    if (S.finished) { const d = center(t('ui.finished')); el('p', '', nickname ? t('ui.bye', { name: nickname }) : t('ui.byePlain'), d); el('p', '', t('ui.credit'), d); return; }
    if (S.screen === 'menu') {
      const m = el('div', 'menu', null, screenEl);
      idle(el('h1', '', t('title'), m));
      el('p', '', `${nickname ? t('ui.hello', { name: nickname }) : t('ui.helloPlain')} ${t('ui.sub')}`, m).dataset.gaGoal = '';
      const next = S.done.indexOf(false), no = next < 0 ? 0 : next + 1;
      if (no) { const b = button(m, `level-${no}`, no === 1 ? t('ui.level1') : t('ui.levelGo', { n: no, name: t(`job.${R.LEVELS[next].job}.name`) }), 'big'); b.dataset.gaPrompt = `level-${no}`; }
      if (S.done[0]) {
        const row = el('div', 'row', null, m);
        for (const l of R.LEVELS) if (S.done[l.no - 1]) button(row, `level-${l.no}`, `${l.no} ✓`, 'ghost num').setAttribute('aria-label', t(`job.${l.job}.name`));
        if (S.free > 0) button(m, 'serbest', t('ui.free'), 'ghost'); button(m, 'bitir', t('ui.finish'), 'ghost');
      } else el('p', 'small', t('ui.freeLocked'), m);
      el('p', 'small', t('ui.controls'), m);
      el('p', 'small', t('ui.credit'), m);
    } else if (S.screen === 'shelter') shelterPanel(S);
    else if (S.screen === 'crash' && panelReady) {
      const why = S.why, bridgeWhy = !!S.built && !S.built.ok, c = R.cond(S);
      const d = center(t(`why.${why}.title`));
      // Limanda üç iş var: hangisinin yanlış olduğu söylenir.
      if (['karanlik', 'kapi', 'yakit', 'tasti', 'baca', 'ray_dar', 'tel_koptu', 'delik', 'cikinti', 'cokme', 'buhar', 'kazan', 'erken'].includes(why) && S.built?.code) el('p', 'q bad', t(`why.${S.built.code}`, c), d);
      d.classList.add('side');
      if (why !== 'liman') el('p', '', t(bridgeWhy && why === S.built.why && SHUT.has(R.job(S).id) ? `job.${R.job(S).id}.shut` : `why.${why}`, bridgeWhy ? { need: c.dT / 10 * (c.kat || 1), built: S.built.built } : {}), d);
      if (why === 'liman' && S.built) {
        // Denemeden sonra: hangi işler yanlıştı, ne seçildi, ne gerekiyordu.
        const have = window.ISLER.digits(S.built.built, 32, 3), need = window.ISLER.digits(R.job(S).right(c), 32, 3);
        const wrong = [0, 1, 2].filter((i) => have[i] !== need[i]), val = (i, v) => (i === 0 ? v : i === 1 ? 176 + 2 * v : 70 + v);
        el('p', 'q bad', t('why.liman.which', { list: wrong.map((i) => t(`job.liman.item${i}`)).join(', ') }), d);
        for (const i of wrong) el('p', '', t(`why.liman.line${i}`, { have: val(i, have[i]), need: val(i, need[i]) }), d);
        const state = ['kati', 'sivi', 'gaz'][wrong[0] || 0];
        particleCanvas(d, state, true); el('p', 'small', t(state === 'kati' ? 'part.kati' : `part.${state}.cold`), d);
      } else if (bridgeWhy && (why === 'bukuldu' || why === 'aralik')) { particleCanvas(d); el('p', '', t('why.particles'), d); }
      else if (PART[R.job(S).id] && S.built && !S.built.ok) { particleCanvas(d, PART[R.job(S).id], COOLS.has(R.job(S).id)); el('p', 'small', t(`part.${PART[R.job(S).id]}`), d); }
      else if (S.built && S.built.ok) el('p', '', t(`job.${R.job(S).id}.kept`), d);
      button(d, 'devam', t(bridgeWhy ? `job.${R.job(S).id}.back` : !S.built && R.carried(S) ? 'why.carry' : 'why.again'), 'big');
    } else if (S.screen === 'passed') {
      const J0 = R.job(S), k = `job.${J0.id}`, c = R.cond(S);
      const d = center(t(`${k}.passTitle`));
      d.classList.add('side');
      if (S.note === 'sayildi') el('p', '', t(`${k}.counted`), d); else el('p', '', t(`${k}.pass`, { ...c, t: c.dT, n: R.job(S).shown ? R.job(S).shown(S.built.built) : S.built.built }), d);
      el('p', '', t(`ui.passNext${J0.phase === 'exam' ? 2 : Math.min(2, S.round + 1)}`), d);
      button(d, 'devam', t('ui.next'), 'big');
      viewTags();
    } else if (S.screen === 'done') {
      const k = `job.${R.job(S).id}`, d = center(t('ui.doneTitle', { n: S.li + 1 }));
      el('p', '', t(`${k}.done`), d); el('p', '', t('ui.doneFree'), d);
      el('p', '', nickname ? t('ui.bye', { name: nickname }) : t('ui.byePlain'), d);
      const row = el('div', 'row', null, d);
      if (S.li + 1 < R.LEVELS.length) button(row, `level-${S.li + 2}`, t('ui.levelNext'), 'big');
      button(row, 'serbest', t('ui.free'), 'ghost');
      if (S.built) { d.classList.add('side'); viewTags(); }
    } else if (S.screen === 'freeOver' && panelReady) {
      const why = S.why, d = center(why ? t(`why.${why}.title`) : t(S.free > 0 ? 'ui.endShip' : 'ui.endRun'));
      if (why) d.classList.add('side');
      if (why) el('p', '', t(`why.${why}`), d);
      el('p', '', t('ui.result', { p: Math.round(lastW?.score || 0), b: S.best }), d);
      if (S.free <= 0) el('p', '', t('ui.timeUp'), d);
      const row = el('div', 'row', null, d), next = R.unlocked(S), last = S.li + 1;
      if (S.free > 0) button(row, 'serbest', t('ui.again'), 'big'); else if (last !== next) button(row, `level-${last}`, t('ui.replay', { n: last }), 'ghost');
      button(row, `level-${next}`, t('ui.levelNext'), S.free > 0 ? 'ghost' : 'big');
    }
    const tt = goalChip && goalChip.isConnected ? goalChip : $('toast'); if (lastAction) tt.dataset.gaConfirmed = lastAction; else delete tt.dataset.gaConfirmed;
  }

  // ------------------------------------------------------------------ olaylar ve kayıt
  function relay() { const ev = K.S.events || []; for (const e of ev) bridge.emit(e.type, e.payload); ev.length = 0; }
  let saved = '';
  // Kabuk kaydı verene kadar (init) hiçbir şey kaydedilmez: boş açılış durumu gerçek ilerlemeyi silmesin.
  let restored = false;
  function save(force) {
    if (!bridge.embedded || !restored) return;
    const S = K.S, sig = `${S.screen}|${S.round}|${S.q}|${S.done}|${S.step}|${Math.floor(S.free / 5)}`;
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
    const kept = R.migrate(p.savedSnapshot);
    if (kept) K.api.restore(kept);
    restored = true;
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
  if (params.has('serbest')) { K.S.done = R.LEVELS.map((_, i) => i === 0); K.api.step('serbest'); driven = -1e9; }
  await progress(75);
  course('ders'); world.stream(16, true); renderer.compile(scene, camera); compiled = true;
  await progress(100);
  shown = signature(); changed('');
  loading.hidden = true;
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  // Ölçüm ve ekran görüntüsü için.
  window.__TM = { mirrorCam, K, times, renderer, camera, scene, rider, doll, cloud, opts, get paused() { return paused; }, live() { driven = -1e9; }, redraw() { drawnAt = -1e9; },
    /** Sonuç görünümü denetimi: süre ayarlanır; değişen nesnelerin ekran yerleri döner. */
    view: {
      get t() { return viewT(); }, set(sec) { if (hold > 0) hold = Math.max(0.05, holdLen - sec); drawnAt = -1e9; }, freeze(on) { frozen = on; },
      targets() {
        const S = K.S, J = R.job(S), b = bench(), out = [];
        const push = (name, v) => { camera.updateMatrixWorld(); const q = onScreen(v); out.push({ name, x: q.x, y: q.y }); };
        if (J.id === 'kopru') { const C = D.COURSES.ders; push('serbest uç', new THREE.Vector3(C.bridge.hw, D.deckY(C, C.bridge.b - 0.8), -(C.bridge.b - 0.8))); return out; }
        const parts = b.parts ? b.parts() : {}, d = window.ISLER.digits;
        const names = J.id === 'ray' ? [`piece${S.gap}`] : J.id === 'kavanoz' || J.id === 'halka' ? d(S.gap, 5, 2).map((o, i) => (J.id === 'halka' && o % 2 === 0 ? `ball${i}` : `part${i}${o % 2}`)) : J.id === 'balon' ? ['plug'] : J.id === 'kablo' ? ['wire0', 'wire1', 'wire2'] : J.id === 'liman' ? ['plate', 'balloon'] : J.id === 'levha' ? ['plate'] : J.id === 'kiris' ? ['beam0', 'beam1', 'beam2'] : J.id === 'percin' ? R.cond(S).parts : J.id === 'mandal' ? ['bolt0', 'bolt1'] : J.id === 'boru' ? ['slot1', 'slot5'] : J.id === 'termo' ? ['column'] : J.id === 'derz' || J.id === 'mesale' ? ['left', 'right'] : J.id === 'onar' ? R.cond(S).bad.map((i) => `spot${i}`) : J.id === 'tek' ? ['rock0', 'rock1'] : J.id === 'kanit' ? R.cond(S).right.map((i) => `card${i}`) : J.id === 'son' ? ['part0', 'part1', 'part2', 'part3'] : [];
        for (const n of names) { const o = parts[n], box = new THREE.Box3().setFromObject(o), c = box.getCenter(new THREE.Vector3()), e = box.getSize(new THREE.Vector3()); push(n, c); out[out.length - 1].edge = (() => { const a = onScreen(new THREE.Vector3(c.x - e.x / 2, c.y - e.y / 2, c.z)), z = onScreen(new THREE.Vector3(c.x + e.x / 2, c.y + e.y / 2, c.z)); return [a.x, z.y, z.x, a.y]; })(); }
        if (J.id === 'bidon') push('seviye', local('at', 10)());
        if (J.id === 'liman') { push('benzin', spot2.copy(b.group.position).add(b.anchors.line())); push('kiriş ucu', new THREE.Box3().setFromObject(parts.plate.visible ? parts.plate : parts.beam).getCenter(new THREE.Vector3()).add(new THREE.Vector3(0, -0.3, 0))); }
        return out;
      },
    } };
  // Sıradaki kare önce istenir: bir hata oyunu hiç durduramaz.
  const tickLoop = (now) => { requestAnimationFrame(tickLoop); if (paused) last = now; else loop(now); };
  requestAnimationFrame(tickLoop);
})();
