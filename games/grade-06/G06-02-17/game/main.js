(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  window.SINK_TEXT = t;
  const $ = id => document.getElementById(id), params = new URLSearchParams(location.search);
  const world = $('world'), hot = $('hot'), work = $('work'), sheet = $('sheet'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = R.fmt, levelName = i => t('L' + Number(R.LEVELS[i].id.slice(-2))), storeKey = 'sink-float-v2';
  let muted = params.has('mute'), music = true, paused = false, view = null, last = '', prevErr = null, queued = false, saveTimer, captionTimer, loading = params.get('view') !== '2d';
  document.documentElement.toggleAttribute('data-loading', loading);

  // ---- ses: bütün dosyalar paketin içinde, ilk dokunuştan önce başlamaz
  const audio = window.MasalAudio.create({ base: 'assets/audio/', manifest: window.SINK_AUDIO, muted, volumes: { sfx: .9, music: .42, ambience: .7 } });
  let loops = false;
  function startLoops() { if (loops || muted || params.has('fast')) return; loops = true; audio.preload(); audio.loop('shore'); audio.loop('harbor'); }
  addEventListener('pointerup', startLoops);
  function sound(name, delay = 0) {
    if (params.has('fast')) return;
    setTimeout(() => {
      if (paused) return;
      audio.play(name);
      const text = window.SINK_AUDIO.sounds[name].caption;
      if (!text || $('sheet').offsetWidth) return; // düz kâğıtta aynı bilgi Ada'nın cümlesinde yazar
      $('caption').textContent = '♪ ' + text; $('caption').classList.add('on');
      clearTimeout(captionTimer); captionTimer = setTimeout(() => $('caption').classList.remove('on'), 1700);
    }, delay);
  }
  function setMute(value) { muted = value; $('mute').textContent = t(muted ? 'muted' : 'mute'); $('mute').setAttribute('aria-pressed', String(muted)); audio.setMuted(muted); if (muted) window.speechSynthesis?.cancel(); if (!muted && navigator.userActivation?.hasBeenActive) startLoops(); }
  $('mute').onclick = () => setMute(!muted); setMute(muted);
  $('music').onclick = () => { music = !music; audio.setVolume('music', music ? .42 : 0); $('music').setAttribute('aria-pressed', String(music)); };

  function el(parent, tag, txt, css = '') { const e = document.createElement(tag); if (css) e.className = css; if (txt !== '') e.textContent = txt; parent.append(e); return e; }
  function btn(parent, id, txt, css = '', label) {
    const e = el(parent, 'button', txt, css); e.type = 'button';
    if (id?.startsWith('key-')) e.setAttribute('aria-keyshortcuts', id === 'key-del' ? 'Backspace' : id.slice(4));
    if (id === 'check') e.setAttribute('aria-keyshortcuts', 'Enter');
    if (id) { e.dataset.gaAction = id; if (!legal(id)) { delete e.dataset.gaAction; e.disabled = true; } }
    if (label) e.setAttribute('aria-label', label);
    return e;
  }
  // Sesli oku: tabletin kendi Türkçe sesi; ses kapalıysa yalnız Ada'nın cümlesi vurgulanır.
  function read() {
    const box = $('guide'); box.classList.remove('again'); void box.offsetWidth; box.classList.add('again');
    const voice = window.speechSynthesis; if (!voice || muted || paused) return;
    voice.cancel(); const u = new SpeechSynthesisUtterance([R.exam(K.S) && !K.S.port ? R.task(K.S).cue : '', $('feedback').textContent].join(' ')); u.lang = 'tr-TR'; u.rate = .95; voice.speak(u);
  }
  const legal = id => api.legalActions().some(a => a.id === id);
  function act(id) { if (!paused) return api.step(id); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-ga-action]'); if (b) act(b.dataset.gaAction); });
  document.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const id = /^[0-9]$/.test(e.key) ? 'key-' + e.key : ['.', ','].includes(e.key) ? 'key-,' : e.key === 'Backspace' ? 'key-del' : e.key === 'Enter' ? 'check' : null;
    if (id && legal(id)) { e.preventDefault(); act(id); }
  });
  $('center').onclick = () => view?.center();
  $('fold').setAttribute('aria-label', t('fold'));
  function fold(v) { document.body.classList.toggle('fold', v); $('fold').textContent = v ? '❮' : '❯'; $('fold').setAttribute('aria-expanded', String(!v)); resize(); }
  $('fold').onclick = () => fold(!document.body.classList.contains('fold'));

  // Dünyadaki düğmeler 3B noktalara bağlıdır. 2B yedekte aynı noktalar sabit bir plana düşer.
  function pin(e, x, y, z, dx = 0, dy = 0) { e.point = [x, y, z, dx, dy]; return e; }
  // 3B sahne yüklenirken ilk düğme de varacağı yerde durur; sahne gelince parmağın altından kaymaz.
  // Değerler view3d.js içindeki POSES.all ve kütüğün raf yeriyle aynıdır (qa/smoke.mjs karşılaştırır).
  const FIRST = [-4.5, .885, 2.05];
  function opening([x, y, z], w, h) {
    const tan = Math.tan(33 * Math.PI / 360), far = Math.max(7.9 / (2 * tan), 13.4 / (2 * tan * w / h)), sa = Math.sin(.14), ca = Math.cos(.14), sp = Math.sin(.46), cp = Math.cos(.46);
    const a = x - 1.05, b = y - 1.35, c = z - .1, depth = far - (a * sa * cp + b * sp + c * ca * cp), k = h / (2 * tan * depth);
    return [w / 2 + (a * ca - c * sa) * k, h / 2 - (b * cp - (a * sa + c * ca) * sp) * k];
  }
  function place() {
    const w = world.clientWidth, h = world.clientHeight, floor = h - $('guide').offsetHeight - 24;
    for (const e of hot.children) {
      if (!e.point) continue;
      const [x, y, z, dx, dy] = e.point;
      const [a, b] = view ? view.project(x, y, z) : e.flat ? [e.flat[0] * w, e.flat[1] * h] : e.point.first ? opening(e.point, w, h) : [(x + 6) / 12 * w, (.72 - y * .15) * h];
      e.style.left = Math.round(Math.min(w - e.offsetWidth / 2 - 8, Math.max(e.offsetWidth / 2 + 8, a + dx * e.offsetWidth / 2))) + 'px';
      e.style.top = Math.round(Math.min(floor - e.offsetHeight / 2, Math.max(e.offsetHeight / 2 + 8, b + dy * e.offsetHeight / 2))) + 'px';
    }
  }

  function speech(s, q) {
    const v = { name: q.name, m: q.m, v: q.v, d: fmt(q.d), i: q.initial, why: q.why, sum: s.blocks.join(' + '), shell: q.shell, lamp: q.lamp, total: q.m + q.lamp };
    if (s.done) return t('a.done');
    if (s.quiz && !s.port) {
      const z = s.quiz;
      if (z.ex) return t(z.ex.shown ? 'quizExShown' : 'quizEx', { goal: z.ex.goal });
      if (s.err === 'E_QUIZ') return z.shown ? t('quizShown', { goal: z.goal }) : z.mass ? t('E_QUIZ.mass') : t(q.kind === 'box' || q.kind === 'sieve' ? 'E_QUIZ.given' : 'E_QUIZ', { m: z.m, v: z.v });
      if (z.tried) return t('quizBack');
      if (!z.code) return t('a.shapeOk', v);
      return speech({ ...s, quiz: null, err: z.code }, q) + ' ' + t(z.mass ? 'a.quizMass' : 'a.quiz');
    }
    if (s.port) {
      const l = R.level(s), n = Number(l.id.slice(-2)), lack = l.fresh ? !s.passed[l.id] : l.measured && !s.mastery[l.id];
      return t(lack && l.fresh && !R.unseen(K.S, K.S.li) ? 'a.portSeen' : 'a.port' + n + (lack ? 'b' : ''));
    }
    if (window.SINK_JOBS.JOBS[q.kind]) return jobUI.speech(s, q, s.help && last === 'hint');
    if (R.level(s).fresh) return workshopSpeech(s, q);
    if (s.err === 'E_TUNE' && s.step === 'load') return t('E_LOADB.' + s.trial, { m: q.m + R.sum(s.blocks), v: q.v });
    if (s.err === 'E_TUNE') return t('E_TUNE.' + s.trial, { m: R.sandMass(s), v: q.v });
    if (s.err && s.step === 'match') return t('E_CUPV');
    if (s.err === 'E_SHAPE') return t('E_SHAPE.' + s.trial, { m: R.boatMass(s), v: R.HULLS[s.hull] });
    if (s.err && s.step === 'method') return t('m.e' + s.gap);
    if (s.err === 'E_READ' && q.kind === 'sheet') return t(q.obj === 'oil' ? 'E_READ.oil' : q.initial ? 'E_READ.two' : 'E_READ.one', v);
    if (s.err) return t(s.err, v);
    if (s.mend != null && last === 'mend') return t('a.mend');
    if (R.exam(s)) return t('a.exam');
    if (s.help && last === 'hint') return t('h.' + s.step, v);
    if (s.step === 'verdict' && R.seqOf(s).includes('match')) return t('a.verdictPans');
    if (s.way && ['verdict', 'observe', 'claim'].includes(s.step)) return s.step === 'observe' && s.way === 'load' ? t('a.observeLoad') : s.step === 'verdict' ? t('a.verdictWay') : s.step === 'claim' ? t(s.way === 'short' ? 'a.claimShort' : 'a.claim', v) : t('a.observeWay', { why: q.why });
    if (s.way && ['match', 'load'].includes(s.step)) return t('a.' + s.step, { v: q.v, m: q.m });
    const plain = q.kind === 'sheet';
    if (R.stage(s) === 'independent' && ['balance', 'read', 'density', 'verdict'].includes(s.step)) return t('i.' + s.step); // yöntem hatırlatılmaz
    switch (s.step) {
      case 'pick': return t(q.id.startsWith('SF-01') ? 'a.pick' : 'a.pick2', v);
      case 'claim': return t(q.kind === 'ice' ? 'a.claimIce' : q.id.startsWith('SF-01') ? 'a.claim1' : 'a.claim', v);
      case 'immerse': return t(q.kind === 'tune' ? 'a.immerseTune' : q.initial ? 'a.immerseDiff' : 'a.immerseOver', v);
      case 'read': return t(plain ? 'a.sheetRead' : q.initial ? 'a.readDiff' : 'a.readOver', v);
      case 'density': return t(q.phase === 'model' ? 'a.densityM' : q.kind === 'same' ? 'a.densitySame' : q.kind === 'ice' ? 'a.densityIce' : 'a.density', v);
      case 'verdict': return t(plain ? 'a.sheetVerdict' : 'a.verdict', v);
      case 'release': return t(q.kind === 'taka' ? 'a.releaseClay' : 'a.release', v);
      case 'winter': return t(s.sunk ? 'a.sunk' : 'a.winter');
      case 'shape': return s.lamp && last === 'launch' ? t('a.shapeOk', v) : s.hull ? t('a.shapeMore', { v: R.HULLS[s.hull] }) : t('a.shape', v);
      case 'observe': return t(plain || !s.claim && q.kind === 'full' ? 'a.observePlain' : q.kind === 'ice' ? 'a.observeIce' : q.kind === 'tune' ? 'a.observeTune' : q.kind === 'taka' ? 'a.observeTaka'
        : s.claim?.flag === q.result ? 'a.observeOk' : 'a.observeNo', v);
      default: return t('a.' + s.step, v);
    }
  }

  // ---- L08–L11: tezgâh, kasalar, kule, iddia
  const lower = x => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1);
  const layers = q => q.order.map(i => q.liquids[i].name + ' ' + fmt(q.liquids[i].d)).join(', ');
  function cutVars(s, q) {
    const per = q.barM / 10, mark = s.mark || s.gone || q.answer, piece = mark * per;
    return { cue: q.cue, d: fmt(q.d), want: q.want, need: fmt(q.want / q.d), pm: piece, pv: mark * q.sliceV, rm: q.barM - piece, mv: (s.gone || 0) * q.sliceV };
  }
  function tipVars(s, q) {
    if (q.kind === 'cut') return cutVars(s, q);
    if (q.kind === 'sort') { const i = Math.max(0, s.placed.indexOf(null)), x = q.parcels[i]; return { n: i + 1, m: x.m, v: x.v, v0: x.initial, v1: x.initial + x.v }; }
    if (q.kind === 'layer') return { d: fmt(q.bead.d), list: s.step === 'bead' ? layers(q) : q.liquids.map(x => x.name + ' ' + x.m + ' ÷ ' + x.v).join(', ') };
    const x = q.samples[s.sample ?? q.answer];
    return { list: q.samples.filter(y => R.meets(q, y)).map(y => y.letter).join(', '), m: x.m, v: x.v, d: fmt(x.d) };
  }
  function workshopSpeech(s, q) {
    if (s.err) return t(s.err, q.kind === 'cut' ? cutVars(s, q) : { d: fmt(q.d ?? 0) });
    if (s.help && last === 'hint') return t((s.hint < 2 ? 'h.' : 'h2.') + s.step + (s.hint > 1 && q.kind === 'cut' && q.mode === 'rest' && s.step === 'saw' ? 'Rest' : ''), tipVars(s, q));
    switch (s.step) {
      case 'saw': return q.cue;
      case 'float': return t('a.float', cutVars(s, q));
      case 'sort': return s.placed.some(x => x !== null) ? t('a.sortOk') : q.cue;
      case 'layer': return q.cue;
      case 'bead': return t('a.bead', { name: q.bead.name, bm: q.bead.m, bv: q.bead.v });
      case 'proof': return q.cue;
      case 'predict': return t('a.predict', { letter: q.samples[s.sample].letter });
      default: return t({ cut: 'a.observeCut', sort: 'a.observeSort', layer: 'a.observeLayer', proof: 'a.observeProof' }[q.kind], { why: q.why });
    }
  }
  function lines(rows, css = 'pan thin') {
    const box = el(work, 'div', '', 'rows');
    for (const [k, v, more] of rows) { const p = el(box, 'div', '', css + (more ? ' ' + more : '')); el(p, 'span', k); el(p, 'b', v); }
  }
  function grid(head, rows) {
    const table = el(work, 'table', '', 'sheetlet'), top = el(table, 'tr', '');
    for (const h of head) el(top, 'th', h);
    for (const [cells, css] of rows) { const tr = el(table, 'tr', '', css || ''); for (const c of cells) el(tr, 'td', String(c)); }
  }
  const next = s => btn(work, 'next', t(s.ti < s.queue.length - 1 ? 'next' : 'finishLevel'), 'primary');
  // Dünyadaki düğmenin yeri, 3B tezgâhtaki nesnenin noktasıdır (bench3d.js ile aynı tablo).
  const spot = (e, key) => { const [x, y, z, fx, fy] = window.SINK_BENCH[key]; pin(e, x, y, z); e.flat = [fx, fy]; return e; };
  function barRows(q) {
    lines([q.sample ? [t('sampleBit'), q.sample.m + ' g · ' + q.sample.v + ' cm³'] : [t('wholeBar'), q.barM + ' g · ' + q.barV + ' cm³'],
      ...(q.sample ? [[t('wholeBar'), q.barV + ' cm³']] : []), [t('oneSlice'), q.sliceV + ' cm³'],
      [t(q.mode === 'rest' ? 'wantRest' : 'wantPiece'), q.want + ' g', 'sum']]);
  }
  const workshopSteps = {
    saw(s, q) {
      barRows(q);
      el(work, 'p', s.mark ? t('cutAt', { v: s.mark * q.sliceV }) : t('cutPick'), 'state');
      const b = btn(work, 'cut', t('cutNow'), 'primary');
      for (let n = 1; n < 10; n++) {
        const e = spot(btn(hot, 'mark-' + n, String(n * q.sliceV), 'chip mark' + (s.mark === n ? ' picked' : '')), 'mark' + n);
        e.setAttribute('aria-pressed', String(s.mark === n));
      }
    },
    float(s, q) {
      const v = cutVars(s, q);
      lines([[t('cutPiece'), v.pm + ' g · ' + v.pv + ' cm³'], [t('wholeBar'), fmt(q.d) + ' g/cm³']]);
      el(work, 'h3', t('pieceQ'));
      flags();
    },
    sort(s, q) {
      grid([t('crate'), 'g/cm³'], q.bins.map(b => [[b.name, fmt(b.d)]]));
      grid(['', 'm · g', t('reading') + ' · cm³'], q.parcels.map((x, i) => [[t('parcel', { n: i + 1 }) + (s.placed[i] !== null ? ' ✓' : ''), x.m, x.initial + ' → ' + (x.initial + x.v)], s.sel === i ? 'held' : s.placed[i] !== null ? 'done' : '']));
      el(work, 'p', s.sel === null ? t('sortPick') : t('sortHeld', { n: s.sel + 1 }), 'state');
      q.parcels.forEach((x, i) => {
        if (s.placed[i] !== null) return;
        const e = spot(btn(hot, 'parcel-' + i, t('parcel', { n: i + 1 }), 'chip soft' + (s.sel === i ? ' picked' : '')), 'parcel' + i);
        e.setAttribute('aria-pressed', String(s.sel === i));
      });
      q.bins.forEach((b, i) => spot(btn(hot, 'bin-' + i, b.name, 'chip soft'), 'bin' + i));
    },
    layer(s, q) {
      grid(['', 'm · g', 'V · cm³'], q.liquids.map((x, i) => [[x.name, x.m, x.v], s.sel === i ? 'held' : '']));
      lines([0, 1, 2].map(i => [t('slot-' + i), s.slots[i] === null ? '…' : q.liquids[s.slots[i]].name]));
      el(work, 'p', s.sel === null ? t('layerPick') : t('layerHeld', { name: q.liquids[s.sel].name }), 'state');
      btn(work, 'pour', t('pour'), 'primary');
      q.liquids.forEach((x, i) => {
        const e = spot(btn(hot, 'liq-' + i, x.name, 'chip soft' + (s.sel === i ? ' picked' : '')), 'cup' + i);
        e.setAttribute('aria-pressed', String(s.sel === i));
      });
      for (let i = 0; i < 3; i++) spot(btn(hot, 'slot-' + i, t('slot-' + i), 'chip soft'), 'slot' + i);
    },
    bead(s, q) {
      grid(['', 'm · g', 'V · cm³'], [[[lower(q.bead.name), q.bead.m, q.bead.v], 'held']]);
      lines(q.order.map((i, n) => [(n + 1) + '. ' + q.liquids[i].name, fmt(q.liquids[i].d) + ' g/cm³']));
      el(work, 'h3', t('beadQ', { name: lower(q.bead.name) }));
      for (let i = 0; i < 4; i++) spot(btn(hot, 'rest-' + i, t('rest-' + i), 'chip soft'), 'rest' + i);
    },
    proof(s, q) {
      lines([[t('claimOf'), q.claim.text]], 'pan claim');
      grid([t('parts5'), 'm · g', 'V · cm³'], q.samples.map(x => [[t('piece', { letter: x.letter }), x.m, x.v]]));
      el(work, 'p', t('proofPick'), 'state');
      q.samples.forEach((x, i) => spot(btn(hot, 'sample-' + i, x.letter, 'chip'), 'sample' + i));
    },
    predict(s, q) {
      const x = q.samples[s.sample];
      lines([[t('claimOf'), q.claim.text]], 'pan claim');
      lines([[t('piece', { letter: x.letter }), x.m + ' g · ' + x.v + ' cm³']]);
      el(work, 'h3', t('placeQ', { letter: x.letter }));
      flags();
    },
    observe(s, q) {
      if (q.kind === 'cut') lines([[t('cutPiece'), cutVars(s, q).pm + ' g · ' + cutVars(s, q).pv + ' cm³'], [t('density'), fmt(q.d) + ' g/cm³'], [t('result'), t(q.result), 'sum']]);
      if (q.kind === 'sort') grid(['', 'g/cm³', t('crate')], q.parcels.map((x, i) => [[t('parcel', { n: i + 1 }), x.m + ' ÷ ' + x.v + ' = ' + fmt(x.m / x.v), q.bins[x.answer].name]]));
      if (q.kind === 'layer') lines([...q.order.map((i, n) => [(n + 1) + '. ' + q.liquids[i].name, fmt(q.liquids[i].d)]), [lower(q.bead.name), fmt(q.bead.d) + ' · ' + t('rest-' + q.rest), 'sum']]);
      if (q.kind === 'proof') { const x = q.samples[q.answer]; lines([[t('claimOf'), q.claim.text, 'claim'], [t('proofGot'), t('piece', { letter: x.letter }) + ' · ' + fmt(x.d) + ' g/cm³ · ' + t(x.result), 'sum']]); }
      next(s);
    }
  };

  const jobUI = window.SINK_JOB_UI({ R, legal: id => legal(id), t, el, btn, hot, work, lines, grid, spot, flags: () => flags(), keypad: () => keypad(), fmt, next, bridge, rerender: () => refresh(), mebbox: $('mebbox'), flat: () => !view, pin: (e, x, y, z) => pin(e, x, y, z) });
  function facts(s, q, parts) {
    const box = el(work, 'div', '', 'facts');
    for (const [k, val] of [['mass', parts.m && q.m + ' g'], ['volume', parts.v && q.v + ' cm³'], ['density', parts.d && fmt(q.d) + ' g/cm³']]) {
      const c = el(box, 'div', '', val ? '' : 'none'); el(c, 'span', t(k)); el(c, 'b', val || '?');
    }
  }
  function keypad() {
    const pad = el(work, 'div', ''); pad.id = 'pad'; pad.setAttribute('aria-label', t('keys'));
    for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', ',']) btn(pad, 'key-' + k, k === 'del' ? '⌫' : k, '', k === 'del' ? t('del') : null);
    btn(work, 'check', t('check'), 'primary');
  }
  function flags() {
    for (const [p, y] of [['float', 2.77], ['stay', 1.64], ['sink', .62]]) {
      const b = pin(btn(hot, 'flag-' + p, '⚑ ' + t(p), 'flag' + (K.S.flag === p ? ' picked' : '')), 1.45, y, 1.71, -1);
      b.setAttribute('aria-pressed', String(K.S.flag === p));
    }
  }
  function blockChips(list, y) {
    list.forEach((b, i) => { pin(btn(hot, 'add-' + b, b + ' g', 'chip'), ...view3(list, i, y)).flat = [.1 + i * .12, .66]; }); // 2B yedekte aralıklı
  }
  const view3 = (list, i, y) => list.length === 5 ? [-3.95 + i * .66, y, 1.02] : [2.15 + i * .78, y, 1.95];

  const steps = {
    pick(s, q) { const b = pin(btn(hot, 'pick', t('pick', { name: q.name })), ...(view ? view.slot(q.obj) : loading && s.li + s.ti === 0 ? FIRST : [-3, .4, 2]), 0, -2); b.point.first = loading && s.li + s.ti === 0; b.dataset.gaPrompt = 'pick'; },
    claim(s, q) {
      flags();
      if (q.kind === 'ice' && last === 'freeze' && view && !reduced && !params.has('fast')) for (const b of hot.children) b.classList.add('late'); // kamera tanka varınca belirir
      el(work, 'h3', t('whyAsk')).dataset.gaPrompt = 'why';
      for (const w of ['mass', 'size', 'stuff']) btn(work, 'why-' + w, t('why-' + w), 'card' + (K.S.why === w ? ' picked' : '')).setAttribute('aria-pressed', String(K.S.why === w));
    },
    weigh() { pin(btn(hot, 'weigh', t('weigh')), -3.6, 1.05, .3, 0, 1); },
    balance(s, q) {
      const left = el(work, 'div', '', 'pan'); el(left, 'span', t('leftPan')); el(left, 'b', q.name);
      const right = el(work, 'div', '', 'pan'); el(right, 'span', t('rightPan'));
      el(right, 'b', s.blocks.length ? (s.blocks.length > 1 ? s.blocks.join(' + ') + ' = ' : '') + R.sum(s.blocks) + ' g' : t('emptyPan'));
      el(work, 'p', t(R.sum(s.blocks) < q.m ? 'leftHeavy' : 'rightHeavy'), 'state');
      if (s.blocks.length) btn(work, 'back', t('back'));
      blockChips(R.BLOCKS, 1.0);
    },
    immerse(s, q) { facts(s, q, { m: q.kind !== 'tune' }); pin(btn(hot, 'immerse', t('immerse')), ...(q.initial ? [.78, 2.95, .6] : [-.62, 3.05, -.42])); },
    read(s, q) {
      if (q.kind !== 'sheet' && q.kind !== 'exam') facts(s, q, { m: q.kind !== 'tune' });
      const f = el(work, 'div', '', 'entry'); el(f, 'span', t('volume')); el(f, 'output', s.input || '…'); el(f, 'span', 'cm³');
      keypad();
    },
    density(s, q) {
      const v = R.exam(s) ? s.vIn : q.v, tiles = { m: q.m + ' g', v: fmt(v) + ' cm³' };
      const f = el(work, 'div', '', 'fraction');
      const stack = el(f, 'div', '', 'stack');
      const pair = q.phase === 'model' || q.m % 4 === 0 ? ['m', 'v'] : ['v', 'm']; // hazır diziliş doğru sırayı söylemesin
      for (const id of pair) if (!s.top || s.top === id) btn(stack, 'top-' + id, tiles[id], s.top === id ? 'tile up' : 'tile');
      if (s.top) { stack.classList.add('set'); btn(stack, 'top-' + (s.top === 'm' ? 'v' : 'm'), tiles[s.top === 'm' ? 'v' : 'm'], 'tile'); }
      el(f, 'span', '=');
      el(f, 'output', s.input || '…');
      const unit = { gcm: 'g/cm³', cmg: 'cm³/g', mul: 'g·cm³' };
      el(f, 'span', R.asksUnit(s) ? unit[s.unit] || '?' : s.top ? unit[s.top === 'm' ? 'gcm' : 'cmg'] : '?', 'unit');
      if (!s.top) { el(work, 'p', t('top'), 'state'); return; }
      if (R.asksUnit(s)) {
        const row = el(work, 'div', '', 'units'); row.setAttribute('aria-label', t('unitAsk'));
        for (const u of ['cmg', 'gcm', 'mul']) btn(row, 'unit-' + u, unit[u], s.unit === u ? 'picked' : '');
      }
      keypad();
    },
    verdict(s, q) {
      const paper = ['sheet', 'exam'].includes(q.kind);
      if (!paper) flags();
      if (R.exam(s) && !s.way) { const p = el(work, 'div', '', 'pan'); el(p, 'span', t('density')); el(p, 'b', fmt(s.dIn) + ' g/cm³'); }
      else if (R.seqOf(s).includes('match')) el(work, 'p', t('pansAsk'), 'state'); // kanıt terazinin kefelerinde
      else if (s.way) { // bölmesiz yol: aynı hacimdeki suyun kütlesiyle kıyaslanır
        const v = R.exam(s) ? s.vIn : q.v;
        lines([[t('objectMass'), q.m + ' g'], [t('sameWater', { v: fmt(v) }), fmt(v) + ' g']]);
      } else facts(s, q, { m: 1, v: 1, d: 1 });
      if (s.claim) { const p = el(work, 'div', '', 'pan thin'); el(p, 'span', t('myClaim')); el(p, 'b', t(s.claim.flag)); }
      el(work, 'h3', t(s.flag ? 'cardAsk' : 'flagFirst'));
      const box = el(work, 'div', '', 'cards');
      const order = ['less', 'mass', 'more', 'size', 'same'], turn = q.id.charCodeAt(3) + q.m;
      for (let i = 0; i < 5; i++) { const c = order[(i + turn) % 5]; btn(box, 'card-' + c, t('card-' + c, { m: q.m, v: R.exam(s) ? fmt(s.vIn) : q.v }), 'card'); }
    },
    method(s, q) {
      const line = el(work, 'p', '', 'saying');
      for (let g = 0; g < 3; g++) { line.append(t('m.lead' + g) + ' '); el(line, 'b', g < s.say.length ? t(`m.${g}.${s.say[g]}`) : '…', g < s.say.length ? '' : 'gap'); line.append(g < 2 ? ' ' : '.'); }
      if (s.say.length < 3) {
        el(work, 'h3', t('m.ask' + s.say.length));
        const box = el(work, 'div', '', 'cards'), turn = (q.m + s.say.length) % 3;
        for (let i = 0; i < 3; i++) { const o = (i + turn) % 3; btn(box, 'say-' + o, t(`m.${s.say.length}.${o}`), 'card'); }
      }
      if (s.say.length) btn(work, 'back', t('m.back'));
      if (s.say.length === 3) btn(work, 'check', t('check'), 'primary');
    },
    match(s, q) {
      lines([[t('object'), q.name], [t('mass'), q.m + ' g'], [t('cupNow'), R.sum(s.job.cup || []) + ' cm³', 'sum']]);
      el(work, 'p', t('cupAsk'), 'state');
      const row = el(work, 'div', '', 'units');
      for (const b of R.CUP) btn(row, 'cup-' + b, '+' + b + ' cm³');
      if (s.job.cup?.length) { btn(row, 'cup-back', t('back1')); btn(work, 'check', t('cupDone'), 'primary'); }
    },
    load(s, q) {
      lines([[t('emptyBuoy'), q.m + ' g'], [t('added'), (s.blocks.length ? s.blocks.join(' + ') : '0') + ' g'], [t('total'), q.m + R.sum(s.blocks) + ' g', 'sum'], [t('volume'), q.v + ' cm³']]);
      const row = el(work, 'div', '', 'units');
      for (const b of R.LOAD) btn(row, 'add-' + b, '+' + b + ' g');
      if (s.blocks.length) btn(row, 'back', t('back1'));
      btn(work, 'dunk', t('dunk'), 'primary');
    },
    release(s, q) { if (q.kind !== 'taka') facts(s, q, { m: 1, v: 1, d: !s.way }); pin(btn(hot, 'release', t('release')), 3.32, 3.1, .02); },
    freeze() { pin(btn(hot, 'freeze', '❄ ' + t('freeze')), -.9, 2.75, .5); },
    winter(s) { pin(btn(hot, s.sunk ? 'thaw' : 'whatif', t(s.sunk ? 'thaw' : 'whatif')), 3.32, 3.95, .02); },
    tune(s, q) {
      const rows = [['shell', q.shell + ' g'], ['sand', (s.blocks.length ? s.blocks.join(' + ') : '0') + ' g'], ['total', R.sandMass(s) + ' g'], ['volume', q.v + ' cm³']];
      const box = el(work, 'div', '', 'rows');
      for (const [k, v] of rows) { const p = el(box, 'div', '', 'pan thin' + (k === 'total' ? ' sum' : '')); el(p, 'span', t(k)); el(p, 'b', v); }
      if (s.blocks.length) btn(work, 'back', t('backSand'));
      btn(work, 'dunk', t('dunk'), 'primary');
      for (const [i, b] of R.SAND.entries()) pin(btn(hot, 'add-' + b, '+' + b + ' g', 'chip'), 2.35 + i * .97, .26, 1.95);
    },
    shape(s, q) {
      const box = el(work, 'div', '', 'rows');
      for (const [k, v] of [['mass', R.boatMass(s) + ' g'], ['hullV', R.HULLS[s.hull] + ' cm³']]) { const p = el(box, 'div', '', 'pan thin'); el(p, 'span', t(k)); el(p, 'b', v); }
      if (s.tests?.length) {
        el(work, 'h3', t('tests'));
        const table = el(work, 'div', '', 'tests');
        for (const x of s.tests) { const r = el(table, 'div', '', x.r === 'float' ? 'good' : ''); el(r, 'span', x.m + ' ÷ ' + x.v + ' = ' + fmt(x.m / x.v)); el(r, 'b', t(x.r === 'stay' ? 'swamped' : x.r)); }
      }
      if (legal('press')) pin(btn(hot, 'press', t('press')), s.trial ? 2.35 : -.05, s.trial ? 3.85 : 1.1, s.trial ? 1.2 : .75, 0, 1).flat = [.62, .62];
      if (legal('pinch')) pin(btn(hot, 'pinch', t('pinch'), 'soft'), s.trial ? 4.25 : -2.15, s.trial ? 3.85 : 1.1, s.trial ? 1.2 : .75, 0, 1).flat = [.3, .62];
      btn(work, 'launch', t('launch'), 'primary');
    },
    observe(s, q) {
      if (s.way === 'load') lines([[t('total'), q.m + ' + ' + R.sum(s.blocks) + ' = ' + q.v + ' g'], [t('volume'), q.v + ' cm³'], [t('result'), t('stay'), 'sum']]);
      else if (q.kind === 'tune') { const p = el(work, 'div', '', 'pan'); el(p, 'span', t('total')); el(p, 'b', q.m + ' g · ' + q.v + ' cm³'); }
      else if (q.kind === 'taka') { const p = el(work, 'div', '', 'pan'); el(p, 'span', t('density')); el(p, 'b', R.boatMass(s) + ' ÷ ' + R.HULLS[s.hull] + ' = ' + fmt(R.boatMass(s) / R.HULLS[s.hull])); }
      else {
        const box = el(work, 'div', '', 'rows');
        if (s.claim) { const p = el(box, 'div', '', 'pan thin'); el(p, 'span', t('myClaim')); el(p, 'b', t(s.claim.flag) + ' · ' + t(s.claim.flag === q.result ? 'claimOk' : 'claimNo')); }
        const p = el(box, 'div', '', 'pan thin'); el(p, 'span', t('proof')); el(p, 'b', fmt(q.d) + ({ float: ' < 1', stay: ' = 1', sink: ' > 1' })[q.result]);
        const g = el(box, 'div', '', 'pan thin sum'); el(g, 'span', t('result')); el(g, 'b', t(q.result));
        if (s.claim) el(work, 'p', t('w.' + s.claim.why, { m: q.m, v: q.v, d: fmt(q.d) }), 'reason'); // ilk gerekçeye geri dönülür
        if (!['sheet', 'exam'].includes(q.kind)) cubes(q);
      }
      btn(work, 'next', t(s.mend != null ? 'mendBack' : s.ti < s.queue.length - 1 || (R.level(s).measured && (s.dirty || s.hint) && s.spare.length) ? 'next' : 'finishLevel'), 'primary');
    }
  };

  // Kütle, hacim, yoğunluk tablosu: sınanan her örnek bir satır bırakır.
  function logbook(s, now) {
    const rows = [...new Map(s.records.map(r => [r.id, R.task({ queue: [r.id], ti: 0 })])).values()].filter(q => ['full', 'same', 'tune', 'ice'].includes(q.kind)).slice(now ? -2 : -6);
    if (now && !rows.includes(now)) rows.push(now);
    const box = el($('work'), 'div', '', 'logbook'); el(box, 'h3', t('logbook'));
    if (!rows.length) { el(box, 'p', t('logEmpty')); return; }
    const table = el(box, 'table', ''), head = el(table, 'tr', ''); for (const k of ['sampleCol', 'm · g', 'V · cm³', 'g/cm³']) el(head, 'th', k === 'sampleCol' ? t(k) : k);
    for (const q of rows) { const tr = el(table, 'tr', '', q.result); for (const v of [q.name, q.m, q.v, fmt(q.d)]) el(tr, 'td', v); }
  }
  // 1 cm³ çizimi: her nokta 0,1 g. Yoğunluk burada göze görünür.
  function cubes(q) {
    const NS = 'http://www.w3.org/2000/svg', box = el(work, 'div', '', 'cubes');
    for (const [label, d, color] of [[q.name, q.d, '#f2b277'], [t('waterShort'), 1, '#7fd6ea']]) {
      const f = el(box, 'figure', ''), svg = document.createElementNS(NS, 'svg'), dots = Math.ceil(d * 10 - 1e-9), last = Math.sqrt(d * 10 - dots + 1); // son nokta, kalan paya göre küçülür
      svg.setAttribute('viewBox', '0 0 76 76'); svg.setAttribute('aria-hidden', 'true');
      let html = `<path d="M6 20 20 6H70V56L56 70H6Z" fill="${color}" stroke="#10364b" stroke-width="3" stroke-linejoin="round"/><path d="M6 20H56V70M56 20 70 6" fill="none" stroke="#10364b" stroke-width="2.5"/>`;
      for (let i = 0; i < dots; i++) html += `<circle cx="${13 + i % 5 * 9}" cy="${27 + Math.floor(i / 5) * 8.4}" r="${(i === dots - 1 ? 2.9 * last : 2.9).toFixed(2)}" fill="#10364b"/>`;
      svg.innerHTML = html; f.append(svg); const c = el(f, 'figcaption', ''); el(c, 'span', label); el(c, 'b', '1 cm³: ' + fmt(d) + ' g');
    }
    el(box, 'p', t('dots'));
  }
  // Seçmeli bir işte yanılınca: yeniden seçmeden önce sayıyı yaz.
  function quizPanel(s) {
    const z = s.quiz, unit = z.mass ? 'g' : 'g/cm³';
    if (z.ex) { // birlikte çözülen örnek: aynı iş, başka sayılar
      const { a, b, goal, shown } = z.ex;
      el(work, 'h3', t(z.mass ? 'exHeadMass' : 'exHead'));
      lines(z.mass ? [[t('clayMass'), a + ' g'], [t('lampMass'), b + ' g']] : [[t('mass'), a + ' g'], [t('volume'), b + ' cm³']]);
      el(work, 'p', t(z.mass ? 'exStepMass' : 'exStep', { a, b }), 'state');
      el(work, 'div', '', 'answerline').append(Object.assign(document.createElement('b'), { textContent: (z.ex.shown && !s.input ? '… (' + goal + ')' : s.input || '…') + ' ' + unit }));
      keypad(); return;
    }
    el(work, 'h3', t(z.mass ? 'quizHeadMass' : 'quizHead', { name: z.name }));
    if (z.mass) lines([[t('clayMass'), R.task(s).m + ' g'], ...(s.lamp ? [[t('lampMass'), R.task(s).lamp + ' g']] : [])]);
    else lines([[t('mass'), z.m + ' g'], z.after !== undefined ? [t('span'), z.before + ' → ' + z.after + ' cm³'] : [t('volume'), z.v + ' cm³']]);
    if (z.tries || z.tried) el(work, 'p', z.shown ? t(z.mass ? 'stepShownMass' : 'stepShown', { a: z.mass ? R.task(s).m : z.m, b: z.mass ? R.task(s).lamp : z.v, goal: z.goal }) : t(z.mass ? 'stepMass' : 'step1', { m: z.m, v: z.v }), 'state');
    el(work, 'div', '', 'answerline').append(Object.assign(document.createElement('b'), { textContent: (s.input || '…') + ' ' + unit }));
    keypad();
  }
  function port(s) {
    const l = R.level(s), n = s.levelRecords.filter(r => r.independent).length, paper = R.exam(s);
    if (l.fresh) {
      const clean = s.levelRecords.filter(r => r.clean && !r.hinted).length;
      el(work, 'p', l.kind === 'meb' ? t(s.levelRecords.length ? 'mebDone' : 'mebNone', { n: clean, of: s.levelRecords.length }) : s.passed[l.id] ? t('passed', { n: clean, of: s.levelRecords.length }) : t('failed', { need: l.need, n: clean }), s.passed[l.id] ? 'won' : 'state');
      if (l.kind === 'meb' && !s.passed[l.id] && s.levelRecords.some(r => r.fresh === false)) el(work, 'p', t('mebRepeat'), 'state');
      const ids = new Set(s.levelRecords.map(r => r.id)), codes = [...new Set((s.errors || []).filter(e => ids.has(e.task)).map(e => e.code))];
      if (codes.length) el(work, 'p', t('revisit', { list: codes.map(c => t('s.' + c)).join(', ') }), 'state');
      if (legal('sail')) btn(work, 'sail', t('sail'), 'primary');
      btn(work, 'again', t(R.unseen(s, s.li) ? 'againNew' : 'againOld'), legal('sail') ? '' : 'primary');
      btn(work, null, t('mapTitle')).onclick = () => showMap(true);
      return;
    }
    if (!paper) {
      const list = el(work, 'ol', '', 'plan');
      R.LEVELS.slice(0, 7).forEach((x, i) => { const on = s.parts.includes(x.id), li = el(list, 'li', '', on ? 'on' : ''); el(li, 'i', on ? '✓' : i + 1); el(li, 'span', t('part' + (i + 1))); });
    }
    if (l.measured) {
      el(work, 'p', t('cleanCount', { n, of: s.levelRecords.length }), 'state');
      const ids = new Set(s.levelRecords.map(r => r.id));
      const codes = [...new Set((s.errors || []).filter(e => ids.has(e.task)).map(e => e.code))];
      if (n < 2 && codes.length) el(work, 'p', t('revisit', { list: codes.map(c => t('s.' + c)).join(', ') }), 'state');
      if (s.mastery[l.id]) el(work, 'p', t('mastered'), 'won');
    }
    if (legal('mend')) btn(work, 'mend', t('mend', { step: t('mend.' + R.mendStep(s)) }), 'primary');
    if (legal('again')) { const seen = new Set(s.records.map(r => r.id)); btn(work, 'again', t(l.pool.every(id => seen.has(id)) ? 'againSeen' : 'again')); }
    if (legal('sail')) btn(work, 'sail', t(s.li === 6 ? 'sailLast' : 'sail'), legal('mend') ? '' : 'primary');
    else el(work, 'p', t('mendFirst'), 'state');
    if (paper) review(s);
  }
  // Sınav bitince her sorunun yanıtı, doğru işlemi ve nedeni açılır.
  function review(s) {
    el(work, 'h3', t('review'));
    for (const id of [...new Set((s.answers || []).map(a => a.id))]) {
      const q = R.task({ queue: [id], ti: 0 }), box = el(work, 'details', '', 'review'), wrong = s.answers.some(x => x.id === id && x.code);
      // Kapalı gelir, dokununca biri açılır: liste iki ekran boyunda da kaydırmasız sığar.
      box.name = 'review';
      el(box, 'summary', (wrong ? '✗ ' : '✓ ') + q.name);
      for (const a of s.answers.filter(x => x.id === id)) {
        const [card, flag] = a.response.split('+'), own = R.fmt(q.d);
        const said = a.step === 'read' ? a.response + ' cm³' : a.step === 'density' ? a.response.split(' ').slice(1).join(' ') : t(flag) + ', ' + t('card-' + card, { m: q.m, v: q.v });
        const right = a.step === 'read' ? (q.initial ? `${q.initial + q.v} − ${q.initial} = ` : '') + q.v + ' cm³' : a.step === 'density' ? `${q.m} ÷ ${q.v} = ${own} g/cm³` : t(q.result) + ', ' + t('card-' + R.rightCard(q));
        const row = el(box, 'div', '', a.code ? 'no' : 'yes'); el(row, 'span', (a.code ? '✗ ' : '✓ ') + t('rev.' + a.step)); el(row, 'span', said);
        if (a.code || a.step === 'density') el(box, 'div', t(a.code ? 'rev.right' : 'rev.work', { x: right }), 'right');
      }
      el(box, 'p', q.why);
    }
  }
  function openLevel(i) {
    showMap(false); const s = api.snapshot(); R.jumpTo(s, i); api.restore(s); K.S.events = s.events; relay(); saveSoon();
  }
  function ending(s) {
    const open = R.ORDER.map((id, n) => [R.LEVELS.findIndex(l => l.id === id), n]).filter(([i]) => !s.passed[R.LEVELS[i].id]);
    const left = R.LEVELS.reduce((a, l, i) => a + R.unseen(s, i), 0);
    el(work, 'p', t('endStars', { n: R.ORDER.length - open.length, of: R.ORDER.length }), 'won');
    const fresh = R.ORDER.filter(id => !s.parts.includes(id)).map(id => R.LEVELS.findIndex(l => l.id === id));
    if (fresh.length) {
      el(work, 'p', t('endNew', { n: fresh.length }), 'state');
      const b = btn(work, null, t('endFirst', { name: levelName(fresh[0]) }), 'primary'); b.id = 'firstNew'; b.dataset.gaUi = 'level'; b.onclick = () => openLevel(fresh[0]);
    }
    el(work, 'p', left ? t('endLeft', { n: left }) : t('endAll'), 'state');
    if (open.length && !fresh.length) {
      el(work, 'h3', t('endOpen'));
      const box = el(work, 'div', '', 'replay');
      for (const [i, n] of open) { const b = btn(box, null, (n + 1) + '  ' + levelName(i)); b.dataset.gaUi = 'level'; b.onclick = () => openLevel(i); }
    }
    btn(work, null, t('mapTitle')).onclick = () => showMap(true);
    const again = btn(work, null, t('restart'), 'primary'); again.dataset.gaRestart = ''; again.dataset.gaUi = 'restart'; if (fresh.length) again.className = '';
    again.onclick = () => restart(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
  }
  // Baştan başlasa da görülen görevler unutulmaz: görülmeyen yine önce gelir.
  function restart(seed) {
    const seen = { ...K.S.seen };
    api.reset(seed);
    const s = api.snapshot(); for (const [id, n] of Object.entries(seen)) s.seen[id] = (s.seen[id] || 0) + n; api.restore(s); K.S.events = []; saveSoon();
  }
  // Harita: bölümler oyun sırasıyla; durum ve görülmemiş görev sayısı.
  function showMap(open) {
    const box = $('map'); box.hidden = !open; $('mapOpen').setAttribute('aria-expanded', String(open));
    if (!open) return;
    const s = K.S, list = $('mapList'); list.replaceChildren();
    R.ORDER.forEach((id, n) => {
      const i = R.LEVELS.findIndex(l => l.id === id), unseen = R.unseen(s, i), star = s.passed[id], here = i === s.li && !s.done;
      const b = btn(list, null, '', 'stop' + (star ? ' star' : '') + (here ? ' here' : ''));
      el(b, 'i', star ? '★' : String(n + 1)); const c = el(b, 'span', ''); el(c, 'b', levelName(i));
      el(c, 'small', [t(star ? 'mapStar' : s.parts.includes(id) ? 'mapDone' : 'mapNew'), unseen ? t('mapLeft', { n: unseen }) : t('mapNone')].join(' · '));
      b.dataset.level = id; b.onclick = () => { showMap(false); openLevel(i); };
    });
  }
  // L24: cisim sıvının içinde parmakla sürüklenerek de yerleştirilir (dokunmak yeter).
  {
    let from = null;
    const box = $('mebbox'), zone = y => { const b = box.querySelector('.jarbody')?.getBoundingClientRect(); return b && ['float', 'stay', 'sink'][Math.max(0, Math.min(2, Math.floor((y - b.top) / b.height * 3)))]; };
    box.addEventListener('pointerdown', e => { from = e.target.closest('.jarbody') ? e.clientY : null; });
    box.addEventListener('pointermove', e => {
      if (from === null || Math.abs(e.clientY - from) < 12) return;
      box.setPointerCapture(e.pointerId);
      const z = zone(e.clientY); if (z && K.S.flag !== z && legal('flag-' + z)) act('flag-' + z);
    });
    for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, () => { from = null; });
  }
  $('mapOpen').onclick = () => showMap($('map').hidden);
  $('mapClose').onclick = () => showMap(false);

  function render() {
    const s = K.S, q = R.task(s), kind = s.done ? 'done' : s.port ? 'port' : s.step, paper = !s.done && !s.port && ['sheet', 'exam'].includes(q.kind);
    if (document.body.classList.contains('fold') && last && last !== 'listen') fold(false);
    document.body.dataset.step = kind; document.body.dataset.paper = String(paper); if (paper) $('caption').classList.remove('on'); /* önceki sahnenin sesi sınav kâğıdında kalmasın */ document.body.classList.toggle('calc', ['read', 'density', 'blabel'].includes(kind) || !!s.quiz);
    work.replaceChildren(); hot.replaceChildren(); $('tools').replaceChildren(); $('mebbox').hidden = true;
    $('feedback').textContent = speech(s, q);
    $('guide').className = s.err ? 'warn' : ['observe', 'port', 'done'].includes(kind) ? 'ok' : '';
    if (last) $('feedback').dataset.gaConfirmed = last; else delete $('feedback').dataset.gaConfirmed;
    $('progress').textContent = t('count', { level: levelName(s.li), n: Math.min(s.ti + 1, s.queue.length), of: s.queue.length });
    $('sample').textContent = s.done ? t('doneTitle') : s.port ? levelName(s.li) : q.name;
    $('goal').textContent = s.done ? t('doneGoal') : s.port || paper ? '' : q.cue;
    $('mapOpen').textContent = t('map') + (s.done ? '' : ' · ' + (R.ORDER.indexOf(R.level(s).id) + 1) + '/' + R.ORDER.length);
    document.body.dataset.fresh = String(R.level(s).fresh && !s.done);
    if (s.done) ending(s); else if (s.port) port(s); else if (s.quiz) quizPanel(s); else if (window.SINK_JOBS.JOBS[q.kind]) { if (kind === 'observe') jobUI.observe(s, q); else jobUI.steps[kind](s, q); } else if (R.level(s).fresh) workshopSteps[kind](s, q); else { steps[kind](s, q); if (['pick', 'weigh', 'immerse', 'freeze', 'release', 'winter', 'claim', 'observe'].includes(kind) && !paper) logbook(s, kind === 'observe' && q.kind !== 'taka' ? q : null); }
    if (!s.done) { if (legal('hint')) btn($('tools'), 'hint', t('hint')); btn($('tools'), 'listen', t('listen')); }
    document.body.dataset.meb = String(!s.done && !s.port && q.kind === 'meb');
    sheet.hidden = !paper; if (!paper) sheet.replaceChildren(); // gizli kâğıdın düğmeleri sayfada kalmasın
    if (paper) window.SINK_SHEET.render(sheet, { q, s, t, exam: R.exam(s), button: btn });
    if (view) view.update(s); else fallback();
    place();
  }

  // ---- 2B yedek: WebGL yoksa aynı düzen sade çizimle sürer
  function fallback() {
    const c = $('stage'), g = c.getContext('2d'), s = K.S, q = R.task(s), dark = '#10364b';
    c.width = 1200; c.height = 760;
    const box = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
    if (R.level(s).fresh && !s.done && !s.port) { // tezgâh: çizim dünyanın kendi ölçüsünde, düğmelerle aynı yerlerde
      const W = c.width = world.clientWidth, H = c.height = world.clientHeight;
      box(0, 0, W, H, '#86dfe6'); box(0, H - 135, W, 135, '#e79a5c'); box(0, H - 135, W, 8, '#c67a41');
      window.SINK_2D({ g, W, H, s, q, R });
      return;
    }
    box(0, 0, 1200, 760, s.done ? '#1c3557' : '#86dfe6'); box(0, 470, 1200, 290, '#e79a5c'); box(0, 470, 1200, 12, '#c67a41');
    if (R.level(s).fresh && !s.done) return;
    // L02/L04: cisim ve aynı hacimdeki su, terazinin iki kefesinde
    const pans = R.seqOf(s).includes('match') && ['match', 'verdict'].includes(s.step) && !s.port;
    const tilt = s.step === 'balance' ? Math.max(-1, Math.min(1, (R.sum(s.blocks) - q.m) / 40)) * 26 : 0;
    const balance = () => {
      if (!pans) {
        box(268, 250, 14, 200, dark); g.strokeStyle = '#ffb321'; g.lineWidth = 14; g.beginPath(); g.moveTo(170, 255 - tilt); g.lineTo(380, 255 + tilt); g.stroke();
        for (const [x, y] of [[170, 255 - tilt], [380, 255 + tilt]]) { g.strokeStyle = dark; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 45, y + 95); g.moveTo(x, y); g.lineTo(x + 45, y + 95); g.stroke(); box(x - 52, y + 95, 104, 12, '#ffb321'); }
        return;
      }
      const gap = s.step === 'verdict' ? q.v - q.m : 0, lean = gap ? Math.sign(gap) * 30 : 0, cup = s.step === 'verdict' ? q.v : R.sum(s.job.cup || []);
      box(268, 250, 14, 200, dark); g.strokeStyle = '#ffb321'; g.lineWidth = 14; g.beginPath(); g.moveTo(150, 260 - lean); g.lineTo(400, 260 + lean); g.stroke();
      for (const [x, y] of [[150, 260 - lean], [400, 260 + lean]]) { g.strokeStyle = dark; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 55, y + 105); g.moveTo(x, y); g.lineTo(x + 55, y + 105); g.stroke(); box(x - 62, y + 105, 124, 12, '#ffb321'); }
      g.beginPath(); g.ellipse(150, 260 - lean + 82, 38, 23, 0, 0, 7); g.fillStyle = '#fa9b37'; g.fill(); g.strokeStyle = dark; g.stroke();
      box(372, 260 + lean + 105 - cup * .55, 56, cup * .55, '#1f8fd0'); g.strokeRect(372, 260 + lean + 25, 56, 80);
    };
    balance();
    if (pans && s.step === 'verdict') { g.fillStyle = dark; g.font = 'bold 27px system-ui'; g.fillText(q.name, 60, 60); return; }
    // dereceli silindir
    const read = SEQAFTER(s, R.seqOf(s).includes('match') ? 'match' : 'read'), level = q.initial + (read ? q.v : 0), Y = v => 440 - v * 1.35;
    box(620, Y(level), 96, 440 - Y(level), '#37bfe0'); g.strokeStyle = dark; g.lineWidth = 5; g.strokeRect(620, Y(160), 96, 440 - Y(160));
    g.fillStyle = dark; g.font = 'bold 19px system-ui'; for (let v = 0; v <= 160; v += 10) { g.fillRect(620, Y(v) - 1, v % 20 ? 14 : 26, 3); if (v % 20 === 0) g.fillText(v, 578, Y(v) + 6); }
    if (q.initial) box(612, Y(q.initial) - 2, 112, 5, '#d8402b');
    // tank
    box(830, 300, 270, 330, '#1f9ccb'); box(826, 296, 278, 8, '#eaffff'); g.strokeRect(830, 240, 270, 390);
    const deep = { float: 300, stay: 455, sink: 600 };
    const at = { pick: [140, 640], freeze: [470, 420], weigh: [965, 210], balance: [170, 335 - tilt], immerse: [170, 335], read: [668, 420], release: [965, 455], shape: [470, 420] }[s.step]
      || (s.step === 'observe' || s.step === 'winter' ? [965, deep[q.kind === 'taka' ? 'float' : q.result]] : [965, 210]);
    const [x, y] = s.trial && s.step !== 'observe' ? [965, deep[s.trial]] : at;
    if (!pans) { g.beginPath(); g.ellipse(x, y, 40, 24, 0, 0, 7); g.fillStyle = '#fa9b37'; g.fill(); g.lineWidth = 5; g.strokeStyle = dark; g.stroke(); } // kefedeyken ikinci kez çizilmez
    if (s.flag && !s.done) { g.fillStyle = '#e0442c'; g.font = 'bold 44px system-ui'; g.fillText('⚑', 846, deep[s.flag] + 14); }
    g.fillStyle = s.done ? '#fff' : dark; g.font = 'bold 27px system-ui'; g.fillText(q.name, 60, 60);
  }
  const SEQAFTER = (s, step) => { const seq = R.seqOf(s); return seq.includes(step) && seq.indexOf(s.step) >= seq.indexOf(step); };

  function resize() { view?.resize(); place(); }
  addEventListener('resize', resize);
  function save() {
    clearTimeout(saveTimer);
    if (bridge.embedded) bridge.emit('save', { snapshot: api.snapshot() });
    else if (!params.has('seed')) try { localStorage.setItem(storeKey, JSON.stringify(api.snapshot())); } catch { /* isteğe bağlı kayıt */ }
  }
  function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 260); }
  function relay() { for (const e of K.S.events) bridge.emit(e.type, e.payload); }
  function refresh() { if (!queued) { queued = true; queueMicrotask(() => { queued = false; render(); }); } }

  function feel(id) {
    const s = K.S, answered = s.events.find(e => e.type === 'attempt');
    if (/^(add|cup|back|weigh|fill|drain)/.test(id)) { sound('clink'); if (id.startsWith('add') && s.step === 'immerse') sound('correct', 420); }
    else if (id === 'pour') sound('pour', 120);
    else if (id === 'immerse') sound('pour', 480);
    else if (/^(release|dunk|launch)$/.test(id)) sound('splash', 120);
    else if (/^(press|pinch|freeze)$/.test(id)) sound('clink');
    else if (id === 'sail' && s.done) sound('level-complete', 900);
    else if (s.port && id === 'next') sound('level-complete', 500);
    else if (id !== 'listen') sound('select');
    if (answered && !R.exam(s)) sound(answered.payload.correct ? 'correct' : 'try-again', /^(dunk|launch)$/.test(id) ? 1100 : 90);
  }
  K.on((ev, a) => {
    last = ev === 'step' ? a.id : '';
    if (R.task(K.S).kind === 'meb' && !K.S.port) bridge.mebSkip?.();
    if (ev === 'step' && /^meb-/.test(a.id)) { const q = R.task(K.S), x = K.S.job.given; void bridge.mebSave?.(q.mebId, x, x === q.answer); }
    if (ev === 'step' || (ev === 'reset' && window.__SINK__)) { relay(); saveSoon(); if (last) feel(last); }
    if (last !== 'listen') window.speechSynthesis?.cancel();
    refresh();
    if (last === 'listen') queueMicrotask(read);
  });
  api.structureWitness = () => { const seed = K.S.seed; return { version: 1, fill: 'G06-02-17', routes: [{ seed, actions: R.solve(R.init(seed)) }] }; };
  function restore(old) { const s = R.migrate(old); if (s) { api.restore(s); K.S.events = []; } }
  const levelIndex = id => R.LEVELS.findIndex(l => l.id === id);
  bridge.on('init', p => { setMute(!!p.muted); if (p.savedSnapshot) restore(p.savedSnapshot); const i = levelIndex(p.startLevelId); if (i >= 0) openLevel(i); });
  bridge.on('start', p => { const i = levelIndex(p.levelId); if (i >= 0) openLevel(i); });
  bridge.on('set_muted', p => setMute(p.muted));
  bridge.on('pause', () => { paused = true; view?.stop(true); audio.setMuted(true); save(); });
  bridge.on('resume', () => { paused = false; view?.stop(false); audio.setMuted(muted); });
  addEventListener('pagehide', save);
  window.__GA__ = api;
  api.reset(Number(params.get('seed')) || 1);
  if (!bridge.embedded && !params.has('seed')) try { restore(JSON.parse(localStorage.getItem(storeKey))); } catch { /* geçerli kayıt yok */ }
  fold(false); render();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.ORDER });
  bridge.emit('level_started', { levelId: R.level(K.S).id, phase: R.stage(K.S) });
  function backup(why) {
    loading = false; document.documentElement.removeAttribute('data-loading');
    view?.dispose(); view = null; $('stage').hidden = false; $('center').hidden = true;
    document.documentElement.dataset.view = '2d'; document.documentElement.dataset.reason = String(why); render();
  }
  window.__SINK__ = { stats: () => view?.stats(), specimen: () => view?.specimen(), grab: () => view?.grab(), carryPoint: id => view?.carryPoint(id), openLevel };
  window.__VIEW3D__ = { camera: () => view?.camera() };
  if (params.get('view') === '2d') backup('2d');
  else try {
    const m = await import('./view3d.js');
    view = await m.create(world, reduced, () => backup('context-lost'), act, place);
    loading = false; document.documentElement.removeAttribute('data-loading');
    $('stage').hidden = true; document.documentElement.dataset.view = '3d'; view.stop(paused); refresh();
  } catch (e) { backup(e); }
})();
