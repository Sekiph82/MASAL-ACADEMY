// Her bölümde, her adımda: ekranda yazan sayıların üstünü başka bir öğe örtüyor mu? İki tablet boyunda.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, sep } from 'node:path';
const dir = join(import.meta.dirname, '../game');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg' };
const server = createServer((q, r) => { const p = join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(dir + sep) || !existsSync(p)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'Content-Type': types[extname(p)] + '; charset=utf-8' }); r.end(readFileSync(p)); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const url = 'http://127.0.0.1:' + server.address().port + '/index.html?mute';
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
let total = 0;
try {
  for (const [name, width, height] of [['tablet', 1400, 876], ['kisa', 1280, 560]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, locale: 'tr-TR' });
    const page = await ctx.newPage();
    await page.goto(url);
    await page.waitForFunction(() => window.__SINK__?.stats()?.firstFrameMs, null, { timeout: 90000 });
    await page.evaluate(() => { window.MasalBridge.mebImage = async () => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="700" height="900"><rect width="700" height="900" fill="#fff"/></svg>'); });
    const covered = () => page.evaluate(() => {
      const found = [], all = [...document.querySelectorAll('body *')];
      // Dokunmayı geçiren katmanlar da örter: ölçerken hepsi görünür sayılır.
      const style = document.createElement('style'); style.textContent = '*{pointer-events:auto!important}'; document.head.append(style);
      for (const e of all) {
        const own = [...e.childNodes].filter(n => n.nodeType === 3 && /\d/.test(n.textContent));
        if (!own.length || e.closest('[hidden],#map') || !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
        for (const node of own) {
          const range = document.createRange(); range.selectNodeContents(node);
          for (const r of range.getClientRects()) {
            for (const fx of [.04, .5, .96]) {
              const x = r.left + r.width * fx, y = r.top + r.height / 2;
              if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue; // kaydırma dışında: ayrı ölçülür
              const top = document.elementFromPoint(x, y);
              if (top && top !== e && !e.contains(top) && !top.contains(e)) { found.push(node.textContent.trim().slice(0, 30) + ' <- ' + (top.id || top.closest('[id]')?.id || top.tagName)); break; }
            }
          }
        }
      }
      style.remove();
      return [...new Set(found)];
    });
    const seen = new Set();
    const levels = await page.evaluate(() => window.GAME_RULES.LEVELS.length);
    // İlk altı bölümde iş görevden göreve değişir: ikinci gelişte öbür takım da ölçülür.
    for (const li of [...Array(levels).keys(), 0, 1, 2, 3, 4, 5]) {
      const id = await page.evaluate(i => window.GAME_RULES.LEVELS[i].id, li);
      if (process.argv.length > 2 && !process.argv.slice(2).includes(id.slice(-2))) continue;
      await page.locator('#mapOpen').click(); await page.locator('[data-level="' + id + '"]').click();
      for (let i = 0; i < 120; i++) {
        const s = await page.evaluate(() => window.__GA__.state()); if (s.port || s.done) break;
        const key = id + ' ' + (s.way || '') + ' ' + s.step;
        if (!seen.has(key)) {
          seen.add(key); await page.waitForTimeout(900);
          const bad = await covered();
          if (process.env.SHOT && /L0[56]/.test(id)) await page.screenshot({ path: join(import.meta.dirname, 'shots/tezgah', name + '-' + id.slice(-3) + '-' + s.step + '.png') });
          if (bad.length) { total += bad.length; console.log(name, key, bad.join(' | ')); }
        }
        const g = await page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
        await page.locator('[data-ga-action="' + g + '"]').first().click({ timeout: 20000 });
      }
    }
    console.log(name, 'denetlenen ekran', seen.size);
    await ctx.close();
  }
} finally { await browser.close(); server.close(); }
console.log('örtülü sayı', total);
