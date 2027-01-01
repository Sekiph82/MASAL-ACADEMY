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
  const tags = () => { const out = []; window.__day__.raw().scene.traverse((o) => { const p = o.geometry?.parameters; if (o.isMesh && p && Math.abs(p.width - 0.82) < 0.001 && Math.abs(p.height - 0.25) < 0.001) { let shown = true; for (let x = o; x; x = x.parent) if (!x.visible) shown = false; if (shown) out.push(o); } }); return out; };
  const R = window.GAME_RULES, state = window.__GA__.state(), t = R.task(state), q = R.variant(state), showing = state.step === 'demo';
  const { THREE, renderer, scene, camera, things, friend, you, place, clockFace, counter } = window.__day__.raw();
  const gl = renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, bad = [];
  const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  const snap = () => { renderer.render(scene, camera); const p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
  const differs = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 18;
  const drawable = []; scene.traverse((o) => { if (o.isMesh || o.isSprite || o.isLine || o.isPoints) drawable.push(o); });
  const full = snap();
  // Words and buttons that lie over the picture. The see-through touch areas are not counted.
  const boxes = [...document.querySelectorAll('#day .say, #day .tipcard, #day .top, #day .story, #day .sentence, #day button:not(.spot):not(.job)')]
    .filter((e) => !e.hidden && e.offsetParent !== null).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 4);
  const under = (x, y) => boxes.some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
  const check = (name, object) => {
    let shownByParents = true; for (let o = object; o; o = o.parent) if (!o.visible) shownByParents = false;
    let inScene = false; for (let o = object; o; o = o.parent) if (o === scene) inScene = true;
    if (!inScene || !shownByParents) { bad.push(`${name}: not drawn (${inScene ? 'hidden' : 'not in the scene'})`); return; }
    object.visible = false; const without = snap(); object.visible = true;
    const mine = new Set(); object.traverse((o) => mine.add(o));
    const others = drawable.filter((o) => !mine.has(o) && o.visible); others.forEach((o) => { o.visible = false; });
    const alone = snap(); object.visible = false; const empty = snap(); object.visible = true; others.forEach((o) => { o.visible = true; });
    let solo = 0, seen = 0, covered = 0, edge = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (!differs(alone, empty, i)) continue;
      solo++;
      if (x < 2 || x > W - 3 || y < 2 || y > H - 3) edge++;
      if (differs(full, without, i)) { seen++; if (under(x * innerWidth / W, (H - 1 - y) * innerHeight / H)) covered++; }
    }
    if (solo < 150) bad.push(`${name}: ${solo} pixels`);
    else if (edge > 4) bad.push(`${name}: cut by the edge of the screen (${edge} px)`);
    else if (seen / solo < 0.6) bad.push(`${name}: ${Math.round(100 * seen / solo)}% unhidden`);
    else if (covered / seen > 0.3) bad.push(`${name}: ${Math.round(100 * covered / seen)}% under words or buttons`);
  };
  // What must be there: everything laid out for this scene, its friends, and everybody the words name.
  const need = new Set(Object.keys(things).filter((id) => !id.startsWith('task:') && !things[id].painted));
  const list = showing ? (q.demo.scene.length ? q.demo.scene : []) : [...Object.keys(q.cast ?? {}), ...(q.extra ?? []), ...(R.SCENERY[q.say] ?? [])];
  for (const id of list) need.add(id);
  const words = (showing ? [q.demo.tr, q.demo.say] : [q.tr, q.say, ...Object.values(q.lines ?? {})]).join(' ');
  for (const [word, id] of [['Ece', 'ece'], ['Mert', 'mert'], ['Sam', 'sam'], ['Leo', 'leo'], ['Maya', 'maya'], ['Nora', 'nora'], ['Ali', 'ali'], ['Ms Demir', 'teacher'], ['Gül Hanım', 'gul']]) if (new RegExp(`(^|[^A-Za-zÇĞİÖŞÜçğıöşü])${word}($|[^A-Za-zÇĞİÖŞÜçğıöşü])`).test(words)) need.add(id);
  for (const id of need) {
    // The stepping signs make way for the goal once the path is walked.
    if (t.id === 'steps' && state.step === 'right') continue;
    if (id === q.who && !things[id]) { if (friend) check(id, friend.root); else bad.push(`${id}: not drawn`); }
    else if (things[id]) { if (!things[id].painted) check(id, things[id].root); }
    else bad.push(`${id}: not in the scene`);
  }
  if (friend) check(`speaker ${q.who}`, friend.root); else bad.push('no speaker');
  if (you) check('the child', you.root);
  if (clockFace.visible) check('clock', clockFace);
  if (counter?.group) check('pile', counter.group);
  // The desk and the bookshelf the cat sentences speak about. A wall shelf that only holds things is not named.
  if (t.id === 'cat') for (const [i, o] of place.children.filter((c) => c.userData.furniture && c.visible).entries()) check(`furniture ${i}`, o);
  // Name tags face the camera, and a carried thing never lies on one of them.
  const tagList = tags();
  const rect = (o) => { const b = new THREE.Box3(), part = new THREE.Box3(); o.traverse((m) => { if (m.isMesh && m.visible && !m.userData.patchy && !(m.material.transparent && m.geometry.type === 'PlaneGeometry' && m.rotation.x)) b.union(part.setFromObject(m)); }); const xs = [], ys = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) { const v = new THREE.Vector3(x, y, (b.min.z + b.max.z) / 2).project(camera); xs.push((v.x + 1) / 2 * W); ys.push((v.y + 1) / 2 * H); } return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  for (const tag of tagList) { const turn = tag.getWorldQuaternion(new THREE.Quaternion()).angleTo(camera.quaternion); if (turn > 0.05) bad.push(`name tag turned ${Math.round(turn * 57)} degrees from the camera`); }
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
    for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) { area++; if (differs(full, wall, (y * W + x) * 4)) hid++; }
    if (hid / area > 0.3) bad.push(`${id}: ${Math.round(100 * hid / area)}% of the painted place behind something`);
  }
  renderer.shadowMap.autoUpdate = auto; renderer.render(scene, camera);
  return { id: t.id, bad };
};

let failures = 0;
const report = async (label, wait = 900) => {
  await page.waitForTimeout(wait);
  const got = await page.evaluate(measure, / v\d-take-/.test(label));
  failures += got.bad.length;
  console.log(label, got.id, got.bad.length ? `FAIL ${got.bad.join(' | ')}` : 'ok');
  if (frames) await page.screenshot({ path: `${frames}/${w}-${label.replace(/ /g, '-')}-${got.id}.jpg`, type: 'jpeg', quality: 70 });
};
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
  for (const round of [0, 1]) {
    await page.evaluate(([first, round]) => window.__GA__.restore({ ...first, round, step: 'play', seq: [], held: null, n: 0, hour: 7, min: 0, msg: null, events: [] }), [first, round]);
    await page.evaluate(() => document.querySelector('[data-ga-action="listen"]')?.click());
    await report(`${n} v${round + 1}`);
    // The result, at rest: what was put somewhere is still seen.
    await page.evaluate(() => { let guard = 0; while (window.__GA__.state().step === 'play' && guard++ < 120) window.__GA__.step([...window.GAME_RULES.goodActions(window.__GA__.state())][0]); window.__GA__.restore(window.__GA__.snapshot()); });
    await report(`${n} v${round + 1}-result`, 700);
    await page.evaluate(([first, round]) => window.__GA__.restore({ ...first, round, step: 'play', seq: [], held: null, n: 0, hour: 7, min: 0, msg: null, events: [] }), [first, round]);
    // Every thing that can be carried is taken in turn: measured the moment it is in the hands, and at rest.
    const movable = await page.evaluate(() => { const q = window.GAME_RULES.variant(window.__GA__.state()); return q.type === 'pairs' ? Object.keys(q.map) : []; });
    for (const item of movable) {
      await page.evaluate(([first, round]) => window.__GA__.restore({ ...first, round, step: 'play', seq: [], held: null, n: 0, msg: null, events: [] }), [first, round]);
      await page.waitForTimeout(150);
      await page.locator(`[data-ga-action="t-${item}"]`).first().tap({ force: true });
      await page.waitForFunction(() => window.__GA__.state().held && !window.__day__.busy());
      await report(`${n} v${round + 1}-take-${item}`, 700);
      await report(`${n} v${round + 1}-carry-${item}`, 2600);
    }
  }
  await page.evaluate((first) => window.__GA__.restore(first), first);
}
console.log(`RESULT ${w}x${h} tasks ${from}-${to - 1}: ${failures} failures, ${errors.length} page errors ${errors.slice(0, 3).join(' | ')}`);
await browser.close();
process.exit(failures || errors.length ? 1 : 0);
