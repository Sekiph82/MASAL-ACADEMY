// Mini Oyun Stüdyosu (G06-07-12) — saf kurallar ve küçük oyunun benzetimi. DOM yok, saat yok, rastgelelik yok.
// Çocuk bir mini oyunun kurallarını (olay + eylem + koşul + döngü), sesini ve sahne şeridini onarır.
// "Teslim et": stüdyonun müşterisi oyunu sabit bir dokunuş planıyla oynar; sonuç davranıştan okunur,
// blokların metninden değil. Aynı davranışı veren her program kabul edilir.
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
  // taps: müşterinin ekrana dokunduğu yerler (kahramanın x konumu).
  const TASKS = {
    zipla: {
      type: 'code', hats: ['hat_start', 'hat_tap', 'hat_always'], palette: ['jump', 'turn', 'sound_boing', 'sound_pling'],
      start: {}, scene: { hero: 60, crates: [330, 640], door: 880, open: true }, taps: [265, 575],
    },
    yildiz: {
      type: 'code', hats: ['hat_tap', 'hat_star', 'hat_always'], palette: ['score', 'remove_star', 'jump', 'sound_pling'],
      start: { hat_tap: [b('jump')] }, scene: { hero: 60, stars: [[280, 412], [500, 330], [760, 412]], door: 880, open: true, hud: true }, taps: [420],
    },
    corap: {
      type: 'code', hats: ['hat_start', 'hat_wall', 'hat_always'], palette: ['turn', 'jump', 'sound_boing', 'sound_pling'],
      start: {}, scene: { sock: { x: 480, min: 250, max: 720 } }, taps: [],
    },
    kopru: {
      type: 'code', hats: ['hat_start', 'hat_tap', 'hat_star'], palette: ['repeat', 'plank', 'jump', 'sound_boing'],
      start: {}, scene: { hero: 60, gap: { x: 360, w: 240 }, door: 880, open: true }, taps: [],
    },
    ses: { type: 'trim', clip: ['sus', 'sus', 'sus', 'boing', 'boing', 'boing', 'sus', 'oksuruk', 'oksuruk', 'sus'] },
    film: { type: 'film', frames: ['f3', 'keci', 'f1', 'f4', 'f2'] },
    uzay: {
      type: 'code', hats: ['hat_start', 'hat_tap', 'hat_always'], palette: ['if_ground', 'if_air', 'jump'],
      start: { hat_tap: [b('jump')] }, scene: { hero: 60, crates: [330, 640], door: 880, open: true }, taps: [265, 290, 315, 575, 600, 625],
    },
    kapi: {
      type: 'code', hats: ['hat_start', 'hat_star', 'hat_always'], palette: ['if_score3', 'if_score1', 'open_door', 'score', 'remove_star'],
      start: { hat_star: [b('score'), b('remove_star'), b('open_door')] }, scene: { hero: 60, stars: [[280, 412], [500, 412], [720, 412]], door: 880, open: false, hud: true }, taps: [],
    },
    // Bağımsız bölümde hata yapılırsa yeniden açılışta gelen farklı görevler.
    koro: {
      type: 'code', hats: ['hat_tap', 'hat_star', 'hat_always'], palette: ['score', 'remove_star', 'sound_pling', 'sound_boing'],
      start: { hat_star: [b('score'), b('remove_star')], hat_always: [b('sound_pling')] }, scene: { hero: 60, stars: [[280, 412], [500, 412], [720, 412]], door: 880, open: true, hud: true }, taps: [],
    },
    gecKopru: {
      type: 'code', hats: ['hat_start', 'hat_tap', 'hat_always'], palette: ['repeat', 'plank', 'jump', 'sound_boing'],
      start: { hat_tap: [b('repeat', [b('plank')], 2)] }, scene: { hero: 60, gap: { x: 420, w: 180 }, door: 880, open: true }, taps: [],
    },
  };

  const LEVELS = [
    { id: 'G06-07-12-L01', phase: 'guided', title: 'level.1', tasks: ['zipla', 'yildiz', 'corap', 'kopru'], outcomes: ['G6-BTY-23', 'G6-BTY-24'] },
    { id: 'G06-07-12-L02', phase: 'partial', title: 'level.2', tasks: ['ses', 'film'], outcomes: ['G6-BTY-7', 'G6-BTY-10', 'G6-BTY-12'] },
    { id: 'G06-07-12-L03', phase: 'independent', title: 'level.3', tasks: ['uzay', 'kapi'], alt: ['koro', 'gecKopru'], outcomes: ['G6-BTY-23', 'G6-BTY-24'] },
  ];
  const ERROR_TO_LEVEL = {};
  const L1 = LEVELS[0].id, L2 = LEVELS[1].id, L3 = LEVELS[2].id;
  for (const [lv, codes] of [[L1, ['E_BOS', 'E_OLAY', 'E_HEP', 'E_EYLEM', 'E_SAYAC', 'E_PUANSIZ', 'E_DONMUYOR', 'E_TITRE', 'E_KISA', 'E_UZUN']],
    [L2, ['E_SES_GEC', 'E_SES_KESIK', 'E_SES_FAZLA', 'E_FILM_YABANCI', 'E_FILM_EKSIK', 'E_FILM_SIRA']],
    [L3, ['E_UZAY', 'E_KOSUL', 'E_ERKEN', 'E_KAPALI', 'E_KORO', 'E_SESSIZ']]]) for (const c of codes) ERROR_TO_LEVEL[c] = lv;

  // ------------------------------------------------------------ benzetim
  function makeSim(key, prog) {
    const t = TASKS[key], sc = t.scene;
    return {
      key, prog, n: 0, end: null, events: [],
      hero: sc.hero === undefined ? null : { x: sc.hero, y: GROUND, vy: 0, dir: 1, ground: true },
      sock: sc.sock ? { x: sc.sock.x, y: GROUND, vy: 0, dir: 1, out: false } : null,
      stars: (sc.stars || []).map(([x, y]) => ({ x, y, gone: false })),
      crates: sc.crates || [], gap: sc.gap || null, planks: 0,
      door: sc.door ? { x: sc.door, open: !!sc.open, openedAt: null } : null,
      score: 0, waiting: 0,
      tr: { jumps: 0, airJumps: 0, tapJumps: 0, otherJumps: 0, taps: 0, turns: 0, sockOut: false, sockJumps: 0, sounds: {}, scoreOutside: 0, plankOutside: 0, turnedHero: false },
    };
  }
  function run(sim, hat, star) {
    const exec = (list) => {
      for (const node of list || []) {
        const h = sim.hero;
        if (node.k === 'repeat') { for (let i = 0; i < node.n; i++) exec(node.body); continue; }
        if (node.k === 'if_ground') { if (h && h.ground) exec(node.body); continue; }
        if (node.k === 'if_air') { if (h && !h.ground) exec(node.body); continue; }
        if (node.k === 'if_score3') { if (sim.score === 3) exec(node.body); continue; }
        if (node.k === 'if_score1') { if (sim.score === 1) exec(node.body); continue; }
        if (node.k === 'jump') {
          if (hat === 'hat_wall' && sim.sock) { sim.sock.vy = VY * 0.8; sim.tr.sockJumps++; sim.events.push('sockjump'); continue; }
          if (!h) { if (sim.sock && sim.sock.y >= GROUND) { sim.sock.vy = VY * 0.8; sim.tr.sockJumps++; } continue; }
          sim.tr.jumps++; if (!h.ground) sim.tr.airJumps++;
          if (hat === 'hat_tap') sim.tr.tapJumps++; else sim.tr.otherJumps++;
          h.vy = VY; h.ground = false; sim.events.push('jump'); continue;
        }
        if (node.k === 'turn') {
          const who = sim.sock && (hat === 'hat_wall' || !h) ? sim.sock : h;
          if (who) { who.dir *= -1; if (who === sim.sock) sim.tr.turns++; else sim.tr.turnedHero = true; sim.events.push('turn'); }
          continue;
        }
        if (node.k === 'score') { sim.score++; if (hat !== 'hat_star') sim.tr.scoreOutside++; sim.events.push('score'); continue; }
        if (node.k === 'remove_star') { if (star) star.gone = true; continue; }
        if (node.k === 'open_door') { if (sim.door && !sim.door.open) { sim.door.open = true; sim.door.openedAt = sim.score; sim.events.push('door'); } continue; }
        if (node.k === 'plank') { if (sim.gap && sim.planks < 12) { sim.planks++; if (hat !== 'hat_start') sim.tr.plankOutside++; sim.events.push('plank'); } continue; }
        if (node.k.startsWith('sound_')) { sim.tr.sounds[hat] = (sim.tr.sounds[hat] || 0) + 1; sim.events.push(node.k); }
      }
    };
    exec(sim.prog[hat]);
  }
  const onGap = (sim, x) => sim.gap && x > sim.gap.x && x < sim.gap.x + sim.gap.w && x > sim.gap.x + sim.planks * TILE;
  // Fazla tahtalar köprünün ucunda yığılıp duvar olur.
  const pile = (sim) => (sim.gap ? Math.max(0, sim.planks - sim.gap.w / TILE) : 0);
  /** Bir adım ilerletir (1/30 sn). tap: bu adımda ekrana dokunuldu mu. */
  function stepSim(sim, tap) {
    sim.events = [];
    if (sim.end) return sim;
    if (sim.n === 0) run(sim, 'hat_start');
    if (tap) { sim.tr.taps++; run(sim, 'hat_tap'); }
    run(sim, 'hat_always');
    const h = sim.hero;
    if (h) {
      const blocked = (sim.door && !sim.door.open && h.x >= sim.door.x - 52 && h.dir > 0) || (pile(sim) > 0 && h.x >= sim.gap.x + sim.gap.w - 30 && h.y > GROUND - 26 * pile(sim) && h.dir > 0);
      if (!blocked) h.x += SPEED * h.dir;
      h.vy += G; h.y += h.vy;
      const hole = onGap(sim, h.x);
      if (!hole && h.y >= GROUND && h.y - h.vy <= GROUND + 1) { h.y = GROUND; h.vy = 0; h.ground = true; } else h.ground = false;
      for (const s of sim.stars) if (!s.gone && Math.abs(s.x - h.x) < 34 && Math.abs(s.y - (h.y - HH / 2)) < 52) run(sim, 'hat_star', s);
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
      if (k.x < min - 40 || k.x > max + 40) sim.tr.sockOut = true;
      if (k.x < -60 || k.x > 1020) sim.end = 'sockgone';
    }
    sim.n++;
    if (!sim.end && sim.n >= (k ? 300 : MAXSTEP)) sim.end = 'time';
    return sim;
  }
  /** Müşterinin oynayışı. Her adımda cb(sim) çağrılabilir. */
  function customerPlay(key, prog, cb) {
    const sim = makeSim(key, prog), taps = [...TASKS[key].taps];
    while (!sim.end) {
      let tap = false;
      if (sim.hero && taps.length && sim.hero.x >= taps[0]) { taps.shift(); tap = true; }
      stepSim(sim, tap);
      if (cb) cb(sim, tap);
    }
    return sim;
  }

  const count = (prog) => { let n = 0; const w = (l) => { for (const x of l || []) { n++; if (x.body) w(x.body); } }; for (const h of HATS) w(prog[h]); return n; };
  const has = (prog, hat, k) => { const w = (l) => (l || []).some((x) => x.k === k || (x.body && w(x.body))); return w(prog[hat]); };

  // ------------------------------------------------------------ yargı
  function judgeCode(key, prog) {
    const s = customerPlay(key, prog), tr = s.tr, ok = (cond, err) => (cond ? null : err);
    const empty = count(prog) === 0;
    let err = null;
    if (key === 'zipla' || key === 'uzay') {
      const good = s.end === 'win' && tr.airJumps === 0 && tr.otherJumps === 0 && tr.tapJumps >= 2;
      if (!good) {
        if (tr.turnedHero) err = 'E_EYLEM';
        else if (key === 'uzay' && tr.airJumps > 0) err = 'E_UZAY';
        else if (has(prog, 'hat_always', 'jump')) err = 'E_HEP';
        else if (key === 'uzay') err = 'E_KOSUL';
        else if (empty) err = 'E_BOS';
        else if (has(prog, 'hat_start', 'jump')) err = 'E_OLAY';
        else err = 'E_EYLEM';
      }
    } else if (key === 'yildiz' || key === 'koro') {
      const taken = s.stars.every((x) => x.gone);
      if (empty) err = 'E_BOS';
      else if (tr.scoreOutside) err = 'E_OLAY';
      else if (s.score > 3) err = 'E_SAYAC';
      else if (s.score < 3 || !taken) err = taken || s.score === 0 ? 'E_PUANSIZ' : 'E_EYLEM';
      else if (s.end !== 'win') err = 'E_EYLEM';
      else if (key === 'koro') {
        const inStar = tr.sounds.hat_star || 0, all = Object.values(tr.sounds).reduce((a, c) => a + c, 0);
        err = !all ? 'E_SESSIZ' : ok(inStar === all && all === 3, 'E_KORO');
      }
    } else if (key === 'corap') {
      if (!(tr.turns >= 2 && tr.turns <= 6 && !tr.sockOut)) {
        if (empty) err = 'E_BOS';
        else if (tr.turns > 6) err = 'E_TITRE';
        else if (!has(prog, 'hat_wall', 'turn')) err = has(prog, 'hat_wall', 'jump') ? 'E_EYLEM' : has(prog, 'hat_start', 'turn') || has(prog, 'hat_always', 'turn') ? 'E_OLAY' : 'E_DONMUYOR';
        else err = 'E_TITRE';
      }
    } else if (key === 'kopru' || key === 'gecKopru') {
      const need = TASKS[key].scene.gap.w / TILE;
      if (!(s.end === 'win' && s.planks === need && !tr.plankOutside)) {
        if (tr.plankOutside || has(prog, 'hat_tap', 'plank') || has(prog, 'hat_star', 'plank') || has(prog, 'hat_always', 'plank')) err = 'E_OLAY';
        else if (s.planks === 0) err = empty ? 'E_BOS' : 'E_EYLEM';
        else if (s.planks < need) err = 'E_KISA';
        else if (s.planks > need) err = 'E_UZUN';
        else err = 'E_EYLEM';
      }
    } else if (key === 'kapi') {
      if (!(s.end === 'win' && s.door.openedAt === 3 && s.score === 3)) {
        if (s.score > 3 || tr.scoreOutside) err = 'E_SAYAC';
        else if (s.score < 3 && s.end !== 'win') err = 'E_PUANSIZ';
        else if (s.door.openedAt !== null && s.door.openedAt < 3) err = 'E_ERKEN';
        else if (!s.door.open) err = 'E_KAPALI';
        else err = 'E_KOSUL';
      }
    }
    return { err, end: s.end, score: s.score, planks: s.planks };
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
    S.prog = {}; S.sel = null; S.fb = null; S.stage = 'work'; S.hint = 0; S.tries = 0; S.stale = false; S.tested = false;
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
  const changed = (S) => { S.stale = false; S.fb = null; };
  /** Blok düzenleyicisinden gelen programı uygular (sürükle-bırak). Geçersizse yok sayılır. */
  function setProgram(S, prog) {
    const t = task(S); if (t.type !== 'code' || S.stage !== 'work' || S.done) return false;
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
    if (S.stage !== 'work' || S.stale) return false;
    const t = task(S);
    if (t.type === 'code') return JSON.stringify(S.prog) !== startProg(keyOf(S));
    if (t.type === 'trim') return S.trim[0] !== 0 || S.trim[1] !== t.clip.length;
    return S.film.join() !== t.frames.join();
  }

  function init() {
    const S = { unlocked: 0, visit: {}, mastered: {}, finished: {}, events: [], delivery: null };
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
    if (t.type === 'code') {
      out.push({ id: 'play', label: 'sen oyna' });
      if (count(S.prog) < MAX_BLOCKS) for (const k of t.palette) out.push({ id: `add-${k}`, label: k });
      for (const p of paths(S)) if (p.path !== S.sel) out.push({ id: `sel-${p.path}`, label: p.path });
      const at = S.sel && nodeAt(S, S.sel);
      if (at && (at.node || at.list.length)) out.push({ id: 'del', label: 'sök' });
      if (at && at.node && at.node.k === 'repeat') for (const n of TIMES) if (n !== at.node.n) out.push({ id: `times-${n}`, label: String(n) });
    } else if (t.type === 'trim') {
      out.push({ id: 'play', label: 'dinle' });
      for (let i = 0; i < t.clip.length; i++) if (i !== S.trim[0] && i < S.trim[1]) out.push({ id: `bas-${i}`, label: `baş ${i}` });
      for (let i = 1; i <= t.clip.length; i++) if (i !== S.trim[1] && i > S.trim[0]) out.push({ id: `son-${i}`, label: `son ${i}` });
    } else {
      out.push({ id: 'play', label: 'oynat' });
      for (let i = 0; i < S.film.length; i++) out.push({ id: `kare-${i}`, label: `kare ${i + 1}` });
      if (S.sel !== null) {
        if (S.sel > 0) out.push({ id: 'sola', label: 'sola al' });
        if (S.sel < S.film.length - 1) out.push({ id: 'saga', label: 'sağa al' });
        out.push({ id: 'kes', label: 'kes' });
      }
      if (S.cut.length) out.push({ id: 'geri', label: 'geri koy' });
    }
    if (S.hint < (lv(S).phase === 'independent' ? 1 : 2)) out.push({ id: 'hint', label: 'ipucu' });
    if (snap(S) !== fresh(keyOf(S))) out.push({ id: 'reset', label: 'baştan al' });
    if (canDeliver(S)) out.push({ id: 'teslim', label: 'müşteriye teslim et' });
    // tür = eylemin fiili (hedef değil): ekle, seç, dinle…
    for (const a of out) a.type = a.id.split('-')[0];
    return out;
  }
  const taskId = (S) => `${lv(S).id}-${keyOf(S)}`;

  function deliver(S) {
    const t = task(S), key = keyOf(S);
    let err, info = {};
    if (t.type === 'code') { const r = judgeCode(key, S.prog); err = r.err; info = r; }
    else if (t.type === 'trim') err = judgeTrim(S.trim[0], S.trim[1]);
    else err = judgeFilm(S.film);
    const response = t.type === 'code' ? JSON.stringify(S.prog) : t.type === 'trim' ? S.trim.join('-') : S.film.join('-');
    emit(S, 'attempt', { levelId: lv(S).id, taskId: taskId(S), stepId: 'teslim', correct: !err, errorCode: err, hintLevel: S.hint, response: response.slice(0, 200) });
    S.delivery = { key, prog: t.type === 'code' ? clone(S.prog) : null, err, n: (S.delivery?.n || 0) + 1, end: info.end || null };
    S.fb = { err, key };
    S.tries++;
    if (err) { S.stale = true; return; }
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
    if (id === 'play') { S.tested = true; return; }
    if (id === 'teslim') return deliver(S);
    if (id === 'reset') { const { tries, hint, fb } = S; loadTask(S); Object.assign(S, { tries, hint, fb: null }); return; }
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
    if (legal.has('teslim')) {
      const good = t.type === 'code' ? !judgeCode(key, S.prog).err : t.type === 'trim' ? !judgeTrim(...S.trim) : !judgeFilm(S.film);
      if (good) return 'teslim';
    }
    // çözümü baştan oynatıp bulunulan duruma denk gelen adımı ara
    const probe = clone(S); probe.events = []; loadTask(probe); const want = snap(S);
    for (const id of SOLUTION[key]) { if (snap(probe) === want && legal.has(id)) return id; apply(probe, { id }); probe.events = []; }
    // yoldan sapıldıysa görev baştan alınır
    return 'reset';
  }
  const fresh = (key) => { const S = { li: 0, ti: 0, visit: {}, events: [] }; LEVELS.forEach((l, li) => { for (const [list, visit] of [[l.tasks, 0], [l.alt, 1]]) { const ti = list ? list.indexOf(key) : -1; if (ti >= 0) Object.assign(S, { li, ti, visit: { [li]: visit } }); } }); loadTask(S); return snap(S); };
  const snap = (S) => JSON.stringify([S.prog, S.sel, task(S).type === 'trim' ? S.trim : null, task(S).type === 'film' ? S.film : null]);

  function structureWitness(S0) {
    const S = init(); const out = [];
    for (let i = 0; i < 200 && !S.done; i++) { const id = nextGood(S); out.push(id); apply(S, { id }); }
    return { version: 1, fill: S.done, routes: [{ seed: S0?.seed || 1, actions: out }] };
  }

  const api = {
    LEVELS, TASKS, ERROR_TO_LEVEL, TIMES, MAX_BLOCKS, BOXES, LEAVES, KINDS, HATS, SOLUTION, GROUND, TILE, SPEED,
    init, actions, apply, makeSim, stepSim, customerPlay, judgeCode, judgeTrim, judgeFilm, setProgram, keyOf, task, level: lv, paths, nodeAt, count, canDeliver, nextGood, structureWitness, taskId,
    jumpTo: (S, li) => { if (li < 0 || li >= LEVELS.length) return false; if (S.li === li && (S.finished[LEVELS[li].id])) S.visit[li] = (S.visit[li] || 0) + 1; startLevel(S, li); return true; },
    status: (S) => (S.done ? 'won' : 'playing'),
    progress: (S) => { if (S.done) return 1; const all = LEVELS.reduce((n, l) => n + l.tasks.length, 0); const before = LEVELS.slice(0, S.li).reduce((n, l) => n + l.tasks.length, 0); return (before + S.ti + (S.stage === 'work' ? 0 : 1)) / all; },
    phase: (S) => LEVELS[S.li].id.slice(-3),
    step: (S) => ({ kind: `${S.stage}:${S.done ? '' : keyOf(S)}` }),
    goodActions: (S) => { const id = nextGood(S); return new Set(id ? [id] : []); },
    tags: (S, a) => (['idle', 'play', 'next', 'finish', 'retry', 'hint', 'reset'].includes(a.id) ? [] : a.id === nextGood(S) ? ['K1:follow'] : ['K1:violate']),
  };
  if (typeof window !== 'undefined') window.GAME_RULES = api; else globalThis.GAME_RULES = api;
})();
