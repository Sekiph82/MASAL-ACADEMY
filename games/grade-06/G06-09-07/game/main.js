// Dünya Müziği — kabuk: tanıtım/oyna/sonuç akışı, ses, dokunma, sürükleme, kayıt ve MASAL köprüsü. Sahneler views.js'te.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES, K = window.GAKernel(R), M = window.MEYDAN_MUSIC;
  const $ = (id) => document.getElementById(id);
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const params = new URLSearchParams(location.search);
  const SAVE = 'masal.G06-09-07.kayit', PREF = 'masal.G06-09-07.ayar';
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı: oyun sürer */ } };
  let muted = !!read(PREF)?.muted, childName = '', acted = false;

  const { V, h, act, player, floor, together } = window.MEYDAN_VIEWS(t, R, M);

  // ---------------------------------------------------------------- çalma: ses ve görünen vuruş aynı saatten
  // Vuruşu olan (data-inst) o anda zıplar; noktalar hangi vuruşta çalacağını gösterir.
  const beat = (step, sounding) => {
    const on = new Set(sounding.map((p) => p.id));
    for (const el of document.querySelectorAll('#world [data-inst], #end [data-inst]')) {
      if (on.has(el.dataset.inst)) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
      const d = el.querySelector('.dots');
      if (d) [...d.children].forEach((x, i) => x.classList.toggle('now', i === step % 8));
    }
    for (const x of document.querySelectorAll('.feet i[data-step]')) x.classList.toggle('now', Number(x.dataset.step) === step % 8);
    for (const b of document.querySelectorAll('.beatlamps i')) b.classList.toggle('now', Number(b.dataset.n) === Math.floor((step % 8) / 2));
  };
  const quiet = () => {
    M.stop(); delete document.body.dataset.playing;
    for (const el of document.querySelectorAll('.hit,.now,.spot')) el.classList.remove('hit', 'now', 'spot');
  };
  let song = null;
  function sing(next) {
    quiet();
    if (!next) return;
    document.body.dataset.playing = '1';
    M.play(next.cast, beat, { steps: next.steps, gap: next.gap, done: quiet });
  }

  // ---------------------------------------------------------------- tanıtım: örneği sırayla çaldır
  function demo() {
    const S = K.S, L = V[R.LEVELS[S.li].kind].learn, box = $('stage');
    if (L.rows) {
      const rows = L.rows, LEN = rows.length > 3 ? 16 : 32;
      quiet(); document.body.dataset.playing = '1';
      M.play((i) => { const r = rows[Math.floor(i / LEN)]; return r ? M.band(r.ids, r.side)(i) : []; }, (i, list) => {
        const at = Math.floor(i / LEN);
        [...box.querySelectorAll('.demo-row')].forEach((el, k) => el.classList.toggle('spot', k === at));
        beat(i, list);
      }, { steps: rows.length * LEN, done: quiet });
    } else {
      quiet(); document.body.dataset.playing = '1';
      const cards = () => [...box.querySelectorAll('.concept')];
      M.play((i) => M.band(['kanun', 'def'], 'sanat')(i), (i) => cards().forEach((el, k) => el.classList.toggle('spot', k === Math.floor(i / 16) % L.cards.length)), { steps: L.cards.length * 16, done: quiet });
    }
  }
  function learnStage(kind) {
    const L = V[kind].learn;
    if (L.cards) return h('div', { class: 'concepts' }, L.cards.map((k) => h('p', { class: 'concept' }, t(k))));
    return h('div', { class: `demo rows${Math.min(L.rows.length, 5)}` }, L.rows.map((r) => h('div', { class: 'demo-row' },
      h('p', { class: 'sign flat' }, t(r.label)), floor(r.ids.map((id) => player(id, { side: r.side, wear: r.wear }))))));
  }

  // ---------------------------------------------------------------- ekran
  const hello = (key) => (childName ? t(`${key}.name`, { name: childName }) : t(key));
  function lanterns(S) {
    const done = S.records.filter(Boolean).length;
    $('progress').replaceChildren(...R.LEVELS.map((_, i) => h('li', { class: i < done ? (S.records[i].repeats ? 'dim' : 'lit') : i === S.li ? 'here' : '' })));
    $('progress').setAttribute('aria-label', t('ui.lanterns', { n: done, total: R.LEVELS.length }));
  }
  const cap = (x) => x.charAt(0).toLocaleUpperCase('tr') + x.slice(1);
  // Yanlışın nedeni: kurallardan gelen anahtar ve değişkenler metne çevrilir.
  function reason(why) {
    const v = {};
    for (const [k, x] of Object.entries(why.vars || {})) {
      v[k] = k === 'id' ? t('name.' + x) : k === 'piece' ? t('form.' + x) : k === 'door' ? t('door.' + x) : k === 'event' ? t('event.' + x)
        : k === 'later' ? t('event.' + x) : k === 'doors' ? x.map((d) => t('door.' + d).toLocaleLowerCase('tr')).join(', ')
          : k === 'set' ? cap(x.map((id) => (id === 'kemence' ? t('name.' + id) : t('name.' + id).toLocaleLowerCase('tr'))).join(', ')) : x;
    }
    return t('no.' + why.key, v);
  }

  let shown = '';
  function render() {
    const S = K.S; if (!S) return null;
    const kind = R.LEVELS[S.li].kind, judged = S.step === 'judged', learn = S.step === 'learn';
    document.body.dataset.step = S.step; document.body.dataset.kind = kind;
    $('chapter').textContent = t('ui.chapter', { n: S.li + 1, title: t(`title.${kind}`) });
    const goal = learn ? t(`learn.${kind}`) : judged || S.done ? '' : t(`goal.${kind}`);
    $('goal').textContent = goal; $('goal').hidden = !goal;
    if (learn && S.li === 0 && !S.seen) $('goal').prepend(h('strong', { class: 'hello' }, hello('ui.hello')));
    if (S.n && S.step === 'play') $('goal').prepend(h('strong', { class: 'hello' }, t('ui.again')));
    const fb = $('feedback');
    let text = '', cls = '';
    if (judged) { text = S.why ? reason(S.why) : `${t('ok.' + kind)}${S.tries || S.help ? ' ' + t('ui.more') : ''}`; cls = S.why ? 'bad' : 'good'; }
    else if (learn && S.seen) { text = t('ui.seen'); cls = 'tip'; }
    fb.textContent = text; fb.hidden = !text; fb.className = cls;
    if (judged) fb.setAttribute('data-ga-confirmed', 'go'); else if (learn && S.seen) fb.setAttribute('data-ga-confirmed', 'demo'); else fb.removeAttribute('data-ga-confirmed');

    const view = learn ? null : V[kind]({ s: S, w: S.w, judged });
    $('world').dataset.scene = learn ? ({ kur: 'meydan', golge: 'meydan', davet: 'koy', yabanci: 'fasil', bil: 'avlu', kapi: 'meydan', vurus: 'koy', uzun: 'koy', sozlu: 'fasil', fasil: 'fasil', taksim: 'fasil', ilahi: 'avlu', esle: 'arsiv', kanit: 'sahne', yuru: 'arsiv', hafiza: 'arsiv', radyo: 'arsiv', donustur: 'sahne', caz: 'sahne', yanki: 'sahne' })[kind] : view.scene;
    $('stage').replaceChildren(...[learn ? learnStage(kind) : view.stage].flat().filter(Boolean));
    const actions = [];
    const ready = S.step === 'play' && R.TASKS[kind].ready(S.w);
    if (learn) {
      actions.push(act('demo', S.seen ? 'soft big' : 'go pulse', t(S.seen ? 'act.redemo' : 'act.demo')), S.seen ? act('start', 'go', t('act.start')) : null);
    } else if (S.step === 'play') {
      if (ready) actions.push(act('go', 'go', t('act.go.' + kind)));
      actions.push(act('demo', 'soft', t('act.example')));
    } else if (judged) actions.push(S.why ? act('fix', 'go', t('act.fix')) : act('next', 'go', t(S.tries || S.help ? 'act.another' : 'act.next')));
    $('dock').replaceChildren(h('div', { class: 'tray' }, view?.dock.filter(Boolean) || []), h('div', { class: 'actions' }, h('div', { class: 'beatlamps', 'aria-hidden': 'true' }, [0, 1, 2, 3].map((n) => h('i', { 'data-n': n }))), actions.filter(Boolean)));
    const prompt = !acted && learn ? $('dock').querySelector('[data-ga-action="demo"]') : null;
    prompt?.setAttribute('data-ga-prompt', 'demo');
    lanterns(S);
    const end = $('end');
    end.hidden = !S.done;
    if (S.done) {
      $('stage').replaceChildren(); $('dock').replaceChildren(); // bitiş kartının altında dokunulacak bir şey kalmasın
      const first = S.records.filter((r) => !r.repeats).length;
      end.replaceChildren(h('div', { class: 'card' },
        h('h2', {}, hello('end.title')),
        h('div', { class: 'march' }, ['baglama', 'kanun', 'ney', 'kudum', 'zurna', 'trompet', 'gitar', 'saksofon'].map((id) => player(id, { side: { baglama: 'halk', kanun: 'sanat', ney: 'tasavvuf', kudum: 'tasavvuf', zurna: 'mehter', trompet: 'bando', gitar: 'rock', saksofon: 'caz' }[id], wear: id === 'zurna' ? 'mehter' : id === 'trompet' ? 'bando' : null }))),
        h('p', {}, t('end.learned')),
        h('p', { class: 'self' }, first ? t('end.first', { n: first, total: R.LEVELS.length }) : t('end.first.none')),
        h('p', { class: 'small' }, t('end.sound')),
        h('button', { type: 'button', class: 'go', 'data-ga-restart': true }, t('end.replay'))));
    } else end.replaceChildren();
    song = S.done ? together(['baglama', 'zurna', 'davul', 'kanun'], 'halk', 4) : view?.song || null;
    return view;
  }

  // ---------------------------------------------------------------- ses düğmesi, okuma
  function speak(text) {
    if (muted || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; speechSynthesis.speak(u);
  }
  function setMuted(m) {
    muted = m; M.setMuted(m);
    if (m) window.speechSynthesis?.cancel();
    $('mute').setAttribute('aria-pressed', String(m)); $('mute').textContent = t(m ? 'ui.unmute' : 'ui.mute');
  }

  // ---------------------------------------------------------------- köprü ve kayıt
  const relay = (events) => { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); };
  const keep = !bridge.embedded && !params.has('seed');
  const store = () => { const snapshot = K.api.snapshot(); if (bridge.embedded) bridge.emit('save', { snapshot }); else if (keep) write(SAVE, snapshot); };
  const valid = (s) => s && s.v === 3 && s.w && Array.isArray(s.records) && R.LEVELS[s.li];
  const load = (snap) => { if (valid(snap)) K.api.restore(snap); };
  bridge.on('init', (p) => {
    setMuted(!!p.muted);
    childName = String(p.profile?.nickname ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
    load(p.savedSnapshot);
    render();
  });
  bridge.on('set_muted', (p) => setMuted(!!p.muted));
  bridge.on('pause', () => { quiet(); window.speechSynthesis?.cancel(); store(); });

  let last = null;
  function onStep(a) {
    if (a.id === 'listen') { speak(`${$('goal').textContent} ${$('feedback').textContent}`); return; }
    acted = true; last = a.id;
    relay(K.S.events); store();
  }
  function restart() { quiet(); acted = false; K.api.reset(K.S.seed + 1); relay(K.S.events); store(); }
  // Sesi, yeni sahne çizildikten sonra başlat.
  function after(id) {
    const S = K.S;
    if (id === 'demo') { if (S.step === 'learn') demo(); else { quiet(); const L = V[R.LEVELS[S.li].kind].learn; if (L.rows) sing({ cast: (i) => M.band(L.rows[Math.floor(i / 32) % L.rows.length].ids, L.rows[Math.floor(i / 32) % L.rows.length].side)(i), steps: 32 * Math.min(2, L.rows.length) }); speak(t(`learn.${R.LEVELS[S.li].kind}`)); } return; }
    if (S.step === 'judged') { M.chime(!S.why); if (S.why) quiet(); else setTimeout(() => { if (K.S.step === 'judged') sing(song); }, 450); return; }
    if (S.step === 'learn') { quiet(); return; }
    sing(song);
  }

  // Sürükle-bırak (1. görev) ve parmakla çizme (uzun hava): ikisi de dokunmakla aynı eylemlere döner.
  let drag = null, drawing = null, swallow = false;
  document.addEventListener('pointerdown', (e) => {
    const p = e.target.closest('button.player');
    if (p && K.S.step === 'play' && K.S.li === 0) drag = { id: p.dataset.inst, x: e.clientX, y: e.clientY, ghost: null, pid: e.pointerId };
    const c = e.target.closest('.grid .cell');
    if (c && K.S.step === 'play') drawing = { pid: e.pointerId, moved: false, x: e.clientX, y: e.clientY };
  });
  document.addEventListener('pointermove', (e) => {
    if (drawing && e.pointerId === drawing.pid) {
      if (!drawing.moved && Math.hypot(e.clientX - drawing.x, e.clientY - drawing.y) < 14) return;
      drawing.moved = true;
      const c = document.elementFromPoint(e.clientX, e.clientY)?.closest('button.cell');
      if (c) K.api.step(c.dataset.gaAction);
      return;
    }
    if (!drag || e.pointerId !== drag.pid) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 14) return;
      drag.ghost = h('div', { class: 'ghost' }, h('span', { class: `fig f-${drag.id}` })); document.body.append(drag.ghost);
    }
    drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  });
  const swallowClick = () => { swallow = true; setTimeout(() => { swallow = false; }, 0); }; // yalnız bu bırakışın kendi dokunuşu yutulur
  const endDrag = (e) => {
    if (drawing && e.pointerId === drawing.pid) { if (drawing.moved) swallowClick(); drawing = null; return; }
    if (!drag || e.pointerId !== drag.pid) return;
    const d = drag; drag = null;
    if (!d.ghost) return;
    d.ghost.remove();
    if (e.type === 'pointercancel') return;
    swallowClick();
    const zone = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-zone]')?.dataset.zone;
    if (!zone || K.S.w.place[d.id] === zone) return;
    if (K.S.w.sel !== d.id) K.api.step('p-' + d.id);
    K.api.step('to-' + zone);
  };
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);
  document.addEventListener('touchmove', (e) => { if (e.cancelable && !e.target.closest?.('#end')) e.preventDefault(); }, { passive: false });

  document.addEventListener('click', (e) => {
    if (swallow) { swallow = false; return; }
    if (e.target.closest('[data-ga-restart]')) { restart(); return; }
    if (e.target.closest('#replay')) { sing(song); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });
  $('mute').addEventListener('click', () => { setMuted(!muted); write(PREF, { muted }); });

  let queued = false;
  K.on((ev, action) => {
    if (ev === 'step') onStep(action);
    if (!queued) { queued = true; queueMicrotask(() => { queued = false; render(); const id = last; last = null; if (id) after(id); }); }
  });
  K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-09-07', routes: [{ seed, actions: R.solve(H.S) }] }; };
  K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));
  if (keep) load(read(SAVE));
  setMuted(muted); render();
  window.__GA__ = K.api;
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  relay(K.S.events);
})();
