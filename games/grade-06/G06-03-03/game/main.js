(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, Z = window.KE_MAZE, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search), fast = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || fast, KEY = 'kelime-eslestirme-v1';
  const ICON = { up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11', mute: 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5', map: 'M4 20V8l8-5 8 5v12M4 20h16M9 20v-6h6v6', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', listen: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4' };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
  let opts = { tempo: 'calm', music: true, view: 'auto' }, muted = params.has('mute'), paused = false, open = null, queued = false, saveTimer, sim = null, simKey = '', dealKey = '', tile = 40, msg = null, noteOff = null; // yürümeye başlayınca açıklama kapanır: alçak ekranda İpucu yeniden görünür
  const pairs = [];
  let row = 0, faceAt = 0;
  try { Object.assign(opts, JSON.parse(localStorage.getItem(KEY + '-ayar')) || {}); } catch { /* depolama kapalı olabilir */ }
  const ses = window.KE_SES($('caption'), { lamp: t('cap.lamp'), right: t('cap.right'), wrong: t('cap.wrong'), splash: t('cap.splash'), lens: t('cap.lens'), win: t('cap.win') });
  function setMute(v) { muted = !!v; ses.mute(muted); if (muted) window.speechSynthesis?.cancel(); $('mute').innerHTML = icon(muted ? 'mute' : 'sound'); $('mute').setAttribute('aria-label', t(muted ? 'muted' : 'mute')); $('mute').setAttribute('aria-pressed', String(muted)); }
  setMute(muted); $('mute').onclick = () => setMute(!muted); $('map').innerHTML = icon('map'); $('gear').innerHTML = icon('gear'); $('listen').innerHTML = icon('listen');
  $('map').onclick = () => { open = open === 'map' ? null : 'map'; render(); }; $('gear').onclick = () => { open = open === 'gear' ? null : 'gear'; render(); };
  const el = (p, tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; p.append(e); return e; };
  const btn = (p, id, txt, cls, label) => { const e = el(p, 'button', cls, txt); e.type = 'button'; if (id) e.dataset.gaAction = id; if (label) e.setAttribute('aria-label', label); return e; };
  const legal = () => new Set((K.S.done ? R.actions(K.S) : api.legalActions()).map((a) => a.id));
  function act(id) {
    if (paused || !legal().has(id)) return;
    if (K.S.done && id !== 'listen') { const s = api.snapshot(); R.apply(s, { id }); api.restore(s); relay(); save(); return; } // bitmiş oyunda çekirdek eylem vermez
    api.step(id);
  }
  const playing = () => ['syn', 'lens', 'ant'].includes(K.S.step) && !open;

  // --- sahne ve yerleşim
  const sahne = window.KE_SAHNE({ parent: $('stage'), reduced, tick, onReady: () => { layout(); if (sim) sahne.bind(sim); }, onQuality: (q, auto) => { document.documentElement.dataset.quality = q; if (auto) say('info', t('set.lowauto')); } });
  sahne.quality(params.has('low') ? 'low' : opts.view);
  function layout() {
    const r = $('world').getBoundingClientRect(); tile = Math.floor(Math.min(r.width / Z.W, r.height / Z.H)); const w = tile * Z.W, h = tile * Z.H, x = Math.round(r.left + (r.width - w) / 2), y = Math.round(r.top + (r.height - h) / 2);
    Object.assign($('words').style, { left: x - r.left + 'px', top: y - r.top + 'px', width: w + 'px', height: h + 'px' }); Object.assign($('gauge').style, { left: x - r.left + tile * 4.4 + 'px', top: y - r.top + tile * (Z.H - 0.5) + 'px' }); sahne.resize({ x, y, tile }); place();
  }
  addEventListener('resize', () => requestAnimationFrame(layout));
  const at = (n) => (n + 0.5) * tile + 'px';
  function place() { for (const e of $('words').children) if (e.dataset.x) { e.style.left = at(+e.dataset.x); e.style.top = at(+e.dataset.y); } labels(); held(); }
  // Kıtır önündeki sözcüğü ağzında tutar: levha başın hemen önünde durur, yüzü örtmez.
  function held() {
    const f = sim?.facing, e = $('words').querySelector('.word.held'); if (!e || f?.kind !== 'word') return;
    const x = (sim.hero.x / 16) * tile, y = (sim.hero.y / 16) * tile, lim = e.offsetWidth / 2, side = f.dir === 'left' ? -1 : f.dir === 'right' ? 1 : 0;
    e.style.left = Math.max(lim, Math.min(tile * Z.W - lim, x + side * (lim + tile * 0.55))) + 'px';
    e.style.top = Math.max(26, Math.min(tile * Z.H - 26, y + (f.dir === 'up' ? -1.15 : f.dir === 'down' ? 1 : 0.2) * tile)) + 'px';
    clearOwl(e);
  }
  // Sözcük labirentten tabeladaki boşluğa uçar; cümle onunla okunur.
  function fly(word) {
    const from = [...$('words').querySelectorAll('.word')].find((e) => e.textContent === word), to = $('sentence').querySelector('b'); if (!from || !to || reduced) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), g = el(document.body, 'div', 'word ghost', word); g.setAttribute('aria-hidden', 'true'); g.style.left = a.left + a.width / 2 + 'px'; g.style.top = a.top + a.height / 2 + 'px';
    g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.85)`, opacity: .9 }], { duration: 480, easing: 'cubic-bezier(.3,.8,.3,1)' }).onfinish = () => g.remove();
  }

  // --- kurallar → labirent
  function sync() {
    const S = K.S, lv = R.level(S), key = `${S.seed}:${lv.id}:${S.visits[lv.id]}`, dk = `${key}:${S.deal}:${S.step === 'end' || S.step === 'lesson' ? S.step : S.step === 'ant' ? 'ant' : 'yol'}`;
    if (key !== simKey) { simKey = key; dealKey = ''; pairs.length = 0; row = 0; sim = Z.create({ map: S.map, blots: lv.blots, tempo: opts.tempo === 'quick' ? 1.35 : 1, seed: S.seed + S.li }); sahne.bind(sim); }
    if (dk === dealKey) return; dealKey = dk; sim.halt(); sim.facing = null;
    if (S.step === 'ant') { sim.setWords([]); if (!sim.flip) sim.startFlip(); S.labels.forEach((w, i) => { sim.flyers[i].tried = S.tried.includes(w); }); }
    else { if (sim.flip) sim.endFlip(); sim.lens = null; sim.setWords(S.step === 'syn' ? S.board.map((b, i) => ({ i, w: b.w, slot: b.slot })) : []); for (const w of sim.words) if (S.tried.includes(w.w)) w.on = false; if (S.step === 'lens') sim.placeLens(); }
    drawWords(S);
  }
  let shown = new Map();
  function drawWords(S) {
    const box = $('words'), next = new Map(), old = shown;
    box.querySelectorAll('.fly,.lens,.owl').forEach((e) => e.remove());
    if (S.step === 'syn' || S.step === 'ant') { const q = sim.perch(), o = btn(box, null, undefined, 'owl', t('owl')); o.innerHTML = '<img src="assets/img/baykus.webp" alt=""><span></span>'; o.lastChild.textContent = t('hint'); o.dataset.x = q.x; o.dataset.y = q.y; }
    if (S.step === 'syn') S.board.forEach((b, i) => { const p = sim.words[i]; let e = old.get(b.w); if (!e || !e.isConnected || e.classList.contains('gone')) { e = btn(box, null, b.w, 'word come'); } e.dataset.gaAction = 'word-' + i; e.setAttribute('aria-label', t('word', { w: b.w })); e.dataset.x = p.x; e.dataset.y = p.y; e.classList.remove('off', 'held'); next.set(b.w, e); });
    for (const [w, e] of old) if (!next.has(w)) { delete e.dataset.gaAction; e.classList.add('gone'); setTimeout(() => e.remove(), reduced ? 0 : 340); }
    shown = next;
    if (S.step === 'lens') { const e = btn(box, 'lens', undefined, 'lens', t('lens')); e.dataset.x = sim.lens.x; e.dataset.y = sim.lens.y; }
    if (S.step === 'ant') S.labels.forEach((w, i) => { const e = btn(box, 'fly-' + i, w, 'word fly', t('fly', { w })); e.dataset.fly = i; });
    place();
  }
  function labels() { for (const e of $('words').querySelectorAll('.fly')) { const g = sim.flyers[+e.dataset.fly]; if (!g) continue; const x = (g.x / 16) * tile, y = (g.y / 16) * tile, lim = e.offsetWidth / 2; const under = sim.facing?.kind === 'fly' && sim.facing.i === +e.dataset.fly && sim.hero.y < g.y - 4; // Kıtır üstten geldiyse levha başını örtmesin
      e.style.left = Math.max(lim, Math.min(tile * Z.W - lim, x)) + 'px'; e.style.top = Math.max(26, Math.min(tile * Z.H - 26, y + (under ? 0.95 : -1.02) * tile)) + 'px'; clearOwl(e); }
    // Yakın uçan dostların levhaları üst üste binmez: alttaki dostun levhası ayağının altına iner.
    const L = [...$('words').querySelectorAll('.fly')].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top));
    L.forEach((e, i) => { for (const o of L.slice(0, i)) { const dx = Math.abs(parseFloat(e.style.left) - parseFloat(o.style.left)), dy = parseFloat(e.style.top) - parseFloat(o.style.top); if (dx < (e.offsetWidth + o.offsetWidth) / 2 + 2 && Math.abs(dy) < e.offsetHeight + 2) { const y = (sim.flyers[+e.dataset.fly].y / 16) * tile + 0.95 * tile; e.style.top = Math.min(tile * Z.H - 26, Math.max(y, parseFloat(o.style.top) + e.offsetHeight + 4)) + 'px'; } } });
  }
  // Levha baykuşun (İpucu) üstüne binmez: yanından geçer.
  function clearOwl(e) {
    const o = $('words').querySelector('.owl'); if (!o) return;
    const ox = parseFloat(o.style.left), oy = parseFloat(o.style.top), x = parseFloat(e.style.left), y = parseFloat(e.style.top), w = (o.offsetWidth + e.offsetWidth) / 2 + 4, h = (o.offsetHeight + e.offsetHeight) / 2 + 8;
    if (Math.abs(x - ox) < w && Math.abs(y - oy) < h) e.style.left = (x < ox && ox - w - e.offsetWidth / 2 >= 0 ? ox - w : ox + w) + 'px';
  }

  // --- her kare
  let lastFacing = null;
  function tick(ms) {
    if (!sim) return; const live = playing() && !paused; if (live) sim.update(ms);
    if (sim.flip) labels(); gauge();
    // Leke bir sözcük kartının altına girerse kart saydamlaşır: düşman kartın arkasında gizlenmez.
    for (const e of $('words').querySelectorAll('.word')) { const x = parseFloat(e.style.left), y = parseFloat(e.style.top), w = e.offsetWidth / 2 + tile * 0.35, h = tile * 0.9; e.classList.toggle('over', !(sim.stun > 0) && sim.ghosts.some((g) => g.state === 'out' && Math.abs((g.x / 16) * tile - x) < w && Math.abs((g.y / 16) * tile - y) < h)); }
    for (const e of sim.drain()) {
      if (e.type === 'crumb') { sahne.fx('crumb', e); ses.play('crumb', e.n); gauge(); ses.warm(sim.eaten / sim.total); if (msg && msg.kind !== 'info') { msg = null; refresh(); } }
      else if (e.type === 'caught') { sahne.fx('caught', e); ses.play('splash'); say('bad', t('caught', { name: t('name.' + Z.BLOTS[e.i].name) })); }
      else if (e.type === 'face') { ses.play('face'); msg = null; faceAt = performance.now(); render(); fly(e.kind === 'word' ? K.S.board[e.i]?.w : K.S.labels[e.i]); }
      else if (e.type === 'lamp') { sahne.fx('lamp'); ses.play('lamp'); say('good', t(sim.awake ? 'lamp' : 'lamp.first', { total: Z.LAMP })); }
      else if (e.type === 'hide') say('info', t('hide'));
      else if (e.type === 'dash') { sahne.fx('dash', e); ses.play('face'); }
      else if (e.type === 'lens') act('lens');
      else if (e.type === 'bite') act(e.kind + '-' + e.i);
    }
    const f = sim.facing && live ? sim.facing.kind + sim.facing.i : null; if (f !== lastFacing) { lastFacing = f; refresh(); }
  }
  // Yıldız sayacı: kaç yıldız toplandı, lamba kaçta dolar. Lekeler kuruyken aynı yer kalan süreyi gösterir.
  function gauge() {
    const e = $('gauge'), dry = sim.stun > 0 && sim.awake > 0, n = Math.round((dry ? sim.stun / sim.stunMax : sim.charge / Z.LAMP) * 100), k = `${dry}:${n}:${sim.charge}`; if (e.dataset.k === k) return;
    if (!dry && e.dataset.n && +e.dataset.n !== sim.charge && !reduced) { e.classList.remove('tick'); void e.offsetWidth; e.classList.add('tick'); } e.dataset.n = sim.charge;
    e.dataset.k = k; e.classList.toggle('dry', dry); e.querySelector('b').textContent = dry ? t('gauge.dry') : t('gauge', { n: sim.charge, total: Z.LAMP }); e.querySelector('i').style.width = n + '%';
  }
  function say(kind, text) { msg = { kind, text }; refresh(); }

  // --- yön: kaydırma, düğme, dokunma, klavye
  const soon = () => performance.now() - faceAt < 450; // yürüyüşün devamı olan basış ısırık sayılmaz
  function steer(d) { if (!playing() || paused || !sim || (sim.facing && d === sim.facing.dir && soon())) return; sim.press(d); ses.run(true); if (msg || (sim.moving && K.S.note !== noteOff)) { msg = null; if (sim.moving) noteOff = K.S.note; refresh(); } }
  const pad = $('pad'), padB = {};
  for (const d of ['up', 'left', 'right', 'down']) { const b = padB[d] = btn(pad, null, undefined, d, t('dir.' + d)); b.innerHTML = icon(d); b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('on'); steer(d); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, () => b.classList.remove('on')); b.addEventListener('click', (e) => { if (e.detail === 0) steer(d); }); }
  const mid = btn(pad, null, t('mid.stop'), 'mid'); mid.addEventListener('click', () => { if (!playing() || !sim) return; if (sim.facing) sim.bite(); else sim.halt(); });
  $('push').addEventListener('click', () => { if (!playing() || !sim?.shove()) return; ses.play('tap'); msg = null; refresh(); });
  let drag = null, swiped = 0;
  $('world').addEventListener('pointerdown', (e) => { ses.run(true); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; });
  addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; if (drag.dir !== d) steer(d); drag.dir = d; drag.moved = true; drag.x = e.clientX; drag.y = e.clientY; });
  const drop = (e) => { if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null; if (d.moved) { swiped = performance.now(); return; } if (e.type === 'pointerup' && playing() && !e.target.closest?.('button')) { const r = $('words').getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / tile), y = Math.floor((e.clientY - r.top) / tile); const c = [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => ({ x: x + a, y: y + b })).find((q) => sim.walk(q.x, q.y)); if (c) { msg = null; if (sim.travel(c)) noteOff = K.S.note; refresh(); } } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ga-action]'); if (!b || performance.now() - swiped < 80) return; const id = b.dataset.gaAction, n = Number(id.split('-')[1]); ses.run(true);
    if (!fast && playing() && sim) {
      if (/^(word|fly)/.test(id) && sim.facing && soon()) return;
      msg = null; if (/^(word|fly|lens)/.test(id)) noteOff = K.S.note;
      if (id.startsWith('word-')) { const w = sim.words.find((x) => x.i === n); if (w && sim.travel(w)) return refresh(); }
      if (id === 'lens' && sim.lens && sim.travel(sim.lens)) return refresh();
      if (id.startsWith('fly-') && sim.chase(n)) return refresh();
      if (/^(word|fly|lens)/.test(id)) return; // yol yoksa uzaktan ısırılmaz
    }
    act(id);
  });
  addEventListener('keydown', (e) => { const d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (d && !e.repeat) { e.preventDefault(); steer(d); } });

  // --- yazılar
  function rich(p, text) { p.replaceChildren(); text.split('*').forEach((x, i) => { if (x) p.append(i % 2 ? Object.assign(document.createElement('b'), { textContent: x }) : x); }); }
  function fill(p, text) { p.replaceChildren(); text.split(/(“[^”]*”)/).forEach((x) => { if (x.startsWith('“')) { const q = document.createElement('q'); q.textContent = x.slice(1, -1); p.append(q); } else p.append(x); }); }
  const sentence = (item, w) => { const it = R.ITEMS[item], [a, b] = it.s.split('{}'); return `${a}*${a ? w : w.charAt(0).toLocaleUpperCase('tr') + w.slice(1)}*${b}`; };
  function noteText(n) { const x = R.explain(n); return t('note.' + x.err, { try: x.tryout, w: x.w, t: x.target, gloss: x.gloss, why: x.why || '' }); }
  function render() {
    queued = false; const S = K.S, lv = R.level(S), L = legal(); sync();
    const c = ['syn', 'lens', 'ant'].includes(S.step) ? R.cur(S) : null, f = c && sim.facing, w = f ? (f.kind === 'word' ? S.board[f.i]?.w : S.labels[f.i]) : null, help = lv.help === 2 || (lv.help === 1 && c?.kind === 'syn');
    const sign = $('sign'); sign.classList.toggle('flip', S.step === 'ant' || S.step === 'lens'); $('rule').textContent = t('rule.' + (c ? S.step : 'lesson'));
    const tg = $('target'), name = c ? c.t : t('level.' + S.li); if (tg.textContent !== name || tg.dataset.k !== dealKey) { tg.textContent = name; tg.dataset.k = dealKey; tg.classList.remove('new'); void tg.offsetWidth; tg.classList.add('new'); }
    rich($('sentence'), c ? sentence(c.item, w || c.t) : ''); $('sentence').classList.toggle('try', !!w);
    let moved = false; for (const e of $('words').querySelectorAll('.word')) { const n = e.textContent, on = !!w && n === w && f.kind === 'word'; if (e.classList.contains('held') && !on) moved = true; e.classList.toggle('held', on); e.classList.toggle('near', !!w && n === w && f.kind === 'fly'); if (S.tried.includes(n)) { e.classList.add('off'); delete e.dataset.gaAction; } const q = f?.kind === 'word' ? null : sim.words.find((x) => S.board[x.i]?.w === n); e.classList.toggle('aside', !!q?.aside); }
    if (moved) place(); else { labels(); held(); }
    const band = $('band'), goal = $('goal'); let text, cls = '';
    if (S.note && S.note !== noteOff && !w) { text = noteText(S.note); cls = 'bad note'; } else if (w) { text = t(f.kind === 'fly' ? 'face.fly' : help ? 'face.try' : 'face.word', { w }); cls = 'facing'; } else if (msg && S.step !== 'lens') { text = msg.text; cls = msg.kind; } else if (S.hint && c) { text = t('hint.text', { h: R.HINT[c.item] }); }
    else text = c ? t(S.step === 'syn' ? (S.li === 0 ? 'goal.first' : lv.blots && S.ti === 0 ? 'goal.blots' : 'goal.syn') : 'goal.' + S.step, { t: c.t }) : t(S.step === 'end' ? 'goal.end' : S.li0 + 1 < lv.intro ? 'goal.lesson' : 'goal.enter');
    fill(goal, text); band.className = cls;
    const o = $('words').querySelector('.owl'); if (o) { o.classList.toggle('used', !L.has('hint')); if (L.has('hint')) o.dataset.gaAction = 'hint'; else delete o.dataset.gaAction; }
    const pb = $('push'); pb.hidden = !f; pb.textContent = t(f?.kind === 'fly' ? 'release' : 'push');
    mid.textContent = t(f ? (f.kind === 'fly' ? 'mid.catch' : 'mid.bite') : 'mid.stop'); mid.classList.toggle('bite', !!f); for (const d in padB) padB[d].classList.toggle('ready', !!f && f.dir === d);
    gauge(); $('count').textContent = c ? t(S.tasks[S.ti].retest ? 'count.retest' : 'count', { n: S.ti + 1, total: S.tasks.length }) : S.step === 'end' ? t('count.end') : t('level.' + S.li);
    const ul = $('pairs'); ul.replaceChildren(); for (const p of pairs.slice(-6)) el(ul, 'li', p.kind, t('pair.' + p.kind, p));
    card(S, L); sheets(S, L);
  }
  function card(S, L) {
    const p = $('card'); p.hidden = !['lesson', 'end'].includes(S.step); $('app').classList.toggle('carded', !p.hidden); if (p.hidden) { p.dataset.k = ''; return; }
    const key = `${simKey}:${S.step}:${S.li0}`; if (p.dataset.k === key) return; p.dataset.k = key; p.replaceChildren(); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
    const pic = (n) => { const i = el(p, 'img'); i.src = `assets/img/${n}.webp`; i.alt = ''; if (n === 'cover') i.className = 'cover'; };
    if (S.step === 'lesson') {
      const k = `less.${S.li}.${S.li0}.`, ex = hasExample(S.li, S.li0);
      if (S.li === 1 && S.li0 === 1) return dryCard(p, k, S);
      if (!ex) (S.li === 0 ? ['cover'] : S.li === 1 ? ['damla', 'leke'] : S.li === 2 ? ['lantern', 'sayfa-1', 'isilti-1', 'turna-1', 'tuy-1'] : ['damla', 'leke', 'kivrik', 'pitir']).forEach(pic);
      el(p, 'h2', '', t(k + 't'));
      if (ex) { rich(el(p, 'p', 'ex'), t(k + 'x')); for (const n of S.li === 0 ? ['', '2', '3'] : ['']) { const row = el(p, 'div', 'row'), g = t(k + 'g' + n); rich(el(row, 'p', 'ex now'), t(k + 'y' + n)); if (g) el(row, 'span', 'tag ' + g, t('tag.' + g)); } } else el(p, 'p', '', t(k + 'a'));
      el(p, 'p', '', t(k + 'b')); const b = btn(p, 'learn', t(S.li0 + 1 < R.level(S).intro ? 'learn' : 'learn.go'), 'go'); if (S.li === 0 && S.li0 === 0) b.dataset.gaPrompt = 'learn';
      return;
    }
    const r = S.result, id = R.level(S).id, names = (x) => t('level.' + R.LEVELS.findIndex((l) => l.id === x)); pic('head-joy'); el(p, 'h2', '', t(S.done ? 'end.won' : 'end.title'));
    const ul = el(p, 'ul'); for (const q of pairs) el(ul, 'li', q.kind, t('pair.' + q.kind, q));
    el(p, 'p', '', t('end.first', r));
    const nxt = L.has('onward'); el(p, 'p', '', t(S.mastered[id] ? 'end.star' : !r.pass ? (nxt ? 'end.open' : 'end.retry') : S.done ? 'goal.end' : 'end.pass')); if (r.repair && r.repair !== id) el(p, 'p', '', t('end.weak', { what: names(r.repair) }));
    if (nxt) btn(p, 'onward', t('onward'), 'go'); btn(p, 'again', t(S.li === R.LEVELS.length - 1 ? 'again.last' : S.visits[R.level(S).id] < R.level(S).sets.length ? 'again' : 'again.same'), nxt ? 'alt' : 'go'); if (L.has('repair')) btn(p, 'repair', t('repair', { what: names(r.repair) }), 'alt');
  }
  // Leke neden kurur: iki yol, resimle. Yıldızlar → lamba, doğru sözcük; ikisinin de sonucu gri leke.
  function dryCard(p, k, S) {
    el(p, 'h2', '', t(k + 't')); const box = el(p, 'div', 'ways');
    for (const [n, art, dry] of [['1', 'star', 'damla'], ['2', null, 'leke']]) { const d = el(box, 'div', 'way'), r = el(d, 'div', 'eq'); if (art) { for (let i = 0; i < 3; i++) Object.assign(el(r, 'img', 'st'), { src: `assets/img/${art}.webp`, alt: '' }); } else el(r, 'span', 'chip', t(k + 'chip')); el(r, 'span', 'to', '→'); Object.assign(el(r, 'img', 'gray'), { src: `assets/img/${dry}-kuru.webp`, alt: '' }); rich(el(d, 'p'), t(k + 'w' + n, { total: Z.LAMP })); }
    el(p, 'p', '', t(k + 'a')); el(p, 'p', '', t(k + 'b')); btn(p, 'learn', t(S.li0 + 1 < R.level(S).intro ? 'learn' : 'learn.go'), 'go');
  }
  const hasExample = (li, n) => (li === 0 && n > 0) || (li === 2 && n === 1) || li === 4;
  function sheets(S, L) {
    $('map').setAttribute('aria-expanded', String(open === 'map')); $('gear').setAttribute('aria-expanded', String(open === 'gear'));
    const m = $('levels'); m.hidden = open !== 'map'; m.replaceChildren(); if (open === 'map') R.LEVELS.forEach((l, i) => { const on = L.has('level-' + i), st = S.mastered[l.id] ? 'star' : S.completed[l.id] ? 'ok' : on || i === S.li ? '' : 'locked', b = btn(m, on ? 'level-' + i : null, `${i + 1}. ${t('level.' + i)}${st ? ' · ' + t('level.' + st) : ''}`); if (i === S.li) b.setAttribute('aria-current', 'true'); else if (!on) b.setAttribute('aria-disabled', 'true'); });
    if (open === 'map' && L.has('restart')) btn(m, 'restart', t('restart'), 'restart');
    const g = $('settings'); g.hidden = open !== 'gear'; g.replaceChildren(); if (open !== 'gear') return;
    const row = (title, key, list) => { el(g, 'p', '', t(title)); const d = el(g, 'div'); for (const [v, k] of list) { const b = btn(d, null, t(k)); b.setAttribute('aria-pressed', String(opts[key] === v)); b.onclick = () => { opts[key] = v; applyOpts(); render(); }; } };
    row('set.tempo', 'tempo', [['calm', 'set.calm'], ['quick', 'set.quick']]); row('set.music', 'music', [[true, 'set.on'], [false, 'set.off']]); row('set.view', 'view', [['auto', 'set.auto'], ['low', 'set.low']]);
  }
  function applyOpts() { ses.music(opts.music); sahne.quality(opts.view); if (sim) sim.tempo = opts.tempo === 'quick' ? 1.35 : 1; try { localStorage.setItem(KEY + '-ayar', JSON.stringify(opts)); } catch { /* */ } }
  const refresh = () => { if (!queued) { queued = true; queueMicrotask(render); } };
  function speak() { const S = K.S, c = ['lesson', 'end'].includes(S.step) ? null : R.cur(S); if (muted || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(c ? `${c.t}. ${R.put(c.item, c.t)}` : [...$('card').querySelectorAll('h2,p')].map((e) => e.textContent).join(' ')); /* kartta: kartı okur */ u.lang = 'tr-TR'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); }

  // --- çekirdek olayları
  function relay() { for (const e of K.S.events) bridge.emit(e.type, e.payload); }
  function save() { bridge.emit('save', { snapshot: api.snapshot() }); if (!bridge.embedded && !params.has('seed')) try { localStorage.setItem(KEY, JSON.stringify(api.snapshot())); } catch { /* */ } }
  function ribbon(p) { const r = $('ribbon'); r.textContent = t('pair.' + p.kind, p); r.className = p.kind === 'ant' ? 'anti' : ''; void r.offsetWidth; r.classList.add('show'); setTimeout(() => r.classList.remove('show'), 1900); }
  function onStep(id) {
    const S = K.S, i = Number(id.split('-')[1]), word = id.startsWith('word-'), fly = id.startsWith('fly-'); msg = null;
    if (word || fly) {
      const g = fly ? sim.flyers[i] : null, w = word ? sim.words.find((x) => x.i === i) : null, x = g ? g.x : w ? (w.x + 0.5) * 16 : sim.hero.x, y = g ? g.y : w ? (w.y + 0.5) * 16 : sim.hero.y;
      if (S.note) { row = 0; sim.reject(word ? 'word' : 'fly', i); sahne.fx('wrong'); ses.play('wrong'); }
      else if (S.praise) { const q = { ...S.praise, t: R.ITEMS[S.praise.item].t }; pairs.push(q); sim.reward(); if (word) sahne.fx('right', x, y); else sahne.fx('fly', x, y); ses.play('right'); ribbon(q); msg = { kind: 'good', text: t('praise.' + q.kind, { try: R.put(q.item, q.w), t: q.t, w: q.w }) };
        // Art arda doğru: raflar ışır, ikincide gizli raf açılır, üçüncüde baykuş lekeleri hokkaya yollar.
        row += 1; if (row >= 2) { sahne.fx('shine', row); if (row === 2 && sim.openShelf()) { sahne.rebake(); msg.text += ' ' + t('secret'); } if (row === 3) { sahne.fx('friend'); msg.text += ' ' + t('friend'); sim.dry(7000); } } }
      if (S.step === 'end') { sahne.fx('win'); ses.play('win'); ses.run(false); }
    } else if (id === 'lens') { ses.play('lens'); queueMicrotask(() => sahne.fx('lens')); }
    else if (id === 'listen') speak(); else ses.play(id === 'learn' ? 'page' : 'tap');
    if (/^(level-|onward|again|repair|restart)/.test(id)) open = null;
  }
  K.on((type, a) => { if (type === 'step') { relay(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 260); onStep(a.id); $('goal').dataset.gaConfirmed = a.id; $('card').dataset.gaConfirmed = a.id; } else { msg = null; simKey = ''; } refresh(); });
  api.structureWitness = () => { const seed = K.S.seed; return { version: 1, fill: 'G06-03-03', routes: [{ seed, actions: R.solve(R.init(seed)) }] }; };
  const valid = (s) => s && Array.isArray(s.tasks) && Array.isArray(s.board) && R.LEVELS[s.li] && typeof s.step === 'string' && s.tasks.every((x) => R.ITEMS[x.item]);
  const go = (id) => { const i = R.LEVELS.findIndex((l) => l.id === id); if (i >= 0 && i !== K.S.li) act('level-' + i); };
  bridge.on('init', (p) => { setMute(!!p.muted); if (valid(p.savedSnapshot)) api.restore(p.savedSnapshot); go(p.startLevelId); });
  bridge.on('start', (p) => go(p.levelId)); bridge.on('set_muted', (p) => setMute(p.muted));
  bridge.on('pause', () => { paused = true; sim?.halt(); ses.run(false); window.speechSynthesis?.cancel(); save(); }); bridge.on('resume', () => { paused = false; });
  addEventListener('pagehide', save);
  window.__GA__ = api; window.__KE__ = { sim: () => sim, info: () => sahne.info(), ready: () => sahne.ready };
  api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
  if (!bridge.embedded && !params.has('seed')) try { const s = JSON.parse(localStorage.getItem(KEY)); if (valid(s)) api.restore(s); } catch { /* kayıt yok */ }
  ses.music(opts.music); render(); layout();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) }); relay();
})();
