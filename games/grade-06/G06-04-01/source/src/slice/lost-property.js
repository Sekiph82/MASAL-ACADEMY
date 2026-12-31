// New-look slice: L159 "Whose is it?" played in a living lunch hall. Every answer is an action in the
// world; the kernel stages and action ids are the old ones, so saves and events are unchanged.
import * as THREE from 'three';
import { makeKid } from './kid.js';

const CAST = {
  you: { name: '', x: 0, z: 2.6, look: { skin: 0xe8b08a, hairColor: 0x3a2418, hair: 'short', shirt: 0x2f9e8f, shorts: 0x27364f, socks: 0xffffff, shoes: 0xd9483b } },
  teacher: { name: 'Ms Demir', x: -3.0, z: -0.6, look: { skin: 0xe2a882, hairColor: 0x2a1a12, hair: 'bun', girl: true, glasses: true, scale: 1.28, shirt: 0x7b4bb3, shorts: 0x2b2b3d, legs: 0x2b2b3d, socks: 0x2b2b3d, shoes: 0x1d1d28 } },
  helper: { name: 'Gül Hanım', x: 3.5, z: -3.05, look: { skin: 0xd99b74, hairColor: 0x4a2c1a, hair: 'hijab', scarf: 0xf4f1e8, girl: true, scale: 1.25, shirt: 0xffffff, sleeve: 0xffffff, shorts: 0x3c5a78, legs: 0x3c5a78, socks: 0x3c5a78, shoes: 0x222222 } },
  maya: { name: 'Maya', x: -1.9, z: 0.9, look: { skin: 0xf0bd96, hairColor: 0x5a3218, hair: 'ponytail', girl: true, shirt: 0xf2a02c, shorts: 0x2d4a7c, socks: 0xffffff, shoes: 0x7b4bb3 } },
  leo: { name: 'Leo', x: 1.7, z: 1.25, look: { skin: 0xc98a62, hairColor: 0x1d130d, hair: 'crop', shirt: 0x3577d4, shorts: 0x2e2e38, socks: 0xffffff, shoes: 0x2f9e50 } },
  nora: { name: 'Nora', x: 3.1, z: 0.1, look: { skin: 0xf3c7a3, hairColor: 0x8a4b22, hair: 'bob', girl: true, shirt: 0xe0567a, shorts: 0x3a3a52, socks: 0xffffff, shoes: 0xf2b134 } },
  ali: { name: '', x: -3.7, z: -2.4, sit: true, look: { skin: 0xe8b08a, hairColor: 0x2a1a12, hair: 'curly', shirt: 0x5fae4e, shorts: 0x27364f, socks: 0xffffff, shoes: 0x333333 } },
};

const LINES = { maya: 'My notebook has got a yellow star.', nora: 'My art case has got my name on it.', leo: 'My lunch card has got my name on it.' };

// Stage -> what the child must do. `taps` maps a tapped person or thing to the old kernel action.
const owner = (right, wrong, extra, third) => ({ [right]: third[0], [wrong]: third[1], [extra]: third[2] });
const STAGES = {
  'school-ownership-ready': { tr: 'Ms Demir’in yanına git.', who: 'teacher', says: (n) => `Hello${n}! Look at the lost things. Can you help?`, taps: { teacher: 'inspect-ownership-workbench' } },
  'school-ownership-guided-item': { tr: 'Maya’nın aradığı eşyayı masadan al.', who: 'maya', says: () => 'Where is my notebook? It has got a yellow star.', taps: { notebook: 'pick-guided-notebook' } },
  'school-ownership-guided-owner': { tr: 'Defteri sahibine götür.', carry: 'notebook', taps: owner('maya', 'leo', 'nora', ['deliver-notebook-to-maya', 'deliver-notebook-to-leo', 'alt:school-ownership-guided-owner']) },
  'school-ownership-guided-possessive': { tr: 'Ms Demir’e cevap ver.', who: 'teacher', says: () => 'Whose notebook is it?', face: 'maya', answers: [['It’s her notebook.', 'match-her-notebook'], ['It’s his notebook.', 'match-his-notebook'], ['It’s my notebook.', 'alt:school-ownership-guided-possessive']] },
  'school-ownership-guided-complete': { tr: 'Nora seni çağırıyor. Yanına git.', who: 'nora', says: () => 'Thank you! Now help me. Where is my art case?', taps: { nora: 'start-new-lost-property-set' } },
  'school-ownership-transfer-ready': { tr: 'Kayıp eşya masasına yeniden bak.', who: 'nora', says: () => 'Look on the table, please.', taps: { table: 'inspect-new-lost-property' } },
  'school-ownership-transfer-case-owner': { tr: 'Resim çantasını al ve sahibine götür.', who: 'nora', says: () => 'My art case has got my name on it.', pick: 'artcase', taps: owner('nora', 'leo', 'maya', ['deliver-art-case-to-nora', 'deliver-art-case-to-leo', 'alt:school-ownership-transfer-case-owner']) },
  'school-ownership-transfer-case-possessive': { tr: 'Ms Demir’e cevap ver.', who: 'teacher', says: () => 'Whose art case is it?', face: 'nora', answers: [['It’s her art case.', 'match-her-art-case'], ['It’s his art case.', 'match-his-art-case'], ['It’s my art case.', 'alt:school-ownership-transfer-case-possessive']] },
  'school-ownership-transfer-card-owner': { tr: 'Yemek kartını al ve sahibine götür.', who: 'leo', says: () => 'Oh no! My lunch card! No card, no soup!', pick: 'card', taps: owner('leo', 'nora', 'maya', ['deliver-lunch-card-to-leo', 'deliver-lunch-card-to-nora', 'alt:school-ownership-transfer-card-owner']) },
  'school-ownership-transfer-card-possessive': { tr: 'Gül Hanım’a cevap ver.', who: 'helper', says: () => 'Whose lunch card is it?', face: 'leo', answers: [['It’s his lunch card.', 'match-his-lunch-card'], ['It’s her lunch card.', 'match-her-lunch-card'], ['It’s my lunch card.', 'alt:school-ownership-transfer-card-possessive']] },
  'school-ownership-transfer-complete': { tr: 'Ders zili çaldı. Ms Demir ile sınıfa git.', who: 'teacher', says: (n) => `Great work${n}! Everybody has got their things. Let’s go to class.`, taps: { teacher: 'start-routine-sentence-rail' } },
};

// Answers that a person gives back after a wrong action: a short English line and a Turkish reason.
const REPLY = {
  'deliver-notebook-to-leo': ['leo', 'No, it isn’t my notebook.', 'Defteri arayan kimdi? Maya’nın söylediğini hatırla.'],
  'alt:school-ownership-guided-owner': ['nora', 'Sorry, it isn’t mine.', 'Yıldızlı defteri arayan kişiye götür.'],
  'match-his-notebook': ['teacher', 'Look at Maya again.', 'Maya kız öğrenci: onun için “her” denir, “his” erkek için.'],
  'alt:school-ownership-guided-possessive': ['teacher', 'Is it your notebook?', '“My” benim demek. Defter senin değil, Maya’nın.'],
  'deliver-art-case-to-leo': ['leo', 'No, it isn’t. Read the name.', 'Çantanın üstündeki adı oku.'],
  'alt:school-ownership-transfer-case-owner': ['maya', 'It’s not my art case.', 'Çantanın üstündeki adı oku.'],
  'match-his-art-case': ['teacher', 'Look at Nora again.', 'Nora kız öğrenci: “her”.'],
  'alt:school-ownership-transfer-case-possessive': ['teacher', 'Is it your art case?', '“My” benim demek. Çanta Nora’nın.'],
  'deliver-lunch-card-to-nora': ['nora', 'No, my name is Nora.', 'Kartın üstündeki adı oku.'],
  'alt:school-ownership-transfer-card-owner': ['maya', 'It isn’t my card.', 'Kartın üstündeki adı oku.'],
  'match-her-lunch-card': ['helper', 'Hmm. Look at Leo.', 'Leo erkek öğrenci: “his”.'],
  'alt:school-ownership-transfer-card-possessive': ['helper', 'Your card? The name is Leo.', '“My” benim demek. Kart Leo’nun.'],
};

const CSS = `
#slice{position:fixed;inset:58px 0 0;z-index:40;background:#bfe3f0;touch-action:none;user-select:none;overflow:hidden;font-family:inherit}
#slice canvas{display:block;width:100%;height:100%}
#slice .task{position:absolute;top:10px;left:50%;transform:translateX(-50%);max-width:88%;padding:8px 18px;border-radius:999px;background:#14233fee;color:#fff;font-size:18px;font-weight:700;text-align:center;pointer-events:none}
#slice .why{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);max-width:88%;padding:8px 16px;border-radius:14px;background:#fff3cdf5;color:#4a3200;font-size:17px;font-weight:600;text-align:center;pointer-events:none}
#slice .tag{position:absolute;transform:translate(-50%,-100%);pointer-events:none;padding:1px 8px;border-radius:8px;background:#ffffffd9;color:#14233f;font-size:14px;font-weight:700;white-space:nowrap}
#slice .say{position:absolute;transform:translate(-50%,-100%);pointer-events:none;width:max-content;max-width:250px;padding:9px 14px;border-radius:16px;background:#fff;color:#14233f;font-size:18px;line-height:1.3;font-weight:600;box-shadow:0 4px 14px #0004}
#slice .say::after{content:'';position:absolute;left:50%;bottom:-8px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:#fff}
#slice .answers{position:absolute;left:0;right:0;bottom:66px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;pointer-events:none}
#slice .answers button{pointer-events:auto;min-height:56px;padding:10px 20px;border:3px solid #2f9e8f;border-radius:24px;background:#fff;color:#14233f;font-family:inherit;font-size:21px;font-weight:700;box-shadow:0 4px 12px #0004}
[hidden]{display:none!important}`;

const std = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
function box(parent, w, h, d, color, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color));
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function label(text, w, h, bg, fg) {
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = Math.round(256 * h / w);
  const g = canvas.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = fg; g.font = `700 ${Math.min(canvas.height * 0.55, 420 / text.length)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, canvas.width / 2, canvas.height / 2);
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
}

function buildHall(scene) {
  box(scene, 11, 0.1, 9, 0xd9a96a, 0, -0.05, 0);
  for (let i = -5; i <= 5; i++) box(scene, 0.015, 0.002, 9, 0xb98a50, i, 0.002, 0);
  for (const x of [-5.5, 5.5]) box(scene, 0.1, 3.2, 9, 0xbfe0d2, x, 1.6, 0);
  const map = new THREE.TextureLoader().load('assets/day/canteen.webp'); map.colorSpace = THREE.SRGBColorSpace;
  const far = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 7.6), new THREE.MeshBasicMaterial({ map })); far.position.set(0, 2.95, -3.95); scene.add(far);
  const clock = label('12:30', 0.9, 0.36, '#14233f', '#ffffff'); clock.position.set(0.55, 1.95, -3.9); scene.add(clock);
  // Canteen counter with soup pot and bread.
  box(scene, 2.8, 0.95, 0.6, 0x3577d4, 3.5, 0.48, -2.4); box(scene, 2.95, 0.06, 0.72, 0xf4f1e8, 3.5, 0.98, -2.4);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.28, 24), std(0xb9c2cc, { metalness: 0.6, roughness: 0.3 })); pot.position.set(2.7, 1.15, -2.4); scene.add(pot);
  for (let i = 0; i < 4; i++) box(scene, 0.22, 0.1, 0.14, 0xd8923f, 3.7 + i * 0.27, 1.06, -2.35);
  // Lunch tables with benches.
  for (const [x, z] of [[-3.7, -1.9], [-3.9, 1.7], [4.1, 1.6]]) {
    box(scene, 1.5, 0.07, 0.8, 0xf4f1e8, x, 0.68, z); box(scene, 0.12, 0.66, 0.5, 0x58667a, x, 0.33, z);
    for (const s of [-0.62, 0.62]) box(scene, 1.4, 0.09, 0.26, 0x2f9e8f, x, 0.4, z + s);
    box(scene, 0.34, 0.03, 0.24, 0xd9483b, x - 0.35, 0.73, z); box(scene, 0.09, 0.14, 0.09, 0x8fd0f5, x + 0.3, 0.79, z);
  }
  // Plants.
  for (const x of [-5.0, 5.0]) { box(scene, 0.4, 0.45, 0.4, 0xb5603a, x, 0.22, -3.5); const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), std(0x3f9b52)); leaves.position.set(x, 0.8, -3.5); scene.add(leaves); }
}

function buildThings(scene) {
  const table = new THREE.Group(); table.position.set(0, 0, -1.7); scene.add(table);
  box(table, 2.3, 0.07, 0.8, 0xc47f45, 0, 0.66, 0);
  for (const x of [-1.05, 1.05]) box(table, 0.09, 0.64, 0.7, 0x8a5228, x, 0.32, 0);
  const sign = label('LOST PROPERTY', 1.5, 0.26, '#14233f', '#ffd21f'); sign.position.set(0, 0.45, 0.42); table.add(sign);
  const thing = (name, x, build) => { const group = new THREE.Group(); group.position.set(x, 0.72, -1.6); group.scale.setScalar(1.45); build(group); scene.add(group); group.userData = { home: group.position.clone(), name }; return group; };
  const flat = (mesh, y) => { mesh.rotation.x = -Math.PI / 2; mesh.position.y = y; return mesh; };
  const things = {
    notebook: thing('notebook', -0.78, (g) => { box(g, 0.38, 0.07, 0.48, 0x2d8c5a, 0, 0.04, 0); g.add(flat(label('★', 0.24, 0.24, '#2d8c5a', '#ffe033'), 0.078)); }),
    artcase: thing('artcase', 0.05, (g) => { box(g, 0.5, 0.16, 0.34, 0x8e4ec6, 0, 0.08, 0); g.add(flat(label('NORA', 0.4, 0.18, '#ffffff', '#14233f'), 0.163)); }),
    card: thing('card', 0.82, (g) => { box(g, 0.42, 0.04, 0.3, 0xffffff, 0, 0.02, 0); g.add(flat(label('LEO', 0.38, 0.26, '#ffd21f', '#14233f'), 0.042)); }),
  };
  return { table, things };
}

export function installLostProperty(ctx, academy) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const root = document.createElement('div'); root.id = 'slice'; root.hidden = true;
  root.innerHTML = '<div class="task" role="status"></div><div class="why" role="status" hidden></div><div class="answers"></div>';
  document.body.append(root);
  const task = root.querySelector('.task'), why = root.querySelector('.why'), answers = root.querySelector('.answers');
  let world = null, shown = '', carried = null, goal = null, yaw = 0, reply = null, replyUntil = 0;

  function build() {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
    renderer.shadowMap.enabled = true;
    root.prepend(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfe3f0);
    scene.add(new THREE.HemisphereLight(0xfff6e0, 0x8a6a4a, 1.7));
    const sun = new THREE.DirectionalLight(0xfff0d0, 1.6); sun.position.set(-3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); scene.add(sun);
    buildHall(scene);
    const { table, things } = buildThings(scene);
    const people = {};
    for (const [key, spec] of Object.entries(CAST)) {
      const kid = makeKid(spec.look); kid.root.position.set(spec.x, 0, spec.z); scene.add(kid.root);
      if (spec.sit) { kid.play('sit'); kid.root.position.y = 0.25; }
      const tag = document.createElement('div'); tag.className = 'tag'; tag.textContent = spec.name; tag.hidden = !spec.name; root.append(tag);
      const say = document.createElement('div'); say.className = 'say'; say.hidden = true; say.lang = 'en'; root.append(say);
      people[key] = { key, kid, tag, say, height: 1.45 * (spec.look.scale || 1) };
    }
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
    world = { renderer, scene, camera, table, things, people };
    listen(renderer.domElement);
    let last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      if (root.hidden) { last = now; return; }
      frame(Math.min(0.05, (now - last) / 1000)); last = now;
    };
    requestAnimationFrame(loop);
  }

  // The thing or person a tap lands on: nearest on screen within a finger-sized radius.
  function pick(x, y) {
    const spots = [];
    for (const person of Object.values(world.people)) if (person.key !== 'you' && person.key !== 'ali') spots.push([person.key, person.kid.root.position, person.height * 0.6, 70]);
    for (const [key, mesh] of Object.entries(world.things)) if (mesh !== carried && mesh.visible) spots.push([key, mesh.position, 0.05, 52]);
    spots.push(['table', world.table.position, 0.45, 80]);
    let best = null, bestScore = 1;
    for (const [key, position, lift, radius] of spots) {
      const at = screen(position, lift), score = Math.hypot(at.x - x, at.y - y) / radius;
      if (score < bestScore) { best = key; bestScore = score; }
    }
    return best;
  }

  function screen(position, lift) {
    const v = new THREE.Vector3(position.x, position.y + lift, position.z).project(world.camera);
    return { x: (v.x + 1) / 2 * root.clientWidth, y: (1 - v.y) / 2 * root.clientHeight };
  }

  function listen(canvas) {
    let down = null;
    canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, last: e.clientX, dragged: false }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => {
      if (!down) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) down.dragged = true;
      if (down.dragged) yaw = THREE.MathUtils.clamp(yaw - (e.clientX - down.last) * 0.004, -0.6, 0.6);
      down.last = e.clientX;
    });
    canvas.addEventListener('pointerup', (e) => {
      const tap = down && !down.dragged; down = null;
      if (!tap) return;
      const box2 = canvas.getBoundingClientRect(), x = e.clientX - box2.left, y = e.clientY - box2.top;
      const key = pick(x, y), you = world.people.you.kid.root.position;
      if (key) {
        const target = world.people[key]?.kid.root.position || world.things[key]?.position || world.table.position;
        // Stop an arm's length in front of the person or thing.
        const stop = new THREE.Vector3(target.x, 0, target.z + (world.things[key] || key === 'table' ? 0.95 : key === 'helper' ? 1.45 : 0.75));
        goal = { point: stop, key, face: target };
      } else {
        const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(x / box2.width * 2 - 1, 1 - y / box2.height * 2), world.camera);
        const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
        if (hit) goal = { point: hit.set(THREE.MathUtils.clamp(hit.x, -4.8, 4.8), 0, THREE.MathUtils.clamp(hit.z, -0.75, 3.4)) };
      }
    });
  }

  function act(action) {
    const before = academy.api.state().mistakes;
    academy.api.step(action);
    if (academy.api.state().mistakes > before && REPLY[action]) { reply = REPLY[action]; replyUntil = performance.now() + 6000; }
    else reply = null;
    shown = '';
  }

  function arrive(key) {
    const stage = STAGES[academy.api.state().stage];
    if (!stage || !key) return;
    if (stage.pick && key === stage.pick && !carried) { carried = world.things[key]; shown = ''; return; }
    const action = stage.taps?.[key];
    if (!action) {
      if (LINES[key]) { reply = [key, LINES[key], '']; replyUntil = performance.now() + 5000; shown = ''; }
      return;
    }
    if (stage.pick && !carried) { reply = [key, 'Where is it? Please bring it.', 'Önce eşyayı masadan al.']; replyUntil = performance.now() + 4000; shown = ''; return; }
    act(action);
  }

  // Bring the hall in line with the kernel stage (after an action or a restored save).
  function apply(name) {
    const stage = STAGES[name];
    const given = { notebook: name.includes('transfer') || /guided-(possessive|complete)/.test(name), artcase: /case-possessive|card-|transfer-complete/.test(name), card: /card-possessive|transfer-complete/.test(name) };
    const holders = { notebook: 'maya', artcase: 'nora', card: 'leo' };
    if (stage.carry) carried = world.things[stage.carry];
    else if (!stage.pick || (carried && carried.userData.name !== stage.pick)) carried = null;
    for (const [key, mesh] of Object.entries(world.things)) {
      if (mesh === carried) continue;
      if (given[key]) { const p = world.people[holders[key]].kid.root.position; mesh.position.set(p.x + 0.34, 0.72, p.z + 0.16); }
      else mesh.position.copy(mesh.userData.home);
    }
    task.textContent = stage.tr;
    answers.replaceChildren();
    if (stage.answers) {
      // Fixed mixed order so the right line is not always first.
      const turn = name.length % 3;
      for (const [text, action] of [...stage.answers.slice(turn), ...stage.answers.slice(0, turn)]) {
        const button = document.createElement('button'); button.type = 'button'; button.lang = 'en'; button.textContent = text; button.dataset.gaAction = action;
        button.addEventListener('click', () => act(action)); answers.append(button);
      }
    }
  }

  function frame(dt) {
    const { renderer, scene, camera, people } = world;
    const name = academy.api.state().stage, stage = STAGES[name];
    if (!stage) return;
    if (name !== shown) { apply(name); shown = name; }
    const you = people.you.kid;
    if (goal) {
      const step = goal.point.clone().sub(you.root.position).setY(0), left = step.length();
      if (left > 0.08) {
        you.root.position.addScaledVector(step.normalize(), Math.min(left, 3 * dt));
        you.root.rotation.y = Math.atan2(step.x, step.z); you.play('walk');
      } else {
        const done = goal; goal = null; you.play('idle');
        if (done.face) you.root.rotation.y = Math.atan2(done.face.x - you.root.position.x, done.face.z - you.root.position.z);
        arrive(done.key);
      }
    }
    // Held up over the head and tipped to the camera, so the child can always read what they carry.
    if (carried) carried.position.set(you.root.position.x, 1.66, you.root.position.z);
    for (const mesh of Object.values(world.things)) mesh.rotation.x = mesh === carried ? 0.9 : 0;
    const at = you.root.position, narrow = root.clientWidth / root.clientHeight;
    const reach = narrow > 1.9 ? 5.4 : 5.8;
    const focus = new THREE.Vector3(at.x * 0.3, 0.55, -0.6 + at.z * 0.12);
    camera.position.set(focus.x + Math.sin(yaw) * reach, 2.7, focus.z + Math.cos(yaw) * reach);
    camera.lookAt(focus);
    const width = root.clientWidth, height = root.clientHeight;
    if (renderer.domElement.width !== Math.round(width * renderer.getPixelRatio()) || renderer.domElement.height !== Math.round(height * renderer.getPixelRatio())) renderer.setSize(width, height, false);
    camera.aspect = width / height; camera.updateProjectionMatrix();
    if (reply && performance.now() > replyUntil) reply = null;
    why.hidden = !reply?.[2]; why.textContent = reply ? reply[2] : '';
    why.style.bottom = stage.answers ? '140px' : '10px';
    const nickname = academy.learnerName() ? `, ${academy.learnerName()}` : '';
    const speaker = reply ? reply[0] : stage.who, line = reply ? reply[1] : stage.says?.(nickname);
    for (const person of Object.values(people)) {
      if (person.key !== 'you' && person.key !== 'ali') {
        const near = Math.atan2(at.x - person.kid.root.position.x, at.z - person.kid.root.position.z);
        person.kid.root.rotation.y = near;
        person.kid.play(person.key === speaker ? 'wave' : name.endsWith('transfer-complete') ? 'cheer' : 'idle');
      }
      person.kid.update(dt);
      const spot = screen(person.kid.root.position, person.height);
      person.tag.style.left = `${spot.x}px`; person.tag.style.top = `${spot.y}px`;
      person.say.hidden = !(person.key === speaker && line);
      if (!person.say.hidden) {
        if (person.say.textContent !== line) person.say.textContent = line;
        const half = person.say.offsetWidth / 2;
        person.say.style.left = `${THREE.MathUtils.clamp(spot.x, half + 8, width - half - 8)}px`;
        person.say.style.top = `${Math.max(spot.y - 26, person.say.offsetHeight + 56)}px`;
      }
    }
    renderer.render(scene, camera);
  }

  // Called once per old-world frame: show the hall only while the child is in this level.
  ctx.onFrame(() => {
    const active = Boolean(ctx.game?.state?.started && STAGES[academy.api.state().stage]);
    if (active && !world) build();
    if (root.hidden === active) { root.hidden = !active; shown = ''; goal = null; }
    ctx.sliceActive = active;
  });
  // For the automatic play test: where a person or thing is on screen.
  globalThis.__slice__ = { where: (key) => { const p = world.people[key]?.kid.root.position || world.things[key]?.position || world.table.position; return screen(p, world.people[key] ? 0.8 : world.things[key] ? 0.05 : 0.45); }, busy: () => Boolean(goal), carried: () => carried?.userData.name || null };
}
