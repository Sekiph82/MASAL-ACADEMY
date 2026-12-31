// Scripted play-through by touch: node games/grade-06/G06-10-02/qa/smoke.mjs [shots-folder|-] [parts, e.g. 1,5]
// Plays every step from first to last, one mistake with its mirrored repeat, and opens saves of the live build.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.join(import.meta.dirname, '../../../..');
const shots = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null;
const parts = process.argv[3]?.split(',').map(Number) ?? [1, 2, 3, 4, 5];
const on = (part) => parts.includes(part);
if (shots) fs.mkdirSync(shots, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const server = http.createServer((q, r) => {
  const file = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  fs.readFile(file, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); r.end(b); });
});
await new Promise((ok) => server.listen(0, ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const NEW = `${origin}/games/grade-06/G06-10-02/game/index.html`;
const LIVE = `${origin}/yerel/codex-canli/G06-10-02/game/index.html`;

const DRIBBLE = { 'G06-10-02-L02': ['mid-left', 'middle-a', 'middle-b', 'middle-c', 'middle-d', 'east-center', 'target'],
  'G06-10-02-L03': ['mid-left', 'mid-pressure-low', 'south-c', 'south-d', 'south-e', 'south-f', 'east-low', 'target'] };

// The next right tap, read from the board state. Returns a CSS selector.
function nextTap(routes) {
  const ga = window.__GA__, s = ga.snapshot(), shown = (id) => !document.getElementById(id).hidden;
  if (shown('opening')) return '#start';
  if (shown('complete')) return '#next-level';
  if (s.levelId.endsWith('L11')) return ga.fastBreakTap();
  const player = (id) => `#players [data-player="${id}"] .athlete-hit`;
  const reason = document.getElementById('reason-check');
  if (!ga.answer && !reason.hidden && s.stage.includes('reason')) return '#reason-check [data-reason="safe"]'; // the live build
  if (!ga.answer && s.stage === 'help-reason') {
    const [helper, back] = s.phase === 'independent' ? ['opponent-2', 'opponent-1'] : ['opponent-4', 'opponent-5'];
    if (!s.helpEvidence.helper) return `#defenders [data-player="${helper}"] .athlete-halo`;
    if (!s.helpEvidence.recovery) return `#defenders [data-player="${back}"] .athlete-halo`;
    const box = document.getElementById('help-reason-text');
    if (box.value.length < 12) { box.value = 'yardım savunması geldi ve geri döndü'; box.dispatchEvent(new Event('input')); }
    return '#help-submit-reason';
  }
  const answer = ga.answer?.();
  if (answer) return answer.startsWith('player') ? player(answer) : `#defenders [data-player="${answer}"] .athlete-hit`;
  const stage = s.stage, level = s.levelId.slice(-3);
  if (stage === 'complete' || /(^execute|-apply)$/.test(stage) || stage === 'review-model' || stage === 'safety-model-result') return '#next';
  if (stage === 'receiver') return player('player-2');
  if (stage === 'space') return '[data-zone="open"] circle';
  if (stage === 'dribble') {
    const holder = s.players.find((p) => p.role === 'holder');
    const cells = window.GAME_RULES.DRIBBLE_CELLS;
    const at = routes[s.levelId].findIndex((id) => { const c = cells.find((x) => x.id === id); return c.x === holder.x && c.y === holder.y; });
    return `[data-cell="${routes[s.levelId][at + 1]}"] .dribble-hit`;
  }
  if (stage === 'screen-place') return s.phase === 'independent' ? '[data-screen="screen-transfer"] circle' : '[data-screen="screen-window"] circle';
  if (stage === 'cut-route') return '[data-screen-cut] circle';
  if (stage === 'pass') return player('player-3');
  if (stage === 'shot-choice') return `[data-shot-window="${s.phase === 'independent' ? 'low' : 'high'}"] circle`;
  if (stage === 'safety-model') return '[data-hazard="example-equipment"] .hazard-hit';
  if (stage === 'safety-model-action') return '[data-safety-action="move-equipment"]';
  if (stage === 'safety-inspect') return `[data-hazard="${s.safetyHazards.find((h) => h.status === 'open').id}"] .hazard-hit`;
  if (stage === 'safety-response') return s.selectedHazardId === 'wet-floor' ? '[data-safety-action="close-area"]' : '[data-safety-action="move-equipment"]';
  if (stage === 'safety-reason') return `[data-safety-reason="${s.safetyReasonsGiven.includes('equipment') ? 'wet-notify' : 'equipment-clear'}"]`;
  if (stage === 'review-compare') return '[data-review-plan="flawed"] circle';
  if (stage === 'review-evidence') return '[data-ga-action="review-defender-opponent-3"]';
  if (stage === 'review-repair') return player('player-2');
  if (stage === 'review-space') return '[data-zone="open"] circle';
  if (stage === 'move-position') return s.selectedPlayerId ? '[data-move-target="open-lane"] circle' : player('player-4');
  if (stage === 'move-receiver') return player('player-4');
  if (stage === 'help-read') return '[data-help-action="advance"]';
  if (stage === 'help-window') return '[data-help-action="cut"]';
  if (stage === 'help-pass') return '[data-help-action="apply-pass"]';
  return `no-move-for-${level}-${stage}`;
}

const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const problems = [];
async function open(url, size = { width: 1400, height: 876 }) {
  const context = await browser.newContext({ viewport: size, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`${url.includes('yerel') ? 'live' : 'new'}: ${e.message}`));
  await page.goto(url);
  await page.locator('#start').waitFor();
  return page;
}
const state = (page) => page.evaluate(() => { const s = window.__GA__.snapshot(); const fb = s.levelId.endsWith('L11') && s.stage === 'complete'; return { key: `${s.levelId.slice(-3)}:${s.phase}`, stage: s.stage, variant: s.variant ?? 0, hidden: fb || !document.getElementById('complete').hidden, done: s.done }; });
// Taps until `stop` is true; fails when a tap changes nothing for too long.
async function play(page, stop, onStep) {
  let seen = '';
  for (let i = 0; i < 600; i += 1) {
    await page.waitForFunction(() => !window.__GA__.snapshot().stage.endsWith('running'), null, { timeout: 60000 });
    const now = await state(page);
    if (await stop(now)) return now;
    const key = `${now.key}#${now.variant}`;
    if (key !== seen) { seen = key; await onStep?.(now); }
    const selector = await page.evaluate(nextTap, DRIBBLE);
    try { await page.locator(selector).first().tap({ timeout: 30000 }); } catch (e) { throw new Error(`cannot tap ${selector} at ${now.key} ${now.stage} variant ${now.variant}: ${e.message.split('\n').slice(0, 12).join(' | ')}`); }
    await page.waitForTimeout(40);
  }
  throw new Error(`stuck at ${JSON.stringify(await state(page))}`);
}
const lastStep = (page) => page.evaluate(() => { const steps = window.GAME_RULES.STEPS, last = steps[steps.length - 1]; return `${last.levelId.slice(-3)}:${last.phase}`; });

try {
  // 1. The whole path, clean, at the two sizes.
  for (const size of on(1) ? [{ width: 1400, height: 876 }, { width: 1280, height: 560 }] : []) {
    const page = await open(NEW, size);
    const last = await lastStep(page);
    const reached = [];
    await play(page, (now) => now.hidden && now.key === last, async (now) => {
      reached.push(now.key);
      if (now.variant) problems.push(`repeat without a mistake at ${now.key}`);
      if (shots) await page.screenshot({ path: path.join(shots, `${size.width}-${String(reached.length).padStart(2, '0')}-${now.key.replace(':', '-')}.png`) });
    });
    if (shots) await page.screenshot({ path: path.join(shots, `${size.width}-99-end.png`) });
    console.log(`${size.width}x${size.height}: ${reached.length} steps: ${reached.join(' ')}`);
    // Play the match again: the first level must come back whole after all the others.
    await page.locator('#fb-next').tap();
    await play(page, (now) => now.key.startsWith('L02'));
    await page.context().close();
  }
  // 2. Every step again in its mirrored layouts (the repeat a mistake leads to).
  for (const variant of on(2) ? [1, 2, 3] : []) {
    const page = await open(NEW);
    await page.locator('#start').tap();
    const steps = await page.evaluate(() => window.GAME_RULES.STEPS);
    for (const [index, step] of steps.entries()) {
      const snapshot = await page.evaluate(({ step, variant }) => { window.__GA__.startStep(step, variant); return window.__GA__.snapshot(); }, { step, variant });
      if (snapshot.variant !== variant) problems.push(`variant not set at ${step.levelId}`);
      const key = `${step.levelId.slice(-3)}:${step.phase}`;
      await play(page, (now) => now.hidden && now.key === key, async () => {
        if (shots && variant === 3) await page.screenshot({ path: path.join(shots, `mirror-${String(index + 1).padStart(2, '0')}-${key.replace(':', '-')}.png`) });
      });
    }
    console.log(`variant ${variant}: all ${steps.length} steps solved by touch`);
    await page.context().close();
  }
  // 3. A mistake brings the same step back in a new layout, then the path goes on.
  if (on(3)) {
    const page = await open(NEW);
    await page.locator('#start').tap();
    await page.locator('#players [data-player="player-3"] .athlete-hit').tap(); // covered team-mate
    await play(page, (now) => now.hidden);
    const label = await page.locator('#next-level').innerText();
    await page.locator('#next-level').tap();
    const again = await state(page);
    console.log(`after a mistake: "${label.trim()}" -> ${again.key} variant ${again.variant}`);
    if (again.key !== 'L01:guided' || again.variant !== 1) problems.push('a mistake did not bring a new layout');
    await play(page, (now) => now.hidden);
    await page.locator('#next-level').tap();
    if ((await state(page)).key !== 'L02:guided') problems.push('clean repeat did not go on');
    await page.context().close();
  }
  // 4. Saves made by the build that is live now still open and can be finished.
  // 5. L11: every mistake shows on the court with its reason, the play restarts, and a save in the middle reopens.
  if (on(5)) {
    for (const size of [{ width: 1400, height: 876 }, { width: 1280, height: 560 }]) {
      for (const variant of [0, 1, 2]) {
        const page = await open(NEW, size);
        await page.locator('#start').tap();
        await page.evaluate((variant) => window.__GA__.startStep({ levelId: 'G06-10-02-L11', phase: 'guided' }, variant), variant);
        const shot = async (name) => { if (shots) await page.screenshot({ path: path.join(shots, `fb-${size.width}-v${variant}-${name}.png`) }); };
        const stageIs = (stage) => page.waitForFunction((stage) => window.__GA__.snapshot().stage === stage, stage, { timeout: 30000 });
        const right = async () => page.locator(await page.evaluate(() => window.__GA__.fastBreakTap())).first().tap({ timeout: 30000 });
        const player = (id) => page.locator(`#hall-hits [data-ga-action="fb-player-${id}"]`).tap({ timeout: 8000 });
        const lane = (id) => page.locator(`#hall-hits [data-ga-action="fb-lane-${id}"]`).tap({ timeout: 8000, position: { x: 30, y: 20 } });
        const said = async (name) => { const text = await page.locator('#bubble-text').innerText().catch(() => ''); console.log(`L11 v${variant} ${size.width} ${name}: ${text.replace(/\s+/g, ' ')}`); };
        await shot('1-find');
        await right(); await stageIs('fb-lanes'); await shot('2-lanes');
        await lane('mid'); await lane('mid'); await page.waitForTimeout(900); await shot('3-same-lane'); await stageIs('fb-lanes'); await said('same lane');
        await lane('mid'); await lane('top'); await lane('bottom'); await stageIs('fb-drive'); await shot('4-drive');
        const mates = (await page.evaluate(() => window.__GA__.actions().map((a) => a.id))).filter((id) => id.startsWith('fb-player-')).map((id) => id.slice(10));
        await player(mates[0]); await page.waitForTimeout(900); await shot('5-early'); await stageIs('fb-drive'); await said('early');
        await page.locator('#fb-shot').tap(); await page.waitForTimeout(900); await shot('6-forced'); await stageIs('fb-drive'); await said('forced shot');
        await right(); await right(); await shot('7-committed');
        await page.locator('#fb-advance').tap(); await page.waitForTimeout(900); await shot('8-late'); await stageIs('fb-drive'); await said('late');
        await right(); await right();
        const saved = await page.evaluate(() => window.__GA__.snapshot());
        const good = await page.evaluate(() => window.__GA__.fastBreakTap());
        const covered = mates.find((id) => !good.includes(id));
        await player(covered); await page.waitForTimeout(900); await shot('9-covered'); await stageIs('fb-drive'); await said('covered');
        await page.reload(); await page.locator('#start').waitFor();
        await page.evaluate((saved) => window.__GA__.restore(saved), saved);
        if ((await state(page)).stage !== 'fb-drive') problems.push('L11 save did not reopen in the drive');
        await right(); await stageIs('fb-finish'); await shot('10-finish');
        await right(); await stageIs('complete'); await shot('11-goal');
        await page.context().close();
      }
    }
  }
  if (on(4) && fs.existsSync(path.join(root, 'yerel/codex-canli/G06-10-02/game/index.html'))) {
    const live = await open(LIVE);
    const saves = [];
    // One save for every level/phase/stage the live build can produce.
    const collect = async () => {
      const snapshot = await live.evaluate(() => window.__GA__.snapshot());
      const key = `${snapshot.levelId}:${snapshot.phase}:${snapshot.stage}`;
      if (!saves.some((x) => x.key === key)) saves.push({ key, snapshot });
    };
    await play(live, async (now) => { await collect(); return now.hidden && now.key === 'L09:guided'; });
    // Live L10 cannot be reached by playing (the bug), only from a host start; rebuild that state here.
    const ok = await live.evaluate(() => {
      const s = window.__GA__.snapshot();
      return window.__GA__.restore({ ...s, levelId: 'G06-10-02-L10', phase: 'guided', stage: 'help-read', done: false, helpMoment: 'before', players: window.GAME_RULES.HELP_GUIDED_PLAYERS.map((p) => ({ ...p })), selectedPlayerId: null, selectedZoneId: null });
    });
    if (!ok) problems.push('could not set up the live L10 state');
    await play(live, async (now) => { await collect(); return now.hidden && now.key === 'L10:independent'; });
    await live.context().close();
    const page = await open(NEW);
    let opened = 0;
    for (const { key, snapshot } of saves) {
      const ok = await page.evaluate((s) => window.__GA__.restore(s), snapshot);
      if (!ok) { problems.push(`live save does not open: ${key}`); continue; }
      opened += 1;
      try { await play(page, (now) => now.hidden); } catch (e) { problems.push(`live save ${key}: ${e.message}`); }
    }
    console.log(`live saves: ${opened}/${saves.length} opened and finished (${saves.map((s) => s.key.replaceAll('G06-10-02-', '')).join(', ')})`);
    await page.context().close();
  }
} catch (error) {
  problems.push(error.message);
} finally {
  await browser.close();
  server.close();
}
console.log(problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'OK');
process.exit(problems.length ? 1 : 0);
