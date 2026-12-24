(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('fast');
  const KEY = 'monster-challenge-v1', LET = ['A', 'B', 'C'];
  let muted = params.has('mute'), paused = false, last = '', queued = false, saveTimer, playing = null, bannerFor = '', mapOpen = false, bookOpen = false, signRow = null, touched = false;
  const manifest = await fetch('assets/audio/audio-manifest.json').then((r) => r.json()).catch(() => ({ sounds: {} }));
  const audio = window.MasalAudio.create({ manifest, muted, captionEl: $('caption') });
  const snd = (n, o) => { if (!paused && !params.has('fast')) audio.play(n, o); };
  function setMute(v) { muted = !!v; audio.setMuted(muted); if (muted) speechSynthesis?.cancel(); $('mute').textContent = muted ? '🔇' : '🔊'; $('mute').setAttribute('aria-label', t(muted ? 'muted' : 'mute')); $('mute').setAttribute('aria-pressed', String(muted)); }
  $('mute').onclick = () => setMute(!muted); setMute(muted);
  for (const [id, icon] of [['full', '⛶'], ['map', '🗺️'], ['book', '📖']]) { $(id).textContent = icon; $(id).setAttribute('aria-label', t(id)); $(id).title = t(id); }
  $('full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  $('map').onclick = () => { mapOpen = !mapOpen; bookOpen = false; render(); };
  $('book').onclick = () => { bookOpen = !bookOpen; mapOpen = false; render(); };

  const nb = (x) => String(x).replace(/(^|[\s“(])-(?=[a-z])/g, '$1\u2011'); // “-est” satır sonunda bölünmesin
  function el(p, tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = nb(txt); p.append(e); return e; }
  function btn(p, id, txt, cls, label) { const e = el(p, 'button', cls, txt); e.type = 'button'; if (id) e.dataset.gaAction = id; if (label) e.setAttribute('aria-label', label); return e; }
  const img = (p, n, alt) => { const e = el(p, 'img'); e.src = `assets/img/${n.toLowerCase()}.webp`; e.alt = alt || ''; e.draggable = false; return e; };
  // Çekirdek bitmiş oyunda eylem vermez; sınavdan sonra tekrar ve bölüm seçimi buradan açılır.
  const legal = () => new Set((K.S.done ? R.actions(K.S) : api.legalActions()).map((a) => a.id));
  function act(id) { if (paused || playing) return; touched = true;
    if (K.S.done && id !== 'listen') { if (!legal().has(id)) return; const s = JSON.parse(JSON.stringify(K.S)); R.apply(s, { id }); mapOpen = false; for (const e of actors.values()) e.remove(); actors.clear(); api.restore(s); relay(); save(); return; }
    if (api.step(id)) $('goal').dataset.gaConfirmed = id; }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-ga-action]'); if (b && !b.dataset.dragged) act(b.dataset.gaAction); });
  document.addEventListener('keydown', (e) => { if (e.altKey || e.metaKey || e.ctrlKey) return; const i = '123abc'.indexOf(e.key.toLowerCase()); if (e.key.length === 1 && i >= 0 && legal().has('ans-' + (i % 3))) act('ans-' + (i % 3)); });
  // Kartı bahçeye sürükleme (dokunarak iki adımda dikmek de geçerli).
  $('seeds').addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-card]'); if (!b || !legal().has('card-' + b.dataset.card)) return;
    const k = b.dataset.card, x0 = e.clientX, y0 = e.clientY; let g = null;
    const move = (m) => {
      if (!g && Math.hypot(m.clientX - x0, m.clientY - y0) > 14) { g = img(document.body, k); Object.assign(g.style, { position: 'fixed', height: '90px', zIndex: 9, pointerEvents: 'none', transform: 'translate(-50%,-60%)' }); if (K.S.sel !== k) act('card-' + k); }
      if (g) { g.style.left = m.clientX + 'px'; g.style.top = m.clientY + 'px'; }
    };
    const up = (m) => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      if (!g) return; g.remove();
      const stop = (c) => { c.stopPropagation(); }; addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 60);
      const cell = document.elementFromPoint(m.clientX, m.clientY)?.closest?.('[data-ga-action^="put-"]'); if (cell) act(cell.dataset.gaAction);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  $('seeds').style.touchAction = 'none';

  $('listen').textContent = t('listen');
  function speak() {
    if (muted || !window.speechSynthesis) return;
    const S = K.S, en = ['ask', 'feedback'].includes(S.step), text = en ? `${R.cur(S).text} ${S.why ? R.cur(S).sub : ''}` : S.step === 'lesson' ? t('less.' + R.level(S).lesson + '.x') : $('body').textContent;
    const u = new SpeechSynthesisUtterance(text.replace(/____/g, ', blank,').replace(/\(.*?\)/g, '')); u.lang = en || S.step === 'lesson' ? 'en-GB' : 'tr-TR'; u.rate = 0.9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  // --- bahçe
  const actors = new Map(), pos = (r, c) => ({ left: c * 12.5 + '%', top: r * 20 + '%' });
  function garden(f) {
    const live = new Set();
    for (const [kind, list] of [['plant', f.plants], ['mob', f.mobs]]) for (const a of list) {
      live.add(a.id); let e = actors.get(a.id);
      // Kapıya varan canavar bahçeyi geri kayarak geçmez: kapıda kaybolur, yolun başından yeniden girer.
      if (e && kind === 'mob' && a.c > +e.dataset.c + 1) { const o = e; o.style.left = '-9%'; o.classList.add('gone'); setTimeout(() => o.remove(), 520); actors.delete(a.id); e = null; }
      const k = a.mud ? 'camur' : a.k;
      if (!e || e.dataset.k !== k) { const old = !!e; e?.remove(); e = el($('actors'), 'div', `a ${kind} ${k}${old && !reduced ? ' wash' : ''}`); e.dataset.k = k; img(e, k); if (kind === 'mob') { const h = el(e, 'div', 'hp'); el(h, 'b'); } Object.assign(e.style, pos(a.r, a.c + (kind === 'mob' && touched && !old ? 1 : 0))); actors.set(a.id, e); void e.offsetWidth; }
      Object.assign(e.style, pos(a.r, a.c), { zIndex: a.r + 1 }); e.dataset.c = a.c;
      if (kind === 'mob') e.querySelector('b').style.width = (a.hp / a.max) * 100 + '%';
    }
    for (const [id, e] of actors) if (!live.has(id)) { actors.delete(id); if (e.classList.contains('mob')) wipe(e, f.fx?.find((x) => x.k === 'shot' && x.mob === id)); else if (reduced) e.remove(); else { e.classList.add('gone'); setTimeout(() => e.remove(), 520); } }
  }
  // Canı biten canavar atış ona varana kadar yerinde durur; sonra canı boşalır, çamuru sıçrar ve küçülerek su birikintisine karışır.
  const FLY = { karpuz: 560 };
  function wipe(e, shot) {
    const bar = e.querySelector('.hp b'); e.classList.add('dying');
    if (reduced) { if (bar) bar.style.width = 0; e.classList.add('still'); setTimeout(() => e.remove(), 900); return; }
    setTimeout(() => {
      if (!e.isConnected) return;
      if (bar) bar.style.width = 0; e.classList.add('melt'); snd('reveal'); el(e, 'i', 'puddle');
      for (let i = 0; i < 9; i++) { const d = el(e, 'i', 'drop'), a = Math.PI * (1.08 + (i / 8) * 0.84), far = 46 + (i % 3) * 20; d.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${Math.cos(a) * far}px,${Math.sin(a) * far}px) scale(1.1)`, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * far * 1.5}px,24px) scale(.3)`, opacity: 0 }], { duration: 760, easing: 'ease-out', fill: 'forwards' }); }
      setTimeout(() => e.remove(), 1250);
    }, shot ? FLY[shot.p] || 380 : 0);
  }
  const flash = (e, cls) => { if (!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); setTimeout(() => e.classList.remove(cls), 420); };
  function effects(fx) {
    if (!fx?.length) return;
    if (fx.some((x) => x.k === 'shot' || x.k === 'miss')) snd('whoosh');
    if (reduced) return;
    const at = (r, c) => ({ left: (c + 0.5) * 12.5 + '%', top: (r + 0.42) * 20 + '%' });
    for (const x of fx) {
      if (x.k === 'shot' || x.k === 'miss') {
        const hit = x.k === 'shot', s = el($('actors'), 'i', 'seed ' + x.p); s.style.zIndex = 9;
        // Nar düz ve yüksekten, çilek yerden yuvarlanarak, karpuz havadan gider; etkisiz atış canavarı ıskalar.
        const lane = (c, h) => ({ left: (c + 0.5) * 12.5 + '%', top: (x.r + h) * 20 + '%' }), end = hit ? x.to : x.p === 'karpuz' ? x.to - 0.75 : 8.2;
        const path = x.p === 'cilek' ? [{ ...lane(x.from + 0.4, 0.86), rotate: '0deg' }, { ...lane(end, 0.86), rotate: '900deg' }]
          : x.p === 'karpuz' ? [lane(x.from + 0.1, 0.1), { ...lane((x.from + end) / 2, -0.75), easing: 'ease-in' }, lane(end, hit ? 0.3 : 0.85)]
          : [lane(x.from + 0.4, 0.3), lane(end, hit ? 0.42 : 0.12)];
        s.animate(path, { duration: x.p === 'karpuz' ? 560 : hit ? 380 : 620, easing: 'linear' }).onfinish = () => { s.remove(); if (hit) flash(actors.get(x.mob), 'hurt'); };
        for (const p of K.S.plants) if (p.r === x.r && p.c === x.from) flash(actors.get(p.id), 'shoot');
      }
      if (x.k === 'sun') { const s = el($('actors'), 'i', 'ray'); s.style.zIndex = 9; s.animate([{ ...at(x.r, x.c), opacity: 1 }, { left: at(x.r, x.c).left, top: `${(x.r - 0.8) * 20}%`, opacity: 0 }], { duration: 900 }).onfinish = () => s.remove(); }
      if (x.k === 'hit') flash(actors.get(x.id), 'hurt');
      if (x.k === 'home') { const s = el($('actors'), 'div', 'splat'); Object.assign(s.style, pos(x.r, -0.6)); s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200 }).onfinish = () => s.remove(); }
    }
  }
  function banner(key) { const b = $('banner'); b.textContent = t(key); b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); setTimeout(() => b.classList.remove('show'), 1950); }
  function meters(f) { $('sun').textContent = f.sun; $('sun').setAttribute('aria-label', t('sun', { n: f.sun })); }
  function play(frames) {
    let i = 0; const skip = btn($('work'), null, t('skip'), 'go'); skip.id = 'skip'; skip.onclick = () => { i = frames.length; };
    playing = setInterval(() => {
      if (paused) return;
      const f = frames[i++]; if (f) { garden(f); effects(f.fx); meters(f); return; }
      clearInterval(playing); playing = null; render(); banner(K.S.result?.clear ? 'banner.win' : 'banner.left'); snd(K.S.result?.clear ? 'level-complete' : 'try-again');
    }, 460);
  }

  // --- tabela ve canavar defteri
  const PLANT_FOR = { Mimi: 'cilek', Bobo: 'cilek', Lulu: 'nar', Gogo: 'karpuz' };
  function signs(S, cells, on, q) {
    const plank = $('clue'); plank.hidden = !on || !!q?.tap; if (!on || q?.tap) return;
    const row = signRow ?? S.next;
    for (let r = 0; r < R.ROWS; r++) {
      const b = btn(cells, null, S.known[r] ? undefined : '?', 'sign' + (r === S.next ? ' next' : '') + (r === row ? ' on' : ''), t(S.known[r] ? 'sign.known' : 'sign.new', { r: r + 1, m: S.lanes[r] }));
      if (S.known[r]) img(b, S.lanes[r]); el(b, 'small', '', r + 1); b.style.top = r * 20 + 2 + '%'; b.onclick = () => { signRow = r; render(); };
    }
    plank.replaceChildren(); el(plank, 'b', '', t('sign.row', { r: row + 1 })); const shut = q && R.leaks(q, R.clue(S, row)), x = el(plank, 'span', shut ? 'shut' : '', shut ? t('sign.shut') : R.clue(S, row)); if (!shut) x.lang = 'en';
  }
  function book() {
    const p = $('bookpanel'); p.hidden = !bookOpen; $('book').setAttribute('aria-expanded', String(bookOpen)); p.replaceChildren(); if (!bookOpen) return;
    el(p, 'h2', '', t('book'));
    for (const [m, d] of Object.entries(R.MONSTERS)) { const c = el(p, 'div', 'page'); img(c, m); const x = el(c, 'div'); el(x, 'b', '', `${m} · ${d.cm} cm · ${d.kg} kg`); el(x, 'p', '', t('book.' + m)); }
  }

  // --- soru kartı
  function figures(p, q) { if (!q.fig) return; const w = el(p, 'div', 'figs'); for (const f of q.fig) { const g = el(w, 'figure'); img(el(g, 'div', 'ph ' + f.name), f.name, f.name); el(g, 'b', '', f.name); if (f.v !== undefined) el(g, 'span', '', `${f.v} ${f.unit}`); } }
  function render() {
    queued = false; const S = K.S, lv = R.level(S), exam = R.isExam(S) && S.step !== 'end', L = legal(), body = $('body'), work = $('work'), fb = $('feedback');
    document.body.classList.toggle('exam', exam);
    body.replaceChildren(); work.replaceChildren(); fb.textContent = ''; fb.className = '';
    $('kind').textContent = t('kind.' + lv.phase);
    const asking = S.step === 'ask' || S.step === 'feedback', q = asking ? R.cur(S) : null;
    $('count').textContent = asking ? t(q.retest ? 'retest' : 'count', { n: S.qi + 1, total: S.q.length }) : S.step === 'end' ? t('done.count') : t('lesson.count', { n: S.li + 1 });
    if (S.step === 'lesson') {
      const d = el(body, 'div', 'lesson'), k = 'less.' + lv.lesson; el(d, 'h2', '', t(k + '.t'));
      figures(d, { fig: { comp: [{ name: 'Lulu', v: 120, unit: 'cm' }, { name: 'Bobo', v: 65, unit: 'cm' }], sup: [{ name: 'Mimi', v: 6, unit: 'kg' }, { name: 'Lulu', v: 21, unit: 'kg' }, { name: 'Gogo', v: 48, unit: 'kg' }], long: [{ name: 'Mimi' }, { name: 'Gogo' }], got: [{ name: 'Lulu' }] }[lv.lesson] });
      el(d, 'p', '', t(k + '.1')); el(d, 'p', 'ex', t(k + '.x')).lang = 'en'; el(d, 'p', '', t(k + '.2'));
      const b = btn(work, 'learn', t('learn'), 'go'); if (S.li === 0) b.dataset.gaPrompt = 'learn';
    } else if (asking) {
      figures(body, q); const h = el(body, 'h2', q.text.length > 62 ? 'long' : '', q.text); h.lang = 'en'; if (q.sub) el(body, 'p', 'sub', q.sub).lang = 'en';
      const open = S.step === 'ask';
      if (q.tiles) {
        const line = el(work, 'div', 'line'); line.lang = 'en'; line.textContent = S.built.map((i) => q.tiles[i]).join(' ') || t('build.empty');
        if (open) {
          const w = el(work, 'div', 'tiles'); w.lang = 'en'; q.tiles.forEach((x, i) => { const b = btn(w, L.has('word-' + i) ? 'word-' + i : null, x, S.built.includes(i) ? 'used' : ''); if (!L.has('word-' + i)) b.setAttribute('aria-disabled', 'true'); });
          const p = el(work, 'div', 'pair'); for (const id of ['back', 'check']) { const b = btn(p, L.has(id) ? id : null, t(id), id === 'check' && L.has(id) ? 'yes' : ''); if (!L.has(id)) b.setAttribute('aria-disabled', 'true'); }
        } else if (!exam) line.classList.add(S.ok ? 'good' : 'bad');
      }
      if (q.tap && open) el(work, 'p', 'tapcue', t('tap.cue'));
      if (!q.tap || !open) q.opts.forEach((o, i) => {
        const b = open ? btn(work, 'ans-' + i, undefined, 'opt') : el(work, 'button', 'opt'); b.lang = 'en';
        el(b, 'i', '', LET[i]); el(b, 'span', '', o.t);
        if (!open) { b.type = 'button'; b.setAttribute('aria-disabled', 'true'); if (!exam) b.classList.add(!o.err ? 'good' : i === S.picked ? 'bad' : 'dim'); else if (i !== S.picked) b.classList.add('dim'); }
      });
      if (open) { if (S.hint) fb.textContent = nb(t('fb.hint', { hint: q.hint })); else if (S.why) { fb.textContent = t('fb.why'); fb.classList.add('good'); } }
      else { const ok = S.ok; fb.textContent = nb(exam ? t('fb.exam') : t(ok ? 'fb.good' : 'fb.bad', { why: (S.note ? S.note + ' ' : '') + q.why })); if (!exam) fb.classList.add(ok ? 'good' : 'bad'); btn(work, 'next', t(S.qi + 1 < S.q.length ? 'next' : 'next.last'), 'go'); }
      if (open) { const p = el(work, 'div', 'pair'); if (L.has('hint')) btn(p, 'hint', t('hint')); if (!p.children.length) p.remove(); else if (p.children.length === 1) p.style.gridTemplateColumns = '1fr'; }
    } else if (S.step === 'final') { el(body, 'h2', '', t('final.title')); el(body, 'p', 'sub', t('final.text')); btn(work, 'finale', t('finale'), 'go'); }
    else {
      const r = S.result; el(body, 'h2', '', S.done ? t('won') : t('end.title', { first: r.first, base: r.base })); if (S.done) el(body, 'p', 'sub', t('end.title', { first: r.first, base: r.base }));
      el(body, 'p', 'sub', S.mastered[lv.id] ? t('end.master') : r.pass && !r.low ? t('end.pass') : t(r.pass ? 'end.low' : 'end.retry', { need: Math.ceil(r.base * 0.8) }));
      if (!S.done) {
        el(body, 'p', 'sub', r.clear ? t('end.clear') : t('end.mud', { n: 5 - r.left.length }));
        for (const x of r.left.slice(0, 2)) el(body, 'p', 'sub todo', t('end.left', { r: x.r + 1, m: x.m, p: t('card.' + PLANT_FOR[x.m]) }));
      }
      if (r.repair) el(body, 'p', 'sub', t('end.weak', { what: t('level.' + R.LEVELS.findIndex((l) => l.id === r.repair)) }));
      const list = [['onward', t('onward')], ['repair', t('repair', { n: R.LEVELS.findIndex((l) => l.id === r.repair) + 1 })], ['again', t('again')]].filter(([id]) => L.has(id));
      if (r.low) list.sort((a, b) => ['repair', 'again', 'onward'].indexOf(a[0]) - ['repair', 'again', 'onward'].indexOf(b[0]));
      list.forEach(([id, x], i) => btn(work, id, x, i ? '' : 'go'));
    }
    // bahçe
    if (!playing) { if (!held) garden(S); meters(S); }
    const cells = $('cells'); cells.replaceChildren();
    if (S.sel) for (const id of L) if (id.startsWith('put-')) { const [, r, c] = id.split('-').map(Number), b = btn(cells, id, '+', '', t('put', { r: r + 1, c: c + 1 })); Object.assign(b.style, pos(r, c)); }
    // Dokunma sorusu: üç misafir çimin ortasında yan yana durur, boyları gerçek oranlıdır.
    const trio = asking && S.step === 'ask' && q.tap && !S.sel;
    if (trio) { const w = el(cells, 'div', 'trio'); for (const f of q.fig) { const b = btn(w, 'ans-' + q.opts.findIndex((o) => o.t === f.name), undefined, 'mobtap', f.name); img(b, f.name).style.height = 34 + (R.MONSTERS[f.name].cm / 120) * 62 + '%'; } }
    if (held) cells.append(held.box);
    $('actors').classList.toggle('faint', !!trio || !!held);
    signs(S, cells, !R.isExam(S) && (asking || S.step === 'lesson'), S.step === 'ask' ? q : null); book();
    const seeds = $('seeds'); seeds.replaceChildren();
    for (const k of ['cilek', 'nar', 'karpuz', 'lale', 'kabak']) { const on = L.has('card-' + k), b = btn(seeds, on ? 'card-' + k : null, undefined, (S.sel === k ? 'sel' : '') + (on ? '' : ' off')); b.dataset.card = k; if (!on) b.setAttribute('aria-disabled', 'true'); img(b, k); el(b, 'span', '', t('card.' + k)); el(b, 'small', '', R.CARDS[k].cost); }
    const rich = L.has('card-lale');
    const fed = S.step === 'feedback' && S.ok && S.miss && !exam, fresh = !exam && !S.sel && ['ask', 'feedback'].includes(S.step) && S.swapped?.filter((r) => !S.known[r]);
    $('goal').textContent = fresh?.length ? t(fresh.length > 1 ? 'goal.swap2' : 'goal.swap1', { a: fresh[0] + 1, b: (fresh[1] ?? 0) + 1, g: S.gift }) : fed ? t(`miss.${S.miss.p}.${S.miss.m}`) : t('goal.' + (exam ? 'exam' : S.step === 'lesson' ? 'lesson' : S.sel ? 'put' : S.step === 'feedback' ? (!S.ok ? 'bad' : S.plants.length < 3 ? 'first' : 'good') : S.why ? 'why' : S.step === 'final' ? 'final' : S.step === 'end' ? (R.isExam(S) ? 'examend' : S.result.clear ? 'end' : 'mud') : q?.tap ? 'tap' : q?.tiles ? 'build' : R.isFinal(S) ? 'wave' : S.qi === 0 ? 'ask0' : rich ? 'buy' : 'ask'));
    $('goal').classList.toggle('alert', !!(fed || fresh?.length));
    const nav = $('levels'); nav.hidden = !mapOpen; $('map').setAttribute('aria-expanded', String(mapOpen)); nav.replaceChildren();
    if (mapOpen) R.LEVELS.forEach((l, i) => { const on = L.has('level-' + i), b = btn(nav, on ? 'level-' + i : null, `${S.mastered[l.id] ? '⭐ ' : S.completed[l.id] ? '✓ ' : ''}${t('level.' + i)}${S.garden?.[l.id] === 5 ? ' 🌼' : ''}`, on || i === S.li ? '' : 'lock'); if (i === S.li) b.setAttribute('aria-current', 'true'); if (!on) b.setAttribute('aria-disabled', 'true'); });
    const w = `${lv.id}:${S.visits[lv.id]}`;
    if (!exam && S.step === 'ask' && S.qi === S.q.length - 3 && bannerFor !== w) { bannerFor = w; banner('banner.wave'); snd('reveal'); }
  }
  // Dokunma sorusunun çerçevesi cevaptan sonra kısa süre kalır, doğru canavarı gösterir ve kapanır; bahçe ondan sonra oynar.
  let held = null;
  function release(fx) { if (!held) return; clearTimeout(held.timer); held.box.remove(); held = null; $('actors').classList.remove('faint'); if (fx) { garden(K.S); effects(fx); } }
  function hold(fx) {
    const box = $('cells').querySelector('.trio'); if (!box || reduced) return false;
    const q = R.cur(K.S); box.classList.add('held'); box.setAttribute('aria-hidden', 'true');
    for (const b of box.children) { const o = q.opts[Number(b.dataset.gaAction?.split('-')[1])]; b.classList.add(o && !o.err ? 'good' : 'dim'); delete b.dataset.gaAction; b.tabIndex = -1; b.onclick = null; }
    held = { box, timer: setTimeout(() => release(fx), 950) }; return true;
  }
  const refresh = () => { if (!queued) { queued = true; queueMicrotask(render); } };
  const relay = () => { for (const e of K.S.events) bridge.emit(e.type, e.payload); };
  function save() { bridge.emit('save', { snapshot: api.snapshot() }); if (!bridge.embedded && !params.has('seed')) try { localStorage.setItem(KEY, JSON.stringify(api.snapshot())); } catch { /* depolama kapalı olabilir */ } }
  K.on((type, a) => {
    if (type !== 'step' && playing) { clearInterval(playing); playing = null; }
    release();
    if (type === 'step') {
      last = a.id; if (!/^(listen|hint|word|back|card)/.test(last)) signRow = null; relay(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 260);
      if (last === 'listen') speak();
      else if (last.startsWith('ans-') || last === 'check') { const S = K.S; if (R.isExam(S)) snd('select'); else { snd(S.ok || S.step === 'ask' ? 'correct-big' : 'try-again'); const fx = S.fx; if (!hold(fx)) queueMicrotask(() => effects(fx)); } }
      else snd('select');
      if (/^(level-|onward|again|repair)/.test(last)) { mapOpen = bookOpen = false; for (const e of actors.values()) e.remove(); actors.clear(); }
      if (last === 'finale' && K.S.frames?.length && !reduced) { const fr = K.S.frames; playing = 1; queueMicrotask(() => { $('body').replaceChildren(); $('work').replaceChildren(); el($('body'), 'h2', '', t('final.title')); $('cells').replaceChildren(); play(fr); }); return; }
    }
    refresh();
  });
  api.structureWitness = () => { const seed = K.S.seed; return { version: 1, fill: 'G06-04-12', routes: [{ seed, actions: R.solve(R.init(seed)) }] }; };
  function restore(s) { if (s && Array.isArray(s.q) && Array.isArray(s.plants) && R.LEVELS[s.li] && typeof s.step === 'string') { if (s.step === 'feedback' && s.ok == null) s.ok = !s.q[s.qi]?.opts?.[s.picked]?.err; api.restore(R.migrate(s)); } }
  bridge.on('init', (p) => { setMute(!!p.muted); if (p.savedSnapshot) restore(p.savedSnapshot); const i = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (i >= 0 && i !== K.S.li && legal().has('level-' + i)) api.step('level-' + i); });
  bridge.on('start', (p) => { const i = R.LEVELS.findIndex((l) => l.id === p.levelId); if (i >= 0 && legal().has('level-' + i)) api.step('level-' + i); });
  bridge.on('set_muted', (p) => setMute(p.muted));
  bridge.on('pause', () => { paused = true; window.speechSynthesis?.cancel(); save(); });
  bridge.on('resume', () => { paused = false; });
  addEventListener('pagehide', save);
  window.__GA__ = api;
  api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
  if (!bridge.embedded && !params.has('seed')) try { restore(JSON.parse(localStorage.getItem(KEY))); } catch { /* kayıt yok */ }
  render();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  relay();
})();
