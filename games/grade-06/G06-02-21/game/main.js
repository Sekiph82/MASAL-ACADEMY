// Devre Mühendisi — görünüm. Kurallar rules.js'te; burada yalnız sahne, tezgâh, dokunma, ses, kayıt ve MASAL köprüsü.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES, K = window.GAKernel(R);
  const $ = (id) => document.getElementById(id);
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const params = new URLSearchParams(location.search);
  const SAVE = 'masal.G06-02-21.kayit', PREF = 'masal.G06-02-21.ayar';
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı: oyun sürer */ } };
  let muted = !!read(PREF)?.muted, seen = null;

  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === false || v === undefined) continue;
      if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...kids.flat().filter((x) => x !== null && x !== false && x !== undefined));
    return e;
  };
  const act = (id, cls, attrs, ...kids) => h('button', { type: 'button', class: cls, 'data-ga-action': id, ...attrs }, ...kids);
  const wireName = (id) => { const { m, t: th } = R.spool(id); return `${t('m.' + m)}, ${t('t.' + th)}`; };

  // ---------------------------------------------------------------- ses (kısa bip sesleri; müzik yok)
  let audio = null;
  function tone(freqs, dur = 0.12, type = 'sine') {
    if (muted) return;
    try {
      audio = audio || new AudioContext();
      freqs.forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * dur;
        o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.09, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
        o.connect(g).connect(audio.destination); o.start(at); o.stop(at + dur);
      });
    } catch { /* ses yoksa oyun sürer */ }
  }
  function speak(text) {
    if (muted || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; speechSynthesis.speak(u);
  }
  function syncMute() {
    const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t(muted ? 'ui.unmute' : 'ui.mute');
  }

  // ---------------------------------------------------------------- lamba ve sahne
  function lamp(b, on, cls = '', label = '') {
    const glow = on ? b : 0;
    const hue = 18 + 34 * b, light = 36 + 58 * b;
    return h('figure', { class: `lamp ${cls} ${on ? 'on' : ''}`, style: `--b:${glow.toFixed(3)};--hot:hsl(${hue} 100% ${light}%)`, 'data-bright': on ? b.toFixed(3) : '0' },
      h('i', { class: 'halo', 'data-ga-world-surface': true }), h('i', { class: 'cap' }), h('i', { class: 'glass' }, h('i', { class: 'coil' })),
      label ? h('figcaption', {}, label) : null);
  }
  const SPRITE = { // cast.webp 4×3: [sütun, satır]
    babySleep: [0, 0], babyCry: [1, 0], cat: [2, 0], catGlasses: [3, 0], catPeer: [0, 1], catCheer: [1, 1], puppHappy: [2, 1], puppPuzzled: [3, 1],
    bakerHappy: [0, 2], bakerDazzled: [1, 2], fisherThumb: [2, 2], fisherShrug: [3, 2],
  };
  const CAST = { // görev → [bekleyen, doğru, yanlış]
    T1: ['babyCry', 'babySleep', 'babyCry'], T2: ['puppPuzzled', 'puppHappy', 'puppPuzzled'], T3: ['catPeer', 'catCheer', 'catGlasses'],
    T4: ['bakerDazzled', 'bakerHappy', 'bakerDazzled'], T5: ['fisherShrug', 'fisherThumb', 'fisherShrug'], T6: ['puppPuzzled', 'puppHappy', 'puppPuzzled'], T7: ['cat', 'catCheer', 'catGlasses'], T8: ['catPeer', 'catCheer', 'catGlasses'],
    K1: ['catPeer', 'catCheer', 'catGlasses'], K2: ['catPeer', 'catCheer', 'catGlasses'], K3: ['catPeer', 'catCheer', 'catGlasses'], K4: ['catPeer', 'catCheer', 'catGlasses'], K5: ['catPeer', 'catCheer', 'catGlasses'],
    E1: ['catPeer', 'catCheer', 'catGlasses'], E2: ['catPeer', 'catCheer', 'catGlasses'], E3: ['catPeer', 'catCheer', 'catGlasses'],
  };
  const SPRITE3 = { // cast3.webp 3×2
    babyDrowsy: [0, 0], babyFussy: [1, 0], momDazzled: [2, 0], momCalm: [0, 1], momSquint: [1, 1], momHush: [2, 1],
  };
  const sprite = (name, cls) => {
    const three = SPRITE3[name], [x, y] = three || SPRITE[name];
    return h('i', { class: `sprite ${three ? 's3' : ''} ${cls}`, 'data-sprite': name, style: `background-position:${x * 100 / (three ? 2 : 3)}% ${y * (three ? 100 : 50)}%`, 'aria-hidden': 'true' });
  };
  // Birinci işte oda, kıskaç kaydıkça tepki verir: bebek ve annesi ışığın fazla mı, az mı olduğunu gösterir.
  const bedroomMood = (len) => (len <= 2 ? ['babyCry', 'momDazzled'] : len < R.NIGHT[0] ? ['babyFussy', 'momDazzled'] : len <= R.NIGHT[1] ? ['babyDrowsy', 'momCalm'] : ['babyDrowsy', 'momSquint']);

  const copyKey = (q, part) => {
    if (q.lid) return `${q.kind}.${part}${q.mode && part !== 'name' ? `.${q.mode}` : ''}`;
    const v = q.id === 'T2' || q.id === 'T4' || q.id === 'T6' ? q.goal : q.id === 'T5' && part === 'goal' ? q.move : q.id === 'T8' && part === 'goal' ? q.dir : null;
    return v ? `${q.id}.${part}.${v}` : `${q.id}.${part}`;
  };
  const goalText = (S, q) => {
    if (q.lid) return lab.goal(q);
    if (q.id === 'K5') return t('K5.goal.' + q.goal);
    if (q.kind === 'dark' && S.step === 'build' && S.cfg.spot) return `${t(q.id + '.goal')} ${t('dark.go')}`;
    if (q.kind === 'exam') {
      if (!q.fixed) return t('exam.goal.' + q.goal);
      const fixed = q.fixed.prop === 'len' ? t('exam.fixed.len', { n: q.fixed.value }) : t(`exam.fixed.${q.fixed.prop}.${q.fixed.value}`);
      return t('exam.goal.fixed.' + q.goal, { fixed });
    }
    return t(q.kind === 'rheo' && S.cfg.second ? 'T7.goal.second' : copyKey(q, 'goal'));
  };
  const longer = (q) => q.len > q.ref.len;
  function feedbackText(q, res, cfg) {
    if (q.lid) return lab.feedback(q, res, cfg);
    if (q.kind === 'dark') {
      const key = q.fault || q.goal;
      if (res.ok) return `${t('dark.ok.' + key)} ${t('dark.fun.' + q.id)}`;
      return t('dark.no.' + (q.id === 'K5' ? q.goal : cfg.spot));
    }
    if (q.kind === 'exam') return res.ok ? t('exam.ok') : t('exam.bad', { why: res.wrong.map((k) => t(`exam.why.${k}.${q.goal}`)).join(' ') });
    const said = q.predict ? ` ${t(res.guessed ? 'ui.guess.right' : 'ui.guess.wrong')}` : '';
    const text = () => {
      if (res.ok) {
        if (q.id === 'T5') return t(longer(q) ? 'T5.ok.far' : 'T5.ok.near');
        if (q.kind === 'rheo' && !cfg.second) return t('T7.ok.first');
        return t(q.id === 'T2' || q.id === 'T6' ? `${q.id}.ok.${q.goal}` : `${q.id}.ok`, q.id === 'T4' ? { wire: wireName(cfg.spool).toLocaleLowerCase('tr') } : {});
      }
      if (res.err === 'E_UNCHANGED') return t(`${q.id}.E_UNCHANGED`);
      if (res.err === 'E_ORDER') {
        // Sırası bozuk iki komşu tel arasında ne fark olduğu söylenir.
        const [a, b] = [q.items[cfg.slots[res.at]], q.items[cfg.slots[res.at + 1]]], x = R.spool(a.wire), y = R.spool(b.wire);
        const why = [a.len !== b.len ? 'len' : null, x.t !== y.t ? 'thick' : null, x.m !== y.m ? 'kind' : null].filter(Boolean).map((k) => t('T8.why.' + k));
        return t('T8.E_ORDER', { a: res.at + 1, b: res.at + 2, why: why.join(' ') });
      }
      let key = `${q.id}.${res.err}`;
      if (q.id === 'T2' || q.id === 'T6') key += '.' + q.goal;
      if (['E_KIND', 'E_COMP', 'E_RHEO'].includes(res.err)) key += '.' + res.dir;
      // Reostada yanlışın çoğu yanlış uçtan saymaktır: nereden sayılacağı söylenir.
      return res.err === 'E_RHEO' ? `${t(key)} ${t('T7.count.' + cfg.end)}` : t(key);
    };
    return text() + said;
  }

  // Lamba yalnız şalter kapalıyken yanar. Devreye dokunulmamışsa şalter kapalıdır (sorun görünür);
  // tel değiştirilirken açılır. İlk işte kıskaç çalışan devrede kaydırılır: ışık anında değişir.
  // Sürgü parmaktayken şalter açıktır: lamba, boyalı sargı ve noktalar birlikte söner, bırakınca şalterle görülür.
  let holding = false;
  let childName = '', acted = false;
  function sceneLight(S, q) {
    if (holding) return { on: false, b: 0 };
    // İkinci sokak: kutudaki ve direkteki tel zaten devrededir; büfede devre "Dene" ile kapanır.
    if (q.lid) return { on: q.kind !== 'knob' || !!S.res, b: S.res ? S.res.b : 0.6 };
    if (q.kind === 'dark') { const v = R.darkView(S); return { on: v.lit, b: v.b }; }
    if (S.res) {
      if (q.kind === 'end') return { on: true, b: S.res.to, from: S.res.from };
      return { on: true, b: S.res.b };
    }
    if (q.kind === 'len') return { on: true, b: R.judge(S).b };
    if (S.cfg.dirty || S.cfg.second || q.kind === 'fair' || q.kind === 'order' || q.kind === 'exam' || q.kind === 'end') return { on: false, b: 0 };
    return { on: true, b: R.judge(S).b };
  }
  const darkness = (b) => (0.84 * (1 - b)).toFixed(3);

  function drawScene(S, q) {
    if (q.kind === 'dark') { $('scene').replaceChildren(town(S, q)); return; }
    if (q.lid) { $('scene').replaceChildren(lab.scene(S, q)); return; }
    const L = sceneLight(S, q), res = S.step === 'result' ? S.res : null;
    const box = h('div', { class: `room s-${q.scene} ${res ? (res.ok ? 'good' : 'bad') : ''}`, 'data-ga-world-surface': true });
    box.style.setProperty('--dark', L.on ? darkness(L.b) : '0.780');
    box.style.setProperty('--v', (L.on ? L.b : 0).toFixed(3));
    if (L.from !== undefined) { box.classList.add('sweep'); box.style.setProperty('--dark-from', darkness(L.from)); }
    box.append(h('i', { class: 'shade', 'data-ga-world-surface': true }));
    if (q.kind === 'fair' || q.kind === 'order') {
      const row = h('div', { class: 'trio' });
      for (let i = 0; i < 3; i++) {
        const id = S.cfg.slots[i], name = id === undefined ? t(`ui.${q.kind === 'order' ? 'post' : 'bench'}`, { n: i + 1 })
          : q.kind === 'order' ? itemName(q.items[id]).replace(/, (?=\d)/, '\n') : wireName(id);
        row.append(lamp(res ? res.lamps[i] : 0, !!res, 'small', name));
      }
      box.append(row);
    } else {
      const label = res && hasBefore(q) ? t('ui.now') : (q.kind === 'spool' && q.ref) || q.id === 'T7' ? t('ui.new') : '';
      const main = lamp(L.b, L.on, 'main', label);
      if (L.from !== undefined) main.style.setProperty('--b-from', Math.max(0.03, L.from).toFixed(3));
      box.append(main);
    }
    if (q.kind === 'spool') {
      if (q.ref) {
        const { m, t: th } = R.spool(q.ref.wire);
        box.append(h('div', { class: 'sample' }, lamp(R.bright(R.resistance(m, th, q.ref.len)), true, 'small'), sampleWire(q.ref.wire, q.ref.len, t('ui.old', { wire: wireName(q.ref.wire), n: q.ref.len }))));
      } else {
        const { m, t: th } = R.spool(q.want);
        box.append(glimpse(q, R.bright(R.resistance(m, th, q.len)), t('ui.want'), 'sample want'));
      }
    }
    if (q.kind === 'rheo') {
      const { m, t: th } = R.spool(q.wire);
      const ref = R.sampleLen(S);
      box.append(h('div', { class: 'sample' }, lamp(R.bright(R.resistance(m, th, ref)), true, 'small'), sampleWire(q.wire, ref, t('ui.sampleWire', { wire: wireName(q.wire), n: ref }))));
    }
    if (q.kind === 'end') {
      const { m, t: th } = R.spool(q.wire), want = R.wantCoil(q).map((n) => R.bright(R.resistance(m, th, n)));
      box.append(h('div', { class: 'sample pair' }, glimpse(q, want[0], t('ui.atStart'), 'want'), glimpse(q, want[1], t('ui.atEnd'), 'want')));
    }
    // Yazı "parladı / loşlaştı" derken önceki hal yanında durur.
    if (res && hasBefore(q)) box.append(glimpse(q, q.kind === 'end' ? res.from : res.was, t('ui.before'), 'before'));
    // Ay ışığı doğru kurulunca sahnede ay belirir.
    if (q.id === 'T7' && res?.ok) box.append(h('i', { class: 'moon', 'aria-hidden': 'true' }));
    const [wait, good, bad] = CAST[q.id];
    let who = res ? (res.ok ? good : bad) : (q.id === 'T4' && q.goal === 'min' ? 'bakerHappy' : wait);
    if (q.id === 'T1') {
      const [baby, mom] = res?.ok ? ['babySleep', 'momHush'] : bedroomMood(S.cfg.len);
      who = baby;
      box.append(sprite(mom, 'who mom'));
    }
    box.append(sprite(who, 'who'));
    $('scene').replaceChildren(box);
  }
  const hasBefore = (q) => q.kind === 'len' || q.kind === 'end' || (q.kind === 'spool' && !q.ref);
  const itemName = (x) => `${wireName(x.wire)}, ${t('ui.units', { n: x.len })}`;
  // Aynı odanın verilen ışıktaki küçük görüntüsü.
  const glimpse = (q, b, text, cls) => h('figure', { class: `glimpse ${cls}` },
    h('div', { class: `view s-${q.scene}`, style: `--v:${b.toFixed(3)}` }, h('i', { class: 'shade', style: `opacity:${darkness(b)}` }), lamp(b, true, 'mini')),
    h('figcaption', {}, text));
  // Örnek telin boyu aralıklar sayılarak okunur.
  const sampleWire = (id, n, text) => h('div', { class: 'swire' },
    h('div', { class: `marks w-${R.spool(id).m} th-${R.spool(id).t}` }, Array.from({ length: n }, (_, i) => h('i', {}, String(i + 1)))),
    h('small', {}, text));

  // ---------------------------------------------------------------- tezgâh
  const reel = (id) => { const { m, t: th } = R.spool(id); return h('i', { class: `reel w-${m} th-${th}`, 'aria-hidden': 'true' }, h('b', {})); };
  const pct = (n) => `${(n / R.COIL) * 100}%`;
  // Akımın hızı: direnç büyüdükçe yükler teli daha yavaş geçer (kapalı devrede her yerde aynı hız).
  const pace = (rw) => `${(0.3 + rw / 40).toFixed(2)}s`;
  const wireR = (id, len) => { const { m, t: th } = R.spool(id); return R.resistance(m, th, len); };

  function wireBoard(S, q) {
    const len1 = q.kind === 'len';
    const id = len1 ? q.wire : S.cfg.spool, { m, t: th } = R.spool(id), len = len1 ? S.cfg.len : q.len;
    const fix = len1 ? q.fix : 0;
    // Aynı boy sabit kıskacın iki yanında da kurulabilir: kıskaç en son bırakıldığı delikte durur.
    const hole = len1 ? (S.cfg.hole ?? (fix < R.COIL / 2 ? fix + len : fix - len)) : q.len;
    const movable = len1 && S.step === 'build';
    const closed = sceneLight(S, q).on;
    const clip = h('i', { class: `clip right ${movable ? 'movable' : ''}`, style: `left:${pct(hole)}`, 'aria-hidden': 'true' });
    // Akım yalnız iki kıskacın arasındaki parçadan geçer; noktalar elektrik yükleridir.
    const span = (a, b) => `left:${pct(Math.min(a, b))};width:${pct(Math.abs(a - b))}`;
    const live = h('i', { class: `wire live w-${m} th-${th} ${closed ? 'flow' : ''}`, style: `${span(fix, hole)};--pace:${pace(wireR(id, len))}` });
    const track = h('div', { class: 'track' },
      h('i', { class: `wire w-${m} th-${th}` }), live,
      h('i', { class: 'clip left', style: `left:${pct(fix)}` }), clip,
      h('div', { class: 'ruler' }, Array.from({ length: R.COIL + 1 }, (_, n) => h('span', { style: `left:${pct(n)}` }, String(n)))));
    if (movable) {
      drag(track, clip, 0, R.COIL, (n) => { if (n !== hole) K.api.step('len-' + n); else render(); }, (n) => {
        // Sürüklerken lamba, telin boyalı parçası, noktalar ve oyuncular tek değerden (kıskacın o anki deliği) çizilir.
        const how = $('bench').querySelector('.how');
        if (how) how.textContent = t('ui.moved', { n: R.holeLen(q, n) });
        live.style.cssText = `${span(fix, n)};--pace:${pace(wireR(id, R.holeLen(q, n)))}`;
        const kept = S.cfg.len;
        S.cfg.len = R.holeLen(q, n);
        if ($('scene').firstChild?.dataset.len !== String(S.cfg.len)) { drawScene(S, q); $('scene').firstChild.dataset.len = String(S.cfg.len); }
        wires();
        S.cfg.len = kept;
      }, fix);
    }
    const info = len1 ? t('ui.charges') : t('ui.fixed', { n: q.len });
    const board = h('div', { class: 'board' }, h('p', { class: 'tag' }, `${wireName(id)} · ${info}`), track);
    // İlk işte tek yönlendirme satırı: ne yapılacağı, sonra neyin olduğu ve sıradaki hareket.
    if (movable && q.id === 'T1' && !q.repeat) board.append(S.cfg.dirty
      ? h('p', { class: 'how', 'data-ga-confirmed': `len-${hole}` }, t('ui.moved', { n: len }))
      : h('p', { class: 'how', 'data-ga-prompt': 'len-5', 'data-ga-label-for': 'len-5' }, t('ui.drag')));
    if (movable) board.append(h('div', { class: 'pegs', style: `--n:${R.COIL}` }, R.holes(q).map((n) =>
      act('len-' + n, `peg ${hole === n ? 'sel' : ''}`, { style: `left:${pct(n)}`, 'aria-label': `${t('ui.ruler')}: ${n}` }, h('i', {})))));
    return board;
  }

  // Kıskaç ve sürgü parmakla sürüklenir; bırakınca en yakın aralığa oturur.
  function drag(track, handle, min, max, done, moved, skip, start) {
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault(); handle.setPointerCapture?.(e.pointerId);
      const box = track.getBoundingClientRect();
      const at = (x) => Math.max(min, Math.min(max, Math.round(((x - box.left) / box.width) * R.COIL)));
      // Kıskaç öteki kıskacın deliğine oturmaz: son geçerli delikte kalır.
      let last = null;
      const spot = (x) => { const n = at(x); if (n !== skip) last = n; return last ?? (n > 0 ? n - 1 : n + 1); };
      start?.();
      const move = (ev) => { const n = spot(ev.clientX); handle.style.left = pct(n); handle.classList.add('held'); moved?.(n); };
      const up = (ev) => { handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up); handle.classList.remove('held'); holding = false; if (ev.type === 'pointerup') done(spot(ev.clientX)); else render(); };
      handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
    });
  }

  // Makaralar dokunularak da sürüklenerek de takılır. Sürüklenen kopya hedefin üstünde bırakılır.
  let swallow = false;
  function carry(button, id, targets) {
    button.addEventListener('pointerdown', (e) => {
      const x0 = e.clientX, y0 = e.clientY;
      let ghost = null;
      button.setPointerCapture?.(e.pointerId);
      const zone = () => [...document.querySelectorAll(targets)];
      const over = (ev) => zone().find((z) => { const r = z.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; });
      const move = (ev) => {
        if (!ghost) {
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 12) return;
          ghost = h('div', { class: 'spool ghost', 'aria-hidden': 'true' }, [...button.children].map((c) => c.cloneNode(true)));
          ghost.style.width = `${button.offsetWidth}px`;
          document.body.append(ghost);
          zone().forEach((z) => z.classList.add('drop'));
        }
        ghost.style.left = `${ev.clientX}px`; ghost.style.top = `${ev.clientY}px`;
        const hit = over(ev);
        zone().forEach((z) => z.classList.toggle('over', z === hit));
      };
      const up = (ev) => {
        button.removeEventListener('pointermove', move); button.removeEventListener('pointerup', up); button.removeEventListener('pointercancel', up);
        if (!ghost) return;
        const hit = ev.type === 'pointerup' && over(ev);
        ghost.remove(); zone().forEach((z) => z.classList.remove('drop', 'over'));
        swallow = true; setTimeout(() => { swallow = false; }, 0);
        if (hit) { if (hit.dataset.gaAction) K.api.step(hit.dataset.gaAction); K.api.step(id); }
      };
      button.addEventListener('pointermove', move); button.addEventListener('pointerup', up); button.addEventListener('pointercancel', up);
    });
    return button;
  }

  function spoolRack(S, q) {
    return h('div', { class: 'rack', 'aria-label': t('ui.rack') }, q.rack.map((id, i) => {
      const on = S.cfg.spool === id;
      return S.step === 'build'
        ? carry(act('spool-' + i, `spool ${on ? 'sel' : ''}`, { 'aria-pressed': String(on) }, reel(id), h('span', {}, wireName(id)), on ? h('small', {}, t('ui.on')) : null), 'spool-' + i, '#bench .track')
        : h('div', { class: `spool ${on ? 'sel' : 'off'}` }, reel(id), h('span', {}, wireName(id)));
    }));
  }

  // Adil yarış ve sıralama işi: üç yuvaya makara takılır. Sıralamada her makaranın üstünde hazır sarılmış boy yazar.
  function fairBoard(S, q) {
    const order = q.kind === 'order';
    const info = (k) => (order ? { id: q.items[k].wire, text: itemName(q.items[k]) } : { id: k, text: wireName(k) });
    const slots = h('div', { class: 'slots' }, [0, 1, 2].map((i) => {
      const k = S.cfg.slots[i], x = k === undefined ? null : info(k);
      const head = order ? t('ui.postRank', { n: i + 1, rank: t(`ui.rank.${q.dir}.${i + 1}`) }) : t('ui.bench', { n: i + 1 });
      const inside = [h('b', {}, head), x ? reel(x.id) : null, h('span', {}, x ? (order ? x.text : `${x.text} · ${t('ui.units', { n: q.len })}`) : t('ui.empty.slot'))];
      return x && S.step === 'build' ? act('take-' + i, 'slot full', {}, ...inside) : h('div', { class: `slot ${x ? 'full' : ''} ${i === S.cfg.slots.length ? 'next-slot' : ''}` }, ...inside);
    }));
    const rack = h('div', { class: `rack ${order ? 'three' : 'six'}`, 'aria-label': t('ui.rack') }, q.rack.map((k, i) => {
      const used = S.cfg.slots.includes(k), x = info(k);
      return S.step === 'build' && !used && S.cfg.slots.length < 3
        ? carry(act('put-' + i, 'spool', {}, reel(x.id), h('span', {}, x.text)), 'put-' + i, '#bench .next-slot')
        : h('div', { class: 'spool off' }, reel(x.id), h('span', {}, x.text));
    }));
    return h('div', { class: 'fair' }, slots, rack);
  }

  // Sınav: üstte kurulan tel, altında üç sütun seçim.
  function examBoard(S, q) {
    const p = S.cfg.pick, full = Object.values(p).every((x) => x !== null);
    const track = h('div', { class: 'track mini' },
      full ? h('i', { class: `wire live w-${p.m} th-${p.t} ${sceneLight(S, q).on ? 'flow' : ''}`, style: `width:${pct(p.len)};--pace:${pace(wireR(`${p.m}.${p.t}`, p.len))}` }) : h('i', { class: 'wire' }),
      h('i', { class: 'clip left', style: 'left:0' }), h('i', { class: 'clip right', style: `left:${pct(p.len ?? R.COIL)}` }));
    const label = (k, v) => (k === 'm' ? t('m.' + v) : k === 't' ? t('t.' + v) : t('ui.units', { n: v }));
    const cols = ['m', 't', 'len'].map((k) => h('div', { class: 'col' }, h('b', {}, t('exam.prop.' + k)), q.order[k].map((v, i) => {
      const fixed = q.fixed?.prop === k, sel = p[k] === v;
      return S.step === 'build' && !fixed ? act(`pick-${k}-${i}`, `pick ${sel ? 'sel' : ''}`, { 'aria-pressed': String(sel) }, label(k, v))
        : h('div', { class: `pick ${sel ? 'sel' : 'off'}` }, label(k, v));
    })));
    return h('div', { class: 'board exam' }, track, h('div', { class: 'cols' }, cols));
  }

  // Karanlık Şehir sokağı: beş tanınır yer yan yana. Onarılan yerin ışığı yanar ve sonraki işlerde de yanık kalır.
  const PLACES = [ // [sol %, sağ %, oyuncu, oyuncunun yeri %, hareket]
    [0, 21.5, 'catCheer', 15.5, 'dance'], [21.5, 41, 'bakerHappy', 36, 'peek'], [41, 61, 'puppHappy', 46.5, 'swing'], [61, 80, 'fisherThumb', 71, 'peek'], [80, 100, 'catGlasses', 82, 'dance'],
  ];
  // Karanlıkta sırası gelen yerin sahibi merakla ya da üzgün bekler.
  const WAITING = ['catPeer', 'bakerDazzled', 'puppPuzzled', 'fisherShrug', 'catPeer'];
  // Meydan saati: beşinci işten önce loş, sonra aydınlık; o işte lambanın parlaklığını izler.
  function clock(light) {
    const el = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text) e.textContent = text; return e; };
    const svg = el('svg', { viewBox: '-50 -50 100 100', class: `clock ${light > 0.5 ? 'bright' : ''}`, 'data-light': light.toFixed(2), 'aria-hidden': 'true' });
    svg.append(el('circle', { r: 47, class: 'cface' }), el('circle', { r: 47, class: 'cglow', opacity: light.toFixed(2) }));
    for (const [n, x, y] of [[12, 0, -26], [3, 32, 8], [6, 0, 40], [9, -32, 8]]) svg.append(el('text', { x, y }, String(n)));
    // Saat sekiz: akşam.
    svg.append(el('path', { d: 'M0 0 L-16 9', class: 'chour' }), el('path', { d: 'M0 0 L0 -23', class: 'cmin' }), el('circle', { r: 4, class: 'cpin' }));
    return svg;
  }
  const toon = (who, x, move) => { const e = sprite(who, move); e.classList.replace('sprite', 'toon'); e.style.left = `${x}%`; return e; };
  function town(S, q) {
    const view = R.darkView(S), res = S.step === 'result' ? S.res : null;
    const box = h('div', { class: 'room town', 'data-ga-world-surface': true });
    const art = h('div', { class: 'street-art' });
    PLACES.forEach(([from, to, who, x, move], i) => {
      const id = 'K' + (i + 1), now = q.id === id, done = S.records.some((r) => r.id === id);
      const glow = done ? 1 : now && view.lit ? 0.25 + 0.75 * view.b : 0;
      // Sırası gelen yerde sahibi karanlıkta bekler: nerenin onarılacağı buradan anlaşılır.
      if (!glow) { if (now) art.append(toon(WAITING[i], x, 'peek waiting')); return; }
      const fresh = now && res?.ok;
      const mask = `linear-gradient(90deg, transparent ${from - 2}%, #000 ${from + 1}%, #000 ${to - 1}%, transparent ${to + 2}%)`;
      art.append(h('i', { class: `glow ${fresh ? 'fresh' : ''}`, 'data-place': id, style: `opacity:${glow.toFixed(2)};-webkit-mask-image:${mask};mask-image:${mask}` }));
      if (done || fresh) art.append(toon(who, x, move));
    });
    art.append(clock(S.records.some((r) => r.id === 'K5') ? 1 : q.id === 'K5' && view.lit ? view.b : 0));
    box.append(art);
    return box;
  }

  // Karanlık Şehir: büyük devre çizimi. Parçaya dokunulup şalter indirilir ya da parça parmakla onarılır (o da şalteri indirir).
  function darkBoard(S, q) {
    const D = window.DARK_VIEW, build = S.step === 'build';
    const view = { ...R.darkView(S), names: q.id === 'K5' ? null : Object.fromEntries(R.SPOTS.map((id) => [id, t('dark.spot.' + id)])) };
    const art = h('div', { class: 'dart' }, D.drawing(view));
    // Her dokunma kutusu kendi parçasının üstündedir; boş yuvanın yanında duran yedek pilin de ayrı kutusu vardır.
    const boxes = R.SPOTS.map((id) => [id, id]).concat(view.cells.includes(0) ? [['cells', 'spare']] : []);
    if (q.id !== 'K5') for (const [id, at] of boxes) {
      const [x, y, w, ht] = D.SPOTS[at], sel = S.cfg.spot === id;
      const attrs = { style: `left:${(100 * x) / D.W}%;top:${(100 * y) / D.H}%;width:${(100 * w) / D.W}%;height:${(100 * ht) / D.H}%`, 'aria-label': t('dark.spot.' + at), 'aria-pressed': String(sel) };
      const spot = build ? act('spot-' + id, `dspot ${sel ? 'sel' : ''}`, attrs) : h('i', { class: `dspot ${sel ? 'sel' : ''}`, style: attrs.style });
      if (build) mend(spot, id, art, view);
      art.append(spot);
    }
    const opts = q.id === 'K5' ? h('div', { class: 'dopts' }, q.rack.map((o) => (build
      ? act('spot-' + o, `pick ${S.cfg.spot === o ? 'sel' : ''}`, { 'aria-pressed': String(S.cfg.spot === o) }, t('dark.opt.' + o))
      : h('div', { class: `pick ${S.cfg.spot === o ? 'sel' : 'off'}` }, t('dark.opt.' + o))))) : null;
    // Açılışta ne yapılacağı tek satırda; seçimden sonra satır seçimi söyler, sıradaki hareket şalterdir.
    const first = build && S.cfg.spot === null;
    const how = q.id === 'K5' ? null : first
      ? h('p', { class: 'how', 'data-ga-prompt': 'spot', 'data-ga-label-for': 'spot-lamp' }, t('dark.how'))
      : h('p', { class: 'how', 'data-ga-confirmed': `spot-${S.cfg.spot}` }, build ? t('dark.chosen', { part: t('dark.spot.' + S.cfg.spot) }) : t('dark.how'));
    return h('div', { class: 'board dark' }, how, art, opts);
  }

  // El hareketi: parçayı tutup sürüklemek onu onarır gibi oynatır; bırakınca şalter iner ve sonuç görülür.
  function mend(button, id, art, view) {
    button.addEventListener('pointerdown', (e) => {
      const x0 = e.clientX, y0 = e.clientY;
      let far = 0, moved = false;
      button.setPointerCapture?.(e.pointerId);
      const move = (ev) => {
        far = Math.max(far, Math.hypot(ev.clientX - x0, ev.clientY - y0));
        if (far < 12) return;
        moved = true;
        const r = art.getBoundingClientRect(), D = window.DARK_VIEW;
        const next = D.drawing(view, { spot: id, x: ((ev.clientX - r.left) * D.W) / r.width, y: ((ev.clientY - r.top) * D.H) / r.height, p: Math.min(1, far / 90) });
        art.querySelector('svg').replaceWith(next);
      };
      const up = (ev) => {
        button.removeEventListener('pointermove', move); button.removeEventListener('pointerup', up); button.removeEventListener('pointercancel', up);
        if (!moved) return;
        swallow = true; setTimeout(() => { swallow = false; }, 0);
        if (ev.type === 'pointerup' && far >= 40) { K.api.step('spot-' + id); K.api.step('switch'); } else render();
      };
      button.addEventListener('pointermove', move); button.addEventListener('pointerup', up); button.addEventListener('pointercancel', up);
    });
  }

  function rheostat(S, q) {
    const build = S.step === 'build', end = S.cfg.end, kindEnd = q.kind === 'end';
    const p0 = S.cfg.pos, p1 = kindEnd && p0 !== null ? R.farEnd(q, p0) : p0;
    const pos = kindEnd && !build ? p1 : p0;
    const knob = pos === null ? null : h('i', { class: `knob ${build && !kindEnd ? 'movable' : ''} ${!build && kindEnd ? 'run' : ''}`, style: `left:${pct(pos)};--from:${pct(p0)};--to:${pct(p1)}`, 'aria-hidden': 'true' }, h('em', {}, t('ui.slider')));
    // Devreye giren sargı şalter kapalıyken boyanır: takılı uçtan sürgüye kadar; gerisi ölü kalır.
    const closed = sceneLight(S, q).on;
    const coil = (p) => R.coilLength(end, p);
    const used = closed && end && pos !== null ? h('i', { class: `used ${kindEnd ? 'run' : ''} ${end}`, style: `--from:${pct(coil(p0))};--to:${pct(coil(p1))};width:${pct(coil(pos))}` }) : null;
    const track = h('div', { class: 'track coiltrack' }, h('i', { class: 'rod' }), h('i', { class: 'turns' }), used, knob);
    if (build && !kindEnd) drag(track, knob, 0, R.COIL, (n) => { if (n !== S.cfg.pos) K.api.step('pos-' + n); else render(); }, wires, undefined,
      () => { holding = true; track.querySelector('.used')?.remove(); drawScene(S, q); wires(); });
    const term = (e) => {
      const inside = [h('b', {}, t('ui.term.' + e)), h('small', {}, end === e ? t('ui.clip') : '')];
      return build && kindEnd ? act('end-' + e, `term ${e} ${end === e ? 'sel' : ''}`, { 'aria-pressed': String(end === e) }, ...inside) : h('div', { class: `term ${e} ${end === e ? 'sel' : ''}` }, ...inside);
    };
    const mid = h('div', { class: 'coilbox' }, track);
    const peg = (n) => act('pos-' + n, `peg ${S.cfg.pos === n ? 'sel' : ''}`, { style: `left:${pct(n)}`, 'aria-label': `${t('ui.slider')}: ${n}` }, h('i', {}));
    if (build) mid.append(h('div', { class: `pegs ${kindEnd ? 'starts' : ''}`, style: `--n:${R.COIL + 1}` }, (kindEnd ? R.startPegs(q) : Array.from({ length: R.COIL + 1 }, (_, n) => n)).map(peg)));
    if (kindEnd) mid.append(h('p', { class: 'arrow' }, t(q.slideRight ? 'ui.slideRight' : 'ui.slideLeft')));
    return h('div', { class: 'board' }, h('p', { class: 'tag' }, t('ui.rheostat')), h('div', { class: 'rheo' }, term('a'), mid, term('b')));
  }

  function lever(S) {
    const sw = () => h('i', { class: 'sw', 'aria-hidden': 'true' });
    if (S.step === 'result') {
      const q = R.task(S), label = q.kind === 'rheo' && !S.cfg.second ? 'ui.otherScene' : S.ti + 1 < S.tasks.length ? 'ui.next' : 'ui.finish';
      return S.res.ok || q.kind === 'exam' ? act('next', 'go next', {}, sw(), t(label)) : act('fix', 'go fix', {}, sw(), t('ui.fix'));
    }
    const q = R.task(S), ready = R.ready(S);
    return ready ? act('switch', 'go lever', { 'data-ga-prompt': S.ti === 0 ? 'switch' : null }, sw(), t(q.kind === 'len' ? 'ui.keep' : q.lid ? `${q.kind}.go` : 'ui.switch'))
      : h('button', { type: 'button', class: 'go lever', disabled: true }, sw(), t(q.predict && R.built(S) ? 'ui.wait.guess' : q.id === 'K5' ? 'ui.wait.bridge' : 'ui.wait.' + q.kind));
  }
  // Şalterden önce tahmin: devre hazır olunca şalterin yanında sorulur.
  function predictCard(S, q) {
    if (S.step !== 'build' || !q.predict || !R.built(S)) return null;
    const label = (g) => (q.kind === 'fair' ? t('ui.benchKind', { n: Number(g) + 1, kind: t('m.' + R.spool(S.cfg.slots[g]).m) }) : t(`${q.id}.guess.${g}`));
    return h('div', { class: 'predict' }, h('p', {}, t(`${q.id}.predict`)), h('div', {}, R.guesses(q).map((g) =>
      act('guess-' + g, `guess ${S.cfg.guess === g ? 'sel' : ''}`, { 'aria-pressed': String(S.cfg.guess === g) }, label(g)))));
  }
  // Tahmin düğmeleri şalterin üstünde durur: kablolar şaltere yandan geldiği için üstlerinden geçmez.
  const side = (S, q) => { const card = q.kind === 'hid' ? lab.answers(S, q) : predictCard(S, q); return card ? h('div', { class: 'side' }, card, lever(S)) : lever(S); };
  const battery = () => h('div', { class: 'battery', 'aria-hidden': 'true' }, h('b', {}, '+'), h('i', {}), h('b', {}, '−'));

  const lab = window.LAB({ h, act, t, lamp: (...a) => lamp(...a), meter: (b) => meter(b), reel: (id) => reel(id), sprite, carry: (...a) => carry(...a), R });

  // ---------------------------------------------------------------- kablolar
  // Ekrandaki parçaların yerinden tek halka çizilir: pil → devredeki tel → şalter → lamba → pil. Adil yarışta üç ayrı halka.
  const NS = 'http://www.w3.org/2000/svg';
  function wires() {
    const svg = $('wires'), S = K.S;
    svg.replaceChildren();
    if (!S || S.step === 'done' || S.step === 'rest') return;
    const q = R.task(S), origin = $('world').getBoundingClientRect(), on = sceneLight(S, q).on;
    const at = (sel, root = document) => { const e = typeof sel === 'string' ? root.querySelector(sel) : sel; if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left - origin.left, r: r.right - origin.left, t: r.top - origin.top, b: r.bottom - origin.top, x: r.left - origin.left + r.width / 2, y: r.top - origin.top + r.height / 2 }; };
    const add = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text) e.textContent = text; svg.append(e); return e; };
    const path = (pts) => 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L');
    // Akım noktaları: hız devrenin direncine göre.
    const flow = (pts, loop, rw) => add('path', { d: path(pts), class: 'current', 'data-loop': loop, style: `animation-duration:${pace(rw)}` });
    // Akım yalnız kapalı halkada çizilir; her parça kendi halkasının numarasını taşır (qa/circuit.mjs bunu denetler).
    const cable = (pts, live, loop = 0, rw = 0) => {
      add('path', { d: path(pts), class: 'cable' });
      if (live) flow(pts, loop, rw);
    };
    const knife = (a, b, y, closed, loop = 0) => {
      const w = b - a, tip = closed ? [b, y] : [a + w * 0.82, y - w * 0.55];
      add('path', { d: `M${a} ${y} L${tip[0]} ${tip[1]}`, class: 'knife', 'data-loop': loop, 'data-closed': closed });
      for (const x of [a, b]) add('circle', { cx: x, cy: y, r: 5, class: 'post' });
    };
    if (q.kind === 'fair' || q.kind === 'order' || q.kind === 'hid') {
      const lamps = document.querySelectorAll('.trio .lamp'), slots = document.querySelectorAll('.slots > *');
      // Her lamba kendi yuvasının üstünde durur: kablolar komşu lambanın üstünden geçmez.
      lamps.forEach((l, i) => {
        l.style.left = '0px';
        if (slots[i]) l.style.left = `${at(slots[i]).x - at(l).x}px`;
      });
      lamps.forEach((l, i) => {
        // Kablolar ampulün camına değil, duyundaki iki uca bağlanır.
        const cap = at('.cap', l), s = at(slots[i]);
        if (!cap || !s) return;
        const k = S.cfg.slots[i], tested = S.cfg.now ?? null;
        const full = q.kind === 'hid' ? i === 0 || tested !== null : k !== undefined, live = on && full;
        const hidWire = q.kind === 'hid' && full ? (i === 0 ? q.box : q.rack[tested]) : null;
        const rw = !full ? 0 : hidWire ? R.resistance(hidWire.m, hidWire.t, hidWire.len) : q.kind === 'order' ? wireR(q.items[k].wire, q.items[k].len) : wireR(k, q.len);
        const x0 = s.l + 22, x1 = s.r - 22, yl = cap.y, ym = (s.t + at('.glass', l).b) / 2 + 14;
        // Sol kolda pil (artı üstte, eksi altta), sağ kolda şalter.
        cable([[cap.l + 2, yl], [x0, yl], [x0, ym - 24]], live, i, rw);
        cable([[x0, ym + 24], [x0, s.t]], live, i, rw);
        // Sağ kolun noktaları yuvadan şaltere, şalterden lambaya yürür (pilden pile tek yön).
        cable([[x1, ym - 16], [x1, yl], [cap.r - 2, yl]], live, i, rw);
        cable([[x1, s.t], [x1, ym + 16]], live, i, rw);
        // Devre yuvadaki telden tamamlanır.
        if (live) flow([[x0, s.t], [x0, s.t + 8], [x1, s.t + 8], [x1, s.t]], i, rw);
        add('path', { d: path([[x0, s.t], [x0, s.t + 8], [x1, s.t + 8], [x1, s.t]]), class: full ? 'jumper' : 'jumper open' });
        add('rect', { x: x0 - 11, y: ym - 24, width: 22, height: 24, rx: 3, class: 'cell-plus' });
        add('rect', { x: x0 - 11, y: ym, width: 22, height: 24, rx: 3, class: 'cell-minus' });
        add('text', { x: x0, y: ym - 12, class: 'sign plus' }, '+');
        add('text', { x: x0, y: ym + 12, class: 'sign minus' }, '−');
        const tip = live ? [x1, ym - 16] : [x1 + 20, ym - 9];
        add('path', { d: `M${x1} ${ym + 16} L${tip[0]} ${tip[1]}`, class: 'knife', 'data-loop': i, 'data-closed': live });
        for (const y of [ym - 16, ym + 16]) add('circle', { cx: x1, cy: y, r: 5, class: 'post' });
      });
      // Üç şalteri birlikte indiren büyük kol.
      const big = at('.go .sw');
      if (big) knife(big.l + 8, big.r - 8, big.y + 6, on, 'all');
      return;
    }
    if (q.lid) { lab.wires(S, q, { at, cable, knife, on, bench: at('#bench') }); return; }
    const bat = at('.battery'), sw = at('.go .sw'), bench = at('#bench'), cap = at('.lamp.main .cap');
    if (!cap || !bat || !sw) return;
    // Şaltere gelen kablo düğmenin hemen solundaki boşluktan iner; üstündeki tahmin kartından geçmez.
    const sy = sw.y + 6, a = sw.l + 8, b = sw.r - 8, gate = at('.go').l - 5;
    const rheo = q.kind === 'end' || q.kind === 'rheo';
    const k = rheo ? $('bench').querySelector('.knob') : null, knob = k && at(k);
    const rw = rheo ? (knob && S.cfg.end ? wireR(q.wire, R.coilLength(S.cfg.end, S.step === 'result' && q.kind === 'end' ? R.farEnd(q, S.cfg.pos) : S.cfg.pos)) : 0)
      : q.kind === 'len' ? wireR(q.wire, S.cfg.len) : q.kind === 'exam' ? (on ? wireR(`${S.cfg.pick.m}.${S.cfg.pick.t}`, S.cfg.pick.len) : 0) : wireR(S.cfg.spool, q.len);
    // Odadaki kablolar tavandan ve duvar kenarından gider: beşiğin, oyuncuların ve örneklerin üstünden geçmez.
    const top = 4, wallL = 6, wallR = bench.r - 6;
    cable([[cap.l + 4, cap.t + 6], [cap.l + 4, top], [wallL, top], [wallL, bat.t - 10], [bat.x, bat.t - 10], [bat.x, bat.t]], on, 0, rw);
    cable([[b, sy], [wallR, sy], [wallR, top], [cap.r - 4, top], [cap.r - 4, cap.t + 6]], on, 0, rw);
    knife(a, b, sy, on);
    if (rheo) {
      // Reosta yolu kopuksuzdur: pil → takılı uç → sargı → sürgü → çubuk → şalter. Boş uca pil kablosu gitmez.
      const end = S.cfg.end, ta = at('.term.a'), tb = at('.term.b'), coil = at('.coiltrack .turns'), rod = at('.coiltrack .rod');
      const cy = coil.y, over = Math.min(ta.t, tb.t) - 9, x1 = rod.r - 4;
      // Sargının iki ucu kendi bağlantı noktasına sabittir.
      add('path', { d: path([[ta.r, cy], [coil.l, cy]]), class: 'lead' });
      add('path', { d: path([[coil.r, cy], [tb.l, cy]]), class: 'lead' });
      if (end === 'a') cable([[bat.r, bat.b - 12], [bat.r + 8, bat.b - 12], [bat.r + 8, ta.y], [ta.l, ta.y]], on, 0, rw);
      else if (end === 'b') cable([[bat.x, bat.b], [bat.x, bench.b - 7], [tb.x, bench.b - 7], [tb.x, tb.b]], on, 0, rw);
      else cable([[bat.x, bat.b], [bat.x, bat.b + 18]], false);
      add('circle', { cx: ta.l, cy: ta.y, r: 6, class: end === 'a' ? 'post' : 'socket' });
      add('circle', { cx: tb.x, cy: tb.b, r: 6, class: end === 'b' ? 'post' : 'socket' });
      cable([[x1, rod.y], [x1, over], [gate, over], [gate, sy], [a, sy]], on && !!knob, 0, rw);
      if (on && knob && end) {
        // Akım yalnız takılı uç ile sürgü arasındaki sargıdan, sonra sürgüden çubuğa geçer.
        flow(end === 'a' ? [[ta.r, cy], [knob.x, cy]] : [[tb.l, cy], [knob.x, cy]], 0, rw);
        flow([[knob.x, cy], [knob.x, rod.y], [x1, rod.y]], 0, rw);
      }
      // Sürgü kayarken akım da onunla yürür.
      if (k?.getAnimations().length) requestAnimationFrame(wires);
      return;
    }
    const clips = [at('.clip.left'), at('.clip.right')].sort((p, r) => p.x - r.x), [lo, hi] = clips;
    const over = lo.t - 5;
    cable([[bat.r, bat.b - 12], [bat.r + 14, bat.b - 12], [bat.r + 14, over], [lo.x, over], [lo.x, lo.t]], on, 0, rw);
    cable([[hi.x, hi.t], [hi.x, over], [gate, over], [gate, sy], [a, sy]], on, 0, rw);
  }
  addEventListener('resize', () => requestAnimationFrame(() => { pageNotes(); wires(); }));
  document.fonts.ready.then(() => { pageNotes(); wires(); });

  const meter = (b) => h('span', { class: 'meter', 'aria-label': `${t('ui.light')}: ${Math.round(b * 5)}/5` }, Array.from({ length: 5 }, (_, i) => h('i', { class: b * 5 > i + 0.3 ? 'full' : '' })));
  function notebook(S) {
    const items = S.notes.filter((n) => !n.fault).reverse().map((n) => {
      const q = S.tasks.find((x) => x.id === n.id);
      if (q.lid) return h('li', {}, lab.note(q));
      if (n.slots) {
        if (q.kind === 'order') return h('li', {}, t('T8.note'));
        return h('li', { class: 'data' }, h('span', {}, t('T3.note')), h('div', {}, n.slots
          .map((id) => ({ id, b: R.bright(wireR(id, q.len)) }))
          .map(({ id, b }) => h('figure', {}, lamp(b, true, 'mini'), meter(b), h('figcaption', {}, t('m.' + R.spool(id).m))))));
      }
      return h('li', {}, t(q.id === 'T2' ? `T2.note.${q.goal}` : q.id === 'T5' ? (longer(q) ? 'T5.note.far' : 'T5.note.near') : `${q.id}.note`));
    });
    // Vardiya bitince defterin yerini özet kartı alır. Son işte defter kapalıdır.
    if (S.step === 'done') { $('notebook').replaceChildren(); return; }
    const now = R.task(S);
    if (now.solo) {
      // Yardımsız işte not açılmaz; sütunda nerede olunduğu durur (doğru ya da yanlış bilgisi vermez).
      const group = S.tasks.filter((x) => (now.kind === 'exam' ? x.kind === 'exam' && x.round === now.round : x.lid ? x.lid === now.lid : x.id === now.id));
      const done = (x) => S.records.some((r) => r.id === x.id && r.round === (x.round || 0));
      const steps = group.length > 1 ? h('ol', { class: 'steps' }, group.map((x, i) => h('li', { class: done(x) ? 'done' : x.id === now.id ? 'now' : '' },
        h('b', {}, t(now.kind === 'exam' ? 'ui.stepExam' : 'ui.stepJob', { n: i + 1 })), h('span', {}, t(done(x) ? 'ui.stepDone' : x.id === now.id ? 'ui.stepNow' : 'ui.stepWait'))))) : null;
      $('notebook').replaceChildren(h('h2', {}, t('ui.notebook')), h('div', { class: 'none' }, h('p', {}, t(now.kind === 'exam' ? 'ui.solo' : 'ui.soloJob')), steps, h('p', { class: 'safety' }, t('ui.safety'))));
      return;
    }
    $('notebook').replaceChildren(h('h2', {}, t('ui.notebook')), items.length ? h('ul', {}, items) : h('div', { class: 'none' }, h('p', {}, t('ui.empty')), h('p', { class: 'safety' }, t('ui.safety'))));
    if (noteCount !== items.length) { noteCount = items.length; notePage = 0; }
    pageNotes();
  }
  // Defterde yalnız tam sığan notlar görünür, en yenisi üstte; eskiler düğmeyle sayfa sayfa açılır.
  let notePage = 0, noteCount = 0;
  function pageNotes() {
    const box = $('notebook'), ul = box.querySelector('ul');
    if (!ul) return;
    box.querySelector('.pager')?.remove();
    const notes = [...ul.children];
    notes.forEach((li) => { li.hidden = false; });
    if (ul.scrollHeight <= ul.clientHeight + 1) return;
    const button = h('button', { type: 'button', class: 'pager' }, t('ui.older'));
    box.append(button);
    // Durak kartı açıkken düğme altta kalır: gösterilmez.
    if (K.S.step === 'rest') button.hidden = true;
    const gap = parseFloat(getComputedStyle(ul).rowGap) || 0, room = ul.clientHeight;
    const pages = [[]];
    let used = 0;
    for (const li of notes) {
      const need = li.offsetHeight + (used ? gap : 0);
      if (used && used + need > room) { pages.push([li]); used = li.offsetHeight; } else { pages[pages.length - 1].push(li); used += need; }
    }
    const page = notePage % pages.length;
    notes.forEach((li) => { li.hidden = !pages[page].includes(li); });
    button.textContent = t(page === pages.length - 1 ? 'ui.newest' : 'ui.older');
    button.addEventListener('click', () => { notePage = page + 1; pageNotes(); wires(); });
  }

  // ---------------------------------------------------------------- sokak
  // Her biten iş sokakta bir pencere yakar; vardiya sonunda pencereler sırayla yanar ve bütün sokak görünür.
  const windowsLit = (S) => {
    const q = S.tasks[S.ti], now = S.step === 'result' && S.res.ok && q.id[0] === 'T' && !(q.kind === 'rheo' && !S.cfg.second) ? 1 : 0;
    return Math.min(8, S.records.filter((r) => r.id[0] === 'T').length + now);
  };
  function house(S, q, i) {
    const rec = S.records.find((r) => r.id === q.id), { m, t: th } = R.spool('nikel.ince');
    const b = q.kind === 'len' ? R.bright(R.resistance(m, th, R.NIGHT[0])) : 0.72;
    const face = { T1: 'babySleep', T2: 'puppHappy', T3: 'catCheer', T4: 'bakerHappy', T5: 'fisherThumb', T6: 'momCalm', T7: 'cat', T8: 'catCheer' }[q.id];
    return h('li', { class: `house ${rec?.clean ? 'self' : 'again'}`, style: `--i:${i}` }, h('i', { class: 'roof' }),
      h('div', { class: `window s-${q.scene}`, style: `--v:${b.toFixed(2)}` }, sprite(face, 'face')),
      h('b', {}, t(copyKey(q, 'name'))), h('em', {}, t(rec?.clean ? 'ui.self' : 'ui.retryShort')));
  }

  // ---------------------------------------------------------------- durak
  // Oturum arası: ne bitti, sırada ne var; süre ve ödül baskısı yok. Çocuk burada bırakabilir.
  function rest(S, q) {
    const card = $('rest');
    // Aydınlanmış sokakta meydan saati de yanar: yüzü, sayıları ve kolları görünür.
    const art = (kind) => (kind === 'jobs' ? h('div', { class: 'rest-town', 'aria-hidden': 'true' }, clock(1)) : q.lid ? h('div', { class: 'rest-town two', 'aria-hidden': 'true' }) : null);
    card.hidden = S.step !== 'rest';
    if (card.hidden) { card.replaceChildren(); return; }
    const next = restKey(q);
    card.replaceChildren(h('div', { class: 'rest-card' },
      h('h2', {}, t(`rest.${next}.title`)),
      art(next),
      h('p', {}, t(`rest.${next}.text`)),
      keep || bridge.embedded ? h('p', { class: 'saved' }, t('rest.saved')) : null,
      act('resume', 'go', {}, t('rest.go'))));
  }

  // Yeni bölümün durağı kendi adıyla; on işi geçen bölümde "sürüyor" durağı.
  const restKey = (q) => (q.lid ? (q.n >= R.SITTING ? 'more' : q.kind) : R.sitting(q));
  // ---------------------------------------------------------------- çizim
  function render() {
    const S = K.S; if (!S) return;
    const q = R.task(S), res = S.step === 'result' ? S.res : null;
    document.body.dataset.task = q.id; document.body.dataset.step = S.step;
    document.body.dataset.kind = q.kind;
    document.body.dataset.trio = String(q.kind === 'fair' || q.kind === 'order' || q.kind === 'hid');
    const jobs = S.tasks.filter((x) => x.kind !== 'exam' && x.kind !== 'dark' && !x.repeat && !x.lid);
    const where = q.lid ? t('ui.place', { name: t(`${q.kind}.name`), n: q.n + 1 }) : q.kind === 'dark' ? t('ui.dark', { n: q.id.slice(1) }) : q.kind === 'exam' ? t('ui.exam', { n: q.id.slice(1) }) : q.repeat ? `${t('ui.repeat')} · ${t(copyKey(q, 'name'))}`
      : `${t('ui.task', { n: jobs.indexOf(q) + 1, total: jobs.length })} · ${t(copyKey(q, 'name'))}`;
    $('level').textContent = where;
    // İkinci sokakta üstteki evler o sokağın işlerini gösterir: her biten iş bir pencere yakar.
    const street = q.lid ? S.tasks.filter((x) => x.lid) : jobs;
    const solvedNow = S.step === 'result' && S.res.ok;
    const isLit = (x, i) => (q.lid ? S.records.some((r) => r.id === x.id) || (solvedNow && x === q) : i < windowsLit(S));
    const lit = street.filter(isLit).length;
    $('progress').replaceChildren(...street.map((x, i) => h('li', { class: isLit(x, i) ? `lit ${solvedNow && x === q ? 'fresh' : ''}` : x === q ? 'now' : '' }, h('i', {}))));
    $('progress').classList.toggle('long', street.length > 12);
    $('progress').setAttribute('aria-label', t(q.lid ? 'ui.windows.street' : 'ui.windows', { n: lit, total: street.length }));
    $('goal').textContent = goalText(S, q);
    // Açılışta selam: ad yalnız ekranda durur (kayda, olaylara ve sesli okumaya girmez).
    if (!acted) $('goal').prepend(h('strong', { class: 'hello' }, hello('ui.hello')));
    const fb = $('feedback');
    const msg = res ? feedbackText(q, res, S.cfg) : S.hint ? t(q.lid ? copyKey(q, q.help === 2 ? 'show' : 'hint') : `${q.id}.hint`) : q.lid && q.help === 1 ? t(copyKey(q, 'remind')) : '';
    fb.textContent = msg; fb.className = res ? (res.ok ? 'good' : 'bad') : 'tip'; fb.hidden = !msg;
    if (res) fb.setAttribute('data-ga-confirmed', 'switch'); else fb.removeAttribute('data-ga-confirmed');
    $('hint').hidden = S.step !== 'build' || !!S.hint || !!q.solo;
    if (S.step === 'rest') { $('goal').textContent = t(`rest.${restKey(q)}.title`); }
    drawScene(S, q);
    const trio = q.kind === 'fair' || q.kind === 'order' || q.kind === 'hid';
    const panel = q.lid ? lab.board(S, q) : q.kind === 'dark' ? darkBoard(S, q) : q.kind === 'exam' ? examBoard(S, q) : trio ? fairBoard(S, q) : q.kind === 'end' || q.kind === 'rheo' ? rheostat(S, q)
      : q.kind === 'spool' ? h('div', { class: 'two' }, wireBoard(S, q), spoolRack(S, q)) : wireBoard(S, q);
    rest(S, q);
    $('bench').replaceChildren(...(S.step === 'done' || S.step === 'rest' ? [] : [trio || q.kind === 'dark' || q.kind === 'log' ? null : battery(), panel, side(S, q)].filter(Boolean)));
    notebook(S);
    wires();
    const end = $('end');
    end.hidden = S.step !== 'done';
    if (S.step === 'done') {
      const name = (id) => t(copyKey(S.tasks.find((x) => x.id === id), 'name'));
      const exam = S.records.filter((r) => r.id[0] === 'E');
      const shown = (r) => S.tasks.find((x) => x.id === r.id)?.help === 2;
      const mastery = !S.mastery ? 'no' : exam.length > 3 ? 'later' : 'yes';
      const rows = [['len', ['T1']], ['thick', ['T2', 'T5']], ['kind', ['T3', 'T4']], ['rheo', ['T6', 'T7']], ['both', ['T8']]].map(([key, ids]) => {
        const again = S.records.filter((r) => ids.includes(r.id) && !r.clean).map((r) => name(r.id));
        return h('li', { class: again.length ? 'again' : 'self' }, h('span', {}, t('ui.learn.' + key)), h('em', {}, again.length ? t('ui.retry', { jobs: again.join(', ') }) : t('ui.self')));
      });
      end.replaceChildren(h('div', { class: 'street' },
        h('h2', {}, `${hello('ui.bye')} ${S.records.filter((r) => r.id[0] !== 'K' && !shown(r)).every((r) => r.clean) ? t('ui.allClean') : t('ui.done')}`),
        h('ul', { class: 'houses' }, S.tasks.filter((x) => x.kind !== 'dark').slice(0, 8).map((x, i) => house(S, x, i))),
        h('p', { class: `mastery ${mastery}` }, t('ui.mastery.' + mastery)),
        h('div', { class: 'below' }, h('h3', {}, t('ui.learned')), h('ul', {}, rows, h('li', { class: 'self' }, h('span', {}, t('ui.learn.street')), h('em', {}, t('ui.solved')))),
          h('p', { class: 'safety' }, t('ui.safety')), h('p', { class: 'credit' }, t('ui.credit')),
          h('button', { type: 'button', class: 'go', 'data-ga-restart': true }, t('ui.again')))));
    }
  }

  // Sürüklemeden hemen sonraki dokunuşu tarayıcı kaydırma sanıp yutmasın; yalnız defter listesi kayar.
  document.addEventListener('touchmove', (e) => { if (e.cancelable && !e.target.closest?.('#notebook ul, #end')) e.preventDefault(); }, { passive: false, capture: true });

  // ---------------------------------------------------------------- köprü ve kayıt
  const relay = (events) => { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); };
  const keep = !bridge.embedded && !params.has('seed');
  const store = () => { const snapshot = K.api.snapshot(); if (bridge.embedded) bridge.emit('save', { snapshot }); else if (keep) write(SAVE, snapshot); };
  const load = (snap) => { try { const s = R.migrate(snap); if (s) K.api.restore(s); } catch { /* bozuk kayıt: baştan */ } };
  // Kabuk yalnız adı yollar (soyad yok); profil yoksa selam adsız okunur. Ad saklanmaz.
  const hello = (key) => (childName ? t(`${key}.name`, { name: childName }) : t(key));
  bridge.on('init', (p) => {
    muted = !!p.muted; syncMute();
    childName = String(p.profile?.nickname ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
    load(p.savedSnapshot);
    render();
  });
  bridge.on('set_muted', (p) => { muted = !!p.muted; if (muted) window.speechSynthesis?.cancel(); syncMute(); });
  bridge.on('pause', () => { window.speechSynthesis?.cancel(); store(); });

  function onStep(a) {
    const S = K.S;
    if (a.id === 'listen') { speak(`${[...$('goal').childNodes].filter((n) => n.nodeName !== 'STRONG').map((n) => n.textContent).join('')} ${$('feedback').textContent}`); return; }
    acted = true;
    if (a.id === 'switch') { S.res.ok ? tone([523, 659, 784], 0.13) : tone([220, 165], 0.2, 'triangle'); }
    else if (a.id !== 'hint') tone([420], 0.06, 'triangle');
    if (a.id === 'next' && K.S.step === 'done') tone([523, 587, 659, 784, 880, 988, 1047], 0.3);
    relay(S.events); store();
  }
  document.addEventListener('click', (e) => {
    if (swallow) { swallow = false; return; }
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(K.S.seed + 1); relay(K.S.events); store(); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });
  $('mute').addEventListener('click', () => { muted = !muted; write(PREF, { muted }); if (muted) window.speechSynthesis?.cancel(); syncMute(); });

  let queued = false;
  K.on((ev, action) => {
    if (ev === 'step') onStep(action);
    if (!queued) { queued = true; queueMicrotask(() => { queued = false; render(); }); }
  });
  K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-02-21', routes: [{ seed, actions: R.solve(H.S) }] }; };
  K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));
  if (keep) load(read(SAVE));
  syncMute(); render();
  window.__GA__ = K.api;
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  relay(K.S.events);
})();
