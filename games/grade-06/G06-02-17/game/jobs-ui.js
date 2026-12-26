// L12–L17 ve MEB masasının ekranı. Karar jobs.js’tedir; burada yalnız panel, dünyadaki düğmeler ve Ada’nın cümlesi.
const SHORT = ['tvessel', 'twater', 'tdip', 'tpush', 'tread', 'arow', 'acell', 'afix', 'atest', 'build', 'fill', 'erank', 'bath', 'drop', 'drop2'];
window.SINK_JOB_UI = ({ R, legal, t, el, btn, hot, work, lines, grid, spot, flags, keypad, fmt, next, bridge, rerender, mebbox, flat, pin }) => {
  const { fills, total, piece, doubled, beadsOf, fits, boxOf, boxSum, sieveLiquid, nextLiquid, left, layout, planOf, askOf } = window.SINK_JOBS;
  const chip = (s, id, txt, key, on) => { const e = spot(btn(hot, id, txt, 'chip soft' + (on ? ' picked' : '')), key); if (on !== undefined) e.setAttribute('aria-pressed', String(on)); return e; };
  const act = (id, txt, key) => spot(btn(hot, id, txt, 'chip go'), key);
  const ledgerHead = () => ['#', 'm · g', t('span') + ' · cm³', 'V', 'g/cm³', t('cell-place')];
  // Düzeltme adımında yalnız seçilen satır kalır: kısa ekranda tablo tuş takımının üstüne binmesin.
  const ledger = (rows, mark, only) => grid(ledgerHead(), rows.map((r, i) => [[i + 1, r.m, r.before + '→' + r.after, fmt(r.v), fmt(r.d), t(r.place)], mark === i ? 'held' : '']).filter((_, i) => !only || i === mark));

  // Soru görseli: blob adresi bir kez istenir.
  const pics = {};
  // 'wait' yükleniyor · 'ready' görünüyor · 'none' açılamadı · undefined henüz istenmedi (yalnız çözüm yolu hesabı).
  // Oyun site dışında tek başına açıkken görsel hiç gelemez: baştan 'none'.
  window.SINK_IMAGE = q => pics[q.id]?.state || (bridge.embedded ? undefined : 'none');
  function picture(q) {
    let c = pics[q.id];
    if (!c) {
      c = pics[q.id] = { state: 'wait' };
      Promise.resolve(bridge.mebImage?.(q.img)).catch(() => null).then(url => { c.url = url; c.state = url ? 'ready' : 'none'; rerender(); });
      // Cevap hiç gelmezse de “açılamadı” sayılır: çocuk bekleme ekranında kalmaz.
      setTimeout(() => { if (c.state === 'wait') { c.state = 'none'; rerender(); } }, 15000);
    }
    return c;
  }
  function question(q) {
    const c = picture(q);
    mebbox.hidden = false; mebbox.className = ''; mebbox.replaceChildren();
    if (c.state === 'ready') { const im = el(mebbox, 'img', ''); im.onerror = () => { c.state = 'none'; rerender(); }; im.src = c.url; im.alt = q.source; }
    else el(mebbox, 'p', t(c.state === 'wait' ? 'mebWait' : 'a.mebNone'));
    el(mebbox, 'small', t('mebSource') + ': ' + q.source + (q.solved ? ' · ' + t('mebSolved') : ''));
    return c;
  }

  function dropPanel(s, q) {
    const beads = beadsOf(s, q);
    el(work, 'p', t('ringAt', { where: t('rest-' + q.targets[s.step === 'drop' ? 0 : 1]) }), 'state');
    grid([t('liquid'), 'm · g', 'V · cm³'], q.liquids.map(x => [[x.name, x.m, x.v]]));
    grid([t('bead'), 'm · g', 'V · cm³'], beads.map((b, i) => [[b.name, b.m, b.v], (s.job.placed || []).includes(i) ? 'done' : '']));
    beads.forEach((b, i) => { if (!(s.job.placed || []).includes(i)) chip(s, 'bead-' + i, b.name.replace(' boncuk', ''), 'item' + i); });
  }
  // Yeni durum: sıvı ölçüsü ve her cismin kütlesi ile iki silindir okuması verilir; hacim, yoğunluk yazılmaz.
  // Çocuk cismi kavanozun içinde duracağı yüksekliğe koyar ve bırakır; bırakınca gerçek yerine gider.
  function jar(s, q) {
    if (!flat()) { // 3B: kavanoz sahnededir; cisim parmakla oraya sürüklenir ya da yüksekliğe dokunulur
      if (s.job.shown) return;
      const y = window.SINK_SITE.zones;
      for (const p of ['float', 'stay', 'sink']) { const b = pin(btn(hot, 'flag-' + p, t('at-' + p), 'chip soft' + (s.flag === p ? ' picked' : '')), window.SINK_SITE.x - 1.5, y[p], window.SINK_SITE.z); b.setAttribute('aria-label', t('put-' + p)); b.setAttribute('aria-pressed', String(s.flag === p)); }
      return;
    }
    const n = Number(s.step[1]), o = q.objects[n], shown = !!s.job.shown;
    mebbox.hidden = false; mebbox.className = 'jar'; mebbox.replaceChildren();
    el(mebbox, 'p', q.liquid.name, 'jarname');
    const body = el(mebbox, 'div', '', 'jarbody'); body.style.setProperty('--liquid', q.liquid.color);
    for (const p of ['float', 'stay', 'sink']) { const b = btn(body, 'flag-' + p, '', 'zone'); b.setAttribute('aria-label', t('put-' + p)); b.setAttribute('aria-pressed', String(!shown && s.flag === p)); }
    const token = (where, text, css) => el(body, 'span', text, 'token ' + where + ' ' + css);
    if (!shown) token(s.flag || 'hand', o.name, s.flag ? '' : 'wait');
    else {
      const right = s.job.given[n] === o.result;
      if (!right) token(s.job.given[n], t('yourPlace'), 'ghost');
      token(o.result, (right ? '✓ ' : '') + o.name, 'real');
    }
  }
  function sitePanel(s, q) {
    const n = Number(s.step[1]), l = q.liquid;
    lines([[l.name, l.m + ' g · ' + l.v + ' cm³']], 'pan thin');
    grid([t('object'), 'm · g', t('span') + ' · cm³'], q.objects.map((o, i) => [[o.name, o.m, o.before + ' → ' + o.after], i === n ? 'held' : i < n ? 'done' : '']));
    el(work, 'h3', t('siteQ', { name: q.objects[n].name, liquid: l.name }));
    if (s.job.shown) next(s);
    else if (s.flag) btn(work, 'let', t('letGo'), 'primary');
    else el(work, 'p', t('sitePick'), 'state');
    jar(s, q);
  }
  // Silindirin büyütülmüş ölçeği: yeni seviyeyi çocuk çizgilerden okur, sayı yazılmaz.
  function gauge(s, base) {
    const q = piece(s, base), w = q.waters[q.water], floating = q.result === 'float' && s.job.push !== 'rod';
    const level = w + (floating ? q.m : q.v);
    // Pencere yüzlük dilimdir; ortası cevabı sezdirmez.
    const low = Math.floor((w + q.v - 10) / 100) * 100, y = x => 200 - (x - low) * 1.6, ns = 'http://www.w3.org/2000/svg';
    mebbox.hidden = false; mebbox.className = 'gauge'; mebbox.replaceChildren();
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 120 220'); svg.dataset.level = String(level); mebbox.append(svg);
    const add = (tag, a, text) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); if (text !== undefined) e.textContent = text; svg.append(e); return e; };
    add('rect', { x: 34, y: y(level), width: 52, height: Math.max(0, 214 - y(level)), fill: '#37bfe0', opacity: .75 });
    add('path', { d: 'M34 12 V214 H86 V12', fill: 'none', stroke: '#10364b', 'stroke-width': 2 });
    for (let x = low; x <= low + 120; x += 10) { const main = x % 50 === 0; add('line', { x1: 34, x2: main ? 58 : 48, y1: y(x), y2: y(x), stroke: '#10364b', 'stroke-width': main ? 2 : 1 }); if (main) add('text', { x: 92, y: y(x) + 5, 'font-size': 15, fill: '#10364b' }, x); }
    add('text', { x: 34, y: 10, 'font-size': 12, fill: '#10364b' }, 'cm³');
  }

  // L21 donma tezgâhı: çizgiler, ağlar ve göl yerleri sahnenin üstünde; panelde veri ve “dondur”.
  function coldSpots(s, q) {
    const j = s.job;
    const put = (id, text, key, on, label) => { if (!legal(id)) return; const [x, y, z, fx, fy] = window.SINK_JOBS.coldSpot(q, key); const e = at(btn(hot, id, text, 'chip soft' + (on ? ' picked' : '')), x, y, z, fx, fy); e.setAttribute('aria-pressed', String(on)); if (label) e.setAttribute('aria-label', label); };
    if (q.opts) q.opts.forEach((x, i) => put('fill-' + i, x + ' cm³', i, j.pick === i));
    if (q.ask === 'mass') { q.blocks.forEach((b, i) => put('add-' + b, b + ' g', i, false)); put('back', t('coldBack'), q.blocks.length, false); }
    if (q.ask === 'jars') q.jars.forEach((x, i) => put('slot-' + i, t('coldSpoon'), i, (j.on || []).includes(i), x.name + ': ' + t('coldSpoon')));
    if (q.ask === 'nets') q.jars.forEach((x, i) => ['coldUp', 'coldDown'].forEach((k, n) => put('slot-' + (i * 2 + n), t(k), i * 2 + n, j.net?.[i] === n, x.name + ': ' + t(k))));
    if (q.ask === 'lake') [0, 1, 2, 3, 4, 5].forEach(i => put('slot-' + i, t(i < 3 ? 'coldIce' : 'coldFish'), i, i < 3 ? j.ice === i : j.fish === i - 3, t(i < 3 ? 'coldIce' : 'coldFish') + ' ' + t('coldDepth' + i % 3)));
  }
  function coldPanel(s, q) {
    el(work, 'p', t('cold.' + q.ask, q), 'state');
    if (['fill', 'mark', 'melt', 'mass', 'tank'].includes(q.ask)) lines([[t('coldWater'), '1 g/cm³'], [t('coldIceName'), '0,92 g/cm³']], 'pan thin');
    if (q.ask === 'jars' || q.ask === 'nets') grid([t('liquid'), t('coldLiquidD'), t('coldSolidD')], q.jars.map(x => [[x.name, fmt(x.liquid), fmt(x.solid)]]));
    if (q.ask === 'lake') lines([[t('coldWater'), '1 g/cm³'], [t('coldIceName'), '0,92 g/cm³']], 'pan thin');
    if (q.ask === 'mass') lines([[t('coldPan'), (s.job.seen ? s.job.seen.pick : total(s)) + ' g', 'sum']]);
    coldSpots(s, q);
    if (legal('chill')) btn(work, 'chill', t('coldGo'), 'primary'); else el(work, 'p', t('coldHow.' + q.ask), 'state');
  }

  const steps = {
    cold: (s, q) => coldPanel(s, q),
    tvessel(s, q) {
      lines([[t('object'), q.name], [t('mouth'), q.width + ' cm'], [t('most'), q.max + ' cm³']]);
      el(work, 'h3', t('vesselQ'));
      q.vessels.forEach((v, i) => chip(s, 'vessel-' + i, t('vessel', v), 'vessel' + i));
    },
    twater(s, q) {
      lines([[t('object'), q.name], [t('most'), q.max + ' cm³'], [t('coverAt'), q.vessels[q.vessel].cover + ' cm³'], [t('span'), q.vessels[q.vessel].cap + ' cm³', 'sum']]);
      el(work, 'h3', t('waterQ'));
      q.waters.forEach((w, i) => chip(s, 'water-' + i, t('water', { w }), 'water' + i));
    },
    tdip(s, q) {
      lines([[t('object'), q.name], [t('mass'), q.m + ' g'], [t('most'), q.max + ' cm³'], [t('waterIn'), q.waters[q.water] + ' cm³']]);
      act('dip', t('dipIn'), 'dip0');
    },
    tpush(s, base) {
      const q = piece(s, base);
      lines([[t('object'), q.name], [t('mass'), q.m + ' g'], [t('waterIn'), q.waters[q.water] + ' cm³']]);
      ['rod', 'read'].forEach((k, i) => act('push-' + k, t('push-' + k), 'dip' + i));
    },
    tread(s, q) {
      lines([[t('waterIn'), q.waters[q.water] + ' cm³', 'sum']]);
      gauge(s, q);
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
    atest(s, q) {
      const r = q.rows[q.row], said = q.cell === 'place' ? t(s.job.fix) : fmt(s.job.fix) + (q.cell === 'v' ? ' cm³' : ' g/cm³');
      lines([[t('object'), r.name], [t('cell-' + q.cell) + ' · ' + t('written'), said, 'sum']]);
      if (s.job.tested) {
        // Deneme sonucu dünyada da görünür; burada yalnız gözlenen yazılır.
        lines([[t('seen'), q.cell === 'v' ? t('seenV', { a: r.after }) : t(q.cell === 'd' ? 'seen-' + (s.job.fix > q.d ? 'float' : s.job.fix < q.d ? 'sink' : 'stay') : 'seen-not')]], 'pan thin');
        act('redo', t('redo'), 'lift0');
      } else act('test', t('test-' + q.cell), 'lift0');
    },
    build(s, q) {
      grid([t('crate'), 'g/cm³'], q.table.map(r => [[r.name, fmt(r.d)]]));
      const unit = q.ask === 'v' ? 'cm³' : 'g';
      lines([[t('label'), q.ask === 'v' ? q.material + ' · ' + q.m + ' g · V ' + t('unknown') : q.material + ' · ' + q.v + ' cm³ · m ' + t('unknown')], [t(q.ask === 'v' ? 'loaded' : 'panned'), total(s) + ' ' + unit, 'sum']]);
      if (!s.job.lifted) q.blocks.forEach((b, i) => chip(s, 'add-' + b, t('add', { n: b }) + ' ' + unit, 'add' + i));
      if (s.job.lifted) act('unload', t('unload'), 'lift0');
      else if ((s.job.blocks || []).length) { chip(s, 'back', t('back1'), 'back0'); act('lift', t('lift'), 'lift0'); }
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
      const d = doubled(s, q), x = q.liquids[d];
      grid(['', 'V · cm³', 'm · g'], q.liquids.map(y => [[y.name, q.line, y.m], y === x ? 'held' : '']));
      el(work, 'p', t('moreAsk', { name: x.name, line: q.line }), 'state');
      act('more', t('pourMore'), 'weigh0');
    },
    eplace(s, q) {
      const d = doubled(s, q), x = q.liquids[d], others = q.order.filter(i => i !== d);
      grid(['', 'V · cm³', 'm · g'], q.liquids.map((y, i) => [[y.name, i === d ? q.line * 2 : q.line, i === d ? y.m * 2 : y.m], i === d ? 'held' : '']));
      el(work, 'h3', t('doubleQ', { name: x.name }));
      lines([[t('shelf'), others.map(i => q.liquids[i].name).join(' · ')]], 'pan thin');
      [0, 1, 2].forEach(i => chip(s, 'gap-' + i, t('putHere'), 'gap' + i));
    },
    bath(s, q) {
      lines([q.a, q.b].map((o, i) => [(i + 1) + '. ' + o.name + ' · ' + o.m + ' g · ' + o.v + ' cm³', t('goal-' + o.goal)]), 'pan thin');
      grid([t('liquid'), 'm · g', 'V · cm³'], q.liquids.map((x, i) => [[String.fromCharCode(65 + i) + ' · ' + x.name, x.m, x.v], s.sel === i ? 'held' : '']));
      if (s.job.wrong) return void act('empty', t('empty'), 'empty0');
      q.liquids.forEach((x, i) => chip(s, 'bath-' + i, String.fromCharCode(65 + i) + ' · ' + x.name, 'can' + i, s.sel === i));
      if (s.sel !== null) act('pour', t('pourBath'), 'pour0');
    },
    bbuild: (s, q) => boxPanel(s, q),
    bpredict: (s, q) => boxPanel(s, q),
    spick: (s, q) => sievePanel(s, q),
    splan: (s, q) => sievePanel(s, q),
    blabel: (s, q) => boxPanel(s, q),
    sieve: (s, q) => sievePanel(s, q),
    s0: (s, q) => sitePanel(s, q),
    s1: (s, q) => sitePanel(s, q),
    s2: (s, q) => sitePanel(s, q),
    third(s, q) {
      const l = q.liquids[q.answer];
      lines([[l.name, l.m + ' g · ' + l.v + ' cm³'], ['3. ' + q.c.name, q.c.m + ' g · ' + q.c.v + ' cm³', 'sum']]);
      el(work, 'h3', t('thirdQ'));
      flags();
    },
    drop: (s, q) => dropPanel(s, q),
    drop2: (s, q) => dropPanel(s, q),
    meb(s, q) {
      const c = question(q);
      el(work, 'h3', t('mebSource'));
      el(work, 'p', q.source + ' · ' + q.topic, 'state');
      if (c.state === 'ready') { const row = el(work, 'div', '', 'abcd'); for (const x of 'ABCD') btn(row, 'meb-' + x, x, '', t('mebNo', { n: x })); }
      if (legal('skip')) btn(work, 'skip', t('mebSkip'), 'primary'); // yalnız görsel açılamayınca
    }
  };
  // L18–L19: sayılar sahnedeki parçaların, teknelerin ve sürahilerin üstündedir; panel yalnız soruyu ve düğmeleri taşır.
  function at(e, x, y, z, fx, fy) { pin(e, x, y, z); e.flat = [fx, fy]; return e; }
  function boxPanel(s, q) {
    const box = boxOf(s, q), l = q.liquid, goal = () => el(work, 'p', t(q.also ? 'boxGoalTwo' : 'boxGoal-' + q.goal, { liquid: l.name, other: q.also?.liquid.name }), 'state');
    if (s.step === 'bpredict') {
      el(work, 'p', t('boxPredict', { liquid: l.name }), 'state');
      [['float', 2.02, .34], ['stay', 1.46, .48], ['sink', .9, .62]].forEach(([k, y, fy]) => { const e = at(btn(hot, 'flag-' + k, t('at-' + k), 'chip soft' + (s.flag === k ? ' picked' : '')), .02, y, .3, .72, fy); e.setAttribute('aria-pressed', String(s.flag === k)); });
      if (legal('let')) btn(work, 'let', t('lowerBox'), 'primary'); else el(work, 'p', t('predictHow'), 'state');
      return;
    }
    if (s.step === 'blabel') {
      // Yazım tutmazsa: ilk adım (Ada söyler), sonra toplama işlemi, sonra sonuç.
      const rows = [q.base, ...(q.cargo ? [q.cargo] : []), ...box.map(i => q.parts[i])], key = s.job.field ? 'v' : 'm';
      if (s.job.miss > 1) el(work, 'p', rows.map(r => r[key]).join(' + ') + (s.job.miss > 2 ? ' = ' + boxSum(q, box)[key] : ''), 'state');
      el(work, 'div', '', 'answerline').append(Object.assign(document.createElement('b'), { textContent: t(s.job.field ? 'labelV' : 'labelM') + ' ' + (s.input || '…') + (s.job.field ? ' cm³' : ' g') }));
      keypad(); btn(work, 'open', t('openBox'));
      return;
    }
    goal();
    const last = s.job.test;
    if (last) lines([[t('lastTry'), last.m + ' g ÷ ' + last.v + ' cm³ = ' + fmt(last.m / last.v)], [l.name, t(last.r)], ...(q.also ? [[q.also.liquid.name, t(last.r2)]] : [])], 'pan thin');
    q.parts.forEach((p, i) => chip(s, 'part-' + i, p.name, 'part' + i).point[4] = 1);
    // Çıkarma düğmesi modülünün hemen üstünde; komşular üst üste binmesin diye en az .34 ara.
    const groups = layout(q, box), xs = groups.map(g => (g.from + g.to) / 2);
    for (let n = 1; n < xs.length; n++) xs[n] = Math.max(xs[n], xs[n - 1] + .34);
    const shift = xs.length ? (groups.reduce((a, g) => a + (g.from + g.to) / 2, 0) - xs.reduce((a, b) => a + b, 0)) / xs.length : 0;
    groups.forEach((g, n) => { if (!legal('take-' + g.i)) return; const x = xs[n] + shift, e = at(btn(hot, 'take-' + g.i, '−', 'chip soft'), -3 + x, 1.52, -.55, .27 + x * .14, .51); e.dataset.take = ''; e.setAttribute('aria-label', t('takeOut', { name: q.parts[g.i].name })); });
    if (legal('seal')) btn(work, 'seal', t('sealBox'), 'primary'); else el(work, 'p', t(q.oneChange ? (s.job.box ? 'oneDone' : 'oneHow') : q.only === 'remove' ? 'removeHow' : flat() ? 'boxHowFlat' : 'boxHow', { n: q.slots }), 'state');
    if (legal('redo')) btn(work, 'redo', t('redoBox'));
  }
  function sievePanel(s, q) {
    if (s.step === 'spick') {
      el(work, 'p', t('pickAsk', { liquid: askOf(s, q).name }), 'state');
      q.kinds.forEach((k, i) => { const on = (s.job.picked || []).includes(i); chip(s, 'kind-' + i, k.name, 'kind' + i, on).point[4] = 1; });
      btn(work, 'pour', t('pourNow'), 'primary');
      return;
    }
    if (s.step === 'splan') {
      const plan = planOf(s, q);
      el(work, 'p', t('planAsk'), 'state');
      lines(plan.map((li, n) => [t('pourNo', { n: n + 1 }), q.liquids[li].name]), 'pan thin');
      plan.forEach((li, n) => { chip(s, 'step-' + n, (n + 1) + ' · ' + q.liquids[li].name, 'step' + n); });
      btn(work, 'step-ok', t('planOk'));
      return;
    }
    const l = sieveLiquid(s, q), used = s.job.used || [], rest = left(s, q), next = nextLiquid(s, q);
    el(work, 'p', t(q.keep === undefined ? 'sieveGoal' : 'keepGoal', { name: q.keep === undefined ? '' : q.kinds[q.keep].name }), 'state');
    lines([[t('inBucket'), l ? l.name + (s.job.salt ? ' · ' + l.m + ' g / ' + l.v + ' cm³' : '') : t('nothing')], next ? [t('willPour'), next.name + ' · ' + next.m + ' g / ' + next.v + ' cm³'] : [t('leftIn'), rest.map(i => q.kinds[i].name).join(', ')]], 'pan thin');
    if (s.job.full) el(work, 'p', t('saltFull'), 'state');
    if (q.pours) el(work, 'p', t('pourLeft', { n: q.pours - used.length }), 'state');
    q.liquids.forEach((x, i) => { if (legal('jug-' + i)) chip(s, 'jug-' + i, x.name, 'jug' + i, next ? !s.job.next.salt && s.job.next.liq === i : s.job.liq === i && !s.job.salt); });
    if (legal('salt')) chip(s, 'salt', t('addSalt'), 'salt0').point[4] = 1;
    if (next) { // dökmeden önce: yüzecek türler işaretlenir (parçaya ya da adına dokunarak)
      el(work, 'p', t('markAsk'), 'state');
      const row = el(work, 'div', '', 'marks');
      rest.forEach(i => btn(row, 'kind-' + i, q.kinds[i].name, (s.job.mark || []).includes(i) ? 'picked' : '').setAttribute('aria-pressed', String((s.job.mark || []).includes(i))));
      btn(work, 'pour', t('pourNow'), 'primary');
    } else if (legal('skim')) btn(work, 'skim', t('skim'), 'primary'); else el(work, 'p', t(flat() ? 'pourFirstFlat' : 'pourFirst'), 'state');
    btn(work, 'cannot', t('cannot'));
    if (legal('redo')) btn(work, 'redo', t('redoPour'));
  }
  function observe(s, base) {
    const q = base.kind === 'tool' ? piece(s, base) : base;
    if (q.kind === 'site') {
      const rows = q.objects.map((o, i) => [[o.name, o.m + ' ÷ ' + o.v + ' = ' + fmt(o.d), t(o.result), (s.job.given[i] === o.result ? '✓ ' : '✗ ') + t(s.job.given[i])], s.job.given[i] === o.result ? 'done' : 'held']);
      lines([[q.liquid.name, q.liquid.m + ' ÷ ' + q.liquid.v + ' = ' + fmt(q.liquid.d)]], 'pan thin');
      grid([t('object'), 'g/cm³', t('seen'), t('yours')], rows);
    }
    if (q.kind === 'tool') lines([[t('object'), q.name], [t('mass'), q.m + ' g'], [t('volume'), q.v + ' cm³'], [t('density'), fmt(q.d) + ' g/cm³', 'sum']]);
    if (q.kind === 'audit') ledger(q.rows.map((r, i) => i === q.row ? { ...r, v: q.v, d: q.d, place: q.result } : r), q.row);
    if (q.kind === 'crane') lines([[t('label'), q.material + ' · ' + q.m + ' g · ' + q.v + ' cm³'], [t('density'), fmt(q.d) + ' g/cm³', 'sum']]);
    if (q.kind === 'equal') grid(['', 'V · cm³', 'm · g', 'g/cm³'], q.order.map(i => { const x = q.liquids[i], two = i === doubled(s, q) ? 2 : 1; return [[x.name, q.line * two, x.m * two, fmt(x.d)]]; }));
    if (q.kind === 'bath') lines([[q.liquids[q.answer].name, fmt(q.liquids[q.answer].d) + ' g/cm³'], ...[q.a, q.b, q.c].map((o, i) => [(i + 1) + '. ' + o.name, fmt(o.d) + ' g/cm³'])]);
    if (q.kind === 'drop') lines([...q.liquids.map(x => [x.name, fmt(x.d) + ' g/cm³']), ...beadsOf(s, q).map(b => [b.name, fmt(b.d) + ' g/cm³ · ' + t('rest-' + b.rest)])], 'pan thin');
    if (q.kind === 'box') { const o = boxSum(q, boxOf(s, q)); lines([[t('density'), o.m + ' ÷ ' + o.v + ' = ' + fmt(o.m / o.v) + ' g/cm³', 'sum'], ...[q.liquid, ...(q.also ? [q.also.liquid] : [])].map(x => [x.name, x.m + ' ÷ ' + x.v + ' = ' + fmt(x.m / x.v)])]); }
    if (q.kind === 'sieve') grid([t('kind'), 'g ÷ cm³', 'g/cm³'], q.kinds.map(k => [[k.name, k.m + ' ÷ ' + k.v, fmt(k.m / k.v)]]));
    if (q.kind === 'cold') {
      if (q.jars) grid([t('liquid'), t('coldLiquidD'), t('coldSolidD')], q.jars.map(x => [[x.name, fmt(x.liquid), fmt(x.solid)]]));
      else lines([[t('coldWater'), '1 g/cm³'], [t('coldIceName'), '0,92 g/cm³'], ...(q.ask === 'lake' ? [] : [[t(q.ask === 'melt' ? 'coldSameMelt' : 'coldSame'), (q.ask === 'melt' || q.ask === 'mass' ? q.answer : q.water ?? q.answer) + ' g', 'sum']])], 'pan thin');
    }
    if (q.kind === 'meb') { question(q); el(work, 'p', t(s.job.given === q.answer ? 'a.mebRight' : 'a.mebWrong'), s.job.given === q.answer ? 'won' : 'state'); }
    next(s);
  }
  function vars(s, base) {
    const q = base.kind === 'tool' ? piece(s, base) : base;
    if (q.kind === 'site') return { cue: q.cue, liquid: q.liquid.name, good: q.objects.filter((o, i) => (s.job.given || [])[i] === o.result).length };
    if (q.kind === 'tool') { const c = q.vessels[s.job.vessel ?? s.job.tried ?? q.vessel], cap = c.cap, w = q.waters[s.job.water ?? q.water];
      return { name: q.name, width: q.width, max: q.max, cover: c.cover, need: c.cover + q.max, cap, most: cap - q.max, w, after: w + q.v, v: q.v, m: q.m, d: fmt(q.d) }; }
    if (q.kind === 'audit') { const r = q.rows[q.row]; return { cue: q.cue, badName: r.name, before: r.before, after: r.after, m: r.m, got: s.job.fix === undefined ? '' : q.cell === 'place' ? t(s.job.fix) : fmt(s.job.fix) }; }
    if (q.kind === 'crane') return { cue: q.cue, material: q.material, d: fmt(q.d), given: q.ask === 'v' ? q.m + ' g' : q.v + ' cm³' };
    if (q.kind === 'equal') return { cue: q.cue, line: q.line, name: q.liquids[doubled(s, q)].name, m2: q.liquids[doubled(s, q)].m * 2, list: q.liquids.map(x => x.name + ' ' + x.m + ' g').join(', ') };
    if (q.kind === 'bath') { const l = q.liquids[q.answer]; return { cue: q.cue, name: q.c.name, cm: q.c.m, cv: q.c.v, an: q.a.name, ad: fmt(q.a.d), bn: q.b.name, bd: fmt(q.b.d), ld: fmt(l.d) }; }
    if (q.kind === 'drop') return { cue: q.cue, where: t('rest-' + q.targets[s.step === 'drop2' ? 1 : 0]), list: q.liquids.map(x => x.name + ' ' + fmt(x.d)).join(', ') };
    if (q.kind === 'box') { const o = boxSum(q, boxOf(s, q)); return { cue: q.cue, m: o.m, v: o.v, d: fmt(o.m / o.v), liquid: q.liquid.name, ld: fmt(q.liquid.m / q.liquid.v) }; }
    if (q.kind === 'sieve') return { cue: q.cue };
    if (q.kind === 'cold') return { cue: q.cue };
    return { cue: q.cue };
  }
  function speech(s, q, hinted) {
    // Denemede tutmayan değer: hangi hücrenin denendiğine göre ne görüldüğü söylenir.
    if (s.err === 'E_BOX_LABEL' && !hinted) return t(s.job.miss > 1 ? 'E_BOX_LABEL.sum' : 'E_BOX_LABEL', { unit: s.job.field ? 'cm³' : 'g' });
    if (q.kind === 'cold' && !s.err) { if (hinted) return t((s.hint < 2 ? 'h.cold.' : 'h2.cold.') + q.ask, q); if (s.step === 'cold') return q.cue; return q.why; }
    if (s.err === 'E_ICE_LINE' && q.ask === 'melt') return t('E_ICE_LINE.melt');
    if (s.err) return t(s.err === 'E_AUDIT_FIX' ? 'E_AUDIT_FIX.' + q.cell : s.err, vars(s, q));
    if (q.kind === 'box' && s.step === 'blabel' && !hinted) return t('a.blabel');
    if (hinted) return t((s.hint < 2 ? 'h.' : 'h2.') + s.step, vars(s, q));
    if (q.kind === 'site' && s.job.shown) { const o = q.objects[Number(s.step[1])]; return t('a.siteRight', { name: o.name, d: fmt(o.d), ld: fmt(q.liquid.d) }); }
    if (s.step === 'observe') return q.kind === 'meb' ? t(s.job.given === q.answer ? 'a.mebRight' : 'a.mebWrong')
      : t({ tool: 'a.observeTool', audit: 'a.observeAudit', crane: 'a.observeCrane', equal: 'a.observeEqual', bath: 'a.observeBath', drop: 'a.observeDrop', site: 'a.observeSite', box: 'a.observeBox', sieve: q.way === 'spick' ? 'a.observePick' : q.way === 'splan' ? 'a.observePlan' : q.keep !== undefined ? 'a.observeKeep' : s.job.said ? 'a.observeCannot' : 'a.observeSieve' }[q.kind], vars(s, q)) + (q.kind === 'tool' ? '' : ' ' + q.why);
    // Üçüncü görevden sonra yöntem anlatılmaz: yalnız ne isteniyor.
    return t(s.ti >= 2 && SHORT.includes(s.step) ? 's2.' + s.step : 'a.' + s.step, vars(s, q));
  }
  return { steps, observe, speech };
};
