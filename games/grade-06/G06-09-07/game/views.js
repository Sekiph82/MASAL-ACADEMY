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
    const gateSide = (set) => (set.some((id) => R.HOME[id] === 'mehter') ? 'mehter' : set.some((id) => R.HOME[id] === 'bando') ? 'bando' : 'perde');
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

    V.golge = ({ w, judged }) => {
      const i = Math.min(w.i, w.qs.length - 1);
      if (judged) {
        return { scene: 'meydan', stage: h('div', { class: 'reveal' }, w.qs.map((q, k) => panel(`answer ${w.picks[k] === q.type ? 'right' : 'wrong'}`,
          cap(`${k + 1}. ${t('gate.' + q.type)}`), floor(q.set.map((id) => player(id, { side: gateSide(q.set) })))))), dock: [] };
      }
      const q = w.qs[i];
      return {
        scene: 'meydan',
        stage: w.i === w.qs.length ? h('div', { class: 'reveal' }, w.qs.map((q2, k) => panel('answer', cap(`${k + 1}. ${t('gate.' + w.picks[k])}`), floor(q2.set.map((id) => player(id, { side: gateSide(q2.set) })))))) : [h('div', { class: 'doors' }, R.SIDES.map((x) => act('gate-' + x, 'sign gate', t('gate.' + x)))), curtain(q.set, false, gateSide(q.set))],
        dock: w.i < w.qs.length ? [h('button', { type: 'button', class: 'soft', id: 'replay' }, t('act.replay')), cap(t('ui.count', { n: i + 1, total: w.qs.length }))] : [],
        song: w.i < w.qs.length ? together(q.set, gateSide(q.set)) : null,
      };
    };
    V.golge.learn = { rows: [{ label: 'door.mehter', ids: ['kos', 'nakkare', 'zurna'], side: 'mehter', wear: 'mehter' }, { label: 'gate.kopru', ids: ['davul', 'zil'], side: 'perde' }, { label: 'door.bando', ids: ['trompet', 'tuba', 'trampet'], side: 'bando', wear: 'bando' }] };

    V.davet = ({ s, w, judged }) => {
      const tap = (id, cls) => player(id, { a: judged ? null : 'p-' + id, side: 'halk', cls: `${cls} ${s.why?.who === id ? 'culprit' : ''}` });
      const dance = judged && !s.why;
      const dancer = (id) => h('figure', { class: `dancer ${dance ? 'dancing' : ''}`, 'data-inst': 'davul' }, fig(id));
      return {
        scene: 'koy',
        stage: h('div', { class: 'ring' }, dancer('dans1'), floor(w.in.map((id) => tap(id, 'in'))), dancer('dans2')),
        dock: [h('div', { class: 'yard floor' }, w.crowd.filter((id) => !w.in.includes(id)).map((id) => tap(id, '')))],
        song: w.in.length ? { ...together(w.in, 'halk', dance ? 4 : 1), steps: dance ? 4 * M.LOOP : Infinity } : null,
      };
    };
    V.davet.learn = { rows: [{ label: 'demo.halk1', ids: ['baglama', 'cura', 'kaval', 'kabak', 'kemence'], side: 'halk' }, { label: 'demo.halk2', ids: ['zurna', 'davul', 'darbuka', 'def'], side: 'halk' }] };

    V.yabanci = ({ s, w, judged }) => {
      const stage = floor(w.stage.map((id) => player(id, { a: judged ? null : 'p-' + id, side: 'sanat', cls: `${w.sel === id ? 'sel' : ''} ${s.why?.who === id ? 'culprit' : ''}` })), 'salon');
      const bench = h('div', { class: 'yard floor' }, w.bench.map((id) => player(id, { a: !judged && w.sel ? 'r-' + id : null, side: 'sanat', cls: w.sel ? 'ready' : 'bench' })));
      // Karışan çalgı kendi türünde çalar: ezgi bulanıklaşır, o da görünür biçimde başka vuruşta zıplar.
      const cast = (i) => w.stage.flatMap((id) => M.band([id], M.PARTS.sanat[id] ? 'sanat' : null)(i));
      return { scene: 'fasil', stage, dock: [cap(t('yabanci.bench')), bench], song: { cast, steps: 2 * M.LOOP } };
    };
    V.yabanci.learn = { rows: [{ label: 'demo.sanat1', ids: ['ud', 'kanun', 'keman', 'tambur'], side: 'sanat' }, { label: 'demo.sanat2', ids: ['klarnet', 'ney', 'darbuka', 'def'], side: 'sanat' }] };

    V.bil = ({ s, w, judged }) => {
      const picked = w.picks.map((x) => x[0]);
      const stage = floor(w.players.map((id) => {
        const done = picked.includes(id);
        return player(id, { a: judged || done || w.i > 3 ? null : 'p-' + id, side: 'tasavvuf', cls: `${done ? 'in' : 'wait'} ${w.sel === id ? 'sel' : ''} ${s.why?.vars?.id === id ? 'culprit' : ''}` });
      }), 'court');
      const k = Math.min(w.i, 3);
      const clue = h('p', { class: 'clue' }, w.i < 4 ? `${w.i + 1}/4 · ${t(`clue.${w.clues[k]}.${w.set}`)}` : t('bil.done'));
      const hows = !judged && w.sel ? h('div', { class: 'cards' }, R.HOWS.map((x) => act('h-' + x, 'card-b', h('b', {}, t('how.' + x))))) : null;
      return { scene: 'avlu', stage: [clue, stage], dock: [hows || (w.i < 4 && !judged ? cap(t('bil.pick')) : null)], song: picked.length ? together(picked, 'tasavvuf', judged && !s.why ? 4 : 1) : null };
    };
    V.bil.learn = { rows: ['ney', 'kudum', 'rebap', 'bendir'].map((id) => ({ label: 'how.of.' + id, ids: [id], side: 'tasavvuf' })) };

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

    // Her köşede bekleyenler; bir ezgi verilince o biçimi çalanlar da gelir.
    const WAIT = { halay: ['dans1', 'dans2'], coban: ['kaval'], salon: ['tambur'], avlu: ['bendir'], kale: ['zil'], solo: ['rebap'] };
    const TUNE = { kirikhava: ['davul', 'zurna'], uzunhava: ['soyleyici'], pesrev: ['kanun', 'ud', 'keman'], ilahi: ['soyleyici', 'ney'], mehtermarsi: ['kos', 'zurna'], taksim: ['ney'] };
    const TSIDE = { kirikhava: 'halk', uzunhava: 'halk', pesrev: 'sanat', ilahi: 'tasavvuf', mehtermarsi: 'mehter', taksim: 'sanat' };
    V.esle = ({ s, w, judged }) => {
      const places = h('div', { class: 'reqs' }, w.places.map((p) => {
        const f = w.at[p], side = TSIDE[f], ok = judged && R.PLACES[p] === f;
        const people = h('span', { class: 'choir' },
          WAIT[p].map((id) => h('span', { class: `who ${ok || (f && p === 'halay' && f === 'kirikhava') ? 'dancing' : ''}`, 'data-inst': id }, fig(id))),
          (TUNE[f] || []).map((id) => h('span', { class: 'who', 'data-inst': id }, fig(id, side === 'mehter' || id === 'soyleyici' ? side : null))));
        const kids = [h('span', { class: 'cap' }, t('place.' + p)), people, h('b', { class: 'tune' }, f ? t('form.' + f) : '♪ ?')];
        const cls = `panel req ${judged ? (ok ? 'right' : 'wrong') : ''}`;
        return !judged && w.sel ? act('y-' + p, `${cls} cur`, ...kids) : h('div', { class: cls }, ...kids);
      }));
      const tunes = judged ? null : h('div', { class: 'cards' }, w.tunes.map((f) => act('t-' + f, `card-b ${w.sel === f ? 'sel' : ''} ${Object.values(w.at).includes(f) ? 'used' : ''}`, h('b', {}, t('form.' + f)))));
      const last = Object.values(w.at).pop();
      const songs = w.places.map((p) => w.at[p]).filter(Boolean);
      const song = judged && !s.why ? { cast: (i) => { const f = songs[Math.floor(i / 16) % songs.length]; return M.band(TUNE[f], f === 'uzunhava' ? 'pop' : TSIDE[f])(i); }, steps: 16 * songs.length }
        : last ? together(TUNE[last], last === 'uzunhava' ? 'pop' : TSIDE[last], 1) : null;
      return { scene: 'koy', stage: places, dock: [tunes], song };
    };
    V.esle.learn = { cards: ['demo.esle1', 'demo.esle2'] };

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

    const AT = { mektep: 'keman', derleme: 'baglama', ozsoy: 'soyleyici', konservatuvar: 'klarnet' };
    V.yuru = ({ s, w, judged }) => {
      // Bayrak: o yılda hangi adımlar atılmış? Yalnız "Dur" dedikten sonra görünür ve çalar.
      const since = (y) => Object.keys(R.YEAR).filter((e) => R.YEAR[e] <= y);
      const flags = h('div', { class: 'reqs' }, w.stops.map((y, i) => panel(`req ${judged ? (s.why ? '' : 'right') : ''}`, cap(`${i + 1}. ${y}`),
        h('span', { class: 'choir' }, since(y).map((e) => h('span', { class: 'who', 'data-inst': AT[e] }, fig(AT[e], e === 'ozsoy' ? 'sanat' : null)))),
        h('small', {}, since(y).map((e) => t('event.' + e)).join(' · ') || t('yuru.none')))));
      const ruler = h('ol', { class: 'ruler' }, Array.from({ length: R.LAST - R.FIRST + 1 }, (_, i) => R.FIRST + i).map((y) => h('li', { class: y === w.year ? 'here' : y < w.year ? 'past' : '' }, y === w.year ? fig('dans1') : null, h('b', {}, String(y)))));
      let ask = null;
      if (w.i < 3 && !judged) {
        const q = w.reqs[w.i];
        ask = h('p', { class: 'clue' }, `${w.i + 1}/3 · ${q.b ? t('yuru.ara', { a: t('event.' + q.a), b: t('event.' + q.b) }) : t('yuru.yil', { event: t('event.' + q.a) })}`);
      }
      const keys = judged || w.i > 2 ? [] : [w.year > R.FIRST ? act('geri', 'soft big', t('yuru.geri')) : null, h('p', { class: 'year' }, String(w.year)), w.year < R.LAST ? act('ileri', 'soft big', t('yuru.ileri')) : null, act('dur', 'go', t('yuru.dur'))];
      const ids = w.stops.length ? since(w.stops[w.stops.length - 1]).map((e) => AT[e]) : [];
      return { scene: 'arsiv', stage: [ask, flags, ruler], dock: keys, song: ids.length ? { cast: (i) => ids.flatMap((id) => M.band([id], id === 'baglama' ? 'halk' : id === 'soyleyici' ? 'pop' : 'sanat')(i)), steps: M.LOOP } : null };
    };
    V.yuru.learn = { cards: ['demo.y1924', 'demo.y1926', 'demo.y1934', 'demo.y1936'] };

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
    V.hafiza.learn = { cards: ['demo.h1', 'demo.h2'] };

    const NEWSFIG = { mektep: ['keman', 'sanat'], derleme: ['baglama', 'halk'], ozsoy: ['soyleyici', 'sanat'], konservatuvar: ['klarnet', 'sanat'], meclis: ['ud', 'sanat'], mehter: ['zurna', 'mehter'] };
    V.radyo = ({ s, w, judged }) => {
      const rail = h('div', { class: 'reqs' }, w.qs.map((q, i) => {
        const c = w.picks[i], ok = judged && R.ANSWER[q].includes(c);
        return panel(`req ${judged ? (ok ? 'right' : 'wrong') : i === w.picks.length ? 'cur' : ''}`, cap(t('q.' + q)),
          h('span', { class: 'choir' }, c ? h('span', { class: 'who', 'data-inst': NEWSFIG[c][0] }, fig(NEWSFIG[c][0], NEWSFIG[c][1])) : null),
          h('p', { class: 'news' }, c ? t('news.' + c) : '…'));
      }));
      const done = w.picks.length === 3;
      const dock = judged ? [] : [h('div', { class: 'cards' }, done ? w.sums.map((x) => act('o-' + x, `card-b wide ${w.sum === x ? 'sel' : ''}`, h('small', {}, t('sum.' + x)))) : w.cards.filter((c) => !w.picks.includes(c)).map((c) => act('k-' + c, 'card-b news', h('small', {}, t('news.' + c))))),
        w.picks.length ? act('sil', 'soft', t('act.undo')) : null];
      const ids = w.picks.map((c) => NEWSFIG[c]);
      // Yayın, haberlerin konduğu sırayla çalar.
      const song = ids.length ? { cast: (i) => { const [id, side] = ids[Math.floor(i / 16) % ids.length]; return M.band([id], id === 'soyleyici' ? 'pop' : side)(i); }, steps: 16 * ids.length * (judged && !s.why ? 2 : 1) } : null;
      return { scene: 'arsiv', stage: [done && !judged ? h('p', { class: 'clue' }, t('radyo.sumask')) : null, rail], dock, song };
    };
    V.radyo.learn = { cards: ['demo.r1', 'demo.r2', 'demo.r3'] };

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
