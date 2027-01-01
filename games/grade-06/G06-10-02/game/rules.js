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
  // Shirt number on this court (some levels change the shirts with the variant).
  const N = (c, id) => c.num?.[id] ?? NUM[id];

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
    say: opts.say, reach: opts.reach, kind: 'pass', actor: `p-${c.ball}`,
    options: c.players.filter((p) => p.id !== c.ball).map((p) => `p-${p.id}`),
    good: c.players.filter((p) => p.id !== c.ball && (!opts.only || opts.only === p.id) && !cutters(c.rivals, P(c, c.ball), p).length).map((p) => `p-${p.id}`),
    wrong(a) {
      const to = P(c, a.slice(2)), from = P(c, c.ball), cut = cutters(c.rivals, from, to)[0];
      if (cut) return { code: opts.code, text: `${N(c, cut.id)} numaralı rakip pas yolunun üstünde: topu kapar. Arası boş bir arkadaş seç.`, fx: { type: 'steal', rival: cut.id, x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 } };
      return { code: opts.other || opts.code, text: opts.otherText };
    },
    apply(a, cc) { cc.ball = a.slice(2); },
    ok: opts.ok,
  });
  const spotMove = (c, spots, opts) => ({
    say: opts.say, reach: opts.reach, spots, kind: 'space', actor: `p-${opts.mover}`,
    options: spots.map((s) => `s-${s.id}`),
    good: spots.filter((s) => !holdersOf(c.rivals, s).length).map((s) => `s-${s.id}`),
    wrong(a) {
      const s = spots.find((x) => `s-${x.id}` === a), r = nearest(c.rivals, s);
      return { code: opts.code, text: opts.wrong(N(c, r.id)), fx: { type: 'press', rival: r.id, x: s.x, y: s.y } };
    },
    apply(a, cc) { const s = spots.find((x) => `s-${x.id}` === a), p = P(cc, opts.mover); p.x = s.x; p.y = s.y; },
    ok: opts.ok,
  });
  // Reason by pointing: the child taps the rival who made the other choice bad.
  const pointMove = (c, path, opts) => ({
    say: opts.say, mark: path, kind: 'point',
    options: c.rivals.map((r) => `r-${r.id}`),
    good: closest(c.rivals, path).map((id) => `r-${id}`),
    wrong: () => ({ code: opts.code, text: path.length === 1 ? 'O rakip oraya uzak. Yerdeki sarı halkaya en yakın rakibe bak.' : 'O rakip bu yolun üstünde değil. İki arkadaşın arasına düz bir çizgi düşün: üstünde kim duruyor?' }),
    apply() {},
    ok: opts.ok,
  });
  const buttonMove = (buttons, good, opts) => ({
    say: opts.say, reach: opts.reach, buttons, kind: 'button',
    options: buttons.map((b) => b.id),
    good,
    wrong: (a) => opts.wrong(a),
    apply(a, cc) { opts.apply?.(a, cc); },
    ok: opts.ok, fx: opts.fx,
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
        say: i ? 'Devam: bir adım daha sür.' : opts.say, reach: opts.reach, spots: order, kind: 'dribble', actor: `p-${c.ball}`,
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
            kind: 'screen', actor: 'p-p2', say: own ? 'Perdeyi sen kur: 8 numarayı sürükle.' : '8 numara perde kuracak: onu rakip 7 ile 12’nin arasına sürükle.', spots: screenSpots,
            options: ['s-a', 's-b'], good: screenSpots.filter(legal).map((s) => `s-${s.id}`),
            wrong: () => ({ code: 'E_SCREEN_ILLEGAL', text: 'Orada dursa 7 numara yanından geçer gider. Perde, rakiple arkadaşının arasında ve sabit durur.' }),
            apply(a, cc) { const s = screenSpots.find((x) => `s-${x.id}` === a); Object.assign(P(cc, 'p2'), { x: s.x, y: s.y }); },
            ok: 'Perde hazır. Kıpırdama 8!',
          };
        },
        (c) => {
          const spots = [{ id: 'c', x: lay.block[0], y: lay.block[1] - 46 }, { id: 'd', x: lay.cut[0], y: lay.cut[1] }];
          return {
            say: 'Şimdi 12 numarayı perdenin açtığı boş yere sürükle.', kind: 'cut', actor: 'p-p3', spots,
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


  // Court check before the match: find the risk, act on it, tell the teacher.
  function L06(n, phase) {
    const own = phase === 'independent';
    const at = [[[285, 160], [640, 390]], [[610, 165], [240, 405]]][(n + (own ? 1 : 0)) % 2];
    const off = [[450, 545], [320, 545], [580, 545]][n % 3]; // beyond the sideline
    const court = {
      players: team([[250, 250], [450, 280], [650, 250]]), rivals: [], ball: null,
      things: [{ id: 'bag', x: at[0][0], y: at[0][1] }, { id: 'water', x: at[1][0], y: at[1][1] }, { id: own ? 'bottle' : 'line', x: off[0], y: off[1] }, { id: 'teacher', x: 414, y: 30 }],
      cam: { type: 'near', x: 445, y: 330, d: 24 },
      fixed: true, // the coach stands on one sideline: this hall is never turned over
    };
    const RIGHT = { bag: 'move', water: 'close' };
    const find = (c) => {
      const open = c.things.filter((t) => t.id !== 'teacher').map((t) => `h-${t.id}`);
      return {
        say: 'Saha turu: oyun alanında birini düşürebilecek bir şeye dokun.', kind: 'hazard', options: open, good: open.filter((h) => RIGHT[h.slice(2)]),
        wrong: (a) => ({ code: 'E_SAFETY_FALSE_ALARM', text: a === 'h-bottle' ? 'Matara çizginin dışında: oyuncuların ayağının altında değil. Çizginin içine bak.' : 'Bu yere yapışık bant: kimse takılmaz. Ayağın takılacağı ya da kayacağı şeyi ara.' }),
        apply(a, cc) { cc.focus = a.slice(2); },
        ok: 'Gördün: bu biri için tehlike.',
      };
    };
    const act = (c) => buttonMove([btn('close', 'Kurulanana kadar kapat'), btn('move', 'Saha dışına kaldır'), btn('leave', 'Etrafından dolaşın')], [`b-${RIGHT[c.focus]}`], {
      say: c.focus === 'bag' ? 'Top çantası sahanın içinde. Ne yaparsın?' : 'Sahada su birikintisi var. Ne yaparsın?',
      wrong: (a) => ({ code: 'E_SAFETY_ACTION_MISMATCH', text: a === 'b-leave' ? 'Oyun sırasında herkes topa bakar, yere değil: tehlike sahada kalmamalı.' : c.focus === 'bag' ? 'Çanta taşınabilir: kapatmak yerine sahadan çıkar.' : 'Su taşınmaz: silinip kurulanana kadar orası kapalı kalır.' }),
      apply(a, cc) { cc.things = cc.things.filter((t) => t.id !== cc.focus); },
      ok: 'Tehlike giderildi.',
    });
    const tell = (c) => ({
      say: 'Bunu hangi yetişkine haber verirsin? Ona dokun.', kind: 'tell', options: ['h-teacher', 'p-p1', 'p-p3'], good: ['h-teacher'],
      wrong: () => ({ code: 'E_SAFETY_REASON', text: 'Arkadaşın da oyuncu. Sahayı güvenli tutmak yetişkinin işi: kenardaki koça haber ver.' }),
      apply(a, cc) { cc.focus = null; },
      ok: 'Koç biliyor: öğretmene ya da koça haber vermek güvenliğin parçasıdır.',
    });
    return { court, moves: [find, act, tell, find, act, tell] };
  }

  // Free-throw line-up. FIBA Official Basketball Rules 2026, art. 44.2.4 and Diagram 7: the two places nearest
  // the basket belong to the shooter's opponents, the next two to the shooter's team-mates, then opponents again.
  // Drawn for the basket we attack (x on the right); when the rivals shoot, everything is on our basket (left).
  const PLACES = [
    { id: 'a', row: 'near', x: 806, y: 178 }, { id: 'b', row: 'near', x: 806, y: 382 },
    { id: 'c', row: 'mid', x: 758, y: 178 }, { id: 'd', row: 'mid', x: 758, y: 382 },
    { id: 'e', row: 'far', x: 710, y: 178 }, { id: 'f', row: 'far', x: 710, y: 382 },
    { id: 'g', row: 'paint', x: 765, y: 280 }, { id: 'h', row: 'out', x: 585, y: 120 },
  ];
  const FT_WHY = {
    ours: {
      near: 'Potaya en yakın iki yer atışı kullananın rakiplerinindir. Atışı biz kullanıyoruz: bir sonraki sıraya geç.',
      far: 'Üçüncü sıra rakibin yeridir. Bizim yerimiz potadan ikinci sıra.',
    },
    theirs: {
      mid: 'Atışı rakip kullanıyor: potaya en yakın iki yer bizim. Potaya bir sıra daha yaklaş.',
      far: 'Potaya daha yakın bir yer boş. Önce potaya en yakın sıraya geç.',
    },
    paint: 'Boyalı alanın içine atış sürerken girilmez. Kenardaki yerlerden birini seç.',
    out: 'Üç sayı çizgisinin dışında bekleyen ribaunda yetişemez. Şeridin kenarına gel.',
  };
  function L09(n) {
    const play = (ours) => {
      const X = (x) => (ours ? x : 900 - x);
      const shooter = ours ? 'p3' : 'r1';
      const line = { x: X(690), y: 280 };
      const wait = [[600, 130], [600, 430], [540, 190], [540, 370]].map(([x, y]) => ({ x: X(x), y }));
      const court = {
        players: ours ? [{ id: 'p1', ...wait[2] }, { id: 'p2', ...wait[3] }, { id: 'p3', ...line, pose: 'hold' }] : [{ id: 'p1', ...wait[0] }, { id: 'p2', ...wait[1] }],
        rivals: ours ? [{ id: 'r1', ...wait[0] }, { id: 'r2', ...wait[1] }] : [{ id: 'r1', ...line, pose: 'hold' }, { id: 'r2', ...wait[2] }, { id: 'r3', ...wait[3] }],
        ball: shooter, held: true, hoop: ours ? 1 : -1, wideHoop: true, fixed: true, ft: ours ? 1 : -1,
      };
      const want = ours ? 'mid' : 'near';
      const place = (i) => (c) => {
        const id = ['p1', 'p2'][i], taken = c.taken || [];
        const spots = PLACES.filter((q) => !taken.includes(q.id)).map((q) => ({ id: q.id, x: X(q.x), y: q.y, slot: true }));
        return {
          say: i ? `Şimdi ${nr(id)} numarayı şeritteki yerine sürükle.`
            : ours ? 'Serbest atış: çizgide bizim 12 numara, atışı o kullanacak. 4 numarayı ribaund için şeritteki yerine sürükle.'
              : 'Bu kez çizgide rakibin 2 numarası, atışı o kullanacak. 4 numarayı ribaund için şeritteki yerine sürükle.',
          kind: 'lane', actor: `p-${id}`, who: id, spots, options: spots.map((q) => `s-${q.id}`),
          good: spots.filter((q) => PLACES.find((x) => x.id === q.id).row === want).map((q) => `s-${q.id}`),
          wrong(a) {
            const row = PLACES.find((q) => `s-${q.id}` === a).row;
            return { code: 'E_FT_PLACE', text: FT_WHY[row] || FT_WHY[ours ? 'ours' : 'theirs'][row] };
          },
          apply(a, cc) {
            const q = PLACES.find((x) => `s-${x.id}` === a);
            cc.taken = [...(cc.taken || []), q.id];
            Object.assign(P(cc, id), { x: X(q.x), y: q.y });
            if (!i) return;
            // The other team takes the places that are theirs.
            const rest = PLACES.filter((x) => x.row === (ours ? 'near' : 'mid'));
            (ours ? ['r1', 'r2'] : ['r2', 'r3']).forEach((rid, k) => Object.assign(Rv(cc, rid), { x: X(rest[k].x), y: rest[k].y }));
          },
          ok: i ? (ours ? 'Doğru diziliş: önde rakip, sonra biz.' : 'Doğru diziliş: önde biz, sonra rakip.') : 'Doğru yer.',
        };
      };
      return { court, moves: [place(0), place(1)] };
    };
    return [play(true), play(false)];
  }

  // Help defence: wait until a defender leaves their own player to stop the ball, then cut into that space.
  function L10(n, phase) {
    const own = phase === 'independent';
    const flipped = (n + (own ? 1 : 0)) % 2;
    const y = (v) => (flipped ? 560 - v : v);
    const waits = 1 + (Math.floor(n / 2) % 2); // how many steps before help arrives
    const court = own
      ? { players: team([[360, y(280)], [580, y(180)], [330, y(420)]]), rivals: rivals([[390, y(215)], [620, y(230)]]), ball: 'p1' }
      : { players: team([[400, y(280)], [320, y(130)], [320, y(440)], [700, y(180)], [760, y(440)]]), rivals: rivals([[430, y(215)], [310, y(210)], [310, y(360)], [660, y(215)], [690, y(400)]]), ball: 'p1' };
    const helper = own ? 'r2' : 'r4', left = own ? 'p2' : 'p4';
    const target = [own ? 600 : 620, y(own ? 320 : 350)];
    const step = (i) => (c) => {
      const h = P(c, 'p1'), come = i === waits;
      const spots = [{ id: 'go', x: h.x + 65, y: h.y }, { id: 'cut', x: target[0], y: target[1] }];
      return {
        say: 'Savunmayı izle. Ya 4 numarayı ileri sür ya da arkadaşını potaya kat ettir.', kind: 'help', spots,
        actors: ['p-p1', `p-${left}`], from: { 's-go': 'p-p1', 's-cut': `p-${left}` },
        options: ['s-go', 's-cut'], good: [come ? 's-cut' : 's-go'],
        wrong: (a) => (a === 's-cut'
          ? { code: 'E_HELP_CUT_EARLY', text: 'Erken: o alandaki rakip hâlâ adamının yanında. O, topa gelene kadar topu sür.' }
          : { code: 'E_HELP_CUT_LATE', text: 'Geç: rakip adamını bırakıp topa geldi. Arkasında kalan boşluğa hemen kat ettir.', fx: { type: 'press', rival: helper, x: h.x + 40, y: h.y } }),
        apply(a, cc) {
          if (a === 's-cut') { Object.assign(P(cc, left), { x: target[0], y: target[1] }); return; }
          P(cc, 'p1').x += 65;
          Rv(cc, 'r1').x += 65; // the defender on the ball backs off beside the dribbler
          if (i + 1 === waits) Object.assign(Rv(cc, helper), { x: P(cc, 'p1').x + 75, y: y(238) });
        },
        ok: come ? 'Tam zamanında: boşluğa girdi.' : i + 1 === waits ? 'Sürdün. Savunmada bir şey değişti.' : 'Sürdün. Savunmayı izlemeye devam.',
      };
    };
    const moves = [];
    for (let i = 0; i <= waits; i += 1) moves.push(step(i));
    moves.push((c) => passMove(c, { say: 'Topu kimin eline ulaştırırsın? Sürükle.', only: left, code: 'E_HELP_PASS_BLOCKED', otherText: 'Potaya kat eden arkadaşın daha iyi durumda. Ona pas ver.', ok: 'Basket yolu açıldı!' }));
    moves.push((c) => pointMove(c, [{ x: target[0], y: target[1] }], { say: 'Kat ettiğin yere artık kim yetişmek zorunda? Ona dokun.', code: 'E_HELP_EVIDENCE_MISREAD', ok: 'Takım savunmasını okudun.' }));
    return { court, moves };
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
    const court = { players: attackers, rivals: marked.map((a, i) => ({ id: `r${i + 1}`, x: a.x + 85, y: a.y + (a.y < 280 ? 20 : -20) })), ball: shape.carrier, lanes: {}, wideHoop: true };
    const freeId = attackers[shape.free].id;
    const order = [shape.carrier, ...FB_IDS.filter((id) => id !== shape.carrier)];
    const find = () => ({
      say: 'Topu kazandık! Üç kişiyiz, onlar iki. Boşta kim? Ona dokun.', kind: 'free',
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
        say: i ? `${nr(id)} numarayı boş kalan bir koridora sürükle.` : `Yayılalım. Koridor, boydan boya uzanan şerittir. Topu süren ${nr(id)} numarayı hangi koridora alırsın? Sürükle.`, who: id, kind: 'lanes', actor: `p-${id}`,
        spots: LANES.map((l) => ({ id: l.id, x: 330, y: l.y, label: l.label, lane: true })),
        options: LANES.map((l) => `s-${l.id}`), good: LANES.filter((l) => (i ? !used.includes(l.id) : l.id === 'mid')).map((l) => `s-${l.id}`),
        wrong: (a) => ({ code: 'E_FB_SAME_LANE', text: i ? 'Aynı koridorda iki kişi olursa tek rakip ikisini birden tutar. Boş koridoru seç.' : 'Topu süren kenara giderse yalnız bir yana pas verebilir. Orta koridora geç: iki yan da açık kalsın.', fx: { type: 'press', rival: 'r1', x: 370, y: LANES.find((l) => `s-${l.id}` === a).y } }),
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
      const mates = FB_IDS.filter((id) => id !== c.ball), carrier = P(c, c.ball);
      return {
        say: committed ? 'Topu sürükle: ileri, bir arkadaşa ya da potaya.' : at ? 'İlerledin. Topu sürükle: ileri, bir arkadaşa ya da potaya.' : 'Top sende. Sürükle: ileri sür, pas ver ya da potaya at.', reach: phase !== 'independent',
        kind: 'break', actor: `p-${c.ball}`, spots: at < 2 ? [{ id: 'go', x: CARRY[at + 1], y: carrier.y }] : [{ id: 'go', x: carrier.x + 90, y: carrier.y }],
        options: ['s-go', 'h-hoop', ...mates.map((id) => `p-${id}`)],
        good: committed ? open.map((id) => `p-${id}`) : ['s-go'],
        wrong(a) {
          if (a === 'h-hoop') return { code: 'E_FB_FORCED_SHOT', text: 'Uzaktan ve rakip varken atış: bloklanır. Potaya daha yakın ve boş bir fırsat ara.', fx: { type: 'block', rival: c.stopper || nearest(c.rivals, carrier).id, x: carrier.x + 60, y: carrier.y } };
          if (a === 's-go') return { code: 'E_FB_PASS_LATE', text: 'Geç kaldın: rakip sana yetişti, topu aldı. Biri sana geldiği an pas ver.', fx: { type: 'steal', rival: c.stopper, x: carrier.x + 50, y: carrier.y } };
          const to = P(c, a.slice(2)), cut = { x: (carrier.x + to.x) / 2, y: (carrier.y + to.y) / 2 };
          return { code: committed ? 'E_FB_COVERED_MATE' : 'E_FB_PASS_EARLY', text: committed ? 'O arkadaşının yanında rakip var, pası kapar. Yanı boş olanı bul.' : 'Erken pas: iki rakip de daha sana gelmedi, pas yoluna yetişir. Biraz daha sür.', fx: { type: 'steal', rival: nearest(c.rivals, cut).id, ...cut } };
        },
        apply(a, cc) {
          if (a !== 's-go') { cc.ball = a.slice(2); return; }
          const x = CARRY[at + 1];
          FB_IDS.forEach((id) => { P(cc, id).x = id === cc.ball ? x : x + 110; });
          if (at === 1) fbCommit(shape, cc);
        },
        ok: committed ? 'Tam zamanında pas!' : at === 1 ? 'Bir rakip önüne çıktı.' : 'İleri.',
      };
    };
    return { court, moves: [find, lane(0), lane(1), lane(2), drive(0), drive(1), drive(2)] };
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
          say: i ? 'Rakip yer değiştirdi. Topu hangi eline alacaksın? Sürükle.' : 'Rakip yanına geldi. Topu 4 numaradan bir ele sürükle.',
          spots, cam: { type: 'near', x: h.x + 20, y: 280 }, options: ['s-a', 's-b'], good: [`s-${good}`], kind: 'hand', actor: 'p-p1',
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
        (c) => { const m = spotMove(c, windows, { say: 'Turnike için iki yol var. 8 numara hangisinden girsin?', mover: 'p2', code: 'E_SHOT_COVERED_WINDOW', reach: !own, wrong: (r) => `O yolda ${r} numara var: şutun bloklanır. Boş yolu seç.`, ok: 'Yol açık.' }); return { ...m, apply(a, cc) { m.apply(a, cc); Object.assign(P(cc, 'p2'), { x: 795, y: 280 + side * 55 }); } }; },
        () => {
          const near = { x: 834, y: 280 + side * 10, h: 3.55 }, across = { x: 834, y: 280 - side * 10, h: 3.55 }, low = { x: 832, y: 280 - side * 24, h: 3.06 };
          const middle = { x: 834, y: 280, h: 3.94 }; // top edge of the board, well above the painted square
          const spots = (own ? [across, low, near, middle] : [low, middle, near, across]).map((s, i) => ({ ...s, id: 'abcd'[i], board: true }));
          const good = spots.find((s) => s.y === near.y && s.h === near.h).id;
          return {
            say: own ? 'Turnikeyi panodan at: nişan noktasına dokun.' : 'Turnikeyi panodan at. Küçük kare, panodaki çizgili kutudur: geldiğin taraftaki üst köşesine dokun.',
            spots, cam: { type: 'hoop', side }, options: spots.map((s) => `s-${s.id}`), good: [`s-${good}`], kind: 'aim',
            wrong: (a) => ({ code: 'E_SHOT_AIM', text: spots.find((s) => `s-${s.id}` === a).h < 3.4 ? 'Alçak nişan: top çembere çarpıp geri döner. Karenin üst köşesini hedefle.' : spots.find((s) => `s-${s.id}` === a).y === 280 ? 'Çok yüksek: top panodan sekip çemberin üstünden aşar. Geldiğin taraftaki üst köşeyi seç.' : 'Karşı köşe: top çemberin öbür yanına kaçar. Geldiğin taraftaki üst köşeyi seç.', fx: { type: 'miss', x: 834, y: spots.find((s) => `s-${s.id}` === a).y, h: spots.find((s) => `s-${s.id}` === a).h } }),
            apply() {},
            ok: 'Panodan file! Pota filesi şıp dedi.',
          };
        },
        (c) => pointMove(c, [covered], { say: 'Öbür yoldan neden girmedin? O yolu tutan rakibe dokun.', code: 'E_SHOT_COVERED_WINDOW', ok: 'Evet: orada şutun bloklanırdı.' }),
      ],
    };
  }

  // L07: read the defender's arms and pick the pass. WABC Level 1, passing: chest, bounce, overhead.
  const PASSES = {
    bounce: { arms: 'cheer', gap: 'near', why: 'Kollar yukarıda: altı boş. Top yerden sektirilince geçer.' },
    over: { arms: 'crouch', gap: 'near', why: 'Rakip çömelmiş, kolları aşağıda: baş üstünden geçir.' },
    chest: { arms: 'idle', gap: 'far', why: 'Arada kimse yok: en hızlısı göğüs pası.' },
  };
  function L07(n) {
    const order = [['bounce', 'chest', 'over'], ['over', 'bounce', 'chest'], ['chest', 'over', 'bounce']][n % 3];
    const set = (cc, i) => {
      const k = PASSES[order[i]];
      Object.assign(P(cc, 'p1'), { x: 320, y: 280 });
      Object.assign(P(cc, 'p2'), { x: 600, y: 280 });
      Object.assign(Rv(cc, 'r1'), k.gap === 'near' ? { x: 455, y: 280, pose: k.arms, front: true } : { x: 440, y: 130, pose: 'idle', front: true });
    };
    const court = { players: [{ id: 'p1', x: 320, y: 280 }, { id: 'p2', x: 600, y: 280 }], rivals: [{ id: 'r1', x: 455, y: 280 }], ball: 'p1', fixed: true, cam: { type: 'near', x: 460, y: 290 } };
    set(court, 0);
    return {
      court,
      moves: order.map((key, i) => () => ({
        ...buttonMove([btn('chest', 'Göğüs pası'), btn('bounce', 'Sektirme pası'), btn('over', 'Baş üstü pas')], [`b-${key}`], {
          say: i ? 'Top yine 4 numarada. Rakibe bak: hangi pas?' : '4 numaradan 8 numaraya pas. Rakibin kollarına bak: hangi pas?',
          wrong: (a) => ({ code: 'E_PASS_TYPE', text: a === 'b-chest' ? 'Göğüs hizasında rakip var: top ona çarpar. Kollarına bak, boş yerden geçir.' : a === 'b-bounce' ? (key === 'over' ? 'Rakip çömelmiş: yerden seken topu alır. Üstü boş.' : 'Arada kimse yok: sektirmek topu yavaşlatır.') : (key === 'bounce' ? 'Kollar yukarıda: üstten giden top eline gelir. Altı boş.' : 'Arada kimse yok: yüksek pas geç varır.'), ...(PASSES[key].gap === 'near' ? { fx: { type: 'press', rival: 'r1', x: 455, y: 280 } } : {}) }),
          apply(a, cc) { cc.ball = 'p1'; if (order[i + 1]) set(cc, i + 1); },
          ok: PASSES[key].why,
          // The chosen pass is really thrown, past the rival as they stood when the child chose.
          fx: { type: 'passto', style: key, to: 'p2', rival: 'r1', ...(PASSES[key].gap === 'near' ? { x: 455, y: 280, pose: PASSES[key].arms } : { x: 440, y: 130, pose: 'idle' }) },
        }),
      })),
    };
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
          say: i ? 'Devam: sıradaki pas kime?' : 'Topu 15 numaraya paslarla ulaştır: ilk pas kime?',
          kind: 'pass', actor: `p-${c.ball}`, mark: [P(c, 'p5')], options: open.map((p) => `p-${p.id}`),
          good: open.filter((p) => clear(c, P(c, c.ball), p) && chainOk(c, p.id, [...c.seen, p.id])).map((p) => `p-${p.id}`),
          wrong(a) {
            const to = P(c, a.slice(2)), from = P(c, c.ball), cut = cutters(c.rivals, from, to)[0];
            if (cut) return { code: 'E_OPEN_SPACE_PASS_BLOCKED', text: `${nr(cut.id)} numara bu pasın yolunda. Arası boş birini seç.`, fx: { type: 'steal', rival: cut.id, x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 } };
            return { code: 'E_OPEN_SPACE_COVERED', text: `Pas gider ama ${nr(to.id)} numaradan 15’e yol çıkmaz: top orada sıkışır. Bir sonraki pası da düşün.` };
          },
          apply(a, cc) { cc.ball = a.slice(2); cc.seen = [...cc.seen, cc.ball]; },
          ok: 'Güzel pas.',
        };
      };
      const why = (c) => pointMove(c, [P(c, 'p1'), P(c, 'p5')], { say: '15 numara öbür kanatta. Doğrudan pası hangi rakip keser? Ona dokun.', code: 'E_OPEN_SPACE_PASS_BLOCKED', ok: 'Evet: doğrudan yol kapalı.' });
      // The chain ends when the ball reaches 15, after two, three or four passes (four are enough for five players).
      return { court, moves: [why, move(0), move(1), move(2), move(3)], done: (c) => c.ball === 'p5', doneOk: 'Top öbür kanatta: savunma yetişemedi!' };
    };
    return [play(n), play(n + 1)];
  }

  // L12: against a zone, put a player in the gap, pull two defenders in, pass out. WABC Level 2, 2.4 offence against zone.
  function L12(n) {
    const court = { players: team([[430, 280], [620, 80], [500, 120], [625, 505], [330, 380]]).map((p) => (p.id === 'p3' ? { ...p, x: 520, y: 130 } : p)), rivals: rivals([[560, 200], [540, 330], [725, 140], [722, 282], [720, 425]]), ball: 'p1' };
    const spots = [{ id: 'a', x: 590, y: 244 }, { id: 'b', x: 642, y: 240 }, { id: 'c', x: 690, y: 322 }];
    if (n % 2) { // the other wing: the whole zone is turned over, not only the order of the spots
      for (const p of [...court.players, ...court.rivals, ...spots]) p.y = 560 - p.y;
    }
    const collapse = (first) => (c) => ({
      say: first ? '12 numara topu aldı, savunma ona kapanıyor. Adım atan İKİ rakibe sırayla dokun.' : 'Bir rakip daha geldi. O kim?',
      kind: 'collapse', options: c.rivals.map((r) => `r-${r.id}`).filter((id) => !(c.tapped || []).includes(id)), good: ['r-r1', 'r-r4'].filter((id) => !(c.tapped || []).includes(id)),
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
            say: 'Topu dışarı çıkar: önü boş ve potaya yakın arkadaşa sürükle.', kind: 'kick', actor: `p-${c.ball}`, options: mates.map((p) => `p-${p.id}`), good: free.map((p) => `p-${p.id}`),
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
          say: i ? 'Rakip yer değiştirdi. 4 numarayı yeniden yerleştir.' : 'Bu sefer savunmadayız. 4 numarayı savunma yerine sürükle.',
          spots: order, options: order.map((s) => `s-${s.id}`), good: [`s-${good}`], kind: 'guard', actor: 'p-p1',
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
    const court = { players: team([[430, 280], [330, 280 - side * 130], [560, 280 + side * 120]]), rivals: rivals([[470, 280 + side * 55], [505, 280 + side * 95]]), ball: 'p1', fixed: true, held: true };
    const names = ['sol', 'sağ'];
    const pivot = Math.floor(n / 2) % 2; // which foot is asked for: the one that steps, or the one that stays
    court.players[0].back = true;
    return {
      court,
      moves: [
        (c) => {
          const h = P(c, 'p1');
          // The child's own feet are the targets; we look at the player's back, so left is on the left.
          const spots = [{ id: 'a', x: h.x, y: h.y - 22, foot: 'l', of: 'p1', label: 'Sol ayak' }, { id: 'b', x: h.x, y: h.y + 22, foot: 'r', of: 'p1', label: 'Sağ ayak' }];
          const answer = pivot ? (first ? 'b' : 'a') : (first ? 'a' : 'b');
          return {
            say: `Sürmeyi bitirdin: önce ${names[first]} ayağın, sonra ${names[1 - first]} ayağın yere indi. ${pivot ? 'Kaldırıp yeniden basamayacağın sabit ayağa dokun.' : 'Adım atabileceğin ayağa dokun.'}`,
            spots, buttons: [btn('both', 'İkisiyle de')], kind: 'foot', cam: { type: 'near', x: h.x, y: h.y, d: 5 }, options: ['s-a', 's-b', 'b-both'], good: [`s-${answer}`],
            wrong: (a) => ({ code: 'E_PIVOT_FOOT', text: a === 'b-both' ? 'İki ayağı da kaldırıp basarsan hatalı yürüme olur: ilk inen ayak sabit kalır.'
              : pivot ? `O ayakla adım atabilirsin: ${names[first]} ayağın önce indiği için sabit olan odur.` : `İlk inen ${names[first]} ayak sabit ayaktır. Onunla adım atıp yeniden basarsan hatalı yürüme olur.`, fx: { type: 'whistle' } }),
            apply(a, cc) { P(cc, 'p1').back = false; }, ok: 'Doğru. İlk inen ayak sabittir: yerde döner, pas ya da şut için kalkabilir ama top elden çıkmadan yere basamaz.',
          };
        },
        (c) => {
          const h = P(c, 'p1');
          const three = [{ x: h.x - 60, y: h.y - side * 70, label: 'Geriye', ok: true }, { x: h.x + 10, y: h.y + side * 105, label: 'Rakibe' }, { x: h.x - 90, y: h.y + side * 20, label: 'Olduğun yerde' }];
          const spots = [0, 1, 2].map((i) => ({ ...three[(i + first + (n % 4 < 2 ? 0 : 1)) % 3], id: 'abc'[i] }));
          return {
            say: 'Topu korumak için 4 numarayı hangi yana döndürürsün? Sürükle.', kind: 'turn', actor: 'p-p1', spots, cam: { type: 'near', x: h.x, y: h.y },
            options: ['s-a', 's-b', 's-c'], good: [`s-${spots.find((s) => s.ok).id}`],
            wrong: (a) => ({ code: 'E_PIVOT_DIRECTION', text: spots.find((s) => `s-${s.id}` === a).label === 'Rakibe' ? 'Rakibe doğru döndün: top elinin ucunda kaldı. Adımını rakipten uzağa at, gövden arada kalsın.' : 'Yerinde beklersen rakip uzanıp topa dokunur. Sabit ayağın üstünde rakipten uzağa dön.', fx: { type: 'steal', rival: 'r1', x: h.x + 20, y: h.y + side * 20 } }),
            apply(a, cc) { Object.assign(P(cc, 'p1'), { x: h.x - 18, y: h.y - side * 18 }); }, ok: 'Sabit ayak üstünde döndün.',
          };
        },
        (c) => {
          const from = P(c, 'p1'), mates = c.players.filter((p) => p.id !== 'p1');
          return {
            say: 'Top elinde. Şimdi ne yaparsın?', kind: 'pass', actor: 'p-p1', buttons: [btn('dribble', 'Yeniden sür')], options: ['b-dribble', ...mates.map((p) => `p-${p.id}`)],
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
    push: { foul: true, why: 'İki elle itmek rakibi engelleyen temastır: fauldür.', rival: [472, 282], pose: 'trip', arms: 'push' },
    hold: { foul: true, why: 'Kollarla sarıp tutmak rakibin hareketini kısıtlar: fauldür.', rival: [462, 282], pose: 'ready', arms: 'hug' },
    clean: { foul: false, why: 'Kimse kimseye dokunmadı: temas yok, oyun sürer.', rival: [540, 350], pose: 'run', arms: 'idle' },
  };
  function L15(n) {
    const order = [['push', 'clean', 'hold'], ['clean', 'hold', 'clean'], ['hold', 'push', 'clean'], ['clean', 'push', 'clean']][n % 4];
    const [dx, dy] = [[0, 0], [-80, -60], [75, 55], [-45, 70]][n % 4];
    const scene = (cc, i) => {
      const k = CALLS[order[i]];
      Object.assign(P(cc, 'p2'), { x: 440 + dx, y: 280 + dy, pose: k.pose });
      Object.assign(Rv(cc, 'r3'), { x: k.rival[0] + dx, y: k.rival[1] + dy, pose: k.arms });
      cc.ball = 'p2'; cc.scene = i;
    };
    const court = { players: [{ id: 'p2', x: 440 + dx, y: 280 + dy }, { id: 'p1', x: 320 + dx, y: 200 + dy }], rivals: [{ id: 'r3', x: 520 + dx, y: 370 + dy }, { id: 'r4', x: 575 + dx, y: 285 + dy }], ball: 'p2', cam: { type: 'near', x: 440 + dx, y: 290 + dy } };
    scene(court, 0);
    const moves = [];
    order.forEach((key, i) => {
      const k = CALLS[key];
      moves.push((c) => ({ ...buttonMove([btn('foul', 'Düdük: faul!'), btn('play', 'Devam: temiz')], [k.foul ? 'b-foul' : 'b-play'], {
        say: `Hakem sensin. ${N(c, 'r3')} ile ${N(c, 'p2')} numaraya bak: düdük çalacak mısın?`,
        wrong: () => ({ code: 'E_REF_CALL', text: k.why, fx: { type: 'whistle' } }),
        apply(a, cc) { if (!k.foul && order[i + 1]) scene(cc, i + 1); },
        ok: k.why,
      }), kind: 'ref' }));
      if (!k.foul) return;
      moves.push((c) => ({
        say: 'Faul kimin? O oyuncuya dokun.', kind: 'who', options: ['r-r3', 'r-r4', 'p-p1'], good: ['r-r3'],
        wrong: () => ({ code: 'E_REF_WHO', text: 'Temasa kim sebep olduysa faul onundur.' }), apply() {}, ok: 'Faul yazıldı.',
      }));
      moves.push((c) => ({
        say: 'Adil oyun zamanı: kimin yanına gidip elini uzatırsın?', kind: 'care', options: ['p-p2', 'r-r4', 'p-p1'], good: ['p-p2'],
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
        { r: [[190, 130], [320, 330], [230, 430]], p: [[245, 185], [270, 290], [190, 380]], land: 0, out: [380, 500] },
        { r: [[330, 180], [200, 330], [310, 400]], p: [[270, 200], [180, 260], [250, 380]], land: 2, out: [600, 45] },
      ][k % 3];
      const court = { players: [...team(lay.p), { id: 'p4', x: lay.out[0], y: lay.out[1] }], rivals: rivals(lay.r), ball: null, hoop: -1, wideHoop: true };
      const ids = ['p1', 'p2', 'p3'];
      const match = (i) => (c) => {
        const me = P(c, ids[i]), mine = nearest(c.rivals, me);
        return {
          say: i ? `Peki ${N(c, ids[i])} numara kimi tutacak?` : `Rakip şut attı! Herkes bir rakibi arkasında tutacak. ${N(c, ids[i])} numara kimi tutsun?`,
          who: ids[i], options: c.rivals.map((r) => `r-${r.id}`), good: [`r-${mine.id}`], kind: 'boxout', actor: `p-${ids[i]}`,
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
            say: 'Top çemberden sekti: sarı halkaya düşüyor! En yakın oyuncumuza dokun.', kind: 'loose', mark: [{ x: P(c, winner).x - 30, y: P(c, winner).y }],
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

  // L17: time-out. Three friends show three different needs; which one needs this sentence? FIBA rules art. 36.1.
  const NEEDS = {
    sad: { line: '“Olsun, sıradaki girer.”', why: 'Başı önde duran arkadaş şutu kaçırdığına üzgün: bu söz ona.' },
    tired: { line: '“Koça haber verelim, biraz dinlen.”', why: 'Ellerini dizine dayayan arkadaş yorgun: dinlenmesi gerek.' },
    open: { line: '“Gözüm sende, boşa çık, atacağım.”', why: 'Kollarını açan arkadaş pas bekliyor: ona söz ver.' },
  };
  function L17(n) {
    const kinds = ['sad', 'tired', 'open'];
    const who = ['p1', 'p2', 'p3'];
    const poses = [kinds, ['open', 'sad', 'tired'], ['tired', 'open', 'sad']][n % 3];
    const ask = [['tired', 'open', 'sad'], ['sad', 'tired', 'open'], ['open', 'sad', 'tired']][(n + Math.floor(n / 3)) % 3];
    const court = { players: team([[300, 300], [430, 280], [560, 300]]).map((p, i) => ({ ...p, pose: poses[i] })), rivals: [], ball: null, cam: { type: 'near', x: 430, y: 300, wide: true }, front: true };
    return {
      court,
      moves: ask.map((need) => () => ({
        say: `Mola! Kaptan sensin. ${NEEDS[need].line} Bu sözü hangi arkadaşın duymalı? Ona dokun.`, kind: 'need', need,
        options: who.map((id) => `p-${id}`), good: [`p-${who[poses.indexOf(need)]}`],
        wrong: () => ({ code: 'E_TALK_BLAME', text: 'Güzel bir söz ama onun derdi başka. Duruşuna bak: üzgün mü, yorgun mu, pas mı bekliyor?' }),
        apply() {}, ok: NEEDS[need].why,
      })),
    };
  }

  // L18: substitutes warm up before entering; the team cools down after. WABC Level 1, 3.3.1 "Warm up and cool down".
  function L18(n) {
    const at = [[220, 120], [420, 110], [620, 120], [420, 400]];
    const turn = (list, k) => [...list.slice(k), ...list.slice(0, k)];
    const warm = [{ label: 'Hafif koşu', pose: 'run' }, { label: 'Hareketli germe', pose: 'wave' }, { label: 'Toplu çalışma', pose: 'dribble' }, { label: 'Maç temposu', pose: 'tackle' }];
    const places = turn(at, n % 4);
    const court = { players: warm.map((w, i) => ({ id: ['p1', 'p2', 'p3', 'p4'][i], x: places[i][0], y: places[i][1] - 40, pose: w.pose })), rivals: [], ball: null, front: true };
    const mix = [[2, 0, 3, 1], [1, 3, 0, 2], [3, 1, 2, 0], [2, 3, 1, 0]][n % 4];
    const stations = mix.map((w, i) => ({ id: 'abcd'[i], x: places[i][0], y: places[i][1] + 80, label: warm[w].label, step: w }));
    court.players.forEach((p, i) => { p.pose = warm[mix[i]].pose; });
    const warmMove = (i) => () => ({
      say: i ? 'Sıradaki durak hangisi?' : 'Yedekler oyuna girmeden ısınacak. İlk durak hangisi? Kolaydan zora git.',
      kind: 'order', spots: stations.filter((s) => s.step >= i), options: stations.filter((s) => s.step >= i).map((s) => `s-${s.id}`), good: [`s-${stations.find((s) => s.step === i).id}`],
      wrong: () => ({ code: 'E_WARM_ORDER', text: 'Isınma yavaştan hızlıya gider: önce nabzı yükselt, sonra eklemleri hareketle aç, sonra topla, en son maç temposu.' }),
      apply(a, cc) {
        if (i < 2) return;
        // Warm-up over: 12 comes off the court to cool down in front, the others wait at the back.
        [['p1', 250, 70], ['p2', 420, 60], ['p4', 590, 70]].forEach(([id, x, y]) => Object.assign(P(cc, id), { x, y, pose: 'ready' }));
        Object.assign(P(cc, 'p3'), { x: 420, y: 250, pose: 'tired' });
      },
      ok: ['Nabız yükseldi.', 'Eklemler açıldı.', 'El topa alıştı; son olarak maç temposu. Hazırlar!'][i],
    });
    const slots = [300, 480, 660];
    const names = [{ id: 'e', label: 'Yavaş yürüyüş' }, { id: 'f', label: 'Son sürat koşu' }, { id: 'g', label: 'Durarak germe' }];
    const cool = names.map((s, k) => ({ ...s, x: slots[[0, 1, 2, 1][(n + k * 2) % 3]], y: 300 }));
    cool.forEach((s, k) => { s.x = slots[(k + n) % 3]; s.y = 400; });
    const coolMove = (i) => () => ({
      say: i ? 'Ardından?' : 'Oyundan çıkan 12 numara soğuyacak. Önce hangisini yapsın?',
      kind: 'order', spots: [[0, 1, 2], [2, 0, 1], [1, 2, 0], [2, 1, 0]][n % 4].map((k) => cool[k]).filter((s) => !i || s.id !== 'e'), options: [[0, 1, 2], [2, 0, 1], [1, 2, 0], [2, 1, 0]][n % 4].map((k) => cool[k].id).filter((id) => !i || id !== 'e').map((id) => `s-${id}`), good: [i ? 's-g' : 's-e'],
      wrong: () => ({ code: 'E_COOL_ORDER', text: 'Soğumada tempo düşer: önce yavaş yürüyüş, sonra durarak germe. Son sürat koşu soğutmaz.' }),
      apply() {}, ok: i ? 'Kaslar gevşedi.' : 'Nefes yavaşladı.',
    });
    return { court, moves: [warmMove(0), warmMove(1), warmMove(2), coolMove(0), coolMove(1)] };
  }

  // L19: substitution — read who is tired, go to the scorer's table, wait for a dead ball. FIBA rules 2024, art. 19.
  function L19(n) {
    const tired = ['p3', 'p1', 'p4', 'p2'][n % 4];
    const court = {
      players: [...team([[200, 250], [430, 150], [450, 330], [640, 260]]).map((p) => ({ ...p, pose: p.id === tired ? 'tired' : 'ready' })), { id: 'p6', x: 300, y: 55, pose: 'ready' }, { id: 'p7', x: 380, y: 55, pose: 'sit' }],
      rivals: rivals([[280, 300], [520, 220]]), ball: 'r1', things: [{ id: 'table', x: 520, y: 40 }],
    };
    return {
      court,
      moves: [
        (c) => ({
          say: 'Sahadaki arkadaşlarına bak: kimin dinlenmesi gerekiyor? Ona dokun.', kind: 'tired', options: ['p-p1', 'p-p2', 'p-p3', 'p-p4'], good: [`p-${tired}`],
          wrong: () => ({ code: 'E_SUB_WHO', text: 'O hâlâ dik ve hazır. Ellerini dizine dayamış, soluklanan arkadaşını bul.' }), apply() {}, ok: 'İyi gözlem.',
        }),
        (c) => ({
          say: 'Yerine 9 numara girecek. 9 numarayı önce gitmesi gereken yere sürükle.', who: 'p6', kind: 'table', actor: 'p-p6', options: ['h-table', 'p-p7', 'r-r1'], good: ['h-table'],
          wrong: () => ({ code: 'E_SUB_TIMING', text: 'Değişiklik isteyen yedek, skor masasına gidip bildirir.' }),
          apply(a, cc) { Object.assign(P(cc, 'p6'), { x: 500, y: 75 }); }, ok: 'Masaya bildirildi.',
        }),
        (c) => ({ ...buttonMove([btn('now', 'Top oyundayken hemen sahaya koş'), btn('dead', 'Hakemin işaretini bekle')], ['b-dead'], {
          say: 'Top hâlâ oyunda. 9 numara ne yapsın?',
          wrong: () => ({ code: 'E_SUB_TIMING', text: 'Oyun sürerken sahaya girilmez: top ölüp süre durunca, hakem işaret edince girilir.', fx: { type: 'whistle' } }),
          apply(a, cc) { Object.assign(P(cc, 'p6'), { x: P(cc, tired).x, y: P(cc, tired).y }); Object.assign(P(cc, tired), { x: 300, y: 55, pose: 'sit' }); cc.ball = null; },
          ok: 'Düdük! Değişiklik yapıldı.',
        }), kind: 'dead' }),
      ],
    };
  }

  // L20: the last plays — how many points do we need? FIBA rules 2024, art. 16.2.1. The basket is at (850, 280).
  const toRim = (q) => Math.hypot((850 - q.x) * 0.0335, (q.y - 280) * 0.032);
  const L20_SETS = {
    // spots for the shooter: [good, second, third]; after the pass: free mate, marked mate, mate behind a cut lane
    three: { spots: [[660, 140], [720, 370], [655, 430]], guard: 2, free: [655, 425], marked: [575, 285], mark: [614, 300], cut: [815, 58], block: [738, 96], loose: [[560, 260], [700, 400]] },
    two: { spots: [[720, 195], [715, 375], [500, 440]], guard: 1, free: [728, 385], marked: [625, 335], mark: [663, 352], cut: [805, 78], block: [762, 137], loose: [[600, 300], [690, 420]] },
  };
  function L20(n) {
    const play = (k, three) => {
      const flip = k % 4 >= 2, set = L20_SETS[three ? 'three' : 'two'];
      const at = ([x, v]) => ({ x, y: flip ? 560 - v : v });
      const guarded = at(set.spots[set.guard]);
      const court = { players: team([[430, 280], [330, 190], [300, 400], [480, 300]]), rivals: rivals([[395, at([0, 345]).y], [560, at([0, 370]).y], [guarded.x - 30, guarded.y]]), ball: 'p1', wideHoop: true };
      court.players[1].y = at([0, 190]).y; court.players[2].y = at([0, 400]).y;
      const spots = [1, 2, 0].map((j) => set.spots[(j + k) % 3]).map((q, i) => ({ ...at(q), id: 'abc'[i] }));
      const aim = at(set.spots[0]);
      const good = spots.find((q) => q.x === aim.x && q.y === aim.y).id;
      const closed = Math.floor(k / 2) % 2 === (three ? 0 : 1); // a rival reaches the shooter in every other layout
      // Which team mate is free changes with the layout.
      const [free, marked, cut] = [0, 1, 2].map((i) => ['p1', 'p2', 'p3'][(i + k + (three ? 0 : 1)) % 3]);
      return {
        court,
        moves: [
          (c) => ({
            say: three ? `Son hücum, 3 sayı geridesin. ${N(c, 'p4')} numarayı şut atacağı yere sürükle.` : `2 sayı yeter: ${N(c, 'p4')} numarayı en rahat atacağı yere sürükle.`, kind: 'last', actor: 'p-p4',
            spots, options: spots.map((q) => `s-${q.id}`), good: [`s-${good}`],
            wrong(a) {
              const q = spots.find((x) => `s-${x.id}` === a);
              if (holdersOf(c.rivals, q).length) return { code: 'E_SCORE_COVERED', text: 'Orada rakip bekliyor: şutun bloklanır. Boş yeri bul.' };
              return { code: 'E_SCORE_POINTS', text: three ? 'O yer üçlük çizgisinin içinde: basket 2 sayı eder, bize 3 lazım. Çizginin dışına geç.' : 'O yer potadan çok uzak: son saniyede oradan isabet zor. Potaya yakın boş yeri seç.' };
            },
            apply(a, cc) { const q = spots.find((x) => `s-${x.id}` === a); Object.assign(P(cc, 'p4'), { x: q.x, y: q.y }); },
            ok: 'Yerini aldı.',
          }),
          (c) => ({
            ...passMove(c, { say: `Topu ${N(c, 'p4')} numaraya sürükle.`, only: 'p4', code: 'E_SCORE_COVERED', otherText: `Şutu atacak olan ${N(c, 'p4')} numara: pası ona ver.`, ok: 'Top şutörde!' }),
            // While the ball is on its way everybody moves: in some layouts a rival runs at the shooter.
            apply(a, cc) {
              cc.ball = a.slice(2);
              const me = P(cc, 'p4');
              Object.assign(P(cc, free), at(set.free));
              Object.assign(P(cc, marked), at(set.marked));
              Object.assign(P(cc, cut), at(set.cut));
              Object.assign(Rv(cc, 'r2'), at(set.mark));
              Object.assign(Rv(cc, 'r3'), at(set.block));
              Object.assign(Rv(cc, 'r1'), closed ? { x: me.x - 46, y: me.y + (me.y < 280 ? 18 : -18) } : at(set.loose[0]));
            },
          }),
          (c) => {
            const shooter = P(c, 'p4'), mates = c.players.filter((p) => p.id !== 'p4');
            const fine = (p) => !holdersOf(c.rivals, p).length && !cutters(c.rivals, shooter, p).length;
            return {
              say: closed ? `Bir rakip ${N(c, 'p4')} numaraya yetişti!${three ? ' Yine 3 sayı gerek.' : ''} Topu sürükle: potaya mı, boş arkadaşa mı?` : `${N(c, 'p4')} numaranın önü açık mı? Topu sürükle: potaya mı, bir arkadaşa mı?`, kind: 'shot', actor: 'p-p4',
              options: ['h-hoop', ...mates.map((p) => `p-${p.id}`)], good: closed ? mates.filter(fine).map((p) => `p-${p.id}`) : ['h-hoop'],
              wrong(a) {
                if (a === 'h-hoop') return { code: 'E_SCORE_COVERED', text: 'Rakip elini uzattı: şutun bloklanır. Boşta bekleyen arkadaşını bul.', fx: { type: 'block', rival: 'r1', x: shooter.x + 30, y: shooter.y } };
                if (!closed) return { code: 'E_SCORE_COVERED', text: 'Senin önün boş ve yerin iyi: pas vermek süreyi yer. Şutu at.' };
                const p = P(c, a.slice(2));
                return { code: 'E_SCORE_COVERED', text: holdersOf(c.rivals, p).length ? 'Onun dibinde rakip var: topu alsa da şut atamaz.' : 'Ona giden pas yolunun üstünde rakip duruyor: top kapılır.' };
              },
              apply(a, cc) { if (a !== 'h-hoop') cc.ball = a.slice(2); },
              ok: three ? 'ÜÇLÜK YOLDA!' : 'Güzel karar!',
            };
          },
        ],
      };
    };
    return [play(n, true), play(n + 1, false)];
  }

  // L21 (transfer): handball. The same two ideas (free space, free pass line) and one handball rule the child
  // has not met: only the goalkeeper may be inside the goal area (IHF Rules of the Game, rule 6:1). Court 40 x 20 m,
  // goal 3 x 2 m, goal area 6 m (rule 1). The goal stands at world x = 20 m, which is board x = 1047.
  const HAND_GOAL = 450 + 20 / 0.0335;
  const inArea = (s) => {
    const dx = (HAND_GOAL - s.x) * 0.0335, z = Math.abs(s.y - 280) * 0.032;
    return Math.hypot(dx, Math.max(0, z - 1.5)) < 6;
  };
  function L21(n) {
    const play = (k) => {
      const lay = [
        { a: [690, 400], b: [800, 130], c: [880, 450], e: [630, 160], good: [780, 150], area: [960, 150], cover: [790, 420], cut: [880, 110], d1: [800, 425], d2: [795, 275] },
        { a: [690, 150], b: [800, 430], c: [880, 110], e: [630, 400], good: [780, 410], area: [965, 420], cover: [790, 140], cut: [880, 455], d1: [800, 135], d2: [795, 285] },
        { a: [660, 280], b: [780, 440], c: [850, 100], e: [640, 130], good: [850, 450], area: [940, 360], cover: [830, 130], cut: [800, 210], d1: [830, 165], d2: [735, 250] },
        { a: [660, 300], b: [780, 110], c: [850, 465], e: [640, 430], good: [850, 110], area: [940, 200], cover: [830, 430], cut: [800, 360], d1: [830, 395], d2: [735, 330] },
      ][k % 4];
      const at = ([x, y]) => ({ x, y });
      const court = {
        players: [{ id: 'p1', ...at(lay.a) }, { id: 'p2', ...at(lay.b) }, { id: 'p3', ...at(lay.c) }, { id: 'p4', ...at(lay.e) }],
        rivals: [{ id: 'r1', ...at(lay.d1) }, { id: 'r2', ...at(lay.d2) }, { id: 'r3', x: HAND_GOAL - 40, y: 280, keeper: true }],
        ball: 'p1', held: true, sport: 'hand', fixed: true,
      };
      const spots = ['good', 'area', 'cover', 'cut'].map((key) => ({ key, ...at(lay[key]) }));
      const order = [0, 1, 2, 3].map((i) => spots[(i + k + 1) % 4]).map((q, i) => ({ ...q, id: 'abcd'[i] }));
      return {
        court,
        moves: [
          (c) => {
            const from = P(c, c.ball);
            const fine = (q) => !inArea(q) && !holdersOf(c.rivals, q).length && !cutters(c.rivals, from, q).length;
            return {
              say: `Hentbol: kalenin önündeki yarım daire kale alanıdır, oraya yalnız kaleci girer. Pas alabilsin diye ${N(c, 'p2')} numarayı sürükle.`,
              kind: 'handspace', actor: 'p-p2', who: 'p2', spots: order, options: order.map((q) => `s-${q.id}`), good: order.filter(fine).map((q) => `s-${q.id}`),
              wrong(a) {
                const q = order.find((x) => `s-${x.id}` === a);
                if (inArea(q)) return { code: 'E_NEW_AREA', text: 'Orası kale alanı: hentbolda oraya yalnız kaleci girebilir. Yarım dairenin dışında kal.' };
                if (holdersOf(c.rivals, q).length) return { code: 'E_NEW_SPACE', text: 'Orada rakip dibinde. Rakibin yetişemediği yere git.' };
                return { code: 'E_NEW_PASS', text: 'Orası boş ama pas yolunun üstünde rakip var: top ona takılır.' };
              },
              apply(a, cc) {
                const q = order.find((x) => `s-${x.id}` === a), p = P(cc, 'p2'); p.x = q.x; p.y = q.y;
                // The defence answers: one mate is marked, the lane to another is closed, one stays free.
                const [, marked, cut] = [0, 1, 2].map((i) => ['p2', 'p3', 'p4'][(i + k) % 3]);
                const carrier = P(cc, cc.ball), m = P(cc, marked), x = P(cc, cut);
                Object.assign(Rv(cc, 'r1'), { x: m.x + 40, y: m.y + (m.y < 280 ? 14 : -14) });
                Object.assign(Rv(cc, 'r2'), { x: Math.round((carrier.x + x.x) / 2), y: Math.round((carrier.y + x.y) / 2) });
              },
              ok: 'Yerini buldun. Savunma da yer değiştirdi.',
            };
          },
          (c) => {
            const from = P(c, c.ball), mates = c.players.filter((p) => p.id !== c.ball);
            const fine = (p) => !holdersOf(c.rivals, p).length && !cutters(c.rivals, from, p).length;
            return {
              say: 'Topu kime atarsın? Rakipsiz ve pas yolu açık arkadaşına sürükle.', kind: 'pass', actor: `p-${c.ball}`,
              options: mates.map((p) => `p-${p.id}`), good: mates.filter(fine).map((p) => `p-${p.id}`),
              wrong: (a) => (holdersOf(c.rivals, P(c, a.slice(2))).length
                ? { code: 'E_NEW_SPACE', text: 'Onun dibinde rakip var: pası kapar.' }
                : { code: 'E_NEW_PASS', text: 'Ona giden yolun üstünde rakip duruyor: top takılır.' }),
              apply(a, cc) { cc.ball = a.slice(2); },
              ok: 'Pas geçti.',
            };
          },
        ],
      };
    };
    return [play(n), play(n + 1)];
  }

  // ---- levels and the one path through them -------------------------------------------------
  const DEFS = [
    { title: 'Bir pas, bir boşluk', phase: 'guided', phases: ['guided'], make: L01, variants: 2, rule: 'K1', errors: ['E_PASS_INTERCEPT', 'E_MOVE_INTO_COVERAGE', 'E_PASS_REASON'] },
    { title: 'Baskıyı okuyup topu sür', phase: 'guided', phases: ['guided'], make: L02, variants: 2, rule: 'K2', errors: ['E_DRIBBLE_PRESSURE', 'E_DRIBBLE_DISCONNECTED'] },
    { title: 'Gövdeni kalkan yap', phase: 'independent', phases: ['independent'], make: L03, variants: 4, rule: 'K9', errors: ['E_TRANSFER_PRESSURE', 'E_TRANSFER_REASON'] },
    { title: 'Perde, kat, pas', phase: 'guided', phases: ['guided','independent'], make: L04, variants: 2, rule: 'K3', errors: ['E_SCREEN_ILLEGAL', 'E_CUT_THROUGH_SCREEN', 'E_PASS_COVERED'] },
    { title: 'Turnike: yol ve pano', phase: 'guided', phases: ['guided','independent'], make: L05, variants: 2, rule: 'K4', errors: ['E_SHOT_COVERED_WINDOW', 'E_SHOT_AIM'] },
    { title: 'Saha güvenliği kontrolü', phase: 'guided', phases: ['guided','independent'], make: L06, variants: 2, rule: 'K5', errors: ['E_SAFETY_FALSE_ALARM', 'E_SAFETY_ACTION_MISMATCH', 'E_SAFETY_REASON'], points: false },
    { title: 'Pas türünü seç', phase: 'guided', phases: ['guided'], make: L07, variants: 3, rule: 'K6', errors: ['E_PASS_TYPE'], points: false },
    { title: 'Oyunun yönünü değiştir', phase: 'independent', phases: ['independent'], make: L08, variants: 2, rule: 'K10', errors: ['E_OPEN_SPACE_PASS_BLOCKED', 'E_OPEN_SPACE_COVERED'] },
    { title: 'Serbest atış dizilişi', phase: 'guided', phases: ['guided'], make: L09, variants: 4, rule: 'K20', errors: ['E_FT_PLACE'], points: false },
    { title: 'Yardım savunmasını zamanla', phase: 'guided', phases: ['guided','independent'], make: L10, variants: 4, rule: 'K7', errors: ['E_HELP_CUT_EARLY', 'E_HELP_CUT_LATE', 'E_HELP_PASS_BLOCKED', 'E_HELP_EVIDENCE_MISREAD'] },
    { title: 'Hızlı hücum: 3’e 2', phase: 'guided', phases: ['guided','independent'], make: L11, variants: 6, rule: 'K8', errors: ['E_FB_FREE_MISSED', 'E_FB_SAME_LANE', 'E_FB_PASS_EARLY', 'E_FB_PASS_LATE', 'E_FB_FORCED_SHOT', 'E_FB_COVERED_MATE'] },
    { title: 'Alan savunmasını çöz', phase: 'guided', phases: ['guided'], make: L12, variants: 2, rule: 'K11', errors: ['E_ZONE_GAP', 'E_ZONE_PASS', 'E_ZONE_COLLAPSE', 'E_ZONE_KICK'] },
    { title: 'Savunmada araya gir', phase: 'independent', phases: ['independent'], make: L13, variants: 3, rule: 'K12', errors: ['E_DEF_BETWEEN'], points: false },
    { title: 'Sabit ayak', phase: 'guided', phases: ['guided'], make: L14, variants: 4, rule: 'K13', errors: ['E_PIVOT_FOOT', 'E_PIVOT_DIRECTION', 'E_PIVOT_PASS'] },
    { title: 'Düdük sende', phase: 'guided', phases: ['guided'], make: L15, variants: 4, rule: 'K14', errors: ['E_REF_CALL', 'E_REF_WHO', 'E_REF_HELP'], points: false },
    { title: 'Ribaund ve çıkış', phase: 'independent', phases: ['independent'], make: L16, variants: 3, rule: 'K15', errors: ['E_REBOUND_MATCH', 'E_REBOUND_BALL'] },
    { title: 'Mola: kim neyi duymalı?', phase: 'guided', phases: ['guided'], make: L17, variants: 6, rule: 'K16', errors: ['E_TALK_BLAME'], points: false },
    { title: 'Isın ve soğu', phase: 'guided', phases: ['guided'], make: L18, variants: 4, rule: 'K17', errors: ['E_WARM_ORDER', 'E_COOL_ORDER'], points: false },
    { title: 'Oyuncu değişikliği', phase: 'guided', phases: ['guided'], make: L19, variants: 4, rule: 'K18', errors: ['E_SUB_WHO', 'E_SUB_TIMING'], points: false },
    { title: 'Son saniyeler', phase: 'independent', phases: ['independent'], make: L20, variants: 4, rule: 'K19', errors: ['E_SCORE_COVERED', 'E_SCORE_POINTS'] },
    { title: 'Yeni oyun: hentbol', phase: 'independent', phases: ['independent'], make: L21, variants: 2, rule: 'K21', errors: ['E_NEW_SPACE', 'E_NEW_PASS', 'E_NEW_AREA'], points: false },
  ];
  // What the coach explains before asking (the term is met on the court), and the reminder behind the hint button.
  const TEACH = [
    ['Pas yolu, toptan arkadaşına giden düz çizgidir. Çizgide rakip yoksa pas geçer.', 'Toptan arkadaşına düz bir çizgi düşün: üstünde rakip var mı?'],
    ['Top sürmek, topu tek elle sektirerek ilerlemektir. Rakibin yetiştiği yerden uzak sür.', 'Yakın ve rakipsiz bir adım ara.'],
    ['Gövdeni topla rakibin arasında tutarsan rakip topa uzanamaz. Top rakipten uzak elde olur.', 'Rakip hangi yanında? Top öbür elde olsun.'],
    ['Perde: arkadaşın için rakibin yolunda kıpırdamadan durmaktır. Kat: boş yere hızlı koşu.', 'Perdeci, rakiple arkadaşının arasında durur.'],
    ['Turnike, koşarak potanın dibinden atılan atıştır. Top panoya vurup çembere iner.', 'Boş yoldan gir; panoda kendi tarafını kullan.'],
    ['İkinci yarı başlamadan saha yeniden kontrol edilir: takılınacak ya da kayılacak şey oyun alanında kalmaz.', 'Çizginin içinde yere bak.'],
    ['Üç pas vardır: göğüs pası düz gider, sektirme yerden seker, baş üstü yukarıdan aşar.', 'Rakibin kolları nerede? Boş kalan yerden geçir.'],
    ['Topu bir yandan öbür yana paslarla taşımak savunmayı yorar: buna yön değiştirmek denir.', 'Her pasta bir sonraki pası da düşün.'],
    ['Serbest atışta şeritte potaya en yakın iki yer atışı kullananın rakiplerine, sonraki iki yer takım arkadaşlarına aittir.', 'Atışı kim kullanıyor? En yakın iki yer onun rakibinin.'],
    ['Yardım savunması: bir rakip kendi adamını bırakıp topa gelir. Arkasında boşluk kalır.', 'Rakipler yerinde mi, biri topa mı geliyor?'],
    ['Hızlı hücum, savunma yetişmeden koşmaktır. Topu süren ortada, iki arkadaş kanatlarda koşar; rakip sana gelince pas ver.', 'Rakip henüz uzaktaysa sür; yanına geldiyse boş arkadaşı bul.'],
    ['Alan savunması: rakipler adam değil bölge tutar. İki rakibin arasındaki boşluğa gir.', 'İki rakibin ortasını ara.'],
    ['Savunmada yerin, rakiple kendi potanın arasıdır.', 'Rakipten potaya bir çizgi düşün: onun üstünde dur.'],
    ['Sabit ayak: sürmeyi bitirince ilk yere basan ayaktır. Öbür ayakla dönersin.', 'Hangi ayak önce indi?'],
    ['Hakem temasa bakar: itmek ve tutmak fauldür; dokunmadan yerinde durmak değildir.', 'İki oyuncu birbirine dokunuyor mu?'],
    ['Ribaund, potadan dönen topu almaktır. Önce yanındaki rakibi arkanda tut.', 'Herkes kendine en yakın rakibi alır.'],
    ['Mola, oyunun durduğu kısa konuşmadır. İyi kaptan arkadaşının duruşunu okur.', 'Başı önde: üzgün. Eller dizde: yorgun. Kollar açık: pas bekliyor.'],
    ['Isınma yavaştan hızlıya gider; soğumada tempo yavaş yavaş düşer.', 'Sıradaki, bir öncekinden biraz daha zor olsun; soğurken biraz daha sakin.'],
    ['Oyuncu değişikliği skor masasına bildirilir; top oyunda değilken hakem işaretiyle girilir.', 'Önce masa, sonra hakemin işareti.'],
    ['Basket 2 sayıdır; büyük yayın (üçlük çizgisi) dışından atılırsa 3 sayıdır.', 'Kaç sayı lazım? Rakip nerede?'],
    ['Bu kez koç göstermiyor: basketbolda öğrendiğin boş alan ve pas yolunu yeni bir oyunda kullan.', 'Yarım dairenin dışında, rakipsiz ve pas yolu açık yeri ara.'],
  ];
  const LEVELS = DEFS.map((d, i) => ({ id: LID(i + 1), title: d.title, phase: d.phase, errors: d.errors }));
  // The match, in playing order (level numbers): first half, half-time warm-up and court check, second half.
  const ORDER = [1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 18, 6, 19, 11, 13, 14, 15, 16, 17, 20, 21];
  const STEPS = ORDER.flatMap((n) => DEFS[n - 1].phases.map((phase) => ({ li: n - 1, levelId: LID(n), phase })));
  const HALF = STEPS.findIndex((s) => s.li === 17);
  const LAST = STEPS.length - 1;
  const LAST_MATCH = STEPS.findIndex((s) => s.li === 19); // the last seconds of the basketball match
  const ERROR_TO_LEVEL = Object.fromEntries(DEFS.flatMap((d, i) => d.errors.map((code) => [code, LID(i + 1)])));

  // The match table: for every step its period, the clock, what Yıldızlar score before the task (theirs) and what
  // ERA scores when the child succeeds (ours). The score is nothing but the sum of these baskets, all shown.
  const CLOCKS = ['10:00', '9:15', '8:30', '7:45', '7:00', '6:15', '5:30', '4:45', '4:00', '3:15', '2:30', '1:45', '1:00'];
  const SECOND = ['10:00', '8:40', '7:20', '6:00', '4:40', '3:20', '2:00', '1:10'];
  // By level and phase: [ERA on success, Yıldızlar before]. ERA leads, falls behind and wins at the very end.
  const SCORES = {
    '1guided': [2, 0], '2guided': [2, 3], '3independent': [2, 0], '4guided': [2, 0], '4independent': [2, 2], '5guided': [2, 3], '5independent': [2, 0],
    '8independent': [3, 3], '9guided': [1, 0], '10guided': [2, 2], '10independent': [2, 3], '12guided': [2, 3],
    '19guided': [0, 2], '11guided': [2, 3], '11independent': [2, 3], '14guided': [2, 3], '16independent': [3, 3], '20independent': [5, 3],
  };
  const BOARD = (() => {
    let first = 0, second = 0;
    const half = STEPS.findIndex((x) => x.li === 17);
    const resume = STEPS.findIndex((x, i) => i > half && x.li !== 5);
    return STEPS.map((step, i) => {
      const [ours, theirs] = SCORES[`${step.li + 1}${step.phase}`] || [0, 0];
      const row = { period: i < half ? '1. YARI' : i < resume ? 'DEVRE ARASI' : '2. YARI', clock: '', ours, theirs };
      if (row.period === '1. YARI') row.clock = CLOCKS[first++];
      if (row.period === '2. YARI') row.clock = SECOND[second++] || '';
      if (step.li === 19) Object.assign(row, { period: '2. YARI', clock: '0:40' });
      else if (step.li === 20) Object.assign(row, { period: 'YENİ OYUN', clock: '' });
      return row;
    });
  })();
  const scoreBefore = (si) => BOARD.slice(0, si).reduce((sum, row) => [sum[0] + row.ours, sum[1] + row.theirs], [0, 0]);

  // In the levels where a number would soon be learnt by heart, the shirts change with the variant.
  const SHIRTS_OURS = ['4', '8', '12', '6', '15', '9', '14'], SHIRTS_THEIRS = ['2', '5', '7', '10', '11'];
  const ROTATING = [14, 15, 19, 20];
  const shirtsFor = (v) => Object.fromEntries(Object.entries(NUM).map(([id, n]) => {
    const pool = id[0] === 'p' ? SHIRTS_OURS : SHIRTS_THEIRS;
    return [id, pool[(pool.indexOf(n) + v) % pool.length]];
  }));

  // The plays (tasks) of one step. Variant: another layout first, then also mirrored top-bottom.
  function plays(si, v) {
    const { li, phase } = STEPS[si], d = DEFS[li];
    const made = d.make(v % d.variants, phase);
    const list = Array.isArray(made) ? made : [made];
    const flip = li === 10 ? v % 2 === 1 : Math.floor(v / d.variants) % 2 === 1;
    // Courts where left and right are part of the task stay as written.
    const num = ROTATING.includes(li) ? { num: shirtsFor(v) } : {};
    return list.map((play) => ({ ...play, court: { ...play.court, ...num } })).map((play) => (flip && !play.court.fixed ? mirrored(play) : play));
  }
  const my = (p) => ({ ...p, y: 560 - p.y });
  function mirrored(play) {
    const c = play.court;
    return {
      ...play,
      court: { ...c, players: c.players.map(my), rivals: c.rivals.map(my), ...(c.things ? { things: c.things.map(my) } : {}) },
      // Moves are written in the unmirrored court; the view mirrors what it draws.
      moves: play.moves,
      mirror: true,
    };
  }

  const copy = (c) => ({ ...c, players: c.players.map((p) => ({ ...p })), rivals: c.rivals.map((p) => ({ ...p })), ...(c.things ? { things: c.things.map((t) => ({ ...t })) } : {}), ...(c.lanes ? { lanes: { ...c.lanes } } : {}) });
  const flipCourt = (c) => mirrored({ court: c, moves: [] }).court;
  const DEMO_MOVES = 3;
  // The court before move `k` of task `t`, replayed from the start with the picks made so far.
  function replay(play, picks) {
    const court = copy(play.mirror ? flipCourt(play.court) : play.court); // rules always think unmirrored
    for (let i = 0; i < picks.length; i += 1) play.moves[i](court).apply(picks[i], court);
    return court;
  }
  // Each move has a name that stays the same on another layout: its kind and how often that kind came before.
  function moveKeys(play) {
    const court = replay(play, []), seen = {}, keys = [];
    for (let i = 0; i < play.moves.length; i += 1) {
      const move = play.moves[i](court), kind = move.kind || 'x';
      seen[kind] = (seen[kind] || 0) + 1;
      keys.push(`${kind}#${seen[kind]}`);
      if (!play.done?.(court)) move.apply(move.good[0], court);
    }
    return keys;
  }
  // In a repeat the moves that were already right are played by the team: the child meets only the missed ones.
  // How many moves the play takes when every answer is right (a chain may end before its last written move).
  function playLength(play) {
    const court = replay(play, []);
    for (let i = 0; i < play.moves.length; i += 1) {
      if (play.done?.(court)) return i;
      const move = play.moves[i](court);
      move.apply(move.good[0], court);
    }
    return play.moves.length;
  }
  function skipKnown(st) {
    const need = st.need?.[st.t];
    if (!need) return true;
    const play = plays(st.si, st.v)[st.t], keys = moveKeys(play), length = playLength(play);
    const wanted = need.map((k) => Math.min(length - 1, keys.includes(k) ? keys.indexOf(k) : Number(k.split('#')[1]) - 1));
    const ended = () => !!play.done?.(replay(play, st.picks));
    while (st.picks.length < length && !wanted.includes(st.picks.length)) {
      if (!wanted.some((i) => i > st.picks.length) || ended()) return false; // nothing left to repeat
      st.picks.push(play.moves[st.picks.length](replay(play, st.picks)).good[0]);
    }
    return st.picks.length < length && !ended();
  }
  // The opening picture of a task: what stands where. A task never opens on the picture just played.
  function picture(si, v, t) {
    const play = plays(si, v)[t];
    if (!play) return '';
    const court = replay(play, []), move = play.moves[0](court), m = (p) => [p.id, Math.round(p.x), Math.round(play.mirror ? 560 - p.y : p.y), p.pose || ''].join();
    // what is seen: where people, places and things stand, not in which order or under which id they are listed
    const place = (p) => [Math.round(p.x), Math.round(play.mirror ? 560 - p.y : p.y), p.label || ''].join();
    return JSON.stringify([court.players.map(m), court.rivals.map(m), (court.things || []).map(place).sort(), (move.spots || []).map(place).sort(), court.ball, court.sport || '']);
  }
  function freshV(st, si, v, t) {
    let next = v;
    for (let i = 0; i < 12 && picture(si, next, t) === st.pic; i += 1) next += 1;
    return next;
  }
  function openTask(st, t) {
    Object.assign(st, { t, picks: [], dirty: false, helped: false, missed: [], wait: false });
    skipKnown(st);
    st.pic = picture(st.si, st.v, t);
  }

  // The coach shows the method first, on another layout than the one the child gets.
  function demoScene(st) {
    const list = plays(st.si, st.v + 1), play = list[0];
    // A play may be over before its last written move: the coach never goes past that.
    const length = Math.min(DEMO_MOVES, playLength(play));
    const picks = [];
    for (let i = 0; i < st.demo; i += 1) picks.push(play.moves[i](replay(play, picks)).good[0]);
    const court = replay(play, picks);
    const next = st.demo < length ? play.moves[st.demo](court) : null;
    const label = !st.demo ? '▶ Koç göstersin' : next ? 'Devam ▶' : 'Sıra bende ➜';
    return {
      court, mirror: !!play.mirror, tasks: list.length,
      move: { say: '', kind: 'demo', spots: next?.spots || [], mark: next?.mark || [], reach: true, cam: next?.cam, lanes: next?.spots, options: ['b-demo'], good: ['b-demo'], buttons: [btn('demo', label)], apply() {}, wrong: () => null, next: next?.good[0], length },
    };
  }
  function scene(st) {
    if (st.demo !== null && st.demo !== undefined && !st.over) return demoScene(st);
    const list = plays(st.si, st.v), play = list[st.t];
    const court = replay(play, st.picks);
    const move = st.picks.length < play.moves.length && !st.over && !st.wait ? play.moves[st.picks.length](court) : null;
    return { court, move, mirror: !!play.mirror, tasks: list.length };
  }
  const shown = (p, mirror) => (mirror ? { ...p, y: 560 - p.y } : p);
  // What the view draws: the court as seen, and the current decision.
  function view(st) {
    const { court, move, mirror, tasks } = scene(st);
    const m = (p) => shown(p, mirror);
    const turn = move?.buttons ? (st.si + st.v + st.t + st.picks.length) % move.buttons.length : 0;
    return {
      period: BOARD[st.si].period, clock: BOARD[st.si].clock, ...(STEPS[st.si].li === 19 && (st.t > 0 || st.scored.length) ? { clock: '0:20' } : {}), ...(STEPS[st.si].li === 19 && st.scored.includes(st.t) && !st.wait && !st.over ? { period: 'TEKRAR', clock: '' } : {}),
      ft: court.ft || 0,
      players: court.players.map((p) => ({ ...m(p), number: N(court, p.id) })), rivals: court.rivals.map((p) => ({ ...m(p), number: p.keeper ? '1' : N(court, p.id) })),
      ball: court.ball, held: !!court.held, sport: court.sport || null, things: (court.things || []).map(m), focus: court.focus || null, lanes: court.lanes || null,
      spots: (move?.spots || []).map(m), buttons: move?.buttons ? [...move.buttons.slice(turn), ...move.buttons.slice(0, turn)] : [], mark: (move?.mark || []).map(m),
      // Help fades: the reach rings show on the first task of a level only, or when the child asks.
      reach: (!!move?.reach && (st.t === 0 || move.kind === 'demo')) || st.helped,
      who: move?.who || null, say: move?.say || '', options: st.wait ? ['next'] : move?.options || [], mirror, tasks,
      kind: move?.kind || null, need: move?.need || null, actors: move?.actors || (move?.actor ? [move.actor] : []), from: move?.from || null,
      hoop: court.hoop || 1, wideHoop: !!court.wideHoop, front: !!court.front, cam: move?.cam || court.cam ? m(move?.cam || court.cam) : null,
      fx: st.fx ? { ...st.fx, ...(st.fx.x !== undefined ? m(st.fx) : {}) } : null,
    };
  }

  const stepOf = (st) => STEPS[st.si];
  const levelOf = (st) => LEVELS[stepOf(st).li];
  const taskId = (st) => `${levelOf(st).id}-${stepOf(st).phase}-T${st.t + 1}-v${st.v}`;
  const emit = (st, type, payload) => st.events.push({ type, payload: { levelId: levelOf(st).id, ...payload } });

  const blank = () => ({ game: GAME, ver: 6, wait: false, need: null, missed: [], pic: '', demo: null, queue: [], failed: [], flawed: [], scored: [], si: 0, v: 0, t: 0, picks: [], over: false, dirty: false, helped: false, clean: 0, started: false, finished: false, unlocked: 0, completed: {}, mastered: {}, again: {}, us: 0, them: 0, fx: null, seq: 0, msg: { text: '', tone: 'info' }, events: [] });
  function init(seed) {
    const st = blank();
    st.base = Math.abs(Math.floor(seed)) % 2;
    st.v = st.base;
    return st;
  }
  function openStep(st, si, v) {
    const [us, them] = scoreBefore(si);
    const before = BOARD[si].theirs;
    Object.assign(st, { si, over: false, wait: false, clean: 0, fx: before ? { type: 'basket', n: st.seq, ours: 0, theirs: before } : null, failed: [], flawed: [], scored: [], demo: null, need: null, us, them: them + before });
    st.v = freshV(st, si, v, 0);
    st.queue = plays(si, st.v).map((_, i) => i);
    openTask(st, 0);
    st.unlocked = Math.max(st.unlocked, STEPS[si].li);
    const { li, phase } = STEPS[si], def = DEFS[li];
    st.msg = { text: si === HALF ? `Devre arası! Skor ${st.us}-${st.them}. Sular içildi, ayakkabı bağlandı.` : '', tone: 'info' };
    if (phase === def.phases[0]) {
      // The coach shows only before guided work: never before a level played alone.
      if (phase === 'guided') st.demo = 0;
      st.msg = { text: [st.msg.text, TEACH[li][0]].filter(Boolean).join(' '), tone: 'info' };
    }
    if (si === LAST_MATCH) st.msg = { text: `Son dakika! Yıldızlar ${st.them - st.us} sayı önde.`, tone: 'info' };
    if (before && si !== LAST_MATCH) st.msg.text = `Yıldızlar ${before} sayı attı, sıra sende. ${st.msg.text}`.trim();
    emit(st, 'level_started', { phase });
  }

  function actions(st) {
    if (st.finished) return [];
    let ids;
    if (!st.started) ids = ['start'];
    else if (st.over || st.wait) ids = ['next'];
    else ids = scene(st).move.options;
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), ...(st.started && !st.over ? [{ id: 'hint', type: 'hint' }] : []), { id: 'coach', idle: true }];
  }

  function apply(st, a) {
    st.events = [];
    const id = a.id;
    if (id === 'coach') return;
    st.seq += 1;
    if (id === 'start') { st.started = true; openStep(st, st.si, st.v); return; }
    if (id === 'hint') {
      if (!st.helped) { st.helped = true; st.dirty = true; if (st.demo === null) st.missed.push(moveKeys(plays(st.si, st.v)[st.t])[st.picks.length]); emit(st, 'hint_used', { taskId: taskId(st), hintLevel: 1 }); }
      const rings = scene(st).court.rivals.length && !scene(st).court.sport && !scene(st).court.ft ? ' Kırmızı halka, rakibin yetiştiği yerdir.' : '';
      st.msg = { text: `İpucu: ${TEACH[stepOf(st).li][1]}${rings}`, tone: 'info' }; st.fx = null; return;
    }
    if (id === 'next' && st.wait) {
      // The basket has been seen: on to the other task of this step.
      const t = st.queue[0];
      st.v = freshV(st, st.si, st.v, t);
      openTask(st, t);
      st.fx = null;
      st.msg = { text: st.si === LAST_MATCH ? `Skor ${st.us}-${st.them}. Son hücum bizim!` : 'Şimdi öbür takım atıyor: dizilişe yine bak.', tone: 'info' };
      return;
    }
    if (id === 'next') { advance(st); return; }
    if (id === 'b-demo') {
      const { move } = scene(st);
      if (st.demo >= move.length) { st.demo = null; st.msg = { text: 'Şimdi sıra sende.', tone: 'info' }; st.fx = null; return; }
      st.demo += 1;
      const list = plays(st.si, st.v + 1), picks = [];
      for (let i = 0; i < st.demo - 1; i += 1) picks.push(list[0].moves[i](replay(list[0], picks)).good[0]);
      const shownMove = list[0].moves[st.demo - 1](replay(list[0], picks));
      st.msg = { text: `Koç: ${shownMove.ok || 'Bak, böyle.'}`, tone: 'info' };
      st.fx = { type: 'demo', from: shownMove.good[0], n: st.seq };
      return;
    }
    const { move, tasks } = scene(st);
    const good = move.good.includes(id);
    emit(st, 'attempt', { taskId: taskId(st), stepId: `s${st.picks.length + 1}`, correct: good, errorCode: good ? null : move.wrong(id).code, hintLevel: st.helped ? 1 : 0, response: id });
    if (!good) {
      const w = move.wrong(id);
      st.dirty = true;
      const key = moveKeys(plays(st.si, st.v)[st.t])[st.picks.length];
      if (!st.missed.includes(key)) st.missed.push(key);
      st.again[stepOf(st).li] = st.v - st.base + 1; // a later fresh look at this level shows another layout
      st.msg = { text: w.text, tone: 'error' };
      st.fx = w.fx ? { ...w.fx, n: st.seq } : { type: 'no', target: id, n: st.seq };
      return;
    }
    st.picks.push(id);
    st.fx = move.fx ? { ...move.fx, n: st.seq } : { type: 'ok', from: id, n: st.seq };
    st.msg = move.ok ? { text: move.ok, tone: 'success' } : { text: '', tone: 'info' };
    const play = plays(st.si, st.v)[st.t];
    const ended = !!play.done?.(replay(play, st.picks));
    if (ended) st.msg = { text: play.doneOk, tone: 'success' };
    if (!ended && st.picks.length < play.moves.length && skipKnown(st)) return;
    endPlay(st, ended ? play.doneOk : move.ok);
  }

  // One play is over: what comes next in this step.
  function endPlay(st, ok) {
    const tasks = plays(st.si, st.v).length;
    if (st.dirty) { st.failed.push({ t: st.t, keys: [...st.missed] }); if (!st.flawed.includes(st.t)) st.flawed.push(st.t); }
    st.queue = st.queue.filter((i) => i !== st.t);
    // Baskets that fall before the step ends: the first of the two last shots, and the free throw.
    const li = stepOf(st).li, first = !st.scored.includes(st.t) && st.queue.length && !st.need;
    if (first && (li === 19 || (li === 8 && st.t === 0))) {
      const points = li === 19 ? 3 : 1;
      st.us += points; st.scored.push(st.t);
      st.fx = { type: 'basket', n: st.seq, ours: points, theirs: 0 };
      st.msg = { text: li === 19 ? `${ok} Skor eşit: ${st.us}-${st.them}.` : `${ok} Atışı izle: 1 sayı.`, tone: 'success' };
      st.wait = true;
      return;
    }
    if (li === 8 && st.t === 1 && !st.need && !st.scored.includes(1)) { // their free throw: they miss, we rebound
      st.scored.push(1);
      st.fx = { type: 'ftmiss', n: st.seq };
      if (st.queue.length) { st.wait = true; st.msg = { text: `${ok} Atışı izle.`, tone: 'success' }; return; }
    }
    if (st.queue.length) {
      const t = st.queue[0];
      st.v = freshV(st, st.si, st.v, t);
      openTask(st, t);
      st.msg = { text: `${ok} Şimdi yeni bir durum: yerler değişti.`, tone: 'success' };
      return;
    }
    if (st.failed.length) {
      // Only what was missed or helped comes back, once more, with the children standing elsewhere.
      const again = st.failed.filter((f) => f.t < plays(st.si, st.v + 1).length);
      st.need = Object.fromEntries(again.map((f) => [f.t, f.keys]));
      st.queue = again.map((f) => f.t);
      st.failed = [];
      st.v = freshV(st, st.si, st.v + 1, st.queue[0]);
      openTask(st, st.queue[0]);
      st.msg = { text: `${ok} Yardım aldığın adımı bir de kendin yap: yerler değişti.`, tone: 'success' };
      return;
    }
    finishStep(st, tasks);
  }

  // A save may stand on a court whose play is already over (L08: ball at 15, no pass left), or hold a pass that
  // is no longer offered. The good part of the play is kept and the match goes on.
  function repair(st) {
    if (!st.started || st.over || st.wait || st.finished || (st.demo !== null && st.demo !== undefined)) return false;
    const play = plays(st.si, st.v)[st.t];
    if (!play) return false;
    const court = replay(play, []);
    let n = 0;
    while (n < st.picks.length && n < play.moves.length && !play.done?.(court)) {
      const move = play.moves[n](court);
      if (!move.options.includes(st.picks[n]) || !move.good.includes(st.picks[n])) break;
      move.apply(st.picks[n], court);
      n += 1;
    }
    const over = !!play.done?.(court) || n >= play.moves.length;
    if (!over && n === st.picks.length) return false;
    st.picks = st.picks.slice(0, n);
    st.events = [];
    st.fx = null;
    if (over) { st.msg = { text: play.doneOk || 'Güzel!', tone: 'success' }; endPlay(st, st.msg.text); }
    return true;
  }

  const done = (st, i) => !!st.completed[STEPS[i].levelId]?.includes(STEPS[i].phase);
  function finishStep(st, tasks) {
    st.over = true;
    const lv = levelOf(st), phase = stepOf(st).phase, def = DEFS[stepOf(st).li], last = st.si === LAST;
    // What ERA has not yet scored in this step is shot now; the board is then exactly the table's.
    const row = BOARD[st.si], [us, them] = scoreBefore(st.si + 1), ours = us - st.us;
    if (ours > 0) st.fx = { type: 'basket', n: st.seq, ours, theirs: 0, ...(st.fx?.from ? { from: st.fx.from } : {}) };
    st.us = us; st.them = them;
    if (phase === 'guided') emit(st, 'tutorial_completed', {});
    emit(st, 'level_completed', { phase, tasksTotal: tasks, tasksCorrect: tasks, tasksIndependentCorrect: phase === 'independent' ? Math.max(0, tasks - st.flawed.length) : 0 });
    if (!st.flawed.length) st.mastered[lv.id] = true; // mastery = the whole step solved without help
    const list = st.completed[lv.id] || [];
    if (!list.includes(phase)) st.completed[lv.id] = [...list, phase];
    st.msg = {
      text: st.si === LAST_MATCH ? `MAÇ BİZİM! Skor ${st.us}-${st.them}.`
        : last ? 'Hentbolda da başardın: boş alan ve açık pas yolu her takım oyununda işe yarar.'
          : row.ours > 1 ? `SAYI! ${st.msg.text} Skor ${st.us}-${st.them}.` : `Harika! ${st.msg.text}`,
      tone: 'success',
    };
    if (last) st.events.push({ type: 'game_completed', payload: { levelsCompleted: Object.keys(st.completed).length, levelsTotal: LEVELS.length } });
  }

  // The next step of the match that is not finished yet; the ending always comes last.
  function nextStep(st, from) {
    const all = [...STEPS.keys()].slice(0, LAST);
    const open = [...all.slice(from + 1), ...all.slice(0, from + 1)].find((i) => !done(st, i));
    return open ?? (done(st, LAST) ? -1 : LAST);
  }
  function advance(st) {
    const next = st.si === LAST ? -1 : nextStep(st, st.si);
    if (next < 0) { st.finished = true; st.fx = null; return; }
    openStep(st, next, st.base);
  }

  function goodActions(st) {
    if (st.finished) return new Set();
    if (!st.started) return new Set(['start']);
    if (st.over || st.wait) return new Set(['next']);
    return new Set(scene(st).move.good);
  }
  function tags(st, a) {
    if (!st.started || st.over || st.wait || st.finished || ['coach', 'hint'].includes(a.id)) return [];
    const { move } = scene(st);
    if (move.kind === 'demo' || !move.options.includes(a.id)) return [];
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
  // Version 2 (never published) kept the same level ids; its finished levels and score carry over.
  function fromTwo(old) {
    const st = init(1);
    // Versions 2 and 3 were review builds: their finished levels carry over; score and clock come from the table.
    for (const [id, phases] of Object.entries(old.completed || {})) {
      const li = LEVELS.findIndex((l) => l.id === id);
      if (li < 0 || !Array.isArray(phases)) continue;
      st.completed[id] = DEFS[li].phases.filter((p, i) => phases.includes(p) || (i === 0 && phases.length));
    }
    const was = [1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 18, 6, 19, 11, 13, 14, 15, 16, 17, 20].flatMap((n) => Array(DEFS[n - 1].phases.length + (n === 7 ? 1 : 0)).fill(n - 1));
    const li = was[old.si];
    const si = STEPS.findIndex((s) => s.li === li && !done(st, STEPS.indexOf(s)));
    st.si = si >= 0 ? si : Math.max(0, nextStep(st, LAST));
    st.unlocked = STEPS[st.si].li;
    [st.us, st.them] = scoreBefore(st.si);
    st.finished = false;
    return st;
  }
  function fromThree(old) {
    const st = init(1);
    for (const [id, phases] of Object.entries(old.completed || {})) if (LEVELS.some((l) => l.id === id) && Array.isArray(phases)) st.completed[id] = [...phases];
    const si = Number.isInteger(old.si) && old.si >= 0 && old.si <= LAST ? old.si : 0;
    st.si = done(st, si) ? Math.max(0, nextStep(st, si)) : si;
    st.unlocked = STEPS[st.si].li;
    st.mastered = { ...(old.mastered || {}) };
    [st.us, st.them] = scoreBefore(st.si);
    return st;
  }
  function migrate(old) {
    // Version 5 (the long chain of L08 could stop with no pass left): the same shape; repair() then puts the play right.
    if (old?.game === GAME && old.ver === 5) return STEPS[old.si] && Array.isArray(old.picks) ? { ...JSON.parse(JSON.stringify(old)), ver: 6 } : null;
    if (old?.game === GAME && old.ver === 2) return fromTwo(old);
    if (old?.game === GAME && (old.ver === 3 || old.ver === 4)) return fromThree(old);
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
    [st.us, st.them] = scoreBefore(st.si);
    st.started = false;
    return st;
  }
  const cleanNickname = (raw) => {
    const name = typeof raw === 'string' ? raw.trim().replace(/\s+/gu, ' ') : '';
    return name.length <= 24 && /^[\p{L}\p{M}]+(?:[ '’\-][\p{L}\p{M}]+)*$/u.test(name) ? name : '';
  };

  (typeof window === 'undefined' ? globalThis : window).GAME_RULES = {
    BOARD, scoreBefore, LEVELS, STEPS, ERROR_TO_LEVEL, TEACH, LAST_MATCH, LANES, NUM, PASS_R, PRESS_R, FREE_GAP_DRAW: FREE_GAP, FB_SHAPES, HALF,
    init, actions, apply, repair, moveKeys, goodActions, tags, jumpTo, solve, view, migrate, cleanNickname, plays, scene,
    restorable: (s) => !!s && s.game === GAME && s.ver === 6 && !!STEPS[s.si] && Array.isArray(s.picks),
    status: (st) => (st.finished ? 'won' : 'playing'),
    progress,
    phase: (st) => (st ? `L${String(stepOf(st).li + 1).padStart(2, '0')}` : 'L01'),
    level: (st) => levelOf(st),
    step: (st) => ({ kind: st.over ? 'over' : scene(st).move?.options[0]?.[0] || 'start' }),
  };
})();
