// L05 “Koçun derdi”: gerçek dokunuş ve sürüklemeyle iki boyda oynanır. Her türde (bakınca / defterden / atışla /
// son hücum) önce her yanlış yol (her hata kodu) denenir, sonra görev doğru çözülür. Karar veren yalnız ekrandakileri okur (l05-bot.cjs:
// yazılar ve ekran okuyucu adları); oyun durumu yalnız sonucu denetlemek için okunur.
// Kullanım (depo kökünden, sira.sh browser ile): node games/grade-06/G06-01-22/qa/l05.mjs [tohum…]
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';

const game = join(import.meta.dirname, '..', 'game'), shots = join(import.meta.dirname, 'shots', 'l05');
// eski görüntüler koşu başında silinmez: yarıda kalan koşu klasörü boşaltmasın (sonda ayıklanır)
mkdirSync(shots, { recursive: true });
const began = Date.now();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = normalize(join(game, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!p.startsWith(game) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const seeds = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [3, 4];
const browser = await chromium.launch();
// tek kuyruk çağrısı kısa kalsın: SIZE=1400 ya da SIZE=1280 yalnız o boyu koşar
const sizes = [[1400, 876], [1280, 560]].filter(([w]) => !process.env.SIZE || String(w) === process.env.SIZE);
const report = [];
const IDS = ['diken', 'sirik', 'komur', 'zipir'], ZONE = { Uzak: 'far', 'Çizgi': 'line', 'Pota dibi': 'near' };
for (const seed of seeds) for (const [w, h] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'tr-TR' });
  const page = await ctx.newPage(), errors = [], problems = new Set(), cdp = await ctx.newCDPSession(page);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=${seed}&mute`);
  await page.waitForFunction(() => window.__GA__);
  await page.addScriptTag({ content: readFileSync(join(import.meta.dirname, 'l05-bot.cjs'), 'utf8') });
  await page.evaluate(async () => { window.__lex = window.L05_BOT.lexicon(await (await fetch('i18n/tr.json')).json()); });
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
    const solid = box('#coach, .counter, .nbook, .pincard, .pboard, .qboard, .claims, .guessq, .mine, .tocoach, .wallist, #controls button');
    for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
      const [a, p] = solid[i], [b, q] = solid[j];
      if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(`üst üste ${a} / ${b}`);
    }
    for (const e of document.querySelectorAll('.nbook, .pboard, .qboard, .qline, .wallist, .claim, .page, .pbtn, #coach')) if (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2) out.push(`sığmayan ${e.className || e.id}`);
    return out;
  });
  const shot = async (name, check = true) => {
    if (check) (await audit()).forEach((p) => problems.add(`${name}: ${p}`));
    await page.screenshot({ path: join(shots, `${w}x${h}-s${seed}-${String(n++).padStart(3, '0')}-${name}.png`) });
  };
  const once = async (name, check) => { if (!shotDone.has(name)) { shotDone.add(name); await shot(name, check); } };
  const state = () => page.evaluate(() => { const S = window.__GA__.state(); const x = S.task.steps[0]; return { li: S.li, ti: S.ti, go: S.waitGo, kind: x.kind, x, h: S.h, fb: S.feedback, failed: !!S.task.failed, mastery: S.mastery }; });
  /** Defterde bir kez okunan sayfalar akılda kalır (defter kapalıyken de). */
  let memory = null;
  const view = async () => {
    const v = await screen(), key = JSON.stringify([v.claims, v.defense]);
    if (v.pages) memory = { key, pages: v.pages };
    else if (memory?.key === key) v.pages = memory.pages;
    return v;
  };
  /** Yalnız ekrandan okunan görünüm. */
  const screen = () => page.evaluate((ZONE) => {
    const names = { Diken: 'diken', 'Sırık': 'sirik', 'Kömür': 'komur', 'Zıpır': 'zipir' };
    const zoneOf = (t) => ZONE[Object.keys(ZONE).find((z) => t.includes(z))];
    const measureOf = (t) => (t.includes('Sepete') ? 'basket' : t.includes('Çembere') ? 'rim' : 'time');
    const actors = [...document.querySelectorAll('.actor')].map((e) => {
      const label = e.getAttribute('aria-label'), name = label.split(':')[0], seen = label.slice(label.lastIndexOf('(') + 1, -1).split(', ');
      const at = seen.find((s) => s.endsWith(' noktasında')), score = seen.find((s) => s.startsWith('skor '));
      return { id: names[name], name, injured: seen.includes('sakat'), ball: seen.includes('top elinde'), bottle: seen.includes('elinde şişe'), number: Number(seen.find((s) => s.startsWith('forma ')).slice(6)), zone: at ? zoneOf(at) : null, selected: e.getAttribute('aria-pressed') === 'true', score: score ? Number(score.slice(5)) : undefined };
    });
    const duty = {};
    for (const s of document.querySelectorAll('.wallist span')) { const [job, who] = s.textContent.split(': '); duty[job === 'Toplar' ? 'balls' : job === 'Su' ? 'water' : 'vests'] = who; }
    const claims = [...document.querySelectorAll('.claim > span:last-child')].map((e) => { const i = e.textContent.indexOf(': “'); return { id: names[e.textContent.slice(0, i)], text: e.textContent.slice(i + 3, -1) }; });
    const pages = document.querySelector('.nbook.pages') ? [...document.querySelectorAll('.page')].map((p) => {
      const title = p.querySelector('.ptitle').textContent;
      return { zone: zoneOf(title.split(' · ')[0]), measure: measureOf(title.split(' · ')[1]), rows: [...p.querySelectorAll('.pbtn:not(.eq)')].map((b) => { const m = b.textContent.match(/^(\S+) (?:(\d+) atışta )?(\d+)/); return { id: names[m[1]], v: Number(m[3]) / Number(m[2] || 10) }; }) };
    }) : null;
    const current = document.querySelector('.qboard [aria-current]')?.textContent;
    const where = document.querySelector('.qslot[data-part="where"] span')?.textContent || '';
    const shooters = actors.filter((a) => a.score !== undefined).map((a) => a.id);
    // eski + yeni kartı: karar toplamdan okunur
    for (const line of document.querySelectorAll('.sumcard span[data-p]')) {
      const m = line.textContent.match(/= (\d+)(?: sn)? \((\d+)/), a = actors.find((x) => x.id === line.dataset.p);
      if (m && a) a.score = Number(m[1]) / Number(m[2]);
    }
    // ne sayıldığı iddialardan ya da iğneli karttan okunur; skor ekranında son okunan geçerlidir
    const read = claims.length ? window.L05_BOT.read(window.__lex, claims).measure : document.querySelector('.pincard') ? measureOf(document.querySelector('.pincard').textContent) : undefined;
    if (read) window.__counted = read;
    return {
      actors, duty, claims, pages, shooters, counted: read || window.__counted,
      defense: [...document.querySelectorAll('.defender')].map((e) => zoneOf(e.getAttribute('aria-label').split(': ')[1])),
      measure: current ? measureOf(current) : null,
      none: !!document.querySelector('.nonebtn[aria-pressed="true"]'),
      zone: where.startsWith('Uzak') ? 'far' : where.startsWith('Çizgi') ? 'line' : where.startsWith('Pota') ? 'near' : null,
      ids: [...document.querySelectorAll('[data-ga-action]')].filter((e) => !e.disabled).map((e) => e.dataset.gaAction),
      table: document.querySelector('.ntable') ? [...document.querySelectorAll('.trow[data-p]')].map((r) => ({ id: r.dataset.p, counts: [...r.querySelectorAll('strong')].map((x) => { const m = x.textContent.replace('★', '').match(/^(\d+)(?: (\d+) atışta)?/); return Number(m[1]) / Number(m[2] || 10); }) })) : null,
    };
  }, ZONE);
  /** İş listesi kapalı durur: işe bakılacak görevde bir dokunuşla açılır. */
  const openList = async () => { if (await page.locator('.wallist .flap[aria-expanded="false"]').count()) { await page.tap('.wallist .flap'); taps++; await page.waitForTimeout(60); } };
  const closeList = async () => { if (await page.locator('.wallist .flap[aria-expanded="true"]').count()) { await page.tap('.wallist .flap'); taps++; await page.waitForTimeout(60); } };
  const solve = (v) => page.evaluate((v) => window.L05_BOT.solve({ ...v, ids: new Set(v.ids) }, window.__lex), v);
  const BUSY = /Top havada|bloklanır\./;
  /** Tartışma oynarken denetim yoktur: sahne gelene dek beklenir (ilk ikisinde düğmeyle geçilir). */
  let skipped = 0;
  const entered = async () => {
    const skip = page.locator('.skipper');
    if (await skip.count()) { if (skipped < 1) { skipped++; await once('tartisma', false); await skip.tap(); taps++; } else { await page.waitForTimeout(900); await once('tartisma-suruyor', false); await skip.waitFor({ state: 'detached', timeout: 20000 }); } }
  };
  const idle = async () => { await entered(); await page.waitForFunction((b) => !new RegExp(b).test(document.getElementById('goal').textContent) || window.__GA__.state().waitGo, BUSY.source, { timeout: 40000 }); await entered(); };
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
  const openBook = async () => { if (!(await page.locator('.nbook.pages').count())) { await page.tap('.bookbtn'); taps++; await page.waitForTimeout(80); } };
  const closeBook = async () => { if (await page.locator('.bookbtn[aria-expanded="true"]').count()) { await page.tap('.bookbtn'); taps++; await page.waitForTimeout(80); } };
  async function tap(id) {
    if (id === 'open-book') return openBook();
    if (id === 'open-list') return openList();
    if (id.startsWith('note-')) await openBook();
    else if (!id.startsWith('go') && !id.startsWith('line-') && id !== 'tie') await closeBook();
    await page.tap(`[data-ga-action="${id}"]`, { timeout: 15000 }); taps++;
    await page.waitForTimeout(40);
    const goal = await page.evaluate(() => document.getElementById('goal').textContent);
    if (BUSY.test(goal)) { const demo = goal.includes('bloklanır'); await page.waitForTimeout(demo ? 1000 : 1400); await once(demo ? 'blok-gosterimi' : 'atislar', false); }
    await idle();
    await page.waitForTimeout(60);
  }
  const actor = (p) => `.actor[data-ga-action$="-${p}"]`;
  const floorTile = async (zone) => { const box = await page.locator('.floortile').filter({ hasText: Object.keys(ZONE).find((k) => ZONE[k] === zone) }).boundingBox(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; };
  /** Panoda “kim”: oyuncuya dokunulur ya da yerdeki noktaya sürüklenir. */
  async function send(p, zone) {
    await closeBook();
    await drag(await centre(actor(p)), await floorTile(zone), 'surukle-oyuncu');
    const h = (await state()).h;
    if (!h.who.includes(p) || h.zone !== zone) problems.add(`sürükleme ${p} -> ${zone} olmadı`);
  }
  async function toCoach(p, name) { await closeBook(); await drag(await centre(actor(p)), await centre('#coach'), name); await idle(); }
  async function gather(who) {
    for (const p of (await state()).h.who) if (!who.includes(p)) await tap(`sel-${p}`);
    for (const p of who) if (!(await state()).h.who.includes(p)) await tap(`sel-${p}`);
  }
  async function setup(who, zone, measure) {
    await gather(who);
    if ((await state()).h.zone !== zone) await tap(`spot-${zone}`);
    if (measure && (await state()).h.measure !== measure) await tap(`m-${measure}`);
  }
  /** Atışma: yarı yolda tahmin, sonra sonuç. İlkinde kapatıp açılır: atışma ve tahmin yerinde durmalı. */
  async function watchRace(label) {
    await page.waitForSelector('button.guess', { timeout: 40000 });
    await once(`${label}-yari`, true);
    if (!seen.has('yeniden')) {
      seen.add('yeniden');
      const before = (await state()).h, snap = await page.evaluate(() => window.__GA__.snapshot());
      // tohumlu adres kayıt tutmaz: sayfa yenilenip anlık görüntü geri yüklenir
      await page.reload(); await page.waitForFunction(() => window.__GA__);
      await page.evaluate((s) => window.__GA__.restore({ ...window.GAME_RULES.upgrade(s), events: [] }), snap);
      await page.waitForSelector('button.guess', { timeout: 40000 });
      await page.addScriptTag({ content: readFileSync(join(import.meta.dirname, 'l05-bot.cjs'), 'utf8') });
      await page.evaluate(async () => { window.__lex = window.L05_BOT.lexicon(await (await fetch('i18n/tr.json')).json()); });
      const after = (await state()).h;
      if (after.phase !== 'race' || !after.half || JSON.stringify(after.ran) !== JSON.stringify(before.ran)) problems.add('yeniden açılışta atışma yerinde değil');
      await once('yeniden-yari', true);
    }
    await page.locator('button.guess').first().tap(); taps++;
    await page.waitForTimeout(900); await once(`${label}-ikinci-yari`, false);
    await page.waitForSelector('[data-ga-action="tie"]', { timeout: 40000 });
  }
  /** Görevin yanlış yolları: her biri bir hata koduyla bitmeli. */
  function wrongs(st, v) {
    const kind = st.kind, healthy = v.actors.filter((a) => !a.injured).map((a) => a.id), hurt = v.actors.find((a) => a.injured)?.id;
    const count = (p) => st.data[p][st.open].filter((x) => x.r === 2).length;
    if (kind === 'look') {
      const claimant = st.claimants.find((p) => p !== st.target), outsider = IDS.find((p) => !st.claimants.includes(p) && p !== st.target);
      const code = ['tall', 'small'].includes(st.variant) ? 'E_GLANCE' : 'E_INFO';
      return [
        [code, async () => toCoach(claimant, 'surukle-koca')],
        [code, async () => { await tap('none'); await toCoach(outsider); }],
        ['E_NEEDLESS', async () => { await setup([healthy[0]], st.open, 'basket'); await tap('run'); }],
        ['defter', async () => tap('note-0')],
      ];
    }
    const zoneOff = st.guard?.[0] ?? ['far', 'line', 'near'].find((z) => z !== st.open), mOff = ['basket', 'rim', 'time'].find((m) => m !== st.measure);
    if (kind === 'match') {
      const off = ['far', 'line', 'near'].find((z) => z !== st.open), go = async (p, z) => { await setup([p], z); await tap('run'); };
      const worse = healthy.find((p) => p !== st.best && count(p) < count(st.best));
      return [['E_MATCH_ZONE', async () => go(st.best, off)], ['E_MATCH_HURT', async () => go(st.rest[0], st.open)], ...(worse ? [['E_MATCH_PLAYER', async () => go(worse, st.open)]] : [])];
    }
    const pages = ['E_BOOK_MEASURE', 'E_BOOK_ZONE', 'E_BOOK_WHO'].filter((c) => st.pages.some((x) => x.code === c)).map((c) => [c, async () => tap(`note-${st.pages.findIndex((x) => x.code === c)}`)]);
    const list = [['E_GUESS', async () => { await gather([]); await toCoach(st.who[0], 'surukle-koca'); }], ...pages];
    if (kind === 'page') {
      const i = st.pages.findIndex((p) => !p.code), rows = st.pages[i].rows;
      list.push(['E_ASK_PICK', async () => { await tap(`note-${i}`); await once('sayfa-panoda', true); await tap(rows[0].v === rows[1].v ? `line-${rows[0].p}` : 'tie'); }]);
      return list;
    }
    const third = healthy.find((p) => !st.who.includes(p));
    list.push(['E_OFF_TOPIC', async () => { await setup(st.who, zoneOff, st.measure); await tap('run'); }]);
    list.push(['E_MEASURE', async () => { await setup(st.who, st.open, mOff); await tap('run'); }]);
    list.push(['E_ONE', async () => { await setup([st.who[0]], st.open, st.measure); await tap('run'); }]);
    if (third) list.push(['E_GROUP', async () => { await setup([st.who[0], third], st.open, st.measure); await tap('run'); }]);
    if (hurt) list.push(['E_GROUP', async () => { await setup([st.who[0], hurt], st.open, st.measure); await tap('run'); }]);
    list.push(['E_ASK_PICK', async () => {
      await setup(st.who, st.open, st.measure); await tap('run'); await watchRace('yanlis-atisma'); await once('atisma-bitti', true);
      const wrong = st.best ? `line-${st.who.find((p) => p !== st.best)}` : `line-${st.who[0]}`;
      await tap(wrong);
    }]);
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
    // eksik parçayla düdük çalmaz; her eksik kendi yanıtını verir
    if (!seen.has('yanitlar') && s.kind === 'duel') {
      seen.add('yanitlar');
      const open = s.x.open, measure = s.x.measure;
      await tap('run'); replies.add((await state()).fb.key);
      await tap('sel-' + s.x.who[0]);
      await tap('run'); replies.add((await state()).fb.key);
      await tap(`spot-${open}`);
      await tap('run'); replies.add((await state()).fb.key);
      await tap(`m-${measure}`); await once('soru-panoda', true);
      // oyuncuyu kenara sürüklemek panodan siler
      const bench = await centre('.benchtag'), on = (await state()).h.who[0];
      await drag(await centre(actor(on)), { x: bench.x, y: bench.y - 90 });
      if ((await state()).h.who.includes(on)) problems.add('kenara sürükleme geri göndermedi');
      await openList(); await once('is-listesi', true); await closeList();
      await openBook(); await once('defter-acik', true); await closeBook();
    }
    // önce yanlış yolların her biri
    const tag = s.kind;
    if (!seen.has(`yanlis-${tag}`)) {
      seen.add(`yanlis-${tag}`);
      for (let i = 0; ; i++) {
        await idle(); s = await state(); v = await view();
        const list = wrongs(s.x, v);
        if (i >= list.length) break;
        const [code, act] = list[i];
        await act();
        await idle();
        const after = await state();
        if (!(after.go && after.failed && after.fb.tone === 'warn') && !(code === 'E_ASK_PICK' && after.go && after.failed)) { problems.add(`${label} ${code}: yanlış yol yakalanmadı (${after.fb.key})`); break; }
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
      // ilk oyuncu sürüklenerek boş yere gönderilir
      if (verb === 'sel' && !s.h.who.includes(p) && ['duel', 'match'].includes(s.kind) && dragged < 1) {
        dragged++;
        await send(p, ['far', 'line', 'near'].find((z) => !v.defense.includes(z)));
        continue;
      }
      if (id === 'run') await once(`${label}-asili`, true);
      if (id === 'coach') await once(`${label}-secili`, true);
      if (verb === 'line' || id === 'tie') await once(`${label}-skor`, true);
      if (verb === 'note') { await openBook(); await once(`${label}-defter`, true); }
      await tap(id);
      if (verb === 'note') { await page.waitForTimeout(500); await once(`${label}-canlandirma`, false); await page.waitForTimeout(1200); await once(`${label}-pano`, true); }
      if (id === 'coach' && s.kind === 'look') { await page.waitForTimeout(1500); await once(`${label}-sahada`, true); }
      if (id === 'run' && s.kind === 'duel') await watchRace(label);
      if (id === 'run' && s.kind === 'match') { await page.waitForTimeout(100); await once('mac-hucum', false); }
    }
    s = await state();
    if (!s.go || s.failed) problems.add(`${label}: ekrandan okuyan çözücü çözemedi (${s.fb.key})`);
    await idle(); await page.waitForTimeout(300);
    await once(`${label}-sonuc`, true);
    await tap('go');
  }
  const end = await state();
  report.push({ viewport: `${w}x${h}`, seed, taps, drags, level: end.li + 1, mastery: end.mastery['G06-01-22-L05'], wrongKeys: [...codes].sort(), replies: [...replies], errors, problems: [...problems] });
  await ctx.close();
}
await browser.close(); server.close();
// koşu tamamlandı: yalnız bu koşunun görüntüleri kalır
for (const f of readdirSync(shots)) if (sizes.some(([w]) => f.startsWith(`${w}x`)) && statSync(join(shots, f)).mtimeMs < began - 2000) rmSync(join(shots, f), { force: true });
writeFileSync(join(import.meta.dirname, `l05-report${process.env.SIZE ? `-${process.env.SIZE}` : ''}.json`), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
process.exit(report.some((r) => r.level !== 6 || r.errors.length || r.problems.length) ? 1 : 0);
