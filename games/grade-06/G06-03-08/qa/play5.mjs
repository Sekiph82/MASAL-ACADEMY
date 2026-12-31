// plays the packaged game and saves frames
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = 'C:/Users/sekip/Desktop/MASAL-ACADEMY';
const dir = `${root}/games/grade-06/G06-03-08/game`;
const out = `${root}/games/grade-06/G06-03-08/qa/shots`; mkdirSync(out, { recursive: true });
const { chromium } = await import(pathToFileURL(`${root}/node_modules/@playwright/test/index.mjs`).href);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  let p = normalize(join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const [W, H] = (process.argv[2] || '1280x560').split('x').map(Number);
const wanted = (process.argv[3] || '1,2,3').split(',').map(Number);
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, hasTouch: true });
page.on('pageerror', (e) => console.log('pageerror', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
page.on('response', (r) => { if (r.status() >= 400) console.log('http', r.status(), r.url()); });
await page.addInitScript(() => { window.speechSynthesis && (window.speechSynthesis.speak = () => {}); });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1`);
await page.waitForFunction(() => window.__GA__ && document.querySelector('.plan-card'), null, { timeout: 90000 });
const shot = async (name) => { await page.waitForTimeout(1600); await page.screenshot({ path: `${out}/${W}-${name}.png` }); };
const problems = () => page.evaluate(() => {
  const out = [];
  const c = document.querySelector('.plan-card');
  if (c && c.scrollHeight > c.clientHeight + 2) out.push(`card scrolls ${c.scrollHeight}>${c.clientHeight}`);
  const els = [...document.querySelectorAll('[data-ga-action]')].filter((e) => e.checkVisibility());
  for (const e of els) {
    const b = e.getBoundingClientRect();
    if (Math.min(b.width, b.height) < 47.5) out.push(`small ${e.dataset.gaAction} ${Math.round(b.width)}x${Math.round(b.height)}`);
    if (b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight) out.push(`off ${e.dataset.gaAction}`);
    const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    if (hit && !e.contains(hit)) out.push(`covered ${e.dataset.gaAction} by ${hit.className || hit.tagName}`);
  }
  const tags = [...document.querySelectorAll('.site')].filter((e) => e.checkVisibility());
  tags.forEach((a, i) => tags.slice(i + 1).forEach((b) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) out.push(`tags overlap ${a.textContent.trim()} / ${b.textContent.trim()}`); }));
  return out;
});
// The first five tasks: each is first played with a wrong plan (its consequence is framed), then repaired.
const WRONG = {
  1: ['site-aycicegi', 'site-hive', 'check'],
  2: ['site-bal', 'check'],
  3: ['next', 'next'],
  4: ['site-su', 'bee-minnos', 'site-polen', 'bee-minnos', 'site-nobet', 'bee-minnos', 'site-temiz', 'bee-minnos', 'check'],
  5: ['site-demet', 'site-polen', 'check'],
};
const bad = new Set();
const seen = new Set();
const info = () => page.evaluate(() => { const S = window.__GA__.state(); const R = window.GAME_RULES; const num = R.LEVELS.slice(0, S.li).reduce((a, l) => a + l.tasks.length, 0) + S.ti + 1; const g = R.goodActions(S); const a = window.__GA__.legalActions().find((x) => g.has(x.id)); return { num, stage: S.stage, si: S.si, attempt: S.attempt, more: S.act && S.act.i + 1 < S.act.list.length, a: a && a.id, done: S.done }; });
const tap = async (id) => { await page.locator(`[data-ga-action="${id}"]:visible`).first().click({ timeout: 8000 }); };
const look = async (name) => { await shot(name); for (const p of await problems()) bad.add(`${name}: ${p}`); };
for (let n = 0; n < 400; n++) {
  const i = await info();
  if (i.done || i.num > 5) break;
  const t = `t${i.num}`;
  if (i.stage === 'step' && WRONG[i.num] && !seen.has(`w${i.num}`)) {
    seen.add(`w${i.num}`);
    await look(`${t}-a-task`);
    for (const id of WRONG[i.num]) await tap(id);
    let k = 0;
    while (['running', 'flying'].includes((await info()).stage)) {
      const j = await info();
      if (k++ === 0) await look(`${t}-b-running`);
      await page.waitForTimeout(j.more ? 1800 : 2600);
      await tap(j.more ? 'next' : 'land');
    }
    await page.waitForTimeout(1200);
    await look(`${t}-c-consequence`);
    continue;
  }
  if (i.stage === 'done' && !seen.has(`d${i.num}`)) { seen.add(`d${i.num}`); await page.waitForTimeout(800); await look(`${t}-d-done`); }
  if (i.stage === 'running' && i.more) await page.waitForTimeout(900);
  await tap(i.a);
}
console.log([...bad].join('\n') || 'no layout problem');
await browser.close(); server.close();
