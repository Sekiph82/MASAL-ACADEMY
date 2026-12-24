(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('fast');
  const KEY = 'deyimler-ulkesi-v1', IMG = 'assets/img/';
  const PLACES = window.IDIOM_VIEW.places, LIVE = window.IDIOM_VIEW.live, PROPS = window.IDIOM_VIEW.props;
  let muted = params.has('mute'), music = false, paused = false, queued = false, saveTimer, bookOpen = false, peek = false, shown = {}, touched = false;
  const manifest = await fetch('assets/audio/audio-manifest.json').then((r) => r.json()).catch(() => ({ sounds: {} }));
  const audio = window.MasalAudio.create({ manifest, muted, captionEl: $('caption'), volumes: { music: .5 } });
  const snd = (n, o) => { if (!paused) audio.play(n, o); };

  function el(p, tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; p.append(e); return e; }
  function btn(p, id, cls, txt, label) { const e = el(p, 'button', cls, txt); e.type = 'button'; if (id) e.dataset.gaAction = id; if (label) e.setAttribute('aria-label', label); return e; }
  function pic(p, name, cls, alt = '') { const e = el(p, 'img', cls); e.src = `${IMG}${name}.webp`; e.alt = alt; e.draggable = false; return e; }
  const at = (e, [x, y]) => { e.style.left = x + '%'; e.style.top = y + '%'; return e; };
  const pulse = (e, cls) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };

  $('top').dataset.title = t('title');
  // --- araç düğmeleri
  const tool = (id, key) => { const b = $(id); if (!b.childElementCount) { el(b, 'i', 'ic ic-' + id); el(b, 'span'); } b.lastElementChild.textContent = t(key); }; // düğmenin içi yeniden kurulmaz, yalnız yazısı değişir
  function setMute(v) { muted = !!v; audio.setMuted(muted); if (muted) window.speechSynthesis?.cancel(); tool('mute', muted ? 'tool.muted' : 'tool.mute'); $('mute').setAttribute('aria-pressed', String(muted)); $('mute').title = t(muted ? 'state.off' : 'state.on'); if (!muted && music) audio.loop('music-market'); }
  function setMusic(v) { music = v; audio.loop('music-market', v && !muted); tool('music', v ? 'tool.music' : 'tool.music.off'); $('music').setAttribute('aria-pressed', String(!v)); }
  tool('listen', 'tool.listen'); tool('book', 'tool.book'); tool('home', 'tool.home'); tool('glass', 'tool.glass'); tool('hintslot', 'tool.hint'); $('hintslot').dataset.gaAction = 'hint';
  $('mute').onclick = () => setMute(!muted); $('music').onclick = () => setMusic(!music); setMute(muted); setMusic(false);
  $('glass').onclick = () => { peek = !peek; snd(peek ? 'dream-open' : 'dream-close'); render(); };
  $('book').onclick = () => { bookOpen = !bookOpen; snd('page'); render(); };

  // --- eylemler
  const legal = () => new Set((K.S.done ? R.actions(K.S) : api.legalActions()).map((a) => a.id));
  function act(id) {
    if (paused || !legal().has(id)) return; touched = true;
    if (K.S.done && id !== 'listen') { const s = JSON.parse(JSON.stringify(K.S)); R.apply(s, { id }); s.done = false; api.restore(s); relay(); save(); return; }
    if (api.step(id)) $('goal').dataset.gaConfirmed = id;
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-ga-action]'); if (b) act(b.dataset.gaAction); });

  // --- sahne düzeni: resim ekranı kaplar, tezgâh altta durur
  const box = { w: 0, h: 0, x: 0, y: 0 };
  function layout() {
    const W = innerWidth, H = innerHeight, tall = H > W, bench = H <= 640 ? 206 : 254, V = H - bench;
    // Kısa ve geniş ekranda (Chrome çubukları açıkken) konuşma sola sütun olur; sahnenin insanlı kısmı hep görünür.
    let gap = tall ? 0 : W - V / .58 * 1.5; gap = gap > 110 ? Math.max(gap, 300) : 0;
    const k = tall ? H * .56 / 1024 : Math.max((W - gap) / 1536, gap ? 0 : H / 1024);
    Object.assign(box, { w: 1536 * k, h: 1024 * k }); box.x = gap + (W - gap - box.w) / 2; box.y = tall ? 90 : Math.min(0, Math.max(H - box.h, V - .64 * box.h));
    Object.assign($('pic').style, { width: box.w + 'px', height: box.h + 'px', left: box.x + 'px', top: box.y + 'px' });
    const m = tall ? W / 1536 : gap ? H / 1024 : k, mw = 1536 * m, mh = 1024 * m, mgap = gap ? W - mw : 0;
    Object.assign($('land').style, { width: mw + 'px', height: mh + 'px', left: (gap ? mgap : (W - mw) / 2) + 'px', top: (tall ? 100 : (H - mh) / 2) + 'px' });
    document.body.classList.toggle('wide', !!gap); document.body.classList.toggle('tall', tall);
    for (const [n, v] of [['--gap', gap], ['--mgap', mgap], ['--bench', tall ? H * .4 : bench]]) document.body.style.setProperty(n, v + 'px');
    paint();
  }
  // Gerçek resim üstte, daire(ler) içinden görünür: mercek, bulunan izler ve büyüyen göz bebeği aynı yöntemdir.
  const holes = { big: 1, to: 1, cx: 50, cy: 40, lens: [50, 56], showLens: false, found: [] };
  function paint() {
    const R0 = Math.hypot(box.w, box.h), c = [], put = (x, y, r) => { if (r > .5) c.push(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`); };
    const px = (v) => v / 100 * box.w, py = (v) => v / 100 * box.h, r = box.h * .125;
    put(px(holes.cx), py(holes.cy), holes.big * R0);
    if (holes.big < 1) { for (const f of holes.found) put(px(f[0]), py(f[1]), r * .62); if (holes.showLens) put(px(holes.lens[0]), py(holes.lens[1]), r * .9); }
    $('real').style.clipPath = holes.big >= 1 ? 'none' : `path('${c.join('') || 'M0 0'}')`;
    const L = $('lens').style; L.width = L.height = 2 * r + 'px'; at($('lens'), holes.lens); $('lens').hidden = !holes.showLens;
    const I = $('iris').style; I.width = I.height = 2 * holes.big * R0 + 'px'; at($('iris'), [holes.cx, holes.cy]); $('iris').hidden = holes.big <= .002 || holes.big >= .999;
  }
  let anim = 0;
  function iris(to, center) {
    if (holes.to === to) return; holes.to = to; if (!to) pulse($('pic'), 'jolt'); if (center) [holes.cx, holes.cy] = center;
    cancelAnimationFrame(anim); const from = holes.big, t0 = performance.now();
    if (reduced) { holes.big = to; paint(); return; }
    const run = (now) => { const p = Math.min(1, Math.max(0, (now - t0) / 1050)), e = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; holes.big = from + (to - from) * e; paint(); if (p < 1) anim = requestAnimationFrame(run); };
    anim = requestAnimationFrame(run);
  }
  // Mercek: resme dokunulan yere gelir, parmağı izler; bir izin üstünde bırakılınca iz bulunur.
  $('pic').addEventListener('pointerdown', (e) => {
    if (!holes.showLens || e.target.closest('button')) return;
    const move = (m) => { const b = $('pic').getBoundingClientRect(); holes.lens = [Math.max(3, Math.min(97, (m.clientX - b.left) / b.width * 100)), Math.max(8, Math.min(72, (m.clientY - b.top) / b.height * 100))]; paint(); };
    const up = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      const S = K.S; if (S.step !== 'look') return;
      const i = R.cur(S).spots.findIndex((s, j) => !S.found.includes(j) && Math.hypot((s.at[0] - holes.lens[0]) * box.w, (s.at[1] - holes.lens[1]) * box.h) < box.h * 9);
      if (i >= 0) act('spot-' + i);
    };
    move(e); $('lens').classList.add('held'); addEventListener('pointermove', move); addEventListener('pointerup', () => $('lens').classList.remove('held'), { once: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  // Kartı sürükleyip sahneye bırakma (dokunarak seç + ışığa dokun da geçerli).
  $('work').addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-card]'); if (!b || K.S.step !== 'card') return;
    const i = Number(b.dataset.card), x0 = e.clientX, y0 = e.clientY; let g = null;
    const move = (m) => { if (!g && Math.hypot(m.clientX - x0, m.clientY - y0) > 16) { g = b.cloneNode(true); delete g.dataset.gaAction; g.removeAttribute('data-ga-action'); g.className = 'card ghost'; g.style.width = b.offsetWidth + 'px'; g.style.height = b.offsetHeight + 'px'; document.body.append(g); if (K.S.sel !== i) act('card-' + i); } if (g) { g.style.left = m.clientX + 'px'; g.style.top = m.clientY + 'px'; } };
    const up = (m) => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!g) return; g.remove();
      const stop = (c) => c.stopPropagation(); addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 60);
      if (m.type === 'pointerup' && m.clientY < $('bench').getBoundingClientRect().top) act('send-card');
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });

  // --- küçük şenlikler
  function rain(name, n = 18) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const e = pic($('fx'), name, 'drop'), s = 26 + Math.random() * 38; e.style.width = s + 'px'; e.style.left = Math.random() * 100 + '%';
      e.animate([{ transform: `translateY(-90px) rotate(${Math.random() * 180}deg)` }, { transform: `translateY(${innerHeight + 90}px) rotate(${Math.random() * 720 - 360}deg)` }], { duration: 1500 + Math.random() * 1500, delay: Math.random() * 700, easing: 'cubic-bezier(.4,.1,.8,.7)', fill: 'both' }).onfinish = () => e.remove();
    }
  }
  for (let i = 0; i < 22; i++) { const s = el($('twinkle'), 'i'); at(s, [(i * 37 + 9) % 97, (i * 23 + 5) % 62]); s.style.animationDelay = -(i * .37) + 's'; }

  if (!reduced) for (let i = 0; i < 7; i++) { const p = el($('air'), 'i'); p.style.left = (i * 41 + 6) % 100 + '%'; p.style.animationDelay = -(i * 2.3) + 's'; p.style.animationDuration = 13 + (i * 5) % 9 + 's'; p.style.scale = .7 + (i % 4) * .2; }

  // --- konuşma balonu
  function talk(S) {
    const lv = R.level(S), ph = lv.phase, free = ph === 'independent' || ph === 'transfer';
    if (S.done) return ['harfi', 'gulus', t('map.won.1'), [t('map.won.2'), t('map.won.3')]];
    if (S.step === 'map') {
      const r = S.result, next = Math.min(S.unlocked, R.LEVELS.length - 1), go = t('map.go', { name: t('level.' + next) });
      if (!r) return ['harfi', 'selam', Object.keys(S.completed).length ? go : t('map.start')];
      if (!r.indep) return ['harfi', 'zipla', go];
      const v = { clean: r.clean, total: r.total, name: t('level.' + r.li) };
      return r.master ? ['ilgin', 'tamam', t('map.master', v)] : ['ilgin', 'anlat', t('map.retry', { ...v, tip: r.repair !== null && r.repair !== r.li ? t('map.tip.repair', { name: t('level.' + r.repair) }) : t('map.tip.again') })];
    }
    const c = R.cur(S), v = { idiom: c.idiom, meaning: R.KESE[c.idiom] };
    if (S.msg?.bad) return ['harfi', 'saskin', S.msg.cry || S.msg.t, S.msg.cry ? [S.msg.t] : null];
    if (S.msg && S.step === 'look') return ['harfi', 'goster', S.msg.t];
    if (S.hint && (S.step === 'card' || S.step === 'build')) return ['ilgin', 'anlat', S.step === 'card' ? (!free && c.hint) || t('hint.card') : t('hint.build.' + c.kind, v)];
    switch (S.step) {
      case 'hear': return ph === 'model' ? ['ilgin', 'anlat', t('talk.hear.model')] : ['harfi', 'selam', t('talk.hear')];
      case 'look': return c.kind === 'coz' ? ['harfi', 'saskin', c.harfi] : ph === 'guided' ? ['ilgin', 'anlat', t('talk.look.guided')] : ph === 'partial' ? ['ilgin', 'tamam', t('talk.look.partial')] : ['harfi', 'dusun', t('talk.look.free')];
      case 'card': return ph === 'guided' ? ['ilgin', 'anlat', t('talk.card.guided')] : ['harfi', 'goster', t('talk.card')];
      case 'live': return ['harfi', 'zipla', t('talk.live', { text: c.liveText })];
      case 'build': return free ? ['harfi', 'dusun', t('talk.build.free')] : ['ilgin', 'anlat', t('talk.build.' + ph)];
      case 'proof': return ['harfi', 'dusun', t('talk.proof', v)];
      default: return ['harfi', 'gulus', c.after];
    }
  }
  function goal(S) {
    if (S.done) return t('goal.won'); if (S.step === 'map') return t(Object.keys(S.completed).length ? 'goal.map' : 'goal.map0');
    const c = R.cur(S);
    if (S.step === 'look') return t('goal.look.' + c.kind);
    if (S.step === 'card') return t(S.sel === null ? 'goal.card' : 'goal.send');
    if (S.step === 'build') return t(R.level(S).phase === 'transfer' ? 'goal.build.free' : 'goal.build.' + c.kind);
    return t('goal.' + S.step);
  }

  // --- çizim
  function render() {
    queued = false; const S = K.S, L = legal(), map = S.step === 'map';
    $('map').hidden = !map; $('scene').hidden = map; document.body.classList.toggle('onmap', map); document.body.classList.toggle('hear', S.step === 'hear');
    $('goal').textContent = goal(S); $('home').hidden = map; $('hintslot').hidden = !L.has('hint');
    $('glass').hidden = S.step !== 'done'; if (S.step !== 'done') peek = false; $('glass').setAttribute('aria-pressed', String(peek));
    const [who, pose, line, more] = talk(S), src = `${IMG}${who}-${pose}.webp`;
    if (!$('who').src.endsWith(src)) { $('who').src = src; pulse($('who'), 'in'); } $('who').classList.toggle('ben', map && who === 'harfi'); $('walker').src = `${IMG}harfi-${who === 'harfi' ? pose : 'selam'}.webp`; $('name').textContent = t('name.' + who);
    if (shown.line !== line) { shown.line = line; pulse($('bubble'), 'in'); }
    $('line').textContent = line; $('line').classList.toggle('long', (line + (more || []).join('')).length > 120); for (const m of more || []) el($('line'), 'span', '', m);
    $('bubble').classList.toggle('bad', !!S.msg?.bad);
    const work = $('work'); work.replaceChildren();
    if (map) drawMap(S, L); else drawScene(S, L, work);
    drawBook(S);
  }
  function drawMap(S, L) {
    const P = $('places'), M = $('mists'); P.replaceChildren(); M.replaceChildren();
    const next = S.done ? -1 : Number(R.expected(S).split('-')[1]);
    PLACES.forEach((p, i) => {
      const id = 'place-' + i, on = L.has(id), nm = t('level.' + i), lv = R.LEVELS[i], done = !!S.completed[lv.id];
      if (!on) at(el(M, 'div', 'mist'), p.at);
      const b = at(btn(P, on ? id : null, 'place' + (on ? '' : ' lock') + (i === next ? ' next' : '') + (done ? ' done' : ''), undefined, t(on ? 'place.open' : 'place.locked', { name: nm })), p.at);
      if (!on) b.setAttribute('aria-disabled', 'true');
      if (i === next && !Object.keys(S.completed).length && !S.result) b.dataset.gaPrompt = id;
      if (done) pic(b, 'rozet', S.mastered[lv.id] || i < 3 ? 'rose' : 'rose dim');
      el(b, 'span', '', nm);
    });
    const here = S.result ? S.result.li : next < 0 ? 4 : next; at($('walker'), PLACES[S.result && next > here ? next : here].stand);
    if (S.result && shown.result !== S.result.li + ':' + S.visits[R.LEVELS[S.result.li].id]) { shown.result = S.result.li + ':' + S.visits[R.LEVELS[S.result.li].id]; pulse($('land'), 'cheer'); }
    shown.task = null;
  }
  const row = (p, cls) => el(p, 'div', cls);
  function strip(p, S, c) {
    const d = row(p, 'strip'), q = c.kind === 'coz';
    if (q) { d.append(`${c.who}: “`); const [a, b] = c.say.split(c.idiomText); d.append(a); el(d, 'mark', '', c.idiomText); d.append(b + '”'); } else d.textContent = t('strip.message', { text: c.kernel });
    el(d, 'em', '', c.reader); if (d.textContent.length > 104) d.classList.add('long');
  }
  const cur0 = (S) => (R.cur(S).kind === 'coz' ? [50, 56] : [90, 54]); // merceğin ilk yeri: hayal resmini kapatmaz
  function drawScene(S, L, work) {
    const c = R.cur(S), key = S.q[S.qi], fresh = shown.task !== key + S.qi + S.visits[R.level(S).id];
    if (fresh) {
      shown.task = key + S.qi + S.visits[R.level(S).id]; $('real').src = `${IMG}${key}.webp`; $('lit').src = `${IMG}${key}_dus.webp`;
      cancelAnimationFrame(anim); holes.big = holes.to = S.open && !['proof', 'done'].includes(S.step) ? 0 : 1; holes.lens = cur0(S); pulse($('scene'), 'enter');
    }
    const dream = S.step === 'done' ? peek : S.open && S.step !== 'proof';
    holes.found = c.kind === 'coz' && S.step === 'look' ? S.found.map((i) => c.spots[i].at) : [];
    holes.showLens = S.open && ['look', 'build'].includes(S.step);
    if (S.msg?.spot !== undefined && holes.showLens) holes.lens = c.spots[S.msg.spot].at.slice();
    iris(dream ? 0 : 1, S.step === 'build' && c.live ? LIVE[c.live].path.at(-1) : null); paint();
    $('scene').classList.toggle('dream', dream);

    // sahnedeki şeyler
    const sp = $('spots'), th = $('things'); sp.replaceChildren(); th.replaceChildren(); $('say').replaceChildren();
    if (S.step === 'hear') { const b = btn($('say'), 'hear', 'speech'); el(b, 'b', '', c.who); const q = el(b, 'span'); const [a, z] = c.say.split(c.idiomText); q.append(a); el(q, 'mark', '', c.idiomText); q.append(z); }
    if (S.step === 'look') c.spots.forEach((s, i) => { const got = S.found.includes(i), b = at(btn(sp, got ? null : 'spot-' + i, 'spot' + (got ? ' got' : ''), got ? '✓' : '?', got ? s.tag : t('spot')), s.at); if (got) b.disabled = true; });
    if (S.step === 'proof') c.spots.forEach((s, i) => { const id = 'proof-' + i, on = L.has(id), b = at(btn(sp, on ? id : null, 'tag' + (on ? '' : ' off'), s.tag, t('proof', { text: s.tag })), s.at); if (!on) b.disabled = true; });
    if (S.step === 'card' && S.sel !== null) { const b = at(btn(sp, 'send-card', 'dropzone', undefined, t('send')), [50, 40]); el(b, 'span', '', t('send')); }
    if (S.oops) { const p = PROPS[S.oops]; at(pic(th, p.img, 'prop ' + p.anim + (shown.oops === S.oops + S.tried.length ? ' still' : '')), [50, 38]); shown.oops = S.oops + S.tried.length; if (p.anim === 'flour') for (let i = 0; i < 7; i++) { const f = at(el(th, 'i', 'puff'), [42 + i * 3, 36]); f.style.animationDelay = i * .22 + 's'; } }
    if (S.step === 'live') {
      const v = LIVE[c.live], from = v.path[Math.max(0, S.live - 1)], to = v.path[S.live], b = at(btn(sp, 'live', 'live ' + c.live, undefined, c.liveText), to);
      if (v.img) pic(b, v.img); else hair(b, [1, 4, 14][S.live]);
      if (v.stay) for (let i = 0; i < S.live; i++) at(pic(th, v.img, 'stay ' + c.live), v.path[i]);
      if (S.live && !reduced && v.img && !v.stay && shown.live !== S.live) b.animate([{ left: from[0] + '%', top: from[1] + '%' }, { left: (from[0] + to[0]) / 2 + '%', top: Math.min(from[1], to[1]) - 14 + '%', offset: .5 }, { left: to[0] + '%', top: to[1] + '%' }], { duration: 520, easing: 'ease-in-out' });
    }
    shown.live = S.step === 'live' ? S.live : 0;

    // tezgâh
    if (S.step === 'hear') return;
    if (S.step !== 'look') strip(work, S, c);
    if (S.step === 'look') {
      if (c.kind === 'coz') strip(work, S, c);
      el(work, 'p', 'cap', t('found')); const r = row(work, 'stones');
      for (const i of S.found) el(r, 'span', 'stone' + (i === S.found.at(-1) ? ' still' : ''), c.spots[i].stone);
      for (let i = S.found.length; i < c.spots.length; i++) el(r, 'span', 'slot', '?').setAttribute('aria-label', t('found.empty'));
    }
    if (S.step === 'card') {
      const r = row(work, 'cards');
      R.cards(S).forEach((k, i) => {
        const id = 'card-' + i, gone = S.tried.includes(i), sel = S.sel === i, b = btn(r, L.has(id) ? id : null, 'card' + (sel ? ' sel' : '') + (gone ? ' gone' : ''), undefined, `${k.idiom}: ${R.KESE[k.idiom]}`);
        b.dataset.card = i; if (!L.has(id)) b.setAttribute('aria-disabled', 'true'); if (gone) b.disabled = true;
        el(b, 'strong', '', k.idiom); el(b, 'span', '', sel ? R.KESE[k.idiom] : t('card.flip'));
      });
    }
    if (S.step === 'live') { const r = row(work, 'dots'); for (let i = 0; i < R.TAPS; i++) el(r, 'i', i < S.live ? 'on' : ''); }
    if (S.step === 'build') {
      const list = R.stones(S), sign = row(work, 'sign'); if (!S.built.length) el(sign, 'p', 'empty', t('sign.empty'));
      S.built.forEach((i, n) => { const last = n === S.built.length - 1 && L.has('back'), b = last ? btn(sign, 'back', 'stone', list[i].t, `${t('back')}: ${list[i].t}`) : el(sign, 'span', 'stone' + (n < R.fixed(S) ? ' fix' : ''), list[i].t); if (list[i].t.length < 13) b.classList.add('kisa'); if (n === S.built.length - 1 && shown.built < S.built.length) b.classList.add('land'); });
      const ok = btn(sign, L.has('check') ? 'check' : null, 'go', t('check')); if (!L.has('check')) ok.setAttribute('aria-disabled', 'true');
      const r = row(work, 'stones'); list.forEach((x, i) => { if (L.has('stone-' + i)) btn(r, 'stone-' + i, 'stone', x.t); });
    }
    shown.built = S.step === 'build' ? S.built.length : 0;
    if (S.step === 'proof' || S.step === 'done') {
      const sign = row(work, 'sign final'); el(sign, 'p', 'sentence', S.step === 'done' ? S.album[key] : S.built.map((i) => R.stones(S)[i].t).join(' '));
      if (S.step === 'done') { el(work, 'p', 'means', `${c.idiom}: ${R.KESE[c.idiom]}`); btn(work, 'onward', 'go big', t(S.qi + 1 < S.q.length ? 'next' : 'map')); }
    }
  }
  function hair(p, n) {
    const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 300 160'); s.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < n; i++) { const d = n === 1 ? 0 : (i / (n - 1) - .5) * (n > 4 ? 150 : 60), q = document.createElementNS(ns, 'path'); q.setAttribute('d', `M10 80 C90 ${76 + d * .1} 170 ${80 + d * .5} 290 ${80 + d}`); s.append(q); } p.append(s);
  }
  function drawBook(S) {
    const a = $('album'); a.hidden = !bookOpen; $('book').setAttribute('aria-expanded', String(bookOpen)); if (!bookOpen) { a.replaceChildren(); return; }
    if (a.childElementCount) return;
    const h = el(a, 'header'); el(h, 'h2', '', t('book.title')); const x = btn(h, null, 'go', t('book.close')); x.onclick = () => { bookOpen = false; render(); };
    const keys = Object.keys(S.album); el(a, 'p', 'cap', t(keys.length ? 'book.flip' : 'book.empty'));
    const g = el(a, 'div', 'pages'); for (const k of keys) {
      const c = R.TASKS[k], b = btn(g, null, 'page', undefined, `${c.idiom}: ${t('book.flip')}`), f = el(b, 'div', 'flip'); pic(f, k); pic(f, k + '_dus', 'over'); el(b, 'strong', '', c.idiom); el(b, 'span', '', R.KESE[c.idiom]); el(b, 'em', '', S.album[k]);
      b.onclick = () => { b.classList.toggle('real'); snd(b.classList.contains('real') ? 'dream-close' : 'dream-open'); };
    }
  }

  // --- sesli okuma, kayıt, köprü
  function speak() {
    if (muted) { $('caption').textContent = t('listen.muted'); pulse($('mute'), 'call'); return; } if (!window.speechSynthesis) return; const S = K.S, bits = [$('line').textContent];
    if (S.step === 'hear') bits.push(R.cur(S).say); else if (S.step !== 'map') bits.push($('work').querySelector('.strip')?.textContent || ''); if (S.step === 'card' && S.sel !== null) { const c = R.cards(S)[S.sel]; bits.push(c.idiom + ': ' + R.KESE[c.idiom]); }
    const u = new SpeechSynthesisUtterance(bits.join('. ')); u.lang = 'tr-TR'; u.rate = .95; speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  const refresh = () => { if (!queued) { queued = true; queueMicrotask(render); } };
  const relay = () => { for (const e of K.S.events) bridge.emit(e.type, e.payload); };
  function save() { bridge.emit('save', { snapshot: api.snapshot() }); if (!bridge.embedded && !params.has('seed')) try { localStorage.setItem(KEY, JSON.stringify(api.snapshot())); } catch { /* depolama kapalı olabilir */ } }
  function sounds(id, S) {
    if (id === 'listen') return speak(); window.speechSynthesis?.cancel();
    const bad = S.msg?.bad;
    if (id === 'hear') return snd('dream-open');
    if (id.startsWith('place')) return snd('whoosh');
    if (id.startsWith('spot')) return snd('pop');
    if (id === 'send-card') return snd(bad ? 'bonk' : 'correct');
    if (id === 'live') { snd({ pabuc: 'hop', damla: 'drop', eller: 'pop', kelebek: 'whoosh', kil: 'select', goz: 'pop' }[R.cur(S).live], { rate: 1 + S.live * .18 }); if (S.step === 'build') { snd('dream-open'); snd('robot-chirp'); } return; }
    if (id.startsWith('stone')) return snd('stone');
    if (id === 'hint') return snd('hint');
    if (id === 'check' || id.startsWith('proof')) {
      if (bad) return snd('try-again'); snd('correct');
      if (S.step === 'done') { snd('dream-close'); const c = R.cur(S); rain(c.live ? LIVE[c.live].rain : { s001: 'zil', s006: 'damla', s039: 'kulak' }[S.q[S.qi]]); } return;
    }
    if (id === 'onward' && S.step === 'map') { if (S.done) { rain('zil', 40); snd('bell'); } return snd('level-complete'); }
    snd('select');
  }
  K.on((type, a) => { if (type === 'step') { relay(); clearTimeout(saveTimer); saveTimer = setTimeout(save, 260); sounds(a.id, K.S); } refresh(); });
  api.structureWitness = () => { const seed = K.S.seed; return { version: 1, fill: 'G06-03-04', routes: [{ seed, actions: R.solve(R.init(seed)) }] }; };
  const fits = (s) => s && Array.isArray(s.q) && Array.isArray(s.built) && typeof s.step === 'string' && R.LEVELS[s.li] && s.q.every((k) => R.TASKS[k]) && (s.step === 'map' || s.q[s.qi]);
  function restore(s) { if (fits(s)) api.restore(s); }
  const goto = (id) => { const i = R.LEVELS.findIndex((l) => l.id === id); if (i < 0 || i > K.S.unlocked || (K.S.step !== 'map' && K.S.li === i)) return; if (K.S.step !== 'map') act('leave'); act('place-' + i); };
  bridge.on('init', (p) => { setMute(!!p.muted); if (p.savedSnapshot) restore(p.savedSnapshot); if (p.startLevelId && p.startLevelId !== R.LEVELS[0].id) goto(p.startLevelId); });
  bridge.on('start', (p) => goto(p.levelId));
  bridge.on('set_muted', (p) => setMute(p.muted));
  bridge.on('pause', () => { paused = true; window.speechSynthesis?.cancel(); save(); });
  bridge.on('resume', () => { paused = false; });
  addEventListener('pagehide', save); addEventListener('resize', layout);
  window.__GA__ = api;
  api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
  if (!bridge.embedded && !params.has('seed')) try { restore(JSON.parse(localStorage.getItem(KEY))); } catch { /* kayıt yok */ }
  layout(); render();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) }); relay();
})();
