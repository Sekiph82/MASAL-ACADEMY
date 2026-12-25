// L10–L17 aynı sayfada üç kez oynanır; ekran kartındaki canlı nesne sayısı (arabellek, köşe dizisi, doku) her turdan sonra yazılır.
// Kullanım: node qa/gpu.mjs [oyun klasörü]
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, sep, resolve } from 'node:path';
const dir = resolve(process.argv[2] || join(import.meta.dirname, '../game'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg' };
const server = createServer((q, r) => { const p = join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(dir + sep) || !existsSync(p)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'Content-Type': types[extname(p)] + '; charset=utf-8' }); r.end(readFileSync(p)); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(() => {
    const live = window.__gpu = { Buffer: 0, VertexArray: 0, Texture: 0 };
    for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) for (const k in live) {
      const make = C?.prototype['create' + k], drop = C?.prototype['delete' + k]; if (!make) continue;
      C.prototype['create' + k] = function (...a) { live[k]++; return make.apply(this, a); };
      C.prototype['delete' + k] = function (o) { if (o) live[k]--; return drop.call(this, o); };
    }
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html?mute');
  await page.waitForFunction(() => window.__SINK__?.stats()?.firstFrameMs, null, { timeout: 90000 });
  const count = () => page.evaluate(() => ({ ...window.__gpu }));
  console.log('başlangıç', JSON.stringify(await count()));
  for (let round = 1; round <= 3; round++) {
    for (let n = 10; n <= 17; n++) {
      await page.locator('#mapOpen').click(); await page.locator('[data-level="G06-02-17-L' + n + '"]').click();
      for (let i = 0; i < 120; i++) {
        const s = await page.evaluate(() => window.__GA__.state()); if (s.port) break;
        const g = await page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
        await page.locator('[data-ga-action="' + g + '"]').first().click({ timeout: 30000 });
        await page.waitForTimeout(40);
      }
    }
    await page.waitForTimeout(1500);
    console.log('tur ' + round, JSON.stringify(await count()), JSON.stringify(await page.evaluate(() => performance.memory && { heapMB: Math.round(performance.memory.usedJSHeapSize / 1048576) })));
  }
} finally { await browser.close(); server.close(); }
