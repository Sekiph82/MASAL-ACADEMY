// Silent play-through by touch inside a stand-in of the MASAL shell:
//   node games/grade-06/G06-10-02/qa/smoke.mjs [shots-folder|-] [width x height, default 1400x876] [from-to]
// On a slow machine the match can be run in several calls, each a range of match steps, e.g. 0-9, 9-18, 18-27.
// Plays the whole match, makes the mistakes of the fast break, checks the greeting with a made-up name
// and opens a save of the first live build. With WRONG=1 every question is first answered wrongly: the reason
// must be said and nothing may move on.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.join(import.meta.dirname, '../../../..');
const shots = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null;
const [width, height] = (process.argv[3] || '1400x876').split('x').map(Number);
const [from, to] = process.argv[4] ? process.argv[4].split('-').map(Number) : [0, 99];
if (shots) fs.mkdirSync(shots, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.ogg': 'audio/ogg' };
const HOST = `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%}</style><iframe></iframe><script>
window.events=[];let seq=0;const f=document.querySelector('iframe');
addEventListener('message',(e)=>{if(e.data?.channel==='masal-sdk')events.push(e.data)});
window.send=(type,payload)=>f.contentWindow.postMessage({channel:'masal-sdk',v:1,gameId:'G06-10-02',seq:seq++,type,payload},location.origin);
f.src='/games/grade-06/G06-10-02/game/index.html?seed=2';</script>`;
const server = http.createServer((q, r) => {
  const url = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (url === '/host.html') { r.writeHead(200, { 'content-type': 'text/html' }); r.end(HOST); return; }
  fs.readFile(path.join(root, url), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(url)] || 'application/octet-stream' }); r.end(b); });
});
await new Promise((ok) => server.listen(0, ok));
// The laptop's graphics chip when it is there (headless all the same); SwiftShader with SOFT=1.
const gl = process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--enable-gpu'];
const browser = await chromium.launch({ args: ['--mute-audio', '--ignore-gpu-blocklist', ...gl] });
const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, serviceWorkers: 'block' });
const page = await context.newPage();
const problems = [];
page.on('pageerror', (e) => problems.push(e.message));
page.on('response', (r) => { if (r.status() === 404 && !r.url().endsWith('meb-oyun.js')) problems.push(`404 ${new URL(r.url()).pathname}`); });
page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('status of 404')) problems.push(m.text()); });

const started = Date.now();
await page.goto(`http://127.0.0.1:${server.address().port}/host.html`);
const game = () => page.frames()[1];
await page.waitForFunction(() => window.events.some((e) => e.type === 'ready'), null, { timeout: 60000 });
console.log(`open: ${Date.now() - started} ms`);
await page.evaluate(() => window.send('init', { locale: 'tr', muted: false, profile: { nickname: 'Deniz' } }));

const shot = async (name) => { if (shots) { await page.waitForTimeout(1100); await page.screenshot({ path: path.join(shots, `${width}-${name}.jpg`), type: "jpeg", quality: 82 }); } };
const read = () => game().evaluate(() => { const R = window.GAME_RULES, s = window.__GA__.state(); return { s, good: [...R.goodActions(s)], options: s.started && !s.over ? R.view(s).options : [], level: R.level(s).id.slice(-3), say: document.getElementById('say').textContent }; });
const tap = (id) => game().locator(`[data-ga-action="${id}"]`).tap({ timeout: 90000 });
// Every offered action must be a finger-sized target that nothing covers; the bubble must not scroll.
const layout = (options) => game().evaluate((options) => {
  const bad = options.flatMap((id) => {
    const el = document.querySelector(`[data-ga-action="${id}"]`);
    if (!el || el.hidden) return [`${id} missing`];
    const r = el.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    if (r.width < 48 || r.height < 48) return [`${id} ${Math.round(r.width)}x${Math.round(r.height)}`];
    return top === el || el.contains(top) ? [] : [`${id} covered by ${top?.dataset.gaAction || top?.id || top?.className} at ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`];
  });
  // no choice button may stand on a child
  for (const b of document.querySelectorAll('#acts button, #tools button')) {
    if (!b.getClientRects().length) continue;
    const r = b.getBoundingClientRect();
    for (const t of document.querySelectorAll('#hits .tag:not([hidden])')) {
      const q = t.getBoundingClientRect();
      if (q.right > r.left && q.left < r.right && q.bottom + 70 > r.top && q.top < r.bottom) bad.push(`${b.textContent} stands on player ${t.textContent}`);
    }
  }
  const bubble = document.getElementById('bubble');
  if (bubble.scrollHeight > bubble.clientHeight + 2) bad.push(`bubble text does not fit: ${bubble.textContent.length} letters`);
  return bad;
}, options);

await shot('00-start');
if (!(await read()).say.includes('Deniz')) problems.push('no greeting with the name at the start');
await tap('start');
const first = await game().evaluate(() => window.__perf());
const cdp = await context.newCDPSession(page);
await cdp.send('Performance.enable');
// Memory while playing: page counters of the browser and what the renderer holds.
async function memory(at) {
  const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  const r = await game().evaluate(() => window.__perf());
  console.log(`mem ${at}: heap ${Math.round(m.JSHeapUsedSize / 1e6)} MB, dom nodes ${m.Nodes}, listeners ${m.JSEventListeners}, documents ${m.Documents}, geometries ${r.geometries}, textures ${r.textures}`);
}
page.on('crash', () => { console.log(`PAGE CRASH after move ${moves} (${seen})`); process.exit(2); });
const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
const centre = async (selector, low = false) => { const b = await game().locator(selector).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height * (low ? 0.7 : 0.5) }; };
// The answer is made the way a child makes it: a finger drags the one who acts to the place; otherwise it taps.
async function answer(id, picture) {
  const actor = await game().evaluate((id) => { const s = window.__GA__.state(); if (!s.started || s.over) return null; const v = window.GAME_RULES.view(s); return v.from?.[id] || v.actors.find((a) => a !== id) || null; }, id);
  const grip = actor && await game().evaluate((actor) => { const el = document.querySelector('.grip[data-drag="' + actor + '"]'); return !!el && !el.hidden; }, actor);
  if (!grip) { if (picture) await shot(picture); const at = await centre('[data-ga-action="' + id + '"]'); if (process.env.TAP === 'locator') await tap(id); else { await touch('touchStart', at); await touch('touchEnd'); } return false; }
  const a = await centre('.grip[data-drag="' + actor + '"]'), b = await centre('[data-ga-action="' + id + '"]');
  await touch('touchStart', a);
  for (let i = 1; i <= 5; i += 1) await touch('touchMove', { x: a.x + (b.x - a.x) * i / 5, y: a.y + (b.y - a.y) * i / 5 });
  if (picture) await shot(picture);
  await touch('touchEnd');
  dragged += 1;
  return true;
}
let seen = '', moves = 0, dragged = 0, wrongs = 0;
const pictured = new Set(), frames = [];
await game().evaluate(() => { window.__frames = []; let last = performance.now(); const f = (t) => { window.__frames.push(t - last); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
const mistakes = new Set();
if (from) await game().evaluate((from) => {
  const R = window.GAME_RULES, save = window.__GA__.snapshot();
  for (const step of R.STEPS.slice(0, from)) save.completed[step.levelId] = [...new Set([...(save.completed[step.levelId] || []), step.phase])];
  [save.us, save.them] = R.scoreBefore(from); // the score the match table has at this step
  R.jumpTo(save, R.STEPS[from].li);
  Object.assign(save, { si: from });
  window.__GA__.restore(save);
}, from);
while (moves < 400) {
  const now = await read();
  if (now.s.finished) break;
  if (now.s.si >= to) break;
  const key = `${now.level}-${now.s.si}-${now.s.t}-${now.s.picks.length}`;
  await game().waitForFunction(() => !document.body.classList.contains('showing'), null, { timeout: 60000 }); // ERA's basket is watched first
  await page.waitForTimeout(700); // targets follow the children; judge them once they have arrived
  for (const bad of await layout(now.options)) problems.push(`${key}: ${bad}`);
  if (moves % 20 === 19) await memory(`${now.level} step ${now.s.si} move ${moves}`);
  if (`${now.level}-${now.s.si}` !== seen) { await memory(`${now.level} step ${now.s.si} move ${moves}`); seen = `${now.level}-${now.s.si}`; if (now.s.demo === 0) await shot(`${now.level}-teach`); }
  const graded = !now.s.over && now.s.started && now.s.demo === null;
  const picture = graded && !pictured.has(now.level) ? (pictured.add(now.level), `${now.level}-act`) : null;
  const before = await game().evaluate(() => window.__GA__.state().turn);
  const slip = process.env.WRONG && graded && !now.s.need && // a repeat is played right, or it would come back for ever
     now.options.find((o) => !now.good.includes(o));
  if (slip) {
    await answer(slip, null);
    await page.waitForTimeout(250);
    const after = await game().evaluate(() => ({ s: window.__GA__.state(), tone: document.getElementById('bubble').dataset.tone, say: document.getElementById('say').textContent }));
    if (after.s.picks.length !== now.s.picks.length || after.s.t !== now.s.t) problems.push(`${key}: the wrong answer ${slip} moved the play on`);
    if (after.tone !== 'error' || after.say.length < 15) problems.push(`${key}: no reason after the wrong answer ${slip} (${after.tone}: ${after.say})`);
    else wrongs += 1;
    await page.waitForTimeout(2100); // the mistake is played out and everybody goes back
    for (const bad of await layout(now.options)) problems.push(`${key} after a slip: ${bad}`);
  }
  await answer(now.s.over ? 'next' : now.good[0], picture);
  await page.waitForTimeout(120);
  if (await game().evaluate(() => window.__GA__.state().turn) === before) problems.push(`${key}: the answer ${now.good[0]} did nothing`);
  moves += 1;
}
const end = await read();
const last = await game().evaluate(() => window.__perf());
const times = (await game().evaluate(() => window.__frames)).slice(5).sort((a, b) => a - b);
if (times.length) console.log(`frame ms p50 ${times[times.length >> 1].toFixed(1)} p95 ${times[Math.floor(times.length * 0.95)].toFixed(1)}, drags ${dragged}`);
console.log(`memory at start ${JSON.stringify(first)}, at end ${JSON.stringify(last)}`);
if (last.geometries > first.geometries + 250) problems.push('geometry keeps growing');
if (to > 40 && !end.s.finished) problems.push('match not finished');
if (to > 40 && !end.say.includes('Deniz')) problems.push('no name at the end');
await shot('zz-end');
const events = await page.evaluate(() => window.events);
if (JSON.stringify(events).includes('Deniz')) problems.push('the name left the game in an event');
const count = (type) => events.filter((e) => e.type === type).length;
console.log(`wrong answers explained ${wrongs}`);
console.log(`moves ${moves}, score ${end.s.us}-${end.s.them}, level_completed ${count('level_completed')}, attempts ${count('attempt')}, saves ${count('save')}, game_completed ${count('game_completed')}`);

// A save of the first live build (inside L07) opens where it was.
const old = JSON.parse(fs.readFileSync(path.join(root, 'tests/unit/games/G06-10-02.live-saves.json'), 'utf8')).find((s) => s.levelId.endsWith('L07'));
await page.reload();
await page.waitForFunction(() => window.events.some((e) => e.type === 'ready'), null, { timeout: 60000 });
await page.evaluate((savedSnapshot) => window.send('init', { locale: 'tr', muted: true, savedSnapshot, profile: { nickname: 'Deniz' } }), old);
await page.waitForTimeout(600);
const back = await read();
if (back.level !== 'L07' || !back.s.completed['G06-10-02-L06']) problems.push(`live save opened at ${back.level}`);
await shot('zz-old-save');
await tap('start');
if ((await read()).level !== 'L07') problems.push('live save did not continue');

console.log(problems.length ? `PROBLEMS:\n${[...new Set(problems)].join('\n')}` : 'OK');
await browser.close();
server.close();
process.exitCode = problems.length ? 1 : 0;
