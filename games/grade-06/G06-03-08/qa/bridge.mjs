// Real page with the host bridge: every learning event must reach the parent window.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = 'C:/Users/sekip/Desktop/MASAL-ACADEMY';
const dir = `${root}/games/grade-06/G06-03-08/game`;
const { chromium } = await import(pathToFileURL(`${root}/node_modules/@playwright/test/index.mjs`).href);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml' };
const HOST = `<!doctype html><meta charset="utf-8"><body style="margin:0"><iframe src="/game/index.html?seed=1" style="width:100vw;height:100vh;border:0"></iframe><script>
  window.got = []; let seq = 0; const f = document.querySelector('iframe');
  addEventListener('message', (e) => { const m = e.data; if (!m || m.channel !== 'masal-sdk') return; got.push(m);
    if (m.type === 'ready') f.contentWindow.postMessage({ channel: 'masal-sdk', v: 1, gameId: m.gameId, seq: seq++, type: 'init', payload: { muted: true, savedSnapshot: null } }, location.origin); });
</script>`;
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(HOST); }
  let p = normalize(join(dir, path.replace(/^\/game/, '')));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, hasTouch: true });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/AudioContext|404/.test(m.text())) errors.push(m.text()); });
await page.goto(`http://127.0.0.1:${server.address().port}/`);
const game = () => page.frames().find((f) => f.url().includes('/game/'));
await page.waitForFunction(() => window.got.some((m) => m.type === 'ready'), null, { timeout: 90000 });
await game().waitForSelector('[data-ga-action="watch"]', { timeout: 90000 });
for (let n = 0; n < 60; n++) {
  const next = await game().evaluate(() => { const S = window.__GA__.state(); const g = window.GAME_RULES.goodActions(S); const a = window.__GA__.legalActions().find((x) => g.has(x.id)); return { li: S.li, a: a.id }; });
  if (next.li >= 2) break;
  await game().locator(`[data-ga-action="${next.a}"]:visible`).first().click({ timeout: 60000 });
}
await page.waitForTimeout(500);
const types = await page.evaluate(() => window.got.reduce((o, m) => ((o[m.type] = (o[m.type] || 0) + 1), o), {}));
console.log(JSON.stringify(types));
console.log(errors.join('\n') || 'no page error');
const ok = types.attempt >= 2 && types.level_completed >= 2 && types.save >= 3 && !errors.length;
console.log(ok ? 'PASS' : 'FAIL');
await browser.close(); server.close();
process.exit(ok ? 0 : 1);
