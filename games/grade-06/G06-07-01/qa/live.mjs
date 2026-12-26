// Gerçek hızda oynatım: teslim/düzelt düğmesi ancak oynatım bitince çıkar.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game'), out = join(import.meta.dirname, 'shots');
mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer((req, res) => {
  const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir + sep) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const mode = process.argv[2] || '1400x876', seed = Number(process.argv[3]) || 3;
const [width, height] = (mode === '2d' ? '1280x560' : mode === '2d1400' ? '1400x876' : mode).split('x').map(Number);
const from = Number(process.argv[4]) || 0, to = process.argv[5] === undefined ? 7 : Number(process.argv[5]);
const url = `http://127.0.0.1:${server.address().port}/index.html?seed=${seed}${mode.startsWith('2d') ? '&no3d=1' : ''}`;
const browser = await chromium.launch({ args: ['--mute-audio'] });
try {
  const page = await (await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, locale: 'tr-TR' })).newPage();
  await page.goto(url);
  await page.waitForFunction(() => window.__GA__ && document.fonts.status === 'loaded');
  const step = () => page.evaluate(() => window.__GA__.state().step);
  let id = '';
  while (id !== 'test') { id = await page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]); await page.locator(`[data-ga-action="${id}"]`).first().tap(); }
  const buttons = () => page.evaluate(() => [...document.querySelectorAll('button.go')].map((b) => `${b.dataset.gaAction || '-'}:${b.textContent}:${b.disabled}`));
  console.log('ilk olayda', await step(), await buttons());
  await page.waitForTimeout(9000);
  console.log('oynatım sonunda', await buttons());
} finally { await browser.close(); server.close(); }
