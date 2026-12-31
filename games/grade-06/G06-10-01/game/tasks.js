// Spor Hakemi — T05–T20 görev verisi (saf). Her görev her turda (v) başka yer, kişi, sıra ve ayrıntıyla gelir.
// Adım türleri: menu (dokun → seçenek), order (sırayla dokun), mark (işaretle ve onayla), pair (önce araç sonra yer),
// pick (birini seç), spot (izleme yeri seç), clip (anı yakala).
(function () {
  'use strict';
  const rot = (a, n) => a.map((_, i) => a[(i + n) % a.length]);
  const KIDS = ['mert', 'deniz', 'ece', 'can', 'ali', 'sude'];
  const kid = (v, i = 0) => KIDS[(v + i) % KIDS.length];
  const P = (id, who, x, z, extra = {}) => ({ id, who, at: [x, z], label: `kid.${who}`, ...extra });
  const O = (id, prop, x, z, extra = {}) => ({ id, prop, at: [x, z], label: `th.${id.replace(/\d+$/, '')}`, ...extra });
  const REF = (x, z, extra = {}) => ({ id: 'ref', who: 'ref', at: [x, z], label: 'th.ref', ...extra });
  const TEACHER = (x, z, extra = {}) => ({ id: 'teacher', who: 'hoca', at: [x, z], label: 'th.teacher', ...extra });
  const menu = (choices, need, bad, extra = {}) => ({ type: 'menu', choices, need, bad, ...extra });
  const shuffleChoices = (choices, v) => Object.fromEntries(Object.entries(choices).map(([k, list], i) => [k, rot(list, (v + i) % list.length)]));

  // Yaralanma sahnesi: ortada arkadaş, yanında hakem, çanta, öğretmen, arkadaşlar.
  const careScene = (v, extra = []) => {
    const who = kid(v), x = [0.8, -2.2, 2.6][v % 3], z = [0.8, -0.6, -0.2][v % 3];
    return {
      who,
      things: [
        P('hurt', who, x, z, { pose: 'sit', face: 0.45 }),
        REF(x + 2.4, z + 0.9, { pose: 'kneel' }),
        O('bag', 'bag', x - 2.6, z + 1.1),
        TEACHER(x - 2.6, z - 2),
        P('friends', kid(v, 1), x + 2.6, z - 2, { label: 'th.friends' }),
        ...extra,
      ],
    };
  };

  const T = [];
  const add = (id, level, phase, theme, codes, make) => T.push({ id, level, phase, theme, codes, make });

  // ——— Bölüm: Yağmur sonrası (kısmi yardım) ———
  add('T5', 3, 'partial', 'yard', ['E_HAVA'], (v) => {
    const states = rot(['islak', 'kuru', 'nemli'], v % 3), more = v % 2 === 1;
    if (more) states[states.indexOf('nemli')] = 'camur';
    const xs = rot([-5, 0, 5], (v >> 1) % 3);
    const zones = states.map((s, i) => O(`zone${i + 1}`, 'zone', xs[i], i === 1 ? -1.2 : 0.8, { state: s, probe: `probe.${s}` }));
    const must = zones.filter((t) => t.state === 'islak' || t.state === 'camur').map((t) => t.id);
    const may = zones.filter((t) => t.state === 'nemli').map((t) => t.id);
    return {
      things: [...zones, REF(2.7, 3.9)],
      steps: [
        { type: 'mark', targets: zones.map((t) => t.id), must, may, miss: 'E_HAVA', extra: 'E_HAVA' },
        menu({ ref: rot(['shrink', 'later', 'full'], v % 3) }, [{ any: ['shrink', 'later'] }], { full: 'E_HAVA' }),
      ],
    };
  });
  add('T6', 3, 'partial', 'yard', ['E_ISINMA'], (v) => {
    const ids = ['jog', 'joint', 'stretch', 'ballwork'];
    const sprint = v % 2 ? 'sprint' : 'longjump';
    const pos = rot([[-6, 1.6], [-3, -2], [0, 1.8], [3, -2], [6, 1.4]], v % 5);
    return {
      things: [...[...ids, sprint].map((id, i) => O(id, 'station', pos[i][0], pos[i][1], { color: i })), REF(0, 4.6), P('mate', kid(v), 2.6, 4.4)],
      steps: [{ type: 'order', phases: [['jog'], ['joint', 'stretch'], ['ballwork']], bad: { [sprint]: 'E_ISINMA' }, code: 'E_ISINMA' }],
    };
  });
  add('T7', 3, 'partial', 'yard', ['E_EKIPMAN'], (v) => {
    const issues = rot(['lace', 'watch', 'chain', 'none', 'shin'], v % 5).slice(0, 4);
    if (!issues.includes('none')) issues[v % 4] = 'none';
    const kids = [0, 1, 2, 3].map((i) => kid(v, i));
    const fix = { lace: 'tie', watch: 'nowatch', chain: 'nochain', shin: 'shinon', none: 'ready' };
    const choices = {}, need = [], bad = {};
    const things = kids.map((who, i) => P(`p${i + 1}`, who, -4.5 + i * 3, i % 2 ? 0.2 : 1.2, { wear: issues[i], face: 0, probe: `see.${issues[i]}` }));
    things.forEach((t, i) => {
      const right = fix[issues[i]];
      const others = rot(['tie', 'nowatch', 'nochain', 'shinon', 'ready'].filter((c) => c !== right), (v + i) % 4).slice(0, 2);
      choices[t.id] = rot([right, ...others].map((c) => `${t.id}.${c}`), (v + i) % 3);
      need.push({ any: [`${t.id}.${right}`] });
      others.forEach((c) => { bad[`${t.id}.${c}`] = 'E_EKIPMAN'; });
    });
    return { things: [...things, REF(0, 4.6)], steps: [menu(choices, need, bad, { probes: true })] };
  });
  add('T8', 3, 'partial', 'yard', ['E_SIRA', 'E_KIRLI', 'E_YALNIZ'], (v) => {
    const s = careScene(v);
    s.things[0].scrape = true;
    return {
      vars: { name: s.who },
      things: s.things,
      steps: [menu(shuffleChoices({ hurt: ['askknee', 'rubdirt', 'walkoff'], bag: ['wash', 'press', 'bandage', 'dirtyshirt'], teacher: ['tell', 'hideit', 'afterwards'] }, v),
        [{ any: ['askknee'] }, { any: ['tell'] }, { any: ['wash'], after: ['askknee'] }, { any: ['press'], after: ['wash'] }, { any: ['bandage'], after: ['press'] }],
        { rubdirt: 'E_KIRLI', walkoff: 'E_YALNIZ', dirtyshirt: 'E_KIRLI', hideit: 'E_YALNIZ', afterwards: 'E_YALNIZ' },
        { show: { wash: 'water', press: 'gauze', bandage: 'bandage' } })],
    };
  });

  // ——— Bölüm: Hentbol salonu (bağımsız) ———
  add('T9', 4, 'independent', 'hall', ['E_ONLEM_TURU'], (v) => {
    const faults = rot([['base', 'sandbag'], ['net', 'netfix'], ['hook', 'padding'], ['post', 'padding']], v % 4).slice(0, 3);
    const px = rot([-4.4, -1.5, 1.5, 4.4], (v + 1) % 4);
    const parts = faults.map(([p], i) => O(p, `part_${p}`, px[i], -2.2));
    const tools = rot(['sandbag', 'netfix', 'padding', 'broom'], v % 4).map((t, i) => O(t, `tool_${t}`, -4.5 + i * 3, 2.4));
    const accept = Object.fromEntries(faults.map(([p, t]) => [p, [t]]));
    return { things: [...parts, ...tools, REF(6, 0.6)], steps: [{ type: 'pair', sources: tools.map((t) => t.id), targets: parts.map((t) => t.id), accept, groups: parts.map((t) => [t.id]), code: 'E_ONLEM_TURU' }] };
  });
  add('T10', 4, 'independent', 'hall', ['E_GORUS', 'E_ERKEN', 'E_GEC', 'E_GORMEDI', 'E_FAUL_YOK'], (v) => {
    const kinds = rot(['side', 'front', 'far'], v % 3), dir = v % 2 ? 1 : -1;
    const spots = kinds.map((k, i) => O(`spot${i + 1}`, 'spot', 0, 0, { kind: k, label: `spot.${i + 1}` }));
    const att = kid(v), def = kid(v, 2), mate = kid(v, 4);
    return {
      vars: { name: att },
      play: { kind: 'push', dir, contact: 6 },
      things: [...spots, P('att', att, 0, 0), P('def', def, 0, 0), P('mate', mate, 0, 0), REF(-5, 4)],
      steps: [
        { type: 'spot', targets: spots.map((s) => s.id), good: spots.filter((s) => s.kind === 'side').map((s) => s.id), code: 'E_GORUS' },
        { type: 'clip', targets: ['att', 'def', 'mate'], good: ['def'], from: 6, to: 9, early: 'E_ERKEN', late: 'E_GEC', miss: 'E_GORMEDI', wrong: 'E_FAUL_YOK' },
      ],
    };
  });
  add('T11', 4, 'independent', 'hall', ['E_FAUL_KACTI', 'E_FAUL_YOK'], (v) => {
    const foul = v % 2 ? 'A' : 'B', how = (v >> 1) % 2 ? 'hold' : 'push';
    const pairs = ['A', 'B'].flatMap((s, i) => [P(`${s}1`, kid(v, i * 2), i ? 3.4 : -3.4, 0), P(`${s}2`, kid(v, i * 2 + 1), i ? 3.4 : -3.4, 0.6)]);
    return {
      play: { kind: 'compare', foul, how },
      things: [...pairs, O('sideA', 'panel', -3.4, 2, { label: 'th.sideA' }), O('sideB', 'panel', 3.4, 2, { label: 'th.sideB' }), REF(0, 4.4)],
      steps: [
        { type: 'pick', targets: ['sideA', 'sideB'], good: [`side${foul}`], code: foul === 'A' ? { sideB: 'E_FAUL_YOK' } : { sideA: 'E_FAUL_YOK' } },
        menu({ ref: rot([`why_${how}`, 'why_shoulder', 'why_fall'], v % 3) }, [{ any: [`why_${how}`] }], { why_shoulder: 'E_FAUL_KACTI', why_fall: 'E_FAUL_KACTI' }),
      ],
    };
  });
  add('T12', 4, 'independent', 'hall', ['E_SIRA', 'E_HAREKET', 'E_SICAK', 'E_YALNIZ'], (v) => {
    const s = careScene(v, [P('sub', kid(v, 3), 4.6, 2.2, { label: 'th.sub' })]);
    s.things[0].finger = true;
    return {
      vars: { name: s.who },
      things: s.things,
      steps: [menu(shuffleChoices({ hurt: ['askfinger', 'pullfinger', 'keepplaying'], bag: ['coldfinger', 'wrapfinger', 'hotfinger'], teacher: ['tellfinger', 'hidefinger', 'waitfinger'], sub: ['subin', 'subwait', 'nosub'] }, v),
        [{ any: ['askfinger'] }, { any: ['tellfinger'] }, { any: ['coldfinger'], after: ['askfinger'] }, { any: ['wrapfinger'], after: ['askfinger'] }, { any: ['subin'], after: ['askfinger'] }],
        { pullfinger: 'E_HAREKET', keepplaying: 'E_HAREKET', hotfinger: 'E_SICAK', hidefinger: 'E_YALNIZ', waitfinger: 'E_YALNIZ', subwait: 'E_YALNIZ', nosub: 'E_YALNIZ' },
        { show: { coldfinger: 'cold', wrapfinger: 'bandage' } })],
    };
  });

  // ——— Bölüm: Frizbi sahası (bağımsız) ———
  add('T13', 5, 'independent', 'frisbee', ['E_SINIR'], (v) => {
    const hazard = rot(['wall', 'pole', 'road', 'bench'], v % 4);
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const spots = [], groups = [], obstacles = [], accept = {};
    corners.forEach(([sx, sz], i) => {
      const unsafeOut = (v + i) % 2 === 0;
      const safe = O(`safe${i + 1}`, 'mark', sx * 4.6, sz * 2.4, { label: 'th.safe' });
      const risky = O(`risk${i + 1}`, 'mark', unsafeOut ? sx * 7.2 : sx * 6.4, sz * 3.6, { label: 'th.safe' });
      spots.push(safe, risky); groups.push([safe.id]); accept[safe.id] = ['cone1', 'cone2', 'cone3', 'cone4'];
      accept[risky.id] = [];
      obstacles.push(O(`ob${i + 1}`, `ob_${hazard[i]}`, sx * 8.2, sz * 4.2, { quiet: true }));
    });
    const cones = [1, 2, 3, 4].map((n) => O(`cone${n}`, 'cone', -2.7 + n * 1.1, 0.4));
    return { things: [...cones, ...rot(spots, v % 8), ...obstacles, REF(3.6, 0.8)], steps: [{ type: 'pair', sources: cones.map((c) => c.id), targets: spots.map((s) => s.id), accept, groups, code: 'E_SINIR', once: true }] };
  });
  add('T14', 5, 'independent', 'frisbee', ['E_ERKEN', 'E_GEC', 'E_GORMEDI', 'E_FAUL_YOK'], (v) => {
    const a = kid(v), b = kid(v, 1), c = kid(v, 3);
    return {
      vars: { name: a },
      play: { kind: 'sky', dir: v % 2 ? 1 : -1, meet: 9 + (v % 3 === 0 ? 1 : 0) },
      things: [P('a', a, 0, 0), P('b', b, 0, 0), P('c', c, 0, 0), REF(0, 4.4)],
      steps: [{ type: 'clip', targets: ['a', 'b', 'c'], good: ['a', 'b'], whistle: true, from: 3 + (v % 2), to: 7, early: 'E_ERKEN', late: 'E_GEC', miss: 'E_GORMEDI', wrong: 'E_FAUL_YOK' }],
    };
  });
  add('T15', 5, 'independent', 'frisbee', ['E_SIRA', 'E_HAREKET', 'E_YALNIZ'], (v) => {
    const s = careScene(v);
    s.things[0].pose = 'lie';
    return {
      vars: { name: s.who },
      things: s.things,
      steps: [menu(shuffleChoices({ hurt: ['callname', 'standup', 'still'], teacher: ['call112', 'hidehead', 'waithead'], friends: ['roomhead', 'carry', 'playon'], ref: ['watch', 'leave', 'backgame'] }, v),
        [{ any: ['callname'] }, { any: ['call112'], after: ['callname'] }, { any: ['still'], after: ['callname'] }, { any: ['roomhead'] }, { any: ['watch'], after: ['call112'] }],
        { standup: 'E_HAREKET', carry: 'E_HAREKET', hidehead: 'E_YALNIZ', waithead: 'E_YALNIZ', playon: 'E_YALNIZ', leave: 'E_YALNIZ', backgame: 'E_HAREKET' })],
    };
  });
  add('T16', 5, 'independent', 'frisbee', ['E_MOLA'], (v) => {
    const signs = rot(['dizzy', 'red', 'fine', 'sweaty', 'drink', 'sit'], v % 6);
    const things = signs.map((s, i) => P(`p${i + 1}`, kid(v, i), -5 + i * 2, i % 2 ? -1 : 1, { sign: s, face: 0, probe: `sign.${s}`, pose: s === 'sit' ? 'sit' : s === 'dizzy' ? 'dizzy' : s === 'fine' ? 'ready' : s === 'drink' ? 'drink' : 'idle' }));
    return {
      things: [...things, REF(0, 4.6)],
      steps: [
        { type: 'mark', targets: things.map((t) => t.id), must: things.filter((t) => ['dizzy', 'red', 'sit'].includes(t.sign)).map((t) => t.id), may: things.filter((t) => ['sweaty', 'drink'].includes(t.sign)).map((t) => t.id), miss: 'E_MOLA', extra: 'E_MOLA' },
        menu({ ref: rot(['shade', 'sunrun', 'onlyfast'], v % 3) }, [{ any: ['shade'] }], { sunrun: 'E_MOLA', onlyfast: 'E_MOLA' }),
      ],
    };
  });

  // ——— Bölüm: Turnuva finali (yeni durumlar) ———
  add('T17', 6, 'transfer', 'yard', ['E_ERKEN', 'E_GEC', 'E_GORMEDI', 'E_FAUL_YOK', 'E_YALNIZ'], (v) => {
    const dir = v % 2 ? 1 : -1;
    const places = rot(['withteacher', 'behindgoal', 'midfield'], v % 3);
    return {
      play: { kind: 'sibling', dir, enter: 5 + (v % 3) },
      things: [P('a', kid(v), -2, -0.5), P('b', kid(v, 2), 2, 0.6), { id: 'little', who: 'little', at: [0, 0], label: 'th.little' }, TEACHER(dir * -6.5, 4.6), REF(1, 3),
        ...places.map((p, i) => O(p, 'mark', p === 'withteacher' ? dir * -6 : p === 'behindgoal' ? dir * 9.6 : 0, p === 'withteacher' ? 3.6 : p === 'behindgoal' ? 1.4 : -2.4, { label: `th.${p}`, late: true }))],
      steps: [
        { type: 'clip', targets: [], good: [], whistle: true, from: 5 + (v % 3), to: 8 + (v % 3), early: 'E_ERKEN', late: 'E_GEC', miss: 'E_GORMEDI', wrong: 'E_FAUL_YOK' },
        { type: 'pick', targets: places, good: ['withteacher'], code: { behindgoal: 'E_YALNIZ', midfield: 'E_YALNIZ' } },
      ],
    };
  });
  add('T18', 6, 'transfer', 'yard', ['E_SINIR_KISI', 'E_SIRA'], (v) => {
    const sad = kid(v), other = kid(v, 2), kind = v % 2 ? 'hug' : 'tease';
    const mine = kind === 'hug' ? ['askboundary', 'forcehug', 'laughit'] : ['askfeel', 'joke', 'laughit'];
    const theirs = kind === 'hug' ? ['remindask', 'shamename', 'ignoreit'] : ['remindkind', 'shamename', 'ignoreit'];
    return {
      vars: { name: sad, other },
      intro: `T18.${kind}`,
      things: [P('sad', sad, -2.4, 0.2, { pose: 'sad', face: 0.6 }), P('other', other, 3.6, -0.6, { face: -0.6, pose: kind === 'hug' ? 'open' : 'idle' }), REF(0, 2.6), TEACHER(-5.6, -2)],
      steps: [menu(shuffleChoices({ ref: ['stopplay', 'letitgo', 'punishall'], sad: mine, other: theirs, teacher: ['tellteacher', 'keepsecret', 'announce'] }, v),
        [{ any: ['stopplay'] }, { any: [mine[0]], after: ['stopplay'] }, { any: [theirs[0]], after: ['stopplay'] }, { any: ['tellteacher'] }],
        Object.fromEntries(['letitgo', 'punishall', ...mine.slice(1), ...theirs.slice(1), 'keepsecret', 'announce'].map((c) => [c, 'E_SINIR_KISI'])))],
    };
  });
  add('T19', 6, 'transfer', 'yard', ['E_SIRA', 'E_HAREKET', 'E_YALNIZ'], (v) => {
    const s = careScene(v);
    s.things[0].arm = true;
    return {
      vars: { name: s.who },
      things: [...s.things, O('jacket', 'jacket', s.things[0].at[0] + 0.4, s.things[0].at[1] + 2.4)],
      steps: [menu(shuffleChoices({ hurt: ['holdstill', 'straighten', 'watchoff', 'testarm'], teacher: ['call112arm', 'waitarm', 'hidearm'], jacket: ['warm', 'dresson'], ref: ['stay', 'gofar', 'resume'] }, v),
        [{ any: ['holdstill'] }, { any: ['watchoff'], after: ['holdstill'] }, { any: ['call112arm'] }, { any: ['warm'], after: ['holdstill'] }, { any: ['stay'] }],
        { straighten: 'E_HAREKET', testarm: 'E_HAREKET', dresson: 'E_HAREKET', waitarm: 'E_YALNIZ', hidearm: 'E_YALNIZ', gofar: 'E_YALNIZ', resume: 'E_YALNIZ' },
        { show: { warm: 'blanket' } })],
    };
  });
  add('T20', 6, 'transfer', 'yard', ['E_ERKEN', 'E_EKIPMAN', 'E_RISK_KALDI'], (v) => {
    const broken = [['field', 'gear'], ['player', 'staff'], ['field', 'player'], ['gear', 'staff']][v % 4];
    const fixes = { field: ['dryit', 'playon2', 'fieldok'], player: ['tie2', 'playlace', 'playerok'], gear: ['anchor', 'hangon', 'gearok'], staff: ['callstaff', 'nostaff', 'staffok'] };
    const good = { field: ['dryit', 'fieldok'], player: ['tie2', 'playerok'], gear: ['anchor', 'gearok'], staff: ['callstaff', 'staffok'] };
    const choices = { ref: ['kickoff'] }, need = [], bad = {};
    Object.keys(fixes).forEach((k, i) => {
      const right = good[k][broken.includes(k) ? 0 : 1];
      choices[k] = rot(fixes[k], (v + i) % 3);
      need.push({ any: [right] });
      fixes[k].filter((c) => c !== right).forEach((c) => { bad[c] = k === 'player' ? 'E_EKIPMAN' : 'E_RISK_KALDI'; });
    });
    need.push({ any: ['kickoff'], after: fixes && Object.keys(fixes).map((k) => good[k][broken.includes(k) ? 0 : 1]), code: 'E_ERKEN' });
    const x = rot([-5, -1.8, 1.8, 5], v % 4);
    return {
      things: [
        O('field', 'zone', x[0], 0.4, { state: broken.includes('field') ? 'islak' : 'kuru', probe: broken.includes('field') ? 'see.wetfield' : 'see.dryfield' }),
        P('player', kid(v), x[1], 0, { wear: broken.includes('player') ? 'lace' : 'none', face: 0, probe: broken.includes('player') ? 'see.lace' : 'see.none' }),
        O('gear', 'part_base', x[2], -0.6, { loose: broken.includes('gear'), probe: broken.includes('gear') ? 'see.loose' : 'see.fixed' }),
        broken.includes('staff') ? O('staff', 'mark', x[3], 0, { probe: 'see.nostaff', label: 'th.staff' }) : TEACHER(x[3], 0, { id: 'staff', label: 'th.staff', probe: 'see.staff' }),
        REF(0, 3.8),
      ],
      steps: [menu(choices, need, bad, { probes: true, show: { dryit: 'dry', anchor: 'sand', tie2: 'untie', callstaff: 'teacher' } })],
    };
  });

  window.HAKEM_TASKS = T;
})();
