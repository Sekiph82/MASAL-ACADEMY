// Basketbol Koçu (G06-10-02) — pure rules. No DOM, no time, no randomness: the view only reads the state.
// The court is a 900 x 560 board, ERA attacks to the right. Every "right answer" is computed from positions.
(function () {
  'use strict';
  const GAME = 'G06-10-02';
  const PASS_R = 42; // a rival this close to the pass line can cut it
  const PRESS_R = 58; // a spot or a dribble this close to a rival is under pressure
  const FREE_GAP = 90; // fast break: a team-mate with no rival nearer than this is free
  const LID = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const NUM = { p1: '4', p2: '8', p3: '12', p4: '6', p5: '15', r1: '2', r2: '5', r3: '7', r4: '10', r5: '11' };
  const nr = (id) => NUM[id];

  const segGap = (p, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy;
    const t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0;
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
  };
  const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const cutters = (rivals, a, b) => rivals.filter((r) => segGap(r, a, b) < PASS_R);
  const holdersOf = (rivals, spot) => rivals.filter((r) => gap(r, spot) < PRESS_R);
  const nearest = (list, p) => list.reduce((best, q) => (gap(q, p) < gap(best, p) ? q : best));
  // The rivals closest to a pass line, run or spot: these are the right ones to point at.
  function closest(rivals, path, slack = 15) {
    const far = rivals.map((r) => ({ id: r.id, d: path.length === 1 ? gap(r, path[0]) : Math.min(...path.slice(1).map((p, i) => segGap(r, path[i], p))) }));
    const best = Math.min(...far.map((f) => f.d));
    return far.filter((f) => f.d - best <= slack).map((f) => f.id);
  }

  // ---- building blocks of a play ------------------------------------------------------------
  const team = (list) => list.map(([x, y], i) => ({ id: `p${i + 1}`, x, y }));
  const rivals = (list) => list.map(([x, y], i) => ({ id: `r${i + 1}`, x, y }));
  const P = (c, id) => c.players.find((p) => p.id === id);
  const Rv = (c, id) => c.rivals.find((p) => p.id === id);
  const S = (c, id) => c.spots.find((s) => s.id === id);
  const btn = (id, label) => ({ id: `b-${id}`, label });

  // A move is one decision: the child taps one of `options`; `good` are the right ones for these positions.
  const passMove = (c, opts) => ({
    say: opts.say, reach: opts.reach,
    options: c.players.filter((p) => p.id !== c.ball).map((p) => `p-${p.id}`),
    good: c.players.filter((p) => p.id !== c.ball && (!opts.only || opts.only === p.id) && !cutters(c.rivals, P(c, c.ball), p).length).map((p) => `p-${p.id}`),
    wrong(a) {
      const to = P(c, a.slice(2)), from = P(c, c.ball), cut = cutters(c.rivals, from, to)[0];
      if (cut) return { code: opts.code, text: `${nr(cut.id)} numaralı rakip pas yolunun üstünde: topu kapar. Arası boş bir arkadaş seç.`, fx: { type: 'steal', rival: cut.id, x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 } };
      return { code: opts.other || opts.code, text: opts.otherText };
    },
    apply(a, cc) { cc.ball = a.slice(2); },
    ok: opts.ok,
  });
  const spotMove = (c, spots, opts) => ({
    say: opts.say, reach: opts.reach, spots,
    options: spots.map((s) => `s-${s.id}`),
    good: spots.filter((s) => !holdersOf(c.rivals, s).length).map((s) => `s-${s.id}`),
    wrong(a) {
      const s = spots.find((x) => `s-${x.id}` === a), r = nearest(c.rivals, s);
      return { code: opts.code, text: opts.wrong(nr(r.id)), fx: { type: 'press', rival: r.id, x: s.x, y: s.y } };
    },
    apply(a, cc) { const s = spots.find((x) => `s-${x.id}` === a), p = P(cc, opts.mover); p.x = s.x; p.y = s.y; },
    ok: opts.ok,
  });
  // Reason by pointing: the child taps the rival who made the other choice bad.
  const pointMove = (c, path, opts) => ({
    say: opts.say, mark: path,
    options: c.rivals.map((r) => `r-${r.id}`),
    good: closest(c.rivals, path).map((id) => `r-${id}`),
    wrong: () => ({ code: opts.code, text: 'O rakip buraya uzak, bu yolu o kapatmıyor. İşaretli yere en yakın rakibi bul.' }),
    apply() {},
    ok: opts.ok,
  });
  const buttonMove = (buttons, good, opts) => ({
    say: opts.say, reach: opts.reach, buttons,
    options: buttons.map((b) => b.id),
    good,
    wrong: (a) => opts.wrong(a),
    apply(a, cc) { opts.apply?.(a, cc); },
    ok: opts.ok,
  });

  // ---- L01..L11 -----------------------------------------------------------------------------
  const T5 = [[130, 280], [350, 160], [350, 400], [550, 160], [550, 400]];
  const D5 = [[130, 205], [407, 100], [295, 360], [470, 183], [470, 377]];
  const D5B = [[130, 355], [262, 232], [345, 470], [470, 183], [505, 330]]; // other defence: other mates open

  function L01(n) {
    const layout = [
      { d: D5, open: [790, 280], covered: [505, 205] },
      { d: D5B, open: [760, 170], covered: [530, 300] },
    ][n];
    const spots = [{ id: 'a', x: layout.open[0], y: layout.open[1] }, { id: 'b', x: layout.covered[0], y: layout.covered[1] }];
    return {
      court: { players: team(T5), rivals: rivals(layout.d), ball: 'p1' },
      moves: [
        (c) => passMove(c, { say: 'Top 4 numarada. Arası boş bir arkadaşa dokun.', code: 'E_PASS_INTERCEPT', ok: 'Güzel pas!' }),
        (c) => spotMove(c, spots, { say: 'Pası alan şimdi nereye koşsun? Boş yere dokun.', mover: c.ball, code: 'E_MOVE_INTO_COVERAGE', reach: true, wrong: (r) => `Orada ${r} numara bekliyor. Kırmızı halkanın dışındaki yeri seç.`, ok: 'Yer açtın!' }),
        (c) => pointMove(c, [spots[1]], { say: 'Öbür yere neden gitmedik? Orayı tutan rakibe dokun.', code: 'E_PASS_REASON', ok: 'Aynen: orası tutuluydu.' }),
      ],
    };
  }

  // Dribbling: each move offers the next floor spots; only an unpressed, near one is right.
  function dribble(route, traps, far, d, opts) {
    const move = (i) => (c) => {
      const spots = [{ id: 'a', x: route[i][0], y: route[i][1] }, { id: 'b', x: traps[i][0], y: traps[i][1] }, { id: 'c', x: far[i][0], y: far[i][1] }];
      // The order on the floor changes so the right spot is not always the first one.
      const order = [spots[i % 3], spots[(i + 1) % 3], spots[(i + 2) % 3]].map((s, k) => ({ ...s, id: 'abc'[k], near: s.id === 'a' }));
      const from = P(c, c.ball);
      const good = order.filter((s) => gap(from, s) <= 190 && !holdersOf(c.rivals, s).length && !c.rivals.some((r) => segGap(r, from, s) < PASS_R));
      return {
        say: i ? 'Devam: bir adım daha sür.' : opts.say, reach: opts.reach, spots: order,
        options: order.map((s) => `s-${s.id}`),
        good: good.map((s) => `s-${s.id}`),
        wrong(a) {
          const s = order.find((x) => `s-${x.id}` === a);
          if (gap(from, s) > 190) return { code: opts.farCode, text: 'Orası çok uzak: tek seferde oraya süremezsin, topu kaptırırsın. Yakın bir yer seç.' };
          const r = nearest(c.rivals, s);
          return { code: opts.code, text: `${nr(r.id)} numara o yolu tutuyor: topu çalar. Ondan uzak yeri seç.`, fx: { type: 'press', rival: r.id, x: s.x, y: s.y } };
        },
        apply(a, cc) { const s = order.find((x) => `s-${x.id}` === a), p = P(cc, cc.ball); p.x = s.x; p.y = s.y; },
        ok: i === route.length - 1 ? 'Hedefe vardın!' : 'Güzel, top sende.',
      };
    };
    return { court: { players: team(T5), rivals: rivals(d), ball: 'p1' }, moves: route.map((_, i) => move(i)) };
  }

  function L02(n) {
    return [
      () => dribble([[230, 290], [380, 290], [530, 290], [690, 290]], [[182, 208], [330, 370], [490, 200], [720, 200]], [[470, 300], [620, 290], [760, 280], [360, 440]], [[130, 205], [407, 100], [295, 390], [470, 183], [720, 180]], { say: 'Topu potaya doğru sür. Rakip halkasına girme.', reach: true, code: 'E_DRIBBLE_PRESSURE', farCode: 'E_DRIBBLE_DISCONNECTED' }),
      () => dribble([[240, 330], [390, 430], [550, 440], [700, 380]], [[240, 210], [340, 310], [520, 340], [690, 470]], [[520, 470], [680, 440], [760, 300], [330, 470]], [[130, 205], [280, 190], [345, 300], [490, 300], [700, 475]], { say: 'Orta yol kalabalık. Boş tarafı bul ve sür.', reach: true, code: 'E_DRIBBLE_PRESSURE', farCode: 'E_DRIBBLE_DISCONNECTED' }),
    ][n]();
  }

  function L03(n) {
    const play = (k) => {
      const lay = [
        { r: [[240, 330], [390, 430], [550, 440], [700, 380]], t: [[290, 300], [420, 330], [590, 360], [720, 220]], f: [[470, 470], [680, 440], [760, 300], [300, 470]], d: [[130, 205], [340, 320], [470, 340], [630, 330], [760, 190]] },
        { r: [[230, 200], [390, 140], [550, 190], [700, 260]], t: [[260, 300], [420, 230], [570, 270], [720, 140]], f: [[520, 90], [680, 110], [760, 300], [330, 130]], d: [[130, 355], [300, 280], [450, 260], [600, 290], [770, 120]] },
      ][k % 2];
      const base = dribble(lay.r, lay.t, lay.f, lay.d, { say: 'Yeni savunma! Halkalar yok: yolu kendin oku ve sür.', code: 'E_TRANSFER_PRESSURE', farCode: 'E_TRANSFER_DISCONNECTED' });
      base.moves.push((c) => pointMove(c, [{ x: lay.t[1][0], y: lay.t[1][1] }], { say: 'İşaretli yoldan neden gitmedik? Orayı tutan rakibe dokun.', code: 'E_TRANSFER_REASON', ok: 'Doğru okudun.' }));
      return base;
    };
    return [play(n), play(n + 1)];
  }

  function L04(n, phase) {
    const own = phase === 'independent';
    const lay = [
      { d3: [270, 340], good: [310, 370], bad: [310, 270], cut: [430, 280], block: [300, 372] },
      { d3: [300, 350], good: [325, 376], bad: [255, 280], cut: [420, 270], block: [315, 368] },
    ][(n + (own ? 1 : 0)) % 2];
    const d = D5.map((q, i) => (i === 2 ? lay.d3 : q));
    const court = { players: team(T5), rivals: rivals(d), ball: 'p1' };
    const screenSpots = [{ id: 'a', x: lay.good[0], y: lay.good[1] }, { id: 'b', x: lay.bad[0], y: lay.bad[1] }];
    return {
      court,
      moves: [
        (c) => {
          const legal = (s) => segGap(s, Rv(c, 'r3'), P(c, 'p3')) <= 18 && gap(s, Rv(c, 'r3')) >= 30 && gap(s, P(c, 'p3')) >= 30;
          return {
            say: own ? 'Perdeyi sen kur: 8 numara nerede dursun?' : '8 numara perde kuracak: rakip 7 ile 12’nin arasına dokun.', spots: screenSpots,
            options: ['s-a', 's-b'], good: screenSpots.filter(legal).map((s) => `s-${s.id}`),
            wrong: () => ({ code: 'E_SCREEN_ILLEGAL', text: 'Orada dursa 7 numara yanından geçer gider. Perde, rakiple arkadaşının arasında ve sabit durur.' }),
            apply(a, cc) { const s = screenSpots.find((x) => `s-${x.id}` === a); Object.assign(P(cc, 'p2'), { x: s.x, y: s.y }); },
            ok: 'Perde hazır. Kıpırdama 8!',
          };
        },
        (c) => {
          const spots = [{ id: 'c', x: lay.block[0], y: lay.block[1] - 46 }, { id: 'd', x: lay.cut[0], y: lay.cut[1] }];
          return {
            say: '12 numara nereye katsın? Perdenin açtığı boş yere dokun.', spots,
            options: ['s-c', 's-d'], good: spots.filter((s) => !holdersOf(c.rivals, s).length).map((s) => `s-${s.id}`),
            wrong: () => ({ code: 'E_CUT_THROUGH_SCREEN', text: 'O yol 7 numaranın dibinden geçiyor. Perdenin arkasından dolan, boş yere kat.' }),
            apply(a, cc) { const s = spots.find((x) => `s-${x.id}` === a); Object.assign(P(cc, 'p3'), { x: s.x, y: s.y }); },
            ok: 'Kat ettin!',
          };
        },
        (c) => passMove(c, { say: 'Şimdi pas! Kime?', only: 'p3', code: 'E_PASS_COVERED', other: 'E_PASS_COVERED', otherText: 'Perdeyi 12 numara için kurduk: boşa çıkan o. Ona pas ver.', ok: 'Perde, kat, pas: tamam!' }),
      ],
    };
  }

  function L05(n, phase) {
    const own = phase === 'independent';
    const high = (n + (own ? 1 : 0)) % 2; // which window the defender covers
    const spots = [{ id: 'a', x: 660, y: 90 }, { id: 'b', x: 660, y: 215 }];
    const covered = spots[high], free = spots[1 - high];
    const d = [[470, 250], [430, 96], [295, 360], [covered.x, covered.y], [520, 392]];
    const court = { players: team([[280, 280], [550, 160], [350, 400], [430, 300], [560, 420]]), rivals: rivals(d), ball: 'p2' };
    return {
      court,
      moves: [
        (c) => spotMove(c, spots, { say: 'Şut için iki pencere var. 8 numara hangisine gitsin?', mover: 'p2', code: 'E_SHOT_COVERED_WINDOW', reach: !own, wrong: (r) => `O pencerede ${r} numara var: şutun bloklanır. Boş pencereyi seç.`, ok: 'Pencere açık.' }),
        (c) => {
          const shooter = P(c, 'p2'), mates = c.players.filter((p) => p.id !== 'p2' && ['p5', 'p4'].includes(p.id));
          const clear = mates.filter((p) => !cutters(c.rivals, shooter, p).length && !holdersOf(c.rivals, p).length);
          return {
            say: 'Önün boş mu, bak: şut mu, pas mı?', buttons: [btn('shot', 'Şut at')],
            options: ['b-shot', ...mates.map((p) => `p-${p.id}`)],
            good: [...(holdersOf(c.rivals, shooter).length ? [] : ['b-shot']), ...clear.filter(() => holdersOf(c.rivals, shooter).length).map((p) => `p-${p.id}`)],
            wrong: () => ({ code: 'E_SHOT_PASS_BLOCKED', text: 'Senin önün boş! Kapalı bir arkadaşa pas yerine şutu at.' }),
            apply() {},
            ok: 'Pota filesi şıp dedi!',
          };
        },
        (c) => pointMove(c, [covered], { say: `Öbür pencere neden olmazdı? Orayı kapatan rakibe dokun.`, code: 'E_SHOT_REASON', ok: 'Evet, orada blok vardı.' }),
      ],
      finish: free,
    };
  }

  // Court check before the match: find the risk, act on it, say why.
  function L06(n, phase) {
    const own = phase === 'independent';
    const at = [[[285, 160], [640, 390], [470, 450]], [[610, 165], [240, 405], [455, 120]]][(n + (own ? 1 : 0)) % 2];
    const court = {
      players: team([[250, 70], [450, 60], [650, 70]]), rivals: [], ball: null,
      things: [{ id: 'bag', x: at[0][0], y: at[0][1] }, { id: 'water', x: at[1][0], y: at[1][1] }, { id: own ? 'bottle' : 'line', x: at[2][0], y: at[2][1] }],
    };
    const RIGHT = { bag: ['move', 'clear'], water: ['close', 'dry'] };
    const find = (c) => {
      const open = c.things.map((t) => `h-${t.id}`);
      return {
        say: 'Maç öncesi saha turu. Tehlikeli şeye dokun.', options: open, good: open.filter((h) => RIGHT[h.slice(2)]),
        wrong: () => ({ code: 'E_SAFETY_FALSE_ALARM', text: 'Bu kimseyi düşürmez, yerinde kalabilir. Takılma ya da kayma yapan şeyi ara.' }),
        apply(a, cc) { cc.focus = a.slice(2); },
        ok: 'Gördün.',
      };
    };
    const act = (c) => buttonMove([btn('close', 'Silene kadar alanı kapat'), btn('move', 'Sahanın dışına kaldır'), btn('leave', 'Dikkat edip oynayalım')], [`b-${RIGHT[c.focus][0]}`], {
      say: c.focus === 'bag' ? 'Top çantası oyun alanında. Ne yapalım?' : 'Yerde su var. Ne yapalım?',
      wrong: () => ({ code: 'E_SAFETY_ACTION_MISMATCH', text: c.focus === 'bag' ? 'Çanta yerinde kaldıkça biri takılır. Kaldırılabilen eşya sahadan çıkar.' : 'Su yerinde kaldıkça kayan olur; kaldıramazsın, kurulanana kadar orayı kapat.' }),
      ok: 'Tamam.',
    });
    const why = (c) => buttonMove([btn('dry', 'Kayıp düşmeyi önler'), btn('clear', 'Takılıp düşmeyi önler'), btn('nice', 'Saha daha güzel görünür')], [`b-${RIGHT[c.focus][1]}`], {
      say: 'Bunu neden yaptık?',
      wrong: () => ({ code: 'E_SAFETY_REASON', text: c.focus === 'bag' ? 'Çantaya ayak takılır: sebep takılıp düşmeyi önlemek.' : 'Suda ayak kayar: sebep kayıp düşmeyi önlemek.' }),
      apply(a, cc) { cc.things = cc.things.filter((t) => t.id !== cc.focus); cc.focus = null; },
      ok: 'Saha biraz daha güvenli.',
    });
    return { court, moves: [find, act, why, find, act, why] };
  }

  function L07(n, phase) {
    const own = phase === 'independent';
    const k = (n + (own ? 1 : 0)) % 2;
    const d = [[[135, 205], [430, 96], [278, 354], [342, 218], [490, 400]], [[135, 205], [250, 190], [278, 354], [480, 250], [490, 400]]][k];
    const court = { players: team(T5), rivals: rivals(d), ball: 'p1' };
    const planTo = ['p4', 'p2'][k], other = ['p2', 'p4'][k];
    const spots = [{ id: 'a', x: 720, y: [120, 440][k] }, { id: 'b', x: [430, 470][k], y: [120, 200][k] }];
    return {
      court,
      moves: [
        (c) => ({
          say: `Koçun planı: top ${nr(planTo)} numaraya. Planı bozacak rakibe dokun.`, mark: [P(c, 'p1'), P(c, planTo)],
          options: c.rivals.map((r) => `r-${r.id}`), good: cutters(c.rivals, P(c, 'p1'), P(c, planTo)).map((r) => `r-${r.id}`),
          wrong: () => ({ code: 'E_REVIEW_MISLOCATED_BLOCKER', text: 'O rakip pas çizgisine uzak. Sarı çizgiye en yakın rakibi bul.' }),
          apply() {},
          ok: 'Buldun: o pas kesilirdi.',
        }),
        (c) => passMove(c, { say: 'Planı onar: topu kime verelim?', code: 'E_REVIEW_REPAIR_INTERCEPT', ok: 'Bu yol açık.' }),
        (c) => spotMove(c, spots, { say: 'Alan adam nereye koşsun?', mover: c.ball, code: 'E_REVIEW_REPAIR_COVERED_SPACE', wrong: (r) => `${r} numara orayı tutuyor. Boş yere koş.`, ok: 'Onarıldı!' }),
        (c) => buttonMove([btn('blocked', `${nr(cutters(c.rivals, { x: 130, y: 280 }, P(c, planTo))[0].id)} pas çizgisindeydi`), btn('far', `${nr(planTo)} topa çok yakındı`), btn('tired', 'Takım çok yorulmuştu')], ['b-blocked'], {
          say: 'Eski plan neden bozulurdu?',
          wrong: () => ({ code: 'E_REVIEW_REASON', text: 'Sahada gördüğümüz şey: bir rakip pas çizgisinin üstündeydi.' }),
          ok: 'Koç gibi inceledin.',
        }),
        ...(own ? [(c) => ({ ...pointMove(c, [P(c, 'p1'), P(c, other)], { say: 'Bir de ilk dizilişe bak: eski planın yanındaki rakibi göster.', code: 'E_REVIEW_CHOSE_VALID_PLAN', ok: 'Tamam koç!' }) })] : []),
      ],
    };
  }

  function L08(n) {
    const play = (k) => {
      const lay = [
        { d: [[145, 185], [280, 215], [350, 395], [560, 165], [500, 250]], a: [785, 280], b: [520, 300] },
        { d: [[145, 375], [330, 175], [282, 345], [500, 250], [600, 330]], a: [760, 130], b: [520, 275] },
      ][k % 2];
      const spots = [{ id: 'a', x: lay.a[0], y: lay.a[1] }, { id: 'b', x: lay.b[0], y: lay.b[1] }];
      if (k % 2) spots.reverse();
      return {
        court: { players: team([[145, 280], [390, 125], [390, 435], [640, 140], [640, 420]]), rivals: rivals(lay.d), ball: 'p1' },
        moves: [
          (c) => passMove(c, { say: 'Tek başınasın: açık pası bul.', code: 'E_OPEN_SPACE_PASS_BLOCKED', ok: 'Pas ulaştı.' }),
          (c) => spotMove(c, spots, { say: 'Boş kanadı seç: nereye koşsun?', mover: c.ball, code: 'E_OPEN_SPACE_COVERED', wrong: (r) => `${r} numara orayı tutuyor. Boş kanadı seç.`, ok: 'Boş alan senin.' }),
          (c) => pointMove(c, [{ x: lay.b[0], y: lay.b[1] }], { say: 'İşaretli yer neden olmazdı? Kanıtını göster.', code: 'E_OPEN_SPACE_REASON', ok: 'Kanıtın sağlam.' }),
        ],
      };
    };
    return [play(n), play(n + 1)];
  }

  function L09(n) {
    const lay = [
      { p4: [610, 150], d: [[130, 205], [300, 180], [295, 360], [533, 171], [470, 377]], a: [220, 150], b: [720, 120] },
      { p4: [610, 410], d: [[130, 355], [295, 200], [300, 380], [470, 183], [533, 389]], a: [220, 410], b: [720, 440] },
    ][n];
    const spots = [{ id: 'a', x: lay.a[0], y: lay.a[1] }, { id: 'b', x: lay.b[0], y: lay.b[1] }];
    if (n) spots.reverse();
    const court = { players: team([[130, 280], [350, 160], [350, 400], lay.p4, [550, n ? 160 : 400]]), rivals: rivals(lay.d), ball: 'p1' };
    return {
      court,
      moves: [
        (c) => {
          const from = P(c, 'p1');
          return {
            say: '6 numaraya pas kapalı. 6 nereye gelsin ki pas yolu açılsın?', spots, mark: [from, P(c, 'p4')],
            options: ['s-a', 's-b'], good: spots.filter((s) => !cutters(c.rivals, from, s).length && !holdersOf(c.rivals, s).length).map((s) => `s-${s.id}`),
            wrong: (a) => { const s = spots.find((x) => `s-${x.id}` === a), r = cutters(c.rivals, from, s)[0] || nearest(c.rivals, s); return { code: 'E_MOVE_LANE_BLOCKED', text: `Orada da ${nr(r.id)} numara yolda. Topla arandaki çizgi boş kalmalı.`, fx: { type: 'press', rival: r.id, x: s.x, y: s.y } }; },
            apply(a, cc) { const s = spots.find((x) => `s-${x.id}` === a); Object.assign(P(cc, 'p4'), { x: s.x, y: s.y }); },
            ok: 'Yol açıldı!',
          };
        },
        (c) => passMove(c, { say: 'Şimdi pasını ver.', only: 'p4', code: 'E_MOVE_PASS_STILL_BLOCKED', otherText: '6 numara senin için yer değiştirdi: pası ona ver.', ok: 'Hareket et, pası al!' }),
        (c) => pointMove(c, [{ x: lay.p4[0], y: lay.p4[1] }], { say: 'İlk yerinde neden alamıyordu? Onu tutan rakibe dokun.', code: 'E_MOVE_REASON', ok: 'Aynen öyle.' }),
      ],
    };
  }

  // Help defence: wait until a defender leaves their own player to stop the ball, then cut into that space.
  function L10(n, phase) {
    const own = phase === 'independent';
    const flipped = (n + (own ? 1 : 0)) % 2;
    const y = (v) => (flipped ? 560 - v : v);
    const court = own
      ? { players: team([[400, y(280)], [580, y(180)], [330, y(420)]]), rivals: rivals([[340, y(250)], [620, y(230)]]), ball: 'p1' }
      : { players: team([[480, y(280)], [320, y(130)], [320, y(440)], [700, y(180)], [760, y(440)]]), rivals: rivals([[420, y(220)], [310, y(210)], [310, y(360)], [640, y(235)], [690, y(400)]]), ball: 'p1' };
    const helper = own ? 'r2' : 'r4', left = own ? 'p2' : 'p4';
    const target = { id: 'a', x: own ? 600 : 620, y: y(own ? 320 : 350) };
    const helpSpot = own ? [470, y(235)] : [560, y(220)];
    const waitButtons = [btn('wait', 'Topu sür ve bekle'), btn('cut', 'Kat et!')];
    const wrongCut = (code, text) => () => ({ code, text });
    return {
      court,
      moves: [
        () => buttonMove(waitButtons, ['b-wait'], {
          say: own ? 'Yeni diziliş, üçe iki. Ne zaman katacağına sen karar ver.' : 'Savunma henüz yerinde. Ne yapalım?', reach: !own,
          wrong: wrongCut('E_HELP_CUT_EARLY', 'Erken kat ettin: yardımcı daha kendi adamını bırakmadı. Önce topu sür.'),
          apply(a, cc) { P(cc, 'p1').x += 40; Object.assign(Rv(cc, helper), { x: helpSpot[0], y: helpSpot[1] }); },
          ok: 'Bak, biri yardıma geliyor…',
        }),
        (c) => ({
          say: 'Kim adamını bırakıp topa yardıma geldi? Ona dokun.', options: c.rivals.map((r) => `r-${r.id}`), good: [`r-${helper}`],
          wrong: () => ({ code: 'E_HELP_CUE_MISREAD', text: 'O hâlâ kendi adamının yanında. Topa yaklaşan rakibi bul.' }),
          apply() {}, ok: 'Gözün keskin!',
        }),
        () => buttonMove(waitButtons, ['b-cut'], {
          say: 'Yardım geldi! Şimdi?', reach: !own,
          wrong: wrongCut('E_HELP_CUT_LATE', 'Geç kaldın: savunma toparlanır, boşluk kapanır. Yardım geldiği an kat et.'),
          apply(a, cc) { Object.assign(P(cc, left), { x: target.x, y: target.y }); },
          ok: 'Tam zamanında!',
        }),
        (c) => passMove(c, { say: 'Boşluğa kat eden arkadaşını bul.', only: left, code: 'E_HELP_PASS_BLOCKED', otherText: 'Boşluğa kat eden arkadaşın daha iyi durumda. Ona pas ver.', ok: 'Basket yolu açıldı!' }),
        (c) => ({ ...pointMove(c, [P(c, left)], { say: 'Kim geri yetişmek zorunda kaldı? Boş kalan yere en yakın rakibe dokun.', code: 'E_HELP_EVIDENCE_MISREAD', ok: 'Koçluk tamam!' }) }),
        (c) => buttonMove([btn('helped', 'Yardımcı adamını bıraktı'), btn('fast', 'Bizim oyuncu çok hızlıydı'), btn('luck', 'Şansımız yaver gitti')], ['b-helped'], {
          say: 'Bu boşluk neden açıldı?',
          wrong: () => ({ code: 'E_HELP_REASON_REVIEW', text: 'Boşluk, yardımcı savunmacı kendi oyuncusunu bırakınca açıldı.' }),
          ok: 'Takım savunmasını okudun.',
        }),
      ],
    };
  }

  // Fast break, three attackers against two rivals who have run back. Fact: FIBA WABC Coaches Manual Level 1, 2.3.5.
  const FB_SHAPES = [
    { carrier: 'p1', free: 2, bias: 'bottom', start: [[270, 110], [270, 270], [270, 430]], d: [[590, 280], [720, 280]] },
    { carrier: 'p2', free: 0, bias: 'bottom', start: [[240, 120], [330, 280], [250, 440]], d: [[610, 195], [610, 365]] },
    { carrier: 'p4', free: 1, bias: 'bottom', start: [[330, 110], [220, 280], [330, 450]], d: [[590, 250], [725, 320]] },
    { carrier: 'p2', free: 2, bias: 'top', start: [[200, 180], [320, 100], [280, 420]], d: [[600, 285], [735, 240]] },
    { carrier: 'p4', free: 0, bias: 'top', start: [[300, 130], [200, 320], [330, 440]], d: [[620, 170], [600, 390]] },
    { carrier: 'p1', free: 1, bias: 'bottom', start: [[220, 100], [340, 290], [220, 460]], d: [[585, 315], [720, 230]] },
  ];
  const FB_IDS = ['p1', 'p2', 'p4'];
  const LANES = [{ id: 'top', y: 110, label: 'KANAT' }, { id: 'mid', y: 275, label: 'ORTA' }, { id: 'bottom', y: 440, label: 'KANAT' }];
  const CARRY = [220, 340, 450];
  function fbCommit(shape, court) {
    const mates = FB_IDS.filter((id) => id !== shape.carrier), lanes = court.lanes;
    const carrier = P(court, shape.carrier);
    const [a, b] = court.rivals;
    const first = Math.abs(gap(a, carrier) - gap(b, carrier)) < 1 ? court.rivals.find((r) => (r.y < 280) === (shape.bias === 'bottom')) : nearest(court.rivals, carrier);
    const second = court.rivals.find((r) => r !== first);
    const covered = P(court, lanes[shape.carrier] === 'mid' ? mates.find((id) => lanes[id] === shape.bias) ?? mates[0] : mates.find((id) => lanes[id] === 'mid') ?? mates[0]);
    court.stopper = first.id;
    Object.assign(first, { x: carrier.x + 80, y: carrier.y });
    Object.assign(second, { x: covered.x + 50, y: covered.y + (covered.y < 280 ? 25 : -25) });
  }
  const fbOpen = (court) => FB_IDS.filter((id) => id !== court.ball && gap(P(court, id), nearest(court.rivals, P(court, id))) >= FREE_GAP && !cutters(court.rivals, P(court, court.ball), P(court, id)).length);

  function L11(n, phase) {
    const shape = FB_SHAPES[(n + (phase === 'independent' ? 1 : 0)) % FB_SHAPES.length];
    const attackers = FB_IDS.map((id, i) => ({ id, x: shape.start[i][0], y: shape.start[i][1] }));
    const marked = attackers.filter((_, i) => i !== shape.free);
    const court = { players: attackers, rivals: marked.map((a, i) => ({ id: `r${i + 1}`, x: a.x + 85, y: a.y + (a.y < 280 ? 20 : -20) })), ball: shape.carrier, lanes: {} };
    const freeId = attackers[shape.free].id;
    const order = [shape.carrier, ...FB_IDS.filter((id) => id !== shape.carrier)];
    const find = () => ({
      say: 'Topu kazandık! Üç kişiyiz, onlar iki. Boşta kim? Ona dokun.',
      options: order.map((id) => `p-${id}`), good: [`p-${freeId}`],
      wrong: () => ({ code: 'E_FB_FREE_MISSED', text: 'Onun dibinde bir rakip var. Kimsenin yaklaşmadığı arkadaşını bul.' }),
      apply(a, cc) {
        // Both rivals run back to their half; the three attackers line up at the start.
        cc.rivals.forEach((r, i) => Object.assign(r, { x: shape.d[i][0], y: shape.d[i][1] }));
        order.forEach((id, i) => Object.assign(P(cc, id), { x: 110, y: [150, 280, 410][i] }));
      },
      ok: `Evet, ${nr(freeId)} numara boştu!`,
    });
    const lane = (i) => (c) => {
      const used = Object.values(c.lanes), id = order[i];
      return {
        say: `Yayılalım: ${nr(id)} numarayı bir koridora sürükle ya da koridora dokun.`, who: id,
        spots: LANES.map((l) => ({ id: l.id, x: 330, y: l.y, label: l.label, lane: true })),
        options: LANES.map((l) => `s-${l.id}`), good: LANES.filter((l) => !used.includes(l.id)).map((l) => `s-${l.id}`),
        wrong: (a) => ({ code: 'E_FB_SAME_LANE', text: 'Aynı koridorda iki kişi olursa tek rakip ikisini birden tutar. Boş koridoru seç.', fx: { type: 'press', rival: 'r1', x: 370, y: LANES.find((l) => `s-${l.id}` === a).y } }),
        apply(a, cc) {
          const l = LANES.find((x) => `s-${x.id}` === a);
          cc.lanes[id] = l.id;
          Object.assign(P(cc, id), { x: i ? 330 : CARRY[0], y: l.y });
        },
        ok: i === 2 ? 'Üç koridor, üç kişi. Güzel yayıldık!' : 'Güzel.',
      };
    };
    const drive = (at) => (c) => {
      const committed = at === 2, open = committed ? fbOpen(c) : [];
      const mates = FB_IDS.filter((id) => id !== c.ball);
      return {
        say: committed ? 'Bir rakip sana geldi! Kim boş kaldı?' : at ? 'İlerledik. Savunma henüz bekliyor.' : 'Topu sen sürüyorsun. Rakip sana gelene kadar sür, sonra pas.', reach: phase !== 'independent',
        buttons: [btn('advance', 'Topu sür ➜'), btn('shot', 'Şut at')],
        options: ['b-advance', 'b-shot', ...mates.map((id) => `p-${id}`)],
        good: committed ? open.map((id) => `p-${id}`) : ['b-advance'],
        wrong(a) {
          const carrier = P(c, c.ball);
          if (a === 'b-shot') return { code: 'E_FB_FORCED_SHOT', text: 'Zorlama şut: önünde rakip var, bloklanır. Boştaki arkadaşın daha iyi bir fırsat.', fx: { type: 'block', rival: c.stopper || nearest(c.rivals, carrier).id, x: carrier.x + 60, y: carrier.y } };
          if (a === 'b-advance') return { code: 'E_FB_PASS_LATE', text: 'Geç kaldık: rakip yetişti ve topu aldı. Sana adım attığı an pas ver.', fx: { type: 'steal', rival: c.stopper, x: carrier.x + 50, y: carrier.y } };
          const to = P(c, a.slice(2)), cut = { x: (carrier.x + to.x) / 2, y: (carrier.y + to.y) / 2 };
          return { code: committed ? 'E_FB_COVERED_MATE' : 'E_FB_PASS_EARLY', text: committed ? 'O arkadaşını geride kalan rakip tutuyor, pası kapar. Yanı boş olanı bul.' : 'Erken pas: rakip henüz sana gelmedi, pas yoluna yetişir. Önce topu sür.', fx: { type: 'steal', rival: nearest(c.rivals, cut).id, ...cut } };
        },
        apply(a, cc) {
          if (a !== 'b-advance') { cc.ball = a.slice(2); return; }
          const x = CARRY[at + 1];
          FB_IDS.forEach((id) => { P(cc, id).x = id === cc.ball ? x : x + 110; });
          if (at === 1) fbCommit(shape, cc);
        },
        ok: committed ? 'Tam zamanında pas!' : '',
      };
    };
    const finish = () => buttonMove([btn('finish', 'Turnikeyle bitir')], ['b-finish'], {
      say: 'Boştasın! Turnikeyi at!', wrong: () => ({ code: 'E_FB_PASS_LATE', text: '' }),
      apply(a, cc) { Object.assign(P(cc, cc.ball), { x: 750, y: 300 }); },
      ok: 'SAYI!',
    });
    return { court, moves: [find, lane(0), lane(1), lane(2), drive(0), drive(1), drive(2), finish] };
  }

  // ---- levels and the one path through them -------------------------------------------------
  const DEFS = [
    { title: 'Bir pas, bir boşluk', phase: 'guided', phases: ['guided'], make: L01, rule: 'K1', errors: ['E_PASS_INTERCEPT', 'E_MOVE_INTO_COVERAGE', 'E_PASS_REASON'] },
    { title: 'Baskıyı okuyup topu sür', phase: 'guided', phases: ['guided'], make: L02, rule: 'K2', errors: ['E_DRIBBLE_PRESSURE', 'E_DRIBBLE_DISCONNECTED'] },
    { title: 'Yeni savunmaya göre yol kur', phase: 'independent', phases: ['independent'], make: L03, rule: 'K2', errors: ['E_TRANSFER_PRESSURE', 'E_TRANSFER_DISCONNECTED', 'E_TRANSFER_REASON'] },
    { title: 'Perde, kat, pas', phase: 'guided', phases: ['guided', 'independent'], make: L04, rule: 'K3', errors: ['E_SCREEN_ILLEGAL', 'E_CUT_THROUGH_SCREEN', 'E_PASS_COVERED'] },
    { title: 'Şut penceresini oku', phase: 'guided', phases: ['guided', 'independent'], make: L05, rule: 'K4', errors: ['E_SHOT_COVERED_WINDOW', 'E_SHOT_PASS_BLOCKED', 'E_SHOT_REASON'] },
    { title: 'Maç öncesi saha turu', phase: 'guided', phases: ['guided', 'independent'], make: L06, rule: 'K5', errors: ['E_SAFETY_FALSE_ALARM', 'E_SAFETY_ACTION_MISMATCH', 'E_SAFETY_REASON'] },
    { title: 'Planı incele ve onar', phase: 'guided', phases: ['guided', 'independent'], make: L07, rule: 'K6', errors: ['E_REVIEW_CHOSE_VALID_PLAN', 'E_REVIEW_MISLOCATED_BLOCKER', 'E_REVIEW_REPAIR_INTERCEPT', 'E_REVIEW_REPAIR_COVERED_SPACE', 'E_REVIEW_REASON'] },
    { title: 'Açık kanadı bul', phase: 'independent', phases: ['independent'], make: L08, rule: 'K1', errors: ['E_OPEN_SPACE_PASS_BLOCKED', 'E_OPEN_SPACE_COVERED', 'E_OPEN_SPACE_REASON'] },
    { title: 'Hareketle pas yolu aç', phase: 'guided', phases: ['guided'], make: L09, rule: 'K1', errors: ['E_MOVE_LANE_BLOCKED', 'E_MOVE_PASS_STILL_BLOCKED', 'E_MOVE_REASON'] },
    { title: 'Yardım savunmasını zamanla', phase: 'guided', phases: ['guided', 'independent'], make: L10, rule: 'K7', errors: ['E_HELP_CUE_MISREAD', 'E_HELP_CUT_EARLY', 'E_HELP_CUT_LATE', 'E_HELP_PASS_BLOCKED', 'E_HELP_EVIDENCE_MISREAD', 'E_HELP_REASON_REVIEW'] },
    { title: 'Hızlı hücum: 3’e 2', phase: 'guided', phases: ['guided', 'independent'], make: L11, rule: 'K8', errors: ['E_FB_FREE_MISSED', 'E_FB_SAME_LANE', 'E_FB_PASS_EARLY', 'E_FB_PASS_LATE', 'E_FB_FORCED_SHOT', 'E_FB_COVERED_MATE'] },
  ];
  const LEVELS = DEFS.map((d, i) => ({ id: LID(i + 1), title: d.title, phase: d.phase, errors: d.errors }));
  const STEPS = DEFS.flatMap((d, li) => d.phases.map((phase) => ({ li, levelId: LID(li + 1), phase })));
  const HALF = STEPS.findIndex((s) => s.li === 6);
  const ERROR_TO_LEVEL = Object.fromEntries(DEFS.flatMap((d, i) => d.errors.map((code) => [code, LID(i + 1)])));
  Object.assign(ERROR_TO_LEVEL, { E_TRANSFER_PRESSURE: LID(2), E_TRANSFER_DISCONNECTED: LID(2) });

  // The plays (tasks) of one step. Variant: another layout first, then also mirrored top-bottom.
  function plays(si, v) {
    const { li, phase } = STEPS[si], d = DEFS[li];
    const made = d.make(li === 10 ? v % FB_SHAPES.length : v % 2, phase);
    const list = Array.isArray(made) ? made : [made];
    // Levels that already flip their own layouts stay; the others also mirror on every second pair of repeats.
    const flip = li === 10 ? v % 2 === 1 : Math.floor(v / 2) % 2 === 1;
    return list.map((play) => (flip ? mirrored(play) : play));
  }
  const my = (p) => ({ ...p, y: 560 - p.y });
  function mirrored(play) {
    const c = play.court;
    return {
      court: { ...c, players: c.players.map(my), rivals: c.rivals.map(my), ...(c.things ? { things: c.things.map(my) } : {}) },
      // Moves are written in the unmirrored court; the view mirrors what it draws.
      moves: play.moves,
      mirror: true,
    };
  }

  const copy = (c) => ({ ...c, players: c.players.map((p) => ({ ...p })), rivals: c.rivals.map((p) => ({ ...p })), ...(c.things ? { things: c.things.map((t) => ({ ...t })) } : {}), ...(c.lanes ? { lanes: { ...c.lanes } } : {}) });
  const flipCourt = (c) => mirrored({ court: c, moves: [] }).court;
  // The court before move `k` of task `t`, replayed from the start with the picks made so far.
  function scene(st) {
    const play = plays(st.si, st.v)[st.t];
    let court = copy(play.mirror ? flipCourt(play.court) : play.court); // rules always think unmirrored
    for (let i = 0; i < st.picks.length; i += 1) play.moves[i](court).apply(st.picks[i], court);
    const move = st.picks.length < play.moves.length && !st.over ? play.moves[st.picks.length](court) : null;
    return { court, move, mirror: !!play.mirror, tasks: plays(st.si, st.v).length };
  }
  const shown = (p, mirror) => (mirror ? { ...p, y: 560 - p.y } : p);
  // What the view draws: the court as seen, and the current decision.
  function view(st) {
    const { court, move, mirror, tasks } = scene(st);
    const m = (p) => shown(p, mirror);
    const turn = move?.buttons ? (st.si + st.v + st.t) % move.buttons.length : 0;
    return {
      players: court.players.map((p) => ({ ...m(p), number: nr(p.id) })), rivals: court.rivals.map((p) => ({ ...m(p), number: nr(p.id) })),
      ball: court.ball, things: (court.things || []).map(m), focus: court.focus || null, lanes: court.lanes || null,
      spots: (move?.spots || []).map(m), buttons: move?.buttons ? [...move.buttons.slice(turn), ...move.buttons.slice(0, turn)] : [], mark: (move?.mark || []).map(m), reach: !!move?.reach || st.helped,
      who: move?.who || null, say: move?.say || '', options: move?.options || [], mirror, tasks,
      fx: st.fx ? { ...st.fx, ...(st.fx.x !== undefined ? m(st.fx) : {}) } : null,
    };
  }

  const stepOf = (st) => STEPS[st.si];
  const levelOf = (st) => LEVELS[stepOf(st).li];
  const taskId = (st) => `${levelOf(st).id}-${stepOf(st).phase}-T${st.t + 1}-v${st.v}`;
  const emit = (st, type, payload) => st.events.push({ type, payload: { levelId: levelOf(st).id, ...payload } });

  const blank = () => ({ game: GAME, ver: 2, si: 0, v: 0, t: 0, picks: [], over: false, dirty: false, helped: false, clean: 0, started: false, finished: false, unlocked: 0, completed: {}, mastered: {}, again: {}, us: 0, them: 0, fx: null, seq: 0, msg: { text: '', tone: 'info' }, events: [] });
  function init(seed) {
    const st = blank();
    st.base = Math.abs(Math.floor(seed)) % 2;
    st.v = st.base;
    return st;
  }
  function openStep(st, si, v) {
    Object.assign(st, { si, v, t: 0, picks: [], over: false, dirty: false, helped: false, clean: 0, fx: null });
    st.msg = { text: '', tone: 'info' };
    st.unlocked = Math.max(st.unlocked, STEPS[si].li);
    if (si === HALF) st.msg = { text: `Devre arası! Skor ${st.us}-${st.them}. Sular içildi, ayakkabı bağlandı.`, tone: 'info' };
    emit(st, 'level_started', { phase: STEPS[si].phase });
  }

  function actions(st) {
    if (st.finished) return [];
    let ids;
    if (!st.started) ids = ['start'];
    else if (st.over) ids = ['next'];
    else ids = scene(st).move.options;
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), ...(st.started && !st.over ? [{ id: 'hint', type: 'hint' }] : []), { id: 'coach', idle: true }];
  }

  function apply(st, a) {
    st.events = [];
    const id = a.id;
    if (id === 'coach') return;
    st.seq += 1;
    if (id === 'start') { st.started = true; openStep(st, st.si, st.v); return; }
    if (id === 'hint') { if (!st.helped) { st.helped = true; st.dirty = true; emit(st, 'hint_used', { taskId: taskId(st), hintLevel: 1 }); } st.msg = { text: `İpucu: kırmızı halkalar rakiplerin yetişebildiği yer. ${scene(st).move.say}`, tone: 'info' }; st.fx = null; return; }
    if (id === 'next') { advance(st); return; }
    const { move, tasks } = scene(st);
    const good = move.good.includes(id);
    emit(st, 'attempt', { taskId: taskId(st), stepId: `s${st.picks.length + 1}`, correct: good, errorCode: good ? null : move.wrong(id).code, hintLevel: st.helped ? 1 : 0, response: id });
    if (!good) {
      const w = move.wrong(id);
      st.dirty = true;
      st.again[stepOf(st).li] = st.v - st.base + 1; // a later fresh look at this level shows another layout
      st.msg = { text: w.text, tone: 'error' };
      st.fx = w.fx ? { ...w.fx, n: st.seq } : { type: 'no', target: id, n: st.seq };
      if (w.fx && (w.fx.type === 'steal' || w.fx.type === 'block')) st.them += 2;
      return;
    }
    st.picks.push(id);
    st.fx = { type: 'ok', from: id, n: st.seq, ...(id === 'b-finish' || id === 'b-shot' ? { type: 'basket' } : {}) };
    if (move.ok) st.msg = { text: move.ok, tone: 'success' };
    else st.msg = { text: '', tone: 'info' };
    const total = plays(st.si, st.v)[st.t].moves.length;
    if (st.picks.length < total) return;
    // One play is over.
    if (!st.dirty) st.clean += 1;
    if (st.t + 1 < tasks) {
      st.t += 1; st.picks = []; st.dirty = false;
      st.msg = { text: `${move.ok} Şimdi ikinci durum: savunma yer değiştirdi.`, tone: 'success' };
      return;
    }
    finishStep(st, tasks);
  }

  function finishStep(st, tasks) {
    st.over = true;
    const lv = levelOf(st), phase = stepOf(st).phase;
    const repeat = st.clean < tasks;
    if (stepOf(st).li < 10 || st.fx.type !== 'basket') st.fx = { type: 'basket', n: st.seq, quick: true };
    st.us += 2 * st.clean;
    if (phase === 'guided') emit(st, 'tutorial_completed', {});
    emit(st, 'level_completed', { phase, tasksTotal: tasks, tasksCorrect: tasks, tasksIndependentCorrect: phase === 'independent' ? st.clean : 0 });
    if (!repeat) {
      st.mastered[lv.id] = true;
      const list = st.completed[lv.id] || [];
      if (!list.includes(phase)) st.completed[lv.id] = [...list, phase];
    }
    st.repeat = repeat;
    const last = st.si === STEPS.length - 1;
    st.msg = {
      text: repeat ? `${st.msg.text} Bir de hatasız deneyelim: aynı fikir, başka diziliş.` : last ? `MAÇ BİTTİ! Skor ${st.us}-${st.them}.` : `SAYI! ${st.msg.text} Skor ${st.us}-${st.them}.`,
      tone: 'success',
    };
    if (last && !repeat) st.events.push({ type: 'game_completed', payload: { levelsCompleted: Object.keys(st.completed).length, levelsTotal: LEVELS.length } });
  }

  function advance(st) {
    if (st.repeat) { openStep(st, st.si, st.v + 1); st.repeat = false; return; }
    if (st.si === STEPS.length - 1) { st.finished = true; st.fx = null; return; }
    openStep(st, st.si + 1, st.base);
  }

  function goodActions(st) {
    if (st.finished) return new Set();
    if (!st.started) return new Set(['start']);
    if (st.over) return new Set(['next']);
    return new Set(scene(st).move.good);
  }
  function tags(st, a) {
    if (!st.started || st.over || st.finished || ['coach', 'hint'].includes(a.id)) return [];
    const { move } = scene(st);
    if (!move.options.includes(a.id)) return [];
    return [`${DEFS[stepOf(st).li].rule}:${move.good.includes(a.id) ? 'follow' : 'violate'}`];
  }
  function jumpTo(st, li) {
    const si = STEPS.findIndex((s) => s.li === li);
    if (si < 0) return false;
    st.started = true; st.finished = false;
    openStep(st, si, st.base + (st.again[li] || 0));
    st.events = [];
    return true;
  }
  function solve(state) {
    const st = JSON.parse(JSON.stringify(state)), out = [];
    while (!st.finished && out.length < 600) { const id = [...goodActions(st)][0]; out.push(id); apply(st, { id }); }
    return out;
  }
  const progress = (st) => (st.finished ? 1 : (st.si + (st.over ? 1 : st.picks.length / 12)) / STEPS.length);

  // Saves made by the first live build (version 1: levelId, phase, stage, completedLevelIds).
  // Everything before the saved step counts as finished; the saved step starts again.
  function migrate(old) {
    if (!old || old.gameId !== GAME || old.version !== 1) return null;
    let si = STEPS.findIndex((s) => s.levelId === old.levelId && s.phase === old.phase);
    if (si < 0) si = STEPS.findIndex((s) => s.levelId === old.levelId);
    if (si < 0) return null;
    const st = init(1);
    const ids = Array.isArray(old.completedLevelIds) ? old.completedLevelIds : [];
    const finished = old.stage === 'complete';
    const at = finished ? si + 1 : si;
    STEPS.forEach((s, i) => {
      if (i >= at && !ids.includes(s.levelId)) return;
      const list = st.completed[s.levelId] || [];
      if (!list.includes(s.phase)) st.completed[s.levelId] = [...list, s.phase];
    });
    st.si = Math.min(at, STEPS.length - 1);
    st.unlocked = STEPS[st.si].li;
    st.us = 2 * Math.min(at, STEPS.length);
    st.started = false;
    return st;
  }
  const cleanNickname = (raw) => {
    const name = typeof raw === 'string' ? raw.trim().replace(/\s+/gu, ' ') : '';
    return name.length <= 24 && /^[\p{L}\p{M}]+(?:[ '’\-][\p{L}\p{M}]+)*$/u.test(name) ? name : '';
  };

  (typeof window === 'undefined' ? globalThis : window).GAME_RULES = {
    LEVELS, STEPS, ERROR_TO_LEVEL, LANES, NUM, PASS_R, PRESS_R, FREE_GAP_DRAW: FREE_GAP, FB_SHAPES, HALF,
    init, actions, apply, goodActions, tags, jumpTo, solve, view, migrate, cleanNickname, plays, scene,
    restorable: (s) => !!s && s.game === GAME && s.ver === 2 && !!STEPS[s.si] && Array.isArray(s.picks),
    status: (st) => (st.finished ? 'won' : 'playing'),
    progress,
    phase: (st) => (st ? `L${String(stepOf(st).li + 1).padStart(2, '0')}` : 'L01'),
    level: (st) => levelOf(st),
    step: (st) => ({ kind: st.over ? 'over' : scene(st).move?.options[0]?.[0] || 'start' }),
  };
})();
