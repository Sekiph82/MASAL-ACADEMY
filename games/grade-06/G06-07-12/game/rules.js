// Mini Oyun Stüdyosu (G06-07-12) — saf kurallar ve küçük oyunun benzetimi. DOM yok, saat yok, rastgelelik yok.
// Çocuk bir mini oyunun kurallarını (olay + eylem + koşul + döngü), sesini ve sahne şeridini onarır.
// "Teslim et": müşteri oyunu gerçek bir çocuk gibi oynar (iyi ve kötü anlarda, birkaç kez, gerekmediğinde de dokunur).
// Her oynayışın bütün davranışı istenen oyunla adım adım karşılaştırılır; blokların metnine bakılmaz.
(() => {
  'use strict';
  const GROUND = 440, TILE = 60, SPEED = 5, VY = -17, G = 1.25, HW = 46, HH = 66, MAXSTEP = 420;
  const HATS = ['hat_start', 'hat_tap', 'hat_star', 'hat_wall', 'hat_always'];
  const BOXES = ['repeat', 'if_ground', 'if_air', 'if_score3', 'if_score1'];
  const LEAVES = ['jump', 'turn', 'score', 'remove_star', 'open_door', 'plank', 'sound_boing', 'sound_pling'];
  const KINDS = [...LEAVES, ...BOXES];
  const MAX_BLOCKS = 8, TIMES = [2, 3, 4, 5, 6];
  const b = (k, body, n) => ({ k, ...(k === 'repeat' ? { n: n || 2 } : {}), ...(BOXES.includes(k) ? { body: body || [] } : {}) });

  // ------------------------------------------------------------ görevler
  // plans: müşterinin oynayışları. x: kahramanın konumuna göre dokunuş, after: ondan kaç adım sonra bir daha (havada),
  // n: adım numarasına göre, every: düzenli aralıkla. İlk plan "doğru oynayış"tır. show: başarılı teslimde gösterilen.
  // wish: istenen davranışı veren programlar (hepsinden biriyle birebir aynı davranan program kabul edilir).
  // deco: istenen olayın üstüne ses eklemek serbest; null ise ses görevin kendisidir.
  const jumpPlans = (x) => [{ x }, {}, { x, after: [5, 11] }, { n: [2, 3, 20, 21, 50, 90] }, { every: 9 }];
  const idlePlans = (first) => [first, {}, { n: [1, 2, 3, 30, 31, 60] }, { every: 9 }];
  const rep3 = (k, n) => [b('repeat', [b(k)], n)];
  const jump = () => [b('jump')];
  const collect = (...more) => [b('score'), b('remove_star'), ...more];
  const TASKS = {
    zipla: {
      type: 'code', cust: 'rifki', hats: ['hat_start', 'hat_tap', 'hat_always'], palette: ['jump', 'turn', 'sound_boing', 'sound_pling'],
      start: {}, scene: { hero: 60, crates: [330, 640], door: 880, open: true }, plans: jumpPlans([265, 575]), show: 0, needsTap: true, deco: 'hat_tap',
      wish: [{ hat_tap: jump() }],
    },
    yildiz: {
      type: 'code', cust: 'nevin', hats: ['hat_tap', 'hat_star', 'hat_always'], palette: ['score', 'remove_star', 'jump', 'sound_pling'],
      start: { hat_tap: jump() }, scene: { hero: 60, stars: [[280, 412], [500, 330], [760, 412]], door: 880, open: true, hud: true }, plans: jumpPlans([420]), show: 0, deco: 'hat_star',
      wish: [{ hat_tap: jump(), hat_star: collect() }],
    },
    corap: {
      type: 'code', cust: 'pitir', hats: ['hat_start', 'hat_wall', 'hat_always'], palette: ['turn', 'jump', 'sound_boing', 'sound_pling'],
      start: {}, scene: { sock: { x: 480, min: 250, max: 720 } }, plans: idlePlans({ n: [40, 110] }), show: 0, deco: 'hat_wall',
      wish: [{ hat_wall: [b('turn')] }, { hat_start: [b('turn')], hat_wall: [b('turn')] }],
    },
    kopru: {
      type: 'code', cust: 'rifki', hats: ['hat_start', 'hat_tap', 'hat_star'], palette: ['repeat', 'plank', 'jump', 'sound_boing'],
      start: {}, scene: { hero: 60, gap: { x: 360, w: 240 }, door: 880, open: true }, plans: idlePlans({ x: [200, 600] }), show: 0, deco: 'hat_start',
      wish: [{ hat_start: rep3('plank', 4) }],
    },
    // Koşulla ilk, yardımlı buluşma.
    ilkyildiz: {
      type: 'code', cust: 'nevin', hats: ['hat_start', 'hat_star', 'hat_always'], palette: ['if_score1', 'if_score3', 'sound_pling', 'score', 'remove_star'],
      start: { hat_star: collect(b('sound_pling')) }, scene: { hero: 60, stars: [[280, 412], [500, 412], [720, 412]], door: 880, open: true, hud: true }, plans: idlePlans({ x: [180] }), show: 0, deco: null,
      wish: [{ hat_star: collect(b('if_score1', [b('sound_pling')])) }],
    },
    ses: { type: 'trim', cust: 'pitir', clip: ['sus', 'sus', 'sus', 'boing', 'boing', 'boing', 'sus', 'oksuruk', 'oksuruk', 'sus'] },
    film: { type: 'film', cust: 'nevin', frames: ['f3', 'keci', 'f1', 'f4', 'f2'] },
    uzay: {
      type: 'code', cust: 'pitir', hats: ['hat_start', 'hat_tap', 'hat_always'], palette: ['if_ground', 'if_air', 'jump'],
      start: { hat_tap: jump() }, scene: { hero: 60, crates: [330, 640], door: 880, open: true }, plans: jumpPlans([265, 575]), show: 2, needsTap: true, deco: 'hat_tap',
      wish: [{ hat_tap: [b('if_ground', jump())] }],
    },
    kapi: {
      type: 'code', cust: 'rifki', hats: ['hat_start', 'hat_star', 'hat_always'], palette: ['if_score3', 'if_score1', 'open_door', 'score', 'remove_star'],
      start: { hat_star: collect(b('open_door')) }, scene: { hero: 60, stars: [[280, 412], [500, 412], [720, 412]], door: 880, open: false, hud: true }, plans: idlePlans({ x: [200] }), show: 0, deco: 'hat_star',
      wish: [{ hat_star: collect(b('if_score3', [b('open_door')])) }, { hat_star: collect(), hat_always: [b('if_score3', [b('open_door')])] }],
    },
    // Bağımsız bölümde hata yapılırsa yeniden açılışta gelen farklı görevler.
    koro: {
      type: 'code', cust: 'nevin', hats: ['hat_tap', 'hat_star', 'hat_always'], palette: ['score', 'remove_star', 'sound_pling', 'sound_boing'],
      start: { hat_star: collect(), hat_always: [b('sound_pling')] }, scene: { hero: 60, stars: [[280, 412], [500, 412], [720, 412]], door: 880, open: true, hud: true }, plans: idlePlans({ x: [200, 620] }), show: 0, deco: null,
      wish: [{ hat_star: collect(b('sound_pling')) }],
    },
    gecKopru: {
      type: 'code', cust: 'pitir', hats: ['hat_start', 'hat_tap', 'hat_always'], palette: ['repeat', 'plank', 'jump', 'sound_boing'],
      start: { hat_tap: rep3('plank', 2) }, scene: { hero: 60, gap: { x: 420, w: 180 }, door: 880, open: true }, plans: idlePlans({ x: [200, 620] }), show: 0, deco: 'hat_start',
      wish: [{ hat_start: rep3('plank', 3) }],
    },
  };

  const LEVELS = [
    { id: 'G06-07-12-L01', phase: 'guided', title: 'level.1', tasks: ['zipla', 'yildiz', 'corap', 'kopru', 'ilkyildiz'], outcomes: ['G6-BTY-23', 'G6-BTY-24'] },
    { id: 'G06-07-12-L02', phase: 'partial', title: 'level.2', tasks: ['ses', 'film'], outcomes: ['G6-BTY-7', 'G6-BTY-10', 'G6-BTY-12'] },
    { id: 'G06-07-12-L03', phase: 'independent', title: 'level.3', tasks: ['uzay', 'kapi'], alt: ['koro', 'gecKopru'], outcomes: ['G6-BTY-23', 'G6-BTY-24'] },
  ];
  const ERROR_TO_LEVEL = {};
  const L1 = LEVELS[0].id, L2 = LEVELS[1].id, L3 = LEVELS[2].id;
  for (const [lv, codes] of [[L1, ['E_BOS', 'E_OLAY', 'E_HEP', 'E_DONDU', 'E_TEPKISIZ', 'E_GURULTU', 'E_FAZLA', 'E_FARKLI', 'E_SAYAC', 'E_KAYBOLMADI', 'E_FAZLAPUAN', 'E_PUANSIZ', 'E_DONMUYOR', 'E_TITRE', 'E_TAHTASIZ', 'E_KISA', 'E_UZUN', 'E_SESSIZ', 'E_KORO', 'E_COKSES', 'E_YANLISYILDIZ', 'E_YANLISSES']],
    [L2, ['E_SES_GEC', 'E_SES_KESIK', 'E_SES_FAZLA', 'E_FILM_YABANCI', 'E_FILM_EKSIK', 'E_FILM_SIRA']],
    [L3, ['E_UZAY', 'E_ERKEN', 'E_KAPALI', 'E_EKSIKSES']]]) for (const c of codes) ERROR_TO_LEVEL[c] = lv;

  // ------------------------------------------------------------ benzetim
  function makeSim(key, prog) {
    const t = TASKS[key], sc = t.scene;
    return {
      key, prog, n: 0, end: null, events: [], acts: [], touched: [],
      hero: sc.hero === undefined ? null : { x: sc.hero, y: GROUND, vy: 0, dir: 1, ground: true },
      sock: sc.sock ? { x: sc.sock.x, y: GROUND, vy: 0, dir: 1, out: false } : null,
      stars: (sc.stars || []).map(([x, y]) => ({ x, y, gone: false })),
      crates: sc.crates || [], gap: sc.gap || null, planks: 0,
      door: sc.door ? { x: sc.door, open: !!sc.open, openedAt: null } : null,
      score: 0, waiting: 0,
    };
  }
  function run(sim, hat, star) {
    const did = (ev) => sim.acts.push({ hat, ev });
    const exec = (list) => {
      for (const node of list || []) {
        const h = sim.hero;
        if (node.k === 'repeat') { for (let i = 0; i < node.n; i++) { sim.events.push(`loop:${i + 1}:${node.n}`); exec(node.body); } continue; }
        if (BOXES.includes(node.k)) {
          const yes = node.k === 'if_ground' ? !!(h && h.ground) : node.k === 'if_air' ? !!(h && !h.ground) : sim.score === (node.k === 'if_score3' ? 3 : 1);
          sim.events.push(`check:${node.k}:${yes ? 1 : 0}`);
          if (yes) exec(node.body);
          continue;
        }
        if (node.k === 'jump') {
          const who = sim.sock && (hat === 'hat_wall' || !h) ? sim.sock : h;
          if (!who || (who === sim.sock && who.y < GROUND)) continue;
          who.vy = who === sim.sock ? VY * 0.8 : VY; who.ground = false; did('jump'); sim.events.push(who === sim.sock ? 'sockjump' : 'jump'); continue;
        }
        if (node.k === 'turn') {
          const who = sim.sock && (hat === 'hat_wall' || !h) ? sim.sock : h;
          if (who) { who.dir *= -1; did('turn'); sim.events.push('turn'); }
          continue;
        }
        if (node.k === 'score') { sim.score++; did('score'); sim.events.push('score'); continue; }
        if (node.k === 'remove_star') { if (star) { star.gone = true; did('take'); } continue; }
        if (node.k === 'open_door') { if (sim.door && !sim.door.open) { sim.door.open = true; sim.door.openedAt = sim.score; did('door'); sim.events.push('door'); } continue; }
        if (node.k === 'plank') { if (sim.gap && sim.planks < 12) { sim.planks++; did('plank'); sim.events.push('plank'); } continue; }
        if (node.k.startsWith('sound_')) { did(node.k); sim.events.push(node.k); }
      }
    };
    exec(sim.prog[hat]);
  }
  const onGap = (sim, x) => sim.gap && x > sim.gap.x && x < sim.gap.x + sim.gap.w && x > sim.gap.x + sim.planks * TILE;
  // Fazla tahtalar köprünün ucunda yığılıp duvar olur.
  const pile = (sim) => (sim.gap ? Math.max(0, sim.planks - sim.gap.w / TILE) : 0);
  /** Bir adım ilerletir (1/30 sn). tap: bu adımda ekrana dokunuldu mu. */
  function stepSim(sim, tap) {
    sim.events = []; sim.acts = []; sim.tapped = false;
    if (sim.end) return sim;
    sim.stood = !!(sim.hero && sim.hero.ground);
    if (sim.n === 0) run(sim, 'hat_start');
    if (tap) { sim.tapped = true; sim.taps = (sim.taps || 0) + 1; run(sim, 'hat_tap'); }
    run(sim, 'hat_always');
    const h = sim.hero;
    if (h) {
      const blocked = (sim.door && !sim.door.open && h.x >= sim.door.x - 52 && h.dir > 0) || (pile(sim) > 0 && h.x >= sim.gap.x + sim.gap.w - 30 && h.y > GROUND - 26 * pile(sim) && h.dir > 0);
      if (!blocked) h.x += SPEED * h.dir;
      h.vy += G; h.y += h.vy;
      const hole = onGap(sim, h.x);
      if (!hole && h.y >= GROUND && h.y - h.vy <= GROUND + 1) { h.y = GROUND; h.vy = 0; h.ground = true; } else h.ground = false;
      sim.stars.forEach((s, i) => { if (s.gone || Math.abs(s.x - h.x) >= 34 || Math.abs(s.y - (h.y - HH / 2)) >= 52) return; if (!sim.touched.includes(i)) sim.touched.push(i); sim.acts.push({ hat: 'hat_star', ev: 'touch', star: i }); run(sim, 'hat_star', s); });
      for (const c of sim.crates) if (Math.abs(c - h.x) < 34 && h.y > GROUND - 44) sim.end = 'crate';
      if (h.y > 620) sim.end = 'fell';
      if (h.x < -30) sim.end = 'left';
      if (sim.door && sim.door.open && h.x >= sim.door.x) sim.end = 'win';
      if (blocked && ++sim.waiting > 36) sim.end = 'blocked';
      if (!sim.door && h.x > 990) sim.end = 'left';
    }
    const k = sim.sock;
    if (k) {
      const { min, max } = TASKS[sim.key].scene.sock;
      const inside = k.x >= min && k.x <= max;
      k.x += SPEED * 1.4 * k.dir;
      if (inside && (k.x > max || k.x < min)) run(sim, 'hat_wall');
      k.vy += G; k.y = Math.min(GROUND, k.y + k.vy); if (k.y >= GROUND) k.vy = 0;
      if (k.x < min - 40 || k.x > max + 40) k.out = true;
      if (k.x < -60 || k.x > 1020) sim.end = 'sockgone';
    }
    sim.n++;
    if (!sim.end && sim.n >= (k ? 300 : MAXSTEP)) sim.end = 'time';
    return sim;
  }
  /** Plana göre bu adımda dokunulacak mı. */
  function tapper(plan) {
    const xs = [...(plan.x || [])], later = [];
    return (sim) => {
      let tap = !!(plan.n && plan.n.includes(sim.n)) || !!(plan.every && sim.n && sim.n % plan.every === 0);
      if (sim.hero && xs.length && sim.hero.x >= xs[0]) { xs.shift(); tap = true; for (const d of plan.after || []) later.push(sim.n + d); }
      return later.includes(sim.n) || tap;
    };
  }
  /** Müşterinin oynayışı. Her adımda cb(sim) çağrılır; cb false dönerse durur. */
  function customerPlay(key, prog, cb, plan) {
    const t = TASKS[key], sim = makeSim(key, prog), tap = tapper(t.plans[plan ?? t.show]);
    while (!sim.end) { stepSim(sim, tap(sim)); if (cb && cb(sim) === false) break; }
    return sim;
  }

  const count = (prog) => { let n = 0; const w = (l) => { for (const x of l || []) { n++; if (x.body) w(x.body); } }; for (const h of HATS) w(prog[h]); return n; };
  const full = (t, prog) => Object.fromEntries(t.hats.map((h) => [h, prog[h] || []]));

  // ------------------------------------------------------------ yargı
  // Bir adımda oyuncunun görüp duyabildiği her şey.
  function seen(sim) {
    const t = TASKS[sim.key], h = sim.hero, k = sim.sock;
    const sounds = sim.acts.filter((a) => a.ev.startsWith('sound_') && a.hat !== t.deco).map((a) => a.ev).join();
    return `${h ? `${Math.round(h.x)},${Math.round(h.y)},${h.dir}` : ''}|${k ? `${Math.round(k.x)},${Math.round(k.y)},${k.dir}` : ''}|${sim.stars.map((x) => +x.gone).join('')}|${sim.score}|${sim.door ? +sim.door.open : ''}|${sim.planks}|${sounds}|${sim.end || ''}`;
  }
  const wished = new Map();
  const traceOf = (key, prog, plan) => { const out = []; customerPlay(key, prog, (s) => { out.push(seen(s)); }, plan); return out; };
  function wish(key, w, plan) {
    const id = `${key}.${w}.${plan}`;
    if (!wished.has(id)) wished.set(id, traceOf(key, full(TASKS[key], TASKS[key].wish[w]), plan));
    return wished.get(id);
  }
  function same(key, prog, plan, want) {
    let i = 0, ok = true;
    const sim = customerPlay(key, prog, (s) => { ok = seen(s) === want[i++]; return ok; }, plan);
    return ok && i === want.length && !!sim.end;
  }
  const order = (t) => [t.show, ...t.plans.map((_, i) => i).filter((i) => i !== t.show)];
  /** Programın ayrıştığı ilk oynayış; hiç ayrışmıyorsa null. */
  function failingPlan(key, prog) {
    const t = TASKS[key]; let worst = null;
    for (let w = 0; w < t.wish.length; w++) {
      const bad = order(t).find((p) => !same(key, prog, p, wish(key, w, p)));
      if (bad === undefined) return null;
      worst ??= bad;
    }
    return worst;
  }
  /** Müşterinin bütün oynayışlarında gördükleri: hata metni yalnız bunlardan seçilir. */
  function facts(key, prog) {
    const t = TASKS[key], f = { by: {}, stood: 0, noJump: 0, airJump: 0, turned: false, out: false, flips: 0, sayac: false, stays: false, extra: false, short: false, early: false, shut: false, plings: 0, plingTwice: false, plingElsewhere: false, plingMissing: false, boing: false, noise: false, planks: null };
    const by = (ev, hat) => { (f.by[ev] ||= new Set()).add(hat); };
    t.plans.forEach((plan, p) => {
      let flips = 0, dir = 1; const plingAt = [];
      const sim = customerPlay(key, prog, (s) => {
        for (const a of s.acts) {
          if (a.ev === 'touch') continue;
          by(a.ev, a.hat);
          if (a.ev === 'plank' && a.hat === 'hat_always' && s.n > 1) f.later = true;
          if (a.ev.startsWith('sound_') && a.hat !== t.deco && t.deco) f.noise = true;
          if (a.ev === 'sound_boing' && !t.deco) f.boing = true;
          if (a.ev === 'sound_pling' && !t.deco) { f.plings++; plingAt.push(s.acts.find((x) => x.ev === 'touch')?.star ?? -1); }
        }
        const jumped = s.acts.some((a) => a.ev === 'jump' && a.hat === 'hat_tap');
        if (s.tapped && s.stood && !jumped) f.noJump++;
        if (s.tapped && !s.stood && jumped) f.airJump++;
        if (s.hero && s.hero.dir < 0) f.turned = true;
        if (s.sock && s.sock.dir !== dir) { dir = s.sock.dir; flips++; }
      }, p);
      f.flips = Math.max(f.flips, flips);
      if (sim.sock?.out) f.out = true;
      if (sim.stars.length) {
        const touched = sim.touched.length, stays = sim.touched.some((i) => !sim.stars[i].gone);
        if (stays) f.stays = true;
        if (sim.score > touched) { if (stays) f.sayac = true; else f.extra = true; }
        if (sim.score < touched) f.short = true;
        if (!t.deco) {
          if (plingAt.some((i, n) => i >= 0 && plingAt.indexOf(i) !== n)) f.plingTwice = true;
          if (key === 'koro' && sim.touched.some((i) => !plingAt.includes(i))) f.plingMissing = true;
          if (key === 'ilkyildiz') { if (plingAt.length > 1) f.plingTwice = true; if (plingAt.length === 1 && plingAt[0] !== sim.touched[0]) f.plingElsewhere = true; }
        }
      }
      if (sim.door && !t.scene.open) { if (sim.door.openedAt !== null && sim.door.openedAt < 3) f.early = true; if (!sim.door.open) f.shut = true; }
      if (sim.gap && p === 1) f.planks = sim.planks;
    });
    return f;
  }
  const from = (f, ev, hat) => !!f.by[ev]?.has(hat);
  const other = (f, ev, hat) => [...(f.by[ev] || [])].some((h) => h !== hat);
  function diagnose(key, prog) {
    if (!count(prog)) return 'E_BOS';
    const t = TASKS[key], f = facts(key, prog), noise = f.noise ? 'E_GURULTU' : 'E_FARKLI';
    if (t.scene.hero !== undefined && f.turned) return 'E_DONDU';
    if (key === 'zipla' || key === 'uzay') {
      if (from(f, 'jump', 'hat_always')) return 'E_HEP';
      if (from(f, 'jump', 'hat_start')) return 'E_OLAY';
      if (key === 'uzay' && f.airJump) return 'E_UZAY';
      if (f.noJump) return 'E_TEPKISIZ';
      return noise;
    }
    if (key === 'corap') {
      if (f.out) return 'E_DONMUYOR';
      if (f.flips > 6) return 'E_TITRE';
      return f.by.jump ? 'E_FAZLA' : noise;
    }
    if (t.scene.gap) {
      const need = t.scene.gap.w / TILE;
      if (from(f, 'plank', 'hat_tap')) return 'E_OLAY';
      if (f.later) return 'E_HEP';
      if (!f.planks) return 'E_TAHTASIZ';
      if (f.planks < need) return 'E_KISA';
      if (f.planks > need) return 'E_UZUN';
      return f.by.jump ? 'E_FAZLA' : noise;
    }
    if (other(f, 'score', 'hat_star')) return 'E_OLAY';
    if (f.sayac) return 'E_SAYAC';
    if (f.extra) return 'E_FAZLAPUAN';
    if (f.short) return 'E_PUANSIZ';
    if (f.stays) return 'E_KAYBOLMADI';
    if (f.early) return 'E_ERKEN';
    if (f.shut) return 'E_KAPALI';
    if (!t.deco) {
      if (f.boing) return 'E_YANLISSES';
      if (!f.plings) return 'E_SESSIZ';
      if (other(f, 'sound_pling', 'hat_star')) return 'E_KORO';
      if (f.plingTwice) return 'E_COKSES';
      if (f.plingElsewhere) return 'E_YANLISYILDIZ';
      if (f.plingMissing) return 'E_EKSIKSES';
    }
    if (t.start.hat_tap?.some((n) => n.k === 'jump') && f.noJump) return 'E_TEPKISIZ';
    if (other(f, 'jump', 'hat_tap')) return 'E_FAZLA';
    return noise;
  }
  /** plan: teslim ekranında gösterilecek oynayış (hata varsa hatanın göründüğü). */
  function judgeCode(key, prog) {
    const p = full(TASKS[key], prog), bad = failingPlan(key, p);
    if (bad === null) return { err: null, plan: TASKS[key].show };
    return { err: diagnose(key, p), plan: bad };
  }
  function judgeTrim(a, z) {
    if (a < 3) return 'E_SES_GEC';
    if (a > 3 || z < 6) return 'E_SES_KESIK';
    if (z > 7) return 'E_SES_FAZLA';
    return null;
  }
  function judgeFilm(f) {
    if (f.includes('keci')) return 'E_FILM_YABANCI';
    if (f.length < 4) return 'E_FILM_EKSIK';
    return f.join() === 'f1,f2,f3,f4' ? null : 'E_FILM_SIRA';
  }

  // ------------------------------------------------------------ durum
  const lv = (S) => LEVELS[S.li];
  const keyOf = (S) => ((S.visit[S.li] || 0) % 2 === 1 && lv(S).alt ? lv(S).alt : lv(S).tasks)[S.ti];
  const task = (S) => TASKS[keyOf(S)];
  const emit = (S, type, payload) => { (S.events ||= []).push({ type, payload }); };
  const clone = (x) => JSON.parse(JSON.stringify(x));

  function loadTask(S) {
    const t = task(S);
    S.prog = {}; S.sel = null; S.fb = null; S.stage = 'work'; S.hint = 0; S.tries = 0; S.stale = false; S.help = false;
    // önce hatayı kendi parmağıyla yakalar; daha önce teslim ettiği siparişte bu adım istenmez
    S.found = !!S.solved?.[keyOf(S)]; S.run = false; S.proven = false;
    if (t.type === 'code') { for (const h of t.hats) S.prog[h] = clone(t.start[h] || []); S.sel = t.hats.find((h) => !S.prog[h].length) || t.hats[0]; }
    if (t.type === 'trim') { S.trim = [0, t.clip.length]; S.tool = 'a'; }
    if (t.type === 'film') { S.film = [...t.frames]; S.sel = null; S.cut = []; }
  }
  function startLevel(S, li) {
    S.li = li; S.ti = 0; S.done = false; S.tally = { total: 0, correct: 0, independent: 0 };
    loadTask(S);
    emit(S, 'level_started', { levelId: lv(S).id, phase: lv(S).phase });
  }

  // yol: 'hat_tap' ya da 'hat_tap.0.1'
  function nodeAt(S, path) {
    const [hat, ...ix] = path.split('.'); let list = S.prog[hat], node = null, parent = null, i = -1;
    for (const n of ix) { parent = list; i = Number(n); node = list && list[i]; if (!node) return null; list = node.body; }
    return { hat, node, list: ix.length ? node.body : list, parent, i };
  }
  const paths = (S) => {
    const out = [];
    const w = (list, p) => list.forEach((n, i) => { out.push({ path: `${p}.${i}`, node: n }); if (n.body) w(n.body, `${p}.${i}`); });
    for (const h of task(S).hats) { out.push({ path: h, node: null }); w(S.prog[h] || [], h); }
    return out;
  };
  /** Seçili yere blok eklenir: seçim kap bloksa içine, yaprak bloksa arkasına, başlıksa sonuna. */
  function insert(S, k) {
    const at = nodeAt(S, S.sel); if (!at) return;
    const block = b(k);
    if (at.node && !at.node.body) at.parent.splice(at.i + 1, 0, block); else at.list.push(block);
    if (block.body) S.sel = paths(S).find((x) => x.node === block).path;
  }
  const changed = (S) => { S.stale = false; S.fb = null; S.run = false; S.proven = false; };
  /** Blok düzenleyicisinden gelen programı uygular (sürükle-bırak). Geçersizse yok sayılır. */
  function setProgram(S, prog) {
    const t = task(S); if (t.type !== 'code' || S.stage !== 'work' || S.done || !S.found) return false;
    let n = 0;
    const clean = (l, depth) => (Array.isArray(l) ? l : []).filter((x) => x && t.palette.includes(x.k) && n++ < MAX_BLOCKS && depth < 3)
      .map((x) => b(x.k, x.body ? clean(x.body, depth + 1) : [], TIMES.includes(x.n) ? x.n : 2));
    const next = {}; for (const h of t.hats) next[h] = clean(prog[h], 0);
    if (JSON.stringify(next) === JSON.stringify(S.prog)) return false;
    S.prog = next; changed(S);
    if (!nodeAt(S, S.sel || '')) S.sel = t.hats[0];
    return true;
  }

  const startProg = (key) => { const t = TASKS[key]; const p = {}; for (const h of t.hats) p[h] = clone(t.start[h] || []); return JSON.stringify(p); };
  function canDeliver(S) {
    if (S.stage !== 'work' || S.stale || !(S.proven || S.solved?.[keyOf(S)])) return false;
    const t = task(S);
    if (t.type === 'code') return JSON.stringify(S.prog) !== startProg(keyOf(S));
    if (t.type === 'trim') return S.trim[0] !== 0 || S.trim[1] !== t.clip.length;
    return S.film.join() !== t.frames.join();
  }

  function init() {
    const S = { unlocked: 0, visit: {}, mastered: {}, finished: {}, solved: {}, events: [], delivery: null };
    startLevel(S, 0);
    return S;
  }
  function actions(S) {
    const out = [];
    if (S.done) return out;
    out.push({ id: 'idle', label: 'bekle', idle: true });
    if (S.stage === 'solved') { out.push({ id: 'next', label: 'sıradaki' }); return out; }
    if (S.stage === 'end') {
      if (S.li + 1 < LEVELS.length) out.push({ id: 'next', label: 'sıradaki bölüm' });
      else out.push({ id: 'finish', label: 'stüdyoyu kapat' });
      if (lv(S).alt && !S.mastered[lv(S).id]) out.push({ id: 'retry', label: 'yeni müşteriyle yeniden' });
      return out;
    }
    const t = task(S);
    out.push(S.run ? { id: 'seen', label: 'oynayışı bitir' } : { id: 'play', label: t.type === 'trim' ? 'dinle' : t.type === 'film' ? 'oynat' : 'sen oyna' });
    const hintable = S.hint < (lv(S).phase === 'independent' ? 1 : 2);
    if (!S.found) {
      for (const a of out) a.type = a.id.split('-')[0];
      return out;
    }
    if (t.type === 'code') {
      if (count(S.prog) < MAX_BLOCKS) for (const k of t.palette) out.push({ id: `add-${k}`, label: k });
      for (const p of paths(S)) if (p.path !== S.sel) out.push({ id: `sel-${p.path}`, label: p.path });
      const at = S.sel && nodeAt(S, S.sel);
      if (at && (at.node || at.list.length)) out.push({ id: 'del', label: 'sök' });
      if (at && at.node && at.node.k === 'repeat') for (const n of TIMES) if (n !== at.node.n) out.push({ id: `times-${n}`, label: String(n) });
    } else if (t.type === 'trim') {
      for (let i = 0; i < t.clip.length; i++) if (i !== S.trim[0] && i < S.trim[1]) out.push({ id: `bas-${i}`, label: `baş ${i}` });
      for (let i = 1; i <= t.clip.length; i++) if (i !== S.trim[1] && i > S.trim[0]) out.push({ id: `son-${i}`, label: `son ${i}` });
    } else {
      for (let i = 0; i < S.film.length; i++) out.push({ id: `kare-${i}`, label: `kare ${i + 1}` });
      if (S.sel !== null) {
        if (S.sel > 0) out.push({ id: 'sola', label: 'sola al' });
        if (S.sel < S.film.length - 1) out.push({ id: 'saga', label: 'sağa al' });
        out.push({ id: 'kes', label: 'kes' });
      }
      if (S.cut.length) out.push({ id: 'geri', label: 'geri koy' });
    }
    if (hintable) out.push({ id: 'hint', label: 'ipucu' });
    if (snap(S) !== fresh(keyOf(S))) out.push({ id: 'reset', label: 'baştan al' });
    if (canDeliver(S)) out.push({ id: 'teslim', label: 'müşteriye teslim et' });
    // tür = eylemin fiili (hedef değil): ekle, seç, dinle…
    for (const a of out) a.type = a.id.split('-')[0];
    return out;
  }
  const taskId = (S) => `${lv(S).id}-${keyOf(S)}`;

  function deliver(S) {
    const t = task(S), key = keyOf(S);
    let err, info = { plan: 0 };
    if (t.type === 'code') { const r = judgeCode(key, S.prog); err = r.err; info = r; }
    else if (t.type === 'trim') err = judgeTrim(S.trim[0], S.trim[1]);
    else err = judgeFilm(S.film);
    const response = t.type === 'code' ? JSON.stringify(S.prog) : t.type === 'trim' ? S.trim.join('-') : S.film.join('-');
    emit(S, 'attempt', { levelId: lv(S).id, taskId: taskId(S), stepId: 'teslim', correct: !err, errorCode: err, hintLevel: S.hint, response: response.slice(0, 200) });
    S.delivery = { key, prog: t.type === 'code' ? clone(S.prog) : null, err, plan: info.plan, n: (S.delivery?.n || 0) + 1 };
    S.fb = { err, key };
    S.tries++;
    // iki başarısız teslimden sonra güçlü yardım açılır; bu sipariş artık ustalık sayılmaz (ilk seferde değil)
    if (err) { S.stale = true; S.run = false; S.help = S.tries >= 2; return; }
    (S.solved ||= {})[key] = true;
    S.stage = 'solved';
    S.tally.correct++;
    if (S.tries === 1 && S.hint === 0) S.tally.independent++;
  }

  function apply(S, a) {
    const id = a.id;
    if (id === 'idle') return;
    if (id === 'next') {
      if (S.stage === 'solved') {
        S.ti++; S.tally.total++;
        if (S.ti < lv(S).tasks.length) return loadTask(S);
        S.stage = 'end'; S.ti = lv(S).tasks.length - 1; S.fb = null;
        const t = S.tally;
        const clean = t.independent === t.total;
        S.finished[lv(S).id] = true;
        if (lv(S).phase === 'independent' && clean) S.mastered[lv(S).id] = true;
        emit(S, 'level_completed', { levelId: lv(S).id, phase: lv(S).phase, tasksTotal: t.total, tasksCorrect: t.correct, tasksIndependentCorrect: t.independent });
        if (lv(S).phase === 'guided') emit(S, 'tutorial_completed', { levelId: lv(S).id });
        S.unlocked = Math.max(S.unlocked, Math.min(S.li + 1, LEVELS.length - 1));
        return;
      }
      return startLevel(S, S.li + 1);
    }
    if (id === 'retry') { S.visit[S.li] = (S.visit[S.li] || 0) + 1; return startLevel(S, S.li); }
    if (id === 'finish') { S.done = true; return; }
    if (id === 'play') { S.run = true; return; }
    if (id === 'seen') { if (!S.run) return; S.run = false; if (!S.found) S.found = true; else S.proven = true; return; }
    if (id === 'teslim') return deliver(S);
    if (id === 'reset') { const { tries, hint, help, found } = S; loadTask(S); Object.assign(S, { tries, hint, help, found, fb: null }); return; }
    if (id === 'hint') { S.hint++; emit(S, 'hint_used', { levelId: lv(S).id, taskId: taskId(S), hintLevel: S.hint }); S.fb = { hint: S.hint, key: keyOf(S) }; return; }
    if (id.startsWith('add-')) { insert(S, id.slice(4)); return changed(S); }
    if (id.startsWith('sel-')) { S.sel = id.slice(4); return; }
    if (id === 'del') {
      const at = nodeAt(S, S.sel);
      if (at.node) { at.parent.splice(at.i, 1); S.sel = S.sel.split('.').slice(0, -1).join('.'); } else at.list.pop();
      return changed(S);
    }
    if (id.startsWith('times-')) { nodeAt(S, S.sel).node.n = Number(id.slice(6)); return changed(S); }
    if (id.startsWith('bas-')) { S.trim[0] = Number(id.slice(4)); S.tool = 'a'; return changed(S); }
    if (id.startsWith('son-')) { S.trim[1] = Number(id.slice(4)); S.tool = 'z'; return changed(S); }
    if (id.startsWith('kare-')) { const i = Number(id.slice(5)); S.sel = S.sel === i ? null : i; return; }
    if (id === 'sola' || id === 'saga') {
      const j = S.sel + (id === 'sola' ? -1 : 1);
      [S.film[S.sel], S.film[j]] = [S.film[j], S.film[S.sel]]; S.sel = j; return changed(S);
    }
    if (id === 'kes') { S.cut.push(S.film.splice(S.sel, 1)[0]); S.sel = null; return changed(S); }
    if (id === 'geri') { S.film.push(S.cut.pop()); return changed(S); }
  }

  // ------------------------------------------------------------ doğru yol (testler, ön kontrol, ga tanığı)
  const SOLUTION = {
    zipla: ['sel-hat_tap', 'add-jump'],
    yildiz: ['sel-hat_star', 'add-score', 'add-remove_star'],
    corap: ['sel-hat_wall', 'add-turn'],
    kopru: ['sel-hat_start', 'add-repeat', 'times-4', 'add-plank'],
    ilkyildiz: ['sel-hat_star.2', 'del', 'add-if_score1', 'add-sound_pling'],
    ses: ['bas-3', 'son-6'],
    film: ['kare-1', 'kes', 'kare-1', 'sola', 'kare-3', 'sola', 'sola'],
    uzay: ['sel-hat_tap.0', 'del', 'add-if_ground', 'add-jump'],
    kapi: ['sel-hat_star.2', 'del', 'add-if_score3', 'add-open_door'],
    koro: ['sel-hat_always.0', 'del', 'sel-hat_star', 'add-sound_pling'],
    gecKopru: ['sel-hat_tap.0', 'del', 'sel-hat_start', 'add-repeat', 'times-3', 'add-plank'],
  };
  /** Bulunulan durumdan bir sonraki doğru eylem (önek uyumluysa). */
  function nextGood(S) {
    if (S.done) return null;
    if (S.stage === 'solved') return 'next';
    if (S.stage === 'end') return lv(S).alt && !S.mastered[lv(S).id] ? 'retry' : S.li + 1 < LEVELS.length ? 'next' : 'finish';
    const key = keyOf(S), t = task(S), legal = new Set(actions(S).map((a) => a.id));
    if (!S.found) return S.run ? 'seen' : 'play';
    const good = t.type === 'code' ? !judgeCode(key, S.prog).err : t.type === 'trim' ? !judgeTrim(...S.trim) : !judgeFilm(S.film);
    if (good) return legal.has('teslim') ? 'teslim' : S.run ? 'seen' : 'play';
    // çözümü baştan oynatıp bulunulan duruma denk gelen adımı ara
    const probe = clone(S); probe.events = []; loadTask(probe); probe.found = true; const want = snap(S);
    for (const id of SOLUTION[key]) { if (snap(probe) === want && legal.has(id)) return id; apply(probe, { id }); probe.events = []; }
    // yoldan sapıldıysa görev baştan alınır
    return 'reset';
  }
  const fresh = (key) => { const S = { li: 0, ti: 0, visit: {}, solved: {}, events: [] }; LEVELS.forEach((l, li) => { for (const [list, visit] of [[l.tasks, 0], [l.alt, 1]]) { const ti = list ? list.indexOf(key) : -1; if (ti >= 0) Object.assign(S, { li, ti, visit: { [li]: visit } }); } }); loadTask(S); return snap(S); };
  const snap = (S) => JSON.stringify([S.prog, S.sel, task(S).type === 'trim' ? S.trim : null, task(S).type === 'film' ? S.film : null]);

  function structureWitness(S0) {
    const S = init(); const out = [];
    for (let i = 0; i < 200 && !S.done; i++) { const id = nextGood(S); out.push(id); apply(S, { id }); }
    return { version: 1, fill: S.done, routes: [{ seed: S0?.seed || 1, actions: out }] };
  }

  const api = {
    LEVELS, TASKS, ERROR_TO_LEVEL, TIMES, MAX_BLOCKS, BOXES, LEAVES, KINDS, HATS, SOLUTION, GROUND, TILE, SPEED,
    init, actions, apply, makeSim, stepSim, tapper, customerPlay, failingPlan, judgeCode, judgeTrim, judgeFilm, setProgram, keyOf, task, level: lv, paths, nodeAt, count, canDeliver, nextGood, structureWitness, taskId,
    /** Bitmiş stüdyoyu baştan açar; teslim edilmiş siparişler ve ustalık kaydı durur. */
    restart: (S) => { S.done = false; S.delivery = null; startLevel(S, 0); return true; },
    jumpTo: (S, li) => { if (li < 0 || li >= LEVELS.length) return false; if (S.li === li && (S.finished[LEVELS[li].id])) S.visit[li] = (S.visit[li] || 0) + 1; startLevel(S, li); return true; },
    status: (S) => (S.done ? 'won' : 'playing'),
    progress: (S) => { if (S.done) return 1; const all = LEVELS.reduce((n, l) => n + l.tasks.length, 0); const before = LEVELS.slice(0, S.li).reduce((n, l) => n + l.tasks.length, 0); return (before + S.ti + (S.stage === 'work' ? 0 : 1)) / all; },
    phase: (S) => LEVELS[S.li].id.slice(-3),
    step: (S) => ({ kind: `${S.stage}:${S.done ? '' : keyOf(S)}` }),
    goodActions: (S) => { const id = nextGood(S); return new Set(id ? [id] : []); },
    tags: (S, a) => (['idle', 'play', 'seen', 'next', 'finish', 'retry', 'hint', 'reset'].includes(a.id) ? [] : a.id === nextGood(S) ? ['K1:follow'] : ['K1:violate']),
  };
  if (typeof window !== 'undefined') window.GAME_RULES = api; else globalThis.GAME_RULES = api;
})();
