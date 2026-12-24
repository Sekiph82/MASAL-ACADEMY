(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('fast');
  const KEY = 'yesil-dunya-v1', { CARDS, T } = R;
  let muted = params.has('mute'), paused = false, queued = false, saveTimer, playing = null, mapOpen = false, byUser = false, shown = '';
  const manifest = await fetch('assets/audio/audio-manifest.json').then((r) => r.json()).catch(() => ({ sounds: {} }));
  const audio = window.MasalAudio.create({ manifest, muted, captionEl: $('caption') });
  const snd = (n) => { if (!paused && !params.has('fast')) audio.play(n); };
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, SPK = '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>';
  function setMute(v) { muted = !!v; audio.setMuted(muted); if (muted) window.speechSynthesis?.cancel(); $('mute').innerHTML = icon(muted ? SPK + '<path d="M17 9l5 6M22 9l-5 6"/>' : SPK + '<path d="M17 9q3 3 0 6M19.5 6.5q5.500 5.500 0 11"/>'); $('mute').setAttribute('aria-label', t(muted ? 'muted' : 'mute')); $('mute').setAttribute('aria-pressed', String(muted)); }
  $('mute').onclick = () => setMute(!muted); setMute(muted);
  for (const [id, d] of [['full', '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'], ['map', '<path d="M4 6h16M4 12h16M4 18h16"/>'], ['listen', '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>']]) { $(id).innerHTML = icon(d); $(id).setAttribute('aria-label', t(id)); $(id).title = t(id); }
  $('full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  $('map').onclick = () => { mapOpen = !mapOpen; render(); };

  function el(p, tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; p.append(e); return e; }
  function btn(p, id, txt, cls, label) { const e = el(p, 'button', cls, txt); e.type = 'button'; if (id) e.dataset.gaAction = id; if (label) e.setAttribute('aria-label', label); return e; }
  const img = (p, n, cls) => { const e = el(p, 'img', cls); e.src = `assets/img/${n}.webp`; e.alt = ''; e.draggable = false; return e; };
  const hab = (S, i) => t('hab.' + S.lanes[i].hab);
  const legal = () => new Set((K.S.done ? R.actions(K.S) : api.legalActions()).map((a) => a.id));
  function act(id) {
    if (paused) return; if (playing) { playing.skip(); return; }
    byUser = true;
    if (K.S.done && id !== 'listen') { if (!legal().has(id)) return; const s = JSON.parse(JSON.stringify(K.S)); R.apply(s, { id }); mapOpen = false; api.restore(s); relay(); save(); }
    else if (api.step(id)) $('goal').dataset.gaConfirmed = id;
    byUser = false;
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-ga-action]'); if (b) act(b.dataset.gaAction); });
  // Kart: dokun-dokun ya da sürükle. Latent Legends'ta dokunmatik sürükleme tarayıcı kaydırmasına takılıyordu; burada touch-action kapalı ve pointercancel ele alınır.
  $('hand').addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-card]'); if (!b || playing || paused || !legal().has('card-' + b.dataset.card)) return;
    const k = b.dataset.card, x0 = e.clientX, y0 = e.clientY; let g = null;
    const move = (m) => {
      if (!g && Math.hypot(m.clientX - x0, m.clientY - y0) > 14) { g = img(document.body, k, 'ghost'); if (K.S.sel !== k) act('card-' + k); }
      if (g) { g.style.left = m.clientX + 'px'; g.style.top = m.clientY + 'px'; const over = laneAt(m); document.querySelectorAll('.lane').forEach((l) => l.classList.toggle('over', l === over)); }
    };
    const laneAt = (m) => document.elementsFromPoint(m.clientX, m.clientY).map((x) => x.closest('.lane')).find(Boolean) || null;
    const end = (m) => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
      if (!g) return; g.remove();
      const stop = (c) => c.stopPropagation(); addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 60);
      const lane = m.type === 'pointerup' && laneAt(m); if (lane && legal().has('lane-' + lane.dataset.i)) act('lane-' + lane.dataset.i); else render();
    };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  });
  function speak() {
    if (muted || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    const p = !$('sheet').hidden ? $('sheet').innerText : [$('feedback').textContent, $('goal').textContent].filter(Boolean).join('. '), u = new SpeechSynthesisUtterance(p); u.lang = 'tr-TR'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  // --- yaşam alanları
  const laneEls = [];
  function buildLanes(S) {
    const key = S.lanes.map((l) => l.hab).join(); if (shown === key) return; shown = key; $('board').replaceChildren(); laneEls.length = 0;
    S.lanes.forEach((l, i) => {
      const e = el($('board'), 'article', 'lane ' + l.hab); e.dataset.i = i; const bg = el(e, 'div', 'bg'); bg.dataset.gaWorldSurface = ''; bg.style.backgroundImage = `linear-gradient(#0a2b2788,transparent 26% 70%,#0a2b2766),url(assets/img/${l.hab}.webp)`;
      const o = { e, plate: el(e, 'div', 'plate'), threat: el(e, 'div', 'threat'), back: el(e, 'div', 'slot back'), front: el(e, 'div', 'slot front'), link: el(e, 'div', 'link'), ui: el(e, 'div', 'ui') };
      el(o.plate, 'b', '', t('hab.' + l.hab)); o.hp = el(o.plate, 'div', 'hp'); for (let n = 0; n < R.MAX; n++) el(o.hp, 'i'); laneEls.push(o);
    });
  }
  function slot(box, id, hp, label) {
    const now = id || ''; if (box.dataset.id !== now) { box.dataset.id = now; box.replaceChildren(); if (id) { img(box, id); el(box, 'span', 'tag', t('card.' + id)); box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); } else el(box, 'span', 'empty', label); }
    box.classList.toggle('weak', hp === 1);
  }
  function drawLanes(S, lanes, live) {
    lanes.forEach((l, i) => {
      const o = laneEls[i], c = o.e.classList, h = l.hp / R.MAX; c.toggle('closed', !!l.closed); c.toggle('guard', !!l.shield); c.toggle('pair', !!(l.front && l.back));
      o.e.style.setProperty('--life', h); o.hp.setAttribute('role', 'img'); o.hp.setAttribute('aria-label', t('health', { hab: t('hab.' + l.hab), n: l.hp })); [...o.hp.children].forEach((x, n) => x.classList.toggle('off', n >= l.hp));
      slot(o.front, l.front?.id, l.front?.hp, t('slot.front')); slot(o.back, l.back, 0, t('slot.back'));
      const th = l.threat, key = th ? `${th.n}${th.proof}${th.str}${th.eased}` : l.closed ? 'x' + l.closed : '';
      if (o.threat.dataset.key !== key) {
        const fresh = th && o.threat.dataset.n !== String(th.n), rev = th?.proof && !o.threat.classList.contains('known');
        o.threat.dataset.key = key; o.threat.dataset.n = th?.n ?? ''; o.threat.replaceChildren(); o.threat.className = 'threat' + (th ? (th.proof ? ' known' : ' fog') : '') + (fresh ? ' in' : rev ? ' rev' : '');
        if (th) {
          if (th.proof) img(o.threat, 't-' + th.id); else { el(o.threat, 'div', 'smoke'); el(o.threat, 'strong', '', '?'); }
          el(o.threat, 'span', 'tag', th.proof ? t('thr.' + th.id) : t('sym.' + T[th.id].down[0])); const p = el(o.threat, 'div', 'pips'); p.setAttribute('role', 'img'); p.setAttribute('aria-label', t('power', { n: th.str })); for (let n = 0; n < th.str; n++) el(p, 'i');
          if (th.eased.length) el(o.threat, 'span', 'eased', t('eased', { name: t('card.' + th.eased[0]) }));
        }
      }
      o.ui.replaceChildren();
      if (l.closed) { const m = el(o.ui, 'div', 'silent'); el(m, 'b', '', t('closed')); el(m, 'span', '', t('closed.why', { name: t('thr.' + l.closed) })); }
      if (!live) return;
      const L = live;
      if (th && L.has('open-' + i)) { const b = btn(o.ui, 'open-' + i, undefined, 'open' + (th.proof ? ' quiet' : ''), t('open', { hab: t('hab.' + l.hab), sym: t('sym.' + T[th.id].down[0]) })); img(b, 'buyutec'); if (S.li === 0 && !th.proof) { const c = el(b, 'span', 'cue', t('open.word')); if (S.tn === 1) c.dataset.gaPrompt = 'open-1'; } }
      if (L.has('shield-' + i)) btn(o.ui, 'shield-' + i, t('shield'), 'shield');
      if (L.has('lane-' + i)) btn(o.ui, 'lane-' + i, '', 'drop', t('put', { hab: t('hab.' + l.hab) }));
    });
  }
  const flash = (e, cls, ms = 600) => { if (!e || reduced) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); setTimeout(() => e.classList.remove(cls), ms); };
  function pop(i, txt, cls) { if (reduced || !txt) return; laneEls[i].e.querySelectorAll('.pop').forEach((x) => x.remove()); const p = el(laneEls[i].e, 'div', 'pop ' + cls, txt); p.addEventListener('animationend', () => p.remove()); setTimeout(() => p.remove(), 2600); }
  const SOUND = { reveal: 'reveal', solved: 'canlan', fizzle: 'yumusak', hit: 'zarar', gone: 'zarar', leave: 'kart', silent: 'sessiz', arrive: 'iz', summon: 'canli', heal: 'canli', guard: 'reveal', win: 'level-complete', cure: 'kart', shield: 'reveal' };
  function effect(S, x) {
    if (SOUND[x.k]) snd(SOUND[x.k]); if (x.lane === undefined) return;
    const o = laneEls[x.lane], h = t('hab.' + S.lanes[x.lane].hab);
    if (x.k === 'hit') { flash(o.threat, 'lunge'); flash(x.at === 'front' ? o.front : o.e, 'hurt'); if (x.at === 'land') pop(x.lane, t('fx.hit', { hab: h }), 'bad'); }
    if (x.k === 'gone' || x.k === 'leave') pop(x.lane, t('fx.' + x.k, { card: t('card.' + x.id) }), 'bad');
    if (x.k === 'silent' || x.k === 'grow') pop(x.lane, t('fx.' + x.k, { hab: h }), 'bad');
    if (x.k === 'heal' || x.k === 'arrive' || x.k === 'shield') pop(x.lane, t('fx.' + x.k, { hab: h }), x.k === 'arrive' ? 'new' : 'good');
    if ((x.k === 'cure' || x.k === 'fizzle') && !reduced) { const g = img(o.e, x.id, 'cast ' + x.k); g.addEventListener('animationend', () => g.remove()); setTimeout(() => g.remove(), 1500); }
    if (x.k === 'solved') { flash(o.e, 'bloom', 1300); for (let n = 0; n < 12 && !reduced; n++) { const p = el(o.e, 'i', 'leaf'); p.style.cssText = `--x:${Math.cos(n / 2) * (80 + n * 9)}px;--y:${Math.sin(n / 2) * 90 - 60}px;--r:${n * 70}deg;animation-delay:${n * 25}ms`; setTimeout(() => p.remove(), 1600); } }
    if (x.k === 'guard') flash(o.e, 'bloom', 900);
  }
  function banner(txt) { const b = $('banner'); b.textContent = txt; flash(b, 'show', 1500); }
  function play(S, list) {
    let i = 0, timer; const done = () => { clearTimeout(timer); playing = null; document.body.classList.remove('busy'); render(); if (S.step === 'play') banner(t('turn', { n: S.turnNo })); };
    playing = { skip: done }; document.body.classList.add('busy'); banner(t('nature'));
    const next = () => { if (paused) { timer = setTimeout(next, 200); return; } const x = list[i++]; if (!x || x.k === 'turn') return done(); drawLanes(S, x.view.lanes, null); effect(S, x); timer = setTimeout(next, 780); };
    timer = setTimeout(next, 700);
  }

  // --- defter
  function book(S, L) {
    const p = $('book'); p.hidden = S.look === null; p.replaceChildren(); if (S.look === null) return;
    const th = S.lanes[S.look].threat, lv = R.level(S), top = el(p, 'div', 'btop'); el(top, 'h2', '', t('book.title', { hab: hab(S, S.look) })); el(top, 'p', '', th.proof ? t('book.done', { name: t('thr.' + th.id) }) : t('book.ask'));
    const g = el(p, 'div', 'rows'), head = el(g, 'div', 'rhead'); el(head, 'span', '', ''); for (let n = 1; n < 4; n++) el(head, 'span', '', t('book.year', { n }));
    th.rows.forEach((r, i) => {
      const on = L.has('row-' + i), b = on ? btn(g, 'row-' + i, undefined, 'row') : el(g, 'div', 'row'); if (th.wrong.includes(i)) b.classList.add('no'); if (th.proof && r.kind === 'cause') b.classList.add('yes');
      const n = el(b, 'span', 'rname', t('row.' + r.k)); if (lv.tags) el(n, 'em', r.kind, t('trend.' + r.kind)); const m = Math.max(...r.v);
      for (const v of r.v) { const c = el(b, 'span', 'cell'); const bar = el(c, 'i'); bar.style.height = Math.max(6, (v / m) * 100) + '%'; el(c, 'b', '', String(v)); }
    });
    const msg = el(p, 'p', 'bmsg'); if (S.hint) msg.textContent = t('hint.' + S.hint); else if (S.fb) { msg.textContent = fbText(S); msg.classList.add(S.fb.tone); } else msg.textContent = th.lock ? t('book.lock') : lv.tags ? t('book.how') : t('book.note');
    const f = el(p, 'div', 'bfoot'); if (L.has('hint')) btn(f, 'hint', t('hint'), 'soft'); btn(f, 'close', t('book.close'), th.proof || th.lock ? 'go' : 'soft');
  }
  function fbText(S) {
    const { key, p } = S.fb, c = (x) => (x ? t('card.' + x) : '');
    if (key === 'wrong') return `${t('wrong.' + p.card)} ${p.proof ? t('wrong.proof', { name: t('thr.' + p.threat) }) : t('wrong.book')}`;
    if (key === 'solved') return t('solved.' + p.threat);
    if (key === 'shield') return t('shield.fb');
    if (key === 'proof') return t('proof', { row: t('row.' + p.row) });
    if (key.startsWith('row.')) return t('row.fb' + key.slice(4), { row: t('row.' + p.row), down: t('row.' + p.down) }) + (p.lock ? ' ' + t('book.lock') : '');
    return t(key, { card: c(p.card), prey: c(p.prey), pred: c(p.pred) });
  }
  function goalKey(S, L) {
    if (S.step === 'report') return 'goal.report'; if (S.step === 'lost') return 'goal.lost';
    if (S.look !== null) { const th = S.lanes[S.look].threat; return th.proof ? 'goal.bookdone' : th.lock ? 'goal.booklock' : 'goal.book'; }
    if (S.sel) return CARDS[S.sel].type === 'species' ? 'goal.putspecies' : CARDS[S.sel].type === 'measure' ? 'goal.putmeasure' : 'goal.putfidan';
    const th = S.lanes.map((l) => l.threat).filter(Boolean);
    if (!th.length && R.left(S) <= 0) return 'goal.pairs';
    if (R.level(S).strict) return 'goal.free';
    if (th.some((x) => !x.proof)) return S.li === 0 && S.tn === 1 ? 'goal.open0' : 'goal.open';
    const can = [...L].filter((x) => x.startsWith('card-')).map((x) => CARDS[x.slice(5)]);
    if (th.length && can.some((c) => c.type === 'measure' && th.some((x) => c.cure[T[x.id].cause]))) return 'goal.measure';
    return can.some((c) => c.type === 'species') ? 'goal.species' : 'goal.end';
  }
  function sheet(S, L) {
    const p = $('sheet'), r = S.result; p.hidden = S.step === 'play'; p.replaceChildren(); if (S.step === 'play') return;
    const card = el(p, 'div', 'paper ' + S.step); el(card, 'h2', '', t(S.step === 'report' ? 'report.title' : 'lost.title'));
    if (S.step === 'report') {
      const f = el(card, 'div', 'recap'); for (const x of S.log2) { const c = el(f, 'figure', x.clean ? 'clean' : ''); img(c, 't-' + x.id); el(c, 'i', '', '→'); const w = el(c, 'div', x.cards.length > 1 ? 'two' : 'one'); x.cards.forEach((k) => img(w, k)); el(c, 'figcaption', '', t('report.line', { thr: t('thr.' + x.id), card: x.cards.map((k) => t('card.' + k)).join(' + ') })); }
      el(card, 'p', '', t('report.sub', { n: r.total, f: r.first })); for (const x of r.silent) el(card, 'p', 'warn', t('report.silent', { hab: hab(S, x.lane), name: t('thr.' + x.id) }));
      el(card, 'p', 'key', t(S.done ? 'report.end' : S.mastered[R.level(S).id] ? 'report.master' : 'report.next'));
    } else { el(card, 'p', '', t('lost.sub')); for (const x of r.silent) { const c = el(card, 'div', 'why'); img(c, 't-' + x.id); el(c, 'p', '', t('lost.line', { hab: hab(S, x.lane), name: t('thr.' + x.id), card: t('card.' + T[x.id].cure) })); } el(card, 'p', 'key', t('lost.tip')); }
    const f = el(card, 'div', 'bfoot');
    for (const [id, x] of [['repair', L.has('repair') && t('repair', { name: t('level.' + R.LEVELS.findIndex((l) => l.id === r.repair)) })], ['again', t('again')], ['onward', t('onward')]]) if (L.has(id)) btn(f, id, x, id === 'onward' || !L.has('onward') && id === 'again' ? 'go' : 'soft');
  }
  function render() {
    queued = false; if (playing) return; const S = K.S, L = legal(), lv = R.level(S);
    buildLanes(S); drawLanes(S, S.lanes, L); $('name').textContent = t('level.' + S.li); $('phase').textContent = t('phase.' + lv.phase); document.body.dataset.step = S.look !== null ? 'book' : S.step; document.body.classList.toggle('aim', !!S.sel);
    $('goal').textContent = t(goalKey(S, L), { g: R.goal(S) });
    const fb = $('feedback'); fb.textContent = S.fb && S.look === null && S.step === 'play' ? fbText(S) : ''; fb.className = S.fb?.tone || '';
    const e = $('essence'); e.replaceChildren(); e.setAttribute('role', 'img'); e.setAttribute('aria-label', t('essence', { n: S.essence })); el(e, 'b', '', String(S.essence)); el(e, 'span', '', t('essence.word'));
    $('left').textContent = t('left', { n: Math.max(0, R.left(S)) }); $('pairs').textContent = t('pairs', { n: R.pairs(S), g: R.goal(S) });
    const hand = $('hand'); hand.replaceChildren(); hand.style.setProperty('--n', Math.max(5, S.hand.length));
    S.hand.forEach((id) => { const on = L.has('card-' + id), c = CARDS[id], b = btn(hand, on ? 'card-' + id : null, undefined, `card ${c.type}${S.sel === id ? ' sel' : ''}${on ? '' : ' off'}${S.fresh === id && byUser ? ' fresh' : ''}`); b.dataset.card = id; if (!on) b.setAttribute('aria-disabled', 'true'); img(b, id); el(b, 'b', '', t('card.' + id)); el(b, 'span', 'desc', t('desc.' + id)); const k = el(b, 'i', 'cost', String(c.cost)); k.setAttribute('aria-label', t('cost', { n: c.cost })); });
    $('endbox').replaceChildren(); if (L.has('end')) btn($('endbox'), 'end', t('end'), 'go end' + (goalKey(S, L) === 'goal.end' ? ' call' : ''));
    book(S, L); sheet(S, L);
    const nav = $('levels'); nav.hidden = !mapOpen; $('map').setAttribute('aria-expanded', String(mapOpen)); nav.replaceChildren();
    if (mapOpen) R.LEVELS.forEach((l, i) => { const on = L.has('level-' + i), b = btn(nav, on ? 'level-' + i : null, `${i + 1}. ${t('level.' + i)}${S.mastered[l.id] ? ' ★' : S.completed[l.id] ? ' ✓' : ''}`, on || i === S.li ? '' : 'lock'); if (i === S.li) b.setAttribute('aria-current', 'true'); if (!on) b.setAttribute('aria-disabled', 'true'); });
  }
  const refresh = () => { if (!queued) { queued = true; queueMicrotask(render); } };
  const relay = () => { for (const e of K.S.events) bridge.emit(e.type, e.payload); };
  function save() { bridge.emit('save', { snapshot: api.snapshot() }); if (!bridge.embedded && !params.has('seed')) try { localStorage.setItem(KEY, JSON.stringify(api.snapshot())); } catch { /* depolama kapalı olabilir */ } }
  K.on((type, a) => {
    if (type === 'step') {
      const S = K.S; relay(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 260);
      if (a.id === 'listen') speak(); else if (!S.fx.length || a.id === 'end') snd('select');
      if (/^(level-|onward|again|repair)/.test(a.id)) { mapOpen = false; banner(t('level.' + S.li)); }
      if (a.id === 'end' && byUser && !reduced && S.fx.some((x) => x.lane !== undefined)) { play(S, S.fx.slice()); return; }
      const list = S.fx.slice(); queueMicrotask(() => { if (!playing) list.forEach((x) => effect(S, x)); });
    } else if (playing) { playing.skip(); }
    refresh();
  });
  api.structureWitness = () => { const seed = K.S.seed; return { version: 1, fill: 'G06-02-23', routes: [{ seed, actions: R.solve(R.init(seed)) }] }; };
  function restore(s) { if (s && Array.isArray(s.lanes) && s.lanes.length === 3 && Array.isArray(s.hand) && s.hand.every((c) => CARDS[c]) && R.LEVELS[s.li] && typeof s.step === 'string') api.restore(s); }
  bridge.on('init', (p) => { setMute(!!p.muted); if (p.savedSnapshot) restore(p.savedSnapshot); const i = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (i >= 0 && i !== K.S.li && legal().has('level-' + i)) api.step('level-' + i); });
  bridge.on('start', (p) => { const i = R.LEVELS.findIndex((l) => l.id === p.levelId); if (i >= 0 && legal().has('level-' + i)) api.step('level-' + i); });
  bridge.on('set_muted', (p) => setMute(p.muted));
  bridge.on('pause', () => { paused = true; window.speechSynthesis?.cancel(); save(); });
  bridge.on('resume', () => { paused = false; });
  addEventListener('pagehide', save);
  // Kartlar ilk kez göründüğünde boş kalmasın: bütün görseller baştan yüklenir.
  const warm = [...Object.keys(CARDS), ...Object.keys(T).map((x) => 't-' + x), ...Object.keys(R.HAB), 'buyutec'].map((n) => { const i = new Image(); i.src = `assets/img/${n}.webp`; return i; });
  await Promise.race([Promise.allSettled(warm.map((i) => i.decode())), new Promise((r) => setTimeout(r, 4000))]);
  window.__GA__ = api;
  api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
  if (!bridge.embedded && !params.has('seed')) try { restore(JSON.parse(localStorage.getItem(KEY))); } catch { /* kayıt yok */ }
  render();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  relay();
})();
