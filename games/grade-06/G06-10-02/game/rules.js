// Basketbol Koçu (G06-10-02) — pure rules. No DOM, no time, no randomness: the view only reads the state.
// The court is a 900 x 560 board, ERA attacks to the right. Every "right answer" is computed from positions.
(function () {
  'use strict';
  const GAME = 'G06-10-02';
  const PASS_R = 42; // a rival this close to the pass line can cut it
  const PRESS_R = 58; // a spot or a dribble this close to a rival is under pressure
  const FREE_GAP = 90; // fast break: a team-mate with no rival nearer than this is free
  const LID = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const NUM = { p1: '4', p2: '8', p3: '12', p4: '6', p5: '15', r1: '2', r2: '5', r3: '7', r4: '10', r5: '11', p6: '9', p7: '14' };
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
        say: 'İkinci yarıdan önce saha turu. Tehlikeli şeye dokun.', options: open, good: open.filter((h) => RIGHT[h.slice(2)]),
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

  // L03: keep your body between the ball and the rival — choose the hand before every few steps.
  // Facts: WABC Level 1 2.4.1 "Protecting the ball"; FIBA terminology "control dribble".
  function L03(n) {
    const play = (k) => {
      const sides = [[-1, 1, -1], [1, -1, 1], [1, 1, -1], [-1, -1, 1]][k % 4]; // where the rival stands: -1 far side, +1 near side
      const court = { players: team([[200, 280], [180, 80], [300, 500]]), rivals: rivals([[255, 280 + sides[0] * 55], [640, 280 - sides[0] * 130]]), ball: 'p1', fixed: true };
      const move = (i) => (c) => {
        const h = P(c, 'p1');
        const spots = [{ id: 'a', x: h.x - 85, y: h.y - 66, label: 'Sol el' }, { id: 'b', x: h.x - 85, y: h.y + 66, label: 'Sağ el' }];
        const good = sides[i] < 0 ? 'b' : 'a';
        return {
          say: i ? 'Rakip yer değiştirdi. Top hangi elinde kalsın?' : 'Rakip yanına geldi. Topu hangi elinle süreceksin? O yana dokun.',
          spots, cam: { type: 'near', x: h.x + 20, y: 280 }, options: ['s-a', 's-b'], good: [`s-${good}`],
          wrong: () => ({ code: 'E_TRANSFER_PRESSURE', text: 'Top rakibin olduğu yanda kaldı: uzanıp alır. Gövden topla rakibin arasında olsun.', fx: { type: 'steal', rival: 'r1', x: h.x + 10, y: h.y + sides[i] * 45 } }),
          apply(a, cc) {
            const p = P(cc, 'p1');
            p.hand = good === 'a' ? -1 : 1; // the ball bounces on this side
            p.x += 140;
            Object.assign(Rv(cc, 'r1'), { x: p.x + 55, y: 280 + (sides[i + 1] ?? sides[i]) * 55 });
          },
          ok: i === 2 ? 'Topu koruyarak geçtin!' : 'Gövden kalkan oldu.',
        };
      };
      return { court, moves: [move(0), move(1), move(2), (c) => pointMove(c, [{ x: P(c, 'p1').x, y: P(c, 'p1').y }], { say: 'Elini değiştirmeseydin topu en kolay kim alırdı? Ona dokun.', code: 'E_TRANSFER_REASON', ok: 'Evet: dibindeki rakip.' })] };
    };
    return [play(n), play(n + 1)];
  }

  // L05: pick the open window, then bank the lay-up. Target on the board: FIBA Europe terminology, "layup".
  function L05(n, phase) {
    const own = phase === 'independent';
    const high = (n + (own ? 1 : 0)) % 2; // which window the defender covers
    const windows = [{ id: 'a', x: 690, y: 180 }, { id: 'b', x: 690, y: 380 }];
    const covered = windows[high], free = windows[1 - high];
    const side = free.y < 280 ? -1 : 1;
    const court = { players: team([[280, 280], [550, 140], [350, 420]]), rivals: rivals([[470, 250], [covered.x, covered.y], [420, 470]]), ball: 'p2', wideHoop: true };
    return {
      court,
      moves: [
        (c) => spotMove(c, windows, { say: 'Turnike için iki yol var. 8 numara hangisinden girsin?', mover: 'p2', code: 'E_SHOT_COVERED_WINDOW', reach: !own, wrong: (r) => `O yolda ${r} numara var: şutun bloklanır. Boş yolu seç.`, ok: 'Yol açık.' }),
        () => {
          const near = { x: 834, y: 280 + side * 10, h: 3.55 }, across = { x: 834, y: 280 - side * 10, h: 3.55 }, low = { x: 832, y: 280, h: 3.12 };
          const spots = (own ? [across, low, near] : [low, near, across]).map((s, i) => ({ ...s, id: 'abc'[i], board: true }));
          const good = spots.find((s) => s.y === near.y && s.h === near.h).id;
          return {
            say: own ? 'Panoda nişan al.' : 'Panoyu kullan: kendi tarafındaki küçük karenin üst köşesine nişan al.',
            spots, cam: { type: 'hoop' }, options: spots.map((s) => `s-${s.id}`), good: [`s-${good}`],
            wrong: (a) => ({ code: 'E_SHOT_AIM', text: spots.find((s) => `s-${s.id}` === a).h < 3.4 ? 'Alçak nişan: top çembere çarpıp geri döner. Karenin üst köşesini hedefle.' : 'Karşı köşe: top çemberin öbür yanına kaçar. Geldiğin taraftaki üst köşeyi seç.', fx: { type: 'miss', x: 834, y: spots.find((s) => `s-${s.id}` === a).y, h: spots.find((s) => `s-${s.id}` === a).h } }),
            apply() {},
            ok: 'Panodan file! Pota filesi şıp dedi.',
          };
        },
      ],
    };
  }

  // L07: watch the coach's plan like a film and stop it where it breaks.
  function L07(n, phase) {
    const own = phase === 'independent';
    const k = (n + (own ? 2 : 0)) % 3; // the step that does not work
    const blocker = [[245, 222], [432, 160], [590, 268]][k];
    const d = [[150, 160], blocker, [330, 350], [560, 420], [480, 80]];
    const court = { players: team([[130, 280], [350, 160], [300, 430], [650, 300], [600, 470]]), rivals: rivals(d), ball: 'p1' };
    const plan = [
      { to: 'p2', label: '1. adım: 4’ten 8’e pas.', path: (c) => [P(c, 'p1'), P(c, 'p2')], run(c) { c.ball = 'p2'; } },
      { to: null, label: '2. adım: 8 topu ileri sürüyor.', path: (c) => [P(c, 'p2'), { x: 520, y: 200 }], run(c) { Object.assign(P(c, 'p2'), { x: 520, y: 200 }); } },
      { to: 'p4', label: '3. adım: 8’den 6’ya pas.', path: (c) => [P(c, 'p2'), P(c, 'p4')], run(c) { c.ball = 'p4'; } },
    ];
    const film = (i) => () => buttonMove([btn('go', 'Devam ▶'), btn('stop', 'Dur! ✋')], [i === k ? 'b-stop' : 'b-go'], {
      say: `${i ? '' : 'Koçun planını film gibi izle; bozulduğu adımda durdur. '}${plan[i].label}`,
      wrong: () => (i === k
        ? { code: 'E_REVIEW_REPAIR_INTERCEPT', text: 'Devam dedin ama sarı yolun üstünde bir rakip var: topu kapar. Burada durdurmalıydın.' }
        : { code: 'E_REVIEW_CHOSE_VALID_PLAN', text: 'Bu adımın yolu boş, sarı çizgiye yakın rakip yok. Filme devam et.' }),
      apply(a, cc) { if (a === 'b-go') plan[i].run(cc); },
      ok: i === k ? 'Stop! Doğru yerde durdurdun.' : 'Buraya kadar plan sağlam.',
    });
    const moves = [];
    for (let i = 0; i <= k; i += 1) moves.push((c) => ({ ...film(i)(c), mark: plan[i].path(c) }));
    moves.push((c) => pointMove(c, plan[k].path(c), { say: 'Bu adımı kim bozuyor? Ona dokun.', code: 'E_REVIEW_MISLOCATED_BLOCKER', ok: 'Buldun.' }));
    return { court, moves };
  }

  // L08: switch the side with a chain of safe passes to the far wing.
  const CHAINS = [
    { p: [[200, 450], [250, 250], [430, 380], [440, 150], [640, 90]], r: [[345, 250], [330, 75], [520, 250], [560, 430], [290, 130]] },
    { p: [[220, 110], [280, 320], [460, 190], [480, 420], [660, 470]], r: [[360, 300], [350, 490], [560, 310], [580, 130], [330, 420]] },
  ];
  const clear = (c, a, b) => !cutters(c.rivals, a, b).length;
  function chainOk(c, from, seen) {
    if (from === 'p5') return true;
    return c.players.some((p) => !seen.includes(p.id) && clear(c, P(c, from), p) && chainOk(c, p.id, [...seen, p.id]));
  }
  function L08(n) {
    const play = (k) => {
      const lay = CHAINS[k % 2];
      const court = { players: team(lay.p), rivals: rivals(lay.r), ball: 'p1', seen: ['p1'] };
      const move = (i) => (c) => {
        const open = c.players.filter((p) => !c.seen.includes(p.id));
        return {
          say: i ? 'Devam: sıradaki pas kime?' : 'Topu öbür kanattaki 15 numaraya ulaştır. Doğrudan yol kapalı: pasları sırayla seç.',
          mark: [P(c, 'p5')], options: open.map((p) => `p-${p.id}`),
          good: open.filter((p) => clear(c, P(c, c.ball), p) && chainOk(c, p.id, [...c.seen, p.id])).map((p) => `p-${p.id}`),
          wrong(a) {
            const to = P(c, a.slice(2)), from = P(c, c.ball), cut = cutters(c.rivals, from, to)[0];
            if (cut) return { code: 'E_OPEN_SPACE_PASS_BLOCKED', text: `${nr(cut.id)} numara bu pasın yolunda. Arası boş birini seç.`, fx: { type: 'steal', rival: cut.id, x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 } };
            return { code: 'E_OPEN_SPACE_COVERED', text: `Pas gider ama ${nr(to.id)} numaradan 15’e yol çıkmaz: top orada sıkışır. Bir sonraki pası da düşün.` };
          },
          apply(a, cc) { cc.ball = a.slice(2); cc.seen = [...cc.seen, cc.ball]; },
          ok: i === 2 ? 'Top öbür kanatta: savunma yetişemedi!' : 'Güzel pas.',
        };
      };
      return { court, moves: [move(0), move(1), move(2)] };
    };
    return [play(n), play(n + 1)];
  }

  // L12: against a zone, put a player in the gap, pull two defenders in, pass out. WABC Level 2, 2.4 offence against zone.
  function L12(n) {
    const court = { players: team([[430, 280], [620, 80], [500, 120], [700, 478], [390, 440]]).map((p) => (p.id === 'p3' ? { ...p, x: 520, y: 130 } : p)), rivals: rivals([[560, 200], [540, 330], [725, 140], [722, 282], [720, 425]]), ball: 'p1' };
    const spots = [{ id: 'a', x: 575, y: 215 }, { id: 'b', x: 642, y: 240 }, { id: 'c', x: 706, y: 300 }];
    if (n % 2) spots.reverse();
    const collapse = (first) => (c) => ({
      say: first ? '12 numara topu aldı, savunma ona kapanıyor. Adım atan İKİ rakibe sırayla dokun.' : 'Bir rakip daha geldi. O kim?',
      options: c.rivals.map((r) => `r-${r.id}`).filter((id) => !(c.tapped || []).includes(id)), good: ['r-r1', 'r-r4'].filter((id) => !(c.tapped || []).includes(id)),
      wrong: () => ({ code: 'E_ZONE_COLLAPSE', text: 'O kendi bölgesinde kaldı. Topun dibine gelen rakibi göster.' }),
      apply(a, cc) { cc.tapped = [...(cc.tapped || []), a]; },
      ok: first ? 'Biri bu.' : 'İki kişi tek oyuncuya: başka yerde biri boş kaldı.',
    });
    return {
      court,
      moves: [
        (c) => spotMove(c, spots, { say: 'Yıldızlar alan savunması yapıyor: herkes bir bölgeyi bekliyor. 12 numarayı iki savunmacının ARASINA gönder.', mover: 'p3', code: 'E_ZONE_GAP', wrong: (r) => `Orada ${r} numaranın bölgesine girdin, dibinde. İki rakibin ortasındaki boşluğu bul.`, ok: 'Aralıktasın.' }),
        (c) => ({ ...passMove(c, { say: 'Topu aralıktaki arkadaşına ver.', only: 'p3', code: 'E_ZONE_PASS', otherText: 'Planımız ortadan delmek: pası aralıktaki 12 numaraya ver.', ok: 'Top ortada!' }), apply(a, cc) { cc.ball = a.slice(2); Object.assign(Rv(cc, 'r1'), { x: 592, y: 214 }); Object.assign(Rv(cc, 'r4'), { x: 694, y: 262 }); } }),
        collapse(true),
        collapse(false),
        (c) => {
          const from = P(c, c.ball), mates = c.players.filter((p) => p.id !== c.ball);
          const free = mates.filter((p) => !holdersOf(c.rivals, p).length && !cutters(c.rivals, from, p).length && p.x > 560);
          return {
            say: 'Şimdi topu dışarı çıkar: kimin önü boş ve potaya yakın?', options: mates.map((p) => `p-${p.id}`), good: free.map((p) => `p-${p.id}`),
            wrong: () => ({ code: 'E_ZONE_KICK', text: 'Onun yanında rakip var, yolu kapalı ya da potadan uzak. Kapanan savunmacının boş bıraktığı arkadaşını bul.' }),
            apply(a, cc) { cc.ball = a.slice(2); },
            ok: 'Alan savunması çözüldü!',
          };
        },
      ],
    };
  }

  // L13: we defend. Stay between your player and our basket. WABC Level 1, 1.2.1 "Defending player with the ball".
  const OUR_HOOP = { x: 80, y: 280 };
  function L13(n) {
    const play = (k) => {
      const track = [[[520, 130], [420, 400], [300, 180]], [[500, 420], [430, 150], [280, 360]], [[560, 280], [380, 120], [330, 420]]][k % 3];
      const court = { players: team([[track[0][0] + 20, track[0][1] + (track[0][1] > 280 ? -90 : 90)]]), rivals: rivals([track[0]]), ball: 'r1', hoop: -1, wideHoop: true };
      const move = (i) => (c) => {
        const r = Rv(c, 'r1');
        const dx = OUR_HOOP.x - r.x, dy = OUR_HOOP.y - r.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
        const at = (a, b) => ({ x: Math.round(r.x + ux * a - uy * b), y: Math.round(r.y + uy * a + ux * b) });
        const between = at(75, 0), behind = at(-80, 0), beside = at(0, 85 * (i % 2 ? 1 : -1));
        const list = [behind, between, beside];
        const order = [list[(i + k) % 3], list[(i + k + 1) % 3], list[(i + k + 2) % 3]].map((s, j) => ({ ...s, id: 'abc'[j] }));
        const good = order.find((s) => s.x === between.x && s.y === between.y).id;
        return {
          say: i ? 'Rakip yer değiştirdi. Şimdi nerede durursun?' : 'Bu sefer savunmadayız. Toplu rakibi tutan 4 numarayı yerleştir.',
          spots: order, options: order.map((s) => `s-${s.id}`), good: [`s-${good}`],
          wrong: (a) => ({ code: 'E_DEF_BETWEEN', text: a === `s-${order.find((s) => s.x === behind.x && s.y === behind.y).id}` ? 'Rakibin arkasında kaldın: potamızın yolu açık. Rakiple potamızın arasına gir.' : 'Yanında durursan yanından geçer. Rakiple potamızın arasına gir.', fx: { type: 'press', rival: 'r1', x: r.x + ux * 130, y: r.y + uy * 130 } }),
          apply(a, cc) {
            const s = order.find((x) => `s-${x.id}` === a);
            Object.assign(P(cc, 'p1'), { x: s.x, y: s.y });
            if (track[i + 1]) Object.assign(Rv(cc, 'r1'), { x: track[i + 1][0], y: track[i + 1][1] });
          },
          ok: i === 2 ? 'Rakip geçemedi, süre doldu: top bizim!' : 'Tam arada.',
        };
      };
      return { court, moves: [move(0), move(1), move(2)] };
    };
    return [play(n), play(n + 1)];
  }

  // L14: the dribble has ended — pivot, do not travel, do not dribble again. FIBA rules 2024, art. 24.2 and 25.
  function L14(n) {
    const first = n % 2; // which foot touched first: 0 left, 1 right
    const side = n % 4 < 2 ? 1 : -1; // where the rival presses from
    const court = { players: team([[430, 280], [330, 280 - side * 130], [560, 280 + side * 120]]), rivals: rivals([[470, 280 + side * 55], [505, 280 + side * 95]]), ball: 'p1', fixed: true };
    const names = ['sol', 'sağ'];
    return {
      court,
      moves: [
        (c) => {
          const h = P(c, 'p1');
          const spots = [{ id: 'a', x: h.x - 95, y: h.y - 32, label: 'Sol ayak' }, { id: 'b', x: h.x - 95, y: h.y + 30, label: 'Sağ ayak' }];
          return {
            say: `Top sürmeni bitirip sıçradın: önce ${names[first]} ayağın yere indi, sonra öbürü. Hangi ayağını kaldırıp oynatabilirsin?`,
            spots, cam: { type: 'near', x: h.x, y: h.y }, options: ['s-a', 's-b'], good: [first ? 's-a' : 's-b'],
            wrong: () => ({ code: 'E_PIVOT_FOOT', text: `İlk inen ${names[first]} ayak sabit ayaktır: onu kaldırırsan hatalı yürüme olur.`, fx: { type: 'whistle' } }),
            apply() {}, ok: 'Doğru: sabit ayak yerde kalır.',
          };
        },
        (c) => {
          const h = P(c, 'p1');
          const spots = [{ x: h.x - 55, y: h.y - side * 55, label: 'Geriye', ok: true }, { x: h.x + 60, y: h.y + side * 40, label: 'Rakibe' }].map((s, i, all) => ({ ...(first ? all[1 - i] : s), id: 'ab'[i] }));
          return {
            say: 'Serbest ayağınla nereye adım atarsın ki topu koruyasın?', spots, cam: { type: 'near', x: h.x, y: h.y },
            options: ['s-a', 's-b'], good: [`s-${spots.find((s) => s.ok).id}`],
            wrong: () => ({ code: 'E_PIVOT_DIRECTION', text: 'Rakibe doğru döndün: top elinin ucunda kaldı. Adımını rakipten uzağa at, gövden arada kalsın.', fx: { type: 'steal', rival: 'r1', x: h.x + 20, y: h.y + side * 20 } }),
            apply(a, cc) { Object.assign(P(cc, 'p1'), { x: h.x - 18, y: h.y - side * 18 }); }, ok: 'Sabit ayak üstünde döndün.',
          };
        },
        (c) => {
          const from = P(c, 'p1'), mates = c.players.filter((p) => p.id !== 'p1');
          return {
            say: 'Sırada ne var? Top sürmen bitti.', buttons: [btn('dribble', 'Tekrar sür')], options: ['b-dribble', ...mates.map((p) => `p-${p.id}`)],
            good: mates.filter((p) => !cutters(c.rivals, from, p).length).map((p) => `p-${p.id}`),
            wrong: (a) => (a === 'b-dribble'
              ? { code: 'E_PIVOT_PASS', text: 'Sürmeyi bitirip yeniden sürersen çift sürme hatası olur. Pas ver ya da şut at.', fx: { type: 'whistle' } }
              : { code: 'E_PIVOT_PASS', text: 'O pasın yolunda rakip var. Arası boş arkadaşını seç.' }),
            apply(a, cc) { cc.ball = a.slice(2); }, ok: 'Hatasız: döndün ve pasını verdin.',
          };
        },
      ],
    };
  }

  // L15: you hold the whistle — foul or clean? Then fair play. FIBA rules 2024, art. 33 (contact) and 36.1.2 (fair play).
  const CALLS = {
    push: { foul: true, say: '7 numara, 8 numarayı elleriyle itti.', why: 'İtmek, rakibin hareketini engelleyen temastır: fauldür.', rival: [478, 292], pose: 'trip', arms: 'advantage' },
    hold: { foul: true, say: '7 numara, koşan 8’in formasından tutuyor.', why: 'Tutmak rakibin hareket serbestliğini kısıtlar: fauldür.', rival: [398, 292], pose: 'run', arms: 'advantage' },
    clean: { foul: false, say: '7 numara yerinde, dik duruyor; 8 numara yanından geçti. Temas yok.', why: 'Temas yok, rakip kendi yerinde duruyor: oyun sürer.', rival: [535, 345], pose: 'run', arms: 'idle' },
  };
  function L15(n) {
    const order = [['push', 'clean', 'hold'], ['clean', 'hold', 'clean'], ['hold', 'push', 'clean'], ['clean', 'push', 'clean']][n % 4];
    const scene = (cc, i) => {
      const k = CALLS[order[i]];
      Object.assign(P(cc, 'p2'), { x: 440, y: 280, pose: k.pose });
      Object.assign(Rv(cc, 'r3'), { x: k.rival[0], y: k.rival[1], pose: k.arms });
      cc.ball = 'p2'; cc.scene = i;
    };
    const court = { players: [{ id: 'p2', x: 440, y: 280 }, { id: 'p1', x: 260, y: 160 }], rivals: [{ id: 'r3', x: 520, y: 370 }, { id: 'r4', x: 640, y: 180 }], ball: 'p2', cam: { type: 'near', x: 440, y: 290 } };
    scene(court, 0);
    const moves = [];
    order.forEach((key, i) => {
      const k = CALLS[key];
      moves.push(() => buttonMove([btn('foul', 'Düdük: faul!'), btn('play', 'Devam: temiz')], [k.foul ? 'b-foul' : 'b-play'], {
        say: `Hakem sensin. ${k.say}`,
        wrong: () => ({ code: 'E_REF_CALL', text: k.why, fx: { type: 'whistle' } }),
        apply(a, cc) { if (!k.foul && order[i + 1]) scene(cc, i + 1); },
        ok: k.why,
      }));
      if (!k.foul) return;
      moves.push((c) => ({
        say: 'Faul kimin? O oyuncuya dokun.', options: ['r-r3', 'r-r4', 'p-p1'], good: ['r-r3'],
        wrong: () => ({ code: 'E_REF_WHO', text: 'Temasa kim sebep olduysa faul onundur.' }), apply() {}, ok: 'Faul yazıldı.',
      }));
      moves.push((c) => ({
        say: 'Adil oyun zamanı: kimin yanına gidip elini uzatırsın?', options: ['p-p2', 'r-r4', 'p-p1'], good: ['p-p2'],
        wrong: () => ({ code: 'E_REF_HELP', text: 'Temastan etkilenen oyuncu yardım bekliyor. Önce ona bak.' }),
        apply(a, cc) { P(cc, 'p2').pose = 'cheer'; if (order[i + 1]) scene(cc, i + 1); }, ok: 'Elini uzattın, maç dostça sürüyor.',
      }));
    });
    return { court, moves };
  }

  // L16: box out, grab the rebound, start the break. WABC Level 1, 1.2.4 "Blocking out".
  function L16(n) {
    const play = (k) => {
      const lay = [
        { r: [[220, 170], [250, 390], [360, 280]], p: [[190, 215], [215, 345], [300, 250]], land: 1, out: [500, 40] },
        { r: [[190, 130], [320, 330], [230, 430]], p: [[200, 190], [270, 290], [190, 380]], land: 0, out: [380, 500] },
        { r: [[330, 180], [200, 330], [310, 400]], p: [[270, 200], [180, 260], [250, 380]], land: 2, out: [600, 45] },
      ][k % 3];
      const court = { players: [...team(lay.p), { id: 'p4', x: lay.out[0], y: lay.out[1] }], rivals: rivals(lay.r), ball: null, hoop: -1, wideHoop: true };
      const ids = ['p1', 'p2', 'p3'];
      const match = (i) => (c) => {
        const me = P(c, ids[i]), mine = nearest(c.rivals, me);
        return {
          say: i ? `Peki ${nr(ids[i])} numara kimi tutacak?` : `Rakip şut attı! Herkes bir rakibi arkasında tutacak. ${nr(ids[i])} numara kimi tutsun?`,
          who: ids[i], options: c.rivals.map((r) => `r-${r.id}`), good: [`r-${mine.id}`],
          wrong: () => ({ code: 'E_REBOUND_MATCH', text: 'O rakip uzakta: oraya koşana kadar top düşer. Herkes kendi yanındaki rakibi tutsun.' }),
          apply(a, cc) { const r = nearest(cc.rivals, P(cc, ids[i])); Object.assign(P(cc, ids[i]), { x: r.x - 58, y: r.y + (280 - r.y) * 0.12 }); },
          ok: 'Arkasında tutuyor.',
        };
      };
      const winner = ids[lay.land];
      return {
        court,
        moves: [
          match(0), match(1), match(2),
          (c) => ({
            say: 'Top çemberden sekti: sarı halkaya düşüyor! En yakın oyuncumuza dokun.', mark: [{ x: P(c, winner).x - 30, y: P(c, winner).y }],
            options: ids.map((id) => `p-${id}`), good: [`p-${winner}`],
            wrong: () => ({ code: 'E_REBOUND_BALL', text: 'O uzakta kaldı. Topun düştüğü yere en yakın arkadaşını seç.' }),
            apply(a, cc) { cc.ball = winner; }, ok: 'Ribaund bizde!',
          }),
          (c) => passMove(c, { say: 'Hızlı çık: ileride boş bekleyen arkadaşına uzun pas ver.', only: 'p4', code: 'E_REBOUND_BALL', otherText: 'O hâlâ potanın altında, rakiplerin arasında. İleride boş bekleyene bak.', ok: 'Savunmadan hücuma!' }),
        ],
      };
    };
    return [play(n), play(n + 1)];
  }

  // L17: time-out talk. What the captain says changes the team. FIBA rules 2024, art. 36.1 (conduct, fair play).
  function L17(n) {
    const talks = [
      { who: 'p2', say: '8 numara şutu kaçırdı, başı önde.', good: 'Olsun, sıradaki girer.', bad: ['Nasıl kaçırırsın onu, yine yaktın bizi!', 'Bir daha sana pas yok.'] },
      { who: 'p4', say: '6 numara hakemin kararına kızdı.', good: 'Karar verildi, savunmaya dönelim.', bad: ['Git hakeme bağır, belki kararını değiştirir.', 'Hakem hep bize karşı.'] },
      { who: 'p1', say: '4 numara yorulduğunu söylüyor.', good: 'İyi ki söyledin, koça haber verelim.', bad: ['Dayan.', 'Yorulduysan bir daha sahaya hiç çıkma o zaman.'] },
      { who: 'p3', say: '12 numara hiç pas alamadığına üzülüyor.', good: 'Boşa çık, gözüm sende.', bad: ['Pas istiyorsan gidip topu kendin kapacaksın.', 'Sana pas vermek riskli.'] },
    ];
    const pick = [0, 1, 2].map((i) => talks[(n + i) % talks.length]);
    const court = { players: team([[300, 110], [390, 90], [480, 110], [560, 90]]).map((p) => ({ ...p, pose: p.id === pick[0].who ? 'tired' : 'ready' })), rivals: [], ball: null, cam: { type: 'near', x: 430, y: 150, wide: true }, front: true };
    return {
      court,
      moves: pick.map((t, i) => () => {
        const buttons = [btn('good', t.good), btn('x', t.bad[0]), btn('y', t.bad[1])];
        return {
          ...buttonMove(buttons, ['b-good'], {
            say: `Mola! ${t.say} Kaptan olarak ne dersin?`,
            wrong: () => ({ code: 'E_TALK_BLAME', text: 'Bu söz arkadaşını küstürür, takım dağılır. Cesaret veren ve ne yapacağını söyleyen sözü seç.' }),
            apply(a, cc) { P(cc, t.who).pose = 'cheer'; if (pick[i + 1]) P(cc, pick[i + 1].who).pose = 'tired'; },
            ok: 'Yüzü güldü, takım toparlandı.',
          }), who: t.who,
        };
      }),
    };
  }

  // L18: substitutes warm up before entering; the team cools down after. WABC Level 1, 3.3.1 "Warm up and cool down".
  function L18(n) {
    const at = [[220, 120], [420, 110], [620, 120], [420, 400]];
    const turn = (list, k) => [...list.slice(k), ...list.slice(0, k)];
    const warm = [{ label: 'Hafif koşu', pose: 'run' }, { label: 'Hareketli germe', pose: 'wave' }, { label: 'Toplu çalışma', pose: 'dribble' }, { label: 'Maç temposu', pose: 'tackle' }];
    const places = turn(at, n % 4);
    const court = { players: warm.map((w, i) => ({ id: ['p1', 'p2', 'p3', 'p4'][i], x: places[i][0], y: places[i][1] - 40, pose: w.pose })), rivals: [], ball: null, front: true };
    const stations = warm.map((w, i) => ({ id: 'abcd'[(i + n + 1) % 4], x: places[i][0], y: places[i][1] + 25, label: w.label }));
    const warmMove = (i) => () => ({
      say: i ? 'Sıradaki durak hangisi?' : 'Yedekler oyuna girmeden ısınacak. İlk durak hangisi? Kolaydan zora git.',
      spots: stations, options: stations.map((s) => `s-${s.id}`), good: [`s-${stations[i].id}`],
      wrong: () => ({ code: 'E_WARM_ORDER', text: 'Isınma yavaştan hızlıya gider: önce nabzı yükselt, sonra eklemleri hareketle aç, sonra topla, en son maç temposu.' }),
      apply() {}, ok: ['Nabız yükseldi.', 'Eklemler açıldı.', 'El topa alıştı.', 'Hazırlar: oyuna!'][i],
    });
    const cool = [{ id: 'e', x: 300, y: 300, label: 'Yavaş yürüyüş' }, { id: 'f', x: 480, y: 300, label: 'Son sürat koşu' }, { id: 'g', x: 660, y: 300, label: 'Durarak germe' }];
    const coolMove = (i) => () => ({
      say: i ? 'Ardından?' : 'Oyundan çıkan 8 numara soğuyacak. Önce hangisini yapsın?',
      spots: n % 2 ? [...cool].reverse() : cool, options: cool.map((s) => `s-${s.id}`), good: [i ? 's-g' : 's-e'],
      wrong: () => ({ code: 'E_COOL_ORDER', text: 'Soğumada tempo düşer: önce yavaş yürüyüş, sonra durarak germe. Son sürat koşu soğutmaz.' }),
      apply() {}, ok: i ? 'Kaslar gevşedi.' : 'Nefes yavaşladı.',
    });
    return { court, moves: [warmMove(0), warmMove(1), warmMove(2), warmMove(3), coolMove(0), coolMove(1)] };
  }

  // L19: substitution — read who is tired, go to the scorer's table, wait for a dead ball. FIBA rules 2024, art. 19.
  function L19(n) {
    const tired = ['p3', 'p1', 'p4', 'p2'][n % 4];
    const court = {
      players: [...team([[200, 250], [430, 150], [450, 400], [640, 260]]).map((p) => ({ ...p, pose: p.id === tired ? 'tired' : 'ready' })), { id: 'p6', x: 300, y: 55, pose: 'ready' }, { id: 'p7', x: 380, y: 55, pose: 'sit' }],
      rivals: rivals([[280, 300], [520, 220]]), ball: 'r1', things: [{ id: 'table', x: 520, y: 40 }],
    };
    return {
      court,
      moves: [
        (c) => ({
          say: 'Sahadaki arkadaşlarına bak: kimin dinlenmesi gerekiyor?', options: ['p-p1', 'p-p2', 'p-p3', 'p-p4'], good: [`p-${tired}`],
          wrong: () => ({ code: 'E_SUB_WHO', text: 'O hâlâ dik ve hazır. Ellerini dizine dayamış, soluklanan arkadaşını bul.' }), apply() {}, ok: 'İyi gözlem.',
        }),
        (c) => ({
          say: 'Yerine 9 numara girecek. 9 numara önce nereye başvurur?', who: 'p6', options: ['h-table', 'p-p7', 'r-r1'], good: ['h-table'],
          wrong: () => ({ code: 'E_SUB_TIMING', text: 'Değişiklik isteyen yedek, skor masasına gidip bildirir.' }),
          apply(a, cc) { Object.assign(P(cc, 'p6'), { x: 500, y: 75 }); }, ok: 'Masaya bildirildi.',
        }),
        (c) => buttonMove([btn('now', 'Top oyundayken hemen sahaya koş'), btn('dead', 'Hakemin işaretini bekle')], ['b-dead'], {
          say: 'Top hâlâ oyunda. 9 numara ne yapsın?',
          wrong: () => ({ code: 'E_SUB_TIMING', text: 'Oyun sürerken sahaya girilmez: top ölüp süre durunca, hakem işaret edince girilir.', fx: { type: 'whistle' } }),
          apply(a, cc) { Object.assign(P(cc, 'p6'), { x: P(cc, tired).x, y: P(cc, tired).y }); Object.assign(P(cc, tired), { x: 300, y: 55, pose: 'sit' }); cc.ball = null; },
          ok: 'Düdük! Değişiklik yapıldı.',
        }),
      ],
    };
  }

  // L20: the last plays — how many points do we need? FIBA rules 2024, art. 16.2.1.
  function L20(n) {
    const play = (k, three) => {
      const flip = k % 4 >= 2;
      const y = (v) => (flip ? 560 - v : v);
      const spotsAt = three
        ? [{ x: 540, y: y(120) }, { x: 700, y: y(190) }, { x: 545, y: y(430) }]
        : [{ x: 690, y: y(200) }, { x: 545, y: y(430) }, { x: 700, y: y(370) }];
      const guards = three ? [[560, y(390)], [640, y(300)]] : [[570, y(400)], [720, y(350)]];
      const court = { players: team([[430, 280], [330, y(90)], [300, y(470)], [480, y(230)]]), rivals: rivals([[395, y(345)], ...guards]), ball: 'p1', wideHoop: true };
      const spots = [spotsAt[(k + 1) % 3], spotsAt[(k + 2) % 3], spotsAt[k % 3]].map((s, i) => ({ ...s, id: 'abc'[i] }));
      const good = spots.find((s) => s.x === spotsAt[0].x && s.y === spotsAt[0].y).id;
      return {
        court,
        moves: [
          () => ({
            say: three ? 'Son hücum, 3 sayı gerideyiz: berabere için üçlük lazım. 6 numara nereye geçsin?' : 'Uzatmada 2 sayı yeter. 6 numara nereden en rahat atar?',
            spots, options: spots.map((s) => `s-${s.id}`), good: [`s-${good}`],
            wrong(a) {
              const s = spots.find((x) => `s-${x.id}` === a);
              if (court.rivals.some((r) => gap(r, s) < PRESS_R)) return { code: 'E_SCORE_COVERED', text: 'Orada rakip bekliyor: şutun bloklanır. Boş yeri bul.' };
              return { code: 'E_SCORE_POINTS', text: 'O yer üçlük çizgisinin içinde: basket 2 sayı eder, bize 3 lazım. Çizginin dışına geç.' };
            },
            apply(a, cc) { const s = spots.find((x) => `s-${x.id}` === a); Object.assign(P(cc, 'p4'), { x: s.x, y: s.y }); },
            ok: 'Yerini aldı.',
          }),
          (c) => passMove(c, { say: 'Topu ona ulaştır!', only: 'p4', code: 'E_SCORE_COVERED', otherText: 'Şutu atacak olan 6 numara: pası ona ver.', ok: 'Top şutörde!' }),
          () => buttonMove([btn('shot', 'Şutu at!')], ['b-shot'], { say: 'Ve...', wrong: () => ({ code: 'E_SCORE_COVERED', text: '' }), apply() {}, ok: three ? 'ÜÇLÜK! Salon ayakta!' : 'BASKET! Maç bizim!' }),
        ],
      };
    };
    return [play(n, true), play(n + 1, false)];
  }

  // ---- levels and the one path through them -------------------------------------------------
  const DEFS = [
    { title: 'Bir pas, bir boşluk', phase: 'guided', phases: ['guided'], make: L01, variants: 2, rule: 'K1', errors: ['E_PASS_INTERCEPT', 'E_MOVE_INTO_COVERAGE', 'E_PASS_REASON'] },
    { title: 'Baskıyı okuyup topu sür', phase: 'guided', phases: ['guided'], make: L02, variants: 2, rule: 'K2', errors: ['E_DRIBBLE_PRESSURE', 'E_DRIBBLE_DISCONNECTED'] },
    { title: 'Gövdeni kalkan yap', phase: 'independent', phases: ['independent'], make: L03, variants: 4, rule: 'K9', errors: ['E_TRANSFER_PRESSURE', 'E_TRANSFER_REASON'] },
    { title: 'Perde, kat, pas', phase: 'guided', phases: ['guided','independent'], make: L04, variants: 2, rule: 'K3', errors: ['E_SCREEN_ILLEGAL', 'E_CUT_THROUGH_SCREEN', 'E_PASS_COVERED'] },
    { title: 'Turnike: yol ve pano', phase: 'guided', phases: ['guided','independent'], make: L05, variants: 2, rule: 'K4', errors: ['E_SHOT_COVERED_WINDOW', 'E_SHOT_AIM'] },
    { title: 'Saha güvenliği kontrolü', phase: 'guided', phases: ['guided','independent'], make: L06, variants: 2, rule: 'K5', errors: ['E_SAFETY_FALSE_ALARM', 'E_SAFETY_ACTION_MISMATCH', 'E_SAFETY_REASON'], points: false },
    { title: 'Planı film gibi izle', phase: 'guided', phases: ['guided','independent'], make: L07, variants: 3, rule: 'K6', errors: ['E_REVIEW_CHOSE_VALID_PLAN', 'E_REVIEW_MISLOCATED_BLOCKER', 'E_REVIEW_REPAIR_INTERCEPT'] },
    { title: 'Oyunun yönünü değiştir', phase: 'independent', phases: ['independent'], make: L08, variants: 2, rule: 'K10', errors: ['E_OPEN_SPACE_PASS_BLOCKED', 'E_OPEN_SPACE_COVERED'] },
    { title: 'Hareketle pas yolu aç', phase: 'guided', phases: ['guided'], make: L09, variants: 2, rule: 'K1', errors: ['E_MOVE_LANE_BLOCKED', 'E_MOVE_PASS_STILL_BLOCKED', 'E_MOVE_REASON'] },
    { title: 'Yardım savunmasını zamanla', phase: 'guided', phases: ['guided','independent'], make: L10, variants: 2, rule: 'K7', errors: ['E_HELP_CUE_MISREAD', 'E_HELP_CUT_EARLY', 'E_HELP_CUT_LATE', 'E_HELP_PASS_BLOCKED', 'E_HELP_EVIDENCE_MISREAD', 'E_HELP_REASON_REVIEW'] },
    { title: 'Hızlı hücum: 3’e 2', phase: 'guided', phases: ['guided','independent'], make: L11, variants: 6, rule: 'K8', errors: ['E_FB_FREE_MISSED', 'E_FB_SAME_LANE', 'E_FB_PASS_EARLY', 'E_FB_PASS_LATE', 'E_FB_FORCED_SHOT', 'E_FB_COVERED_MATE'] },
    { title: 'Alan savunmasını çöz', phase: 'guided', phases: ['guided'], make: L12, variants: 2, rule: 'K11', errors: ['E_ZONE_GAP', 'E_ZONE_PASS', 'E_ZONE_COLLAPSE', 'E_ZONE_KICK'] },
    { title: 'Savunmada araya gir', phase: 'independent', phases: ['independent'], make: L13, variants: 3, rule: 'K12', errors: ['E_DEF_BETWEEN'], points: false },
    { title: 'Sabit ayak', phase: 'guided', phases: ['guided'], make: L14, variants: 4, rule: 'K13', errors: ['E_PIVOT_FOOT', 'E_PIVOT_DIRECTION', 'E_PIVOT_PASS'] },
    { title: 'Düdük sende', phase: 'guided', phases: ['guided'], make: L15, variants: 4, rule: 'K14', errors: ['E_REF_CALL', 'E_REF_WHO', 'E_REF_HELP'], points: false },
    { title: 'Ribaund ve çıkış', phase: 'independent', phases: ['independent'], make: L16, variants: 3, rule: 'K15', errors: ['E_REBOUND_MATCH', 'E_REBOUND_BALL'] },
    { title: 'Mola: kaptanın sözü', phase: 'guided', phases: ['guided'], make: L17, variants: 4, rule: 'K16', errors: ['E_TALK_BLAME'], points: false },
    { title: 'Isın ve soğu', phase: 'guided', phases: ['guided'], make: L18, variants: 4, rule: 'K17', errors: ['E_WARM_ORDER', 'E_COOL_ORDER'], points: false },
    { title: 'Oyuncu değişikliği', phase: 'guided', phases: ['guided'], make: L19, variants: 4, rule: 'K18', errors: ['E_SUB_WHO', 'E_SUB_TIMING'], points: false },
    { title: 'Son saniyeler', phase: 'independent', phases: ['independent'], make: L20, variants: 4, rule: 'K19', errors: ['E_SCORE_COVERED', 'E_SCORE_POINTS'] },
  ];
  const LEVELS = DEFS.map((d, i) => ({ id: LID(i + 1), title: d.title, phase: d.phase, errors: d.errors }));
  // The match, in playing order (level numbers): first half, half-time warm-up and court check, second half.
  const ORDER = [1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 18, 6, 19, 11, 13, 14, 15, 16, 17, 20];
  const STEPS = ORDER.flatMap((n) => DEFS[n - 1].phases.map((phase) => ({ li: n - 1, levelId: LID(n), phase })));
  const HALF = STEPS.findIndex((s) => s.li === 17);
  const LAST = STEPS.length - 1;
  const ERROR_TO_LEVEL = Object.fromEntries(DEFS.flatMap((d, i) => d.errors.map((code) => [code, LID(i + 1)])));

  // The plays (tasks) of one step. Variant: another layout first, then also mirrored top-bottom.
  function plays(si, v) {
    const { li, phase } = STEPS[si], d = DEFS[li];
    const made = d.make(v % d.variants, phase);
    const list = Array.isArray(made) ? made : [made];
    const flip = li === 10 ? v % 2 === 1 : Math.floor(v / d.variants) % 2 === 1;
    // Courts where left and right are part of the task stay as written.
    return list.map((play) => (flip && !play.court.fixed ? mirrored(play) : play));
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
      hoop: court.hoop || 1, wideHoop: !!court.wideHoop, front: !!court.front, cam: move?.cam || court.cam ? m(move?.cam || court.cam) : null,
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
  function openStep(st, si, v, again = false) {
    Object.assign(st, { si, v, t: 0, picks: [], over: false, dirty: false, helped: false, clean: 0, fx: null, repeat: false });
    st.msg = { text: '', tone: 'info' };
    st.unlocked = Math.max(st.unlocked, STEPS[si].li);
    if (si === HALF) st.msg = { text: `Devre arası! Skor ${st.us}-${st.them}. Sular içildi, ayakkabı bağlandı.`, tone: 'info' };
    if (si === LAST) {
      // The ending is played like a film: a second try rewinds the score to where it began.
      if (again && st.before !== undefined) st.us = st.before; else st.before = st.us;
      st.them = st.us + 3;
      st.msg = { text: again ? 'Koç sahneyi başa sardı.' : 'Son dakika! Yıldızlar iki güzel hücumla 3 sayı öne geçti.', tone: 'info' };
    }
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
      return;
    }
    st.picks.push(id);
    if (st.si === LAST && id === 'b-shot') st.us += st.t ? 2 : 3;
    st.fx = { type: 'ok', from: id, n: st.seq, ...(id === 'b-finish' || id === 'b-shot' ? { type: 'basket' } : {}) };
    if (move.ok) st.msg = { text: move.ok, tone: 'success' };
    else st.msg = { text: '', tone: 'info' };
    const total = plays(st.si, st.v)[st.t].moves.length;
    if (st.picks.length < total) return;
    // One play is over.
    if (!st.dirty) st.clean += 1;
    if (st.t + 1 < tasks) {
      st.t += 1; st.picks = []; st.dirty = false;
      st.msg = { text: st.si === LAST ? `${move.ok} Berabere! Uzatma başlıyor.` : `${move.ok} Şimdi ikinci durum: yerler değişti.`, tone: 'success' };
      return;
    }
    finishStep(st, tasks);
  }

  const done = (st, i) => !!st.completed[STEPS[i].levelId]?.includes(STEPS[i].phase);
  function finishStep(st, tasks) {
    st.over = true;
    const lv = levelOf(st), phase = stepOf(st).phase, def = DEFS[stepOf(st).li], last = st.si === LAST;
    const repeat = st.clean < tasks, scores = def.points !== false;
    if (scores && (stepOf(st).li !== 10 || st.fx.type !== 'basket')) st.fx = { type: 'basket', n: st.seq, quick: true };
    if (phase === 'guided') emit(st, 'tutorial_completed', {});
    emit(st, 'level_completed', { phase, tasksTotal: tasks, tasksCorrect: tasks, tasksIndependentCorrect: phase === 'independent' ? st.clean : 0 });
    if (!repeat) {
      st.mastered[lv.id] = true;
      const list = st.completed[lv.id] || [];
      if (!list.includes(phase)) st.completed[lv.id] = [...list, phase];
    }
    st.repeat = repeat;
    let rival = 0;
    if (scores && !last) {
      st.us += 2 * st.clean;
      // Yıldızlar score with their own attacks, on their own rhythm: nothing to do with the child's mistakes.
      if (!repeat) rival = st.si % 4 === 3 ? 2 * tasks - 2 : 2 * tasks;
      st.them += rival;
    }
    const answer = rival ? ` Yıldızlar da hızlı bir hücumla ${rival} sayı buldu.` : '';
    st.msg = {
      text: repeat ? `${st.msg.text} Bir de hatasız deneyelim: aynı fikir, başka diziliş.`
        : last ? `MAÇ BİTTİ! Skor ${st.us}-${st.them}.`
          : `${scores ? 'SAYI!' : 'Harika!'} ${st.msg.text}${answer} Skor ${st.us}-${st.them}.`,
      tone: 'success',
    };
    if (last && !repeat) st.events.push({ type: 'game_completed', payload: { levelsCompleted: Object.keys(st.completed).length, levelsTotal: LEVELS.length } });
  }

  // The next step of the match that is not finished yet; the ending always comes last.
  function nextStep(st, from) {
    const all = [...STEPS.keys()].slice(0, LAST);
    const open = [...all.slice(from + 1), ...all.slice(0, from + 1)].find((i) => !done(st, i));
    return open ?? (done(st, LAST) ? -1 : LAST);
  }
  function advance(st) {
    if (st.repeat) { openStep(st, st.si, st.v + 1, true); return; }
    const next = st.si === LAST ? -1 : nextStep(st, st.si);
    if (next < 0) { st.finished = true; st.fx = null; return; }
    openStep(st, next, st.base);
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
    const li = LEVELS.findIndex((l) => l.id === old.levelId);
    if (li < 0) return null;
    const st = init(1);
    const ids = Array.isArray(old.completedLevelIds) ? old.completedLevelIds : [];
    const complete = old.stage === 'complete';
    const phase = DEFS[li].phases.includes(old.phase) ? old.phase : DEFS[li].phases[0];
    const at = DEFS[li].phases.indexOf(phase);
    STEPS.forEach((s) => {
      const earlier = s.li < li || (s.li === li && DEFS[li].phases.indexOf(s.phase) < at + (complete ? 1 : 0));
      if (!earlier && !ids.includes(s.levelId)) return;
      const list = st.completed[s.levelId] || [];
      if (!list.includes(s.phase)) st.completed[s.levelId] = [...list, s.phase];
    });
    const saved = STEPS.findIndex((s) => s.li === li && s.phase === phase);
    st.si = complete ? Math.max(0, nextStep(st, saved)) : saved;
    st.unlocked = STEPS[st.si].li;
    st.us = 2 * STEPS.filter((s, i) => done(st, i) && DEFS[s.li].points !== false).length;
    st.them = Math.max(0, st.us - 4);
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
