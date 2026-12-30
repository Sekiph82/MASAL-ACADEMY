// İkinci sokağın üç bölümü: kapalı kutu (gizli teli deneyle bul), loş cadde (arızalı parçayı değiştir), müzik büfesi (reosta bağla).
// Burada yalnız çizim vardır; karar rules.js'tedir. main.js yardımcılarını verir.
window.LAB = (u) => {
  const { h, act, t, lamp, meter, reel, sprite, R } = u;
  // Radyo ve büfe lambası ayaklı tahta tezgâhta durur.
  const stall = () => h('i', { class: 'stall', 'aria-hidden': 'true' });
  const lit = (w) => R.bright(R.resistance(w.m, w.t, w.len));
  const lower = (s) => s.toLocaleLowerCase('tr');
  const word = (k, v) => (k === 'm' ? t('m.' + v) : k === 't' ? t('t.' + v) : t('ui.units', { n: v }));
  const wireText = (w) => `${t('m.' + w.m)}, ${t('t.' + w.t)}, ${t('ui.units', { n: w.len })}`;
  const value = (q, v) => lower(word(q.hide, v));
  // Sokakta üç yer: [sol %, sağ %, o yeri bitirince beliren oyuncu, oyuncunun yeri %, hareket]
  const PLACES = { hid: [0, 32, 'catCheer', 33, 'dance'], seg: [42, 66, 'puppHappy', 55, 'peek'], knob: [68, 100, 'bakerHappy', 93, 'dance'] };
  const toon = (who, x, move) => { const e = sprite(who, move); e.classList.replace('sprite', 'toon'); e.style.left = `${x}%`; return e; };
  const finished = (S, kind) => { const own = S.tasks.filter((x) => x.kind === kind); return own.length > 0 && own.every((x) => S.records.some((r) => r.id === x.id)); };

  function street(S, q) {
    const res = S.step === 'result' ? S.res : null;
    const art = h('div', { class: 'street-art two' });
    for (const [kind, [from, to, who, x, move]] of Object.entries(PLACES)) {
      const done = finished(S, kind), now = q.kind === kind;
      // Sırası gelen yer yarı aydınlık; iş çözülünce tam yanar, bölüm bitince yanık kalır.
      const glow = done ? 1 : now ? (res?.ok ? 1 : 0.3) : S.records.some((r) => r.id[0] === { hid: 'B', seg: 'C', knob: 'M' }[kind]) ? 1 : 0;
      if (!glow) continue;
      const mask = `linear-gradient(90deg, transparent ${from - 2}%, #000 ${from + 2}%, #000 ${to - 2}%, transparent ${to + 2}%)`;
      art.append(h('i', { class: `glow ${now && res?.ok ? 'fresh' : ''}`, 'data-place': kind, style: `opacity:${glow};-webkit-mask-image:${mask};mask-image:${mask}` }));
      if (done || (now && res?.ok)) art.append(toon(who, x, move));
    }
    return art;
  }

  function scene(S, q) {
    const res = S.step === 'result' ? S.res : null, c = S.cfg;
    const box = h('div', { class: `room lab s-${q.scene} ${res ? (res.ok ? 'good' : 'bad') : ''}`, 'data-ga-world-surface': true }, q.kind === 'log' ? null : street(S, q));
    if (q.kind === 'log') {
      // Her kaydın lambası deftere yazılan ışıkla yanar; ölçülmemiş telinki karanlıktır.
      const right = !!res?.ok;
      box.append(h('div', { class: 'shelf' }, q.rows.map((w, i) => {
        const value = read(q, w, i, right);
        return lamp(value === null ? 0 : value / 100, value !== null, 'small', t('log.row', { n: i + 1 }));
      })));
      box.append(sprite(res ? (res.ok ? 'catCheer' : 'catGlasses') : 'catPeer', 'who'));
      return box;
    }
    if (q.kind === 'hid') {
      const test = c.now === undefined || c.now === null ? null : q.rack[c.now];
      box.append(h('div', { class: 'trio' },
        lamp(lit(q.box), true, 'small', res?.ok ? t('hid.was', { wire: wireText(q.box) }) : t('hid.boxLamp')),
        lamp(test ? lit(test) : 0, !!test, 'small', t('hid.testLamp'))));
    } else if (q.kind === 'seg') {
      const v = R.judge(S), now = res ? res.b : v.was;
      box.append(h('div', { class: 'sample' }, lamp(v.want, true, 'small'), h('p', {}, t('seg.sound')), meter(v.want)));
      const main = lamp(now, true, 'main', res?.ok ? t('seg.fixed') : t('seg.dim'));
      // Arızalı direk gözle de belirgin loştur: cam kararır, hale söner, çubuklar azalır.
      main.classList.toggle('faint', now < v.want - 0.05);
      main.querySelector('figcaption').append(meter(now));
      box.append(main);
    } else {
      const want = { m: null, coil: R.RANGE[q.range] };
      const goalAt = (pos) => { const { m, t: th } = R.spool(want.coil); return R.bright(R.resistance(m, th, R.coilLength(q.dir === 'down' ? 'a' : 'b', pos))); };
      const row = (label, a, b) => h('div', { class: 'levels' }, h('b', {}, label), h('span', {}, t('knob.left'), meter(a)), h('span', {}, t('knob.right'), meter(b)));
      box.append(h('div', { class: 'sample target' }, row(t('knob.want.' + q.device), goalAt(0), goalAt(R.COIL)), res ? row(t('knob.got'), res.from, res.to) : null));
      const on = !!res && c.coil !== null, b = on ? res.to : 0;
      let device;
      if (q.device === 'lamp') device = lamp(b, on, 'main', t('knob.device.lamp'));
      else device = h('figure', { class: `lamp main radio ${on ? 'on' : ''}`, style: `--b:${b.toFixed(3)}`, 'data-bright': b.toFixed(3) }, h('i', { class: 'cap' }), h('i', { class: 'horn' }),
        on ? h('span', { class: 'notes' }, '♪ ♫ ♪') : null, h('figcaption', {}, t('knob.device.radio')));
      if (on) { box.classList.add('sweep'); device.style.setProperty('--b-from', Math.max(0.03, res.from).toFixed(3)); device.style.setProperty('--from', Math.max(0.05, res.from).toFixed(3)); }
      box.append(stall(), device);
    }
    const who = q.kind === 'hid' ? ['catPeer', 'catCheer', 'catGlasses'] : q.kind === 'seg' ? ['puppPuzzled', 'puppHappy', 'puppPuzzled'] : ['bakerDazzled', 'bakerHappy', 'bakerDazzled'];
    box.append(sprite(who[res ? (res.ok ? 1 : 2) : 0], 'who'));
    return box;
  }

  // Kayıtta yazan ışık: ölçülmemiş tel cevaplanana dek boştur; yanlış kayıt bulununca doğrusu yazılır.
  const read = (q, w, i, right) => (q.mode === 'gap' && i === q.rows.length - 1 && !right ? null : right && w.truth !== undefined ? w.truth : w.light);
  function logBoard(S, q) {
    const build = S.step === 'build', c = S.cfg, right = S.step === 'result' && !!S.res?.ok;
    const cards = h('div', { class: 'records' }, q.rows.map((w, i) => {
      const value = read(q, w, i, right), on = c.rows.includes(i);
      const inside = [h('b', {}, t('log.row', { n: i + 1 })), ...piece(w),
        h('span', { class: 'reading' }, h('i', { style: `width:${value ?? 0}%` }), h('em', {}, value === null ? t('log.unknown') : t('log.light', { n: value })))];
      const cls = `seg record ${on ? 'sel' : ''}`;
      return build && q.mode !== 'gap' && (q.mode === 'err' || on || c.rows.length < 2) ? act('row-' + i, cls, { 'aria-pressed': String(on) }, ...inside) : h('div', { class: cls }, ...inside);
    }));
    const choices = q.mode === 'gap' ? h('div', { class: 'parts choices' }, h('b', {}, t('log.ask')), q.answers.map((v, i) => (build
      ? act('ans-' + i, `seg ${c.answer === v ? 'sel' : ''}`, { 'aria-pressed': String(c.answer === v) }, t('log.ans.' + v))
      : h('div', { class: `seg ${c.answer === v ? 'sel' : 'off'}` }, t('log.ans.' + v))))) : null;
    return h('div', { class: 'board log-board' }, cards, choices);
  }

  // Tel parçası okumadan anlaşılır: boy sayılabilen dilimlerden, kalınlık çizgiden, cins metalin renginden; altında kısa yazı durur.
  const short = (w) => `${t('m.' + w.m)} · ${t('t.' + w.t)} · ${w.len}`;
  const piece = (w) => [h('i', { class: `bit w-${w.m} th-${w.t}`, style: `--len:${w.len}`, 'aria-hidden': 'true' }), h('span', {}, short(w))];

  function hidBoard(S, q) {
    const build = S.step === 'build', c = S.cfg, test = c.now === undefined || c.now === null ? null : q.rack[c.now];
    const known = ['m', 't', 'len'].map((k) => (k === q.hide && !(S.res?.ok) ? t('hid.unknown.' + k) : word(k, q.box[k]))).join(', ');
    const slots = h('div', { class: 'slots' },
      h('div', { class: 'slot full box' }, h('b', {}, t('hid.box')), h('span', {}, known)),
      h('div', { class: `slot next-slot ${test ? 'full' : ''}` }, h('b', {}, t('hid.test')), h('span', {}, test ? wireText(test) : t('ui.empty.slot'))));
    const rack = h('div', { class: 'rack five', 'aria-label': t('ui.rack') }, q.rack.map((w, i) => {
      const inside = [...piece(w), c.tried.includes(i) ? lamp(lit(w), true, 'mini') : null], name = { 'aria-label': wireText(w) };
      return build ? u.carry(act('try-' + i, `spool wcard ${c.now === i ? 'sel' : ''}`, { 'aria-pressed': String(c.now === i), ...name }, ...inside), 'try-' + i, '#bench .next-slot')
        : h('div', { class: `spool wcard ${c.now === i ? 'sel' : 'off'}`, ...name }, ...inside);
    }));
    return h('div', { class: 'fair hid' }, slots, rack);
  }
  // Kutuyu açmadan önce cevap: şalterin üstünde.
  function answers(S, q) {
    if (S.step !== 'build' || !S.cfg.tried.length) return null;
    return h('div', { class: 'predict' }, h('p', {}, t('hid.ask.' + q.hide)), h('div', {}, q.answers.map((v, i) =>
      act('ans-' + i, `guess ${S.cfg.answer === v ? 'sel' : ''}`, { 'aria-pressed': String(S.cfg.answer === v) }, word(q.hide, v)))));
  }

  function segBoard(S, q) {
    const build = S.step === 'build', c = S.cfg;
    const chain = h('div', { class: 'chain' }, q.segs.map((w, i) => {
      const changed = c.seg === i && c.part !== null, now = changed ? q.rack[c.part] : w;
      const inside = [h('b', {}, t('seg.part', { n: i + 1 })), ...piece(now), c.probed.includes('s' + i) && !changed ? lamp(lit(w), true, 'mini') : null];
      const cls = `seg ${c.seg === i ? 'sel' : ''} ${changed ? 'new' : ''}`;
      return build ? act('seg-' + i, cls, { 'aria-pressed': String(c.seg === i) }, ...inside) : h('div', { class: cls }, ...inside);
    }));
    const spare = (w, i) => [...piece(w), c.probed.includes('p' + i) ? lamp(lit(w), true, 'mini') : null];
    const left = R.PROBES + (c.extra || 0) - c.probed.length, ready = build && c.last && left > 0 && !c.probed.includes(c.last);
    const tester = [t('seg.probe'), h('small', {}, t('seg.probes', { n: left }))];
    const parts = h('div', { class: 'parts', 'aria-label': t('seg.box') }, ready ? act('probe', 'tester', {}, ...tester) : h('div', { class: 'tester off' }, ...tester), h('b', {}, t('seg.box')), q.rack.map((w, i) => (build
      ? u.carry(act('part-' + i, `seg ${c.part === i ? 'sel' : ''}`, { 'aria-pressed': String(c.part === i) }, ...spare(w, i)), 'part-' + i, '#bench .chain > *')
      : h('div', { class: `seg ${c.part === i ? 'sel' : 'off'}` }, ...spare(w, i)))));
    return h('div', { class: 'board seg-board' }, chain, parts);
  }

  function knobBoard(S, q) {
    const build = S.step === 'build', c = S.cfg;
    const post = (p) => {
      const on = c.posts.includes(p), inside = [h('b', {}, t('knob.post.' + p)), h('small', {}, on ? t('ui.clip') : '')];
      return build && (on || c.posts.length < 2) ? act('post-' + p, `term ${p} ${on ? 'sel' : ''}`, { 'aria-pressed': String(on) }, ...inside) : h('div', { class: `term ${p} ${on ? 'sel' : ''}` }, ...inside);
    };
    const run = S.step === 'result';
    const body = h('div', { class: 'body' }, h('i', { class: `turns ${c.coil ? 'w-' + R.spool(c.coil).m + ' th-' + R.spool(c.coil).t : 'bare'}` }), h('i', { class: 'rod' }), h('i', { class: `knob ${run ? 'run' : ''}`, style: `left:${run ? 100 : 50}%;--from:0%;--to:100%` }, h('em', {}, t('ui.slider'))));
    const coils = h('div', { class: 'coils' }, h('b', {}, t('knob.wind')), q.coils.map((id, i) => {
      const { m, t: th } = R.spool(id), inside = [reel(id), h('span', {}, `${t('m.' + m)}, ${t('t.' + th)}`)];
      return build ? act('coil-' + i, `spool ${c.coil === id ? 'sel' : ''}`, { 'aria-pressed': String(c.coil === id) }, ...inside) : h('div', { class: `spool ${c.coil === id ? 'sel' : 'off'}` }, ...inside);
    }));
    // Sargı seçimi üstte, bağlantılar altta: kablolar tezgâhın alt kenarından gider, düğmelerin üstünden geçmez.
    return h('div', { class: 'board knob-board' }, coils, h('div', { class: 'posts' }, post('a'), h('div', { class: 'mid' }, body, post('c')), post('b')));
  }

  const board = (S, q) => (q.kind === 'log' ? logBoard(S, q) : q.kind === 'hid' ? hidBoard(S, q) : q.kind === 'seg' ? segBoard(S, q) : knobBoard(S, q));

  // Yanlışın nedeni: çocuğun seçtiği şeyin devrede ne yapacağı söylenir.
  function feedback(q, res, c) {
    if (q.kind === 'log') {
      const vars = { what: t('log.what.' + q.ask), more: t('log.more.' + q.ask) };
      if (res.ok) return t('log.ok.' + q.mode, q.mode === 'err' ? { ...vars, n: q.rows[q.bad].truth } : vars);
      if (q.mode === 'pair') {
        const diff = R.only(q.rows, c.rows);
        return t(diff.includes(q.ask) ? 'log.no.pair' : 'log.no.pairsame', { ...vars, diff: diff.map((k) => t('log.what.' + k)).join(t('seg.why.and')) });
      }
      return t('log.no.' + q.mode, vars);
    }
    if (q.kind === 'hid') {
      if (res.ok) return t('hid.ok.' + q.hide, { value: value(q, q.value) });
      if (res.err === 'E_KANIT') return t('hid.no.proof');
      const guess = lit({ ...q.box, [q.hide]: c.answer });
      return t(guess > res.b ? 'hid.no.brighter' : 'hid.no.dimmer', { value: value(q, c.answer) });
    }
    if (q.kind === 'seg') {
      if (res.ok) {
        // Cümle gerçekten takılan telden kurulur: yedek aynı boydadır, fark kalınlıkta ve/veya metalde.
        const old = q.segs[q.bad], put = q.rack[c.part];
        const why = [put.t !== old.t && R.harder(old, { ...old, t: put.t }) === 1 ? t('seg.why.thick') : null,
          put.m !== old.m && R.harder(old, { ...old, m: put.m }) === 1 ? t('seg.why.metal') : null,
          put.len < old.len ? t('seg.why.short') : null].filter(Boolean);
        return t('seg.ok', { old: lower(wireText(old)), new: lower(wireText(put)), why: why.join(t('seg.why.and')) });
      }
      // Yanlıştan sonra deney lambasının bir hakkı geri gelir: karar kestirmeye kalmaz.
      const back = c.probed.length ? ` ${t('seg.back')}` : '';
      if (res.err === 'E_PARCA') return t('seg.no.part', { wire: lower(wireText(q.rack[c.part])) }) + back;
      const w = q.segs[c.seg];
      const why = w.len <= 2 ? 'short' : w.t === 'kalin' || w.t === 'ckalin' ? 'thick' : w.m === 'bakir' ? 'copper' : 'same';
      return t('seg.no.where.' + why, { n: c.seg + 1, wire: lower(wireText(w)) }) + back;
    }
    if (res.ok) return t('knob.ok.' + q.range);
    if (res.err === 'E_SLIDE') return t('knob.no.slide');
    if (res.err === 'E_TERS') return t('knob.no.end');
    const order = ['bakir.ince', 'demir.ince', 'nikel.ince'];
    return t(order.indexOf(c.coil) < order.indexOf(R.RANGE[q.range]) ? 'knob.no.little' : 'knob.no.much');
  }

  const goal = (q) => (q.kind === 'log' ? t('log.goal.' + q.mode, { what: t('log.what.' + q.ask) }) : q.kind === 'hid' ? t('hid.goal.' + q.hide) : q.kind === 'seg' ? t('seg.goal') : t(`knob.goal.${q.device}.${q.dir}`, { range: t(`knob.range.${q.device}.${q.range}`) }));
  function note(q) {
    if (q.kind === 'hid') return t('hid.note', { value: value(q, q.value) });
    if (q.kind === 'log') return t('log.note.' + q.mode, { what: t('log.what.' + q.ask), more: t('log.more.' + q.ask) });
    if (q.kind === 'seg') return t('seg.note', { wire: lower(wireText(q.segs[q.bad])) });
    return t('knob.note.' + q.range);
  }

  // Kablolar: loş cadde tek yol (pil → dört parça → şalter → lamba → pil); büfede pil → takılı iki bağlantı → şalter → cihaz → pil.
  function wires(S, q, { at, cable, knife, on, bench }) {
    const bat = at('.battery'), sw = at('.go .sw'), cap = at('.lamp.main .cap');
    if (!bat || !sw || !cap) return;
    const sy = sw.y + 6, a = sw.l + 8, b = sw.r - 8, gate = at('.go').l - 5, top = 4, wallL = 6, wallR = bench.r - 6, rw = 12;
    cable([[cap.l + 4, cap.t + 6], [cap.l + 4, top], [wallL, top], [wallL, bat.t - 10], [bat.x, bat.t - 10], [bat.x, bat.t]], on, 0, rw);
    cable([[b, sy], [wallR, sy], [wallR, top], [cap.r - 4, top], [cap.r - 4, cap.t + 6]], on, 0, rw);
    knife(a, b, sy, on);
    if (q.kind === 'seg') {
      const parts = [...document.querySelectorAll('.chain > *')].map((e) => at(e));
      let from = [[bat.r, bat.b - 12], [bat.r + 8, bat.b - 12], [bat.r + 8, parts[0].y]];
      for (const p of parts) { cable([...from, [p.l, p.y]], on, 0, rw); from = [[p.r, p.y]]; }
      cable([...from, [gate, from[0][1]], [gate, sy], [a, sy]], on, 0, rw);
      return;
    }
    const posts = S.cfg.posts.map((p) => at(`.knob-board .term.${p}`)).sort((x, y) => x.x - y.x);
    if (posts[0]) cable([[bat.x, bat.b], [bat.x, bench.b - 5], [posts[0].x, bench.b - 5], [posts[0].x, posts[0].b]], on, 0, rw);
    else cable([[bat.x, bat.b], [bat.x, bat.b + 14]], false);
    if (posts[1]) cable([[posts[1].x, posts[1].b], [posts[1].x, bench.b - 5], [gate, bench.b - 5], [gate, sy], [a, sy]], on, 0, rw);
    else cable([[gate, sy], [a, sy]], false);
  }

  return { scene, board, answers, feedback, goal, note, wires, piece };
};
