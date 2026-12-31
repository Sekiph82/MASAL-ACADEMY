// Paketlenmiş oyunu oynar: her görevde önce bir yanlış (sonucu çekilir), sonra onarım.
// node qa/play20.mjs [1280x560] [son görev numarası]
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
const last = Number(process.argv[3] || 20);
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, hasTouch: true });
page.on('pageerror', (e) => console.log('pageerror', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text()); });
page.on('response', (r) => { if (r.status() >= 400) console.log('http', r.status(), r.url()); });
await page.addInitScript(() => { window.speechSynthesis && (window.speechSynthesis.speak = () => {}); });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1`);
await page.waitForFunction(() => window.__GA__ && document.querySelector('.plan-card'), null, { timeout: 90000 });
const shot = async (name) => { await page.waitForTimeout(1600); await page.screenshot({ path: `${out}/${W}-${name}.png`, timeout: 120000 }); };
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
  // Görev eşyaları düğme, etiket ya da balon altında kalmaz (yanlışın sonucu görülürken de).
  const over = [...document.querySelectorAll('.plan-card, .site, .say, button')].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width > 0);
  for (const [id, x, y, w, h] of JSON.parse(document.documentElement.dataset.things || '[]')) {
    if (x < 0 || y < 0 || x + w > innerWidth || y + h > innerHeight) out.push(`cropped ${id}`);
    for (const e of over) {
      const r = e.getBoundingClientRect();
      if (Math.min(x + w, r.right) - Math.max(x, r.left) > 6 && Math.min(y + h, r.bottom) - Math.max(y, r.top) > 6) out.push(`${id} under ${e.textContent.trim().slice(0, 30)}`);
    }
  }
  return out;
});
/** Bu adımda çocuğun yapabileceği bir yanlış: dokunuş sırası. */
const wrongTaps = () => page.evaluate(() => {
  const R = window.GAME_RULES;
  const S = window.__GA__.state();
  const st = R.step(S);
  const v = R.variant(S);
  const sol = Array.isArray(st.solution) ? st.solution : [];
  const all = R.sitesOf(v, st).map((x) => x.id);
  const other = all.find((id) => !sol.includes(id) && !(st.base || []).includes(id));
  if (st.mode === 'route') return ['site-aycicegi', 'site-hive', 'check'];
  if (st.mode === 'seq') return [...v.tried.map((id) => `site-${id}`), 'check'];
  if (st.mode === 'stop') return ['next', 'next', 'next'];
  if (st.mode === 'who') return [...v.sites.flatMap((x) => [`site-${x.id}`, `bee-${st.helpers[0].id}`]), 'check'];
  if (st.mode === 'set') return [...(st.from ? [] : v.tried).map((id) => `site-${id}`), 'check'];
  if (['front', 'swap', 'later', 'edit', 'method'].includes(st.mode)) return ['check'];
  if (st.mode === 'count') return ['site-sefer', 'check'];
  if (st.mode === 'move') return [...st.things.flatMap((id) => [`site-${id}`, `site-${st.spots.find((x) => x !== st.solution[id])}`]), 'check'];
  if (st.mode === 'moments') return [`site-${all.find((id) => !st.moments[0].ok.includes(id))}`];
  if (st.mode === 'look') return [`site-${all.find((id) => id !== st.right)}`];
  if (st.mode === 'predict') return [`site-${all.find((id) => id !== R.breaksAt(v, st))}`];
  if (st.mode === 'duel') return ['run-0', 'run-1', `take-${1 - st.right}`];
  if (st.mode === 'try') return [`site-${other}`, `site-${other}`, 'check'];
  if (st.mode === 'tell') return st.lines.map((l) => `word-${st.words.findIndex((w) => w !== l.want)}`);
  return [`site-${other ?? all[0]}`, 'check'];
});
const bad = new Set();
const seen = new Set();
const info = () => page.evaluate(() => { const S = window.__GA__.state(); const R = window.GAME_RULES; const num = R.LEVELS.slice(0, S.li).reduce((a, l) => a + l.tasks.length, 0) + S.ti + 1; const g = R.goodActions(S); const a = window.__GA__.legalActions().find((x) => g.has(x.id)); return { num, stage: S.stage, si: S.si, more: S.act && S.act.i + 1 < S.act.list.length, a: a && a.id, done: S.done, mode: R.step(S)?.mode }; });
const tap = async (id) => {
  try { await page.locator(`[data-ga-action="${id}"]:visible`).first().tap({ timeout: 90000 }); }
  catch (e) { const i = await info(); await page.screenshot({ path: `${out}/${W}-stuck.png` }); throw new Error(`cannot tap ${id} at task ${i.num} ${i.stage} ${i.mode}: ${e.message.split('\n').slice(0, 8).join(' | ')}`); }
};
const words = () => page.evaluate(() => { const c = document.querySelector('.story'); return c ? c.textContent.trim().split(/\s+/).length : 0; });
const look = async (name) => { await shot(name); for (const p of await problems()) bad.add(`${name}: ${p}`); };
const running = async () => ['running', 'flying', 'replay'].includes((await info()).stage);
const runOut = async (frame) => {
  let k = 0;
  while (await running()) {
    const j = await info();
    await page.waitForTimeout(frame ? (j.more ? 1200 : 1800) : 150);
    if (frame && !j.more && k++ === 0) await look(frame);
    await tap(j.more ? 'next' : 'land');
  }
};
for (let n = 0; n < 900; n++) {
  const i = await info();
  if (i.done || i.num > last) break;
  const t = `t${String(i.num).padStart(2, '0')}`;
  if (i.stage === 'step' && !seen.has(`w${i.num}`)) {
    seen.add(`w${i.num}`);
    if (await words() > 45) bad.add(`${t}: text ${await words()} words`);
    await look(`${t}-a-task`);
    for (const id of await wrongTaps()) {
      if (await running()) await runOut();
      if ((await info()).stage === 'failed') break;
      await tap(id);
    }
    await runOut(`${t}-b-running`);
    await page.waitForTimeout(600);
    await look(`${t}-c-consequence`);
    continue;
  }
  if (i.stage === 'done' && !seen.has(`d${i.num}`)) { seen.add(`d${i.num}`); await look(`${t}-d-done`); }
  if (await running()) { await runOut(); continue; }
  await tap(i.a);
}
console.log([...bad].join('\n') || 'no layout problem');
await browser.close(); server.close();
