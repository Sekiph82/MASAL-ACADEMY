// Ekran dikdörtgenleri: hiçbir görev eşyası düğme, etiket ya da balon altında kalmaz ve ekrandan taşmaz.
// node qa/cover.mjs <tohum 0|1|2> [kare klasörü]   — üç ekran boyunda, her adımda; tohum görev biçimini seçer.
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { serve } from './serve.mjs';

const root = fileURLToPath(new URL('../../../..', import.meta.url));
const { chromium } = await import(pathToFileURL(`${root}/node_modules/@playwright/test/index.mjs`).href);
const seed = Number(process.argv[2] ?? 1);
const out = process.argv[3];
if (out) mkdirSync(out, { recursive: true });
const SIZES = [[1280, 560], [1280, 800], [1400, 876]];
const site = await serve();
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 560 }, hasTouch: true });
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.addInitScript(() => { window.speechSynthesis && (window.speechSynthesis.speak = () => {}); });
await page.goto(`${site.url}?seed=${seed}`);
await page.waitForFunction(() => window.__GA__ && document.querySelector('.plan-card'), null, { timeout: 90000 });

const covered = () => page.evaluate(() => {
  const out = [];
  const things = JSON.parse(document.documentElement.dataset.things || '[]');
  if (!things.length) return ['no things measured'];
  const over = [...document.querySelectorAll('.plan-card, .site, .say, button')].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width > 0)
    .map((e) => ({ r: e.getBoundingClientRect(), name: (e.textContent.trim() || e.id || e.className).slice(0, 30) }));
  for (const [id, x, y, w, h] of things) {
    if (x < 0 || y < 0 || x + w > innerWidth || y + h > innerHeight) out.push(`cropped ${id} [${x},${y},${w},${h}]`);
    for (const o of over) {
      const dx = Math.min(x + w, o.r.right) - Math.max(x, o.r.left);
      const dy = Math.min(y + h, o.r.bottom) - Math.max(y, o.r.top);
      if (dx > 6 && dy > 6) out.push(`${id} under "${o.name}" ${Math.round(dx)}x${Math.round(dy)}`);
    }
  }
  for (const e of document.querySelectorAll('[data-ga-action]')) {
    if (!e.checkVisibility()) continue;
    const b = e.getBoundingClientRect();
    if (b.left < 0 || b.top < 0 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) out.push(`button off ${e.dataset.gaAction}`);
  }
  const card = document.querySelector('.plan-card');
  if (card && card.scrollHeight > card.clientHeight + 2) out.push(`card scrolls ${card.scrollHeight}>${card.clientHeight}`);
  return out;
});
const info = () => page.evaluate(() => { const S = window.__GA__.state(); const R = window.GAME_RULES; const num = R.LEVELS.slice(0, S.li).reduce((a, l) => a + l.tasks.length, 0) + S.ti + 1; const g = R.goodActions(S); const a = window.__GA__.legalActions().find((x) => g.has(x.id)); return { num, stage: S.stage, si: S.si, a: a && a.id, done: S.done }; });
const seen = new Set();
const bad = [];
let checks = 0;
for (let n = 0; n < 900; n++) {
  const i = await info();
  if (i.done) break;
  const key = `t${String(i.num).padStart(2, '0')}-${i.si}-${i.stage}`;
  if (!seen.has(key) && ['story', 'step', 'done'].includes(i.stage)) {
    seen.add(key);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(1500);
      let list = await covered();
      if (list.length) { await page.waitForTimeout(2000); list = await covered(); }
      checks++;
      for (const p of list) bad.push(`s${seed} ${width}x${height} ${key}: ${p}`);
      if (out && (i.stage === 'step' || list.length)) await page.screenshot({ path: `${out}/s${seed}-${width}x${height}-${key}.png`, timeout: 120000 });
    }
  }
  await page.locator(`[data-ga-action="${i.a}"]:visible`).first().tap({ timeout: 90000 });
}
console.log(bad.join('\n') || 'nothing covered');
console.log(`checks ${checks}, problems ${bad.length}, done ${(await info()).done}`);
await browser.close();
await site.close?.();
process.exit(0);
