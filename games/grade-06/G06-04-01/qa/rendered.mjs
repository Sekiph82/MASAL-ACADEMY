// Drag tasks are seen in every order of placing, at rest after each drop, and in the states between (held,
// wrong drop, dragged back, reloaded, hint). What must still be touched has to be 85% free, figure and name tag
// each, and no name tag may lie on another.
// The picture, not the data: every person and thing of every task version must cover real pixels, be mostly
// unhidden and be inside the screen. Each is rendered with and without it, and alone, and the pixels compared.
// Run through the browser queue: node qa/rendered.mjs <width> <height> [first task] [after last task]
import { createRequire } from 'node:module';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), game = process.env.GAME ?? join(here, '..', 'game');
const { chromium } = createRequire(join(here, '..', '..', '..', '..', 'package.json'))('playwright');
const [w = 1280, h = 560, from = 0, to = 45] = process.argv.slice(2, 6).map(Number);
const frames = process.env.FRAMES; if (frames) mkdirSync(frames, { recursive: true });
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', ogg: 'audio/ogg', wav: 'audio/wav', mp3: 'audio/mpeg' };

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await (await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.route('http://mda.test/**', (route) => {
  const path = decodeURIComponent(new URL(route.request().url()).pathname).slice(1) || 'index.html';
  const file = join(game, path);
  if (!existsSync(file)) return route.fulfill({ status: 404, body: '' });
  route.fulfill({ status: 200, contentType: types[file.split('.').pop()] ?? 'application/octet-stream', body: readFileSync(file) });
});
await page.addInitScript(() => { window.speechSynthesis && Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [{ lang: 'en-GB', name: 'silent', localService: true }, { lang: 'tr-TR', name: 'silent', localService: true }], speak() {}, cancel() {}, addEventListener() {} } }); });
page.setDefaultTimeout(200000);
await page.goto('http://mda.test/index.html?q=low');
await page.waitForFunction(() => window.__APP_READY__);
await page.locator('[data-ga-action="look-1"]').tap();
await page.locator('[data-ga-action="start"]').tap();

// In the page: measure what is on the screen now.
const measure = (flying) => {
  const tags = () => { const out = []; window.__day__.raw().scene.traverse((o) => { const p = o.geometry?.parameters; if (o.isMesh && p && ((Math.abs(p.width - 0.82) < 0.001 && Math.abs(p.height - 0.25) < 0.001) || (Math.abs(p.width - 0.68) < 0.001 && Math.abs(p.height - 0.3) < 0.001))) { let shown = true; for (let x = o; x; x = x.parent) if (!x.visible) shown = false; if (shown) out.push(o); } }); return out; };
  const R = window.GAME_RULES, state = window.__GA__.state(), t = R.task(state), q = R.variant(state), showing = state.step === 'demo';
  const { THREE, renderer, scene, camera, things, friend, you, place, clockFace, counter } = window.__day__.raw();
  const gl = renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, bad = [];
  const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  // Only the part of the screen the object can be in is read back.
  const snap = ([x, y, rw, rh] = [0, 0, W, H]) => { renderer.render(scene, camera); const p = new Uint8Array(rw * rh * 4); gl.readPixels(x, y, rw, rh, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
  const region = (object) => {
    scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(object), xs = [], ys = [];
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const v = new THREE.Vector3(x, y, z).project(camera); xs.push((v.x + 1) / 2 * W); ys.push((v.y + 1) / 2 * H); }
    const x0 = Math.max(0, Math.min(W - 8, Math.floor(Math.min(...xs)) - 6)), y0 = Math.max(0, Math.min(H - 8, Math.floor(Math.min(...ys)) - 6));
    return [x0, y0, Math.max(8, Math.min(W, Math.ceil(Math.max(...xs)) + 6) - x0), Math.max(8, Math.min(H, Math.ceil(Math.max(...ys)) + 6) - y0)];
  };
  const differs = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 18;
  const drawable = []; scene.traverse((o) => { if (o.isMesh || o.isSprite || o.isLine || o.isPoints) drawable.push(o); });
  const whole = snap();
  // Words and buttons that lie over the picture. The see-through touch areas are not counted.
  const boxes = [...document.querySelectorAll('#day .say, #day .tipcard, #day .top, #day .story, #day .sentence, #day button:not(.spot):not(.job)')]
    .filter((e) => !e.hidden && e.offsetParent !== null).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 4);
  const under = (x, y) => boxes.some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
  const check = (name, object, floor = 0.6, without_ = []) => {
    let shownByParents = true; for (let o = object; o; o = o.parent) if (!o.visible) shownByParents = false;
    let inScene = false; for (let o = object; o; o = o.parent) if (o === scene) inScene = true;
    if (!inScene || !shownByParents) { bad.push(`${name}: not drawn (${inScene ? 'hidden' : 'not in the scene'})`); return; }
    // Things already lying in or on a place, and the tag measured on its own, are left out of the picture.
    const away = without_.filter((o) => o.visible);
    // The soft shadow under a thing is not the thing: on a bench it lies below the top and is rightly unseen.
    object.traverse((o) => { if (o.isMesh && o.visible && o.material.transparent && o.material.depthWrite === false && o.geometry.type === 'PlaneGeometry' && o.rotation.x) away.push(o); }); away.forEach((o) => { o.visible = false; });
    const part = region(object), [px, py, pw, ph] = part, full = snap(part);
    object.visible = false; const without = snap(part); object.visible = true;
    const mine = new Set(); object.traverse((o) => mine.add(o));
    const others = drawable.filter((o) => !mine.has(o) && o.visible); others.forEach((o) => { o.visible = false; });
    const alone = snap(part); object.visible = false; const empty = snap(part); object.visible = true; others.forEach((o) => { o.visible = true; });
    away.forEach((o) => { o.visible = true; });
    let solo = 0, seen = 0, covered = 0, edge = 0;
    for (let y = py; y < py + ph; y++) for (let x = px; x < px + pw; x++) {
      const i = ((y - py) * pw + x - px) * 4;
      if (!differs(alone, empty, i)) continue;
      solo++;
      if (x < 2 || x > W - 3 || y < 2 || y > H - 3) edge++;
      if (differs(full, without, i)) { seen++; if (under(x * innerWidth / W, (H - 1 - y) * innerHeight / H)) covered++; }
    }
    if (solo < 150) bad.push(`${name}: ${solo} pixels`);
    else if (edge > 4) bad.push(`${name}: cut by the edge of the screen (${edge} px)`);
    else if (seen / solo < floor) bad.push(`${name}: ${Math.round(100 * seen / solo)}% unhidden`);
    else if (covered / seen > 0.3) bad.push(`${name}: ${Math.round(100 * covered / seen)}% under words or buttons`);
  };
  // What must be there: everything laid out for this scene, its friends, and everybody the words name.
  const need = new Set(Object.keys(things).filter((id) => !id.startsWith('task:') && !things[id].painted));
  const list = showing ? (q.demo.scene.length ? q.demo.scene : []) : [...Object.keys(q.cast ?? {}), ...(q.extra ?? []), ...(R.SCENERY[q.say] ?? [])];
  for (const id of list) need.add(id);
  const words = (showing ? [q.demo.tr, q.demo.say] : [q.tr, q.say, ...Object.values(q.lines ?? {})]).join(' ');
  for (const [word, id] of [['Ece', 'ece'], ['Mert', 'mert'], ['Sam', 'sam'], ['Leo', 'leo'], ['Maya', 'maya'], ['Nora', 'nora'], ['Ali', 'ali'], ['Ms Demir', 'teacher'], ['Gül Hanım', 'gul']]) if (new RegExp(`(^|[^A-Za-zÇĞİÖŞÜçğıöşü])${word}($|[^A-Za-zÇĞİÖŞÜçğıöşü])`).test(words)) need.add(id);
  // While a child is choosing: what may still be taken, and where it may go.
  const dragging = q.type === 'pairs' && state.step === 'play' && !flying;
  const movable = dragging ? Object.keys(q.map) : [];
  const strict = new Set(dragging ? [...movable.filter((id) => !state.seq.includes(id) && id !== state.held), ...q.spots.filter((id) => !movable.includes(id))] : []);
  const tagOf = (id) => { let out = null; things[id]?.root.traverse((o) => { if (tags().includes(o)) out = o; }); return out; };
  for (const id of strict) {
    if (!things[id] || things[id].painted) continue;
    const tag = tagOf(id), lying = movable.filter((k) => state.seq.includes(k) && q.map[k] === id && !things[k].kid).map((k) => things[k].root);
    check(`${id} figure`, things[id].root, 0.85, tag ? [...lying, tag] : lying);
    if (tag) check(`${id} tag`, tag, 0.85);
    need.delete(id);
  }
  for (const id of need) {
    // The stepping signs make way for the goal once the path is walked.
    if (t.id === 'steps' && state.step === 'right') continue;
    if (id === q.who && !things[id]) { if (friend) check(id, friend.root); else bad.push(`${id}: not drawn`); }
    // A thing lying in the box or the bag is partly behind its wall: that is what "in" looks like.
    else if (things[id]) { if (!things[id].painted) check(id, things[id].root, flying ? 0 : (state.seq.includes(id) && ["box", "bag"].includes(q.map?.[id])) || (showing && id === "ball" && /box/.test(q.demo.say)) ? 0.4 : 0.6); }
    else bad.push(`${id}: not in the scene`);
  }
  if (friend) check(`speaker ${q.who}`, friend.root); else bad.push('no speaker');
  if (you) check('the child', you.root);
  if (clockFace.visible) check('clock', clockFace);
  if (counter?.group) check('pile', counter.group);
  // Name tags face the camera, and a carried thing never lies on one of them.
  const tagList = tags();
  const rect = (o) => { const b = new THREE.Box3(), part = new THREE.Box3(); o.traverse((m) => { if (m.isMesh && m.visible && !m.userData.patchy && !(m.material.transparent && m.geometry.type === 'PlaneGeometry' && m.rotation.x)) b.union(part.setFromObject(m)); }); const xs = [], ys = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) { const v = new THREE.Vector3(x, y, (b.min.z + b.max.z) / 2).project(camera); xs.push((v.x + 1) / 2 * W); ys.push((v.y + 1) / 2 * H); } return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  for (const tag of tagList) { const turn = tag.getWorldQuaternion(new THREE.Quaternion()).angleTo(camera.quaternion); if (turn > 0.05) bad.push(`name tag turned ${Math.round(turn * 57)} degrees from the camera`); }
  // A friend dragged under the finger passes the others: tags are compared at rest.
  if (!flying) for (const [i, a] of tagList.entries()) for (const b of tagList.slice(i + 1)) {
    const x = rect(a), y = rect(b), area = Math.max(0, Math.min(x[2], y[2]) - Math.max(x[0], y[0])) * Math.max(0, Math.min(x[3], y[3]) - Math.max(x[1], y[1]));
    if (area > 0.02 * Math.min((x[2] - x[0]) * (x[3] - x[1]), (y[2] - y[0]) * (y[3] - y[1]))) { bad.push('two name tags lie over each other'); break; }
  }
  const held = state.held && things[state.held];
  // While it is still on its way into the hands a thing may pass a tag; at rest it may not lie on one.
  if (held && !flying) {
    const mine = new Set(); held.root.traverse((o) => mine.add(o));
    const a = rect(held.root);
    for (const tag of tagList) {
      if (mine.has(tag)) continue;
      const b = rect(tag), area = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
      if (area > 0.04 * (b[2] - b[0]) * (b[3] - b[1])) bad.push(`${state.held} lies on a name tag`);
    }
  }
  // A painted door or shop is part of the wall: nothing may stand in front of most of it.
  const stand = [...place.children.filter((c) => !c.isMesh), friend?.root, you?.root, ...Object.values(things).filter((x) => !x.painted).map((x) => x.root)].filter((o) => o?.visible);
  stand.forEach((o) => { o.visible = false; }); const wall = snap(); stand.forEach((o) => { o.visible = true; });
  for (const [id, thing] of Object.entries(things)) {
    if (!thing.painted) continue;
    const corner = thing.rect.map((v) => v.clone().project(camera));
    const x0 = Math.round((corner[0].x + 1) / 2 * W), x1 = Math.round((corner[1].x + 1) / 2 * W), y0 = Math.round((corner[0].y + 1) / 2 * H), y1 = Math.round((corner[1].y + 1) / 2 * H);
    if (x0 < 0 || x1 > W || y0 < 0 || y1 > H) bad.push(`${id}: painted place off the screen`);
    let hid = 0, area = 0;
    for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) { area++; if (differs(whole, wall, (y * W + x) * 4)) hid++; }
    if (hid / area > 0.3) bad.push(`${id}: ${Math.round(100 * hid / area)}% of the painted place behind something`);
  }
  renderer.shadowMap.autoUpdate = auto; renderer.render(scene, camera);
  return { id: t.id, bad };
};

let failures = 0;
const report = async (label, wait = 900) => {
  await page.waitForTimeout(wait);
  // "At rest" means that nothing is still on its way to its place, however slow the machine is just now.
  if (!/ dragging-/.test(label)) await page.waitForFunction(() => Object.values(window.__day__.raw().things).every((t) => !t.flying), null, { timeout: 8000 }).catch(() => {}); // A demonstration may leave the mark on a thing that is gone.
  const got = await page.evaluate(measure, / dragging-/.test(label));
  failures += got.bad.length;
  console.log(label, got.id, got.bad.length ? `FAIL ${got.bad.join(' | ')}` : 'ok');
  if (frames) await page.screenshot({ path: `${frames}/${w}-${label.replace(/ /g, '-')}-${got.id}.jpg`, type: 'jpeg', quality: 70 });
};
// A fresh picture of the state after these moves, as after a reload in the middle of the task.
const after = (first, round, moves, extra = {}) => page.evaluate(([first, round, moves, extra]) => {
  window.__GA__.restore({ ...first, round, step: 'play', seq: [], held: null, n: 0, msg: null, events: [], ...extra });
  for (const move of moves) window.__GA__.step(move);
  window.__GA__.restore(window.__GA__.snapshot());
}, [first, round, moves, extra]);
// What the picture is made of: where everything is and what is in the hands.
const layout = () => page.evaluate(() => { const s = window.__GA__.state(), { things } = window.__day__.raw(); return JSON.stringify([s.held, s.tries, [...s.seq].sort(), Object.entries(things).map(([id, t]) => [id, t.root.visible, ...t.root.position.toArray().map((v) => Math.round(v * 50))])]); });
const pointOf = (id) => page.evaluate((id) => { const r = document.querySelector(`[data-ga-action="t-${id}"]`).getBoundingClientRect(), f = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; return f; }, id);
async function drags(n, first, round) {
  const q = await page.evaluate(() => { const q = window.GAME_RULES.variant(window.__GA__.state()); return { map: q.map, good: q.good, spots: q.spots }; });
  const movable = Object.keys(q.map), targets = q.spots.filter((id) => !movable.includes(id)), v = `${n} v${round + 1}`;
  const seen = new Set();
  let orders = 0;
  const look = async (label, wait) => { const key = await layout(); if (seen.has(key)) return; seen.add(key); await report(label, wait); };
  // Every order of placing: a picture at rest after each drop (one picture for orders that look the same).
  const walk = async (done) => {
    const left = q.good.filter((g) => !done.includes(g));
    for (const item of left) {
      const next = [...done, item], moves = next.flatMap((k) => [`t-${k}`, `t-${q.map[k]}`]);
      // Held, with everything before it in place.
      await after(first, round, moves.slice(0, -1));
      await page.waitForTimeout(40);
      await look(`${v} held-${next.join('+')}`, 500);
      if (left.length === 1) { orders++; return; }
      await after(first, round, moves);
      await page.waitForTimeout(40);
      await look(`${v} placed-${next.join('+')}`, 500);
      await walk(next);
    }
  };
  await walk([]);
  // Every thing that does not belong anywhere, and every thing dropped on a wrong place: after the first and before the last.
  for (const done of [[], q.good.slice(0, -1)]) {
    const before = done.flatMap((k) => [`t-${k}`, `t-${q.map[k]}`]);
    for (const item of movable.filter((k) => !done.includes(k))) {
      const wrong = targets.find((id) => id !== q.map[item]);
      if (!wrong) continue;
      await after(first, round, [...before, `t-${item}`]);
      await look(`${v} held-${item}-after-${done.length}`, 500);
      await after(first, round, [...before, `t-${item}`, `t-${wrong}`]);
      await look(`${v} wrong-${item}-after-${done.length}`, 900);
      await after(first, round, [...before, `t-${item}`, `t-${wrong}`, `t-${item}`, `t-${wrong}`]);
      await look(`${v} hint-${item}-after-${done.length}`, 900);
    }
  }
  // By hand: drag the first thing to nowhere and let go, then drag each one home without reloading.
  await after(first, round, []);
  await page.waitForTimeout(200);
  const a = await pointOf(q.good[0]);
  await page.mouse.move(a.x, a.y); await page.mouse.down(); // The finger goes towards the middle of the screen, where a child drags.
  await page.mouse.move(a.x + (w / 2 - a.x) * 0.35 + 30, a.y + (h * 0.6 - a.y) * 0.35, { steps: 6 });
  await report(`${v} dragging-${q.good[0]}`, 300);
  await page.mouse.move(6, h - 6, { steps: 4 }); await page.mouse.up();
  await page.waitForFunction(() => !window.__day__.busy());
  await report(`${v} dragged-back-${q.good[0]}`, 2600);
  await after(first, round, []);
  await page.waitForTimeout(200);
  for (const item of q.good.slice(0, -1)) {
    await page.locator(`[data-ga-action="t-${item}"]`).first().tap({ force: true });
    await page.waitForFunction(() => window.__GA__.state().held && !window.__day__.busy());
    await page.waitForTimeout(200);
    await page.locator(`[data-ga-action="t-${q.map[item]}"]`).first().tap({ force: true });
    await page.waitForFunction((item) => window.__GA__.state().seq.includes(item) && !window.__day__.busy(), item);
    await report(`${v} dropped-${item}`, 2600);
  }
  console.log(v, `orders seen: ${orders}, pictures at rest: ${seen.size}`);
}
for (let ti = 0; ti < to; ti++) {
  // Play on up to this task, as a child does, so that what earlier scenes left behind is still there.
  await page.evaluate((ti) => { let guard = 0; while (window.__GA__.state().ti < ti && guard++ < 200) { window.__GA__.step([...window.GAME_RULES.goodActions(window.__GA__.state())][0]); } }, ti);
  // Steps taken from here do not draw by themselves: draw the screen they led to.
  await page.evaluate(() => window.__GA__.restore(window.__GA__.snapshot()));
  await page.waitForTimeout(100);
  if (await page.evaluate(() => window.__GA__.state().step === 'demo')) {
    if (ti >= from) { await report(`${String(ti).padStart(2, '0')} demo-start`, 300); await page.waitForFunction(() => window.__day__.shown()); await report(`${String(ti).padStart(2, '0')} demo-end`); }
    await page.locator('[data-ga-action="go"]').tap();
  }
  if (ti < from) continue;
  await page.evaluate(() => document.querySelector('[data-ga-action="listen"]')?.click());
  const n = String(ti).padStart(2, '0');
  const first = await page.evaluate(() => structuredClone(window.__GA__.state()));
  for (const round of (process.env.ROUND ? [Number(process.env.ROUND)] : [0, 1, 2])) {
    await page.evaluate(([first, round]) => window.__GA__.restore({ ...first, round, step: 'play', seq: [], held: null, n: 0, hour: 7, min: 0, msg: null, events: [] }), [first, round]);
    await page.evaluate(() => document.querySelector('[data-ga-action="listen"]')?.click());
    await report(`${n} v${round + 1}`);
    // The result, at rest: what was put somewhere is still seen.
    await page.evaluate(() => { let guard = 0; while (window.__GA__.state().step === 'play' && guard++ < 120) window.__GA__.step([...window.GAME_RULES.goodActions(window.__GA__.state())][0]); window.__GA__.restore(window.__GA__.snapshot()); });
    await report(`${n} v${round + 1}-result`, 700);
    await page.evaluate(([first, round]) => window.__GA__.restore({ ...first, round, step: 'play', seq: [], held: null, n: 0, hour: 7, min: 0, msg: null, events: [] }), [first, round]);
    if (await page.evaluate(() => window.GAME_RULES.variant(window.__GA__.state()).type !== 'pairs')) continue;
    await drags(n, first, round);
  }
  await page.evaluate((first) => window.__GA__.restore(first), first);
}
console.log(`RESULT ${w}x${h} tasks ${from}-${to - 1}: ${failures} failures, ${errors.length} page errors ${errors.slice(0, 3).join(' | ')}`);
await browser.close();
process.exit(failures || errors.length ? 1 : 0);
