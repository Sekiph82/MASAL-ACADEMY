// Uzun koşu, ekran görüntüsüz: tezgâh bölümleri art arda oynanır; her turdan sonra bellek ve canlı nesne sayıları yazılır.
// Kullanım: node qa/uzun.mjs [tur sayısı] [oyun klasörü]. SES=1 ise ses açık (tarayıcı yine sessizdir: --mute-audio).
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, extname, sep, resolve } from 'node:path';
const rounds = Number(process.argv[2] || 8), dir = resolve(process.argv[3] || join(import.meta.dirname, '../game'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg' };
const server = createServer((q, r) => { const p = join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(dir + sep) || !existsSync(p)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'Content-Type': types[extname(p)] + '; charset=utf-8' }); r.end(readFileSync(p)); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 560 }, isMobile: true, hasTouch: true, locale: 'tr-TR' });
  await ctx.addInitScript(() => {
    const n = window.__n = { Buffer: 0, VertexArray: 0, Texture: 0, Framebuffer: 0, Renderbuffer: 0, Program: 0, timers: 0, audioContexts: 0, sources: 0, sourcesLive: 0, gains: 0 };
    for (const C of [window.WebGL2RenderingContext]) for (const k of ['Buffer', 'VertexArray', 'Texture', 'Framebuffer', 'Renderbuffer', 'Program']) {
      const make = C.prototype['create' + k], drop = C.prototype['delete' + k];
      C.prototype['create' + k] = function (...a) { n[k]++; return make.apply(this, a); };
      C.prototype['delete' + k] = function (o) { if (o) n[k]--; return drop.call(this, o); };
    }
    // bekleyen zamanlayıcılar
    const pend = new Set(), st = window.setTimeout, ct = window.clearTimeout;
    window.setTimeout = (f, d, ...a) => { const id = st(() => { pend.delete(id); n.timers = pend.size; if (typeof f === 'function') f(...a); }, d); pend.add(id); n.timers = pend.size; return id; };
    window.clearTimeout = id => { pend.delete(id); n.timers = pend.size; ct(id); };
    const AC = window.AudioContext;
    window.AudioContext = class extends AC {
      constructor(...a) { super(...a); n.audioContexts++; }
      createBufferSource() { const s = super.createBufferSource(); n.sources++; n.sourcesLive++; s.addEventListener('ended', () => n.sourcesLive--); return s; }
      createGain() { n.gains++; return super.createGain(); }
    };
  });
  const page = await ctx.newPage(); const errors = []; let crashed = false;
  page.on('crash', () => { crashed = true; console.log('SAYFA ÇÖKTÜ'); });
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
  const cdp = await ctx.newCDPSession(page), top = await browser.newBrowserCDPSession();
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html?seed=7' + (process.env.SES ? '' : '&mute'));
  await page.waitForFunction(() => window.__SINK__?.stats()?.firstFrameMs, null, { timeout: 90000 });
  const memory = async () => {
    const { processInfo } = await top.send('SystemInfo.getProcessInfo');
    const out = {};
    for (const type of ['renderer', 'GPU']) {
      const ids = processInfo.filter(p => p.type === type).map(p => p.id);
      if (!ids.length) continue;
      try { out[type] = Math.round(Number(execFileSync('powershell.exe', ['-NoProfile', '-Command', '(Get-Process -Id ' + ids.join(',') + ' | Measure-Object PrivateMemorySize64 -Sum).Sum']).toString()) / 1048576); } catch { /* süreç kapanmış olabilir */ }
    }
    return out;
  };
  const report = async label => {
    await cdp.send('HeapProfiler.collectGarbage');
    const heap = (await cdp.send('Runtime.getHeapUsage')).usedSize, dom = await cdp.send('Memory.getDOMCounters');
    console.log(label, JSON.stringify({ heapMB: +(heap / 1e6).toFixed(1), nodes: dom.nodes, listeners: dom.jsEventListeners, ...await page.evaluate(() => window.__n), processMB: await memory() }));
  };
  await report('başlangıç');
  const started = Date.now();
  for (let round = 1; round <= rounds && !crashed; round++) {
    for (const k of [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 24]) {
      const L = 'G06-02-17-L' + String(k).padStart(2, '0');
      try {
        await page.locator('#mapOpen').tap(); await page.locator('[data-level="' + L + '"]').tap();
        for (let i = 0; i < 140; i++) {
          const g = await page.evaluate(() => window.__GA__.state().port ? null : [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
          if (!g) break;
          await page.locator('[data-ga-action="' + g + '"]').first().tap({ timeout: 30000 });
          await page.waitForTimeout(60);
        }
      } catch (e) { console.log(round, L, 'HATA', e.message.split('\n')[0]); if (crashed) break; }
    }
    if (!crashed) await report('tur ' + round);
  }
  console.log('süre dk', ((Date.now() - started) / 60000).toFixed(1), 'çöktü', crashed, 'hata', errors.length, errors.slice(0, 4).join(' | '));
} finally { await browser.close(); server.close(); }
