// Elektrik Dedektifi (G06-02-22) — görünüm. Kurallar rules.js'te, gerçek zamanlı dövüş dunya.js'te.
// Bu dosya ikisini bağlar: kuralların yol durumunu dövüşe verir, dövüşün "koptu / bitti" olaylarını kurallara adım olarak yazar.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES, K = window.GAKernel(R);
  const params = new URLSearchParams(location.search);
  const $ = (id) => document.getElementById(id);
  const ui = $('ui'), say = $('feedback'), menu = $('menu'), chip = $('chip');
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const PREF = 'masal.G06-02-22.ayar', SAVE = 'masal.G06-02-22.kayit';
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı: oyun sürer */ } };
  const pref = { easy: false, quality: 'oto', muted: false, ...read(PREF) };
  const setPref = (o) => { Object.assign(pref, o); write(PREF, pref); };

  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (k === 'on') e.addEventListener('click', v); else if (v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
    e.append(...kids.filter((x) => x !== null && x !== false)); return e;
  };
  const act = (id, cls, ...kids) => h('button', { type: 'button', class: cls, 'data-ga-action': id }, ...kids);
  const svg = (box, body, cls = '') => { const e = document.createElement('div'); e.innerHTML = `<svg viewBox="${box}" class="${cls}" aria-hidden="true">${body}</svg>`; return e.firstChild; };

  // ------------------------------------------------------------ dünya
  let W = null;
  try { W = window.makeDunya($('stage')); } catch (e) { console.warn('WebGL2 yok', e); }
  const world = W || new Proxy({}, { get: (_, k) => (k === 'hud' ? () => ({ left: 0, total: 1, hp: 100, digits: [] }) : k === 'busy' || k === 'playing' ? () => false : k === 'at' ? () => [innerWidth / 2, innerHeight / 2] : () => null), set: () => true });
  let muted = params.has('mute') || pref.muted;
  const muteBtn = $('mute');
  function syncMute() { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = t(muted ? 'ui.soundOff' : 'ui.soundOn'); world.sound(!muted); }
  muteBtn.addEventListener('click', () => { muted = !muted; setPref({ muted }); syncMute(); });

  // ------------------------------------------------------------ adlar ve söz
  const look = (k) => R.KINDS[k].look || k;
  function itemName(S, i) {
    const k = S.items[i].k, l = R.KINDS[k].look; if (!l) return t(`item.${k}`);
    return t(`item.${l}`, { h: 'AB'[S.items.filter((x, j) => R.KINDS[x.k].look === l && j < i).length] });
  }
  const nameOfKind = (S, k) => itemName(S, S.items.findIndex((x) => x.k === k));
  const partName = (S, k, p) => t(R.KINDS[k].look ? 'part.X' : `part.${p}`);
  let sayTone = '', lastAction = null, coach = null, dimmed = false;
  function speech(S) {
    const f = S.fb, L = R.LEVELS[S.li];
    if (f) {
      if (f.k === 'shelf' && f.err) {
        const it = S.items.find((x) => x.k === f.item), V = { ad: nameOfKind(S, f.item), main: partName(S, f.item, R.mainPart(f.item)), part: f.at ? partName(S, f.item, f.at) : '' };
        void it; return ['warn', t(f.err === 'E_READ' ? (f.say === 'il' ? 'err.READ_il' : 'err.READ_ya') : `err.${f.err}`, V)];
      }
      if (f.k === 'skin') return f.err ? ['warn', t(f.err === 'E_READ' ? (f.say === 'il' ? 'err.READ_il' : 'err.READ_ya') : 'err.SKIN')] : ['ok', `${t('ok.skin')} ${t(`fact.${f.item}`)}`];
      if (f.k === 'shelf') { const fact = `fact.${f.item}`, has = ['kalem', 'kablo', 'tuzlu', 'saf', 'kasikM', 'kasikP', 'cubukG', 'cubukP'].includes(f.item) && !R.needSkin(S, S.items.find((x) => x.k === f.item)), told = !f.guess ? '' : f.guess === f.say ? `${t('guess.hit')} ` : `${t('guess.miss', { g: t(f.guess === 'il' ? 'ui.guessIl' : 'ui.guessYa') })} `; return ['ok', `${told}${t(f.say === 'il' ? 'ok.il' : 'ok.ya', { ad: nameOfKind(S, f.item) })}${has ? ` ${t(fact)}` : ''}`]; }
      if (f.k === 'switch' && f.err) return ['warn', t(`err.${f.err}`, { ad: nameOfKind(S, f.item) })];
      if (f.k === 'switch') {
        const p = S.paths[f.path], g = p.need.indexOf('il'), y = p.need.indexOf('ya');
        return ['ok', y < 0 ? t('say.relit', { ad: itemName(S, p.put[g]) }) : t('say.relitTwo', { il: itemName(S, p.put[g]), ya: itemName(S, p.put[y]) })];
      }
      if (f.k === 'hint') return ['hint', hintText(S)];
      if (f.k === 'cut') return ['warn', t('say.tear')];
      if (f.k === 'dark') return ['warn', t('say.dark')];
    }
    if (S.step === 'intro') return ['', ''];
    if (S.step === 'road') return ['', t(R.dark(S) < 0 ? 'say.roadReady' : 'say.road')];
    if (S.step === 'work' && S.sel !== null && R.needGuess(S, S.items[S.sel])) return ['', t('say.guess')];
    if (S.step === 'work') return ['', R.untested(S) && S.paths[S.cur].put.every((x) => x !== null) ? t('say.both', { ad: itemName(S, S.items.findIndex((x) => !x.shelf)) }) : t('say.work')];
    if (S.step === 'fight') return ['', R.dark(S) < 0 ? t(`say.fight.${S.li}`) : t(S.li === 0 ? 'say.prologue' : 'say.dark')];
    void L; return ['', ''];
  }
  function hintText(S) {
    const p = S.paths[S.cur]; if (!p) return '';
    if (S.sel === null && !S.items.some((x) => x.ev.length)) return t('hint.probe');
    if (S.sel !== null && R.needSkin(S, S.items[S.sel])) return t('hint.skin');
    if (S.sel !== null && R.KINDS[S.items[S.sel].k].shell && !R.measured(S.items[S.sel])) return t('hint.part');
    const g = p.put.findIndex((x) => x === null); return t(p.need[Math.max(0, g)] === 'ya' ? 'hint.ya' : 'hint.il');
  }
  const goalText = (S) => t(S.step === 'intro' ? 'goal.intro' : S.step === 'road' ? (R.dark(S) < 0 ? 'goal.roadReady' : 'goal.road') : S.step === 'work' ? (S.paths[S.cur].need.includes('ya') ? 'goal.workYa' : 'goal.workIl') : S.step === 'fight' ? (R.dark(S) < 0 || (S.li === 0 && !coach && !S.paths[0].tries) ? 'goal.fight' : 'goal.dark') : 'goal.end');
  function speak(tone, text) { sayTone = tone; say.className = tone; say.textContent = text; say.hidden = !text; say.dataset.gaConfirmed = lastAction || ''; }

  // ------------------------------------------------------------ ekranlar
  const modeSwitch = () => {
    const one = (easy, k) => h('button', { type: 'button', class: 'seg', 'aria-pressed': String(pref.easy === easy), on: () => { setPref({ easy }); world.easy(easy); box.replaceWith(modeSwitch()); } }, t(k));
    const box = h('div', { class: 'mode' }, h('span', {}, t('ui.fightMode')), h('div', { class: 'segs' }, one(true, 'ui.modeEasy'), one(false, 'ui.modeFast')), h('small', {}, t(pref.easy ? 'ui.modeEasyNote' : 'ui.modeFastNote')));
    return box;
  };
  function introView(S) {
    const go = act('start', 'go', t('ui.start')); if (S.li === 0 && !S.turn) go.dataset.gaPrompt = 'start';
    const L = S.li;
    return h('section', { class: L ? 'card story' : 'card poster' }, L ? null : h('div', { class: 'art' }, h('img', { src: 'assets/title.webp', alt: '' })),
      h('div', { class: 'text' }, h('p', { class: 'over' }, `${t('ui.chapter', { n: L + 1 })} · ${t(`phase.${R.LEVELS[L].phase}`)}`), L ? h('h2', {}, t(`story.${L}.t`)) : h('h2', { class: 'logo' }, t('title')),
        h('p', { class: 'body' }, t(`story.${L}.b`)), L ? null : modeSwitch(), h('div', { class: 'row' }, go), L ? null : h('p', { class: 'safe' }, t('ui.safety'))));
  }
  function roadView(S) {
    const box = h('section', { class: 'road' });
    S.paths.forEach((p, i) => { if (!p.lit) box.append(h('div', { class: 'pin', 'data-pin': p.pad }, act(`lantern-${i}`, 'fix', h('b', {}, t('ui.fix')), h('span', {}, t(p.pad === 'isil' ? 'ui.isil' : 'ui.tower'))))); });
    box.append(h('div', { class: 'dock' }, act('wave', R.dark(S) < 0 ? 'go' : 'go quiet', t('ui.wave'))));
    return box;
  }
  // Pilin yolu: şema kodla çizilir. Boşluklar gerçek düğmedir; hareketli taneler yalnız elektrik gerçekten akarken çizilir.
  // Yol bir yerde açıksa devrenin hiçbir yerinde akım yoktur: bütün teller söner, yalnız açık yer işaretlenir.
  function pathView(S) {
    const p = S.paths[S.cur], n = p.need.length, X = n === 1 ? [320] : [235, 425], shunt = p.need.indexOf('ya'), err = p.fault && p.fault.err;
    const wire = (d, c = '') => `<path class="w ${c}" d="${d}"/>`;
    let body = '', from = 62;
    p.need.forEach((k, g) => { if (k === 'il') { body += wire(`M${from} 48H${X[g] - 70}`); from = X[g] + 70; } });
    body += wire(`M${from} 48H578V72`) + wire('M578 138V166H170') + wire('M108 166H62V140') + wire(p.fault ? 'M108 166H170' : 'M108 166L160 141', 'lever') + '<circle class="n" cx="108" cy="166" r="6"/><circle class="n" cx="170" cy="166" r="6"/>' + wire('M62 72V48');
    if (shunt >= 0) { const x = X[shunt]; body += wire(`M${x - 76} 48V107H${x - 66}`) + wire(`M${x + 66} 107H${x + 76}V166`) + `<circle class="n" cx="${x - 76}" cy="48" r="6"/><circle class="n" cx="${x + 76}" cy="166" r="6"/>`; }
    body += '<rect class="bat" x="38" y="72" width="48" height="68" rx="8"/><rect class="batt" x="38" y="72" width="48" height="22" rx="8"/><rect class="cap" x="53" y="64" width="18" height="10" rx="3"/><path class="sg" d="M62 77v12M56 83h12M56 126h12"/>';
    body += `<g class="bulb ${p.lit ? 'on' : ''}"><circle cx="578" cy="105" r="33"/><path d="M564 116l8-22 6 16 6-16 8 22"/></g>`;
    const il = p.need.indexOf('il');
    if (err === 'E_LEAK') { const x = X[shunt]; body += `<path class="flow leak" d="M62 48H${x - 76}V107H${x + 76}V166H62V140"/>`; }
    const wrap = h('div', { class: 'path' }, svg('0 0 640 190', body, `scheme ${err === 'E_OPEN' ? 'dead' : ''}`));
    const place = (e, x, y) => { e.style.left = `${(x / 640) * 100}%`; e.style.top = `${(y / 190) * 100}%`; wrap.append(e); };
    p.need.forEach((k, g) => {
      const it = p.put[g], can = it !== null || S.sel !== null, need = t(k === 'il' ? 'ui.gapIl' : 'ui.gapYa');
      const b = h('button', { type: 'button', class: `slot ${k} ${it === null ? 'empty' : ''} ${p.fault && p.fault.g === g ? 'bad' : ''}`, 'aria-label': `${t('ui.gap', { n: g + 1, need })}${it === null ? '' : ` ${itemName(S, it)}`}`, disabled: !can, 'data-ga-action': can ? `gap-${g}` : null });
      if (it !== null) b.append(h('img', { src: `assets/items/${look(S.items[it].k)}.webp`, alt: '' }));
      b.style.left = `${(X[g] / 640) * 100}%`; b.style.top = `${((k === 'il' ? 48 : 107) / 190) * 100}%`; wrap.append(b);
      const note = h('span', { class: `need ${k}` }, need); note.style.left = `${(X[g] / 640) * 100}%`; note.style.top = `${((k === 'il' ? 108 : 180) / 190) * 100}%`;
      if (n === 2 && k === 'il') note.style.top = `${(104 / 190) * 100}%`;
      wrap.append(note);
    });
    if (err === 'E_OPEN') {
      const mark = h('span', { class: 'brk', role: 'img', 'aria-label': t('ui.break') }); mark.append(svg('0 0 24 24', '<path d="M5 5l14 14M19 5L5 19"/>')); place(mark, X[il] + 70, 12);
      place(h('span', { class: `noflow ${n > 1 ? 'low' : ''}` }, t('ui.noFlow')), n === 1 ? 320 : il ? 490 : 165, n === 1 ? 140 : 180);
    }
    return wrap;
  }
  // Ölçüm devresi tam çizilir: pil → test lambası → parça → pil. Lamba yanınca taneler bütün halkada dolaşır; yanmazsa hiçbir yerde tane yoktur.
  function testerView(S) {
    const box = h('div', { class: 'tester' }), i = S.sel, it = i === null ? null : S.items[i], K1 = it && R.KINDS[it.k], r = S.reading;
    const guess = it && R.needGuess(S, it), skin = it && R.needSkin(S, it), bed = h('div', { class: 'bed' }), pic = h('div', { class: 'pic' });
    pic.append(it ? h('img', { src: `assets/items/${look(it.k)}.webp`, alt: itemName(S, i) }) : h('p', { class: 'ask' }, t('ui.pickItem')));
    const tip = S.probe.map((p) => [K1.pts[p][0] * 512, K1.pts[p][1] * 300]), arcA = (x, y) => `C430 114 ${x} ${y - 110} ${x} ${y}`, arcB = (x, y) => `C430 194 ${x} ${y + 110} ${x} ${y}`, clip = (x, y) => `<circle class="clip" cx="${x}" cy="${y}" r="7"/>`;
    let body = '<path class="w" d="M642 100V114H712V194H670"/><path class="w" d="M586 194H545M614 100V114H545"/>';
    body += tip[0] ? `<path class="lead a" d="M548 114H520${arcA(...tip[0])}"/>` : `<path class="lead a" d="M548 114H494"/>${clip(488, 114)}`;
    body += tip[1] ? `<path class="lead b" d="M548 194H520${arcB(...tip[1])}"/>` : `<path class="lead b" d="M548 194H494"/>${clip(488, 194)}`;
    if (r && r.lit) { const [x, y] = tip[1]; body += `<path class="flow" d="M670 194H712V114H520${arcA(...tip[0])}L${x} ${y}C${x} ${y + 110} 430 194 520 194H586"/>`; }
    body += '<g class="cell"><rect class="bat" x="586" y="170" width="76" height="48" rx="8"/><path class="batt" d="M636 170h18a8 8 0 0 1 8 8v32a8 8 0 0 1-8 8h-18z"/><rect class="cap" x="662" y="185" width="10" height="18" rx="3"/><path class="sg" d="M643 194h12M649 188v12M594 194h12"/></g>';
    body += `<g class="bulb ${r ? (r.lit ? 'on' : 'off') : ''}"><circle class="glass" cx="628" cy="62" r="27"/><path class="fil" d="M617 71l6-18 5 13 5-13 6 18"/><path class="base" d="M614 87h28v13a6 6 0 0 1-6 6h-16a6 6 0 0 1-6-6z"/><path class="rays" d="M589 44l-10-6M667 44l10-6M585 66h-12M671 66h12"/></g>`;
    bed.append(h('div', { class: 'meterbox' }, h('span', { class: 'cap' }, t('ui.tester')), h('b', { class: r ? (r.lit ? 'lit' : 'unlit') : '' }, r ? t(r.lit ? 'ui.lit' : 'ui.unlit') : '')), pic, svg('0 0 732 300', body, 'leads'));
    if (it && !guess) K1.pts.forEach(([x, y, part], p) => { const b = act(`probe-${p}`, `pt ${S.probe.includes(p) ? 'on' : ''}`); b.setAttribute('aria-label', t('ui.point', { n: p + 1, part: partName(S, it.k, part) })); b.style.left = `${((x * 512) / 732) * 100}%`; b.style.top = `${y * 100}%`; bed.append(b); });
    box.append(h('div', { class: 'bedbox' }, bed));
    if (it) {
      const ad = itemName(S, i), ask = guess ? t('ui.askGuess', { ad }) : it.shelf && !skin ? `${ad}: ${t(`ui.${it.shelf}`)}. ${t('ui.nowPlace')}` : !r ? t(skin ? 'ui.askSkin' : S.probe.length ? 'ui.touchOne' : 'ui.touchTwo', { ad })
        : skin ? t('ui.askSkinShelf') : it.guess ? t('ui.askShelfGuess', { g: t(it.guess === 'il' ? 'ui.guessIl' : 'ui.guessYa').toLocaleLowerCase('tr') }) : `${ad}. ${t('ui.askShelf')}`;
      const row = h('div', { class: 'judge' }, h('span', {}, ask));
      if (guess) row.append(act('guess-il', 'verdict guess', t('ui.guessIl')), act('guess-ya', 'verdict guess', t('ui.guessYa')));
      else if (!it.shelf || skin) row.append(act('shelf-il', 'verdict', t('ui.il')), act('shelf-ya', 'verdict', t('ui.ya')));
      box.append(row);
    }
    return box;
  }
  function workView(S) {
    const p = S.paths[S.cur], full = p.put.every((x) => x !== null) && !R.untested(S), hints = R.LEVELS[S.li].hints - S.hint;
    const tray = h('div', { class: 'tray', role: 'group', 'aria-label': t('ui.tray') });
    S.items.forEach((it, i) => {
      const used = it.in !== null, b = h('button', { type: 'button', class: `chipitem ${S.sel === i ? 'sel' : ''} ${used ? 'used' : ''}`, 'data-ga-action': used ? null : `item-${i}`, disabled: used, 'aria-pressed': String(S.sel === i) }, h('img', { src: `assets/items/${look(it.k)}.webp`, alt: '' }), h('span', {}, itemName(S, i)));
      if (it.shelf) b.append(h('em', { class: it.shelf }, t(`ui.${it.shelf}`))); tray.append(b);
    });
    return h('section', { class: `bench n${S.items.length} ${shown === 'work' ? '' : 'fresh'}`, 'data-ga-world-surface': '' },
      h('header', {}, h('h2', {}, t(p.pad === 'isil' ? 'ui.isil' : 'ui.tower')), hints > 0 ? act('hint', 'minor', t('ui.hint', { n: hints })) : null, act('leave', 'minor', t(S.fight ? 'ui.backFight' : 'ui.back'))),
      h('div', { class: 'left' }, pathView(S), full ? act('switch', 'go', t('ui.switch')) : h('button', { type: 'button', class: 'go', disabled: true }, t('ui.switch'))),
      h('div', { class: 'right' }, testerView(S), tray));
  }
  function endView(S) {
    const r = S.result, win = S.done, L = R.actions(S).map((a) => a.id);
    const row = h('div', { class: 'row' });
    if (win) row.append(h('button', { type: 'button', class: 'go', 'data-ga-restart': true, 'data-ga-ui': 'restart' }, t('ui.restart')));
    else { if (L.includes('onward')) row.append(act('onward', 'go', t('ui.next'))); if (L.includes('repair')) row.append(act('repair', L.includes('onward') ? 'minor' : 'go', t('ui.repair'))); if (L.includes('again')) row.append(act('again', 'minor', t('ui.again'))); }
    const used = S.items.filter((x) => x.shelf);
    const shelf = (k) => h('div', { class: `rack ${k}` }, h('b', {}, t(`ui.${k}`)), ...used.filter((x) => x.shelf === k).map((x) => h('span', {}, h('img', { src: `assets/items/${look(x.k)}.webp`, alt: '' }), nameOfKind(S, x.k))), ...used.filter((x) => x.skin === k).map((x) => h('span', {}, h('img', { src: `assets/items/${look(x.k)}.webp`, alt: '' }), t(`skin.${x.k}`))));
    return h('section', { class: `card report ${win ? 'win' : ''}` }, h('div', { class: 'text' }, h('p', { class: 'over' }, t('ui.chapter', { n: S.li + 1 })), h('h2', {}, t(win ? 'end.win' : 'end.done')), h('p', { class: 'body' }, t(r.pass ? `end.${S.li}` : 'end.retry')),
      h('div', { class: 'racks' }, shelf('il'), shelf('ya')), h('p', { class: 'score' }, t('ui.score', { r: r.right, t: r.total })), row, win ? h('p', { class: 'safe' }, t('ui.safety')) : null));
  }
  function fightDock(S) {
    const box = h('section', { class: 'road' });
    if (R.dark(S) >= 0) box.append(h('div', { class: 'dock' }, act('bench', `go bag ${coach === 'stall' || (S.fight && S.fight.cut && S.li) ? 'pulse' : ''}`, t('ui.bench'))));
    return box;
  }

  // ------------------------------------------------------------ kuralları dövüşe yansıt
  let shown = '';
  function syncWorld(S) {
    const lit = [], open = [];
    R.LEVELS.forEach((l, i) => l.paths.forEach((p) => { if (p.pad !== 'isil' && i < S.li) lit.push(p.pad); }));
    S.paths.forEach((p) => { if (p.pad !== 'isil') (p.lit ? lit : open).push(p.pad); });
    world.easy(pref.easy);
    if (S.step === 'work' || S.step === 'fight') world.pause(S.step === 'work' || menu.open);
    if (S.step === 'fight' && !world.busy()) {
      world.power({ lamp: R.heroLit(S), all: R.dark(S) < 0, lit, open });
      if (!dimmed) startFight(S);
    }
    if (S.step === 'fight' && S.fight.cut && R.LEVELS[S.li].cut && S.paths.some((p) => p.torn && !p.lit)) world.tearNow();
    world.power({ lamp: R.heroLit(S), all: R.dark(S) < 0, lit, open });
    if (S.step !== 'work' && S.step !== 'fight') { world.stop(); world.pause(false); }
    const cur = S.step === 'work' ? S.paths[S.cur].pad : null;
    if (innerHeight > innerWidth) world.focus(cur, 0.5, 0.2); else world.focus(cur, 0.155, 0.5);
    world.dawn(!!S.done);
    world.cover(S.step === 'intro' && S.li === 0);
  }
  function startFight(S) {
    const l = R.LEVELS[S.li]; dimmed = false; coach = null;
    world.fight({ ...l.wave, first: S.li < 2, signs: S.li === 0 ? 0 : S.li, sun: S.li >= 1, sky: S.li >= 2, call: S.li === R.LEVELS.length - 1, tear: !!l.cut && !S.fight.cut });
  }
  function render() {
    const S = K.S; if (!S) return;
    if (S.step !== 'fight') dimmed = false;
    syncWorld(S);
    document.body.dataset.step = S.step; document.body.dataset.poster = S.step === 'intro' && S.li === 0 ? '1' : '';
    $('level').textContent = `${t('ui.chapter', { n: S.li + 1 })} · ${t(`phase.${R.LEVELS[S.li].phase}`)}`; $('progress').textContent = String(S.li + 1);
    $('goal').textContent = goalText(S); $('goal').hidden = (S.step === 'intro' && S.li > 0) || S.step === 'end';
    ui.replaceChildren(S.step === 'intro' ? introView(S) : S.step === 'road' ? roadView(S) : S.step === 'work' ? workView(S) : S.step === 'fight' ? fightDock(S) : endView(S));
    $('fight').hidden = S.step !== 'fight';
    if (S.step === 'fight' && R.dark(S) < 0) chip.dataset.gaAction = 'advance'; else delete chip.dataset.gaAction;
    $('s-sun').hidden = S.li < 1; $('s-tails').hidden = S.li < 2;
    const [tone, text] = speech(S); if (!(coach === 'stall' && S.step === 'fight' && !S.fb)) speak(tone, text);
    if (S.step === 'fight' && R.dark(S) < 0) quietLater(S.turn); else clearTimeout(quiet);
    shown = S.step; pins();
  }
  let quiet = 0; const quietLater = () => { clearTimeout(quiet); quiet = setTimeout(() => { if (K.S.step === 'fight') speak('', ''); }, 9000); };

  // ------------------------------------------------------------ dövüş göstergeleri (her karede)
  const digits = Array.from({ length: 7 }, () => { const e = document.createElement('b'); $('digits').append(e); return e; });
  const setText = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  let noticeId = -1;
  // Kamera kayarken iki düğme aynı kenara sıkışabilir: sonraki, öncekinin yanına açılır.
  const pins = () => { const seen = []; for (const e of ui.querySelectorAll('[data-pin]')) { const p = e.dataset.pin, [x, y] = world.at(p === 'isil' ? p : Number(p)); const Y = Math.max(150, Math.min(innerHeight - 190, y)); let X = Math.max(90, Math.min(innerWidth - 90, x)); const near = seen.find((q) => Math.abs(q[0] - X) < 170 && Math.abs(q[1] - Y) < 90); if (near) X = near[0] + (near[0] > innerWidth / 2 ? -170 : 170); seen.push([X, Y]); e.style.transform = `translate(${X}px, ${Y}px)`; } };
  const cool = (id, v, ready) => { const e = $(id); e.style.setProperty('--c', String(Math.max(0, Math.min(1, v)))); e.classList.toggle('ready', ready); };
  function frame() {
    if (shown === 'road') pins();
    if (shown !== 'fight') { if (noticeId !== -2) { noticeId = -2; $('shout').className = ''; digits.forEach((e) => { e.style.opacity = 0; }); $('stick').hidden = true; $('tapme').hidden = true; } return; }
    const v = world.hud();
    setText(chip, v.lamp ? t('ui.left', { n: v.left }) : t('ui.chipDark')); chip.classList.toggle('dark', !v.lamp);
    $('square').querySelector('i').style.transform = `scaleX(${v.hp / 100})`;
    cool('s-dash', v.dash, v.dash <= 0); cool('s-spin', v.spin, v.spin <= 0); cool('s-sun', v.sun, v.sun <= 0 && v.lamp); cool('s-tails', 1 - v.focus / 100, v.focus >= 100 && v.lamp);
    const c = $('chief'); c.hidden = !v.chief;
    if (v.chief) { const ad = t(v.chief.final ? 'chief.final' : v.chief.elite ? 'chief.elite' : 'chief.boss'), m = c.querySelectorAll('i'); setText(c.querySelector('b'), v.chief.shelled ? t('chief.shell', { ad }) : v.chief.broken ? t('chief.broken', { ad }) : ad); m[0].style.transform = `scaleX(${v.chief.hp})`; m[1].style.transform = `scaleX(${v.chief.poise})`; }
    const g = $('sign'); g.hidden = !v.sign;
    if (v.sign) { setText(g, t(!v.sign.near ? 'sign.clear' : v.sign.hot && v.spin <= 0 ? 'sign.spin' : v.sign.eye ? 'sign.eye' : 'sign.leave')); g.className = !v.sign.near ? 'ok' : v.sign.hot && v.spin <= 0 ? 'hot' : ''; }
    $('s-spin').classList.toggle('now', !!(v.sign && v.sign.near && v.sign.hot && v.spin <= 0));
    const k = $('combo'); k.hidden = v.combo < 3 || !v.lamp; if (v.combo >= 3) setText(k, t('ui.combo', { n: v.combo }));
    if (v.noticeId !== noticeId) { noticeId = v.noticeId; const s = $('shout'); s.className = ''; void s.offsetWidth; s.textContent = v.notice; s.style.color = `#${(typeof v.color === 'number' ? v.color : 0xfff6d9).toString(16).padStart(6, '0')}`; if (v.notice) s.className = 'on'; } else if (!v.notice) $('shout').className = '';
    digits.forEach((e, i) => { const d = v.digits[i]; if (!d) { e.style.opacity = 0; return; } setText(e, String(d.n)); e.className = `d${d.type}`; e.style.opacity = d.a; e.style.transform = `translate(${d.x}px, ${d.y}px) translate(-50%,-50%) scale(${d.k})`; });
    const s = world.stick(), st = $('stick'); st.hidden = !s; if (s) { st.style.transform = `translate(${s.x0}px, ${s.y0}px)`; st.firstChild.style.transform = `translate(${s.x - s.x0}px, ${s.y - s.y0}px)`; }
    const lead = K.S.li === 0 && !touched ? world.lead() : null; $('tapme').hidden = !lead; if (lead) $('tapme').style.transform = `translate(${lead[0]}px, ${lead[1]}px)`;
  }
  let touched = false;

  // ------------------------------------------------------------ ara / ayar / yeniden dene
  function openMenu(kind) {
    world.pause(true);
    const q = (v, k) => h('button', { type: 'button', class: 'seg', 'aria-pressed': String(pref.quality === v), on: () => { setPref({ quality: v }); world.setQuality(v); openMenu(kind); } }, t(k));
    const close = h('button', { type: 'button', class: 'go', on: () => { menu.close(); if (kind === 'dim') startFight(K.S); } }, t(kind === 'dim' ? 'ui.retry' : K.S.step === 'fight' ? 'ui.resume' : 'ui.close'));
    menu.replaceChildren(h('h2', { id: 'menu-title' }, t(kind === 'dim' ? 'ui.square' : K.S.step === 'fight' ? 'ui.paused' : 'ui.settings')));
    if (kind === 'dim') { menu.append(h('p', {}, t('say.dim')), h('div', { class: 'row' }, close, pref.easy ? null : h('button', { type: 'button', class: 'minor', on: () => { setPref({ easy: true }); world.easy(true); menu.close(); startFight(K.S); } }, t('ui.retryEasy')))); if (pref.easy) menu.querySelector('.row').lastChild.remove?.(); if (pref.easy) menu.querySelector('.row').replaceChildren(close); }
    else menu.append(modeSwitch(), h('div', { class: 'mode' }, h('span', {}, t('ui.quality')), h('div', { class: 'segs' }, q('oto', 'ui.qAuto'), q('tam', 'ui.qFull'), q('hafif', 'ui.qLite'))), h('p', { class: 'safe' }, t('ui.safety')), h('div', { class: 'row' }, close));
    if (!menu.open) menu.showModal();
  }
  menu.addEventListener('close', () => { if (K.S.step === 'fight') world.pause(false); });
  menu.addEventListener('cancel', (e) => { if (dimmed) e.preventDefault(); });
  $('set').addEventListener('click', () => openMenu('set'));

  world.onStall = () => { const S = K.S; if (S.step !== 'fight' || R.dark(S) < 0) return; coach = 'stall'; render(); speak('warn', t(R.heroLit(S) ? 'say.stallTower' : 'say.stall')); };
  world.onTear = () => { if (K.S.step === 'fight' && !K.S.fight.cut) K.api.step('advance'); };
  world.onClear = () => { if (K.S.step === 'fight') K.api.step('advance'); };
  world.onDim = () => { if (K.S.step !== 'fight') return; dimmed = true; openMenu('dim'); dimmed = false; };
  // Son dalgada Işıl kendiliğinden kazanmaz: uzun süre dokunulmazsa herkes durur ve bir hamle bekler. Ceza yoktur.
  world.onIdle = () => { if (K.S.step === 'fight' && R.dark(K.S) < 0) { speak('warn', t('say.idle')); clearTimeout(quiet); } };
  world.onWake = () => { if (K.S.step === 'fight' && say.textContent === t('say.idle')) speak('', ''); };
  world.onFrame = frame;

  // ------------------------------------------------------------ köprü (MASAL kabuğu) ve kayıt
  const relay = (events) => { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); };
  const keep = !bridge.embedded && !params.has('seed'); let saveTimer = null;
  const store = () => { const snapshot = K.api.snapshot(); if (bridge.embedded) bridge.emit('save', { snapshot }); else if (keep) write(SAVE, snapshot); };
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(store, 250); };
  const usable = (s) => s && Array.isArray(s.paths) && R.LEVELS[s.li] && s.items && s.step;
  function jump(li) { const snap = K.api.snapshot(); if (R.jumpTo(snap, li)) { K.api.restore(snap); relay(snap.events); } }
  bridge.on('init', (p) => {
    muted = !!p.muted; syncMute();
    if (usable(p.savedSnapshot)) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
    if (p.startLevelId) { const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (li >= 0) jump(li); }
  });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
  bridge.on('pause', () => { store(); if (K.S.step === 'fight') openMenu('set'); });

  function onStep(a) {
    const S = K.S, f = S.fb; lastAction = a.id;
    if (a.id !== 'listen') coach = null;
    if (a.id.startsWith('probe-') && S.reading) S.reading.lit ? world.tone(784, 1046, 0.3, 0.16) : world.tone(196, 150, 0.22, 0.12, 'triangle');
    else if (/^(item|probe|gap|guess)-/.test(a.id)) world.tone(520, 600, 0.07, 0.08);
    if (f && (f.k === 'shelf' || f.k === 'skin')) f.ok ? world.song([587, 784], 0.08) : world.tone(196, 150, 0.25, 0.12, 'triangle');
    if (f && f.k === 'switch') { const pad = S.paths[f.path].pad; if (f.ok) { if (pad === 'isil') { if (!S.fight) world.song([392, 494, 587, 784], 0.07); } else world.lightUp(pad); } else world.trip(pad, f.err === 'E_LEAK'); }
    relay(S.events); save();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-ga-restart]')) { K.api.reset((K.S.seed % 997) + 1); save(); return; }
    const b = e.target.closest('[data-ga-action]'); if (!b || b.disabled) return;
    // Dalga göstergesi: bitmeden dokunulursa kaç gölge kaldığını söyler; bitişi dövüş kendisi bildirir.
    if (b === chip && world.busy()) { speak('', t('say.left', { n: world.hud().left })); quietLater(); return; }
    world.audioStart(); K.api.step(b.dataset.gaAction);
  });

  // ------------------------------------------------------------ dokunma: sürükle = yürü, dokun = git/vur, çift dokun = atıl
  const stage = $('stage'); let finger = null;
  // Hızlı sürüklemeden sonra Chrome ilk dokunuşun click'ini yutuyordu: hareketi oyun üstlenir; gerçekten kayan kutular serbest.
  const kayar = (el) => { for (let n = el instanceof Element ? el : null; n && n !== document.body; n = n.parentElement) { if ((n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) || (n.scrollWidth > n.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(n).overflowX)) || n.matches('input[type=range]')) return true; } return false; };
  let birak = false;
  document.addEventListener('touchstart', (e) => { birak = kayar(e.target); }, { passive: true, capture: true });
  document.addEventListener('touchmove', (e) => { if (!birak && e.cancelable) e.preventDefault(); }, { passive: false, capture: true })
  stage.addEventListener('pointerdown', (e) => { if (finger !== null || !['fight', 'road'].includes(K.S.step)) return; finger = e.pointerId; try { stage.setPointerCapture(finger); } catch { /* sentetik olay */ } world.down(e.clientX, e.clientY); });
  stage.addEventListener('pointermove', (e) => { if (e.pointerId === finger) world.move(e.clientX, e.clientY); });
  stage.addEventListener('pointerup', (e) => { if (e.pointerId === finger) { finger = null; if (K.S.step === 'fight') touched = true; world.up(); } });
  stage.addEventListener('pointercancel', (e) => { if (e.pointerId === finger) { finger = null; world.cancel(); } });
  for (const [id, fn] of [['s-dash', 'dash'], ['s-spin', 'spin'], ['s-sun', 'sun'], ['s-tails', 'tails']]) {
    $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); world.audioStart(); world[fn](); });
    $(id).addEventListener('click', (e) => { if (e.detail === 0) world[fn](); });
  }
  const KEYS = { Space: 'spin', KeyQ: 'sun', KeyR: 'tails', ShiftLeft: 'dash' };
  addEventListener('keydown', (e) => { if (menu.open || K.S.step !== 'fight') return; if (KEYS[e.code]) { if (e.code === 'Space') e.preventDefault(); if (!e.repeat) world[KEYS[e.code]](); } else world.key(e.code, true); });
  addEventListener('keyup', (e) => world.key(e.code, false));
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ------------------------------------------------------------ başlat
  let queued = false;
  const scheduleRender = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') onStep(action); else { lastAction = null; coach = null; world.stop(); if (menu.open) menu.close(); } scheduleRender(); });
  // Doğrulama kancası (oyuncu denetimlerinde yok): bu tohum için baştan sona doğru eylem dizisi.
  K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-02-22', routes: [{ seed, actions: R.solve(H.S) }] }; };
  world.start(params.get('q') || pref.quality);
  K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));
  const old = keep && read(SAVE); if (usable(old) && old.turn) K.api.restore(old);
  syncMute(); render(); world.snap();
  addEventListener('resize', () => setTimeout(render, 220));
  document.fonts.ready.then(() => $('loading').remove());
  document.documentElement.dataset.view = W ? '3d' : 'yok';
  window.__DUNYA__ = W; window.__GA__ = K.api; // sahne hazır olmadan oyun açık sayılmaz
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
})();
