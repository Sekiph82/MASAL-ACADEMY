// Harita Kaptanı (G06-05-08) — öğrenme akışı. DOM yok. Uçuş ucus.js'te, konum bilgisi geo.js'te.
// Kazanım: SB.6.2.1 (ülkemizin, kıtaların ve okyanusların konum özellikleri).
(() => {
  'use strict';
  const ID = 'G06-05-08';
  const U = () => window.UCUS, G = () => window.GEO;
  const SAVE_V = 2;
  const TICKS = 6; // doğrulayıcı/klavye için bir eylem adımı (0,1 sn)
  const LON_STEP = 15, LAT_STEP = 10;
  const LEVELS = [{ id: `${ID}-L01`, no: 1, phase: 'guided', errors: ['E_OKYANUS', 'E_BASKA_KITA', 'E_YAKIN', 'E_YON'] }];
  const ERROR_TO_LEVEL = { E_OKYANUS: LEVELS[0].id, E_BASKA_KITA: LEVELS[0].id, E_YAKIN: LEVELS[0].id, E_YON: LEVELS[0].id };
  const CLUES = 3; // aynı yerin üç ayrı tarifi; yanlıştan sonra sıradaki gelir
  // Küre bu noktalardan birine dönük açılır: hiçbiri Türkiye'yi öne getirmez.
  const STARTS = [[-55, 9], [-100, 19], [-70, -21], [125, -11], [140, 39], [-40, -11]];

  const emit = (S, type, payload) => { S.events.push({ type, payload }); if (S.events.length > 40) S.events.shift(); };
  const level = LEVELS[0];
  const clue = (S) => S.tries % CLUES;
  const taskId = (S) => `${level.id}-T${clue(S) + 1}`;
  const start = (S) => { const s = STARTS[(S.seedNo + S.tries) % STARTS.length]; S.lon = s[0]; S.lat = s[1]; };

  function init(seed) {
    const S = { v: SAVE_V, screen: 'title', w: null, seedNo: seed >>> 0 || 1, lon: 0, lat: 0, pick: null, tries: 0, right: 0, alone: 0, hint: false, best: 0, height: 0, crashes: 0, jumps: 0, doorT: 0, done: false, finished: false, slip: false, events: [] };
    start(S);
    return S;
  }
  const int = (x, lo, hi, other) => (Number.isInteger(x) && x >= lo && x <= hi ? x : other);
  const num = (x, lo, hi, other) => (typeof x === 'number' && x >= lo && x <= hi ? x : other);

  /** Cihaz kaydı alan alan doğrulanır. Yarım atlayış uçağın kapısından yeniden başlar. */
  function migrate(snap) {
    if (!snap || typeof snap !== 'object' || snap.v !== SAVE_V) return null;
    const seed = int(snap.seedNo, 1, 4294967295, 1), S = init(seed);
    S.tries = int(snap.tries, 0, 1e6, 0); S.right = int(snap.right, 0, S.tries, 0); S.alone = int(snap.alone, 0, S.right, 0);
    S.hint = snap.hint === true; S.slip = snap.slip === true; S.best = int(snap.best, 0, 2000, 0); S.height = int(snap.height, 0, 2000, 0);
    S.crashes = int(snap.crashes, 0, 1e6, 0); S.jumps = int(snap.jumps, 0, 1e6, 0);
    start(S);
    S.lon = num(snap.lon, -180, 180, S.lon); S.lat = num(snap.lat, -80, 80, S.lat);
    const p = snap.pick && typeof snap.pick === 'object' ? { lon: num(snap.pick.lon, -180, 180, null), lat: num(snap.pick.lat, -90, 90, null) } : null;
    S.pick = p && p.lon !== null && p.lat !== null ? p : null;
    S.done = snap.done === true && S.right > 0; S.finished = S.done && snap.finished === true;
    const was = snap.screen;
    if (S.pick && ['kapi', 'ucus', 'beyaz'].includes(was)) S.screen = 'kapi';
    else if (S.pick && was === 'ders') S.screen = 'ders';
    else if (was === 'kazandi' && S.done) S.screen = 'kazandi';
    else if (was === 'harita' || was === 'ornek') S.screen = was;
    return { _rng: int(snap._rng, 0, 4294967295, seed), seed: int(snap.seed, 1, 4294967295, seed), turn: int(snap.turn, 0, 1e9, 0), log: [], ...S };
  }

  const verdict = (S) => G().judge(S.pick.lon, S.pick.lat);
  // Rüzgârın yönü atlayıştan atlayışa değişir: ezberlenemez.
  const windSide = (S) => ((S.seedNo + S.jumps) % 2 ? 'bati' : 'dogu');
  function jump(S) { S.screen = 'ucus'; S.w = U().make(verdict(S).ok ? 'paket' : 'bos', windSide(S)); S.jumps += 1; }

  /** Yalnız uçuş ekranında çağrılır; görünüm her karede, doğrulayıcı eylem adımıyla. */
  function tik(S, input) {
    if (S.screen !== 'ucus' || !S.w) return;
    const w = S.w;
    U().tick(w, input);
    if (w.dirOk !== null && !w.logged) {
      w.logged = true;
      emit(S, 'attempt', { levelId: level.id, taskId: `${level.id}-YON-${w.side}`, stepId: 'yon', correct: w.dirOk, errorCode: w.dirOk ? null : 'E_YON', hintLevel: 0, response: w.dirOk ? w.side : 'diger' });
      if (!w.dirOk) S.slip = true;
    }
    if (w.phase === 'parasut' && S.height !== w.openH) S.height = w.openH;
    if (w.dead) { S.screen = 'beyaz'; S.crashes += 1; return; }
    if (!w.banked) return;
    S.w = null;
    if (w.mode === 'bos') { S.screen = 'ders'; return; }
    S.screen = 'kazandi';
    if (!S.best || S.height < S.best) S.best = S.height;
    if (!S.done) {
      S.done = true;
      emit(S, 'level_completed', { levelId: level.id, phase: level.phase, tasksTotal: S.tries, tasksCorrect: S.right, tasksIndependentCorrect: S.slip ? 0 : S.alone });
    }
  }

  function ids(S) {
    switch (S.screen) {
      case 'title': return ['basla', 'bekle'];
      case 'ornek': return ['anladim', 'bekle'];
      case 'harita': return ['don-sol', 'don-sag', 'don-yukari', 'don-asagi', 'atla', ...(S.hint ? [] : ['ipucu']), 'bekle'];
      case 'kapi': return ['kapidan', 'bekle'];
      case 'ucus': return ['sol', 'sag', 'dal', 'kaldir', ...(S.w && S.w.got && S.w.phase === 'dus' ? ['ac'] : []), 'bekle'];
      case 'beyaz': return ['yeniden', 'bekle'];
      case 'ders': return ['devam', 'bekle'];
      case 'kazandi': return ['bitir', 'yine', 'bekle'];
      default: return [];
    }
  }
  const actions = (S) => ids(S).map((id) => (id === 'bekle' ? { id, idle: true } : { id }));

  /** Küreyi çevirmek (parmakla sürükleme de bunu çağırır). */
  function turn(S, dLon, dLat) { S.lon = G().wrap(S.lon + dLon); S.lat = Math.max(-75, Math.min(75, S.lat + dLat)); }

  function apply(S, act) {
    const id = act.id;
    if (S.screen === 'ucus') {
      const input = { left: id === 'sol', right: id === 'sag', dive: id === 'dal', flare: id === 'kaldir', open: id === 'ac' };
      for (let i = 0; i < TICKS && S.screen === 'ucus'; i++) tik(S, input);
      return;
    }
    if (id === 'bekle') return;
    if (id === 'basla') { S.screen = S.done ? 'kazandi' : 'ornek'; if (!S.done) emit(S, 'level_started', { levelId: level.id, phase: level.phase }); return; }
    if (id === 'anladim') { S.screen = 'harita'; emit(S, 'tutorial_completed', { levelId: level.id }); return; }
    if (id === 'don-sol') return turn(S, -LON_STEP, 0);
    if (id === 'don-sag') return turn(S, LON_STEP, 0);
    if (id === 'don-yukari') return turn(S, 0, LAT_STEP);
    if (id === 'don-asagi') return turn(S, 0, -LAT_STEP);
    if (id === 'ipucu') { S.hint = true; emit(S, 'hint_used', { levelId: level.id, taskId: taskId(S), hintLevel: 1 }); return; }
    if (id === 'atla') {
      S.pick = { lon: Math.round(S.lon * 10) / 10, lat: Math.round(S.lat * 10) / 10 };
      const v = verdict(S), help = S.hint ? 1 : 0;
      emit(S, 'attempt', { levelId: level.id, taskId: taskId(S), stepId: 'konum', correct: v.ok, errorCode: v.code, hintLevel: help, response: `${S.pick.lon},${S.pick.lat}` });
      S.tries += 1;
      if (v.ok) { S.right += 1; if (!help) S.alone += 1; }
      S.screen = 'kapi';
      return;
    }
    if (id === 'kapidan' || id === 'yeniden') return jump(S);
    // Yanlış yerden sonra iki yer de gösterildi: sıradaki deneme yardımlı sayılır.
    if (id === 'devam') { S.screen = 'harita'; S.hint = true; start(S); S.pick = null; return; }
    if (id === 'bitir') { S.finished = true; return; }
    if (id === 'yine') { S.screen = 'harita'; S.hint = false; S.done = true; start(S); S.pick = null; return; }
  }

  /** Doğrulayıcının doğru oyuncusu. */
  function bot(S) {
    switch (S.screen) {
      case 'title': return 'basla';
      case 'ornek': return 'anladim';
      case 'harita': {
        if (G().judge(S.lon, S.lat).ok) return 'atla';
        const dLon = G().wrap(35 - S.lon), dLat = 39 - S.lat;
        if (Math.abs(dLon) > LON_STEP / 2) return dLon > 0 ? 'don-sag' : 'don-sol';
        return dLat > 0 ? 'don-yukari' : 'don-asagi';
      }
      case 'kapi': return 'kapidan';
      case 'ucus': {
        const a = U().pilot(S.w);
        return a.open ? 'ac' : a.left ? 'sol' : a.right ? 'sag' : a.dive ? 'dal' : a.flare ? 'kaldir' : 'bekle';
      }
      case 'beyaz': return 'yeniden';
      case 'ders': return 'devam';
      default: return 'bitir';
    }
  }

  const RULES = {
    id: ID, LEVELS, ERROR_TO_LEVEL, CLUES, STARTS, LON_STEP, LAT_STEP,
    init, actions, apply, migrate, tik, turn, bot, clue, taskId, verdict,
    status: (S) => (S.finished ? 'won' : 'playing'),
    progress: (S) => (S.done ? 1 : S.screen === 'ucus' && S.w ? 0.5 + (S.w.got ? 0.3 : 0) : S.screen === 'kapi' ? 0.4 : S.screen === 'harita' ? 0.2 : 0),
    phase: () => level.id,
    level: () => level,
    step: (S) => ({ kind: S.screen === 'ucus' ? 'move' : S.screen === 'harita' ? 'place' : 'menu' }),
    jumpTo: (S) => { S.screen = 'harita'; return true; },
    goodActions: (S) => new Set([bot(S)]),
    tags: (S, a) => (S.screen === 'harita' && a.id === 'atla' ? [G().judge(S.lon, S.lat).ok ? 'K1:follow' : 'K1:violate'] : []),
    structureWitness() {
      const seed = 1;
      const H = window.GAKernel(RULES);
      H.api.reset(seed);
      const route = [];
      for (let i = 0; i < 4000 && H.api.status() === 'playing'; i++) { const a = bot(H.S); route.push(a); H.api.step(a); }
      return { version: 1, fill: ID, routes: [{ seed, actions: route }] };
    },
  };
  window.GAME_RULES = RULES;
})();
