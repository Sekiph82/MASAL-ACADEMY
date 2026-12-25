(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, Z = window.KE_MAZE, C = window.KE_CONTENT, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search), fast = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || fast, KEY = 'kelime-eslestirme-v1';
  const ICON = { up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11', mute: 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5', map: 'M4 20V8l8-5 8 5v12M4 20h16M9 20v-6h6v6', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', listen: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4' };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
  let opts = { tempo: 'calm', music: true, view: 'auto' }, muted = params.has('mute'), paused = false, open = null, queued = false, saveTimer, sim = null, simKey = '', dealKey = '', tile = 40, msg = null, noteOff = null; // yürümeye başlayınca açıklama kapanır
  const found = []; // bu salonda öğrenilen çiftler
  let row = 0, faceAt = 0;
  try { Object.assign(opts, JSON.parse(localStorage.getItem(KEY + '-ayar')) || {}); } catch { /* depolama kapalı olabilir */ }
  const ses = window.KE_SES($('caption'), { lamp: t('cap.lamp'), right: t('cap.right'), wrong: t('cap.wrong'), splash: t('cap.splash'), lens: t('cap.lens'), win: t('cap.win') });
  function setMute(v) { muted = !!v; ses.mute(muted); if (muted) window.speechSynthesis?.cancel(); $('mute').innerHTML = icon(muted ? 'mute' : 'sound'); $('mute').setAttribute('aria-label', t(muted ? 'muted' : 'mute')); $('mute').setAttribute('aria-pressed', String(muted)); }
  setMute(muted); $('mute').onclick = () => setMute(!muted); $('map').innerHTML = icon('map'); $('gear').innerHTML = icon('gear'); $('listen').innerHTML = icon('listen');
  $('map').onclick = () => { open = open === 'map' ? null : 'map'; render(); }; $('gear').onclick = () => { open = open === 'gear' ? null : 'gear'; render(); };
  const el = (p, tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; p.append(e); return e; };
  const btn = (p, id, txt, cls, label) => { const e = el(p, 'button', cls, txt); e.type = 'button'; if (id) e.dataset.gaAction = id; if (label) e.setAttribute('aria-label', label); return e; };
  const img = (p, n, cls) => { const i = el(p, 'img', cls); i.src = `assets/img/${n}.webp`; i.alt = ''; return i; };
  const legal = () => new Set((K.S.done ? R.actions(K.S) : api.legalActions()).map((a) => a.id));
  function act(id) {
    if (paused || !legal().has(id)) return;
    if (K.S.done && id !== 'listen') { const s = api.snapshot(); R.apply(s, { id }); api.restore(s); relay(); onStep(id); save(); return; } // bitmiş oyunda çekirdek eylem vermez
    api.step(id);
  }
  const playing = () => ['maze', 'lens', 'ant'].includes(K.S.step) && !open;
  const name = (l) => (l.pre ? t('pre.name', { g: t('group.' + l.pre) }) : t('level.' + l.key));
  const names = (id) => t('level.' + R.LEVELS.find((l) => l.id === id).key);

  // --- sahne ve yerleşim
  const sahne = window.KE_SAHNE({ parent: $('stage'), reduced, tick, onReady: () => { layout(); if (sim) sahne.bind(sim); }, onQuality: (q, auto) => { document.documentElement.dataset.quality = q; if (auto) say('info', t('set.lowauto')); } });
  sahne.quality(params.has('low') ? 'low' : opts.view);
  function layout() {
    const r = $('world').getBoundingClientRect(); tile = Math.max(8, Math.floor(Math.min(r.width / Z.W, r.height / Z.H))); const w = tile * Z.W, h = tile * Z.H, x = Math.round(r.left + (r.width - w) / 2), y = Math.round(r.top + (r.height - h) / 2);
    Object.assign($('words').style, { left: x - r.left + 'px', top: y - r.top + 'px', width: w + 'px', height: h + 'px' }); $('words').style.setProperty('--tile', tile + 'px'); Object.assign($('gauge').style, { left: x - r.left + tile * 4.4 + 'px', top: y - r.top + tile * (Z.H - 0.5) + 'px' }); sahne.resize({ x, y, tile }); place();
  }
  addEventListener('resize', () => requestAnimationFrame(layout));
  new ResizeObserver(() => requestAnimationFrame(layout)).observe($('world'));
  const clampX = (e, x) => { const lim = e.offsetWidth / 2; return Math.max(lim, Math.min(tile * Z.W - lim, x)); };
  const clampY = (e, y) => { const lim = e.offsetHeight / 2; return Math.max(lim, Math.min(tile * Z.H - lim, y)); };
  function place() { for (const e of $('words').children) if (e.dataset.x) { e.style.left = clampX(e, (+e.dataset.x + 0.5) * tile) + 'px'; e.style.top = clampY(e, (+e.dataset.y + 0.5) * tile) + 'px'; } labels(); held(); cargo(); }
  // Kıtır önündeki sözcüğü ağzında tutar: levha başın hemen önünde durur, yüzü örtmez.
  function held() {
    const f = sim?.facing, e = $('words').querySelector('.word.held'); if (!e || f?.kind !== 'word') return;
    const x = (sim.hero.x / 16) * tile, y = (sim.hero.y / 16) * tile, lim = e.offsetWidth / 2, side = f.dir === 'left' ? -1 : f.dir === 'right' ? 1 : 0;
    e.style.left = Math.max(lim, Math.min(tile * Z.W - lim, x + side * (lim + tile * 0.55))) + 'px';
    e.style.top = Math.max(26, Math.min(tile * Z.H - 26, y + (f.dir === 'up' ? -1.15 : f.dir === 'down' ? 1 : 0.2) * tile)) + 'px';
    clearOwl(e);
  }
  // Taşınan sözcük Kıtır'ın başının üstünde gider.
  function cargo() {
    const e = $('words').querySelector('.cargo'); if (!e || !sim) return;
    const y = (sim.hero.y / 16) * tile - tile * 1.05; e.style.left = clampX(e, (sim.hero.x / 16) * tile) + 'px'; e.style.top = (y < e.offsetHeight / 2 ? (sim.hero.y / 16) * tile + tile * 0.95 : y) + 'px';
  }
  // Sözcük labirentten tabeladaki boşluğa uçar; cümle onunla okunur.
  function fly(word) {
    const from = [...$('words').querySelectorAll('.word')].find((e) => e.dataset.w === word), to = $('sentence').querySelector('b'); if (!from || !to || reduced) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), g = el(document.body, 'div', 'word ghost', word); g.setAttribute('aria-hidden', 'true'); g.style.left = a.left + a.width / 2 + 'px'; g.style.top = a.top + a.height / 2 + 'px';
    g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.85)`, opacity: .9 }], { duration: 480, easing: 'cubic-bezier(.3,.8,.3,1)' }).onfinish = () => g.remove();
  }

  // --- kurallar → labirent
  const boardWords = (S) => S.board.map((b, i) => ({ i, w: b.w, slot: b.slot, fixed: b.fixed }));
  function sync() {
    const S = K.S, lv = R.level(S), k = `${S.seed}:${lv.id}:${S.pre || ''}:${S.visits[S.pre ? 'P-' + S.pre : lv.id]}`;
    const phase = S.step === 'maze' ? 'yol:' + S.board.map((b) => b.k).join() : S.step;
    const dk = `${k}:${S.deal}:${S.stage}:${phase}`;
    if (k !== simKey) { simKey = k; dealKey = ''; found.length = 0; row = 0; sim = Z.create({ map: lv.map, blots: lv.blots, tempo: opts.tempo === 'quick' ? 1.35 : 1, seed: S.seed + S.li }); sim.dark = lv.mech === 'karanlik'; sim.hokka = lv.mech === 'hokka' ? 1 : 0; sahne.bind(sim); }
    if (lv.mech === 'hokka') sim.hokka = 1 - (0.75 * S.ti) / Math.max(1, S.tasks.length);
    if (dk !== dealKey) {
      dealKey = dk; sim.halt(); sim.facing = null;
      if (S.step === 'ant') { sim.setWords([]); if (!sim.flip) sim.startFlip(S.labels.length); }
      else {
        if (sim.flip) sim.endFlip(); sim.lens = null; sim.setWords(S.step === 'maze' ? boardWords(S) : []);
        if (S.step === 'lens') sim.placeLens();
      }
      drawWords(S);
    }
    // Ağızdaki ve denenmiş nesne yerde durmaz (geri bırakılan yeniden durur).
    if (S.step === 'maze') for (const w of sim.words) { const b = S.board[w.i]; if (b) w.on = !b.held && !S.tried.includes(b.k); }
    if (S.step === 'ant') S.labels.forEach((w, i) => { const g = sim.flyers[i]; if (!g) return; g.tried = S.tried.includes(w); if (S.joined.includes(i) && !g.joined) sim.join(i); });
  }
  let shown = new Map();
  const OBJ = { door: 'door', patch: 'patch', hole: 'hole', table: 'table', basket: 'basket', desk: 'desk', owl: 'owlobj', page: 'page', book: 'book', bundle: 'bundle' };
  const label = (b) => (b.t === 'door' ? t('door.' + b.k) : b.t === 'basket' ? t('basket.' + b.k) : b.t === 'desk' ? t('obj.desk') : b.t === 'page' ? t('obj.page') : b.t === 'book' ? t('obj.book') : b.t === 'hole' ? t('obj.hole') : b.t === 'table' ? t('obj.table', { n: b.v + 1, rel: t('rel.' + b.rel) }) : b.w);
  // Labirentteki nesne: sözcük levhası ya da kapı, masa, baykuş, sayfa, yama.
  function thing(box, b, i) {
    const cls = b.t === 'word' ? 'word' : 'word obj ' + OBJ[b.t], text = label(b);
    const e = btn(box, 'word-' + i, undefined, cls + ' come', t(b.t === 'word' || b.t === 'bundle' || b.t === 'patch' ? 'word' : 'go', { w: text }));
    if (b.t === 'table' || b.t === 'desk') img(e, 'desk'); if (b.t === 'basket') el(e, 'i', 'sepet'); if (b.t === 'owl') img(e, 'baykus');
    el(e, 'span', '', text); e.dataset.w = b.w; return e;
  }
  function drawWords(S) {
    const box = $('words'), next = new Map(), old = shown, lv = R.level(S);
    box.querySelectorAll('.fly,.lens,.owl').forEach((e) => e.remove());
    if (S.step === 'maze' || S.step === 'ant') {
      const q = sim.perch(), lamp = lv.mech === 'baykus', o = btn(box, null, undefined, lamp ? 'owl ask' : 'owl', t(lamp ? 'candle' : 'owl')); if (lamp) el(o, 'b', '', '?'); else img(o, 'baykus'); el(o, 'span', '', t('hint')); o.dataset.x = q.x; o.dataset.y = q.y;
    }
    if (S.step === 'maze') S.board.forEach((b, i) => {
      const p = sim.words[i], k = b.t + ':' + b.k + ':' + b.w; // yazısı değişen nesne (baykuş, yama, çift) yeniden kurulur
      let e = old.get(k); if (!e || !e.isConnected || e.classList.contains('gone')) e = thing(box, b, i);
      e.dataset.gaAction = 'word-' + i; e.dataset.i = i; e.dataset.x = p.x; e.dataset.y = p.y; e.classList.remove('off', 'held', 'gone'); next.set(k, e);
    });
    for (const [k, e] of old) if (next.get(k) !== e) { delete e.dataset.gaAction; e.classList.add('gone'); setTimeout(() => e.remove(), reduced ? 0 : 340); }
    shown = next;
    if (S.step === 'lens') { const e = btn(box, 'lens', undefined, 'lens', t('lens')); e.dataset.x = sim.lens.x; e.dataset.y = sim.lens.y; }
    if (S.step === 'ant') S.labels.forEach((w, i) => { const e = btn(box, 'fly-' + i, w, 'word fly', t('fly', { w })); e.dataset.fly = i; e.dataset.w = w; });
    place();
  }
  function labels() {
    for (const e of $('words').querySelectorAll('.fly')) { const g = sim.flyers[+e.dataset.fly]; if (!g) continue; const x = (g.x / 16) * tile, y = (g.y / 16) * tile, lim = e.offsetWidth / 2; const under = sim.facing?.kind === 'fly' && sim.facing.i === +e.dataset.fly && sim.hero.y < g.y - 4; // Kıtır üstten geldiyse levha başını örtmesin
      e.style.left = Math.max(lim, Math.min(tile * Z.W - lim, x)) + 'px'; e.style.top = Math.max(26, Math.min(tile * Z.H - 26, y + (under ? 0.95 : -1.02) * tile)) + 'px'; if (!g.joined) clearOwl(e); }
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
  let lastFacing = null, wasHid = false;
  function tick(ms) {
    if (!sim) return; const live = playing() && !paused; if (live) sim.update(ms);
    const hid = !!(sim.waiting || sim.hiding); if (hid !== wasHid) { wasHid = hid; refresh(); } // bekleyiş bitince yazı da kalksın
    if (sim.flip) labels(); cargo(); gauge();
    // Leke bir sözcük kartının altına girerse kart saydamlaşır. Karanlık salonda sözcük yalnız Kıtır'ın lambası yakınsa okunur.
    for (const e of $('words').querySelectorAll('.word:not(.cargo)')) {
      const x = parseFloat(e.style.left), y = parseFloat(e.style.top), w = e.offsetWidth / 2 + tile * 0.35, h = tile * 0.9; e.classList.toggle('over', !(sim.stun > 0) && sim.ghosts.some((g) => g.state === 'out' && Math.abs((g.x / 16) * tile - x) < w && Math.abs((g.y / 16) * tile - y) < h));
      if (R.level(K.S).mech === 'hafiza') e.classList.toggle('shut', !e.classList.contains('held') && Math.hypot(x - (sim.hero.x / 16) * tile, y - (sim.hero.y / 16) * tile) > tile * 2.4);
      if (sim.dark) e.classList.toggle('dim', !e.classList.contains('held') && Math.hypot(x - (sim.hero.x / 16) * tile, (y - (sim.hero.y / 16) * tile) * 1.4) > tile * 4.6);
    }
    for (const e of sim.drain()) {
      if (e.type === 'crumb') { sahne.fx('crumb', e); ses.play('crumb', e.n); gauge(); ses.warm(sim.eaten / sim.total); if (msg && msg.kind !== 'info') { msg = null; refresh(); } }
      else if (e.type === 'caught') { sahne.fx('caught', e); ses.play('splash'); say('bad', t('caught', { name: t('name.' + Z.BLOTS[e.i].name) })); }
      else if (e.type === 'face') { ses.play('face'); msg = null; faceAt = performance.now(); render(); if (tryable()) fly(e.kind === 'word' ? K.S.board[e.i]?.w : K.S.labels[e.i]); }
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
  const BLANK = '______';
  const sentenceWith = (v, w) => { const [a, b] = v.s.split('{}'); return `${a}*${a ? w : C.up(w)}*${b}`; };
  const mark = (text, w, to) => text.split(w).join(`*${to ?? w}*`);
  const tryable = () => { const c = R.cur(K.S); return !!c && (c.mode === 'eat' || c.mode === 'fly'); };
  // Tabela: görevin türüne göre başlık, hedef ve cümle satırları. w = önünde durulan sözcük (yalnız eş/zıt denemesi).
  function sign(S, c, w) {
    const lv = R.level(S);
    if (!c) return { rule: t('rule.lesson'), target: name(lv), lines: [] };
    const m = c.mode;
    if (m === 'eat' || m === 'fly') return { rule: t(S.step === 'lens' ? 'rule.lens' : S.step === 'ant' ? (lv.mech === 'tren' ? 'rule.tren' : 'rule.ant') : 'rule.syn'), target: c.t, lines: [sentenceWith(c, w || c.t)] };
    if (m === 'sirala') return { rule: t('rule.sirala'), target: c.t, lines: [sentenceWith(c, c.t)] };
    if (m === 'ayikla') return { rule: t('rule.ayikla'), target: c.t, lines: [sentenceWith(c, c.t), t('sign.got', { w: S.filled.join(', ') || '—' })] };
    if (m === 'sahne') return { rule: t('rule.sahne'), target: '', lines: [], scene: c };
    if (m === 'kur') { let line = c.frame; c.slots.forEach((w, i) => { line = line.replace(`{${i}}`, S.filled.includes(w) ? `*${line.startsWith(`{${i}}`) ? C.up(w) : w}*` : BLANK); }); return { rule: t('rule.kur.' + c.want), target: '', lines: [t('sign.src', { s: c.marks.reduce((s, w) => mark(s, w), c.src) }), t('sign.mine', { s: line })] }; }
    if (m === 'zincir') return { rule: t('rule.zincir.' + R.links(S, c).rel, { w: R.links(S, c).last }), target: '', lines: [[c.t, ...S.filled].join('  →  ') + '  →  ' + BLANK] };
    if (m === 'iz') return { rule: t(S.proof ? 'rule.iz2' : 'rule.iz1'), target: c.t, lines: [mark(c.text, c.t)] };
    if (m === 'pair' && c.text) return { rule: t('rule.repeat'), target: t('level.L14'), lines: [c.text.replace('{}', c.right)] };
    if (m === 'pair') return { rule: t('rule.pair'), target: S.cargo ? t('rule.pair.has', { w: S.cargo.w }) : t('level.' + R.level(S).key), lines: [] };
    if (m === 'patch') return { rule: t(S.stage ? 'rule.patch2' : 'rule.patch1'), target: c.t, lines: [t('sign.original', { s: c.original }), ...(S.stage ? [t('sign.broken', { s: c.versions[c.bad].s.replace(new RegExp(c.versions[c.bad].patch, 'i'), BLANK) })] : S.order.map((v, i) => t('sign.patch', { n: i + 1, s: c.versions[v].s })))] };
    if (m === 'gate') return { rule: t('rule.gate'), target: `${c.a} · ${c.b}`, lines: [] };
    if (m === 'twin') return { rule: t('rule.twin'), target: c.t, lines: c.sentences.map((x, i) => t('sign.table', { n: i + 1, rel: t('rel.' + x.rel), s: sentenceWith(x, c.t) }) + (S.filled.includes(i) ? `  → ${x.word}` : '')) };
    if (m === 'owl') return { rule: t('rule.owl'), target: c.t, lines: [sentenceWith(c, c.owl)] };
    if (m === 'gap') return { rule: t('rule.gap'), target: t('level.L13'), lines: [c.text.replace('{}', BLANK)] };
    if (m === 'fix') return { rule: t(S.stage ? 'rule.fix2' : S.proof ? 'rule.proof' : 'rule.fix1'), target: t('level.L15'), lines: [S.stage ? c.text.replace(c.culprit, BLANK) : S.proof ? mark(c.text, c.culprit) : c.text] };
    let text = c.text; const done = new Set(S.tasks.slice(0, S.ti).map((id) => R.view(id).word));
    for (const x of c.marked) text = mark(text, x, done.has(x) ? `${x} → ${c.replacements[c.marked.indexOf(x)]}` : x);
    return { rule: t('rule.letter'), target: t('level.L16'), lines: [text] };
  }
  // Sahne: soldaki resimler cümlelerin şimdiki hâli, sağdakiler istenen sahne. Sözcük değişince sol taraf değişir.
  function scene(p, S, c) {
    const state = (i) => (S.filled.includes(i) ? c.parts[i][2] : c.parts[i][1]), row = el(p, 'span', 'scene');
    for (const want of [false, true]) {
      const box = el(row, 'span', want ? 'goalbox' : 'nowbox'); el(box, 'b', '', t(want ? 'scene.want' : 'scene.now'));
      c.parts.forEach(([o, , w], i) => { const cell = el(box, 'span', 'cell'), st = want ? w : state(i), pic = el(cell, 'span', 'pic'); pic.innerHTML = window.KE_RESIM(o, st); if (!want) el(cell, 'span', 'say', R.PROPS[o][0].replace('{}', R.PROPS[o][1 + st][0])); });
    }
  }
  // Yanlışın sözü: sözcük cümlede denenir, neden uymadığı söylenir. Doğru cevap söylenmez.
  function noteText(S, n) {
    if (n.need) return t('note.need');
    const c = R.view(n.task, S.order), m = c.mode;
    if (m === 'eat' || m === 'fly') return t('note.try', { try: R.put(c.key, n.w), why: R.whyOf(c, n.w, n.err) });
    if (m === 'sirala') return t(n.target === 'yes' ? 'note.sirala.yes' : 'note.sirala.no', { w: n.w, why: n.target === 'yes' ? c.cards.find((x) => x.w === n.w).why : '' });
    if (m === 'ayikla') return n.w ? t('note.ayikla', { w: n.w, why: c.no.find((x) => x.w === n.w).why }) : t('note.ayikla.miss');
    if (m === 'sahne') return t('note.sahne.' + (n.err === 'E_SAME' ? 'same' : n.err === 'E_OPPOSITE' ? 'break' : 'other'), { w: n.w });
    if (m === 'kur') return t('note.kur.' + (n.err === 'E_SAME' ? 'same' : n.err === 'E_OPPOSITE' ? 'opp' : 'other'), { w: n.w });
    if (m === 'zincir') { const l = R.links(S, c); return t('note.zincir.' + (n.err === 'E_NEAR' ? 'near' : l.rel), { w: n.w, a: l.last }); }
    if (m === 'iz') return t(S.proof ? 'note.iz2' : 'note.iz1', { w: n.w, u: c.t });
    if (m === 'pair' && c.text && c.why[n.w === c.right || n.w === c.t ? n.a : n.w]) return t('note.repeatwhy', { a: n.a, w: n.w, why: c.why[n.w === c.right || n.w === c.t ? n.a : n.w] });
    if (m === 'pair') return t(c.text ? 'note.repeat' : 'note.pair', { a: n.a, w: n.w });
    if (m === 'patch' && S.stage === 0) return t('note.E_PATCH', { s: c.versions[n.v].s });
    if (m === 'gate') return t('note.door.' + n.target, { a: c.a, b: c.b });
    if (m === 'twin') return t('note.twin', { w: n.w, n: n.v + 1, why: R.whyOf(c, n.w, n.err) });
    if (m === 'fix' && S.stage === 0) return t(S.proof ? 'note.proof' : 'note.fix1', { w: n.w });
    return t('note.word', { w: n.w, why: R.whyOf(c, n.w, n.err) });
  }
  function praiseText(p) {
    const c = R.view(p.task);
    if (p.part && c.mode === 'fix') return p.proof ? `${c.clue.why} ${t('praise.part.fix')}` : t('praise.part.proof');
    if (p.part && c.mode === 'sirala') return c.cards.find((x) => x.w === p.w).yes ? c.cards.find((x) => x.w === p.w).why : t('praise.part.sirala', { w: p.w });
    if (p.part && (c.mode === 'sahne' || c.mode === 'kur' || c.mode === 'zincir' || c.mode === 'iz')) return t('praise.part.' + c.mode, { w: p.w });
    if (p.part) return c.mode === 'twin' ? `${c.sentences[p.v].why} ${t('praise.part.twin')}` : t('praise.part.' + c.mode);
    switch (c.mode) {
      case 'eat': case 'fly': return t('praise.' + c.kind, { try: R.put(c.key, p.w), t: c.t, w: p.w });
      case 'pair': return t('praise.pair', { a: p.a, w: p.w });
      case 'patch': return t('praise.patch', { w: p.w });
      case 'gate': return t('praise.gate.' + c.right, { a: c.a, b: c.b, why: c.reason });
      case 'twin': return c.sentences[p.v].why;
      case 'owl': return t('praise.owl', { try: R.fill(c.s, p.w) });
      case 'letter': return t('praise.letter', { a: c.word, w: p.w });
      case 'sirala': return t('praise.sirala', { t: c.t });
      case 'ayikla': return t('praise.ayikla', { t: c.t, w: p.w });
      case 'sahne': return t('praise.sahne');
      case 'kur': return t('praise.kur', { s: c.slots.reduce((s, w, i) => s.replace(`{${i}}`, s.startsWith(`{${i}}`) ? C.up(w) : w), c.frame) });
      case 'zincir': return t('praise.zincir');
      case 'iz': return `${c.why} “${c.t}” = “${c.mean.ok}”.`;
      default: return c.why || '';
    }
  }
  function pairOf(p) {
    const c = R.view(p.task), of = (kind, a, w) => ({ kind: kind === 'ant' ? 'ant' : 'syn', text: t('pair.' + kind, { t: a, w }) });
    if (c.mode === 'eat' || c.mode === 'fly') return of(c.kind, c.t, p.w);
    if (c.mode === 'pair') return of('syn', p.a, p.w);
    if (c.mode === 'sirala') return of('syn', c.t, c.cards.find((x) => x.yes).w);
    if (c.mode === 'ayikla') return of('syn', c.t, c.fit[0]);
    if (c.mode === 'sahne') return { kind: 'ant', text: t('pair.sahne') };
    if (c.mode === 'kur') return of(c.want === 'zit' ? 'ant' : 'syn', c.marks[0].toLocaleLowerCase('tr'), c.slots[0]);
    if (c.mode === 'zincir') return of('syn', c.t, c.same[0]);
    if (c.mode === 'iz') return of('syn', c.t, c.mean.ok);
    if (c.mode === 'gate') return of(c.right === 'zit' ? 'ant' : c.right === 'es' ? 'syn' : 'near', c.a, c.b);
    if (c.mode === 'letter') return of('syn', c.word, p.w);
    return of('to', c.mode === 'fix' ? c.culprit : c.mode === 'gap' ? t('obj.page') : c.t, p.w);
  }
  function goalText(S, c, lv) {
    if (S.step === 'end') return t('goal.end');
    if (S.step === 'lesson') return t(S.li0 + 1 < lv.intro ? 'goal.lesson' : 'goal.enter');
    if (!c) return '';
    if (lv.mech === 'hafiza' && !S.cargo) return t('goal.hafiza');
    if (c.mode === 'sirala') return S.cargo ? t('goal.sirala2', { w: S.cargo.w, t: c.t }) : t('goal.sirala1', { t: c.t });
    if (c.mode === 'ayikla') return t('goal.ayikla', { t: c.t });
    if (c.mode === 'sahne' || c.mode === 'kur' || c.mode === 'zincir') return t('goal.' + c.mode);
    if (c.mode === 'iz') return t(S.proof ? 'goal.iz2' : 'goal.iz1', { u: c.t });
    if (S.step === 'lens' || S.step === 'ant') return t(S.step === 'lens' ? 'goal.lens' : lv.mech === 'tren' ? 'goal.tren' : 'goal.ant', { t: c.t });
    if (c.mode === 'eat') return t(lv.key === 'L01' ? 'goal.first' : lv.mech === 'karanlik' ? 'goal.dark' : lv.blots && S.ti === 0 ? 'goal.blots' : 'goal.syn', { t: c.t });
    if (c.mode === 'pair') return S.cargo ? t(c.text ? 'goal.repeat2' : 'goal.pair2', { w: S.cargo.w }) : t(c.text ? 'goal.repeat1' : 'goal.pair1');
    if ((c.mode === 'patch' || c.mode === 'fix') && !S.stage) return t(S.proof ? 'goal.proof' : 'goal.' + c.mode + '1');
    if (c.mode === 'gate') return t(S.cargo ? 'goal.gate2' : 'goal.gate1');
    if (c.mode === 'letter') return t('goal.letter');
    return S.cargo ? t('goal.carry2', { w: S.cargo.w, to: t('to.' + c.mode) }) : t('goal.carry1', { to: t('to.' + c.mode) });
  }

  function render() {
    queued = false; const S = K.S, lv = R.level(S), L = legal(); sync();
    const inMaze = ['maze', 'lens', 'ant'].includes(S.step), c = inMaze ? R.cur(S) : null, f = c && sim.facing;
    const obj = f && f.kind === 'word' ? S.board[f.i] : null, w = f ? (f.kind === 'word' ? obj?.w : S.labels[f.i]) : null;
    const help = lv.help === 2 || (lv.help === 1 && c?.kind === 'syn');
    const board = $('sign'), sg = sign(S, c, w && tryable() ? w : null); board.classList.toggle('flip', S.step === 'ant' || S.step === 'lens');
    const textual = !!c && (['patch', 'twin', 'gap', 'repeat', 'fix', 'letter', 'sirala', 'ayikla', 'sahne', 'kur', 'iz'].includes(c.mode) || !!(c.mode === 'pair' && c.text)); $('app').classList.toggle('textsign', textual);
    $('rule').textContent = sg.rule;
    const tg = $('target'); if (tg.textContent !== sg.target) { tg.textContent = sg.target; tg.classList.remove('new'); void tg.offsetWidth; tg.classList.add('new'); }
    const sen = $('sentence'); sen.replaceChildren(); for (const line of sg.lines) rich(el(sen, 'span', 'line'), line); if (sg.scene) scene(sen, S, sg.scene); sen.classList.toggle('try', !!w && tryable());
    // ağızdaki sözcük
    let tag = $('words').querySelector('.cargo'); if (S.cargo && S.step === 'maze') { if (!tag) tag = el($('words'), 'div', 'word cargo'); tag.textContent = S.cargo.w; } else tag?.remove();
    let moved = false;
    for (const e of $('words').querySelectorAll('.word:not(.cargo)')) {
      if (e.classList.contains('fly')) { const i = +e.dataset.fly; e.classList.toggle('near', f?.kind === 'fly' && i === f.i); e.hidden = S.joined.includes(i); if (S.tried.includes(e.dataset.w)) { e.classList.add('off'); delete e.dataset.gaAction; } continue; }
      if (e.classList.contains('gone')) continue;
      const i = +(e.dataset.i ?? -1), b = S.board[i];
      if (!b) continue;
      const here = f?.kind === 'word' && f.i === i, on = here && b.t === 'word'; if (e.classList.contains('held') && !on) moved = true; e.classList.toggle('held', on);
      e.classList.toggle('near', here && b.t !== 'word');
      const off = S.tried.includes(b.k); e.classList.toggle('off', off); if (off || b.held) delete e.dataset.gaAction; else e.dataset.gaAction = 'word-' + i;
      e.hidden = !!b.held && b.t !== 'table'; e.classList.toggle('done', !!b.held && b.t === 'table'); const q = sim.words.find((x) => x.i === i); e.classList.toggle('aside', !!q?.aside && !b.fixed);
    }
    if (moved) place(); else { labels(); held(); cargo(); }
    const band = $('band'), goal = $('goal'); let text, cls = '';
    if (S.note && S.note !== noteOff && !w) { text = noteText(S, S.note); cls = 'bad note'; }
    else if (w) {
      cls = 'facing';
      if (f.kind === 'fly') text = t('face.fly', { w });
      else if (tryable()) text = t(help ? 'face.try' : 'face.word', { w });
      else if (obj.t === 'word' || obj.t === 'bundle') text = t(c.mode === 'pair' && S.cargo ? 'face.pair' : (c.mode === 'patch' || c.mode === 'fix') && !S.stage ? (S.proof ? 'face.proof' : 'face.pick') : c.mode === 'letter' ? 'face.letter' : ['ayikla', 'sahne', 'kur', 'zincir', 'iz'].includes(c.mode) ? 'face.' + c.mode : 'face.take', { w, a: S.cargo?.w });
      else if (obj.t === 'patch') text = t('face.patch', { w });
      else text = S.cargo ? t('face.drop', { w: S.cargo.w }) : t('note.need');
    } else if (msg && S.step !== 'lens') { text = msg.text; cls = msg.kind; }
    else if (inMaze && (sim.waiting || sim.hiding)) text = t('hide');
    else if (S.hint && c) text = t('hint.text', { h: c.hint || R.HINT[c.key] || '' });
    else text = goalText(S, c, lv);
    fill(goal, text); band.className = cls;
    const o = $('words').querySelector('.owl'); if (o) { o.classList.toggle('used', !L.has('hint')); o.hidden = lv.phase === 'transfer'; if (L.has('hint')) o.dataset.gaAction = 'hint'; else delete o.dataset.gaAction; }
    const pb = $('push'); pb.hidden = !f; pb.textContent = t(f?.kind === 'fly' ? 'release' : obj?.t === 'word' ? 'push' : 'back');
    let verb = 'mid.stop';
    if (f?.kind === 'fly') verb = 'mid.catch';
    else if (obj?.t === 'desk') verb = 'mid.done';
    else if (f && (tryable() || c.mode === 'letter' || ['sahne', 'kur', 'zincir', 'iz'].includes(c.mode) || ((c.mode === 'patch' || c.mode === 'fix') && !S.stage))) verb = obj?.t === 'patch' ? 'mid.tear' : 'mid.bite';
    else if (f && c.mode === 'ayikla') verb = 'mid.pick';
    else if (f) verb = obj?.t === 'word' || obj?.t === 'bundle' ? (c.mode === 'pair' && S.cargo ? 'mid.drop' : 'mid.take') : 'mid.drop';
    mid.textContent = t(verb); mid.classList.toggle('bite', !!f); for (const d in padB) padB[d].classList.toggle('ready', !!f && f.dir === d);
    gauge(); $('count').textContent = c ? t(S.ti >= S.base ? 'count.retest' : 'count.' + (c.mode === 'pair' || c.mode === 'letter' ? 'pair' : 'task'), { n: S.ti + 1, total: S.tasks.length }) : S.step === 'end' ? t('count.end') : name(lv);
    const ul = $('pairs'); ul.replaceChildren(); for (const p of found.slice(-6)) el(ul, 'li', p.kind, p.text);
    card(S, L); page(S, L); sheets(S, L);
  }

  // Dünyadaki kapı: karttan salona ve salondan sıradaki salona geçiş.
  function gate(S, L) {
    let d = $('words').querySelector('.way-on');
    const id = S.step === 'lesson' ? 'learn' : S.step === 'end' && L.has('onward') && !S.ending ? 'onward' : null;
    if (!id) return d?.remove();
    const text = id === 'onward' ? t('onward') : t(S.li0 + 1 < R.level(S).intro ? 'learn' : 'learn.go');
    if (!d) d = btn($('words'), null, undefined, 'way-on');
    if (d.dataset.label !== text) { d.replaceChildren(); el(d, 'i'); el(d, 'span', '', text); d.dataset.label = text; }
    d.dataset.gaAction = id; if (S.li === 0 && S.li0 === 0 && id === 'learn') d.dataset.gaPrompt = 'learn'; else delete d.dataset.gaPrompt;
  }
  // Kural kartındaki resim: salondaki gerçek nesnelerin küçükleri.
  function strip(p, items) {
    const box = el(p, 'div', 'strip');
    for (const it of items.split('|')) {
      const [kind, text] = it.split(':');
      if (kind === 'to') el(box, 'span', 'to', '→');
      else if (kind === 'img') img(box, text, 'pic');
      else { const d = el(box, 'span', 'demo ' + (kind === 'word' ? '' : OBJ[kind] || kind)); if (kind === 'table') img(d, 'desk'); if (kind === 'owl') img(d, 'baykus'); el(d, 'b', '', text); }
    }
  }
  function card(S, L) {
    const p = $('card'), on = ['lesson', 'end'].includes(S.step); p.hidden = !on; $('app').classList.toggle('carded', on); gate(S, L); if (!on) { p.dataset.k = ''; return; }
    const k = `${simKey}:${S.step}:${S.li0}`; if (p.dataset.k === k) return; p.dataset.k = k; p.replaceChildren(); p.classList.toggle('done', S.step === 'end'); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; p.scrollTop = 0;
    const lv = R.level(S);
    if (S.step === 'lesson') {
      const base = S.pre ? 'less.pre.' : `less.${lv.key}.${S.li0}.`, has = (x) => t.has(base + x);
      el(p, 'h2', '', t(base + 't', { g: S.pre ? t('group.' + S.pre) : '' }));
      if (has('pic')) strip(p, t(base + 'pic'));
      if (has('a')) rich(el(p, 'p'), t(base + 'a', { total: Z.LAMP }));
      if (has('x1')) { const box = el(p, 'div', 'example'); el(box, 'p', 'tag', t('example')); for (let n = 1; has('x' + n); n++) rich(el(box, 'p', 'ex'), t(base + 'x' + n)); }
      if (has('b')) rich(el(p, 'p'), t(base + 'b', { total: Z.LAMP }));
      for (const gr of R.GROUPS) if (L.has('pre-' + gr)) btn(p, 'pre-' + gr, t('pre.offer'), 'alt');
      if (lv.key === 'L20' && S.finalDay && S.day - S.finalDay < 3) el(p, 'p', 'later', t('later'));
      return;
    }
    const r = S.result;
    img(p, S.ending ? 'cover' : 'head-joy', S.ending ? 'cover' : '');
    el(p, 'h2', '', t(S.ending ? 'end.saved' : S.pre ? (r.pass ? 'end.pre.pass' : 'end.pre.fail') : 'end.title'));
    const ul = el(p, 'ul'); for (const q of found.slice(-6)) el(ul, 'li', q.kind, q.text);
    el(p, 'p', '', t(lv.mech === 'sinav' ? 'end.exam' : 'end.first', r));
    if (S.ending) el(p, 'p', '', t('end.saved.body'));
    else if (!S.pre && lv.mech !== 'sinav') el(p, 'p', '', t(r.star ? (lv.mech === 'mektup' && !S.mastered[lv.id] ? 'end.twice' : 'end.star') : !r.pass ? (L.has('onward') ? 'end.open' : 'end.retry') : 'end.pass'));
    const left = S.pre ? 0 : R.unseenOf(S, lv); if (left > 0 && lv.mech !== 'onarim') el(p, 'p', 'left', t('end.left', { n: left }));
    if (r.repair && r.repair !== lv.id && !S.ending) el(p, 'p', '', t('end.weak', { what: names(r.repair) }));
    if (S.ending) { const row3 = el(p, 'div', 'choices'); if (L.has('nostar')) btn(row3, 'nostar', t('end.nostar'), 'go'); if (L.has('unseen')) btn(row3, 'unseen', t('end.unseen'), 'go'); btn(row3, 'exam', t('end.exam.go'), 'go'); }
    btn(p, 'again', t(left > 0 ? 'again' : 'again.same'), 'alt'); if (L.has('repair') && !S.ending) btn(p, 'repair', t('repair', { what: names(r.repair) }), 'alt');
  }

  // --- sınav sayfası ve MEB masası: labirent yok, düz sayfa.
  function page(S) {
    const p = $('page'), on = S.step === 'page' || S.step === 'meb'; p.hidden = !on; $('app').classList.toggle('paged', on); if (!on) { p.dataset.k = ''; return; }
    const test = S.step === 'meb' ? R.MEB.tests[S.mt] : null, m = test && S.meb[test.title];
    const k = S.step === 'page' ? `${simKey}:${S.ti}:${!!S.review}` : `${simKey}:${S.mt}:${JSON.stringify(m)}:${test && mebPics(test).state}`;
    if (p.dataset.k === k) return; const scroll = p.dataset.k?.startsWith(simKey + ':') ? p.scrollTop : 0; p.dataset.k = k; p.replaceChildren();
    if (S.step === 'page') examPage(p, S); else mebPage(p, S, test, m);
    p.scrollTop = S.step === 'meb' ? scroll : 0;
  }
  function examPage(p, S) {
    const r = S.review, c = R.view(S.tasks[r ? S.ti - 1 : S.ti], r ? r.order : S.order);
    el(p, 'p', 'head', `${name(R.level(S))} · ${t('count.task', { n: r ? S.ti : S.ti + 1, total: S.tasks.length })}`);
    el(p, 'p', 'passage', c.text); el(p, 'h2', '', c.stem);
    const g = el(p, 'div', 'opts');
    c.options.forEach((w, i) => { const b = btn(g, r ? null : 'opt-' + i, `${'ABCD'[i]}) ${w}`, 'opt'); if (r) { b.disabled = true; if (i === r.pick) b.classList.add(r.ok ? 'right' : 'wrong'); } });
    if (r) { el(p, 'p', 'why ' + (r.ok ? 'good' : 'bad'), `${t(r.ok ? 'exam.right' : 'exam.wrong')} ${c.choices[r.pick].why}` + (r.ok ? '' : ` ${t('exam.answer', { w: c.options[c.right], why: c.choices[c.right].why })}`)); btn(p, 'next', t(S.ti < S.tasks.length ? 'exam.next' : 'exam.done'), 'go'); }
  }
  const picBox = {}, mebId = (test) => `kavrama-turk-${test.url.match(/turk\/(\d+)\.pdf$/)[1].padStart(2, '0')}`;
  function mebPics(test) {
    const c = (picBox[test.title] ||= { state: 'new' }); if (c.state !== 'new') return c;
    c.state = 'wait';
    Promise.all(test.questions.map(async (q) => [q.no, await bridge.mebImage?.(`EK/${mebId(test)}/TUR-${String(q.no).padStart(2, '0')}.webp`)])).catch(() => []).then((a) => { c.urls = Object.fromEntries(a); c.state = a.length && a.every(([, u]) => u) ? 'ready' : 'none'; render(); });
    return c;
  }
  function mebPage(p, S, test, m) {
    el(p, 'h2', '', test ? test.title : t('level.L21'));
    if (!test) { el(p, 'p', '', t('meb.empty')); return; }
    const res = m.done ? R.mebResult(S) : null;
    // Soruların görseli sitede, yalnız sınıf girişiyle açılır; oyun dosyasında soru metni yoktur.
    const pics = mebPics(test);
    if (pics.state !== 'ready') { el(p, 'p', 'strong', t(pics.state === 'wait' ? 'meb.wait' : 'meb.offline')); if (pics.state === 'none') { btn(p, null, t('meb.reload'), 'go').onclick = () => { delete picBox[test.title]; render(); }; if (R.MEB.tests.length > 1 && m.done) btn(p, 'again', t('meb.other'), 'alt'); } return; }
    el(p, 'p', 'strong', t('meb.where'));
    const g = el(p, 'div', 'msheet');
    for (const q of test.questions) {
      const im = el(g, 'img', 'mimg'); im.src = pics.urls[q.no]; im.alt = `${test.title}, ${t('meb.no', { n: q.no })}`;
      const line = el(g, 'div', 'mrow'); el(line, 'span', 'no', t('meb.no', { n: q.no }));
      const rowR = res?.rows.find((x) => x.no === q.no);
      for (const x of 'ABCD') { const b = btn(line, m.done ? null : `meb-${q.no}-${x}`, x, 'abcd', t('meb.pick', { n: q.no, x })); b.setAttribute('aria-pressed', String(m.ans[q.no] === x)); if (m.done) b.disabled = true; if (res?.showKey && q.answer === x) b.classList.add('key'); }
      el(line, 'span', 'mark ' + (rowR ? (rowR.ok ? 'good' : 'bad') : ''), rowR ? t(rowR.ok ? 'meb.right' : 'meb.wrong') : '');
    }
    if (!m.done) { const all = test.questions.every((q) => m.ans[q.no]); const b = btn(p, all ? 'mebfinish' : null, t('meb.finish'), 'go'); b.disabled = !all; if (!all) el(p, 'p', 'small', t('meb.all')); }
    else {
      const ul = el(p, 'ul'); for (const [topic, x] of Object.entries(res.topics)) el(ul, 'li', x.right < x.total ? 'weak' : '', t('meb.topic', { name: t('topic.' + topic), right: x.right, total: x.total }));
      el(p, 'p', '', res.weak ? t('meb.weak', { name: t('topic.' + res.weak) }) : t('meb.full'));
      if (!res.showKey) el(p, 'p', 'small', t('meb.second'));
      if (res.repair !== null) btn(p, 'mebrepair', t('repair', { what: t('level.' + R.LEVELS[res.repair].key) }), 'go');
      btn(p, 'mebretry', t('meb.retry'), 'alt'); if (R.MEB.tests.length > 1) btn(p, 'again', t('meb.other'), 'alt');
    }
    if (R.MEB.teacherCheck) el(p, 'p', 'small', t('meb.teacher'));
  }
  addEventListener('online', () => render()); addEventListener('offline', () => render());

  // Salon haritası: her salonun durumu ve kalan yeni cümle sayısı; ön denemeler; baştan başlat.
  function sheets(S, L) {
    $('map').setAttribute('aria-expanded', String(open === 'map')); $('gear').setAttribute('aria-expanded', String(open === 'gear'));
    const m = $('levels'); m.hidden = open !== 'map'; m.replaceChildren();
    if (open === 'map') {
      const head = el(m, 'div', 'head'); el(head, 'h2', '', t('map.title'));
      if (L.has('restart')) btn(head, 'restart', t('restart'), 'restart');
      const x = btn(head, null, t('map.close'), 'close'); x.onclick = () => { open = null; render(); };
      const g = el(m, 'div', 'halls');
      R.LEVELS.forEach((l, i) => {
        const here = i === S.li && !S.pre, openIt = !!S.open[l.id], on = L.has('level-' + i);
        const st = !openIt ? 'locked' : S.star[l.id] ? 'star' : S.completed[l.id] ? 'ok' : S.skipped[l.id] ? 'skip' : 'new';
        const b = btn(g, on ? 'level-' + i : null, undefined, 'hall ' + st);
        const left = R.unseenOf(S, l);
        el(b, 'i', '', String(i + 1)); el(b, 'b', '', t('level.' + l.key)); el(b, 'span', 'state', (st === 'star' ? '★ ' : '') + t('state.' + st)); el(b, 'small', '', l.mech === 'meb' ? t('state.meb', { n: R.MEB.tests.reduce((n, x) => n + x.questions.length, 0) }) : l.mech === 'onarim' ? t('state.repair') : left > 0 ? t('state.left', { n: left }) : t('state.seen'));
        if (here) { b.setAttribute('aria-current', 'true'); b.onclick = () => { open = null; render(); }; } else if (!on) b.setAttribute('aria-disabled', 'true');
      });
    }
    const g = $('settings'); g.hidden = open !== 'gear'; g.replaceChildren(); if (open !== 'gear') return;
    const line = (title, k, list) => { el(g, 'p', '', t(title)); const d = el(g, 'div'); for (const [v, lab] of list) { const b = btn(d, null, t(lab)); b.setAttribute('aria-pressed', String(opts[k] === v)); b.onclick = () => { opts[k] = v; applyOpts(); render(); }; } };
    line('set.tempo', 'tempo', [['calm', 'set.calm'], ['quick', 'set.quick']]); line('set.music', 'music', [[true, 'set.on'], [false, 'set.off']]); line('set.view', 'view', [['auto', 'set.auto'], ['low', 'set.low']]);
  }
  function applyOpts() { ses.music(opts.music); sahne.quality(opts.view); if (sim) sim.tempo = opts.tempo === 'quick' ? 1.35 : 1; try { localStorage.setItem(KEY + '-ayar', JSON.stringify(opts)); } catch { /* */ } }
  const refresh = () => { if (!queued) { queued = true; queueMicrotask(render); } };
  function speak() {
    if (muted || !window.speechSynthesis) return;
    const box = !$('card').hidden ? $('card') : !$('page').hidden ? $('page') : null;
    const text = box ? [...box.querySelectorAll('h2,p')].map((e) => e.textContent).join(' ') : [$('target').textContent, ...[...$('sentence').children].map((e) => e.textContent)].join('. ');
    const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  // --- çekirdek olayları
  function relay() {
    if (K.S.step === 'meb') bridge.mebSkip?.(); // bu salon zaten MEB soruları: girişte ayrıca durak açılmasın
    for (const e of K.S.events) bridge.emit(e.type, e.payload);
  }
  function save() { bridge.emit('save', { snapshot: api.snapshot() }); if (!bridge.embedded && !params.has('seed')) try { localStorage.setItem(KEY, JSON.stringify(api.snapshot())); } catch { /* */ } }
  function ribbon(p) { const r = $('ribbon'); r.textContent = p.text; r.className = p.kind === 'ant' ? 'anti' : ''; void r.offsetWidth; r.classList.add('show'); setTimeout(() => r.classList.remove('show'), 1900); }
  function onStep(id) {
    const S = K.S, i = Number(id.split('-')[1]), word = id.startsWith('word-'), flew = id.startsWith('fly-'); msg = null;
    if (id === 'mebfinish') { const test = R.MEB.tests[S.mt]; for (const r of R.mebResult(S).rows) void bridge.mebSave?.(`${mebId(test)}:TUR:${r.no}`, r.given, r.ok); }
    if (word || flew) {
      const g = flew ? sim.flyers[i] : null, w = word ? sim.words.find((x) => x.i === i) : null, x = g ? g.x : w ? (w.x + 0.5) * 16 : sim.hero.x, y = g ? g.y : w ? (w.y + 0.5) * 16 : sim.hero.y;
      sim.halt(); sim.facing = null; if (flew) sim.prey = null;
      if (S.note) { if (!S.note.need) { row = 0; if (flew) sim.reject('fly', i); sahne.fx('wrong'); ses.play('wrong'); } }
      else if (S.praise) {
        if (S.praise.part) { ses.play('right'); sahne.fx('right', x, y); msg = { kind: 'good', text: praiseText(S.praise) }; }
        else {
          const q = pairOf(S.praise); found.push(q); sim.reward(); if (word) sahne.fx('right', x, y); else sahne.fx('fly', x, y); ses.play('right'); ribbon(q); msg = { kind: 'good', text: praiseText(S.praise) };
          // Art arda doğru: raflar ışır, ikincide gizli raf açılır, üçüncüde baykuş lekeleri hokkaya yollar.
          row += 1; if (row >= 2) { sahne.fx('shine', row); if (row === 2 && sim.openShelf()) { sahne.rebake(); msg.text += ' ' + t('secret'); } if (row === 3) { sahne.fx('friend'); msg.text += ' ' + t('friend'); sim.dry(7000); } }
        }
      } else ses.play('page'); // ağza alındı
      if (S.step === 'end') { sahne.fx('win'); ses.play('win'); ses.run(false); }
    } else if (id.startsWith('opt-')) ses.play(S.review?.ok ? 'right' : 'wrong');
    else if (id === 'lens') { ses.play('lens'); queueMicrotask(() => sahne.fx('lens')); }
    else if (id === 'listen') speak(); else ses.play(id === 'learn' ? 'page' : 'tap');
    if (/^(level-|pre-|onward|again|repair|restart|nostar|unseen|exam|mebrepair)/.test(id)) open = null;
  }
  K.on((type, a) => { if (type === 'step') { relay(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 260); onStep(a.id); $('goal').dataset.gaConfirmed = a.id; $('card').dataset.gaConfirmed = a.id; } else { msg = null; simKey = ''; } refresh(); });
  api.structureWitness = () => { const seed = K.S.seed; return { version: 1, fill: 'G06-03-03', routes: [{ seed, actions: R.solve(R.init(seed)) }] }; };
  // Kayıt: eski (beş salonlu) kayıt da açılır; görev havuzu değiştiyse salon baştan kurulur.
  const today = () => Math.floor(Date.now() / 86400000);
  function load(snap) {
    try {
      if (!snap || !Array.isArray(snap.tasks)) return false;
      const s = R.migrate(JSON.parse(JSON.stringify(snap))); if (!R.LEVELS[s.li] || typeof s.step !== 'string') return false;
      s.day = today();
      if (s.tasks.some((id) => !R.view(id))) { s.open[R.LEVELS[s.li].id] = true; R.jumpTo(s, s.li); }
      s.events = []; api.restore(s); return true;
    } catch { return false; }
  }
  const go = (id) => { const i = R.LEVELS.findIndex((l) => l.id === id); if (i >= 0 && i !== K.S.li) act('level-' + i); };
  bridge.on('init', (p) => { setMute(!!p.muted); load(p.savedSnapshot); go(p.startLevelId); });
  bridge.on('start', (p) => go(p.levelId)); bridge.on('set_muted', (p) => setMute(p.muted));
  bridge.on('pause', () => { paused = true; sim?.halt(); ses.run(false); window.speechSynthesis?.cancel(); save(); }); bridge.on('resume', () => { paused = false; });
  addEventListener('pagehide', save);
  window.__GA__ = api; window.__KE__ = { sim: () => sim, info: () => sahne.info(), ready: () => sahne.ready };
  api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6)); K.S.day = today();
  if (!bridge.embedded && !params.has('seed')) try { load(JSON.parse(localStorage.getItem(KEY))); } catch { /* kayıt yok */ }
  ses.music(opts.music); render(); layout();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) }); relay();
})();
