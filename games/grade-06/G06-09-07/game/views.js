// Dünya Müziği — her görevin sahnesi ve sesi. Kural yok: durum rules.js'ten gelir, dokunuş data-ga-action ile gider.
// view(ctx) → { scene, stage, dock, song?, learn: { rows | cards } }
(function () {
  'use strict';
  window.MEYDAN_VIEWS = function (t, R, M) {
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
    const name = (id) => t('name.' + id);
    const dots = (id, side) => h('span', { class: 'dots', 'aria-hidden': 'true' }, M.part(id, side).slice(0, 8).map((v) => h('i', { class: v ? 'f' : '' })));
    // Kıyafet yalnız bir takıma yerleşince giyilir; meydanda herkes aynı sade giysidedir.
    const COSTUMED = ['kos', 'nakkare', 'zurna', 'davul', 'zil', 'trompet', 'tuba', 'trampet'];
    // Söyleyici her türde başka kişidir; kırmızı elbiseli sahne söyleyicisi yalnız pop içindir.
    const singer = (kind, alt) => (['halk', 'sanat', 'tasavvuf'].includes(kind) ? `soyleyici-${kind}${alt ? alt + 1 : ''}` : 'soyleyici');
    const fig = (id, wear, alt = 0) => h('span', { class: `fig f-${id === 'soyleyici' ? singer(wear, alt) : id}${wear && COSTUMED.includes(id) ? ` c-${wear}` : ''}`, 'aria-hidden': 'true' });
    function player(id, { a = null, cls = '', label = name(id), side = null, wear = null, beat = true } = {}) {
      const kids = [fig(id, id === 'soyleyici' ? wear || side : wear), label ? h('b', {}, label) : null, beat && M.part(id, side).length ? dots(id, side) : null];
      const attrs = { class: `player ${cls}`, 'data-inst': id };
      return a ? h('button', { type: 'button', 'data-ga-action': a, ...attrs }, ...kids) : h('figure', attrs, ...kids);
    }
    const floor = (kids, cls = '') => h('div', { class: `floor ${cls}` }, kids);
    const panel = (cls, ...kids) => h('div', { class: `panel ${cls}` }, ...kids);
    const cap = (text) => h('p', { class: 'cap' }, text);
    const door = (d, a, cls = '') => (a ? act('gate-' + d, `sign gate door-${d} ${cls}`, t('door.' + d)) : h('p', { class: `sign gate flat ${cls}` }, t('door.' + d)));
    const curtain = (ids, open, side) => h('div', { class: `backstage ${open ? 'open' : ''}`, 'data-ga-world-surface': true },
      h('div', { class: 'shadows' }, ids.map((id) => player(id, { cls: 'shade', label: open ? name(id) : '?', side }))));
    // Ses: verilen kişiler, verilen toplulukta birlikte çalar.
    const together = (ids, side, bars = 2) => ({ cast: M.band(ids, side), steps: bars * M.LOOP });
    const seq = (events, gap) => ({ cast: (i) => events[i] || [], steps: events.length, gap });
    const sideOf = (d) => (d === 'sanat' ? 'sanat' : d);
    const PITCH = ['D4', 'F4', 'A4', 'D5'];

    const V = {};

    const range8 = (f) => Array.from({ length: 8 }, (_, i) => f(i));

    V.kur = ({ s, w, judged }) => {
      const stage = h('div', { class: 'zones' }, R.SIDES.map((side) => {
        const head = !judged && w.sel && w.place[w.sel] !== side ? act('to-' + side, 'sign put', t('go.' + side)) : h('p', { class: 'sign flat' }, t('zone.' + side));
        const wear = side === 'kopru' ? null : side;
        const ids = w.order.filter((id) => w.place[id] === side);
        return h('section', { class: `zone z-${side}`, 'data-zone': side }, head, floor(ids.map((id) => player(id, {
          a: judged ? null : 'p-' + id, wear, side: wear || (id === 'davul' || id === 'zil' ? 'mehter' : null),
          cls: `${w.sel === id ? 'sel' : ''} ${s.why?.who === id ? 'culprit' : ''}`,
        }))));
      }));
      const waiting = w.order.filter((id) => w.place[id] === 'yard');
      const yard = h('div', { class: 'yard floor', 'data-zone': 'yard' }, waiting.map((id) => player(id, { a: judged ? null : 'p-' + id, cls: `${w.sel === id ? 'sel' : ''} ${s.why?.who === id ? 'culprit' : ''}` })));
      const dock = [yard, !judged && w.sel && w.place[w.sel] !== 'yard' ? act('to-yard', 'soft', t('go.yard')) : null];
      const placed = w.order.filter((id) => w.place[id] !== 'yard');
      const by = (side) => w.order.filter((id) => w.place[id] === side);
      const parade = () => ({
        cast: (i) => (i < M.LOOP ? M.band([...by('mehter'), ...by('kopru')], 'mehter')(i) : i < 2 * M.LOOP ? M.band([...by('bando'), ...by('kopru')], 'bando')(i)
          : [...M.band([...by('mehter'), ...by('kopru')], 'mehter')(i), ...M.band(by('bando'), 'bando')(i)]),
        steps: 3 * M.LOOP,
      });
      return { scene: 'meydan', stage, dock, song: judged ? (s.why ? null : parade()) : placed.length ? { cast: (i) => placed.flatMap((id) => M.band([id], w.place[id] === 'bando' ? 'bando' : 'mehter')(i)), steps: Infinity } : null };
    };
    V.kur.learn = { rows: [{ label: 'zone.mehter', ids: ['kos', 'nakkare', 'zurna', 'davul', 'zil'], side: 'mehter', wear: 'mehter' }, { label: 'zone.bando', ids: ['trompet', 'tuba', 'trampet', 'davul', 'zil'], side: 'bando', wear: 'bando' }] };

    // 2: yol, adım adım kurulur; yürüyenler son adımın dediğini yapar.
    V.golge = ({ s, w, judged }) => {
      const n = 4 * w.groups, last = w.walk[w.walk.length - 1];
      const road = h('ol', { class: 'march-road', 'data-ga-world-surface': true }, Array.from({ length: n }, (_, k) => h('li', {
        class: `${w.walk[k] || 'empty'} ${judged && s.why?.vars?.n === k + 1 ? 'culprit' : ''}`,
      }, h('b', {}, w.walk[k] ? t('walk.' + w.walk[k]) : String(k + 1)))));
      const band = h('div', { class: `marchers ${last || ''}`, style: `--at:${w.walk.length / n}` }, ['zurna', w.drum || 'nakkare'].map((id, k) => h('span', { class: 'who', 'data-inst': k ? w.drum : id }, k && !w.drum ? fig('zil', 'mehter') : fig(id, 'mehter'))));
      const drums = h('div', { class: 'drum-pick' }, h('p', { class: 'cap' }, t('walk.who')), w.drums.map((id) => (judged ? h('p', { class: `soft ${w.drum === id ? 'picked' : ''}` }, name(id)) : act('d-' + id, `soft ${w.drum === id ? 'picked' : ''}`, name(id)))));
      const events = w.walk.map((x) => (x === 'adim' ? (w.drum ? [{ id: w.drum, v: 1 }] : [])
        : [{ id: 'zil', v: 1 }, { id: 'zurna', v: M.HZ[x === 'sag' ? 'A4' : 'D5'] }]));
      const keys = judged || w.walk.length >= n ? [] : ['adim', 'sag', 'sol'].map((x) => act('y-' + x, `soft big y-${x}`, t('walk.' + x)));
      return {
        scene: 'meydan',
        stage: [h('p', { class: 'clue' }, t('walk.req', { n })), band, road, drums],
        dock: judged ? [] : [...keys, w.walk.length ? act('undo', 'soft', t('act.undo')) : null],
        song: w.walk.length ? seq(events, 0.36) : null,
      };
    };
    V.golge.learn = {
      cards: ['demo.walk1', 'demo.walk2', 'demo.walk3'],
      sound: (i) => (i % 4 === 3 ? [{ id: 'zil', v: 1 }, { id: 'zurna', v: M.HZ[i % 8 === 3 ? 'A4' : 'D5'] }] : [{ id: 'davul', v: 1 }]),
    };

    // 3: mani. Her hece bir kutu; söyleyen her kutuyu bir notayla söyler.
    const VOWEL = /[aeıioöuüâîû]/i;
    const syllables = (text) => text.split(/\s+/).flatMap((word) => {
      const ch = [...word], at = ch.map((c, i) => (VOWEL.test(c) ? i : -1)).filter((i) => i >= 0), out = [];
      let from = 0;
      for (let k = 0; k < at.length; k++) {
        const to = k + 1 === at.length ? ch.length : at[k + 1] - at[k] > 1 ? at[k + 1] - 1 : at[k + 1];
        out.push(ch.slice(from, to).join('')); from = to;
      }
      return out;
    });
    const TUNE = [['D4', 'F4', 'G4', 'A4', 'G4', 'F4', 'E4'], ['A4', 'A4', 'C5', 'B4', 'A4', 'G4', 'A4'], ['A4', 'C5', 'D5', 'C5', 'B4', 'A4', 'G4'], ['G4', 'F4', 'E4', 'F4', 'E4', 'D4', 'D4']];
    const sung = (syl, line) => syl.flatMap((_, k) => [[{ id: 'soyleyici', v: M.HZ[TUNE[line][k % 7]] }, { id: 'def', v: k === 0 || k === 4 ? 1 : 2 }], ...(k + 1 === syl.length ? [[], []] : [])]);
    V.davet = ({ s, w, judged }) => {
      const theme = R.MANI[w.theme];
      const text = (k) => ['a', 'b'].map((p) => (w.lines[k][p] ? t('mani.' + w.lines[k][p]) : '')).join(' ').trim();
      const lines = [theme.given.map((id) => t('mani.' + id)).join(' '), text(0), text(1), text(2)].map((x) => (x ? syllables(x) : []));
      const row = (syl, line) => {
        const k = line - 1, open = !judged && line > 0;
        const boxes = Array.from({ length: Math.max(7, syl.length) }, (_, i) => h('i', { class: `${syl[i] ? 'full' : ''} ${i >= 7 ? 'over' : ''} ${syl[i] && i === syl.length - 1 ? 'end' : ''}` }, syl[i] || ''));
        const cls = `verse ${open && w.i === k ? 'here' : ''} ${judged && s.why?.vars?.n === line + 1 ? 'culprit' : ''}`;
        const kids = [h('b', {}, String(line + 1)), h('span', { class: 'boxes' }, boxes)];
        return open && w.i !== k ? act('sat-' + k, cls, ...kids) : h('p', { class: cls }, ...kids);
      };
      const who = (id) => h('span', { class: 'who', 'data-inst': id }, fig(id, id === 'soyleyici' ? 'halk' : null), h('b', {}, name(id)));
      const chips = judged ? [] : ['a', 'b'].map((p) => h('div', { class: 'chips' }, w.order[w.i][p].map((id) => (w.lines[w.i][p] === id
        ? h('p', { class: 'chip picked' }, t('mani.' + id)) : act(`m-${p}-${id}`, 'chip', t('mani.' + id))))));
      const upTo = judged ? [0, 1, 2, 3] : [w.i + 1];
      const events = upTo.flatMap((line) => sung(lines[line], line));
      return {
        scene: 'koy',
        stage: h('div', { class: 'duo-stage mani', 'data-ga-world-surface': true }, who('soyleyici'), h('div', { class: 'verses' }, lines.map(row)), who('baglama'), who('def')),
        dock: chips,
        song: events.length ? seq(events, 0.26) : null,
      };
    };
    V.davet.learn = {
      cards: ['demo.mani1', 'demo.mani2', 'demo.mani3'],
      sound: (i) => { const line = Math.floor(i / 16), k = i % 16; return k < 7 ? [{ id: 'soyleyici', v: M.HZ[TUNE[line % 4][k]] }, { id: 'def', v: k % 4 ? 2 : 1 }] : []; },
    };

    V.yabanci = ({ s, w, judged }) => {
      const stage = floor(w.stage.map((id) => player(id, { a: judged ? null : 'p-' + id, side: 'sanat', cls: `${w.sel === id ? 'sel' : ''} ${s.why?.who === id ? 'culprit' : ''}` })), 'salon');
      const bench = h('div', { class: 'yard floor' }, w.bench.map((id) => player(id, { a: !judged && w.sel ? 'r-' + id : null, side: 'sanat', cls: w.sel ? 'ready' : 'bench' })));
      // Karışan çalgı kendi türünde çalar: ezgi bulanıklaşır, o da görünür biçimde başka vuruşta zıplar.
      const cast = (i) => w.stage.flatMap((id) => M.band([id], M.PARTS.sanat[id] ? 'sanat' : null)(i));
      return { scene: 'fasil', stage, dock: [cap(t('yabanci.bench')), bench], song: { cast, steps: 2 * M.LOOP } };
    };
    V.yabanci.learn = { rows: [{ label: 'demo.sanat1', ids: ['ud', 'kanun', 'keman', 'tambur'], side: 'sanat' }, { label: 'demo.sanat2', ids: ['klarnet', 'ney', 'darbuka', 'def'], side: 'sanat' }] };

    // 5: her çalgının sesini çocuk ayarlar; sesi açtıkça figür büyür, ezgi o dengeyle duyulur.
    V.bil = ({ s, w, judged }) => {
      const mix = (i, len) => ({ cast: (k) => R.MESK.flatMap((id, j) => (w.lv[i][j] ? M.band([id], 'tasavvuf')(k).map((e) => ({ ...e, g: [0, 0.3, 0.7, 1.4][w.lv[i][j]] })) : [])), steps: len * M.LOOP });
      const meter = (v) => h('span', { class: 'meter', 'aria-hidden': 'true' }, [1, 2, 3].map((n) => h('i', { class: n <= v ? 'f' : '' })));
      const desk = (i, live) => floor(R.MESK.map((id, j) => {
        const v = w.lv[i][j];
        return h(live ? 'button' : 'figure', { class: `voice lv${v} ${s.why?.vars?.id === id && s.why.vars.n === i + 1 ? 'culprit' : ''}`, 'data-inst': v ? id : 'sus', ...(live ? { type: 'button', 'data-ga-action': 'p-' + id } : {}) },
          fig(id), h('b', {}, name(id)), meter(v), h('small', {}, t('level.' + v)));
      }), 'court');
      if (judged) {
        return { scene: 'avlu', stage: h('div', { class: 'reveal' }, w.wishes.map((q, i) => panel(`answer ${s.why ? (s.why.vars.n === i + 1 ? 'wrong' : '') : 'right'}`, cap(t('wish.' + q)), desk(i, false)))), dock: [], song: mix(s.why ? s.why.vars.n - 1 : 0, 2) };
      }
      const i = w.i;
      return { scene: 'avlu', stage: [h('p', { class: 'clue' }, `${i + 1}/2 · ${t('wish.' + w.wishes[i])}`), desk(i, true)], dock: [act('kart-' + (1 - i), 'soft big', t('uzun.other', { n: 2 - i }))], song: w.lv[i].some(Boolean) ? mix(i, 2) : null };
    };
    V.bil.learn = { rows: ['ney', 'rebap', 'kudum', 'bendir'].map((id) => ({ label: 'how.of.' + id, ids: [id], side: 'tasavvuf' })) };

    V.kapi = ({ w, judged }) => {
      if (judged) {
        return { scene: 'meydan', stage: h('div', { class: 'reveal' }, w.cases.map((c) => panel(`answer ${c.pick === c.door ? 'right' : 'wrong'}`, cap(t('door.' + c.door)),
          floor(c.cards.slice(0, c.shown).map((id) => player(id, { side: sideOf(c.door) })))))), dock: [] };
      }
      const c = w.cases[w.i];
      if (!c) return { scene: 'meydan', stage: h('div', { class: 'reveal' }, w.cases.map((x) => panel('answer', cap(t('door.' + x.pick)), floor(x.cards.slice(0, x.shown).map((id) => player(id, { side: sideOf(x.door) })))))), dock: [] };
      const shown = c.cards.slice(0, c.shown);
      return {
        scene: 'meydan',
        stage: [h('div', { class: 'doors four' }, R.DOORS.map((d) => door(d, true))), curtain(shown, false, sideOf(c.door))],
        dock: [c.shown < c.cards.length ? act('more', 'soft big', t('kapi.more')) : null, h('button', { type: 'button', class: 'soft', id: 'replay' }, t('act.replay')), cap(t('ui.count', { n: w.i + 1, total: w.cases.length }))],
        song: together(shown, sideOf(c.door), 1),
      };
    };
    V.kapi.learn = { rows: R.DOORS.map((d) => ({ label: 'door.' + d, ids: R.ENS[d].slice(0, 6), side: d })) };

    V.vurus = ({ s, w, judged }) => {
      const dance = judged && !s.why;
      const lamps = (list, cls) => h('div', { class: `feet ${cls}` }, list.map((v, i) => h('i', { class: v > 0 ? 'f' : v < 0 ? 'x' : '', 'data-step': i })));
      const wish = range8((i) => (i % 4 === 0 ? 1 : i % 4 === w.rest ? -1 : 0));
      const dancer = (id) => h('figure', { class: `dancer ${dance ? 'dancing' : ''}`, 'data-inst': 'davul' }, fig(id));
      const stage = h('div', { class: 'ring' }, dancer('dans1'), h('div', { class: 'guide' }, h('p', { class: 'clue' }, t('vurus.req', { r: w.rest + 1, n: w.count })), cap(t('vurus.feet')), lamps(wish, 'target'), cap(t('vurus.drum')), lamps(w.pads, 'mine')), dancer('dans2'));
      const pads = h('div', { class: 'pads' }, w.pads.map((v, i) => act('pad-' + i, `pad ${v ? 'on' : ''} ${i === 4 ? 'bar' : ''}`, h('span', {}, String((i % 4) + 1)))));
      const cast = (i) => {
        const v = w.pads[i % 8];
        return v ? [{ id: 'davul', v: i % 4 ? 2 : 1 }, ...(dance ? M.band(['zurna', 'darbuka'], 'halk')(i) : [])] : dance ? M.band(['zurna'], 'halk')(i) : [];
      };
      return { scene: 'koy', stage, dock: [pads], song: w.pads.some(Boolean) ? { cast, steps: dance ? 4 * M.LOOP : 16, gap: M.STEP * 1.3, step: true } : null };
    };
    V.vurus.learn = { rows: [{ label: 'demo.vurus', ids: ['davul', 'zurna'], side: 'halk' }] };

    V.uzun = ({ s, w, judged }) => {
      const draw = (i, live) => h('div', { class: live ? 'grid' : 'grid small' }, [3, 2, 1, 0].flatMap((k) => w.cells[i].map((v, c) => (!live || v === k
        ? h('i', { class: `cell ${v === k ? 'on' : ''}`, 'data-col': c })
        : act(`n-${c}-${k}`, 'cell', h('span', { class: 'sr' }, `${c + 1}.${k + 1}`))))));
      const tune = (i) => {
        const events = w.cells[i].flatMap((v, c) => {
          const first = v >= 0 && (c === 0 || w.cells[i][c - 1] !== v);
          const sing = first ? [{ id: 'soyleyici', v: M.HZ[PITCH[v]] }] : [];
          return [[...sing, ...(w.davul[i] ? [{ id: 'davul', v: 1 }] : [])], w.davul[i] ? [{ id: 'davul', v: 2 }] : []];
        });
        return w.cells[i].some((v) => v >= 0) ? seq(events, 0.3) : null;
      };
      if (judged) {
        return { scene: 'koy', stage: h('div', { class: 'reveal' }, w.reqs.map((q, i) => panel(`answer ${s.why ? (s.why.vars.n === i + 1 ? 'wrong' : '') : 'right'}`, cap(t('uzun.req.' + q + (q === 'uzun' ? w.end : ''))), player('soyleyici', { side: 'halk', beat: false }), draw(i, false)))), dock: [], song: tune(s.why ? s.why.vars.n - 1 : 0) };
      }
      const i = w.i, d = w.davul[i];
      const stage = h('div', { class: 'draw' }, player('soyleyici', { side: 'halk', beat: false }), draw(i, true), h('div', { class: `toggle ${d ? 'on' : ''}` }, fig('davul'), h('b', {}, t(d === null ? 'uzun.davulAsk' : d ? 'uzun.davulOn' : 'uzun.davulOff'))));
      const keys = [act('davul-1', `soft big ${d === 1 ? 'picked' : ''}`, t('uzun.davulYes')), act('davul-0', `soft big ${d === 0 ? 'picked' : ''}`, t('uzun.davulNo')), act('kart-' + (1 - i), 'soft', t('uzun.other', { n: 2 - i }))];
      return { scene: 'koy', stage: [h('p', { class: 'clue' }, `${i + 1}/2 · ${t('uzun.req.' + w.reqs[i] + (w.reqs[i] === 'uzun' ? w.end : ''))}`), stage], dock: keys, song: tune(i) };
    };
    V.uzun.learn = { rows: [{ label: 'demo.uzun', ids: ['soyleyici'], side: 'pop', wear: 'halk' }] };

    const PIECE = { sarki: ['sanat', 'kanun'], gazel: ['sanat', 'ud'], turku: ['halk', 'baglama'], uzunhava: ['halk', 'kaval'], ilahi: ['tasavvuf', 'ney'], kaside: ['tasavvuf', 'ney'], taksim: ['sanat', 'tambur'], pesrev: ['sanat', 'keman'], semai: ['sanat', 'kanun'] };
    V.sozlu = ({ s, w, judged }) => {
      const stands = h('div', { class: 'stands' }, w.pieces.map((p) => {
        const [kind, inst] = PIECE[p];
        return act('s-' + p, `stand ${w.on.includes(p) ? 'on' : ''} ${s.why?.who === p ? 'culprit' : ''}`,
          h('span', { class: 'duo' }, fig(inst), w.on.includes(p) ? fig('soyleyici', kind) : null), h('b', {}, t('form.' + p)), h('small', {}, t(w.on.includes(p) ? 'sozlu.with' : 'sozlu.without')));
      }));
      const base = (i) => M.band(['ud', 'def'], 'sanat')(i);
      const cast = (i) => [...base(i), ...(w.on.length ? M.band(['soyleyici'], 'pop')(i) : [])];
      return { scene: 'fasil', stage: stands, dock: [], song: w.on.length ? { cast, steps: M.LOOP } : null };
    };
    V.sozlu.learn = { cards: ['demo.sozlu', 'demo.sozsuz'] };

    V.fasil = ({ s, w, judged }) => {
      const slots = h('ol', { class: 'slots' }, w.cards.map((_, i) => h('li', { class: w.seq[i] ? 'full' : '' }, h('em', {}, String(i + 1)), h('b', {}, w.seq[i] ? t('form.' + w.seq[i]) : '…'))));
      const cards = h('div', { class: 'cards' }, w.cards.filter((c) => !w.seq.includes(c)).map((c) => act('c-' + c, 'card-b', h('b', {}, t('form.' + c)), h('small', {}, t(c === 'pesrev' || c === 'semai' ? 'desc.wordless' : 'desc.sung')))));
      const players = floor(['kanun', 'ud', 'keman', 'darbuka'].map((id) => player(id, { side: 'sanat' })), 'salon');
      // Kart sırası çalınır: her bölüm kendi hızında.
      const speed = { pesrev: 4, agir: 3, orta: 2, kivrak: 1, semai: 2 };
      const events = w.seq.flatMap((c) => Array.from({ length: 8 }, (_, i) => M.band(['kanun', 'ud', 'keman', ...(c === 'semai' || c === 'kivrak' ? ['darbuka'] : [])], 'sanat')(i * (speed[c] === 1 ? 1 : 2))).flatMap((e) => (speed[c] >= 3 ? [e, []] : [e])));
      return { scene: 'fasil', stage: [players, slots], dock: [cards, !judged && w.seq.length ? act('undo', 'soft', t('act.undo')) : null], song: w.seq.length ? seq(events, 0.17) : null };
    };
    V.fasil.learn = { cards: ['demo.fasil1', 'demo.fasil2', 'demo.fasil3'] };

    V.taksim = ({ s, w, judged }) => {
      const stage = floor(w.players.map((id) => player(id, { a: judged ? null : 'p-' + id, side: 'sanat', label: `${name(id)}${w.off.includes(id) ? '\n' + t('taksim.rest') : ''}`, cls: `${w.off.includes(id) ? 'muted' : ''} ${s.why?.who === id ? 'culprit' : ''}` })), 'salon');
      const playing = w.players.filter((id) => !w.off.includes(id));
      return { scene: 'fasil', stage: [h('p', { class: 'clue' }, t('taksim.want.' + w.want)), stage], dock: [], song: playing.length ? together(playing, 'sanat', 1) : null };
    };
    V.taksim.learn = { rows: [{ label: 'demo.taksim1', ids: ['ney', 'kanun', 'ud', 'def'], side: 'sanat' }, { label: 'demo.taksim2', ids: ['ney'], side: 'sanat' }] };

    V.ilahi = ({ w, judged }) => {
      const stage = h('div', { class: 'reqs' }, w.reqs.map((q, i) => panel('req', cap(`${i + 1}. ${t('ilahi.req.' + q)}`),
        h('div', { class: 'choir' }, Array.from({ length: w.ses[i] ? 3 : 1 }, (_, k) => fig('soyleyici', 'tasavvuf', k)), w.usul[i] ? fig('kudum') : null),
        judged ? null : act('ses-' + i, 'soft', t(w.ses[i] ? 'ilahi.many' : 'ilahi.one')),
        judged ? null : act('usul-' + i, 'soft', t(w.usul[i] ? 'ilahi.usul' : 'ilahi.free')))));
      const events = w.reqs.flatMap((_, i) => Array.from({ length: 16 }, (_, k) => [
        ...M.band(['ney'], 'tasavvuf')(w.usul[i] ? k : k * 2 < 32 ? k : 0),
        ...(w.ses[i] && k % 4 === 0 ? [{ id: 'soyleyici', v: M.HZ[['D4', 'F4', 'A4', 'D4'][k / 4]] }, { id: 'soyleyici', v: M.HZ[['A3', 'D4', 'D4', 'A3'][k / 4]] }] : !w.ses[i] && k % 6 === 0 ? [{ id: 'soyleyici', v: M.HZ.A4 }] : []),
        ...(w.usul[i] ? M.band(['kudum'], 'tasavvuf')(k) : []),
      ]));
      return { scene: 'avlu', stage, dock: [], song: w.ses.some(Boolean) || w.usul.some((v) => !v) ? seq(events, 0.26) : null };
    };
    V.ilahi.learn = { cards: ['demo.ilahi', 'demo.kaside', 'demo.sema'] };

    // 13: üç topluluk; çocuk her birinin hızını yönetir. Seçili topluluk o hızda çalar, adımlar ve ışıklar aynı hızda yürür.
    const CREW = { horon: { who: ['dans1', 'dans2'], ids: ['kemence', 'davul'], side: 'halk' }, zeybek: { who: ['dans1'], ids: ['zurna', 'davul'], side: 'halk' }, mehter: { who: ['zurna', 'kos'], ids: ['zurna', 'kos'], side: 'mehter' } };
    const GAP = [0, 0.42, 0.33, 0.26, 0.2, 0.15];
    V.esle = ({ s, w, judged }) => {
      const heard = w.sel || w.groups[0];
      const stage = h('div', { class: 'reqs' }, w.groups.map((g) => {
        const v = w.v[g], c = CREW[g];
        const people = h('span', { class: 'choir' }, c.who.map((id, k) => h('span', { class: `who march speed${v}`, 'data-inst': c.ids[k] || c.ids[0] }, fig(id, g === 'mehter' ? 'mehter' : null))));
        const keys = judged ? null : h('span', { class: 'tempo' }, v > 1 ? act('yavas-' + g, 'soft', t('tempo.slower')) : h('span', { class: 'soft off' }, t('tempo.slower')), v < R.SPEEDS ? act('hizli-' + g, 'soft', t('tempo.faster')) : h('span', { class: 'soft off' }, t('tempo.faster')), act('dinle-' + g, `soft ${heard === g ? 'picked' : ''}`, t('tempo.listen')));
        const dots = h('span', { class: 'gauge', 'aria-hidden': 'true' }, [1, 2, 3, 4, 5].map((n) => h('i', { class: n <= v ? 'f' : '' })));
        return panel(`req group ${judged ? (s.why ? 'wrong' : 'right') : heard === g ? 'cur' : ''}`, cap(t('group.' + g)), people, dots, h('b', { class: 'tune' }, t('tempo.' + v)), keys);
      }));
      const part = (g) => (k) => M.band(CREW[g].ids, CREW[g].side)(k);
      const song = judged
        ? (s.why ? { cast: part(heard), steps: 2 * M.LOOP, gap: GAP[w.v[heard]] } : { cast: (k) => part(w.groups[Math.floor(k / M.LOOP) % 3])(k), steps: 3 * M.LOOP, gap: 0.22 })
        : { cast: part(heard), steps: 2 * M.LOOP, gap: GAP[w.v[heard]] };
      return { scene: 'koy', stage, dock: [], song: w.sel || judged ? song : null };
    };
    V.esle.learn = { cards: ['demo.tempo1', 'demo.tempo2', 'demo.tempo3'] };

    V.kanit = ({ w, judged }) => {
      const voice = (ids, bars) => ({ cast: (i) => ids.flatMap((id) => M.band([id], R.homes(id)[0])(i)), steps: bars * M.LOOP });
      const seat = (id, a, cls) => player(id, { a, cls, side: R.homes(id)[0] });
      if (judged || !w.cases[w.i]) {
        return { scene: 'sahne', stage: h('div', { class: 'reveal' }, w.cases.map((c) => {
          const doors = c.on.length ? R.decided(c.on) : [];
          return panel(`answer ${judged ? (c.on.includes(c.clue) && doors.length && !doors.includes(c.said) ? 'right' : 'wrong') : ''}`, cap(t('kanit.claim', { id: t('name.' + c.clue), door: t('door.' + c.said) })), floor(c.on.map((id) => seat(id, null, id === c.clue ? 'sel' : ''))));
        })), dock: [], song: voice(w.cases[0].on, 1) };
      }
      const c = w.cases[w.i];
      const stage = [h('p', { class: 'clue' }, `${w.i + 1}/2 · ${t('kanit.claim', { id: t('name.' + c.clue), door: t('door.' + c.said) })}`), floor(c.on.map((id) => seat(id, 'p-' + id, 'in')), 'salon')];
      const bench = h('div', { class: 'yard floor' }, c.cards.filter((id) => !c.on.includes(id)).map((id) => seat(id, 'p-' + id, '')));
      return { scene: 'sahne', stage, dock: [bench, c.on.length >= 2 ? act('tamam', 'go', t('kanit.tamam')) : null], song: c.on.length ? voice(c.on, 1) : null };
    };
    V.kanit.learn = { cards: ['demo.kanit1', 'demo.kanit2'] };

    // 15: kayıt şeridi. Ezgiler biçiminden tanınır (uzun çizgi: uzun hava; kısa vuruşlar ve davul: kırık hava).
    const TAPE_IDS = { uzun: 'soyleyici', kirik: 'kaval', soz: 'soyleyici', gurultu: 'zil' };
    const tapeCast = (tape, a, b) => (k) => {
      const at = a + Math.floor(k / 4), x = tape.seg[at], q = k % 4, y = tape.shape[at];
      if (at > b || !x) return [];
      if (x === 'uzun') return q === 0 ? [{ id: 'soyleyici', v: M.HZ[PITCH[y]] }] : [];
      if (x === 'kirik') return [{ id: 'kaval', v: M.HZ[PITCH[(y + q) % 4]] }, ...(q % 2 ? [] : [{ id: 'davul', v: q ? 2 : 1 }])];
      if (x === 'soz') return q < 3 ? [{ id: 'soyleyici', v: M.HZ[q % 2 ? 'A3' : 'G3'] }] : [];
      return q === 0 || (q === 2 && y > 1) ? [{ id: 'zil', v: 1 }] : [];
    };
    const mark = (x, y) => {
      if (x === 'uzun') return h('span', { class: `wave long h${y}` }, h('i'));
      if (x === 'kirik') return h('span', { class: `wave short h${y}` }, h('i'), h('i'), h('i'), h('em'), h('em'));
      return h('span', { class: `wave ${x}` }, x === 'soz' ? '…' : '✱');
    };
    const strip = (tape, live, from = 0, to = R.TAPE - 1) => h('div', { class: `tape ${live ? '' : 'small'}` }, tape.seg.slice(from, to + 1).map((x, n) => {
      const k = from + n, inside = tape.a !== null && (tape.b === null ? k === tape.a : k >= tape.a && k <= tape.b);
      const kids = [mark(x, tape.shape[k]), h('small', {}, t('tape.' + x))];
      return live ? act('s-' + k, `cut ${inside ? 'in' : ''}`, ...kids) : h('span', { class: `cut ${inside ? 'in' : ''}` }, ...kids);
    }));
    const teller = (tape) => h('div', { class: 'choir' }, ['soyleyici', 'kaval'].map((id) => h('span', { class: 'who', 'data-inst': id }, fig(id, id === 'soyleyici' ? 'halk' : null))), tape.want === 'kirik' ? h('span', { class: 'who', 'data-inst': 'davul' }, fig('davul')) : null);
    V.yuru = ({ s, w, judged }) => {
      const t0 = w.tapes[Math.min(w.i, w.tapes.length - 1)];
      if (judged || w.i === w.tapes.length) {
        const show = s.why ? w.tapes[s.why.vars.n - 1] : w.tapes[0];
        return { scene: 'koy', stage: h('div', { class: 'reveal rows' }, w.tapes.map((tp, i) => panel(`answer ${judged ? (s.why && s.why.vars.n === i + 1 ? 'wrong' : s.why ? '' : 'right') : ''}`, cap(`${i + 1}. ${t('tape.want.' + tp.want)}`), strip(tp, false)))), dock: [], song: { cast: tapeCast(show, show.a, show.b), steps: (show.b - show.a + 1) * 4, gap: 0.2 } };
      }
      const has = t0.a !== null, end = t0.b === null ? t0.a : t0.b;
      return {
        scene: 'koy',
        stage: [h('p', { class: 'clue' }, `${w.i + 1}/3 · ${t('tape.want.' + t0.want)}`), teller(t0), strip(t0, true)],
        dock: [h('p', { class: 'cap' }, t(!has ? 'tape.first' : t0.b === null ? 'tape.last' : 'tape.marked')), t0.b !== null ? act('kaydet', 'go', t('tape.save')) : null],
        song: has ? { cast: tapeCast(t0, t0.a, end), steps: (end - t0.a + 1) * 4, gap: 0.2 } : null,
      };
    };
    V.yuru.learn = { cards: ['demo.y1926', 'demo.kayit1', 'demo.kayit2'] };

    V.hafiza = ({ w, judged }) => {
      const label = (c) => t(c[0] === 'o' ? 'event.' + c.slice(2) : 'kind.' + c.slice(2));
      const cards = h('div', { class: 'memory' }, w.deck.map((c, i) => {
        const up = w.open.includes(i) || w.done.includes(i);
        const cls = `flip ${up ? 'up' : ''} ${w.done.includes(i) ? 'done' : ''} ${c[0] === 'o' ? 'ev' : 'kd'}`;
        const can = !judged && !w.done.includes(i) && !(w.open.length === 1 && w.open[0] === i);
        return can ? act('k-' + i, cls, up ? label(c) : '♪') : h('p', { class: cls }, up ? label(c) : '♪');
      }));
      const ids = ['ud', 'kanun', 'keman', 'def'].slice(0, w.done.length / 2);
      return { scene: 'arsiv', stage: cards, dock: [floor(ids.map((id) => player(id, { side: 'sanat' })), 'mini'), cap(t('hafiza.miss', { n: w.miss }))], song: ids.length ? together(ids, 'sanat', 1) : null };
    };
    V.hafiza.learn = { cards: ['demo.h1', 'demo.h3', 'demo.h2'] };

    // 17: ezginin noktaları sabit; çocuk altına ikinci sesi dizer. İki ses birlikte duyulur.
    const SCALE = ['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5'];
    V.radyo = ({ s, w, judged }) => {
      const done = w.low.every((v) => v >= 0);
      const grid = h('div', { class: 'duet' }, range8((i) => 7 - i).flatMap((k) => w.mel.map((m, c) => {
        const cls = `cell ${m === k ? 'mel' : ''} ${w.low[c] === k ? 'on' : ''} ${w.low[c] === k && Math.abs(m - k) === 1 ? 'clash' : ''} ${judged && s.why?.vars?.n === c + 1 ? 'culprit' : ''}`;
        return judged || w.low[c] === k ? h('i', { class: cls }) : act(`n-${c}-${k}`, cls, h('span', { class: 'sr' }, `${c + 1}.${k + 1}`));
      })));
      const events = w.mel.flatMap((m, c) => [[
        { id: 'kanun', v: M.HZ[SCALE[m]] }, ...(w.low[c] >= 0 ? [{ id: 'ud', v: M.HZ[SCALE[w.low[c]]] }] : [])], []]);
      const who = (id) => h('span', { class: 'who', 'data-inst': id }, fig(id), h('b', {}, t('duet.' + id)));
            // Özet, ikinci ses tamamlanınca ızgaranın yanında açılır: ızgara hiç örtülmez.
      const sums = done && !judged ? h('div', { class: 'sums' }, h('p', { class: 'cap' }, t('radyo.sumask')), w.sums.map((x) => act('o-' + x, `card-b wide ${w.sum === x ? 'sel' : ''}`, h('small', {}, t('sum.' + x))))) : null;
      const stage = h('div', { class: 'duo-stage' }, who('kanun'), grid, who('ud'), sums);
      const clash = w.low.some((x, c) => x >= 0 && Math.abs(x - w.mel[c]) === 1);
      return {
        scene: 'arsiv',
        stage: [h('p', { class: `clue ${clash ? 'warn' : ''}` }, t(clash ? 'duet.clash' : done ? 'duet.done' : 'duet.key')), stage],
        dock: [],
        song: done || w.low.some((v) => v >= 0) ? seq(events, 0.24) : null,
      };
    };
    V.radyo.learn = {
      cards: ['demo.ses1', 'demo.ses2', 'demo.ses3'],
      // Kartla birlikte: üçlü (Fa–La), beşli (Re–La), çarpışan komşular (Sol–La).
      sound: (i) => (i % 8 ? [] : [{ id: 'kanun', v: M.HZ.A4 }, { id: 'ud', v: M.HZ[['F4', 'D4', 'G4'][Math.floor(i / 16) % 3]] }]),
    };

    const DRUMFIG = { kos: 'kos', davul: 'davul', darbuka: 'darbuka', def: 'def', bateri: 'bateri' };
    V.donustur = ({ w, judged }) => {
      const cards = h('div', { class: 'reqs' }, w.targets.map((s, i) => h('div', { class: `panel req ${w.i === i && !judged ? 'cur' : ''} ${judged ? (R.STYLE[s].drum.includes(w.drum[i]) && R.STYLE[s].lead.includes(w.lead[i]) ? 'right' : 'wrong') : ''}` },
        i !== w.i && !judged ? act('kart-' + i, 'soft', t('donustur.pick', { s: t('style.' + s) })) : cap(t('donustur.make', { s: t('style.' + s) })),
        // Seçilmeden önce de sahne boş kalmaz: dansçı ezgiyi bekler.
        !w.drum[i] && !w.lead[i] ? h('span', { class: 'choir' }, h('span', { class: 'who', 'data-inst': 'davul' }, fig(i ? 'dans2' : 'dans1'))) : floor([w.drum[i], w.lead[i]].filter(Boolean).map((id) => player(id, { side: id === 'klavye' ? 'pop' : id === 'gitar' || id === 'bateri' ? 'rock' : id === 'kos' ? 'mehter' : id === 'kanun' || id === 'darbuka' ? 'sanat' : 'halk' }))))));
      const chips = (kind, list) => h('div', { class: 'picks' }, list.map((id) => act(`${kind}-${id}`, `pick ${(kind === 'davul' ? w.drum : w.lead)[w.i] === id ? 'on' : ''}`, fig(id), h('b', {}, name(id)))));
      const tune = M.PARTS.halk.baglama;
      const mine = (i) => {
        const d = w.drum[i], l = w.lead[i];
        return Array.from({ length: M.LOOP }, (_, k) => [
          ...(d ? M.band([DRUMFIG[d]], d === 'kos' ? 'mehter' : d === 'bateri' ? 'rock' : d === 'darbuka' ? 'sanat' : 'halk')(k) : []),
          ...(l && tune[k] ? [{ id: l, v: l === 'gitar' ? tune[k] / 2 : tune[k] }] : []),
        ]);
      };
      const events = judged ? [...mine(0), ...mine(1)] : mine(w.i);
      return { scene: 'sahne', stage: cards, dock: judged ? [] : [chips('davul', R.DRUMS), chips('ezgi', R.LEADS)], song: w.drum[w.i] || w.lead[w.i] ? seq(events) : null };
    };
    V.donustur.learn = { rows: [{ label: 'style.halk', ids: ['baglama', 'davul'], side: 'halk' }, { label: 'style.sanat', ids: ['kanun', 'darbuka'], side: 'sanat' }, { label: 'style.mehter', ids: ['zurna', 'kos'], side: 'mehter', wear: 'mehter' }, { label: 'style.pop', ids: ['klavye', 'bateri'], side: 'pop' }, { label: 'style.rock', ids: ['gitar', 'bateri'], side: 'rock' }] };

    const JAZZ = ['D4', 'F4', 'A4', 'C5'];
    V.caz = ({ w, judged }) => {
      const gridOf = (list, cls) => h('div', { class: `notes ${cls} s${w.swing}` }, [0, 1, 2, 3].map((c) => h('div', {}, [3, 2, 1, 0].map((k) => h('i', { class: list[c] === k ? 'on' : '' })))));
      const knob = h('div', { class: 'knob' }, cap(t('caz.swing')), [0, 1, 2].map((i) => (judged || i === w.swing ? h('p', { class: `notch ${i === w.swing ? 'on' : ''}` }, t('caz.s' + i)) : act('swing-' + i, 'notch', t('caz.s' + i)))));
      const stage = h('div', { class: 'jazz' }, player('saksofon', { side: 'caz' }), h('div', {}, cap(t('caz.call')), gridOf(w.call, 'call')), h('div', {}, cap(t('caz.answer')), gridOf(w.answer, 'mine')), player('kontrbas', { side: 'caz' }), knob);
      const keys = judged ? null : h('div', { class: 'pads' }, [0, 1, 2, 3].map((k) => (w.answer.length < 4 ? act('n-' + k, `pad note${k}`, t('caz.n' + k)) : null)));
      // Salınım: her çiftin ikinci sesi gecikir (düz: eşit; salınımlı: uzun–kısa).
      const phrase = (list) => Array.from({ length: 8 }, (_, i) => {
        const late = i % 2 ? w.swing * 0.055 : 0, k = list[Math.floor(i / 2)];
        return [{ id: 'bateri', v: i % 2 ? 2 : 1, delay: late }, ...(k !== undefined && i % 2 === 0 ? [{ id: 'saksofon', v: M.HZ[JAZZ[k]] }] : []), ...M.band(['kontrbas'], 'caz')(i)];
      });
      return { scene: 'sahne', stage, dock: [keys, !judged && w.answer.length ? act('undo', 'soft', t('act.undo')) : null], song: seq([...phrase(w.call), ...phrase(w.answer)], 0.25) };
    };
    V.caz.learn = { rows: [{ label: 'demo.caz', ids: ['saksofon', 'kontrbas', 'bateri'], side: 'caz' }] };

    const TEL = ['A4', 'D5', 'E5'];
    V.yanki = ({ s, w, judged }) => {
      const strings = (list, cls) => h('div', { class: `riff ${cls}` }, [2, 1, 0].map((k) => h('div', {}, Array.from({ length: 6 }, (_, i) => h('i', { class: list[i] === k ? 'on' : '' })))));
      const crew = floor(w.crew.map((id) => player(id, { a: judged ? null : 'p-' + id, side: id === 'gitar' || id === 'bateri' || id === 'baglama' ? 'rock' : 'sanat', cls: w.in.includes(id) ? 'in' : 'bench' })), 'salon');
      const stage = [h('div', { class: 'echo' }, h('div', {}, cap(t('yanki.saz')), strings(w.riff, 'call')), h('div', {}, cap(t('yanki.gitar')), strings(w.play, 'mine'))), crew];
      const keys = judged ? null : h('div', { class: 'pads' }, [0, 1, 2].map((k) => (w.play.length < 6 ? act('tel-' + k, `pad note${k}`, t('yanki.t' + k)) : null)));
      const riff = (list, id) => list.map((k) => [{ id, v: M.HZ[TEL[k]] }]);
      let song;
      if (judged && !s.why) {
        const lead = w.riff.map((k) => M.HZ[TEL[k]]);
        song = { cast: (i) => [{ id: 'baglama', v: lead[i % 6] }, ...(i >= 12 ? [{ id: 'gitar', v: lead[i % 6] / 2 }] : []), ...M.band(['bateri'], 'rock')(i)], steps: 48 };
      } else song = seq([...riff(w.riff, 'baglama'), [], [], ...riff(w.play, 'gitar')], 0.28);
      return { scene: 'sahne', stage, dock: [keys, !judged && w.play.length ? act('undo', 'soft', t('act.undo')) : null, h('button', { type: 'button', class: 'soft', id: 'replay' }, t('act.replay'))], song };
    };
    V.yanki.learn = { rows: [{ label: 'demo.rock1', ids: ['baglama'], side: 'rock' }, { label: 'demo.rock2', ids: ['gitar', 'bateri'], side: 'rock' }] };

    return { V, h, act, fig, player, floor, together };
  };
})();
