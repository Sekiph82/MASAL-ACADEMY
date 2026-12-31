// Spor Hakemi — T05–T20 görev verisi (saf). Her görev her turda (v) başka yer, kişi, sıra ve ayrıntıyla gelir.
// Adım türleri: menu (dokun → seçenek), order (sırayla dokun), mark (işaretle ve onayla), pair (önce araç sonra yer),
// pick (birini seç), spot (izleme yeri seç), clip (anı yakala), watch (arkadaşın uygulamasını denetle),
// sort (kartı yerine koy), dial (numarayı tuşla).
(function () {
  'use strict';
  const rot = (a, n) => a.map((_, i) => a[(i + n) % a.length]);
  const KIDS = ['mert', 'deniz', 'ece', 'can', 'ali', 'sude'];
  const kid = (v, i = 0) => KIDS[(v + i) % KIDS.length];
  // Karşı takımdan bir oyuncu (forma rengi farklı): itme ve faul hiç takım arkadaşları arasında olmaz.
  const RED = ['mert', 'deniz', 'ali'], BLUE = ['ece', 'can', 'sude'];
  const rival = (who, v) => (RED.includes(who) ? BLUE : RED)[v % 3];
  const some = (list, v, n) => rot(list, v % list.length).slice(0, n);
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
  // Arkadaşın uygulamasını denetle: her adımda “doğru” ya da “dur”. Bazen hiçbir adım yanlış değildir.
  add('T8', 3, 'partial', 'yard', ['E_SIRA', 'E_KIRLI', 'E_YALNIZ'], (v) => {
    const s = careScene(v);
    s.things[0].scrape = true;
    s.things[4].label = 'th.helper';
    s.things[4].at = [s.things[0].at[0] - 1.2, s.things[0].at[1] + 0.3];
    const right = ['askknee', 'wash', 'press', 'bandage', 'tell'];
    const slip = [[1, 'rubdirt', 'E_KIRLI'], [2, 'dirtyshirt', 'E_KIRLI'], [4, 'walkoff', 'E_YALNIZ'], null, [1, 'earlybandage', 'E_SIRA']][v % 5];
    const items = right.map((id) => ({ id, ok: true }));
    if (slip) items[slip[0]] = { id: slip[1], ok: false, code: slip[2] };
    return {
      vars: { name: s.who, other: kid(v, 1) },
      things: s.things,
      steps: [{ type: 'watch', items, code: 'E_SIRA' }],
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
  add('T10', 4, 'independent', 'hall', ['E_GORUS', 'E_ERKEN', 'E_GEC', 'E_GORMEDI', 'E_FAUL_YOK', 'E_GEREKSIZ_DURDURMA'], (v) => {
    const kinds = rot(['side', 'front', 'far'], v % 3), dir = v % 2 ? 1 : -1;
    const spots = kinds.map((k, i) => O(`spot${i + 1}`, 'spot', 0, 0, { kind: k, label: `spot.${i + 1}` }));
    const att = kid(v), def = rival(att, v), mate = kid(v, 4) === def ? kid(v, 2) : kid(v, 4);
    const contact = [3, 6, 8][v % 3];
    const clip = (none) => ({
      type: 'clip', targets: ['att', 'def', 'mate'], good: none ? [] : ['def'], none, from: contact, to: contact + 2,
      early: 'E_ERKEN', late: 'E_GEC', miss: 'E_GORMEDI', wrong: 'E_FAUL_YOK', play: { kind: 'push', dir, contact, none },
    });
    const first = v % 4 < 2;
    return {
      vars: { name: att },
      things: [...spots, P('att', att, 0, 0), P('def', def, 0, 0), P('mate', mate, 0, 0), REF(-5, 4)],
      steps: [
        { type: 'spot', targets: spots.map((s) => s.id), good: spots.filter((s) => s.kind === 'side').map((s) => s.id), code: 'E_GORUS', play: { kind: 'push', dir, contact, none: !first } },
        clip(!first), clip(first),
      ],
    };
  });
  add('T11', 4, 'independent', 'hall', ['E_FAUL_KACTI', 'E_FAUL_YOK'], (v) => {
    const foul = v % 2 ? 'A' : 'B', how = (v >> 1) % 2 ? 'hold' : 'push';
    // Dört ayrı çocuk; her ikilide iki karşı takım.
    const a = kid(v), a2 = rival(a, v), free = (list) => rot(list, v % list.length).filter((k) => k !== a && k !== a2);
    const b = free(KIDS)[0], b2 = free(RED.includes(b) ? BLUE : RED).find((k) => k !== b);
    const pairs = [P('A1', a, -3.4, 0), P('A2', a2, -3.4, 0.6), P('B1', b, 3.4, 0), P('B2', b2, 3.4, 0.6)];
    return {
      play: { kind: 'compare', foul, how },
      things: [...pairs, O('sideA', 'panel', -3.4, 2, { label: 'th.sideA' }), O('sideB', 'panel', 3.4, 2, { label: 'th.sideB' }), REF(0, 4.4)],
      steps: [
        { type: 'pick', targets: ['sideA', 'sideB'], good: [`side${foul}`], code: foul === 'A' ? { sideB: 'E_FAUL_YOK' } : { sideA: 'E_FAUL_YOK' } },
        menu({ ref: rot([`why_${how}`, 'why_trunk', 'why_fall'], v % 3) }, [{ any: [`why_${how}`] }], { why_trunk: 'E_FAUL_KACTI', why_fall: 'E_FAUL_KACTI' }),
      ],
    };
  });
  // Kart ayırma: MEB el-parmak yaralanması ve burkulma sunusundaki yapılır / yapılmaz işleri.
  add('T12', 4, 'independent', 'hall', ['E_SIRA', 'E_HAREKET', 'E_SICAK', 'E_YALNIZ'], (v) => {
    const yes = some(['support', 'ringoff', 'softwrap', 'toclinic'], v, 3), no = some(['pullfinger', 'massage', 'hotfinger', 'keepplaying'], v, 3);
    const code = { pullfinger: 'E_HAREKET', massage: 'E_SICAK', hotfinger: 'E_SICAK', keepplaying: 'E_HAREKET' };
    const cards = rot([...yes, ...no], (v * 5 + 1) % 6).map((id, i) => O(id, 'card', -5 + i * 2, i % 2 ? 1.5 : 0.4));
    const who = kid(v);
    return {
      vars: { name: who },
      things: [...cards, O('yap', 'basket', -2.6, 3.6), O('yapma', 'basket', 2.6, 3.6), P('hurt', who, 0, -2, { pose: 'sit', face: 0.2, finger: true }), REF(2.2, -1.8, { pose: 'kneel' })],
      steps: [{ type: 'sort', sources: cards.map((c) => c.id), targets: ['yap', 'yapma'], accept: Object.fromEntries([...yes.map((c) => [c, ['yap']]), ...no.map((c) => [c, ['yapma']])]), required: [...yes, ...no], codes: code, code: 'E_SIRA' }],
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
  // Çarpışma tahmini: görüntü donar, nerede buluşacaklarını çocuk işaretler.
  add('T14', 5, 'independent', 'frisbee', ['E_ERKEN', 'E_GORMEDI'], (v) => {
    const a = kid(v), b = kid(v, 1);
    const xs = rot([-3, 0, 3], v % 3);
    const spots = xs.map((x, i) => O(`meet${i + 1}`, 'spot', x, 0, { label: `spot.${x / 3 + 2}` }));
    const first = v % 2 === 0;
    const round = (none, i) => {
      const at = xs[(v + i * 2) % 3], good = none ? ['nocross'] : [spots.find((s) => s.at[0] === at).id];
      return {
        type: 'pick', targets: [...spots.map((s) => s.id), 'nocross'], good,
        code: Object.fromEntries([...spots.map((s) => [s.id, 'E_ERKEN']), ['nocross', 'E_GORMEDI']]),
        play: { kind: 'sky', at, none, dir: (v + i) % 2 ? 1 : -1 },
      };
    };
    return {
      vars: { name: a },
      things: [P('a', a, -6, 0.8), P('b', b, 6, -0.8), ...spots, O('nocross', 'sign', -5.6, 4), REF(5.5, 3.6)],
      steps: [round(!first, 0), round(first, 1)],
    };
  });
  // Baş çarpması: bilinç, 112 tuşlama, doğru bilgi.
  add('T15', 5, 'independent', 'frisbee', ['E_SIRA', 'E_HAREKET', 'E_YALNIZ'], (v) => {
    const who = kid(v), x = [0.8, -2.2, 2.6][v % 3];
    const say = some(['sayplace', 'saywhat', 'saycount', 'saystate', 'sayself'], v, 3), junk = some(['sayscore', 'saylater', 'sayblame'], v, 2);
    const cards = rot([...say, ...junk], (v + 2) % 5).map((id, i) => O(id, 'card', -3.4 + i * 1.7, 2.6));
    return {
      vars: { name: who },
      things: [P('hurt', who, x, 0, { pose: 'lie', face: 0.45 }), O('phone', 'phone', x + 2.4, 1.4), TEACHER(x - 2.6, -1.4), ...cards],
      steps: [
        menu({ hurt: rot(['callname', ...some(['standup', 'shake', 'carry'], v, 2)], v % 3) }, [{ any: ['callname'] }], { standup: 'E_HAREKET', shake: 'E_HAREKET', carry: 'E_HAREKET' }),
        { type: 'dial', number: '112', keys: rot(['1', '2', '5', '0'], v % 4), code: 'E_YALNIZ' },
        { type: 'mark', targets: cards.map((c) => c.id), must: say, may: [], miss: 'E_YALNIZ', extra: 'E_YALNIZ', noLook: true },
      ],
    };
  });
  // Sıcakta öncelik: tehlike belirtisi olana önce; içecek yalnız bilinci açık ve bulantısı olmayana.
  add('T16', 5, 'independent', 'frisbee', ['E_MOLA', 'E_YALNIZ', 'E_SIRA'], (v) => {
    const state = ['sleepy', 'dizzy', 'queasy'][v % 3];
    const signs = rot([state, 'fine', 'sweaty', 'drink'], v % 4);
    const things = signs.map((s, i) => P(`p${i + 1}`, kid(v, i), -4.5 + i * 3, i % 2 ? -0.6 : 0.8, { sign: s, face: 0, probe: `sign.${s}`, pose: s === 'sleepy' ? 'lie' : s === 'dizzy' || s === 'queasy' ? 'dizzy' : s === 'fine' ? 'ready' : s === 'drink' ? 'drink' : 'idle' }));
    const urgent = things.find((t) => t.sign === state);
    const drinkOk = state === 'dizzy', adult = state === 'sleepy' ? ['call112'] : ['call112', 'telladult'];
    return {
      vars: { name: urgent.who },
      things: [...things, TEACHER(-3, -3), O('bag', 'bag', 0, 3.2), REF(3, 3.4)],
      steps: [
        { type: 'pick', look: true, targets: things.map((t) => t.id), good: [urgent.id], code: Object.fromEntries(things.map((t) => [t.id, 'E_MOLA'])) },
        menu({
          teacher: rot(['call112', 'telladult', ...some(['waitbell', 'hidehot', 'afterclass'], v, 1)], v % 3),
          ref: rot(['coolplace', 'lielegs', ...some(['sunrun', 'leavealone', 'crowd'], v, 2)], v % 4),
          bag: rot(['sip', 'nodrink', ...some(['colddrinkfast', 'energy'], v, 1)], v % 3),
        }, [{ any: adult }, { any: ['coolplace'] }, { any: ['lielegs'], after: ['coolplace'] }, { any: [drinkOk ? 'sip' : 'nodrink'] }],
        { telladult: 'E_YALNIZ', waitbell: 'E_YALNIZ', hidehot: 'E_YALNIZ', afterclass: 'E_YALNIZ', sunrun: 'E_MOLA', leavealone: 'E_YALNIZ', crowd: 'E_MOLA', colddrinkfast: 'E_MOLA', energy: 'E_MOLA', [drinkOk ? 'nodrink' : 'sip']: 'E_MOLA' }),
      ],
    };
  });

  // ——— Bölüm: Turnuva finali (yeni durumlar) ———
  add('T17', 6, 'transfer', 'yard', ['E_ERKEN', 'E_GEC', 'E_GORMEDI', 'E_GEREKSIZ_DURDURMA', 'E_YALNIZ', 'E_SINIR'], (v) => {
    const dir = v % 2 ? 1 : -1;
    const enter = [2, 5, 8][v % 3], first = v % 4 < 2;
    const clip = (none) => ({
      type: 'clip', targets: [], good: [], none, whistle: true, from: enter, to: enter + 2,
      early: 'E_ERKEN', late: 'E_GEC', miss: 'E_GORMEDI', wrong: 'E_FAUL_YOK', play: { kind: 'sibling', dir, enter, none },
    });
    const way = (id, x, z) => O(id, 'mark', dir * x, z, { label: `th.${id}`, late: true });
    return {
      things: [P('a', kid(v), -2, -0.5), P('b', kid(v, 2), 2, 0.6), { id: 'little', who: 'little', at: [0, 0], label: 'th.little' }, TEACHER(dir * -8, 6.6), REF(1, 2.4),
        way('w1', -4.6, 6.8), way('w2', -6, 6.8), way('w3', -7.4, 6.6), way('x1', 0, -0.6), way('x2', -9.8, 0.4)],
      steps: [
        clip(!first), clip(first),
        { type: 'order', route: true, phases: [['w1'], ['w2'], ['w3']], bad: { x1: 'E_SINIR', x2: 'E_SINIR' }, code: 'E_YALNIZ', play: { kind: 'sibling', dir, enter, none: false } },
      ],
    };
  });
  // Sakin cümle kur: gördüğünü, hissettirdiğini, isteğini söyle.
  add('T18', 6, 'transfer', 'yard', ['E_SINIR_KISI', 'E_SIRA', 'E_YALNIZ'], (v) => {
    const sad = kid(v), other = kid(v, 2), kind = v % 2 ? 'hug' : 'tease';
    const good = [`saw_${kind}`, 'felt', `want_${kind}`];
    const junk = some(['label', 'threat', 'blame'], v, 2);
    const cards = rot([...good, ...junk], (v + 1) % 5).map((id, i) => O(id, 'card', -4 + i * 2, 2.8, { label: `th.${id}` }));
    return {
      vars: { name: sad, other },
      intro: `T18.${kind}`,
      things: [P('sad', sad, -2.4, -0.6, { pose: 'sad', face: 0.6 }), P('other', other, 2.4, -0.8, { face: -0.6, pose: kind === 'hug' ? 'open' : 'idle' }), REF(0, 0.6), TEACHER(-5.4, -2), ...cards],
      steps: [
        { type: 'order', phases: [[good[0]], [good[1]], [good[2]]], bad: Object.fromEntries(junk.map((c) => [c, 'E_SINIR_KISI'])), code: 'E_SIRA' },
        menu({ teacher: rot(['tellteacher', 'keepsecret', 'announce'], v % 3) }, [{ any: ['tellteacher'] }], { keepsecret: 'E_YALNIZ', announce: 'E_SINIR_KISI' }),
      ],
    };
  });
  // Kırık şüphesi: herkese bir iş ver.
  add('T19', 6, 'transfer', 'yard', ['E_SIRA', 'E_HAREKET', 'E_YALNIZ'], (v) => {
    const who = kid(v), x = [0.6, -1, 1.4][v % 3];
    const junk = some(['jwater', 'jpullarm', 'jresume'], v, 2);
    const jobs = ['j112', 'jstay', 'jwarm', 'jback'];
    const cards = rot([...jobs, ...junk], (v + 3) % 6).map((id, i) => O(id, 'card', -5.5 + i * 2.2, 3.8, { label: `th.${id}` }));
    return {
      vars: { name: who },
      things: [P('hurt', who, x, -0.6, { pose: 'sit', face: 0.3, arm: true }), TEACHER(x - 3.6, -1), REF(x + 2.2, 0.2), P('f1', kid(v, 1), x + 4.4, -1.4), P('f2', kid(v, 2), x - 1.8, 1.4), ...cards],
      steps: [
        {
          type: 'sort', sources: cards.map((c) => c.id), targets: ['teacher', 'ref', 'f1', 'f2'], required: jobs,
          accept: { j112: ['teacher'], jstay: ['ref'], jwarm: ['f1', 'f2'], jback: ['f1', 'f2'] },
          codes: { jwater: 'E_HAREKET', jpullarm: 'E_HAREKET', jresume: 'E_YALNIZ' }, code: 'E_YALNIZ',
        },
        menu({ hurt: rot(['holdstill', 'watchoff', ...some(['straighten', 'testarm', 'rubarm'], v, 2)], v % 4) },
          [{ any: ['holdstill'] }, { any: ['watchoff'], after: ['holdstill'] }], { straighten: 'E_HAREKET', testarm: 'E_HAREKET', rubarm: 'E_HAREKET' }),
      ],
    };
  });
  // Değişeni bul: ilk denetimdeki hâli hatırla ya da “Önceki hâl” ile bak.
  add('T20', 6, 'transfer', 'yard', ['E_ERKEN', 'E_EKIPMAN', 'E_RISK_KALDI', 'E_GEREKSIZ_DURDURMA'], (v) => {
    const broken = [['field', 'gear'], ['player'], ['field', 'player', 'staff'], [], ['gear', 'staff']][v % 5];
    const has = (k) => broken.includes(k);
    const x = rot([-5, -1.8, 1.8, 5], v % 4);
    const ids = ['field', 'player', 'gear', 'staff'];
    return {
      things: [
        O('field', 'zone', x[0], 0.4, { state: has('field') ? 'islak' : 'kuru', before: 'kuru', probe: has('field') ? 'see.wetfield' : 'see.dryfield' }),
        P('player', kid(v), x[1], 0, { wear: has('player') ? 'lace' : 'none', face: 0, probe: has('player') ? 'see.lace' : 'see.none' }),
        O('gear', 'part_base', x[2], -0.6, { loose: has('gear'), probe: has('gear') ? 'see.loose' : 'see.fixed' }),
        has('staff') ? O('staff', 'mark', x[3], 0, { probe: 'see.nostaff', label: 'th.staff' }) : TEACHER(x[3], 0, { id: 'staff', label: 'th.staff', probe: 'see.staff' }),
        O('go', 'sign', -1.8, 3.4), O('delay', 'sign', 1.8, 3.4), REF(0, 2),
      ],
      steps: [
        { type: 'mark', before: true, targets: ids, must: broken, may: [], miss: 'E_RISK_KALDI', extra: 'E_GEREKSIZ_DURDURMA' },
        { type: 'pick', targets: ['go', 'delay'], good: [broken.length ? 'delay' : 'go'], code: broken.length ? { go: 'E_ERKEN' } : { delay: 'E_GEREKSIZ_DURDURMA' } },
      ],
    };
  });

  window.HAKEM_TASKS = T;
})();
