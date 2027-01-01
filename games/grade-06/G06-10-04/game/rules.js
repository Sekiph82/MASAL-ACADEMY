// Takım Menajeri (G06-10-04) — öğrenme kuralları. DOM yok; saha benzetimi saha.js'te (window.SAHA).
// Canlı oyun tik() ile saniyede 60 kez, doğrulayıcı ise apply() ile aynı yoldan ilerler.
(() => {
  'use strict';
  const G = 'G06-10-04';
  const SA = () => window.SAHA;
  const GV = () => window.GOREV;
  const PASS = ['E_PAS_KESILDI', 'E_PAS_ADAM', 'E_PAS_GEREKSIZ_HAVA', 'E_PAS_TUR'];
  const FREE = ['E_GOLGE', 'E_DIP_DIBE', 'E_YAKIN', 'E_UZAK'];
  const THROUGH = ['E_AYAGINA', 'E_PAS_TUR', 'E_ERKEN_ARA', 'E_UZAK_SUT', 'E_GEC_SUT'];
  const RESTART = ['E_ATIS_TURU', 'E_ATIS_TAKIM', 'E_ATIS_YERI'];
  const KICKOFF = ['E_RAKIP_YARI', 'E_DAIRE', 'E_PAS_ALACAK_YOK', 'E_GERIDE_YOK', 'E_KANAT_BOS', 'E_ARKA_BOS', 'E_ILERIDE_AZ', 'E_TOPUN_ONUNDE', 'E_TOPA_YAKIN_YOK', 'E_KALE_ONU_BOS'];
  const ATTACK_CHOICE = ['E_SUT_YOLU_KAPALI', 'E_SUT_KACTI', 'E_ADAMA_SURDU', ...PASS];
  const level_ = (no, phase, errors) => ({ id: `${G}-L${String(no).padStart(2, '0')}`, no, drill: no === 1 || no === 4 ? no : 'g', phase, rounds: 3, errors });
  // Seviyeler: 1 ve 4 top sürme/şut alıştırması (saha.js), ötekiler karar görevleri (gorev.js).
  const LEVELS = [
    level_(1, 'guided', ['E_TOP_KACTI', 'E_KONI']), level_(2, 'guided', ['E_PAS_KESILDI', 'E_PAS_ADAM']), level_(3, 'partial', THROUGH),
    level_(4, 'partial', ['E_SUT_ERKEN', 'E_SUT_GEC', 'E_SUT_KALECI', 'E_SUT_AUT']), level_(5, 'partial', PASS), level_(6, 'partial', ['E_GEREKSIZ_DEGIS', 'E_UZAKTAN_BASKI', 'E_BASKI_YOK']),
    level_(7, 'partial', ['E_KAY_UZAK', 'E_FAUL', 'E_BASKI_YOK']), level_(8, 'independent', ['E_UZUN_CEVIRME', 'E_SIKISIK_KANAT', ...PASS]), level_(9, 'independent', ['E_VURUS_ERKEN', 'E_VURUS_GEC', 'E_ACI_DAR', 'E_YERDEN_ORTA', 'E_PAS_ADAM']),
    level_(10, 'independent', ['E_PAS_KESILDI', 'E_PAS_ADAM']), level_(11, 'guided', FREE), level_(12, 'partial', ['E_DOLU_KANAT', 'E_KALABALIK', ...FREE]),
    level_(13, 'partial', ['E_ERKEN_VER', 'E_GEC_VER', 'E_ARKASINA_GECMEDI', ...FREE]), level_(14, 'independent', ATTACK_CHOICE), { ...level_(15, 'independent', KICKOFF), rounds: 4 },
    { ...level_(16, 'independent', RESTART), rounds: 4 }, level_(17, 'partial', ['E_TEHLIKE_KALDI', 'E_GEREKSIZ_TASIMA']), level_(18, 'advanced', ['E_ERKEN_DURDUR', 'E_GEC_DURDUR', ...PASS]),
    level_(19, 'transfer', [...THROUGH, ...PASS]), level_(20, 'transfer', ['E_KAY_UZAK', 'E_FAUL', 'E_BASKI_YOK', ...PASS, ...FREE, 'E_KALEDEN_UZAK', 'E_SUT_YOLU_KAPALI', 'E_SUT_KACTI']),
  ];
  const ERROR_TO_LEVEL = {};
  for (const l of LEVELS) for (const c of l.errors) ERROR_TO_LEVEL[c] ??= l.id;
  const FREE_SECONDS = 600; // her biten seviyeden sonra en çok 10 dakika serbest maç
  const MOVES = { 'git-sol': { x: -1 }, 'git-sag': { x: 1 }, 'git-yukari': { z: -1 }, 'git-asagi': { z: 1 } };

  const emit = (S, type, payload) => { S.events.push({ type, payload }); if (S.events.length > 40) S.events.shift(); };
  const level = (S) => LEVELS[S.li];
  // Dokunarak seçilen görevler: rastgele dokunuşla geçilmesin diye yardımsız seri burada daha sıkı sayılır.
  const CHOICE = [2, 6, 10];
  const EXTRA = 3; // doğru oynayan 2 dokunuş yapar (arkadaş + düğme); 3'ten fazlası "bakmadan denemek"tir
  const AGAIN = 3; // bu kadar yanlıştan sonra örnek yeniden gösterilir
  /** Bu denemedeki yardım: ilk tur gösterilerek oynanır; yanlıştan sonra ipucu artar. Son seviye hep yardımsız. */
  const help = (S) => (level(S).no === 20 ? 0 : S.example ? 2 : Math.min(2, (S.round === 0 ? 1 : 0) + S.fails));
  /** Seviyenin bitmesi için yardımsız art arda gereken doğru sayısı: çok yanlış yapıldıkça en çok iki artar (deneme yanılma yetmez, zorlanan çocuk da takılıp kalmaz). */
  const need = (S) => (S.w?.drill?.need || S.base || 2) + Math.min(2, Math.floor((S.miss || 0) / 2));

  const VERSION = 4; // kayıt sürümü: görevlerin yapısı değişince artar
  function init(seed) {
    return { v: VERSION, screen: 'menu', li: 0, round: 0, fails: 0, open: LEVELS.map((_, i) => i === 0), done: LEVELS.map(() => false), part: 0, streak: 0, stats: { tasks: 0, ok: 0, alone: 0 }, strength: 'orta', size: 4, free: 0, miss: 0, wrong: 0, again: false, example: false, spread: [], w: null, matches: 0, seedNo: seed, events: [], last: null, finished: false };
  }
  function setup(S) {
    const lv = level(S);
    S.w = lv.drill === 'g' ? GV().build(lv.no, S.round) : SA().drill(S.seedNo, lv.drill, S.round);
    S.base = S.w.drill.need || 2;
    S.screen = 'drill'; S.last = null;
  }
  function startLevel(S, li) {
    S.li = li; S.round = 0; S.fails = 0; S.miss = 0; S.wrong = 0; S.again = false; S.example = false; S.spread = []; S.streak = 0; S.stats = { tasks: 0, ok: 0, alone: 0 };
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase });
    setup(S);
  }
  function startMatch(S, strength) {
    S.matches += 1; S.strength = strength;
    S.w = SA().match(S.seedNo + S.matches, strength, S.size);
    S.screen = 'match';
  }

  /** Alıştırma sonucu bir kez işlenir. */
  function settle(S) {
    const D = S.w.drill;
    if (!D || !D.result || D.seen) return;
    D.seen = true;
    const lv = level(S), hint = help(S), ok = D.result === 'ok';
    S.last = { ok, code: D.code, hint };
    const taskId = `${lv.id}-T${S.round + 1}`;
    const stepId = lv.drill === 1 ? 'sur-hizlan' : lv.drill === 4 ? 'sut' : `an-${D.no}`;
    const response = lv.drill === 1 ? D.stage : lv.drill === 4 ? `${D.timing || 'yok'}:${D.aimZ === undefined ? '' : D.aimZ < -0.8 ? 'uzak' : D.aimZ > 0.8 ? 'yakin' : 'orta'}` : ok ? 'dogru-karar' : D.code;
    emit(S, 'attempt', { levelId: lv.id, taskId, stepId, correct: ok, errorCode: ok ? null : D.code, hintLevel: hint, response });
    if (!ok) {
      S.fails += 1; S.miss = (S.miss || 0) + 1; S.streak = 0; S.spread = [];
      S.wrong = (S.wrong || 0) + 1;
      if (S.wrong >= AGAIN) { S.wrong = 0; S.again = true; } // sıradaki yeni durum yine gösterilerek oynanır
      return;
    }
    S.stats.ok += 1; S.stats.tasks += 1;
    // Seri: yardımsız, ilk seferde ve bakıp seçerek doğru verilen kararlar.
    const careless = CHOICE.includes(D.no) && D.taps > EXTRA;
    if (careless) S.last.careless = true;
    if (hint === 0 && S.fails === 0 && !careless) {
      S.stats.alone += 1; S.streak += 1;
      // doğru cevabın yeri: top kimde kaldı, ekranın hangi yanında
      const chosen = S.w.players[S.w.ball.owner ?? S.w.ctl ?? 0], side = D.no === 6 ? S.w.players.find((p) => p.team === 1).z : chosen.z - S.w.players[0].z;
      S.spread = [...(S.spread || []), `${chosen.id}:${side > 0}`];
    } else { S.streak = 0; S.spread = []; }
    if (S.round === 0) emit(S, 'tutorial_completed', { levelId: lv.id });
  }

  function next(S) {
    if (!S.last?.ok) return setup(S); // aynı tur, daha çok yardımla
    const lv = level(S);
    // Planlanan turlar bitti ve son kararlar yardımsız doğru: seviye tamam. Yoksa yeni bir durumla bir tur daha.
    // Dokunmalı görevlerde seri, doğru cevabın yeri hiç değişmeden tamamlanmaz.
    const spread = !CHOICE.includes(lv.no) || new Set(S.spread || []).size > 1;
    if (S.round + 1 >= lv.rounds && S.streak >= need(S) && spread) {
      S.free = FREE_SECONDS;
      S.done[S.li] = true; if (S.li + 1 < LEVELS.length) S.open[S.li + 1] = true;
      emit(S, 'level_completed', { levelId: lv.id, phase: lv.phase, tasksTotal: S.stats.tasks, tasksCorrect: S.stats.ok, tasksIndependentCorrect: S.stats.alone });
      S.screen = 'done'; S.w = null;
      return;
    }
    S.round += 1; S.fails = 0; S.example = !!S.again; S.again = false;
    setup(S);
  }

  const isTask = (S) => S.screen === 'drill' && S.w.drill.id === 'g';
  function tik(S, input) {
    if (!S.w || (S.screen !== 'drill' && S.screen !== 'match')) return;
    if (isTask(S)) GV().tick(S.w, input); else SA().tick(S.w, input);
    // Seviye sonrası mola süresi maç ve serbest çalışma oynanırken azalır. Süre bitince süren maç sonuna kadar
    // oynanır; sonu olmayan serbest çalışma ise o anda biter.
    if (S.screen === 'match' && S.w.mode !== 'son' && S.free > 0) { S.free = Math.max(0, S.free - SA().DT); if (S.free === 0 && S.w.practice) S.w.mode = 'son'; }
    settle(S);
  }
  function run(S, n, input, first) {
    for (let i = 0; i < n; i++) {
      if (S.w.drill?.result) break;
      tik(S, i === 0 && first ? { ...input, ...first } : input);
    }
  }

  const DIRS = ['git-sol', 'git-sag', 'git-yukari', 'git-asagi', 'bekle'];
  function playIds(S) {
    if (S.screen === 'match') return [...DIRS, 'hiz', 'pas', 'ara', 'havadan', 'sut'];
    const w = S.w, D = w.drill;
    if (D.id !== 'g') return [...DIRS, D.id === 1 ? 'hiz' : 'sut'];
    const lv = GV().levels[D.no];
    if (lv.board) {
      const a = ['bekle'];
      for (const i of D.data.movable || []) a.push(`sec-${i}`);
      for (const s of D.spots || []) a.push(`yer-${s.id}`);
      for (const o of D.items || []) a.push(`esya-${o.id}`);
      a.push('hazir');
      return a;
    }
    const mates = w.players.filter((p) => !p.keeper && (lv.tap ? D.step === 3 : p.team === 0 && p.id !== w.ball.owner && !lv.offBall && !lv.defend)).map((p) => `sec-${p.id}`);
    return [...DIRS, ...Object.keys(lv.btn), ...mates];
  }
  function ids(S) {
    if (S.screen === 'menu') {
      const a = LEVELS.map((_, i) => (S.open[i] ? `level-${i + 1}` : null)).filter(Boolean);
      if (S.free > 0) a.push('hizli');
      if (S.done.every(Boolean)) a.push('bitir');
      a.push('bekle');
      return a;
    }
    if (S.screen === 'zorluk') return ['mac-kolay', 'mac-orta', 'mac-zor', 'boy-2', 'boy-3', 'boy-4', 'serbest', 'geri', 'bekle'];
    if (S.screen === 'done') return S.li + 1 < LEVELS.length ? ['hizli', 'sonraki', 'geri', 'bekle'] : ['hizli', 'geri', 'bekle'];
    // maçtayken ya da maç sonunda kazanılan sıradaki seviyeye her an geçilebilir
    const onward = S.screen === 'match' && S.li + 1 < LEVELS.length && S.done[S.li] ? ['sonraki'] : [];
    if (S.screen === 'drill') return S.w.drill.result ? ['devam', 'geri', 'bekle'] : [...playIds(S), 'geri'];
    if (S.screen === 'match') return S.w.mode === 'son' ? [...(S.free > 0 ? ['tekrar'] : []), ...onward, 'geri', 'bekle'] : [...playIds(S), ...onward, 'geri'];
    return [];
  }
  const actions = (S) => ids(S).map((id) => (id === 'bekle' ? { id, idle: true } : { id }));

  function apply(S, act) {
    const id = act.id;
    // Alan dışındaki ekranlarda "bekle" hiçbir şeyi değiştirmez.
    if (id === 'bekle' && !((S.screen === 'drill' && !S.w.drill.result) || (S.screen === 'match' && S.w.mode !== 'son'))) return;
    if (id.startsWith('level-')) { const li = Number(id.slice(6)) - 1; if (S.open[li]) startLevel(S, li); return; }
    if (id === 'sonraki') return startLevel(S, S.li + 1);
    if (id === 'hizli') { if (S.free > 0) { S.screen = 'zorluk'; S.w = null; } return; }
    if (id.startsWith('boy-')) { S.size = Number(id.slice(4)); return; }
    if (id === 'serbest') { S.matches += 1; S.w = SA().match(S.seedNo + S.matches, 'kolay', S.size, { practice: true }); S.screen = 'match'; return; }
    if (id.startsWith('mac-')) return startMatch(S, id.slice(4));
    if (id === 'tekrar') return startMatch(S, S.strength);
    if (id === 'geri') { S.screen = 'menu'; S.w = null; return; }
    if (id === 'bitir') { S.finished = true; return; }
    if (id === 'devam') return next(S);
    const w = S.w, charging = w.charge >= 0;
    if (isTask(S)) {
      if (GV().act(w, id)) return run(S, 1, {});
      if (MOVES[id]) return run(S, 12, MOVES[id]);
      if (id === 'bekle') return run(S, 12, {});
      tik(S, {}); // düğme yeniden basılabilsin
      return run(S, w.drill.no === 6 && id === 'pas' ? 60 : 12, { [id]: true });
    }
    if (MOVES[id]) return run(S, charging ? 12 : 15, { ...MOVES[id], sut: charging });
    if (id === 'bekle') return run(S, 15, { sut: charging });
    if (id === 'hiz') { const p = w.players[w.ctl]; return run(S, 30, { x: p.fx, z: p.fz }, { hiz: true }); }
    if (id === 'sut') {
      if (!charging) {
        const mine = w.ball.owner === w.ctl;
        return run(S, 18, mine ? { sut: true } : {}, mine ? null : { sut: true });
      }
      for (let i = 0; i < 90 && w.charge >= 0 && w.charge < SA().GOLD_A; i++) tik(S, { sut: true });
      return run(S, 150, {});
    }
    return run(S, 30, {}, { [id]: true });
  }

  /** Doğrulayıcının doğru oyuncusu: yalnız ekranda görüneni kullanır. */
  function bot(S) {
    if (S.screen === 'menu') { const i = S.done.indexOf(false); return i < 0 ? 'bitir' : `level-${i + 1}`; }
    if (S.screen === 'done') return S.li + 1 < LEVELS.length ? 'sonraki' : 'geri';
    if (S.screen === 'zorluk') return 'geri';
    if (S.screen === 'match') return S.w.mode === 'son' ? 'geri' : 'pas';
    const w = S.w, D = w.drill, p = w.players[0];
    if (D.result) return 'devam';
    if (D.id === 'g') return GV().levels[D.no].solve(w);
    if (D.id === 4) {
      if (w.charge < 0) return 'sut';
      const want = D.keeper > 0 ? -2.4 : 2.4;
      if (Math.abs(w.aim.z - want) > 0.7) return w.aim.z > want ? 'git-yukari' : 'git-asagi';
      return 'sut';
    }
    if (D.stage === 'hiz') return p.burstCd > 0 ? 'bekle' : 'hiz';
    let tx = D.mark.x, tz = D.mark.z;
    const c = D.cone;
    if (c) {
      // Koni yolun üstündeyse yanından dolaş.
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1;
      const k = ((c.x - p.x) * dx + (c.z - p.z) * dz) / (d * d);
      const off = ((c.x - p.x) * dz - (c.z - p.z) * dx) / d;
      if (k > 0 && k < 1 && Math.abs(off) < 1.9) {
        const side = off > 0 ? -1 : 1;
        tx = c.x + (dz / d) * 2.4 * side; tz = c.z - (dx / d) * 2.4 * side;
      }
    }
    const dx = tx - p.x, dz = tz - p.z;
    return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'git-sag' : 'git-sol') : (dz > 0 ? 'git-asagi' : 'git-yukari');
  }

  /** Dışarıdan gelen kayıt: sağlamsa kendisi; eski ya da yarım ise yalnız ilerleme taşınır; çöp ise null. */
  function restored(s) {
    if (!s || typeof s !== 'object' || !Array.isArray(s.done) || !Array.isArray(s.open)) return null;
    const playing = s.screen === 'drill' || s.screen === 'match', w = s.w;
    const whole = s.v === VERSION && ['menu', 'zorluk', 'done', 'drill', 'match'].includes(s.screen) && Number.isInteger(s.li) && !!LEVELS[s.li] && Array.isArray(s.events) && !!s.stats
      && (!playing || (!!w && Array.isArray(w.players) && !!w.players.length && !!w.ball && Array.isArray(w.fx) && (s.screen !== 'drill' || !!w.drill)));
    if (whole) return s;
    const out = init(Number.isInteger(s.seedNo) ? s.seedNo : 1);
    LEVELS.forEach((_, i) => { out.done[i] = s.done[i] === true; out.open[i] = i === 0 || s.open[i] === true; });
    out.free = Number.isFinite(s.free) ? Math.max(0, Math.min(FREE_SECONDS, s.free)) : out.done.some(Boolean) ? FREE_SECONDS : 0;
    return out;
  }

  const RULES = {
    id: G, LEVELS, ERROR_TO_LEVEL,
    init, actions, apply, tik,
    status: (S) => (S.finished ? 'won' : 'playing'),
    progress: (S) => (S.done.filter(Boolean).length + (S.screen === 'drill' ? Math.min(0.9, S.round / level(S).rounds) : 0)) / LEVELS.length,
    phase: (S) => (S.screen === 'match' ? 'match' : level(S).id),
    level, help, need, restored,
    step: (S) => ({ kind: S.screen === 'drill' ? 'move' : 'menu' }),
    jumpTo: (S, li) => { if (!Array.isArray(S.done)) S.done = LEVELS.map(() => false); startLevel(S, li); return true; }, // ön kontrol done alanını sıfırlar
    goodActions: (S) => new Set([bot(S)]),
    bot,
    tags: (S, a) => {
      if (S.screen !== 'drill' || S.w.drill.id === 'g' || S.w.drill.result || a.id === 'geri' || a.id === 'bekle') return [];
      const k = level(S).drill === 1 ? 'K1' : 'K2';
      return [a.id === bot(S) ? `${k}:follow` : `${k}:violate`];
    },
    /** Verilen tohumla oyunu baştan sona bitiren doğru eylem dizisi. */
    structureWitness() {
      const seed = 1;
      const H = window.GAKernel(RULES);
      H.api.reset(seed);
      const route = [];
      for (let i = 0; i < 9000 && H.api.status() === 'playing'; i++) { const a = bot(H.S); route.push(a); H.api.step(a); }
      return { version: 1, fill: G, routes: [{ seed, actions: route }] };
    },
  };
  window.GAME_RULES = RULES;
})();
