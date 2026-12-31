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
  // İnce eşyalar (çubuk, çivi, tel) küçük resimde kalınlaştırılır, yoksa görünmez.
  const THIN = ['bakir', 'cam', 'cubukX', 'civi', 'atas', 'ip'];
  const icon = (k, alt = '') => h('img', { src: `assets/items/${look(k)}.webp`, alt, class: THIN.includes(look(k)) ? 'thin' : null });
  // İki maddeli eşyada karar, raf ve geri bildirim eşyayı değil ölçülen parçayı adlandırır.
  const asPart = (k, part) => t(`as.${k}.${part}`);
  const judged = (S, i) => { const it = S.items[i]; return R.MIXED.includes(it.k) ? asPart(it.k, R.gripPart(it)) : itemName(S, i); };
  function itemName(S, i) {
    const k = S.items[i].k, l = R.KINDS[k].look, me = S.items[i];
    // Aynı tezgâhta aynı addan iki parça varsa biri "yuvadan çıkan", öbürü "yedek" diye ayrılır.
    if (!l) return me.p !== undefined && S.items.some((x, j) => j !== i && x.k === k && x.p === me.p) ? t(me.from !== undefined ? 'item.taken' : 'item.spare', { ad: t(`item.${k}`) }) : t(`item.${k}`);
    return t(`item.${l}`, { h: 'AB'[S.items.filter((x, j) => R.KINDS[x.k].look === l && j < i).length] });
  }
  const nameOfKind = (S, k) => itemName(S, S.items.findIndex((x) => x.k === k));
  const partName = (S, k, p) => t(R.KINDS[k].look ? 'part.X' : `part.${p}`);
  const sid = (li) => R.LEVELS[li].id.slice(-3);
  const gripName = (k, p) => t(['atas', 'kasikSap'].includes(k) && p === 'celik' ? `grip.celik.${k}` : `grip.${p}`);
  const END = ['A', 'B', 'C', 'D'];
  const fixes = (p) => p.type === 'fault' || p.type === 'wet';
  /** Takılan yanlış parçanın görünüşü: ayırıcıdan akım geçiyorsa kaçak, boşluk açık kalıyorsa hiçbir yerde akım yok. */
  const flaw = (S, p) => {
    if (!p.fault) return null;
    if (p.type === 'box') return 'E_OPEN';
    const i = p.fault.g === null || p.fault.g === undefined ? null : p.put[p.fault.g];
    if (i === null || p.fault.err === 'E_NOTEST') return null;
    const shut = R.closesIt(S.items[i]);
    return p.need[p.fault.g] === 'il' ? (shut ? null : 'E_OPEN') : shut ? (p.type === 'tool' ? 'E_GRIP' : 'E_LEAK') : null;
  };
  let sayTone = '', lastAction = null, coach = null, dimmed = false;
  function claimErr(S, f) {
    if (f.item === null) return t(f.claim === 'allmetal' ? 'err.E_CLAIM.few' : 'err.E_CLAIM.canbe');
    const prop = { onlymetal: null, shiny: 'shiny', black: 'black', hard: 'hard', liquid: 'liquid', allmetal: 'metal' }[f.claim], P = R.PROPS[f.item] || {}, ad = nameOfKind(S, f.item);
    if (f.claim === 'onlymetal') return t(P.metal ? 'err.E_CLAIM.metal' : 'err.E_CLAIM.fits', { ad });
    if (!P[prop]) return t(P.liquid && prop !== 'metal' ? 'err.E_CLAIM.liquidOff' : 'err.E_CLAIM.off', { ad, prop: t(`prop.${prop}`) });
    return t('err.E_CLAIM.fits', { ad });
  }
  function speech(S) {
    const f = S.fb;
    if (f) {
      const at = !f.item ? -1 : f.i ?? S.items.findIndex((x) => x.k === f.item), last = S.items[at] || null;
      // Hangi adla: iletir / iletmez diyen cümlelerde ölçülen parça, "ölç / yuva" diyenlerde eşyanın kendisi.
      const plain = f.item ? itemName(S, at) : '', verdict = ['E_OPEN', 'E_LEAK', 'E_GRIP'].includes(f.err) || (f.k === 'shelf' && f.ok) || (f.k === 'bin');
      const ad = !f.item ? '' : f.k === 'skin' && R.MIXED.includes(f.item) ? asPart(f.item, R.KINDS[f.item].shell) : verdict ? judged(S, at) : plain;
      const why = (e) => {
        if (e === 'E_WET') return t(`err.E_WET_${f.item}`);
        if (e === 'E_READ') return t(f.say === 'il' ? 'err.READ_il' : 'err.READ_ya');
        if (e === 'E_PART') return t('err.E_PART', { main: partName(S, f.item, R.gripPart(last)), part: f.at ? partName(S, f.item, f.at) : '' });
        return t(`err.${e}`, { ad });
      };
      if (f.k === 'shelf' && f.err) return ['warn', why(f.err)];
      if (f.k === 'skin') return f.err ? ['warn', t(f.err === 'E_READ' ? (f.say === 'il' ? 'err.READ_il' : 'err.READ_ya') : 'err.SKIN')] : ['ok', `${t('ok.skin')} ${t(`fact.${f.item}`)}`];
      if (f.k === 'shelf') {
        const fact = `fact.${f.item}`, has = ['kalem', 'kablo', 'tuzlu', 'saf', 'kasikM', 'kasikP', 'cubukG', 'cubukP', 'seker', 'yag', 'bez', 'islakBez', 'fis', 'atas', 'kasikSap'].includes(f.item) && !R.needSkin(S, last), told = !f.guess ? '' : f.guess === f.say ? `${t('guess.hit')} ` : `${t('guess.miss', { g: t(f.guess === 'il' ? 'ui.guessIl' : 'ui.guessYa') })} `;
        return ['ok', `${told}${t(f.say === 'il' ? 'ok.il' : 'ok.ya', { ad })}${has ? ` ${t(fact)}` : ''}`];
      }
      if (f.k === 'plan') return f.err ? ['warn', t('err.E_PLAN', { ad, yer: gripName(f.item, R.gripPart(last)) })] : ['ok', t('ok.plan')];
      if (f.k === 'bin') return f.err ? ['warn', why(f.err)] : ['ok', t('ok.bin', { ad })];
      if (f.k === 'claim') return f.err ? ['warn', f.err === 'E_CLAIM' ? claimErr(S, f) : why(f.err)] : ['ok', t(`ok.claim.${f.claim}`, { ad })];
      if (f.k === 'switch' && f.err) return ['warn', f.why === 'left' ? t('err.E_LEFT', { ad }) : f.err === 'E_PAIR' ? t(`err.E_PAIR.${f.why}`) : why(f.err)];
      if (f.k === 'switch') {
        const p = S.paths[f.path], g = p.need.indexOf('il'), y = p.need.indexOf('ya');
        if (p.type === 'box') return ['ok', t('say.relitBox', { a: END[p.cable[0]], b: END[p.cable[1]] })];
        if (p.type === 'tool') return ['ok', t('say.relitTool', { il: judged(S, p.put[g]), ya: judged(S, p.put[y]) })];
        if (p.type) return ['ok', t(p.type === 'fault' ? 'say.relitFault' : 'say.relitWet')];
        return ['ok', y < 0 ? t('say.relit', { ad: judged(S, p.put[g]) }) : t('say.relitTwo', { il: judged(S, p.put[g]), ya: judged(S, p.put[y]) })];
      }
      if (f.k === 'hint') return ['hint', hintText(S)];
      if (f.k === 'cut') return ['warn', t(f.type ? `say.tear.${f.type}` : 'say.tear')];
      if (f.k === 'dark') return ['warn', t('say.dark')];
    }
    if (S.step === 'intro') return ['', ''];
    if (S.step === 'road') return ['', t(R.dark(S) < 0 ? 'say.roadReady' : 'say.road')];
    if (S.step === 'work') {
      const p = S.paths[S.cur], it = S.sel === null ? null : S.items[S.sel];
      if (it && R.needGuess(S, it)) return ['', t('say.guess')];
      if (R.untested(S) && (!p.type || p.type === 'tool') && p.put.every((x) => x !== null)) return ['', t(R.LEVELS[S.li].phase === 'model' ? 'say.both' : 'say.all', { ad: itemName(S, S.items.findIndex((x) => !x.shelf)) })];
      return ['', t(p.type ? `say.work.${p.type === 'wet' ? 'fault' : p.type}` : 'say.work')];
    }
    if (S.step === 'fight') return ['', R.dark(S) < 0 ? t(`say.fight.${sid(S.li)}`) : t(S.li === 0 ? 'say.prologue' : R.LEVELS[S.li].book ? `say.fight.${sid(S.li)}` : 'say.dark')];
    return ['', ''];
  }
  function hintText(S) {
    const p = S.paths[S.cur]; if (!p) return '';
    if (p.type) return t(`hint.${p.type === 'wet' ? 'fault' : p.type}`);
    if (S.sel === null && !S.items.some((x) => x.ev.length)) return t('hint.probe');
    if (S.sel !== null && R.needSkin(S, S.items[S.sel])) return t('hint.skin');
    if (S.sel !== null && R.KINDS[S.items[S.sel].k].shell && !R.measured(S.items[S.sel])) return t('hint.part');
    const g = p.put.findIndex((x) => x === null); return t(p.need[Math.max(0, g)] === 'ya' ? 'hint.ya' : 'hint.il');
  }
  const workGoal = (p) => (p.type ? `goal.${p.type}` : p.need.includes('ya') ? 'goal.workYa' : 'goal.workIl');
  const goalText = (S) => t(S.step === 'intro' ? 'goal.intro' : S.step === 'road' ? (R.dark(S) < 0 ? 'goal.roadReady' : 'goal.road') : S.step === 'work' ? workGoal(S.paths[S.cur]) : S.step === 'fight' ? (R.dark(S) < 0 || (S.li === 0 && !coach && !S.paths[0].tries) ? 'goal.fight' : R.LEVELS[S.li].book ? 'goal.book' : R.heroLit(S) ? 'goal.darkTower' : 'goal.dark') : 'goal.end');
  function speak(tone, text) { sayTone = tone; say.className = tone; say.textContent = text; say.hidden = !text; say.dataset.gaConfirmed = lastAction || ''; }

  // ------------------------------------------------------------ ekranlar
  const modeSwitch = () => {
    const one = (easy, k) => h('button', { type: 'button', class: 'seg', 'aria-pressed': String(pref.easy === easy), on: () => { setPref({ easy }); world.easy(easy); box.replaceWith(modeSwitch()); } }, t(k));
    const box = h('div', { class: 'mode' }, h('span', {}, t('ui.fightMode')), h('div', { class: 'segs' }, one(true, 'ui.modeEasy'), one(false, 'ui.modeFast')), h('small', {}, t(pref.easy ? 'ui.modeEasyNote' : 'ui.modeFastNote')));
    return box;
  };
  // Kabuk yalnız adı yollar (soyad yok). Ad yalnız ekrana yazılır; duruma, olaya, kayda girmez.
  let childName = '', acted = false;
  const hello = (key) => (childName ? t(`${key}.name`, { name: childName }) : t(key));
  function introView(S) {
    const go = act('start', 'go', t('ui.start')); if (S.li === 0 && !S.turn) go.dataset.gaPrompt = 'start';
    const L = S.li, id = sid(L);
    return h('section', { class: L ? 'card story' : 'card poster' }, L ? null : h('div', { class: 'art' }, h('img', { src: 'assets/title.webp', alt: '' })),
      h('div', { class: 'text' }, acted ? null : h('p', { class: 'hello' }, hello('ui.hello')), h('p', { class: 'over' }, `${t('ui.chapter', { n: L + 1 })} · ${t(`phase.${R.LEVELS[L].phase}`)}`), L ? h('h2', {}, t(`story.${id}.t`)) : h('h2', { class: 'logo' }, t('title')),
        h('p', { class: 'body' }, t(`story.${id}.b`)), L ? null : modeSwitch(), S.old && R.LEVELS.some((l) => !/L0[1-4]$/.test(l.id) && !S.completed[l.id]) ? h('p', { class: 'safe' }, t('ui.newLevels')) : null, h('div', { class: 'row' }, go), L ? null : h('p', { class: 'safe' }, t('ui.safety'))));
  }
  function roadView(S) {
    const box = h('section', { class: 'road' });
    S.paths.forEach((p, i) => { if (!p.lit) box.append(h('div', { class: 'pin', 'data-pin': p.pad }, act(`lantern-${i}`, 'fix', h('b', {}, t('ui.fix')), h('span', {}, t(p.type === 'tool' ? 'ui.staff' : p.pad === 'isil' ? 'ui.isil' : 'ui.tower'))))); });
    box.append(h('div', { class: 'dock' }, act('wave', R.dark(S) < 0 ? 'go' : 'go quiet', t('ui.wave'))));
    return box;
  }
  // Pilin yolu: şema kodla çizilir. Boşluklar gerçek düğmedir; hareketli taneler yalnız elektrik gerçekten akarken çizilir.
  // Yol bir yerde açıksa devrenin hiçbir yerinde akım yoktur: bütün teller söner, yalnız açık yer işaretlenir.
  function pathView(S) {
    const p = S.paths[S.cur];
    if (p.type === 'box') return boxView(S);
    if (p.type === 'claim') return bookView(S);
    const n = p.need.length, tool = p.type === 'tool', X = n === 1 ? [320] : n === 3 ? [190, 320, 450] : [235, 425], shunt = tool ? -1 : p.need.indexOf('ya'), seen = flaw(S, p), err = seen === 'E_GRIP' ? null : seen;
    // Sap kılıfı iletkense asa reddedilir ama lamba yanar: yol pil → şalter → iç yol → lambadır, kılıf yolda değildir.
    const glow = p.lit || (seen === 'E_GRIP' && R.lampOn(S, p));
    const wire = (d, c = '') => `<path class="w ${c}" d="${d}"/>`;
    let body = '', from = 62;
    if (tool) body += '<rect class="shaft" x="96" y="30" width="452" height="36" rx="18"/><path class="band" d="M118 30v36M548 30v36"/>';
    p.need.forEach((k, g) => { if (R.inSeries(p, g)) { const half = n === 3 ? 58 : 70; body += wire(`M${from} 48H${X[g] - half}`); from = X[g] + half; } });
    body += wire(`M${from} 48H578V72`) + wire('M578 138V166H170') + wire('M108 166H62V140') + wire(p.fault ? 'M108 166H170' : 'M108 166L160 141', 'lever') + '<circle class="n" cx="108" cy="166" r="6"/><circle class="n" cx="170" cy="166" r="6"/>' + wire('M62 72V48');
    if (shunt >= 0) { const x = X[shunt]; body += wire(`M${x - 76} 48V107H${x - 66}`) + wire(`M${x + 66} 107H${x + 76}V166`) + `<circle class="n" cx="${x - 76}" cy="48" r="6"/><circle class="n" cx="${x + 76}" cy="166" r="6"/>`; }
    body += '<rect class="bat" x="38" y="72" width="48" height="68" rx="8"/><rect class="batt" x="38" y="72" width="48" height="22" rx="8"/><rect class="cap" x="53" y="64" width="18" height="10" rx="3"/><path class="sg" d="M62 77v12M56 83h12M56 126h12"/>';
    body += `<g class="bulb ${glow ? 'on' : ''}"><circle cx="578" cy="105" r="33"/><path d="M564 116l8-22 6 16 6-16 8 22"/></g>`;
    if (tool && glow) body += '<path class="flow" d="M62 48H578V166H62V140"/>';
    // Tutulan yer: el, telin çevresini saran kılıfı kavrar; tel kılıfın içinden kesilmeden geçer. İletken kılıfta el geri çekilir.
    if (tool) body += `<g transform="translate(190 -40)"><g class="hand ${seen === 'E_GRIP' ? 'away' : ''}"><path d="M214 160c-12-20-10-34 2-36 8-1 12 8 12 8s0-20 10-20 10 16 10 16 2-18 12-18 9 18 9 18 4-14 12-12 8 14 6 26c-2 14-10 26-24 26h-30c-10 0-15-3-19-8z"/></g></g>`;
    const il = p.need.indexOf('il');
    if (err === 'E_LEAK') { const x = X[shunt]; body += `<path class="flow leak" d="M62 48H${x - 76}V107H${x + 76}V166H62V140"/>`; }
    const wrap = h('div', { class: `path n${n} ${tool ? 'tool' : ''}` }, svg('0 0 640 190', body, `scheme ${err === 'E_OPEN' ? 'dead' : ''}`));
    const place = (e, x, y) => { e.style.left = `${(x / 640) * 100}%`; e.style.top = `${(y / 190) * 100}%`; wrap.append(e); };
    p.need.forEach((k, g) => {
      const it = p.put[g], can = it !== null || S.sel !== null, gx = X[g], gy = k === 'il' || tool ? 48 : 107;
      const need = t(tool ? (k === 'il' ? 'ui.core' : 'ui.hold') : k === 'il' ? 'ui.gapIl' : 'ui.gapYa');
      const bad = p.fault && p.fault.g === g && (p.fault.err !== 'E_NOTEST' || it !== null);
      const pull = fixes(p) && it !== null && S.sel === null && !p.fault && S.items[it].from === g && !S.items[it].ev.length;
      const b = h('button', { type: 'button', class: `slot ${pull ? 'pull' : ''} ${tool && k === 'ya' ? 'sleeve' : ''} ${k} ${it === null ? 'empty' : ''} ${bad ? 'bad' : ''} ${bad && S.fb && S.fb.err === 'E_WET' ? 'drip' : ''} ${S.fb && S.fb.k === 'bin' && S.fb.err && it !== null && S.items[it].k === S.fb.item ? 'back' : ''}`, 'aria-label': `${t('ui.gap', { n: g + 1, need })}${it === null ? '' : ` ${itemName(S, it)}`}`, disabled: !can, 'data-ga-action': can ? `gap-${g}` : null });
      if (it !== null) b.append(icon(S.items[it].k));
      place(b, gx, gy);
      if (n === 3) { if (g === 1) place(h('span', { class: 'need il' }, t('ui.gapIl')), 320, 104); return; }
      const note = h('span', { class: `need ${k}` }, need); place(note, gx, k === 'il' ? (n === 2 ? (tool ? 102 : 104) : 108) : tool ? 142 : 180);
    });
    if (err === 'E_OPEN') {
      const at = X[Math.max(0, p.fault.g)], mark = h('span', { class: 'brk', role: 'img', 'aria-label': t('ui.break') }); mark.append(svg('0 0 24 24', '<path d="M5 5l14 14M19 5L5 19"/>')); place(mark, at + (n === 3 ? 62 : 70), 12);
      place(h('span', { class: `noflow ${n > 1 ? 'low' : ''}` }, t('ui.noFlow')), n === 1 ? 320 : il || p.fault.g ? 490 : 165, n === 1 ? 140 : 180);
    }
    return wrap;
  }
  // Kapalı kutu: kule kablosunun iki ucu kutunun iki deliğine takılır. İçindeki bağlantı hiç çizilmez.
  const SOCKETS = [[220, 56], [420, 56], [220, 134], [420, 134]];
  function boxView(S) {
    const p = S.paths[S.cur], c = p.cable, wire = (d, cls = '') => `<path class="w ${cls}" d="${d}"/>`;
    let body = '<rect class="crate" x="180" y="20" width="280" height="150" rx="16"/>';
    body += wire('M62 72V14H150') + wire('M62 140V182H500') + wire('M500 182H578V138') + wire('M578 72V14H490');
    // Soldaki delik sol kabloya gider; karşı sıraya geçen kablo iki sıranın arasından dolaşır, başka deliğin üstünden geçmez.
    const ends = c.slice().sort((a, b) => SOCKETS[a][0] - SOCKETS[b][0] || SOCKETS[a][1] - SOCKETS[b][1]);
    if (ends.length === 1 && SOCKETS[ends[0]][0] > 320) ends.unshift(undefined);
    const end = (from, i) => {
      if (ends[i] === undefined) return '';
      const [x, y] = SOCKETS[ends[i]], near = (from < 320) === (x < 320);
      return wire(near ? `M${from} 14V${y}H${x}` : `M${from} 14V${i ? 99 : 91}H${x}V${y}`, 'jumper');
    };
    body += end(150, 0) + end(490, 1) + (ends[0] === undefined ? '<circle class="clip" cx="150" cy="14" r="8"/>' : '') + (ends[1] === undefined ? '<circle class="clip" cx="490" cy="14" r="8"/>' : '');
    body += '<rect class="bat" x="38" y="72" width="48" height="68" rx="8"/><rect class="batt" x="38" y="72" width="48" height="22" rx="8"/><rect class="cap" x="53" y="64" width="18" height="10" rx="3"/><path class="sg" d="M62 77v12M56 83h12M56 126h12"/>';
    body += `<g class="bulb ${p.lit ? 'on' : ''}"><circle cx="578" cy="105" r="33"/><path d="M564 116l8-22 6 16 6-16 8 22"/></g>`;
    const wrap = h('div', { class: `path box ${p.fault ? 'rattle' : ''}` }, svg('0 0 640 190', body, `scheme ${p.fault ? 'dead' : ''}`));
    const place = (e, x, y) => { e.style.left = `${(x / 640) * 100}%`; e.style.top = `${(y / 190) * 100}%`; wrap.append(e); };
    SOCKETS.forEach(([x, y], i) => { const b = act(`c-${i}`, `socket ${c.includes(i) ? 'on' : ''}`, END[i]); b.setAttribute('aria-label', t('ui.socket', { h: END[i] })); place(b, x, y); });
    place(h('span', { class: 'need il' }, t('ui.cable')), 320, 6);
    if (p.fault) place(h('span', { class: 'noflow' }, t('ui.noFlow')), 320, 196);
    return wrap;
  }
  // Defter sayfası: seçili eşya sayfaya tutulur. Çürütülemeyen söz için mühür vardır.
  function bookView(S) {
    const p = S.paths[S.cur], it = S.sel === null ? null : S.items[S.sel], bad = S.fb && S.fb.k === 'claim' && S.fb.err;
    const page = h('button', { type: 'button', class: `page ${bad ? 'inked' : ''}`, disabled: !it, 'data-ga-action': it ? 'show' : null },
      h('span', { class: 'no' }, t('ui.page', { n: S.cur + 1 })), h('b', {}, t(`claim.${p.claim}`)),
      h('span', { class: 'drop' }, it ? icon(it.k) : null, h('em', {}, it ? t('ui.show') : t('ui.showNone'))));
    const marks = h('div', { class: 'marks', 'aria-hidden': 'true' }, ...S.paths.map((q, i) => h('i', { class: q.lit ? 'torn' : i === S.cur ? 'now' : '' })));
    return h('div', { class: 'book' }, marks, page, act('stamp', 'stamp', t('ui.stamp')));
  }
  // Ölçüm devresi tam çizilir: pil → test lambası → parça → pil. Lamba yanınca taneler bütün halkada dolaşır; yanmazsa hiçbir yerde tane yoktur.
  function testerView(S) {
    const path = S.paths[S.cur], crate = path.type === 'box';
    const box = h('div', { class: 'tester' }), i = S.sel, it = i === null ? null : S.items[i], K1 = it && R.KINDS[it.k], r = S.reading;
    const guess = it && R.needGuess(S, it), skin = it && R.needSkin(S, it), plan = it && R.needPlan(S, it), bed = h('div', { class: 'bed' }), pic = h('div', { class: `pic ${crate ? 'crate' : ''}` });
    const POS = [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]];
    if (crate) pic.append(h('p', { class: 'ask' }, t('ui.box')));
    else pic.append(it ? h('img', { src: `assets/items/${look(it.k)}.webp`, alt: itemName(S, i) }) : h('p', { class: 'ask' }, t('ui.pickItem')));
    // Kutu uçlarına giden kablolar yatay ve dikey kanallardan yürür: hiçbir ucun üstünden geçmez.
    const lane = (n, [x, y]) => (n ? `M548 194H446V158H${x}V${y}` : `M548 114H470V142H${x}V${y}`);
    const tip = S.probe.map((p) => (crate ? [POS[p][0] * 512, POS[p][1] * 300] : [K1.pts[p][0] * 512, K1.pts[p][1] * 300])), arcA = (x, y) => `C430 114 ${x} ${y - 110} ${x} ${y}`, arcB = (x, y) => `C430 194 ${x} ${y + 110} ${x} ${y}`, clip = (x, y) => `<circle class="clip" cx="${x}" cy="${y}" r="7"/>`;
    let body = '<path class="w" d="M642 100V114H712V194H670"/><path class="w" d="M586 194H545M614 100V114H545"/>';
    body += tip[0] ? `<path class="lead a" d="${crate ? lane(0, tip[0]) : `M548 114H520${arcA(...tip[0])}`}"/>` : `<path class="lead a" d="M548 114H494"/>${clip(488, 114)}`;
    body += tip[1] ? `<path class="lead b" d="${crate ? lane(1, tip[1]) : `M548 194H520${arcB(...tip[1])}`}"/>` : `<path class="lead b" d="M548 194H494"/>${clip(488, 194)}`;
    if (r && r.lit) {
      const [x, y] = tip[1];
      body += crate ? `<path class="flow" d="M670 194H712V114H548H470V142H${tip[0][0]}V${tip[0][1]}L${x} ${y}V158H446V194H586"/>`
        : `<path class="flow" d="M670 194H712V114H520${arcA(...tip[0])}L${x} ${y}C${x} ${y + 110} 430 194 520 194H586"/>`;
    }
    body += '<g class="cell"><rect class="bat" x="586" y="170" width="76" height="48" rx="8"/><path class="batt" d="M636 170h18a8 8 0 0 1 8 8v32a8 8 0 0 1-8 8h-18z"/><rect class="cap" x="662" y="185" width="10" height="18" rx="3"/><path class="sg" d="M643 194h12M649 188v12M594 194h12"/></g>';
    body += `<g class="bulb ${r ? (r.lit ? 'on' : 'off') : ''}"><circle class="glass" cx="628" cy="60" r="38"/><path class="fil" d="M612 73l9-26 7 19 7-19 9 26"/><path class="base" d="M610 96h36v10a6 6 0 0 1-6 6h-24a6 6 0 0 1-6-6z"/><path class="rays" d="M575 36l-11-7M681 36l11-7M572 66h-14M684 66h14"/></g>`;
    bed.append(h('div', { class: 'meterbox' }, h('span', { class: 'cap' }, t('ui.tester')), h('b', { class: r ? (r.lit ? 'lit' : 'unlit') : '' }, r ? t(r.lit ? 'ui.lit' : 'ui.unlit') : '')), pic, svg('0 0 732 300', body, 'leads'));
    if (crate) POS.forEach(([x, y], p) => { const b = act(`t-${p}`, `pt term ${S.probe.includes(p) ? 'on' : ''}`, h('span', {}, END[p])); b.setAttribute('aria-label', t('ui.terminal', { h: END[p] })); b.style.left = `${((x * 512) / 732) * 100}%`; b.style.top = `${y * 100}%`; bed.append(b); });
    if (it && !guess) K1.pts.forEach(([x, y, part], p) => { const b = act(`probe-${p}`, `pt ${S.probe.includes(p) ? 'on' : ''}`); b.setAttribute('aria-label', t('ui.point', { n: p + 1, part: partName(S, it.k, part) })); b.style.left = `${((x * 512) / 732) * 100}%`; b.style.top = `${y * 100}%`; bed.append(b); });
    box.append(h('div', { class: 'bedbox' }, bed));
    if (crate) box.append(h('div', { class: 'judge' }, h('span', {}, t(!r ? (S.probe.length ? 'ui.touchOne' : 'ui.askPair') : r.lit ? 'ui.pairLit' : 'ui.pairUnlit'))));
    else if (it) {
      const ad = itemName(S, i), plain = !path.type || path.type === 'tool';
      const touch = () => t(skin ? 'ui.askSkin' : S.probe.length ? 'ui.touchOne' : 'ui.touchTwo', { ad });
      let ask;
      if (plan) ask = S.probe.length ? t('ui.askPlanOne') : t('ui.askPlan', { yer: gripName(it.k, R.gripPart(it)) });
      else if (guess) ask = t('ui.askGuess', { ad });
      else if (path.type === 'claim') ask = r ? `${ad}: ${t(r.lit ? 'ui.lit' : 'ui.unlit')}.` : touch();
      else if (fixes(path)) ask = r && it.from !== undefined ? t('ui.askBin') : r ? `${ad}: ${t(r.lit ? 'ui.lit' : 'ui.unlit')}.` : touch();
      else ask = it.shelf && !skin ? `${judged(S, i)}: ${t(`ui.${it.shelf}`)}. ${t('ui.nowPlace')}` : !r ? touch()
        : skin ? t('ui.askSkinShelf') : it.guess ? t('ui.askShelfGuess', { g: t(it.guess === 'il' ? 'ui.guessIl' : 'ui.guessYa').toLocaleLowerCase('tr') }) : `${ad}. ${t('ui.askShelf')}`;
      const row = h('div', { class: 'judge' }, h('span', {}, ask));
      if (guess) row.append(act('guess-il', 'verdict guess', t('ui.guessIl')), act('guess-ya', 'verdict guess', t('ui.guessYa')));
      else if (fixes(path) && it.from !== undefined) row.append(act('bin', 'verdict bin', t('ui.bin')));
      else if (plain && !plan && (!it.shelf || skin) && S.probe.length !== 1) row.append(act('shelf-il', 'verdict', t('ui.il')), act('shelf-ya', 'verdict', t('ui.ya')));
      box.append(row);
    }
    return box;
  }
  function workView(S) {
    const p = S.paths[S.cur], claim = p.type === 'claim', crate = p.type === 'box', hints = R.LEVELS[S.li].hints - S.hint;
    const full = crate ? p.cable.length === 2 : p.put.every((x) => x !== null) && (fixes(p) || !R.untested(S));
    const list = crate ? [] : R.trayOf(S, p);
    const tray = h('div', { class: 'tray', role: 'group', 'aria-label': t('ui.tray') });
    list.forEach((i) => {
      const it = S.items[i], used = it.in !== null; if (used && fixes(p)) return;
      // Kararı verilmiş iki maddeli eşya, ölçülen parçanın adıyla durur. Pazarda aynı eşya iki yerinden tutulur: yeri yazar.
      const name = h('span', {}, it.shelf ? judged(S, i) : itemName(S, i));
      if (it.m && !it.shelf) name.append(h('small', {}, t(`spot.${it.k}.${R.gripPart(it)}`)));
      // Defterde eşyanın görünen özellikleri yazılıdır: söz bunlara bakılarak sınanır.
      if (claim) { const P = R.PROPS[it.k] || {}, tags = ['liquid', 'metal', 'shiny', 'hard', 'black'].filter((k) => P[k]); if (tags.length) name.append(h('small', {}, tags.map((k) => t(`prop.${k}`)).join(' · '))); }
      const b = h('button', { type: 'button', class: `chipitem ${S.sel === i ? 'sel' : ''} ${used ? 'used' : ''}`, 'data-ga-action': used ? null : `item-${i}`, disabled: used, 'aria-pressed': String(S.sel === i) }, icon(it.k), name);
      if (it.shelf) b.append(h('em', { class: it.shelf }, t(`ui.${it.shelf}`)));
      else if (claim && R.measured(it)) b.append(h('em', { class: R.closesIt(it) ? 'il' : 'ya' }, t(R.closesIt(it) ? 'ui.lit' : 'ui.unlit')));
      tray.append(b);
    });
    if (fixes(p)) { const gone = S.items.filter((x) => x.p === S.cur && x.gone); tray.append(h('div', { class: 'scrap', role: 'img', 'aria-label': t('ui.binned') }, h('span', {}, t('ui.binned')), ...gone.map((x) => icon(x.k, nameOfKind(S, x.k))))); }
    const count = tray.children.length, title = claim ? 'ui.book' : crate ? 'ui.box' : p.type === 'tool' ? 'ui.staff' : p.pad === 'isil' ? 'ui.isil' : 'ui.tower';
    return h('section', { class: `bench n${count} ${p.type ? `t-${p.type}` : ''} ${shown === 'work' ? '' : 'fresh'}`, 'data-ga-world-surface': '' },
      h('header', {}, h('h2', {}, t(title)), hints > 0 ? act('hint', 'minor', t('ui.hint', { n: hints })) : null, act('leave', 'minor', t(S.fight ? 'ui.backFight' : 'ui.back'))),
      h('div', { class: 'left' }, pathView(S), claim ? null : full ? act('switch', 'go', t(p.type === 'tool' ? 'ui.join' : 'ui.switch')) : h('button', { type: 'button', class: 'go', disabled: true }, t(p.type === 'tool' ? 'ui.join' : 'ui.switch'))),
      h('div', { class: 'right' }, testerView(S), count ? tray : null));
  }
  function endView(S) {
    const r = S.result, win = S.done, L = R.actions(S).map((a) => a.id);
    const row = h('div', { class: 'row' });
    if (win) row.append(h('button', { type: 'button', class: 'minor', 'data-ga-restart': true, 'data-ga-ui': 'restart' }, t('ui.restart')));
    else { if (L.includes('onward')) row.append(act('onward', 'go', t('ui.next'))); if (L.includes('again')) row.append(act('again', L.includes('onward') ? 'minor' : 'go', t('ui.again'))); }
    row.append(h('button', { type: 'button', class: win ? 'go' : 'minor', 'data-map': true, on: () => openMenu('map') }, t('ui.map')));
    const places = Object.values(S.first).filter((x) => x.step === 'yer' && !x.ok).length;
    const used = S.items.filter((x) => x.shelf || x.gone || (x.in && S.paths[x.in[0]].lit && fixes(S.paths[x.in[0]])));
    const chip = ([k, name]) => h('span', {}, icon(k), name);
    const side = (x) => x.shelf || (R.closesIt(x) ? 'il' : 'ya');
    const once = (list) => list.filter((x, i) => list.findIndex((y) => y[1] === x[1]) === i);
    const rows = (k) => once([...used.filter((x) => side(x) === k).map((x) => [x.k, judged(S, S.items.indexOf(x))]), ...used.filter((x) => x.skin === k).map((x) => [x.k, asPart(x.k, R.KINDS[x.k].shell)])]);
    const shelf = (k) => h('div', { class: `rack ${k}` }, h('b', {}, t(`ui.${k}`)), ...rows(k).map(chip));
    const type = S.paths[0] && S.paths[0].type;
    const found = type === 'claim' ? h('ul', { class: 'found' }, ...S.paths.map((p) => h('li', {}, h('s', { class: p.claim === 'allmetal' ? 'held' : '' }, t(`claim.${p.claim}`)), ' ', p.by ? nameOfKind(S, p.by) : t('ui.stamp'))))
      : type === 'box' ? h('ul', { class: 'found' }, ...S.paths.map((p) => h('li', {}, `${t('ui.box')}: ${t('pairs', { a: END[p.cable[0]], b: END[p.cable[1]] })}`)))
        : h('div', { class: 'racks' }, shelf('il'), shelf('ya'));
    return h('section', { class: `card report ${win ? 'win' : ''}` }, h('div', { class: 'text' }, h('p', { class: 'hello' }, hello('ui.bye')), h('p', { class: 'over' }, t('ui.chapter', { n: S.li + 1 })), h('h2', {}, t(win ? 'end.win' : r.pass === false ? 'end.again' : 'end.done')), h('p', { class: 'body' }, t(r.pass ? `end.${sid(S.li)}` : R.LEVELS[S.li].plan ? 'end.retryAll' : 'end.retry', { k: Object.values(S.first).filter((x) => x.step === 'kanit' && !x.ok).length })),
      places ? h('p', { class: 'safe' }, t('end.places', { n: places })) : null, found, h('p', { class: 'score' }, t('ui.score', { r: r.right, t: r.total })), row, win ? h('p', { class: 'safe' }, t('ui.safety')) : null));
  }
  function fightDock(S) {
    const box = h('section', { class: 'road' });
    if (R.dark(S) >= 0) box.append(h('div', { class: 'dock' }, act('bench', `go bag ${coach === 'stall' || (S.fight && S.fight.cut && S.li) ? 'pulse' : ''}`, t(R.LEVELS[S.li].book ? 'ui.openBook' : 'ui.bench'))));
    return box;
  }

  // ------------------------------------------------------------ kuralları dövüşe yansıt
  let shown = '';
  const padsOf = (l) => [...l.paths, ...(l.cut && l.cut !== true ? [l.cut] : [])].map((p) => p.pad).filter((p) => typeof p === 'number');
  function syncWorld(S) {
    let lit = [], open = [];
    R.LEVELS.forEach((l, i) => { if (i < S.li) lit.push(...padsOf(l)); });
    S.paths.forEach((p) => { if (typeof p.pad === 'number') (p.lit ? lit : open).push(p.pad); });
    lit = lit.filter((p) => !open.includes(p));
    const power = () => world.power({ lamp: R.heroLit(S), all: R.dark(S) < 0, lit, open, freed: S.paths.filter((p) => p.type === 'claim' && p.lit).length });
    world.easy(pref.easy);
    world.staff(staffOf(S));
    world.rain(!!R.LEVELS[S.li].wave.rain && !S.done);
    if (S.step === 'work' || S.step === 'fight') world.pause(S.step === 'work' || menu.open);
    if (S.step === 'fight' && !world.busy()) {
      power();
      if (!dimmed) startFight(S);
    }
    if (S.step === 'fight' && S.fight.cut && R.LEVELS[S.li].cut && S.paths.some((p) => p.torn && !p.lit)) world.tearNow();
    power();
    if (S.step !== 'work' && S.step !== 'fight') { world.stop(); world.pause(false); }
    const cur = S.step !== 'work' ? null : typeof S.paths[S.cur].pad === 'number' ? S.paths[S.cur].pad : 'isil';
    if (innerHeight > innerWidth) world.focus(cur, 0.5, 0.2); else world.focus(cur, 0.155, 0.5);
    world.dawn(!!S.done);
    world.cover(S.step === 'intro' && S.li === 0);
  }
  /** Yapılan asanın içi ve sapı: dövüşteki vuruşun rengini belirler. */
  function staffOf(S) {
    const p = S.paths[0]; if (!p || p.type !== 'tool' || !p.lit) return null;
    return { core: S.items[p.put[p.need.indexOf('il')]].k, grip: S.items[p.put[p.need.indexOf('ya')]].k };
  }
  function startFight(S) {
    const l = R.LEVELS[S.li]; dimmed = false; coach = null;
    const d = l.cut && l.cut !== true ? l.cut : null;
    world.fight({ ...l.wave, first: S.li < 2, signs: S.li === 0 ? 0 : Math.min(3, S.li), sun: S.li >= 1, sky: S.li >= 2, call: true, tear: !!l.cut && !S.fight.cut, tearPad: d && typeof d.pad === 'number' ? d.pad : null, tearStyle: d ? d.type || (d.cutter ? 'cutter' : null) : null });
  }
  function render() {
    const S = K.S; if (!S) return;
    if (S.step !== 'fight') dimmed = false;
    syncWorld(S);
    document.body.dataset.step = S.step; document.body.dataset.poster = S.step === 'intro' && S.li === 0 ? '1' : '';
    $('level').textContent = `${t('ui.chapter', { n: S.li + 1 })} · ${t(`phase.${R.LEVELS[S.li].phase}`)}`; $('progress').textContent = String(S.li + 1);
    $('goal').textContent = goalText(S); $('goal').hidden = (S.step === 'intro' && S.li > 0) || S.step === 'end';
    if (!acted && S.step !== 'intro' && S.step !== 'end') $('goal').prepend(h('strong', { class: 'hello' }, hello('ui.hello')));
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
    const claims = R.LEVELS[K.S.li].book ? K.S.paths.filter((p) => !p.lit).length : 0;
    setText(chip, claims ? t('ui.left.claim', { n: claims }) : v.lamp ? t('ui.left', { n: v.left }) : t('ui.chipDark')); chip.classList.toggle('dark', !v.lamp || !!claims);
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
  function mapList() {
    const S = K.S;
    const list = h('div', { class: 'levels' }, ...R.LEVELS.map((l, i) => {
      const free = R.playable(S, i), note = i === S.li ? t('ui.current') : S.completed[l.id] ? t('ui.finished') : free ? '' : t('ui.locked');
      return h('button', { type: 'button', class: `lv ${S.completed[l.id] ? 'done' : ''} ${i === S.li ? 'now' : ''}`, disabled: !free, 'data-level': l.id, on: () => { menu.close(); jump(i); save(); } },
        h('b', {}, String(i + 1)), h('span', {}, t(`story.${sid(i)}.t`)), h('em', {}, note));
    }));
    return list;
  }
  function openMenu(kind) {
    world.pause(true);
    const q = (v, k) => h('button', { type: 'button', class: 'seg', 'aria-pressed': String(pref.quality === v), on: () => { setPref({ quality: v }); world.setQuality(v); openMenu(kind); } }, t(k));
    const close = h('button', { type: 'button', class: 'go', on: () => { menu.close(); if (kind === 'dim') startFight(K.S); } }, t(kind === 'dim' ? 'ui.retry' : K.S.step === 'fight' ? 'ui.resume' : 'ui.close'));
    if (kind === 'map') { menu.replaceChildren(h('h2', { id: 'menu-title' }, t('ui.map')), h('p', {}, t('ui.mapNote')), mapList(), h('div', { class: 'row' }, close)); menu.className = 'map'; if (!menu.open) menu.showModal(); return; }
    menu.className = '';
    // Baştan oynamak on bölümlük kaydı siler: önce sorulur, tek bir bölümü yeniden oynamak da önerilir.
    if (kind === 'wipe') {
      menu.replaceChildren(h('h2', { id: 'menu-title' }, t('ui.wipeTitle')), h('p', {}, t('ui.wipeNote')), h('div', { class: 'row' },
        h('button', { type: 'button', class: 'go', 'data-one': true, on: () => openMenu('map') }, t('ui.wipeOne')),
        h('button', { type: 'button', class: 'minor', 'data-wipe': true, on: () => { menu.close(); K.api.reset((K.S.seed % 997) + 1); save(); } }, t('ui.wipeYes')),
        h('button', { type: 'button', class: 'minor', on: () => menu.close() }, t('ui.wipeNo'))));
      if (!menu.open) menu.showModal(); return;
    }
    menu.replaceChildren(h('h2', { id: 'menu-title' }, t(kind === 'dim' ? 'ui.square' : K.S.step === 'fight' ? 'ui.paused' : 'ui.settings')));
    if (kind === 'dim') { menu.append(h('p', {}, t('say.dim')), h('div', { class: 'row' }, close, pref.easy ? null : h('button', { type: 'button', class: 'minor', on: () => { setPref({ easy: true }); world.easy(true); menu.close(); startFight(K.S); } }, t('ui.retryEasy')))); if (pref.easy) menu.querySelector('.row').lastChild.remove?.(); if (pref.easy) menu.querySelector('.row').replaceChildren(close); }
    else menu.append(modeSwitch(), h('div', { class: 'mode' }, h('span', {}, t('ui.quality')), h('div', { class: 'segs' }, q('oto', 'ui.qAuto'), q('tam', 'ui.qFull'), q('hafif', 'ui.qLite'))), h('p', { class: 'safe' }, t('ui.safety')), h('div', { class: 'row' }, close, h('button', { type: 'button', class: 'minor', 'data-map': true, on: () => openMenu('map') }, t('ui.map'))));
    if (!menu.open) menu.showModal();
  }
  menu.addEventListener('close', () => { if (K.S.step === 'fight') world.pause(false); });
  menu.addEventListener('cancel', (e) => { if (dimmed) e.preventDefault(); });
  $('set').addEventListener('click', () => openMenu('set'));

  world.onStall = () => { const S = K.S; if (S.step !== 'fight' || R.dark(S) < 0) return; coach = 'stall'; render(); speak('warn', t(R.LEVELS[S.li].book ? 'say.stallSeal' : R.heroLit(S) ? 'say.stallTower' : 'say.stall')); };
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
  // Eski (dört bölümlük) kayıt açılırken kimliklere çevrilir; bitirilen bölümler bitmiş kalır.
  const usable = (s) => s && Array.isArray(s.paths) && s.items && s.step && !!R.LEVELS[R.migrate(s).li];
  function jump(li) { const snap = K.api.snapshot(); if (R.jumpTo(snap, li)) { K.api.restore(snap); relay(snap.events); } }
  bridge.on('init', (p) => {
    muted = !!p.muted; syncMute();
    childName = String(p.profile?.nickname ?? '').replace(/\s+/g, ' ').trim().split(' ').slice(0, 2).join(' ').slice(0, 24); scheduleRender();
    if (usable(p.savedSnapshot)) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
    if (p.startLevelId) { const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (li >= 0) jump(li); }
  });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
  bridge.on('pause', () => { store(); if (K.S.step === 'fight') openMenu('set'); });

  function onStep(a) {
    const S = K.S, f = S.fb; lastAction = a.id; acted = true;
    if (a.id !== 'listen') coach = null;
    if (a.id.startsWith('probe-') && S.reading) S.reading.lit ? world.tone(784, 1046, 0.3, 0.16) : world.tone(196, 150, 0.22, 0.12, 'triangle');
    else if (a.id.startsWith('t-') && S.reading) S.reading.lit ? world.tone(784, 1046, 0.3, 0.16) : world.tone(196, 150, 0.22, 0.12, 'triangle');
    else if (/^(item|probe|gap|guess|c|t)-/.test(a.id)) world.tone(520, 600, 0.07, 0.08);
    if (f && (f.k === 'shelf' || f.k === 'skin' || f.k === 'bin' || f.k === 'plan' || f.k === 'claim')) f.ok ? world.song([587, 784], 0.08) : world.tone(196, 150, 0.25, 0.12, 'triangle');
    if (f && f.k === 'claim' && f.ok) world.song([392, 494, 587, 784], 0.07);
    // Her yanlışın dünyada kendi cevabı var: parça geri döner, damla sesi, el geri çekilir, defter güler, kutu tıkırdar.
    if (f && f.err) world.react(f.err);
    if (f && f.k === 'switch') { const p = S.paths[f.path], pad = p.pad; if (f.ok) { if (pad === 'isil') { if (!S.fight) world.song([392, 494, 587, 784], 0.07); } else world.lightUp(pad); } else world.trip(pad, f.err === 'E_LEAK' || (f.err === 'E_WET' && p.need[f.gap] === 'ya')); }
    relay(S.events); save();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-ga-restart]')) { openMenu('wipe'); return; }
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
  document.addEventListener('touchmove', (e) => { if (!birak && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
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
