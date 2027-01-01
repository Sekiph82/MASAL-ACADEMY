// Saves made by every earlier build, at every task and step, are opened in the game as it is now and really drawn.
// Then the task is played to its end from there. Run through the browser queue: node qa/oldsaves.mjs [part] [parts]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..', '..', '..'), game = join(here, '..', 'game');
const { chromium } = createRequire(join(root, 'package.json'))('playwright');
const [part = 0, parts = 1] = process.argv.slice(2).map(Number);
const path = 'games/grade-06/G06-04-01/game/rules.js';
const git = (c) => execSync(`git ${c}`, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).toString();
const load = (src) => { const w = {}; new Function('window', src)(w); return w.GAME_RULES; };

const saves = new Map(), builds = [];
for (const commit of git(`log --format=%h -- ${path}`).trim().split('\n')) {
  let old, s;
  try { old = load(git(`show ${commit}:${path}`)); s = old.init(); if (!/^day\d/.test(s.v)) continue; } catch { continue; }
  let made = 0;
  const keep = (state) => {
    const saved = structuredClone(state); delete saved.events;
    const key = JSON.stringify([saved.v, saved.ti, saved.round, saved.step, Math.min(saved.tries ?? 0, 2), saved.seq, saved.held, saved.n > 0, saved.done, saved.out]);
    if (!saves.has(key)) { saves.set(key, { commit, saved }); made++; }
  };
  for (const round of [0, 1]) {
    s = old.init(); keep(s);
    try {
      old.apply(s, { id: 'start' }); s.round = round;
      for (let i = 0; i < 900 && !s.done; i++) {
        keep(s);
        // One step off the straight way from every screen: wrong taps, other orders, things in the hands.
        for (const a of old.actions(s).slice(0, 12)) { const other = structuredClone(s); try { old.apply(other, { id: a.id }); keep(other); } catch { /* not offered */ } }
        old.apply(s, { id: old.solve(structuredClone(s))[0] });
      }
      keep(s);
    } catch (e) { console.log(commit, 'walk stopped', e.message); }
  }
  builds.push(`${commit}:${s.v}:${made}`);
}
const all = [...saves.values()].filter((_, i) => i % parts === part);
console.log(`builds ${builds.join(' ')}; part ${part}/${parts}: ${all.length} of ${saves.size} saves`);

const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', ogg: 'audio/ogg', wav: 'audio/wav', mp3: 'audio/mpeg' };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 560 }, hasTouch: true, isMobile: true })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.route('http://mda.test/**', (route) => {
  const p = decodeURIComponent(new URL(route.request().url()).pathname).slice(1) || 'index.html';
  const file = join(game, p);
  if (!existsSync(file)) return route.fulfill({ status: 404, body: '' });
  route.fulfill({ status: 200, contentType: types[file.split('.').pop()] ?? 'application/octet-stream', body: readFileSync(file) });
});
await page.addInitScript(() => { window.speechSynthesis && Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [], speak() {}, cancel() {}, addEventListener() {} } }); });
page.setDefaultTimeout(200000);
await page.goto('http://mda.test/index.html?q=low');
await page.waitForFunction(() => window.__APP_READY__);
const bad = [];
for (const [i, { commit, saved }] of all.entries()) {
  const before = errors.length;
  const what = await page.evaluate(async (saved) => {
    const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const api = window.__GA__, R = window.GAME_RULES;
    try {
      window.__day__.load(structuredClone(saved)); await frames();
      let s = api.state();
      const ti = s.ti;
      // What the screen offers: a way on.
      if (!s.done && !document.querySelector('#day [data-ga-action]:not([hidden])')) return 'nothing to press';
      for (let guard = 0; !s.done && s.ti === ti && guard < 80; guard++) {
        const good = [...R.goodActions(s)][0];
        if (!good || !R.actions(s).some((a) => a.id === good)) return `${s.step}: ${good} is not offered`;
        api.step(good); s = api.state();
      }
      if (!s.done && s.ti === ti) return 'stuck';
      api.restore(api.snapshot()); await frames();
      return '';
    } catch (e) { return String(e.message || e); }
  }, saved);
  const fresh = errors.slice(before);
  if (what || fresh.length) bad.push(`${commit} ${saved.v} ti ${saved.ti} ${saved.step} seq [${saved.seq}]: ${what} ${fresh[0] ?? ''}`);
}
console.log(bad.slice(0, 40).join('\n'));
console.log(`RESULT old saves part ${part}/${parts}: ${all.length} opened, ${bad.length} bad`);
await browser.close();
process.exit(bad.length ? 1 : 0);
