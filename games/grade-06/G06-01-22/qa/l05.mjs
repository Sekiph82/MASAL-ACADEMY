// L05 “Koçun derdi”: gerçek dokunuş ve sürüklemeyle iki boyda oynanır. Her görevde önce o görevin her yanlış
// yolu (her hata kodu) denenir, sonra görev doğru çözülür. Karar veren yalnız ekrandakileri okur (l05-bot.cjs:
// yazılar ve ekran okuyucu adları); oyun durumu yalnız sonucu denetlemek için okunur.
// Kullanım (depo kökünden, sira.sh browser ile): node games/grade-06/G06-01-22/qa/l05.mjs [tohum…]
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';

const game = join(import.meta.dirname, '..', 'game'), shots = join(import.meta.dirname, 'shots', 'l05');
// klasörün kendisi silinmez (başka bir kabuk içinde durabilir)
if (existsSync(shots)) for (const f of readdirSync(shots)) rmSync(join(shots, f), { force: true });
mkdirSync(shots, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = normalize(join(game, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!p.startsWith(game) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const seeds = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [3, 4];
const browser = await chromium.launch();
const report = [];
const IDS = ['diken', 'sirik', 'komur', 'zipir'], ZONE = { Uzak: 'far', 'Çizgi': 'line', 'Pota dibi': 'near' };
for (const seed of seeds) for (const [w, h] of [[1400, 876], [1280, 560]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'tr-TR' });
  const page = await ctx.newPage(), errors = [], problems = new Set(), cdp = await ctx.newCDPSession(page);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=${seed}&mute`);
  await page.waitForFunction(() => window.__GA__);
  await page.addScriptTag({ content: readFileSync(join(import.meta.dirname, 'l05-bot.cjs'), 'utf8') });
  await page.evaluate(() => { const S = window.__GA__.snapshot(); const x = JSON.parse(JSON.stringify(window.__GA__.state())); x.unlocked = 4; window.GAME_RULES.jumpTo(x, 4); window.__GA__.restore({ ...S, ...x, events: [] }); });
  await page.waitForTimeout(600);
  let n = 0, taps = 0, drags = 0;
  const shotDone = new Set(), codes = new Set(), replies = new Set();
  const audit = () => page.evaluate(() => {
    const out = [];
    for (const e of [...document.querySelectorAll('#board button, #controls button, #mute, #mapOpen')].filter((b) => b.checkVisibility() && !b.disabled)) {
      const r = e.getBoundingClientRect(), id = e.dataset.gaAction || e.id || e.className;
      if (r.width < 47.5 || r.height < 47.5) out.push(`küçük ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`taşan ${id}`);
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!e.contains(hit)) out.push(`örtülü ${id} <- ${hit?.className || hit?.id}`);
    }
    const box = (s) => [...document.querySelectorAll(s)].map((e) => [e.className || e.id, e.getBoundingClientRect()]);
    const solid = box('#coach, .counter, .nbook, .pboard, .qcard, .tocoach, .wallist, .notes, #controls button');
    for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
      const [a, p] = solid[i], [b, q] = solid[j];
      if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(`üst üste ${a} / ${b}`);
    }
    for (const e of document.querySelectorAll('.nbook, .pboard, .qcard, .pin, .wallist, #coach')) if (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2) out.push(`sığmayan ${e.className || e.id}`);
    return out;
  });
  const shot = async (name, check = true) => {
    if (check) (await audit()).forEach((p) => problems.add(`${name}: ${p}`));
    await page.screenshot({ path: join(shots, `${w}x${h}-s${seed}-${String(n++).padStart(3, '0')}-${name}.png`) });
  };
  const once = async (name, check) => { if (!shotDone.has(name)) { shotDone.add(name); await shot(name, check); } };
  const state = () => page.evaluate(() => { const S = window.__GA__.state(); const x = S.task.steps[0]; return { li: S.li, ti: S.ti, go: S.waitGo, kind: x.kind, x, h: S.h, fb: S.feedback, failed: !!S.task.failed, mastery: S.mastery }; });
  /** Yalnız ekrandan okunan görünüm. */
  const view = () => page.evaluate((ZONE) => {
    const names = { Diken: 'diken', 'Sırık': 'sirik', 'Kömür': 'komur', 'Zıpır': 'zipir' };
    const zoneOf = (t) => ZONE[Object.keys(ZONE).find((z) => t.includes(z))];
    const actors = [...document.querySelectorAll('.actor')].map((e) => {
      const label = e.getAttribute('aria-label'), name = label.split(':')[0], seen = label.slice(label.lastIndexOf('(') + 1, -1).split(', ');
      const at = seen.find((s) => s.endsWith(' noktasında'));
      return { id: names[name], name, injured: seen.includes('sakat'), ball: seen.includes('top elinde'), bottle: seen.includes('elinde şişe'), number: Number(seen.find((s) => s.startsWith('forma ')).slice(6)), zone: at ? zoneOf(at) : null, selected: e.getAttribute('aria-pressed') === 'true' };
    });
    const duty = {};
    for (const s of document.querySelectorAll('.wallist span')) { const [job, who] = s.textContent.split(': '); duty[job === 'Toplar' ? 'balls' : job === 'Su' ? 'water' : 'vests'] = who; }
    const head = document.querySelector('.nhead b')?.textContent || '';
    const counted = head.includes('sepet') ? 'basket' : head.includes('potaya') ? 'rim' : head ? 'time' : undefined;
    const rows = [...document.querySelectorAll('.nrow')].map((r) => {
      const label = r.querySelector('.marks').getAttribute('aria-label'), [who, rest] = [label.split(',')[0], label.slice(label.indexOf(',') + 2)];
      const [zone, list] = rest.split(': '), marks = list.split(', ');
      return { id: names[who], zone: zoneOf(zone), value: counted === 'time' ? marks.reduce((a, b) => a + Number(b), 0) : marks.filter((m) => (counted === 'basket' ? m === 'sepet' : m !== 'boş')).length };
    });
    const current = document.querySelector('.counter [aria-current]')?.textContent;
    return {
      worry: document.getElementById('goal').textContent, actors, duty, rows, counted,
      defense: [...document.querySelectorAll('.defender')].map((e) => zoneOf(e.getAttribute('aria-label').split(': ')[1])),
      measure: current ? (current.includes('Sepet') ? 'basket' : current.includes('Potaya') ? 'rim' : 'time') : null,
      ids: [...document.querySelectorAll('[data-ga-action]')].filter((e) => !e.disabled).map((e) => e.dataset.gaAction),
      notes: [...document.querySelectorAll('[data-note]')].map((e) => e.textContent),
      cards: Object.fromEntries([...document.querySelectorAll('button.qcard')].map((e) => [e.dataset.card, e.textContent])),
      hung: !!document.querySelector('.pboard.pinned'),
      table: document.querySelector('.ntable') ? [...document.querySelectorAll('.trow[data-p]')].map((r) => ({ id: r.dataset.p, counts: [...r.querySelectorAll('strong')].map((x) => Number(x.textContent)) })) : null,
    };
  }, ZONE);
  const solve = (v) => page.evaluate((v) => window.L05_BOT.solve({ ...v, ids: new Set(v.ids) }), v);
  const measureOf = (text) => page.evaluate((t) => window.L05_BOT.measureOf(t), text);
  const BUSY = /Top havada|bloklanır\./;
  const idle = () => page.waitForFunction((b) => !new RegExp(b).test(document.getElementById('goal').textContent) || window.__GA__.state().waitGo, BUSY.source, { timeout: 40000 });
  const centre = async (sel) => { const r = await page.locator(sel).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
  const touch = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
  async function drag(from, to, name) {
    await touch('touchStart', from);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', { x: from.x + (to.x - from.x) * i / 8, y: from.y + (to.y - from.y) * i / 8 }); await page.waitForTimeout(20); }
    if (name) await once(name, false);
    await touch('touchEnd');
    drags++;
    await page.waitForTimeout(120);
  }
  async function tap(id) {
    await page.tap(`[data-ga-action="${id}"]`, { timeout: 15000 }); taps++;
    await page.waitForTimeout(40);
    const goal = await page.evaluate(() => document.getElementById('goal').textContent);
    if (BUSY.test(goal)) { const demo = goal.includes('bloklanır'); await page.waitForTimeout(demo ? 1000 : 1400); await once(demo ? 'blok-gosterimi' : 'atislar', false); }
    await idle();
    await page.waitForTimeout(60);
  }
  const actor = (p) => `.actor[data-ga-action$="-${p}"]`;
  const floorTile = async (zone) => { const box = await page.locator('.floortile').filter({ hasText: Object.keys(ZONE).find((k) => ZONE[k] === zone) }).boundingBox(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; };
  /** Oyuncuyu yere koyar: sürükleyerek ya da iki dokunuşla. */
  async function put(p, zone, byDrag) {
    if (byDrag) {
      await drag(await centre(actor(p)), await floorTile(zone), 'surukle-oyuncu');
      if ((await state()).h.plan[p] !== zone) problems.add(`sürükleme ${p} -> ${zone} olmadı`);
      return;
    }
    if ((await state()).h.plan[p]) await tap(`sel-${p}`);
    await tap(`sel-${p}`); await tap(`spot-${zone}`);
  }
  async function toCoach(p, name) { await drag(await centre(actor(p)), await centre('#coach'), name); await idle(); }
  async function clear() { for (const p of Object.keys((await state()).h.plan)) await tap(`sel-${p}`); }
  const cardIndex = async (code) => (await state()).x.cards.findIndex((c) => c.code === code);
  async function setup(who, zone, measure, card = true) {
    await clear();
    for (const p of who) await put(p, zone, false);
    if ((await view()).measure !== measure) await tap(`m-${measure}`);
    if (card && !(await state()).h.hung && (await state()).h.hung !== 0) await tap(`q-${await cardIndex(null)}`);
  }
  /** Ekrandan okuyan çözücüyle görevi bitirir. */
  async function finish() {
    for (let k = 0; k < 60; k++) {
      await idle();
      if ((await state()).go) return;
      await tap(await solve(await view()));
    }
  }
  /** Görevin yanlış yolları: her biri bir hata koduyla bitmeli. “Q-” ile başlayanlar panoda yanıt bulan kartlardır. */
  function wrongs(st, v) {
    const kind = st.kind, healthy = v.actors.filter((a) => !a.injured).map((a) => a.id), hurt = v.actors.find((a) => a.injured)?.id;
    const zoneOff = ['far', 'line', 'near'].find((z) => z !== st.open), mOff = ['basket', 'rim', 'time'].find((m) => m !== st.measure);
    const holder = v.actors.find((a) => a.ball).id, who = kind === 'one' ? [holder] : healthy;
    if (kind === 'glance' || kind === 'info') {
      return [
        [kind === 'glance' ? 'E_GLANCE' : 'E_INFO', async () => toCoach(IDS.find((p) => p !== st.target), 'surukle-koca')],
        ['E_NEEDLESS', async () => { await setup([healthy[0]], st.open, 'basket', false); await tap('run'); }],
        ['E_NEEDLESS-kart', async () => { await setup([healthy[0]], st.open, 'basket', false); await once('gereksiz-kartlar', true); await tap(`q-${await cardIndex('E_NEEDLESS')}`); }],
      ];
    }
    if (kind === 'repair') return st.spoil.fault ? [['E_MISSED', async () => { await tap(`q-${await cardIndex(null)}`); await tap('letrun'); }]] : [['E_STOPPED', async () => tap('stop')]];
    if (kind === 'book') return ['E_BOOK_MEASURE', 'E_BOOK_ZONE', 'E_BOOK_WHO'].filter((c) => st.notes.some((x) => x.code === c)).map((c) => [c, async () => tap(`note-${st.notes.findIndex((x) => x.code === c)}`)]);
    if (kind === 'match') {
      const go = async (p, z) => { await put(p, z, false); await tap('run'); };
      return [['E_MATCH_ZONE', async () => go(st.best, zoneOff)], ['E_MATCH_HURT', async () => go(st.rest[0], st.open)], ['E_MATCH_PLAYER', async () => go(healthy.find((p) => p !== st.best), st.open)]];
    }
    const list = [
      ...['E_Q_ZONE', 'E_Q_MEASURE', 'E_Q_LOOK'].filter((c) => st.cards.some((x) => x.code === c)).map((c) => [`Q-${c}`, async () => { await setup([who[0]], st.open, st.measure, false); await tap(`q-${await cardIndex(c)}`); }]),
      ['E_GUESS', async () => { await clear(); await toCoach(who[0], 'surukle-koca'); }],
      ['E_OFF_TOPIC', async () => { await setup(who, zoneOff, st.measure); await tap('run'); }],
      ['E_MEASURE', async () => { await setup(who, st.open, mOff); await tap('run'); }],
    ];
    if (kind === 'one') {
      list.push(['E_GROUP', async () => { await setup([holder, healthy.find((p) => p !== holder)], st.open, st.measure); await tap('run'); }]);
      list.push(['E_READ_COUNT', async () => { await setup(who, st.open, st.measure); await tap('run'); const r = (await view()).rows[0].value; await once('tek-say', true); await tap(`num-${(r + 1) % 11}`); }]);
    } else {
      list.push(['E_ONE', async () => { await setup([who[0]], st.open, st.measure); await tap('run'); }]);
      if (hurt) list.push(['E_GROUP', async () => { await setup([...who, hurt], st.open, st.measure); await tap('run'); }]);
      list.push(['E_ASK_PICK', async () => {
        await setup(who, st.open, st.measure); await tap('run'); await once(`${kind}-defter`, true);
        if (!seen.has('kapat')) { seen.add('kapat'); await page.tap('.nclose'); taps++; await once('defter-kapali', true); await page.tap('.bookbtn'); taps++; await once('defter-yeniden', true); }
        const best = await solve(await view());
        await toCoach(who.find((p) => `line-${p}` !== best), null);
      }]);
    }
    return list;
  }

  const seen = new Set();
  for (let guard = 0; guard < 80; guard++) {
    await idle();
    let s = await state();
    if (s.li !== 4) break;
    const label = `g${s.ti + 1}-${s.kind}`;
    await page.waitForTimeout(150);
    if (s.kind === 'match' && !seen.has('rakip')) { seen.add('rakip'); await once('rakip-hucumda', false); await page.waitForTimeout(2600); }
    await once(`${label}-dert`, true);
    let v = await view();
    // geçersiz dokunuşlar yanıt verir
    if (!seen.has('yanitlar') && (s.kind === 'trial' || s.kind === 'one')) {
      seen.add('yanitlar');
      const open = s.x.open, measure = s.x.measure;
      await tap(`spot-${open}`); replies.add((await state()).fb.key);
      await tap('run'); replies.add((await state()).fb.key);
      await put(IDS.find((p) => !v.actors.find((a) => a.id === p).injured), open, true);
      await tap('run'); replies.add((await state()).fb.key);
      await tap(`m-${measure}`); await tap('run'); replies.add((await state()).fb.key);
      await once('soru-asilmadan', true);
      // kartı sahaya bırakmak asmaz
      await drag(await centre('button.qcard'), { x: w / 2, y: h - 120 });
      if ((await state()).h.hung !== false) problems.add('kart sahaya bırakılınca asıldı');
      // oyuncuyu kenara sürüklemek geri gönderir
      const bench = await centre('.benchtag');
      const on = Object.keys((await state()).h.plan)[0];
      await drag(await centre(actor(on)), { x: bench.x, y: bench.y - 90 });
      if ((await state()).h.plan[on]) problems.add('kenara sürükleme geri göndermedi');
    }
    // önce yanlış yolların her biri
    const tag = s.kind === 'repair' ? `repair-${s.x.spoil.fault ? 'bozuk' : 'saglam'}` : s.kind;
    if (!seen.has(`yanlis-${tag}`)) {
      seen.add(`yanlis-${tag}`);
      for (let i = 0; ; i++) {
        await idle(); s = await state(); v = await view();
        const list = wrongs(s.x, v);
        if (i >= list.length) break;
        const [code, act] = list[i];
        await act();
        await idle();
        let after = await state();
        if (code.startsWith('Q-')) {
          if (after.go || !after.failed || after.fb.tone !== 'warn') { problems.add(`${label} ${code}: kart tepki vermedi (${after.fb.key})`); break; }
          codes.add(after.fb.key);
          await once(`${label}-${code}`, true);
          await finish(); await tap('go');
          continue;
        }
        if (!(after.go && after.failed && after.fb.tone === 'warn')) { problems.add(`${label} ${code}: yanlış yol yakalanmadı (${after.fb.key})`); break; }
        codes.add(after.fb.key);
        await once(`${label}-yanlis-${code}`, true);
        await tap('go');
      }
    }
    // doğru yol: yalnız ekrandan
    let dragged = 0;
    for (let k = 0; k < 60; k++) {
      await idle();
      s = await state();
      if (s.go) break;
      v = await view();
      const id = await solve(v);
      const [verb, p] = id.split('-');
      if (verb === 'sel' && !s.h.plan[p] && v.ids.some((x) => x.startsWith('spot-')) && !['glance', 'info'].includes(s.kind) && dragged < 1) {
        dragged++;
        await put(p, ['far', 'line', 'near'].find((z) => !v.defense.includes(z)), true);
        continue;
      }
      if (verb === 'q') {
        await once(`${label}-kartlar`, true);
        await drag(await centre(`[data-ga-action="${id}"]`), await centre('.pboard'), 'surukle-kart');
        if ((await state()).h.hung === false) problems.add(`${label}: kart sürükleyip asılamadı`);
        continue;
      }
      if (id === 'run' || id === 'letrun') await once(`${label}-asili`, true);
      if (id === 'coach') await once(`${label}-secili`, true);
      if (verb === 'line' || verb === 'num') await once(`${label}-defter`, true);
      if (verb === 'note') await once(`${label}-notlar`, true);
      await tap(id);
      if (id === 'stop') await once(`${label}-durduruldu`, true);
      if (id === 'run' && s.kind === 'match') { await page.waitForTimeout(100); await once('mac-hucum', false); }
    }
    s = await state();
    if (!s.go || s.failed) problems.add(`${label}: ekrandan okuyan çözücü çözemedi (${s.fb.key})`);
    await once(`${label}-sonuc`, true);
    await tap('go');
  }
  const end = await state();
  report.push({ viewport: `${w}x${h}`, seed, taps, drags, level: end.li + 1, mastery: end.mastery['G06-01-22-L05'], wrongKeys: [...codes].sort(), replies: [...replies], errors, problems: [...problems] });
  await ctx.close();
}
await browser.close(); server.close();
writeFileSync(join(import.meta.dirname, 'l05-report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
process.exit(report.some((r) => r.level !== 6 || r.errors.length || r.problems.length) ? 1 : 0);
