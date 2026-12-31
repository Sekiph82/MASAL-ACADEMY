// Önceki her sürümde alınmış gerçek kayıtlar bugünkü oyunda açılır: her seviyenin her görevinden.
// node qa/eski.mjs   (tarayıcı: sira.sh browser ile; eski sürümler git'ten geçici klasöre çıkarılır)
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';

const BUILDS = ['2d042e26', '26c4e3b8', 'ac4ee708', '697c435f', '3e17102f', 'a081bca6'];
const root = join(import.meta.dirname, '../../../..'), rel = 'games/grade-06/G06-08-05/game';
const tmp = mkdtempSync(join(tmpdir(), 'golge-eski-'));
const git = (...a) => execFileSync('git', a, { cwd: root, maxBuffer: 64 * 1024 * 1024 });
for (const b of BUILDS) for (const f of git('ls-tree', '-r', '--name-only', b, '--', rel).toString().split('\n').filter(Boolean)) {
  const to = join(tmp, b, f.slice(rel.length + 1));
  mkdirSync(join(to, '..'), { recursive: true });
  writeFileSync(to, git('show', `${b}:${f}`));
}
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer((req, res) => {
  const [, build, ...rest] = decodeURIComponent(new URL(req.url, 'http://x').pathname).split('/');
  const p = join(build === 'yeni' ? join(root, rel) : join(tmp, build), ...rest);
  if (!existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' });
  res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--mute-audio', '--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
let failed = false;
try {
  const open = async (build) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 560 } });
    page.problems = [];
    page.on('pageerror', (e) => page.problems.push(e.message));
    page.on('console', (m) => { if (/Eksik çeviri/.test(m.text())) page.problems.push(m.text()); });
    await page.goto(`http://127.0.0.1:${server.address().port}/${build}/index.html?seed=5`);
    await page.waitForFunction(() => window.__ready, null, { timeout: 180000 });
    return page;
  };
  const now = await open('yeni');
  for (const build of BUILDS) {
    const old = await open(build);
    // Her görevin açılışında, ilk hamleden sonra, çözülünce ve seviye sonunda bir kayıt.
    const saves = await old.evaluate(() => {
      const G = window.__GA__, R = window.GAME_RULES, out = [], seen = new Set();
      let n = 0;
      while (n++ < 9000) {
        const s = G.state(), key = `${s.lv}:${s.ti}:${s.stage}`;
        if (!seen.has(key)) { seen.add(key); out.push(JSON.parse(JSON.stringify(G.snapshot()))); }
        const a = s.stage === 'done' ? null : [...R.goodActions(s)][0];
        if (!a) break;
        const before = JSON.stringify(G.snapshot());
        G.step(a);
        if (s.stage === 'play' && !seen.has(`${key}+`) && JSON.stringify(G.snapshot()) !== before) { seen.add(`${key}+`); out.push(JSON.parse(JSON.stringify(G.snapshot()))); }
      }
      return out;
    });
    await old.close();
    // Bozuk görev sırası: "Görev 1/0" ve "10/2" yerine seviye baştan açılır.
    const mid = saves.find((s) => s.stage === 'play' && s.lv > 0) || saves[saves.length - 1];
    const damaged = [{ ...mid, queue: [] }, { ...mid, ti: 9 }, { ...mid, ti: -1 }, { ...mid, task: null }].map((s) => ({ ...s, damaged: true }));
    const r = await now.evaluate(async (saves) => {
      const G = window.__GA__, R = window.GAME_RULES, frame = () => new Promise(requestAnimationFrame), bad = [], levels = new Set();
      let opened = 0, refused = 0;
      for (const [i, save] of saves.entries()) {
        const where = `#${i} L${(save.lv ?? 0) + 1}-${(save.ti ?? 0) + 1} ${save.stage}${save.damaged ? ' bozuk' : ''}`;
        try {
          if (!window.__load(save)) { refused++; if (Array.isArray(save.done)) bad.push(`${where}: açılmadı`); continue; }
          opened++;
          await frame(); await frame();
          const s = G.state();
          if (save.done.some((n) => !s.done.includes(n))) bad.push(`${where}: biten seviye silindi`);
          if (s.stage !== 'done' && !(s.ti >= 0 && s.ti < s.queue.length)) bad.push(`${where}: görev ${s.ti + 1}/${s.queue.length}`);
          if (s.stage !== 'done' && !document.getElementById('goal').textContent.trim()) bad.push(`${where}: başlık boş`);
          levels.add(s.lv);
          // Buradan oynanabilir: seviyenin sonuna kadar.
          const lv = s.lv;
          let n = 0;
          while (G.state().stage !== 'done' && G.state().stage !== 'levelDone' && G.state().lv === lv && n++ < 600) {
            const a = [...R.goodActions(G.state())][0];
            if (!a) break;
            G.step(a);
            if (n % 7 === 0) await frame();
          }
          await frame();
          if (!['levelDone', 'done'].includes(G.state().stage)) bad.push(`${where}: seviye bitmedi (${G.state().stage})`);
        } catch (e) { bad.push(`${where}: ${e.message}`); }
      }
      return { opened, refused, bad, levels: levels.size };
    }, [...saves, ...damaged]);
    const errors = now.problems.splice(0);
    console.log(`${build}: ${saves.length} kayıt + ${damaged.length} bozuk; açılan ${r.opened}, eski biçim olduğu için baştan ${r.refused}, ${r.levels} seviye; sorun ${r.bad.length + errors.length}`);
    for (const line of [...r.bad, ...new Set(errors)].slice(0, 12)) console.log(`  ${line}`);
    failed ||= !!(r.bad.length || errors.length);
  }
} finally { await browser.close(); server.close(); rmSync(tmp, { recursive: true, force: true }); }
process.exit(failed ? 1 : 0);
