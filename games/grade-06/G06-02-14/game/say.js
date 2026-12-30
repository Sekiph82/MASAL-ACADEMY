// Renk Laboratuvarı cümleleri. Her sonuç cümlesi o görevde gerçekten olanlardan kurulur:
// kartta yazan her şey ekrandaki durum için doğru olmalıdır. DOM yoktur; testte çok tohumla denenir.
(() => {
  'use strict';
  const R = window.GAME_RULES;
  window.RENK_SAY = (t) => {
    const lc = (c) => t('color.' + c), cap = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1), uc = (c) => cap(lc(c));
    const list = (cs) => (cs.length > 2 ? `${cs.slice(0, -1).map(lc).join(', ')}${t('ui.and')}${lc(cs[cs.length - 1])}` : cs.map(lc).join(t('ui.and')));
    const words = (r, task) => { const c = {}; for (const k of ['lamp', 'surface', 'got', 'target', 'want', 'hide', 'colour', 'gap']) { const v = r?.[k] || task?.[k]; if (typeof v === 'string' && R.COLORS[v]) { c[k] = lc(v); c[cap(k)] = uc(v); } } return c; };
    const join = (...s) => s.filter(Boolean).join(' ');

    function goal(k) {
      const w = words(null, k);
      if (k.kind === 'prism') {
        if (k.mode === 'choose') return t('goal.choose.' + k.goal, w);
        const held = list(k.filters);
        return t('goal.prism', { ...w, Lamp: uc(k.lamp), held, gap: lc(k.gap) });
      }
      if (k.kind === 'window') return t('goal.window.' + k.mode);
      if (k.kind === 'camp' && k.not) return t('goal.camp.which.not', { lamp: lc(k.not) });
      if (k.kind === 'camp') return t('goal.camp.' + (['noon', 'dress', 'which'].includes(k.mode) ? k.mode : 'lamp'), { lamp: k.lamp ? lc(k.lamp) : '' });
      if (k.kind === 'test') return t('goal.test.' + k.ask, { thing: t('thing.' + k.thing).toLocaleLowerCase('tr') });
      if (k.kind === 'claim') return t('goal.claim', { claim: t('claim.' + k.claim, { X: uc(k.x), x: lc(k.x) }) });
      if (k.kind === 'race') return t(k.cool ? 'goal.race.cool' : 'goal.race');
      if (k.kind === 'rays' && k.reverse) return t('goal.rays.rev', { a: lc(k.conds[0][0]), va: t('rays.' + k.conds[0][1]), b: lc(k.conds[1][0]), vb: t('rays.' + k.conds[1][1]) });
      if (k.kind === 'path') return t(k.sneak ? 'goal.path.sneak' : k.note ? 'goal.path.note' : k.lamp === 'beyaz' ? 'goal.path.white' : 'goal.path', w);
      if (k.kind === 'lamp') return t(k.hide ? 'goal.lamp.only' : 'goal.lamp', w);
      if (k.kind === 'ice') return t(k.lamp === 'beyaz' ? 'goal.ice.' + k.ask : 'goal.ice.color', w);
      return t('goal.' + k.kind, w);
    }

    // Prizma düzeneğinde ışığın başına gelen: fener ne gönderdi, cam ne geçirdi, ne yandı.
    const path = (lamp, filters) => {
      const out = R.passes(lamp, filters), w = { lamp: lc(lamp), Lamp: uc(lamp), held: list(filters), Held: filters.length ? uc(filters[0]) : '', got: out.length ? list(out) : '' };
      if (!filters.length) return t(out.length === 3 ? 'path.open.white' : 'path.open', w);
      if (!out.length) return t('path.blocked', w);
      return t(lamp === 'beyaz' ? 'path.cut' : 'path.same', w);
    };
    const gapLine = (r) => t('gap.' + r.source, { Gap: uc(r.gap), gap: lc(r.gap) });
    function prism(r, k) {
      if (k.mode === 'choose') {
        const want = r.want.length ? t('want.plank', { want: list(r.want) }) : t('want.none');
        return join(path(r.lamp, r.filters), !r.ok && want);
      }
      if (r.ok) return join(path(r.lamp, r.filters), r.gap && gapLine(r));
      const lead = r.seenOk ? t('lead.where') : t(r.code === 'E_PRISM_ADDS' ? 'lead.adds' : 'lead.planks');
      return join(lead, path(r.lamp, r.filters), r.gap && gapLine(r));
    }

    // Bastığı taşlar: beyaz taşa basıldıysa o da söylenir, basılmadıysa söylenmez.
    const trod = (k) => k.picks.map((c, i) => (c === null ? null : k.rows[i][c])).filter(Boolean);
    function path_ok(r, k) {
      const white = r.lamp !== 'beyaz' && trod(k).includes('beyaz') ? t('ok.path.whitestone', { lamp: lc(r.lamp) }) : '';
      if (k.sneak) return join(k.want.includes('dark') && t('ok.sneak.dark'), k.want.includes('seen') && t('ok.sneak.seen'));
      if (k.note) return join(t('ok.path.note', { lamp: lc(r.lamp) }), r.lamp === 'beyaz' ? t('ok.path.note.white') : t('ok.path.note.tone'), white);
      if (r.lamp === 'beyaz') return join(t('ok.path.white'), k.rows.flat().includes('siyah') && t('ok.path.black'));
      return join(t('ok.path', { lamp: lc(r.lamp) }), white);
    }

    // Vitrin: her kanatta hangi taşların parladığı ve istenen resimden farkı, o anki taşlardan sayılır.
    function windowLines(r, k) {
      return join(t('window.lamp', { Lamp: uc(r.lamp) }), ...k.panes.map((p, i) => {
        const glass = r.glasses[i], lit = p.stones.map((c) => R.through(c, r.lamp, glass) !== 'siyah'), shine = [...new Set(p.stones.filter((c, j) => lit[j]))];
        const more = lit.filter((v, j) => v && !p.shape[j]).length, less = lit.filter((v, j) => !v && p.shape[j]).length;
        const where = t(k.panes.length > 1 ? `vit.pane.${i}` : 'vit.pane'), how = glass === 'yok' ? t('window.noglass') : t('window.glass', { glass: lc(glass) });
        return join(t(shine.length ? 'window.line' : 'window.nothing', { pane: where, how, list: list(shine) }), !r.ok && (more || less ? join(more && t('window.more', { n: more }), less && t('window.less', { n: less })) : p.photo && p.stones.some((c, j) => R.through(c, r.lamp, glass) !== p.photo[j]) ? t('window.diff', { n: p.stones.filter((c, j) => R.through(c, r.lamp, glass) !== p.photo[j]).length }) : t('window.same')));
      }));
    }
    // Yanlışta kart sıradaki bakışı söyler: hangi termometreden başlanacağını ve ne sorulacağını; cevabı değil.
    const next = (r, k) => { if (k.not && r.lamp === k.not) return t('camp.next.not', { lamp: lc(k.not) }); const i = k.items.findIndex((x, j) => R.heat(r.covers[j], r.lamp) !== x.want); return t('camp.next.' + (['dress', 'noon', 'which'].includes(k.mode) ? k.mode : 'lamp'), { thing: t('thing.' + k.items[Math.max(0, i)].thing).toLocaleLowerCase('tr') }); };
    // Kamp: her eşya için örtünün bu fenerde kaç ana rengi soğurduğu ve sonucu yazılır.
    function campLines(r, k) {
      return [t('camp.lit', { Lamp: uc(r.lamp) }), ...k.items.map((item, i) => {
        const cover = r.covers[i], heat = R.heat(cover, r.lamp);
        return t('camp.line', { Thing: t('thing.' + item.thing), color: lc(cover), heat: t('heat.' + heat) }) + (!r.ok && heat !== item.want ? ' ' + t('camp.wanted.' + (k.mode === 'which' ? 'which' : 'want'), { want: t('heat.' + item.want) }) : '');
      }), t('camp.rule'), ...(r.ok ? [] : [next(r, k)])].join('\n');
    }
    const setup = (v) => t('lab.setup', { color: lc(v.c), lamp: lc(v.l), dist: t('lab.' + v.d) });
    function testLines(r) {
      const diff = ['c', 'l', 'd'].filter((k) => r.a[k] !== r.b[k]), want = { ortu: 'c', fener: 'l', uzaklik: 'd' }[r.ask];
      // Adil kurulan deneyde fark çıkmaması da sonuçtur: ne gösterdiği söylenir.
      const fair = () => (R.warmth(r.a) !== R.warmth(r.b) ? t('test.ok', { part: t('part.' + want) }) : t('test.equal.' + r.ask, { lamp: lc(r.a.l), color: uc(r.a.c) }));
      const lead = r.ok ? fair() : diff.length > 1 ? t('test.many', { list: diff.map((k) => t('part.' + k)).join(t('ui.and')) }) : t('test.none', { part: t('part.' + want) });
      const h = (v) => t('warm.' + R.warmth(v) * 2);
      return [t('test.a', { setup: setup(r.a), heat: h(r.a) }), t('test.b', { setup: setup(r.b), heat: h(r.b) }), lead].join('\n');
    }
    function claimLines(r, k) {
      const seenNow = t('claim.seen', { Surface: uc(r.surface), lamp: lc(r.lamp), got: lc(r.got) });
      return [seenNow, t(r.ok ? 'claim.ok' : !r.broke ? 'claim.holds' : 'claim.guess', { guess: lc(r.guess) })].join('\n');
    }
    function raceLines(r, k) {
      const rows = R.ranking(k).map((i, n) => { const v = k.pots[i]; return t('race.line', { n: n + 1, Thing: t('thing.' + v.thing), color: lc(v.cover), lamp: lc(v.lamp), heat: t('heat.' + R.heat(v.cover, v.lamp)) }); });
      return [...rows, t(r.ok ? 'race.ok' : 'race.next')].join('\n');
    }
    function why(S) {
      const r = S.result, k = S.tasks[S.ti], w = words(r, k);
      if (k.kind === 'window') return windowLines(r, k);
      if (k.kind === 'camp') return campLines(r, k);
      if (k.kind === 'test') return testLines(r);
      if (k.kind === 'claim') return claimLines(r, k);
      if (k.kind === 'race') return raceLines(r, k);
      if (k.kind === 'sign') {
        // Her okun başına gelen nedeniyle söylenir; yanlışta ardından tabelanın istediği yazar.
        const line = (row, i, lamp) => t('ok.sign.row', { n: i + 1, lamp: lc(lamp), list: row.arrows.map((a) => t('ok.sign.' + R.signSeen(a, lamp), { a: lc(a), A: uc(a) })).join(' ') });
        if (r.ok) return k.rows.map((row, i) => line(row, i, k.picks[i])).join(' ');
        const row = k.rows[r.row];
        return join(line(row, r.row, r.lamp), t('why.sign', { a: lc(row.arrows[0]), b: lc(row.arrows[1]), wa: t('want.sign.' + row.want[0]), wb: t('want.sign.' + row.want[1]) }));
      }
      if (k.kind === 'clue') {
        if (!r.ok) return t('why.clue', { ...w, n: r.row + 1 });
        return join(t('ok.clue'), ...k.rows.map((row, i) => {
          const black = row.clues.filter(([, v]) => v === 'siyah').map(([c]) => c), lamp = lc(k.picks[i]);
          return black.length ? t('ok.clue.black', { n: i + 1, lamp, list: list(black) }) : t('ok.clue.lit', { n: i + 1, lamp });
        }));
      }
      if (k.kind === 'prism') return prism(r, k);
      if (k.kind === 'path') {
        if (r.hop) return t('ok.hop');
        if (r.ok) return path_ok(r, k);
        if (k.sneak) return t('why.sneak.' + r.want, w);
        return t(r.surface === 'siyah' ? 'why.black' : 'why.keeps', w);
      }
      if (k.kind === 'lamp') {
        if (r.ok) return t(k.hide ? 'ok.lamp.only' : 'ok.lamp.white', w);
        return t(k.hide && r.surface === k.hide ? 'why.lamp.shown' : k.hide ? 'why.lamp.dark' : 'why.lamp.some', w);
      }
      if (k.kind === 'ice') {
        if (r.ok) return t(k.lamp === 'beyaz' ? 'ok.ice.' + k.ask : 'ok.ice.color', w);
        if (k.lamp !== 'beyaz') return t('why.ice.color', w);
        if (k.ask === 'most') return t(r.surface === 'beyaz' ? 'why.ice.white' : 'why.ice.some', w);
        if (k.ask === 'least') return t('why.ice.least', w);
        return t(r.surface === 'siyah' ? 'why.ice.mid.black' : 'why.ice.mid.white', w);
      }
      if (r.ok) return t('ok.rays.' + r.target, w);
      return join(t('why.rays', w), t('need.' + r.target));
    }
    return { goal, why, words, list, lc, uc, path };
  };
})();
