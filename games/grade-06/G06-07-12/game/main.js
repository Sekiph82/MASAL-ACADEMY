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
    const custOf = () => R.task(S()).cust;
  const step = (id) => K.api.step(id);
  // Yardımlı ilk buluşma: olay, döngü, koşul.
  const CONCEPT = { zipla: 'coach.olay', kopru: 'coach.dongu', ilkyildiz: 'coach.kosul', ezme: 'coach.ezme', kur3: 'coach.hal', test1: 'coach.test', kart1: 'coach.kart', dans1: 'coach.dans', oneri1: 'coach.oneri', tani1: 'coach.tani' };
  const coded = (task) => task.type === 'code' || task.type === 'build';
  const talk = (key) => R.T(key).talk || key;
  /** Müşterinin cümlesi; yedek işlerde parçalarından kurulur. */
  function askText(key) {
    const task = R.T(key), id = talk(key);
    if (id === 'kurY') {
      const w = task.wants, part = [t(w.hero === 'sock' ? 'kur.sock' : 'kur.turp')];
      part.push(t('kur.crates', { n: w.crates }));
      if (w.stars) part.push(t('kur.stars', { n: w.stars }));
      if (w.high) part.push(t('kur.high', { n: w.high }));
      if (w.pling) part.push(t('kur.pling'));
      part.push(t(w.goal === 'stars' ? 'kur.shut' : 'kur.open'));
      return part.join(' ');
    }
    if (id === 'filmY') return t('task.filmY.ask', { story: t(`film.story.${task.story}`), who: task.who.map((x) => t(`film.who.${x}`)).join(` ${t('film.and')} `) });
    // Robi işlerinde cümle, yargının baktığı isteğin kendisinden kurulur
    if (task.type === 'review') return [t('wish.lead'), ...WISHES.filter((w) => task.want.some((l) => wishKey(l) === w)).map((w) => t(`wish.${w}`)), t('wish.tail')].join(' ');
    return t(`task.${id}.ask`);
  }
  /** Tanıyıcının övgüsü, gerçekten verilen albümden söylenir. */
  function praise(album) {
    const f = R.praiseFacts(album), names = (list) => list.map((id) => t(`item.${id}`)).join(', ');
    return [t('praise.ok'), t('praise.yes', { n: names(f.yes) }), ...(f.no.length ? [t('praise.no', { n: names(f.no) })] : []), ...(f.colours > 1 ? [t('praise.colours', { n: f.colours })] : [])].join(' ');
  }
  const wishKey = (l) => `${l.hat.slice(4)}_${l.k}${l.cond ? `_${l.cond.slice(3)}` : ''}`;
  const WISHES = ['start_sound_boing', 'tap_jump_ground', 'star_score', 'star_remove_star', 'star_sound_pling', 'star_open_door_score3', 'star_save_nick'];
  // Düğmeler parmak kalkınca çalışır (sürüklemeden hemen sonraki dokunuşta tarayıcı "click" üretmeyebiliyor).
  // Klavye ve programla tıklama (detail 0) "click" ile gelir; böylece bir dokunuş iki kez sayılmaz.
  function press(el, fn) {
    let at = null;
    el.addEventListener('pointerdown', (e) => { at = e.pointerId; });
    el.addEventListener('pointercancel', () => { at = null; });
    el.addEventListener('pointerup', (e) => {
      const mine = at === e.pointerId; at = null;
      const r = el.getBoundingClientRect();
      if (mine && !el.disabled && e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8) fn();
    });
    el.addEventListener('click', (e) => { if (e.detail === 0 && !el.disabled) fn(); });
  }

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
  press(muteBtn, () => { muted = !muted; write(PREF, muted); syncMute(); });

  // ------------------------------------------------------------ Blockly
  const COLOURS = { hat: '#c4483a', call: '#c4483a', ask_name: '#7a4bb5', jump: '#1f8f86', turn: '#1f8f86', score: '#b7791f', remove_star: '#b7791f', open_door: '#8a5a2b', plank: '#8a5a2b', squash: '#1f8f86', push: '#1f8f86', sound_boing: '#7a4bb5', sound_pling: '#7a4bb5', repeat: '#2f7d46', if: '#2b62b8' };
  const hatType = (k) => k;
  const label = (k, n) => t(`block.${k}`, { n });
  for (const k of R.HATS) B.Blocks[hatType(k)] = { init() { this.appendDummyInput().appendField(label(k)); this.appendStatementInput('DO'); this.setColour(k === 'hat_fn' ? '#2f7d46' : COLOURS.hat); this.hat = 'cap'; this.setDeletable(false); this.setMovable(false); } };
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
  const toolbox = (palette) => ({ kind: 'flyoutToolbox', contents: palette.map((type) => ({ kind: 'block', type, gap: innerHeight < 700 ? (palette.length > 5 ? 2 : 8) : 14 })) });
  function inject() {
    // Blockly 12.3.1 kendi içinde kullanımdan kalkan bu yöntemi çağırıp uyarı basıyor; aynı sonucu veren yeni yola bağlanır.
    B.Workspace.prototype.getAllVariables = function () { return this.getVariableMap().getAllVariables(); };
    const small = innerHeight < 700;
    ws = B.inject($('blockly'), {
      renderer: 'zelos', theme, sounds: false, media: 'vendor/media/', trashcan: false, contextMenu: false, comments: false, collapse: false, disable: false,
      toolbox: toolbox(R.TASKS.zipla.palette), move: { scrollbars: false, drag: false, wheel: false }, zoom: { startScale: innerHeight < 700 ? 0.96 : 1 },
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
    if (!ws || ws.isDragging() || !coded(R.task(S()))) return;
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
    const room = ws.getMetrics().viewHeight / ws.scale, gap = innerHeight < 700 ? 8 : 36;
    let x = innerHeight < 700 ? 2 : 8, y = 18, wide = 0;
    B.Events.disable();
    try {
      for (const k of R.task(S()).hats) {
        const hat = ws.getBlockById(k); if (!hat) continue;
        const { width, height } = hat.getHeightWidth();
        if (y > 18 && y + height > room) { x += wide + (innerHeight < 700 ? 2 : 10); y = 18; wide = 0; }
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
    const s = S(), open = s.stage === 'work' && s.found; paths = new Map();
    B.svgResize(ws); layout();
    const walk = (b, p) => { paths.set(b, p); let c = b.getInputTargetBlock('DO'), i = 0; for (; c; c = c.getNextBlock()) walk(c, `${p}.${i++}`); };
    for (const k of R.task(s).hats) { const b = ws.getBlockById(k); if (b) walk(b, k); }
    for (const b of ws.getAllBlocks(false)) {
      const g = b.getSvgRoot(), p = paths.get(b);
      g.classList.toggle('picked', open && p === s.sel);
      mark(b, p && open ? `sel-${p}` : null);
    }
    for (const b of ws.getFlyout().getWorkspace().getTopBlocks(false)) mark(b, open ? `add-${b.type}` : null);
    $('boxTag').style.width = `${Math.round(ws.getFlyout().getWidth())}px`;
    guide();
  }
  /** Yardımlı ilk buluşmada ya da iki başarısız teslimden sonra sıradaki doğru yer parlar. */
  function guide() {
    for (const e of document.querySelectorAll('.guide')) e.classList.remove('guide');
    const s = S(), key = R.keyOf(s);
    if (s.done || s.stage !== 'work' || !s.found || !(s.help || (CONCEPT[key] && key !== 'dans1' && !s.solved[key]))) return;
    // yanıtı değil, soruyu ve çalışılacak yeri gösterir
    $('ask').classList.add('guide'); $('progTag').classList.add('guide');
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
  press($('del'), () => { if (step('del')) onEdit(); });
  press($('reset'), () => { if (step('reset')) { soundSig = filmSig = ''; onEdit(); } });

  // ------------------------------------------------------------ mini oyun ekranı
  // idle: ilk kare durur · ready: ilk dokunuşu bekler · yours: çocuk oynar · replay: müşteri oynar
  const canvas = $('stage');
  let customer = false; // ekrandaki oynayış müşterinin mi (kutlama yalnız onun başarılı oynayışında)
  // sahnenin önündeki parça rafı kadar oyun yukarı alınır
  const lift = () => ((36 + ($('shelf').hidden ? 0 : $('shelf').offsetHeight + 8)) * 960) / (canvas.clientWidth || 960);
  let lastIds = null, lastBelt = null; // tanıyıcının son denenen albümü
  let sim = null, mode = 'idle', tapping = null, tapNow = false, frame = 0, hold = 0, finger = 0, reel = null, noTap = false;
  const kind = () => R.task(S()).type;
  const bubbleTop = () => ((($('bubble').getBoundingClientRect().bottom - canvas.getBoundingClientRect().top) * 960) / (canvas.clientWidth || 960));
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const want = Math.max(540, Math.round(960 * h / w)); if (canvas.height !== want) canvas.height = want;
  }
  function newSim(m) {
    const s = S(), key = R.keyOf(s), task = R.task(s);
    mode = m; customer = m === 'replay' || m === 'show'; hold = 0; lastSound = 0; finger = 0; reel = null; noTap = false; V.clear();
    // ses görevinde kutusuz pistte turpu sen zıplatır, kendi kestiğin sesi duyarsın
    const replay = m === 'replay';
    const shown = m === 'show' ? R.cardPlan(key, s.card) : null;
    if (coded(task)) sim = R.makeSim(key, replay ? s.delivery.prog : s.prog, task.type === 'build' ? (replay ? s.delivery.build : s.build) : undefined);
    else if (task.type === 'test') sim = R.makeSim(key, task.prog, replay ? s.delivery.build : { items: s.items });
    else if (task.type === 'card') sim = R.makeSim(key, task.prog);
    else if (task.type === 'review') sim = R.makeSim(key, replay ? s.delivery.prog : R.assemble(key, s.edit));
    else { sim = R.makeSim('zipla', { hat_tap: [{ k: 'jump' }] }); sim.crates = []; }
    const plan = m === 'replay' ? s.delivery.plan : null;
    tapping = shown ? R.tapper(shown) : replay ? R.tapper(task.type === 'code' ? task.plans[plan] : task.type === 'trim' || task.type === 'film' ? R.TASKS.zipla.plans[0] : plan) : null;
    if (task.type === 'film' || task.type === 'train') sim = null;
    banner();
  }
  function banner() {
    const s = S();
    $('banner').textContent = mode === 'replay' || mode === 'show' ? t('ui.playing', { name: t(`cust.${custOf()}`) })
      : mode === 'ready' ? `👆 ${t('ui.tapToPlay')}` : mode === 'idle' ? (s.stage === 'work' && s.found && kind() !== 'film' && kind() !== 'train' && !(kind() === 'build' && !(s.build.hero && s.build.goal)) ? t('ui.idle') : '')
      : noTap ? t('ui.tapWhileRunning') : sim?.end && s.stage === 'work' ? t('ui.again') : '';
  }
  /** Çocuk oynayışını gördü: hata yakalandı ya da onarım denendi. */
  function sawIt() { if (step('seen')) SFX.plank(); }
  function tick() {
    const s = S(); if (!s) return;
    fit(); frame++; if (!$('slots').hidden) placeSlots();
    if (kind() === 'film') return filmTick();
    if (kind() === 'train') return beltTick();
    if (!sim) return;
    if ((mode === 'yours' || mode === 'replay' || mode === 'show') && !sim.end) {
      let tap = tapNow; tapNow = false;
      if (mode === 'replay' || mode === 'show') tap = tapping(sim);
      if (tap) finger = 8;
      R.stepSim(sim, tap); V.events(sim, t); playEvents(sim);
      if (kind() === 'trim' && sim.events.includes('jump')) playClip();
      if (mode === 'yours' && s.run) {
        const needs = kind() === 'trim' || R.task(s).needsTap;
        if (sim.end && needs && !sim.taps) { noTap = true; banner(); }
        else if (sim.end || (sim.sock && sim.n >= 150)) sawIt();
      }
      if (sim.end) banner();
    } else if (sim.end && mode === 'replay') { if (++hold > 24) verdict(); }
    else if (sim.end && mode === 'show' && ++hold === 45) { mode = 'idle'; banner(); render(); }
    V.draw(canvas, sim, frame, { cust: custOf(), say: t, lift: lift(), top: bubbleTop(), finger: mode === 'replay' && finger-- > 0, unmet: unmet(s), cheer: customer && !!s.delivery && !s.delivery.err });
  }
  /** Kendi oyununda istek karşılanmadıysa bitiş yazısı bunu da söyler. */
  function unmet(s) {
    if (mode === 'replay' || s.fb?.err) return !!s.delivery?.err;
    const task = R.task(s); if (task.type !== 'build' || task.wants.free) return false;
    const w = task.wants, n = (k) => s.build.slots.filter((x) => x === k).length;
    return s.build.hero !== w.hero || s.build.goal !== w.goal || n('crate') < w.crates || n('star') + n('high') < w.stars + (w.high || 0) || n('high') < (w.high || 0);
  }
  function filmTick() {
    const s = S(), list = reel?.list || s.film;
    let i = 0;
    if (reel) {
      i = Math.floor(reel.n++ / 12);
      if (i >= list.length * reel.loops) { const end = reel.done; reel = null; i = 0; mode = 'idle'; banner(); end(); }
    }
    const at = list.length ? i % list.length : 0;
    V.film(canvas, frameArt(list[at] || 'f1'), `${reel ? '▶ ' : ''}${at + 1}/${list.length}`, custOf(), lift(), bubbleTop());
  }
  // ------------------------------------------------------------ tanıyıcı bandı (oyun ekranında)
  const BELT = 30; // bir ürünün taramadan geçme süresi (kare)
  function beltTick() {
    const s = S(), task = R.task(s), ids = reel?.ids || (s.delivery?.key === R.keyOf(s) && !lastBelt ? Object.keys(R.ITEMS) : lastIds) || R.CHOICES;
    let n = 0;
    if (reel) {
      n = reel.n++;
      if (n >= ids.length * BELT + 24) { const end = reel.done; reel.list = null; const album = reel.album; reel = null; mode = 'idle'; lastBelt = album; lastIds = ids; banner(); end(); render(); return; }
    }
    const album = reel?.album || lastBelt;
    const results = album ? ids.map((id) => R.classify(album, id)) : null;
    const at = reel ? Math.min(ids.length, Math.floor(n / BELT)) : results ? ids.length : 0;
    if (reel && n % BELT === BELT - 8 && at < ids.length) (results[at].yes ? SFX.pling : SFX.plank)();
    V.belt(canvas, { ids, results, at, step: reel ? (n % BELT) / BELT : 1, running: !!reel, cust: custOf(), lift: lift(), top: bubbleTop(), say: t });
  }
  function playBelt() {
    if (!step('play')) return;
    $('banner').dataset.gaConfirmed = 'play';
    mode = 'yours'; reel = { album: { ...S().album }, ids: R.CHOICES, n: 0, done: sawIt };
  }
  function startRun() {
    if (S().stage === 'work' && !S().run && !step('play')) return false;
    newSim('ready'); return true;
  }
  $('screen').addEventListener('pointerdown', (e) => {
    e.preventDefault(); audio();
    if (kind() === 'film') { if (!S().found && !reel) playFilm(); return; }
    if (kind() === 'train') { if (reel) reel.n = 1e6; else if (!S().found) playBelt(); return; }
    if (mode === 'replay' || mode === 'show') { while (sim && !sim.end) R.stepSim(sim, tapping(sim)); hold = mode === 'replay' ? 25 : 44; return; }
    if (mode === 'ready') { mode = 'yours'; banner(); return; }
    if (mode === 'idle' && !S().found) { if (startRun()) $('banner').dataset.gaConfirmed = 'play'; return; }
    if (mode !== 'yours' || sim.end) { if (startRun()) { mode = 'yours'; banner(); } return; }
    tapNow = true;
  });
  function playFilm() {
    if (!step('play')) return;
    $('banner').dataset.gaConfirmed = 'play';
    mode = 'yours'; reel = { list: [...S().film], n: 0, loops: 1, done: sawIt };
  }
  press($('play'), () => {
    audio();
    if (kind() === 'film') return playFilm();
    if (kind() === 'train') return reel ? undefined : playBelt();
    if (startRun()) $('banner').dataset.gaConfirmed = 'play';
  });
  function onEdit() { reel = null; lastBelt = null; newSim('idle'); render(); }

  // ------------------------------------------------------------ ses makası
  const WAVE = { sus: 'M4 50H96', boing: 'M4 50Q14 4 24 50T44 50T64 50Q74 20 84 50T96 50', oksuruk: 'M4 50L18 14L28 84L40 30L52 70L64 8L76 90L86 40L96 50' };
  /** Zıplayınca kesilmiş ses parça parça duyulur ve ekranda görünür: baştaki sessizlik gecikme olur. */
  function playClip() {
    const s = S(), task = R.task(s); const [a, z] = s.trim, run = sim;
    for (let i = a, at = 0; i < z; i++, at++) setTimeout(() => {
      if (sim !== run) return;
      $('shelf').querySelectorAll('#wave button').forEach((b, j) => b.classList.toggle('now', j === i));
      const piece = task.clip[i], head = i === a || task.clip[i - 1] !== piece;
      if (head && piece === 'boing') SFX.boing();
      if (head && piece === 'oksuruk') SFX.cough();
      if (head && run.hero) V.word(run.hero.x + 40, run.hero.y - 130, { sus: '…', boing: '♪ BOİNG', oksuruk: 'ÖHÖ!' }[piece], piece === 'oksuruk' ? '#ff6b57' : '#fff6e6');
    }, at * 160);
    setTimeout(() => $('shelf').querySelectorAll('#wave button').forEach((b) => b.classList.remove('now')), (z - a) * 160 + 120);
  }
  let tool = 'a', soundSig = '';
  function soundView(s) {
    const pane = $('soundpane'), task = R.task(s), [a, z] = s.trim;
    const sig = `${a},${z},${tool},${s.stage},${s.found}`; if (sig === soundSig && pane.childElementCount && $('shelf').childElementCount) return; soundSig = sig;
    const toolBtn = (k, key) => { const b = h('button', { type: 'button', 'aria-pressed': String(tool === k) }, `✂ ${t(key)}`); press(b, () => { tool = k; soundView(S()); }); return b; };
    const wave = h('div', { id: 'wave' });
    task.clip.forEach((piece, i) => {
      const id = tool === 'a' ? `bas-${i}` : `son-${i + 1}`;
      const b = h('button', { type: 'button', 'data-ga-action': s.found ? id : null, class: i >= a && i < z ? 'keep' : '', 'aria-label': t('ui.piece', { n: i + 1 }) });
      b.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${WAVE[piece]}" vector-effect="non-scaling-stroke"/></svg>`;
      press(b, () => { if (step(id)) { SFX.plank(); onEdit(); } });
      wave.append(b);
    });
    const undo = h('button', { type: 'button', 'data-ga-action': s.found ? 'reset' : null }, t('ui.reset'));
    undo.disabled = !K.api.legalActions().some((x) => x.id === 'reset'); press(undo, () => { if (step('reset')) { soundSig = ''; onEdit(); } });
    pane.replaceChildren(h('h2', { class: 'pane-title' }, t('ui.wave')), h('p', { class: 'pane-help' }, t('ui.trimHelp')), h('div', { class: 'tools-row' }, toolBtn('a', 'ui.startCut'), toolBtn('z', 'ui.endCut'), undo), h('img', { class: 'bigface', alt: '' }));
    $('shelf').replaceChildren(wave);
  }

  // ------------------------------------------------------------ film şeridi (film oyun ekranında oynar)
  let filmSig = '';
  const frameSrc = (f) => `assets/${f === 'keci' ? 'rifki-no' : f}.webp`;
  const frameArt = (f) => (f === 'keci' ? 'rifki-no' : f === 'nevin' || f === 'pitir' ? `${f}-no` : f);
  function filmView(s) {
    const pane = $('filmpane');
    const sig = JSON.stringify([s.film, s.sel, s.cut.length, s.stage, s.found]); if (sig === filmSig && pane.childElementCount && $('shelf').childElementCount) return; filmSig = sig;
    const strip = h('div', { id: 'strip' });
    s.film.forEach((f, i) => {
      const b = h('button', { type: 'button', 'data-ga-action': s.found ? `kare-${i}` : null, 'aria-pressed': String(s.sel === i) }, h('img', { src: frameSrc(f), alt: '' }), h('small', {}, t('ui.frame', { n: i + 1 })));
      press(b, () => step(`kare-${i}`)); strip.append(b);
    });
    const act = (id, key) => { const legal = K.api.legalActions().some((a) => a.id === id); const b = h('button', { type: 'button', 'data-ga-action': id }, t(key)); b.disabled = !legal; press(b, () => { if (step(id)) { SFX.plank(); onEdit(); } }); return b; };
    $('shelf').replaceChildren(strip);
    pane.replaceChildren(h('h2', { class: 'pane-title' }, t('ui.strip')),
      h('div', { class: 'tools-row' }, act('sola', 'ui.left'), act('saga', 'ui.right'), act('kes', 'ui.cut'), act('geri', 'ui.restore')), h('p', { class: 'pane-help' }, t('ui.filmHelp')), h('img', { class: 'bigface', alt: '' }));
  }

  // ------------------------------------------------------------ kendi oyunun: kahraman, hedef, sahne
  let buildSig = '';
  function buildView(s) {
    const sig = JSON.stringify([s.build, s.stage]); // seçim bekleyen yer de imzadadır if (sig === buildSig && $('shelf').childElementCount) return; buildSig = sig;
    const chip = (id, key, on) => { const b = h('button', { type: 'button', 'data-ga-action': on ? null : id, 'aria-pressed': String(on) }, t(key)); press(b, () => { if (!on && step(id)) { SFX.plank(); onEdit(); } }); return b; };
    const v = s.build;
    const row = (name, ...kids) => h('div', { class: 'chips' }, h('b', {}, t(name)), ...kids);
    $('shelf').replaceChildren(
      row('ui.hero', chip('hero-turp', 'ui.heroTurp', v.hero === 'turp'), chip('hero-sock', 'ui.heroSock', v.hero === 'sock')),
      row('ui.goal', chip('goal-door', 'ui.goalDoor', v.goal === 'door'), chip('goal-stars', 'ui.goalStars', v.goal === 'stars')),
      row('ui.scene', ...[['crate', 'ui.toolCrate'], ['star', 'ui.toolStar'], ['high', 'ui.toolHigh'], ['none', 'ui.toolNone']].map(([k, key]) => chip(`tool-${k}`, key, v.tool === k))));
    const legal = new Set(K.api.legalActions().map((a) => a.id));
    $('slots').replaceChildren(...R.SLOTS.map((x, i) => {
      const id = `slot-${i}`, b = h('button', { type: 'button', 'data-ga-action': legal.has(id) ? id : null, 'aria-label': t('ui.slot', { n: i + 1 }) }, v.slots[i] ? '' : String(i + 1));
      b.dataset.x = x; b.dataset.kind = v.slots[i] || ''; b.classList.toggle('picked', v.pick === i); press(b, () => { if (step(id)) { SFX.plank(); onEdit(); } }); return b;
    }));
    placeSlots();
  }
  /** Sahnedeki yerler tuvaldeki zeminle aynı noktada durur. */
  function placeSlots() {
    const k = (canvas.clientWidth || 960) / 960;
    for (const b of $('slots').children) { b.style.left = `${Number(b.dataset.x) * k}px`; b.style.top = `${(canvas.height - 540 - lift() + (b.dataset.kind === 'high' ? 312 : 412)) * k}px`; }
  }

  // ------------------------------------------------------------ oyuncu testi ve oyun kartı
  let infoSig = '';
  function infoView(s, task) {
    const sig = JSON.stringify([s.li, s.ti, s.items, s.pick, s.card, s.watched, s.edit, s.row, s.album, lastBelt, s.stage, s.found, s.delivery?.n, waiting]);
    if (sig === infoSig && $('infopane').childElementCount) return; infoSig = sig;
    const legal = new Set(K.api.legalActions().map((a) => a.id));
    const btn = (id, label, on, cls) => { const b = h('button', { type: 'button', 'data-ga-action': legal.has(id) ? id : null, 'aria-pressed': String(!!on), class: cls }, label); b.disabled = !on && !legal.has(id); press(b, () => { if (step(id)) { SFX.plank(); onEdit(); } }); return b; };
    const reset = h('button', { type: 'button', 'data-ga-action': legal.has('reset') ? 'reset' : null }, t('ui.reset'));
    reset.disabled = !legal.has('reset'); press(reset, () => { if (step('reset')) { infoSig = ''; onEdit(); } });
    const pane = $('infopane');
    if (task.type === 'test') {
      // rapor: son teslim edilen (yoksa ilk) sahnede oyuncuların ne yaşadığı; taşıma sırasında canlı ön gösterim yoktur
      const items = !waiting && s.delivery?.key === R.keyOf(s) ? s.delivery.build.items : task.items;
      const report = s.found ? R.testRun(R.keyOf(s), items).map((r, i) => h('li', {}, h('b', {}, t(`tester.${i}`)), ` ${r.ok ? t('tester.done') : t('tester.fell', { n: r.at })}`)) : [];
      pane.replaceChildren(h('h2', { class: 'pane-title' }, t('ui.testers')), h('ul', { class: 'report' }, ...report), h('p', { class: 'pane-help' }, t('ui.testHelp')), h('div', { class: 'tools-row' }, reset), h('img', { class: 'bigface', alt: '' }));
      $('shelf').replaceChildren();
      $('slots').replaceChildren(...R.SPOTS.map((x, i) => {
        const b = btn(`yer-${i}`, s.items[i] ? '' : String(i + 1), false);
        b.setAttribute('aria-label', t('ui.slot', { n: i + 1 })); b.disabled = false;
        b.dataset.x = x; b.dataset.kind = s.items[i] || ''; b.classList.toggle('picked', s.pick === i);
        return b;
      }));
      placeSlots();
    } else if (task.type === 'review') {
      // uydurma yardımcının satırları: dokunup seçilir, alttaki araçlar her satırda aynıdır
      const lines = s.edit.map((l, i) => {
        const b = btn(`satir-${i}`, '', s.row === i, 'robiline');
        b.append(h('i', { 'aria-hidden': 'true' }, t(`pic.${l.k}`)),
          h('small', {}, `${t(`block.${l.hat}`)}${l.cond ? ` · ${t(`cond.${l.cond}`)}` : ''}`), h('span', {}, t(`line.${l.k}`)));
        return b;
      });
      const tool = (id, cls) => btn(id, t(`tool.${id}`), false, cls);
      pane.replaceChildren(h('div', { class: 'helper' }, h('img', { src: 'assets/robi.webp', alt: '' }), h('div', {}, h('h2', { class: 'pane-title' }, t('ui.helper')), h('p', {}, t('ui.helperNote')))),
        h('div', { class: 'robilines' }, ...lines), h('p', { class: 'pane-help' }, t(s.row === null ? 'ui.linePick' : 'ui.lineHelp')),
        h('div', { class: 'linetools' }, tool('yukari'), tool('asagi'), tool('olay'), tool('kosul'), tool('sil'), reset));
      $('shelf').replaceChildren(); $('slots').replaceChildren();
    } else if (task.type === 'train') {
      const used = Object.values(s.album).filter(Boolean).length;
      // neye benzettiği: son denemede ya da son teslimde kullanılan albüm hâlâ aynıysa
      const same = (a) => !!a && R.CHOICES.every((id) => (a[id] || null) === (s.album[id] || null));
      const sent = !waiting && s.delivery?.key === R.keyOf(s);
      const known = !waiting && (same(lastBelt) || (sent && same(s.delivery.album)));
      const seen = (id) => {
        const r = R.classify(s.album, id);
        return h('span', { class: `seen ${r.yes ? 'evet' : 'hayir'}` }, h('b', {}, t(r.yes ? 'label.evet' : 'label.hayir')), ...r.near.map((k) => h('img', { src: `assets/it-${k}.webp`, alt: t(`item.${k}`) })));
      };
      const face = (id) => [h('img', { class: 'item', src: `assets/it-${id}.webp`, alt: '' }), h('small', {}, t(`item.${id}`))];
      const cards = R.CHOICES.map((id) => {
        const v = s.album[id], b = btn(`ornek-${id}`, '', false, `photo ${v || 'none'}`);
        b.setAttribute('aria-label', t(`item.${id}`));
        b.append(...face(id), h('em', {}, t(`label.${v || 'none'}`)));
        if (known) b.append(seen(id));
        return b;
      });
      // yeni ürünler ancak bir kez teslim edildikten sonra görünür
      const fresh = sent ? [h('h3', { class: 'pane-title' }, t('ui.newItems')), h('div', { class: 'photos news' }, ...Object.keys(R.ITEMS).filter((id) => !R.CHOICES.includes(id))
        .map((id) => h('div', { class: 'photo' }, ...face(id), ...(known ? [seen(id)] : []))))] : [];
      pane.replaceChildren(h('h2', { class: 'pane-title' }, t('ui.album', { n: used, max: R.ALBUM })), h('div', { class: 'photos' }, ...cards), ...fresh,
        h('p', { class: 'pane-help' }, t(known ? 'ui.likeHelp' : 'ui.albumHelp')), h('div', { class: 'tools-row' }, reset));
      $('shelf').replaceChildren(); $('slots').replaceChildren();
    } else {
      const watch = h('button', { type: 'button', class: 'watch', 'data-ga-action': legal.has('izle') ? 'izle' : null }, t('ui.watch'));
      // karta göre oynayış yargılanmaz; yalnız gösterilir
      press(watch, () => { if (mode === 'show') return; step('izle'); audio(); infoSig = ''; newSim('show'); render(); });
      watch.disabled = !s.found || s.stage !== 'work' || waiting;
      pane.replaceChildren(h('h2', { class: 'pane-title' }, t('ui.card')), h('div', { class: 'cardlines' }, ...R.LINES.map((l) => btn(`kart-${l}`, t(`card.${l}.${s.card[l]}`), false, 'cardline'))), watch, h('p', { class: 'pane-help' }, t(s.watched ? 'ui.cardHelp' : 'ui.cardLocked')));
      $('shelf').replaceChildren(); $('slots').replaceChildren();
    }
    for (const f of pane.querySelectorAll('.bigface')) f.src = $('face').src;
  }

  // ------------------------------------------------------------ teslim ve yargı
  let waiting = false;
  press($('deliver'), () => {
    if (!step('teslim')) return;
    audio(); waiting = true;
    if (kind() === 'train') { mode = 'replay'; reel = { album: { ...S().delivery.album }, ids: Object.keys(R.ITEMS), n: 0, done: verdict }; banner(); $('banner').textContent = t('ui.playing', { name: t(`cust.${custOf()}`) }); }
    else if (kind() === 'film') { mode = 'replay'; reel = { list: [...S().film], n: 0, loops: 2, done: verdict }; banner(); $('banner').textContent = t('ui.playing', { name: t(`cust.${custOf()}`) }); }
    else newSim('replay');
    render();
  });
  function verdict() {
    if (!waiting) return;
    waiting = false;
    const s = S(); (s.delivery.err ? SFX.no : SFX.ok)();
    if (kind() !== 'film' && kind() !== 'train') { mode = 'yours'; hold = 0; banner(); }
    render();
  }
  press($('next'), () => { if (step('next')) render(); });
  press($('hint'), () => step('hint'));

  // ------------------------------------------------------------ genel çizim
  let taskSig = '';
  function coach(s, key, task) {
    if (waiting || s.stage !== 'work') return '';
    if (s.help) return `🛟 ${t(`help.${task.skill}`)}`;
    if (task.type === 'build' && !s.proven) {
      const v = s.build;
      return t(v.pick != null ? 'coach.kur.pick' : !v.hero ? 'coach.kur.hero' : !v.goal ? 'coach.kur.goal' : !v.slots.some(Boolean) ? 'coach.kur.scene' : !R.count(s.prog) ? 'coach.kur.rules' : 'coach.try');
    }
    if (!s.found) return t(!s.run ? 'coach.catch' : task.type === 'trim' || task.needsTap ? 'coach.catchTap' : 'coach.watch');
    if (task.type === 'review' && !R.canDeliver(s)) return t(JSON.stringify(s.edit) === JSON.stringify(task.lines) ? 'coach.stamp' : 'coach.try');
    if (task.type === 'train' && !R.canDeliver(s)) return t(K.api.legalActions().some((a) => a.id === 'reset') ? 'coach.try' : 'coach.album');
    // kartta sıra: oyna → karta uyan oyuncuyu izle → yanıltan satırı değiştir → teslim
    if (task.type === 'card' && !R.canDeliver(s)) return t(s.watched ? 'coach.cardFill' : 'coach.cardWatch');
    if (s.proven) return t('coach.ready');
    if (K.api.legalActions().some((a) => a.id === 'teslim')) return t('coach.ready');
    const changedProg = K.api.legalActions().some((a) => a.id === 'reset') && !s.stale && (task.type !== 'code' || JSON.stringify(s.prog) !== JSON.stringify(Object.fromEntries(task.hats.map((k) => [k, task.start[k] || []]))));
    if (CONCEPT[key] && !s.solved[key] && !(changedProg && task.type === 'code' && R.judgeCode(key, s.prog).err === null)) return t(CONCEPT[key]);
    if (task.type === 'card') return t(s.watched ? 'coach.cardFill' : 'coach.cardWatch');
    if (task.type === 'test') return t(s.pick === null ? 'coach.testPick' : 'coach.testPlace');
    return t(changedProg ? 'coach.try' : 'coach.fix');
  }
  function render() {
    const s = S(); if (!s) return;
    const task = R.task(s), key = R.keyOf(s), legal = new Set(K.api.legalActions().map((a) => a.id));
    const sig = `${s.li}.${s.ti}.${key}`;
    const fresh = sig !== taskSig;
    if (fresh) { lastBelt = null; taskSig = sig; soundSig = filmSig = buildSig = infoSig = ''; tool = 'a'; waiting = false; $('shelf').replaceChildren(); $('slots').replaceChildren(); }
    const info = ['test', 'card', 'review', 'train'].includes(task.type);
    $('shelf').hidden = task.type === 'code' || info || (task.type === 'build' && s.stage !== 'work');
    $('slots').hidden = !(task.type === 'build' || task.type === 'test') || s.stage !== 'work' || waiting || !s.found;
    $('infopane').hidden = !info;
    $('monitor').classList.toggle('catching', !s.found && s.stage === 'work');
    $('monitor').classList.toggle('building', task.type === 'build');
    $('codepane').hidden = !coded(task);
    $('codepane').classList.toggle('full', coded(task) && task.palette.length > 5);
    $('codepane').classList.toggle('wide', coded(task) && task.hats.length > 3);
    $('soundpane').hidden = task.type !== 'trim';
    $('filmpane').hidden = task.type !== 'film';
    $('lock').hidden = s.found || s.stage !== 'work' || s.done;
    $('play').textContent = t(task.type === 'trim' ? 'ui.listen' : task.type === 'film' || task.type === 'train' ? 'ui.run' : task.type === 'code' && s.found && s.stage === 'work' ? 'ui.try' : 'ui.play');
    if (fresh) newSim('idle');
    if (task.type === 'build' && !$('shelf').hidden) buildView(s);
    if (coded(task)) { if (!ws.isDragging()) build(); $('capacity').textContent = t('ui.blocks', { n: R.capOf(task) - R.count(s.prog) }); }
    if (task.type === 'trim') soundView(s);
    if (task.type === 'film') filmView(s);
    if (info) infoView(s, task);
    // tekrarla sayısı
    const at = coded(task) && s.sel && R.nodeAt(s, s.sel);
    const rep = at && at.node?.k === 'repeat' ? at.node : null;
    $('times').hidden = !rep || s.stage !== 'work' || !s.found;
    $('codebar').style.visibility = s.stage === 'work' && s.found ? '' : 'hidden';
    if (rep) $('times').replaceChildren(t('ui.times'), ...R.TIMES.map((n) => { const b = h('button', { type: 'button', 'data-ga-action': `times-${n}`, 'aria-pressed': String(rep.n === n) }, String(n)); press(b, () => { if (step(`times-${n}`)) onEdit(); }); return b; }));
    $('capacity').hidden = !!rep;
    $('del').disabled = !legal.has('del');
    $('reset').disabled = !legal.has('reset');
    // üst çubuk
    $('chapter').textContent = `${s.li + 1}/${R.LEVELS.length} · ${t(R.LEVELS[s.li].title)}`;
    // noktalar: bu bölümün işleri (yardım gerektiren beceriye bir iş daha eklenir)
    $('dots').replaceChildren(...s.queue.map((_, i) => h('li', { class: i < s.ti || (i === s.ti && s.stage !== 'work' && !waiting) ? 'done' : i === s.ti ? 'on' : '' })));
    $('hint').disabled = !legal.has('hint');
    // müşteri
    const who = custOf(), err = !waiting && s.fb?.err, ok = !waiting && s.stage !== 'work';
    $('face').src = `assets/${who}${ok ? '' : '-no'}.webp`;
    $('who').textContent = t(`cust.${who}`);
    for (const f of document.querySelectorAll('.bigface')) f.src = $('face').src;
    $('ask').textContent = askText(key);
    const fb = $('feedback');
    const hintMax = R.LEVELS[s.li].phase === 'independent' ? 1 : 2;
    const num = s.delivery?.num;
    const vars = { n: typeof num === 'string' ? t(num.startsWith('hat_') ? `block.${num}` : `item.${num}`) : num, who: s.delivery?.who === undefined ? '' : t(`tester.${s.delivery.who}`) };
    const own = err && t.has(`err.${err}.${task.skill}`) ? `err.${err}.${task.skill}` : `err.${err}`;
    const text = waiting ? '' : s.fb?.hint ? t(`hint.${task.skill}.${Math.min(s.fb.hint, hintMax)}`) : err ? t(own, vars) : s.fb ? `${task.type === 'train' ? praise(s.album) : t(`ok.${talk(key)}`)}${s.hint || s.help ? ` ${t('ui.spare')}` : ''}` : '';
    fb.hidden = !text; fb.textContent = text; fb.className = s.fb?.hint ? 'hint' : err ? '' : 'ok'; fb.dataset.gaConfirmed = text ? 'teslim' : '';
    const cue = $('cue'), say = text && !s.help ? '' : coach(s, key, task);
    cue.textContent = say; cue.classList.toggle('help', !!s.help);
    // düğmeler
    // yakalama adımında tek denetim oyun ekranının kendisidir
    const catching = !s.found && s.stage === 'work' && !s.done;
    $('play').hidden = ok || catching;
    $('deliver').hidden = ok || catching;
    $('hint').hidden = catching;
    // kendi oyununda kahraman ve bitiş seçilmeden oynanacak bir şey yoktur
    const unready = task.type === 'build' && !(s.build.hero && s.build.goal);
    const tapMe = catching && !s.run && !unready;
    $('tapMe').hidden = !tapMe;
    if (tapMe) $('screen').setAttribute('data-ga-action', 'play'); else $('screen').removeAttribute('data-ga-action');
    $('play').disabled = waiting || unready;
    $('deliver').disabled = !legal.has('teslim') || waiting;
    $('next').hidden = !(ok && s.stage === 'solved');
    $('next').textContent = t('ui.next');
    // ilk ekranda tek yönlendirme: önce oyunu kendin dene
    if (key === 'zipla' && tapMe) $('screen').setAttribute('data-ga-prompt', 'play'); else $('screen').removeAttribute('data-ga-prompt');
    card(s);
    guide();
  }
  function card(s) {
    const el = $('card');
    const open = !waiting && (s.stage === 'end' || !!s.done);
    // bölüm kartı açıkken altındaki araçlar görünmez (dokunulamaz, okunmaz)
    for (const id of ['bar', 'tools', 'buttons', 'shelf', 'slots']) $(id).style.visibility = open ? 'hidden' : '';
    const sig = open ? JSON.stringify([s.li, s.done, s.mastered]) : '';
    el.hidden = !open;
    if (!open || el.dataset.sig === sig) { el.dataset.sig = sig; return; }
    el.dataset.sig = sig;
    const btn = (id, key, cls) => { const b = h('button', { type: 'button', 'data-ga-action': id, class: cls }, t(key)); press(b, () => { if (step(id)) render(); }); return b; };
    // vitrin: bu çocuğun teslim ettiği oyunlar, her biri kendi manzarası, kahramanı ve müşterisiyle
    const tile = (key) => {
      const task = R.T(key), sock = task.skill === 'corap' || task.wants?.hero === 'sock';
      return h('figure', { class: 'tile' }, h('div', { class: 'shot', style: `background-image:url(assets/bg-${task.cust}.webp)` },
        h('img', { src: `assets/${sock ? 'sock' : 'run1'}.webp`, alt: '' }), h('img', { class: 'who', src: `assets/${task.cust}.webp`, alt: '' })),
        h('figcaption', {}, t(`skill.${task.skill}`)));
    };
    const gallery = (keys) => h('div', { class: keys.length > 8 ? 'gallery many' : 'gallery' }, ...keys.map(tile));
    let box;
    if (s.done) {
      const again = h('button', { type: 'button', id: 'again' }, t('ui.restart'));
      press(again, () => { const snap = K.api.snapshot(); R.restart(snap); taskSig = ''; wsTask = ''; K.api.restore(snap); flush(); render(); save(); });
      box = h('div', {}, h('h2', {}, t('ui.done')), h('p', {}, t('ui.doneText')), gallery(R.LEVELS.flatMap((l) => l.tasks).filter((k, i, all) => all.findIndex((x) => R.T(x).skill === R.T(k).skill) === i)) /* her oyun türünden bir örnek: kaydırmadan sığar */, h('div', { class: 'row' }, again));
    } else {
      const lv = R.LEVELS[s.li], clean = s.tally.independent === s.tally.total;
      box = h('div', {}, h('h2', {}, t('end.title', { title: t(lv.title) })), h('p', {}, t(clean ? 'end.clean' : 'end.guided')), gallery(s.queue));
      const row = h('div', { class: 'row' });
      if (s.li + 1 < R.LEVELS.length) row.append(btn('next', 'ui.nextLevel'));
      else row.append(btn('finish', 'ui.finish'));
      box.append(row);
    }
    el.replaceChildren(box);
  }

  // ------------------------------------------------------------ köprü, kayıt, döngü
  function flush() {
    const s = S(); const evs = s.events || []; s.events = [];
    for (const e of evs) bridge.emit(e.type, e.payload);
  }
  let queued = false, saveTimer = 0;
  function save() { const s = K.api.snapshot(); s.events = []; s.run = false; write(SAVE, { v: 3, s }); bridge.emit('save', { snapshot: s }); }
  K.on((ev) => {
    if (ev === 'step') flush();
    if (queued) return; queued = true;
    queueMicrotask(() => {
      queued = false; render();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(save, 260);
    });
  });

  await V.ready;
  inject();
  const seed = Number(params.get('seed')) || 1;
  K.api.reset(seed);
  // bozuk ya da tanınmayan kayıt boş ekran bırakmaz: baştan başlanır
  const restoreSave = (s) => {
    if (!(s && typeof s.li === 'number' && s.prog && s.solved)) return false;
    try {
      s.run = false; R.migrate(s);
      if (!R.usable(s)) return false;
      K.api.restore(s); render(); return true;
    } catch (e) {
      console.info('kayıt açılamadı, baştan başlanıyor', e.message);
      K.api.reset(Number(params.get('seed')) || 1); taskSig = ''; wsTask = '';
      return false;
    }
  };
  if (!params.has('seed') && [2, 3].includes(read(SAVE)?.v)) restoreSave(read(SAVE).s);
  window.__GA__ = K.api;
  syncMute();
  bridge.on('init', (p) => { if (p.muted !== undefined) { muted = !!p.muted; syncMute(); } if (!restoreSave(p.savedSnapshot) && p.startLevelId) { const i = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (i >= 0) { const s = K.api.snapshot(); R.jumpTo(s, i); K.api.restore(s); flush(); } } });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
  let paused = false;
  bridge.on('pause', () => { paused = true; save(); });
  bridge.on('resume', () => { paused = false; });
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  flush();
  render();
  setInterval(() => { if (!paused && !document.hidden) tick(); }, 1000 / 30);
  window.addEventListener('resize', () => B.svgResize(ws));
  document.documentElement.dataset.ready = '1';
})();
