// Dünya Müziği — görünüm. Kurallar rules.js'te, sesler music.js'te; burada sahne, dokunma, sürükleme, kayıt ve MASAL köprüsü.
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

  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === false || v === undefined) continue;
      if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...kids.flat().filter((x) => x !== null && x !== false && x !== undefined));
    return e;
  };
  const act = (id, cls, ...kids) => h('button', { type: 'button', class: cls, 'data-ga-action': id }, ...kids);
  const cap = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const list = (ids) => ids.map((id) => t('name.' + id).toLocaleLowerCase('tr')).join(t('and'));

  // ---------------------------------------------------------------- çalma: ses ve görünen vuruş aynı saatten
  // Her çalgıcı data-inst taşır; vuruşu olan çalgıcı o anda zıplar, noktaları hangi vuruşta çalacağını gösterir.
  const beat = (step, sounding) => {
    const on = new Set(sounding.map((p) => p.id));
    for (const el of document.querySelectorAll('#zones [data-inst], #dock [data-inst], #end [data-inst]')) {
      if (on.has(el.dataset.inst)) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
      const d = el.querySelector('.dots');
      if (d) [...d.children].forEach((x, i) => x.classList.toggle('now', i === step % 8));
    }
    for (const b of document.querySelectorAll('.beatlamps i')) b.classList.toggle('now', Number(b.dataset.n) === Math.floor((step % 8) / 2));
  };
  const quiet = () => {
    M.stop(); delete document.body.dataset.playing;
    for (const el of document.querySelectorAll('.hit,.now,.spot,.rest')) el.classList.remove('hit', 'now', 'spot', 'rest');
    if (document.body.dataset.shown) for (const el of document.querySelectorAll(`.z-${document.body.dataset.shown} .wait`)) el.classList.remove('wait');
    delete document.body.dataset.shown;
  };
  // Gösteri: çalgıcılar birer birer katılır (her biri bir katman), sonra hep birlikte çalar.
  function showOff(side) {
    const band = R.roster(side), JOIN = 8, steps = band.length * JOIN + M.LOOP;
    quiet(); document.body.dataset.playing = side; document.body.dataset.shown = side;
    M.play((step) => band.slice(0, Math.floor(step / JOIN) + 1).map((id) => ({ id, side })), (step, sounding, joined) => {
      beat(step, sounding);
      for (const el of document.querySelectorAll(`.z-${side} [data-inst]`)) {
        const i = band.indexOf(el.dataset.inst);
        el.classList.toggle('wait', i >= joined.length);
        el.classList.toggle('spot', step < band.length * JOIN && i === joined.length - 1);
      }
    }, { steps, done: () => { quiet(); layers(); } });
  }
  // Kurarken: yerine konan her çalgıcı döngüye bir katman ekler. Doğru ya da yanlış ayrımı yapmaz (ipucu vermez).
  function layers() {
    const S = K.S;
    const placed = S.step === 'build' ? S.order.filter((id) => S.place[id] !== 'yard') : [];
    if (!placed.length) { quiet(); return; }
    quiet(); document.body.dataset.playing = 'loop';
    M.play(M.layerCast(placed), beat);
  }
  function parade() {
    quiet();
    M.play(M.paradeCast(R.roster), (step, sounding) => {
      const side = M.paradeSide(step);
      document.body.dataset.playing = side;
      for (const z of ['mehter', 'bando']) document.querySelector(`.z-${z}`)?.classList.toggle('rest', side !== 'hepsi' && side !== z);
      beat(step, sounding);
    }, { steps: 3 * M.LOOP, done: quiet });
  }
  const shadowCast = (set) => set.map((id) => ({ id, side: R.HOME[id] === 'ortak' ? 'perde' : R.HOME[id] }));
  function rehearse() {
    const S = K.S;
    if (S.step !== 'curtain' && S.step !== 'gated') return;
    quiet(); const cast = shadowCast(S.rounds[S.ri].set); M.play(() => cast, beat, { steps: 2 * M.LOOP, done: quiet });
  }
  function solo(id) {
    quiet();
    M.play(() => [{ id, side: M.sideFor(id) }], beat, { steps: 16, done: () => { quiet(); layers(); } });
  }

  // ---------------------------------------------------------------- çalgıcı
  const dots = (id, side) => h('span', { class: 'dots', 'aria-hidden': 'true' }, M.PARTS[side][id].slice(0, 8).map((v) => h('i', { class: v ? 'f' : '' })));
  const figure = (id) => h('span', { class: `fig f-${id}`, 'aria-hidden': 'true' });
  function player(id, { pick = false, cls = '', name = true, side = M.sideFor(id) } = {}) {
    const kids = [figure(id), h('b', {}, name ? t('name.' + id) : '?'), dots(id, side)];
    const attrs = { class: `player ${cls}`, 'data-inst': id };
    return pick ? h('button', { type: 'button', 'data-ga-action': 'pick-' + id, ...attrs }, ...kids) : h('figure', attrs, ...kids);
  }

  // ---------------------------------------------------------------- sahne
  function zones(S) {
    const curtain = S.step === 'curtain' || S.step === 'gated';
    const cols = R.SIDES.map((side) => {
      const col = h('section', { class: `zone z-${side}`, 'data-zone': side });
      let head;
      if (curtain) {
        const r = S.rounds[S.ri];
        head = S.step === 'curtain' ? act('gate-' + side, 'sign gate', t('gate.' + side))
          : h('p', { class: `sign gate flat ${side === S.answer ? (S.answer === r.type ? 'right' : 'wrong') : ''} ${side === r.type ? 'truth' : ''}` }, t('gate.' + side));
      } else if (S.step === 'build' && S.sel && S.place[S.sel] !== side) head = act('to-' + side, 'sign put', t('go.' + side));
      else if (S.step === 'show' && side !== 'kopru') head = act('watch-' + side, 'sign watch', t((S.seen[side] ? 'rewatch.' : 'watch.') + side));
      else head = h('p', { class: 'sign flat' }, t('zone.' + side));
      col.append(head);
      let ids = [];
      // Gösteriden önce takım sahnede gölgede bekler.
      if (S.step === 'show') ids = side !== 'kopru' ? R.roster(side) : [];
      else if (!curtain) ids = S.order.filter((id) => S.place[id] === side);
      col.append(h('div', { class: 'floor', 'data-count': ids.length }, ids.map((id) => player(id, {
        pick: S.step === 'build',
        side: S.step === 'show' ? side : M.sideFor(id),
        cls: `${S.sel === id ? 'sel' : ''} ${S.wrong === id ? 'culprit' : ''} ${S.step === 'show' && !S.seen[side] ? 'wait' : ''}`,
        name: S.step !== 'show' || S.seen[side],
      }))));
      return col;
    });
    $('zones').replaceChildren(...cols);
    if (curtain) {
      const set = S.rounds[S.ri].set, open = S.step === 'gated';
      $('zones').append(h('div', { class: `backstage ${open ? 'open' : ''}`, 'data-ga-world-surface': true, 'data-ga-world-surface': true },
        h('div', { class: 'shadows' }, set.map((id) => player(id, { cls: 'shade', name: open, side: R.HOME[id] === 'ortak' ? 'perde' : R.HOME[id] })))));
    }
  }

  const lamps = () => h('div', { class: 'beatlamps', 'aria-hidden': 'true' }, [0, 1, 2, 3].map((n) => h('i', { 'data-n': n })));
  function dock(S) {
    const d = $('dock');
    const big = (id, key) => act(id, 'go', t(key));
    d.className = S.step;
    if (S.step === 'show') {
      d.replaceChildren(h('div', { class: 'actions' }, lamps(), S.seen.mehter && S.seen.bando ? big('start', 'act.start') : null));
    } else if (S.step === 'build') {
      const waiting = S.order.filter((id) => S.place[id] === 'yard');
      const yard = h('div', { class: 'yard', 'data-zone': 'yard' }, waiting.map((id) => player(id, { pick: true, cls: S.sel === id ? 'sel' : '' })));
      d.replaceChildren(yard, h('div', { class: 'actions' },
        lamps(),
        S.sel && S.place[S.sel] !== 'yard' ? act('to-yard', 'soft', t('go.yard')) : null,
        R.placedAll(S) && !S.sel ? big('march', 'act.march') : null,
        act('watch-mehter', 'soft', t('rewatch.mehter')), act('watch-bando', 'soft', t('rewatch.bando'))));
    } else if (S.step === 'judged') {
      d.replaceChildren(h('div', { class: 'actions' }, lamps(), S.wrong ? big('fix', 'act.fix') : big('curtain', 'act.curtain')));
    } else if (S.step === 'curtain' || S.step === 'gated') {
      d.replaceChildren(h('div', { class: 'actions' }, lamps(),
        h('button', { type: 'button', class: 'soft', id: 'replay' }, t('act.replay')),
        S.step === 'gated' ? big('next', 'act.next') : null));
    } else d.replaceChildren();
  }

  function feedback(S) {
    if (S.step === 'show') {
      const last = document.body.dataset.last || '';
      return last.startsWith('watch-') ? { text: t('intro.' + last.slice(6)), cls: 'tip' } : null;
    }
    if (S.step === 'judged') return S.wrong ? { text: t('no.' + S.wrong), cls: 'bad' } : { text: t('ok.march'), cls: 'good' };
    if (S.step === 'gated') {
      const r = S.rounds[S.ri], ok = S.answer === r.type;
      const vars = { own: cap(list(r.set.filter((id) => R.HOME[id] !== 'ortak'))), set: list(r.set) };
      return { text: t(`shadow.${ok ? 'ok' : 'no'}.${r.type}`, vars) + (ok ? '' : ' ' + t('shadow.again')), cls: ok ? 'good' : 'bad' };
    }
    return null;
  }
  function goal(S) {
    if (S.step === 'show') return t(S.seen.mehter && S.seen.bando ? 'goal.show.ready' : S.seen.mehter || S.seen.bando ? 'goal.show.more' : 'goal.show');
    if (S.step === 'build') return S.sel ? t('goal.build.sel', { name: t('name.' + S.sel) }) : t(R.placedAll(S) ? 'goal.march' : 'goal.build');
    if (S.step === 'judged') return t(S.wrong ? 'goal.judged.bad' : 'goal.judged.ok');
    if (S.step === 'curtain' || S.step === 'gated') return t('goal.curtain');
    return '';
  }

  // Kabuk yalnız adı yollar (soyad yok). Ad yalnız ekranda durur.
  const hello = (key) => (childName ? t(`${key}.name`, { name: childName }) : t(key));
  function lanterns(S) {
    const total = 1 + S.rounds.length, done = S.records.map((r) => r.ok);
    $('progress').replaceChildren(...Array.from({ length: total }, (_, i) => h('li', { class: i < done.length ? (done[i] ? 'lit' : 'dim') : '' })));
    $('progress').setAttribute('aria-label', t('ui.lanterns', { n: done.filter(Boolean).length, total }));
  }

  function render() {
    const S = K.S; if (!S) return;
    document.body.dataset.step = S.step;
    $('chapter').textContent = S.step === 'curtain' || S.step === 'gated' ? t('ui.chapter.curtain', { n: S.ri + 1 }) : t(S.step === 'end' ? 'ui.chapter.end' : 'ui.chapter.show');
    $('goal').textContent = goal(S); $('goal').hidden = !goal(S);
    if (!acted && S.step === 'show') $('goal').prepend(h('strong', { class: 'hello' }, hello('ui.hello')));
    const fb = feedback(S), el = $('feedback');
    el.textContent = fb?.text || ''; el.hidden = !fb; el.className = fb?.cls || '';
    if (S.step === 'show' && fb) el.setAttribute('data-ga-confirmed', document.body.dataset.last);
    else if (S.step === 'judged') el.setAttribute('data-ga-confirmed', 'march');
    else if (S.step === 'gated') el.setAttribute('data-ga-confirmed', 'gate-' + S.answer);
    else el.removeAttribute('data-ga-confirmed');
    zones(S); dock(S); lanterns(S);
    if (!acted && S.step === 'show' && !S.seen.mehter) {
      const first = document.querySelector('[data-ga-action="watch-mehter"]');
      first?.setAttribute('data-ga-prompt', 'watch-mehter'); first?.classList.add('pulse');
    }
    const end = $('end');
    end.hidden = S.step !== 'end';
    if (S.step === 'end') {
      const build = S.records.find((r) => r.id === 'kur'), shadows = S.records.filter((r) => r.id.startsWith('golge'));
      end.replaceChildren(h('div', { class: 'card' },
        h('h2', {}, hello('end.title')),
        h('div', { class: 'march' }, R.INSTRUMENTS.map((id) => player(id))),
        h('p', {}, t('end.same')),
        h('div', { class: 'two' }, h('p', {}, t('end.diff.mehter')), h('p', {}, t('end.diff.bando'))),
        h('p', { class: 'self' }, `${t(build?.clean ? 'end.self' : 'end.again')} ${t('end.shadow', { total: shadows.length, ok: shadows.filter((r) => r.ok).length })}`),
        h('p', { class: 'small' }, t('end.sound')),
        h('button', { type: 'button', class: 'go', 'data-ga-restart': true }, t('end.replay'))));
    } else end.replaceChildren();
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
  const valid = (s) => s && s.v === 1 && s.place && Array.isArray(s.rounds) && s.rounds[s.ri] && Array.isArray(s.order);
  const load = (snap) => { if (valid(snap)) K.api.restore(snap); };
  bridge.on('init', (p) => {
    setMuted(!!p.muted);
    childName = String(p.profile?.nickname ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
    load(p.savedSnapshot);
    render();
  });
  bridge.on('set_muted', (p) => setMuted(!!p.muted));
  bridge.on('pause', () => { quiet(); window.speechSynthesis?.cancel(); store(); });

  // Adımın sesi ve hareketi, sahne yeniden çizildikten sonra başlar.
  let after = null;
  function onStep(a) {
    const S = K.S;
    if (a.id === 'listen') { speak(`${[...$('goal').childNodes].filter((n) => n.nodeName !== 'STRONG').map((n) => n.textContent).join('')} ${$('feedback').textContent}`); return; }
    acted = true;
    document.body.dataset.last = a.id;
    if (a.id.startsWith('watch-')) after = () => showOff(a.id.slice(6));
    else if (a.id.startsWith('pick-') && S.sel) after = () => { if (K.S.sel) solo(K.S.sel); else layers(); };
    else if (a.id.startsWith('pick-') || a.id.startsWith('to-') || a.id === 'fix') after = layers;
    else if (a.id === 'march') after = S.wrong ? () => { quiet(); M.chime(false); } : parade;
    else if (a.id === 'curtain' || (a.id === 'next' && S.step === 'curtain')) after = rehearse;
    else if (a.id.startsWith('gate-')) after = () => { quiet(); M.chime(S.answer === S.rounds[S.ri].type); };
    else after = S.step === 'end' ? parade : quiet;
    relay(S.events); store();
  }
  function restart() { quiet(); delete document.body.dataset.last; acted = false; K.api.reset(K.S.seed + 1); relay(K.S.events); store(); }

  // Sürükle-bırak: çalgıcıyı tutup sahneye ya da köprüye bırakmak, seçip dokunmakla aynı iki adımdır.
  let drag = null, swallow = false;
  document.addEventListener('pointerdown', (e) => {
    const p = e.target.closest('button.player');
    if (p && K.S.step === 'build') drag = { id: p.dataset.inst, x: e.clientX, y: e.clientY, ghost: null, pid: e.pointerId };
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pid) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 14) return;
      drag.ghost = h('div', { class: 'ghost' }, figure(drag.id)); document.body.append(drag.ghost);
    }
    drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.pid) return;
    const d = drag; drag = null;
    if (!d.ghost) return;
    d.ghost.remove();
    if (e.type === 'pointercancel') return;
    swallow = true; setTimeout(() => { swallow = false; }, 0); // yalnız bu bırakışın kendi dokunuşu yutulur
    const zone = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-zone]')?.dataset.zone;
    if (!zone || K.S.place[d.id] === zone) return;
    if (K.S.sel !== d.id) K.api.step('pick-' + d.id);
    K.api.step('to-' + zone);
  };
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);
  document.addEventListener('touchmove', (e) => { if (e.cancelable && !e.target.closest?.('#end')) e.preventDefault(); }, { passive: false });

  document.addEventListener('click', (e) => {
    if (swallow) { swallow = false; return; }
    if (e.target.closest('[data-ga-restart]')) { restart(); return; }
    if (e.target.closest('#replay')) { rehearse(); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });
  $('mute').addEventListener('click', () => { setMuted(!muted); write(PREF, { muted }); });

  let queued = false;
  K.on((ev, action) => {
    if (ev === 'step') onStep(action);
    if (!queued) { queued = true; queueMicrotask(() => { queued = false; render(); const run = after; after = null; run?.(); }); }
  });
  K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-09-07', routes: [{ seed, actions: R.solve(H.S) }] }; };
  K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));
  if (keep) load(read(SAVE));
  setMuted(muted); render();
  window.__GA__ = K.api;
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  relay(K.S.events);
})();
