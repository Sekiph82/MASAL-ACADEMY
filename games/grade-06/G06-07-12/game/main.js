// Mini Oyun Stüdyosu (G06-07-12) — görünüm: Blockly düzenleyicisi, mini oyun ekranı, ses makası, film şeridi.
(async function () {
  'use strict';
  const t = await window.GAI18n;
  const R = window.GAME_RULES, K = window.GAKernel(R), V = window.StudioView, B = window.Blockly;
  const bridge = window.MasalBridge || { emit() {}, on() {} };
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const SAVE = 'masal.G06-07-12.kayit', PREF = 'masal.G06-07-12.ses';
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı: oyun sürer */ } };
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== false && v !== undefined) e.setAttribute(k, v === true ? '' : v);
    e.append(...kids); return e;
  };
  const S = () => K.S;
  const CUSTOMERS = ['rifki', 'nevin', 'pitir'];
  const ALL = R.LEVELS.flatMap((l) => l.tasks);
  const custOf = () => CUSTOMERS[(R.LEVELS.slice(0, S().li).reduce((n, l) => n + l.tasks.length, 0) + S().ti) % 3];
  const step = (id) => K.api.step(id);

  // ------------------------------------------------------------ ses
  let muted = params.has('mute') || !!read(PREF), ac = null;
  const audio = () => { if (muted) return null; try { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; } };
  function tone(f0, f1, dur, type = 'sine', vol = 0.16, delay = 0) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), at = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    o.connect(g).connect(a.destination); o.start(at); o.stop(at + dur + 0.02);
  }
  let lastSound = 0;
  const SFX = {
    boing: () => tone(160, 620, 0.22, 'triangle', 0.22), pling: () => tone(990, 1480, 0.14), jump: () => tone(280, 520, 0.1, 'square', 0.05),
    score: () => tone(660, 990, 0.12, 'square', 0.06), turn: () => tone(240, 180, 0.08, 'triangle'), door: () => tone(300, 900, 0.3), plank: () => tone(140, 90, 0.08, 'square', 0.1),
    cough: () => { tone(120, 60, 0.12, 'sawtooth', 0.2); tone(100, 55, 0.14, 'sawtooth', 0.2, 0.18); },
    ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.16, i * 0.09)), no: () => { tone(300, 220, 0.18, 'triangle'); tone(220, 140, 0.3, 'triangle', 0.16, 0.18); },
  };
  function playEvents(sim) {
    for (const e of sim.events) {
      if (e.startsWith('sound_')) { if (sim.n - lastSound > 3 || sim.n < lastSound) { SFX[e.slice(6)](); lastSound = sim.n; } }
      else SFX[e === 'sockjump' ? 'jump' : e]?.();
    }
  }
  const muteBtn = $('mute');
  function syncMute() { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = (muted ? '🔇 ' : '🔊 ') + t(muted ? 'ui.soundOff' : 'ui.soundOn'); if (muted && ac) { ac.close(); ac = null; } }
  muteBtn.addEventListener('click', () => { muted = !muted; write(PREF, muted); syncMute(); });

  // ------------------------------------------------------------ Blockly
  const COLOURS = { hat: '#c4483a', jump: '#1f8f86', turn: '#1f8f86', score: '#b7791f', remove_star: '#b7791f', open_door: '#8a5a2b', plank: '#8a5a2b', sound_boing: '#7a4bb5', sound_pling: '#7a4bb5', repeat: '#2f7d46', if: '#2b62b8' };
  const hatType = (k) => k;
  const label = (k, n) => t(`block.${k}`, { n });
  for (const k of R.HATS) B.Blocks[hatType(k)] = { init() { this.appendDummyInput().appendField(label(k)); this.appendStatementInput('DO'); this.setColour(COLOURS.hat); this.hat = 'cap'; this.setDeletable(false); this.setMovable(false); } };
  for (const k of R.KINDS) B.Blocks[k] = {
    init() {
      if (k === 'repeat') { this.n = 2; this.appendDummyInput().appendField(new B.FieldLabelSerializable(label(k, 2)), 'L'); }
      else this.appendDummyInput().appendField(label(k));
      if (R.BOXES.includes(k)) this.appendStatementInput('DO');
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(COLOURS[k] || COLOURS.if);
    },
    setTimes(n) { this.n = n; this.setFieldValue(label(k, n), 'L'); },
    saveExtraState() { return k === 'repeat' ? { n: this.n } : null; },
    loadExtraState(x) { if (x?.n) this.setTimes(x.n); },
  };
  const theme = B.Theme.defineTheme('studio', { base: B.Themes.Zelos, fontStyle: { family: "'Atkinson Hyperlegible Next', sans-serif", weight: '700', size: 13.5 }, startHats: false });
  let ws = null, wsTask = '', building = false, paths = new Map();
  const toolbox = (palette) => ({ kind: 'flyoutToolbox', contents: palette.map((type) => ({ kind: 'block', type, gap: innerHeight < 700 ? 8 : 14 })) });
  function inject() {
    // Blockly 12.3.1 kendi içinde kullanımdan kalkan bu yöntemi çağırıp uyarı basıyor; aynı sonucu veren yeni yola bağlanır.
    B.Workspace.prototype.getAllVariables = function () { return this.getVariableMap().getAllVariables(); };
    const small = innerHeight < 700;
    ws = B.inject($('blockly'), {
      renderer: 'zelos', theme, sounds: false, media: 'vendor/media/', trashcan: false, contextMenu: false, comments: false, collapse: false, disable: false,
      toolbox: toolbox(R.TASKS.zipla.palette), move: { scrollbars: false, drag: false, wheel: false }, zoom: { startScale: 1 },
    });
    B.config.snapRadius = 60; B.config.connectingSnapRadius = 80;
    ws.addChangeListener((e) => {
      if (building || e.isUiEvent) return;
      queueMicrotask(pull);
    });
  }
  // Blok ağacı ↔ kural programı
  const readList = (b) => { const out = []; for (; b; b = b.getNextBlock()) out.push({ k: b.type, ...(b.type === 'repeat' ? { n: b.n } : {}), ...(R.BOXES.includes(b.type) ? { body: readList(b.getInputTargetBlock('DO')) } : {}) }); return out; };
  const readProg = () => Object.fromEntries(R.task(S()).hats.map((k) => [k, readList(ws.getBlockById(k)?.getInputTargetBlock('DO'))]));
  function pull() {
    if (!ws || ws.isDragging() || R.task(S()).type !== 'code') return;
    // Boşta bırakılan blok: bir başlığın üstüne ya da yakınına bırakıldıysa sonuna takılır, değilse rafa döner.
    const hats = R.task(S()).hats.map((k) => ws.getBlockById(k)).filter(Boolean);
    const loose = ws.getTopBlocks(false).filter((b) => !R.HATS.includes(b.type));
    const prog = readProg();
    for (const b of loose) {
      const p = b.getRelativeToSurfaceXY();
      const hat = hats.find((x) => { const r = x.getBoundingRectangle(); return p.x > r.left - 90 && p.x < r.right + 60 && p.y > r.top - 40 && p.y < r.bottom + 12; });
      if (hat) prog[hat.id].push(...readList(b));
    }
    const snap = K.api.snapshot();
    const changed = R.setProgram(snap, prog);
    if (changed) K.api.restore(snap);
    if (loose.length) wsTask = '';
    if (changed) onEdit();
    render();
  }
  const canon = (p) => JSON.stringify(Object.keys(p).sort().map((k) => [k, p[k]]));
  function build() {
    const s = S(), task = R.task(s), key = R.keyOf(s) + s.li;
    const fresh = key !== wsTask;
    if (!fresh && canon(readProg()) === canon(s.prog)) return decorate();
    building = true; B.Events.disable();
    try {
      if (fresh) ws.updateToolbox(toolbox(task.palette));
      ws.clear(); wsTask = key;
      const make = (type) => { const b = ws.newBlock(type, R.HATS.includes(type) ? type : undefined); b.initSvg(); return b; };
      const attach = (conn, list) => { for (const node of list) { const b = make(node.k); if (node.k === 'repeat') b.setTimes(node.n); b.render(); conn.connect(b.previousConnection); if (node.body) attach(b.getInput('DO').connection, node.body); conn = b.nextConnection; } };
      for (const k of task.hats) {
        const hat = make(k); hat.render(); attach(hat.getInput('DO').connection, s.prog[k]);
      }
      ws.render();
    } finally { B.Events.enable(); building = false; }
    B.svgResize(ws);
    decorate();
  }
  /** Başlıkları alt alta dizer; sığmayan yeni sütuna geçer (kısa ekranda hiçbiri kesilmesin). */
  function layout() {
    if (ws.isDragging()) return;
    const room = ws.getMetrics().viewHeight / ws.scale, gap = innerHeight < 700 ? 20 : 36;
    let x = 8, y = 28, wide = 0;
    B.Events.disable();
    try {
      for (const k of R.task(S()).hats) {
        const hat = ws.getBlockById(k); if (!hat) continue;
        const { width, height } = hat.getHeightWidth();
        if (y > 28 && y + height > room) { x += wide + 10; y = 28; wide = 0; }
        const p = hat.getRelativeToSurfaceXY(); hat.moveBy(x - p.x, y - p.y);
        y += height + gap; wide = Math.max(wide, width);
      }
    } finally { B.Events.enable(); }
  }
  /** Eylem kimliğini bloğa yazar. İçi boşluklu blokta hedef üst şerittir; ortadaki boşluk ya da çocuk blok onu örtmesin. */
  function mark(b, id) {
    const g = b.getSvgRoot();
    let target = g;
    if (b.getInput('DO')) {
      g.removeAttribute('data-ga-action');
      target = g.querySelector(':scope > rect.hit') || g.insertBefore(document.createElementNS('http://www.w3.org/2000/svg', 'rect'), g.querySelector(':scope > g.blocklyDraggable'));
      for (const [k, v] of Object.entries({ class: 'hit', width: Math.max(50, b.width), height: 50, y: R.HATS.includes(b.type) ? -6 : 0, fill: 'transparent' })) target.setAttribute(k, String(v));
    }
    if (id) target.setAttribute('data-ga-action', id); else target.removeAttribute('data-ga-action');
  }
  /** Bloklara eylem kimliği verir: dokunarak ekleme (raf) ve seçme (çalışma alanı). */
  function decorate() {
    const s = S(); paths = new Map();
    layout();
    const walk = (b, p) => { paths.set(b, p); let c = b.getInputTargetBlock('DO'), i = 0; for (; c; c = c.getNextBlock()) walk(c, `${p}.${i++}`); };
    for (const k of R.task(s).hats) { const b = ws.getBlockById(k); if (b) walk(b, k); }
    for (const b of ws.getAllBlocks(false)) {
      const g = b.getSvgRoot(), p = paths.get(b);
      g.classList.toggle('picked', p === s.sel);
      const id = p && s.stage === 'work' ? `sel-${p}` : null;
      mark(b, id);
    }
    for (const b of ws.getFlyout().getWorkspace().getTopBlocks(false)) mark(b, s.stage === 'work' ? `add-${b.type}` : null);
    // ilk ekranda tek yönlendirme: önce bozuk oyunu kendin dene (hangi bloğun nereye gideceğini söylemez)
    if (R.keyOf(s) === 'zipla' && s.stage === 'work' && !R.HATS.some((k) => s.prog[k]?.length) && $('cue').hidden) $('play').setAttribute('data-ga-prompt', 'play');
    else $('play').removeAttribute('data-ga-prompt');
  }
  // Dokunma: rafa dokunan blok seçili yere eklenir; çalışma alanında dokunulan blok seçilir.
  let down = null;
  const host = $('blockly');
  // click yerine pointerup: Blockly fare hareketini yakalayıp click olayını yutabiliyor.
  host.addEventListener('pointerdown', (e) => { const el = e.target.closest?.('[data-ga-action]'); down = el && { id: el.getAttribute('data-ga-action'), x: e.clientX, y: e.clientY }; }, true);
  window.addEventListener('pointerup', (e) => {
    const d = down; down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return;
    setTimeout(() => { if (step(d.id) && !d.id.startsWith('sel-')) { onEdit(); SFX.plank(); } }, 0);
  }, true);
  $('del').addEventListener('click', () => { if (step('del')) onEdit(); });
  $('reset').addEventListener('click', () => { if (step('reset')) { soundSig = filmSig = ''; onEdit(); } });

  // ------------------------------------------------------------ mini oyun ekranı
  const canvas = $('stage');
  let sim = null, mode = 'demo', taps = [], tapNow = false, frame = 0, hold = 0, heard = 0;
  function newSim(m) {
    const s = S(), key = R.keyOf(s), task = R.task(s);
    mode = m; hold = 0; lastSound = 0; V.clear();
    const prog = m === 'replay' ? s.delivery.prog : s.prog;
    // ses ve film görevlerinde ekranda hazır bir bölüm oynar
    sim = task.type === 'code' ? R.makeSim(key, prog) : R.makeSim('zipla', { hat_tap: [{ k: 'jump' }] });
    taps = [...(task.type === 'code' ? R.TASKS[key].taps : R.TASKS.zipla.taps)];
    banner();
  }
  function banner() {
    const s = S();
    $('banner').textContent = mode === 'replay' ? t('ui.playing', { name: t(`cust.${custOf()}`) }) : mode === 'demo' ? t('ui.demo') : mode === 'ready' ? `👆 ${t('ui.tapToPlay')}` : sim.end ? t('ui.again') : s.prog && R.task(s).type === 'code' && R.task(s).hats.includes('hat_tap') ? t('ui.tapJump') : '';
  }
  function tick() {
    if (!sim) return;
    frame++;
    if (mode !== 'ready' && !sim.end) {
      let tap = tapNow; tapNow = false;
      if (mode !== 'yours' && sim.hero && taps.length && sim.hero.x >= taps[0]) { taps.shift(); tap = true; hold = 0; }
      R.stepSim(sim, tap); V.events(sim);
      if (mode !== 'demo') playEvents(sim);
      if (R.task(S()).type === 'trim' && sim.events.includes('jump') && mode !== 'demo') heard = frame;
      if (sim.end) banner();
    } else if (sim.end) {
      hold++;
      if (mode === 'demo' && hold > 45) newSim('demo');
      if (mode === 'replay' && hold > 24) verdict();
    }
    // kırpılmamış sesin gecikmesi ekranda da görülür
    if (heard && R.task(S()).type === 'trim') {
      const wait = Math.max(0, 3 - S().trim[0]) * 5;
      if (frame === heard + wait) { V.events({ events: ['sound_boing'], hero: sim.hero }); SFX.boing(); if (S().trim[1] > 7) SFX.cough(); heard = 0; }
    }
    V.draw(canvas, sim, frame, { finger: (mode === 'demo' || mode === 'replay') && sim.tr.taps && frame % 30 < 15 });
  }
  $('screen').addEventListener('pointerdown', (e) => {
    e.preventDefault(); audio();
    if (mode === 'replay') { while (sim && !sim.end) R.stepSim(sim, sim.hero && taps.length && sim.hero.x >= taps[0] ? !!taps.shift() : false); hold = 25; return; }
    if (mode === 'ready') { mode = 'yours'; banner(); return; }
    if (mode !== 'yours' || sim.end) { step('play'); newSim('ready'); if (mode === 'ready') { mode = 'yours'; banner(); } return; }
    tapNow = true;
  });
  $('play').addEventListener('click', () => {
    audio();
    if (!step('play')) return;
    $('banner').dataset.gaConfirmed = 'play';
    if (R.keyOf(S()) === 'zipla') { $('cue').hidden = false; $('play').removeAttribute('data-ga-prompt'); }
    const type = R.task(S()).type;
    if (type === 'code') newSim('ready');
    else if (type === 'trim') { playClip(); newSim('replayOwn'); }
    else filmAt = 0;
  });
  function onEdit() {
    if (R.task(S()).type === 'code') newSim('ready');
  }

  // ------------------------------------------------------------ ses makası
  const WAVE = { sus: 'M4 50H96', boing: 'M4 50Q14 4 24 50T44 50T64 50Q74 20 84 50T96 50', oksuruk: 'M4 50L18 14L28 84L40 30L52 70L64 8L76 90L86 40L96 50' };
  let playing = -1;
  function playClip() {
    const s = S(), task = R.task(s); const [a, z] = s.trim; const pane = $('soundpane');
    let at = 0;
    for (let i = a; i < z; i++, at++) setTimeout(() => {
      pane.querySelectorAll('#wave button').forEach((b, j) => b.classList.toggle('now', j === i));
      const piece = task.clip[i];
      if (piece === 'boing' && task.clip[i - 1] !== 'boing') SFX.boing();
      if (piece === 'boing' && i === a && task.clip[i - 1] === 'boing') tone(420, 620, 0.12, 'triangle', 0.2);
      if (piece === 'oksuruk') SFX.cough();
      $('banner').textContent = { sus: '…', boing: '♪ BOİNG', oksuruk: 'ÖHÖ!' }[piece];
    }, at * 180);
    setTimeout(() => { pane.querySelectorAll('#wave button').forEach((b) => b.classList.remove('now')); banner(); }, at * 180 + 200);
  }
  let tool = 'a', soundSig = '';
  function soundView(s) {
    const pane = $('soundpane'), task = R.task(s), [a, z] = s.trim;
    const sig = `${a},${z},${tool},${s.stage}`; if (sig === soundSig && pane.childElementCount) return; soundSig = sig;
    const toolBtn = (k, key) => { const b = h('button', { type: 'button', 'aria-pressed': String(tool === k) }, `✂ ${t(key)}`); b.onclick = () => { tool = k; soundView(S()); }; return b; };
    const wave = h('div', { id: 'wave', 'data-ga-world-surface': '' });
    task.clip.forEach((piece, i) => {
      const id = tool === 'a' ? `bas-${i}` : `son-${i + 1}`;
      const b = h('button', { type: 'button', 'data-ga-action': id, class: i >= a && i < z ? 'keep' : '', 'aria-label': t('ui.piece', { n: i + 1 }) });
      b.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${WAVE[piece]}" vector-effect="non-scaling-stroke"/></svg>`;
      b.onclick = () => { if (step(id)) SFX.plank(); };
      wave.append(b);
    });
    pane.replaceChildren(h('h2', { class: 'pane-title' }, t('ui.wave')), h('p', { class: 'pane-help' }, t('ui.trimHelp')), h('div', { class: 'tools-row' }, toolBtn('a', 'ui.startCut'), toolBtn('z', 'ui.endCut')), wave);
  }

  // ------------------------------------------------------------ film şeridi
  let filmSig = '', filmAt = 0;
  const frameSrc = (f) => `assets/${f === 'keci' ? 'rifki-no' : f}.webp`;
  function filmView(s) {
    const pane = $('filmpane');
    const sig = JSON.stringify([s.film, s.sel, s.cut.length, s.stage]); if (sig === filmSig && pane.childElementCount) return; filmSig = sig;
    const strip = h('div', { id: 'strip', 'data-ga-world-surface': '' });
    s.film.forEach((f, i) => {
      const b = h('button', { type: 'button', 'data-ga-action': `kare-${i}`, 'aria-pressed': String(s.sel === i) }, h('img', { src: frameSrc(f), alt: '' }), h('small', {}, t('ui.frame', { n: i + 1 })));
      b.onclick = () => step(`kare-${i}`); strip.append(b);
    });
    const act = (id, key) => { const b = h('button', { type: 'button', 'data-ga-action': id }, t(key)); b.disabled = !K.api.legalActions().some((a) => a.id === id); b.onclick = () => { if (step(id)) SFX.plank(); }; return b; };
    pane.replaceChildren(h('h2', { class: 'pane-title' }, t('ui.strip')), h('div', { id: 'preview', 'data-ga-world-surface': '' }, h('img', { id: 'screenFilm', src: frameSrc(s.film[0] || 'f1'), alt: '' })), strip,
      h('div', { class: 'tools-row' }, act('sola', 'ui.left'), act('saga', 'ui.right'), act('kes', 'ui.cut'), act('geri', 'ui.restore')), h('p', { class: 'pane-help' }, t('ui.filmHelp')));
  }
  setInterval(() => { const s = S(); if (s?.film && R.task(s).type === 'film') { const img = document.getElementById('screenFilm'); if (img && s.film.length) img.src = frameSrc(s.film[filmAt++ % s.film.length]); } }, 420);

  // ------------------------------------------------------------ teslim ve yargı
  let waiting = false, shown = 0;
  $('deliver').addEventListener('click', () => {
    if (!step('teslim')) return;
    audio(); waiting = true;
    if (R.task(S()).type === 'code') newSim('replay'); else { verdictSoon(); }
    render();
  });
  function verdictSoon() {
    const s = S();
    if (R.keyOf(s) === 'ses') playClip();
    filmAt = 0;
    setTimeout(verdict, params.has('fast') ? 50 : 2400);
  }
  function verdict() {
    if (!waiting) return;
    waiting = false;
    const s = S(); (s.delivery.err ? SFX.no : SFX.ok)();
    if (R.task(s).type === 'code') { mode = 'yours'; hold = 0; banner(); }
    render();
  }
  $('next').addEventListener('click', () => { if (step(S().li + 1 >= R.LEVELS.length && S().stage === 'end' ? 'finish' : 'next')) render(); });
  $('hint').addEventListener('click', () => step('hint'));

  // ------------------------------------------------------------ genel çizim
  let taskSig = '';
  function render() {
    const s = S(); if (!s) return;
    if (ws?.isDragging()) return;
    const task = R.task(s), key = R.keyOf(s), legal = new Set(K.api.legalActions().map((a) => a.id));
    const sig = `${s.li}.${key}.${s.visit[s.li] || 0}`;
    const fresh = sig !== taskSig;
    if (fresh) { taskSig = sig; soundSig = filmSig = ''; tool = 'a'; waiting = false; heard = 0; }
    $('codepane').hidden = task.type !== 'code';
    $('soundpane').hidden = task.type !== 'trim';
    $('filmpane').hidden = task.type !== 'film';
    $('play').textContent = t(task.type === 'trim' ? 'ui.listen' : task.type === 'film' ? 'ui.run' : 'ui.play');
    if (task.type === 'code') { build(); $('capacity').textContent = t('ui.blocks', { n: R.MAX_BLOCKS - R.count(s.prog) }); }
    if (task.type === 'trim') soundView(s);
    if (task.type === 'film') filmView(s);
    if (fresh) newSim('demo');
    // tekrarla sayısı
    const at = task.type === 'code' && s.sel && R.nodeAt(s, s.sel);
    const rep = at && at.node?.k === 'repeat' ? at.node : null;
    $('times').hidden = !rep || s.stage !== 'work';
    $('codebar').style.visibility = s.stage === 'work' ? '' : 'hidden';
    if (R.keyOf(s) !== 'zipla') $('cue').hidden = true;
    if (rep) $('times').replaceChildren(t('ui.times'), ...R.TIMES.map((n) => { const b = h('button', { type: 'button', 'data-ga-action': `times-${n}`, 'aria-pressed': String(rep.n === n) }, String(n)); b.onclick = () => { if (step(`times-${n}`)) { onEdit(); render(); } }; return b; }));
    $('capacity').hidden = !!rep;
    $('del').disabled = !legal.has('del');
    $('reset').disabled = !legal.has('reset');
    // üst çubuk
    $('chapter').textContent = `${s.li + 1}/${R.LEVELS.length} · ${t(R.LEVELS[s.li].title)}`;
    const doneBefore = R.LEVELS.slice(0, s.li).reduce((n, l) => n + l.tasks.length, 0) + s.ti;
    $('dots').replaceChildren(...ALL.map((_, i) => h('li', { class: `${i < doneBefore || (i === doneBefore && s.stage !== 'work' && !waiting) ? 'done' : i === doneBefore ? 'on' : ''}${i === 4 || i === 6 ? ' gap' : ''}` })));
    $('hint').disabled = !legal.has('hint');
    // müşteri
    const who = custOf(), err = !waiting && s.fb?.err, ok = !waiting && s.stage !== 'work';
    $('face').src = `assets/${who}${ok ? '' : '-no'}.webp`;
    $('who').textContent = t(`cust.${who}`);
    $('ask').textContent = t(`task.${key}.ask`);
    const fb = $('feedback');
    const text = waiting ? '' : s.fb?.hint ? t(`hint.${key}.${Math.min(s.fb.hint, key in { zipla: 1, yildiz: 1, corap: 1, kopru: 1, ses: 1, film: 1 } ? 2 : 1)}`) : s.fb?.err ? t(`err.${s.fb.err}`) : s.fb ? t(`ok.${key}`) : '';
    fb.hidden = !text; fb.textContent = text; fb.className = s.fb?.hint ? 'hint' : s.fb?.err ? '' : 'ok'; fb.dataset.gaConfirmed = text ? 'teslim' : '';
    $('ask').hidden = !!text && innerHeight < 700;
    // düğmeler
    $('play').hidden = ok;
    $('deliver').hidden = ok;
    $('deliver').disabled = !legal.has('teslim') || waiting;
    $('next').hidden = !(ok && s.stage === 'solved');
    $('next').textContent = t('ui.next');
    card(s);
  }
  function card(s) {
    const el = $('card');
    // bölüm kartı açıkken altındaki araçlar görünmez (dokunulamaz, okunmaz)
    const open = !waiting && (s.stage === 'end' || !!s.done);
    for (const id of ['codepane', 'soundpane', 'filmpane']) $(id).style.visibility = open ? 'hidden' : '';
    if (!open) { el.hidden = true; return; }
    const btn = (id, key, cls) => { const b = h('button', { type: 'button', 'data-ga-action': id, class: cls }, t(key)); b.onclick = () => { if (step(id)) render(); }; return b; };
    const faces = h('div', { class: 'faces' }, ...CUSTOMERS.map((c) => h('img', { src: `assets/${c}.webp`, alt: '' })));
    let box;
    if (s.done) box = h('div', {}, faces, h('h2', {}, t('ui.done')), h('p', {}, t('ui.doneText')));
    else {
      const lv = R.LEVELS[s.li], clean = s.tally.independent === s.tally.total;
      box = h('div', {}, faces, h('h2', {}, t('end.title', { title: t(lv.title) })), h('p', {}, t(clean ? 'end.clean' : lv.phase === 'independent' ? 'end.assisted' : 'end.guided')));
      const row = h('div', { class: 'row' });
      if (s.li + 1 < R.LEVELS.length) row.append(btn('next', 'ui.nextLevel'));
      else row.append(btn('finish', 'ui.finish'));
      if (lv.alt && !s.mastered[lv.id]) row.append(btn('retry', 'ui.retry'));
      box.append(row);
    }
    el.replaceChildren(box); el.hidden = false;
  }

  // ------------------------------------------------------------ köprü, kayıt, döngü
  function flush() {
    const s = S(); const evs = s.events || []; s.events = [];
    for (const e of evs) bridge.emit(e.type, e.payload);
  }
  let queued = false, saveTimer = 0;
  K.on((ev) => {
    if (ev === 'step') flush();
    if (queued) return; queued = true;
    queueMicrotask(() => {
      queued = false; render();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { const s = K.api.snapshot(); s.events = []; write(SAVE, { v: 1, s }); bridge.emit('save', { snapshot: s }); }, 260);
    });
  });

  await V.ready;
  inject();
  const seed = Number(params.get('seed')) || 1;
  K.api.reset(seed);
  const restoreSave = (s) => { if (s && typeof s.li === 'number' && s.prog) { K.api.restore(s); return true; } return false; };
  if (!params.has('seed')) restoreSave(read(SAVE)?.s);
  window.__GA__ = K.api;
  syncMute();
  bridge.on('init', (p) => { if (p.muted !== undefined) { muted = !!p.muted; syncMute(); } if (!restoreSave(p.savedSnapshot) && p.startLevelId) { const i = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (i >= 0) { const s = K.api.snapshot(); R.jumpTo(s, i); K.api.restore(s); flush(); } } });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
  let paused = false;
  bridge.on('pause', () => { paused = true; const s = K.api.snapshot(); s.events = []; write(SAVE, { v: 1, s }); bridge.emit('save', { snapshot: s }); });
  bridge.on('resume', () => { paused = false; });
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  flush();
  render();
  setInterval(() => { if (!paused && !document.hidden) tick(); }, 1000 / 30);
  window.addEventListener('resize', () => B.svgResize(ws));
  document.documentElement.dataset.ready = '1';
})();
