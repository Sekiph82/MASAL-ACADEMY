(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search), fast = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, KEY = 'kristal-madeni-v1';
  let muted = params.has('mute'), paused = false, last = '', queued = false, saveTimer, mapOpen = false, pending = null, touched = false;
  await Promise.all([document.fonts.load('600 40px "Atkinson Hyperlegible Next"', '0123×+'), document.fonts.load('600 40px "Atkinson Hyperlegible Next"', 'ışğ')]).catch(() => {});
  const manifest = await fetch('assets/audio/audio-manifest.json').then((r) => r.json()).catch(() => ({ sounds: {} }));
  const audio = window.MasalAudio.create({ manifest, muted, captionEl: $('caption'), volumes: { music: .5, ambience: .5 } });
  const snd = (n, o) => { if (!paused && !fast) audio.play(n, o); };
  const view = window.KRISTAL_VIEW.create({ R, reduced, fast, snd, quality: params.get('kalite') || 'auto', onQuality: (l) => tools(l) });
  function music() { if (muted || fast || paused || !touched) return; audio.loop('music'); audio.loop('cave'); }
  addEventListener('pointerup', () => { if (!touched) { touched = true; setTimeout(music, 60); } });
  // Dinle: ekrandaki görevi ve açıklamayı cihazın Türkçe sesiyle okur. Ses kapalıyken susar.
  let spoke = false;   // konuşma motoruna ancak oyuncu bir kez okuttuysa dokunulur
  const hush = () => { if (spoke) { spoke = false; window.speechSynthesis.cancel(); } };
  function speak() {
    hush(); if (muted || paused || fast || !window.speechSynthesis) return;
    const text = ['goal', 'feedback', 'ask', 'end'].map((id) => $(id).textContent).filter(Boolean).join('. ').replace(/×/g, ' çarpı ').replace(/\+/g, ' artı ').replace(/−/g, ' eksi ').replace(/=/g, ' eşittir ');
    const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; u.rate = .95; window.speechSynthesis.speak(u); spoke = true;
  }
  function setMute(v) { muted = !!v; $('listen').classList.toggle('off', muted); if (muted) { hush(); audio.loop('music', false); audio.loop('cave', false); } audio.setMuted(muted); $('mute').textContent = muted ? '🔇' : '🔊'; $('mute').setAttribute('aria-label', t(muted ? 'muted' : 'mute')); $('mute').setAttribute('aria-pressed', String(muted)); if (!muted) music(); }
  function tools(l) { $('fx').textContent = l ? '✧' : '✨'; $('fx').setAttribute('aria-pressed', String(!!l)); $('fx').setAttribute('aria-label', t(l ? 'fx.light' : 'fx.full')); }
  for (const [id, icon] of [['full', '⛶'], ['map', '🗺️']]) { $(id).textContent = icon; $(id).setAttribute('aria-label', t(id)); }
  $('listen').textContent = '📢'; $('listen').setAttribute('aria-label', t('listen')); $('listen').dataset.gaAction = 'listen';
  $('listen').onclick = () => { if (paused) return; if (api.status() === 'playing') api.step('listen'); else speak(); };
  $('mute').onclick = () => setMute(!muted); $('fx').onclick = () => view.setQuality(view.isLight() ? 'high' : 'light'); setMute(muted); tools(view.isLight());
  $('full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  $('map').onclick = () => { mapOpen = !mapOpen; render(); };

  function el(p, tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; p.append(e); return e; }
  const legal = () => new Set(R.actions(K.S).map((a) => a.id));
  function btn(p, id, txt, cls, aria) { const on = legal().has(id), b = el(p, 'button', cls + (on ? '' : ' off'), txt); b.type = 'button'; if (aria) b.setAttribute('aria-label', aria); if (on) { b.dataset.gaAction = id; b.onclick = () => act(id); } else b.setAttribute('aria-disabled', 'true'); return b; }
  function act(id) { if (paused) return; if (view.busy()) view.finish(); if (legal().has(id)) go(id); }
  // Çekirdek 'won' durumunda adım kabul etmez; bitişten sonra tekrar oynama ve bölüm seçme durum yeniden yüklenerek yapılır.
  function go(id) {
    if (api.status() === 'playing') return api.step(id);
    const s = api.snapshot(); R.apply(s, { id }); mapOpen = false; api.restore(s); relay(); save();
  }

  // ---- tahta: dokun-dokun ya da sürükle (Board.setupDragInput: 22 px eşiği)
  let drag = null;
  const cells = $('cells');
  // ---- sürükleme: matkap derinlik ölçeğinde; kalas demetleri arabaya. Düğmeler aynı işi yapar.
  let haul = null, quiet = false;
  const over = (e, r) => e.clientX >= r.x && e.clientX <= r.x + r.w && e.clientY >= r.y && e.clientY <= r.y + r.h;
  function moveTo(x) {
    quiet = true; for (let i = 0; i < 40 && K.S.planks !== x; i++) { const d = x - K.S.planks, id = d >= 10 ? 'more-10' : d > 0 ? 'more-1' : d <= -10 ? 'less-10' : 'less-1'; if (!legal().has(id)) break; api.step(id); }
    quiet = false; snd('tap'); refresh();
  }
  function follow(e) {
    if (haul.kind === 'drill') { haul.d = view.depthAt(e.clientY); view.aim(haul.d); const o = $('work').querySelector('output'); if (o) o.textContent = haul.d + ' m'; }
    else Object.assign(haul.ghost.style, { left: e.clientX + 'px', top: e.clientY + 'px' });
  }
  function release(e, cancel) {
    if (!haul || e.pointerId !== haul.id) return; const h = haul; haul = null; h.ghost?.remove();
    if (cancel || paused) { view.sync(K.S); return refresh(); }
    if (h.kind === 'drill') return moveTo(h.d);
    const sp = view.spots(); if (!sp.cart) return;
    const id = h.kind !== 'cart' ? (over(e, sp.cart) ? 'more-' + h.kind : null) : over(e, sp.ten) ? 'less-10' : over(e, sp.one) ? 'less-1' : null;
    if (id && legal().has(id)) api.step(id);
  }
  cells.addEventListener('pointerdown', (e) => {
    const s = e.target.closest('[data-drag]'); if (!s || paused || haul) return; if (view.busy()) view.finish();
    haul = { kind: s.dataset.drag, id: e.pointerId };
    if (haul.kind !== 'drill') { haul.ghost = el(document.body, 'div', 'ghost g' + haul.kind); haul.ghost.setAttribute('aria-hidden', 'true'); }
    follow(e);
  });
  addEventListener('pointermove', (e) => { if (haul && e.pointerId === haul.id) follow(e); });
  addEventListener('pointerup', (e) => release(e)); addEventListener('pointercancel', (e) => release(e, true));
  cells.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-cell]'); drag = b ? { p: b.dataset.cell.split('-').map(Number), x: e.clientX, y: e.clientY } : null; });
  addEventListener('pointermove', (e) => {
    if (!drag || paused || K.S.step !== 'mine' || view.busy()) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) < 22) return;
    const [r, c] = drag.p, to = Math.abs(dx) > Math.abs(dy) ? [r, c + Math.sign(dx)] : [r + Math.sign(dy), c]; drag = null; eat = performance.now();
    if (to[0] < 0 || to[1] < 0 || to[0] >= R.ROWS || to[1] >= R.COLS) return;
    const sel = K.S.sel, me = sel && sel[0] === r && sel[1] === c; if (sel && !me) api.step(`tap-${sel[0]}-${sel[1]}`); if (!me) api.step(`tap-${r}-${c}`); api.step(`tap-${to[0]}-${to[1]}`);
  });
  let eat = 0; for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drag = null; });

  const list = (v) => [0, 1, 2].map((i) => R.term({ op: '+', ...v }, i)).join(', ');
  const ruleText = (v) => t(v.op === '×' ? 'rule.mul' : 'rule.add', { a: v.a, n: v.n });
  function goal(S, v) {
    if (S.step === 'intro') return t('goal.intro');
    if (S.step === 'tune') return t(v.fig ? 'goal.tune.fig' : S.li === 2 ? 'goal.tune.solo' : 'goal.tune');
    if (S.step === 'mine') return t(S.point && S.hint !== 1 ? 'goal.point' : S.hint === 1 ? 'goal.near' : S.lit.every(Boolean) ? 'goal.load' : v.fig ? 'goal.mine.fig' : 'goal.mine');
    if (S.step === 'claim') return t('goal.claim');
    if (S.claim && S.step === 'cleared') { const c = S.claim, p = c.seq[c.ans - 1], q = c.seq[c.ans]; return t(c.seq[1] === 2 * c.seq[0] && c.seq[2] === 4 * c.seq[0] ? 'sum.claim.double' : 'sum.claim.broken', { p, q, d: c.d, w: p + c.d }); }
    if (S.step === 'well') return t('goal.well', { list: list(v), k: v.k });
    if (S.step === 'tunnel') return t('goal.tunnel');
    if (S.step === 'cleared') return R.level(S).kind === 'vein' ? ruleText(v) : t(R.level(S).kind === 'well' ? 'sum.well' : 'sum.tunnel', { k: v.k, j: v.k - 1, a: v.a, n: v.n, x: v.ans });
    return t('goal.end');
  }
  // Geri bildirim: ne oldu + neden. Metin, dünyada görünen farkla aynı sayıları kullanır.
  function feedback(S, v) {
    if (S.claim) { const c = S.claim, i = c.last; if (S.step === 'cleared') return [t(c.tried.length ? 'fb.done' : 'fb.clean'), true]; if (!c.tried.length) return ['']; return [i === 0 ? t('fb.claim.first') : i < c.ans ? t('fb.claim.fits', { p: c.seq[i - 1], d: c.d, q: c.seq[i] }) : t('fb.claim.later')]; }
    if (S.hint && S.step === 'tunnel') return [t('hint.tunnel', { a: v.a, n: v.n, j: v.k - 1 }), true];
    if (S.beam) { const l = S.beam.links.find((x) => !x.ok), e = S.beam.err; return [t('fb.rule.' + e, { from: l.from, op: S.dial.op, n: S.dial.n, got: l.got, want: l.want })]; }
    if (S.bad) {
      const b = S.bad, i = Math.max(0, b.links.findIndex((l) => !l.ok)), p = b.vals[i], q = b.vals[i + 1], mul = v.op === '×', idx = v.terms.indexOf(p);
      return [t(`fb.swap.${b.err}${mul && ['E_STEP', 'E_START', 'E_LOOSE'].includes(b.err) ? '.mul' : ''}`, { p, q, x: b.vals[0], y: b.vals[1], z: b.vals[2], d: b.links[i].t, n: v.n, a: v.a, list: list(v), w: idx >= 0 ? R.term(v, idx + 1) : mul ? p * v.n : p + v.n })];
    }
    if (S.note?.err && S.step === 'well') { const n = S.note, e = n.err === 'E_JUMPS' || n.err === 'E_CALC' ? (n.on ? 'on' : 'off') : n.err; return [t('fb.well.' + e, { x: n.x, order: n.order, k: v.k, a: v.a, n: v.n, prev: n.prev, next: n.next })]; }
    if (S.built?.tip) { const b = S.built; return [t('fb.tunnel.' + b.tip, { p: b.p, full: b.full, left: b.left, k: v.k, j: v.k - 1, a: v.a, n: v.n })]; }
    if (S.hint && S.step !== 'cleared') return [t(`hint.${S.step}`, { k: v.k, j: v.k - 1, w: S.lit ? R.term(v, Math.max(2, 2 + S.lit.indexOf(false))) : '', rule: v.op ? (v.op === '×' ? '×' + v.n : '+' + v.n) : '' }), true];
    if (S.step === 'cleared') return [t(S.wasClean ? 'fb.clean' : !S.wrong.length && !S.hinted && R.level(S).kind === 'vein' && !S.own ? 'fb.noown' : 'fb.done'), true];
    if (S.said) return [S.said, true];
    return [''];
  }
  function work(S, v, box) {
    if (S.step === 'intro') { btn(box, 'go', t('go'), 'go').dataset.gaPrompt = 'go'; return; }
    if (S.step === 'tune') {
      const d = el(box, 'div', 'dial'), o = el(d, 'div', 'row');
      for (const [id, s, on] of [['op-add', '+', S.dial.op === '+'], ['op-mul', '×', S.dial.op === '×']]) { const b = btn(o, id, s, 'soft op' + (on ? ' on' : ''), t(id)); if (on) { b.classList.remove('off'); b.setAttribute('aria-pressed', 'true'); } }
      const n = el(d, 'div', 'row num'); btn(n, 'n-down', '−', 'soft', t('n-down')); el(n, 'output', '', S.dial.op + S.dial.n); btn(n, 'n-up', '+', 'soft', t('n-up')); btn(d, 'lamp', t('lamp'), 'go');
    }
    if (S.step === 'well' || S.step === 'tunnel') { const well = S.step === 'well', d = el(box, 'div', 'dial'), p = el(d, 'div', 'row planks'); el(p, 'output', '', well ? S.planks + ' m' : String(S.planks)).setAttribute('aria-label', t(well ? 'depth' : 'planks')); for (const x of ['less-10', 'more-10', 'less-1', 'more-1']) btn(p, x, x.replace('less-', '−').replace('more-', '+'), 'soft', t((well ? 'well.' : '') + x)); btn(d, well ? 'dig' : 'build', t(well ? 'dig' : 'build'), 'go'); }
    if (S.step === 'cleared') btn(box, 'next', t(S.ti + 1 < S.tasks.length ? `next.${R.level(S).kind}` : S.li === 2 && !S.claim ? 'next.claim' : 'next.last'), 'go');
    else if (legal().has('hint')) btn(box, 'hint', t('hint'), 'soft');
  }
  let sig = '', waiting = false;
  function buildCells(S, v) {
    const now = `${S.step}|${S.ti}|${S.li}|${S.visits[R.level(S).id]}|${innerWidth}x${innerHeight}`;
    if (S.step === 'mine' && now === sig) { for (const b of cells.children) { const [r, c] = b.dataset.cell.split('-').map(Number); name(b, S, v, r, c); } return; }
    sig = now; cells.replaceChildren();
    const place = (e, r) => { const o = $('cells').getBoundingClientRect(); Object.assign(e.style, { left: r.x - o.x + 'px', top: r.y - o.y + 'px', width: r.w + 'px', height: r.h + 'px' }); };
    if (S.step === 'claim') view.spots(S).claim.forEach((r, i) => { const b = btn(cells, 'claim-' + i, '', 'hit', t('claim.gem', { x: S.claim.seq[i] })); b.classList.remove('off'); place(b, r); });
    if (S.step === 'well' || S.step === 'tunnel') { const sp = view.spots(S); for (const [k, r] of S.step === 'well' ? [['drill', sp.drill]] : [['10', sp.ten], ['1', sp.one], ['cart', sp.cart]]) { const e = el(cells, 'div', 'hit haul'); e.dataset.drag = k; e.setAttribute('aria-hidden', 'true'); place(e, r); } }
    if (S.step === 'mine') {
      const b = $('board').getBoundingClientRect(), s = Math.floor(Math.min((b.width - 16) / R.COLS, (b.height - 16) / R.ROWS)), x = (b.width - s * R.COLS) / 2, y = (b.height - s * R.ROWS) / 2;
      for (let r = 0; r < R.ROWS; r++) for (let c = 0; c < R.COLS; c++) { const e = el(cells, 'button', 'hit'); e.type = 'button'; e.dataset.cell = `${r}-${c}`; e.dataset.gaAction = `tap-${r}-${c}`; Object.assign(e.style, { left: x + c * s + 'px', top: y + r * s + 'px', width: s + 'px', height: s + 'px' }); e.onclick = () => { if (performance.now() - eat > 350) act(`tap-${r}-${c}`); }; name(e, S, v, r, c); }
    }
  }
  const name = (e, S, v, r, c) => { e.setAttribute('aria-label', String(S.grid[r][c].v)); e.setAttribute('aria-pressed', String(!!S.sel && S.sel[0] === r && S.sel[1] === c)); };
  function render() {
    queued = false; const S = K.S, v = S.tasks[S.ti], L = legal(), end = S.step === 'end', app = $('app');
    app.dataset.kind = end ? 'end' : S.claim ? 'claim' : R.level(S).kind; app.dataset.step = S.step;
    // Sonuç metni ve yeni düğmeler canlandırma bitince gelir; önce dünya gösterir, sonra Fener anlatır.
    $('feedback').dataset.gaConfirmed = last; buildCells(S, v);
    const fx = pending; pending = null; if (fx?.length) view.play(fx, S).then(after); waiting = view.busy(); if (waiting) return;
    $('name').textContent = t('level', { n: S.li + 1, name: t('level.' + S.li) }) + (end ? '' : S.claim ? ' · ' + t('claim.name') : ` · ${S.ti + 1}/${Math.max(R.level(S).n, S.tasks.length)}`); $('goal').textContent = goal(S, v);
    const fb = $('feedback'), [msg, good] = end ? [''] : feedback(S, v); if (fb.textContent !== msg) fb.textContent = msg; fb.className = good ? 'good' : '';
    $('ask').textContent = end ? '' : S.claim ? t('claim.ask', { d: S.claim.d }) : R.level(S).kind === 'tunnel' ? t('ask.' + v.shape, { k: v.k }) : '';
    $('strip').setAttribute('aria-label', !end && !S.claim && v.terms ? t('terms', { list: list(v) }) : '');
    const w = $('work'); w.replaceChildren(); if (!end) work(S, v, w);
    const box = $('end'); box.hidden = !end; box.replaceChildren();
    if (end) {
      const r = S.result; el(box, 'h2', '', t(S.done ? 'end.won' : r.pass ? 'end.pass' : r.clean ? 'end.retry' : 'end.retry.none')); el(box, 'div', 'lamps', '💡'.repeat(r.clean) + '🔸'.repeat(r.total - r.clean)).setAttribute('aria-label', t('end.count', { n: r.clean, total: r.total }));
      el(box, 'p', '', t(S.done ? 'end.won.text' : r.pass ? `end.text.${S.li}` : r.needMul && r.clean >= r.need ? 'end.retry.mul' : 'end.retry.text', { n: r.clean, total: r.total, need: r.need }));
      if (S.mastered[R.level(S).id]) el(box, 'p', '', t('end.master')); if (r.slips) el(box, 'p', '', t('end.slips', { n: r.slips })); if (r.repair) el(box, 'p', '', t('end.repair', { name: t('level.' + R.LEVELS.findIndex((l) => l.id === r.repair)) }));
      const row = el(box, 'div', 'row'), ids = r.pass ? ['onward', 'again', 'repair'] : ['repair', 'again', 'onward']; ids.filter((x) => L.has(x)).forEach((x, i) => btn(row, x, t(x), i ? 'soft' : 'go'));
    }
    const nav = $('levels'); nav.hidden = !mapOpen; $('map').setAttribute('aria-expanded', String(mapOpen)); nav.replaceChildren();
    if (mapOpen) { el(nav, 'p', '', t('light', { n: S.light })); R.LEVELS.forEach((l, i) => { const b = btn(nav, 'level-' + i, `${S.mastered[l.id] ? '⭐ ' : S.completed[l.id] ? '✓ ' : ''}${i + 1}. ${t('level.' + i)}`, 'soft'); if (i === S.li) { b.classList.remove('off'); b.setAttribute('aria-current', 'true'); } }); }
    view.sync(S);
  }
  const after = () => { if (view.busy()) return; waiting = false; refresh(); if (K.S.step === 'cleared' && R.level(K.S).kind === 'vein' && !view.busy()) snd('vein'); };
  const refresh = () => { if (!queued) { queued = true; queueMicrotask(render); } };
  const relay = () => { for (const e of K.S.events) bridge.emit(e.type, e.payload); };
  function save() { bridge.emit('save', { snapshot: api.snapshot() }); if (!bridge.embedded && !params.has('seed')) try { localStorage.setItem(KEY, JSON.stringify(api.snapshot())); } catch { /* depolama kapalı olabilir */ } }
  K.on((type, a) => {
    if (type === 'step') {
      if (a.id === 'listen') { speak(); return; }
      hush();
      last = a.id; const S = K.S; relay(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 260); S.said = '';
      const f = S.fx.find((x) => x.k === 'clear'); if (f && S.step === 'mine') S.said = t(f.lit.length ? 'fb.lit' : S.lit.every(Boolean) ? 'fb.load' : 'fb.known', { list: f.vals[0].join(', ') });
      const ray = S.fx.find((x) => x.k === 'beam' && x.ok), q = S.tasks[S.ti]; if (ray) S.said = t('fb.beam', { a: q.terms[0], b: q.terms[1], c: q.terms[2], op: q.op, n: q.n });
      if (S.fx.length) { if (view.busy()) view.finish(); pending = (pending || []).concat(S.fx); if (last === 'go' || last === 'lamp') sig = ''; } else if (view.busy()) view.finish();
      if (/^(level-|onward|again|repair)/.test(last)) { mapOpen = false; view.forget(); sig = ''; }
      if (last === 'next') { if (S.step === 'end') { if (S.result.pass) { snd('finale'); view.party(); } } else if (R.level(S).kind === 'vein' && !S.claim) view.depart(); } else if (!S.fx.length && !quiet) snd('tap');
    } else { pending = null; sig = ''; if (view.busy()) view.finish(); view.forget(); }
    refresh();
  });
  api.structureWitness = () => { const seed = K.S.seed; return { version: 1, fill: 'G06-01-13', routes: [{ seed, actions: R.solve(R.init(seed)) }] }; };
  function restore(s) { if (s && Array.isArray(s.tasks) && R.LEVELS[s.li] && s.tasks[s.ti] && typeof s.step === 'string' && typeof s.rng === 'number') api.restore(s); }
  bridge.on('init', (p) => { setMute(!!p.muted); if (p.savedSnapshot) restore(p.savedSnapshot); const i = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (i >= 0 && i !== K.S.li && legal().has('level-' + i)) go('level-' + i); });
  bridge.on('start', (p) => { const i = R.LEVELS.findIndex((l) => l.id === p.levelId); if (i >= 0 && legal().has('level-' + i)) go('level-' + i); });
  bridge.on('set_muted', (p) => setMute(p.muted));
  bridge.on('pause', () => { paused = true; hush(); audio.loop('music', false); audio.loop('cave', false); save(); });
  bridge.on('resume', () => { paused = false; music(); });
  addEventListener('pagehide', save); addEventListener('resize', () => { sig = ''; setTimeout(refresh, 60); });
  await Promise.race([view.ready, new Promise((ok) => setTimeout(ok, 15000))]);
  window.__GA__ = api; window.__VIEW__ = view;
  api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
  if (!bridge.embedded && !params.has('seed')) try { restore(JSON.parse(localStorage.getItem(KEY))); } catch { /* kayıt yok */ }
  $('load').hidden = true; render();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) }); relay();
})();
