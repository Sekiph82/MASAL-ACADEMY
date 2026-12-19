#!/usr/bin/env node
// Ön kontrol (G6 incelemesinden önce): incelemelerde tekrar eden ret nedenlerini otomatik yakalar.
// Kullanım: node scripts/precheck-game.mjs <GAME_ID> [--seed N] [--headed]
//           npm run precheck -- <GAME_ID>
// Çıktı: konsol tablosu + reports/evidence/precheck-<ID>.json; herhangi bir FAIL çıkış kodu 1.
// Oyun koduna dokunmaz: kuralları tarayıcıda window.GAME_RULES + window.GAKernel ile başsız bir kernelde oynatır,
// görünümü window.__GA__.restore(snapshot) ile her adım türüne getirip DOM'u ölçer. verify-games.mjs (ga validate)
// launch/render/input/readability denetimlerini zaten yapar; burada tekrarlanmaz.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = join(import.meta.dirname, '..');
const args = process.argv.slice(2);
const ID = args.find((a) => /^G\d\d-\d\d-\d\d$/.test(a));
const seed = args.includes('--seed') ? Number(args[args.indexOf('--seed') + 1]) || 1 : 1;
if (!ID) { console.error('Kullanım: node scripts/precheck-game.mjs <GAME_ID>'); process.exit(2); }
const gameDir = join(root, 'games', 'grade-06', ID);
if (!existsSync(join(gameDir, 'game', 'index.html'))) { console.error(`Oyun yok: ${gameDir}`); process.exit(2); }

const VIEWPORTS = [
  { name: 'sm-x810-landscape', width: 1400, height: 876, dpr: 2 }, // 2800×1752 fiziksel (playwright.config.ts)
  { name: 'sm-x810-chrome-ui', width: 1280, height: 560, dpr: 2 },
];
const t0 = Date.now();
const checks = [];
const add = (id, name, status, reasons = [], data) => checks.push({ id, name, status, reasons, ...(data ? { data } : {}) });
const r = (msg, loc) => ({ msg, ...(loc ? { loc } : {}) });

// ------------------------------------------------------------------ statik girdiler
const readJSON = (p) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; } };
const ga = readJSON(join(gameDir, 'ga.json')) || {};
const masal = readJSON(join(gameDir, 'masal.json')) || {};
const tr = readJSON(join(gameDir, 'game', 'i18n', 'tr.json')) || {};
const gameJs = readdirSync(join(gameDir, 'game')).filter((f) => f.endsWith('.js') && !/kernel|bridge/.test(f));
const srcText = gameJs.map((f) => readFileSync(join(gameDir, 'game', f), 'utf8')).join('\n');
const declares3D = existsSync(join(gameDir, 'game', 'view3d.js')) || /"view"\s*:\s*"3d"/i.test(JSON.stringify(masal));
const contentDir = (() => {
  const base = join(root, 'content', 'v9');
  if (!existsSync(base)) return null;
  for (const subj of readdirSync(base)) {
    const sd = join(base, subj); if (!statSync(sd).isDirectory()) continue;
    for (const g of readdirSync(sd)) {
      const tj = join(sd, g, 'tasks.json');
      if (existsSync(tj) && readJSON(tj)?.gameId === ID) return join(sd, g);
    }
  }
  return null;
})();

// ------------------------------------------------------------------ statik sunucu (yalnız oyun klasörü)
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.ktx2': 'image/ktx2', '.bin': 'application/octet-stream' };
const server = createServer((req, res) => {
  const p = normalize(join(gameDir, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!p.startsWith(gameDir + sep) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/game/index.html`;

import { initHooks, logicSuite, domProbe } from './precheck/inpage.mjs';

// ------------------------------------------------------------------ çalıştır
const { chromium } = await import('@playwright/test');
// Her sayfa ayrı tarayıcı süreci: uzun SwiftShader oturumundan sonra yeni sekmeler takılabiliyor (Kuvvet, 2026-12-19)
const launch = () => chromium.launch({ headless: !args.includes('--headed'), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const browsers = [];
const net = [];
async function openPage(vp, extra = '') {
  const browser = await launch(); browsers.push(browser);
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dpr, hasTouch: true, isMobile: true, locale: 'tr-TR' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message || e)));
  page.on('response', (res) => net.push({ url: res.url(), status: res.status() }));
  await page.addInitScript(initHooks);
  await page.goto(`${base}?seed=${seed}${extra}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => window.__GA__ && window.GAME_RULES, null, { timeout: 90000, polling: 250 });
  if (declares3D) await page.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 35000, polling: 250 }).catch(() => {});
  // Ana menü/giriş ekranı varsa oyuna gir (ör. Kuvvet #b-play): görünür eylem düğmesi yoksa "Oyna/Başla" düğmesine dokun
  await page.evaluate(() => {
    const any = [...document.querySelectorAll('[data-ga-action]')].some((e) => e.checkVisibility());
    if (any) return;
    const b = [...document.querySelectorAll('button,[role="button"]')].filter((e) => e.checkVisibility())
      .find((e) => /^(b-)?(play|start|basla|oyna)$/i.test(e.id) || /^\s*[▶►]?\s*(oyna|başla|oyuna başla|devam)\b/i.test(e.textContent || ''));
    if (b) b.click();
  });
  await page.waitForTimeout(400);
  return { ctx, page, errors, close: () => browser.close().catch(() => {}) };
}
const settle = (page) => page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 120)))));
const showSnap = async (page, snap) => { await page.evaluate((s) => window.__GA__.restore(s), snap); await settle(page); };

let L, mainPage;
try {
  mainPage = await openPage(VIEWPORTS[0]);
  const { page } = mainPage;
  L = await page.evaluate(logicSuite, { seed });
  if (L.error) throw new Error(L.error);

  // 1. ustalık
  {
    const reasons = []; let status = 'PASS';
    const ms = L.mastery;
    if (!ms.length) { status = 'WARN'; reasons.push(r('Bağımsız aşamalı seviye yok (LEVELS[].phase ∈ independent/transfer/exam/assessment/advanced)', 'rules.js LEVELS')); }
    for (const m of ms) {
      if (m.tasks < 2) { status = 'FAIL'; reasons.push(r(`${m.level}: ustalık seviyesinde yalnız ${m.tasks} görev; hatasız bağımsız + farklı ikinci görev gerekli`, `rules.js LEVELS ${m.level}`)); }
      if (!m.injected) { if (status === 'PASS') status = 'WARN'; reasons.push(r(`${m.level}: yanlış cevap enjekte edilemedi (violate etiketli eylem yok)`, m.level)); continue; }
      const ec = m.errCompleted;
      if (ec && ec.tasksIndependentCorrect >= ec.tasksTotal) { status = 'FAIL'; reasons.push(r(`${m.level}: ${m.errTask} görevinde ${m.errCode} hatası varken level_completed tasksIndependentCorrect=${ec.tasksIndependentCorrect}/${ec.tasksTotal}`, `${m.level} level_completed`)); }
      if (ec && m.lvErr === m.lvClean && m.lvErr !== '{}') { status = 'FAIL'; reasons.push(r(`${m.level}: hatalı çözülen seviye hatasız çözümle aynı işaretleniyor (${m.lvErr.slice(0, 120)}) — seviye ✓/kilit açılımı hatadan bağımsız`, `rules.js finishTask/${m.level}`)); }
      else if (ec && m.lvErr === '{}' && m.unlockedErr === m.unlockedClean) { if (status === 'PASS') status = 'WARN'; reasons.push(r(`${m.level}: durumda ustalık işareti bulunamadı; hatalı çözüm de sonraki seviyeyi açıyor (kabuk yalnız level_completed sayılarına bakıyorsa sorun yok)`, m.level)); }
    }
    add(1, 'Ustalık: hatalı çözüm ✓ sayılmaz; hatasız bağımsız + farklı ikinci görev', status, reasons, { levels: ms.length });
  }
  // 2. tekrar ölçüm
  {
    const reasons = []; let status = L.remeasure.length ? 'PASS' : 'WARN';
    if (!L.remeasure.length) reasons.push(r('Bağımsız seviye yok; tekrar ölçüm denenemedi'));
    for (const m of L.remeasure) {
      if (!m.injected) continue;
      if (!m.autoRetest && m.sameAgain) { status = 'FAIL'; reasons.push(r(`${m.level}: hatadan sonra yeniden ölçüm aynı görevleri getiriyor (${m.again.join(', ').slice(0, 140)})`, m.level)); }
      else if (!m.autoRetest && !m.again.length) { if (status === 'PASS') status = 'WARN'; reasons.push(r(`${m.level}: hatadan sonra yeniden ölçüm gözlenemedi`, m.level)); }
      if (!m.seedVaries && status !== 'FAIL') { if (status === 'PASS') status = 'WARN'; reasons.push(r(`${m.level}: farklı tohumla da aynı görev kimlikleri (tekrar oynamada aynı sorular)`, m.level)); }
    }
    add(2, 'Onarım sonrası tekrar ölçüm farklı görev kimlikleriyle', status, reasons);
  }
  // 3. kilitlenen yanlış ara cevap
  {
    const p = L.lockedProbe; const reasons = L.locked.map((x) => r(`${x.level} ${x.taskId}: '${x.wrongField}' yanlış (${x.wrongValue}) iken buna bağlı '${x.lockedField}'=${x.lockedValue} ✓ kabul edilip kilitlendi; '${x.wrongField}' düzeltilince yeniden denetlenmedi (doğrusu ${x.correctValue})`, `${x.level}/${x.taskId}/${x.lockedField}`));
    let status = reasons.length ? 'FAIL' : 'PASS';
    if (!reasons.length && !p.probes) { status = 'WARN'; reasons.push(r(`Çok alanlı sayısal denetim adımı yok ya da girdi biçimi (focus-/key-) desteklenmiyor (${p.multiChecks} çoklu denetim, ${p.unsupported} desteklenmeyen) — denetim uygulanamadı`)); }
    add(3, 'Kilitlenen yanlış ara cevap yok (önceki alan düzelince bağımlılar yeniden denetlenir)', status, reasons, p);
  }
  // 4. eşdeğer cevap
  {
    const declared = /(acceptEquivalent|equivalents?\s*:|["']?accept(ed|Also)?["']?\s*:|alternatives\s*:|eşdeğerler\s*:)/.test(srcText + (contentDir ? readFileSync(join(contentDir, 'tasks.json'), 'utf8') : ''));
    const rej = L.equiv.filter((e) => e.probe !== 'unsupported' && !e.accepted);
    const reasons = []; let status = 'PASS';
    for (const e of rej) {
      const fail = declared || e.whole;
      if (fail) status = 'FAIL'; else if (status === 'PASS') status = 'WARN';
      reasons.push(r(`${e.level} ${e.taskId}: ${e.answer} kabul, eşdeğeri ${e.reduced} reddedildi${e.whole ? ' (ikisi de 1 bütün)' : ''}`, `${e.level}/${e.taskId}/${e.fields}`));
    }
    if (!L.equiv.length) { status = 'WARN'; reasons.push(r('İçerikte sınanabilir pay/payda (…num/…den) çifti yok; eşdeğerlik sınanamadı')); }
    if (!declared) { if (status === 'PASS') status = 'WARN'; reasons.push(r('İçerik/kurallar eşdeğer cevap verisi bildirmiyor (equivalent/accept alanı yok)', contentDir ? contentDir.replace(root + sep, '') : `games/grade-06/${ID}/game`)); }
    add(4, 'Eşdeğer doğru cevaplar kabul edilir (8/8 = 1/1)', status, reasons, { probed: L.equiv.length, declared });
  }
  // 5. uzunluk ipucu (çalışan oyunda görünen seçenek metinleri + content-qa)
  {
    const sample = L.choices.length > 80 ? L.choices.filter((_, i) => i % Math.ceil(L.choices.length / 80) === 0) : L.choices;
    let n = 0, longest = 0, shortest = 0; const hits = [], skipped = [];
    for (const c of sample) {
      await page.evaluate((s) => window.__GA__.restore(s), c.snap);
      await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
      const lens = await page.evaluate((ids) => ids.map((id) => { const el = document.querySelector(`[data-ga-action="${CSS.escape(id)}"]`); return el ? (el.innerText || el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().length : -1; }), c.ids);
      if (lens.some((x) => x <= 0)) { skipped.push(`${c.level}:${c.ids.join('/')}=${lens.join(',')}`); continue; }
      const gi = c.ids.indexOf(c.good); const lg = lens[gi]; n++;
      if (lg === Math.max(...lens) && lens.filter((x) => x === lg).length === 1) { longest++; hits.push(`${c.level}:${c.good}`); }
      if (lg === Math.min(...lens) && lens.filter((x) => x === lg).length === 1) shortest++;
    }
    const reasons = []; let status = 'PASS';
    const rl = n ? longest / n : 0, rs = n ? shortest / n : 0;
    if (n && rl > 0.45) { status = 'FAIL'; reasons.push(r(`doğru seçenek tek başına en uzun: ${longest}/${n} (%${Math.round(rl * 100)} > %45); ör. ${hits.slice(0, 6).join(', ')}`, 'tek doğrulu seçim adımları')); }
    if (n && rs > 0.45) { status = 'FAIL'; reasons.push(r(`doğru seçenek tek başına en kısa: ${shortest}/${n} (%${Math.round(rs * 100)} > %45)`, 'tek doğrulu seçim adımları')); }
    if (!n) { status = 'WARN'; reasons.push(r('≥3 seçenekli tek doğrulu seçim adımı ölçülemedi')); }
    let qa = null;
    if (contentDir) {
      const py = `import json,sys\nfrom pathlib import Path\nfrom masal_content import exam, load\ng=load.load_game(Path(sys.argv[1]))\nprint(json.dumps(exam.length_bias([g])))`;
      const res = spawnSync('python', ['-X', 'utf8', '-c', py, contentDir], { encoding: 'utf8', env: { ...process.env, PYTHONPATH: join(root, 'tools', 'content-qa') } });
      try { qa = JSON.parse(res.stdout.trim().split('\n').pop())[0] || null; } catch { qa = { error: (res.stderr || '').slice(-200) }; }
      if (qa?.fail) { status = 'FAIL'; reasons.push(r(`content-qa length_bias: oran ${qa.rate} > 0.45 (n=${qa.n})`, contentDir.replace(root + sep, '') + '/tasks.json')); }
    }
    add(5, 'Uzunluk ipucu yok (doğru = en uzun/en kısa ≤ %45)', status, reasons, { groups: L.choicesTotal ?? L.choices.length, skipped: skipped.length, skippedSample: skipped.slice(0, 5), measured: n, longestRate: +rl.toFixed(3), shortestRate: +rs.toFixed(3), contentQa: qa });
  }

  const exam = L.exam;
  // 11. sınav seviyesi
  {
    const reasons = []; let status = 'PASS';
    if (!exam.length) { status = 'WARN'; reasons.push(r("phase='exam' seviye yok", 'rules.js LEVELS')); }
    for (const e of exam) {
      if (e.hintLegal.length) { status = 'FAIL'; reasons.push(r(`${e.level}: sınavda ipucu eylemi yasal (${e.hintLegal.join(', ')})`, e.level)); }
      await showSnap(page, e.snap);
      const d = await page.evaluate((good) => {
        const vis = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
        const hintBtn = [...document.querySelectorAll('[data-ga-action*="hint"],#hint,[data-hint]')].filter(vis).map((el) => el.dataset.gaAction || el.id);
        const sol = [...document.querySelectorAll('.ghost,.solution,.answer,[data-solution],.reveal')].filter(vis).map((el) => `${el.tagName.toLowerCase()}.${el.className}`);
        // doğru seçenek kardeşlerinden farklı sınıf/stil taşıyor mu
        const marked = [];
        for (const id of good) {
          const el = document.querySelector(`[data-ga-action="${CSS.escape(id)}"]`); if (!el || !vis(el)) continue;
          const pre = id.replace(/-[^-]*$/, '');
          const sibs = [...document.querySelectorAll(`[data-ga-action^="${CSS.escape(pre)}-"]`)].filter((s) => s !== el && vis(s));
          if (sibs.length >= 1 && sibs.every((s) => s.className !== el.className)) marked.push(`${id}: class="${el.className}" (diğerleri "${sibs[0].className}")`);
        }
        const vw = innerWidth, vh = innerHeight;
        // dünya sahnesi: 12×8 ızgarada üstte görünen nokta oranı canvas ise (arka plan kartla örtülüyse sayılmaz)
        let hits = 0, tot = 0;
        for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) { const h = document.elementFromPoint((i + 0.5) * vw / 12, (j + 0.5) * vh / 8); tot++; if (h && h.tagName === 'CANVAS') hits++; }
        const canvasArea = hits / tot;
        return { hintBtn, sol, marked, canvasArea };
      }, e.good);
      if (d.hintBtn.length) { status = 'FAIL'; reasons.push(r(`${e.level}: görünür ipucu düğmesi ${d.hintBtn.join(', ')}`, e.level)); }
      if (d.sol.length || d.marked.length) { status = 'FAIL'; reasons.push(r(`${e.level}: çözüm görünür/işaretli: ${[...d.sol, ...d.marked].slice(0, 4).join('; ')}`, e.level)); }
      if (d.canvasArea > 0.35) { status = 'FAIL'; reasons.push(r(`${e.level}: sınavda dünya sahnesi ekranın görünen %${Math.round(d.canvasArea * 100)}'i (sınav düz sayfa olmalı)`, e.level)); }
      else if (d.canvasArea > 0.1 && status === 'PASS') { status = 'WARN'; reasons.push(r(`${e.level}: sınavda dünya sahnesi %${Math.round(d.canvasArea * 100)}`, e.level)); }
    }
    add(11, 'Sınav seviyesi: ipucu, dünya dekoru, çözüm yok', status, reasons, { examLevels: exam.map((e) => e.level) });
  }
  // 6–8: her viewport'ta her adım türü
  const vpRes = {};
  for (const vp of VIEWPORTS) {
    const P = vp === VIEWPORTS[0] ? mainPage : await openPage(vp);
    const res = { small: new Map(), out: new Map(), occluded: new Map(), clipped: new Map(), overlaps: new Map(), labels: new Map(), lives: new Set(), states: 0 };
    for (const rep of L.reps) {
      await showSnap(P.page, rep.snap);
      const d = await P.page.evaluate(domProbe); res.states++;
      for (const k of ['small', 'out', 'occluded', 'clipped', 'overlaps', 'labels']) for (const x of d[k]) if (!res[k].has(x)) res[k].set(x, `${rep.level} [${rep.sig.slice(0, 60)}]`);
      d.lives.forEach((x) => res.lives.add(x));
    }
    vpRes[vp.name] = res;
    await P.close(); // açık WebGL sayfaları SwiftShader'ı yavaşlatır: her viewport'tan sonra kapat
  }
  const lst = (k, label) => Object.entries(vpRes).flatMap(([vn, v]) => [...v[k]].slice(0, 12).map(([m, loc]) => r(`${vn}: ${label}${m}`, loc)));
  {
    const reasons = lst('small', '<48 CSS px: ');
    add(6, 'Dokunma hedefleri ≥48 CSS px (her adım türü)', reasons.length ? 'FAIL' : 'PASS', reasons, { states: Object.fromEntries(Object.entries(vpRes).map(([k, v]) => [k, v.states])) });
  }
  {
    const fails = [...lst('out', 'ekran dışında: '), ...lst('occluded', 'örtülü: '), ...lst('overlaps', 'örtüşen: '), ...lst('clipped', '')];
    const warns = lst('labels', 'etiket: ');
    add(7, 'Taşma/örtüşme/kırpılma yok (1400×876 ve 1280×560)', fails.length ? 'FAIL' : warns.length ? 'WARN' : 'PASS', [...fails, ...warns]);
  }
  {
    const reasons = [];
    if (ga.ux?.loss !== 'none') reasons.push(r(`ga.json ux.loss = ${JSON.stringify(ga.ux?.loss)} (none olmalı)`, 'ga.json'));
    if (/['"]lost['"]/.test(srcText)) reasons.push(r("Kurallarda 'lost' durumu var", 'game/*.js'));
    for (const [k, v] of Object.entries(tr)) if (typeof v === 'string' && /(\bcan(ın|lar|ını)?\b|\bkalp(ler)?\b|hayat hakk|\bheart)/i.test(v)) reasons.push(r(`i18n "${k}": "${v.slice(0, 50)}"`, 'game/i18n/tr.json'));
    for (const k of Object.keys(tr)) if (/heart|kalp|lives/i.test(k)) reasons.push(r(`i18n anahtarı can/kalp sayacı: ${k} = "${tr[k]}"`, 'game/i18n/tr.json'));
    const lives = new Set(Object.values(vpRes).flatMap((v) => [...v.lives]));
    for (const x of lives) reasons.push(r(`görünür kalp/can öğesi: ${x}`, 'DOM'));
    const warns = Object.entries(tr).filter(([, v]) => typeof v === 'string' && /(seri(ni)? (bozma|kaybet)|günlük ödül|kaçırma|streak)/i.test(v)).map(([k, v]) => r(`zorlayıcı ödül dili? "${k}": "${v.slice(0, 50)}"`, 'game/i18n/tr.json'));
    add(8, 'Can/kalp/kayıp durumu veya zorlayıcı ödül yok', reasons.length ? 'FAIL' : warns.length ? 'WARN' : 'PASS', [...reasons, ...warns]);
  }
  // 10. 3D gerçekliği (yeni sayfa: snapshot oynatmadan önceki açılış sahnesi)
  if (declares3D) {
    let P = await openPage(VIEWPORTS[0]); let forced = false;
    // Oyun yazılım WebGL'ini (SwiftShader) bilerek reddediyorsa ?view=3d ile zorla (yalnız ölçüm için)
    if ((await P.page.evaluate(() => document.documentElement.dataset.view)) !== '3d') { await P.close(); P = await openPage(VIEWPORTS[0], '&view=3d'); forced = true; }
    await P.page.waitForTimeout(800);
    const d = await P.page.evaluate(() => {
      const PC = window.__PC; const view = document.documentElement.dataset.view; const reason = document.documentElement.dataset.viewReason || document.documentElement.dataset.view3dFallback;
      const count = (s) => { let n = 0; s.traverseVisible((o) => { if (o.isMesh) n++; }); return n; };
      const sc = PC.scenes.filter((s) => s.__pcCam).sort((a, b) => count(b) - count(a))[0];
      const cam = sc && sc.__pcCam; let camInfo = null;
      if (cam) {
        cam.updateMatrixWorld(); const m = cam.matrixWorld.elements; const dx = -m[8], dy = -m[9], dz = -m[10]; const L = Math.hypot(dx, dy, dz) || 1;
        camInfo = { perspective: !!cam.isPerspectiveCamera, pitch: Math.asin(-dy / L) * 180 / Math.PI, fov: cam.fov };
      }
      const PRIM = /^(Box|Sphere|Cylinder|Cone|Plane|Circle|Torus|TorusKnot|Capsule|Ring|Dodecahedron|Icosahedron|Octahedron|Tetrahedron|Polyhedron)Geometry$/;
      const meshes = [];
      if (sc) sc.traverseVisible((o) => {
        if (!o.isMesh || !o.geometry) return;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        const e = o.matrixWorld.elements; const s = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]));
        meshes.push({ type: o.geometry.type, r: (o.geometry.boundingSphere?.radius || 0) * s, name: o.name });
      });
      meshes.sort((a, b) => b.r - a.r);
      const top = meshes.filter((m, i) => !(i === 0 && /^(Plane|Circle)Geometry$/.test(m.type))).slice(0, 8);
      return { view, reason, camInfo, meshCount: meshes.length, topPrim: top.filter((m) => PRIM.test(m.type)).length, top: top.map((m) => `${m.type}${m.name ? '(' + m.name + ')' : ''} r=${m.r.toFixed(2)}`), anyNonPrim: meshes.some((m) => !PRIM.test(m.type)) };
    });
    const gltf = [...new Set(net.filter((x) => /\.(glb|gltf)(\?|$)/i.test(x.url) && x.status < 400).map((x) => x.url.split('/game/')[1] || x.url))];
    const reasons = []; let status = 'PASS';
    if (forced && d.view === '3d') reasons.push(r('Varsayılan açılış 2D (yazılım WebGL reddi); ölçüm ?view=3d ile yapıldı — gerçek GPU\'da 3D beklenir', 'view3d.js'));
    if (d.view !== '3d') { status = 'FAIL'; reasons.push(r(`data-view=${d.view ?? 'yok'}${d.reason ? ' (' + d.reason + ')' : ''} — 3D ana görünüm açılmadı (SwiftShader)`, 'html[data-view]')); }
    if (!d.camInfo) { if (status === 'PASS') status = 'WARN'; reasons.push(r('Kamera okunamadı (three devtools kancası çalışmadı); oyun __VIEW3D__.camera() sunmalı', 'view3d.js')); }
    else {
      if (!d.camInfo.perspective) { status = 'FAIL'; reasons.push(r('Kamera perspektif değil (ortografik)', 'view3d.js')); }
      const p = d.camInfo.pitch;
      if (p < 10) { status = 'FAIL'; reasons.push(r(`Kamera eğimi ${p.toFixed(1)}° — önden (düz) bakış`, 'view3d.js camera')); }
      else if (p > 80) { status = 'FAIL'; reasons.push(r(`Kamera eğimi ${p.toFixed(1)}° — tepeden (2D gibi) bakış`, 'view3d.js camera')); }
    }
    if (!gltf.length) { status = 'FAIL'; reasons.push(r('Hiç glTF/GLB modeli yüklenmedi (ağ kaydı)', 'game/assets/models')); }
    if (d.meshCount && d.topPrim / Math.max(1, d.top.length) > 0.5) { if (status === 'PASS') status = 'WARN'; reasons.push(r(`Sahnenin en büyük ${d.top.length} nesnesinin ${d.topPrim}'i ilkel geometri: ${d.top.slice(0, 5).join(', ')}`, 'view3d.js')); }
    add(10, '3D gerçekliği: data-view=3d, eğik perspektif kamera, glTF model, ilkel şekil ana nesne değil', status, reasons, { camera: d.camInfo, gltf, meshCount: d.meshCount, top: d.top });
    await P.close();
  } else add(10, '3D gerçekliği', 'PASS', [r('Oyun 3D bildirmiyor (game/view3d.js yok); uygulanmadı')]);
  // 9. ses kapatma (en son: canlı durumu değiştirir)
  {
    const P = await openPage(VIEWPORTS[0]);
    const reasons = []; let status = 'PASS';
    const sel = await P.page.evaluate(() => { const el = document.querySelector('#mute') || [...document.querySelectorAll('button')].find((b) => /\b(ses|sound|mute)\b/i.test(`${b.getAttribute('aria-label') || ''} ${b.textContent}`)); if (!el) return null; el.setAttribute('data-precheck-mute', '1'); return { id: el.id, pressed: el.getAttribute('aria-pressed') }; });
    if (!sel) { status = 'FAIL'; reasons.push(r('Ana ekranda ses kapatma düğmesi (#mute, GAME_CONTRACT §7) yok — ayar penceresinde olabilir', 'index.html')); }
    else {
      const play = (n) => P.page.evaluate((n) => { const R = window.GAME_RULES; let k = 0; for (let i = 0; i < n; i++) { const g = R.goodActions ? R.goodActions(window.__GA__.state()) : new Set(); const a = window.__GA__.legalActions().find((x) => g.has(x.id)); if (!a) break; window.__GA__.step(a.id); k++; } return k; }, n);
      const cnt = () => P.page.evaluate(() => window.__PC.audio + window.__PC.media);
      const a0 = await cnt(); await play(8); await settle(P.page); const a1 = await cnt();
      const loc = P.page.locator('[data-precheck-mute]');
      try { await loc.click({ timeout: 3000 }); } catch (e) { status = 'FAIL'; reasons.push(r(`Ses düğmesine dokunulamıyor (${String(e.message).split('\n')[0].slice(0, 80)})`, `#${sel.id}`)); await P.page.evaluate(() => document.querySelector('[data-precheck-mute]').click()); }
      const pressed = await loc.getAttribute('aria-pressed');
      if (pressed === sel.pressed || pressed === null) { status = 'FAIL'; reasons.push(r(`aria-pressed değişmedi (${sel.pressed} → ${pressed})`, `#${sel.id}`)); }
      const b0 = await cnt(); await play(8); await settle(P.page); const b1 = await cnt();
      if (b1 > b0) { status = 'FAIL'; reasons.push(r(`Ses kapalıyken ${b1 - b0} ses kaynağı başlatıldı`, 'main.js ses')); }
      if (a1 === a0 && status === 'PASS') { status = 'WARN'; reasons.push(r('Ses açıkken de oyun adımlarında ses başlatılması gözlenmedi; yalnız düğme durumu doğrulandı', `#${sel.id}`)); }
      await loc.click({ timeout: 3000 }).catch(() => {});
      if ((await loc.getAttribute('aria-pressed')) !== sel.pressed) { status = 'FAIL'; reasons.push(r('İkinci dokunuşta ses geri açılmıyor', `#${sel.id}`)); }
    }
    add(9, 'Ses kapatma düğmesi var ve çalışıyor', status, reasons);
    await P.close();
  }
  if (mainPage.errors.length) add(0, 'Sayfa hatası', 'WARN', mainPage.errors.slice(0, 5).map((e) => r(e)));
} catch (e) {
  add(0, 'Ön kontrol çalıştırılamadı', 'FAIL', [r(String(e.stack || e).slice(0, 400))]);
} finally {
  await Promise.all(browsers.map((b) => b.close().catch(() => {})));
  server.close();
}

checks.sort((a, b) => a.id - b.id);
const report = { gameId: ID, date: new Date().toISOString(), seed, runtimeMs: Date.now() - t0, declares3D, viewports: VIEWPORTS,
  solver: L ? { steps: L.steps, finished: L.finished, notes: L.notes } : null, summary: Object.fromEntries(['PASS', 'WARN', 'FAIL'].map((s) => [s, checks.filter((c) => c.status === s).length])), checks };
const outDir = join(root, 'reports', 'evidence');
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `precheck-${ID}.json`);
writeFileSync(outFile, JSON.stringify(report, null, 2));
console.log(`\nÖn kontrol ${ID} — ${(report.runtimeMs / 1000).toFixed(1)} sn`);
console.table(checks.map((c) => ({ '#': c.id, denetim: c.name.slice(0, 58), durum: c.status, neden: (c.reasons[0]?.msg || '').slice(0, 90) })));
for (const c of checks) if (c.status !== 'PASS' && c.reasons.length) {
  console.log(`\n[${c.status}] ${c.id}. ${c.name}`);
  for (const x of c.reasons.slice(0, 8)) console.log(`  - ${x.msg}${x.loc ? `  @ ${x.loc}` : ''}`);
  if (c.reasons.length > 8) console.log(`  … +${c.reasons.length - 8}`);
}
console.log(`\nRapor: ${outFile.replace(root + sep, '')}  (PASS ${report.summary.PASS} · WARN ${report.summary.WARN} · FAIL ${report.summary.FAIL})`);
process.exit(report.summary.FAIL ? 1 : 0);
