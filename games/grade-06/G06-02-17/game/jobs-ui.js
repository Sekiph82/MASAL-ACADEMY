// L12–L17 ve MEB masasının ekranı. Karar jobs.js’tedir; burada yalnız panel, dünyadaki düğmeler ve Ada’nın cümlesi.
window.SINK_JOB_UI = ({ R, t, el, btn, hot, work, lines, grid, spot, flags, keypad, fmt, next, bridge, rerender, mebbox }) => {
  const { fills, total } = window.SINK_JOBS;
  const chip = (s, id, txt, key, on) => { const e = spot(btn(hot, id, txt, 'chip soft' + (on ? ' picked' : '')), key); if (on !== undefined) e.setAttribute('aria-pressed', String(on)); return e; };
  const act = (id, txt, key) => spot(btn(hot, id, txt, 'chip go'), key);
  // Ekrandaki sıra görevden göreve karışır; dizideki sıra cevabı sezdirmez.
  const shuffled = (id, n) => [...Array(n).keys()].map(i => [i, [...id + 'x' + i].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 17)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const ledgerHead = () => ['#', 'm · g', t('span') + ' · cm³', 'V', 'g/cm³', t('cell-place')];
  // Düzeltme adımında yalnız seçilen satır kalır: kısa ekranda tablo tuş takımının üstüne binmesin.
  const ledger = (rows, mark, only) => grid(ledgerHead(), rows.map((r, i) => [[i + 1, r.m, r.before + '→' + r.after, fmt(r.v), fmt(r.d), t(r.place)], mark === i ? 'held' : '']).filter((_, i) => !only || i === mark));
  const nameOf = (q, i) => i < 3 ? q.liquids[i].name : q.beads[i - 3].name;

  // Soru görseli: blob adresi bir kez istenir.
  const pics = {};
  window.SINK_IMAGE_READY = q => pics[q.id]?.state === 'ready';
  function picture(q) {
    let c = pics[q.id];
    if (!c) {
      c = pics[q.id] = { state: 'wait' };
      Promise.resolve(bridge.mebImage?.(q.img)).catch(() => null).then(url => { c.url = url; c.state = url ? 'ready' : 'none'; rerender(); });
    }
    return c;
  }
  function question(q) {
    const c = picture(q);
    mebbox.hidden = false; mebbox.replaceChildren();
    if (c.state === 'ready') { const im = el(mebbox, 'img', ''); im.src = c.url; im.alt = q.source; }
    else el(mebbox, 'p', t(c.state === 'wait' ? 'mebWait' : 'a.mebNone'));
    el(mebbox, 'small', t('mebSource') + ': ' + q.source + (q.solved ? ' · ' + t('mebSolved') : ''));
    return c;
  }

  const steps = {
    tvessel(s, q) {
      lines([[t('object'), q.name], [t('mouth'), q.width + ' cm'], [t('most'), q.max + ' cm³'], [t('coverAt'), q.cover + ' cm³']]);
      el(work, 'h3', t('vesselQ'));
      q.vessels.forEach((v, i) => chip(s, 'vessel-' + i, t('vessel', v), 'vessel' + i));
    },
    twater(s, q) {
      lines([[t('object'), q.name], [t('most'), q.max + ' cm³'], [t('coverAt'), q.cover + ' cm³'], [t('span'), q.vessels[q.vessel].cap + ' cm³', 'sum']]);
      el(work, 'h3', t('waterQ'));
      q.waters.forEach((w, i) => chip(s, 'water-' + i, t('water', { w }), 'water' + i));
    },
    tdip(s, q) {
      lines([[t('object'), q.name], [t('mass'), q.m + ' g'], [t('most'), q.max + ' cm³'], [t('waterIn'), q.waters[q.water] + ' cm³']]);
      ['string', 'rod'].forEach((k, i) => act('dip-' + k, t('dip-' + k), 'dip' + i));
    },
    tread(s, q) {
      lines([[t('waterIn'), q.waters[q.water] + ' cm³'], [t('after'), q.waters[q.water] + q.v + ' cm³', 'sum']]);
      el(work, 'div', '', 'answerline').append(Object.assign(document.createElement('b'), { textContent: t('typeV') + ': ' + (s.input || '…') }));
      keypad();
    },
    arow(s, q) {
      ledger(q.rows);
      el(work, 'p', t('rowQ'), 'state');
      q.rows.forEach((r, i) => chip(s, 'row-' + i, (i + 1) + ' · ' + r.name, 'row' + i));
    },
    acell(s, q) {
      ledger(q.rows, q.row);
      el(work, 'h3', t('cellQ'));
      ['v', 'd', 'place'].forEach((k, i) => chip(s, 'cell-' + k, t('cell-' + k), 'cell' + i));
    },
    afix(s, q) {
      ledger(q.rows, q.row, true);
      el(work, 'h3', t('cell-' + q.cell) + ': ' + t('afixQ'));
      if (q.cell === 'place') return flags();
      el(work, 'div', '', 'answerline').append(Object.assign(document.createElement('b'), { textContent: s.input || '…' }));
      keypad();
    },
    build(s, q) {
      grid([t('crate'), 'g/cm³'], q.table.map(r => [[r.name, fmt(r.d)]]));
      const unit = q.ask === 'v' ? 'cm³' : 'g';
      lines([[t('label'), q.ask === 'v' ? q.material + ' · ' + q.m + ' g · V ' + t('unknown') : q.material + ' · ' + q.v + ' cm³ · m ' + t('unknown')], [t(q.ask === 'v' ? 'loaded' : 'panned'), total(s) + ' ' + unit, 'sum']]);
      q.blocks.forEach((b, i) => chip(s, 'add-' + b, t('add', { n: b }) + ' ' + unit, 'add' + i));
      if ((s.job.blocks || []).length) { chip(s, 'back', t('back1'), 'back0'); act('lift', t('lift'), 'lift0'); }
    },
    fill(s, q) {
      lines(q.liquids.map((x, i) => [x.name, fills(s)[i] + ' cm³']));
      el(work, 'p', t('a.fillLine', { line: q.line }), 'state');
      q.liquids.forEach((x, i) => {
        chip(s, 'fill-' + i, t('fillUp', { name: x.name }), 'cyl' + i);
        if (fills(s)[i] > 0) chip(s, 'drain-' + i, t('drain'), 'drain' + i);
      });
      if (fills(s).every(x => x > 0)) act('weigh', t('weighAll'), 'weigh0');
    },
    erank(s, q) {
      const got = s.job.rank || [];
      grid(['', 'V · cm³', 'm · g'], q.liquids.map((x, i) => [[x.name, q.line, x.m], got.includes(i) ? 'done' : '']));
      lines([0, 1, 2].map(i => [t('pos', { n: i + 1 }) + (i ? '' : ' (' + t('heavy') + ')'), got[i] === undefined ? '…' : q.liquids[got[i]].name]));
      q.liquids.forEach((x, i) => { if (!got.includes(i)) chip(s, 'rank-' + i, x.name, 'cyl' + i); });
      if (got.length) chip(s, 'back', t('take'), 'back0');
    },
    edouble(s, q) {
      const x = q.liquids[q.double];
      grid(['', 'V · cm³', 'm · g'], q.liquids.map(y => [[y.name, y === x ? q.line * 2 : q.line, y === x ? y.m * 2 : y.m], y === x ? 'held' : '']));
      el(work, 'h3', t('doubleQ'));
      [0, 1, 2].forEach(i => chip(s, 'pos-' + i, t('pos', { n: i + 1 }) + (i ? '' : ' · ' + t('heavy')), 'pos' + i));
    },
    bath(s, q) {
      lines([q.a, q.b].map((o, i) => [(i + 1) + '. ' + o.name + ' · ' + o.m + ' g · ' + o.v + ' cm³', t('goal-' + o.goal)]), 'pan thin');
      grid([t('liquid'), 'm · g', 'V · cm³'], q.liquids.map((x, i) => [[String.fromCharCode(65 + i) + ' · ' + x.name, x.m, x.v], s.sel === i ? 'held' : '']));
      q.liquids.forEach((x, i) => chip(s, 'bath-' + i, String.fromCharCode(65 + i) + ' · ' + x.name, 'can' + i, s.sel === i));
      if (s.sel !== null) act('pour', t('pourBath'), 'pour0');
    },
    third(s, q) {
      const l = q.liquids[q.answer];
      lines([[l.name, l.m + ' g · ' + l.v + ' cm³'], ['3. ' + q.c.name, q.c.m + ' g · ' + q.c.v + ' cm³', 'sum']]);
      el(work, 'h3', t('thirdQ'));
      flags();
    },
    order(s, q) {
      const got = s.job.rank || [];
      el(work, 'h3', t('ladder'));
      lines([0, 1, 2, 3, 4].map(i => [t('pos', { n: i + 1 }), got[i] === undefined ? '…' : nameOf(q, got[i])]));
      shuffled(q.id, 5).forEach((i, at) => { if (!got.includes(i)) chip(s, 'item-' + i, nameOf(q, i), 'item' + at); });
      if (got.length) chip(s, 'back', t('take'), 'back0');
      if (got.length === 5) act('send', t('send'), 'send0');
    },
    meb(s, q) {
      const c = question(q);
      el(work, 'h3', t('mebSource'));
      el(work, 'p', q.source + ' · ' + q.topic, 'state');
      if (c.state === 'ready') { const row = el(work, 'div', '', 'abcd'); for (const x of 'ABCD') btn(row, 'meb-' + x, x, '', t('mebNo', { n: x })); }
      btn(work, 'skip', t('mebSkip'), c.state === 'ready' ? '' : 'primary');
    }
  };
  function observe(s, q) {
    if (q.kind === 'tool') lines([[t('object'), q.name], [t('mass'), q.m + ' g'], [t('volume'), q.v + ' cm³'], [t('density'), fmt(q.d) + ' g/cm³', 'sum']]);
    if (q.kind === 'audit') ledger(q.rows.map((r, i) => i === q.row ? { ...r, v: q.v, d: q.d, place: q.result } : r), q.row);
    if (q.kind === 'crane') lines([[t('label'), q.material + ' · ' + q.m + ' g · ' + q.v + ' cm³'], [t('density'), fmt(q.d) + ' g/cm³', 'sum']]);
    if (q.kind === 'equal') grid(['', 'V · cm³', 'm · g', 'g/cm³'], q.order.map(i => { const x = q.liquids[i], two = i === q.double ? 2 : 1; return [[x.name, q.line * two, x.m * two, fmt(x.d)]]; }));
    if (q.kind === 'bath') lines([[q.liquids[q.answer].name, fmt(q.liquids[q.answer].d) + ' g/cm³'], ...[q.a, q.b, q.c].map((o, i) => [(i + 1) + '. ' + o.name, fmt(o.d) + ' g/cm³'])]);
    if (q.kind === 'rank') lines(q.order.map((i, n) => [t('pos', { n: n + 1 }), nameOf(q, i)]));
    if (q.kind === 'meb') { question(q); el(work, 'p', t(s.job.given === q.answer ? 'a.mebRight' : 'a.mebWrong'), s.job.given === q.answer ? 'won' : 'state'); }
    next(s);
  }
  function vars(s, q) {
    if (q.kind === 'tool') { const cap = q.vessels[q.vessel].cap, w = q.waters[s.job.water ?? q.water];
      return { name: q.name, width: q.width, max: q.max, cover: q.cover, need: q.cover + q.max, cap, most: cap - q.max, w, after: w + q.v, v: q.v, m: q.m, d: fmt(q.d) }; }
    if (q.kind === 'audit') { const r = q.rows[q.row]; return { cue: q.cue, badName: r.name, before: r.before, after: r.after, m: r.m }; }
    if (q.kind === 'crane') return { cue: q.cue, material: q.material, d: fmt(q.d), given: q.ask === 'v' ? q.m + ' g' : q.v + ' cm³' };
    if (q.kind === 'equal') return { cue: q.cue, line: q.line, name: q.liquids[q.double].name, m2: q.liquids[q.double].m * 2, list: q.liquids.map(x => x.name + ' ' + x.m + ' g').join(', ') };
    if (q.kind === 'bath') { const l = q.liquids[q.answer]; return { cue: q.cue, name: q.c.name, cm: q.c.m, cv: q.c.v, an: q.a.name, ad: fmt(q.a.d), bn: q.b.name, bd: fmt(q.b.d), ld: fmt(l.d) }; }
    return { cue: q.cue };
  }
  function speech(s, q, hinted) {
    if (s.err) return t(s.err, vars(s, q));
    if (hinted) return t((s.hint < 2 ? 'h.' : 'h2.') + s.step, vars(s, q));
    if (s.step === 'observe') return q.kind === 'meb' ? t(s.job.given === q.answer ? 'a.mebRight' : 'a.mebWrong')
      : t({ tool: 'a.observeTool', audit: 'a.observeAudit', crane: 'a.observeCrane', equal: 'a.observeEqual', bath: 'a.observeBath', rank: 'a.observeRank' }[q.kind], vars(s, q)) + (q.kind === 'tool' ? '' : ' ' + q.why);
    return t('a.' + s.step, vars(s, q));
  }
  return { steps, observe, speech };
};
