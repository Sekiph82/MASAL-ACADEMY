// 3D görünüm kanıt görüntüleri (masal-playtest §8): her sahne türü × tablet profili, tam ekran + yakınlaştırma.
// Kullanım: npm run build && (npm run preview &) ; node games/grade-06/G06-02-04/tools/shots-3d.mjs [baseURL]
// Çıktı: reports/evidence/shots/G06-02-04-3d/<profil>-<sahne>.png ve -zoom.png (sahne çevresi), shots.json (istatistik).
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const base = process.argv[2] || 'http://localhost:4173';
const out = join(import.meta.dirname, '..', '..', '..', '..', 'reports', 'evidence', 'shots', 'G06-02-04-3d');
mkdirSync(out, { recursive: true });
const PROFILES = [['sm-x810-landscape', 1400, 876], ['sm-x810-chrome-ui', 1280, 560], ['1024x768', 1024, 768], ['sm-x810-portrait', 876, 1400]];
// sahne seçicileri: rotada ilk uyan durum
const SCENES = [
  ['home', null],
  ['push', "R.task(S).scene==='push' && R.step(S).k==='pick'"],
  ['tug', "R.task(S).scene==='tug' && R.step(S).k==='set'"],
  ['cart-run', "R.task(S).scene==='cart' && R.step(S).k==='run'"],
  ['point', "R.step(S).k==='point'"],
  ['ruler', "R.step(S).k==='ruler' && ['push','tug','cart'].includes(R.task(S).scene)"],
  ['lift', "R.task(S).scene==='lift'"],
  ['lab', "R.task(S).scene==='lab'"],
  ['twin', "R.task(S).scene==='twin'"],
  ['gauge', "R.task(S).scene==='gauge'"],
  ['exam', "R.isExam(S) && ['push','tug','cart'].includes(R.task(S).scene)"],
];
// GPU varsa ANGLE/D3D11 ile (gerçek GPU yolu); yoksa yazılım WebGL. ?view=3d 3D'yi her durumda zorlar; GPU adı shots.json'a yazılır.
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const stats = {};
for (const [name, w, h] of PROFILES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'tr-TR', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  for (const [scene, pred] of SCENES) {
    await page.goto(`${base}/games/G06-02-04/game/index.html?view=3d${pred ? '&play' : ''}`);
    await page.locator(pred ? '[data-ga-action]:visible' : '#b-play').first().waitFor();
    await page.evaluate(() => window.__KA_VIEW__.ready());
    if (pred) {
      const i = await page.evaluate((src) => {
        const G = window.__GA__; const R = window.GAME_RULES; const f = new Function('S', 'R', `return (${src});`);
        const route = G.structureWitness().routes[0].actions;
        for (let k = 0; k < route.length; k++) { const S = G.state(); if (!S.done && f(S, R)) return k; G.step(G.legalActions().find((a) => a.id === route[k])); }
        return -1;
      }, pred);
      if (i < 0) { console.log(`${name} ${scene}: yok`); continue; }
      if (scene === 'cart-run') await page.locator('#b-run').click();
    }
    await page.waitForTimeout(scene === 'cart-run' ? 1500 : 700);
    const file = join(out, `${name}-${scene}.png`);
    await page.screenshot({ path: file });
    // yakınlaştırma: sahnenin orta-alt bölgesi (cisim, robotlar, oklar, zemin)
    await page.screenshot({ path: join(out, `${name}-${scene}-zoom.png`), clip: { x: Math.round(w * 0.18), y: Math.round(h * 0.35), width: Math.round(w * 0.64), height: Math.round(h * 0.45) } });
    stats[`${name}-${scene}`] = await page.evaluate(() => ({ mode: window.__KA_VIEW__.mode(), stats: window.__KA_VIEW__.stats(), proxies: window.__KA_VIEW__.proxies().map((p) => [p.action, Math.round(p.w), Math.round(p.h)]) }));
    console.log(`${name} ${scene}: ${JSON.stringify(stats[`${name}-${scene}`].mode)}`);
  }
  await ctx.close();
}
writeFileSync(join(out, 'shots.json'), JSON.stringify(stats, null, 2));
await browser.close();
