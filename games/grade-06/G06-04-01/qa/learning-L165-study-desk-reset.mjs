import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(new URL('../source/package.json', import.meta.url));
const puppeteer = require('puppeteer-core');
const gameRoot = resolve(fileURLToPath(new URL('../game/', import.meta.url)));
const qaDir = fileURLToPath(new URL('.', import.meta.url));
const mime = new Map([['.html','text/html; charset=utf-8'],['.js','text/javascript; charset=utf-8'],['.css','text/css; charset=utf-8'],['.png','image/png'],['.svg','image/svg+xml'],['.wav','audio/wav'],['.woff2','font/woff2']]);
const server = createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
  if (pathname === '/') pathname = '/index.html';
  const file = resolve(gameRoot, `.${pathname}`);
  if (!(file === gameRoot || file.startsWith(`${gameRoot}${sep}`)) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': mime.get(extname(file).toLowerCase()) || 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(res);
});
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });

async function tapSlot(page, index, input) {
  const point = await page.evaluate((slot) => {
    const target = window.__ctx.interactables.find((item) => item.id === `school-group-work-slot-${slot + 1}`);
    if (!target || target.disabled) throw new Error(`Unavailable L165 desk target ${slot + 1}`);
    target.object.updateWorldMatrix(true, false);
    const p = target.object.getWorldPosition(new window.__ctx.THREE.Vector3()).project(window.__ctx.camera);
    const r = window.__ctx.renderer.domElement.getBoundingClientRect();
    return { x: r.left + (p.x + 1) * r.width / 2, y: r.top + (1 - p.y) * r.height / 2, z: p.z, inside: p.x >= -0.94 && p.x <= 0.94 && p.y >= -0.88 && p.y <= 0.88 };
  }, index);
  assert.ok(point.z > -1 && point.z < 1 && point.inside, `L165 board target visible: ${JSON.stringify(point)}`);
  if (input === 'touch') await page.touchscreen.tap(point.x, point.y);
  else { await page.mouse.move(point.x, point.y); await page.mouse.click(point.x, point.y); }
}

async function run(input) {
  const page = await browser.newPage();
  page.setDefaultTimeout(12000);
  await page.setViewport({ width: 1400, height: 876, deviceScaleFactor: 1, isMobile: input === 'touch', hasTouch: input === 'touch' });
  await page.evaluateOnNewDocument(() => {
    let current;
    window.__ERA_EVENTS__ = [];
    Object.defineProperty(window, 'MasalBridge', { configurable: true, get: () => current, set: (bridge) => {
      const emit = bridge.emit;
      bridge.emit = (type, payload) => { window.__ERA_EVENTS__.push({ type, payload }); if (type === 'ready') window.__REGISTERED_LEVEL_IDS__ = payload.levelIds; return emit(type, payload); };
      current = bridge;
    } });
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/?q=low`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__APP_READY__);
  assert.ok((await page.evaluate(() => window.__REGISTERED_LEVEL_IDS__ || [])).includes('G06-04-01-L165'), 'L165 is registered with the host');
  if (input === 'touch') {
    const box = await page.$eval('[data-action="start"]', (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await page.touchscreen.tap(box.x, box.y);
  } else await page.click('[data-action="start"]');
  await page.waitForFunction(() => window.__ctx.game.state.started && !window.__ctx.game.ui.introOpen);
  await page.evaluate(() => { const snapshot = window.__GA__.snapshot(); window.__GA__.restore({ ...snapshot, stage: 'school-study-ready', turn: Math.max(snapshot.turn, 50000), listeningMistakes: 0 }); window.__ctx.setLessonLocation('classroom'); });
  await page.waitForFunction(() => window.__GA__.state().stage === 'school-study-ready' && window.__ctx.interactables.some((item) => item.id === 'school-group-work-slot-1' && !item.disabled));
  await page.screenshot({ path: `${qaDir}/level-L165-study-desk-ready-1400x876.png` });

  await tapSlot(page, 0, input); await page.waitForFunction(() => window.__GA__.state().stage === 'school-study-guided-read');
  await tapSlot(page, 1, input); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1); assert.match(await page.$eval('.lesson-panel', (el) => el.textContent), /Books still cover the work area/i);
  await tapSlot(page, 0, input); await page.waitForFunction(() => window.__GA__.state().stage === 'school-study-guided-books');
  const booksInOrganiser = await page.evaluate(() => {
    const desk = window.__ctx.classroomRoot.getObjectByName('student-desk-1');
    const book = window.__ctx.classroomRoot.getObjectByName('activity-book-cover-1');
    const pages = window.__ctx.classroomRoot.getObjectByName('activity-book-pages-1');
    return { bookX: book.position.x, bookY: book.position.y, pagesY: pages.position.y, tray: !!desk.getObjectByName('study-reset-organiser-tray-base') };
  });
  assert.ok(booksInOrganiser.tray && Math.abs(booksInOrganiser.bookX + 0.30) < 0.01 && booksInOrganiser.bookY > 0.88 && booksInOrganiser.pagesY > booksInOrganiser.bookY, `Books settle into visible organiser tray: ${JSON.stringify(booksInOrganiser)}`);
  await tapSlot(page, 1, input); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 2);
  await tapSlot(page, 0, input); await page.waitForFunction(() => window.__GA__.state().stage === 'school-study-guided-pencils');
  const pencilInCup = await page.evaluate(() => ({ pencilY: window.__ctx.classroomRoot.getObjectByName('pencil-1').position.y, pencilRotation: window.__ctx.classroomRoot.getObjectByName('pencil-1').rotation.z, cupVisible: window.__ctx.classroomRoot.getObjectByName('study-reset-pencil-cup').visible }));
  assert.ok(pencilInCup.cupVisible && pencilInCup.pencilY > 0.95 && Math.abs(pencilInCup.pencilRotation - Math.PI / 2) < 0.01, `Pencil is placed upright into visible cup: ${JSON.stringify(pencilInCup)}`);
  await tapSlot(page, 1, input); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 3);
  await tapSlot(page, 0, input); await page.waitForFunction(() => window.__GA__.state().stage === 'school-study-guided-complete');
  const next = await page.waitForSelector('[data-ga-action="start-visitor-map-desk-reset"]', { visible: true });
  const nextBox = await next.boundingBox();
  if (input === 'touch') await page.touchscreen.tap(nextBox.x + nextBox.width / 2, nextBox.y + nextBox.height / 2);
  else await page.mouse.click(nextBox.x + nextBox.width / 2, nextBox.y + nextBox.height / 2);
  await page.waitForFunction(() => window.__GA__.state().stage === 'school-study-transfer-ready' && window.__GA__.state().listeningMistakes === 0);
  await tapSlot(page, 0, input); await page.waitForFunction(() => window.__GA__.state().stage === 'school-study-transfer-read');
  if (input === 'touch') { await tapSlot(page, 1, input); await page.waitForFunction(() => window.__GA__.state().listeningMistakes === 1); assert.match(await page.$eval('.lesson-panel', (el) => el.textContent), /map is needed now/i); }
  await tapSlot(page, 0, input); await page.waitForFunction(() => window.__GA__.state().stage === 'school-study-transfer-map');
  await tapSlot(page, 0, input); await page.waitForFunction(() => window.__GA__.state().stage === 'school-study-transfer-supplies');
  await tapSlot(page, 0, input); await page.waitForFunction(() => window.__GA__.state().stage === 'school-study-transfer-complete');
  const clearedDeskProps = await page.evaluate(() => ['question-card-2','activity-book-cover-2','activity-book-pages-2','pencil-2','responsibility-books-on-desk'].map((name) => ({ name, visible: window.__ctx.classroomRoot.getObjectByName(name)?.visible ?? false })));
  assert.ok(clearedDeskProps.every((item) => !item.visible), `Visitor transfer leaves the work zone clear: ${JSON.stringify(clearedDeskProps)}`);
  await page.screenshot({ path: `${qaDir}/level-L165-study-desk-transfer-complete-1400x876.png` });
  const events = await page.evaluate(() => window.__ERA_EVENTS__);
  const independentCorrect = input === 'touch' ? 0 : 3;
  assert.ok(events.some((e) => e.type === 'level_completed' && e.payload?.levelId === 'G06-04-01-L165' && e.payload?.phase === 'guided' && e.payload?.tasksIndependentCorrect === 0));
  assert.ok(events.some((e) => e.type === 'level_completed' && e.payload?.levelId === 'G06-04-01-L165' && e.payload?.phase === 'independent' && e.payload?.tasksIndependentCorrect === independentCorrect));
  assert.deepEqual(errors, []);
  await page.close();
  return { input, guidedRepairs: 3, newAudienceTransfer: true, independentEvidence: independentCorrect, errors };
}

try {
  await new Promise((resolveListen, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolveListen); });
  const results = [await run('mouse'), await run('touch')];
  const direct = await browser.newPage();
  direct.setDefaultTimeout(12000);
  const base = `http://127.0.0.1:${server.address().port}`;
  await direct.goto(base, { waitUntil: 'domcontentloaded' });
  await direct.setContent(`<iframe id="game" title="ERA L165 study desk" src="${base}/?q=low" style="width:100vw;height:100vh;border:0"></iframe>`);
  await direct.waitForFunction(() => document.querySelector('#game')?.contentWindow?.__APP_READY__);
  await direct.evaluate(() => {
    window.__ERA_EVENTS__ = [];
    window.addEventListener('message', (event) => { if (event.data?.channel === 'masal-sdk') window.__ERA_EVENTS__.push(event.data); });
    document.querySelector('#game').contentWindow.postMessage({ channel: 'masal-sdk', v: 1, gameId: 'G06-04-01', seq: 0, type: 'init', payload: { savedSnapshot: null, startLevelId: 'G06-04-01-L165', muted: true } }, location.origin);
  });
  const frame = direct.frames().find((candidate) => candidate !== direct.mainFrame());
  await frame.waitForFunction(() => window.__GA__.state().stage === 'school-study-ready' && window.__ctx.game.state.started);
  await direct.waitForFunction(() => window.__ERA_EVENTS__.some((event) => event.type === 'level_started' && event.payload?.levelId === 'G06-04-01-L165' && event.payload?.phase === 'guided'));
  await direct.close();
  console.log(JSON.stringify({ pass: true, level: 'G06-04-01-L165', directSdkStart: true, results }));
} finally {
  await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
